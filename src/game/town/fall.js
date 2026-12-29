// Going down, staying down, and getting up again. Nobody is a cardboard figure
// that tips over: the feet go first, then the seat, then the shoulders, and the
// head and the arms arrive a moment after the rest. Hips, neck, knees and
// elbows each have their own way there, and it is one movement from the first
// slip to the last breath, however often it is interrupted.
import { canvas, INK } from "./brush.js";
import { frame, limb } from "./hands.js";

const W = 170;
const H = 110;
const FX = 85;
const FY = 88;
// How much of a trunk drawing is below the hip.
const TRUNK = 10;
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
// ------------------------------------------------------------------ the bones
// From the feet, facing right, going down backwards. `tilt` is how far the back
// has gone over in degrees, `nod` how far the chin is on the chest; `near` and
// `far` are the feet, `hand` and `other` the hands from the shoulder.
const pose = (hip, tilt, nod, near, far, hand, other) => [...hip, tilt, nod, ...near, ...far, ...hand, ...other];
const STAND = pose([0, -15], 0, 0, [3, 0], [-3, 0], [0, 15], [3, 14]);
const FLAT = pose([4, -6], 84, 12, [16, -1], [23, -2], [11, -4], [-9, 6]);
// Up on one elbow, looking at whatever it is, with a hand between them.
const PROP = pose([4, -5], 50, 20, [16, -1], [22, -2], [13, -6], [-7, 12]);
// Sitting in the snow, with one arm to hold on to.
const SAT = pose([1, -5], 20, 14, [15, -1], [19, -1], [12, 5], [-8, 13]);
// Each step: when, how, and whether the ground stops it there.
const DOWN = {
  // The ground goes away under him. Both arms go looking for something to hold.
  slip: [
    [0, STAND],
    [0.07, pose([0, -15], 4, 8, [7, 0], [-1, 0], [10, 9], [-8, 11])],
    [0.15, pose([-1, -14], 15, 10, [12, 0], [3, 0], [13, -3], [-13, -1])],
    [0.29, pose([-2, -14], 42, 14, [18, -7], [12, -3], [9, -12], [-10, -10])],
    [0.44, pose([2, -5], 56, 8, [22, -10], [19, -5], [11, -10], [-12, -4]), true],
    [0.58, pose([4, -5], 91, -4, [21, -8], [23, -6], [2, -14], [-14, -2]), true],
    [0.74, pose([4, -6], 80, 14, [19, -3], [23, -2], [9, -8], [-12, 4])],
    [0.98, FLAT],
  ],
  // Something hit him: the chest first, and the legs hear about it later.
  struck: [
    [0, STAND],
    [0.05, pose([-1, -15], 9, 14, [3, 0], [-5, 0], [9, 10], [11, 8])],
    [0.12, pose([-3, -14], 26, 22, [5, 0], [-6, 0], [14, 1], [14, -1])],
    [0.27, pose([-3, -11], 42, 18, [12, -1], [3, 0], [12, -8], [4, -14])],
    [0.42, pose([2, -5], 60, 14, [17, -7], [14, -1], [9, -11], [-10, -9]), true],
    [0.56, pose([4, -5], 91, -4, [19, -9], [22, -5], [4, -13], [-14, -2]), true],
    [0.74, pose([4, -6], 80, 14, [17, -3], [23, -2], [10, -7], [-12, 4])],
    [0.98, FLAT],
  ],
  // Nobody hit her. There just isn't any left: the knees, the seat, and then
  // slowly the rest of it.
  sink: [
    [0, STAND],
    [0.3, pose([1, -14], -8, 12, [4, 0], [-3, 0], [2, 15], [4, 14])],
    [0.6, pose([-1, -11], 4, 20, [10, 0], [5, 0], [4, 14], [-2, 15])],
    [0.88, pose([0, -5], 10, 26, [14, 0], [16, 0], [8, 11], [-7, 13]), true],
    [1.34, pose([1, -5], 22, 24, [15, 0], [18, 0], [9, 10], [-9, 11])],
    [1.76, pose([4, -5], 88, 2, [16, -2], [21, -1], [9, 0], [-13, 3]), true],
    [1.98, pose([4, -6], 81, 12, [16, -1], [23, -2], [10, -3], [-10, 5])],
    [2.25, FLAT],
  ],
};
// From wherever they are lying to what comes next.
const NEXT = {
  prop: [[0.28, pose([4, -5], 66, 26, [16, -1], [22, -2], [12, -8], [-10, 10])], [0.55, PROP]],
  sat: [[0.4, pose([3, -5], 58, 24, [16, -1], [21, -1], [12, -2], [-10, 11])], [0.85, SAT]],
  up: [
    [0.26, pose([1, -6], 12, 6, [12, 0], [12, 0], [10, 9], [-6, 13])],
    [0.5, pose([1, -8], -20, 10, [8, 0], [-4, -1], [8, 10], [5, 13])],
    [0.72, pose([0, -11], -22, 12, [6, 0], [-8, 0], [6, 11], [6, 12])],
    [1.02, STAND],
  ],
};
// Through every step without stopping at any of them, except where the ground
// does it: there the way in is as hard as the way out is soft.
function along(keys, at) {
  if (at <= keys[0][0]) return keys[0][1];
  const last = keys.length - 1;
  if (at >= keys[last][0]) return keys[last][1];
  let i = 0;
  while (keys[i + 1][0] < at) i++;
  const [a, b] = [keys[i], keys[i + 1]];
  const long = b[0] - a[0];
  const k = (at - a[0]) / long;
  const slope = (p, q, j) => (q[1][j] - p[1][j]) / (q[0] - p[0]);
  const at0 = (j) => (i === 0 ? 0 : a[2] ? slope(a, b, j) * 0.4 : slope(keys[i - 1], b, j));
  const at1 = (j) => (i + 1 === last ? 0 : b[2] ? slope(a, b, j) * 1.5 : slope(a, keys[i + 2], j));
  const [k2, k3] = [k * k, k * k * k];
  return a[1].map((v, j) => (2 * k3 - 3 * k2 + 1) * v + (k3 - 2 * k2 + k) * long * at0(j) + (3 * k2 - 2 * k3) * b[1][j] + (k3 - k2) * long * at1(j));
}

