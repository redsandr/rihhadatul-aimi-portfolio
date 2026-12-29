// The same night, from the moment the light comes back until the one on which
// somebody finally counts. Nothing in here undoes anything: what he has eaten is
// eaten, what he has crossed off is crossed off, and the floor dries. It's only
// the clock that won't have it.
import { bench } from "../bench.js";
import { deed } from "../kitten.js";
import { wipe } from "../looks.js";
import { HELD, LOW, art, drop, free, pose, walks } from "../selasa/gerak.js";
import { BOWL, DOOR, SHELF, TABLE, TV, WALL, become, blinks, cat, fade, far, holding, lies, mews, mumble, pocket, returns, rises, slips, toCat, tucked, worn } from "./gerak.js";
import { edge } from "./celah.js";
import { calendar, pile } from "./ulang.js";

// It gets as far as fifteen, and then it has another think.
function* ticks(t, s, sec = 1.9) {
  s.hour = "2:15";
  t.on.sound("clock");
  yield sec;
  s.hour = "2:14";
  t.on.sound("clock");
  yield sec * 0.8;
}
// Through it, head first, and not very elegantly.
function* steps(t) {
  const { me } = t;
  me.face = "down";
  yield pose(me, { ...LOW, hand: [8, -18], lean: 7 }, 0.45);
  t.on.sound("water");
  yield fade(t, 1, 0.7);
  free(me);
  yield 0.4;
  t.swap("mill");
}
export function* glimpse(t, s) {
  const { me } = t;
  yield t.goes(me, TV.x, TV.y, 70);
  me.face = "down";
  yield 0.3;
  const how = yield* bench(t, edge(t, { again: t.flags.has("thu-line") }));
  if (how === "in") return yield* steps(t);
  me.face = "up";
  if (!s.turned) (s.turned = true), yield mumble(t, "I’m going to stand here for a second, and then I’m going to look again.");
}

