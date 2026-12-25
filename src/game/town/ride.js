// Sebas on the motorbike, from all four sides. Both hands are on the bars and
// both feet have somewhere to be: on the pegs, or one on the road at a stop.
import { INK, RAMP, sprite } from "./brush.js";
import { frame } from "./hands.js";
import { warp } from "./puppet.js";

const { steel, red, teal, cream } = RAMP;
const LIT = "#ffe3a6";
const [W, H, X, Y] = [92, 84, 46, 80];
const [SEAT, WHEEL] = [12, 18];

const mix = (a, b, k) =>
  a.map((p, i) => [p[0] + (b[i][0] - p[0]) * k, p[1] + (b[i][1] - p[1]) * k]);
const path = (f, pts, w, color) => {
  for (let i = 1; i < pts.length; i++)
    f.line(...pts[i - 1], ...pts[i], w, color);
};
// A sleeve down to a rolled cuff, a forearm, a hand.
function arm(f, a, pts, w = 4) {
  const [from, mid, to] = pts;
  path(f, pts, w + 2, INK);
  path(f, [from, mid], w, a.upper);
  path(f, [mid, to], 3, a.fore);
  if (a.rolled) f.put(...mid, 4, a.cuff);
  f.put(...to, 5, INK);
  f.put(...to, 3, a.hand);
}
function leg(f, l, pts, toe = 1, w = 5) {
  path(f, pts, w + 2, INK);
  path(f, pts, w, l.mid);
  const [x, y] = pts[pts.length - 1];
  if (w < 5) return sole(f, l, x, y);
  for (let i = -2; i < 5; i++) f.put(x + i * toe, y - 1, 3, l.sole);
  for (let i = -2; i < 6; i++) f.put(x + i * toe, y, 1, l.toe);
}
// Toes towards us or away from us: a short shoe, not a long one.
function sole(f, l, x, y) {
  f.g.fillStyle = INK;
  for (const [w, h, c, up] of [[6, 4, l.sole, 2], [6, 1, l.toe, 0]]) {
    f.g.fillStyle = c;
    f.g.fillRect(Math.round(X + x - w / 2), Math.round(Y + y - up - h + 1), w, h);
  }
}
// Head and body over the saddle, whatever size they were drawn.
const onto = (b, img, x, y) =>
  b.g.drawImage(img, X - (img.width >> 1) + x, Y - img.height + 1 - SEAT + y);
const seat = (b, img, x, y) =>
  b.g.drawImage(img, Math.round(X + x - img.width / 2), Math.round(Y + y - img.height + 1));
// ------------------------------------------------------------- from the side
function side(b, bike, { sheet, pal, cat, go, rev, foot, spin, hum }) {
  const f = frame(b.g, X, Y, 1);
  b.g.drawImage(bike, X - 30, Y - 37);
  if (go)
    for (const c of [-WHEEL, WHEEL])
      for (let i = 0; i < 3; i++) {
        const a = (spin / 4) * 1.05 + i * 1.047;
        f.line(c - Math.cos(a) * 4, -10 - Math.sin(a) * 4, c + Math.cos(a) * 4, -10 + Math.sin(a) * 4, 1, steel[3]);
      }
  const lean = 3 + rev * 8;
  const at = (k) => lean * k ** 1.2;
  const up = SEAT + hum;
  const sit = (p, x, foot, hand) => {
    warp(b.g, p.trunk.side, X + x, Y - up, { lean });
    leg(f, p.leg, foot);
    const from = [x - 1 + at(0.42), -24 * p.low - up];
    const mid = [(from[0] + hand[0]) / 2 - 1, Math.max(from[1], hand[1]) + 4];
    arm(f, p.arm, [from, mid, hand]);
  };
  // The cat has the back seat, when nobody else needs it.
  if (cat && !pal) seat(b, cat.right, -18, -26 - hum);
  if (pal) sit(pal, -22, [[-21, -22], [-11, -21], [-14, -10]], [-6, -25 - hum]);
  if (sheet)
    sit(
      sheet,
      -7,
      // The foot comes up off the road as the bike gets going.
      mix([[-6, -22], [3, -13], [0, 0]], [[-6, -22], [5, -21], [1, -9]], foot),
      [12, -32],
    );
}
// ------------------------------------------------------------ from the front
const bars = (f) => {
  for (const [w, c] of [[4, INK], [2, steel[3]]])
    path(f, [[-11, -30], [-5, -32], [5, -32], [11, -30]], w, c);
  for (const s of [-1, 1]) {
    f.line(s * 9, -31, s * 12, -30, 3, INK);
    f.line(s * 9, -32, s * 11, -37, 1, steel[2]);
    f.put(s * 11, -38, 3, steel[3]);
  }
};
const tyre = (b, top) =>
  b
    .r(X - 4, Y - top, 8, top + 1, INK)
    .r(X - 3, Y - top + 1, 6, top - 1, "#2b2a3a")
    .r(X - 1, Y - top + 1, 2, top - 1, "#3b3a4c");
