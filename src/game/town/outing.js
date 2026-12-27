// Time spent together, out in the town. Sebas keeps his own feet the whole
// time: a play only says what the other one does, and what they wait for.
// Like a cutscene, each play yields seconds, or a function that says when.
import { sprite } from "./brush.js";
import { friends } from "../bonds.js";
import { DROPS } from "./jobs.js";
import { nearestWater } from "./ground.js";
import { drawGoat } from "./wilds.js";

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const at = (x, y) => ({ x, y });
const mix = (list) => {
  const a = [...list];
  for (let i = a.length; i-- > 1; ) {
    const k = Math.floor(Math.random() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};
const any = (list) => list[Math.floor(Math.random() * list.length)];
const find = (t, id) => t.people().find((p) => p.id === id);
const tell = (t, trip, text, count) => {
  trip.text = text;
  trip.count = count || null;
  t.tellTrip();
};
// Something to do in one place, on the same button as everything else.
function* press(t, trip, x, y, label, r = 32) {
  let done = false;
  trip.act = { x, y, r, label, run: () => (done = true) };
  yield () => done;
  trip.act = null;
}
// Somebody who knows the way, and looks back when he falls behind.
function ahead(t, p, x, y, pace, nags, gap = 124) {
  const to = t.free(x, y);
  let slow = 0;
  return (dt) => {
    if (dist(p, t.me) > gap) {
      Object.assign(p, { step: 0, moving: false, face: t.toward(p) });
      if ((slow += dt) > 2.2) {
        slow = -7;
        t.cry(p, nags);
      }
      return false;
    }
    return t.walk(p, to, dt, pace);
  };
}
// A line, and the time it takes to hear it.
const line = (t, p, text) => {
  const [, mood, words] = text.match(/^(?:\[(\w+)\] )?(.*)$/);
  return t.says(p, words, mood);
};

// ------------------------------------------------------------ pictures of nothing
const NOISE = [
  {
    img: sprite(18, 16, (b) => b.r(3, 4, 12, 11, "#a87f55").r(4, 3, 10, 2, "#c49a6a").r(6, 6, 1, 8, "#8a6542").r(11, 6, 1, 7, "#8a6542")),
    sound: "paper",
    what: "A paper bag. It’s breathing. No. That’s the wind.",
    says: "[laughing] A bag! Write that down! “One bag, no intent.”",
  },
  {
    img: sprite(16, 12, (b) => b.r(3, 5, 10, 6, "#4f7a4a").r(4, 4, 3, 2, "#6fa060").r(9, 4, 3, 2, "#6fa060").r(5, 4, 1, 1, "#1d1724").r(10, 4, 1, 1, "#1d1724").r(1, 9, 3, 2, "#3f6340").r(12, 9, 3, 2, "#3f6340")),
    sound: "frog",
    what: "A frog. It has no papers and it isn’t sorry.",
    says: "[calm] Name? ... It said its name. Did you hear that? Every time I ask.",
  },
  {
    img: sprite(16, 14, (b) => b.ell(8, 8, 6, 5, "#5b4030").ell(7, 6, 4, 3, "#785844").r(6, 6, 1, 1, "#2b2029").r(9, 6, 1, 1, "#2b2029").r(7, 8, 1, 1, "#2b2029")),
    sound: "land",
    what: "A coconut. It has a face. They all have that face.",
    says: "[scared] It’s looking at my hat. Leave it. Leave it exactly there.",
  },
  {
    img: sprite(18, 12, (b) => b.r(2, 6, 13, 4, "#a8352a").r(2, 5, 5, 3, "#c4503c").r(2, 10, 14, 1, "#f2e4c4").r(8, 5, 4, 1, "#f2e4c4")),
    sound: "step",
    what: "One shoe. Left. Still warm from the lamp.",
    says: "[curious] So somewhere there’s a man going round in circles.",
  },
  {
    img: sprite(16, 16, (b) => b.r(4, 7, 8, 7, "#e9e6ee").r(4, 4, 2, 4, "#e9e6ee").r(10, 4, 2, 4, "#e9e6ee").r(6, 9, 1, 1, "#1d1724").r(9, 9, 1, 1, "#1d1724").r(12, 11, 3, 2, "#b3b0c2")),
    sound: "mew",
    what: "A cat I don’t know. It’s doing the same round as us, the other way.",
    says: "[smug] Relief shift. Good evening, officer.",
  },
];
const dark = sprite(16, 12, (b) => b.r(3, 4, 10, 7, "#17131d").r(5, 2, 6, 3, "#17131d"));

// ------------------------------------------------------------------- the guard
const DOORS = [
  [184, 230, "the archive"],
  [544, 230, "my place"],
  [928, 230, "the warung"],
  [1400, 230, "the flats"],
];
const HANDLE = [
  ["[calm] Locked. Good. Next.", "Locked. I wrote “locked”. It felt official."],
  ["[curious] And yours? You’d be surprised who forgets theirs.", "Locked. I’m not going to say how relieved I am."],
  ["[calm] The coffee man leaves the light on. For the mice, he says.", "Locked. It smells like tomorrow in there."],
  ["[shy] I never check this one alone. The stairs go up and don’t come down.", "Locked. Somebody up there is laughing. In their sleep, I hope."],
];
function* guard(t, trip) {
  const p = t.actor("guard");
  Object.assign(trip, { torch: p, night: 0.66, stay: "We’re not going in. We’re only making sure nobody else does." });
  const nags = ["[worried] Two men, one torch. Stay in it.", "[calm] Regulations say: together."];
  const surprises = mix(NOISE).slice(0, 2);
  const legs = p.x > 760 ? [3, 2, 1, 0] : [0, 1, 2, 3];
  for (const [i, k] of legs.entries()) {
    const [x, y, name] = DOORS[k];
    tell(t, trip, `Walk with him to ${name}. Stay near the torch.`, [i, 4]);
    trip.aim = () => [p.x, p.y + 4];
    if (i === 1 || i === 3) {
      // Something, somewhere in the dark half of the street.
      const from = p.x;
      const side = x > from ? 1 : -1;
      const nx = from + side * Math.min(170, Math.abs(x - from) * 0.45);
      yield ahead(t, p, nx - side * 60, 256, 62, nags);
      const n = surprises.pop();
      const spot = t.free(nx, 316);
      trip.thing = { ...n, ...spot, shown: false };
      t.on.sound("leaf");
      t.show(p, "drop");
      yield line(t, p, any(["[scared] What was that.", "[scared] Halt! ... It didn’t halt.", "[scared] That wasn’t the sea. The sea’s over there."]));
      trip.aim = [spot.x, spot.y];
      tell(t, trip, "Something moved. Go and look.", [i, 4]);
      const behind = (dt) => {
        // He covers him. From behind.
        const s = t.me.x > spot.x ? 1 : -1;
        if (dist(t.me, spot) < 90) t.walk(p, t.free(t.me.x + s * 24, t.me.y + 4), dt, 84);
        else Object.assign(p, { step: 0, face: t.toward(p, spot) });
        return false;
      };
      trip.also = behind;
      yield* press(t, trip, spot.x, spot.y, "Shine the torch on it", 44);
      trip.also = null;
      p.step = 0;
      trip.thing.shown = true;
      t.on.sound(n.sound);
      t.think(n.what);
      yield 2.6;
      yield line(t, p, n.says);
      trip.thing.done = true;
      tell(t, trip, `On to ${name}.`, [i, 4]);
      trip.aim = () => [p.x, p.y + 4];
    }
    yield ahead(t, p, x + (p.x < x ? -30 : 30), 238, 62, nags);
    p.face = t.toward(p, { x, y: y - 30 });
    trip.aim = [x, y];
    tell(t, trip, `Try the handle of ${name}.`, [i, 4]);
    yield* press(t, trip, x, y, "Try the handle");
    t.me.face = "up";
    t.reach(x, y - 34);
    t.on.sound("knock");
    yield 0.5;
    t.think(HANDLE[k][1]);
    yield 1.9;
    yield line(t, p, HANDLE[k][0]);
  }
  tell(t, trip, "All quiet.", [4, 4]);
  trip.record = (Number(t.vars["best-guard"]) || 0) + 1;
}

// ------------------------------------------------------------------- the nurse
function* nurse(t, trip) {
  const p = t.actor("nurse");
  Object.assign(trip, { weather: "rain", brolly: true, share: p, pace: 0.45, stay: "She lives four hundred metres that way. I’m not taking a short cut through anybody’s house." });
  tell(t, trip, "Hold the umbrella over her. Walk at her speed.");
  yield line(t, p, "[calm] There. First drops. ... You did that on purpose.");
  const talks = [
    ["[tired] Twelve hours. My feet are writing a complaint.", "Who’s it addressed to?", "[laughing] The floor."],
    ["[curious] You’re getting a wet shoulder.", "That’s the shoulder I don’t use.", "[warm] ... Move in a bit. Both of us, or neither."],
    ["[calm] I count the lamps when I’m alone. So something’s different every time.", "How many tonight?", "[surprised] ... I forgot to count."],
  ];
  const from = p.x;
  const end = 1376;
  const stops = [0.28, 0.58, 0.86].map((k) => from + (end - from) * k);
  let drip = 0;
  const together = (x) => {
    const to = t.free(x, 246);
    return (dt) => {
      const d = dist(p, t.me);
      if (d > 34) {
        Object.assign(p, { step: 0, moving: false, face: t.toward(p) });
        if ((drip += dt) > 1.3) {
          drip = -6;
          t.cry(p, ["[laughing] Sebas. The umbrella’s over there, and I’m over here.", "[worried] Slower. You’ve got long legs and I’ve got a long shift.", "[tired] Drops. On my neck. Personally."]);
        }
        return false;
      }
      return t.walk(p, to, dt, 38);
    };
  };
  trip.aim = () => (dist(p, t.me) > 34 ? [p.x - 16, p.y] : null);
  for (const [i, x] of stops.entries()) {
    yield together(x);
    const [hers, mine, back] = talks[i];
    yield line(t, p, hers);
    t.think(mine);
    yield 1 + mine.length * 0.045;
    yield line(t, p, back);
  }
  yield together(end);
  p.face = "left";
}
function* goodNight(t, trip) {
  const p = trip.share;
  trip.brolly = false;
  tell(t, trip, "Good night.");
  yield t.goes(p, 1400, 222, 40);
  t.on.sound("door");
  // She sleeps for a while. She's earned it.
  p.vanish = true;
  t.nap("nurse", 150, [1400, 222]);
}

// ------------------------------------------------------------------ the fisher
export const FISH = [
  ["A little silver one. It looked at me as if we’d met.", "silver sprat"],
  ["A crab, sideways and furious.", "angry crab"],
  ["A flat one. Both eyes on the same side, like an accountant in January.", "flat fish"],
  ["A sandal. Right foot. I’ve got the left one at home.", "right sandal"],
  ["Something with whiskers. Lyusha would like a word.", "whiskered fish"],
  ["A bottle cap, very old, very proud.", "bottle cap"],
  ["A squid. It wrote something in the water and left.", "small squid"],
  ["Seaweed, in the shape of a tie.", "formal seaweed"],
  ["A fish with stripes. Somebody audited it already.", "striped fish"],
  ["A shell with nobody home.", "empty shell"],
  ["An enormous one. It let go before I did. I’m still counting it.", "the big one"],
  ["A teaspoon. From the warung. So that’s where they go.", "teaspoon"],
];
const HMS = ["Hm.", "[happy] Hm.", "Hm. Good.", "[warm] Hm.", "Slower. There.", "[calm] Listen. The boats are talking."];
function* fisher(t, trip) {
  trip.stay = "I said three. I’m staying for three.";
  trip.weather = () => (t.wx.kind === "storm" ? "rain" : null);
  trip.n = 0;
  trip.fish = () => {
    const known = Array.isArray(t.vars.fish) ? t.vars.fish : [];
    // Something new more often than not.
    const fresh = FISH.map((_, i) => i).filter((i) => !known.includes(i));
    const i = fresh.length && Math.random() < 0.75 ? any(fresh) : Math.floor(Math.random() * FISH.length);
    if (!known.includes(i)) t.set("fish", [...known, i]);
    trip.n++;
    return FISH[i][0];
  };
  let seen = 0;
  while (trip.n < 3) {
    tell(t, trip, trip.n ? "Cast again. No hurry, and no talking." : "Stand at the water and cast. Pull when it dips.", [trip.n, 3]);
    trip.aim = [230, 412];
    yield () => trip.n > seen;
    seen = trip.n;
    trip.aim = null;
    tell(t, trip, seen < 3 ? "Sit in the quiet for a moment." : "Three. That’s enough.", [seen, 3]);
    yield 3;
    const p = find(t, "fisher");
    if (p) yield line(t, p, HMS[(seen + Math.floor(t.time)) % HMS.length]) + 0.8;
  }
  trip.record = (t.vars.fish || []).length;
}

// ------------------------------------------------------------------- on the bike
function* aboard(t, trip, p, words) {
  // Already sitting on it: whoever it is comes over first, and then gets on.
  if (t.bike.on) yield t.goes(p, t.me.x - (t.me.face === "left" ? -20 : 20), t.me.y + 6, 120);
  Object.assign(trip, { mate: p, ride: p });
  tell(t, trip, words);
  trip.aim = () => [t.bike.x, t.bike.y];
  yield () => t.bike.on;
}
const ROUND = [
  ...DROPS.map(([x, y]) => [x, y]),
  [1086, 400, 0],
  [262, 400, 0],
];
const NAMES = [
  ["The archive", "[laughing] I waved at the rooster and it LOOKED AWAY!"],
  ["The warung", "[excited] He signed with a ring again! It’s ART!"],
  ["The red mailbox", "[curious] Who posts a parcel to a mailbox? I’ve always wanted to ask it."],
  ["The photo studio", "[scared] She said don’t bend. I’m not bending. Don’t brake!"],
  ["The flats", "[surprised] Third floor clapped! They clapped at ME!"],
  ["The sea wall", "[happy] No door! I just hold it up and a boat says thank you!"],
  ["The harbour steps", "[laughing] I ran past here every night! I never saw there were STEPS!"],
];
function* courier(t, trip) {
  const p = t.actor("courier");
  trip.stay = "Five parcels first. Doors later.";
  yield line(t, p, any(["[scared] Which side do I get on? Is there a side?", "[excited] I’ve got five! I’ve got them in order of WORRY!"]));
  yield* aboard(t, trip, p, "Get on the bike. He’s getting on behind you.");
  const last = Number(t.vars["best-courier"]) || 0;
  t.on.sound("start");
  const from = t.time;
  trip.clock = () => t.time - from;
  let here = -1;
  const stops = mix(ROUND.map((_, i) => i)).slice(0, 5);
  for (const [i, k] of stops.entries()) {
    const [x, y] = ROUND[k];
    trip.aim = [x, y];
    tell(t, trip, `${NAMES[k][0]}. He’s pointing.`, [i, 5]);
    if (here >= 0 && i % 2) t.cry(p, ["[excited] There! THERE! No, further! There!", "[scared] That way! The other that way!"]);
    here = k;
    yield () => {
      if (!t.bike.on) {
        trip.aim = [t.bike.x, t.bike.y];
        return false;
      }
      trip.aim = [x, y];
      return dist(t.me, at(x, y)) < 44;
    };
    t.on.sound("parcel");
    t.burst(t.me.x, t.me.y - 20, "#f2e4c4");
    t.cry(p, [NAMES[k][1]]);
  }
  const sec = Math.round(t.time - from);
  trip.record = last ? Math.min(last, sec) : sec;
  trip.score = sec;
  trip.aim = null;
  tell(t, trip, `All five, in ${sec} seconds.`, [5, 5]);
  yield 1.6;
  t.dismount();
  yield 0.8;
}
function* driver(t, trip) {
  const p = t.actor("driver");
  trip.stay = "He’s got a helmet on. We’re not stopping for coffee.";
  yield line(t, p, "[scared] So I put my hands... on my knees? On YOUR knees?");
  yield* aboard(t, trip, p, "Get on the bike. For once he sits behind.");
  t.on.sound("start");
  const say = [
    [0.12, "[scared] LEFT! ... Sorry. It’s straight. It’s a straight road."],
    [0.36, "[surprised] There’s a balcony up there! Has there always been a balcony?"],
    [0.62, "[laughing] I can see my own POST! It looks so SMALL!"],
    [0.86, "[worried] This is... I usually turn round about here, Bang."],
  ];
  const from = t.me.x;
  const LAST = 1442;
  trip.aim = [LAST, 322];
  tell(t, trip, "To the last lamp, at the end of the road.");
  yield () => {
    const k = (t.me.x - from) / (LAST - from || 1);
    if (say.length && k > say[0][0] && LAST - from > 120) t.cry(p, [say.shift()[1]]);
    if (!t.bike.on) return false;
    return t.me.x > LAST - 16;
  };
  // Nothing happens here, and that's what happens.
  tell(t, trip, "Stop here for a moment. He’s looking at the road.");
  trip.aim = null;
  trip.pace = 0;
  yield 1.4;
  yield line(t, p, "[calm] ... We’re past it. We’re past the lamp.");
  t.think("Two metres, about.");
  yield 2.2;
  yield line(t, p, "[calm] It’s the same road. On the other side. It’s just more road.");
  yield 1.6;
  yield line(t, p, "[warm] ... All right, Bang. Take me back. Slowly.");
  trip.pace = 0.7;
  const post = [776, 268];
  trip.aim = post;
  tell(t, trip, "Take him back to his post.");
  yield () => t.bike.on && dist(t.me, at(...post)) < 42;
  t.dismount();
  yield 0.8;
}

// ------------------------------------------------------------ the photographer
const who = (id) => (t) => {
  const p = find(t, id);
  return p ? [[p.x, p.y - 26]] : [];
};
const SHOTS = [
  { scene: "street", text: "“The whole street, twice.” It’s wet, and it’s on the ground.", when: (t) => t.skies.town.soak > 0.3, at: (t) => [nearestWater(t, t.me, 120)].filter(Boolean).map((p) => [p.x, p.y]) },
  { scene: "street", text: "“Something red that has waited up all night.”", at: () => [[470, 384]] },
  { scene: "street", text: "“Two wheels, and nobody on them.”", at: (t) => (t.bike.on ? [] : [[t.bike.x, t.bike.y - 16]]) },
  { scene: "street", text: "“A man in his own smoke, happy about it.”", at: who("cook") },
  { scene: "street", text: "“Somebody looking at the sea as if it owes him a letter.”", at: who("fisher") },
  { scene: "warung", text: "“A pair of hands that knows what everybody drinks.”", at: who("barista") },
  { scene: "archive", text: "“Paper, asleep, standing up.”", at: () => [[82, 160], [82, 234]] },
  { scene: "crossroad", map: true, text: "“Four legs and no opinions.”", at: () => [[172, 352]] },
  { scene: "crossroad", map: true, text: "“The moon, cut into squares.”", at: () => [[452, 350], [470, 390], [598, 350]] },
  { scene: "crossroad", map: true, text: "“A post that has finally told the truth.”", at: () => [[430, 236]] },
  { scene: "hill", map: true, text: "“The only tree that can see the sea.”", at: () => [[586, 220]] },
  { scene: "forest", map: true, text: "“A second forest, upside down.”", at: () => [[170, 536]] },
];
const FACE = { left: [-46, -14], right: [46, -14], up: [0, -52], down: [0, 34] };
const frame = (t) => {
  const [dx, dy] = FACE[t.me.face];
  return [t.me.x + dx, t.me.y + dy];
};
function* photographer(t, trip) {
  const map = t.flags.has("has-map");
  const orders = mix(SHOTS.filter((s) => (map || !s.map) && (!s.when || s.when(t)))).slice(0, 3);
  let stars = 0;
  trip.paint = (g, ox, oy) => {
    // What the camera sees: four corners, and they turn gold when it's right.
    const [x, y] = frame(t);
    const near = trip.shot && trip.shot.scene === t.sceneId ? close(t, trip.shot) : 999;
    g.fillStyle = near < 26 ? "#ffcf6b" : near < 50 ? "#f2e4c4" : "#a89a80";
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const [cx, cy] = [Math.round(x + sx * 30 - ox), Math.round(y + sy * 22 - oy)];
        g.fillRect(cx - (sx > 0 ? 8 : 0), cy, 9, 2);
        g.fillRect(cx, cy - (sy > 0 ? 6 : 0), 2, 8);
      }
  };
  for (const [i, shot] of orders.entries()) {
    trip.shot = shot;
    trip.aim = () => (t.sceneId === shot.scene ? null : { scene: shot.scene });
    tell(t, trip, `${shot.text} Face it, and stand back a little.`, [i, 3]);
    let got = 0;
    let bad = 0;
    while (!got) {
      let hit = false;
      trip.act = { r: Infinity, label: "Take the picture", run: () => (hit = true) };
      yield () => hit;
      trip.act = null;
      t.flash = 1;
      t.on.sound("shutter");
      const d = t.sceneId === shot.scene ? close(t, shot) : 999;
      got = d < 26 ? 3 : d < 50 ? 2 : d < 78 ? 1 : 0;
      if (got > 1 && t.me.moving) got--;
      if (!got) {
        bad++;
        t.think(
          t.sceneId !== shot.scene
            ? "Nice picture. Wrong place. She’d say “hm, again”."
            : bad > 2
              ? "Not it. I can almost hear her: closer, Sebas. And look at it."
              : any(["That’s mostly my own shoe.", "Hm. Again.", "It’s in there somewhere. About a metre to the left."]),
        );
        if (bad > 2 && t.sceneId === shot.scene) trip.aim = () => shot.at(t)[0] || null;
        yield 1;
      }
    }
    stars += got;
    t.on.sound(got === 3 ? "light" : "tap");
    t.think(["", "It’s crooked, but it’s in the picture.", "That’s a good one. A bit crooked. She’ll say it’s honest.", "Oh. That’s the one. I didn’t even breathe."][got]);
    tell(t, trip, `${"★".repeat(got)}${"☆".repeat(3 - got)}`, [i + 1, 3]);
    yield 2.4;
  }
  trip.shot = trip.paint = null;
  trip.score = stars;
  trip.record = Math.max(stars, Number(t.vars["best-photographer"]) || 0);
  trip.aim = { npc: "photographer", scene: "street" };
  tell(t, trip, "Three pictures. Take them back to her.", [3, 3]);
  yield () => {
    const p = t.sceneId === "street" && find(t, "photographer");
    return p && !p.trek && dist(p, t.me) < 46;
  };
}
const close = (t, shot) => {
  const [x, y] = frame(t);
  return Math.min(999, ...shot.at(t).map(([a, b]) => Math.hypot(a - x, b - y)));
};

// ----------------------------------------------------------------- the goats
const PEN = { x: 142, y: 286 };
const GRAZE = [
  [306, 330], [330, 346], [354, 330],
  [420, 236], [446, 224], [470, 238],
  [566, 304], [592, 318],
  [292, 230], [250, 330],
];
const COUNT = ["One.", "Two.", "Three. Mind the wall.", "Four.", "Five. That one bites.", "Six.", "[happy] Seven!", "Eight.", "Nine.", "[tired] Ten. It’s always ten."];
function* keeper(t, trip) {
  const p = t.actor("keeper");
  trip.stay = "Not with ten goats behind me.";
  const goats = (trip.goats = GRAZE.map(([x, y], i) => ({ ...t.free(x, y), dir: i % 2 ? 1 : -1, step: 0, i })));
  const last = (trip.last = { ...t.free(664, 288), dir: -1, step: 0 });
  let still = 0;
  let home = 0;
  const go = (g, vx, vy) => {
    const free = (x, y) => !t.blocked(x, y, false);
    let gone = 0;
    if (free(g.x + vx, g.y)) (g.x += vx), (gone += Math.abs(vx));
    if (free(g.x, g.y + vy)) (g.y += vy), (gone += Math.abs(vy));
    if (Math.abs(vx) > 0.05) g.dir = vx > 0 ? 1 : -1;
    g.moving = gone > 0.12;
    return gone;
  };
  // Round the furniture, like everybody else.
  const toward = (g, to, dt, pace) => {
    const was = g.x;
    t.walk(g, to, dt, pace);
    g.moving = true;
    if (Math.abs(g.x - was) > 0.02) g.dir = g.x > was ? 1 : -1;
  };
  trip.also = (dt) => {
    const { me } = t;
    still = me.moving ? 0 : still + dt;
    for (const g of goats) {
      if (g.home) {
        // Inside. They find a spot and stay in it, mostly.
        const spot = { x: PEN.x - 42 + (g.home % 4) * 19, y: PEN.y - 8 + Math.floor(g.home / 4) * 11 };
        const d = dist(g, spot);
        if (d > 2) {
          const v = Math.min(d, 34 * dt);
          g.x += ((spot.x - g.x) / d) * v;
          g.y += ((spot.y - g.y) / d) * v;
          g.moving = true;
        } else g.moving = false;
        continue;
      }
      const d = dist(g, me);
      const pen = dist(g, PEN);
      if (pen < 30) {
        g.home = ++home;
        t.on.sound("goat");
        t.cry(p, [COUNT[home - 1]]);
        tell(t, trip, home < 10 ? "Walk behind the goats. They move away from you." : "Ten. One more, and you can’t chase her.", [home, 11]);
        continue;
      }
      // Frightened by the shoes, or by somebody who was.
      const push = goats.find((q) => q !== g && !q.home && q.run > 0.3 && dist(q, g) < 34);
      if (d < 56) g.run = 0.7;
      else if (push && !(g.run > 0)) g.run = 0.25;
      g.run = Math.max(0, (g.run || 0) - dt);
      if (g.run || pen < 96) {
        // Away from him, and a little bit towards bed.
        const [ax, ay] = d < 90 ? [(g.x - me.x) / (d || 1), (g.y - me.y) / (d || 1)] : [0, 0];
        const [bx, by] = [(PEN.x - g.x) / pen, (PEN.y - g.y) / pen];
        // Behind them, he herds. In front of them, he's only in the way.
        const helps = ax * bx + ay * by > -0.2;
        if (helps || pen < 96) toward(g, PEN, dt, g.run ? 78 : 40);
        else {
          g.way = null;
          go(g, ax * 70 * dt, ay * 70 * dt);
        }
      } else {
        g.wait = (g.wait ?? Math.random() * 3) - dt;
        if (g.wait < 0) {
          g.wait = 2 + Math.random() * 3;
          g.drift = Math.random() < 0.5 ? [0, 0] : [(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 8];
        }
        g.way = null;
        go(g, (g.drift?.[0] || 0) * dt, (g.drift?.[1] || 0) * dt);
      }
    }
    const e = last;
    const d = dist(e, me);
    if (e.home) return;
    if (e.friend) {
      e.moving = d > 26;
      if (e.moving) toward(e, me, dt, 92);
      return;
    }
    if (d < 78 && me.moving) e.run = 0.8;
    e.run = Math.max(0, (e.run || 0) - dt);
    if (e.run) {
      const [ax, ay] = [(e.x - me.x) / (d || 1), (e.y - me.y) / (d || 1)];
      if (go(e, ax * 128 * dt, ay * 128 * dt) < 0.4) go(e, -ay * 128 * dt, ax * 128 * dt);
    } else if (home === 10 && d < 210 && still > 1.6) {
      if (d > 20) toward(e, me, dt, 30);
      else e.friend = true;
    } else e.moving = false;
  };
  trip.actors = (time) => [...goats, last].map((g) => drawGoat(g, time + (g.i || 0)));
  yield t.goes(p, 196, 300, 90);
  p.face = "right";
  tell(t, trip, "Walk behind the goats. They move away from you.", [0, 11]);
  trip.aim = () => {
    const g = goats.filter((q) => !q.home).sort((a, b) => dist(a, t.me) - dist(b, t.me))[0];
    return g ? [g.x, g.y - 6] : null;
  };
  yield () => home === 10;
  yield 1.2;
  yield line(t, p, "[calm] Ten. ... Don’t chase her. Just go and be somewhere near her.");
  trip.aim = () => (last.friend ? [PEN.x + 34, PEN.y + 12] : dist(last, t.me) < 170 ? null : [last.x, last.y]);
  tell(t, trip, "Go near Eleven. Then stop, and stand still.", [10, 11]);
  yield () => last.friend;
  t.on.sound("goat");
  t.think("... She’s standing on my shoe.");
  tell(t, trip, "Walk home. She’ll come.", [10, 11]);
  yield () => dist(last, PEN) < 62;
  last.home = true;
  last.moving = false;
  p.hop = 0.4;
  t.on.sound("bell");
  tell(t, trip, "Eleven.", [11, 11]);
  yield line(t, p, "[happy] ... Eleven. ELEVEN!");
}

// Who, and where. Without a place it goes wherever it goes.
export const OUTINGS = {
  guard: { play: guard, title: "One round, one torch", scene: "street" },
  nurse: { play: nurse, title: "Four hundred metres", scene: "street", after: goodNight },
  fisher: { play: fisher, title: "Three, then we stop", scene: "street" },
  courier: { play: courier, title: "Five parcels, two people", scene: "street" },
  driver: { play: driver, title: "Past the last lamp", scene: "street" },
  photographer: { play: photographer, title: "Her orders" },
  keeper: { play: keeper, title: "Eleven goats", scene: "crossroad" },
};
// What there is to see that isn't a person.
export const props = (trip, time) => [
  ...(trip.actors?.(time) || []),
  ...(trip.thing
    ? [{ img: trip.thing.shown ? trip.thing.img : dark, x: trip.thing.x, y: trip.thing.y, z: trip.thing.y, shade: 12 }]
    : []),
];
// The whole evening: the thing itself, and what is said when it's over.
export function* together(t, trip) {
  const { id, first } = trip;
  const o = OUTINGS[id];
  yield* o.play(t, trip);
  trip.act = trip.aim = null;
  if (trip.record !== undefined) t.set(`best-${id}`, trip.record);
  if (first) {
    t.on.flag(`with-${id}`);
    t.dare(1);
    yield 0.6;
    t.hears(id);
    yield 0.5;
  } else {
    const p = find(t, id);
    const again = friends[id].again;
    const n = trip.score ?? trip.record;
    if (p && again.length) yield line(t, p, any(again).replaceAll("{n}", n));
  }
  if (o.after) yield* o.after(t, trip);
}
