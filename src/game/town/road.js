// What happens on the way to something else. It starts with a sound or somebody
// already in the middle of it, never with a marker. Sebas keeps his own feet:
// he can help, stand and watch, or walk past, and the road remembers which.
import { canvas, sprite } from "./brush.js";
import { beat } from "../pace.js";
import { broken, due } from "./benang.js";
import { comes } from "./datang.js";
import { ERRANDS } from "./errands.js";
import { UPSTAIRS } from "./lanetales.js";
import { ask, dist, near, on, partOf, press, put, say, still } from "./way.js";

// ------------------------------------------------------------- what's in it
const cart = sprite(86, 60, (b) => {
  for (const [x, y] of [[22, 15], [33, 12], [44, 14], [55, 16], [28, 7], [39, 5], [50, 8]]) b.ell(x, y + 5, 6, 6, "#5f7a3a").ell(x - 1, y + 3, 4, 3, "#86a052");
  b.r(12, 24, 56, 16, "#6e4a36").r(12, 24, 56, 3, "#a87a4e").r(12, 32, 56, 1, "#4a2f26").r(14, 24, 3, 16, "#8a5f42").r(63, 24, 3, 16, "#8a5f42").r(66, 30, 18, 3, "#a87a4e").r(66, 33, 18, 1, "#4a2f26");
  b.ell(34, 45, 12, 12, "#2b2029").ell(34, 45, 10, 10, "#8a5f42").ell(34, 45, 7, 7, "#241a20").r(33, 35, 2, 20, "#8a5f42").r(24, 44, 20, 2, "#8a5f42").ell(34, 45, 2, 2, "#c4a273");
});
const mud = sprite(70, 16, (b) => b.ell(35, 8, 32, 6, "#3a2a24").ell(35, 7, 26, 4, "#4a362c").r(20, 6, 16, 1, "#7a6a68"), null);
const suitcase = sprite(24, 22, (b) => b.r(3, 7, 18, 12, "#7a3a34").r(3, 7, 18, 2, "#a0544a").r(7, 7, 2, 12, "#c4a273").r(15, 7, 2, 12, "#c4a273").r(9, 4, 6, 3, "#4a2226"));
const kerb = sprite(62, 20, (b) => b.r(3, 5, 56, 5, "#a87a4e").r(3, 5, 56, 2, "#c89a66").r(8, 10, 5, 8, "#6e4a36").r(49, 10, 5, 8, "#6e4a36"));
const bus = sprite(176, 92, (b) => {
  b.r(4, 12, 166, 62, "#a0483a").r(4, 12, 166, 4, "#c96a56").r(4, 48, 166, 6, "#e7d8b8").r(6, 8, 160, 5, "#6e2f2a");
  for (let x = 14; x < 134; x += 24) b.r(x, 20, 19, 22, "#ffdf9a").r(x, 20, 19, 4, "#fff0c8").r(x, 40, 19, 2, "#5c2a26");
  b.r(140, 18, 22, 54, "#5c2a26").r(143, 21, 16, 26, "#ffdf9a").r(166, 54, 5, 8, "#fff0c0").r(4, 70, 166, 5, "#3a2024");
  for (const x of [36, 128]) b.ell(x, 76, 12, 12, "#1d1724").ell(x, 76, 6, 6, "#8b8590");
});
const duck = [0, 1].map((f) => sprite(22, 20, (b) => b.ell(9, 11, 7, 5, "#e9dfc6").r(3, 8, 3, 3, "#e9dfc6").r(13, 4, 5, 7, "#e9dfc6").r(18, 6, 3, 2, "#d9903a").r(15, 6, 1, 1, "#1d1724").r(6, 10, 6, 2, "#c9b98a").r(f ? 6 : 8, 16, 2, 3, "#d9903a").r(f ? 11 : 9, 16, 2, 3, "#d9903a")));
const small = [0, 1].map((f) => sprite(14, 13, (b) => b.ell(6, 7, 3, 3, "#f0cf6a").r(8, 3, 4, 4, "#f0cf6a").r(11, 5, 2, 1, "#d9903a").r(10, 4, 1, 1, "#1d1724").r(f ? 4 : 6, 10, 1, 2, "#d9903a")));

