// Bodies in a fight. Every blow is wind-up, contact and recovery, and whoever
// is hit bends the way the blow was going.
import { OWNED, tucked } from "./owned.js";
import { canvas, flip, INK } from "./brush.js";
import { gesture, idling } from "./gesture.js";
import { arc, fist, frame, limb } from "./hands.js";

const W = 200;
const H = 150;
const FX = W / 2;
const FY = 120;
// How much of a trunk drawing is below the hip.
const TRUNK = 10;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (k) => Math.max(0, Math.min(1, k));
const smooth = (k) => {
  const x = clamp(k);
  return x * x * (3 - 2 * x);
};
const quick = (k) => 1 - (1 - clamp(k)) ** 3;
export const SWING = 0.34;
export const STRIKE = 0.92;
// The moment inside a strong blow when it lands.
export const LANDS = 0.54;
export const ROLL = 0.38;

// edge, middle, shine, grip, guard
export const METAL = {
  silver: ["#5f6679", "#c9d6e2", "#ffffff", "#4a3a34", "#c4a05a"],
  iron: ["#3d4155", "#8b91a0", "#c7cfd2", "#573b37", "#785044"],
  stick: ["#49332f", "#785044", "#a87556", "#49332f", null],
};

// The picture in thin rows, each one pushed a little further than the last, so
// a flat drawing can lean, crouch and stretch.
export function warp(g, img, x, y, { lean = 0, squash = 0 } = {}) {
  const { width: w, height: h } = img;
  const n = 3;
  for (let row = 0; row < h; row += n) {
    const u = 1 - row / h;
    g.drawImage(
      img,
      0,
      row,
      w,
      Math.min(n, h - row),
      Math.round(x - w / 2 + lean * u ** 1.2),
      Math.round(y - h + 1 + row + squash * u),
      w,
      Math.min(n, h - row) + (squash < 0 ? 1 : 0),
    );
  }
}
const whiten = (g, alpha, color = "#fff6e6") => {
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = alpha;
  g.fillStyle = color;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
};
// ------------------------------------------------------------------ the poses
// hand and blade are given facing right; blade is an angle, 0 is straight ahead.
const GUARD = { hand: [7, -26], blade: -0.95, lean: 1, squash: 1, dx: 0 };
// Feet belong to a blow as much as hands do: one goes forward, the other one
// stays behind and pushes.
const EVEN = { sink: 0, front: 4, back: -4 };
const mixLegs = (a, b, k) => {
  if (!a && !b) return undefined;
  const [p, q] = [a || EVEN, b || EVEN];
  return { sink: lerp(p.sink, q.sink, k), front: lerp(p.front, q.front, k), back: lerp(p.back, q.back, k), knee: lerp(p.knee || 0, q.knee || 0, k) };
};
const feet = (sink, front, back) => ({ legs: { sink, front, back } });
// The back knee on the ground, and the shin behind it.
const down = (k, more = 0) => ({ legs: { sink: 8.5 * k + more, front: lerp(4, 12, k), back: lerp(-4, -7, k), knee: k } });
const mixPose = (a, b, k) => ({
  ...(a.other && b.other && { other: a.other.map((v, i) => lerp(v, b.other[i], k)) }),
  legs: mixLegs(a.legs, b.legs, k),
  hand: arc(a.hand, b.hand, k),
  blade: lerp(a.blade, b.blade, k),
  lean: lerp(a.lean, b.lean, k),
  squash: lerp(a.squash, b.squash, k),
  dx: lerp(a.dx, b.dx, k),
});
const REST = { hand: [-1, -19.5], blade: 0, lean: 0, squash: 0, dx: 0 };
const CUTS = [
  // Down across the body
  [
    { hand: [-5, -42], blade: -2.5, lean: -4, squash: 1, dx: -2, ...feet(3, 6, -7) },
    { hand: [12, -21], blade: 0.95, lean: 7, squash: 3, dx: 8, ...feet(5, 15, -9) },
  ],
  // Back up the way it came
  [
    { hand: [1, -19], blade: 2.35, lean: 3, squash: 4, dx: 1, ...feet(6, 12, -8) },
    { hand: [9, -42], blade: -1.35, lean: 3, squash: -1, dx: 9, ...feet(1, 14, -4) },
  ],
  // All of him behind the point
  [
    { hand: [-6, -29], blade: 0.05, lean: -5, squash: 3, dx: -4, ...feet(6, 4, -12) },
    { hand: [15, -31], blade: 0, lean: 9, squash: 3, dx: 15, ...feet(6, 23, -10) },
  ],
];
const HEAVY = [
  { hand: [-5, -47], blade: -2.75, lean: -7, squash: 5, dx: -5, ...feet(4, 5, -13) },
  { hand: [13, -15], blade: 0.8, lean: 11, squash: 6, dx: 16, ...feet(8, 23, -9) },
];
const PUNCH = [
  { hand: [-3, -30], blade: 0, lean: -4, squash: 2, dx: -2, ...feet(3, 6, -8) },
  { hand: [16, -34], blade: 0, lean: 8, squash: 2, dx: 9, ...feet(4, 15, -8) },
];
// Wind up, go, hold it for a breath, and come back to guard.
function blow([back, out], k, [a, b, c], home = GUARD) {
  if (k < a) return { ...mixPose(home, back, smooth(k / a)), part: "back" };
  if (k < b) return { ...mixPose(back, out, quick((k - a) / (b - a))), part: "go" };
  if (k < c) return { ...out, part: "hold" };
  return { ...mixPose(out, home, smooth((k - c) / (1 - c))), part: "home" };
}
// The big sword. On the shoulder it weighs nothing; off it, it goes where it's
// going and he goes with it.
const CARRY = { hand: [6, -31], blade: -2.55, lean: 0, squash: 0, dx: 0, both: true, ...feet(2, 8, -8) };
const GREAT = [
  [
    { hand: [-8, -29], blade: 2.75, lean: -7, squash: 6, dx: -4, ...feet(8, 7, -16) },
    { hand: [14, -27], blade: 0.05, lean: 10, squash: 7, dx: 12, ...feet(9, 23, -13) },
  ],
  HEAVY,
  [
    { hand: [1, -15], blade: 2.3, lean: 4, squash: 8, dx: 0, ...feet(10, 12, -14) },
    { hand: [9, -45], blade: -1.4, lean: -2, squash: -1, dx: 8, ...feet(1, 15, -7) },
  ],
];
// Out of somebody else's blow and straight into his own.
const ANSWER = [
  { hand: [-3, -34], blade: 0.5, lean: -3, squash: 7, dx: -3, ...feet(9, 9, -14) },
  { hand: [15, -33], blade: -0.05, lean: 12, squash: 6, dx: 21, ...feet(9, 26, -12) },
];
// Low, and past them before they've turned round.
const RUSH = [
  { hand: [-9, -20], blade: 2.85, lean: 9, squash: 6, dx: 2, ...feet(7, 14, -13) },
  { hand: [14, -24], blade: 0.25, lean: 13, squash: 8, dx: 17, ...feet(10, 25, -14) },
];
// Where she lands from nowhere, she lands with the point first.
const LUNGE = [
  { hand: [-7, -33], blade: -0.05, lean: -6, squash: 5, dx: -5, ...feet(7, 5, -11) },
  { hand: [15, -34], blade: -0.02, lean: 13, squash: 5, dx: 22, ...feet(8, 27, -13) },
];
// The other hand. That one is iron.
const IRON = [
  { hand: [4, -33], blade: -2.6, lean: -6, squash: 5, dx: -4, other: [-9, -30], ...feet(7, 7, -14) },
  { hand: [2, -34], blade: -2.75, lean: 10, squash: 5, dx: 12, other: [20, -33], ...feet(8, 21, -14) },
];
// Hers is held low and behind, where nobody can see how long it is.
const READY = { hand: [-7, -21], blade: 2.6, lean: 3, squash: 3, dx: 0, wide: true };
const HERS = { ...READY, ...feet(4, 9, -10) };
const BRACE = { hand: [12, -29], blade: -1.45, lean: 6, squash: 7, dx: 2, both: true, wide: true, ...feet(8, 14, -17) };
// Somebody who has only ever held a pen: too upright, too close, and shaking.
const RAW = { hand: [5, -30], blade: -1.2, lean: -2, squash: 0, dx: -1 };
// And after three evenings on the pavement with a very large man.
const TAUGHT = { hand: [8, -25], blade: -0.72, lean: 4, squash: 1, dx: 1, ...feet(4, 10, -10) };
// What he puts between himself and it, by where it's coming from:
// 0 over his head, 1 straight at him, 2 at his knees, 3 all of it at once.
const WARD = [
  { hand: [17, -45], blade: -2.12, lean: -1, squash: 3, dx: 0, ...feet(6, 10, -11) },
  { hand: [13, -27], blade: -1.45, lean: 3, squash: 3, dx: 1, ...feet(5, 11, -11) },
  { hand: [11, -33], blade: 1.12, lean: 4, squash: 5, dx: 1, ...feet(8, 13, -12) },
  { hand: [11, -30], blade: -1.12, lean: 9, squash: 6, dx: 3, ...feet(9, 13, -18) },
];
// And where the blade ends up when it was exactly the right moment.
const TURNED = [
  { hand: [15, -48], blade: -1.15, lean: 4, squash: 0, dx: 5, ...feet(3, 14, -9) },
  { hand: [16, -34], blade: 0.35, lean: 7, squash: 2, dx: 7, ...feet(5, 17, -11) },
  { hand: [17, -24], blade: -0.35, lean: 7, squash: 5, dx: 6, ...feet(8, 18, -13) },
  { hand: [14, -38], blade: -0.3, lean: 12, squash: 4, dx: 10, ...feet(8, 21, -14) },
];
export function poseOf(act) {
  const { kind, k = 0, n = 0, time = 0, way = "touch", face, going, style } = act;
  // Everybody goes back to the way they stand.
  const own = { raw: RAW, taught: TAUGHT, ciri: HERS }[style] || GUARD;
  // Walking with it on his shoulder, all of him comes down on every step.
  if (kind === "carry")
    return going
      ? { ...CARRY, lean: 4, squash: Math.abs(Math.sin(time * 5.2)) * 2.4 }
      : { ...CARRY, squash: Math.sin(time * 1.8) * 0.7, ...feet(2 + Math.sin(time * 1.8) * 0.7, 8, -8) };
  // She is never quite still: her weight goes from one foot to the other, and
  // when she runs the blade follows behind her like a tail.
  if (kind === "ready") {
    if (going) return { ...READY, hand: [-10, -23], blade: 2.95, lean: 9, squash: 4 };
    const shift = Math.sin(time * 2.7);
    return { ...READY, squash: 2, dx: shift * 3, lean: 3 + shift * 2, blade: 2.6 + Math.sin(time * 2.7 + 0.8) * 0.14, ...feet(4 + Math.cos(time * 5.4) * 1.3, 9 + shift * 2, -10 + shift) };
  }
  // Behind the blade. `hit`: how much of the last blow is still in his arms.
  if (kind === "guard") {
    const p = WARD[n];
    const hit = act.hit || 0;
    const kick = Math.sin(hit * 9) * hit;
    const raw = style === "raw";
    const shake = raw ? Math.sin(time * 27) * 0.8 : 0;
    const legs = raw ? { sink: p.legs.sink * 0.45 + hit * 5, front: p.legs.front * 0.6, back: p.legs.back * 0.75 } : { ...p.legs, sink: p.legs.sink + hit * 4 };
    // Nobody has told him yet to lean into it.
    return {
      hand: act.bare ? [9 - hit * 4, -39 + shake] : [p.hand[0] - (raw && n ? 4 : 0) - hit * 5, p.hand[1] + shake + hit * 3],
      other: act.bare ? [12 - hit * 4, -33 - shake] : undefined,
      blade: p.blade + kick * 0.3 + shake * 0.03, lean: p.lean - (raw ? 9 : 0) - hit * 6, squash: p.squash + hit * 5, dx: p.dx - (raw ? 3 : 0) - hit * 6, both: !act.bare, wide: true, legs,
    };
  }
  if (kind === "turned") {
    const p = TURNED[n];
    if (k < 0.24) return { ...mixPose(WARD[n], p, quick(k / 0.24)), wide: true };
    if (k < 0.6) return { ...p, wide: true };
    return mixPose(p, own, smooth((k - 0.6) / 0.4));
  }
  // It went through. Arms open, the sword somewhere behind him.
  if (kind === "broken") {
    const u = k < 0.18 ? quick(k / 0.18) : 1 - smooth((k - 0.45) / 0.55);
    return { hand: arc([11, -30], [-10, -42], u), blade: lerp(-1.1, -2.7, u), lean: -12 * u + Math.sin(k * 30) * u, squash: 5 * u, dx: -5 * u, other: [lerp(6, 14, u), lerp(-24, -44, u)], wide: true, ...feet(7 * u, 9 + 5 * u, -8 - 11 * u) };
  }
  // It bounced off, and his hands heard about it first.
  if (kind === "rebound") {
    const u = Math.sin(clamp(k) * Math.PI);
    return { hand: [9 - u * 9, -29 - u * 13], blade: lerp(own.blade, -2.3, u), lean: -7 * u, squash: 2 * u, dx: -4 * u, wide: true, ...feet(3 + 3 * u, 9, -9 - 6 * u) };
  }
  // In through the nose. The rest of the world can wait for it.
  if (kind === "focus") {
    const u = Math.sin(clamp(k) * Math.PI);
    return { hand: [6, -31 - u * 7], blade: lerp(own.blade, -1.56, u), lean: -2 * u, squash: -3 * u, dx: 0, both: true, ...feet(1, 7, -7) };
  }
  // Off the flat of somebody else's sword, and down with both hands.
  if (kind === "fly") {
    const u = smooth((k - 0.45) / 0.5);
    return { hand: arc([2, -50], [15, -20], u), blade: lerp(-2.5, 0.7, u), lean: lerp(-6, 12, u), squash: 2, dx: 0, both: true, wide: true, part: k > 0.72 ? "go" : null, legs: { sink: 8, front: lerp(12, 9, u), back: lerp(-6, -16, u) } };
  }
  // Her way: small, late, and never the same side twice.
  if (kind === "parry") {
    const u = Math.sin(clamp(k * 1.2) * Math.PI);
    const to = [{ hand: [11, -43], blade: -0.55 }, { hand: [13, -20], blade: 0.55 }, { hand: [14, -31], blade: -1.5 }][n];
    return { hand: arc([-5, -23], to.hand, u), blade: lerp(1.6, to.blade, quick(k * 3)), lean: (n === 1 ? 8 : -5) * u, squash: (n === 1 ? 7 : 1) * u, dx: (n === 2 ? -6 : 2) * u, wide: true, ...feet(4 + (n === 1 ? 6 : 0) * u, 11 + 3 * u, -11) };
  }
  // The small ones only get the arm.
  if (kind === "ironward") {
    const u = Math.sin(clamp(k * 1.15) * Math.PI);
    return { ...CARRY, other: arc([4, -26], [18, -39], u), lean: 5 * u, squash: 4 * u, dx: 3 * u, wide: true, ...feet(3 + 4 * u, 11, -11) };
  }
  // And what comes from above gets the whole roof.
  if (kind === "over") {
    const u = smooth(k / 0.16) * (1 - smooth((k - 0.7) / 0.3));
    return { hand: arc(CARRY.hand, [15, -47], u), blade: lerp(-2.55, -2.2, u), lean: 2 * u, squash: 6 * u, dx: 0, both: true, wide: true, ...feet(2 + 8 * u, 10 + 4 * u, -9 - 6 * u) };
  }
  // Something flat to stand on.
  if (kind === "offer") {
    const u = smooth(k / 0.6);
    const go = smooth((k - 0.72) / 0.2);
    return { hand: arc([4, -20], [10, -44], go), blade: lerp(lerp(-2.4, 0.3, u), -1.25, go), lean: lerp(7 * u, -5, go), squash: 9 * u * (1 - go), dx: 4 * u, both: true, wide: true, ...feet(10 * u * (1 - go) + 2, 14, -14) };
  }
  if (kind === "brace") {
    const push = Math.sin(clamp(k * 3) * Math.PI) * -5;
    return { ...BRACE, dx: BRACE.dx + push, lean: BRACE.lean + push * 0.6 };
  }
  if (kind === "great") {
    const [back, out] = GREAT[n % 3];
    const at = { from: CARRY, a: 0.44, b: 0.56, c: 0.76 };
    if (k < at.a) return { ...mixPose(CARRY, back, smooth(k / at.a)), part: "back", wide: true, both: true };
    if (k < at.b) return { ...mixPose(back, out, quick((k - at.a) / (at.b - at.a))), part: "go", wide: true, both: true };
    if (k < at.c) return { ...out, part: "hold", wide: true, both: true };
    return { ...mixPose(out, CARRY, smooth((k - at.c) / (1 - at.c))), part: "home", both: true };
  }
  // Standing, on purpose. Whoever it is decides how low and how wide.
  if (kind === "stance") {
    const wave = Math.sin(time * 26) * (act.flail || 0) * 9;
    const hand = act.blade ? act.blade.hand : act.finger !== undefined ? [8 + act.finger * 11, -24 - act.finger * 12] : [9, -29 + wave];
    return { hand, blade: act.blade?.angle ?? 0, lean: act.lean || 0, squash: 0, dx: 0, legs: act.legs, both: !act.finger };
  }
  // Whatever a play wants him to do with his hands and feet.
  if (kind === "pose") return { hand: act.hand, blade: 0, lean: act.lean || 0, squash: act.squash || 0, dx: act.dx || 0, legs: act.legs || undefined, both: act.both };
  if (kind === "spin") return { hand: [13, -29], blade: 0.05, lean: 2, squash: 4, dx: 0, wide: true };
  // One quick step out of the way, eyes on whatever it was.
  if (kind === "hop") {
    const low = Math.sin(clamp(k) * Math.PI);
    return { hand: [4, -24], blade: -1.2, lean: n * 9 * low, squash: 6 * (1 - low) + 1, dx: 0, wide: true, ...feet(5 - low * 4, 10 + n * 5 * low, -10 + n * 5 * low) };
  }
  // Nobody taught him to stop: the third one takes him along with it.
  if (kind === "cut" && style === "raw") {
    const p = blow(CUTS[n % 3], k, [0.24, 0.5, 0.74], RAW);
    const over = n === 2 ? Math.sin(clamp((k - 0.4) / 0.6) * Math.PI) * 7 : 0;
    return { ...p, lean: p.lean * 0.8 - 1 + over, dx: p.dx * 0.8 + over * 0.5, wide: k > 0.2 && k < 0.85 };
  }
  if (kind === "answer") return { ...blow(ANSWER, k, [0.14, 0.4, 0.7], own), wide: true, both: true };
  if (kind === "rush") return { ...blow(RUSH, k, [0.16, 0.5, 0.74], own), wide: true };
  if (kind === "lunge") return { ...blow(LUNGE, k, [0.2, 0.42, 0.7], own), wide: true };
  if (kind === "iron") {
    const p = blow(IRON, k, [0.4, 0.52, 0.72], { ...CARRY, other: [4, -26] });
    const from = [4, -26];
    const [back, out] = [IRON[0].other, IRON[1].other];
    const other = k < 0.4 ? arc(from, back, smooth(k / 0.4)) : k < 0.52 ? arc(back, out, quick((k - 0.4) / 0.12)) : k < 0.72 ? out : arc(out, from, smooth((k - 0.72) / 0.28));
    return { ...p, part: null, other, wide: true };
  }
  // Round on her heel and away, before anybody can thank her for it.
  if (kind === "away") return { hand: [-11, -26], blade: 3.05, lean: -5, squash: 3, dx: 0, wide: true };
  // Something heavy on the blade, and one knee under it.
  if (kind === "pinned") {
    const push = Math.sin(time * 23) * 0.9;
    return { hand: [9, -40 + push], blade: -0.12 + push * 0.02, lean: -5 + push, squash: 5, dx: 0, both: true, wide: true, ...down(1, push) };
  }
  // Down, with the sword to hold on to.
  if (kind === "knee") {
    const b = Math.sin(time * 5.5);
    return { hand: [12, -26], blade: 1.5, long: 23, lean: 6 + b, squash: 3 + b * 1.4, dx: 0, wide: true, ...down(1) };
  }
  // Up again: the sword goes in the ground, and he goes up it like a ladder.
  if (kind === "rise") {
    const u = smooth(k);
    return { hand: [11 - u * 3, -25 - u * 3], blade: lerp(1.5, own.blade, smooth((k - 0.6) / 0.4)), long: k < 0.6 ? 25 : 0, lean: 13 * (1 - u), squash: 7 * (1 - u), dx: 0, wide: k < 0.7, both: k < 0.7, ...down(1 - u) };
  }
  // Once, with everything in his lungs.
  if (kind === "call") {
    const u = smooth(k / 0.28) * (1 - smooth((k - 0.72) / 0.28));
    return { hand: arc(own.hand, [6, -47], u), blade: lerp(own.blade, -1.45, u), lean: -6 * u, squash: -1.5 * u, dx: 0, ...feet(2, 9, -9) };
  }
  // Bitten off, not eaten. One eye is on them the whole time.
  if (kind === "eat") {
    const u = smooth(k / 0.2) * (1 - smooth((k - 0.82) / 0.18));
    return { hand: arc([7, -24], [6, -38 + Math.abs(Math.sin(k * 22)) * 1.6], u), blade: 0, lean: 4 * u, squash: 5 * u, dx: -2 * u, ...feet(6 * u, 9, -11) };
  }
  // It's over. Hands on his knees, and every breath of it.
  if (kind === "spent") {
    const b = Math.sin(time * 6);
    return { hand: [9, -19], blade: 0.72, lean: 11 + b * 1.4, squash: 8 + b * 1.8, dx: 0, other: [11, -15], ...feet(5, 9, -9) };
  }
  // A look along the edge, and down it goes.
  if (kind === "lower") {
    const u = smooth((k - 0.45) / 0.55);
    return { hand: arc([11, -33], [2, -20], u), blade: lerp(-0.5, 0.85, u), lean: 1, squash: 1 + Math.sin(time * 3), dx: 0, ...feet(2, 8, -8) };
  }
  // She cleans it before she does anything else. Every time.
  if (kind === "wipe") {
    const u = Math.abs(((k * 2.4) % 2) - 1);
    return { hand: [1, -26], blade: -0.3, lean: -1, squash: 1, dx: 0, other: [10 + (1 - u) * 11, -30 - (1 - u) * 3], ...feet(2, 9, -8) };
  }
  // Point down, both hands on top. It stays there, and so does he.
  if (kind === "plant") {
    const u = quick(clamp(k * 3 - 1));
    return { hand: arc([9, -46], [12, -40], u), blade: lerp(1.2, 1.5, u), long: 38, lean: 2 * u, squash: 2 * u + Math.sin(time * 1.8) * 0.6, dx: 0, both: true, ...feet(3, 9, -9) };
  }
  if (kind === "cut") return { ...blow(CUTS[n % 3], k, [0.2, 0.46, 0.66], own), wide: k > 0.2 && k < 0.85 };
  if (kind === "punch") return { ...blow(PUNCH, k, [0.24, 0.42, 0.6]), wide: k > 0.24 && k < 0.85 };
  if (kind === "strike") return { ...blow(HEAVY, k, [0.46, 0.55, 0.78], own), wide: true, both: true };
  if (kind === "hurt") {
    const back = 1 - smooth(k);
    return { hand: [3, -20], blade: 0.7, lean: -9 * back, squash: 3 * back, dx: -3 * back, wide: k < 0.6, ...(back > 0.08 && feet(5 * back, 4 + 3 * back, -4 - 9 * back)) };
  }
  if (kind === "touch") {
    return gesture(way, k, face);
  }
  if (kind === "take") {
    // Down to the floor for it, up again, and one look at it.
    const low = { hand: [10, -13], blade: 0, lean: 9, squash: 15, dx: 1 };
    const see = { hand: [11, -37], blade: 0, lean: -1, squash: 0, dx: 0 };
    if (k < 0.34) return mixPose(REST, low, smooth(k / 0.3));
    if (k < 0.8) return mixPose(low, see, smooth((k - 0.34) / 0.26));
    return mixPose(see, REST, smooth((k - 0.8) / 0.2));
  }
  if (kind === "cheer")
    return { hand: [5, -45 - Math.sin(time * 5)], blade: -1.45, lean: -1, squash: 0, dx: 0 };
  // Breathing hard when there isn't much left.
  const deep = n ? 2.2 : 0.8;
  const breath = Math.sin(time * (n ? 7 : 3)) * deep;
  if (style === "raw" && !n) return { ...RAW, hand: [5 + Math.sin(time * 11) * 0.6, -30 + breath * 0.6], blade: RAW.blade + Math.sin(time * 9) * 0.05, squash: breath * 0.4 };
  if (style === "taught" && !n)
    return going ? { ...TAUGHT, legs: undefined } : { ...TAUGHT, hand: [8, -25 + breath * 0.5], ...feet(4 + breath * 0.8, 10, -10) };
  return { ...GUARD, hand: [7, -26 + breath * 0.5], squash: 1 + (n ? 2 : 0) + breath * 0.5, lean: n ? 3 : 1 };
}

