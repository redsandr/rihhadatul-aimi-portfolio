// The neighbours, among themselves. What the parts are and when their turn comes
// is in ../benang.js; here is what they do. None of it is a scene he is held in:
// he can stop and watch, or walk on, and it goes on behind him. Whatever they
// leave lying about stays there. road.js decides when there is room for one.
import { TILE } from "../townMemory.js";
import { GAP, PATIENCE, THREADS, learn, parts, ripe, thread } from "../benang.js";
import { isMet } from "../bonds.js";
import { doors, rushing } from "../pace.js";
import { sprite } from "./brush.js";
import { gives } from "./duet.js";
import { speaks } from "./manner.js";
import { low } from "./nights.js";
import * as make from "./props.js";
import { HELD, LOW, all, free, pose } from "./selasa/gerak.js";
import { partOf, put } from "./way.js";
import { drawGoat } from "./wilds.js";

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flat = (w, h, f) => sprite(w, h, f, null);

// ---------------------------------------------------------------- their things
const parcel = sprite(15, 12, (b) => b.r(1, 2, 13, 9, "#b98a5e").r(1, 2, 13, 2, "#dcb684").r(6, 2, 2, 9, "#e9dfc6").r(1, 10, 13, 1, "#8a6040"));
const paint = sprite(12, 12, (b) => b.r(2, 3, 8, 8, "#8b91a0").r(2, 3, 8, 2, "#f6efdc").r(3, 6, 6, 3, "#5f6679").r(2, 1, 8, 1, "#5f6679"));
// Round one tile, as far as he's got with it: three sides of it, then the last.
const line = [1, 2, 3, 4].map((n) =>
  flat(34, 13, (b) => {
    const c = "#ded8c8";
    b.r(3, 2, 28, 9, "#3d3a48").r(4, 3, 26, 7, "#57536099").r(4, 9, 26, 1, "#2f2c3a");
    b.r(1, 0, 32, 2, c);
    if (n > 1) b.r(31, 0, 2, 13, c);
    if (n > 2) b.r(1, 11, 32, 2, c);
    if (n > 3) b.r(1, 0, 2, 13, c);
  }),
);
const sack = sprite(24, 26, (b) => b.r(3, 6, 18, 19, "#6d5a45").r(4, 7, 14, 16, "#8a7458").r(6, 2, 11, 5, "#6d5a45").r(7, 4, 9, 2, "#c4a273").r(8, 12, 8, 6, "#2b2029").r(4, 23, 16, 1, "#4b3d30"));
const pump = sprite(11, 22, (b) => b.r(1, 1, 9, 2, "#2b2733").r(5, 3, 1, 6, "#c9d0dc").r(3, 8, 5, 12, "#a0483a").r(4, 8, 1, 12, "#c96a56").r(1, 20, 9, 1, "#2b2733"));
const news = sprite(14, 6, (b) => b.r(0, 1, 14, 4, "#d9d2c0").r(1, 2, 9, 1, "#8f887c").r(1, 4, 11, 1, "#a79c84"));
const rope = sprite(9, 11, (b) => [1, 4, 7].forEach((y) => b.r(1, y, 7, 2, "#c4a273").r(1, y + 1, 7, 1, "#8a7048")));
const sheet = sprite(12, 14, (b) => b.r(1, 1, 10, 12, "#f3ecdc").r(3, 3, 6, 1, "#8f887c").r(3, 5, 5, 1, "#8f887c").r(3, 7, 6, 1, "#8f887c").r(6, 10, 4, 2, "#a0483a"));
const print = sprite(15, 12, (b) => b.r(1, 1, 13, 10, "#f6efdc").r(2, 2, 11, 8, "#4a3b48").r(4, 5, 4, 4, "#c98d6a").r(7, 4, 4, 4, "#b87a5a"));
// Her on the pavement, not knowing what to do with her arms, and the thumb.
const thumb = sprite(24, 18, (b) => b.r(1, 1, 22, 16, "#f6efdc").r(3, 3, 18, 12, "#3a3550").r(3, 11, 18, 4, "#5b5468").r(9, 6, 5, 8, "#a0483a").r(10, 3, 3, 4, "#d9a07c").r(8, 7, 1, 4, "#d9a07c").r(14, 6, 1, 4, "#d9a07c").r(15, 9, 6, 6, "#c98d6a").r(16, 7, 4, 3, "#c98d6a").r(17, 7, 2, 2, "#e7bfa0"));
const camera = sprite(15, 12, (b) => b.r(1, 3, 13, 8, "#2b2733").r(4, 1, 5, 3, "#2b2733").ell(8, 7, 3, 3, "#8b91a0").ell(8, 7, 1, 1, "#1d1724").r(11, 4, 2, 1, "#f0c96a"));
const water = sprite(8, 11, (b) => b.r(1, 1, 6, 9, "#a9c9d8").r(2, 3, 4, 6, "#d6ebf2").r(1, 1, 6, 1, "#f2fbff"));
const towel = sprite(13, 12, (b) => b.r(1, 1, 11, 10, "#d8dfe4").r(1, 3, 11, 1, "#a0483a").r(1, 8, 11, 1, "#a0483a").r(6, 1, 1, 10, "#b4bdc6"));
const glass = sprite(9, 11, (b) => b.r(1, 1, 7, 9, "#b9d2dc").r(2, 2, 2, 7, "#eef8fb").r(1, 9, 7, 1, "#8aa7b4"));
const page = flat(14, 10, (b) => b.r(0, 1, 14, 8, "#f3ecdc").r(2, 3, 9, 1, "#8f887c").r(2, 5, 10, 1, "#8f887c").r(8, 5, 5, 4, "#c4a27388"));
const letter = sprite(15, 11, (b) => b.r(1, 1, 13, 9, "#d9c69a").line(1, 1, 7, 6, "#a08a5c").line(13, 1, 7, 6, "#a08a5c").r(10, 7, 3, 2, "#a0483a"));
const bundle = sprite(17, 14, (b) => b.r(1, 2, 14, 3, "#e9dfc6").r(2, 5, 14, 3, "#d9c69a").r(1, 8, 14, 4, "#efe5cc").r(8, 1, 1, 12, "#a0483a").r(1, 7, 15, 1, "#a08a5c"));
const label = flat(16, 6, (b) => b.r(0, 0, 16, 6, "#f3ecdc").r(2, 2, 11, 1, "#6d675e").r(2, 4, 7, 1, "#6d675e"));
const chart = sprite(20, 15, (b) => b.r(1, 1, 18, 13, "#2b3560").r(1, 1, 18, 1, "#4a5890").r(4, 4, 1, 1, "#fff3c8").r(9, 6, 1, 1, "#fff3c8").r(13, 4, 1, 1, "#fff3c8").r(7, 10, 1, 1, "#fff3c8").line(4, 4, 9, 6, "#8f9cd0").line(9, 6, 13, 4, "#8f9cd0").r(15, 9, 4, 5, "#00000000"));
const wool = sprite(58, 13, (b) => {
  b.r(2, 1, 54, 10, "#7d4148").r(2, 1, 54, 2, "#9c5a56").r(2, 9, 54, 2, "#5d2f3a");
  for (let x = 7; x < 54; x += 9) b.r(x, 1, 2, 10, "#c08a6a");
});
const rolled = sprite(20, 14, (b) => b.ell(10, 7, 8, 5, "#7d4148").ell(10, 6, 7, 3, "#9c5a56").r(6, 2, 2, 10, "#c08a6a").r(12, 2, 2, 10, "#c08a6a"));

