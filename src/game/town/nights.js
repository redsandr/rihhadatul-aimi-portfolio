// The nights after the last knock. He sleeps, he dreams, he lies there; he
// tells himself to eat. Nothing here is a mission, and none of it is marked.
import { atBed, bedside } from "./bed.js";
import { canvas } from "./brush.js";
import { dist, near, on, partOf } from "./way.js";

export const low = (t) => partOf(t) === 7 && on(t, "knock");
const BED = { x: 460, y: 292 };
const count = (t, key) => Number(t.vars[key]) || 0;
const next = (t, key, list) => {
  const n = count(t, key);
  t.set(key, n + 1);
  return list[n % list.length];
};

// Only his head, and a blanket with somebody in it.
const beds = {};
export const tucked = (me, time, still) => {
  // `pull`: how far up the blanket is. `cat`: somebody is lying on it as well.
  const { shut, mood = "sad", pull = 1, cat = false, grip = false } = me.sit.bed;
  const blink = !shut && !still && time % 5.2 < 0.16;
  const up = still ? 0 : Math.round(Math.sin(time * (shut ? 1.3 : 0.9)) * 0.8);
  const talk = Boolean(me.said?.talk) && !still && mood !== "sad" && Math.floor(time * 8) % 2 === 1;
  const drop = Math.round((1 - pull) * 24);
  const key = [shut || blink, up, mood, talk, drop, cat, grip].join();
  if (beds[key]) return beds[key];
  const face = me.sheet.look(mood, shut || blink, talk, false);
  const c = canvas(60, 74);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  // The bed on the map is made, with its own blanket on. This is the same
  // blanket, so where it has been pulled away there's only the mattress.
  g.fillStyle = "#e4d6b4";
  g.fillRect(3, 26, 54, 44);
  g.fillStyle = "#cbb992";
  g.fillRect(3, 26, 2, 44);
  g.fillRect(55, 26, 2, 44);
  const cut = 27 + drop;
  g.drawImage(face, 0, 0, face.width, cut, Math.round(30 - face.width / 2), 0, face.width, cut);
  const box = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  g.save();
  g.beginPath();
  g.rect(0, 0, 60, 70);
  g.clip();
  g.translate(0, drop);
  box(4, 25 - up, 52, 5, "#e9e6ee");
  box(4, 29 - up, 52, 1, "#b9b2c4");
  box(3, 30 - up, 54, 40 + up, "#8f2f35");
  box(3, 30 - up, 54, 3, "#a8453d");
  for (let y = 38; y < 66; y += 9) for (let x = 8 + (y % 2) * 6; x < 54; x += 12) box(x, y - up, 3, 3, "#c4a05a");
  // Where he is, under it.
  box(17, 31 - up, 2, 36, "#6f232c");
  box(41, 31 - up, 2, 36, "#6f232c");
  box(19, 32 - up, 4, 34, "#a23c3c");
  if (cat) box(22, 60, 26, 9, "#6f232c"), box(24, 58, 22, 2, "#7d2a31"), box(20, 62, 2, 6, "#a23c3c"), box(48, 62, 2, 6, "#a23c3c");
  // Two hands on the edge of it, for as long as he's pulling.
  if (grip) for (const x of [15, 40]) box(x - 1, 24 - up, 7, 7, "#1d1724"), box(x, 25 - up, 5, 5, "#eab88f"), box(x, 29 - up, 5, 1, "#c98d68");
  g.restore();
  return (beds[key] = c);
};

