// What rain does to a place besides falling: the street stands in it upside
// down, lamps light the drops, water runs off every roof and mist lies low.
import { canvas } from "./brush.js";
import { isWater, poolOf } from "./ground.js";
import { ROOFS } from "./roofs.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Cool, a little green, so that only lamps are warm.
export const NIGHT = [84, 101, 136];
// Where the wall meets the pavement, and how far down the road it still shows.
const [FOOT, TOP, END] = [214, 216, 440];

// How wet it looks. Snow covers it, daylight washes it out.
export const gloss = (t) => (t.open ? clamp((t.wx.soak - 0.12) / 0.45) * clamp(1 - t.wx.cover * 1.8) * (1 - t.wx.day * 0.7) : 0);

let town = null;
// The front of the houses with their lamps on, turned over. Lit here, because
// the night is laid over the ground afterwards and would put the windows out.
function facade(t) {
  if (town) return town;
  const { bg, lights } = t.scene;
  const [W, H] = [bg.width, END - TOP];
  const wall = canvas(W, FOOT);
  const g = wall.getContext("2d", { willReadFrequently: true });
  g.fillStyle = `rgb(${NIGHT})`;
  g.fillRect(0, 0, W, FOOT);
  g.globalCompositeOperation = "lighter";
  for (const l of lights)
    if (!l.key && l.y - l.r < FOOT) {
      g.globalAlpha = Math.min(1, l.power * 0.92);
      g.drawImage(t.glowOf(l.r, l.color), Math.round(l.x - l.r), Math.round(l.y - l.r));
    }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "multiply";
  g.drawImage(bg, 0, 0, W, FOOT, 0, 0, W, FOOT);
  const from = g.getImageData(0, 0, W, FOOT).data;
  const [glow, deep] = [canvas(W, H), canvas(W, H)];
  const [gg, dg] = [glow.getContext("2d"), deep.getContext("2d")];
  const [gi, di] = [gg.createImageData(W, H), dg.createImageData(W, H)];
  for (let y = 0; y < Math.min(H, FOOT - 2); y++)
    for (let x = 0; x < W; x++) {
      const a = ((FOOT - 3 - y) * W + x) * 4;
      const at = (y * W + x) * 4;
      const [r, gr, b] = [from[a], from[a + 1], from[a + 2]];
      const lum = Math.max(r, gr, b);
      const up = [r * 2.1, gr * 2, b * 1.45];
      for (let k = 0; k < 3; k++) gi.data[at + k] = di.data[at + k] = Math.min(255, up[k]);
      gi.data[at + 3] = 255 * clamp((lum - 128) / 90);
      di.data[at + 3] = 255;
    }
  gg.putImageData(gi, 0, 0);
  dg.putImageData(di, 0, 0);
  return (town = { glow, deep, pond: canvas(W, H), key: null });
}
// Under everybody's feet, straight after the puddles.
export function mirrorStreet(g, t) {
  const k = gloss(t);
  if (k < 0.03 || t.sceneId !== "street") return;
  const f = facade(t);
  const [ox, oy] = t.origin;
  const time = t.reduced ? 0 : t.time;
  const pool = poolOf(t);
  if (pool && f.key !== pool.key) {
    f.key = pool.key;
    const p = f.pond.getContext("2d");
    p.globalCompositeOperation = "copy";
    p.drawImage(pool.c, 0, pool.top - TOP);
    p.globalCompositeOperation = "source-in";
    p.drawImage(f.deep, 0, 0);
  }
  const { w } = t;
  for (let y = Math.max(0, TOP - oy); y < Math.min(t.h, END - oy); y++) {
    const Y = y + oy;
    if ((Y > 268 && Y < 281) || (Y > 358 && Y < 369)) continue;
    const dx = Math.round(Math.sin(Y * 0.85 + time * 1.6) * 1.2 + Math.sin(Y * 0.31 - time * 2.1) * 1.1);
    const fade = 1 - ((Y - TOP) / (END - TOP)) * 0.45;
    if (pool) {
      g.globalAlpha = 0.72 * k * fade;
      g.drawImage(f.pond, ox + dx, Y - TOP, w, 1, 0, y, w, 1);
    }
    // Broken into dashes: wet asphalt is not a mirror, it only wants to be.
    if (Math.sin(Y * 2.1 + time * 1.3) + Math.sin(Y * 0.9 - time * 0.9) < 0.15) continue;
    g.globalAlpha = (Y < 268 ? 0.3 : 0.4) * k * fade;
    g.drawImage(f.glow, ox + dx, Y - TOP, w, 1, 0, y, w, 1);
  }
  g.globalAlpha = 1;
}
// And everybody has a second one of themselves, standing on their soles.
export function mirrorPeople(g, t, list) {
  const k = gloss(t);
  if (k < 0.05) return;
  const [ox, oy] = t.origin;
  const time = t.reduced ? 0 : t.time;
  const paved = t.sceneId === "street";
  for (const d of list) {
    if (!d.img || !d.shade || d.shade > 48 || d.tree || d.img.height > 130) continue;
    const { width: iw, height: ih } = d.img;
    const [x, foot] = [Math.round(d.x - iw / 2 - ox), Math.round((d.shadeY ?? d.y) - oy)];
    if (x < -iw || x > t.w || foot > t.h || foot < 0) continue;
    const deep = isWater(t, d.x, (d.shadeY ?? d.y) + 6, 0.004);
    if (!deep && !paved) continue;
    const base = k * (deep ? 0.62 : 0.3);
    // The picture may hang below the feet (a tail, a wheel); start at the sole.
    const sole = Math.min(ih, Math.round(ih - (d.y - (d.shadeY ?? d.y))));
    for (let j = 0; j < 40; j += 2) {
      if (sole - 2 - j < 0) break;
      if (Math.sin((foot + j) * 1.6 + time * 1.8) < -0.4) continue;
      g.globalAlpha = base * (1 - j / 46);
      g.drawImage(d.img, 0, sole - 2 - j, iw, 2, x + Math.round(Math.sin((foot + j) * 0.7 + time * 2) * 0.8), foot + 1 + j, iw, 2);
    }
  }
  steps(g, t);
  g.globalAlpha = 1;
}

