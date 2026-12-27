// Thursday. One CV, one letter, four games on pause, and a street with a mailbox
// on it. He goes out and we don't: we stay in the room with whoever else lives
// here. Then the same evening, a few more times, and nobody mentions it.
import { sprite } from "../brush.js";
import { bench } from "../bench.js";
import { PAWS, deed, kitten, kittenFrame, live, spell } from "../kitten.js";
import { handset } from "../left.js";
import { nature } from "../nature.js";
import { bareStand } from "../arcs.js";
import { tv } from "../worlds.js";
import { HELD, LOW, all, art, free, hops, petting, pose, walks, wander } from "../selasa/gerak.js";
import { card, say } from "../selasa/index.js";
import { four } from "./empat.js";
import { pane, under } from "./mata.js";
import { cv, fold } from "./surat.js";
import { calendar, pile } from "./ulang.js";

const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const cat = (t) => t.loose;
const mumble = (t, text) => t.says(t.me, text);
const toCat = (t) => (cat(t).x < t.me.x ? "left" : "right");
// She's a cat. She has a voice, and no words.
const mews = (t) => (deed(cat(t), "mew"), t.on.sound("mew"), 1.5);

const DESK = { x: 150, y: 148 };
const DOOR = { x: 256, y: 325 };
const TV = { x: 172, y: 300 };
const TABLE = { x: 356, y: 279 };
const WALL = { x: 268, y: 117 };
const SILL = { x: 299, y: 337 };
const HOLE = { x: 150, y: 151 };
const MESS = [[214, 158], [184, 188], [150, 158], [350, 178], [428, 328]];
const PACE = 96;
// How long an empty room is interesting, if nobody goes to the window.
const LONG = 62;

// ------------------------------------------------------------------ his things
const holding = (img) => (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 8 - img.height));
const drafts = [2, 4, 6].map((n) => sprite(28, 8 + n * 2, (b) => {
  for (let i = 0; i < n; i++) b.r(2 + ((i * 3) % 3), 5 + n * 2 - i * 2, 23, 2, i % 2 ? "#c9b894" : "#eedfbd");
  b.r(2, 4, 23, 3, "#fbf4e0").r(5, 5, 9, 1, "#a8937a").r(17, 5, 5, 1, "#a8937a");
}, "#1d1724"));
const sheets = [
  sprite(22, 10, (b) => b.r(2, 2, 18, 6, "#eedfbd").r(2, 2, 18, 1, "#fbf4e0").r(5, 4, 9, 1, "#a8937a").r(5, 6, 6, 1, "#a8937a"), "#1d1724"),
  sprite(30, 11, (b) => b.r(2, 3, 13, 6, "#eedfbd").r(2, 3, 13, 1, "#fbf4e0").r(4, 5, 7, 1, "#a8937a").r(16, 2, 12, 7, "#f1e7cf").r(16, 2, 12, 1, "#fffaf0").r(18, 4, 7, 1, "#a8937a").r(18, 6, 5, 1, "#a8937a"), "#1d1724"),
];
const folded = sprite(13, 9, (b) => b.r(1, 1, 11, 7, "#eedfbd").r(1, 1, 11, 1, "#fffaf0").r(1, 6, 11, 1, "#c9b894"), "#1d1724");
const phone = handset(false);
const pools = [1, 2, 3].map((n) => sprite(16 + n * 12, 4 + n * 3, (b) => {
  const [w, h] = [16 + n * 12, 4 + n * 3];
  b.ell(w / 2, h / 2, w / 2 - 1, h / 2 - 1, "#2b3352").ell(w / 2 - 1, h / 2 - 0.5, w / 2 - 4, Math.max(1, h / 2 - 2), "#3a4568").r(w * 0.3, Math.round(h * 0.35), w * 0.2, 1, "#7f93b8");
}, null));
// Two big screens with nothing on them.
let asleep;
const dark = (img) => {
  if (asleep) return asleep;
  asleep = document.createElement("canvas");
  [asleep.width, asleep.height] = [img.width, img.height];
  const g = asleep.getContext("2d");
  g.drawImage(img, 0, 0);
  g.fillStyle = "#14161b";
  g.fillRect(10, 3, 44, 23);
  g.fillRect(61, 3, 33, 23);
  g.fillStyle = "#23262f";
  g.fillRect(12, 4, 9, 1);
  g.fillRect(63, 4, 7, 1);
  return asleep;
};