// ------------------------------------------------------------ what he dreams
const come = (t, id, x, y, more) => t.actor(id, x, y, { mute: true, vanish: true, ...more });
const press = function* (t, w, x, y, verb, r = 44) {
  let done = false;
  w.act = { x, y, r, verb, run: () => (done = true) };
  yield () => done;
  w.act = null;
};
const TALK = [
  ["cook", "Who’s finished the rice?"], ["courier", "Not me!"], ["nenek", "He’s got it in his lap."], ["ashley", "That’s MY fork."],
  ["andrew", "It’s everybody’s fork."], ["ciri", "Pass the red stuff."], ["sebastian", "Is there coffee?"], ["theresa", "Elbows, love."],
  ["fran", "One egg. Two eggs."], ["fisher", "Hm."], ["ciri", "The OTHER red stuff."], ["cook", "Whose shoe is this?"],
  ["courier", "... Me."], ["nenek", "Eat it while it’s hot."],
];
const DREAMS = [
  {
    id: "road", scene: "crossroad", at: [330, 320], hour: 1.4,
    *play(t, w) {
      const p = come(t, "ciri", 460, 318, { face: "right" });
      const lines = ["Keep up, Sebas!", "It isn’t far!", "You’re walking like somebody with a bag on!", "I can see it from here!"];
      yield 1.4;
      for (const line of lines) {
        t.speak(p, line, "happy");
        let k = 0;
        yield (dt) => {
          k += dt;
          // However fast he goes, it's always the same few steps.
          const gap = p.x - t.me.x;
          if (gap < 124 && p.x < 760) t.walk(p, { x: p.x + 60, y: 318 }, dt, 104);
          else {
            p.moving = false;
            p.face = "left";
          }
          return k > 5.2;
        };
      }
      p.face = "left";
      p.moving = false;
      yield t.says(p, "Again tomorrow?", "warm");
      t.think("Yes. YES. Wait. Hang on, I’m...");
      yield (dt) => t.walk(p, { x: Math.min(840, p.x + 150), y: 318 }, dt, 74);
    },
    wake: ["My legs ache. ... From a dream. That’s efficient.", "She’d slowed down for me. She was slowing down the whole time."],
  },
  {
    id: "breakfast", scene: "street", at: [930, 406], hour: 8.4,
    *play(t) {
      const seats = [["ciri", 896, 388, 1], ["nenek", 836, 414, 1], ["sebastian", 800, 436, 1], ["theresa", 870, 440, 1], ["courier", 908, 440, 1], ["fran", 966, 420, 1], ["fisher", 762, 444, 1], ["ashley", 1000, 408], ["andrew", 1022, 414], ["cook", 822, 396]];
      const who = Object.fromEntries(seats.map(([id, x, y, sits]) => [id, come(t, id, x, y, { sit: sits ? "front" : null, face: sits ? "down" : x > 930 ? "left" : "right" })]));
      t.sit(930, 388, "front");
      t.look = { x: 880, y: 392 };
      yield 1.2;
      for (const [id, line] of TALK) {
        t.speak(who[id], line, "happy");
        yield 1.25;
      }
      yield 1.2;
      t.speak(who.theresa, "Did you sleep, Sebas?", "warm");
      yield 2.6;
      t.think("I’m...");
      yield 1.2;
      t.look = null;
    },
    wake: ["Nothing happened in it. Somebody lost a shoe. That was the whole dream.", "... I want it back."],
  },
  {
    id: "oven", scene: "mill", at: [400, 330], hour: 5.6,
    *play(t, w) {
      const p = come(t, "theresa", 520, 262, { face: "up" });
      yield 1.2;
      yield () => near(t, p, 92);
      yield t.says(p, "Have you eaten?", "calm");
      p.face = "up";
      for (const [mine, hers] of [["...", "I can’t hear you, love."], ["... ... ...", "Say it again. The wheel’s loud."]]) {
        yield* press(t, w, p.x, p.y + 20, "Answer her", 110);
        t.think(mine);
        yield 1.9;
        t.speak(p, hers, "calm");
        p.face = "up";
        yield 2.4;
      }
      yield* press(t, w, p.x, p.y + 20, "Shout it", 110);
      t.think("Theresa, I...");
      yield 2.4;
      t.stage = t.stage.filter((q) => q !== p);
      yield 2.2;
      t.think("The wheel’s stopped.");
      yield 2.6;
    },
    wake: ["I was saying it. I was saying it the whole time.", "I said it once more, to the ceiling. It came out fine."],
  },
  {
    id: "box", scene: "street", at: [560, 400], hour: 2.2,
    *play(t, w) {
      yield 1;
      t.think("The letter’s back in my pocket.");
      yield 1.6;
      for (const line of ["It went in. ... It’s in my pocket.", "It went in. I heard it go in. It’s in my pocket, and it’s warm.", "There are two of them now."]) {
        yield* press(t, w, 484, 408, "Post it", 60);
        t.on.sound("stamp");
        yield 0.8;
        t.think(line);
        yield 2.2;
      }
      const p = come(t, "sebastian", 392, 424, { face: "right" });
      yield t.says(p, "You already did that one, kid.", "tired");
      t.think("I did?");
      yield 1.8;
      yield t.says(p, "Yeah. Go home. There’s nobody left to hold the door for.", "calm");
      yield 1;
    },
    wake: ["I checked the pocket. ... I did that one.", "He sounded tired. I hope that’s only how I dream him."],
  },
  {
    id: "count", scene: "home", at: [300, 250], hour: 3,
    *play(t) {
      const p = come(t, "fran", 214, 236, { face: "right" });
      yield 1.2;
      yield t.says(p, "One bed. One coat. One plate.", "calm");
      yield t.goes(p, 330, 250, 40);
      yield t.says(p, "One fork. One toothbrush.", "calm");
      t.think("You can stop counting, Fran. It’s all right now.");
      yield 3;
      yield t.says(p, "I have stopped. That’s all of it.", "curious");
      yield 1.6;
      yield t.says(p, "It didn’t take very long, did it?", "sad");
      yield 1.8;
    },
    wake: ["One pillow. ... Stop it.", "I bought a second fork. I don’t know who I think I’m fooling. It’s a drawer."],
  },
  {
    id: "window", scene: "street", at: [760, 280], hour: 3.4,
    *play(t, w) {
      yield 1.4;
      t.think("There’s nobody. ... My light’s on.");
      yield* press(t, w, 600, 236, "Look in at my window", 60);
      t.think("There’s somebody at my table. He’s put two cups out. He’s talking to somebody I can’t see.");
      yield 5;
      yield* press(t, w, 544, 236, "Knock", 80);
      t.on.sound("knock");
      yield 1.6;
      t.think("He looked round. He looked happy. Then he said, “It’s nothing. It’s only the wind.”");
      yield 5.4;
    },
    wake: ["I got up and checked the door. There wasn’t anybody. I said sorry to it anyway.", "I don’t know which one of us I’d rather be."],
  },
];
// Nights when nothing comes, and he watches it not come.
const AWAKE = [
  ["3:10.", "It isn’t even quiet. The fridge is talking. It’s only that nobody’s answering it.", "If I turn over, the other side’s colder."],
  ["There’s a crack in the ceiling that looks like a goat.", "I used to lie here and hear the wheel. Very low, through the console.", "I didn’t know I was listening to it."],
  ["What did I do today? I walked to the end of the street, and I walked back.", "Six people asked how I was. I said “fine” six times. I’m getting good at it.", "I think this is just what it’s like now."],
  ["I had something to tell somebody. It was quite funny.", "... No. It’s gone.", "It wasn’t that funny."],
];
const DOZE = ["Ten minutes.", "I’ll just lie here till I’m tired. Or till I’m not.", "Early night. There’s nothing keeping me up.", "Goodnight. ... I still say it. I don’t know who’s meant to say it back."];
const MORNING = ["Morning. ... Another one.", "I slept. It didn’t help, but I slept.", "It’s light. I thought I’d be better at this by now.", "Get up. Wash your face. Eat something. That’s three things. That’s a day.",
  "Grey. Not raining. Just grey.", "I woke up before the alarm. I haven’t set an alarm in weeks.", "The kettle first. Then I’ll see.", "I had a good reason to get up, a minute ago. It’ll come back.", "Somebody’s frying onions. So there’s a town.", "I made the bed. Nobody asked me to. I think that’s progress."];
