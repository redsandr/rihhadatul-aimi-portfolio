// The right arm, when it has something to do. The body is drawn without it, and
// this one has a shoulder, an elbow and a hand, so it can hold a skewer, lift a
// cup or swing a sword without anybody growing a third arm.
import { INK } from "./brush.js";

const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
// As long as the arms on the bodies, so a hand at rest hangs where it's drawn.
const UPPER = 7.3;
const FORE = 7.7;

// Everything here is measured from the feet, facing right. `at` puts it on the
// picture, mirrored for somebody facing left.
// `k` brings heights down for somebody with lower shoulders.
export const frame = (g, x, y, way = 1, k = 1) => {
  let dir = way;
  const put = (dx, dy, w, color) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x + dir * dx - w / 2), Math.round(y + dy * k - w / 2), w, w);
  };
  // Along a stick that starts at (hx, hy) and points along the angle a.
  const along = (hx, hy, a) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return (r, off, w, color) =>
      put(hx + c * r - s * off, hy + s * r + c * off, w, color);
  };
  const line = (ax, ay, bx, by, w, color) => {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.4));
    for (let i = 0; i <= n; i++)
      put(lerp(ax, bx, i / n), lerp(ay, by, i / n), w, color);
  };
  // Turning on the spot: what was in front of him is now on the other side.
  const turn = (face) => (dir = face === "left" ? -1 : face === "right" ? 1 : dir * 0.35);
  return { g, k, put, along, line, turn };
};
// From one place to another round the shoulder, because an arm swings. In a
// straight line the hand would pass through his own neck.
export function arc(a, b, k, [sx, sy] = [-1, -34]) {
  const [pa, pb] = [a, b].map(([x, y]) => [Math.atan2(y - sy, x - sx), Math.hypot(x - sx, y - sy)]);
  const [turn, r] = [lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k)];
  return [sx + Math.cos(turn) * r, sy + Math.sin(turn) * r];
}
// Two bones from the shoulder to the hand. From the side it only ever folds
// forwards. From the front or behind (`out` is which way is away from the body)
// it hangs down and a little out.
export function elbow([sx, sy], [hx, hy], side = 0) {
  const dx = hx - sx;
  const dy = hy - sy;
  const d = Math.max(3, Math.min(UPPER + FORE - 0.2, Math.hypot(dx, dy)));
  const n = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / n, dy / n];
  const along = (UPPER ** 2 - FORE ** 2 + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, UPPER ** 2 - along ** 2));
  const [ox, oy] = side ? [side * 0.5 * out, 0.8 * out] : [-uy * out, ux * out];
  return {
    at: [sx + ux * along + ox, sy + uy * along + oy],
    hand: [sx + ux * d, sy + uy * d],
  };
}
export function limb(f, arm, from, to, { hand = true, side = 0 } = {}) {
  const { at, hand: end } = elbow(from, to, side);
  f.line(...from, ...at, 6, INK);
  f.line(...at, ...end, 5, INK);
  f.line(...from, ...at, 4, arm.upper);
  f.line(from[0] - 1.5, from[1] + 1, at[0] - 1.5, at[1], 1, arm.shade);
  f.line(...at, ...end, 3, arm.fore);
  f.line(at[0], at[1] + 1, end[0], end[1] + 1, 1, arm.under);
  if (arm.rolled) f.put(...at, 4, arm.cuff);
  if (arm.wing) wing(f, arm.wing, from, at, end);
  if (hand) fist(f, arm, end);
  return end;
}
// Cloth without a sleeve of its own lies over the arm. With the arm down it
// follows it; with the arm out it hangs from it, and more so near the body.
function wing(f, { colors: [dark, base, light, edge], reach, hang }, from, at, end) {
  const [a, b] = [Math.hypot(at[0] - from[0], at[1] - from[1]), Math.hypot(end[0] - at[0], end[1] - at[1])];
  const n = Math.max(1, Math.round((a + b) * reach));
  const out = Math.min(1, Math.abs((a + b) * reach > a ? end[0] - from[0] : at[0] - from[0]) / 15);
  const bits = [];
  for (let i = 0; i <= n; i++) {
    const s = i > a ? (i - a) / (b || 1) : i / (a || 1);
    const [p, q] = i > a ? [at, end] : [from, at];
    const u = i / n;
    bits.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s, 3 + out * hang * (1 - u * 0.45), u, i]);
  }
  for (const [x, y, low, u] of bits) if (u > 0.12) f.line(x, y - 2, x, y + low, 5, INK);
  for (const [x, y, low] of bits) f.line(x, y - 2, x, y + low, 3, base);
  for (const [x, y, low, u, i] of bits) {
    f.line(x, y - 3, x, y - 1, 1, light);
    if (i % 4 === 2 && low > 6) f.line(x, y + 1, x, y + low, 1, dark);
    f.put(x, y + low + 1, 1, u > 0.12 ? edge : base);
  }
  const [x, y, low] = bits[n];
  f.line(x, y - 2, x, y + low, 1, dark);
}
export function fist(f, arm, [x, y]) {
  f.put(x, y, 6, INK);
  f.put(x, y, 4, arm.hand);
}