// ---------------------------------------------------------------- his movements
// Two things at the same time: hers, next to his.
const beside = (gen) => {
  let step = null;
  return (dt) => {
    for (let n = 0; n < 4; n++) {
      if (step === null) {
        const { value, done } = gen.next();
        if (done) return true;
        let wait = value;
        step = typeof value === "function" ? value : (d) => (wait -= d) <= 0;
      }
      if (!step(n ? 0 : dt)) return false;
      step = null;
    }
    return false;
  };
};
const fade = (t, to, sec) => (dt) => {
  const d = dt / sec;
  t.dim = to ? Math.min(1, (t.dim || 0) + d) : Math.max(0, t.dim - d);
  return t.dim === to;
};
// Standing at the desk with a pencil. It scratches out more than it writes.
const writes = (t, sec) => {
  const { me } = t;
  me.face = "up";
  let [k, beat] = [0, 0.3];
  me.act = { ...HELD, kind: "pose", back: [8, -36], left: [-10, -34] };
  return (dt) => {
    k += dt;
    const busy = Math.sin(k * 1.7) > -0.3 && !t.reduced;
    if (busy && (beat -= dt) < 0) (beat = 0.5 + Math.random() * 0.5), t.on.sound("line");
    me.act = { ...me.act, kind: "pose", back: busy ? [6 + ((k * 3) % 6), -36 + Math.sin(k * 15) * 0.9] : [10, -34], left: [-10, -34], squash: busy ? 0.4 : 0 };
    if (k < sec) return false;
    me.act = null;
    return true;
  };
};
// One hand goes in, and has a feel whether it's still there.
function* pocket(me, sec) {
  yield pose(me, { ...HELD, front: [-6, -22], squash: 0.6 }, 0.5);
  yield 0.3;
  yield pose(me, { front: [-6, -20] }, 0.18);
  yield pose(me, { front: [-6, -22] }, 0.22);
  yield sec;
}
// Whatever he has on, he simply has on.
const worn = (me) => me.worn && Object.assign(me.worn, { hop: -1, next: 0, due: 0 });
// Out, or in again. We only ever hear that part: what he puts on for it is
// nobody's business yet. The stand by the door is empty while he's gone, and
// drips when he's back, for whoever looks.
function* slips(t, s) {
  yield fade(t, 1, 0.8);
  t.on.sound("cloth");
  yield 0.8;
  t.on.sound("handle");
  yield 0.35;
  t.on.sound("creak");
  yield 0.7;
  s.rainIn = 1;
  yield 0.9;
  t.on.sound("latch");
  Object.assign(s, { away: true, hung: false, rainIn: 0 });
  free(t.me);
  yield 0.6;
}
function* returns(t, s) {
  t.on.sound("keys");
  yield 0.7;
  t.on.sound("handle");
  yield 0.35;
  t.on.sound("creak");
  s.rainIn = 1;
  yield fade(t, 1, 0.5);
  yield 0.5;
  t.on.sound("latch");
  s.rainIn = 0;
  yield 0.5;
  t.on.sound("cloth");
  Object.assign(s, { away: false, wet: true, hung: true, drip: true });
}