const lamp = sprite(12, 14, (b) => b.r(3, 4, 6, 8, "#ffe3a6").r(4, 5, 4, 5, "#fffbe6").r(4, 1, 4, 3, "#8a6a3a"), null);
// His own shape with nothing in it.
const shades = new WeakMap();
const shape = (img) => {
  if (!shades.has(img)) {
    const c = canvas(img.width, img.height);
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#a9d4e6";
    g.fillRect(0, 0, c.width, c.height);
    shades.set(img, c);
  }
  return shades.get(img);
};

// ------------------------------------------------------------ small helpers
const come = (t, id, x, y, more) => t.actor(`way-${id}`, x, y, { sheet: t.guest(`way-${id}`), mute: true, vanish: true, ...more });
const pal = (t) => (t.company()?.id === "ciri" ? t.people().find((p) => p.id === "ciri") : null);

// ------------------------------------------------------------------ the cart
function* stuck(t, w) {
  const at = { x: 648, y: 312 };
  const p = come(t, "puller", 696, 314, { face: "right" });
  w.extras = () => [{ img: mud, x: at.x - 8, y: at.y + 5, z: at.y - 30 }, put(cart, { x: at.x + (w.jolt || 0), y: at.y })];
  t.on.sound("creak");
  t.cry(p, ["Hup! ... No.", "HUP! ... No.", "Come on, you nuts."]);
  let wait = 0;
  yield (dt) => {
    if ((wait += dt) > 5) {
      wait = 0;
      t.on.sound("creak");
      t.cry(p, ["Hup! ... No.", "It’s only mud. It’s only mud.", "HUP!"]);
    }
    return near(t, at, 110);
  };
  yield say(t, p, "Evening! Don’t mind me. It’s eleven coconuts too many.", "tired");
  yield* press(t, w, at.x - 44, at.y + 2, "Get behind the cart");
  yield say(t, p, "Oh! Good man. Push when I say hup. Not before. Everybody pushes before.", "happy");
  let good = 0;
  while (good < 3) {
    yield 0.8 + Math.random() * 1.5;
    t.speak(p, "HUP!", "excited");
    t.on.sound("land");
    let hit = false;
    let early = false;
    w.act = { x: at.x - 44, y: at.y + 2, r: 60, verb: "Push!", run: () => (hit = true) };
    let k = 0;
    yield (dt) => hit || (k += dt) > 1.15;
    w.act = { x: at.x - 44, y: at.y + 2, r: 60, verb: "Wait for it", run: () => (early = true) };
    if (hit) {
      good++;
      t.on.sound("creak");
      for (let i = 0; i < 5; i++) t.burst(at.x - 16, at.y, "#5a4030");
      w.jolt = good * 6;
      yield say(t, p, ["It moved! It MOVED!", "Again! It’s frightened of us!", "THERE she goes!"][good - 1], "excited");
    } else yield say(t, p, early ? "Before! That was before!" : "After. That was after. It’s a very small hup.", "laughing");
    if (early) t.think("I pushed before. Everybody pushes before.");
  }
  w.act = null;
  t.on.flag("way-cart");
  t.think("It’s only pushing. But you have to listen first.");
  yield say(t, p, "Here. For the road. No, take it. It’s the eleventh.", "warm");
  const c = pal(t);
  if (c) yield say(t, c, "I could’ve blinked it out. You looked like you were enjoying it.", "smug");
  w.extras = () => [put(cart, { x: p.x - 48, y: p.y - 2 })];
  yield t.goes(p, 744, 308, 46);
}
function* back(t, w) {
  const x = t.me.x + (t.me.x > 900 ? -260 : 260);
  const dir = x < t.me.x ? 1 : -1;
  const p = come(t, "puller", x, 318, { face: dir > 0 ? "right" : "left" });
  w.extras = () => [put(cart, { x: p.x - dir * 48, y: p.y - 2 })];
  t.on.sound("bell");
  yield t.goes(p, t.me.x - dir * 50, 318, 70);
  if (on(t, "way-cart")) {
    yield say(t, p, "It’s HIM! The one who waits for the hup!", "excited");
    yield say(t, p, "I told my wife. Thirty years I’ve been stuck in that hole. First man who listened.", "warm");
  } else {
    yield say(t, p, "You went past me at the crossroad. No, no, it’s all right!", "calm");
    yield say(t, p, "Somebody came. It took till the moon had moved. I ate one of the coconuts. It was a nice evening, really.", "warm");
    t.think("I’d counted eleven coconuts from the road. I didn’t stop, but I counted them.");
  }
  yield t.goes(p, x + (t.me.x - x) * 2.2, 318, 70);
}

