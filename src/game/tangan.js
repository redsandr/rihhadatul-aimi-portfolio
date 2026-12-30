// Hands, by their bones. A palm is as long as its middle finger; the knuckles
// make an arch that falls towards the little finger; every finger bends in two
// places; a thumb's tip gets as far as the middle of the first finger's first
// bone. Every pose is written with the wrist at (0, 0) and the fingers up, for
// a left hand with its palm to you, and is turned, mirrored and sized before a
// single pixel is set. So a line is one pixel wide at any angle, and the light
// always comes from the same lamp.
const rad = Math.PI / 180;

// What a pixel can be. Skin, then cuff, then sleeve.
const [NONE, INK, DARK, MID, LITE, NAIL, SHINE, WARM] = [0, 1, 2, 3, 4, 5, 6, 7];
const CUFF = 8;
const COAT = 12;

export const SKINS = {
  his: ["#5a3436", "#cf957a", "#efc5a6", "#fbdfc6", "#f8d3c2", "#fdeadd", "#e3a68c"],
  brown: ["#43241f", "#8f5a3b", "#b97f58", "#d39b70", "#dba98a", "#ebc4a6", "#a56a47"],
  // The same hand, with only a telephone to see it by.
  night: ["#2c1c28", "#6d4f59", "#9a7a7c", "#bb9c98", "#c4aaa8", "#dccac6", "#83606a"],
};
export const CLOTHS = {
  his: [["#0d0b13", "#d2bb95", "#f0e2c4", "#fff8e6"], ["#0d0b13", "#1b1724", "#322b3e", "#4a4059"]],
  night: [["#0d0b13", "#57505e", "#847b85", "#a89fa6"], ["#0a0810", "#14111b", "#221d2d", "#332b41"]],
};

