// The sound of a place, behind everything else: rain, wind, the sea, a fire.
// Each one is a loop of several seconds, left and right apart, put together
// out of what is really there. Rain isn't a hiss. It's a thousand small hits,
// and what they hit decides whether you're on a street or under tin.
//
// They are made a slice at a time while nobody waits, so a phone never stops
// for the weather. The number beside each one is its loudness at full; the
// music sits at 0.026.
import { later, noise, RATE as R, Sieve } from "./foley.js";

const { PI, random, sin, cos, exp, max, min, floor, abs } = Math;
const between = (a, b) => a + random() * (b - a);

class Loop {
  constructor(sec) {
    this.sec = sec;
    this.n = floor(sec * R);
    this.ch = [new Float32Array(this.n), new Float32Array(this.n)];
  }
  // Goes round n times in one loop, so the end always meets the beginning.
  turn(i, n, phase = 0) {
    return sin((2 * PI * n * i) / this.n + phase);
  }
  // Air moving. `sway` is how loud and `way` how high, both by the moment.
  *hiss(gain, f, { q = 0.7, type = "band", sway, way, same = 0 } = {}) {
    const tail = floor(R * 0.6);
    const seed = same && Float32Array.from({ length: this.n + tail }, noise);
    for (const c of [0, 1]) {
      const d = this.ch[c];
      const s = new Sieve(f, q, type);
      const head = new Float32Array(tail);
      for (let i = 0; i < this.n + tail; i++) {
        if (way && i % 64 === 0) s.tune(f * way(i, c), q);
        const x = same ? seed[i] * same + noise() * (1 - same) : noise();
        const y = s.run(x) * gain * (sway && i % 1 === 0 ? sway(i, c) : 1);
        // What would come next is folded over the start.
        if (i < tail) head[i] = y;
        else if (i < this.n) d[i] += y;
        else {
          const k = (i - this.n) / tail;
          d[i - this.n] += head[i - this.n] * Math.sqrt(k) + y * Math.sqrt(1 - k);
        }
        if (i % 24000 === 23999) yield;
      }
    }
  }
  put(at, len, pan, make) {
    const [l, r] = [cos(((pan + 1) * PI) / 4), sin(((pan + 1) * PI) / 4)];
    const from = floor(at * R);
    const n = floor(len * R);
    for (let i = 0; i < n; i++) {
      const j = (from + i) % this.n;
      const y = make(i, i / n);
      this.ch[0][j] += y * l;
      this.ch[1][j] += y * r;
    }
  }
  hit(at, len, f, gain, pan, q = 1.4) {
    const s = new Sieve(f, q);
    this.put(at, len, pan, (i, k) => s.run(noise()) * gain * (1 - k) ** 3 * min(1, i / 8));
  }
  note(at, f, sec, gain, pan, to = f) {
    let p = 0;
    this.put(at, sec, pan, (i, k) => sin((p += (2 * PI * (f + (to - f) * k)) / R)) * gain * exp(-6 * k) * min(1, i / 40));
  }
  // Many of something, wherever they happen to land.
  *many(perSecond, make, busy = null) {
    const n = floor(perSecond * this.sec);
    for (let i = 0; i < n; i++) {
      const at = random() * this.sec;
      if (!busy || random() < busy(at * R)) make(at, between(-0.95, 0.95), random() ** 2.4);
      if (i % 260 === 259) yield;
    }
  }
}