// ---------------------------------------------------- a letter, read out loud
function* letter(t, w) {
  const p = come(t, "reader", 316, 302, { face: "right" });
  yield () => near(t, p, 84);
  yield say(t, p, "Son. Have you got eyes?", "calm");
  yield say(t, p, "I sat on my glasses. On Tuesday. And this came.", "shy");
  yield* press(t, w, p.x + 30, p.y + 4, "Take the envelope");
  t.on.sound("paper");
  yield say(t, p, "It’s my brother’s writing. I can tell that much. We don’t... It’s been a while.", "worried");
  const how = yield* ask(t, w, {
    place: "An envelope, opened very carefully",
    title: "Read it to him.",
    text: ["“I’m still angry about the house. I’ve been angry for six years, and I’m tired.", "The mango tree’s come good. It’s too many for one person.", "You don’t have to answer this. I only wanted it to be your turn.”"],
    options: [["true", "Read every word"], ["soft", "Leave out the part about being angry"], ["ask", "“The first line’s hard. Do you want it?”"]],
  });
  if (!how) {
    yield say(t, p, "No. No, you’re right. It’s private. I’ll wait for a pair of glasses.", "calm");
    return t.on.flag("way-letter-no");
  }
  t.on.flag(`way-letter-${how === "soft" ? "soft" : "true"}`);
  if (how === "soft") {
    yield say(t, p, "Mangoes? That’s all? ... He never mentioned the house?", "surprised");
    t.think("I said no. I said it very quickly.");
    yield say(t, p, "Well. Well! Then I’ll go. I’ll just go, and I’ll say, how’s the tree.", "happy");
  } else {
    if (how === "ask") yield say(t, p, "... If it’s hard, it’s him. Go on. All of it.", "calm");
    yield say(t, p, "Still angry. ... HA. He’s still angry! He WROTE it!", "laughing");
    yield say(t, p, "Six years I thought he didn’t care enough to be.", "sad");
  }
  yield 0.6;
  yield say(t, p, "How long did it take him to post it, d’you think?", "curious");
  t.think("... Eleven nights, I’d say. About that.");
  yield 1.6;
  yield t.goes(p, 384, 400, 52);
  yield t.goes(p, 390, 452, 52);
}
function* mango(t, w) {
  const p = come(t, "reader", t.me.x + 190, 330, { face: "left" });
  yield t.goes(p, t.me.x + 44, 330, 70);
  if (on(t, "way-letter-true")) {
    yield say(t, p, "Eyes! It’s you! I went. We shouted for an hour!", "excited");
    yield say(t, p, "Then he cut a mango in half and gave me the side with no stone in it. Forty years since he did that.", "warm");
    yield say(t, p, "Here. This one’s yours. Post your things, son. Whatever they are.", "warm");
    t.think("I didn’t tell him I had anything to post.");
  } else {
    yield say(t, p, "Eyes. ... I went. It was nice. We had mangoes.", "calm");
    yield say(t, p, "He said, “So you’re not cross about the first line?” I said, “What first line?”", "sad");
    yield say(t, p, "You meant it kindly. I know. But it was the only line that was only for me.", "calm");
    t.think("I tidied it. I do that. ... I shouldn’t do that.");
  }
  yield 0.8;
  yield t.goes(p, t.me.x + 260, 330, 70);
}