// ------------------------------------------------------------ eating, drinking
// Seconds: when the hand starts up, arrives, leaves the mouth, and is down.
const TIMES = {
  sate: { up: 2, at: 2.45, off: 3.05, down: 3.5, end: 5.4, chew: 1.7 },
  bread: { up: 2.2, at: 2.65, off: 3.15, down: 3.6, end: 5.8, chew: 1.9 },
  lentils: { up: 1.5, at: 2.05, off: 2.6, down: 3.1, end: 4.4, chew: 1.5 },
  cup: { up: 2.6, at: 3.15, off: 4.25, down: 4.75, end: 6.6, chew: 0 },
  smoke: { up: 2.8, at: 3.25, off: 4.3, down: 4.75, end: 7, chew: 0 },
};
const PIECES = 4;
const FOOD = /^(sate|bread|lentils)$/;
export function meal(p) {
  const T = TIMES[p.eat] || TIMES.cup;
  const c = p.bite || 0;
  const lift =
    c < T.at
      ? smooth((c - T.up) / (T.at - T.up))
      : 1 - smooth((c - T.off) / (T.down - T.off));
  const there = c >= T.at && c < T.off;
  const k = (c - T.at) / (T.off - T.at);
  const food = FOOD.test(p.eat);
  return {
    lift,
    there,
    k,
    // Mouth open to meet it, then chewing with small, even movements.
    open: food && ((c > T.at - 0.16 && c < T.at + 0.14) ||
      (c > T.off && c < T.off + T.chew && Math.floor(c * 6) % 2 === 0)),
    shut: (!food && there) || (food && c > T.at + 0.2 && c < T.off),
  };
}
// Moves the clock on. Returns "bite", "sip" or "smoke" at the right moment.
export function chew(p, dt) {
  const T = TIMES[p.eat] || TIMES.cup;
  p.bite ??= Math.random() * T.up;
  const was = p.bite;
  p.bite += dt;
  const hit = (t) => was < t && p.bite >= t;
  if (p.bite >= T.end) {
    p.bite = 0;
    // An empty stick goes down and a full one comes up.
    if (p.eat === "sate" && (p.eaten || 0) % (PIECES + 1) === PIECES) p.eaten++;
  }
  if (hit(T.at + 0.12)) {
    if (FOOD.test(p.eat)) {
      p.eaten = (p.eaten || 0) + 1;
      return "bite";
    }
    if (p.eat === "cup") return "sip";
  }
  if (p.eat === "smoke" && hit(T.down)) return "smoke";
  if (p.eat === "cup" && hit(T.end - 0.7)) return "steam";
  return null;
}