// [seconds, loudness, how it's made]
const AIR = {
  // A few drops. You could still call it nothing.
  drizzle: [9.3, 0.0075, function* (w) {
    yield* w.hiss(0.05, 5200, { q: 0.5, sway: (i) => 0.8 + 0.2 * w.turn(i, 3) });
    yield* w.many(75, (at, p, g) => w.hit(at, between(0.002, 0.006), between(2400, 7200), 0.1 + g * 0.9, p));
    yield* w.many(5, (at, p, g) => w.note(at, between(900, 2300), 0.03, 0.03 + g * 0.12, p, between(1600, 3200)));
  }],
  // Proper rain on stone, and the puddles it has already made.
  rain: [10.7, 0.021, function* (w) {
    yield* w.hiss(0.22, 3600, { q: 0.4, sway: (i, c) => 0.85 + 0.15 * w.turn(i, 5, c) });
    yield* w.hiss(0.1, 900, { q: 0.5 });
    yield* w.many(620, (at, p, g) => w.hit(at, between(0.002, 0.007), between(1700, 7600), 0.1 + g * 1.1, p));
    yield* w.many(28, (at, p, g) => w.hit(at, 0.012, between(700, 1500), 0.1 + g * 0.9, p, 2));
    yield* w.many(20, (at, p, g) => w.note(at, between(500, 1700), 0.04, 0.03 + g * 0.16, p, between(1100, 2700)));
  }],
  // The kind that stops conversations.
  downpour: [8.9, 0.031, function* (w) {
    const gust = (i, c) => 0.72 + 0.28 * w.turn(i, 2, c * 0.8) * w.turn(i, 3, 1);
    yield* w.hiss(0.5, 1500, { q: 0.35, sway: gust });
    yield* w.hiss(0.34, 5200, { q: 0.5, sway: gust });
    yield* w.hiss(0.5, 260, { type: "low", sway: gust });
    yield* w.many(900, (at, p, g) => w.hit(at, between(0.003, 0.009), between(900, 6000), 0.2 + g * 1.4, p));
  }],
  // From indoors: the hiss stays outside, the hits come through the ceiling.
  roof: [9.7, 0.017, function* (w) {
    yield* w.hiss(0.5, 420, { type: "low", sway: (i) => 0.85 + 0.15 * w.turn(i, 3) });
    yield* w.hiss(0.05, 1500, { q: 0.6 });
    yield* w.many(230, (at, p, g) => w.hit(at, between(0.006, 0.016), between(260, 1100), 0.2 + g * 2.2, p * 0.8, 1.8));
    // The gutter outside the window has its own opinion.
    yield* w.many(5, (at, p, g) => w.note(at, between(420, 900), 0.05, 0.05 + g * 0.2, 0.6, between(700, 1300)));
  }],
  // Corrugated iron. Every drop is a very small bell with a cold.
  tin: [8.3, 0.019, function* (w) {
    yield* w.hiss(0.16, 1700, { q: 0.5 });
    yield* w.hiss(0.2, 380, { type: "low" });
    yield* w.many(300, (at, p, g) => {
      const f = between(620, 1500);
      w.hit(at, 0.005, between(2000, 5200), 0.2 + g, p);
      w.note(at, f, 0.03, 0.05 + g * 0.5, p);
      if (g > 0.3) w.note(at, f * 2.31, 0.022, g * 0.3, p);
    });
  }],
  // Under trees it rains later, and bigger.
  canopy: [10.1, 0.018, function* (w) {
    yield* w.hiss(0.24, 2600, { q: 0.45, sway: (i, c) => 0.75 + 0.25 * w.turn(i, 2, c * 2) });
    yield* w.many(330, (at, p, g) => w.hit(at, between(0.004, 0.012), between(1100, 3400), 0.1 + g * 1.1, p, 1.1));
    yield* w.many(16, (at, p, g) => (w.hit(at, 0.022, between(420, 900), 0.4 + g * 1.4, p, 1.6), w.hit(at + 0.004, 0.02, 2600, 0.2 + g * 0.4, p)));
  }],
  // Two fronts of it, from two sides, and never the same strength twice.
  wind: [13.1, 0.012, function* (w) {
    yield* w.hiss(0.8, 300, { q: 0.8, way: (i, c) => 1 + 0.5 * w.turn(i, 2, c * 1.3), sway: (i, c) => 0.55 + 0.3 * w.turn(i, 2, c * 1.3) + 0.15 * w.turn(i, 5, 2 + c) });
    yield* w.hiss(0.14, 1900, { q: 0.6, sway: (i, c) => max(0, 0.4 + 0.6 * w.turn(i, 2, c * 1.3 - 0.4)) ** 2 });
  }],
  // The same wind, once it has found a wire and a loose shutter.
  whistle: [11.9, 0.0085, function* (w) {
    const sway = (i, c) => max(0, 0.25 + 0.5 * w.turn(i, 2, c * 0.6) + 0.35 * w.turn(i, 3, 2)) ** 1.6;
    yield* w.hiss(1, 640, { q: 14, way: (i) => 1 + 0.24 * w.turn(i, 2) + 0.07 * w.turn(i, 7, 1), sway });
    yield* w.hiss(0.5, 1130, { q: 18, way: (i) => 1 + 0.2 * w.turn(i, 2, -0.3) + 0.05 * w.turn(i, 9), sway });
  }],
  // It leans on the house. The house leans back.
  draught: [12.3, 0.009, function* (w) {
    const sway = (i, c) => 0.5 + 0.35 * w.turn(i, 2, c * 0.4) + 0.15 * w.turn(i, 5, 1);
    yield* w.hiss(1, 190, { type: "low", q: 0.9, sway });
    yield* w.hiss(0.16, 480, { q: 9, way: (i) => 1 + 0.18 * w.turn(i, 2), sway });
  }],
  // Snow: what is left when everything else has been put away.
  hush: [9.1, 0.0035, function* (w) {
    yield* w.hiss(0.3, 700, { type: "low", sway: (i, c) => 0.8 + 0.2 * w.turn(i, 1, c) });
    yield* w.many(40, (at, p, g) => w.hit(at, 0.003, between(5000, 9000), g * 0.4, p));
  }],
  // Two waves to a loop, one from each side, and what they leave behind.
  sea: [14.3, 0.009, function* (w) {
    const roll = (i, c) => max(0, w.turn(i, 2, c * 0.9)) ** 1.5;
    yield* w.hiss(0.6, 210, { type: "low", sway: (i, c) => 0.6 + 0.4 * w.turn(i, 2, c * 0.9 + 0.5) });
    yield* w.hiss(0.5, 800, { q: 0.5, way: (i, c) => 0.7 + 0.8 * roll(i, c), sway: (i, c) => 0.25 + 0.75 * roll(i, c) });
    yield* w.hiss(0.16, 4200, { q: 0.6, sway: (i, c) => max(0, w.turn(i, 2, c * 0.9 - 0.7)) ** 2.4 });
  }],
  stream: [8.7, 0.0085, function* (w) {
    yield* w.hiss(0.12, 1500, { q: 0.5, sway: (i, c) => 0.85 + 0.15 * w.turn(i, 7, c) });
    yield* w.hiss(0.1, 420, { q: 0.8 });
    yield* w.many(75, (at, p, g) => { const f = between(320, 1500); w.note(at, f, between(0.03, 0.08), 0.05 + g * 0.4, p * 0.7, f * between(1.2, 1.7)); });
  }],
  // Each one keeps its own time. That's the whole trick.
  crickets: [12.7, 0.0034, function* (w) {
    for (const [f, rate, p, g, n] of [[4210, 2.2, -0.6, 1, 3], [3870, 1.7, 0.5, 0.7, 4], [4630, 2.9, 0.1, 0.3, 3], [3520, 1.1, -0.2, 0.25, 6]]) {
      const count = floor(rate * w.sec);
      for (let i = 0; i < count; i++) {
        // Now and then one stops to listen.
        if (w.turn((i / count) * w.n, 2, f) < -0.62) continue;
        for (let k = 0; k < n; k++) w.put((i / count) * w.sec + k * 0.021 + random() * 0.002, 0.016, p, (j, u) => sin((2 * PI * f * j) / R) * sin(PI * u) * g);
        if (i % 6 === 5) yield;
      }
    }
  }],
  // Wood giving up, a little at a time.
  fire: [9.9, 0.0095, function* (w) {
    yield* w.hiss(0.6, 210, { type: "low", sway: (i, c) => 0.7 + 0.2 * w.turn(i, 5, c) + 0.1 * w.turn(i, 13) });
    yield* w.hiss(0.05, 1300, { q: 0.6, sway: (i) => 0.7 + 0.3 * w.turn(i, 7) });
    yield* w.many(17, (at, p, g) => w.hit(at, between(0.002, 0.007), between(1500, 6000), 0.2 + g * 1.8, p * 0.6, 1.8));
    yield* w.many(1.1, (at, p) => { for (let i = 0; i < 6; i++) w.hit(at + random() * 0.09, 0.006, between(700, 3200), between(0.6, 2), p * 0.5, 1.6); });
  }],
  sizzle: [7.9, 0.0085, function* (w) {
    yield* w.hiss(0.18, 5600, { type: "high", sway: (i, c) => 0.75 + 0.25 * w.turn(i, 5, c) });
    yield* w.many(170, (at, p, g) => w.hit(at, between(0.001, 0.005), between(2600, 9000), 0.1 + g * 1.3, p * 0.5));
    yield* w.many(7, (at, p, g) => w.note(at, between(300, 800), 0.03, 0.1 + g * 0.2, p * 0.4, between(700, 1500)));
  }],
  // Four walls, a fridge somewhere, and the street a long way down.
  room: [11.3, 0.0037, function* (w) {
    yield* w.hiss(0.8, 170, { type: "low", same: 0.6 });
    yield* w.hiss(0.05, 900, { q: 0.4 });
    for (const [f, g] of [[50, 0.05], [100, 0.022], [150, 0.008]]) {
      const n = floor(f * w.sec);
      for (const c of [0, 1]) for (let i = 0; i < w.n; i++) w.ch[c][i] += w.turn(i, n, c) * g * (0.8 + 0.2 * w.turn(i, 3));
      yield;
    }
  }],
  // A computer that has been on since Monday.
  fan: [8.1, 0.0085, function* (w) {
    yield* w.hiss(0.5, 520, { q: 0.5, same: 0.5 });
    yield* w.hiss(0.06, 2600, { q: 0.6 });
    for (const [n, g] of [[968, 0.024], [1936, 0.009], [5, 0]]) {
      if (g) for (const c of [0, 1]) for (let i = 0; i < w.n; i++) w.ch[c][i] += w.turn(i, n, c) * g * (0.75 + 0.25 * w.turn(i, 40));
      yield;
    }
  }],
  // Two in the afternoon, through a closed window.
  outside: [13.7, 0.0105, function* (w) {
    yield* w.hiss(0.7, 240, { type: "low", sway: (i, c) => 0.8 + 0.2 * w.turn(i, 1, c) });
    // Somebody's scooter goes by, and doesn't stop.
    const n = floor(83 * w.sec);
    for (const c of [0, 1]) for (let i = 0; i < w.n; i++) { const by = max(0, w.turn(i, 1, 2.4 + c * 0.25)) ** 7; if (by > 0.001) w.ch[c][i] += (w.turn(i, n) + 0.6 * w.turn(i, n * 2) + 0.4 * w.turn(i, n * 3)) * by * 0.09; }
    yield;
    for (let k = 0; k < 7; k++) {
      const [at, p, f] = [random() * w.sec, between(-0.8, 0.8), between(2900, 3900)];
      for (let i = 0; i < 3 + random() * 5; i++) w.note(at + i * between(0.07, 0.1), f * between(0.9, 1.15), 0.05, 0.05, p, f * between(0.75, 1.3));
      yield;
    }
  }],
  cicada: [10.3, 0.0038, function* (w) {
    for (const [f, p, at] of [[5100, -0.5, 0], [4760, 0.6, 2.2]]) {
      const n = floor(f * w.sec);
      const beat = floor(28 * w.sec);
      w.put(0, w.sec, p, (i) => w.turn(i, n) * (0.55 + 0.45 * w.turn(i, beat)) * max(0, 0.3 + w.turn(i, 1, at)) * 0.2);
      yield;
    }
  }],
};
export const airs = Object.keys(AIR);