// ----------------------------------------------------------------- the ducks
function* ducks(t, w) {
  const line = Array.from({ length: 7 }, (_, i) => ({ i, x: 330 + i * -4, y: 372 + i * 15 }));
  const trail = [];
  const [mum, ...kids] = line;
  const to = { x: 330, y: 196 };
  let k = 0;
  let scared = 0;
  let calmed = false;
  w.extras = (time) => line.filter((d) => d.y > 200).map((d) => put((d.i ? small : duck)[mum.go ? Math.floor(time * 8 + d.i) % 2 : 0], d, { shade: d.i ? 8 : 14 }));
  t.on.sound("chirp");
  t.think("... Is that a queue?");
  yield (dt) => {
    // They only cross for somebody who has stopped, or who's a long way off.
    const close = near(t, mum, 130) || kids.some((d) => near(t, d, 90));
    const loud = close && (t.me.moving || t.bike.on);
    scared = loud ? 1.1 : Math.max(0, scared - dt);
    if (loud && !w.told && near(t, mum, 100)) {
      w.told = true;
      t.think("She’s looking at my feet. If I stop, she’ll go.");
    }
    if (close && !t.me.moving) calmed = true;
    mum.go = !scared && (w.near ||= near(t, mum, 210));
    if (mum.go) {
      mum.y -= 21 * dt;
      mum.x = to.x + Math.sin(mum.y / 26) * 8;
      if ((k += dt) > 0.12) {
        k = 0;
        trail.unshift([mum.x, mum.y]);
      }
      for (const d of kids) {
        const p = trail[d.i * 5];
        if (p) [d.x, d.y] = p;
        else d.y -= 21 * dt;
      }
    }
    return kids[5].y < 204;
  };
  t.on.sound("chirp");
  if (calmed) {
    t.on.flag("way-ducks");
    t.think(t.wetness ? "Seven of them, in the rain, and I’m the only one who minds it." : "Seven. The last one looked back at me. I nodded. It seemed right.");
    const c = pal(t);
    if (c) yield say(t, c, "You held up the whole road for a duck.", "laughing");
  } else t.on.flag("way-ducks-far");
  yield 1;
}

// --------------------------------------------------------- the ten past two bus
function* stop(t, w) {
  const seat = { x: 640, y: 268 };
  const p = come(t, "waiter", seat.x, seat.y + 2, { sit: "front" });
  w.extras = () => [{ img: kerb, x: seat.x + 12, y: seat.y + 5, z: seat.y - 2 }, put(suitcase, { x: seat.x - 36, y: seat.y + 8 })];
  yield () => near(t, seat, 96);
  yield say(t, p, "Is it far behind you? The bus?", "curious");
  yield* press(t, w, seat.x + 28, seat.y + 12, "Sit down and wait with her", 64);
  t.sit(seat.x + 27, seat.y + 2, "front");
  t.on.sound("sit");
  const up = () => !t.me.sit;
  const lines = [
    ["It’s the ten past two. It’s only ever four minutes late.", "calm"],
    ["I’ve got a job. In the city. I start on Friday.", "shy"],
    ["I’ve been nearly leaving all night. It’s very tiring, nearly.", "tired"],
    ["Everybody I told said “good for you”, and then they went to bed.", "sad"],
    ["You don’t have to talk. It’s nice, somebody not asking me if I’m sure.", "warm"],
  ];
  for (const [text, mood] of lines) {
    let k = 0;
    yield (dt) => (k += dt) > 3.4 || up();
    if (up()) {
      yield say(t, p, "That’s all right. Thank you for the four minutes.", "warm");
      return t.on.flag("way-bus-some");
    }
    yield say(t, p, text, mood);
  }
  yield 2;
  t.think("I looked at my watch. It’s 2:14. It’s going to be 2:14 for her as well.");
  yield 3;
  yield say(t, p, "Go on. You’ve got somewhere to be. If it comes, I’ll wave.", "happy");
  t.on.flag("way-bus");
  yield 1;
  // She stays. She's there every time, until there's a Friday.
  yield () => false;
}
function* leaves(t, w) {
  const seat = { x: 640, y: 268 };
  const p = come(t, "waiter", seat.x - 14, seat.y + 26, { face: "left" });
  const b = { x: 930, y: 322 };
  w.extras = () => [{ img: kerb, x: seat.x + 12, y: seat.y + 5, z: seat.y - 2 }, ...(b.x < 900 ? [put(bus, b)] : []), ...(w.gone ? [] : [put(suitcase, { x: p.x - 20, y: p.y })])];
  yield () => near(t, seat, 260);
  t.on.sound("horn");
  yield (dt) => (b.x = Math.max(700, b.x - 90 * dt)) <= 700;
  yield say(t, p, on(t, "way-bus") ? "It CAME! You! It came! It’s Friday!" : "It came! It’s FRIDAY! It really came!", "excited");
  yield 0.8;
  if (on(t, "way-bus")) yield say(t, p, "I’m still not sure! I’m going ANYWAY!", "laughing");
  yield t.goes(p, 690, 326, 74);
  w.gone = true;
  t.stage = t.stage.filter((q) => q !== p);
  t.on.sound("door");
  yield 1.4;
  t.on.sound("horn");
  t.on.flag("way-gone");
  yield (dt) => (b.x += 70 * dt) > 900;
  t.think("She waved. She said she would.");
  yield 4;
  t.think("The bench is only a bench now.");
}