class Pixels {
  constructor(w, h, ox, oy, { turn = 0, k = 1, flip = false }) {
    Object.assign(this, { w, h, ox, oy, k, px: new Uint8Array(w * h) });
    const [c, s, m] = [Math.cos(turn * rad), Math.sin(turn * rad), flip ? -1 : 1];
    this.at = ([x, y]) => [ox + m * k * (x * c - y * s), oy + k * (x * s + y * c)];
  }
  get(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.px[y * this.w + x];
  }
  set(x, y, v) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = v;
  }
  // Everything goes through here: a set of pixels becomes a lit, outlined form.
  // `open` is where it grows out of what is already there, so no line.
  lay(mask, { open = this.root || [], base = 0, shade = 2.4, cast = 0, lite = true } = {}) {
    const has = (x, y) => mask.has(y * this.w + x);
    const holes = open.map(([x, y, r]) => [...this.at([x, y]), r * this.k]);
    const joins = (x, y) => holes.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < r * r);
    const list = [...mask].map((i) => [i % this.w, Math.floor(i / this.w)]);
    const skin = (v) => v > INK && v < CUFF;
    // The shadow it throws on whatever lies under it.
    for (let d = 1; d <= cast; d++)
      for (const [x, y] of list) {
        const v = this.get(x + (d >> 1), y + d);
        if (!has(x + (d >> 1), y + d) && skin(v) && !joins(x, y)) this.set(x + (d >> 1), y + d, DARK);
      }
    for (const [x, y] of list)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [a, b] = [x + dx, y + dy];
        if (has(a, b)) continue;
        if (joins(a, b) && this.get(a, b)) continue;
        this.set(a, b, base + INK);
      }
    const n = Math.max(1, Math.round(shade * this.k));
    for (const [x, y] of list) {
      let v = MID;
      if (joins(x, y) && this.get(x, y) > base + INK) v = this.get(x, y) - base;
      else if (!has(x + (n >> 1), y + n) && !joins(x + (n >> 1), y + n)) v = DARK;
      else if (!has(x + n, y) && !joins(x + n, y)) v = DARK;
      else if (lite && !has(x - 2, y - 2) && has(x - 1, y - 1) && !joins(x - 2, y - 2)) v = LITE;
      this.set(x, y, base + Math.min(v, 4));
    }
    return this;
  }
  // A closed outline through these points, rounded unless told otherwise.
  shape(points, how = {}) {
    const p = points.map((q) => this.at(q));
    const line = [];
    for (let i = 0; i < p.length; i++) {
      const [a, b, c, d] = [-1, 0, 1, 2].map((o) => p[(i + o + p.length) % p.length]);
      const steps = how.hard ? 1 : 8;
      for (let s = 0; s < steps; s++) {
        const u = s / steps;
        line.push([0, 1].map((n) => how.hard ? b[n] : 0.5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u ** 3)));
      }
    }
    const mask = new Set();
    const ys = line.map((q) => q[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(this.h - 1, Math.max(...ys)); y++) {
      const cuts = [];
      line.forEach(([x0, y0], i) => {
        const [x1, y1] = line[(i + 1) % line.length];
        if (y0 <= y + 0.5 !== y1 <= y + 0.5) cuts.push(x0 + ((y + 0.5 - y0) / (y1 - y0)) * (x1 - x0));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(0, Math.round(cuts[i])); x < Math.min(this.w, Math.round(cuts[i + 1])); x++) mask.add(y * this.w + x);
    }
    return this.lay(mask, how);
  }
  // A finger: a chain of joints, each with its own thickness.
  digit(joints, how = {}) {
    const p = joints.map(([x, y, r]) => [...this.at([x, y]), r * this.k]);
    const mask = new Set();
    for (let i = 1; i < p.length; i++) {
      const [[x0, y0, r0], [x1, y1, r1]] = [p[i - 1], p[i]];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let s = 0; s <= n; s++) {
        const [u, r] = [s / n, r0 + ((r1 - r0) * s) / n];
        const [x, y] = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
        for (let b = Math.floor(y - r); b <= y + r; b++)
          for (let a = Math.floor(x - r); a <= x + r; a++)
            if (a >= 0 && b >= 0 && a < this.w && b < this.h && (a + 0.5 - x) ** 2 + (b + 0.5 - y) ** 2 <= r * r) mask.add(b * this.w + a);
      }
    }
    return this.lay(mask, { shade: 1.6, ...how });
  }
  // A crease, a vein, the edge of a knuckle: only ever on skin.
  crease(points, tone = DARK) {
    const p = points.map((q) => this.at(q));
    for (let i = 1; i < p.length; i++) {
      const [[x0, y0], [x1, y1]] = [p[i - 1], p[i]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let s = 0; s <= n; s++) {
        const [x, y] = [Math.floor(x0 + ((x1 - x0) * s) / n), Math.floor(y0 + ((y1 - y0) * s) / n)];
        const v = this.get(x, y);
        if (v > INK && v < CUFF) this.set(x, y, tone);
      }
    }
    return this;
  }
  // A nail lies along its finger: `way` is where the finger points.
  nail(x, y, way, w = 3.4, l = 4) {
    const [fx, fy] = [Math.sin(way * rad), -Math.cos(way * rad)];
    for (let a = -l / 2; a <= l / 2; a += 0.4)
      for (let c = -w / 2; c <= w / 2; c += 0.4) {
        if (Math.abs(c) > w / 2 - 0.5 && Math.abs(a) > l / 2 - 0.7) continue;
        const [u, v] = this.at([x + fx * a - fy * c, y + fy * a + fx * c]).map(Math.floor);
        const was = this.get(u, v);
        if (was > INK && was < CUFF) this.set(u, v, a > l / 2 - 1.1 ? SHINE : NAIL);
      }
    return this;
  }
}

// ------------------------------------------------------------ a finger's parts
// Where each finger leaves the palm, how long it is, and how thick.
const ROOT = [[-11.6, -30], [-3.8, -32.4], [4.2, -31.4], [11.6, -27.6]];
const LONG = [25, 28.5, 26, 20];
const THICK = [4.3, 4.4, 4.2, 3.6];
const along = (from, way, by) => [from[0] + Math.sin(way * rad) * by, from[1] - Math.cos(way * rad) * by];