// ------------------------------------------------------------ how they do things
// Where they stand already, with nobody able to interrupt them for a minute. Those
// who don't live in this room come in by the door, and go out by it afterwards.
export const takes = (t, id, more) => {
  const q = t.people().find((p) => p.id === id);
  const at = q || t.door(t.scene.exit ? { x: t.scene.exit[0], y: t.scene.exit[1] } : t.me);
  return t.actor(id, at.x, at.y, { mute: true, sit: q?.sit || null, above: q?.above || 0, face: q?.face || "up", mood: "calm", ...more });
};
export const show = (p, img, hand = [8, -26]) => Object.assign((p.act = { ...HELD, kind: "pose", hand }), { paint: (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 3 - img.height)) });
// To each other. He only happens to be standing there.
export function tells(t, a, b, text, mood = "calm") {
  if (!a.sit) Object.assign(a, { face: t.toward(a, b), step: 0, moving: false });
  if (b !== t.me && !b.sit && !b.moving && !b.act) b.face = t.toward(b, a);
  t.speak(a, text, mood);
  for (const q of t.bubbles) if (q.p !== a) q.life = Math.min(q.life, 0.45);
  if (!a.act && !a.sit) t.wag(a, speaks(a.id), 0.15);
  return 1.1 + text.length * 0.045;
}
const rises = (t, p) => p.sit && Object.assign(p, t.free(p.x, p.y + 6), { sit: null, above: 0, face: "down", step: 0 });
// Along the front of a bench to the end of it: there's sea behind and a seat in
// the way, so this is a few steps sideways that no map knows about.
export function* along(p, x, y) {
  Object.assign(p, { sit: null, above: 4, act: null, y: Math.max(p.y, 416), moving: true, face: x > p.x ? "right" : "left" });
  yield (dt) => {
    const [dx, dy] = [x - p.x, y - p.y];
    const d = Math.hypot(dx, dy);
    const go = Math.min(d, 36 * dt);
    if (d > 0.5) Object.assign(p, { x: p.x + (dx / d) * go, y: p.y + (dy / d) * go, step: (p.step || 0) + go });
    return d <= 0.5;
  };
  Object.assign(p, { moving: false, step: 0, above: 0 });
}
function* seats(t, p, x, y, how, above) {
  yield t.goes(p, x, y + 6, 46);
  Object.assign(p, { x, y, sit: how, above, face: "down", step: 0, way: null, moving: false });
  t.hear(p, "cloth");
}
function* crouches(p, hand = [15, -8]) {
  yield pose(p, { ...LOW, hand }, 0.45);
}
function* stands(p) {
  yield pose(p, { hand: [2, -20], lean: 0, squash: 0, legs: { sink: 0, front: 4, back: -4 } }, 0.4);
  free(p);
}

// ------------------------------------------------------------ the courier's tile

const trips = function* (t, w) {
  const [boy, watch] = [takes(t, "courier"), takes(t, "guard")];
  yield t.goes(boy, TILE.x + 5, TILE.y, 126);
  boy.face = "left";
  t.hear(boy, "parcel");
  const box = { x: TILE.x - 30, y: TILE.y + 5 };
  w.extras = () => [put(parcel, box)];
  yield pose(boy, { ...LOW, hand: [17, -5], lean: 17 }, 0.16);
  const comes = t.goes(watch, box.x - 22, box.y, 60);
  yield all(comes, (() => { let s = 0.9; return (dt) => (s -= dt) < 0; })());
  watch.face = "right";
  yield tells(t, watch, boy, "No running on the pavement.");
  yield* stands(boy);
  yield tells(t, boy, watch, "I wasn’t running! I was falling!", "scared");
  yield* crouches(watch);
  w.extras = null;
  show(watch, parcel);
  witness(t);
  yield 0.4;
  yield tells(t, watch, boy, "That’s the third time. It’s the same tile.");
  yield tells(t, boy, watch, "It comes up at me!", "worried");
  yield* gives(t, watch, boy, parcel);
  yield tells(t, boy, watch, "Thank you, Pak!", "happy");
  yield t.goes(boy, 540, 236, 122);
};
const paints = function* (t, w) {
  const watch = takes(t, "guard");
  yield t.goes(watch, TILE.x - 26, TILE.y + 1, 46);
  watch.face = "right";
  let n = 0;
  w.extras = () => [put(paint, { x: TILE.x - 34, y: TILE.y + 9 }), ...(n ? [{ img: line[n - 1], x: TILE.x, y: TILE.y + 7, z: 214 }] : [])];
  t.hear(watch, "put");
  yield* crouches(watch, [16, -6]);
  for (const hand of [[26, -10], [24, -3], [12, -1], [11, -8]]) {
    yield pose(watch, { ...LOW, hand }, 1.1);
    t.hear(watch, "leaf");
    n++;
  }
  witness(t);
  const boy = takes(t, "courier");
  yield t.goes(boy, TILE.x + 48, TILE.y, 120);
  yield tells(t, boy, watch, "What’s that?", "curious");
  yield tells(t, watch, boy, "It’s a line.");
  yield tells(t, boy, watch, "What’s it for?", "curious");
  yield tells(t, watch, boy, "It goes round the tile.");
  yield 0.9;
  yield tells(t, boy, watch, "... Is it for me?", "surprised");
  yield tells(t, watch, boy, "It’s for the pavement.", "shy");
  yield* stands(watch);
  w.laid = true;
  w.extras = () => [put(paint, { x: TILE.x - 34, y: TILE.y + 9 })];
  yield t.goes(boy, TILE.x + 24, TILE.y, 40);
  boy.hop = 0.4;
  yield t.goes(boy, TILE.x - 26, TILE.y + 12, 60);
  yield tells(t, boy, watch, "It works!", "excited");
  yield* crouches(watch, [-14, -4]);
  w.extras = null;
  show(watch, paint);
  yield 0.6;
};
const slows = function* (t) {
  const [boy, watch] = [takes(t, "courier"), takes(t, "guard")];
  yield all(t.goes(boy, TILE.x + 118, TILE.y, 126), t.goes(watch, TILE.x - 66, TILE.y, 50));
  watch.face = "right";
  yield t.goes(boy, TILE.x + 30, TILE.y, 126);
  yield 0.4;
  yield t.goes(boy, TILE.x + 20, TILE.y, 26);
  t.wag(boy, "count");
  boy.hop = 0.4;
  yield t.goes(boy, TILE.x - 22, TILE.y, 40);
  witness(t);
  t.wag(boy, "salute");
  yield tells(t, boy, watch, "Evening, Pak!", "happy");
  yield tells(t, watch, boy, "Evening.");
  yield t.goes(boy, TILE.x - 190, TILE.y - 4, 126);
  watch.face = "down";
  show(watch, sheet);
  yield tells(t, watch, watch, "“Stepped over it.”", "warm");
  t.hear(watch, "paper");
  yield 1.4;
};

