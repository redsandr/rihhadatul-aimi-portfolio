// Tuesday. Nothing is wrong yet. (Wednesday is in ../rabu.) A shop is waiting
// for him, he finds what they were looking for, and the evening is his. Then he
// has a quick look at something for tomorrow, and it's half past nine. It is his own room, two evenings before the
// lightning: the same furniture, without the mess of eleven nights.
// All of it is played in the room, or from close by (bench.js). No films.
import { Brush, sprite } from "../brush.js";
import { bench } from "../bench.js";
import { PAWS, deed, kitten, kittenFrame, live } from "../kitten.js";
import { HELD, LOW, all, art, comes, drop, fall, free, hops, pads, petting, pose, spell, steam, tilt, walks, wander } from "./gerak.js";
import { snores } from "../doze.js";
import { nature } from "../nature.js";
import { asks, report, tomorrow } from "./kabar.js";
import { matching, receipts } from "./kertas.js";
import { under } from "./lyusha.js";
import { checking, computer, watching } from "./malam.js";
import { string } from "./tali.js";
import { telly } from "./kincir.js";

const on = (t, f) => t.flags.has(f);
const tue = (t) => t.vars.tue || {};
const note = (t, more) => t.set("tue", { ...tue(t), ...more });
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);


const DESK = { x: 150, y: 148 };
// In front of the keyboard, not in front of the gap between the screens.
const PC = { x: 380, y: 137 };
const BOWL = { x: 286, y: 320 };
const RUG = { x: 296, y: 236 };
const BED = { x: 460, y: 292 };
const TV = { x: 172, y: 300 };
const PANE = { x: 315, y: 331 };
const SILL = { x: 299, y: 337 };

// ------------------------------------------------------- small things to look at
export const say = (list) => {
  let n = 0;
  return () => list[n++ % list.length];
};
const LOOK = [
  [40, 122, "Look along the shelf", "paper", ["Accounting on top, horror underneath. I’ve read the bottom ones more.", "Two of these have a bookmark. Berserk and Monster. I’ll get back to them.", "The bookmarks are receipts. Mine."]],
  [286, 118, "Check the plant", "leaves", ["I watered it this morning. The soil’s still wet."]],
  [28, 326, "Check the plant", "leaves", ["It’s doing fine over here. I don’t know how, there’s no light."]],
  [350, 328, "Look in the crate", "tap", ["Tomatoes, green chili, turmeric. I’m going to cook properly at the weekend."]],
  [116, 332, "Look along the shelf", "paper", ["My manga. This shelf I do keep in order."]],
  [86, 262, "Look at the press", "tap", ["fskill. It checks the numbers for me. I still look over them afterwards."]],
  [206, 332, "Look at the coat stand", "cloth", ["My coat. I haven’t been out since Sunday."]],
  [256, 326, "Look at the front door", "tap", ["I don’t need to go anywhere tonight.", "I should take the bin out. Tomorrow."]],
];
const clock = (t) => {
  if (on(t, "tue-ate")) return on(t, "tue-henry") ? "Ten to eleven." : "Ten past ten. Late enough.";
  if (on(t, "tue-more")) return "Twenty-five past nine. Lyusha eats at eight.";
  if (on(t, "tue-sent")) return "Not even half past seven. I’ve got the whole evening.";
  return on(t, "tue-box") ? "Five past seven. Still early." : "Twenty to seven. That clock’s never been wrong.";
};

// ---------------------------------------------------------------------- her
const cat = (t) => t.loose;
const home = (t) => (on(t, "tue-end") ? BED : on(t, "tue-box") && !on(t, "tue-last") ? { x: 262, y: 236 } : tue(t).lap === "box" && !on(t, "tue-string") ? { x: 318, y: 232 } : RUG);
const meow = (t, text) => {
  t.speak(cat(t), text);
  t.on.sound("mew");
  deed(cat(t), "mew");
  return 1.1;
};
const mumble = (t, text) => t.says(t.me, text);