// Straight up, leaning `way` degrees. The pads face you, or the nails do.
function straight(d, i, way, { back = false, bend = 0 } = {}) {
  const [root, long, r] = [ROOT[i], LONG[i], THICK[i]];
  const [a, b, c] = [along(root, way, -3), along(root, way, long * 0.46), null];
  const mid = along(b, way + bend * 0.6, long * 0.29);
  const tip = along(mid, way + bend, long * 0.25 - r * 0.6);
  d.digit([[...a, r], [...b, r * 0.98], [...mid, r * 0.88], [...tip, r * 0.8]], { open: [[...a, r + 2.6]] });
  const over = (at, w, k = 0.62) => d.crease([along(at, w - 90, r * k), along(at, w + 90, r * k)], back ? WARM : DARK);
  over(b, way);
  if (!back) over(mid, way + bend * 0.6), over(along(root, way, 1.5), way, 0.7);
  else over(along(b, way, 1.6), way, 0.4), d.nail(...along(tip, way + bend, 0.8), way + bend, r * 1.05, r * 1.15);
}
// Bent right over, seen from the palm: the middle bone comes at you, the tip
// is tucked in, and it's the nail you see.
function curled(d, i, drop = 0) {
  const [x, y] = ROOT[i];
  const r = THICK[i] * 1.03;
  const end = [x * 0.94, y + [15.5, 15.5, 14, 10.5][i] + drop];
  d.digit([[x, y - 0.5 + drop * 0.4, r], [x * 0.98, y + 8, r], [...end, r * 0.86]], { cast: 1 });
  d.crease([[x - r * 0.6, y + 7.4], [x + r * 0.6, y + 7.4]]);
  d.nail(end[0], end[1] + 0.4, 180, r * 0.95, r);
}
// The palm, with the ball of the thumb on one side and the heel on the other.
const PALM = [[-8.4, 7], [-9.4, 1], [-13, -3], [-17.4, -11], [-17, -21], [-16.4, -29], [-11, -33.5], [-3.5, -36], [4, -35], [11, -31.5], [16, -26], [16.6, -16], [14, -5], [10.2, 1], [8.8, 7]];
const palm = (d) => d.shape(PALM, { shade: 3 });
const wrist = (d) => d.crease([[-6, 1.4], [0, 2.2], [6, 1.2]]);
// The lines somebody at the fair would charge you for.
function lines(d) {
  d.crease([[15, -21], [8, -24], [1, -25], [-5, -28]]);
  d.crease([[-15, -23], [-7, -21], [2, -18], [9, -14]]);
  d.crease([[-14, -23], [-7, -18], [-4.5, -10], [-5, -2]]);
}
const thumb = (d, joints, how = {}) => d.digit(joints, { cast: 2, shade: 2, ...how });