function blade(f, at, a, long, [edge, mid, shine, grip, guard, wide = 0]) {
  const s = f.along(...at, a);
  for (let r = -6; r < 5; r++) s(r, 0, 4, INK);
  for (let r = 4; r < long; r++) s(r, 0, r > long - 4 ? 3 : 5, INK);
  // A slab: as broad as a door, cut off at a slant.
  if (wide) {
    const half = wide / 2;
    for (const grow of [1, 0])
      for (let r = 7 - grow; r < long + grow; r++)
        for (let o = -half - grow; o <= half + grow; o++) {
          if (r > long - 5 && o > half - (r - long + 6)) continue;
          s(r, o, 2, grow ? INK : o < -half + 2 ? shine : o > half - 2 ? edge : r % 13 === 5 && o > 0 ? edge : mid);
        }
    for (let r = -9; r < 7; r++) s(r, 0, 2, grip);
    return;
  }
  for (let r = -5; r < 4; r++) s(r, 0, 2, grip);
  if (guard) {
    s(-6, 0, 3, guard);
    for (let o = -5; o <= 5; o++) s(4, o, 4, INK);
    for (let o = -4; o <= 4; o++) s(4, o, 2, guard);
  }
  for (let r = 6; r < long - 1; r++) s(r, 0, r > long - 4 ? 1 : 3, edge);
  for (let r = 6; r < long - 2; r++) s(r, -0.8, 1, r % 9 ? mid : shine);
}
// Feet mind the ground and hands mind the work. A sole that is down stays where
// it is and the body goes over it, whichever way he happens to be going: ahead,
// backwards, or round somebody with his eyes on them. So nobody ever slides.
const LONG = 46; // one left and one right, going along the street
export function tread(p, dir, on) {
  const now = performance.now();
  const s = (p.tread ||= { x: p.x, y: p.y, at: now, turn: 0.25, w: 0, ux: 1, uy: 0, long: LONG });
  const dt = (now - s.at) / 1000;
  if (dt <= 0) return s;
  const [dx, dy] = [p.x - s.x, p.y - s.y];
  const gone = Math.hypot(dx, dy);
  Object.assign(s, { x: p.x, y: p.y, at: now });
  // A jump through the air, or a new place, isn't a step.
  if (dt > 0.25 || gone > 30) return Object.assign(s, { w: 0 });
  const walks = on && gone / dt > 9;
  s.w += ((walks ? 1 : 0) - s.w) * (1 - Math.exp(-dt * (walks ? 22 : 13)));
  if (s.w < 0.02) s.w = 0;
  if (walks) {
    const k = 1 - Math.exp(-dt * 16);
    s.ux += ((dx * dir) / gone - s.ux) * k;
    s.uy += (dy / gone - s.uy) * k;
    // Up and down the picture a step is shorter to look at.
    s.long = LONG * (1 - 0.42 * Math.min(1, Math.abs(s.uy)));
    s.turn = (s.turn + gone / s.long) % 1;
  }
  return s;
}
// Where one foot is, half a turn before the other: [along, across, off the ground].
const sole = (s, turn) => {
  const u = ((turn % 1) + 1) % 1;
  const far = s.long / 4;
  const off = u < 0.5 ? far * (1 - 4 * u) : lerp(-far, far, smooth((u - 0.5) * 2));
  const up = u < 0.5 ? 0 : Math.sin((u - 0.5) * 2 * Math.PI) * 5;
  return [off * s.ux, off * s.uy, up];
};
// Hips, knees and feet, each where they're told, and the rest of him on top.
function stand(f, sheet, body, dir, { legs, lean, dx = 0 }, walk) {
  const w = walk?.w || 0;
  if (w) {
    // Halfway between how he was standing and how he walks, whatever that is.
    legs = { ...legs, sink: lerp(legs.sink, Math.min(legs.sink, 5) * 0.6 + 1 + Math.abs(Math.cos(walk.turn * 6.283)) * 1.3, w) };
  }
  const over = dx * 0.75;
  const { hip } = sheet;
  const { mid, sole: under, toe } = sheet.leg;
  const top = -hip + legs.sink;
  const leg = (x, far) => {
    const a = [(far ? -3 : 3) + over, top - 2];
    let ground = 0;
    if (w) {
      const [sx, sy, up] = sole(walk, walk.turn + (far ? 0.5 : 0));
      x = lerp(x, sx + over * 0.4 + (far ? -1.5 : 1.5), w);
      ground = (sy * 0.8 - up) * w;
    }
    const n = Math.hypot(x - a[0], top - ground) || 1;
    const long = hip * 0.54;
    const out = Math.sqrt(Math.max(0, long * long - (Math.min(n, long * 2) / 2) ** 2));
    // Knees go outwards over the toes, or he'd fall on his face.
    const knee = [(a[0] + x) / 2 + lerp(x > 0 ? 1 : -0.35, 0.8, w) * out, (top + ground) / 2 - 2];
    if (far && legs.knee) {
      knee[0] = lerp(knee[0], a[0] - 2, legs.knee);
      knee[1] = lerp(knee[1], -3, legs.knee);
      x = lerp(x, knee[0] - 12, legs.knee);
    }
    for (const [wide, c] of [[8, INK], [6, mid]]) f.line(...a, ...knee, wide, c), f.line(...knee, x, ground - 3, wide - 1, c);
    f.line(x - 3, ground - 1, x + 5, ground - 1, 5, INK);
    f.line(x - 3, ground - 1, x + 4, ground - 1, 3, far ? under : toe);
  };
  leg(legs.back, true);
  const h = body.height - hip;
  const tall = h - 1;
  for (let row = 0; row < h; row += 3) {
    const u = 1 - row / tall;
    f.g.drawImage(body, 0, row, body.width, Math.min(3, h - row), Math.round(FX - body.width / 2 + (over + lean * u) * dir), Math.round(FY - body.height + 1 + row + legs.sink), body.width, Math.min(3, h - row));
  }
  leg(legs.front, false);
}
// All the way round, a little behind the point of it.
function whirl(f, k, dir, long, shine) {
  for (let i = 0; i < 46; i++) {
    const a = k * 6.283 - (i / 46) * 3.4;
    f.g.globalAlpha = 0.6 * (1 - i / 46);
    f.g.fillStyle = shine;
    const w = Math.ceil(3 * (1 - i / 46));
    f.g.fillRect(Math.round(FX + dir * Math.cos(a) * (long + 12)), Math.round(FY - 25 - Math.sin(a) * 13), w, w);
  }
  f.g.globalAlpha = 1;
}
// The air the blade has just been through.
function sweep(f, pose, act, long, shine) {
  const list = act.kind === "fly" ? HEAVY : act.kind === "rush" ? RUSH : act.kind === "strike" ? HEAVY : act.kind === "great" ? GREAT[act.n % 3] : CUTS[act.n % 3];
  const big = !/cut|rush/.test(act.kind);
  const g = f.g;
  // A thrust goes in a straight line, and so does the air round it.
  if (/answer|lunge/.test(act.kind) || (act.kind === "cut" && act.n % 3 === 2)) {
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = 0.7 - i * 0.18;
      f.line(-6, pose.hand[1] - 5 + i * 5, pose.hand[0] + long - 6 - i * 5, pose.hand[1] - 5 + i * 5, 1, shine);
    }
    g.globalAlpha = 1;
    return;
  }
  const from = /great|rush/.test(act.kind) ? list[0].blade : Math.max(list[0].blade, -2.6);
  const way = Math.sign(pose.blade - from) || 1;
  const length = Math.min(Math.abs(pose.blade - from), big ? 2.9 : 2.2);
  for (let i = 0; i < 40; i++) {
    const u = i / 40;
    const a = pose.blade - way * length * (1 - u);
    const thick = Math.round(u * (big ? 11 : 7));
    g.globalAlpha = 0.18 + u * 0.62;
    for (let r = 0; r < thick; r++)
      f.put(
        3 + Math.cos(a) * (long + 9 - r),
        -29 + Math.sin(a) * (long + 5 - r) * 0.92,
        2,
        shine,
      );
  }
  g.globalAlpha = 1;
}

