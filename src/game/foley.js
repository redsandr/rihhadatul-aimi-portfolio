// Every noise a thing makes. No recordings: each one is put together the way
// the real one is, out of what hits what. A heel on a plank is a knock and
// three wooden notes; snow is four hundred grains giving way; a puddle is
// mostly bubbles.
//
// A recipe is [seconds, how loud, how many takes to keep, (w) => ...]. No two
// takes come out alike: each has its own size, brightness and length, and one
// that has been heard twice is thrown away and made again. `how loud` is where a
// take ends up, more or less, before sfx.js puts all of it under the music.
const R = 32000;
const { PI, random, sin, cos, exp, tan, min, max, abs, floor } = Math;
const noise = () => random() * 2 - 1;
const between = (a, b) => a + random() * (b - a);
const any = (list) => list[floor(random() * list.length)];

// One filter for everything: low, band and high out of the same two states.
class Sieve {
  constructor(f, q = 0.7, type = "band") {
    this.type = type;
    this.a = this.b = 0;
    this.tune(f, q);
  }
  tune(f, q = this.q) {
    const g = tan((PI * min(f, R * 0.46)) / R);
    this.q = q;
    this.k = 1 / q;
    this.g1 = 1 / (1 + g * (g + this.k));
    this.g2 = g * this.g1;
    this.g3 = g * this.g2;
  }
  run(x) {
    const v3 = x - this.b;
    const v1 = this.g1 * this.a + this.g2 * v3;
    const v2 = this.b + this.g2 * this.a + this.g3 * v3;
    this.a = 2 * v1 - this.a;
    this.b = 2 * v2 - this.b;
    return this.type === "low" ? v2 : this.type === "high" ? x - this.k * v1 - v2 : v1 * this.k;
  }
}
// One take, being made.
class Take {
  constructor(sec, wild = 1) {
    this.d = new Float32Array(floor(sec * R));
    // The same thing, but not the same one: another plank, another stone, a foot
    // put down another way.
    const about = (k) => exp(between(-k, k) * wild);
    [this.size, this.bright, this.long, this.wild] = [about(0.2), about(0.3), about(0.32), wild];
  }
  // How hard, this time.
  hard(gain) {
    return gain * exp(between(-0.5, 0.35) * this.wild);
  }
  // Air, cloth, scrapes: noise through a hole that can move.
  hiss(at, len, gain, f, { to = f, q = 0.8, type = "band", a = 0.002, curve = 5 } = {}) {
    const { d } = this;
    [f, to, len, gain] = [f * this.bright, to * this.bright, len * (this.long + 1) / 2, this.hard(gain)];
    const s = new Sieve(f, q, type);
    const [from, n, rise] = [floor(at * R), floor(len * R), max(1, a * R)];
    // Decays go by multiplying, which is a good deal cheaper than asking again.
    const less = exp(-curve / n);
    let e = gain;
    for (let i = 0; i < n && from + i < d.length; i++, e *= less) {
      if (to !== f && i % 32 === 0) s.tune(f * (to / f) ** (i / n));
      d[from + i] += s.run(noise()) * e * min(1, i / rise, (1 - i / n) * 8);
    }
    return this;
  }
  // One note of whatever was hit. `sec` is how long until it's gone.
  ring(at, f, sec, gain, { to = f, a = 0.0008 } = {}) {
    const { d } = this;
    [f, to, sec, gain] = [f * this.size, to * this.size, sec * this.long, this.hard(gain)];
    const [from, n, rise] = [floor(at * R), floor(sec * 1.1 * R), max(1, a * R)];
    const p = random() * 0.5;
    const less = exp(-6.2 / (sec * R));
    let e = gain;
    // A pointer going round, instead of a sine for every sample.
    let [x, y, u, v] = [cos(p), sin(p), 0, 0];
    for (let i = 0; i < n && from + i < d.length; i++, e *= less) {
      if (i === 0 || (to !== f && i % 24 === 0)) {
        const w = (2 * PI * (to === f ? f : f * (to / f) ** (i / n))) / R;
        [u, v] = [cos(w), sin(w)];
      }
      const next = x * u - y * v;
      y = x * v + y * u;
      x = next;
      d[from + i] += y * e * min(1, i / rise, (n - i) / 60);
    }
    return this;
  }
  // The notes of one object, all struck together.
  body(at, list, gain, long = 1) {
    for (const [f, sec, g] of list) this.ring(at, f * between(0.98, 1.02), sec * long, g * gain * between(0.8, 1.15));
    return this;
  }
  // Many small things giving way: grit, twigs, snow, crumbs.
  dust(at, len, n, gain, [lo, hi], { size = 0.004, bell = false, q = 2 } = {}) {
    for (let i = 0; i < n; i++) {
      const k = bell ? (random() + random()) / 2 : random() ** 1.7;
      this.hiss(at + k * len, size * between(0.5, 1.8), gain * random() ** 2.2 * (bell ? 1 : 1 - k * 0.7), between(lo, hi), { q, a: 0.0003 });
    }
    return this;
  }
  // A bubble closing: a note that climbs as it dies.
  bub(at, f, sec, gain) {
    return this.ring(at, f, sec, gain, { to: f * between(1.25, 1.7), a: 0.002 });
  }
  drops(at, len, n, gain, [lo, hi], sec = 0.03) {
    for (let i = 0; i < n; i++) this.bub(at + random() * len, between(lo, hi), sec * between(0.6, 1.5), gain * between(0.25, 1));
    return this;
  }
  // Anything with a throat. `way` is where the pitch goes, `mouth` what shape
  // it is in, `rough` how much gravel, `breath` how much air.
  cry(at, len, way, gain, mouth, { rough = 0, breath = 0.06, vib = [0, 0], a = 0.04, r = 0.3, shake = 0 } = {}) {
    const { d } = this;
    const holes = mouth.map(([f, q, g]) => [new Sieve(f, q), g]);
    const [from, n] = [floor(at * R), floor(len * R)];
    let [p, wob, y, f, e] = [random(), 0, 0, 0, 0];
    for (let i = 0; i < n && from + i < d.length; i++) {
      // The throat only changes its mind a thousand times a second.
      if (i % 32 === 0) {
        const k = i / n;
        const seg = min(way.length - 2, floor(k * (way.length - 1)));
        const u = k * (way.length - 1) - seg;
        f = (way[seg] + (way[seg + 1] - way[seg]) * u * u * (3 - 2 * u)) * (1 + vib[1] * sin((2 * PI * vib[0] * i) / R));
        e = min(1, ((k + 32 / n) * len) / a) * min(1, ((1 - k) * len) / (r * len + 0.001)) * (shake ? 0.55 + 0.45 * sin((2 * PI * shake * i) / R) : 1);
      }
      wob += 0.004 * (noise() - wob);
      const step = (f * (1 + wob * rough * 6)) / R;
      p = (p + step) % 1;
      // A saw without the glassy edge.
      let x = 2 * p - 1;
      if (p < step) x -= 2 * (p / step) - (p / step) ** 2 - 1;
      else if (p > 1 - step) x -= ((p - 1) / step) ** 2 + (2 * (p - 1)) / step + 1;
      if (rough) x *= 1 - rough * 0.6 * (0.5 + 0.5 * sin(PI * p * 2 + wob * 90));
      x += noise() * breath;
      y = 0;
      for (const [s, g] of holes) y += s.run(x) * g;
      d[from + i] += y * gain * e;
    }
    return this;
  }
  // A dry hinge: it sticks, and lets go, and sticks.
  groan(at, len, from, to, gain, wood = [420, 910, 1650]) {
    let t = 0;
    while (t < len) {
      const k = t / len;
      const f = (from + (to - from) * k) * between(0.93, 1.07);
      for (const w of wood) this.ring(at + t, w * (0.94 + k * 0.12), 0.018, gain * sin(PI * min(1, k + 0.05)) * between(0.4, 1));
      t += 1 / f;
    }
    return this;
  }
}

// -------------------------------------------------------------- what it's made of
const PLANK = [[96, 0.13, 0.8], [187, 0.09, 0.7], [316, 0.07, 0.6], [540, 0.05, 0.5], [905, 0.03, 0.3]];
const DOOR = [[74, 0.2, 0.8], [131, 0.15, 0.8], [242, 0.1, 0.65], [421, 0.07, 0.55], [760, 0.045, 0.34], [1280, 0.02, 0.14]];
const IRON = [[1130, 0.6, 0.5], [1871, 0.5, 0.45], [2688, 0.4, 0.4], [3910, 0.3, 0.3], [5290, 0.2, 0.2]];
const STEEL = [[2210, 1.1, 0.5], [3467, 0.9, 0.42], [4893, 0.7, 0.32], [6710, 0.5, 0.2], [8840, 0.3, 0.12]];
const CHINA = [[1510, 0.16, 0.7], [2660, 0.12, 0.5], [4180, 0.08, 0.3], [6020, 0.05, 0.16]];
const TIN = [[610, 0.12, 0.5], [1290, 0.1, 0.6], [2170, 0.08, 0.5], [3480, 0.06, 0.3]];
const PANE = [[2930, 0.09, 0.6], [4410, 0.07, 0.5], [6170, 0.05, 0.4], [8300, 0.03, 0.2]];
const coin = (w, at, gain, f = between(0.92, 1.1)) => w.body(at, [[4180 * f, 0.22, 0.6], [6890 * f, 0.18, 0.5], [9420 * f, 0.1, 0.3], [2360 * f, 0.05, 0.2]], gain).hiss(at, 0.003, gain * 0.6, 7000);
// Where the heel is, and then the rest of the shoe.
const TOE = () => between(0.045, 0.098);
const DOG = [[620, 2.4, 1], [1450, 3, 0.7], [2800, 3, 0.3]];