// Brought to its number, counting the deep end for less, as ears do.
function level(w, want) {
  let e = 0;
  for (const d of w.ch) {
    const s = new Sieve(120, 0.7, "high");
    for (let i = 0; i < w.n; i += 1) e += s.run(d[i]) ** 2;
  }
  const g = want / Math.sqrt(e / (w.n * 2) || 1);
  let top = 0;
  for (const d of w.ch) for (let i = 0; i < w.n; i++) top = max(top, abs((d[i] *= g)));
  return top;
}
// The whole thing at once, for measuring.
export function brew(id) {
  const [sec, loud, make] = AIR[id];
  const w = new Loop(sec);
  for (const _ of make(w)) void _;
  return { ch: w.ch, top: level(w, loud) };
}
const kept = {};
// Ready now, or made slice by slice and handed over when it is.
export function bed(ctx, id, done) {
  if (!AIR[id]) return;
  const k = (kept[id] ||= { wait: [] });
  if (k.buffer) return done(k.buffer);
  if (k.wait.push(done) > 1) return;
  const [sec, loud, make] = AIR[id];
  const w = new Loop(sec);
  const steps = make(w);
  const on = () => {
    const until = performance.now() + 6;
    while (performance.now() < until)
      if (steps.next().done) {
        level(w, loud);
        k.buffer = ctx.createBuffer(2, w.n, R);
        w.ch.forEach((d, c) => k.buffer.copyToChannel(d, c));
        for (const f of k.wait) f(k.buffer);
        return void (k.wait = []);
      }
    later(on, true);
  };
  later(on, true);
}