// -------------------------------------------------------------------- plays
function* evening(t, s) {
  const c = cat(t);
  Object.assign(t.me, { x: DESK.x, y: DESK.y, face: "up" });
  Object.assign(c, { x: 250, y: 300, dir: 1 });
  t.dim = 1;
  s.card = { text: "Tuesday", at: t.time };
  t.look = { x: 190, y: 190 };
  t.snap();
  yield 2.4;
  t.on.sound("clock");
  yield (dt) => ((t.dim = Math.max(0, t.dim - dt / 1.6)), t.dim <= 0);
  t.on.sound("page");
  yield 1.4;
  s.card = null;
  // It's hers, she lives here: once round his ankles, and back to the rug.
  yield* walks(t, DESK.x + 26, DESK.y + 22, 64);
  c.dir = -1;
  yield 0.4;
  yield meow(t, "Mrrp.");
  t.me.face = "down";
  yield 0.4;
  yield mumble(t, "You eat at eight. It’s twenty to seven.");
  t.on.sound("hello");
  yield 0.6;
  t.me.face = "right";
  yield mumble(t, "And that’s for me. Somebody’s waiting for this envelope.");
  t.look = null;
  t.on.flag("tue-on");
}
function* reads(t) {
  yield t.goes(t.me, PC.x, PC.y, 84);
  t.me.face = "up";
  yield* bench(t, asks(t));
  t.on.flag("tue-msg");
}
// Held so that its foot is seven under his hand: that is also where it lands.
const holding = (img) => (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 8 - img.height));
function* feed(t, s) {
  const { me } = t;
  const c = cat(t);
  c.quiet = true;
  yield t.goes(me, 372, 331, 84);
  me.face = "left";
  yield pose(me, { ...LOW, hand: [16, -22] }, 0.45);
  t.on.sound("tap");
  yield 0.25;
  me.act.paint = holding(art.tin);
  yield pose(me, { ...HELD, hand: [11, -32] }, 0.4);
  // She has heard that. She could hear that from another town.
  c.peer = [2, -1, 1];
  yield 0.2;
  yield* walks(t, me.x - 21, me.y + 1, 150);
  c.quiet = true;
  c.dir = 1;
  deed(c, "beg");
  yield 0.5;
  t.speak(c, "MRRP.");
  t.on.sound("beg");
  // The lid: two fingers in the ring, and back.
  yield pose(me, { other: [15, -36] }, 0.3);
  yield 0.15;
  t.on.sound("click");
  me.act.paint = holding(art.open);
  yield pose(me, { other: [8, -41] }, 0.32);
  yield 0.2;
  yield pose(me, { other: null }, 0.2);
  // Round his ankles, all the way to the bowl.
  const to = t.free(BOWL.x + 13, BOWL.y + 2);
  const step = t.goes(me, to.x, to.y, 46);
  c.deed = null;
  yield (dt) => {
    const there = step(dt);
    const w = me.x + Math.sin(t.time * 3.4) * 20;
    c.dir = Math.cos(t.time * 3.4) > 0 ? 1 : -1;
    live(c, dt, 62);
    c.step += dt * 62;
    c.face = c.dir > 0 ? "right" : "left";
    c.x += (w - c.x) * Math.min(1, dt * 7);
    c.y += (me.y + Math.cos(t.time * 3.4) * 5 - c.y) * Math.min(1, dt * 7);
    return there;
  };
  c.v = 0;
  me.face = "left";
  s.meal = 0;
  let a = 0;
  me.act.paint = (g, x, y, dir) => tilt(g, art.open, x + dir * 2, y, a, 7, 7, dir);
  yield all(pose(me, { ...LOW, hand: [8, -30], lean: 6 }, 0.45), walks(t, BOWL.x - 36, BOWL.y + 1, 90).next().value);
  Object.assign(c, { v: 0, dir: 1, quiet: true, still: 0.2, way: null });
  yield (dt) => ((a = Math.min(2.2, a + dt * 5)), live(c, dt, 0), a >= 2.2);
  for (let i = 0; i < 3; i++) {
    // Two taps on the bottom, and it lets go.
    let k = 0;
    yield (dt) => ((k += dt * 4.4), live(c, dt, 0), (me.act.hand[1] = -30 - Math.abs(Math.sin(k * 3.14)) * 3), k >= 1);
    t.on.sound(i ? "drops" : "tap");
    const lip = me.x - 14;
    for (let j = 0; j < 4; j++) drop(s, lip + (Math.random() - 0.5) * 4, me.y - 13 - j * 2, BOWL.y - 4, j % 3 ? "#8a5f42" : "#b98a5a", 2, (BOWL.x - lip) * 3);
    yield 0.24;
    s.meal = i + 1;
  }
  // She doesn't wait for the hand to be gone.
  yield* walks(t, BOWL.x - 24, BOWL.y + 1, 50);
  Object.assign(c, { dir: 1, eats: 30 });
  deed(c, "eat");
  t.on.sound("lap");
  yield (dt) => ((a = Math.max(0, a - dt * 6)), a <= 0);
  me.act.paint = holding(art.open);
  yield pose(me, HELD, 0.45);
  yield mumble(t, "I know. I’m late. You first, then me.");
  yield t.goes(me, 332, 331, 80);
  me.face = "right";
  yield pose(me, { ...LOW, hand: [15, -26] }, 0.4);
  s.tin = 1;
  me.act.paint = null;
  t.on.sound("put");
  yield pose(me, HELD, 0.3);
  free(me);
  // The door is right there, and so is the cupboard.
  me.face = "left";
  yield 0.4;
  yield mumble(t, "I could go out for something. ... No, there’s noodles. And I’m warm.");
  t.on.flag("tue-bowl");
}
const POT = { x: 406, y: 294 };
function* noodles(t, s) {
  const { me } = t;
  yield t.goes(me, 374, 331, 80);
  me.face = "left";
  yield pose(me, { ...LOW, hand: [16, -24] }, 0.42);
  t.on.sound("tap");
  me.act.paint = holding(art.cup);
  yield 0.2;
  yield pose(me, HELD, 0.4);
  yield t.goes(me, 384, 328, 70);
  me.face = "right";
  // The cup goes to the other hand. Somebody has to turn the knob.
  me.act.paint = null;
  me.act.far = holding(art.cup);
  me.act.other = [...me.act.hand];
  yield pose(me, { hand: [13, -31], other: [15, -23], lean: 3 }, 0.35);
  yield pose(me, { hand: [15, -31] }, 0.12);
  t.on.sound("fire");
  s.fire = 1;
  yield pose(me, { hand: [4, -23], lean: 0 }, 0.35);
  yield 0.5;
  t.think("Instant noodles. Again.");
  // Nothing takes as long as a kettle somebody is looking at.
  let k = 0;
  yield (dt) => {
    k += dt;
    s.boil = Math.min(1, k / 2);
    me.act.squash = k > 0.6 && k < 1.9 ? Math.abs(Math.sin(k * 9)) * 1.2 : 0;
    return k > 2.2;
  };
  t.on.sound("water");
  yield 0.35;
  yield t.goes(me, 394, 328, 40);
  me.face = "right";
  yield pose(me, { hand: [11, -47], lean: 4, squash: -1 }, 0.35);
  s.kettle = 1;
  let [a, wet] = [0, 0];
  me.act.paint = (g, x, y, dir) => {
    tilt(g, art.kettle, x, y - 1, a, 10, 1, dir);
    if (!wet) return;
    const sx = x + dir * (9 * Math.cos(a) - 5 * Math.sin(a));
    const sy = y + 9 * Math.sin(a) + 5 * Math.cos(a);
    // As far as the cup, and no further.
    const low = 120 + (me.act.other[1] + 8 - art.cup.height + 3);
    for (let i = 0; sy + i < low; i++) {
      g.fillStyle = (i + Math.floor(t.time * 30)) % 4 ? "#a9d0e6" : "#f2fbff";
      g.fillRect(Math.round(sx + dir * Math.min(3, i * 0.45)), Math.round(sy + i), 2, 1);
    }
    steam(g, sx + dir * 4, low - 3, t.time * 1.4, 4, 12);
  };
  yield pose(me, { hand: [14, -39], other: [18, -17], lean: 2, squash: 0 }, 0.45);
  yield (dt) => (a = Math.min(0.62, a + dt * 1.6)) >= 0.62;
  wet = 1;
  yield 1.7;
  wet = 0;
  yield (dt) => (a = Math.max(0, a - dt * 2.4)) <= 0;
  yield pose(me, { hand: [11, -47], lean: 4, squash: -1 }, 0.35);
  s.kettle = 0;
  me.act.paint = null;
  t.on.sound("cup");
  yield pose(me, { hand: [15, -31], lean: 3, squash: 0 }, 0.3);
  t.on.sound("click");
  s.fire = s.boil = 0;
  yield pose(me, { hand: [13, -30], other: [14, -23], lean: 0 }, 0.28);
  me.act.far = holding(art.lid);
  t.on.sound("tap");
  yield 0.3;
  // Both hands round it. It's the warmest thing in the room.
  const hot = (g, x, y) => (holding(art.lid)(g, x, y), t.reduced || steam(g, x, y - 5, t.time, 3, 12));
  yield pose(me, { hand: [13, -24] }, 0.2);
  Object.assign(me.act, { paint: hot, far: null });
  yield pose(me, { ...HELD, other: null }, 0.3);
  yield mumble(t, "Three minutes. I can wait three minutes.");
  yield t.goes(me, DESK.x + 14, 137, 72);
  me.face = "up";
  yield pose(me, { back: [13, -40] }, 0.35);
  s.cup = 1;
  me.act.paint = null;
  t.on.sound("cup");
  yield 0.12;
  yield pose(me, { back: [9, -22] }, 0.3);
  free(me);
  t.on.flag("tue-cup");
}
function* desk(t) {
  yield t.goes(t.me, DESK.x, DESK.y, 84);
  t.me.face = "up";
  const how = yield* bench(t, receipts(t, tue(t).n || 0, (n) => note(t, { n })));
  if (how !== "empty") return void t.think("It’s not going anywhere. But they’re waiting for it.");
  t.on.flag("tue-box");
  const c = cat(t);
  c.eats = 0;
  yield 0.5;
  yield mumble(t, "Five. They wrote “6 receipts” on the front. Where’s the other one?");
  yield* walks(t, 262, 236, 70);
  Object.assign(c, { dir: 1, still: 15 });
  t.on.sound("sheet");
  t.me.face = "down";
  yield 0.6;
  t.look = { x: 220, y: 214 };
  t.me.face = "right";
  yield 1.2;
  yield mumble(t, "... It’s under you. Isn’t it.");
  yield meow(t, "Mrrp.");
  t.look = null;
}
function* last(t, s) {
  const c = cat(t);
  s.slip = null;
  yield t.goes(t.me, 236, 240, 74);
  t.me.face = "right";
  t.reach(250, 236, null, "crouch");
  yield 0.5;
  const how = yield* bench(t, under(t));
  if (how === "left") return void t.think("She can have it for a minute. It’s not as if she’ll file it.");
  note(t, { lap: how });
  if (how === "box") {
    t.reach(262, 236, null, "crouch");
    s.box = 1;
    t.on.sound("tap");
    yield 0.8;
    yield* walks(t, 318, 232, 60);
    deed(c, "sniff");
    yield 1.4;
    c.still = 15;
    c.deed = null;
    t.on.sound("cloth");
    yield 0.6;
    yield mumble(t, "She likes the envelope better. Of course she does.");
  } else if (how === "wait") {
    c.still = 1;
    deed(c, "stretch");
    yield 2.4;
    yield* walks(t, 247, 243, 34);
    deed(c, "rub");
    yield 1.6;
    yield mumble(t, "I let go, and she just got up. That’s all it took.");
  } else {
    deed(c, "slap");
    yield 1.2;
    yield mumble(t, "Got it. She’s not happy with me.");
    yield* walks(t, 304, 250, 60);
  }
  // It's still lying where she sat. He goes down for it, and up it comes.
  const { me } = t;
  yield t.goes(me, 254, 240, 60);
  me.face = "right";
  yield pose(me, { ...LOW, hand: [Math.abs(272 - me.x), -5] }, 0.5);
  yield 0.15;
  s.slip = "hand";
  me.act.paint = held;
  t.on.sound("sheet");
  yield pose(me, { ...HELD, hand: [11, -31], other: [8, -24] }, 0.5);
  yield mumble(t, "Eggs, two trays. She was keeping them warm.");
  yield t.goes(me, SLIP.x - 10, 137, 76);
  me.face = "up";
  yield pose(me, { back: [12, -40], other: null }, 0.4);
  // Out of his hand and flat on the desk, on top of the other five.
  s.slip = "desk";
  me.act.paint = null;
  t.on.sound("paper");
  yield 0.35;
  yield pose(me, { back: [9, -22] }, 0.35);
  free(me);
  me.face = "down";
  yield mumble(t, "That’s six. Now their book.");
  t.on.flag("tue-last");
}
// The papers beside the book, and the one line that has no paper.
function* twiceOver(t, s) {
  const { me } = t;
  yield t.goes(me, DESK.x, DESK.y, 84);
  me.face = "up";
  const how = yield* bench(t, matching(t));
  if (how !== "found") return;
  yield t.goes(me, SLIP.x - 10, 137, 60);
  me.face = "up";
  yield pose(me, { ...HELD, back: [12, -50], other: null }, 0.25);
  yield pose(me, { back: [12, -37] }, 0.09);
  s.slip = "inked";
  t.on.sound("ink");
  yield 0.45;
  yield pose(me, { back: [9, -22] }, 0.35);
  free(me);
  me.face = "down";
  yield mumble(t, "Found it. Now I only have to tell them.");
  t.on.flag("tue-twice");
}
function* sends(t) {
  yield t.goes(t.me, PC.x, PC.y, 84);
  t.me.face = "up";
  t.on.sound("typing");
  yield 0.9;
  yield* bench(t, report(t));
  t.me.face = "down";
  yield 0.3;
  yield mumble(t, "Done. And it’s not even half past seven. The rest of the evening’s mine.");
  t.on.flag("tue-sent");
}
// Between two fingers, and bending a little at the end that nobody's holding.
const held = (g, x, y, dir) => {
  for (let i = 0; i < 13; i++) {
    const down = Math.round((i * i) / 60);
    const at = Math.round(x + (dir || 1) * (i - 2));
    g.fillStyle = "#1d1724";
    g.fillRect(at, Math.round(y) - 7 + down, 1, 9);
    g.fillStyle = i && i < 12 ? "#f3e9cf" : "#1d1724";
    g.fillRect(at, Math.round(y) - 6 + down, 1, 7);
    if (i > 2 && i < 10) (g.fillStyle = "#a8937a"), g.fillRect(at, Math.round(y) - 4 + down, 1, 1), i < 7 && g.fillRect(at, Math.round(y) - 2 + down, 1, 1);
  }
};
const SLIP = { x: 166, y: 101 };
// A fork with something on the end of it, or nothing.
const fork = (state) => (g, x, y, dir) => {
  const { a, n, sway } = state;
  const [ex, ey] = [x + dir * Math.cos(a) * 8, y + Math.sin(a) * 8];
  g.fillStyle = "#1d1724";
  for (let i = 0; i <= 8; i++) g.fillRect(Math.round(x + dir * Math.cos(a) * i) - 1, Math.round(y + Math.sin(a) * i) - 1, 3, 3);
  g.fillStyle = "#dfe6ee";
  for (let i = 0; i <= 8; i++) g.fillRect(Math.round(x + dir * Math.cos(a) * i), Math.round(y + Math.sin(a) * i), 1, 1);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < n - (j % 2) * 1.6; i++) {
      g.fillStyle = j % 2 ? "#d9a94e" : "#f3d27c";
      g.fillRect(Math.round(ex - 2 + j + Math.sin(i * 0.7 + sway + j) * 0.7), Math.round(ey + i), 1, 1);
    }
};
function* cold(t, s) {
  const { me } = t;
  yield t.goes(me, DESK.x + 14, 137, 80);
  me.face = "up";
  yield pose(me, { ...HELD, back: [13, -40] }, 0.35);
  s.cup = 0;
  me.act.paint = holding(art.lid);
  t.on.sound("cup");
  yield 0.2;
  yield pose(me, { back: [6, -29] }, 0.3);
  me.face = "right";
  Object.assign(me.act, { paint: null, far: holding(art.cup), other: [12, -27], hand: [12, -28] });
  const f = { a: 0.9, n: 0, sway: 0 };
  yield pose(me, { hand: [11, -36], other: [14, -25] }, 0.3);
  me.act.paint = fork(f);
  yield 0.2;
  yield mumble(t, "Three minutes. ... Hot. Careful.");
  for (let i = 0; i < 3; i++) {
    let k = 0;
    // Down, round, and up with more than he meant to.
    yield pose(me, { hand: [10, -33 + (i % 2)], squash: 1 }, 0.25);
    yield (dt) => ((k += dt * 3), (f.a = 0.9 + Math.sin(k * 5) * 0.25), k >= 1);
    f.n = 9;
    yield all(pose(me, { hand: [9, -45], squash: 0, lean: 1 }, 0.5), (dt) => ((f.sway += dt * 9), (f.a = Math.max(0.35, f.a - dt * 1.4)), true));
    yield (dt) => ((f.sway += dt * 7), (k += dt) > 1.25);
    yield all(pose(me, { hand: [4, -43], lean: 3 }, 0.22), (dt) => ((f.a = Math.max(0.12, f.a - dt * 2)), true));
    t.on.sound("spoon");
    yield (dt) => ((f.sway += dt * 22), (f.n = Math.max(0, f.n - dt * 15)) <= 0);
    yield pose(me, { hand: [10, -36], lean: 0 }, 0.28);
    f.a = 0.9;
    k = 0;
    yield (dt) => ((k += dt), (me.act.squash = Math.abs(Math.sin(k * 11)) * 0.8), k > (i === 1 ? 0.9 : 0.6));
    if (i === 1) t.think("An egg would’ve been nice. I had two trays of them on paper.");
  }
  // And the part you're not supposed to finish.
  let a = 0;
  me.act.far = (g, x, y, dir) => tilt(g, art.cup, x, y + 1, a, 6, 5, dir);
  yield all(pose(me, { other: [9, -39], hand: [3, -22], lean: -3 }, 0.45), (dt) => ((a = Math.max(-0.95, a - dt * 2.6)), true));
  t.on.sound("spoon");
  yield 0.9;
  yield all(pose(me, { other: [13, -27], lean: 0 }, 0.35), (dt) => ((a = Math.min(0, a + dt * 3.4)), a >= 0));
  Object.assign(me.act, { far: null, paint: holding(art.empty), other: undefined });
  me.face = "up";
  me.act.back = [7, -29];
  yield pose(me, { back: [13, -40] }, 0.35);
  s.ate = 1;
  me.act.paint = null;
  t.on.sound("cup");
  yield pose(me, { back: [9, -22] }, 0.3);
  free(me);
  t.on.flag("tue-ate");
}
function* plays(t, s) {
  const c = cat(t);
  yield t.goes(t.me, 226, 246, 80);
  t.me.face = "right";
  if (far(c, t.me) > 110) yield* walks(t, 296, 244, 80);
  c.still = 1;
  c.quiet = true;
  t.look = { x: 262, y: 226 };
  yield 0.4;
  // What it looks at is the two of them, wherever they get to.
  const it = string(t, c, s);
  const both = it.tick;
  it.tick = (dt, hand) => {
    both(dt, hand);
    const to = { x: (t.me.x + c.x) / 2, y: (t.me.y + c.y) / 2 - 12 };
    const k = Math.min(1, dt * 2);
    t.look = { x: t.look.x + (to.x - t.look.x) * k, y: t.look.y + (to.y - t.look.y) * k };
  };
  yield* bench(t, it);
  it.end();
  c.quiet = false;
  c.deed = null;
  t.look = null;
  yield 0.3;
  yield* walks(t, t.me.x + 20, t.me.y + 2, 60);
  Object.assign(c, { dir: -1, still: 15 });
  yield 0.6;
  yield mumble(t, "And she’s done. She won, I think.");
  t.on.flag("tue-string");
}
function* pane(t) {
  const c = cat(t);
  yield t.goes(t.me, PANE.x, PANE.y, 80);
  t.me.face = "down";
  yield 0.5;
  // Something moved out there. She knew that before he did.
  c.still = Math.min(c.still, 2);
  c.quiet = true;
  c.peer = [2, 1, 1];
  yield 0.35;
  const last = t.free(SILL.x, 330);
  yield* walks(t, last.x, last.y, far(c, last) > 90 ? 150 : 70);
  c.view = "down";
  yield* hops(t, SILL.x, SILL.y, { high: 9, over: 20 });
  c.quiet = true;
  c.still = 0.4;
  yield 0.9;
  deed(c, "chirp");
  yield mumble(t, "All right, move over. Who’s out tonight?");
  const names = { ...tue(t).names };
  const seen = tue(t).seen || 0;
  const w = watching(t, seen, (id, name) => {
    names[id] = name;
    note(t, { names, seen: Object.keys(names).length });
  });
  // She comes and looks as well. From the back, she's mostly ears.
  w.cat = (g, x, y) => {
    const d = w.eye?.() ?? null;
    const close = d !== null && Math.abs(d - x) < 30;
    const up = close && !t.reduced ? Math.round(Math.abs(Math.sin(t.time * 5)) * 2) : 0;
    const peer = d === null ? null : [Math.max(-3, Math.min(3, (d - x) / 26)), -up / 2, 1];
    const img = kittenFrame({ ...c, v: 0, sit: 1, loaf: 0, curl: 0, lick: 0, turn: 0, deed: null, pose: null, peer, view: "up" }, false);
    g.drawImage(img, x - 22, y - 34);
    // One paw against the glass, for whoever comes near enough.
    if (!close) return;
    const px = x + (d < x ? -8 : 6);
    g.fillStyle = "#2a2236";
    g.fillRect(px - 1, y - 20 - up, 5, 11 + up);
    g.fillStyle = "#e9e6ee";
    g.fillRect(px, y - 19 - up, 3, 11 + up);
    g.fillStyle = "#fbf9ff";
    g.fillRect(px, y - 19 - up, 3, 2);
  };
  const how = yield* bench(t, w);
  c.view = null;
  c.still = 0.4;
  const down = t.free(292, 326);
  yield* hops(t, down.x, down.y, { high: 7, over: 0 });
  c.over = 0;
  deed(c, "stretch");
  if (how !== "all") return void t.think("They’ll still be there later. They’re always still there.");
  t.me.face = "down";
  yield 0.3;
  yield mumble(t, "That’s everyone. I see them every night, and I don’t know one of their names.");
  t.on.flag("tue-window");
}
function* screen(t) {
  yield t.goes(t.me, PC.x, PC.y, 84);
  t.me.face = "up";
  yield* bench(t, computer(t));
  t.think("Two in here, four on the television. I’ll finish them. Later.");
  t.on.flag("tue-pc");
}
function* playing(t) {
  yield t.goes(t.me, TV.x, TV.y, 84);
  t.me.face = "down";
  t.on.sound("click");
  yield 0.3;
  const how = yield* bench(t, telly(t));
  if (how !== "paused") return;
  t.on.flag("tue-tv");
  yield 0.3;
  yield* looks(t);
}
// The message says tomorrow. He says it as well, on the way over there.
function* looks(t) {
  const c = cat(t);
  yield t.goes(t.me, PC.x, PC.y, 92);
  t.me.face = "up";
  yield* bench(t, tomorrow(t));
  t.on.flag("tue-more");
  yield 0.6;
  yield mumble(t, "... I’m hungry. What time is it?");
  c.still = 0.5;
  c.quiet = true;
  t.me.face = "down";
  yield* comes(t, t.me.x - 26, t.me.y + 24);
  c.dir = 1;
  yield meow(t, "MRRP.");
  yield mumble(t, "Twenty-five past nine. You eat at eight. Oh no. Sorry. Come on.");
  c.quiet = false;
}
// Supper in there has been standing on the table since ten to eight.
function* again(t) {
  yield t.goes(t.me, TV.x, TV.y, 84);
  t.me.face = "down";
  t.on.sound("click");
  yield 0.3;
  if ((yield* bench(t, telly(t, true))) !== "ate") return;
  t.on.flag("tue-henry");
  yield 0.3;
  yield mumble(t, "Good night, mill.");
}
function* check(t) {
  yield t.goes(t.me, DESK.x, DESK.y, 84);
  t.me.face = "up";
  for (;;) {
    const n = tue(t).cek || 0;
    const how = yield* bench(t, checking(t, Math.min(2, n)));
    if (how === "left") return;
    note(t, { cek: n + 1 });
    if (how !== "again") break;
    yield 0.2;
  }
  t.me.face = "down";
  yield mumble(t, (tue(t).cek || 0) > 1 ? "It’s right. It was right the last time, too." : "It’s right. Good. Leave it.");
}
function* sleep(t, s) {
  const c = cat(t);
  yield t.goes(t.me, 424, 262, 80);
  t.sit(438, 262, "left", null, 293);
  yield 1;
  const looked = tue(t).cek;
  yield mumble(t, on(t, "tue-henry") ? "A good day. One thing finished, and supper twice." : looked ? "It’s right. I know it’s right. Good night, book." : "The mill’s still on pause. It’ll keep. It always does.");
  t.on.sound("switch");
  s.play = "silence";
  s.on = false;
  s.dusk = 0;
  yield (dt) => (s.dusk = Math.min(1, s.dusk + dt * 1.4)) >= 1;
  yield 0.5;
  t.stand();
  t.sit(BED.x, BED.y, "front");
  const bed = { shut: false, mood: "calm", pull: 0, grip: true };
  Object.assign(t.me.sit, { back: t.free(424, 306), bed });
  t.on.sound("springs");
  t.look = { x: 424, y: 258 };
  yield 0.9;
  // The blanket: up to the chin, and one more for luck.
  t.on.sound("blanket");
  let k = 0;
  yield (dt) => ((k = Math.min(1, k + dt / 0.9)), (bed.pull = k * k * (3 - 2 * k)), k >= 1);
  yield 0.35;
  bed.grip = false;
  yield* comes(t, 443, 315);
  yield* hops(t, 453, 287, { high: 17, over: 30 });
  t.on.sound("springs");
  c.quiet = true;
  yield 0.4;
  // Every night the same tour. Over the knees, round, and round again.
  yield* pads(t, 470, 272, 24);
  yield 0.3;
  deed(c, "circle");
  yield spell("circle");
  yield* pads(t, 463, 284, 20);
  c.still = 0.5;
  deed(c, "knead");
  yield 1.2;
  yield mumble(t, "You’ve got the whole bed, and you pick my feet.");
  yield 0.5;
  deed(c, "yawn");
  t.on.sound("yawn");
  yield spell("yawn");
  bed.cat = true;
  Object.assign(c, { deed: null, still: 40 });
  yield 1.6;
  yield mumble(t, "Good night, Lyusha.");
  // Eyes don't close. They give up, a little at a time.
  for (const [shut, sec] of [[true, 0.35], [false, 1.1], [true, 0.6], [false, 0.7], [true, 0.9], [false, 0.35]]) (bed.shut = shut), yield sec;
  bed.shut = true;
  yield 1.2;
  s.zz = true;
  yield 4.6;
  t.on.sound("clock");
  yield (dt) => ((t.dim = Math.min(1, (t.dim || 0) + dt / 2.6)), t.dim >= 1);
  yield 0.8;
  t.on.flag("tue-end");
  s.zz = false;
  c.quiet = false;
  t.loose = null;
  // Straight on into the next one. The dark in between is the same dark.
  t.swap("wednesday");
}