const FAN = { 1: [-3], 2: [-12, 10], 3: [-13, 0, 11], 4: [-13, -3, 6, 16], 5: [-17, -4, 9, 24] };
export const POSES = {
  // `n` fingers, counted from the first one. The thumb keeps the others down.
  count(d, { n = 0 }) {
    palm(d);
    wrist(d);
    const fan = FAN[n] || [];
    if (n > 3) lines(d);
    for (let i = 3; i >= 0; i--) if (i < Math.min(n, 4)) straight(d, i, fan[i]);
    for (let i = 3; i >= 0; i--) if (i >= n) curled(d, i);
    if (n === 5) {
      thumb(d, [[-11, -9, 6], [-20, -16, 5], [-26, -23, 4.4], [-30, -30, 3.5]], { open: [[-9, -8, 9.5]], cast: 0 });
      d.crease([[-28.6, -22], [-24.6, -25.4]]).crease([[-21.6, -13], [-18, -18]]);
      return;
    }
    const to = [[1, -20], [4, -20.6], [8, -18.6], [12, -15], [4, -15.5]][n];
    thumb(d, [[-12, -7, 6], [-12.6, -15, 5.2], [(to[0] - 12) / 2, to[1] + 0.4, 4.6], [...to, 3.9]], { open: [[-11, -5, 8.6]] });
    d.nail(to[0] + 0.6, to[1] - 0.6, 96 - n * 4, 4.2, 4.8);
    d.crease([[(to[0] - 14) / 2, to[1] - 3], [(to[0] - 14) / 2 + 0.6, to[1] + 2.6]]);
  },
  // Four fingers put away, and one opinion. Turned on its side by whoever asks.
  up(d) {
    palm(d);
    wrist(d);
    thumb(d, [[-9, -9, 6.4], [-19, -17, 5.6], [-28.6, -19, 4.7], [-36, -16.4, 3.9]], { open: [[-7, -7, 10.5]], cast: 0 });
    for (let i = 3; i >= 0; i--) curled(d, i);
    d.crease([[-28.4, -23], [-27.4, -15.4]]).crease([[-19.6, -21.6], [-16.6, -13]]);
    d.crease([[-14, -13], [-9, -12.4], [-6, -8], [-5.4, -2]]);
  },
  // The same opinion the other way up is the back of the hand.
  down(d) {
    d.shape([[8.6, 7], [9.4, 1], [13, -4], [17, -14], [17, -25], [14, -31], [9, -35], [2, -37], [-5, -36], [-12, -32.4], [-16.4, -26], [-15.6, -14], [-11.6, -4], [-10, 1], [-8.8, 7]], { shade: 3 });
    thumb(d, [[9, -9, 6.2], [19, -16, 5.4], [28.4, -18, 4.6], [36, -15.4, 3.8]], { open: [[7, -8, 10]], cast: 0 });
    d.nail(34.6, -15.9, 104, 4.4, 4.8).crease([[27.4, -21.6], [28.6, -14.6]], WARM);
    // Knuckles, and the gaps between the fingers going over the edge.
    for (const [x, y] of [[7.4, -34.4], [-1, -35.4], [-8.6, -33]]) d.crease([[x, y], [x * 0.96, y + 9]], INK).crease([[x * 0.96 + 1, y + 2], [x * 0.93 + 1, y + 11]]);
    for (const [x, y] of [[11.6, -25.6], [3.2, -27.4], [-4.8, -26.4], [-12, -23]]) d.crease([[x - 2.4, y], [x, y - 1], [x + 2.4, y]], LITE).crease([[x - 2, y + 1.6], [x + 2, y + 1.6]], WARM);
    d.crease([[6, -20], [4, -8]], WARM).crease([[-3, -20], [-1.6, -8]], WARM);
  },
  // Palm up and waiting, from the side of the little finger.
  offer(d, { shut = 0 }) {
    const c = shut * 26;
    // Thumb and the three far fingers first: they're behind.
    thumb(d, [[-8, -10, 5.6], [-15, -20, 4.8], [-19, -29, 3.7]], { cast: 0 });
    const far = (dx, dy, l, r) => {
      const a = [dx, -30 + dy];
      const b = along(a, -8 - c, l * 0.5);
      const e = along(b, -24 - c * 1.8, l * 0.46);
      d.digit([[...a, r], [...b, r * 0.96], [...e, r * 0.8]], { cast: 0 });
    };
    far(-6.5, -2, 25, 4.2);
    far(-3.2, -2.4, 28, 4.3);
    far(0.4, -1.6, 25, 4.2);
    // The heel and the outside edge of the hand, slightly hollow.
    d.shape([[-7.4, 7], [-8.4, 1], [-10.4, -7], [-9.4, -17], [-6.4, -27], [-3, -33], [4.4, -33.4], [8, -28], [9.6, -18], [9.8, -8], [8.4, 1], [7.4, 7]], { shade: 3 });
    const a = [2.6, -30];
    const b = along(a, -8 - c, 10);
    const e = along(b, -26 - c * 1.8, 9);
    d.digit([[...a, 4.2], [...b, 3.8], [...e, 3]], { open: [[2.4, -28, 7]] });
    d.crease([[-0.6, -20], [3, -22.4], [7.4, -21.6]]).crease([[-6, 1.6], [6, 1.2]]);
  },
  // From above, one finger out: how two people out of three type.
  point(d, { bend = 0 }) {
    d.shape([[8.6, 7], [9, 1], [12.4, -5], [15, -14], [15, -24], [12.6, -30.4], [4, -33], [-4, -32], [-11, -28.4], [-14.6, -22], [-14, -12], [-10.6, -3], [-9.4, 2], [-8.6, 7]], { shade: 3 });
    // The thumb rides along on the inside.
    thumb(d, [[11, -8, 5.2], [17, -17, 4.6], [18.4, -27, 3.6]], { open: [[9, -8, 8]], cast: 0 });
    d.nail(18.4, -27, 6, 3.4, 4);
    // Three folded: the first bone comes up, the rest goes under.
    for (const [x, y, r] of [[-11, -27.4, 3.9], [-4.4, -30.6, 4.4], [3.6, -32.4, 4.6]]) {
      d.digit([[x, y + 5, r], [x * 0.98, y - 4.4, r * 0.94]], { open: [[x, y + 6.4, r + 2.4]], cast: 0 });
      d.crease([[x - r * 0.5, y - 4], [x + r * 0.5, y - 4]], WARM).crease([[x - r * 0.4, y + 3.2], [x + r * 0.4, y + 3.2]], LITE);
    }
    const [root, r] = [[11, -29], 4.4];
    const mid = along(root, 2, 13);
    const dip = along(mid, bend * 0.5, 8);
    const tip = along(dip, bend, 5);
    d.digit([[...along(root, 2, -3), r], [...mid, r * 0.98], [...dip, r * 0.88], [...tip, r * 0.78]], { open: [[11, -26, 7]] });
    for (const o of [-0.8, 0.8]) d.crease([[mid[0] - r * 0.5, mid[1] + o], [mid[0] + r * 0.5, mid[1] + o]], WARM);
    d.crease([[8.6, -27.4], [13, -27.4]], LITE).crease([[9, -26], [12.6, -26]], WARM);
    d.nail(...along(tip, bend, 0.2), bend, 4.4, 4.6);
    d.crease([[6.4, -24], [4.6, -9]], WARM).crease([[-2, -24], [-1, -9]], WARM);
  },
  // Laid flat, seen from the back, with the fingers nearly together.
  flat(d) {
    d.shape([[-8.6, 7], [-9.4, 1], [-12.6, -5], [-15.6, -14], [-16.4, -25], [-13, -32], [-5, -35.6], [4, -35.2], [11.6, -31.4], [15.4, -24], [14.4, -12], [10.8, -3], [9.4, 2], [8.6, 7]], { shade: 3 });
    [-7, -2, 3, 9].forEach((way, i) => straight(d, i, way, { back: true, bend: -way * 0.7 }));
    thumb(d, [[-10, -9, 5.8], [-18, -18, 4.9], [-21.6, -28, 4.2], [-21, -36, 3.4]], { open: [[-8, -8, 9]], cast: 0 });
    d.nail(-21, -35.6, 2, 4, 4.6);
    d.crease([[-23.6, -26.6], [-19, -28]], WARM);
    for (const [x, y] of ROOT) d.crease([[x - 2.2, y + 2.6], [x + 2.2, y + 2.6]], LITE).crease([[x - 2, y + 4.4], [x + 2, y + 4.4]], WARM);
    d.crease([[-7, -23], [-4.6, -8]], WARM).crease([[1.6, -24], [1.4, -9]], WARM).crease([[8, -21], [5.6, -8]], WARM);
  },
  // Round something soft: the back of the hand, the thumb on the near side.
  hold(d) {
    d.shape([[8.6, 7], [9, 1], [12.4, -5], [15, -14], [15.4, -25], [11, -33], [3, -36], [-5, -35], [-11.6, -31], [-15, -23], [-14, -12], [-10.6, -3], [-9.4, 2], [-8.6, 7]], { shade: 3 });
    for (const [x, y, r, w] of [[-11.4, -29, 3.8, -12], [-4, -32.6, 4.3, -5], [4, -33, 4.4, 2], [11, -29.6, 4.3, 8]]) {
      const t = along([x, y], w, 11);
      d.digit([[x, y + 4, r], [...t, r * 0.9]], { open: [[x, y + 5.6, r + 2.4]], cast: 0 });
      d.crease([[x - r * 0.4, y + 2], [x + r * 0.4, y + 2]], LITE).crease([[x - r * 0.4, y + 3.6], [x + r * 0.4, y + 3.6]], WARM);
    }
    thumb(d, [[10, -9, 5.8], [18, -16, 5], [26, -22, 4.4], [31, -27, 3.6]], { open: [[8, -8, 9]], cast: 0 });
    d.nail(30.4, -26.6, 44, 4, 4.8);
    d.crease([[6.4, -25], [4.6, -9]], WARM).crease([[-2, -26], [-1, -9]], WARM);
  },
};

