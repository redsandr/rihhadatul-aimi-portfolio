// Cloth on a line. The wind goes along the line, not through all of it at once:
// it reaches one thing after the other, leans on it, and lets go of it again.
// What hangs there has weight, so it arrives late and it takes its time coming
// back. A sheet is slow, a sock isn't, and wet cloth hardly bothers.
import { canvas } from "./brush.js";

const PAD = 16;
const FRAME = 1 / 20;
const lives = new Map();

// How hard it blows at this place just now, 0 to about 1. `squall` is wind of
// this one place, on top of the weather.
export function breeze(t, x, time, squall = 0) {
  const wind = Math.max(t?.wx?.gust || 0, squall);
  const wave = 0.5 + 0.5 * Math.sin(time * 0.55 - x * 0.011) * Math.sin(time * 0.17 - x * 0.004 + 1);
  return wind * (0.35 + 0.65 * wave);
}
// `key`: which one it is. `weight`: 1 is a shirt.
export function hangs(key, img, x, weight, time, t, squall) {
  let c = lives.get(key);
  if (!c) lives.set(key, (c = { lean: 0, v: 0, phase: x * 0.7, time, at: -1, bent: canvas(img.width + PAD * 2, img.height), out: canvas(img.width + PAD * 2, img.height) }));
  const dt = Math.max(0, Math.min(0.1, time - c.time));
  c.time = time;
  const push = t?.reduced ? 0 : breeze(t, x, time, squall) / weight;
  c.v += ((push - c.lean) * 5 - c.v * 3.2) * (dt / Math.sqrt(weight));
  c.lean += c.v * dt;
  // The ripple is counted in what has gone by, so a change of wind can hurry it
  // but never makes it jump.
  c.phase += (dt * (1 + Math.min(1, c.lean) * 2.1)) / Math.sqrt(weight);
  if (c.img !== img || Math.abs(time - c.at) >= FRAME) {
    Object.assign(c, { img, at: time });
    folds(c, img, t?.reduced);
  }
  return c.out;
}
function folds({ bent, out, lean, phase }, img, still) {
  let g = bent.getContext("2d");
  const { width: w, height: h } = img;
  const amp = still ? 0 : 0.7 + Math.min(1.1, lean) * 2.2;
  const side = (y) => {
    const d = Math.max(0, y - 3) / h;
    return Math.round(lean * 8 * d ** 1.4 + Math.sin(phase * 1.5 - d * 3.4) * amp * d);
  };
  g.clearRect(0, 0, bent.width, h);
  for (let y = 0; y < h; y++) g.drawImage(img, 0, y, w, 1, PAD + side(y), y, w, 1);
  // The hem doesn't stay level either: a hump goes along it, from side to side.
  g = out.getContext("2d");
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, out.width, h);
  const low = Math.round(h * 0.62);
  const up = (x) => (still ? 0 : Math.max(0, Math.round(Math.sin(phase * 1.5 - x * 0.16) * amp * 0.45 + lean * 1.5)));
  for (let x = 0, n; x < out.width; x += n) {
    n = 1;
    while (x + n < out.width && up(x + n) === up(x)) n++;
    const cut = low + up(x);
    g.drawImage(bent, x, 0, n, low, x, 0, n, low);
    g.drawImage(bent, x, cut, n, h - cut, x, low, n, h - cut);
  }
  if (still) return;
  // Where it turns away from the light, and where it turns back.
  g.globalCompositeOperation = "source-atop";
  const gap = 15;
  const run = (((phase * 5) % gap) + gap) % gap;
  for (let b = -1; b * gap < w + gap; b++)
    for (let y = 5; y < h; y += 2) {
      const x = Math.round(PAD + b * gap + run + side(y) + y * 0.12);
      const deep = Math.min(1, (y - 5) / (h * 0.5)) * Math.min(1, 0.35 + lean);
      g.fillStyle = `rgba(24,26,52,${(0.2 * deep).toFixed(3)})`;
      g.fillRect(x, y, 3, 2);
      g.fillStyle = `rgba(255,244,226,${(0.15 * deep).toFixed(3)})`;
      g.fillRect(x + 4, y, 2, 2);
    }
}