// ----------------------------------------------- ten sticks, and a man in a hurry
const GRILL = { x: 716, y: 384 };
const BIKE = { x: 776, y: 244 };
const SACK = { x: 636, y: 392 };
const shouts = function* (t) {
  const [cook, ojek] = [takes(t, "cook"), takes(t, "driver")];
  yield tells(t, cook, ojek, "Ten sticks! He’d ordered TEN STICKS, and then he got on your bike!", "angry");
  yield tells(t, ojek, cook, "He had a ferry to catch!", "worried");
  yield tells(t, cook, ojek, "And I had ten sticks on the coals!", "angry");
  yield tells(t, ojek, cook, "I only told him it’s four minutes to the harbour.", "shy");
  yield tells(t, cook, ojek, "Look at them. They’re going cold. All ten.", "sad");
  yield 0.5;
  yield tells(t, ojek, cook, "Then don’t cook so slowly!", "angry");
  witness(t);
  yield 1.5;
  yield tells(t, cook, ojek, "... Slowly.", "sad");
  // There's nothing after that. They both find something else to look at.
  cook.face = "down";
  yield 0.8;
  ojek.face = "up";
  yield 5;
};
const between3 = function* (t, w) {
  const [cook, ojek, old] = [takes(t, "cook"), takes(t, "driver"), takes(t, "fisher")];
  yield t.goes(old, 716, 326, 58);
  old.face = "down";
  yield tells(t, cook, old, "Tell the driver his back tyre’s soft.");
  yield tells(t, old, ojek, "Tyre.");
  yield tells(t, ojek, old, "Tell him I know.", "tired");
  yield tells(t, old, cook, "He knows.");
  witness(t);
  yield tells(t, cook, old, "Tell him there’s a pump behind the cart. If anybody wants one.");
  yield tells(t, old, ojek, "Pump.");
  yield 1;
  w.extras = () => [put(pump, { x: 846, y: 400 })];
  yield t.goes(ojek, 862, 398, 74);
  ojek.face = "left";
  cook.face = "left";
  yield* crouches(ojek);
  w.extras = null;
  show(ojek, pump);
  t.hear(ojek, "creak");
  yield 0.5;
  yield tells(t, ojek, old, "Tell him I’ll bring it back.", "shy");
  yield tells(t, old, cook, "Hm.");
  yield t.goes(ojek, 792, 268, 74);
  ojek.face = "right";
  const down = (y) => pose(ojek, { ...LOW, hand: [17, y], other: [17, y] }, 0.3);
  w.extras = () => [put(pump, { x: ojek.x + 18, y: ojek.y + 1 })];
  ojek.act = null;
  for (let i = 0; i < 5; i++) {
    yield down(-26);
    t.hear(ojek, "soft");
    yield down(-17);
  }
  yield* stands(ojek);
  // For his trouble.
  Object.assign(old, { eat: "sate", eaten: 0, bite: 0.6 });
  yield tells(t, cook, old, "Two. For the walk.", "warm");
  yield 5;
  old.eat = null;
};
const sorry = function* (t, w) {
  const [cook, ojek] = [takes(t, "cook"), takes(t, "driver")];
  yield t.goes(ojek, 850, 250, 90);
  show(ojek, sack, [2, -36]);
  yield t.goes(ojek, SACK.x + 26, SACK.y + 6, 44);
  ojek.face = "left";
  yield* crouches(ojek, [18, -4]);
  w.laid = true;
  t.hear(ojek, "parcel");
  yield* stands(ojek);
  yield tells(t, ojek, cook, "It was on my way.", "shy");
  yield tells(t, cook, ojek, "On your way from where?");
  yield tells(t, ojek, cook, "From over there. To here.", "shy");
  yield 1;
  yield tells(t, cook, ojek, "I was nearly out.", "surprised");
  yield tells(t, ojek, cook, "I know. I could smell it.");
  yield 0.8;
  cook.face = "down";
  t.hear(cook, "sizzle");
  yield 1.6;
  yield tells(t, cook, ojek, "Ten sticks. You’re eating them here.", "warm");
  yield tells(t, ojek, cook, "All ten?", "surprised");
  yield tells(t, cook, ojek, "Slowly.", "happy");
  witness(t);
  Object.assign(ojek, { face: "right", eat: "sate", eaten: 0, bite: 0.8 });
  yield 9;
  ojek.eat = null;
};