// Six drops from under a shoe, out and up and gone in a quarter of a second.
export function steps(g, t) {
  for (const q of t.rings || []) {
    const u = q.age * 3.2;
    if (!q.step || u >= 1) continue;
    const [x, y, r] = [Math.round(q.x - t.origin[0]), Math.round(q.y - t.origin[1]), Math.round(2 + 5 * (1 - (1 - u) ** 2))];
    const up = Math.sin(Math.PI * u);
    g.fillStyle = "#bec4cc";
    g.globalAlpha = 0.6 * (1 - u);
    for (const [dx, dy] of [[-r, 0], [r, 0], [2 - r, 1], [r - 2, 1], [-r / 2, -3 * up], [r / 2 + 1, -4 * up]]) g.fillRect(x + Math.round(dx), y + Math.round(dy), 1, 1);
  }
  g.globalAlpha = 1;
}

// ------------------------------------------------------------- in the light
// How much lamp there is at a point on the screen, 0 to 1.
export function lampsOn(t) {
  const [ox, oy] = t.origin;
  const dark = 1 - Math.max(t.wx.day, t.scene.outdoor ? Math.max(0, t.dawn * 2 - 1) : 0);
  const near = [];
  for (const l of t.scene.lights)
    if (l.power > 0.4 && !(l.key && !t.scene.state[l.key]) && !/^1[0-9][0-9],/.test(l.color)) {
      const [x, y] = [l.x - ox, l.y - oy];
      if (x > -l.r && x < t.w + l.r && y > -l.r && y < t.h + l.r) near.push([x, y + l.r * 0.3, l.r * 1.05, l.power * dark]);
    }
  return (x, y) => {
    let most = 0;
    for (const [a, b, r, p] of near) {
      const d = Math.abs(x - a) + Math.abs(y - b) * 0.8;
      if (d < r) most = Math.max(most, (1 - d / r) * p);
    }
    return Math.min(1, most * 1.7);
  };
}
const TONES = ["#96a8be", "#c0b9ab", "#ffdea0"];
const tone = (k) => TONES[k < 0.2 ? 0 : k < 0.5 ? 1 : 2];
const hash = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
// Fine, long, slow, and gold for the moment it passes a lamp.
export function rainfall(g, t, s, shut) {
  const { w, h, time } = t;
  const [ox, oy] = t.origin;
  const glow = lampsOn(t);
  const count = 330 * Math.min(1.25, s.rain) * ((w * h) / 102480);
  for (let i = 0; i < count; i++) {
    const near = i % 3 === 2;
    const v = (near ? 250 : 170) + s.rain * 90;
    const y = ((hash(i) * 900 + time * v) % (h + 40)) - 20;
    const lean = 0.14 + s.gust * 0.42;
    const x = (((hash(i + 900) * 1400 - ox * (near ? 1.06 : 0.9) - y * lean + s.blow * 40) % (w + 40)) + w + 40) % (w + 40) - 20;
    if (shut(x + ox, y + oy)) continue;
    const k = glow(x, y);
    const long = 5 + Math.floor(hash(i + 40) * 6);
    g.fillStyle = s.day > 0.4 ? "#e4edf6" : tone(k);
    // The last drop is only half there, so more rain is never a jump.
    g.globalAlpha = Math.min(1, count - i) * (near ? 0.36 : 0.24) * (1 + 1.1 * k);
    const parts = Math.max(1, Math.round(long * lean));
    for (let q = 0; q < parts + 1; q++) {
      const a = Math.round((q * long) / (parts + 1));
      const b = Math.round(((q + 1) * long) / (parts + 1));
      g.fillRect(Math.round(x) - q, Math.round(y) + a, 1, b - a);
    }
  }
  // Off the edge of every roof, one drop after another.
  for (const [n, [a, b, c, d]] of (ROOFS[t.sceneId]?.air || []).entries())
    for (let i = 0; i < (c - a) / 13; i++) {
      const beat = time * (0.75 + hash(i + n * 31) * 0.5) + hash(i * 3 + n) * 7;
      const k = beat % 1;
      const x = Math.round(a + hash(i * 5 + n * 17 + 2) * (c - a) - ox);
      if (x < 0 || x > w) continue;
      const y = Math.round(b + (d - b) * Math.min(1, (k * 1.7) ** 2) - oy);
      g.fillStyle = tone(glow(x, y));
      g.globalAlpha = 0.6 * Math.min(1, s.rain * 1.6 + s.soak * 0.35);
      if (k * 1.7 < 1) g.fillRect(x, y, 1, 4);
      else if (k < 0.72) {
        g.fillRect(x - 2, y - 1, 1, 1);
        g.fillRect(x + 2, y - 1, 1, 1);
        g.fillRect(x, y - 2, 1, 1);
      }
    }
  g.globalAlpha = 1;
}
// Turning over in a cone of light: too fine to be rain, too wet to be dust.
export function drizzle(g, t, b, ox, oy, power) {
  const wet = t.open ? t.wx.rain : 0;
  if (wet < 0.05 || t.reduced || power <= 0) return;
  for (let i = 0; i < 26 * Math.min(1, wet * 1.4); i++) {
    const k = (hash(i + b.x) + t.time * (0.32 + (i % 3) * 0.12)) % 1;
    const x = b.x + b.dx * k + (hash(i * 3 + b.y) * 2 - 1) * (b.w + b.spread * k) * 0.44 + Math.sin(k * 6.3 + i) * 3 - t.wx.gust * 7 * k;
    const a = Math.sin(k * 3.14) * (0.35 + 0.3 * Math.sin(k * 12 + i)) * power;
    if (a < 0.05) continue;
    g.globalAlpha = Math.min(0.9, a);
    g.fillRect(Math.round(x - ox), Math.round(b.y + b.len * k - oy), 1, 1);
  }
}
// Mist in flat strips with a crumbled edge, two of them, sliding apart.
let strips = null;
function strip(seed) {
  const [W, H] = [512, 44];
  const c = canvas(W, H);
  const g = c.getContext("2d");
  const im = g.createImageData(W, H);
  const u = (Math.PI * 2) / W;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const n = Math.sin(x * u * 3 + y / 5 + seed) + Math.sin(x * u * 2 - y / 3.4 - seed) + 0.6 * Math.sin(x * u * 7 + y / 2);
      const band = Math.exp(-(((y - H / 2) / 11) ** 2));
      const level = Math.floor(clamp(n * 0.34 + 0.5, 0, 1.3) * band * 3 + (BAYER[(y % 4) * 4 + (x % 4)] / 16) * 0.8);
      im.data.set([158, 172, 200, level * 20], (y * W + x) * 4);
    }
  g.putImageData(im, 0, 0);
  return c;
}
export function lowMist(g, t, ground) {
  const s = t.wx;
  const k = clamp(s.soak * 0.55 + s.fog * 0.9 + s.rain * 0.25) * (1 - s.day * 0.75) * (1 - s.heat * 0.5);
  if (k < 0.04) return;
  strips ||= [strip(0), strip(2.4)];
  const [ox, oy] = t.origin;
  const time = t.reduced ? 0 : t.time;
  for (const [i, y] of [ground - 10, ground + 36, ground + 128, ground + 210].entries()) {
    if (y - oy > t.h || y - oy < -44) continue;
    const slide = ox * (1 + i * 0.03) + time * (i % 2 ? 5 : -4) + i * 170 + s.blow * -8;
    g.globalAlpha = k * (i ? 0.95 : 0.7);
    for (let x = -(((slide % 512) + 512) % 512); x < t.w; x += 512) g.drawImage(strips[i % 2], Math.round(x), Math.round(y - oy));
  }
  g.globalAlpha = 1;
}

