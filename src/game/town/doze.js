// Whoever is asleep: on a mat under a blanket that goes up and down, or sitting
// where they nodded off. Either way there's a z or two about it.
import { canvas, INK } from "./brush.js";

const W = 84;
const H = 30;
const WOOL = ["#5d2f3a", "#7d4148", "#9c5a56", "#c08a6a"];
const MAT = ["#4b4a3c", "#6d6a50", "#8a8765"];
// Once in, once out, slower than anybody awake.
const chest = (p, t) => (t.reduced ? 0 : (Math.sin(t.time * 1.25 + (p.homeX || 0)) + 1) / 2);

export function bedded(p, t) {
  p.bed ||= canvas(W, H);
  const g = p.bed.getContext("2d");
  const r = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  g.clearRect(0, 0, W, H);
  // The mat, and something rolled up under the head, which is on the right.
  r(3, 23, 78, 6, INK);
  r(4, 24, 76, 4, MAT[1]);
  r(4, 24, 76, 1, MAT[2]);
  for (let x = 9; x < 78; x += 9) r(x, 24, 1, 4, MAT[0]);
  r(60, 17, 20, 8, INK);
  r(61, 18, 18, 6, MAT[1]);
  r(61, 18, 18, 1, MAT[2]);
  // On their back, face up: the drawing from the side, a quarter turn back.
  const img = p.sheet.doze;
  const top = Math.round(img.width / 2);
  g.save();
  g.translate(76, 13);
  g.rotate(Math.PI / 2);
  g.scale(-1, 1);
  g.drawImage(img, -top, 0);
  g.restore();
  // The blanket: up to the chest, and as thick as whoever is under it.
  const up = Math.round(chest(p, t) * 1.6);
  const line = (x) => {
    const u = (x - 6) / 46;
    const knees = Math.exp(-(((u - 0.42) / 0.16) ** 2)) * 3.4;
    const belly = Math.exp(-(((u - 0.86) / 0.2) ** 2)) * (2 + up);
    const toes = Math.exp(-(((u - 0.05) / 0.06) ** 2)) * 3;
    return Math.round(15 - knees - belly - toes);
  };
  // Kicked off, it only covers their feet.
  const over = p.bare ? 24 : 53;
  for (let x = 5; x < over; x++) {
    const y = line(x);
    r(x, y - 1, 1, 28 - y, INK);
    r(x, y, 1, 26 - y, WOOL[1]);
    r(x, y, 1, 2, WOOL[2]);
    r(x, 22, 1, 4, WOOL[0]);
    if (x % 11 < 2) r(x, y + 1, 1, 24 - y, WOOL[3]);
  }
  r(4, 14, 1, 13, INK);
  r(over, line(over - 1), 1, 27 - line(over - 1), INK);
  r(over - 3, line(over - 2), 3, 25 - line(over - 2), WOOL[3]);
  return p.bed;
}

const Z = { 3: ["###", " # ", "###"], 4: ["####", "  # ", " #  ", "####"], 5: ["#####", "   # ", "  #  ", " #   ", "#####"] };
function letter(g, x, y, n) {
  for (const [c, o] of [[INK, 1], ["#f3ead2", 0]])
    Z[n].forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch !== "#") return;
        g.fillStyle = c;
        g.fillRect(x + i - o, y + j - o, 1 + o * 2, 1 + o * 2);
      }),
    );
}
// Three of them, one after another, each a bit bigger and further away.
export function snores(p, t) {
  const from = p.lying ? [30, -20] : [9, p.sit ? -44 : -56];
  return {
    x: p.x,
    y: p.y,
    z: p.y + 40,
    draw(g, ox, oy) {
      const [x, y] = [Math.round(p.x + from[0] - ox), Math.round(p.y + from[1] - oy)];
      if (t.reduced) return letter(g, x + 4, y - 8, 4);
      for (let i = 0; i < 3; i++) {
        const k = ((t.time + i * 1.1) / 3.3) % 1;
        if (k > 0.94) continue;
        g.globalAlpha = k > 0.7 ? 0.55 : 1;
        letter(g, x + Math.round(k * 15 + Math.sin(k * 7) * 2), y - Math.round(k * 20), k < 0.3 ? 3 : k < 0.65 ? 4 : 5);
      }
      g.globalAlpha = 1;
    },
  };
}