// ----------------------------------------------------------------------- plays
function* evening(t, s) {
  const { me } = t;
  const c = cat(t);
  Object.assign(me, { ...DESK, face: "up" });
  Object.assign(c, { x: 196, y: 160, dir: -1, still: 6 });
  t.dim = 1;
  s.card = { text: "Thursday", at: t.time };
  t.look = { x: 196, y: 160 };
  t.snap();
  yield 2.4;
  yield fade(t, 0, 1.6);
  yield writes(t, 2.6);
  s.card = null;
  yield mumble(t, "One page. It’s only one page.");
  yield writes(t, 1.8);
  me.face = "down";
  yield mumble(t, "And it’s taken me all evening.");
  deed(c, "slow");
  t.look = null;
  t.on.flag("thu-on");
}
function* correct(t) {
  const { me } = t;
  yield t.goes(me, DESK.x, DESK.y, 84);
  me.face = "up";
  yield pose(me, { ...HELD, back: [8, -36] }, 0.3);
  const how = yield* bench(t, cv(t));
  free(me);
  if (how !== "done") return void t.think("I still have to read it through.");
  t.on.flag("thu-cv");
  me.face = "down";
  yield mumble(t, "Done. Now the letter.");
}
function* folding(t, s) {
  const { me } = t;
  const c = cat(t);
  yield all(t.goes(me, DESK.x, DESK.y, 84), beside((function* () {
    // There's paper involved, so there's a cat involved.
    if (far(c, { x: 122, y: 158 }) > 14) yield* walks(t, 122, 158, 90);
    Object.assign(c, { dir: 1, still: 20 });
  })()));
  me.face = "up";
  yield pose(me, { ...HELD, back: [8, -36] }, 0.3);
  yield* bench(t, fold(t));
  s.sheet = -1;
  me.act = { ...HELD, kind: "pose", back: [8, -36], paint: holding(folded) };
  yield 0.2;
  me.face = "down";
  yield pose(me, { ...HELD, front: [-6, -28] }, 0.35);
  me.act.paint = holding(folded);
  yield 0.35;
  yield pose(me, { front: [-7, -21] }, 0.4);
  t.on.sound("slip");
  me.act.paint = null;
  yield 0.25;
  free(me);
  t.on.flag("thu-fold");
  yield mumble(t, "The mailbox is just down the street. I’ll go now, while nobody’s out.");
}
function* pausing(t, s) {
  const { me } = t;
  yield t.goes(me, TV.x, TV.y, 84);
  me.face = "down";
  yield 0.2;
  const how = yield* bench(t, four(t));
  if (how !== "paused") return;
  s.froze = true;
  t.on.flag("thu-pause");
  yield 0.2;
  // Everything he's in the middle of, once, out loud: that's everybody.
  me.face = "up";
  yield mumble(t, "Four on here, two on the computer. And two books I never finished.");
  me.face = "down";
}
function* going(t, s) {
  const { me } = t;
  const c = cat(t);
  yield t.goes(me, DOOR.x - 12, DOOR.y, 84);
  yield 0.3;
  // She has seen this before. She knows which end of the room it happens at.
  if (far(c, { x: 292, y: 314 }) > 16) yield* walks(t, 292, 314, 110);
  Object.assign(c, { dir: -1, still: 1 });
  me.face = "right";
  yield mews(t);
  yield mumble(t, "Two minutes, Lyusha. Stay here.");
  // Still there. It's always worth checking.
  me.face = "down";
  yield* pocket(me, 0.9);
  yield pose(me, { front: [-9, -20], squash: 0 }, 0.3);
  yield* slips(t, s);
  t.on.flag("thu-out");
  become(t, s);
  c.peer = [-1, -1, 1];
  yield fade(t, 0, 1.2);
  yield 1.2;
  yield mews(t);
  yield 0.6;
  c.peer = null;
  t.look = null;
}
// From here on the body that walks is hers.
function become(t, s) {
  const c = cat(t);
  Object.assign(t.me, { x: c.x, y: c.y, face: c.dir < 0 ? "left" : "right", act: null, touch: null, moving: false });
  Object.assign(s, { paws: true, alone: 0, coat: null, wet: false });
  Object.assign(c, { quiet: false, plan: null, way: null });
}
function* sill(t, s) {
  const c = cat(t);
  const from = t.free(SILL.x, 330);
  yield* walks(t, from.x, from.y, far(c, from) > 90 ? 150 : 80);
  c.view = "down";
  yield* hops(t, SILL.x, SILL.y, { high: 9, over: 20 });
  Object.assign(c, { quiet: true, still: 0.4 });
  yield 0.6;
  const how = yield* bench(t, pane(t, () => out(t, s)));
  c.view = null;
  c.still = 0.4;
  const down = t.free(292, 326);
  yield* hops(t, down.x, down.y, { high: 7, over: 0 });
  Object.assign(c, { over: 0, quiet: false });
  if (how === "storm") yield* hides(t, s);
}
// Every light he owns, and the one outside.
const out = (t, s) => Object.assign(s, { on: false, pc: false, tv: false, street: false });
// It found her in the middle of the room.
function* struck(t, s) {
  const c = cat(t);
  c.quiet = true;
  c.peer = [0, -2, 1];
  s.flash = 1;
  let k = 0;
  let heard = false;
  yield (dt) => {
    k += dt;
    if (k > 0.9 && !heard) (heard = true), t.on.sound("thunder"), deed(c, "arch");
    s.flash = k < 0.4 ? k / 0.4 : Math.max(0, 1 - (k - 0.4) / 1.8) ** 2;
    return k > 1.5;
  };
  t.on.sound("switch");
  out(t, s);
  yield 0.8;
  s.flash = 0;
  c.peer = null;
  yield* hides(t, s);
}
function* hides(t, s) {
  const c = cat(t);
  t.on.flag("thu-storm");
  c.deed = null;
  t.on.sound("paws");
  yield* walks(t, HOLE.x, HOLE.y, far(c, HOLE) > 60 ? 200 : 90);
  c.quiet = true;
  yield* below(t, s);
}
function* crawls(t, s) {
  const c = cat(t);
  yield* walks(t, HOLE.x, HOLE.y, 80);
  Object.assign(c, { quiet: true, dir: 1, still: 2 });
  const how = yield* bench(t, under(t, { early: true, tell: (what) => told(t, s, what) }));
  c.quiet = false;
  if (how === "left") return;
  t.on.flag("thu-storm");
  yield* back(t, s);
}
const told = (t, s, what) => (what === "dark" ? out(t, s) : (s.tv = true));
function* below(t, s) {
  yield* bench(t, under(t, { tell: (what) => told(t, s, what) }));
  yield* back(t, s);
}
// He's home. It took longer than two minutes. It took no time at all.
function* back(t, s) {
  const { me } = t;
  const c = cat(t);
  Object.assign(me, { ...t.free(233, 254), face: "left", act: null, moving: false });
  Object.assign(s, { paws: false, away: false, on: false, pc: false, street: false, tv: true, coat: null, wet: true, hung: true, drip: true, moved: true, pool: { x: 233, y: 258, n: 2 } });
  worn(me);
  Object.assign(c, { x: HOLE.x, y: HOLE.y, dir: 1, quiet: true, still: 1, deed: null });
  t.look = { x: 210, y: 220 };
  t.snap();
  yield 1.1;
  yield* walks(t, 205, 250, 58);
  Object.assign(c, { dir: 1, still: 0.6 });
  deed(c, "sniff");
  yield 1.3;
  yield pose(me, { ...LOW, hand: [16, -27] }, 0.5);
  deed(c, "butt");
  yield 0.5;
  yield mumble(t, "Hey. It’s only me.");
  deed(c, "shake");
  t.on.sound("drops");
  yield 0.8;
  yield pose(me, { hand: [-1, -20], lean: 0, squash: 0, legs: { sink: 0, front: 4, back: -4, knee: 0 } }, 0.5);
  free(me);
  yield 0.4;
  t.look = null;
  // The room he left, and something the matter with it. He can't find what.
  for (const [way, sec] of [["right", 0.8], ["up", 1], ["left", 0.7]]) {
    me.face = way;
    yield sec;
  }
  yield mumble(t, "I was only gone for... How long was I gone?");
  yield t.goes(me, TV.x, TV.y, 58);
  me.face = "down";
  yield 0.3;
  yield* bench(t, four(t, { after: true }));
  me.face = "down";
  yield mumble(t, "I paused it. I went out. I came back. ... In that order.");
  // The one by the shelf still has hands. It's hard to get those wrong.
  yield t.goes(me, 122, 137, 58);
  me.face = "up";
  yield 0.5;
  s.hour = "2:15";
  t.on.sound("clock");
  yield 2.2;
  s.hour = "2:14";
  t.on.sound("clock");
  yield 1.4;
  yield mumble(t, "No. Wait. Go on.");
  // He gives it another chance, from closer by.
  yield pose(me, { ...HELD, back: [9, -42] }, 0.35);
  s.hour = "2:15";
  t.on.sound("clock");
  yield 1.7;
  s.hour = "2:14";
  t.on.sound("clock");
  yield 1.6;
  free(me);
  me.face = "down";
  yield mumble(t, "After fourteen it’s fifteen. It’s always been fifteen.");
  s.hour = null;
  t.on.sound("switch");
  Object.assign(s, { on: true, pc: true, street: true });
  yield 1;
  yield* pocket(me, 2);
  yield fade(t, 1, 2);
  free(me);
  t.on.flag("thu-home");
  yield 0.9;
  yield* crossing(t, s);
}
// The room the way he finds it every evening, with a little more paper in it.
function* again(t, s, mess, at, hers, gone = false) {
  const { me } = t;
  const c = cat(t);
  t.dim = 1;
  Object.assign(s, { on: true, pc: true, tv: true, street: true, hung: true, coat: null, wet: false, drip: false, paws: false, away: false, pool: null, hour: null, froze: false, moved: false, sheet: 1, mess, stack: mess > 2 ? 2 : 1 });
  Object.assign(me, { ...t.free(at.x, at.y), face: "up", act: null, touch: null, moving: false });
  worn(me);
  Object.assign(c, { ...hers, up: 0, over: 0, view: null, deed: null, plan: null, way: null, peer: null, quiet: false, still: 8, v: 0 });
  // Tonight he left before we got here.
  if (gone) become(t, s), Object.assign(s, { away: true, hung: false });
  t.look = null;
  t.snap();
  s.card = { text: "Thursday", at: t.time };
  yield 2.2;
  yield fade(t, 0, 1.2);
}
function* crossing(t, s) {
  const { me } = t;
  const near = { x: 306, y: 150, dir: -1 };
  yield* again(t, s, 1, WALL, near);
  yield 0.4;
  yield pose(me, { ...HELD, back: [9, -42] }, 0.35);
  yield* bench(t, calendar(t));
  free(me);
  yield 0.3;
  yield fade(t, 1, 1.3);
  yield 0.5;
  // Everything where it was. Him as well.
  yield* again(t, s, 2, WALL, near);
  yield 0.4;
  yield pose(me, { ...HELD, back: [9, -42] }, 0.35);
  yield* bench(t, calendar(t, { again: true }));
  free(me);
  me.face = "down";
  yield 0.6;
  me.face = "up";
  yield 0.9;
  me.face = "down";
  yield mumble(t, "There isn’t even a mark.");
  yield fade(t, 1, 1.5);
  t.on.flag("thu-g1");
  yield 0.5;
  yield* lifting(t, s);
}
function* lifting(t, s) {
  const { me } = t;
  const c = cat(t);
  yield* again(t, s, 4, TABLE, { x: 398, y: 278, dir: -1 });
  yield 0.4;
  yield pose(me, { ...HELD, back: [7, -36] }, 0.4);
  yield* bench(t, pile(t));
  free(me);
  yield 0.5;
  me.face = "down";
  yield mumble(t, "So what was yesterday?");
  // She doesn't know either.
  me.face = toCat(t);
  yield 1.2;
  yield t.goes(me, DOOR.x - 12, DOOR.y, 78);
  c.peer = [-2, 0, 1];
  me.face = "down";
  yield* pocket(me, 0.4);
  yield* slips(t, s);
  t.on.flag("thu-g2");
  yield 0.5;
  yield* alone(t, s);
}
function* alone(t, s) {
  yield* again(t, s, 5, TABLE, { x: 300, y: 236, dir: -1 }, true);
}
function* waits(t, s) {
  const { me } = t;
  const c = cat(t);
  if (far(c, { x: 276, y: 316 }) > 8) yield* walks(t, 276, 316, 90);
  Object.assign(c, { dir: -1, quiet: true, still: 0.4 });
  t.look = { x: 250, y: 250 };
  yield 1;
  // Nothing has made a sound yet.
  // She's looking up before there's anything to hear.
  c.peer = [0, -2, 1];
  yield 1.3;
  yield* returns(t, s);
  s.paws = false;
  Object.assign(me, { ...t.free(236, 262), face: "left", act: null, moving: false });
  worn(me);
  s.pool = { x: 236, y: 266, n: 2 };
  c.peer = [-1, -2, 1];
  yield fade(t, 0, 0.8);
  yield 0.8;
  // It does it again. He looks at that, and at the water on the floor, and he
  // can't put the two in order.
  s.hour = "2:15";
  t.on.sound("clock");
  yield 1.9;
  s.hour = "2:14";
  t.on.sound("clock");
  yield 1.9;
  s.hour = null;
  me.face = "down";
  yield 0.8;
  yield mumble(t, "I was just going out.");
  yield 0.5;
  yield mumble(t, "... I’m wet.");
  yield* pocket(me, 1.2);
  // She isn't looking at him any more.
  t.look = { x: 262, y: 290 };
  c.peer = [-1, -3, 1];
  yield 1.4;
  // The handle, from below. She has a go at it, and it gives a little.
  c.peer = null;
  deed(c, "bat");
  yield 0.5;
  t.on.sound("handle");
  yield 1.4;
  c.peer = [-1, -3, 1];
  yield 1.6;
  yield fade(t, 1, 2.4);
  free(me);
  s.pool = null;
  yield 0.7;
  t.on.flag("thu-end");
  t.on.day?.("eleven");
}

