// Two people dancing, out in the place itself. The panel only asks for the
// steps: whoever it is walks to the middle with him, and that's where they turn.
const APART = 11;

// Both of them walk to the spot. `open` is the panel that counts the steps.
export function* dance(t, { id, at: [x, y], open, ask, back, then }) {
  const her = t.actor(id, undefined, undefined, { sit: null });
  if (ask) yield t.says(her, ...ask);
  her.way = null;
  const mine = t.goes(t.me, x - APART, y, 62);
  const hers = t.goes(her, x + APART, y + 1, 62);
  let [a, b] = [false, false];
  yield (dt) => ((a ||= mine(dt)), (b ||= hers(dt)), a && b);
  Object.assign(t.me, { face: "right", step: 0 });
  Object.assign(her, { face: "left", step: 0 });
  yield 0.5;
  t.duo = { her, x, y, dx: 0, dy: 0, tx: 0, ty: 0, sway: 0 };
  t.on.arrive(open);
  yield 0.2;
  yield () => !t.held;
  t.duo = null;
  t.me.moving = her.moving = false;
  yield 0.4;
  if (then) yield* then(t, her);
  if (back) yield t.goes(her, ...back, 58);
  t.stage = t.stage.filter((p) => p !== her);
}
// One step, in the direction the panel asked for.
export function step(t, dx, dy) {
  const d = t.duo;
  if (!d) return;
  d.tx = Math.max(-30, Math.min(30, d.tx + dx));
  d.ty = Math.max(-9, Math.min(9, d.ty + dy));
}
// Runs while the panel is open, when nothing else out there does.
export function turnAbout(t, dt) {
  const d = t.duo;
  if (!d) return;
  if (!t.stage.includes(d.her)) return void (t.duo = null);
  const [ox, oy] = [d.dx, d.dy];
  const k = Math.min(1, dt * 4.2);
  d.dx += (d.tx - d.dx) * k;
  d.dy += (d.ty - d.dy) * k;
  const gone = Math.hypot(d.dx - ox, d.dy - oy);
  const lean = t.reduced ? 0 : Math.sin(t.time * 1.6) * d.sway;
  for (const [p, side] of [[t.me, -1], [d.her, 1]]) {
    p.x = d.x + d.dx + side * APART + lean;
    p.y = d.y + d.dy + (side > 0 ? 1 : 0);
    p.face = side < 0 ? "right" : "left";
    p.moving = gone > 0.12;
    p.step = p.moving ? (p.step || 0) + gone : 0;
  }
}