// -------------------------------------------------------- home from the first one
export function* homeward(t, s) {
  const { me } = t;
  const c = cat(t);
  t.dim = 1;
  Object.assign(me, { ...t.free(TV.x, TV.y), face: "up", act: null, moving: false });
  Object.assign(c, { x: 214, y: 268, dir: -1, quiet: true, still: 1 });
  t.snap();
  yield 0.5;
  yield fade(t, 0, 1);
  c.peer = [-1, -1, 1];
  yield mews(t);
  c.peer = null;
  me.face = toCat(t);
  yield mumble(t, "I know. I know. I’m back.");
  yield* walks(t, me.x + 21, me.y, 60);
  c.dir = -1;
  c.quiet = true;
  yield pose(me, { ...LOW, hand: [16, -27] }, 0.5);
  deed(c, "sniff");
  yield 1.6;
  yield mumble(t, "That’s flour. ... You can smell it too, then. Good.");
  free(me);
  c.quiet = false;
  yield t.goes(me, SHELF.x, SHELF.y, 58);
  me.face = "up";
  yield 0.4;
  s.hour = "2:14";
  yield 1.5;
  yield mumble(t, "I had a whole evening over there.");
  yield* ticks(t, s);
  yield mumble(t, "That went past, didn’t it? I saw it go past.");
  yield 0.6;
  s.hour = null;
  yield t.goes(me, WALL.x, WALL.y, 64);
  me.face = "up";
  yield pose(me, { ...HELD, back: [9, -42] }, 0.35);
  yield* bench(t, calendar(t));
  free(me);
  yield 0.3;
  const bed = yield* lies(t, s);
  yield 1;
  yield t.think("I’ll sleep, and then it’ll be morning. That’s how it works.");
  yield 3.2;
  yield* blinks(bed, [[true, 0.5], [false, 1.4], [true, 0.4]]);
  s.zz = true;
  yield 2.2;
  yield fade(t, 1, 2);
  yield 0.6;
  t.on.flag("thu-slept");
  yield* wakes(t, s);
}
export function* wakes(t, s) {
  const { me } = t;
  const c = cat(t);
  t.dim = 1;
  Object.assign(s, { zz: false, pool: null, drip: false, wet: false, mess: 1 });
  const bed = tucked(t, s);
  yield 1.2;
  yield fade(t, 0, 1.6);
  yield* blinks(bed, [[false, 0.8], [true, 0.4], [false, 1]]);
  s.hour = "2:14";
  yield 1.8;
  yield mumble(t, "... No. I slept. I’ve got the pillow on my face to prove it.");
  s.hour = null;
  yield* rises(t, s, bed);
  me.face = "left";
  yield 0.5;
  yield mumble(t, "And the floor’s dry. That takes hours.");
  yield* walks(t, 306, 316, 70);
  Object.assign(c, { dir: -1, still: 6 });
  yield mews(t);
  me.face = "down";
  yield mumble(t, "And you’re hungry again. So it isn’t just me.");
}
// The short version. She knows the long one.
export function* feeds(t, s) {
  const { me } = t;
  const c = cat(t);
  yield t.goes(me, 372, 331, 96);
  me.face = "left";
  yield pose(me, { ...LOW, hand: [16, -22] }, 0.4);
  t.on.sound("click");
  me.act.paint = holding(art.open);
  yield pose(me, { ...HELD, hand: [11, -32] }, 0.35);
  const to = t.free(BOWL.x + 13, BOWL.y + 2);
  if (far(c, BOWL) > 60) yield* walks(t, BOWL.x - 24, BOWL.y + 1, 140);
  yield t.goes(me, to.x, to.y, 70);
  me.face = "left";
  yield pose(me, { ...LOW, hand: [8, -30], lean: 6 }, 0.4);
  for (let i = 0; i < 3; i++) {
    t.on.sound(i ? "drops" : "tap");
    for (let j = 0; j < 3; j++) drop(s, me.x - 14, me.y - 13 - j * 2, BOWL.y - 4, j % 3 ? "#8a5f42" : "#b98a5a", 2, (BOWL.x - me.x + 14) * 3);
    s.meal = i + 1;
    yield 0.22;
  }
  yield* walks(t, BOWL.x - 24, BOWL.y + 1, 50);
  Object.assign(c, { dir: 1, eats: 26 });
  deed(c, "eat");
  t.on.sound("lap");
  me.act.paint = null;
  yield pose(me, HELD, 0.35);
  free(me);
  yield 0.8;
  yield mumble(t, "Second supper. Or breakfast. I’m not the one to ask.");
  t.on.flag("thu-fed");
}
export function* lines(t, s) {
  const { me } = t;
  yield t.goes(me, TABLE.x, TABLE.y, 78);
  me.face = "up";
  yield pose(me, { ...HELD, back: [7, -36] }, 0.4);
  yield* bench(t, pile(t));
  free(me);
  yield 0.3;
  yield mumble(t, "I crossed today off. I know I did.");
  yield t.goes(me, WALL.x, WALL.y, 84);
  me.face = "up";
  yield 0.2;
  yield* bench(t, calendar(t, { again: true }));
  me.face = "down";
  yield 0.6;
  me.face = "left";
  yield mumble(t, "The clock, the phone, the calendar.");
  yield mumble(t, "There’s one thing in here I haven’t switched off and on again.");
  s.mess = 2;
  t.on.flag("thu-line");
}