// ------------------------------------------------------ nearer than the street
const DARK = ["#28383a", "#18242a", "#111a22", "#0c121b"];
// One long leaf: a rib that bends under its own weight, split at the edge.
function leaf(r, x0, y0, long, wide, angle, bend, push) {
  for (let j = 0; j < long * 2; j++) {
    const k = j / (long * 2);
    const a = ((angle + bend * k * k + push * k) * Math.PI) / 180;
    const x = x0 + Math.cos(a) * long * k * 1.2;
    const y = y0 + Math.sin(a) * long * k * 1.1 + 14 * k * k;
    const z = wide * Math.sin(Math.PI * Math.min(1, k * 0.92 + 0.08)) ** 0.8;
    for (let m = -Math.floor(z); m <= z; m++) {
      if (j % 20 < 2 && Math.abs(m) > z * 0.5) continue;
      r(x - Math.sin(a) * m, y + Math.cos(a) * m, 1, 1, Math.abs(m) < 0.6 ? DARK[0] : m < -z * 0.5 ? DARK[1] : m < 0 ? DARK[2] : DARK[3]);
    }
  }
}
const LEAVES = {
  palm: (r, push) => [[-14, 2, 78, 4, 7], [-10, -6, 92, 24, 8], [6, -12, 72, 48, 7], [30, -16, 50, 70, 6]].forEach(([x, y, n, an, wd], i) => leaf(r, x, y, n, wd, an, 26, push * (1 + i * 0.25))),
  pine: (r, push) => {
    for (const [y0, n, an] of [[4, 118, 6], [-4, 86, 22], [-10, 60, 40]])
      for (let j = 0; j < n; j++) {
        const a = ((an + (j / n) * 16 + push * (j / n)) * Math.PI) / 180;
        const [x, y] = [j * Math.cos(a), y0 + j * Math.sin(a)];
        r(x, y, 2, 2, DARK[1]);
        if (j % 2) continue;
        const l = 12 * Math.sin(Math.PI * Math.min(1, 0.2 + (j / n) * 0.8)) + 2;
        for (let q = 0; q < l; q++) r(x + q * 0.55, y + q * 0.9, 1, 1, DARK[2 + (q % 2)]);
        for (let q = 0; q < l * 0.55; q++) r(x + q * 0.7, y - q * 0.6, 1, 1, DARK[1 + (q % 2)]);
      }
  },
  twig: (r, push) => {
    for (const [y0, n, an] of [[2, 116, 4], [-2, 84, 26]])
      for (let j = 0; j < n; j++) {
        const a = ((an + (j / n) * 14 + push * (j / n)) * Math.PI) / 180;
        const [x, y] = [j * Math.cos(a), y0 + j * Math.sin(a)];
        r(x, y, 2, 2, DARK[1]);
        if (j % 9 === 4) leaf(r, x, y, 17, 5, (j % 2 ? 78 : 18) + push, 20, push);
      }
  },
};
const drawn = {};
export const LEAFY = /palm|pine|twig/;
// Seven positions of the same bough, so the wind can hold it anywhere.
export function bough(kind, push, flip) {
  const at = Math.round(clamp(push, -3, 3));
  return (drawn[`${kind}${at}${flip}`] ||= (() => {
    const c = canvas(150, 112);
    const g = c.getContext("2d");
    if (flip) {
      g.translate(150, 0);
      g.scale(-1, 1);
    }
    LEAVES[kind]((x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), w, h);
      return g;
    }, at * 3);
    return c;
  })());
}
// A cable across the whole picture. When it has rained, it lets go of it.
export function cable(g, t, ox) {
  const { w, h } = t;
  const time = t.reduced ? 0 : t.time;
  const gust = t.wx.gust || 0;
  const slide = -(ox % 900) * 0.3;
  const hang = (x) => {
    const u = ((((x - slide) / 620) % 1) + 1) % 1;
    return 3 + 13 * 4 * u * (1 - u) + 0.9 * Math.sin(time * 0.9 + u * 5) * (1 + gust);
  };
  for (let x = 0; x < w; x++) {
    const y = Math.round(hang(x));
    g.fillStyle = "#0c0e15";
    g.fillRect(x, y, 1, 1);
    g.fillStyle = "#161a24";
    g.fillRect(x, y + 1, 1, 1);
  }
  const wet = clamp(t.wx.rain * 1.5 + t.wx.soak * 0.5) * clamp(1 - t.wx.cover * 2);
  if (wet < 0.1 || t.reduced) return;
  g.fillStyle = "#78869c";
  for (let i = 0; i < 4; i++) {
    const k = (time * 0.42 + i * 0.27) % 1;
    const x = Math.round((((0.12 + i * 0.25) * 620 + slide) % (w + 40) + w + 40) % (w + 40));
    g.globalAlpha = wet * 0.8;
    if (k < 0.5) g.fillRect(x, Math.round(hang(x) + 2 * k * 2), 1, 2);
    else g.fillRect(x, Math.round(hang(x) + h * ((k - 0.5) * 2) ** 2), 1, 3);
  }
  g.globalAlpha = 1;
}