// Dreams first, with a bad night in between, and then whatever comes.
const plan = (n) => (n % 3 === 1 ? { awake: AWAKE[((n - 1) / 3) % AWAKE.length] } : { dream: DREAMS[(n - Math.floor((n + 1) / 3)) % DREAMS.length] });

// -------------------------------------------------------------- lying down
const lieIn = (t, shut) => {
  t.sit(BED.x, BED.y, "front");
  Object.assign(t.me.sit, { back: t.free(424, 306), bed: { shut } });
};
const dim = (t, to, sec) => (dt) => {
  t.dim = Math.max(0, Math.min(1, (t.dim || 0) + (Math.sign(to - (t.dim || 0)) * dt) / sec));
  return Math.abs(t.dim - to) < 0.02;
};
const move = (t, w, scene, spot) => {
  w.moving = true;
  t.swap(scene);
  if (spot) Object.assign(t.me, t.free(...spot), { face: "down" });
  t.stage = [];
  t.snap();
  w.moving = false;
};
function* night(t, w) {
  const n = count(t, "slept");
  yield 1;
  t.think(DOZE[n % DOZE.length]);
  yield 3.4;
  t.me.sit.bed.shut = true;
  yield 1.4;
  yield dim(t, 1, 1.8);
  t.set("slept", n + 1);
  t.set("ate", 0);
  const { dream, awake } = plan(n);
  yield 0.8;
  if (awake) {
    t.set("dreamt", "");
    t.clock = 3.15;
    t.settled = false;
    t.me.sit.bed.shut = false;
    yield dim(t, 0, 2.4);
    for (const line of awake) {
      yield 2.6;
      t.think(line);
      yield 2 + line.length * 0.06;
    }
    // He can lie here as long as he likes. The window does get lighter.
    for (;;) {
      yield 14;
      t.clock += 1;
      if (t.clock % 24 > 6 && t.clock % 24 < 8) break;
      t.think("...");
    }
    t.think("It’s getting light. I didn’t see it start.");
    return;
  }
  w.dream = dream;
  t.set("dreamt", dream.id);
  t.on.dream?.(true);
  move(t, w, dream.scene, dream.at);
  yield dim(t, 0, 1.6);
  yield* dream.play(t, w);
  w.act = null;
  yield dim(t, 1, 1.4);
  w.dream = null;
  t.on.dream?.(false);
  t.clock = 6.6;
  move(t, w, "home");
  t.settled = false;
  lieIn(t, true);
  yield 1.2;
  yield dim(t, 0, 1.8);
  t.me.sit.bed.shut = false;
  yield 1.8;
  for (const line of dream.wake) {
    t.think(line);
    yield 3 + line.length * 0.055;
  }
  yield 3;
  t.think(MORNING[n % MORNING.length]);
  yield 4;
}