// ------------------------------------------------------- small things to look at
const LOOK = [
  [40, 122, "Look along the shelf", "paper", ["Two books, face down. I was going to finish them this week."]],
  [286, 118, "Look at the calendar", "paper", ["Thursday. If I post it tonight, it goes out tomorrow."]],
  [28, 326, "Check the plant", "leaves", ["It needs water. I’ll do it when I’m back."]],
  [350, 328, "Look in the crate", "tap", ["I still haven’t cooked any of this."]],
  [116, 332, "Look along the shelf", "paper", ["I put volume nine the right way up."]],
  [86, 262, "Look at the press", "tap", ["Nothing in it tonight."]],
  [380, 138, "Look at the computer", "tap", ["No work messages. The two games are still open, behind the spreadsheet."]],
  [206, 332, "Look at the coat stand", "cloth", ["It’s raining a bit. I’ll want a coat."]],
  [424, 266, "Look at the bed", "cloth", ["Not yet. If I lie down now, I won’t go."]],
];
// What a cat does with the same room.
const NOSE = [
  [256, 318, "Sit by the door", "mew"],
  [206, 324, "Sniff the coat stand", "sniff"],
  [172, 304, "Look at the TV", "bat"],
  [286, 326, "Check the red bowl", "sniff"],
  [380, 144, "Look at the computer", "slow"],
  [424, 268, "Look at the bed", "yawn"],
  [398, 332, "Look at the stove", "sniff"],
];