// ------------------------------------------------------- the student's coffee
const COUNTER = { x: 96, y: 130 };
const ELBOW = { x: 120, y: 214 };
const sleeps = function* (t, w) {
  const [him, boy] = [takes(t, "barista"), takes(t, "student")];
  boy.asleep = true;
  yield 1.6;
  him.face = "down";
  yield tells(t, him, boy, "Another one?");
  yield 1.4;
  show(him, water);
  yield t.goes(him, ELBOW.x, ELBOW.y, 44);
  him.face = "left";
  yield pose(him, { hand: [17, -20], lean: 6 }, 0.5);
  w.extras = () => [put(water, { x: 102, y: 228 }, { z: 252 })];
  t.hear(him, "put");
  yield* stands(him);
  yield 0.7;
  yield t.goes(him, COUNTER.x + 44, COUNTER.y, 44);
  him.face = "up";
  yield pose(him, { hand: [8, -34], lean: 2 }, 0.4);
  // The radio, down to where it's only just there.
  t.hear(him, "tap");
  yield* stands(him);
  witness(t);
  yield tells(t, boy, boy, "... in conclusion ...", "tired");
  yield 2.6;
  if (far(t.me, him) < 170) yield tells(t, him, t.me, "Shh. He’s only just stopped.", "warm");
  yield t.goes(him, COUNTER.x, COUNTER.y, 44);
  him.face = "down";
  yield 6;
  boy.asleep = false;
};
const washes = function* (t) {
  const [him, boy] = [takes(t, "barista"), takes(t, "student")];
  rises(t, boy);
  yield t.goes(boy, COUNTER.x + 52, COUNTER.y, 46);
  boy.face = "up";
  yield pose(boy, { hand: [8, -26], lean: 3 }, 0.4);
  t.hear(boy, "water");
  yield 1.6;
  yield tells(t, him, boy, "What are you doing?", "curious");
  free(boy);
  yield tells(t, boy, him, "Paying.", "shy");
  yield tells(t, him, boy, "It isn’t on your tab.");
  yield tells(t, boy, him, "I know. That’s why.", "shy");
  yield 1.2;
  yield* gives(t, him, boy, towel);
  // One washes, the other dries, and neither of them has to say anything.
  him.face = "up";
  boy.face = "down";
  show(boy, glass);
  for (let i = 0; i < 4; i++) {
    t.hear(him, i % 2 ? "tap" : "water");
    yield pose(boy, { hand: [5, -29] }, 0.5);
    yield pose(boy, { hand: [9, -25] }, 0.5);
  }
  yield tells(t, him, boy, "That one’s clean.", "warm");
  witness(t);
  yield tells(t, boy, him, "I know. I’m thinking.", "tired");
  yield 4;
};
const reads = function* (t, w) {
  const [him, boy] = [takes(t, "barista"), takes(t, "student")];
  yield t.goes(him, ELBOW.x, ELBOW.y, 44);
  him.face = "left";
  show(him, page);
  yield 3;
  yield tells(t, him, boy, "You’ve written “however” four times.", "curious");
  yield tells(t, boy, him, "In the whole thesis?", "worried");
  yield tells(t, him, boy, "On this page.");
  yield 0.9;
  yield tells(t, boy, him, "Nobody’s read that page.", "shy");
  yield tells(t, him, boy, "It’s good. It’s a bit wet.", "warm");
  yield tells(t, boy, him, "That’s your coffee.", "shy");
  yield 1.2;
  yield tells(t, him, boy, "Is there another one?", "calm");
  yield tells(t, boy, him, "... There are three hundred.", "surprised");
  yield tells(t, him, boy, "It’s a slow night.", "happy");
  yield t.goes(him, COUNTER.x + 40, COUNTER.y, 44);
  him.face = "down";
  w.laid = true;
  witness(t);
  yield* stands(him);
  t.hear(him, "paper");
  yield 2;
};

// ------------------------------------------------------------ Nenek's bench
const LEG = { x: 357, y: 415 };
const NEAR_LEG = { x: 340, y: 413 };
const wobbles = function* (t, w) {
  const her = takes(t, "nenek");
  t.hear(her, "creak");
  yield 0.8;
  yield tells(t, her, her, "There it goes again.", "tired");
  yield* along(her, NEAR_LEG.x, NEAR_LEG.y);
  her.face = "right";
  show(her, news);
  yield 0.7;
  yield* crouches(her, [15, -5]);
  w.laid = true;
  witness(t);
  t.hear(her, "paper");
  yield 0.5;
  yield* stands(her);
  yield* along(her, 392, 416);
  Object.assign(her, { y: 412, sit: "bench", above: 3, face: "down" });
  yield 1.2;
  t.hear(her, "creak");
  yield 0.8;
  yield tells(t, her, her, "... A bit better.", "calm");
  const old = takes(t, "fisher");
  old.face = "right";
  yield 2.4;
  old.face = "down";
  yield 1;
};
const ties = function* (t, w) {
  const [her, old] = [takes(t, "nenek"), takes(t, "fisher")];
  show(old, rope);
  yield t.goes(old, NEAR_LEG.x, NEAR_LEG.y, 34);
  old.face = "right";
  yield* crouches(old, [16, -6]);
  yield 0.8;
  yield tells(t, her, old, "Is something wrong with it?", "curious");
  yield tells(t, old, her, "No.");
  for (const hand of [[19, -9], [14, -3], [18, -8], [13, -4]]) {
    yield pose(old, { ...LOW, hand }, 0.6);
    t.hear(old, "cloth");
  }
  w.laid = true;
  witness(t);
  if (old.act) old.act.paint = null;
  yield 0.6;
  yield* stands(old);
  yield pose(old, { hand: [16, -22], lean: 5 }, 0.4);
  // He leans on it. It doesn't say anything.
  yield 0.8;
  yield* stands(old);
  yield tells(t, old, her, "Hm.");
  yield t.goes(old, 308, 413, 34);
  old.face = "down";
  yield 2.2;
  yield tells(t, her, old, "Somebody’s mended this bench.", "calm");
  yield 1;
  yield tells(t, old, her, "Hm.", "warm");
  yield 1.5;
};
const shares = function* (t) {
  const [her, old] = [takes(t, "nenek"), takes(t, "fisher")];
  yield t.goes(old, 366, 416, 30);
  yield 1.2;
  yield* seats(t, old, 366, 412, "bench", 3);
  yield 3.4;
  yield tells(t, her, old, "It doesn’t rock with two.", "calm");
  witness(t);
  yield tells(t, old, her, "No.", "warm");
  // The sea does the rest of the talking.
  yield 14;
};