// ------------------------------------------------- what he tells himself
const HUNGRY = [
  "Eat something, Sebas. ... Nobody else is going to say it.",
  "Breakfast. Lunch. Supper. Three. I’ve audited bigger numbers than that.",
  "Coffee isn’t a meal. She’d say it like it was a fact about bread.",
  "I should eat at a normal time. I should find out what a normal time is.",
  "Rice. Egg. Sit down first. In that order.",
  "I said I’d eat properly. I said it to an empty chair, but I said it.",
  "My stomach’s making a noise. There used to be somebody who laughed at that.",
];
const HEAVY = [
  "Everybody’s fine. I’ve checked. Everybody’s got somewhere to be.",
  "It’s a nice day. I don’t know who to tell.",
  "I thought it’d feel more like finishing something.",
  "I got what I wanted. I keep reading that sentence to see where the mistake is.",
  "“It gets easier.” People say that when it hasn’t.",
  "I keep walking as if I’m late for somebody.",
  "It’ll be a job, or it won’t. Either way I’ll come home to that door.",
  "I turned round to say something. I’ve got to stop turning round.",
  "Maybe that’s how many nights I get. Some people don’t get that many.",
  "I’m all right. I’m only slow.",
  "They’ve probably stopped thinking about it by now. That’s good. That’s how it ought to be.",
  "I held the door for everybody. It’s a funny thing to be good at.",
];
const HERE = {
  street: ["I know everybody on this street now. I didn’t know you could know everybody, and still walk home like this.", "The cook’s stopped shouting. He says his throat’s sore. It isn’t sore."],
  hill: ["You can see everything from up here. It’s mostly roofs.", "I came up to look at the sunrise again. It’s only a sunrise."],
  crossroad: ["Four roads. I’ve got nowhere to be on any of them."],
  lane: ["There’s a light on in every house up here. I don’t want to be the one who knocks."],
  forest: ["It’s just trees. She said it was never the trees. ... I’d have liked it to be the trees."],
  home: ["The clock’s so loud. I spent all those nights waiting for that clock.", "I tidied up. It took four minutes. There’s only me."],
  warung: ["I took the wobbly chair. Nobody was in the other one."],
  archive: ["I asked if there was anything to check. He said it’s all been checked. I checked it."],
  gallery: ["I made all of these for somebody to look at. I should’ve asked who."],
  mill: ["I only came to see if the wheel was still turning."],
};
const free = (t) => !t.held && !t.cut && !t.pending && !t.trip && !t.way?.met && !t.bubbles.length && !t.musing.length;
const aloud = (t) => {
  // Hungry until he's eaten; after that it's only the rest of it.
  if (!count(t, "ate") && count(t, "said") % 2 === 0) {
    t.set("said", count(t, "said") + 1);
    return next(t, "hungry", HUNGRY);
  }
  t.set("said", count(t, "said") + 1);
  const here = HERE[t.sceneId];
  const k = `~low-${t.sceneId}`;
  t.heard ||= {};
  if (here && (t.heard[k] || 0) < here.length) return here[(t.heard[k] = (t.heard[k] || 0) + 1) - 1];
  return next(t, "heavy", HEAVY);
};

