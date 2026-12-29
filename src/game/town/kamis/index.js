// Thursday. One CV, one letter, four games on pause, and a street with a mailbox
// on it. He goes out and we don't: we stay in the room with whoever else lives
// here. Then the same evening, a few more times, and nobody mentions it.
import { sprite } from "../brush.js";
import { bench } from "../bench.js";
import { snores } from "../doze.js";
import { PAWS, deed, kitten, kittenFrame, live } from "../kitten.js";
import { handset } from "../left.js";
import { nature } from "../nature.js";
import { bareStand } from "../arcs.js";
import { FRIEND } from "../../prologue.js";
import { tv } from "../worlds.js";
import { HELD, LOW, all, art, fall, free, hops, petting, pose, walks, wander } from "../selasa/gerak.js";
import { card, food, say } from "../selasa/index.js";
import { DESK, DOOR, SHELF, TABLE, TV, become, beside, blinks, cat, fade, far, holding, mews, mumble, on, pocket, rises, slips, tucked, worn } from "./gerak.js";
import { four } from "./empat.js";
import { leaving } from "./jalan.js";
import { advert } from "./loker.js";
import { feeds, floury, glimpse, homeward, latch, lines, tries, waits, wakes } from "./malam.js";
import { pane, under } from "./mata.js";
import { cv, fold } from "./surat.js";

const SILL = { x: 299, y: 337 };
const HOLE = { x: 150, y: 151 };
const MESS = [[214, 158], [184, 188], [150, 158], [350, 178], [428, 328]];
const PACE = 96;
// How long an empty room is interesting, if nobody goes to the window.
const LONG = 62;

// ------------------------------------------------------------------ his things
const drafts = [2, 4, 6].map((n) => sprite(28, 8 + n * 2, (b) => {
  for (let i = 0; i < n; i++) b.r(2 + ((i * 3) % 3), 5 + n * 2 - i * 2, 23, 2, i % 2 ? "#c9b894" : "#eedfbd");
  b.r(2, 4, 23, 3, "#fbf4e0").r(5, 5, 9, 1, "#a8937a").r(17, 5, 5, 1, "#a8937a");
}, "#1d1724"));
const sheets = [
  sprite(22, 10, (b) => b.r(2, 2, 18, 6, "#eedfbd").r(2, 2, 18, 1, "#fbf4e0").r(5, 4, 9, 1, "#a8937a").r(5, 6, 6, 1, "#a8937a"), "#1d1724"),
  sprite(30, 11, (b) => b.r(2, 3, 13, 6, "#eedfbd").r(2, 3, 13, 1, "#fbf4e0").r(4, 5, 7, 1, "#a8937a").r(16, 2, 12, 7, "#f1e7cf").r(16, 2, 12, 1, "#fffaf0").r(18, 4, 7, 1, "#a8937a").r(18, 6, 5, 1, "#a8937a"), "#1d1724"),
];
// Closed, with an address on it and a stamp in the corner.
const letter = sprite(17, 11, (b) => b.r(1, 1, 15, 9, "#eedfbd").r(1, 1, 15, 1, "#fffaf0").r(1, 9, 15, 1, "#c9b894").r(12, 2, 3, 3, "#a8352a").r(4, 5, 6, 1, "#8f765f").r(4, 7, 8, 1, "#8f765f"), "#1d1724");
sheets.push(letter);
// What Wednesday left of the satay.
const plates = [2, 0].map((n) => sprite(22, 9, (b) => {
  b.r(2, 4, 18, 3, "#dfe6ee").r(3, 7, 16, 1, "#9aa4b8").r(3, 3, 16, 1, "#f4f8fb");
  for (let i = 0; i < n; i++) b.r(4 + i * 7, 2, 6, 2, "#8f4e2c").r(4 + i * 7, 2, 3, 1, "#d08a4a").r(10 + i * 7, 3, 3, 1, "#e7d8b8");
  if (!n) b.r(5, 3, 9, 1, "#e7d8b8");
}, "#1d1724"));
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