// One fighter as one picture: body, both arms, what's in the hand, and the air.
// He's not a cardboard figure: his weight arrives a moment after he does.
function sway(p, dir) {
  const now = performance.now();
  const s = (p.weight ||= { x: p.x, at: now, v: 0, lean: 0, pull: 0, drop: 0, dip: 0 });
  const gap = (now - s.at) / 1000;
  if (gap <= 0) return s;
  // It has been a while: whatever happened in between isn't one great shove.
  if (gap > 0.2) return Object.assign(s, { x: p.x, at: now, v: 0, lean: 0, pull: 0, drop: 0, dip: 0 });
  const dt = gap;
  const v = Math.max(-260, Math.min(260, (p.x - s.x) / dt));
  s.pull += -(v - s.v) * 0.035;
  // In small steps of the same size, whatever the computer manages. In one big
  // step a slow frame overshoots, and he bounces up and down on the spot.
  const n = Math.ceil(dt * 240);
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.pull += (-(v - s.v) * 0.16 - s.lean * 190 - s.pull * 15) * h;
    s.lean = Math.max(-9, Math.min(9, s.lean + s.pull * h * 6));
    s.dip += (Math.abs(v - s.v) * 0.02 - s.drop * 200 - s.dip * 17) * h * 5;
    s.drop = Math.max(-2, Math.min(5, s.drop + s.dip * h));
  }
  Object.assign(s, { x: p.x, at: now, v });
  return s;
}
const ROUND = { 1: ["right", "up", "left", "down"], "-1": ["left", "up", "right", "down"] };
// The part of both arms that's past the edge of a table, to go on top of it.
function above(p, sheet, dir, from, at, edge) {
  p.over ||= canvas(W, H);
  const g = p.over.getContext("2d");
  g.clearRect(0, 0, W, H);
  const { arm } = sheet;
  const f = frame(g, FX, FY, dir, sheet.k);
  limb(f, { ...arm, upper: arm.shade, fore: arm.under, hand: arm.under }, [from[0] + 4, from[1]], [at[0] - 1, at[1] + 3]);
  limb(f, arm, from, at);
  g.clearRect(0, 0, W, Math.max(0, Math.floor(edge - p.y) + FY));
}
export function puppet(p, act, { sheet, dir = 1, step = 0, metal = null, long = 30, time = 0, white = 0, still = false, bear = null, walks = null, fine = null }) {
  p.canvas ||= canvas(W, H);
  const g = p.canvas.getContext("2d");
  g.clearRect(0, 0, W, H);
  const side = dir > 0 ? "right" : "left";
  const f = frame(g, FX, FY, dir, sheet.k);
  let lift = 0;
  if (act.kind === "roll" && !still) {
    // Down, over the shoulder, and up on the other side.
    const k = act.k;
    const tuck = dir > 0 ? sheet.sitRight : sheet.sitLeft;
    if (k < 0.14 || k > 0.88)
      warp(g, tuck, FX, FY, { lean: (k < 0.5 ? 6 : -2) * dir, squash: 4 });
    else {
      lift = Math.sin(((k - 0.14) / 0.74) * Math.PI) * 7;
      const turn = (Math.round(((k - 0.14) / 0.74) * 8) / 8) * Math.PI * 2;
      g.save();
      g.translate(FX, Math.round(FY - 22 - lift));
      g.rotate(turn * dir);
      g.drawImage(tuck, -tuck.width / 2, 22 - tuck.height);
      g.restore();
    }
  } else {
    let pose = still && act.kind !== "cheer" ? { ...poseOf({ kind: "idle" }) } : poseOf({ ...act, time: still ? 0 : time, going: Boolean(walks) || step > 0 });
    // In a fight his feet are his own (`walks`); in the street they are the
    // walking drawings (`fine`), with this in his hands meanwhile.
    const walk = walks !== null && !still ? tread(p, dir, walks) : null;
    if (walk?.w && !pose.legs) pose.legs = EVEN;
    if (fine) pose.legs = undefined;
    // One movement flows into the next: whatever he was doing is still in his
    // arms for the first few frames of what he does now.
    const now = performance.now();
    const was = p.held;
    const id = `${act.kind}${act.n ?? ""}`;
    if (!was || now - was.at > 220 || still) p.held = { id, from: pose, since: 0 };
    else if (was.id !== id) p.held = { id, from: was.pose, since: now };
    const k = p.held.since ? smooth((now - p.held.since) / 90) : 1;
    if (k < 1) pose = { ...pose, ...mixPose(p.held.from, pose, k) };
    Object.assign(p.held, { pose, at: now });
    // Once round on one heel, with the sword held out.
    const turn = /spin|away/.test(act.kind) && !still ? ROUND[dir][Math.min(3, Math.floor(clamp(act.k || 0) * 4))] : act.look || side;
    if (turn !== side) f.turn(turn);
    if (!still) {
      const w = sway(p, dir);
      pose.lean += w.lean * dir;
      pose.squash += Math.max(0, w.drop);
    }
    if (bear) {
      pose.lean += bear[0];
      pose.squash += bear[1];
    }
    // With the blade in the hand, it isn't on the back as well.
    const list = ((metal && sheet.drawn) || sheet.free)[turn];
    const body = fine ? list.fine[fine - 1] : list[pose.wide ? 1 : walk ? 0 : step];
    const low = pose.legs?.sink || 0;
    const at = [pose.hand[0] + pose.dx + pose.lean * 0.5, pose.hand[1] + pose.squash * 0.5 + low];
    const from = [-1 + pose.dx + pose.lean * 0.55, -34 + pose.squash * 0.6 + low];
    const { arm } = sheet;
    // A place in the world his hand belongs, however he happens to be standing.
    if (act.touch) {
      const [x, y, much] = act.touch;
      at[0] += ((x - p.x) * dir - at[0]) * much;
      at[1] += ((y - p.y) / f.k - at[1]) * much;
    }
    if (act.over) above(p, sheet, dir, from, at, act.over);
    if (pose.both)
      limb(f, { ...arm, upper: arm.shade, fore: arm.under, hand: arm.under }, [from[0] + 4, from[1]], [at[0] - 1, at[1] + 3]);
    if (pose.legs) stand(f, sheet, body, dir, pose, walk);
    else warp(g, body, FX + pose.dx * dir, FY, { lean: pose.lean * dir, squash: pose.squash });
    // The far hand, when it's busy with something of its own.
    if (pose.other || act.other) {
      pose.other ||= act.other;
      const to = [pose.other[0] + pose.dx + pose.lean * 0.4, pose.other[1] + pose.squash * 0.4 + low];
      const steel = /iron/.test(act.kind);
      const c = steel ? { ...arm, upper: "#22242e", shade: "#22242e", fore: "#7d8291", under: "#5b606e", hand: "#c4cad0" } : { ...arm, upper: arm.shade, fore: arm.under };
      const end = limb(f, c, [from[0] + 6, from[1] + 1], to);
      if (steel) f.put(end[0], end[1], 9, INK), f.put(end[0], end[1], 7, "#8d93a2"), f.put(end[0] + 1, end[1] - 1, 3, "#dfe6ee");
      if (act.kind === "pose" && act.far) act.far(g, FX + dir * end[0], FY + end[1] * f.k, dir), fist(f, c, end);
      // The same grey cloth. She has had it for years.
      if (act.kind === "wipe") f.put(end[0], end[1] - 1, 7, INK), f.put(end[0], end[1] - 1, 5, "#b9b4aa"), f.put(end[0] - 1, end[1] + 3, 3, "#918c84");
    }
    if (metal && act.kind !== "punch" && !act.bare) {
      const end = limb(f, arm, from, at, { hand: false });
      blade(f, end, pose.blade, pose.long || long, metal);
      fist(f, arm, end);
    } else {
      const own = !act.img && /touch/.test(act.kind) && act.own;
      const kept = own && tucked(own, act.way, act.k, "side");
      if (kept) OWNED[own](f, kept, 1, { view: "side" });
      const end = limb(f, arm, from, at, { hand: !act.img && (!own || Boolean(kept)) });
      if (own && !kept) {
        OWNED[own](f, end, 1, { ...act, view: "side" });
        fist(f, arm, end);
      }
      if (act.kind === "touch") extras(f, end, act, 1);
      // Something that tips, drips or steams draws itself, round his hand.
      if (act.paint) act.paint(g, FX + dir * end[0], FY + end[1] * f.k, dir), fist(f, arm, end);
      if (act.img) {
        // Held between his fingers from the moment he has it.
        const [w, h] = [act.img.width, act.img.height];
        const has = { give: act.k < 0.52, get: act.k > 0.5, put: act.k < 0.5 }[act.part];
        if (has ?? (act.kind === "pose" || (act.k > 0.3 && act.k < 0.92)))
          g.drawImage(act.img, Math.round(FX + dir * (end[0] + 2) - w / 2), Math.round(FY + end[1] * f.k - h + 3));
        fist(f, arm, end);
      }
    }
    if (white > 0) whiten(g, white);
    if (act.kind === "spin" && metal && !still) whirl(f, act.k, dir, long, metal[2]);
    if (metal && (pose.part === "go" || pose.part === "hold") && !still)
      sweep(f, { ...pose, hand: at }, act, long, metal[2]);
    if (act.kind === "strike" && pose.part === "back" && act.k > 0.3 && metal) {
      // A glint runs up the edge: now is the time to get out of the way.
      const s = f.along(...at, pose.blade);
      const r = 6 + ((act.k - 0.3) / 0.16) * (long - 8);
      for (const o of [-3, 0, 3]) s(r, o, 2, "#ffffff");
      s(r - 3, 0, 1, "#fff0c4");
      s(r + 3, 0, 1, "#fff0c4");
    }
  }
  return { img: p.canvas, x: p.x, y: p.y + H - FY - 1, z: p.y, shade: act.kind === "roll" ? 14 : 20, shadeY: p.y };
}