// Holding a telephone: that is two edges, and what comes round each of them.
// The palm is behind it, the thumb lies up the near side, and four fingertips
// look round the far one. These are written around the edge, not the wrist.
const TIPS = [[-39, 7.6], [-23, 8.4], [-6, 8.2], [10, 6.8]];
Object.assign(POSES, {
  palm(d) {
    d.shape([[-30, 60], [-28, 30], [-21, 8], [-10, -10], [2, -22], [30, -20], [40, 10], [34, 60]], { shade: 5 });
  },
  thumb(d) {
    d.shape([[-44, 62], [-34, 34], [-25, 14], [-15, -2], [-4, -6], [2, 4], [2, 22], [-2, 40], [-6, 62]], { shade: 5 });
    d.digit([[-9, 8, 10.4], [-5, -14, 9], [-1.4, -31, 8], [2.4, -44, 6.4]], { open: [[-9, 12, 17]], shade: 3 });
    d.nail(3.4, -45, 14, 8, 9.4);
    d.crease([[-10, -20], [-4, -22], [2, -20]], WARM).crease([[-9, -17.6], [-3, -19.4], [2, -17.8]], WARM);
    d.crease([[-15, 30], [-9, 20], [-5, 8]], WARM);
  },
  tips(d) {
    for (const [y, r] of TIPS) {
      d.digit([[9, y - 1, r], [3, y, r], [-6, y + 1.4, r * 0.84]], { cast: 1, shade: 2 });
      d.crease([[4, y - r * 0.6], [5, y], [4, y + r * 0.6]], WARM);
      d.crease([[-7, y - r * 0.44], [-3, y - r * 0.6]], LITE);
    }
  },
});
// Where the end of the first finger is, so a finger can be put on a thing.
const TIP = { point: [11.6, -60], thumb: [3.4, -50] };