// ----------------------------------------------------------------------- plays
// Half past twelve. He went to bed at ten, like somebody with a plan.
function* evening(t, s) {
  t.dim = 1;
  const bed = tucked(t, s);
  s.card = { text: "Thursday", at: t.time };
  yield 2.4;
  yield fade(t, 0, 1.6);
  yield* blinks(bed, [[true, 0.8], [false, 0.7], [true, 0.4], [false, 1]]);
  s.card = null;
  s.hour = "0:31";
  yield 1.8;
  s.hour = null;
  yield mumble(t, "Half past twelve. ... So that’s all the sleep there is.");
  yield mumble(t, `I’ll write to ${FRIEND} in the morning. First thing.`);
  yield 0.8;
  yield mumble(t, "But there’s the other one. It’s been ready for days.");
  yield 0.4;
  yield mumble(t, "That one first, then.");
  yield* rises(t, s, bed);
  t.on.flag("thu-on");
}
function* seeks(t, s) {
  const { me } = t;
  yield t.goes(me, 380, 137, 84);
  me.face = "up";
  yield pose(me, { ...HELD, back: [8, -36], left: [-8, -36] }, 0.3);
  const how = yield* bench(t, advert(t));
  free(me);
  if (how !== "done") return;
  t.on.flag("thu-ad");
  me.face = "down";
  yield mumble(t, "One last look at the CV, and it can go.");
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
  s.sheet = 2;
  t.on.sound("put");
  free(me);
  t.on.flag("thu-fold");
  me.face = "down";
  yield mumble(t, "I’ll take it as soon as I’ve eaten something.");
}
// Eating, and something on while he eats. That's all it was going to be.
function* eats(t, s) {
  const { me } = t;
  const c = cat(t);
  yield t.goes(me, TABLE.x, TABLE.y, 84);
  me.face = "up";
  yield pose(me, { ...HELD, back: [9, -36] }, 0.3);
  t.on.sound("plate");
  s.food = -1;
  me.act.paint = holding(plates[0]);
  yield pose(me, HELD, 0.3);
  me.act.paint = holding(plates[0]);
  yield mumble(t, "Cold satay. It’s better cold. That’s what I tell people.");
  yield t.goes(me, TV.x, TV.y - 6, 70);
  free(me);
  t.sit(TV.x, TV.y - 2, "front", "sate");
  Object.assign(me, { bite: 1.4, eaten: 0 });
  yield beside(walks(t, TV.x + 34, TV.y + 1, 80));
  yield 1.4;
  Object.assign(c, { dir: -1, still: 14 });
  yield* bench(t, leaving(t));
  me.eat = null;
  yield 0.4;
  t.stand();
  yield 0.3;
  yield mumble(t, "Enough. Bed.");
  yield t.goes(me, 262, 226, 62);
  // And there it is, exactly where he put it, so that he'd see it.
  me.face = "left";
  t.look = { x: 196, y: 170 };
  yield 1.4;
  yield mumble(t, "... It’s still there.");
  s.hour = "2:14";
  yield 1.9;
  s.hour = null;
  yield mumble(t, "If I leave it till the morning, I’ll leave it. ... Now, then. It isn’t far.");
  t.look = null;
  s.food = 2;
  t.on.flag("thu-ate");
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
  yield t.goes(me, DESK.x, DESK.y, 84);
  me.face = "up";
  yield pose(me, { ...HELD, back: [8, -36] }, 0.35);
  t.on.sound("paper");
  s.sheet = -1;
  me.act.paint = holding(letter);
  yield 0.4;
  me.face = "down";
  yield pose(me, { ...HELD, front: [-6, -28] }, 0.35);
  me.act.paint = holding(letter);
  yield 0.5;
  yield pose(me, { front: [-7, -21] }, 0.4);
  t.on.sound("slip");
  free(me);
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
  // It was fourteen minutes past when he went out.
  yield t.goes(me, SHELF.x, SHELF.y, 58);
  me.face = "up";
  yield 0.5;
  s.hour = "2:14";
  yield 2.4;
  yield mumble(t, "That can’t be right. I’m WET.");
  s.hour = null;
  me.face = "down";
  t.on.sound("switch");
  Object.assign(s, { on: true, pc: true, street: true });
  yield 0.8;
  yield* pocket(me, 1.6);
  free(me);
  t.on.flag("thu-home");
  yield 0.6;
  // Somebody over there has just put a cup down.
  t.on.sound("cup");
  me.face = "right";
  t.look = { x: 166, y: 250 };
  yield 1.4;
  t.look = null;
  yield mumble(t, "... I paused that.");
}