// ------------------------------------------------- the light across the water
function* echo(t, w) {
  const pool = { x: 250, y: 500 };
  yield () => near(t, pool, 130) && t.me.y > pool.y;
  const q = { x: 0, y: 436, up: 0 };
  let waved = false;
  const place = () => (q.x = pool.x - (t.me.x - pool.x) * 0.9);
  place();
  let seen = 0;
  w.extras = () => {
    const s = t.me.sheet;
    const face = { left: "right", right: "left" }[t.me.face] || "down";
    const row = s[face] || s.down;
    const img = row[t.me.moving ? Math.floor(t.time * 9) % (row.length || 1) : 0] || s.down[0];
    return [{ img: lamp, x: Math.round(q.x) + 13, y: q.y - 16, z: q.y + 1, ghost: Math.max(0, seen) }, { img: shape(img), x: Math.round(q.x), y: q.y, z: q.y, ghost: Math.max(0, Math.min(0.75, seen)) }];
  };
  t.on.sound("wind");
  t.think("There’s somebody on the other side of the pond.");
  yield (dt) => {
    place();
    seen += dt * 0.7;
    return seen > 1.6;
  };
  yield (dt) => {
    place();
    w.go = (w.go || 0) + (t.me.moving ? dt : 0);
    return w.go > 1.2 || !near(t, pool, 190);
  };
  if (!near(t, pool, 190)) return;
  t.think("He goes when I go.");
  yield (() => {
    const s = still(t, 2.2);
    return (dt) => {
      place();
      return s(dt) || !near(t, pool, 190);
    };
  })();
  if (!near(t, pool, 190)) return;
  t.think("He stops when I stop. He looks tired. He looks like he’s forgotten to eat.");
  w.act = { get x() { return t.me.x; }, get y() { return t.me.y; }, r: 60, verb: "Wave to him", run: () => (waved = true) };
  yield () => (place(), waved || !near(t, pool, 190));
  w.act = null;
  if (!waved) return t.on.flag("way-echo-no");
  t.show(t.me, "heart");
  yield 1.3;
  t.think("He waved first. I’m nearly sure he waved first.");
  t.on.flag("way-echo");
  yield (dt) => (place(), (seen -= dt * 0.6) < 0);
  w.extras = null;
  yield 1.4;
  t.think("I hope there’s somebody waiting up for him.");
}