const grips = (f, p, hum) => {
  for (const s of [-1, 1])
    arm(f, p.arm, [
      [s * 8, -23 * p.low - SEAT - hum],
      [s * 11, -32],
      [s * 10, -28],
    ], 3);
};
const knees = (f, l, foot, y = -20) => {
  for (const s of [-1, 1]) {
    // At a stop the left foot is on the road.
    const k = s > 0 ? foot : 1;
    leg(f, l, mix([[s * 4, y - 2], [s * 8, y + 5], [s * 10, 0]], [[s * 4, y - 2], [s * 8, y], [s * 8, -9]], k), s, 4);
  }
};
function down(b, { sheet, pal, cat, foot, hum }) {
  const f = frame(b.g, X, Y, 1);
  // Looking over his shoulder, to see where all this is going.
  if (cat && !pal) seat(b, cat.down, 11, -39 - hum);
  if (pal) onto(b, pal.trunk.front, 5, -5 - hum);
  if (sheet) onto(b, sheet.trunk.front, 0, +0 - hum);
  // Engine, a cylinder either side, pegs.
  b.r(X - 9, Y - 17, 18, 8, steel[1]);
  for (let i = 0; i < 3; i++) b.r(X - 9, Y - 16 + i * 3, 18, 1, steel[3]);
  if (sheet) knees(f, sheet.leg, foot);
  // The tank between his knees, then the fork and the wheel in front of it.
  b.spans(X, Y - 31, [8, 10, 12, 12, 12, 12, 10, 10, 8, 8], teal[2])
    .r(X - 5, Y - 31, 10, 1, teal[3])
    .r(X - 6, Y - 27, 2, 4, teal[3]);
  tyre(b, 18);
  for (const s of [-1, 1]) {
    f.line(s * 5, -30, s * 5, -7, 3, INK);
    f.line(s * 5, -30, s * 5, -7, 1, steel[4] || steel[3]);
  }
  b.spans(X, Y - 20, [6, 8, 8, 8], teal[2]).r(X - 3, Y - 20, 6, 1, teal[3]);
  bars(f);
  b.ell(X, Y - 26, 5, 5, INK)
    .ell(X, Y - 26, 4, 4, steel[2])
    .ell(X, Y - 26, 3, 3, LIT)
    .r(X - 2, Y - 29, 2, 2, "#fffaf0");
  for (const s of [-1, 1]) f.put(s * 7, -25, 2, "#e59a3f");
  if (sheet) grips(f, sheet, 0);
}
function up(b, { sheet, pal, cat, foot, hum }) {
  const f = frame(b.g, X, Y, 1);
  bars(f);
  b.spans(X, Y - 32, [8, 10, 12, 12, 10], teal[2]).r(X - 5, Y - 32, 10, 1, teal[3]);
  b.r(X - 9, Y - 17, 18, 8, steel[1]);
  for (let i = 0; i < 3; i++) b.r(X - 9, Y - 16 + i * 3, 18, 1, steel[2]);
  if (sheet) grips(f, sheet, 0);
  if (sheet) knees(f, sheet.leg, foot);
  tyre(b, 17);
  // Seat, mudguard, lamp and plate.
  b.spans(X, Y - 27, [8, 11, 12, 12, 12, 11], "#2b2835").r(X - 5, Y - 27, 10, 1, "#4b4757");
  b.spans(X, Y - 21, [10, 10, 9, 8, 8], teal[2])
    .r(X - 4, Y - 19, 8, 3, red[3])
    .r(X - 3, Y - 19, 3, 1, "#ff9d86")
    .r(X - 5, Y - 14, 10, 5, cream[3])
    .r(X - 3, Y - 12, 6, 1, INK);
  for (const s of [-1, 1]) {
    f.put(s * 6, -18, 2, "#e59a3f");
    f.line(s * 5, -9, s * 5, -5, 2, steel[3]);
  }
  if (sheet) onto(b, sheet.trunk.back, 0, +0 - hum);
  if (pal) onto(b, pal.trunk.back, 0, +5 - hum);
  else if (cat) seat(b, cat.up, 0, -25 - hum);
}
const made = new Map();
// One picture of the bike and whoever is on it, standing on the bottom row.
export function ride(key, face, o, art) {
  const id = [key, face, o.sheet?.key, o.pal?.key, Boolean(o.cat), o.go, o.rev, o.foot, o.go ? o.spin : 0, o.hum].join();
  if (!made.has(id)) {
    const flat = face === "left" || face === "right";
    const c = sprite(W, H, (b) =>
      flat ? side(b, art, o) : (face === "up" ? up : down)(b, o),
    );
    let out = c;
    if (face === "left") {
      out = document.createElement("canvas");
      out.width = W;
      out.height = H;
      const g = out.getContext("2d");
      g.scale(-1, 1);
      g.drawImage(c, -W, 0);
    }
    made.set(id, out);
  }
  return made.get(id);
}
export const RIDE_FOOT = H - Y - 1;