// -------------------------------------------------------------------- the room
// Their envelope, empty, flat on the floor. That's all a cat needs.
const boxImg = () => sprite(44, 17, (b) => b.r(3, 2, 38, 13, "#c79a5c").r(3, 2, 38, 1, "#e0b878").r(3, 13, 38, 2, "#a87c44").line(3, 3, 22, 9, "#a87c44", 1).line(40, 3, 22, 9, "#a87c44", 1).r(14, 11, 14, 1, "#5b3a32"));
export const food = () => [1, 2, 3].map((n) => sprite(12, 7, (b) => {
  b.r(6 - n - 1, 5, n * 2 + 2, 1, "#6f4a33").r(6 - n, 4 - (n > 1), n * 2, 1 + (n > 1), "#8a5f42").r(6 - n + 1, 3 - (n > 1), 2, 1, "#b98a5a");
  if (n > 2) b.r(4, 1, 4, 2, "#8a5f42").r(5, 1, 2, 1, "#c99a68");
}, null));
const slipImg = () => sprite(22, 10, (b) => b.r(1, 2, 20, 6, "#e4d6b4").r(1, 2, 20, 1, "#f3e9cf").r(4, 4, 9, 1, "#a8937a").r(4, 6, 6, 1, "#a8937a"));
// The five that were in the box, squared up; the sixth on top; and stamped.
const sorted = () => [0, 1, 2].map((n) => sprite(26, 13, (b) => {
  for (let i = 0; i < 5; i++) b.r(3 + (i % 2), 10 - i, 18, 1, i % 2 ? "#c9b894" : "#e4d6b4");
  b.r(3, 4, 18, 2, "#e4d6b4");
  if (n) b.r(4, 2, 20, 5, "#f3e9cf").r(4, 6, 20, 1, "#c9b894").r(6, 3, 9, 1, "#a8937a").r(6, 5, 6, 1, "#a8937a");
  if (n > 1) b.r(17, 3, 5, 3, "#a8352a").r(18, 4, 3, 1, "#f3e9cf");
}));
let word;
export const card = (text) => {
  if (word?.text === text) return word.c;
  const b = new Brush(220, 44);
  b.text(text, 111, 7, 32, "#1d1724").text(text, 110, 6, 32, "#f3e9cf");
  word = { text, c: b.c };
  return b.c;
};