// ---------------------------------------------------------------- the whole arm
// A cuff is a band across the wrist, not a ball on the end of it.
function arm(d, { bent = 0, reach = 110, cuff = true, thin = 1, short = 46 }) {
  const way = 180 + bent;
  const side = (at, w) => [along(at, way - 90, w), along(at, way + 90, w)];
  const quad = (from, to, w0, w1, base) => {
    const [a, b] = side(along([0, 0], way, from), w0);
    const [c, e] = side(along([0, 0], way, to), w1);
    d.shape([a, b, e, c], { hard: true, base, shade: base === COAT ? 6 : 3 });
  };
  // Bare as far as a short sleeve, or his own good one.
  if (!cuff) {
    const [[a, b], [c, e], [f, h]] = [[-2, 9], [34, 12.6], [reach, 15]].map(([at, w]) => side(along([0, 0], way, at), w * thin));
    d.shape([a, c, f, h, e, b], { hard: true, shade: 4, open: [] });
    d.crease([along(along([0, 0], way, 16), way - 90, 3), along(along([0, 0], way, 40), way - 90, 5)], WARM);
    quad(short, reach, 17, 21, COAT);
    for (const at of [12, 25, 38]) band(d, side(along([0, 0], way, short + at), 19.4));
    quad(short - 5, short, 17.4, 17.8, CUFF);
    d.root = [[0, 3, 12.5]];
    return;
  }
  quad(15, reach, 14.4, 19, COAT);
  for (const [at, w, l] of [[21, 13.4, 9], [35, -14.4, 11], [39, 14.6, 7], [58, -15.4, 9], [66, 16, 13]]) {
    const p = along(along([0, 0], way, at), way + 90, w);
    const q = along(along(p, way - 90, Math.sign(w) * l), way, 7);
    fold(d, p, q);
  }
  quad(5, 15, 12.6, 13.4, CUFF);
}
// A stripe, for somebody whose shirt has them.
function band(d, [p, q]) {
  const [[x0, y0], [x1, y1]] = [d.at(p), d.at(q)];
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
  for (let s = 0; s <= n; s++)
    for (const o of [0, 1, 2]) {
      const [x, y] = [Math.floor(x0 + ((x1 - x0) * s) / n), Math.floor(y0 + ((y1 - y0) * s) / n) + o];
      const v = d.get(x, y);
      if (v > COAT + INK) d.set(x, y, v === COAT + DARK ? CUFF + DARK : CUFF + MID);
    }
}
function fold(d, p, q) {
  const [[x0, y0], [x1, y1]] = [d.at(p), d.at(q)];
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
  for (let s = 0; s <= n; s++) {
    const [x, y] = [Math.floor(x0 + ((x1 - x0) * s) / n), Math.floor(y0 + ((y1 - y0) * s) / n)];
    if (d.get(x, y) > COAT + INK) d.set(x, y, COAT + DARK), d.get(x, y - 1) > COAT + INK && d.set(x, y - 1, COAT + LITE);
  }
}