const BOOK = {
  // ==================================================================== floors
  "step-wood": [0.24, 0.044, 6, (w) => {
    const toe = TOE();
    w.body(0, PLANK, 0.5).hiss(0, 0.02, 0.5, 780, { type: "low" }).hiss(0, 0.007, 0.16, 2600);
    w.body(toe, PLANK, 0.2, 0.7).hiss(toe, 0.03, 0.18, 1100, { type: "low" });
    if (random() < 0.35) w.dust(0.02, 0.09, 5, 0.12, [900, 2200]);
  }],
  "step-stone": [0.2, 0.036, 6, (w) => {
    const toe = TOE();
    w.hiss(0, 0.026, 1.1, 1500, { q: 1.1 }).ring(0, 215, 0.05, 0.2).ring(0, 640, 0.025, 0.12).hiss(0, 0.008, 0.3, 4600);
    w.hiss(toe, 0.05, 0.42, 2600, { a: 0.006 }).dust(toe, 0.07, 9, 0.8, [3000, 7500]);
  }],
  "step-road": [0.2, 0.034, 6, (w) => {
    const toe = TOE();
    w.hiss(0, 0.035, 0.9, 1000, { type: "low" }).ring(0, 150, 0.05, 0.18).dust(0, 0.05, 12, 1.3, [2200, 6000]);
    w.hiss(toe, 0.06, 0.4, 1900, { a: 0.008 }).dust(toe, 0.08, 14, 1, [2600, 7000]);
  }],
  "step-tile": [0.18, 0.036, 6, (w) => {
    const toe = TOE();
    w.body(0, [[1180, 0.035, 0.5], [1960, 0.026, 0.4], [3320, 0.016, 0.3], [205, 0.06, 0.6]], 0.6).hiss(0, 0.006, 0.6, 3600);
    w.body(toe, [[1420, 0.02, 0.3], [2510, 0.015, 0.2]], 0.35).hiss(toe, 0.03, 0.12, 3900);
  }],
  "step-carpet": [0.18, 0.03, 5, (w) => {
    w.hiss(0, 0.09, 0.9, 360, { type: "low", a: 0.006 }).hiss(0, 0.08, 0.24, 1500, { a: 0.012 });
    w.hiss(TOE(), 0.08, 0.4, 260, { type: "low", a: 0.01 });
  }],
  "step-grass": [0.24, 0.032, 6, (w) => {
    w.hiss(0, 0.05, 0.5, 190, { type: "low", a: 0.005 }).hiss(0, 0.15, 0.34, 3300, { q: 0.6, a: 0.035, to: 4300, curve: 3 });
    w.dust(0, 0.16, 34, 0.75, [2000, 6200], { bell: true, size: 0.006, q: 1.4 });
  }],
  "step-leaves": [0.3, 0.04, 6, (w) => {
    w.hiss(0, 0.05, 0.4, 210, { type: "low" }).dust(0, 0.2, 46, 1.2, [1500, 7000], { size: 0.007, q: 1.6 });
    w.dust(0.02, 0.12, 12, 1.1, [900, 2400], { size: 0.009 }).hiss(0.01, 0.18, 0.2, 3800, { a: 0.03, curve: 3 });
    if (random() < 0.22) w.hiss(0.05, 0.006, 1.6, 2300, { q: 2 }).ring(0.05, 1500, 0.02, 0.4);
  }],
  "step-path": [0.22, 0.036, 6, (w) => {
    const toe = TOE();
    w.hiss(0, 0.06, 0.8, 420, { type: "low" }).ring(0, 105, 0.07, 0.2).dust(0, 0.09, 22, 1.7, [1500, 5600]);
    w.dust(toe, 0.1, 20, 1.5, [2000, 6400]).hiss(toe, 0.05, 0.2, 700, { type: "low" });
  }],
  "step-dirt": [0.2, 0.034, 6, (w) => {
    w.hiss(0, 0.07, 1, 420, { type: "low" }).ring(0, 92, 0.08, 0.24).dust(0.01, 0.1, 14, 1.2, [1000, 3600], { size: 0.006 });
    w.hiss(TOE(), 0.06, 0.35, 420, { type: "low", a: 0.006 });
  }],
  // The shoe goes in quite easily. It's the coming out.
  "step-mud": [0.34, 0.038, 6, (w) => {
    w.hiss(0, 0.07, 1, 330, { type: "low", a: 0.004 }).hiss(0.01, 0.1, 0.4, 900, { to: 420, q: 1.6 });
    const out = between(0.12, 0.16);
    w.hiss(out, 0.09, 0.5, 520, { to: 1500, q: 3, a: 0.02 }).drops(out - 0.03, 0.12, 7, 0.4, [260, 780], 0.035).hiss(out + 0.08, 0.02, 0.5, 1300, { q: 2 });
  }],
  "step-wet": [0.26, 0.038, 6, (w) => {
    const toe = TOE();
    w.hiss(0, 0.02, 0.8, 1300, { q: 1.1 }).ring(0, 200, 0.05, 0.14).hiss(0.004, 0.12, 0.5, 4400, { a: 0.008, to: 6200, curve: 4 });
    w.hiss(toe, 0.1, 0.3, 5200, { a: 0.012 }).drops(0.03, 0.17, 5, 0.22, [1300, 3400], 0.016);
  }],
  "step-puddle": [0.44, 0.05, 6, (w) => {
    w.hiss(0, 0.05, 0.9, 420, { type: "low" }).hiss(0.004, 0.22, 0.8, 1500, { to: 4200, a: 0.014, curve: 4 });
    w.drops(0.02, 0.2, 12, 0.4, [380, 1500], 0.04).drops(0.14, 0.26, 9, 0.2, [1500, 4200], 0.014);
  }],
  // It squeaks because it is being pressed together, grain by grain.
  "step-snow": [0.3, 0.04, 6, (w) => {
    w.hiss(0, 0.07, 0.5, 260, { type: "low", a: 0.01 }).dust(0, 0.2, 90, 1, [900, 3600], { size: 0.007, bell: true, q: 1.5 });
    let t = 0.02;
    for (let i = 0; t < 0.17; i++) (w.hiss(t, 0.009, 0.7 * between(0.5, 1), 1500 + i * 55, { q: 3 }), (t += between(0.006, 0.011)));
    w.hiss(0.02, 0.2, 0.16, 5200, { a: 0.05 });
  }],
  // ------------------------------------------------- what people wear and carry
  sandal: [0.1, 0.02, 4, (w) => w.hiss(0, 0.012, 1, 1700, { q: 1.4 }).ring(0, 480, 0.02, 0.5).hiss(0.004, 0.05, 0.16, 3000)],
  keys: [0.3, 0.012, 5, (w) => [0, 0.03, 0.055, 0.1].forEach((t) => coin(w, t + random() * 0.02, between(0.3, 1), between(0.6, 0.85)))],
  plate2: [0.26, 0.034, 4, (w) => w.body(0, IRON, 0.5, 0.35).body(0.05, IRON, 0.24, 0.2).hiss(0, 0.05, 0.4, 500, { type: "low" }).dust(0.02, 0.12, 7, 0.4, [2500, 5000])],
  pad: [0.07, 0.009, 5, (w) => w.hiss(0, 0.03, 1, 420, { type: "low", a: 0.003 }).hiss(0, 0.012, 0.12, 2600)],
  claws: [0.12, 0.012, 4, (w) => [0, 0.03, 0.05].forEach((t) => w.hiss(t, 0.004, between(0.5, 1), 5200, { q: 2 }).ring(t, 2900, 0.012, 0.2))],
  board: [0.6, 0.014, 5, (w) => w.groan(0, between(0.2, 0.45), between(60, 95), between(80, 130), 0.5, [310, 640, 1240])],

  // ==================================================================== a fight
  swing: [0.3, 0.05, 5, (w) => {
    const f = between(0.85, 1.2);
    w.hiss(0, 0.22, 1, 500 * f, { to: 2100 * f, q: 1.7, a: 0.09, curve: 3.4 }).hiss(0.03, 0.16, 0.3, 3600 * f, { a: 0.06, curve: 4 }).ring(0.07, 2600 * f, 0.1, 0.03);
  }],
  // His sleeves, mostly.
  swipe: [0.26, 0.04, 4, (w) => w.hiss(0, 0.18, 1, 380, { to: 1100, q: 1.3, a: 0.07 }).dust(0.05, 0.1, 10, 0.3, [1500, 3500], { size: 0.01 })],
  whoosh: [0.46, 0.06, 4, (w) => w.hiss(0, 0.42, 1, 240, { to: 1300, q: 1.4, a: 0.16, curve: 3.2 }).hiss(0.08, 0.3, 0.24, 2600, { a: 0.12 })],
  charge: [0.75, 0.06, 2, (w) => w.hiss(0, 0.62, 0.7, 210, { to: 780, q: 2, a: 0.5, curve: 0.6 }).ring(0, 90, 1.4, 0.3, { to: 165, a: 0.4 }).hiss(0.5, 0.24, 1, 800, { to: 3000, q: 1.5, a: 0.06 })],
  // Three weights of the same thing: a cut, a blow, and all of him.
  blow1: [0.24, 0.11, 5, (w) => w.hiss(0, 0.014, 1.4, 2300, { q: 0.9 }).ring(0, 185, 0.09, 0.6, { to: 95 }).ring(0, 520, 0.05, 0.4, { to: 260 }).hiss(0, 0.07, 1.2, 900, { type: "low" }).dust(0.004, 0.06, 9, 0.9, [1200, 3800])],
  blow2: [0.36, 0.16, 5, (w) => w.hiss(0, 0.018, 1.7, 1900, { q: 0.8 }).ring(0, 150, 0.17, 0.9, { to: 58 }).ring(0, 430, 0.08, 0.5, { to: 190 }).hiss(0, 0.13, 1.6, 700, { type: "low" }).hiss(0.012, 0.09, 1, 1100).dust(0.01, 0.12, 14, 0.6, [900, 3400])],
  blow3: [0.7, 0.21, 4, (w) => w.hiss(0, 0.024, 2.2, 1700, { q: 0.7 }).ring(0, 128, 0.34, 1.2, { to: 36 }).ring(0, 360, 0.12, 0.7, { to: 140 }).hiss(0, 0.24, 2, 560, { type: "low" }).hiss(0.015, 0.16, 1.4, 900).dust(0.03, 0.42, 34, 1.4, [500, 3600], { size: 0.012 })],
  // And what it landed in.
  "in-ice": [0.42, 0.07, 5, (w) => {
    w.hiss(0, 0.05, 0.8, 1400, { a: 0.004 }).dust(0, 0.1, 18, 0.8, [1800, 4200], { size: 0.007 });
    for (let i = 0; i < 9; i++) w.ring(0.01 + random() ** 1.6 * 0.24, between(3200, 7600), 0.05, between(0.06, 0.34));
  }],
  "in-coin": [0.6, 0.075, 5, (w) => { for (let i = 0; i < 9; i++) coin(w, random() ** 1.8 * 0.36, between(0.2, 0.9)); }],
  "in-paper": [0.4, 0.07, 5, (w) => w.hiss(0, 0.06, 1, 2700, { a: 0.003, q: 0.7 }).dust(0, 0.24, 40, 1, [2400, 7600], { size: 0.009, q: 1.1 }).hiss(0.05, 0.18, 0.4, 3900, { a: 0.03, to: 5600 })],
  "in-glass": [0.55, 0.075, 5, (w) => { w.body(0, PANE, 0.8).hiss(0, 0.01, 1, 5200); for (let i = 0; i < 12; i++) w.ring(random() ** 1.7 * 0.4, between(3000, 9500), 0.07, between(0.05, 0.3)); }],
  "in-mist": [0.6, 0.06, 4, (w) => w.hiss(0, 0.5, 1, 900, { to: 320, q: 3, a: 0.02, curve: 3.4 }).hiss(0, 0.4, 0.3, 2900, { to: 1300, q: 2, a: 0.06 }).ring(0, 330, 0.5, 0.1, { to: 210 })],
  // Him, and the iron he's wearing. It doesn't ring so much as refuse.
  "in-iron": [0.6, 0.08, 5, (w) => w.body(0, IRON.map(([a, b, c]) => [a * 0.62, b * 0.7, c]), 0.6).body(0.02, IRON, 0.2, 0.3).hiss(0, 0.01, 0.9, 3600).ring(0, 210, 0.12, 0.7, { to: 120 })],
  // The hands. Grave earth, and something under it.
  "in-soil": [0.34, 0.07, 5, (w) => w.hiss(0, 0.09, 1.2, 620, { type: "low" }).dust(0, 0.2, 34, 1.3, [700, 3400], { size: 0.009 }).hiss(0.01, 0.08, 0.5, 1000, { to: 460, q: 1.8 })],
  "in-cloth": [0.24, 0.06, 5, (w) => w.hiss(0, 0.06, 1, 900, { a: 0.002 }).dust(0, 0.13, 20, 0.6, [1100, 3000], { size: 0.01 }).ring(0, 230, 0.06, 0.5, { to: 130 })],
  // How each of them goes down.
  "end-ice": [1.1, 0.09, 3, (w) => { w.hiss(0, 0.2, 1.4, 240, { type: "low" }).ring(0, 88, 0.3, 1, { to: 44 }); for (let i = 0; i < 30; i++) w.ring(0.03 + random() ** 1.5 * 0.85, between(2400, 8200), 0.09, between(0.04, 0.32)); w.dust(0.02, 0.7, 60, 0.7, [1600, 6200], { size: 0.007 }); }],
  "end-coin": [1.5, 0.08, 3, (w) => {
    for (let i = 0; i < 22; i++) coin(w, random() ** 1.7 * 0.8, between(0.15, 0.9));
    // One of them always has to go round and round first.
    let [t, gap] = [0.72, 0.075];
    while (gap > 0.009) (coin(w, t, 0.4, 1.02), (t += gap), (gap *= 0.87));
  }],
  "end-paper": [1.3, 0.07, 3, (w) => { w.hiss(0, 0.12, 1.2, 520, { type: "low" }); for (let i = 0; i < 11; i++) { const t = random() ** 1.4 * 0.95; w.hiss(t, 0.16, between(0.2, 0.7), between(2600, 5200), { a: 0.04, to: between(3000, 6800), curve: 3 }).dust(t, 0.14, 9, 0.6, [2600, 7200], { size: 0.008 }); } }],
  "end-glass": [1.4, 0.09, 3, (w) => { w.body(0, PANE, 1.2).hiss(0, 0.05, 1.4, 3600).hiss(0, 0.16, 1, 260, { type: "low" }); for (let i = 0; i < 52; i++) w.ring(random() ** 1.9 * 1.1, between(2300, 10500), 0.08, between(0.04, 0.4)); }],
  "end-mist": [1.6, 0.06, 2, (w) => w.hiss(0, 1.4, 1, 1100, { to: 210, q: 3.4, a: 0.2, curve: 2.4 }).hiss(0.1, 1.2, 0.3, 2600, { to: 900, q: 2, a: 0.3 }).ring(0, 294, 1.5, 0.12, { to: 147, a: 0.1 })],
  "end-soil": [0.9, 0.08, 3, (w) => w.hiss(0, 0.2, 1.4, 420, { type: "low" }).dust(0, 0.62, 80, 1.3, [600, 3600], { size: 0.01 }).hiss(0.08, 0.3, 0.5, 900, { to: 380, q: 1.6, a: 0.05 })],
  "end-cloth": [0.7, 0.09, 3, (w) => w.hiss(0, 0.16, 1.4, 260, { type: "low" }).ring(0, 92, 0.24, 1, { to: 45 }).hiss(0.14, 0.12, 0.6, 330, { type: "low" }).dust(0, 0.34, 26, 0.5, [900, 2800], { size: 0.012 })],
  // --------------------------------------------------------------------- steel
  clang: [0.75, 0.1, 6, (w) => { const f = between(0.88, 1.15); w.body(0, IRON.map(([a, b, c]) => [a * f, b, c]), 0.55, 0.8).hiss(0, 0.009, 1, 5200).ring(0, 260, 0.08, 0.6).dust(0.004, 0.09, 8, 0.4, [4200, 9000]); }],
  // Exactly then. It sings, which is how you know.
  parry: [1.6, 0.13, 4, (w) => { const f = between(0.95, 1.06); w.body(0, STEEL.map(([a, b, c]) => [a * f, b, c]), 0.6).body(0.018, STEEL.map(([a, b, c]) => [a * f * 1.007, b, c]), 0.4).hiss(0, 0.012, 1.2, 6500).hiss(0.01, 0.24, 0.3, 4200, { to: 8500, q: 2, a: 0.02 }).ring(0, 190, 0.12, 0.7, { to: 90 }); }],
  // Only held off: the blade shakes, and most of it goes into his arms.
  block: [0.5, 0.12, 5, (w) => w.body(0, IRON, 0.4, 0.4).hiss(0, 0.014, 1, 2800).ring(0, 142, 0.16, 1.1, { to: 66 }).hiss(0, 0.1, 1, 480, { type: "low" }).dust(0.01, 0.1, 10, 0.4, [3000, 7000])],
  breaks: [0.8, 0.14, 3, (w) => w.body(0, IRON, 0.7, 0.7).ring(0, 120, 0.3, 1.3, { to: 42 }).hiss(0, 0.2, 1, 520, { type: "low" }).body(0.17, IRON.map(([a, b, c]) => [a * 0.8, b, c]), 0.3, 0.6).dust(0.03, 0.3, 16, 0.6, [2000, 6000])],
  blade: [1.4, 0.04, 2, (w) => w.hiss(0, 0.3, 0.5, 3200, { to: 7600, q: 2.4, a: 0.2, curve: 1.6 }).body(0.27, STEEL, 0.4)],
  slash: [0.4, 0.12, 5, (w) => w.hiss(0, 0.1, 1, 2700, { to: 1100, q: 1.2 }).hiss(0, 0.01, 0.9, 5200).ring(0, 170, 0.1, 0.7, { to: 80 }).body(0, STEEL, 0.12, 0.3).dust(0.01, 0.12, 12, 0.5, [1500, 4600])],
  thud: [0.62, 0.14, 5, (w) => w.ring(0, 112, 0.32, 1.2, { to: 38 }).ring(0, 330, 0.1, 0.6, { to: 130 }).hiss(0, 0.2, 1.9, 520, { type: "low" }).hiss(0, 0.018, 1.6, 1500).dust(0.03, 0.34, 24, 1.1, [500, 2800], { size: 0.012 })],
  punch: [0.26, 0.12, 5, (w) => w.hiss(0, 0.024, 1.8, 1300, { q: 0.8 }).ring(0, 172, 0.1, 0.8, { to: 76 }).ring(0, 480, 0.05, 0.4, { to: 240 }).hiss(0, 0.07, 1.1, 520, { type: "low" }).dust(0.01, 0.07, 8, 0.4, [900, 2200], { size: 0.01 })],
  hit: [0.26, 0.11, 5, (w) => w.hiss(0, 0.018, 1, 1500, { q: 0.8 }).ring(0, 165, 0.1, 1, { to: 80 }).hiss(0, 0.08, 1, 560, { type: "low" })],
  // Him, this time. The air goes out before the noise does.
  hurt: [0.5, 0.13, 4, (w) => w.ring(0, 138, 0.16, 1.3, { to: 54 }).hiss(0, 0.1, 1.2, 460, { type: "low" }).hiss(0, 0.012, 0.7, 1800).cry(0.03, 0.2, [between(150, 172), 138, 104], 0.5, [[560, 2.4, 1], [1180, 3, 0.6], [2500, 3, 0.2]], { breath: 0.7, rough: 0.5, a: 0.015, r: 0.7 })],
  tumble: [0.6, 0.075, 4, (w) => [0, 0.1, 0.21, 0.34].forEach((t, i) => w.hiss(t, 0.1, 0.7 - i * 0.1, 900 - i * 130, { a: 0.012 }).ring(t + 0.02, 120 - i * 12, 0.09, 0.9 - i * 0.18, { to: 66 }).dust(t, 0.12, 12, 0.5, [1100, 4200], { size: 0.008 }))],
  land: [0.36, 0.09, 5, (w) => w.ring(0, 118, 0.15, 1.2, { to: 56 }).hiss(0, 0.11, 1.2, 380, { type: "low" }).hiss(0.012, 0.07, 0.34, 1500).dust(0.02, 0.18, 14, 0.4, [1200, 4200])],
  gallop: [0.95, 0.12, 3, (w) => [0, 0.1, 0.19, 0.44, 0.54, 0.63].forEach((t, i) => w.ring(t, 132 - (i % 3) * 14, 0.1, 1, { to: 62 }).hiss(t, 0.06, 1, 520, { type: "low" }).ring(t, 720, 0.025, 0.3).dust(t + 0.01, 0.09, 8, 0.5, [1300, 4200]))],
  // --------------------------------------------------------------- their voices
  yelp: [0.36, 0.06, 4, (w) => { const f = between(0.85, 1.1); w.cry(0, 0.24, [620 * f, 1180 * f, 820 * f, 520 * f], 1, DOG, { rough: 0.3, breath: 0.2, a: 0.012, r: 0.6 }); }],
  growl: [1, 0.05, 4, (w) => w.cry(0, between(0.7, 0.95), [68, 84, 76, 92], 1, [[310, 2, 1], [760, 2.6, 0.7], [1700, 3, 0.4]], { rough: 1, breath: 0.35, a: 0.16, r: 0.3, shake: between(23, 29) })],
  snap: [0.2, 0.08, 4, (w) => w.hiss(0, 0.008, 1, 2600, { q: 1.4 }).ring(0, 1240, 0.018, 0.6).ring(0, 420, 0.03, 0.7).cry(0.01, 0.13, [240, 170, 120], 0.5, DOG, { rough: 0.9, breath: 0.5, a: 0.01, r: 0.6 })],
  howl: [2.9, 0.045, 3, (w) => {
    const f = between(0.92, 1.08);
    w.cry(0, 2.5, [290 * f, 450 * f, 545 * f, 540 * f, 500 * f, 330 * f], 1, [[560, 3, 1], [1120, 4, 0.5], [2300, 4, 0.12]], { breath: 0.1, vib: [5.2, 0.012], a: 0.25, r: 0.35 });
    w.cry(0.9, 1.9, [210 * f, 360 * f, 410 * f, 300 * f], 0.36, [[480, 3, 1], [1000, 4, 0.4]], { breath: 0.12, vib: [4.6, 0.014], a: 0.4, r: 0.4 });
  }],
  low: [2, 0.036, 3, (w) => w.ring(0, 58, 1.9, 1, { to: 43, a: 0.2 }).ring(0, 87, 1.6, 0.4, { to: 62, a: 0.3 }).hiss(0, 1.7, 0.8, 130, { to: 74, q: 1.4, a: 0.4, curve: 2 }).hiss(0.1, 1.5, 0.6, 520, { to: 340, a: 0.5, q: 2, curve: 2.4 }).cry(0, 1.8, [66, 58, 49], 0.5, [[420, 3, 1], [900, 3, 0.4]], { rough: 0.8, breath: 0.2, a: 0.4, r: 0.4 })],
  static: [0.8, 0.055, 3, (w) => { w.hiss(0, 0.6, 0.5, 5200, { type: "high", a: 0.01, curve: 3 }).hiss(0, 0.5, 0.8, 900, { a: 0.03 }); for (let i = 0; i < 40; i++) w.hiss(random() * 0.6, between(0.002, 0.02), between(0.3, 1.4), between(900, 7000), { q: 3 }); }],
  heart: [0.5, 0.08, 2, (w) => w.ring(0, 58, 0.14, 0.8, { to: 41, a: 0.008 }).hiss(0, 0.07, 0.5, 480, { q: 0.8, a: 0.008 }).ring(0.19, 52, 0.15, 0.6, { to: 38, a: 0.01 }).hiss(0.19, 0.07, 0.34, 420, { q: 0.8, a: 0.01 })],
  breath: [2.2, 0.03, 2, (w) => w.hiss(0, 0.8, 0.7, 900, { to: 1900, q: 1.3, a: 0.6, curve: 0.8 }).hiss(1, 1.1, 1, 1300, { to: 520, q: 1.2, a: 0.2, curve: 2.4 })],
  // Cold that has made up its mind.
  wind: [1.9, 0.05, 3, (w) => w.hiss(0, 1.7, 1, 380, { to: 820, q: 2.6, a: 0.7, curve: 1.7 }).hiss(0.2, 1.4, 0.3, 1500, { to: 2300, q: 5, a: 0.6, curve: 2 })],
  gust: [2.4, 0.035, 3, (w) => w.hiss(0, 2.2, 1, 260, { to: 620, q: 1.4, a: 1, curve: 1.6 }).hiss(0.4, 1.7, 0.22, 2400, { a: 0.8, q: 0.8, curve: 2 })],

  // ==================================================================== weather
  thunder: [6.5, 0.11, 3, (w) => {
    // It's behind the hills, so there is no crack, only the hills handing it on.
    const near = random() < 0.4;
    if (near) w.hiss(0, 0.9, 0.8, 1100, { to: 190, q: 0.7, a: 0.06, curve: 4 }).dust(0.02, 0.5, 40, 0.7, [260, 1100], { size: 0.03 });
    for (let i = 0, t = 0; i < 9; i++) (w.hiss(t, between(1.2, 2.4), between(0.5, 1.2) * (1 - i * 0.08), between(170, 420), { to: between(60, 120), q: 0.8, type: "low", a: between(0.12, 0.4), curve: 3.4 }), (t += between(0.2, 0.62)));
    w.ring(0.05, 44, 3.6, 0.14, { to: 31, a: 0.3 });
  }],
  splash: [0.6, 0.06, 5, (w) => w.hiss(0, 0.06, 1, 460, { type: "low" }).hiss(0.004, 0.3, 1, 1300, { to: 4600, a: 0.02, curve: 4 }).drops(0.02, 0.28, 16, 0.4, [340, 1500], 0.045).drops(0.2, 0.36, 14, 0.2, [1500, 4600], 0.014)],
  drip: [0.3, 0.022, 5, (w) => { const f = between(900, 1700); w.bub(0.012, f, 0.07, 1).hiss(0, 0.006, 0.4, 3600).bub(0.09, f * 1.5, 0.03, 0.2); }],
  drops: [0.9, 0.02, 4, (w) => { for (const t of [0, 0.31, 0.52, 0.7]) w.bub(t + random() * 0.07, between(1000, 2400), 0.05, between(0.4, 1)).hiss(t, 0.005, 0.2, 4200); }],
  gutter: [1.3, 0.024, 4, (w) => w.hiss(0, 1.2, 0.12, 1500, { a: 0.3, curve: 1.5, q: 1.2 }).drops(0, 1.1, 30, 0.6, [420, 1500], 0.05).drops(0, 1.1, 8, 0.3, [190, 330], 0.09)],
  plop: [0.6, 0.05, 4, (w) => w.bub(0.01, between(250, 340), 0.16, 1.2).hiss(0, 0.05, 0.6, 1300).drops(0.05, 0.3, 9, 0.3, [600, 2300], 0.03)],
  leaves: [1.7, 0.02, 3, (w) => { for (let i = 0; i < 5; i++) w.hiss(i * 0.24, 0.6, between(0.2, 0.6), between(2300, 4200), { a: 0.25, q: 0.8, curve: 2 }); w.dust(0, 1.4, 70, 0.6, [2200, 6400], { bell: true, size: 0.008 }); }],
  leaf: [0.4, 0.03, 4, (w) => w.dust(0, 0.24, 26, 1, [2200, 6800], { size: 0.008 }).hiss(0, 0.2, 0.4, 3600, { a: 0.03 })],
  twig: [0.2, 0.045, 5, (w) => w.hiss(0, 0.005, 1.4, 2500, { q: 1.6 }).body(0, [[1180, 0.03, 0.7], [2240, 0.02, 0.5], [640, 0.03, 0.4]], 0.7).dust(0.01, 0.07, 6, 0.8, [1600, 4200])],
  wave: [3, 0.035, 2, (w) => w.hiss(0, 2.7, 1, 420, { to: 900, q: 0.6, a: 1, curve: 2 }).hiss(0.8, 2, 0.5, 2600, { to: 4600, a: 0.6, q: 0.7, curve: 3 })],
  cast: [0.7, 0.035, 3, (w) => w.hiss(0, 0.24, 1, 800, { to: 3200, q: 2, a: 0.12 }).dust(0.16, 0.45, 34, 0.5, [2800, 4400], { size: 0.003, bell: true })],

  // ==================================================================== doors
  door: [0.75, 0.07, 4, (w) => w.hiss(0, 0.02, 0.4, 2100, { q: 1.4 }).groan(0.03, between(0.18, 0.32), between(70, 100), between(100, 150), 0.3).body(0.4, DOOR, 0.8).hiss(0.4, 0.05, 0.7, 420, { type: "low" }).body(0.42, IRON, 0.08, 0.15).hiss(0.42, 0.01, 0.5, 2500)],
  // Every place has its own way of letting him in.
  "door-heavy": [1.3, 0.085, 3, (w) => w.body(0, IRON, 0.2, 0.2).hiss(0, 0.014, 0.8, 1700).groan(0.08, 0.55, 40, 72, 0.5, [260, 540, 1120]).body(0.78, DOOR.map(([a, b, c]) => [a * 0.7, b * 1.8, c]), 1.1).hiss(0.78, 0.12, 1.2, 330, { type: "low" }).body(0.8, IRON, 0.08, 0.2)],
  "door-old": [1.3, 0.06, 3, (w) => w.groan(0, 0.85, 44, 128, 0.6, [360, 780, 1500]).body(0.95, DOOR, 0.6).hiss(0.95, 0.06, 0.5, 500, { type: "low" })],
  // Forty strings of beads, all talking at once.
  "door-beads": [1.2, 0.04, 4, (w) => { for (let i = 0; i < 64; i++) { const t = random() ** 1.5 * 0.95; w.ring(t, between(1500, 3300), 0.022, between(0.1, 0.5)).hiss(t, 0.003, between(0.2, 0.7), between(2800, 5200)); } }],
  "door-glass": [1.7, 0.05, 3, (w) => (w.hiss(0, 0.3, 0.3, 700, { a: 0.1 }).body(0.02, IRON, 0.1, 0.1), [0.12, 0.21, 0.33].forEach((t, i) => w.body(t, [[2093, 1, 0.5], [4186, 0.6, 0.25], [5650, 0.4, 0.16]], 0.5 - i * 0.12)), w.hiss(0.86, 0.05, 0.8, 420, { type: "low" }).body(0.86, PANE, 0.1))],
  // The kind you push with a shoulder. It comes back, twice.
  "door-swing": [1.6, 0.045, 3, (w) => [0, 0.5, 0.86].forEach((t, i) => w.hiss(t, 0.24, 0.8 - i * 0.25, 420, { to: 760, a: 0.07 }).hiss(t + 0.2, 0.04, 1 - i * 0.3, 360, { type: "low" }).groan(t, 0.12, 70, 95, 0.12 - i * 0.03, [900, 1700]))],
  "door-iron": [2, 0.08, 2, (w) => w.groan(0, 0.8, 34, 58, 0.5, [330, 870, 1960]).body(0.95, IRON.map(([a, b, c]) => [a * 0.42, b * 2, c]), 0.9).hiss(0.95, 0.1, 1, 460, { type: "low" }).body(1.12, IRON, 0.16, 0.3)],
  // An empty oil drum. He is right, it's a good kick.
  drum: [0.9, 0.09, 4, (w) => w.ring(0, 98, 0.5, 1.1, { to: 82 }).body(0, [[233, 0.42, 0.8], [391, 0.3, 0.6], [688, 0.2, 0.4], [1240, 0.1, 0.2]], 0.8).hiss(0, 0.01, 0.7, 1500)],
  rustle: [0.7, 0.03, 5, (w) => w.dust(0, 0.5, 60, 1, [1800, 6400], { size: 0.008, bell: true }).hiss(0, 0.45, 0.3, 3000, { a: 0.12, curve: 2.4 })],
  puff: [0.9, 0.018, 3, (w) => w.hiss(0, 0.8, 1, 1100, { to: 620, q: 1, a: 0.12, curve: 2.6 })],
  shut: [1, 0.085, 3, (w) => w.groan(0, 0.42, 110, 70, 0.26).body(0.5, DOOR, 1).hiss(0.5, 0.07, 1, 360, { type: "low" }).body(0.57, IRON, 0.12, 0.14).hiss(0.57, 0.01, 0.8, 2700).body(0.66, IRON, 0.07, 0.1)],
  knock: [0.8, 0.09, 4, (w) => [0, 0.23, 0.46].forEach((t) => w.body(t + random() * 0.015, DOOR, between(0.8, 1.05)).hiss(t, 0.02, 0.5, 900))],
  // Always the same knock. It's practically his name.
  rap: [1.5, 0.08, 2, (w) => [0, 0.2, 0.31, 0.42, 0.64, 1, 1.2].forEach((t, i) => w.body(t, DOOR, i === 0 || i > 4 ? 1 : 0.65, 0.8).hiss(t, 0.016, 0.45, 1200))],
  creak: [1.2, 0.03, 5, (w) => { const up = random() < 0.5; w.groan(0, between(0.5, 0.95), up ? 48 : 105, up ? 118 : 56, 0.6, any([[380, 820, 1500], [460, 980, 1900], [330, 700, 1350]])); }],
  handle: [0.4, 0.045, 3, (w) => w.groan(0, 0.1, 150, 210, 0.2, [900, 1900]).body(0.11, IRON, 0.3, 0.12).hiss(0.11, 0.012, 0.8, 1900)],
  latch: [0.35, 0.055, 3, (w) => w.hiss(0, 0.007, 1, 3200, { q: 1.4 }).body(0, IRON, 0.25, 0.14).body(0.07, DOOR, 0.3, 0.5).hiss(0.07, 0.014, 0.8, 1300)],
  click: [0.12, 0.045, 5, (w) => w.hiss(0, 0.005, 1, 2700, { q: 1.6 }).ring(0, between(1300, 1800), 0.02, 0.5).hiss(0.035, 0.005, 0.5, 1900, { q: 1.6 })],
  switch: [0.2, 0.05, 3, (w) => w.hiss(0, 0.005, 1, 2200, { q: 1.4 }).body(0, [[860, 0.03, 0.7], [1730, 0.02, 0.5], [310, 0.03, 0.5]], 0.8).hiss(0.03, 0.005, 0.5, 3300)],
  farstep: [2.1, 0.02, 3, (w) => [0, 0.52, 1.02, 1.55].forEach((t, i) => w.body(t + random() * 0.03, PLANK, 0.9 - i * 0.17).hiss(t, 0.05, 0.6 - i * 0.1, 300, { type: "low" }))],
  boots: [1.3, 0.03, 2, (w) => [0, 0.5, 1].forEach((t, i) => (w.hiss(t, 0.09, 1 - i * 0.2, 330, { type: "low" }).ring(t, 120, 0.07, 0.6), coin(w, t + 0.07, 0.05, 0.6), coin(w, t + 0.1, 0.03, 0.7)))],
  jog: [1, 0.026, 2, (w) => [0, 0.19, 0.38, 0.57, 0.76].forEach((t, i) => w.hiss(t, 0.05, 1 - i * 0.12, 460, { type: "low" }).ring(t, 160, 0.05, 0.5))],
  neighbour: [1.6, 0.022, 3, (w) => (w.body(0, DOOR, 0.7), w.body(0.6, DOOR, 0.5), w.cry(0.95, 0.5, [150, 176, 128], 0.2, [[430, 3, 1]], { breath: 0.02 }))],
  pipe: [1.4, 0.02, 3, (w) => w.body(0, [[196, 0.7, 1], [523, 0.4, 0.5], [1010, 0.2, 0.3]], 0.8).body(between(0.5, 0.8), [[196, 0.5, 1], [523, 0.2, 0.3]], 0.4)],
  trolley: [1.7, 0.016, 2, (w) => { for (let i = 0; i < 11; i++) w.hiss(i * 0.14, 0.014, between(0.5, 1), 1500 + (i % 2) * 600, { q: 1.6 }).ring(i * 0.14, 640, 0.03, 0.3); w.groan(0.2, 1.1, 32, 40, 0.1, [2300, 3500]); }],
  chain: [0.8, 0.03, 4, (w) => { for (let i = 0; i < 12; i++) w.body(random() * 0.6, IRON.map(([a, b, c]) => [a * between(1.1, 1.9), b, c]), between(0.1, 0.5), 0.14); }],
  frame: [0.4, 0.024, 3, (w) => w.body(0, PLANK, 0.7).hiss(0.04, 0.1, 0.3, 1600)],

  // =================================================================== on a desk
  tap: [0.12, 0.034, 6, (w) => w.body(0, [[between(560, 700), 0.045, 1], [1420, 0.02, 0.35], [2600, 0.012, 0.15]], 0.8).hiss(0, 0.004, 0.4, 3000)],
  put: [0.2, 0.05, 5, (w) => w.body(0, PLANK, 0.6, 0.6).hiss(0, 0.012, 0.8, 1300).hiss(0.03, 0.03, 0.2, 2100)],
  pick: [0.16, 0.036, 4, (w) => w.hiss(0, 0.05, 0.6, 1700, { a: 0.012 }).ring(0.03, 420, 0.03, 0.5).hiss(0.03, 0.006, 0.6, 2600)],
  sheet: [0.4, 0.04, 6, (w) => { for (let i = 0; i < 3; i++) w.hiss(i * between(0.05, 0.09), between(0.08, 0.16), between(0.4, 1), between(2600, 4800), { a: 0.02, to: between(3600, 6400), curve: 3 }); w.dust(0, 0.24, 26, 0.9, [3000, 8000], { size: 0.005 }); }],
  page: [0.42, 0.038, 5, (w) => w.hiss(0, 0.24, 1, 2100, { to: 5200, a: 0.1, q: 0.9, curve: 2.4 }).dust(0.02, 0.24, 18, 0.7, [2800, 7000]).hiss(0.23, 0.04, 0.6, 1500)],
  stack: [0.5, 0.08, 3, (w) => w.body(0, PLANK, 0.8).hiss(0, 0.14, 1.4, 380, { type: "low" }).hiss(0.01, 0.12, 0.5, 2800).hiss(0.16, 0.09, 0.3, 4400, { a: 0.02 })],
  rub: [0.26, 0.032, 5, (w) => w.hiss(0, 0.2, 1, 2300, { to: 3300, a: 0.06, q: 1.1, curve: 2 }).dust(0, 0.18, 14, 0.4, [2500, 5600], { bell: true })],
  ink: [0.5, 0.1, 3, (w) => w.body(0, PLANK, 1).ring(0, 88, 0.16, 1, { to: 55 }).hiss(0, 0.012, 0.9, 1600).groan(0.02, 0.05, 170, 260, 0.1, [1900, 3100]).hiss(0.22, 0.06, 0.18, 3300, { a: 0.02 })],
  chair: [0.6, 0.045, 3, (w) => w.groan(0, 0.3, 90, 66, 0.4, [300, 610, 1100]).hiss(0.04, 0.3, 0.4, 700, { a: 0.08 }).body(0.36, PLANK, 0.5)],
  joints: [0.5, 0.045, 3, (w) => [0, 0.05, 0.34].forEach((t) => w.hiss(t, 0.004, 1, 1700, { q: 1.6 }).ring(t, between(800, 1300), 0.014, 0.8))],
  mouse: [0.14, 0.03, 4, (w) => w.hiss(0, 0.004, 1, 3600, { q: 1.6 }).ring(0, 1900, 0.01, 0.4).hiss(0.075, 0.004, 0.6, 4500, { q: 1.6 })],
  wheel: [0.05, 0.016, 4, (w) => w.hiss(0, 0.004, 1, 2500, { q: 2 }).ring(0, 1200, 0.008, 0.4)],
  key: [0.15, 0.03, 8, (w) => clack(w, 0)],
  space: [0.17, 0.034, 3, (w) => clack(w, 0, 0.7)],
  enter: [0.22, 0.046, 3, (w) => clack(w, 0, 1.1).body(0, PLANK, 0.2)],
  typing: [2.2, 0.03, 4, (w) => {
    let at = 0;
    for (let i = floor(between(7, 13)); i > 0 && at < 1.8; i--) (clack(w, at, random() < 0.18 ? 0.7 : 0, between(0.7, 1)), (at += between(0.07, 0.17) + (random() < 0.12 ? 0.16 : 0)));
    if (random() < 0.4) clack(w, at + 0.05, 1.1, 1.2);
  }],
  shutter: [0.3, 0.05, 3, (w) => w.hiss(0, 0.008, 1, 4200, { q: 1.2 }).body(0, IRON, 0.15, 0.08).hiss(0.03, 0.05, 0.3, 5600).hiss(0.1, 0.009, 0.8, 2700, { q: 1.2 }).ring(0.1, 900, 0.03, 0.3)],
  clock: [2, 0.014, 2, (w) => [0, 0.5, 1, 1.5].forEach((t, i) => w.body(t, [[i % 2 ? 1720 : 2080, 0.02, 0.7], [3900, 0.012, 0.4], [610, 0.03, 0.4]], 0.7).hiss(t, 0.003, 0.7, 4600))],
  coin1: [0.4, 0.034, 6, (w) => coin(w, 0, 1).hiss(0.004, 0.02, 0.2, 1500)],
  coin: [0.9, 0.05, 3, (w) => { let [t, gap] = [0, 0.13]; while (gap > 0.012) (coin(w, t, 0.4 + gap * 3, 1), (t += gap), (gap *= 0.8)); }],
  jingle: [0.5, 0.03, 4, (w) => { for (let i = 0; i < 6; i++) coin(w, random() * 0.24, between(0.3, 1), between(0.6, 0.9)); }],
  can: [1.6, 0.022, 3, (w) => { let t = 0; for (let i = 0; i < 7; i++) (w.body(t, TIN, between(0.4, 1), 0.7).hiss(t, 0.006, 0.4, 2600), (t += between(0.08, 0.26))); }],
  bag: [0.5, 0.036, 5, (w) => { for (let i = 0; i < 7; i++) { const t = random() * 0.32; w.dust(t, 0.07, 12, 1, [2600, 8200], { size: 0.004, q: 1.4 }).hiss(t, 0.05, 0.24, 4200, { a: 0.01 }); } }],

  // ==================================================================== a kitchen
  // A full plate over dry wood, and over a cloth, and slower.
  slide: [2.5, 0.024, 2, (w) => w.hiss(0, 2.2, 1, 1000, { to: 520, q: 1.5, a: 0.55, curve: 2.6 }).hiss(0.05, 1.9, 0.3, 2700, { to: 1900, a: 0.45, curve: 3 }).dust(0.1, 1.7, 44, 0.45, [1300, 3600], { bell: true, size: 0.006 }).body(0, CHINA, 0.1).body(2.15, CHINA, 0.05)],
  cup: [0.35, 0.036, 6, (w) => w.body(0, CHINA, 0.7).ring(0, 330, 0.03, 0.4).hiss(0, 0.004, 0.4, 4200)],
  plate: [0.6, 0.045, 4, (w) => (w.body(0, CHINA.map(([a, b, c]) => [a * 0.74, b * 2.2, c]), 0.7).body(0, PLANK, 0.3, 0.5), w.body(between(0.05, 0.09), CHINA.map(([a, b, c]) => [a * 0.76, b, c]), 0.24))],
  spoon: [0.6, 0.024, 5, (w) => [0, 0.14, 0.3].forEach((t) => w.body(t + random() * 0.03, CHINA.map(([a, b, c]) => [a * 1.5, b * 1.3, c]), between(0.5, 1)))],
  stick: [0.2, 0.03, 4, (w) => w.hiss(0, 0.005, 1, 2700, { q: 1.6 }).body(0, [[1260, 0.03, 0.7], [2420, 0.02, 0.4]], 0.7).ring(0.03, 1300, 0.02, 0.2)],
  glass: [0.1, 0.02, 4, (w) => w.ring(0, between(950, 1200), 0.03, 0.8).hiss(0, 0.004, 0.4, 2300)],
  water: [1.7, 0.045, 3, (w) => { for (let i = 0; i < 90; i++) { const k = random(); w.bub(k * 1.4, between(260, 700) * (1 + k * 1.1), between(0.02, 0.07), between(0.15, 0.7)); } w.hiss(0, 1.5, 0.36, 1500, { to: 2600, a: 0.1, curve: 1, q: 0.8 }).drops(1.4, 0.24, 4, 0.5, [900, 1700]); }],
  fire: [1, 0.045, 3, (w) => (w.hiss(0, 0.005, 1, 3000, { q: 1.4 }).body(0, IRON, 0.1, 0.08), w.hiss(0.16, 0.005, 1, 3000, { q: 1.4 }), w.hiss(0.2, 0.3, 1.5, 200, { to: 420, type: "low", a: 0.05 }).hiss(0.2, 0.7, 0.3, 900, { a: 0.08, curve: 2 }))],
  match: [0.9, 0.04, 3, (w) => w.dust(0, 0.12, 34, 1.2, [3000, 7600]).hiss(0.1, 0.24, 1, 4200, { to: 1500, a: 0.02 }).hiss(0.16, 0.66, 0.34, 700, { a: 0.06, curve: 2.4 })],
  lighter: [0.9, 0.036, 3, (w) => [0, 0.17].forEach((t, i) => (w.dust(t, 0.035, 14, 1.3, [3500, 8000]), i && w.hiss(t + 0.03, 0.55, 0.5, 800, { a: 0.03, curve: 3 })))],
  sizzle: [1.3, 0.045, 3, (w) => w.hiss(0, 1.2, 0.5, 5200, { type: "high", a: 0.02, curve: 2.6 }).dust(0, 1.1, 150, 1.1, [2600, 9000], { size: 0.003 }).drops(0, 0.7, 14, 0.24, [420, 1300])],
  sip: [0.4, 0.024, 4, (w) => w.hiss(0, 0.24, 1, 1500, { to: 2700, q: 3.4, a: 0.1, curve: 1.6 }).drops(0.05, 0.2, 6, 0.4, [600, 1500], 0.02).bub(0.29, 270, 0.06, 0.8)],
  bite: [0.5, 0.05, 4, (w) => [0, 0.14, 0.27].forEach((t, i) => w.dust(t, 0.07, 22, 1.2 - i * 0.2, [900, 4600], { size: 0.007 }).hiss(t, 0.05, 0.5, 520, { type: "low" }))],
  chew: [0.8, 0.02, 4, (w) => [0, 0.27, 0.52].forEach((t) => w.dust(t, 0.08, 12, 1, [600, 2200], { size: 0.01, bell: true }).hiss(t, 0.07, 0.6, 420, { type: "low", a: 0.02 }))],

  // ======================================================================= cloth
  cloth: [0.34, 0.032, 7, (w) => { const f = between(0.8, 1.2); w.hiss(0, between(0.14, 0.24), 1, 900 * f, { to: 1700 * f, a: 0.05, q: 0.7, curve: 2.6 }).dust(0, 0.2, 16, 0.4, [1400, 4000], { size: 0.009, bell: true }); }],
  turn: [0.24, 0.028, 4, (w) => w.hiss(0, 0.13, 1, 1100, { a: 0.04 }).hiss(0.1, 0.06, 0.6, 1900, { a: 0.01 })],
  slip: [0.26, 0.024, 4, (w) => w.hiss(0, 0.2, 1, 1700, { to: 2700, a: 0.07, q: 0.9, curve: 2 })],
  sit: [0.6, 0.045, 4, (w) => w.hiss(0, 0.18, 0.7, 1100, { a: 0.05 }).ring(0.1, 95, 0.12, 1, { to: 60 }).hiss(0.1, 0.1, 1, 280, { type: "low" }).groan(0.13, 0.15, 60, 90, 0.16, [340, 690])],
  springs: [0.7, 0.045, 4, (w) => { w.hiss(0, 0.2, 1.2, 230, { type: "low", a: 0.02 }).hiss(0, 0.16, 0.3, 1300, { a: 0.03 }); for (let i = 0; i < 5; i++) w.ring(0.04 + i * between(0.04, 0.07), between(520, 980), 0.16, between(0.03, 0.12), { to: between(430, 1050) }); }],
  blanket: [1.2, 0.03, 3, (w) => { for (let i = 0; i < 4; i++) w.hiss(i * 0.2, 0.42, between(0.5, 1), between(700, 1300), { a: 0.14, q: 0.6, curve: 2 }); }],
  tape: [0.3, 0.06, 2, (w) => w.hiss(0, 0.008, 1, 1600).body(0, [[520, 0.05, 0.8], [1130, 0.03, 0.4]], 0.7).hiss(0.12, 0.01, 1, 1100).body(0.12, PLANK, 0.5, 0.5)],

  // ===================================================================== animals
  paws: [0.5, 0.014, 4, (w) => [0, 0.09, 0.17, 0.27, 0.36].forEach((t) => w.hiss(t + random() * 0.015, 0.035, between(0.6, 1), 480, { type: "low" }).hiss(t, 0.006, 0.12, 3600))],
  lap: [0.9, 0.018, 4, (w) => [0, 0.2, 0.4, 0.6].forEach((t) => w.bub(t, between(700, 1100), 0.03, 1).hiss(t, 0.03, 0.4, 2300, { a: 0.006 }))],
  dog: [0.8, 0.02, 4, (w) => { const f = between(0.85, 1.15); for (const t of random() < 0.5 ? [0, 0.3] : [0]) w.cry(t, 0.16, [360 * f, 520 * f, 300 * f], 1, DOG, { rough: 0.7, breath: 0.4, a: 0.012, r: 0.6 }); }],
  goat: [0.8, 0.03, 4, (w) => w.cry(0, between(0.45, 0.7), [410, 430, 380], 1, [[680, 3, 1], [1650, 3.5, 0.8], [2700, 4, 0.4]], { rough: 0.3, breath: 0.12, shake: 9.5, a: 0.03, r: 0.3 })],
  moo: [1.8, 0.026, 3, (w) => w.cry(0, 1.6, [104, 142, 146, 112], 1, [[330, 2.6, 1], [780, 3, 0.5], [1900, 3, 0.1]], { rough: 0.2, breath: 0.1, a: 0.2, r: 0.35 })],
  crow: [1, 0.022, 4, (w) => [0, 0.38].forEach((t) => w.cry(t, 0.26, [500, 590, 430], 1, [[1050, 2.4, 1], [1750, 3, 0.8], [3100, 3, 0.4]], { rough: 1, breath: 0.5, a: 0.02, r: 0.4 }))],
  rooster: [1.9, 0.018, 2, (w) => [[0, 0.16, [480, 640, 610]], [0.22, 0.13, [640, 760, 720]], [0.4, 0.2, [700, 900, 880]], [0.62, 0.95, [880, 940, 820, 520]]].forEach(([t, n, way]) => w.cry(t, n, way, 1, [[950, 2.4, 1], [1900, 3, 0.8], [3000, 3, 0.4]], { rough: 0.5, breath: 0.15, a: 0.02, r: 0.3 }))],
  gull: [1.5, 0.018, 3, (w) => [0, 0.42, 0.8].forEach((t, i) => w.cry(t, 0.34, [900, 1240 - i * 60, 760], 1 - i * 0.2, [[1300, 3, 1], [2500, 3, 0.7]], { rough: 0.4, breath: 0.15, a: 0.03, r: 0.5 }))],
  owl: [1.4, 0.022, 3, (w) => [[0, 0.24, 1], [0.38, 0.12, 0.6], [0.54, 0.6, 1]].forEach(([t, n, g]) => w.cry(t, n, [370, 396, 350], g, [[395, 4, 1]], { breath: 0.14, vib: [6, 0.01], a: 0.05, r: 0.5 }))],
  frog: [0.7, 0.014, 4, (w) => { const f = between(0.8, 1.25); for (let i = 0; i < 3; i++) w.cry(i * 0.17, 0.12, [190 * f, 240 * f], 1, [[620 * f, 5, 1], [1600 * f, 5, 0.6]], { rough: 0.5, shake: 58, a: 0.01, r: 0.4 }); }],
  gecko: [2.6, 0.016, 2, (w) => { for (let i = 0; i < 4; i++) w.cry(i * 0.6, 0.1, [560, 740, 620], 1, [[900, 3, 1], [2200, 4, 0.6]], { rough: 0.6, a: 0.008, r: 0.5 }).cry(i * 0.6 + 0.17, 0.2, [430, 400, 330], 0.9, [[620, 3, 1], [1500, 4, 0.5]], { rough: 0.6, a: 0.01, r: 0.5 }); }],
  rat: [0.7, 0.014, 4, (w) => { for (let i = 0; i < 9; i++) w.hiss(i * 0.05 + random() * 0.02, 0.006, between(0.4, 1), 4400, { q: 2 }); w.ring(0.5, 3300, 0.06, 0.4, { to: 4100 }); }],
  // The night watch, on a hollow log.
  // From far away it's always the same word: all safe (kentong.js).
  kentongan: [2.3, 0.026, 2, (w) => [0, 0.56, 1.12, 1.68].forEach((t) => tok(w, t))],
  kentong: [0.5, 0.026, 1, (w) => tok(w, 0)],
};
const tok = (w, t) => w.body(t, [[395, 0.12, 1], [822, 0.07, 0.5], [1490, 0.03, 0.3]], 0.9).hiss(t, 0.006, 0.6, 1700);
// Fingers on keys: down, the plate under it, and up again.
function clack(w, at, deep = 0, gain = 1) {
  const f = between(0.88, 1.14) * (1 - deep * 0.3);
  w.hiss(at, 0.005, gain, 3300 * f, { q: 1.4 }).body(at, [[1560 * f, 0.02, 0.4], [640 * f, 0.035, 0.5], [2900 * f, 0.012, 0.3]], gain * (0.6 + deep * 0.3)).hiss(at, 0.02, gain * 0.5, 420, { type: "low" });
  return w.hiss(at + between(0.06, 0.09), 0.004, gain * 0.35, 4800 * f, { q: 1.6 });
}