// --------------------------------------------- one line of a song, on the hill
const TUNE = [392, 440, 494, 494, 440, 392, 440, 494];
function* singer(t, w) {
  const p = come(t, "singer", 540, 330, { face: "right" });
  const bars = function* (n) {
    for (const f of TUNE.slice(0, n)) {
      t.on.sound("note", f * 1.5);
      t.show(p, "note", 0.5);
      yield 0.32;
    }
  };
  for (let i = 0; i < 3 && !near(t, p, 150); i++) {
    yield* bars(6);
    yield 1.5;
  }
  yield () => near(t, p, 130);
  p.face = t.toward(p);
  yield say(t, p, "Oh! No. Nothing. I wasn’t.", "scared");
  yield say(t, p, "I can’t do it if somebody’s LOOKING.", "shy");
  t.think("Then I could look at something else.");
  // Not near, not far. With his back to her, and not moving.
  const away = () => near(t, p, 150) && t.toward(t.me, p) !== t.me.face;
  yield still(t, 1.4, away);
  p.face = "right";
  for (const [text, notes] of [["One for the pot, and one for the door...", 8], ["and one for whoever’s late.", 6]]) {
    t.speak(p, text, "calm");
    let ok = true;
    for (const f of TUNE.slice(0, notes)) {
      t.on.sound("note", f * 1.5);
      yield 0.32;
      if (!away()) ok = false;
    }
    if (!ok) {
      yield say(t, p, "You looked!", "surprised");
      yield still(t, 1.2, away);
    }
    yield 0.6;
  }
  yield say(t, p, "... I did it. I did the whole line. Did you hear?", "excited");
  t.think("I didn’t hear anything. I heard all of it.");
  yield say(t, p, "He’s got a stall, the man it belongs to. He sings it to the charcoal. He thinks nobody knows it.", "warm");
  t.on.flag("way-song");
  yield 1;
  yield say(t, p, "Everybody knows it.", "laughing");
  yield t.goes(p, 150, 370, 56);
}