// ---------------------------------------------------- the goat and the star chart
const SCOPE = { x: 414, y: 250 };
const bites = function* (t, w) {
  const sky = takes(t, "stars");
  const beast = { x: 392, y: 262, dir: 1, step: 0 };
  const sheetAt = { x: 412, y: 262 };
  w.extras = (time) => [drawGoat(beast, time), put(chart, sheetAt)];
  t.hear(sky, "paper");
  yield 1;
  yield tells(t, sky, sky, "There’s something breathing behind me.", "scared");
  const boss = takes(t, "keeper", { x: 136, y: 344 });
  yield t.goes(boss, 356, 274, 96);
  boss.face = "right";
  yield tells(t, boss, sky, "Have you seen a goat?", "tired");
  sky.face = "left";
  yield 0.7;
  yield tells(t, sky, boss, "She’s eating ORION!", "surprised");
  yield tells(t, boss, sky, "Only the corner. She’ll stop when she gets to the pin.");
  t.hear(sky, "goat");
  yield 0.8;
  yield tells(t, sky, boss, "That corner took me a week.", "sad");
  witness(t);
  yield 0.9;
  yield tells(t, boss, sky, "... I’m sorry. She’s got no idea what’s important.", "shy");
  yield tells(t, sky, boss, "It’s all right. It was mostly cloud.", "warm");
  // Down the hill again, the two of them, and she looks round once.
  beast.dir = -1;
  beast.moving = true;
  const trot = (dt) => {
    const [dx, dy] = [boss.x + 20 - beast.x, boss.y + 4 - beast.y];
    const d = Math.hypot(dx, dy) || 1;
    if (d > 2) Object.assign(beast, { x: beast.x + (dx / d) * Math.min(d, 70 * dt), y: beast.y + (dy / d) * Math.min(d, 70 * dt) });
  };
  const home = t.goes(boss, 128, 352, 62);
  yield (dt) => (trot(dt), home(dt));
};
const warms = function* (t, w) {
  const sky = takes(t, "stars");
  const boss = takes(t, "keeper", { x: 136, y: 344 });
  show(boss, rolled);
  yield t.goes(boss, 424, 268, 62);
  boss.face = "right";
  yield tells(t, boss, sky, "You’re shaking.");
  yield tells(t, sky, boss, "I’m concentrating.", "shy");
  yield tells(t, boss, sky, "With your teeth?", "curious");
  yield 0.8;
  yield t.goes(boss, 344, 262, 60);
  boss.face = "left";
  yield* crouches(boss, [15, -14]);
  w.laid = true;
  witness(t);
  t.hear(boss, "cloth");
  yield* stands(boss);
  yield tells(t, boss, sky, "It’s from the hut. It smells of all eleven.");
  yield* seats(t, sky, 306, 245, "bench", 3);
  yield 1;
  yield tells(t, sky, boss, "... It’s warm.", "happy");
  yield tells(t, boss, sky, "That’s what it’s for.", "warm");
  yield 4;
};
const names = function* (t) {
  const sky = takes(t, "stars");
  const boss = takes(t, "keeper", { x: 136, y: 344 });
  yield t.goes(boss, 422, 266, 62);
  boss.face = "right";
  show(sky, chart);
  yield tells(t, sky, boss, "Look. There. Next to the bite.", "excited");
  yield tells(t, boss, sky, "What is it?", "curious");
  yield tells(t, sky, boss, "It hadn’t got a name. It’s called Eleven now.", "happy");
  witness(t);
  yield 1.4;
  boss.face = "up";
  t.wag(boss, "count");
  yield tells(t, boss, boss, "... Eight. Nine. Ten.");
  yield 1;
  free(sky);
  yield tells(t, boss, sky, "Eleven.", "warm");
  yield all(t.goes(sky, 306, 262, 40), t.goes(boss, 334, 262, 40));
  yield* seats(t, sky, 306, 245, "bench", 3);
  yield* seats(t, boss, 334, 245, "bench", 3);
  yield 12;
};