// ------------------------------------------------------------- what they do
const poseNow = (d, t) => along(d.keys, t.reduced ? Infinity : t.time - d.at);
const start = (t, way, dir) => ({ way, dir, at: t.time, keys: DOWN[way], thud: 0 });
const goes = (t, d, next) => Object.assign(d, { keys: [[0, poseNow(d, t)], ...NEXT[next]], at: t.time, way: next, thud: 0 });
const ends = (d) => d.keys[d.keys.length - 1][0];
// What the ground says about it, once for each part of them that arrives.
const lands = (t, p, d) => {
  const hits = d.keys.filter((k) => k[2] && t.time - d.at >= k[0]).length;
  while (d.thud < hits) {
    d.thud++;
    const back = d.thud > 1;
    if (!back || d.way === "sink") t.on.sound(back ? "land" : "cloth");
    else t.on.sound("land");
    t.shed(p.x - d.dir * (back ? 22 : -2), p.y - 2, t.open && t.wx.cover > 0.1 ? "#e6f0fb" : t.scene.dust || "#b9a27c", back ? 13 : 8);
  }
};
// Down. Yields until they lie still. Somebody who already lies there stays.
export function falls(t, p, way = "slip", dir = p.face === "left" ? -1 : 1) {
  const d = p.down?.keys && p.lying ? p.down : (p.down = start(t, way, dir));
  Object.assign(p, { lying: true, moving: false, step: 0, sit: null, act: null, touch: null, face: d.dir > 0 ? "right" : "left" });
  return () => (lands(t, p, d), t.reduced || t.time - d.at >= ends(d));
}
// Up on an elbow (`prop`), or sitting where they are (`sat`).
export function lifts(t, p, to = "prop") {
  const d = goes(t, p.down, to);
  return () => t.reduced || t.time - d.at >= ends(d);
}
// And on their feet again.
export function rises(t, p) {
  if (!p.lying) return () => true;
  if (!p.down) return () => ((p.lying = false), true);
  const d = goes(t, p.down, "up");
  t.on.sound("cloth");
  return () => {
    if (!t.reduced && t.time - d.at < ends(d)) return false;
    Object.assign(p, { lying: false, down: null, step: 0 });
    return true;
  };
}
// In a fight the panel says when: the same fall, kept with the fight.
export const drops = (t, dir) => start(t, "struck", dir);
export const dropping = lands;