// Somebody on somebody's back: `on` is how far up they are, `sink` how far down
// he has gone for it. He's drawn first, and the one he carries in front of him,
// with their chin over the near shoulder and a leg either side.
export function piggyback(p, { who, on = 1, sink = 0, lean = 6 }, { dir = 1, fine = 0, time = 0, still = false }) {
  p.canvas ||= canvas(W, H);
  const g = p.canvas.getContext("2d");
  g.clearRect(0, 0, W, H);
  const side = dir > 0 ? "right" : "left";
  const { sheet } = p;
  const f = frame(g, FX, FY, dir, sheet.k);
  const walk = fine > 0;
  const bob = still ? 0 : walk ? Math.abs(Math.sin((fine / 24) * Math.PI * 2)) * 1.4 : Math.sin(time * 2) * 0.5;
  // Hers comes a moment later: she is being carried, not walking.
  const late = still ? 0 : walk ? Math.abs(Math.sin((fine / 24 - 0.12) * Math.PI * 2)) * 1.8 : Math.sin(time * 2 - 0.6) * 0.7;
  const body = sheet.free[side];
  if (sink > 0.5) stand(f, sheet, body[0], dir, { legs: { sink, front: 5 + sink * 0.3, back: -4 - sink * 0.75 }, lean });
  else warp(g, walk ? body.fine[fine] : body[0], FX, FY, { lean: lean * dir, squash: bob });
  const her = who.sheet;
  const h = frame(g, FX, FY, dir, 1);
  const e = smooth(on);
  // From standing behind him to sitting on his hips.
  const hip = [lerp(-19, -9, e), lerp(-17, -24, e) + sink * lerp(0.2, 0.95, e) + late];
  const top = her.trunk.side;
  const lx = lerp(5, 4, e);
  const x = FX + (hip[0] + 1) * dir - top.width / 2;
  const y = FY + hip[1] + TRUNK - top.height;
  for (let row = 0; row < top.height; row++) {
    const u = 1 - row / top.height;
    let slice = top;
    if (dir < 0) slice = who.turned ||= flip(top);
    g.drawImage(slice, 0, row, top.width, 1, Math.round(x + lx * u * dir), Math.round(y + row), top.width, 1);
  }
  const { mid, sole, toe } = her.leg;
  const knee = [lerp(-13, 5, e), hip[1] + lerp(8, 0, e)];
  const swing = still || !walk ? 0 : Math.sin((fine / 24) * Math.PI * 4 - 0.8) * 1.2;
  const foot = [lerp(-17, 5, e) + swing, lerp(-3, hip[1] + 14, e)];
  // The boot goes up to the knee, and hangs with its toes down.
  h.line(hip[0], hip[1], ...knee, 8, INK);
  h.line(...knee, ...foot, 7, INK);
  h.line(foot[0] - 1, foot[1] + 2, foot[0] + 5, foot[1] + 3, 5, INK);
  h.line(hip[0], hip[1], ...knee, 6, mid);
  h.line(knee[0], knee[1] + 4, ...foot, 5, toe);
  h.line(foot[0] - 1, foot[1] + 2, foot[0] + 4, foot[1] + 3, 3, toe);
  h.line(foot[0] - 1, foot[1] + 3.6, foot[0] + 4, foot[1] + 4.4, 1, sole);
  h.line(knee[0] - 2, knee[1] + 4, foot[0] - 2, foot[1], 1, sole);
  // His hand under her knee, hers across his chest.
  const from = [-1 + lean * 0.55, -34 + sink + bob * 0.6];
  const hold = [lerp(-6, knee[0] - 6, e), lerp(-20 + sink, knee[1] + 5, e)];
  limb(f, sheet.arm, from, [hold[0], hold[1] / sheet.k]);
  const shoulder = [hip[0] + 3 + lx * 0.5, hip[1] - 13];
  limb(h, her.arm, shoulder, [lerp(-6, 7, e), lerp(-30, -31, e) + sink + late * 0.6]);
  return { img: p.canvas, x: p.x, y: p.y + H - FY - 1, z: p.y, shade: 24, shadeY: p.y };
}