// ------------------------------------------------------------- an order to sit
const POST = { x: 146, y: 226 };
const knees = function* (t) {
  const [her, watch] = [takes(t, "nurse"), takes(t, "guard")];
  yield all(t.goes(her, watch.x + 30, watch.y, 66), t.goes(watch, watch.x, watch.y, 30));
  yield tells(t, her, watch, "Bend that knee for me, Pak.", "calm");
  yield pose(watch, { legs: { sink: 5, front: 7, back: -4 }, squash: 1 }, 0.4);
  t.hear(watch, "creak");
  yield 0.5;
  yield* stands(watch);
  yield tells(t, watch, her, "That’s the boots.", "shy");
  yield tells(t, her, watch, "Boots don’t do that. You need five minutes off it, every hour.", "worried");
  yield tells(t, watch, her, "A guard doesn’t sit, Bu. There’s no form for it.");
  witness(t);
  yield 1.3;
  yield tells(t, her, watch, "Isn’t there.", "curious");
  yield t.goes(her, Math.min(watch.x + 330, 640), 246, 44);
};
const orders = function* (t, w) {
  const watch = takes(t, "guard");
  const her = takes(t, "nurse");
  const seat = make.stool();
  show(her, seat);
  yield all(t.goes(watch, POST.x - 22, POST.y + 8, 46), t.goes(her, POST.x + 34, POST.y + 8, 92));
  yield* crouches(her, [15, -5]);
  w.laid = true;
  t.hear(her, "put");
  yield* stands(her);
  yield tells(t, watch, her, "What’s this?", "curious");
  yield tells(t, her, watch, "It’s a form.");
  show(watch, sheet);
  t.hear(watch, "paper");
  yield 1.2;
  yield tells(t, watch, watch, "“Five minutes. Every hour. Off the knee.”");
  yield 0.4;
  yield tells(t, watch, her, "It’s been stamped.", "surprised");
  yield tells(t, her, watch, "It’s a real one.", "warm");
  yield tells(t, watch, her, "Then I’ll have to sign for it.", "calm");
  yield 0.8;
  free(watch);
  yield* seats(t, watch, POST.x, POST.y, "front", 4);
  yield 1.4;
  yield tells(t, her, watch, "And?", "curious");
  witness(t);
  yield tells(t, watch, her, "... It’s lower than I thought.", "shy");
  yield 5;
};
const swaps = function* (t) {
  const [her, watch] = [takes(t, "nurse"), takes(t, "guard")];
  yield t.goes(watch, POST.x + 2, POST.y + 8, 60);
  yield* seats(t, watch, POST.x, POST.y, "front", 4);
  yield t.goes(her, POST.x + 60, POST.y + 12, 78);
  her.face = "left";
  yield 0.6;
  her.asleep = true;
  watch.torchRest = true;
  yield 2.2;
  yield tells(t, watch, her, "Bu. You’re asleep.", "worried");
  her.asleep = false;
  watch.torchRest = false;
  yield tells(t, her, watch, "I’m walking.", "tired");
  yield tells(t, watch, her, "You’ve stopped.");
  rises(t, watch);
  yield t.goes(watch, POST.x - 26, POST.y + 10, 46);
  watch.face = "right";
  t.wag(watch, "point");
  yield tells(t, watch, her, "It doesn’t say who it’s for. The form.", "warm");
  yield 0.8;
  yield* seats(t, her, POST.x, POST.y, "front", 4);
  yield tells(t, her, watch, "Five minutes.", "tired");
  yield 1;
  her.asleep = true;
  watch.torchRest = true;
  watch.face = "down";
  yield 12;
  her.asleep = false;
  watch.torchRest = false;
  watch.torchLow = true;
  yield tells(t, watch, her, "All quiet.", "calm");
  witness(t);
  yield 2;
};

// ------------------------------------------------------- who takes the picture
const BEFORE_HER = { x: 428, y: 412 };
const asksHands = function* (t) {
  const [her, eye] = [takes(t, "nenek"), takes(t, "photographer")];
  yield t.goes(eye, BEFORE_HER.x, BEFORE_HER.y, 88);
  eye.face = "left";
  show(eye, camera, [9, -37]);
  yield tells(t, eye, her, "Don’t move, Nek.", "excited");
  yield tells(t, her, eye, "Not with this collar.", "angry");
  yield pose(eye, { ...HELD, hand: [8, -26] }, 0.5);
  yield 1;
  yield tells(t, eye, her, "Then only the hands.", "calm");
  yield tells(t, her, eye, "What do you want with my hands?", "curious");
  yield tells(t, eye, her, "They’re never in a hurry.", "warm");
  yield 1.6;
  yield tells(t, her, eye, "... Don’t count the rings.", "shy");
  yield pose(eye, { ...LOW, hand: [11, -24] }, 0.5);
  yield 0.7;
  t.hear(eye, "lens");
  yield 1;
  witness(t);
  yield* stands(eye);
};
const mothers = function* (t) {
  const [her, eye] = [takes(t, "nenek"), takes(t, "photographer")];
  show(eye, print);
  yield t.goes(eye, BEFORE_HER.x, BEFORE_HER.y, 78);
  eye.face = "left";
  yield pose(eye, { hand: [16, -24], lean: 4 }, 0.4);
  yield 2.6;
  yield tells(t, her, eye, "Those are my mother’s.", "surprised");
  yield tells(t, eye, her, "They’re yours, Nek. I was there.");
  yield 1.4;
  yield tells(t, her, eye, "She held a needle like that.", "sad");
  witness(t);
  yield 2;
  yield tells(t, her, eye, "Who takes yours?", "curious");
  yield tells(t, eye, her, "Nobody. I’m the one holding it.", "shy");
  yield 0.8;
  yield tells(t, her, eye, "Hm.");
  yield 1;
};
const HANGS = { x: 1190, y: 172 };
const thumbs = function* (t, w) {
  const [her, eye] = [takes(t, "nenek"), takes(t, "photographer")];
  yield t.goes(eye, 492, 402, 78);
  eye.face = "left";
  yield* along(her, 424, 408);
  her.face = "right";
  show(her, camera, [9, -34]);
  yield tells(t, her, eye, "Which end is it?", "curious");
  yield tells(t, eye, her, "The other one.", "laughing");
  yield 0.7;
  yield tells(t, her, eye, "Stand there. Don’t do anything.", "smug");
  yield tells(t, eye, her, "I don’t know what to do with my arms.", "shy");
  yield tells(t, her, eye, "Nobody does.", "warm");
  yield 0.6;
  t.hear(her, "lens");
  yield 1;
  yield* gives(t, her, eye, camera);
  yield 0.8;
  yield tells(t, eye, her, "Your thumb’s in it.", "curious");
  yield tells(t, her, eye, "Good. Then they’ll know who took it.", "smug");
  yield 1;
  yield tells(t, eye, her, "... It’s going in the window.", "warm");
  w.laid = true;
  witness(t);
  yield* along(her, 392, 416);
  Object.assign(her, { y: 412, sit: "bench", above: 3, face: "down" });
  yield 1;
};

