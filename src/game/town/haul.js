// Thirty kilos of grain. He bends his knees, gets a hand under it, swings it
// up onto his shoulder, and every step after that is a shorter step.
import { INK } from "./brush.js";
import { arc, elbow, fist, frame, limb } from "./hands.js";
import { warp } from "./puppet.js";

export const LIFT = 1.45;
export const POUR = 2.1;
const smooth = (k) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
const part = (t, a, b) => smooth((t - a) / (b - a));
const mixed = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// A coarse sack, tied at one end, with straw sticking out of the knot.
function sack(f, [x, y], tilt, full) {
  const s = f.along(x, y, tilt);
  const fat = 3 + full * 4;
  for (let r = -11; r <= 11; r++) {
    const w = Math.max(2, fat * Math.sqrt(1 - (r / 12.5) ** 2));
    for (let o = -w; o <= w; o += 1) s(r, o, 3, INK);
  }
  for (let r = -11; r <= 11; r++) {
    const w = Math.max(1, fat * Math.sqrt(1 - (r / 12.5) ** 2));
    for (let o = -w; o <= w; o += 0.8) {
      const weave = (r * 3 + Math.round(o) * 5) % 7 === 0;
      s(r, o, 1.4, o < -w * 0.45 ? "#e9d6ae" : o > w * 0.5 ? "#a5895f" : weave ? "#bfa273" : "#d2b987");
    }
  }
  for (const r of [-4, 4]) for (let o = -fat * 0.8; o <= fat * 0.8; o++) s(r, o, 1, "#a8453a");
  s(12, 0, 5, INK);
  s(12, 0, 3, "#8a6a3a");
  for (const [r, o] of [[15, -3], [16, 0], [15, 3], [17, -1], [17, 2]]) s(r, o, 1, "#efcb7c");
}

// What the back, the hand and the sack are doing. Facing right.
function lifting(t) {
  const down = part(t, 0, 0.36) * (1 - part(t, 0.58, 1.08));
  const up = part(t, 0.62, 1.16);
  // It lands on the shoulder, and the knees notice.
  const land = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 1.08) / 0.3)));
  const reach = part(t, 0, 0.36);
  const ground = [13, -9];
  const hand = t < 0.62 ? mixed([-1, -19.5], ground, reach) : arc(ground, [5, -42], up);
  const tug = t > 0.42 && t < 0.62 ? Math.sin((t - 0.42) * 60) * 0.7 : 0;
  return {
    squash: down * 11 + land * 3,
    lean: down * 9 - land * 2,
    hand: [hand[0], hand[1] + tug],
    load: t < 0.62 ? [18, -7 + tug] : mixed(arc([18, -7], [-1, -46], up), [-3, -45], up),
    tilt: -0.1 - up * 0.1 - Math.sin(up * Math.PI) * 0.7,
    full: 1,
  };
}
function pouring(t) {
  const over = part(t, 0, 0.55);
  const tip = part(t, 0.5, 0.85);
  const back = part(t, 1.72, POUR);
  const full = 1 - part(t, 0.8, 1.6) * 0.95;
  const bend = over * (1 - back);
  return {
    squash: bend * 5,
    lean: bend * 6,
    hand: mixed(arc([5, -42], [14, -29], over), [-1, -19.5], back),
    load: mixed([-3, -45], [17, -32], over),
    tilt: -0.2 + tip * 1.25,
    full,
    gone: t > 1.75,
    grain: t > 0.82 && t < 1.65,
  };
}

export function hauling(p, body, view, dir, { g, FX, FY, W, H }, time, still) {
  g.clearRect(0, 0, W, H);
  const { way, t } = p.haul;
  const f = frame(g, FX, FY, view === "side" ? dir : 1, p.sheet?.k);
  const pace = p.moving && !still ? Math.sin((p.step || 0) * 0.17) : 0;
  const breath = still || p.moving ? 0 : Math.sin(time * 3) * 0.5;
  if (way !== "carry" && view === "side") {
    const o = way === "lift" ? lifting(still ? LIFT : t) : pouring(t);
    const from = [-1 + o.lean * 0.75, -34 + o.squash * 0.8];
    warp(g, body, FX, FY, { lean: o.lean * dir, squash: o.squash });
    if (!o.gone) sack(f, o.load, o.tilt, o.full);
    if (o.grain && !still)
      for (let i = 0; i < 16; i++) {
        const q = (time * 2.2 + i / 16) % 1;
        f.put(26 + Math.sin(i * 5) * 1.6 + q * 2, -24 + q * q * 20, i % 3 ? 1 : 2, i % 2 ? "#efcb7c" : "#d6ab58");
      }
    const { hand } = elbow(from, o.hand);
    limb(f, p.sheet.arm, from, o.hand, { hand: false });
    fist(f, p.sheet.arm, hand);
    return;
  }
  const bob = pace * 1.4 + breath;
  if (view === "side") {
    const from = [0, -33];
    warp(g, body, FX, FY, { lean: 3 * dir, squash: 2 + Math.abs(pace) });
    sack(f, [-3, -43 + bob], -0.16 + pace * 0.04, 1);
    const to = [6, -41 + bob];
    limb(f, p.sheet.arm, from, to, { hand: true });
    return;
  }
  // From the front it lies across the far side of his neck, from behind it's
  // the first thing you see.
  const s = view === "back" ? 1 : -1;
  const at = [s * 11, -42 + bob];
  if (view === "front") sack(f, at, 0.12, 1);
  warp(g, body, FX, FY, { squash: 2 + Math.abs(pace) });
  if (view === "back") sack(f, at, -0.12, 1);
  limb(f, p.sheet.arm, [s * 8, -32], [s * 12, -39 + bob], { side: s });
}