const DRAW = {
  sate(f, at, a, p) {
    const s = f.along(...at, a);
    const left = PIECES - ((p.eaten || 0) % (PIECES + 1));
    for (let r = -3; r < 17; r++) s(r, 0, 1, "#e7d8b8");
    for (let i = 0; i < left; i++) {
      const r = 4 + i * 3.4;
      s(r, 0, 5, INK);
      s(r + 1.4, 0, 5, INK);
    }
    for (let i = 0; i < left; i++) {
      const r = 4 + i * 3.4;
      const c = i % 2 ? "#8f4e2c" : "#7a3f24";
      s(r, 0, 3, c);
      s(r + 1, 0, 3, c);
      s(r + 0.5, -1, 1, "#d08a4a");
      s(r + 1, 1, 1, "#4a2418");
    }
  },
  bread(f, at, a, p) {
    const s = f.along(...at, a);
    const n = 9 - ((p.eaten || 0) % 3) * 2.4;
    for (let r = 1; r < n; r++) s(r, 0, 7, INK);
    for (let r = 1; r < n; r++) s(r, 0, 5, "#c98a4b");
    for (let r = 1; r < n; r++) s(r, -2, 1, "#e6b06c");
    // The torn end is soft and pale.
    s(n - 1, 0, 3, "#f0d9ae");
    s(n - 1, 1.6, 1, "#f0d9ae");
  },
  // One wooden spoon. Full on the way up, empty on the way down.
  lentils(f, at, a, p) {
    const s = f.along(...at, a);
    for (let r = -3; r < 10; r++) s(r, 0, r > 5 ? 5 : 3, INK);
    for (let r = -3; r < 10; r++) s(r, 0, r > 5 ? 3 : 1, "#b98a56");
    const { lift, there, k } = meal(p);
    if ((lift > 0.05 && (p.bite || 0) < TIMES.lentils.at) || (there && k < 0.4)) s(7.5, -1, 3, "#8a4b2c"), s(7.5, -2, 1, "#d98a5a");
  },
  cup(f, at, a) {
    const s = f.along(...at, a);
    for (let r = -4; r < 6; r++) s(r, 0, 7, INK);
    for (let r = -3; r < 5; r++) s(r, 0, 5, r < 3 ? "#5a3524" : "#e9e4d8");
    for (let r = -3; r < 5; r++) s(r, -2, 1, r < 3 ? "#8f6a50" : "#ffffff");
    s(-3, 0, 5, "#d6d2c8");
  },
  smoke(f, at, a, p) {
    const s = f.along(...at, a);
    const lit = meal(p).there;
    for (let r = 0; r < 8; r++) s(r, 0, 1, r > 5 ? "#c98a4b" : "#f2ead8");
    s(8, 0, lit ? 2 : 1, lit ? "#ffcf6b" : "#d9603a");
  },
};
// Where the hand rests, where it goes, and which way the food points in each.
const REACH = {
  front: {
    from: [-9, -34],
    sate: [[-6, -27], -0.95, [-10, -40], -0.06],
    bread: [[-5, -27], -0.5, [-7, -39], -0.12],
    cup: [[-5, -27], -1.57, [-5, -38], -0.75],
    smoke: [[-7, -26], 0.5, [-7, -40], 0.12],
  },
  side: {
    from: [-1, -34],
    sate: [[8, -26], -0.95, [13, -38], -3.02],
    bread: [[8, -26], -0.4, [12, -39], -2.98],
    lentils: [[13, -33], 0.15, [13, -38], -3.02],
    cup: [[9, -27], -1.57, [11, -38], -2.5],
    smoke: [[8, -25], 0.4, [11, -41], 0.05],
  },
};
// Draws the arm and what it holds. x and y are the feet on the picture.
export function eatArm(g, p, x, y, view, dir, reduced) {
  const { arm } = p.sheet;
  const f = frame(g, x, y, dir, p.sit ? p.sheet.low : p.sheet.k);
  const set = REACH[view];
  const [rest, a0, mouth, a1] = set[p.eat] || set.cup;
  const { lift, there, k } = reduced ? { lift: 0 } : meal(p);
  const down = p.sit ? 10 : 0;
  const at = [lerp(rest[0], mouth[0], lift), lerp(rest[1], mouth[1], lift) + down];
  let a = lerp(a0, a1, lift);
  if (there) {
    // Teeth hold on, the hand pulls the stick away. A cup tips, slowly.
    if (p.eat === "sate" && k > 0.3)
      at[0] += (view === "front" ? -1 : 1) * Math.min(4, (k - 0.3) * 9);
    if (p.eat === "bread" && k > 0.4) at[1] += Math.min(2, (k - 0.4) * 6);
    if (p.eat === "cup") a += (view === "front" ? 1 : -1) * Math.sin(k * 3.1) * 0.5;
  }
  if (p.eat === "sate" && !reduced && (p.eaten || 0) % (PIECES + 1) === 0 && p.eaten)
    // A fresh one from the plate.
    at[1] += Math.sin(Math.min(1, (p.bite || 0) / 0.7) * Math.PI) * 5;
  const from = [set.from[0], set.from[1] + down];
  const end = limb(f, arm, from, at, { hand: false, side: view === "front" ? -1 : 0 });
  const draw = DRAW[p.eat] || DRAW.cup;
  if (p.eat === "cup") {
    draw(f, end, a, p);
    // Fingers round the glass
    f.put(end[0], end[1] - 1, 3, arm.hand);
    f.put(end[0], end[1] + 2, 3, arm.hand);
  } else {
    draw(f, end, a, p);
    fist(f, arm, end);
  }
}
