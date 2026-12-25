// Things two people do together. One movement, drawn as one: the hand arrives
// where the other one is, and the other one answers it. A play calls these with
// `yield*`, and anybody can be either of the two.
const EVEN = { hand: [-1, -20], lean: 0, squash: 0, dx: 0, legs: { sink: 0, front: 4, back: -4 } };
const ease = (k) => k * k * (3 - 2 * k);
const mix = (a, b, k) => a + (b - a) * k;
// From however somebody stands now to something else, in so many seconds.
export const into = (p, to, sec) => {
  // Whoever sits stays sitting, and lets the other one do the work.
  if (p.sit) return () => (sec -= 1 / 60) <= 0;
  const from = p.act?.kind === "pose" ? p.act : EVEN;
  const next = { ...EVEN, ...to };
  p.act = { ...from, kind: "pose", both: to.both };
  let k = 0;
  return (dt) => {
    k = Math.min(1, k + dt / sec);
    const e = ease(k);
    Object.assign(p.act, {
      hand: [0, 1].map((i) => mix(from.hand[i], next.hand[i], e)),
      lean: mix(from.lean, next.lean, e),
      squash: mix(from.squash, next.squash, e),
      dx: mix(from.dx || 0, next.dx || 0, e),
      legs: Object.fromEntries(["sink", "front", "back"].map((id) => [id, mix(from.legs?.[id] ?? 0, next.legs[id], e)])),
    });
    return k >= 1;
  };
};
const all = (...steps) => {
  const left = steps.map((f) => ({ f }));
  return (dt) => left.reduce((n, s) => ((s.done ||= s.f(dt)), n && s.done), true);
};
const later = (sec, f) => (dt) => (sec -= dt) <= 0 && f(dt);
const drops = (...ps) => ps.forEach((p) => (p.act = null));
// Close enough to touch, on whichever side they already are.
function* meets(t, a, b, gap, pace = 62) {
  const [goes, stays] = a.sit ? [b, a] : [a, b];
  // On the side they already are, unless there's something in the way.
  const near = goes.x <= stays.x ? -1 : 1;
  const spot = (s) => t.free(stays.x + s * gap, stays.y + (stays.sit ? 5 : -1));
  const off = (s) => Math.hypot(spot(s).x - stays.x - s * gap, spot(s).y - stays.y);
  const side = off(near) > 12 && off(-near) < off(near) ? -near : near;
  const to = spot(side);
  let wait = 3;
  const walk = Math.hypot(goes.x - to.x, goes.y - to.y) > 3 ? t.goes(goes, to.x, to.y, pace) : null;
  if (walk) yield (dt) => (wait -= dt) < 0 || walk(dt);
  // Whichever side that turned out to be, they look at each other.
  const west = goes.x <= stays.x;
  Object.assign(goes, { face: west ? "right" : "left", step: 0, moving: false });
  if (!stays.sit) stays.face = west ? "left" : "right";
}