// ---------------------------------------------------- letters without a door
const DESK = { x: 218, y: 134 };
const DRAWER = { x: 170, y: 112 };
// Wherever they were putting something away, they come back to the desk for the post.
const atDesk = (t, them, post) => all(t.goes(them, DESK.x, DESK.y, 60), t.goes(post, DESK.x + 60, DESK.y + 40, 46));
const late = function* (t) {
  const them = takes(t, "archivist");
  const post = takes(t, "rider");
  show(post, letter);
  yield atDesk(t, them, post);
  yield t.goes(post, DESK.x + 36, DESK.y + 4, 46);
  post.face = "left";
  yield tells(t, them, post, "Shh.");
  yield tells(t, post, them, "I have not said anything.", "surprised");
  yield tells(t, them, post, "It’s the boots.", "shy");
  yield 1.2;
  yield tells(t, post, them, "There is a letter. For the archive.");
  yield* gives(t, post, them, letter);
  yield 1;
  yield tells(t, them, post, "This is from before I was here.", "surprised");
  yield tells(t, post, them, "Forty years. I am sorry.", "sad");
  witness(t);
  yield tells(t, them, post, "Don’t be. Everything in here is late.", "warm");
  yield 1.4;
};
const drawer = function* (t, w) {
  const them = takes(t, "archivist");
  const post = takes(t, "rider");
  show(post, bundle);
  yield atDesk(t, them, post);
  yield t.goes(post, DESK.x + 36, DESK.y + 4, 46);
  post.face = "left";
  yield tells(t, post, them, "These have no doors. The houses are gone.", "sad");
  yield 1.6;
  yield t.goes(them, DRAWER.x + 4, DRAWER.y + 14, 44);
  them.face = "up";
  yield pose(them, { hand: [7, -24], lean: 2 }, 0.4);
  t.hear(them, "creak");
  yield* stands(them);
  yield tells(t, them, post, "This one’s empty.", "calm");
  yield tells(t, post, them, "What is it for?", "curious");
  yield tells(t, them, post, "Nothing, yet.", "shy");
  yield t.goes(post, DRAWER.x + 30, DRAWER.y + 16, 44);
  post.face = "left";
  yield pose(post, { hand: [15, -22], lean: 5 }, 0.5);
  t.hear(post, "put");
  yield* stands(post);
  yield 0.8;
  them.face = "up";
  yield pose(them, { hand: [7, -27] }, 0.4);
  w.laid = true;
  t.hear(them, "stamp");
  yield* stands(them);
  yield tells(t, them, post, "“Without a door.” I’ve left room underneath.", "warm");
  witness(t);
  yield 1.6;
};
const claimed = function* (t) {
  const them = takes(t, "archivist");
  const post = takes(t, "rider");
  yield atDesk(t, them, post);
  yield t.goes(post, DESK.x + 36, DESK.y + 4, 46);
  post.face = "left";
  yield tells(t, post, them, "One was taken today.", "calm");
  yield tells(t, them, post, "From the drawer?", "surprised");
  yield tells(t, post, them, "A woman came. It was for her grandmother. She spelled the name for me.", "warm");
  yield 1.6;
  yield tells(t, them, post, "Shall I cross it out?", "curious");
  yield tells(t, post, them, "No. Write that it was delivered.");
  yield 1;
  yield tells(t, them, post, "You do the stamp.", "shy");
  yield tells(t, post, them, "You.", "warm");
  yield t.goes(them, DRAWER.x + 4, DRAWER.y + 14, 44);
  them.face = "up";
  yield pose(them, { hand: [7, -27] }, 0.4);
  t.hear(them, "stamp");
  witness(t);
  yield 0.6;
  yield* stands(them);
  yield 2.4;
};

// ------------------------------------------------------- where, and with whom
// `here`: who has to be in the room already. The others come to them. `spot` is
// what he would be looking at.
const PLAYS = {
  tile: [
    { play: trips, here: ["courier", "guard"], spot: TILE },
    { play: paints, here: ["courier", "guard"], spot: TILE },
    { play: slows, here: ["courier", "guard"], spot: TILE },
  ],
  ride: [
    { play: shouts, here: ["cook", "driver"], spot: { x: 746, y: 310 } },
    { play: between3, here: ["cook", "driver", "fisher"], spot: { x: 746, y: 320 } },
    { play: sorry, here: ["cook", "driver"], spot: { x: 716, y: 350 } },
  ],
  tab: [
    { play: sleeps, here: ["barista", "student"], spot: { x: 96, y: 200 } },
    { play: washes, here: ["barista", "student"], spot: { x: 120, y: 170 } },
    { play: reads, here: ["barista", "student"], spot: { x: 96, y: 210 } },
  ],
  bench: [
    { play: wobbles, here: ["nenek", "fisher"], spot: { x: 370, y: 412 } },
    { play: ties, here: ["nenek", "fisher"], spot: { x: 360, y: 412 } },
    { play: shares, here: ["nenek", "fisher"], spot: { x: 370, y: 412 } },
  ],
  goat: [
    { play: bites, here: ["stars"], spot: SCOPE },
    { play: warms, here: ["stars"], spot: { x: 380, y: 256 } },
    { play: names, here: ["stars"], spot: { x: 380, y: 256 } },
  ],
  sit: [
    { play: knees, here: ["nurse", "guard"], spot: { x: 220, y: 238 } },
    { play: orders, here: ["nurse", "guard"], spot: POST },
    { play: swaps, here: ["nurse", "guard"], spot: POST },
  ],
  thumb: [
    { play: asksHands, here: ["nenek", "photographer"], spot: BEFORE_HER },
    { play: mothers, here: ["nenek", "photographer"], spot: BEFORE_HER },
    { play: thumbs, here: ["nenek", "photographer"], spot: BEFORE_HER },
  ],
  late: [
    { play: late, here: ["archivist"], spot: DESK },
    { play: drawer, here: ["archivist"], spot: DESK },
    { play: claimed, here: ["archivist"], spot: DESK },
  ],
};

// ------------------------------------------------------------------ whose turn
const write = (t, key, more) => t.set("benang", { ...t.vars.benang, [key]: { ...thread(t.vars, key), ...more } });
// Not while the story needs the street the way it is.
const calm = (t) =>
  t.mode === "play" && t.flags.has("pro") && !t.flags.has("posted") && !partOf(t) && !low(t) && !t.trip && !t.night && !t.feast && !t.company() && !rushing(t.flags);