export function tuesday(scenes, t) {
  const { home: room } = scenes;
  const [crate, meal, paper, five] = [boxImg(), food(), slipImg(), sorted()];
  // The mess came later, with the eleven nights.
  const messy = (i) => [[214, 158], [184, 188], [428, 328], [150, 158], [350, 178]].some(([x, y]) => i.x === x && i.y === y);
  const lit = room.lights.map((l) => ({ ...l, ...(/^(120,150,210|140,220,200)/.test(l.color) ? {} : { key: "on" }) }));
  const free = (s, x) => !on(x, "tue-end");
  const thing = (id, x, y, mark, when, verb, play) => ({
    id, x, y, reach: 32, mark, verb,
    gone: (s, q) => !when(q, s),
    act: (s, q) => (q.direct((r) => play(r, s)), [null, null]),
  });
  const calm = (q) => on(q, "tue-sent");
  const scene = {
    ...room,
    name: "tuesday",
    film: { ...room.film, mirror: null },
    people: [],
    lights: lit,
    lamps: room.lamps,
    doors: [],
    door: "tuesday",
    exitOpen: () => false,
    shut: "I’m not going out. I’ve got everything I need in here.",
    state: { on: true, dusk: 0 },
    // An ordinary evening, with one witness sitting on the evidence.
    tune: (s, q) => s.play ?? (on(q, "tue-box") && !on(q, "tue-last") ? "cat" : on(q, "tue-more") ? "late" : "kettle"),
    bed: { sea: 0.35, crickets: 0.5, fan: 0.45 },
    mood: null, paint: null, action: null, puppet: null, leave: null, hour: null, forecast: null,
    items: [
      // The kettle has things to do tonight, so the stove draws it here (`stove`).
      ...room.items.filter((i) => !messy(i) && !(i.x === POT.x && i.y === POT.y)),
      { img: (s, _, q) => (s.ate || on(q, "tue-ate") ? art.empty : s.cup ? art.lid : null), x: 177, y: 104, above: 28 },
      { img: (s) => meal[Math.ceil(s.meal) - 1] || null, x: 280, y: 320, above: 1 },
      { img: (s) => (s.tin ? art.open : null), x: 347, y: 309, above: 16 },
      { img: (s, _, q) => (on(q, "tue-box") && !on(q, "tue-last") && !s.slip ? paper : null), x: 272, y: 239, above: -20 },
      { img: (s, _, q) => (s.slip === "desk" ? five[1] : s.slip === "inked" || on(q, "tue-twice") ? five[2] : on(q, "tue-last") ? five[1] : on(q, "tue-box") ? five[0] : null), ...SLIP, above: 32 },
      { img: (s, _, q) => (s.box || tue(q).lap === "box" ? crate : null), x: 318, y: 237, above: -20 },
    ],
    props: [
      thing("tue-msg", PC.x, PC.y, [380, 62], (q) => on(q, "tue-on") && !on(q, "tue-msg"), "Read the message", reads),
      thing("tue-box", DESK.x, DESK.y, [150, 74], (q) => on(q, "tue-msg") && !on(q, "tue-box"), (s, q) => (tue(q).n ? "Go on with the envelope" : "Open the envelope"), desk),
      thing("tue-last", 262, 240, [262, 200], (q) => on(q, "tue-box") && !on(q, "tue-last"), "Ask Lyusha for the receipt", last),
      thing("tue-twice", DESK.x, DESK.y, [150, 74], (q) => on(q, "tue-last") && !on(q, "tue-twice"), "Hold them against the shop’s book", twiceOver),
      thing("tue-sent", PC.x, PC.y, [380, 62], (q) => on(q, "tue-twice") && !on(q, "tue-sent"), "Send the report", sends),
      thing("tue-tv", TV.x, TV.y + 4, [172, 272], (q) => calm(q) && !on(q, "tue-tv"), "Play something", playing),
      thing("tue-more", PC.x, PC.y, [380, 62], (q) => on(q, "tue-tv") && !on(q, "tue-more"), "Have a quick look", looks),
      thing("tue-bowl", 280, 318, [286, 300], (q) => on(q, "tue-more") && !on(q, "tue-bowl"), "Fill Lyusha’s bowl", feed),
      thing("tue-cup", 398, 328, [398, 268], (q) => on(q, "tue-more") && on(q, "tue-bowl") && !on(q, "tue-cup"), "Make noodles", noodles),
      thing("tue-eat", 178, 150, [166, 74], (q) => on(q, "tue-cup") && on(q, "tue-more") && !on(q, "tue-ate"), "Eat the noodles", cold),
      thing("tue-henry", TV.x, TV.y + 4, [172, 272], (q) => on(q, "tue-ate") && on(q, "tue-more") && !on(q, "tue-henry"), "Go back to the mill", again),
      thing("tue-window", PANE.x, PANE.y, [310, 330], (q) => calm(q) && !on(q, "tue-window"), "Look out of the window", pane),
      thing("tue-pc", PC.x, PC.y, [380, 62], (q) => calm(q) && (!on(q, "tue-tv") || on(q, "tue-more")) && !on(q, "tue-pc"), "Look what else is open", screen),
      { ...thing("tue-cek", DESK.x - 30, DESK.y, null, (q) => calm(q) && (tue(q).cek || 0) < 3, "Check the total again", check), quiet: true, reach: 20 },
      thing("tue-bed", 426, 262, [460, 206], (q) => on(q, "tue-ate") && on(q, "tue-more"), "Go to bed", sleep),
      {
        id: "tue-string", get x() { return t.loose?.x ?? -99; }, get y() { return (t.loose?.y ?? -99) + 4; }, reach: 32, first: true,
        get mark() { return [t.loose?.x ?? 0, (t.loose?.y ?? 0) - 24]; },
        gone: (s, q) => !calm(q) || on(q, "tue-string"),
        verb: "Dangle a piece of string",
        act: (s, q) => (q.direct((r) => plays(r, s)), [null, null]),
      },
      {
        id: "tue-pet", get x() { return t.loose?.x ?? -99; }, get y() { return (t.loose?.y ?? -99) + 4; }, reach: 26, quiet: true, after: 30,
        gone: (s, q) => !on(q, "tue-msg") || (on(q, "tue-box") && !on(q, "tue-last")),
        verb: "Pet Lyusha",
        act: (s, q) => (q.direct(petting), [null, null]),
      },
      { id: "tue-clock", x: 98, y: 118, reach: 20, quiet: true, verb: "Look at the clock", act: (s, q) => ["clock", clock(q)] },
      { id: "tue-wall", x: 206, y: 116, reach: 16, quiet: true, verb: "Read the wall", act: () => ["tap", wall()] },
      { id: "tue-saves", x: TV.x, y: TV.y + 4, reach: 28, quiet: true, gone: (s, q) => !on(q, "tue-tv"), verb: "Look at the console", act: () => ["tap", saves()] },
      ...LOOK.map(([x, y, verb, sound, lines], i) => {
        const next = say(lines);
        return { id: `tue-look-${i}`, x, y, reach: 24, quiet: true, after: 40, verb, act: () => [sound, next()] };
      }),
    ],
    begin(q, s) {
      Object.assign(s, { on: true, dusk: 0, card: null, play: null, ate: 0, box: 0, fire: 0, boil: 0, kettle: 0, rope: null, zz: false, bits: [], cup: on(q, "tue-cup") && !on(q, "tue-ate") ? 1 : 0, tin: on(q, "tue-bowl") ? 1 : 0, meal: 0 });
      q.me.act = null;
      scene.ambient = room.ambient;
      q.loose = { ...kitten(), ...home(q), dir: -1, still: 8 };
      if (!on(q, "tue-on")) return q.direct((r) => evening(r, s));
      Object.assign(q.me, q.free(212, 200), { face: "down" });
      q.snap();
    },
    // Also while something is being played, so not a tick: she never holds still
    // because somebody is talking.
    pulse(q, s) {
      const c = q.loose;
      const dt = Math.max(0, Math.min(0.1, q.time - (s.beat ?? q.time)));
      s.beat = q.time;
      scene.ambient = room.ambient.map((v, i) => Math.round(v + ([44, 46, 78][i] - v) * s.dusk));
      fall(s, dt);
      if (!c) return;
      // While a play has her, it moves her; if it is only waiting, she still breathes.
      if (c.quiet) {
        if (c.seen === c.clock) live(c, dt, 0);
        return void (c.seen = c.clock);
      }
      // Before the receipt is found she isn't going anywhere.
      const guards = on(q, "tue-box") && !on(q, "tue-last");
      if (guards && !q.cut) c.still = Math.max(c.still, 15);
      if (c.eats > 0) {
        // Down to the last of it, and then her own face.
        c.eats -= dt;
        c.dir = 1;
        s.meal = Math.max(0, Math.min(s.meal, (c.eats - 2) / 8));
        if (!c.deed) deed(c, c.eats > 3 ? "eat" : "lips");
        return live(c, dt, 0);
      }
      if (guards || q.cut || !on(q, "tue-on")) return (c.peer = null), (c.plan = null), live(c, dt, 0), !q.cut && !guards && nature(q, c, dt);
      if (!wander(q, c, dt)) nature(q, c, dt);
    },
    // What stands on the stove, and what is under it.
    layers(s, q) {
      const list = this.stove(s, q);
      s.rope?.(list);
      return list;
    },
    stove: (s, q) => (s.kettle && !s.fire ? [] : [{
      z: 322.6,
      draw(g, ox, oy) {
        const [x, y] = [POT.x - ox, POT.y - oy];
        if (s.fire) for (let i = 0; i < 6; i++) {
          const h = q.reduced ? 2 : 1 + Math.floor((Math.sin(q.time * 17 + i * 2.1) + 1) * 1.4);
          g.fillStyle = i % 2 ? "#7fb8e8" : "#f0a04a";
          g.fillRect(x - 6 + i * 2, y - h, 2, h + 1);
        }
        if (s.kettle) return;
        const shake = s.boil > 0.7 && !q.reduced ? Math.round(Math.sin(q.time * 40) * 0.6) : 0;
        g.drawImage(art.kettle, x - 10 + shake, y - 15 - (s.fire ? 1 : 0));
        if (s.boil > 0.25 && !q.reduced) steam(g, x + 11, y - 11, q.time * (1 + s.boil), Math.round(1 + s.boil * 4), 8 + s.boil * 12);
      },
    }]),
    tick: null,
    actors(s, time, q) {
      scene.pulse(q, s);
      const c = q.loose;
      if (!c || !free(s, q)) return [];
      return [{ img: kittenFrame(c, q.reduced), x: Math.round(c.x), y: Math.round(c.y - (c.up || 0)) + PAWS, z: c.y + 0.3 + (c.over || 0), shade: c.over ? 0 : 12, shadeY: c.y }];
    },
    over(g, q) {
      const [ox, oy] = q.origin;
      if (scene.state.zz) snores({ x: 466, y: 270, sit: true }, q).draw(g, ox, oy);
      // Steam, for as long as somebody could still have eaten it.
      if (scene.state.cup && !on(q, "tue-ate") && !q.reduced) steam(g, 176 - ox, 91 - oy, q.time);
      for (const p of scene.state.bits || []) (g.fillStyle = p.color), g.fillRect(Math.round(p.x - ox), Math.round(p.y - oy), p.w, p.w);
    },
    // The day's name, on top of the dark.
    title(g, q) {
      const { card: title } = this.state;
      if (!title) return;
      const age = q.time - title.at;
      const k = Math.min(1, age / 0.7) * Math.min(1, Math.max(0, (4.6 - age) / 0.7));
      const c = card(title.text);
      g.globalAlpha = Math.round(k * 5) / 5;
      g.drawImage(c, Math.round(q.w / 2 - c.width / 2), Math.round(q.h * 0.4));
      g.globalAlpha = 1;
    },
  };
  const wall = say(["“Cek lagi.” Check again. I wrote that, for work.", "It used to say “Cek.” The “lagi” came later."]);
  const saves = say(["Four on the console, all on pause. Theresa, the road with Ciri, the dungeon, the little girl and her cat.", "“Continue?” Yes. Later."]);
  scenes.tuesday = scene;
}