// A hand down, a hand up, and one of them pulls.
export function* helpUp(t, a, b) {
  yield* meets(t, a, b, 25);
  yield into(a, { hand: [16, -19], lean: 9, legs: { sink: 8, front: 11, back: -9 } }, 0.5);
  yield 0.35;
  t.on.sound("cloth");
  b.lying = false;
  Object.assign(b, { sit: null, above: 0 });
  b.act = { ...EVEN, kind: "pose", hand: [12, -16], lean: 8, legs: { sink: 13, front: 12, back: -10 } };
  yield all(into(b, { hand: [11, -27], lean: 2, legs: { sink: 0, front: 6, back: -5 } }, 0.65), into(a, { hand: [11, -27], lean: -6, legs: { sink: 3, front: 8, back: -12 } }, 0.65));
  t.on.sound("step");
  yield 0.3;
  yield all(into(a, EVEN, 0.35), into(b, EVEN, 0.35));
  drops(a, b);
}
// Up on his back, all the way there, and down again on `seat`. He goes down on
// one knee for it, both times.
export function* carries(t, a, b, x, y, { pace = 40, seat = null, way = 0 } = {}) {
  const go = Math.abs(x - b.x) > 6 ? Math.sign(x - b.x) : 1;
  const start = t.free(b.x + go * 17, b.y + 1);
  let wait = 3;
  const over = t.goes(a, start.x, start.y, 62);
  yield (dt) => (wait -= dt) < 0 || over(dt);
  Object.assign(a, { face: go > 0 ? "right" : "left", step: 0, moving: false });
  const act = (a.act = { kind: "back", who: b, on: 0, sink: 0, lean: 2 });
  const slow = (sec, f) => {
    let k = 0;
    return (dt) => (f(ease((k = Math.min(1, k + dt / sec)))), k >= 1);
  };
  b.carried = "waits";
  yield slow(0.55, (k) => Object.assign(act, { sink: 9 * k, lean: 2 + 6 * k }));
  yield 0.25;
  t.on.sound("cloth");
  Object.assign(b, { sit: null, above: 0, lying: false, act: null, carried: true });
  yield slow(0.75, (k) => (act.on = k));
  yield 0.3;
  yield slow(0.8, (k) => Object.assign(act, { sink: 9 * (1 - k), lean: 8 - 2 * k }));
  t.on.sound("step");
  yield 0.25;
  const walk = t.goes(a, x, y, pace);
  yield (dt) => {
    const was = a.face === "left" || a.face === "right" ? a.face : b.face;
    const done = walk(dt);
    // Uphill or down, it is still drawn from the side.
    a.face = Math.abs(x - a.x) > 4 ? (x > a.x ? "right" : "left") : was;
    Object.assign(b, { x: a.x, y: a.y, face: a.face });
    return done;
  };
  Object.assign(a, { step: 0, moving: false });
  if (way) a.face = way > 0 ? "right" : "left";
  yield 0.35;
  yield slow(0.8, (k) => Object.assign(act, { sink: 9 * k, lean: 6 - 3 * k }));
  t.on.sound("cloth");
  yield slow(0.6, (k) => (act.on = 1 - k * 0.75));
  Object.assign(b, { ...(seat || { x: a.x - (a.face === "right" ? 17 : -17), y: a.y }), carried: false, chair: null, step: 0, way: null });
  act.who = null;
  yield 0.35;
  yield slow(0.6, (k) => Object.assign(act, { sink: 9 * (1 - k), lean: 3 * (1 - k) }));
  a.act = null;
}
// A hand on a shoulder. It isn't long, and it's enough.
export function* pat(t, a, b, sec = 1.1) {
  yield* meets(t, a, b, 23);
  yield into(a, { hand: [16, -37], lean: 3, legs: { sink: 0, front: 7, back: -5 } }, 0.4);
  t.on.sound("cloth");
  yield into(b, { hand: [2, -20], lean: -1, squash: 2 }, 0.25);
  yield sec;
  yield all(into(a, EVEN, 0.4), into(b, EVEN, 0.5));
  drops(a, b);
}
// Both hands under it, all the way across, and nobody lets go too early.
export function* gives(t, a, b, img) {
  yield* meets(t, a, b, 30);
  const hold = { hand: [11, -26], both: true, legs: { sink: 0, front: 6, back: -5 } };
  yield into(a, { ...hold, hand: [6, -25] }, 0.4);
  if (a.act) a.act.img = img;
  yield all(into(a, { ...hold, hand: [15, -27], lean: 4 }, 0.55), later(0.25, into(b, { ...hold, hand: [14, -26], lean: 3 }, 0.55)));
  yield 0.45;
  if (b.act) b.act.img = img;
  if (a.act) a.act.img = null;
  t.on.sound("cloth");
  yield all(into(b, { ...hold, hand: [6, -25], lean: 0 }, 0.6), later(0.15, into(a, EVEN, 0.6)));
  yield 0.5;
  drops(a, b);
}
// She turns his hands over and looks at both sides, like bread.
export function* hands(t, a, b) {
  yield* meets(t, a, b, 27);
  const out = { hand: [13, -26], both: true, lean: 2, legs: { sink: 0, front: 6, back: -5 } };
  yield all(into(b, out, 0.5), into(a, { ...out, hand: [13, -24], lean: 4 }, 0.5));
  for (const y of [-27, -23, -26]) {
    yield all(into(a, { ...out, hand: [13, y + 2], lean: 4 }, 0.35), into(b, { ...out, hand: [13, y] }, 0.35));
    yield 0.25;
  }
  yield all(into(a, EVEN, 0.4), into(b, EVEN, 0.4));
  drops(a, b);
}