// The pixels of a pose. No canvas in here, so it can be looked at anywhere.
export function pixels(pose, how = {}) {
  const size = how.size || 240;
  const wide = [how.w || size, how.h || size, how.ox ?? size >> 1, how.oy ?? size >> 1];
  const d = new Pixels(...wide, how);
  if (!how.bare) arm(d, { ...how, bent: how.bent || 0 });
  POSES[pose](d, how);
  if (how.cuff !== false && !how.bare) {
    // The cuff goes over the wrist, never the other way round.
    const over = new Pixels(...wide, how);
    arm(over, { ...how, bent: how.bent || 0 });
    over.px.forEach((v, i) => v && (d.px[i] = v));
  }
  return d;
}
// Onto a canvas, in somebody's own colours: seven of skin, four of cuff, four
// of sleeve.
export function print(d, colors) {
  const c = document.createElement("canvas");
  Object.assign(c, { width: d.w, height: d.h });
  const g = c.getContext("2d");
  const img = g.createImageData(d.w, d.h);
  const tones = [null, ...colors.map((t) => [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16)))];
  d.px.forEach((v, i) => v && img.data.set([...tones[tone(v)], 255], i * 4));
  g.putImageData(img, 0, 0);
  return c;
}
const kept = new Map();
// `tip: true` puts the end of the finger there, not the wrist.
export function hand(b, pose, x, y, { skin = "his", cloth = "his", tip, ...how } = {}) {
  how.turn = Math.round((how.turn || 0) / 3) * 3;
  how.bent = Math.round((how.bent || 0) / 3) * 3;
  if (tip) {
    const [u, v] = new Pixels(1, 1, 0, 0, how).at(TIP[pose]);
    (x -= u), (y -= v);
  }
  const key = JSON.stringify([pose, skin, cloth, how]);
  let c = kept.get(key);
  if (!c) {
    c = print(pixels(pose, how), [...(SKINS[skin] || skin), ...(CLOTHS[cloth] || cloth).flat()]);
    if (kept.size > 90) kept.delete(kept.keys().next().value);
    kept.set(key, c);
  }
  b.g.drawImage(c, Math.round(x) - (c.width >> 1), Math.round(y) - (c.height >> 1));
}
// Cuff and sleeve tones start at INK too: 9..12 and 13..16.
export const tone = (v) => (v > COAT ? v - COAT + 11 : v > CUFF ? v - CUFF + 7 : v);