// The same hands seen from the front and from behind.
// What a gesture itself adds: a coin in the air, flour, a box by the ear.
const extras = (f, [x, y], { way, k = 0 }, s) => {
  if (way === "flip" && k > 0.16) {
    const u = Math.max(0, Math.min(1, (k - 0.34) / 0.4));
    const at = y - 5 - Math.sin(u * Math.PI) * 24;
    const thin = Math.floor(k * 34) % 2 && u > 0 && u < 1;
    f.put(x, at, thin ? 2 : 4, INK);
    f.put(x, at, thin ? 1 : 3, "#ecd08a");
  }
  if (way === "dust" && k > 0.2 && k < 0.95)
    for (let i = 0; i < 7; i++) {
      const u = (k * 3 + i / 7) % 1;
      f.put(x + s * (i - 2) * 2.2 * u, y - 2 + u * u * 13 - (i % 3), u < 0.5 ? 2 : 1, "#efe7d6");
    }
  if (way === "rattle" && k > 0.16 && k < 0.88) {
    f.put(x, y - 3, 12, INK);
    f.put(x, y - 3, 10, "#c98a4b");
    for (let i = -4; i <= 4; i++) f.put(x + i, y - 7, 1, "#e6b06c"), f.put(x, y - 3 + i, 2, "#8f5f34");
  }
};
// The first row with anybody in it.
const crowns = new WeakMap();
const crown = (img) => {
  if (!crowns.has(img)) {
    const d = img.getContext("2d").getImageData(0, 0, img.width, img.height).data;
    let i = 3;
    while (i < d.length && !d[i]) i += 4;
    crowns.set(img, Math.floor(i / 4 / img.width));
  }
  return crowns.get(img);
};
// Something without buttons, going on over the head: shaken open, held up,
// pulled down, and the head comes out of the top of it. Backwards, it comes off.
export function donning(p, { k, coat, sheet: worn }, { sheet, colors }) {
  p.canvas ||= canvas(W, H);
  const g = p.canvas.getContext("2d");
  g.clearRect(0, 0, W, H);
  const f = frame(g, FX, FY, 1, sheet.k);
  const [dark, base, light, edge] = colors;
  // Hanging by itself: both arms are his own again.
  if (k > 0.94) {
    warp(g, worn.down[0], FX, FY);
    return { img: p.canvas, x: p.x, y: p.y + H - FY - 1, z: p.y, shade: 20, shadeY: p.y };
  }
  const body = sheet.free.down[0];
  const on = worn.free.down[0];
  const head = -body.height + 1 + crown(body);
  const neck = -body.height + 1 + sheet.chin;
  const hem = Math.min(-9, neck + 23);
  const [open, lift, fall] = [smooth(k / 0.24), smooth((k - 0.2) / 0.28), smooth((k - 0.5) / 0.36)];
  const rest = smooth((k - 0.86) / 0.14);
  const bob = k > 0.86 ? 0 : Math.sin(lift * Math.PI) * -1.5;
  // Where the cloth begins and ends, from the ground up.
  const top = lerp(lerp(neck + 1, head - 7, lift), neck, fall);
  const low = lerp(lerp(neck + 8 + open * 15, head + 17, lift), hem, fall);
  warp(g, body, FX, FY, { squash: bob });
  if (fall > 0) {
    // From the neck down it is the drawing he will be walking about in.
    const a = Math.round(H - (H - FY) - on.height + 1);
    const from = Math.round(FY + Math.max(neck, top));
    const to = Math.round(FY + low);
    if (to > from) g.drawImage(on, 0, from - a, on.width, to - from + 1, Math.round(FX - on.width / 2), from, on.width, to - from + 1);
  }
  const until = fall > 0 ? Math.min(low, neck + 2) : low;
  const wide = (u) => lerp(lerp(7, 10, open), lerp(9, 13, fall), u) - (lift > 0 && fall < 1 ? Math.max(0, 0.22 - u) * 22 : 0);
  for (let y = Math.round(top); y <= Math.round(until); y++) {
    const u = (y - top) / Math.max(1, low - top);
    const w = Math.round(wide(u));
    const sway = Math.round(Math.sin(k * 26 + u * 3) * (1 - fall) * 1.6 * u);
    const end = y === Math.round(low);
    f.g.fillStyle = INK;
    g.fillRect(FX - w - 1 + sway, FY + y, w * 2 + 2, 1);
    for (let x = -w; x < w; x++) {
      const s = (x + w) / (w * 2);
      g.fillStyle = end ? dark : y >= Math.round(low) - 1 ? edge : (x + 40) % 6 === 0 && u > 0.2 ? dark : s < 0.3 ? light : s > 0.78 ? dark : base;
      g.fillRect(FX + x + sway, FY + y, 1, 1);
    }
  }
  if (until > top) {
    const w = Math.round(wide(0));
    g.fillStyle = INK;
    g.fillRect(FX - w, FY + Math.round(top) - 1, w * 2, 1);
  }
  // Both hands are on it until it hangs by itself.
  if (rest < 1) {
    const { arm } = sheet;
    const sleeve = fall > 0.25 ? worn.arm : arm;
    for (const s of [-1, 1]) {
      const at = [s * lerp(lerp(8, 10, lift), 11, fall), lerp(lerp(neck + 2, head - 4, lift), lerp(neck + 8, hem - 1, rest), fall)];
      limb(f, sleeve, [s * 8, neck + 5], [at[0], at[1] / (sheet.k || 1)], { side: s });
    }
  }
  return { img: p.canvas, x: p.x, y: p.y + H - FY - 1, z: p.y, shade: 20, shadeY: p.y };
}
// The back of him without either arm, for when both are busy in front. His right
// one is already off, so whatever the left side has that the right hasn't is it.
const bare = new WeakMap();
function armless(img, chin) {
  if (bare.has(img)) return bare.get(img);
  const { width: w, height: h } = img;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const im = g.getImageData(0, 0, w, h);
  for (let y = chin + 2; y < h - 12; y++)
    for (let x = 0; x < w / 2; x++) if (!im.data[(y * w + w - 1 - x) * 4 + 3]) im.data[(y * w + x) * 4 + 3] = 0;
  g.putImageData(im, 0, 0);
  bare.set(img, c);
  return c;
}
export function facing(p, act, { sheet, back, body, still = false, bear = [0, 0] }) {
  p.canvas ||= canvas(W, H);
  const g = p.canvas.getContext("2d");
  g.clearRect(0, 0, W, H);
  const f = frame(g, FX, FY, 1, sheet.k);
  const face = back ? "up" : "down";
  const pose =
    act.kind === "pose"
      ? { hand: (back ? act.back : act.front) || [back ? 9 : -9, -20], squash: act.squash || 0 }
      : act.kind === "idle"
      ? idling(act.way, act.k)
      : act.kind === "take"
        ? taking(act.k, back)
        : gesture(act.way, act.k, face);
  if (still) pose.squash = 0;
  // On top of how they stand anyway.
  pose.squash += bear[1];
  const over = bear[0] * 0.55;
  const from = [(back ? 8 : -8) + over, -34 + pose.squash * 0.6];
  const at = [pose.hand[0] + over, pose.hand[1] + pose.squash * 0.6];
  const view = back ? "back" : "front";
  const kept = act.own && !act.img && tucked(act.own, act.way, act.k, view);
  const arm = () => {
    if (kept) OWNED[act.own](f, kept, back ? 1 : -1, { view });
    const end = limb(f, sheet.arm, from, at, { hand: !act.img && (!act.own || Boolean(kept)), side: back ? 1 : -1 });
    if (act.own && !act.img && !kept) {
      OWNED[act.own](f, end, back ? 1 : -1, { ...act, view });
      fist(f, sheet.arm, end);
    }
    extras(f, end, act, back ? 1 : -1);
    if (act.paint) act.paint(g, FX + end[0], FY + end[1] * f.k, 1, view), fist(f, sheet.arm, end);
    if (pose.item === "phone" && pose.held) {
      f.put(end[0] + 1, end[1] - 4, 7, INK);
      f.put(end[0] + 1, end[1] - 4, 5, "#9fd0e8");
      f.put(end[0] + 1, end[1] - 5, 2, "#e8f6ff");
    } else if (pose.item === "fist" && pose.held) {
      // The hand that isn't his own, opened and shut again.
      const w = Math.sin(act.k * 20) > 0 ? 5 : 7;
      f.put(end[0], end[1], w + 2, INK);
      f.put(end[0], end[1], w, "#aeb4be");
      f.put(end[0] - 1, end[1] - 1, 2, "#dfe6ee");
    } else if (pose.item === "watch" && pose.held) f.put(end[0] - 3, end[1] + 1, 3, "#c4a05a");
    if (!act.img) return;
    if (act.k > 0.3 && act.k < 0.92)
      g.drawImage(act.img, Math.round(FX + end[0] - act.img.width / 2), Math.round(FY + end[1] * f.k - act.img.height + 3));
    fist(f, sheet.arm, end);
  };
  // From behind, the arm is on the far side of him.
  if (back) arm();
  const both = back && act.kind === "pose" && act.left;
  if (both) {
    limb(f, sheet.arm, [-8 + over, from[1]], [both[0] + over, both[1] + pose.squash * 0.6], { side: -1 });
    body = armless(body, sheet.chin);
  }
  warp(g, body, FX, FY, { lean: bear[0], squash: pose.squash });
  if (!back) arm();
  return { img: p.canvas, x: p.x, y: p.y + H - FY - 1, z: p.y, shade: 20, shadeY: p.y };
}
const taking = (k, back) => {
  const p = poseOf({ kind: "take", k });
  const s = back ? 1 : -1;
  return { hand: [s * (9 - Math.max(0, p.hand[0]) * 0.4), p.hand[1]], squash: p.squash };
};

