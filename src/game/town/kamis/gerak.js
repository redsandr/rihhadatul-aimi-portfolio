// What he does with himself on these nights, and what she does next to him. The
// places in his room that more than one of these plays has to walk to are here.
import { deed } from "../kitten.js";
import { HELD, free, hops, pose, walks } from "../selasa/gerak.js";

export const DESK = { x: 150, y: 148 };
export const DOOR = { x: 256, y: 325 };
export const TV = { x: 172, y: 300 };
export const TABLE = { x: 356, y: 279 };
export const WALL = { x: 268, y: 117 };
export const SHELF = { x: 122, y: 137 };
export const BOWL = { x: 286, y: 320 };
const EDGE = { x: 438, y: 262 };
const BED = { x: 460, y: 292 };

export const on = (t, f) => t.flags.has(f);
export const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const cat = (t) => t.loose;
export const mumble = (t, text) => t.says(t.me, text);
export const toCat = (t) => (cat(t).x < t.me.x ? "left" : "right");
// She's a cat. She has a voice, and no words.
export const mews = (t) => (deed(cat(t), "mew"), t.on.sound("mew"), 1.5);
export const holding = (img) => (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 8 - img.height));
export const fade = (t, to, sec) => (dt) => {
  const d = dt / sec;
  t.dim = to ? Math.min(1, (t.dim || 0) + d) : Math.max(0, (t.dim || 0) - d);
  return t.dim === to;
};
// Two things at the same time: hers, next to his.
export const beside = (gen) => {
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
// One hand goes in, and has a feel whether it's still there.
export function* pocket(me, sec) {
  yield pose(me, { ...HELD, front: [-6, -22], squash: 0.6 }, 0.5);
  yield 0.3;
  yield pose(me, { front: [-6, -20] }, 0.18);
  yield pose(me, { front: [-6, -22] }, 0.22);
  yield sec;
}
// Whatever he has on, he simply has on.
export const worn = (me) => me.worn && Object.assign(me.worn, { hop: -1, next: 0, due: 0 });

// ---------------------------------------------------------------- the front door
// Out, or in again. We only ever hear that part: what he puts on for it is
// nobody's business yet. The stand by the door is empty while he's gone, and
// drips when he's back, for whoever looks.
export function* slips(t, s) {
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
// `shut`: whether the door closes behind him. Mostly it does.
export function* returns(t, s, shut = true) {
  t.on.sound("keys");
  yield 0.7;
  t.on.sound("handle");
  yield 0.35;
  t.on.sound("creak");
  s.rainIn = 1;
  yield fade(t, 1, 0.5);
  yield 0.5;
  if (shut) t.on.sound("latch");
  s.rainIn = 0;
  yield 0.5;
  t.on.sound("cloth");
  Object.assign(s, { away: false, wet: true, hung: true, drip: true });
}
// From here on the body that walks is hers.
export function become(t, s) {
  const c = cat(t);
  Object.assign(t.me, { x: c.x, y: c.y, face: c.dir < 0 ? "left" : "right", act: null, touch: null, moving: false });
  Object.assign(s, { paws: true, alone: 0, coat: null, wet: false });
  Object.assign(c, { quiet: false, plan: null, way: null });
}

// ---------------------------------------------------------------------- the bed
const beds = (t, bed) => {
  t.sit(BED.x, BED.y, "front");
  Object.assign(t.me.sit, { back: t.free(424, 306), bed });
  return bed;
};
const CURLED = { x: 458, y: 282, over: 30, up: 0, dir: -1, curl: 1, quiet: true, still: 60, view: null, deed: null, plan: null, way: null, v: 0 };
// In it already, with her in the middle.
export function tucked(t, s) {
  const bed = beds(t, { shut: true, mood: "calm", pull: 1, grip: false });
  Object.assign(s, { on: false, dusk: 1 });
  Object.assign(cat(t), CURLED);
  t.look = { x: 420, y: 258 };
  t.snap();
  return bed;
}
export function* blinks(bed, list) {
  for (const [shut, sec] of list) (bed.shut = shut), yield sec;
}
// `alone`: she has something else to do, or somewhere else to look.
export function* lies(t, s, { alone = false } = {}) {
  const { me } = t;
  const c = cat(t);
  yield t.goes(me, 424, 262, 64);
  t.sit(EDGE.x, EDGE.y, "left", null, 293);
  yield 0.8;
  if (!s.off) t.on.sound("switch");
  s.on = false;
  s.off = true;
  yield 1;
  t.stand();
  const bed = beds(t, { shut: false, mood: "calm", pull: 0, grip: true });
  t.on.sound("springs");
  t.look = { x: 420, y: 258 };
  yield 0.7;
  t.on.sound("blanket");
  let k = 0;
  yield (dt) => ((k = Math.min(1, k + dt / 1.2)), (bed.pull = k * k * (3 - 2 * k)), k >= 1);
  bed.grip = false;
  if (alone) return bed;
  yield* walks(t, 443, 315, 80);
  yield* hops(t, 458, 282, { high: 17, over: 30 });
  t.on.sound("springs");
  Object.assign(c, CURLED);
  return bed;
}
export function* rises(t, s, bed, { alone = false } = {}) {
  const { me } = t;
  const c = cat(t);
  bed.shut = false;
  t.on.sound("blanket");
  let k = 1;
  yield (dt) => ((k = Math.max(0, k - dt / 0.9)), (bed.pull = k * k * (3 - 2 * k)), k <= 0);
  yield 0.3;
  t.on.sound("springs");
  t.stand();
  t.look = null;
  me.face = "up";
  yield t.goes(me, 424, 264, 60);
  t.on.sound("switch");
  s.on = true;
  s.off = false;
  yield 0.6;
  if (alone) return;
  c.curl = 0;
  deed(c, "stretch");
  yield 1;
  c.deed = null;
  yield* hops(t, 440, 318, { high: 7, over: 0 });
  Object.assign(c, { over: 0, quiet: false, still: 3 });
}