// ------------------------------------------------------- small things to look at
const LOOK = [
  [40, 122, "Look along the shelf", "paper", ["Two books, face down. I was going to finish them this week."]],
  [286, 118, "Look at the calendar", "paper", ["Thursday, since half an hour ago. If I post it tonight, it goes out in the morning."]],
  [28, 326, "Check the plant", "leaves", ["It needs water. I’ll do it when I’m back."]],
  [350, 328, "Look in the crate", "tap", ["I still haven’t cooked any of this."]],
  [116, 332, "Look along the shelf", "paper", ["I put volume nine the right way up."]],
  [86, 262, "Look at the press", "tap", ["Nothing in it tonight."]],
  [380, 138, "Look at the computer", "tap", ["No work messages. The two games are still open, behind the spreadsheet."]],
  [206, 332, "Look at the coat stand", "cloth", ["It’s raining a bit. I’ll want a coat."]],
  [424, 266, "Look at the bed", "cloth", ["Not yet. If I lie down now, I won’t go."]],
];
// And the same things once it won't get any later.
const STILL = [
  [98, 118, "Look at the clock", "clock", ["Fourteen minutes past two.", "It goes to fifteen. Then it changes its mind."]],
  [314, 331, "Look out of the window", "cloth", ["Rain, and one lamp. I could swear it’s the same rain."]],
  [380, 138, "Look at the computer", "tap", ["02:14, in the corner. It gets that from the internet, and the internet isn’t answering."]],
  [40, 122, "Look along the shelf", "paper", ["I could read. I’ve got time. ... That’s not funny."]],
  [424, 266, "Look at the bed", "cloth", (q) => (on(q, "thu-slept") ? "I’ve tried that. I woke up." : "I’d drip on it.")],
  [150, 144, "Look at the desk", "paper", ["A pencil, and the space where it was."]],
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
  const last = (q, s) => s.paws && on(q, "thu-gone");
  const his = (q, s) => !s.paws && on(q, "thu-on") && !on(q, "thu-out");
  const still = (q, s) => !s.paws && on(q, "thu-home") && !on(q, "thu-gone");
  const [meal, lampsOf] = [food(), lights.filter((l) => l.key).map((l) => [l, l.power])];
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
      return scene.state.paws ? "" : on(t, "thu-home") ? "I’ve only just come in." : on(t, "thu-pause") ? "In a second. The letter first." : "Not yet.";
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
      { img: (s) => plates[s.food - 1] || null, x: 385, y: 249, above: 19.5 },
      { img: (s) => meal[Math.ceil(s.meal || 0) - 1] || null, x: 280, y: 320, above: 1 },
      puddle,
      { img: (s) => (s.drip ? pools[0] : null), x: 206, y: 334, above: -500 },
    ],
    props: [
      thing("thu-ad", 380, 138, [380, 84], (q, s) => step("thu-on", "thu-ad")(q, s) && !on(q, "thu-cv"), "Look up the advert again", seeks),
      thing("thu-cv", DESK.x, DESK.y, [150, 74], step("thu-ad", "thu-cv"), "Read the CV once more", correct),
      thing("thu-fold", DESK.x, DESK.y, [150, 74], step("thu-cv", "thu-fold"), "Fold the letter", folding),
      thing("thu-ate", TABLE.x, TABLE.y, [370, 222], (q, s) => step("thu-fold", "thu-ate")(q, s) && !on(q, "thu-pause"), "Take the last of the satay", eats),
      thing("thu-pause", TV.x, TV.y, [172, 272], step("thu-ate", "thu-pause"), "Look at the screen", pausing),
      thing("thu-out", DESK.x, DESK.y, [150, 74], step("thu-pause", "thu-out"), "Take the envelope", going),
      // -------------------------------------------------- and once it's two fourteen
      thing("thu-met", TV.x, TV.y, [172, 272], step("thu-home", "thu-met"), "Look at the television", glimpse),
      thing("thu-fed", 286, 312, [280, 300], step("thu-slept", "thu-fed"), "Feed Lyusha", feeds),
      thing("thu-line", TABLE.x, TABLE.y, [366, 222], step("thu-fed", "thu-line"), "Look for the phone", lines),
      thing("thu-grain", TV.x, TV.y, [172, 272], step("thu-line", "thu-grain"), "Try switching it off and on", glimpse),
      thing("thu-gone", DOOR.x - 16, DOOR.y, [256, 288], step("thu-grain", "thu-gone"), "Try outside again", tries),
      ...STILL.map(([x, y, verb, sound, lines], i) => {
        const next = typeof lines === "function" ? lines : say(lines);
        return { id: `thu-still-${i}`, x, y, reach: 22, quiet: true, after: 40, gone: (s, q) => !still(q, s), verb, act: (s, q) => [sound, next(q)] };
      }),
      // One thing at a time.
      { id: "thu-phone", x: TABLE.x, y: TABLE.y, reach: 26, quiet: true, gone: (s, q) => !his(q, s) || (on(q, "thu-fold") && !on(q, "thu-ate")), verb: "Lift the papers", act: () => ["sheet", `The phone’s under there. ${FRIEND} in the morning. One thing at a time.`] },
      { id: "thu-tv", x: TV.x, y: TV.y + 4, reach: 24, quiet: true, gone: (s, q) => !his(q, s) || (on(q, "thu-ate") && !on(q, "thu-pause")), verb: "Look at the screen", act: (s, q) => ["tap", on(q, "thu-pause") ? "Paused. All four." : "They’re all on. I like hearing them in the background."] },
      { id: "thu-clock", x: 98, y: 118, reach: 20, quiet: true, gone: (s, q) => !his(q, s), verb: "Look at the clock", act: (s, q) => ["clock", on(q, "thu-ate") ? "Fourteen minutes past two. If I go now I’m back by twenty past." : on(q, "thu-fold") ? "Five past one." : "Quarter to one. That’s early, for me."] },
      { id: "thu-pane", x: 314, y: 331, reach: 22, quiet: true, gone: (s, q) => !his(q, s), verb: "Look out of the window", act: () => ["cloth", rain()] },
      { id: "thu-wall", x: 206, y: 116, reach: 16, quiet: true, gone: (s, q) => !his(q, s), verb: "Read the wall", act: () => ["tap", "“Cek lagi.” I’ve checked it enough."] },
      ...LOOK.map(([x, y, verb, sound, lines], i) => {
        const next = say(lines);
        return { id: `thu-look-${i}`, x, y, reach: 24, quiet: true, after: 40, gone: (s, q) => !his(q, s) || (i === 6 && !on(q, "thu-ad")), verb, act: () => [sound, next()] };
      }),
      {
        id: "thu-pet", get x() { return t.loose?.x ?? -99; }, get y() { return (t.loose?.y ?? -99) + 4; }, reach: 26, quiet: true, after: 30,
        gone: (s, q) => !(his(q, s) || still(q, s)) || (q.loose?.over || 0) > 0,
        verb: "Pet Lyusha",
        act: (s, q) => (q.direct((r) => petting(r, { line: on(q, "thu-home") ? "You’re warm. That’s one thing that works." : "I’m going out for two minutes. Don’t look at me like that." })), [null, null]),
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
      // How much of this night is behind him, by what it has done to the floor.
      const deep = ["thu-slept", "thu-line", "thu-grain", "thu-gone", "thu-f2"].filter(has).length;
      const dripping = has("thu-home") && !has("thu-slept");
      Object.assign(s, {
        on: true, dusk: 0, pc: true, tv: true, street: true, hung: true, card: null, play: null, hour: null, paws: false, away: false, coat: null, wet: false,
        pool: dripping ? { x: 233, y: 258, n: 2 } : null, drip: dripping, zz: false, low: 0, meal: 0, bits: [], turned: false,
        flash: 0, rainIn: 0, mess: deep, stack: deep > 2 ? 2 : deep ? 1 : 0, alone: 0, froze: has("thu-pause"), moved: false, rain: has("thu-out") ? 0.8 : 0.3,
        sheet: has("thu-out") ? -1 : has("thu-fold") ? 2 : has("thu-cv") ? 1 : 0, food: has("thu-ate") ? 2 : 1,
      });
      q.dim = has("thu-on") && !has("thu-storm") ? 0 : 1;
      Object.assign(q.me, { act: null, touch: null, don: null });
      worn(q.me);
      q.loose = { ...kitten(), x: 196, y: 160, dir: -1, still: 12 };
      const plays = (gen) => q.direct((r) => gen(r, s));
      const freely = (x, y, face, c) => {
        q.dim = 0;
        Object.assign(q.me, q.free(x, y), { face });
        Object.assign(q.loose, c);
        q.snap();
      };
      if (has("thu-end")) return void q.on.day?.("eleven");
      if (has("thu-f2")) return plays(latch);
      // Halfway through a visit somebody closed the page. Back in he goes.
      if (has("thu-dim")) return q.direct(function* (r) {
        yield 0.1;
        r.swap("mill");
      });
      if (has("thu-gone")) {
        Object.assign(q.loose, { x: 300, y: 236 });
        Object.assign(s, { hung: false, away: true });
        become(q, s);
        q.dim = 0;
        return q.snap();
      }
      if (has("thu-grain")) return plays(floury);
      if (has("thu-line")) return freely(268, 160, "down", { x: 306, y: 250 });
      if (has("thu-fed")) return freely(330, 300, "down", { x: 262, y: 300 });
      if (has("thu-slept")) return plays(wakes);
      if (has("thu-met")) return plays(homeward);
      if (has("thu-home")) return (s.wet = true), freely(150, 172, "down", { x: 214, y: 250 });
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
      if (!has("thu-on")) return plays(evening);
      freely(196, 176, "down", { x: 236 });
    },
    // What burns, and what doesn't.
    shed(s, dt) {
      const to = s.on ? 0 : 1;
      s.dusk = (s.dusk ?? to) + (to - (s.dusk ?? to)) * Math.min(1, dt * 7);
      const night = [40, 42, 70];
      const base = [room.ambient[0] - 8, room.ambient[1] - 6, room.ambient[2] - 4];
      const low = (s.low || 0) * 0.72;
      for (const [l, power] of lampsOf) l.power = power * (1 - low);
      scene.ambient = base.map((v, i) => Math.round(v + (night[i] - v) * Math.max(s.dusk, low) + (s.flash || 0) * (t.reduced ? 14 : 46)));
      moon.a = moon.full * 0.4 + (s.flash || 0) * (t.reduced ? 0.1 : 0.4);
      for (const b of lamps) b.a = (/^120,230/.test(b.color) ? s.tv : s.on) ? b.full * (1 - low) : 0;
      film.near = s.on ? nearly : nearly.filter(([kind]) => kind !== "bulbs");
      const wet = on(t, "thu-out") ? 1 : on(t, "thu-pause") ? 0.5 : 0.3;
      s.rain = (s.rain ?? 0.3) + (wet - (s.rain ?? 0.3)) * Math.min(1, dt * 0.25);
    },
    pulse(q, s) {
      const c = q.loose;
      const dt = Math.max(0, Math.min(0.1, q.time - (s.beat ?? q.time)));
      s.beat = q.time;
      scene.shed(s, dt);
      fall(s, dt);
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
      if (c.eats > 0) {
        c.eats -= dt;
        c.dir = 1;
        s.meal = Math.max(0, Math.min(s.meal || 0, (c.eats - 2) / 8));
        if (!c.deed) deed(c, c.eats > 3 ? "eat" : "lips");
        return live(c, dt, 0);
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
      for (const b of s.bits || []) {
        g.fillStyle = b.color;
        g.fillRect(Math.round(b.x - ox), Math.round(b.y - oy), b.w, 2);
      }
      if (s.zz) snores({ x: 466, y: 270, sit: true }, q).draw(g, ox, oy);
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