export function thursday(scenes, t) {
  const { home: room } = scenes;
  const same = (i, x, y) => i.x === x && i.y === y;
  const nth = (i) => MESS.findIndex(([x, y]) => same(i, x, y));
  const cold = /^(120,150,210|128,162,232)/;
  const keyOf = (l) =>
    cold.test(l.color) || /^255,150,70/.test(l.color) ? null : /^(140,220,200|120,220,196)/.test(l.color) ? "tv" : /^150,200,220/.test(l.color) ? "pc" : /^255,206,140/.test(l.color) ? "street" : "on";
  const lights = room.lights.map((l) => ({ ...l, ...(keyOf(l) && { key: keyOf(l) }), ...(/^128,162,232/.test(l.color) && { power: l.power * 0.55 }) }));
  const [moon, ...lamps] = room.film.beams.map((b) => ({ ...b, full: b.a }));
  const nearly = room.film.near;
  const film = { ...room.film, mirror: null, beams: [moon, ...lamps] };
  const pc = room.items.find((i) => same(i, 400, 132));
  const set = room.items.find((i) => same(i, 172, 328));
  const thing = (id, x, y, mark, when, verb, play, reach = 32) => ({
    id, x, y, reach, mark, verb,
    gone: (s, q) => !when(q, s),
    act: (s, q) => (q.direct((r) => play(r, s)), [null, null]),
  });
  const step = (a, b) => (q, s) => !s.paws && on(q, a) && !on(q, b);
  // While she's by herself and nothing has happened yet.
  const loose = (q, s) => s.paws && !on(q, "thu-storm");
  const last = (q, s) => s.paws && on(q, "thu-g2");
  const his = (q, s) => !s.paws && on(q, "thu-on") && !on(q, "thu-out");
  const puddle = { img: (s) => (s.pool ? pools[s.pool.n - 1] : null), x: 233, y: 260, above: -500 };
  const scene = {
    ...room,
    name: "thursday",
    film,
    people: [],
    lights,
    lamps: room.lamps,
    doors: [],
    door: "thursday",
    exitOpen: () => false,
    get shut() {
      return scene.state.paws ? "" : on(t, "thu-pause") ? "In a second. The letter first." : "Not yet.";
    },
    state: { on: true, pc: true, tv: true, street: true, hung: true },
    // She is somebody, and he isn't in the room.
    puppet: (s) => Boolean(s.paws || s.away),
    pace: (s) => (s.paws ? 1.12 : 1),
    tune: (s, q) => s.play ?? (s.paws || !s.on || on(q, "thu-out") ? "silence" : "late"),
    get bed() {
      const s = scene.state;
      return { roof: s.rain ?? 0.3, draught: (s.rain ?? 0.3) * 0.5, fan: s.pc ? 0.4 : 0, room: 0.4, rain: s.rainIn ? 0.7 : 0 };
    },
    calls: [],
    mood: null, paint: null, action: null, leave: null, hour: null, tick: null,
    forecast: (s) => ((s.rain ?? 0) > 0.6 ? "rain" : "drizzle"),
    items: [
      ...room.items.filter((i) => nth(i) < 0 && i !== pc && i !== set && !same(i, 360, 245) && !same(i, 206, 328)),
      ...room.items.filter((i) => nth(i) >= 0).map((i) => ({ ...i, img: (s) => ((s.mess || 0) > nth(i) ? (typeof i.img === "function" ? i.img(s, 0, t) : i.img) : null) })),
      { ...pc, img: (s) => (s.pc ? pc.img : dark(pc.img)) },
      { ...set, img: (s) => tv(s.tv) },
      { ...room.items.find((i) => same(i, 206, 328)), img: (s) => (s.hung ? coat(room) : bareStand) },
      { img: () => art.empty, x: 177, y: 104, above: 28 },
      { img: (s) => sheets[s.sheet] || null, x: 150, y: 98, above: 34 },
      { img: () => phone, x: 367, y: 246, above: 19 },
      { img: (s) => drafts[s.stack || 0], x: 357, y: 247, above: 19.5 },
      puddle,
      { img: (s) => (s.drip ? pools[0] : null), x: 206, y: 334, above: -500 },
    ],
    props: [
      thing("thu-cv", DESK.x, DESK.y, [150, 74], step("thu-on", "thu-cv"), "Read the CV once more", correct),
      thing("thu-fold", DESK.x, DESK.y, [150, 74], step("thu-cv", "thu-fold"), "Fold the letter", folding),
      thing("thu-pause", TV.x, TV.y, [172, 272], step("thu-fold", "thu-pause"), "Look at the screen", pausing),
      thing("thu-out", DOOR.x - 16, DOOR.y, [256, 288], step("thu-pause", "thu-out"), "Go out to the mailbox", going),
      // One thing at a time.
      { id: "thu-phone", x: TABLE.x, y: TABLE.y, reach: 26, quiet: true, gone: (s, q) => !his(q, s), verb: "Lift the papers", act: () => ["sheet", "After the letter. One thing at a time."] },
      { id: "thu-tv", x: TV.x, y: TV.y + 4, reach: 24, quiet: true, gone: (s, q) => !his(q, s) || (on(q, "thu-fold") && !on(q, "thu-pause")), verb: "Look at the screen", act: (s, q) => ["tap", on(q, "thu-pause") ? "Paused. All four. Theresa’s next to the plate." : "They’re all on. I like hearing them in the background."] },
      { id: "thu-clock", x: 98, y: 118, reach: 20, quiet: true, gone: (s, q) => !his(q, s), verb: "Look at the clock", act: () => ["clock", "Ten past two. If I go soon I’m back by quarter past."] },
      { id: "thu-pane", x: 314, y: 331, reach: 22, quiet: true, gone: (s, q) => !his(q, s), verb: "Look out of the window", act: () => ["cloth", rain()] },
      { id: "thu-wall", x: 206, y: 116, reach: 16, quiet: true, gone: (s, q) => !his(q, s), verb: "Read the wall", act: () => ["tap", "“Cek lagi.” I’ve checked it enough."] },
      ...LOOK.map(([x, y, verb, sound, lines], i) => {
        const next = say(lines);
        return { id: `thu-look-${i}`, x, y, reach: 24, quiet: true, after: 40, gone: (s, q) => !his(q, s) || (i === 7 && on(q, "thu-pause")), verb, act: () => [sound, next()] };
      }),
      {
        id: "thu-pet", get x() { return t.loose?.x ?? -99; }, get y() { return (t.loose?.y ?? -99) + 4; }, reach: 26, quiet: true, after: 30,
        gone: (s, q) => !his(q, s) || (q.loose?.over || 0) > 0,
        verb: "Pet Lyusha",
        act: (s, q) => (q.direct((r) => petting(r, { line: "I’m going out for two minutes. Don’t look at me like that." })), [null, null]),
      },
      // ------------------------------------------------------------ on four feet
      thing("cat-sill", SILL.x, 328, [310, 306], loose, "Jump on the sill", sill, 26),
      { ...thing("cat-desk", HOLE.x, HOLE.y + 2, [150, 108], loose, "Crawl under the desk", crawls, 28), mark: undefined, quiet: true },
      thing("cat-door", 268, 316, [256, 288], last, "Wait by the door", waits, 34),
      ...NOSE.map(([x, y, verb, how], i) => {
        return {
          id: `cat-look-${i}`, x, y, reach: 24, quiet: true, after: 20, verb,
          gone: (s, q) => !loose(q, s) && !(last(q, s) && i),
          act(s, q) {
            deed(cat(q), how);
            if (how === "mew") q.on.sound("mew");
            if (how === "yawn") q.on.sound("yawn");
            return [null, null];
          },
        };
      }),
    ],
    begin(q, s) {
      const has = (f) => on(q, f);
      Object.assign(s, {
        on: true, pc: true, tv: true, street: true, hung: true, card: null, play: null, hour: null, pool: null, paws: false, away: false, coat: null, wet: false, drip: false,
        flash: 0, rainIn: 0, mess: 0, stack: 0, alone: 0, froze: has("thu-pause"), moved: false, rain: has("thu-out") ? 0.8 : 0.3,
        sheet: has("thu-fold") ? -1 : has("thu-cv") ? 1 : 0,
      });
      q.dim = has("thu-on") && !has("thu-storm") ? 0 : 1;
      Object.assign(q.me, { act: null, touch: null, don: null });
      worn(q.me);
      q.loose = { ...kitten(), x: 196, y: 160, dir: -1, still: 12 };
      if (has("thu-end")) return void q.on.day?.("eleven");
      if (has("thu-g2")) {
        return q.direct((r) => alone(r, s));
      }
      if (has("thu-g1")) return q.direct((r) => lifting(r, s));
      if (has("thu-home")) return q.direct((r) => crossing(r, s));
      if (has("thu-storm")) {
        Object.assign(q.loose, HOLE);
        become(q, s);
        out(q, s);
        q.snap();
        return q.direct(function* (r) {
          yield fade(r, 0, 0.8);
          yield* below(r, s);
        });
      }
      if (has("thu-out")) {
        Object.assign(q.loose, { x: 292, y: 296 });
        Object.assign(s, { hung: false, away: true });
        become(q, s);
        return q.snap();
      }
      if (!has("thu-on")) return q.direct((r) => evening(r, s));
      Object.assign(q.me, q.free(196, 176), { face: "down" });
      q.loose.x = 236;
      q.snap();
    },
    // What burns, and what doesn't.
    shed(s, dt) {
      const to = s.on ? 0 : 1;
      s.dusk = (s.dusk ?? to) + (to - (s.dusk ?? to)) * Math.min(1, dt * 7);
      const night = [40, 42, 70];
      const base = [room.ambient[0] - 8, room.ambient[1] - 6, room.ambient[2] - 4];
      scene.ambient = base.map((v, i) => Math.round(v + (night[i] - v) * s.dusk + (s.flash || 0) * (t.reduced ? 14 : 46)));
      moon.a = moon.full * 0.4 + (s.flash || 0) * (t.reduced ? 0.1 : 0.4);
      for (const b of lamps) b.a = (/^120,230/.test(b.color) ? s.tv : s.on) ? b.full : 0;
      film.near = s.on ? nearly : nearly.filter(([kind]) => kind !== "bulbs");
      const wet = on(t, "thu-out") ? 1 : on(t, "thu-pause") ? 0.5 : 0.3;
      s.rain = (s.rain ?? 0.3) + (wet - (s.rain ?? 0.3)) * Math.min(1, dt * 0.25);
    },
    pulse(q, s) {
      const c = q.loose;
      const dt = Math.max(0, Math.min(0.1, q.time - (s.beat ?? q.time)));
      s.beat = q.time;
      scene.shed(s, dt);
      if (s.wet && !s.away && !q.reduced) drips(q, s, dt);
      if (!c) return;
      const { me } = q;
      if (s.paws) {
        if (q.cut) {
          Object.assign(me, { x: c.x, y: c.y });
          if (c.quiet && c.seen === c.clock) live(c, dt, 0);
          return void (c.seen = c.clock);
        }
        // Her feet, his keys.
        const went = Math.hypot(me.x - c.x, me.y - c.y);
        Object.assign(c, { x: me.x, y: me.y, face: me.face, quiet: false, view: null });
        if (me.moving) c.step = (c.step || 0) + went * 1.25;
        if (me.face === "left") c.dir = -1;
        if (me.face === "right") c.dir = 1;
        live(c, dt, me.moving ? PACE : 0);
        if (last(q, s)) return;
        s.alone += dt;
        if (s.alone > 26 && !s.asked && !me.moving) (s.asked = true), mews(q), (c.peer = [-1, -2, 1]);
        if (s.alone > LONG && !q.bench) q.direct((r) => struck(r, s));
        return;
      }
      if (c.quiet) {
        if (c.seen === c.clock) live(c, dt, 0);
        return void (c.seen = c.clock);
      }
      if (q.cut || !on(q, "thu-on")) return (c.plan = null), live(c, dt, 0), !q.cut && nature(q, c, dt);
      if (!wander(q, c, dt)) nature(q, c, dt);
    },
    layers: () => [],
    actors(s, time, q) {
      scene.pulse(q, s);
      const c = q.loose;
      if (!c) return [];
      if (s.pool) Object.assign(puddle, { x: s.pool.x, y: s.pool.y });
      return [{ img: kittenFrame(c, q.reduced), x: Math.round(c.x), y: Math.round(c.y - (c.up || 0)) + PAWS, z: c.y + 0.3 + (c.over || 0), shade: c.over ? 0 : 12, shadeY: c.y }];
    },
    over(g, q) {
      const [ox, oy] = q.origin;
      const { state: s } = scene;
      for (const d of s.drips || []) {
        g.fillStyle = "#9fb4d8";
        g.fillRect(Math.round(d.x - ox), Math.round(d.y - oy), 1, 2);
      }
      if (s.flash > 0.02) {
        g.globalAlpha = (Math.round(s.flash * 8) / 8) * (q.reduced ? 0.1 : 0.26);
        g.fillStyle = "#cfdcff";
        g.fillRect(0, 0, q.w, q.h);
        g.globalAlpha = 1;
      }
    },
    title(g, q) {
      const { state: s } = scene;
      if (s.hour) {
        const c = card(s.hour);
        return void g.drawImage(c, Math.round(q.w / 2 - c.width / 2), Math.round(q.h * 0.14));
      }
      if (!s.card) return;
      const age = q.time - s.card.at;
      const k = Math.min(1, age / 0.7) * Math.min(1, Math.max(0, (4.4 - age) / 0.7));
      const c = card(s.card.text);
      g.globalAlpha = Math.round(k * 5) / 5;
      g.drawImage(c, Math.round(q.w / 2 - c.width / 2), Math.round(q.h * 0.4));
      g.globalAlpha = 1;
    },
  };
  const rain = say(["Rain. One lamp. The mailbox is round to the right, you can’t see it from here.", "Nobody’s out. Good."]);
  scenes.thursday = scene;
}
const coat = (room) => room.items.find((i) => i.x === 206 && i.y === 328).img;
function drips(q, s, dt) {
  const { me } = q;
  s.drips ||= [];
  if ((s.drop = (s.drop ?? 0) - dt) < 0) {
    s.drop = 0.1 + Math.random() * 0.25;
    s.drips.push({ x: me.x + (Math.random() - 0.5) * 18, y: me.y - 12 - Math.random() * 12, v: 0, to: me.y + 1 });
    if ((s.plip = (s.plip || 0) + 1) % 14 === 0) q.on.sound("drops");
  }
  for (const d of s.drips) (d.v += dt * 300), (d.y += d.v * dt);
  s.drips = s.drips.filter((d) => d.y < d.to);
}