export function afterwards(t, dt) {
  const w = t.night;
  if (!w) {
    if (!low(t) || t.mode !== "play") return;
    if (t.me.eat && !count(t, "ate")) t.set("ate", 1);
    if (!free(t) || t.people().some((p) => near(t, p, 46))) return;
    if ((t.lull = (t.lull ?? 14) - dt) > 0) return;
    t.lull = 42 + Math.random() * 34;
    t.think(aloud(t));
    return;
  }
  // Getting up is always allowed. Only a dream has to end by itself.
  if (!w.dream && !w.moving && !t.me.sit?.bed) return stop(t);
  if (t.held) return;
  if (typeof w.cue === "number") {
    if ((w.cue -= dt) > 0) return;
  } else if (w.cue && !w.cue(dt)) return;
  const { value, done } = w.run.next();
  if (t.night !== w) return;
  if (!done) return void (w.cue = value ?? 0);
  // Awake, and still lying there. That's allowed too.
  t.night = null;
}
function stop(t) {
  t.night = null;
  t.dim = 0;
  t.look = null;
  t.on.dream?.(false);
}
// The map, or a menu, can still take him out of it.
export const leaves = (t) => t.night && !t.night.moving && stop(t);

const MEALS = [
  "An egg. I burned it, and I ate it. That’s one.",
  "Rice and an egg. I put out two plates. I put one back.",
  "The recipe says “serves four”. It’s very sure of itself.",
  "I cooked, and I sat down. It took me an hour to make and six minutes to eat. That’s what talking’s for, I suppose.",
  "It’s good. It’s actually good. ... It’s a waste, that.",
  "I’ve eaten. ... I said I’ve eaten.",
];
export function bedroom({ home, street, crossroad, mill }) {
  home.props.push(
    bedside(dull),
    atBed({
      id: "lie", first: true,
      // Sitting down on it comes first. Then there is only the rest of it.
      gone: (s, t) => !low(t) || !t.me.sit?.edge || Boolean(t.night),
      verb: "Lie down",
      act: (s, t) => {
        lieIn(t, false);
        t.night = { cue: 0 };
        t.night.run = night(t, t.night);
        return ["cloth", ""];
      },
    }),
    {
      id: "cook", x: 398, y: 330, reach: 24, first: true, quiet: true,
      gone: (s, t) => !low(t) || count(t, "ate") > 0 || Boolean(t.night),
      verb: "Cook something. Anything",
      act: (s, t) => {
        t.set("ate", 1);
        t.on.sound("sizzle");
        return ["fire", next(t, "meals", MEALS)];
      },
    },
  );
  for (const scene of [home, street, crossroad, mill])
    (scene.props ||= []).push({
      id: "dream-act",
      get x() { return scene.dreamt?.x ?? -999; },
      get y() { return scene.dreamt?.y ?? -999; },
      reach: 140, first: true, quiet: true,
      gone: (_, t) => !(scene.dreamt = t.night?.dream ? t.night.act : null) || dist(t.me, scene.dreamt) > scene.dreamt.r,
      verb: () => scene.dreamt?.verb,
      act: (_, t) => (t.night?.act?.run(), ["tap", ""]),
    });
}

