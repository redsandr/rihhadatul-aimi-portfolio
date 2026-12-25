// Pixel drawing helpers. Everything is drawn at one pixel grid and scaled up
// with nearest-neighbor, so nothing here may anti-alias.
export const RAMP = {
  wood: ["#2b2029", "#49332f", "#785044", "#a87556", "#c9946a"],
  dark: ["#231a24", "#382829", "#573b37", "#785044", "#94634b"],
  steel: ["#23222f", "#3d4155", "#5f6679", "#8b91a0", "#b4b9bc"],
  cream: ["#5b4a4a", "#8f765f", "#b99a76", "#d8c19a", "#e7d8b8"],
  red: ["#3b1a26", "#6b2430", "#96332f", "#bd4a3c", "#d97056"],
  olive: ["#23292b", "#3c4636", "#5b6342", "#777b50", "#9a9a62"],
  teal: ["#1f2b33", "#33474a", "#4f6a62", "#6f8c78", "#93ab8d"],
  stone: ["#2b2a3a", "#45465a", "#666778", "#898a92", "#aeaca8"],
};
export const INK = "#1d1724";
// Real lettering stops being readable below 12 pixels, so small signs use a
// three by five alphabet.
const TINY = {
  A: "010101111101101",
  B: "110101110101110",
  C: "011100100100011",
  D: "110101101101110",
  E: "111100110100111",
  F: "111100110100100",
  G: "011100101101011",
  H: "101101111101101",
  I: "111010010010111",
  K: "101101110101101",
  L: "100100100100111",
  M: "101111111101101",
  N: "110101101101101",
  O: "111101101101111",
  P: "111101111100100",
  R: "110101110101101",
  S: "011100010001110",
  T: "111010010010010",
  U: "101101101101111",
  W: "101101111111101",
  Y: "101101010010010",
  0: "111101101101111",
  2: "110001010100111",
  3: "111001011001111",
  4: "101101111001001",
  5: "111100110001110",
  ".": "000000000000010",
  "'": "010010000000000",
  x: "000101010101000",
};

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Brush {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.c = canvas(w, h);
    this.g = this.c.getContext("2d", { willReadFrequently: true });
    this.g.imageSmoothingEnabled = false;
  }
  r(x, y, w, h, color) {
    this.g.fillStyle = color;
    this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return this;
  }
  // One centered row per width: the way to draw anything rounded.
  spans(cx, y, widths, color) {
    widths.forEach((w, i) =>
      this.r(cx - Math.floor(w / 2), y + i, w, 1, color),
    );
    return this;
  }
  ell(cx, cy, rx, ry, color) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(
        rx * Math.sqrt(Math.max(0, 1 - y ** 2 / (ry + 0.35) ** 2)),
      );
      if (w) this.r(cx - w, cy + y, w * 2, 1, color);
    }
    return this;
  }
  line(x0, y0, x1, y1, color, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++)
      this.r(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, t, t, color);
    return this;
  }
  dither(x, y, w, h, color, step = 2) {
    for (let j = 0; j < h; j++)
      for (let i = (j * (step >> 1)) % step; i < w; i += step)
        this.r(x + i, y + j, 1, 1, color);
    return this;
  }
  // Top face, front face, lip and floor shade: the cheat sheet's 3/4 box.
  block(x, y, w, top, front, ramp) {
    this.r(x, y, w, top, ramp[3]);
    this.r(x, y, w, 1, ramp[4]);
    this.r(x, y + top, w, front, ramp[2]);
    this.r(x, y + top, w, 1, ramp[1]);
    this.r(x, y + top + front - 2, w, 2, ramp[1]);
    return this;
  }
  img(c, x, y, w = c.width, h = c.height) {
    this.g.drawImage(c, Math.round(x), Math.round(y), w, h);
    return this;
  }
  tiny(str, cx, y, color, k = 1) {
    const x0 = Math.round(cx - (str.length * 4 * k - k) / 2);
    [...str].forEach((ch, n) =>
      [...(TINY[ch] || "")].forEach((on, i) => {
        if (+on)
          this.r(
            x0 + (n * 4 + (i % 3)) * k,
            y + Math.floor(i / 3) * k,
            k,
            k,
            color,
          );
      }),
    );
    return this;
  }
  text(str, cx, y, size, color, align = "center") {
    if (size < 13 && [...str].every((ch) => ch === " " || TINY[ch]))
      return this.tiny(str, cx, y + 2, color, size > 10 ? 2 : 1);
    const t = canvas(Math.ceil(size * str.length), Math.ceil(size * 1.6));
    const g = t.getContext("2d", { willReadFrequently: true });
    g.font = `${Math.round(size * 1.12)}px "Jersey 20"`;
    g.textBaseline = "top";
    g.fillStyle = "#fff";
    g.fillText(str, 1, 2);
    const w = Math.ceil(g.measureText(str).width);
    const d = g.getImageData(0, 0, t.width, t.height).data;
    const x0 = align === "center" ? Math.round(cx - w / 2) : cx;
    for (let i = 0; i < d.length; i += 4)
      if (d[i + 3] > 110)
        this.r(
          x0 + ((i / 4) % t.width) - 1,
          y + Math.floor(i / 4 / t.width) - 2,
          1,
          1,
          color,
        );
    return this;
  }
  outline(color = INK) {
    const { w, h, g } = this;
    const d = g.getImageData(0, 0, w, h).data;
    const on = (x, y) =>
      x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
    g.fillStyle = color;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (
          !on(x, y) &&
          (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))
        )
          g.fillRect(x, y, 1, 1);
    return this;
  }
}

export function sprite(w, h, draw, outline = INK) {
  const b = new Brush(w, h);
  draw(b);
  if (outline) b.outline(outline);
  return b.c;
}
export function flip(c) {
  const out = canvas(c.width, c.height);
  const g = out.getContext("2d");
  g.translate(c.width, 0);
  g.scale(-1, 1);
  g.drawImage(c, 0, 0);
  return out;
}

// The same drawing, lying down.
export function turned(img) {
  const c = canvas(img.height, img.width);
  const g = c.getContext("2d");
  g.translate(img.height, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(img, 0, 0);
  return c;
}