// ------------------------------------------------------------- home from the sack
export function* floury(t, s) {
  const { me } = t;
  const c = cat(t);
  t.dim = 1;
  Object.assign(me, { ...t.free(TV.x, TV.y), face: "up", act: null, moving: false });
  Object.assign(c, { x: 226, y: 280, dir: -1, quiet: true, still: 1 });
  t.snap();
  yield 0.5;
  yield fade(t, 0, 1);
  s.hour = "2:14";
  yield 1.6;
  s.hour = null;
  yield mumble(t, "It was morning. I’ve got it all over my sleeves.");
  t.on.sound("cloth");
  yield pose(me, { ...HELD, hand: [6, -24], other: [10, -30] }, 0.3);
  yield pose(me, { hand: [2, -20], other: [6, -26] }, 0.2);
  wipe(t, "sebas", "flour");
  yield 0.3;
  free(me);
  me.face = toCat(t);
  deed(c, "shake");
  yield 1;
  c.quiet = false;
  yield mumble(t, "So it can be morning. Just not in here.");
  s.floury = true;
}
export function* tries(t, s) {
  const { me } = t;
  const c = cat(t);
  yield t.goes(me, DOOR.x - 12, DOOR.y, 78);
  if (far(c, { x: 292, y: 314 }) > 16) yield* walks(t, 292, 314, 110);
  Object.assign(c, { dir: -1, still: 1 });
  me.face = "right";
  yield mumble(t, "I won’t be long. I don’t think I CAN be long.");
  me.face = "down";
  yield* pocket(me, 0.6);
  yield* slips(t, s);
  t.on.flag("thu-gone");
  become(t, s);
  s.mess = 4;
  c.peer = [-1, -1, 1];
  yield fade(t, 0, 1.2);
  yield 0.8;
  yield mews(t);
  c.peer = null;
  t.look = null;
}
// ------------------------------------------------------- two minutes further, once
// He isn't there to see it. She is, and she can't tell him.
export function* waits(t, s) {
  const { me } = t;
  const c = cat(t);
  if (far(c, { x: 276, y: 316 }) > 8) yield* walks(t, 276, 316, 90);
  Object.assign(c, { dir: -1, quiet: true, still: 0.4 });
  t.look = { x: 250, y: 250 };
  yield 1.6;
  s.hour = "2:14";
  yield 1.4;
  s.hour = "2:15";
  t.on.sound("clock");
  yield 2;
  s.hour = "2:16";
  t.on.sound("clock");
  c.peer = [0, -2, 1];
  // Not out. Only as if there were a long way between them and the wire.
  yield (dt) => (s.low = Math.min(1, (s.low || 0) + dt / 2.6)) >= 1;
  yield 1.6;
  yield mews(t);
  yield (dt) => (s.low = Math.max(0, s.low - dt / 1.8)) <= 0;
  s.hour = "2:14";
  t.on.sound("clock");
  yield 1.4;
  s.hour = null;
  yield* returns(t, s);
  s.paws = false;
  Object.assign(me, { ...t.free(236, 262), face: "left", act: null, moving: false });
  worn(me);
  s.pool = { x: 236, y: 266, n: 2 };
  c.peer = [-1, -2, 1];
  yield fade(t, 0, 0.8);
  yield 0.9;
  yield mumble(t, "It was later.");
  yield* pocket(me, 0.8);
  me.face = "right";
  yield mumble(t, "For a moment, out there, it was LATER.");
  c.peer = null;
  t.look = null;
  free(me);
  yield t.goes(me, TV.x, TV.y, 96);
  t.on.flag("thu-dim");
  yield* steps(t);
}
// --------------------------------------------------------------- and the last one
// He's in and out by now without thinking about it, and that includes the door.
export function* latch(t, s) {
  const { me } = t;
  const c = cat(t);
  t.dim = 1;
  Object.assign(s, { away: true, hung: false, mess: 5, stack: 2 });
  Object.assign(c, { x: 284, y: 312, dir: -1, quiet: true, still: 0.5 });
  t.look = { x: 250, y: 262 };
  t.snap();
  s.card = { text: "Thursday", at: t.time };
  yield 2.2;
  yield fade(t, 0, 1.2);
  yield 1.2;
  c.peer = [-1, -2, 1];
  yield 0.8;
  yield* returns(t, s, false);
  Object.assign(me, { ...t.free(236, 296), face: "left", act: null, moving: false });
  worn(me);
  s.pool = { x: 236, y: 300, n: 1 };
  yield fade(t, 0, 0.8);
  yield 0.5;
  me.face = toCat(t);
  yield mumble(t, "Only me. Give me a minute, I’ll be right with you.");
  yield t.goes(me, 196, 250, 62);
  me.face = "left";
  // She isn't looking at him any more.
  t.look = { x: 262, y: 290 };
  c.peer = [-1, -3, 1];
  yield 1.6;
  c.peer = null;
  yield* walks(t, 272, 318, 50);
  Object.assign(c, { dir: -1, quiet: true });
  // The handle, from below. She has a go at it, and it gives a little.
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
