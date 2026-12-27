// Lyusha, close up: a front paw, and the back of her head. All of it is fur, so
// nothing about it is straight and nothing ends in a neat round knob.
const WHITE = { line: "#1d1724", shade: "#a5a2b8", mid: "#cfccda", fur: "#e9e6ee", light: "#fffdfa", toe: "#7d7a94" };
const NIGHT = { line: "#1d1724", shade: "#55587a", mid: "#686c90", fur: "#7f83a6", light: "#a3a8c6", toe: "#3a3d58" };

// Four toes: how far from the middle, how far back, how wide.
const TOES = [[-6, 3, 2.6], [-2, 0, 3], [2.4, 0, 3], [6, 3, 2.6]];

// The end of it: broad, low and soft, wider than the leg behind it.
function mitt(b, x, y, c) {
  for (const [o, d, r] of TOES) b.ell(x + o, y + d + r, r + 1, r + 1.4, c.line);
  b.ell(x, y + 9, 9.5, 7, c.line);
  for (const [o, d, r] of TOES) b.ell(x + o, y + d + r, r, r + 0.4, c.fur);
  b.ell(x, y + 9, 8.5, 6, c.fur);
  for (const [o, d, r] of TOES.slice(0, 3)) b.r(x + o - 1, y + d + 1, r > 2.8 ? 2 : 1, 1, c.light);
  // Between the toes, and only that far.
  for (const [o, a] of [[-4, 4], [0, 3], [4, 4]]) b.r(x + o, y + a, 1, 4, c.toe);
  b.r(x + 6, y + 8, 2, 4, c.mid).r(x - 5, y + 13, 10, 1, c.mid);
}
// A leg along a bend, thin at the wrist and with more fur the further up it goes.
function leg(b, from, to, bend, c, [thin, thick]) {
  const at = (k) => [0, 1].map((i) => (1 - k) ** 2 * to[i] + 2 * k * (1 - k) * bend[i] + k * k * from[i]);
  const n = Math.max(6, Math.round(Math.hypot(from[0] - to[0], from[1] - to[1]) / 2));
  const rad = (k) => thin + (thick - thin) * k * k;
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i / n);
    b.ell(x, y, rad(i / n) + 1, rad(i / n) + 1, c.line);
  }
  // Tufts at the elbow.
  for (const k of [0.62, 0.74, 0.86]) {
    const [x, y] = at(k);
    b.r(x - rad(k) - 2, y, 2, 2, c.line).r(x - rad(k) - 1, y, 2, 1, c.fur);
  }
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i / n);
    const r = rad(i / n);
    b.ell(x, y, r, r, c.fur);
  }
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i / n);
    const r = rad(i / n);
    b.r(x + r - 2, y, 2, 2, c.shade);
    if (i % 5 < 3) b.r(x - r + 1, y, 1, 2, c.light);
  }
}
// From above, coming in from below. (x, y) is the end of her toes; whoever needs
// it from another side turns the sheet.
export function paw(b, x, y, long, { dark = 0 } = {}) {
  const c = dark ? NIGHT : WHITE;
  if (long > 16) leg(b, [x + 4, y + long], [x, y + 12], [x - 5, y + long * 0.55], c, [4.6, 9]);
  mitt(b, x, y, c);
  return b;
}
// Her from behind, up on her hind legs at a window. (x, y) is the middle of the
// back of her head; tip is where her toes are on the glass.
export function behind(b, x, y, tip, { ear = 0, glass = false } = {}) {
  const c = WHITE;
  const [tx, ty] = [tip.x, tip.y];
  // The leg goes away from us, so it is behind everything else of her.
  leg(b, [x + 13, y + 24], [tx, ty + 12], [x + 21, (y + ty) / 2 + 12], c, [4.4, 8]);
  // On the glass, the pink underneath just shows above her toes.
  if (glass) for (const [o, d] of TOES) b.r(tx + o - 1, ty + d - 3, 3, 2, "#a88fa6");
  mitt(b, tx, ty, c);
  // One outline round all of her, or she's three snowballs.
  for (const [cx, cy, rx, ry] of [[0, 42, 25, 28], [0, 18, 18, 14], [0, 0, 19, 14]]) b.ell(x + cx, y + cy, rx, ry, c.line);
  for (const [cx, cy, rx, ry] of [[0, 42, 24, 27], [0, 18, 17, 14]]) b.ell(x + cx, y + cy, rx, ry, c.fur);
  b.ell(x + 17, y + 46, 6, 18, c.mid);
  for (const o of [-1, 1]) {
    // The one on the side of the noise turns a little.
    const lean = o === Math.sign(ear) ? o * 2 : 0;
    for (let i = 0; i < 17; i++) {
      // Upright on the outside, sloping in towards the middle of her head.
      const w = 2 + i;
      const out = Math.round(x + o * (15.5 + i * 0.12) + lean * (1 - i / 17));
      const from = o < 0 ? out : out - w;
      b.r(from - 1, y - 25 + i, w + 2, 1, c.line);
      if (i) b.r(from, y - 25 + i, w, 1, c.fur).r(o < 0 ? from + w - 2 : from, y - 25 + i, 2, 1, c.mid);
    }
  }
  b.ell(x, y, 18, 13, c.fur).ell(x - 9, y - 4, 6, 6, c.light).ell(x - 7, y - 2, 6, 6, c.fur);
  for (const o of [-1, 1]) b.r(x + o * 18 - 2, y + 5, 4, 2, c.fur).r(x + o * 17 - 1, y + 8, 3, 2, c.fur);
  // The fur lies away from the middle of her head, down the neck.
  for (const [o, d, h] of [[-7, 4, 4], [-3, 7, 5], [2, 5, 5], [7, 8, 4], [-9, 24, 5], [-2, 21, 6], [5, 26, 5], [11, 32, 5], [-13, 36, 5]]) b.r(x + o, y + d, 1, h, c.mid);
  b.r(x + 14, y - 4, 3, 10, c.mid).r(x + 12, y + 3, 3, 6, c.mid);
  for (const [o, d, l] of [[-1, 4, 9], [-1, 8, 7], [1, 4, 9], [1, 8, 7]]) b.line(x + o * 18, y + d, x + o * (18 + l), y + d + (d > 5 ? 3 : 0), "#cfcbdc");
  return b;
}