// ------------------------------------------------------------------ the kept takes
// Brought to its number by its loudest fortieth of a second, with the very low
// end counted for less, as ears do.
function level(d, want) {
  // Most people will hear this on a phone, and a phone has no low notes. If too
  // much of it would be lost there, what's above the low notes comes forward.
  const up = new Sieve(420, 0.7, "high");
  const crisp = d.map((x) => up.run(x));
  let [all, rest] = [1e-9, 0];
  for (let i = 0; i < d.length; i++) (all += d[i] ** 2), (rest += crisp[i] ** 2);
  const more = min(2.2, Math.sqrt((0.16 * all) / (rest + 1e-9)) - 1);
  if (more > 0) for (let i = 0; i < d.length; i++) d[i] += crisp[i] * more;
  const s = new Sieve(140, 0.7, "high");
  const size = floor(R * 0.04);
  let [e, top, peak] = [0, 1e-9, 1e-9];
  for (let i = 0; i < d.length; i++) {
    const y = s.run(d[i]);
    e += y * y;
    peak = max(peak, abs(d[i]));
    if (i % size === size - 1) (top = max(top, e / size), (e = 0));
  }
  top = max(top, e / size);
  const g = min(want / Math.sqrt(top), 0.92 / peak);
  for (let i = 0; i < d.length; i++) d[i] *= g;
  // Nothing ends with a click.
  const tail = floor(d.length * 0.08);
  for (let i = 0; i < tail; i++) d[d.length - 1 - i] *= i / tail;
  return d;
}
const QUIET = 0.026;
// These are one particular thing, and it doesn't change from one day to the next.
const STEADY = new Set(["kentongan", "kentong", "drum", "clock", "heart", "tape", "typing", "low", "door-glass"]);
// And these are never the same twice in life either.
const LOOSE = /^(blow|in-|punch|hit|hurt|slash|swing|swipe|whoosh|clang|block|parry|thud|land|tumble|tap|cup|key|click|cloth|door$|step-(grass|snow|tile|wood)|sheet|page|put|pick)/;
// What else happens when something lands: it catches the edge first, there's a
// coat in the way, something loose jumps, or there's just more weight behind it.
const BLOW = /^(blow|punch|hit$|hurt|thud|land|block)/;
const extra = [
  (w) => w.hiss(between(0.012, 0.03), 0.02, 0.9, between(900, 2600), { q: 1.2 }).ring(0.02, between(150, 260), 0.07, 0.5),
  (w) => w.hiss(0.01, between(0.06, 0.13), 0.7, between(500, 1300), { a: 0.01, curve: 3 }),
  (w) => w.dust(0.02, 0.14, 12, 1.3, [1400, 5200], { size: 0.006 }),
  (w) => w.ring(0, between(90, 140), 0.16, 0.9, { to: 52 }),
  () => {},
];
export function record(name) {
  const [sec, loud, , make] = BOOK[name];
  const w = new Take(sec, STEADY.has(name) ? 0.25 : LOOSE.test(name) ? 1.7 : 1);
  make(w);
  if (BLOW.test(name)) any(extra)(w);
  // Now and then the sole drags a little, or a bit of grit gets under it.
  if (name.startsWith("step-")) {
    const k = random();
    if (k < 0.16) w.hiss(between(0.03, 0.08), between(0.06, 0.11), 0.3, between(1300, 2600), { a: 0.02, curve: 3 });
    else if (k < 0.3) w.dust(between(0, 0.07), 0.08, 6, 0.6, [1400, 5200]);
  }
  // The loud ones are kept nearer to the rest: a blow should be felt, not feared.
  return level(w.d, QUIET * (loud / QUIET) ** 0.62 * between(0.74, 1.08));
}
export const RATE = R;
export const foley = Object.keys(BOOK);
export const knows = (name) => Object.hasOwn(BOOK, name);
const shelf = {};
const queue = [];
let busy = false;
const spare = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 250 }) : setTimeout(fn, 40));
const soon = (fn) => setTimeout(fn, 12);
function work() {
  busy = false;
  const job = queue.shift();
  if (!job) return;
  job();
  // Weather that is already falling can't wait for a quiet moment.
  if (queue.length) (busy = true), (queue[0].first ? soon : spare)(work);
}
// Something to do when nobody is looking.
export function later(job, first) {
  job.first = first;
  queue[first ? "unshift" : "push"](job);
  if (!busy) (busy = true), (first ? soon : spare)(work);
}
function shelve(ctx, name) {
  const d = record(name);
  const buffer = ctx.createBuffer(1, d.length, R);
  buffer.getChannelData(0).set(d);
  const s = (shelf[name] ||= { takes: [], used: [], order: [] });
  // Room for one more, or else in the place of the one that's been heard most.
  const i = s.takes.length < BOOK[name][2] ? s.takes.length : s.used.indexOf(max(...s.used));
  s.takes[i] = buffer;
  s.used[i] = 0;
  s.order = [...s.order.filter((q) => q !== i), i];
}
// The first one is made on the spot. After that there is always a new one on the
// way, so that somebody walking for a minute never hears the same step for long.
export function take(ctx, name) {
  if (!shelf[name]) shelve(ctx, name);
  const s = shelf[name];
  // One of the two that have been silent the longest.
  const at = s.order.length > 3 && random() < 0.4 ? 1 : 0;
  const [i] = s.order.splice(at, 1);
  s.order.push(i);
  s.used[i]++;
  const [sec, , keep] = BOOK[name];
  if (!s.busy && (s.takes.length < keep || (sec < 1.3 && s.used[i] > 1))) {
    s.busy = true;
    later(() => ((s.busy = false), shelve(ctx, name)), true);
  }
  return s.takes[i];
}
export function warm(ctx, names) {
  for (const n of [1, 2, 3])
    for (const name of names) if (BOOK[name]) later(() => (shelf[name]?.takes.length || 0) < n && shelve(ctx, name));
}
export { Sieve, noise };