// ----------------------------------------------------------------- the impact
// Sparks, dust, a ring in the leaves and a crack in the ground.
export const impact = (list, x, y, size = 1, color = "#ffe3a6") =>
  list.push({ x, y, size, color, age: 0, life: 0.16 + size * 0.1, seed: Math.random() * 6 });
export const slash = (list, x, y, { angle = 0.9, dir = 1, long = 30, wide = 3, color = "#dfeaff" } = {}) =>
  list.push({ kind: "slash", x, y, angle, dir, long, wide, color, age: 0, life: 0.2 });
export function dust(list, x, y, n = 5) {
  for (let i = 0; i < n; i++)
    list.push({ kind: "dust", x: x + (Math.random() - 0.5) * 16, y, age: -Math.random() * 0.05, life: 0.4, vx: (Math.random() - 0.5) * 50, vy: -8 - Math.random() * 14 });
}
// What comes off somebody when they're hit. Everything in it falls, bounces once
// and lies there for a moment.
const BITS = {
  coin: { colors: ["#c98c4c", "#8a5a34", "#e7c27a"], w: 2, fall: 420, life: 1.5 },
  paper: { colors: ["#e3dac7", "#c4baa6", "#a8352a"], w: 3, fall: 70, life: 1.9, flutter: 26 },
  glass: { colors: ["#c9ead8", "#6d9484", "#f2fff6"], w: 2, fall: 460, life: 1.4 },
  ice: { colors: ["#dff1ff", "#8fb4d8", "#bfe6ff"], w: 3, fall: 400, life: 1.2 },
  soil: { colors: ["#3b2f35", "#5e4c4c", "#241c22"], w: 3, fall: 440, life: 1.1 },
  mist: { colors: ["#cfc9d6", "#8f8a9c"], w: 5, fall: -34, life: 1.1, flutter: 14 },
  spark: { colors: ["#fff3c4", "#ffb454", "#ff7a3c"], w: 1, fall: 300, life: 0.45 },
};
export function scatter(list, kind, x, y, up = 24, n = 9, dir = 0, force = 1) {
  const bit = BITS[kind];
  for (let i = 0; i < n; i++)
    list.push({
      kind: "bit", bit, x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 7,
      h: up * (0.5 + Math.random() * 0.8), vh: (60 + Math.random() * 130) * force * (bit.flutter ? 0.45 : 1),
      vx: (dir * 90 + (Math.random() - 0.5) * 150) * force, vy: (Math.random() - 0.5) * 50 * force,
      color: bit.colors[i % bit.colors.length], w: bit.w + (i % 3 === 0 ? 1 : 0), seed: Math.random() * 6,
      age: 0, life: bit.life * (0.7 + Math.random() * 0.6),
    });
}
const fly = (q, dt) => {
  const { fall, flutter } = q.bit;
  q.x += (q.vx + (flutter ? Math.sin(q.age * 7 + q.seed) * flutter : 0)) * dt;
  q.y += q.vy * dt;
  q.vh -= fall * dt;
  if (flutter) q.vx *= 1 - Math.min(1, dt * 2.4), q.vh = Math.max(q.vh, -38);
  q.h += q.vh * dt;
  if (q.h > 0) return;
  // Down, one small hop, and still.
  Object.assign(q, { h: 0, vh: !flutter && q.vh < -70 ? -q.vh * 0.36 : 0, vx: q.vx * (flutter ? 0 : 0.45), vy: q.vy * 0.4 });
};
export const crack = (list, x, y) => list.push({ kind: "crack", x, y, age: 0, life: 0.9 });
export const age = (list, dt) => list.filter((q) => (q.kind === "bit" && fly(q, dt), (q.age += dt) < q.life)).slice(-260);
export function drawImpacts(g, list, ox, oy) {
  const dot = (x, y, w, color) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x - ox - w / 2), Math.round(y - oy - w / 2), w, w);
  };
  for (const q of list) {
    if (q.age < 0) continue;
    const k = q.age / q.life;
    if (q.kind === "slash") {
      // Where the edge has been: one bright line right through it.
      const [c, s] = [Math.cos(q.angle) * q.dir, Math.sin(q.angle)];
      const [from, to] = [-1 + 1.6 * quick(clamp((k - 0.25) / 0.75)), -1 + 2 * quick(Math.min(1, k * 3))];
      g.globalAlpha = 1 - k * k;
      for (let u = from; u < to; u += 1.4 / q.long) dot(q.x + c * u * q.long, q.y + s * u * q.long, Math.max(1, Math.round((1 - u * u) * q.wide)), Math.abs(u) < 0.6 ? "#ffffff" : q.color);
    } else if (q.kind === "ring") {
      g.globalAlpha = 0.7 * (1 - k);
      for (let i = 0; i < 70; i++) {
        const a = (i / 70) * 6.283;
        dot(q.x + Math.cos(a) * 110 * quick(k), q.y + Math.sin(a) * 64 * quick(k), 2, "#fff0c4");
      }
    } else if (q.kind === "dust") {
      g.globalAlpha = 0.5 * (1 - k);
      dot(q.x + q.vx * q.age, q.y + q.vy * q.age, 2 + Math.round(k * 4), "#b7a98c");
    } else if (q.kind === "bit") {
      g.globalAlpha = Math.min(1, (1 - k) * 2.4) * (q.bit.w > 4 ? 0.4 : 1);
      // Turning over as it falls.
      const thin = q.h > 0 && Math.sin(q.age * 13 + q.seed) > 0.3;
      g.fillStyle = q.color;
      g.fillRect(Math.round(q.x - ox), Math.round(q.y - q.h - oy), q.w, thin ? 1 : q.w);
    } else if (q.kind === "crack") {
      g.globalAlpha = 0.8 * (1 - k);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283 + 0.4;
        for (let r = 3; r < 20; r += 2)
          dot(q.x + Math.cos(a + (r % 3) * 0.09) * r * 1.4, q.y + Math.sin(a) * r * 0.7, 2, "#17121b");
      }
      g.globalAlpha = 0.5 * (1 - k);
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283;
        const r = 12 + quick(k * 1.6) * 44;
        dot(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.55, 2, "#d8c9a8");
      }
    } else {
      const out = quick(k);
      g.globalAlpha = 1 - k * 0.8;
      for (let i = 0; i < 8; i++) {
        const a = q.seed + (i / 8) * 6.283;
        const far = (i % 2 ? 13 : 22) * q.size;
        for (let r = far * out * 0.55; r < 4 + far * out; r += 1.5)
          dot(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, i % 2 ? 1 : 2, i % 2 ? q.color : "#fffaf0");
      }
      if (k < 0.35) dot(q.x, q.y, Math.round(9 * q.size * (1 - k)), "#fffaf0");
    }
  }
  g.globalAlpha = 1;
}

// Somebody's own piece of paper to be drawn on.
export function stage(p) {
  p.canvas ||= canvas(W, H);
  return { g: p.canvas.getContext("2d"), FX, FY, W, H };
}
