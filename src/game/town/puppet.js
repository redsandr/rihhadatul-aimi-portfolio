// Bodies in a fight. Every blow is wind-up, contact and recovery, and whoever
// is hit bends the way the blow was going.
import { canvas, INK } from "./brush.js";
import { gesture, idling } from "./gesture.js";
import { arc, fist, frame, limb } from "./hands.js";

const W = 200;
const H = 150;
const FX = W / 2;
const FY = 120;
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
// Anything that isn't a person: hounds, and the rider.
export function creature(p, img, o = {}) {
  const [w, h] = [img.width + 44, img.height + 26];
  if (p.canvas?.width !== w) p.canvas = canvas(w, h);
  const g = p.canvas.getContext("2d");
  g.clearRect(0, 0, w, h);
  warp(g, img, w / 2, h - 1, o);
  if (o.white > 0) whiten(g, o.white);
  return p.canvas;
}

// ------------------------------------------------------------------ the poses
// hand and blade are given facing right; blade is an angle, 0 is straight ahead.
const GUARD = { hand: [7, -26], blade: -0.95, lean: 1, squash: 1, dx: 0 };
const mixPose = (a, b, k) => ({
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
    { hand: [-5, -42], blade: -2.5, lean: -4, squash: 1, dx: -2 },
    { hand: [12, -21], blade: 0.95, lean: 7, squash: 3, dx: 8 },
  ],
  // Back up the way it came
  [
    { hand: [1, -19], blade: 2.35, lean: 3, squash: 4, dx: 1 },
    { hand: [9, -42], blade: -1.35, lean: 3, squash: -1, dx: 9 },
  ],
  // All of him behind the point
  [
    { hand: [-6, -29], blade: 0.05, lean: -5, squash: 3, dx: -4 },
    { hand: [15, -31], blade: 0, lean: 9, squash: 3, dx: 15 },
  ],
];
const HEAVY = [
  { hand: [-5, -47], blade: -2.75, lean: -7, squash: 5, dx: -5 },
  { hand: [13, -15], blade: 0.8, lean: 11, squash: 6, dx: 16 },
];
const PUNCH = [
  { hand: [-3, -30], blade: 0, lean: -4, squash: 2, dx: -2 },
  { hand: [16, -34], blade: 0, lean: 8, squash: 2, dx: 9 },
];
// Wind up, go, hold it for a breath, and come back to guard.
function blow([back, out], k, [a, b, c]) {
  if (k < a) return { ...mixPose(GUARD, back, smooth(k / a)), part: "back" };
  if (k < b) return { ...mixPose(back, out, quick((k - a) / (b - a))), part: "go" };
  if (k < c) return { ...out, part: "hold" };
  return { ...mixPose(out, GUARD, smooth((k - c) / (1 - c))), part: "home" };
}
export function poseOf({ kind, k = 0, n = 0, time = 0, way = "touch", face }) {
  if (kind === "cut") return { ...blow(CUTS[n % 3], k, [0.2, 0.46, 0.66]), wide: k > 0.2 && k < 0.85 };
  if (kind === "punch") return { ...blow(PUNCH, k, [0.24, 0.42, 0.6]), wide: k > 0.24 && k < 0.85 };
  if (kind === "strike") return { ...blow(HEAVY, k, [0.46, 0.55, 0.78]), wide: true, both: true };
  if (kind === "hurt") {
    const back = 1 - smooth(k);
    return { hand: [3, -20], blade: 0.7, lean: -9 * back, squash: 3 * back, dx: -3 * back, wide: k < 0.6 };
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
  return { ...GUARD, hand: [7, -26 + breath * 0.5], squash: 1 + (n ? 2 : 0) + breath * 0.5, lean: n ? 3 : 1 };
}

function blade(f, at, a, long, [edge, mid, shine, grip, guard]) {
  const s = f.along(...at, a);
  for (let r = -6; r < 5; r++) s(r, 0, 4, INK);
  for (let r = 4; r < long; r++) s(r, 0, r > long - 4 ? 3 : 5, INK);
  for (let r = -5; r < 4; r++) s(r, 0, 2, grip);
  if (guard) {
    s(-6, 0, 3, guard);
    for (let o = -5; o <= 5; o++) s(4, o, 4, INK);
    for (let o = -4; o <= 4; o++) s(4, o, 2, guard);
  }
  for (let r = 6; r < long - 1; r++) s(r, 0, r > long - 4 ? 1 : 3, edge);
  for (let r = 6; r < long - 2; r++) s(r, -0.8, 1, r % 9 ? mid : shine);
}
// The air the blade has just been through.
function sweep(f, pose, act, long, shine) {
  const list = act.kind === "strike" ? HEAVY : CUTS[act.n % 3];
  const g = f.g;
  if (act.kind === "cut" && act.n % 3 === 2) {
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = 0.7 - i * 0.18;
      f.line(-6, pose.hand[1] - 5 + i * 5, pose.hand[0] + long - 6 - i * 5, pose.hand[1] - 5 + i * 5, 1, shine);
    }
    g.globalAlpha = 1;
    return;
  }
  const from = Math.max(list[0].blade, -2.6);
  const way = Math.sign(pose.blade - from) || 1;
  const length = Math.min(Math.abs(pose.blade - from), act.kind === "strike" ? 2.9 : 2.2);
  for (let i = 0; i < 40; i++) {
    const u = i / 40;
    const a = pose.blade - way * length * (1 - u);
    const thick = Math.round(u * (act.kind === "strike" ? 11 : 7));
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
export function puppet(p, act, { sheet, dir = 1, step = 0, metal = null, long = 30, time = 0, white = 0, still = false }) {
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
    let pose = still && act.kind !== "cheer" ? { ...poseOf({ kind: "idle" }) } : poseOf({ ...act, time: still ? 0 : time });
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
    const body = sheet.free[side][pose.wide ? 1 : step];
    const at = [pose.hand[0] + pose.dx + pose.lean * 0.5, pose.hand[1] + pose.squash * 0.5];
    const from = [-1 + pose.dx + pose.lean * 0.55, -34 + pose.squash * 0.6];
    const { arm } = sheet;
    if (pose.both)
      limb(f, { ...arm, upper: arm.shade, fore: arm.under, hand: arm.under }, [from[0] + 4, from[1]], [at[0] - 1, at[1] + 3]);
    warp(g, body, FX + pose.dx * dir, FY, { lean: pose.lean * dir, squash: pose.squash });
    if (metal && act.kind !== "punch") {
      const end = limb(f, arm, from, at, { hand: false });
      blade(f, end, pose.blade, long, metal);
      fist(f, arm, end);
    } else {
      const end = limb(f, arm, from, at, { hand: !act.img });
      if (act.img) {
        // Held between his fingers from the moment he has it.
        const [w, h] = [act.img.width, act.img.height];
        if (act.k > 0.3 && act.k < 0.92)
          g.drawImage(act.img, Math.round(FX + dir * (end[0] + 2) - w / 2), Math.round(FY + end[1] * f.k - h + 3));
        fist(f, arm, end);
      }
    }
    if (white > 0) whiten(g, white);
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

// The same hands seen from the front and from behind.
export function facing(p, act, { sheet, back, body, still = false }) {
  p.canvas ||= canvas(W, H);
  const g = p.canvas.getContext("2d");
  g.clearRect(0, 0, W, H);
  const f = frame(g, FX, FY, 1, sheet.k);
  const face = back ? "up" : "down";
  const pose =
    act.kind === "idle"
      ? idling(act.way, act.k)
      : act.kind === "take"
        ? taking(act.k, back)
        : gesture(act.way, act.k, face);
  if (still) pose.squash = 0;
  const from = [back ? 8 : -8, -34 + pose.squash * 0.6];
  const at = [pose.hand[0], pose.hand[1] + pose.squash * 0.6];
  const arm = () => {
    const end = limb(f, sheet.arm, from, at, { hand: !act.img, side: back ? 1 : -1 });
    if (pose.item === "phone" && pose.held) {
      f.put(end[0] + 1, end[1] - 4, 7, INK);
      f.put(end[0] + 1, end[1] - 4, 5, "#9fd0e8");
      f.put(end[0] + 1, end[1] - 5, 2, "#e8f6ff");
    } else if (pose.item === "watch" && pose.held) f.put(end[0] - 3, end[1] + 1, 3, "#c4a05a");
    if (!act.img) return;
    if (act.k > 0.3 && act.k < 0.92)
      g.drawImage(act.img, Math.round(FX + end[0] - act.img.width / 2), Math.round(FY + end[1] * f.k - act.img.height + 3));
    fist(f, sheet.arm, end);
  };
  // From behind, the arm is on the far side of him.
  if (back) arm();
  warp(g, body, FX, FY, { squash: pose.squash });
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
export function dust(list, x, y, n = 5) {
  for (let i = 0; i < n; i++)
    list.push({ kind: "dust", x: x + (Math.random() - 0.5) * 16, y, age: -Math.random() * 0.05, life: 0.4, vx: (Math.random() - 0.5) * 50, vy: -8 - Math.random() * 14 });
}
export const crack = (list, x, y) => list.push({ kind: "crack", x, y, age: 0, life: 0.9 });
export const age = (list, dt) => list.filter((q) => (q.age += dt) < q.life);
export function drawImpacts(g, list, ox, oy) {
  const dot = (x, y, w, color) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x - ox - w / 2), Math.round(y - oy - w / 2), w, w);
  };
  for (const q of list) {
    if (q.age < 0) continue;
    const k = q.age / q.life;
    if (q.kind === "dust") {
      g.globalAlpha = 0.5 * (1 - k);
      dot(q.x + q.vx * q.age, q.y + q.vy * q.age, 2 + Math.round(k * 4), "#b7a98c");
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