// ----------------------------------------- the same street, through his eyes
const DULL = [
  [/puddle/i, ["It’s only me in there.", "I look tired in this one. I looked tired in the last one."]],
  [/plant|palm|tree|leaf|leaves/i, ["It’s grown. It didn’t need anybody to watch.", "I water it. It doesn’t say anything. We’re a lot alike."]],
  [/^sit|bench|stool|chair/i, ["There’s room for somebody.", "I sat on the left. I don’t know why. I had the whole thing.", "I’ll sit until I’ve got a reason to get up."]],
  [/knock/i, ["Nobody. I knew that.", "I listened longer than you’re supposed to."]],
  [/shelf|book|drawer|read|poster|notice|sign/i, ["I read the same line four times.", "There’s nothing in it for me. That isn’t its fault."]],
  [/lamp|light|neon/i, ["It comes on at the same time every night now. Everybody’s very pleased."]],
];
const PLAIN = [
  "I used to have something funny to say about this.",
  "It’s just how it was. That’s the odd part.",
  "Still here. That makes two of us.",
  "I’d have pointed this out to somebody.",
  "Hm. ... That’s all I’ve got.",
  "I looked at it for a while. It’s fine. It’s a thing.",
];
export const dull = (t, verb) => {
  if (!low(t)) return null;
  const [key, lines] = DULL.find(([re]) => re.test(verb)) || ["plain", PLAIN];
  t.dulled ||= {};
  return lines[(t.dulled[key] = (t.dulled[key] ?? -1) + 1) % lines.length];
};
export const LOWSKY = {
  drizzle: "Drizzle. ... Yeah. That’s about right.",
  rain: "It’s raining. I’ve got a big umbrella. It’s a lot of umbrella for one person.",
  storm: "Thunder. Not so long ago I’d have run outside. ... It’s only weather, this time.",
  fog: "Fog. You can’t see the end of the street. I know what’s there, though. It’s just the end of the street.",
  wind: "It’s windy. Every door on the street’s moving, and none of them are opening.",
  flurry: "Snow. ... I looked at the trees. I looked for quite a long time. It’s only snow.",
};
const CUPS = ["Coffee. For supper. ... I know. I KNOW.", "I made it for something to hold.", "It’s gone cold. I was looking at it."];
export const lowCup = (t) => (low(t) ? next(t, "lowcup", CUPS) : null);