// ------------------------------------------------------- when, and how often
const free = (t) => !partOf(t);
const HURRY = [["r3-on", "r4"], ["r6-on", "r6-home"], ["r6-ask", "r6"], ["owl-on", "owl"], ["pk-on", "pk"]];
const busy = (t) => HURRY.some(([a, z]) => on(t, a) && !on(t, z));
export const ROAD = [
  { id: "cart", at: "crossroad", play: stuck, when: (t) => free(t) && beat(t.flags) >= 3, missed: "way-cart-no" },
  { id: "ducks", at: "crossroad", play: ducks, when: (t) => free(t) && beat(t.flags) >= 5 },
  { id: "letter", at: "crossroad", play: letter, when: (t) => free(t) && beat(t.flags) >= 7, missed: "way-letter-no" },
  { id: "echo", at: "forest", play: echo, when: (t) => free(t) && beat(t.flags) >= 8 && !t.company() },
  { id: "singer", at: "hill", play: singer, when: (t) => free(t) && on(t, "sp2") },
  { id: "back", at: "street", play: back, when: (t) => free(t) && (on(t, "way-cart") || on(t, "way-cart-no")) },
  { id: "bus", at: "crossroad", play: stop, stays: true, when: (t) => free(t) && beat(t.flags) >= 11 },
  { id: "mango", at: "street", play: mango, when: (t) => free(t) && (on(t, "way-letter-true") || on(t, "way-letter-soft")) },
  ...UPSTAIRS.map((e) => ({ at: "lane", ...e, when: (t) => free(t) && e.when(t) })),
  { id: "leaves", at: "crossroad", play: leaves, when: (t) => partOf(t) === 7 && !on(t, "way-gone") },
];
const seen = (t) => (Array.isArray(t.vars.way) ? t.vars.way : []);
// At most one a visit, and two quiet visits in between.
function choose(t) {
  const gap = t.wayGap ?? 1;
  if (busy(t) || (t.sceneId === "street" && Math.abs(t.me.x - 880) < 200)) return null;
  const again = ROAD.find((e) => e.stays && e.at === t.sceneId && seen(t).includes(e.id) && e.when(t));
  // On the road they come in the order they were written. In the lane, any.
  const list = ROAD.filter((e) => e.at === t.sceneId && !seen(t).includes(e.id) && e.when(t));
  const next = list[t.sceneId === "lane" ? Math.floor(Math.random() * list.length) : 0];
  return (gap <= 0 || next?.id === "leaves" ? next : null) || again || null;
}
export function wayside(t, dt) {
  if (t.wayHop !== t.hop) {
    drop(t);
    t.wayHop = t.hop;
    t.wayGap = (t.wayGap ?? 1) - 1;
    t.wayWait = 2.2;
    t.wayDone = false;
  }
  let w = t.way;
  if ((w?.thread || w?.come) && broken(t, w)) return finish(t, w);
  // Not now. Whoever was out here for something else has run for it.
  if (w && t.danger) {
    for (const p of t.stage) if (p.mute) Object.assign(p, { vanish: false, flees: true });
    t.stage = t.stage.filter((p) => !p.mute);
    t.way = null;
    t.wayDone = true;
    w = null;
  }
  // A mission he's in the middle of comes before anybody on the road.
  if (!w && !t.trip && !t.held && !t.bike.on && !t.danger) {
    const e = ERRANDS.find((q) => q.at === t.sceneId && q.when(t));
    if (e) {
      w = t.way = { e, cue: 0, met: true, errand: true };
      w.run = e.play(t, w);
    }
  }
  // Somebody has come for him, and was here before he was.
  if (!w && !t.trip && !t.danger && (w = comes(t))) {
    t.way = w;
    t.knotHop = t.hop;
    t.wayDone = true;
  }
  // The neighbours have things to settle with each other. One of them a visit.
  if (!w && !t.trip && !t.danger && t.wayWait <= 0 && t.knotHop !== t.hop && !t.bike.on && (w = due(t))) {
    t.way = w;
    t.knotHop = t.hop;
  }
  if (!w) {
    if (t.wayDone || t.trip || t.held || t.danger || (t.wayWait -= dt) > 0) return;
    const e = choose(t);
    t.wayDone = true;
    if (!e) return;
    t.way = { e, cue: 0 };
    t.way.run = e.play(t, t.way);
    if (!seen(t).includes(e.id)) t.wayGap = 2;
    return;
  }
  // Waiting for him is not the same as having met him.
  if (typeof w.cue === "number") {
    if ((w.cue -= dt) > 0) return;
  } else if (w.cue && !w.cue(dt)) return;
  w.met ||= t.stage.some((p) => p.mute && near(t, p, 120)) || !w.e.missed;
  const { value, done } = w.run.next();
  if (t.way !== w) return;
  if (!done) return void (w.cue = value ?? 0);
  finish(t, w);
}
function finish(t, w) {
  if (!w.errand && !w.thread && !w.come && !seen(t).includes(w.e.id)) t.set("way", [...seen(t), w.e.id]);
  t.stage = t.stage.filter((p) => !p.mute && !(w.errand && /^(courier|tenma|cahara)$/.test(p.id)));
  t.way = null;
}
// He walked on. If he'd got as far as looking at it, that's what happened.
function drop(t) {
  const w = t.way;
  if (!w) return;
  t.way = null;
  if (w.errand || w.thread || w.come) return;
  if (!w.met && w.e.id !== "bus") return;
  if (!seen(t).includes(w.e.id)) t.set("way", [...seen(t), w.e.id]);
  if (w.e.missed && ![...t.flags].some((f) => f.startsWith(`way-${w.e.id}`))) t.on.flag(w.e.missed);
}
export function roadside(scenes) {
  for (const id of ["street", "lane", "crossroad", "forest", "hill", "mill", "warung", "archive"]) {
    const s = scenes[id];
    const [tick, actors] = [s.tick, s.actors];
    s.tick = function (t, state, dt) {
      wayside(t, dt);
      return tick?.call(s, t, state, dt);
    };
    s.actors = function (state, time, t) {
      return [...(actors?.call(s, state, time, t) || []), ...(t.way?.e.at === id ? t.way.extras?.(time) || [] : [])];
    };
    (s.props ||= []).push({
      id: "way-act",
      get x() { return s.wayAct?.x ?? -999; },
      get y() { return s.wayAct?.y ?? -999; },
      reach: 60,
      first: true,
      quiet: true,
      gone: (_, t) => !(s.wayAct = t.way?.e.at === id ? t.way.act : null) || dist(t.me, s.wayAct) > s.wayAct.r,
      verb: () => s.wayAct?.verb,
      act: (_, t) => (t.way?.act?.run(), ["tap", ""]),
    });
  }
}