// Free for it, and not just outside the picture: he should see who's talking.
const idle = (t, id, spot) => {
  const p = t.people().find((q) => q.id === id);
  return Boolean(p && (far(p, spot) > 240 || t.onScreen(p)) && !p.trek && !p.led && !p.lying && !p.home && t.goal?.npc !== id && !t.awaited?.has(id));
};
const CLOSE = 215;
// The next one there is room for, if he is standing where he can see it.
export function due(t) {
  if (!calm(t) || t.wetness || t.held || t.bubbles.length) return null;
  const last = t.vars.benangAt;
  if (last !== undefined && last !== null && doors(t.vars) - last < 2) return null;
  const list = Object.keys(THREADS)
    .filter((key) => THREADS[key].at === t.sceneId && ripe(key, t.flags, t.vars) >= 0)
    .sort((a, b) => ripe(b, t.flags, t.vars) - ripe(a, t.flags, t.vars));
  for (const key of list) {
    const n = parts(t.vars, key);
    const e = PLAYS[key][n];
    if (far(t.me, e.spot) > CLOSE || !e.here.every((id) => idle(t, id, e.spot))) continue;
    return begin(t, key, n);
  }
  return null;
}
function witness(t) {
  const w = t.way;
  if (!w?.thread || t.held || t.cut || t.danger) return;
  const spot = spotOf(w.thread, w.nth);
  if (far(t.me, spot) > CLOSE || !t.onScreen(spot)) return;
  const next = learn(t.vars, w.thread, w.nth, "seen");
  if (next !== t.vars.benang) t.set("benang", next);
}

export function begin(t, key, n) {
  const e = PLAYS[key][n];
  write(t, key, { n: n + 1, at: doors(t.vars), owe: n });
  t.set("benangAt", doors(t.vars));
  const w = { e: { id: key, at: THREADS[key].at }, cue: 0, met: true, thread: key, nth: n };
  w.run = e.play(t, w);
  return w;
}
// For the test room: this part now, whoever is there.
export function stage(t, key, n) {
  t.set("benang", { ...t.vars.benang, [key]: { n, at: 0, saw: [...Array(n).keys()], owe: null } });
  t.knotHop = t.hop;
  t.way = begin(t, key, n);
}
export const spotOf = (key, n) => PLAYS[key][n].spot;
// Somebody a play has taken out of it is no longer in it, and then it's over.
export const broken = (t, w) => {
  const cast = t.stage.filter((p) => p.mute).map((p) => p.id);
  w.cast = new Set([...(w.cast || []), ...cast]);
  return [...w.cast].some((id) => !cast.includes(id));
};

// What he wasn't there for has happened all the same. Decided at a door, one at
// a time, and never in the room he is just walking into.
export function meanwhile(t) {
  // Do not advance an unseen chapter while the player is rushing home.
  if (t.mode !== "play" || !t.flags.has("pro") || t.flags.has("posted") || partOf(t) || rushing(t.flags)) return;
  const last = t.vars.benangAt;
  if (last !== undefined && last !== null && doors(t.vars) - last < 3) return;
  const key = Object.keys(THREADS)
    .filter((k) => THREADS[k].at !== t.sceneId && ripe(k, t.flags, t.vars) >= PATIENCE)
    .sort((a, b) => ripe(b, t.flags, t.vars) - ripe(a, t.flags, t.vars))[0];
  if (!key) return;
  const { n } = thread(t.vars, key);
  write(t, key, { n: n + 1, at: doors(t.vars), owe: n });
  t.set("benangAt", doors(t.vars));
}
// And whoever saw it says so, when he comes by. Once.
export function gossip(t, dt) {
  if ((t.hearWait = (t.hearWait ?? 3) - dt) > 0 || !calm(t) || t.held || t.cut || t.pending || t.way || t.bubbles.length || t.bike.on) return;
  t.hearWait = 0.7;
  for (const [key, q] of Object.entries(THREADS)) {
    const s = thread(t.vars, key);
    if (s.owe === null || s.owe === undefined) continue;
    const [who, text] = q.parts[s.owe].word;
    const p = isMet(who, t.flags) && t.people().find((o) => o.id === who && !o.trek && !o.mute && !o.lying && far(o, t.me) < 84 && t.onScreen(o));
    if (!p) continue;
    t.set("benang", learn(t.vars, key, s.owe, "heard"));
    t.hearWait = 9;
    p.hailed = true;
    return t.cry(p, [text]);
  }
}
// Two people who aren't speaking don't chat across the street either.
export const feud = (vars, ids) => ids.includes("cook") && ids.includes("driver") && [1, 2].includes(parts(vars, "ride"));

// ------------------------------------------------------------- what stays there
// True once it's really there: not before somebody has put it down.
const laid = (t, key, n) => Boolean(t) && parts(t.vars, key) >= n && !(t.way?.thread === key && t.way.nth === n - 1 && !t.way.laid);
export function traces(scenes) {
  const add = (scene, img, x, y, key, from, more) => scenes[scene].items.push({ img: (_, __, t) => (laid(t, key, from) && !(more?.to && laid(t, key, more.to)) ? img : null), x, y, above: more?.above });
  scenes.street.props.push({
    id: "white-line", ...TILE, reach: 23, quiet: true, verb: "Look at the white line",
    gone: (_, t) => !laid(t, "tile", 2) || !calm(t) || Boolean(t.way || t.cut || t.bike.on),
    act: (_, t) => ["tap", thread(t.vars, "tile").saw.includes(1)
      ? "The guard went round all four sides. One small square of pavement."
      : "A white line round one loose tile. Somebody wants people to see it."],
  });
  add("street", line[3], TILE.x, TILE.y + 7, "tile", 2, { above: -34 });
  add("street", sack, SACK.x, SACK.y, "ride", 3);
  add("street", news, LEG.x, LEG.y + 1, "bench", 1, { to: 2 });
  add("street", rope, LEG.x, LEG.y - 1, "bench", 2, { above: 2 });
  add("street", make.stool(), POST.x, POST.y, "sit", 2, { above: -2 });
  add("street", thumb, HANGS.x, HANGS.y, "thumb", 3);
  add("warung", page, 163, 130, "tab", 3, { above: 29 });
  add("archive", label, DRAWER.x, DRAWER.y - 12, "late", 2, { above: 13 });
  add("hill", wool, 320, 243, "goat", 2, { above: 4 });
  scenes.street.props.push({
    id: "thumb", x: HANGS.x, y: 222, reach: 28, quiet: true, mark: [HANGS.x, 142], verb: "Look at the photograph",
    gone: (_, t) => !laid(t, "thumb", 3),
    act: () => ["paper", "It’s the photographer, on the pavement, with her arms any old how. There’s a thumb in the corner. She’s laughing."],
  });
}
export { GAP };