// --------------------------------------------------------------- the picture
// The trunk, with the head on its own, and the eyes shut if there's a drawing
// of them shut: whatever is different there is put on this one.
const cuts = new WeakMap();
const top = (img) => {
  const { data } = img.getContext("2d").getImageData(0, 0, img.width, img.height);
  let i = 3;
  while (i < data.length && !data[i]) i += 4;
  return Math.floor(i / 4 / img.width);
};
function parts(sheet) {
  if (cuts.has(sheet)) return cuts.get(sheet);
  const open = sheet.trunk.side;
  const { width: w, height: h } = open;
  const low = top(open) - top(sheet.flat);
  const neck = sheet.chin + low;
  const shut = canvas(w, h);
  const g = shut.getContext("2d");
  g.drawImage(open, 0, 0);
  const [a, b] = [sheet.flat, sheet.doze].map((c) => c.getContext("2d").getImageData(0, 0, w, h).data);
  for (let i = 0; i < a.length; i += 4) {
    if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) continue;
    g.fillStyle = `rgb(${b[i]},${b[i + 1]},${b[i + 2]})`;
    g.fillRect((i / 4) % w, Math.floor(i / 4 / w) + low, 1, 1);
  }
  const cut = (img, from, to) => {
    const c = canvas(w, h);
    c.getContext("2d").drawImage(img, 0, from, w, to - from, 0, from, w, to - from);
    return c;
  };
  const out = { body: cut(open, neck - 1, h), head: cut(open, 0, neck + 1), dozy: cut(shut, 0, neck + 1), neck, hip: h - TRUNK, mid: w / 2 - 1 };
  cuts.set(sheet, out);
  return out;
}
const turn = (x, y, deg) => {
  const a = (deg * Math.PI) / 180;
  // Backwards is the other way round the clock for somebody facing right.
  return [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a)];
};
// Hip, knee and foot. A knee only ever folds the one way.
function leg(f, sheet, hip, foot, far) {
  const { mid, sole, toe } = sheet.leg;
  const [dx, dy] = [foot[0] - hip[0], foot[1] - 3 - hip[1]];
  const n = Math.hypot(dx, dy) || 1;
  const bone = sheet.hip * 0.57;
  const d = Math.min(n, bone * 2 - 0.2);
  const [ux, uy] = [dx / n, dy / n];
  const out = Math.sqrt(Math.max(0, bone * bone - (d / 2) ** 2));
  const knee = [hip[0] + (ux * d) / 2 + uy * out, hip[1] + (uy * d) / 2 - ux * out];
  if (knee[1] > -2) knee[1] = -2;
  const end = [hip[0] + ux * d, hip[1] + uy * d];
  const [sx, sy] = [end[0] - knee[0], end[1] - knee[1]];
  const s = Math.hypot(sx, sy) || 1;
  // On the ground the shoe lies on it, in the air it follows the shin.
  const flat = end[1] > -6 ? smooth((sy / s - 0.1) / 0.45) : 0;
  const [tx, ty] = [lerp(sy / s, 1, flat), lerp(-sx / s, 0, flat)];
  for (const [w, c] of [[8, INK], [6, mid]]) f.line(...hip, ...knee, w, c), f.line(...knee, ...end, w - 1, c);
  const [hx, hy] = [end[0] - tx * 2 - ty * 1.5, end[1] - ty * 2 + tx * 1.5];
  f.line(hx - tx, hy - ty, hx + tx * 7, hy + ty * 7, 5, INK);
  f.line(hx - tx, hy - ty, hx + tx * 6, hy + ty * 6, 3, far ? sole : toe);
}
export function fallen(p, t, d = p.down) {
  const { sheet } = p;
  const { reduced, time } = t;
  d ||= p.down = { way: "slip", dir: p.face === "left" ? -1 : 1, at: -99, keys: DOWN.slip, thud: 9 };
  const [hx, hy, tilt, nod, nx, ny, fx, fy, ax, ay, bx, by] = poseNow(d, t);
  const since = time - d.at - ends(d);
  // Breath, once everything has come to rest. Up on an elbow it goes faster.
  const calm = reduced ? 0 : smooth(since / 0.6);
  const breath = calm * Math.sin(time * (d.way === "prop" ? 6 : 2.6));
  const c = (p.fell ||= canvas(W, H));
  const g = c.getContext("2d");
  g.clearRect(0, 0, W, H);
  g.imageSmoothingEnabled = false;
  const f = frame(g, FX, FY, d.dir, 1);
  const lean = tilt + breath * (d.way === "sink" || d.way === "slip" || d.way === "struck" ? 0.7 : 1.4);
  const part = parts(sheet);
  const { arm } = sheet;
  const at = (x, y) => {
    const [px, py] = turn(x, y, lean);
    return [hx + px, hy + py];
  };
  const shoulder = at(0, -15);
  limb(f, { ...arm, upper: arm.shade, fore: arm.under, hand: arm.under }, [shoulder[0], shoulder[1]], [shoulder[0] + bx, Math.min(-1, shoulder[1] + by)]);
  const seat = at(0, -2);
  leg(f, sheet, [seat[0] - 1, seat[1]], [fx, fy], true);
  const piece = (img, deg, [px, py], [cx, cy]) => {
    g.save();
    g.translate(FX + d.dir * Math.round(px), FY + Math.round(py));
    g.scale(d.dir, 1);
    g.rotate((-deg * Math.PI) / 180);
    g.drawImage(img, -cx, -cy);
    g.restore();
  };
  piece(part.body, lean, [hx, hy], [part.mid, part.hip]);
  const neck = at(0, part.neck - part.hip);
  const shut = !/prop|sat|up/.test(d.way) && (reduced || time - d.at > (d.way === "sink" ? 1.1 : 0.5));
  piece(shut ? part.dozy : part.head, lean - nod, neck, [part.mid, part.neck]);
  leg(f, sheet, [seat[0] + 1, seat[1]], [nx, ny], false);
  limb(f, arm, shoulder, [shoulder[0] + ax, Math.min(-1, shoulder[1] + ay - breath * 0.7)]);
  // The shadow is as long as they are.
  const [from, to] = [Math.min(neck[0] - 8, nx - 4, -9), Math.max(nx, fx, 7) + 4];
  return { img: c, x: p.x, y: p.y + H - FY - 1, z: p.y, shade: to - from, shadeX: p.x + (d.dir * (from + to)) / 2, shadeY: p.y + 1 };
}
