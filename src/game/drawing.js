// What films are drawn with: a 320 by 180 stage, light, weather, and the first
// pictures. Everything that matters stays between x 70 and 250, because a phone
// only shows the middle.
import { Brush, random } from "./town/brush.js";
import * as make from "./town/props.js";
import { limb } from "./hands.js";

export const W = 320;
export const H = 180;
const NIGHT = ["#0f0f20", "#171a33", "#1f2446", "#2b3260", "#3a4377"];
const WARM = ["#573b37", "#a8453d", "#d9893a", "#ffcf86", "#fff0d2"];
const WOOD = ["#2f2126", "#49332f", "#6a473d", "#8a6a55", "#b98a5e"];
const PAPER = ["#b99a76", "#d8c19a", "#f2e4c4", "#fff7e4"];
const SKIN = ["#a8705a", "#cf9576", "#e8b795", "#f6d2b4"];
const COAT = ["#17141f", "#231e2d", "#322b3e", "#443b52"];
const CRACK = "120,240,190";

const once = {};
// A still picture is painted one time, and kept.
const still = (key, paint, w = W, h = H) => {
  if (!once[key]) {
    const b = new Brush(w, h);
    paint(b);
    once[key] = b.c;
  }
  return once[key];
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
export const during = (t, from, to) => ease(clamp((t - from) / (to - from)));
export function glow(b, x, y, r, rgb, a) {
  const { g } = b;
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, `rgba(${rgb},${a})`);
  f.addColorStop(1, `rgba(${rgb},0)`);
  g.globalCompositeOperation = "lighter";
  g.fillStyle = f;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = "source-over";
}
export const shade = (b, rgb, a) => {
  b.g.fillStyle = `rgba(${rgb},${a})`;
  b.g.fillRect(0, 0, W, H);
};
export const put = (b, img, x, y, k = 1, flip = false) => {
  const { g } = b;
  const [w, h] = [img.width * k, img.height * k];
  g.save();
  g.translate(Math.round(x), Math.round(y - h));
  if (flip) g.scale(-1, 1);
  g.drawImage(img, -Math.round(w / 2), 0, w, h);
  g.restore();
};
// A camera that moves over a larger still, in whole pixels.
const pan = (b, img, k, [x0, y0], [x1, y1]) =>
  b.img(img, -(x0 + (x1 - x0) * k), -(y0 + (y1 - y0) * k));
function rain(b, t, n = 60, color = "#8ea6d8", slant = 3) {
  b.g.globalAlpha = 0.5;
  for (let i = 0; i < n; i++) {
    const x = ((i * 53.7 + t * 40) % (W + 40)) - 20;
    const y = (i * 37.1 + t * (190 + (i % 5) * 22)) % (H + 20);
    b.line(x, y - 10, x - slant, y, color);
  }
  b.g.globalAlpha = 1;
}
const drops = (b, t, y0, y1, n = 16) => {
  for (let i = 0; i < n; i++) {
    const a = (t * 1.7 + i * 0.37) % 1;
    const x = (i * 71 + Math.floor(t * 1.7 + i * 0.37) * 43) % W;
    const y = y0 + ((i * 29) % (y1 - y0));
    b.g.globalAlpha = 0.5 * (1 - a);
    b.r(x - a * 5, y, 2 + a * 9, 1, "#a9bfe8");
  }
  b.g.globalAlpha = 1;
};

// ------------------------------------------------------------ the pictures
const houses = (b, seed, y, color, lit) => {
  const rnd = random(seed);
  for (let x = -10; x < b.w; ) {
    const w = 34 + Math.floor(rnd() * 30);
    const h = 44 + Math.floor(rnd() * 40);
    b.r(x, y - h, w, h + 4, color).r(x - 2, y - h, w + 4, 3, NIGHT[0]);
    if (rnd() < 0.5) b.r(x + 8, y - h - 9, 6, 9, color);
    for (let j = y - h + 10; j < y - 14; j += 17)
      for (let i = x + 6; i < x + w - 10; i += 13)
        b.r(i, j, 7, 9, rnd() < lit ? "#8a6a44" : NIGHT[0]);
    x += w + 3;
  }
};
const street = () =>
  still("street", (b) => {
    for (let y = 0; y < 230; y++) b.r(0, y, 420, 1, NIGHT[y < 40 ? 0 : y < 90 ? 1 : 2]);
    const rnd = random(8);
    for (let i = 0; i < 40; i++) b.r(rnd() * 420, rnd() * 60, 1, 1, "#6a76a8");
    houses(b, 5, 150, NIGHT[1], 0);
    houses(b, 11, 178, "#1b1a30", 0.06);
    // His place, in the middle, with one window.
    b.r(150, 74, 120, 112, "#33283a").r(146, 70, 128, 6, "#221a29");
    for (let y = 80; y < 184; y += 6) b.r(150, y, 120, 1, "#2a2131");
    b.r(182, 92, 56, 44, WOOD[1]).r(186, 96, 48, 36, WARM[2]).r(186, 96, 48, 12, WARM[3]);
    b.r(209, 96, 2, 36, WOOD[1]).r(186, 113, 48, 2, WOOD[1]);
    b.r(200, 148, 22, 38, WOOD[1]).r(203, 151, 16, 35, WOOD[2]);
    b.r(230, 40, 2, 32, "#4a5066").r(222, 44, 18, 2, "#4a5066").r(225, 50, 12, 2, "#4a5066");
    b.r(0, 184, 420, 46, "#191a2b").r(0, 184, 420, 2, "#3a3d5c").r(0, 204, 420, 26, "#12131f");
    for (let x = 0; x < 420; x += 30) b.r(x, 188, 1, 14, "#22243a");
  }, 420, 230);

const letterSheet = () =>
  still("sheet", (b) => {
    b.r(0, 0, W, H, WOOD[1]);
    for (let y = 0; y < H; y += 22) b.r(0, y, W, 1, WOOD[0]).r(0, y + 1, W, 1, WOOD[2]);
    b.r(76, 22, 92, 134, PAPER[1]).r(74, 20, 92, 134, PAPER[2]).r(74, 20, 92, 1, PAPER[3]);
    b.text("CV", 120, 28, 18, WOOD[1]);
    for (let i = 0; i < 6; i++) {
      const y = 56 + i * 15;
      b.r(84, y, 8, 8, WOOD[1]).r(85, y + 1, 6, 6, PAPER[3]).r(97, y + 1, 56 - ((i * 13) % 17), 2, WOOD[3]).r(97, y + 5, 40 + ((i * 7) % 14), 1, PAPER[0]);
    }
    b.r(186, 52, 78, 104, PAPER[1]).r(184, 50, 78, 104, PAPER[3]);
    for (let i = 0; i < 9; i++) b.r(192, 62 + i * 8, i === 8 ? 26 : 56 - ((i * 11) % 13), 1, WOOD[3]);
    // The date, before anybody crossed anything out.
    b.r(192, 140, 32, 1, "#33466e").r(192, 136, 2, 3, "#33466e").r(197, 135, 8, 3, "#33466e").r(209, 135, 12, 3, "#33466e");
    b.r(222, 6, 26, 26, "#c9d6e2").r(224, 8, 22, 22, "#e9e6ee").ell(235, 19, 9, 9, "#4a3228").r(248, 14, 6, 10, "#c9d6e2");
  });

// Four games, all of them holding their breath.
const PANES = [
  [84, 40, 72, 44],
  [164, 40, 72, 44],
  [84, 92, 72, 44],
  [164, 92, 72, 44],
];
const pane = (b, i, [x, y, w, h]) => {
  if (i === 0) {
    // A mill, a wheel, evening.
    b.r(x, y, w, h, "#5b6a94").r(x, y + 20, w, h - 20, "#3f5a3f").r(x + 8, y + 10, 30, 26, WOOD[3]).spans(x + 23, y + 2, [6, 12, 18, 24, 30, 36, 38, 40], "#8a4a34");
    b.ell(x + 46, y + 28, 9, 9, WOOD[1]).ell(x + 46, y + 28, 6, 6, "#3f5a3f").r(x + 37, y + 28, 18, 1, WOOD[1]).r(x + 46, y + 19, 1, 18, WOOD[1]).r(x, y + 38, w, 6, "#3f6f94");
  } else if (i === 1) {
    b.r(x, y, w, h, "#24384a").r(x, y + 30, w, 14, "#dbe9fa");
    for (const [dx, k] of [[8, 22], [24, 28], [58, 26]]) b.spans(x + dx, y + 34 - k, Array.from({ length: k }, (_, n) => 1 + Math.floor(n * 0.6)), "#1b2f33");
  } else if (i === 2) {
    b.r(x, y, w, h, "#8fa39a").r(x, y + 26, w, 18, "#b9c4b4");
    for (let n = 0; n < 72; n += 9) b.r(x + n, y + 26, 1, 18, "#93a394");
    b.r(x + 38, y + 14, 28, 16, "#e9e6ee").r(x + 38, y + 11, 3, 22, "#5f6679").r(x + 63, y + 16, 3, 17, "#5f6679").r(x + 8, y + 4, 16, 14, "#dbe9fa").r(x + 15, y + 4, 1, 14, "#5f6679");
  } else {
    b.r(x, y, w, h, "#2a2430");
    for (let j = 0; j < h; j += 8) for (let n = (j / 8) % 2 ? 0 : 7; n < w; n += 14) b.r(x + n, y + j, 12, 6, "#3a3240");
    b.r(x + 44, y + 10, 18, 34, "#0f0c14");
    for (let n = 46; n < 62; n += 4) b.r(x + n, y + 10, 1, 34, "#6a6478");
    b.r(x + 14, y + 14, 3, 9, WOOD[2]).ell(x + 15, y + 12, 3, 4, WARM[2]).ell(x + 15, y + 12, 1, 2, WARM[4]);
  }
};
const telly = () =>
  still("telly", (b) => {
    b.r(0, 0, W, H, "#1b1626").r(0, 150, W, 30, WOOD[0]).r(0, 150, W, 1, WOOD[2]);
    b.r(70, 26, 180, 124, "#2b2733").r(72, 28, 176, 2, "#4a4458").r(78, 34, 164, 108, "#0d0b13");
    PANES.forEach((p, i) => pane(b, i, p));
    b.r(96, 150, 58, 12, "#2b2733").r(98, 152, 54, 1, "#4a4458").r(146, 155, 3, 3, "#6fd68a");
    // Two books, open, face down, holding their own places.
    b.spans(196, 146, [6, 18, 30, 40, 46], "#7a2430").r(173, 151, 46, 3, PAPER[1]).r(195, 146, 2, 6, "#4a121c");
    b.spans(200, 156, [6, 18, 30, 38], "#33466e").r(181, 160, 38, 3, PAPER[1]).r(199, 156, 2, 5, "#1c2947");
  });

const mailRow = () =>
  still("mailrow", (b) => {
    for (let y = 0; y < H; y++) b.r(0, y, W, 1, y < 70 ? NIGHT[0] : NIGHT[1]);
    b.r(0, 96, W, 84, "#23212f");
    for (let y = 96; y < 180; y += 9) for (let x = (y % 2) * 12 - 12; x < W; x += 26) b.r(x, y, 25, 8, "#2b2838").r(x, y, 25, 1, "#353145");
    b.r(0, 92, W, 5, "#3b3749").r(0, 92, W, 1, "#565066");
    const post = make.mailbox();
    b.img(post, 176, 166 - post.height * 3, post.width * 3, post.height * 3);
  });
// Himself, from behind, hood up: two whole arms, one of them holding a letter
// that isn’t going anywhere.
const hooded = () =>
  still("hood", (b) => {
    const cloth = ["#0b0911", COAT[1], COAT[2], COAT[3]];
    // Legs and shoes.
    for (const [x, c] of [[29, "#262333"], [43, "#1d1a28"]]) b.r(x - 1, 92, 13, 38, "#0b0911").r(x, 92, 11, 37, c).r(x, 92, 3, 37, "#302c40").r(x - 3, 128, 15, 6, "#0b0911").r(x - 1, 129, 12, 3, "#3a3444");
    // The arm that hangs, down to the fingers.
    limb(b, [[21, 42], [17, 60], [17, 78]], 6, cloth);
    b.r(12, 82, 11, 3, "#b99a76");
    limb(b, [[17, 88], [17, 94]], 5, ["#0b0911", SKIN[0], SKIN[1], SKIN[2]]);
    for (const [x, n] of [[13, 6], [16, 8], [19, 7]]) b.r(x - 1, 96, 4, n + 1, "#0b0911").r(x, 96, 2, n, SKIN[2]);
    // The coat, with a hem, a seam and a belt.
    b.spans(41, 34, [30, 37, 42, 45, 47, 48, 48, 47, 46, 45, 44, 43, 42, 42, 42, 42, 42, 42, 42, 42, 42, 43, 43, 43, 43, 44, 44, 44, 44, 45, 45, 45, 46, 46, 46, 47, 47, 47, 48, 48, 48, 49, 49, 49, 50, 50, 50, 51, 51, 51, 52, 52, 52, 52, 53, 53, 53, 53, 54, 54, 54, 54, 54, 54], "#0b0911");
    b.spans(41, 35, [28, 35, 40, 43, 45, 46, 46, 45, 44, 43, 42, 41, 40, 40, 40, 40, 40, 40, 40, 40, 40, 41, 41, 41, 41, 42, 42, 42, 42, 43, 43, 43, 44, 44, 44, 45, 45, 45, 46, 46, 46, 47, 47, 47, 48, 48, 48, 49, 49, 49, 50, 50, 50, 50, 51, 51, 51, 51, 52, 52, 52, 52], COAT[1]);
    b.r(41, 46, 1, 50, COAT[0]).r(21, 66, 40, 5, COAT[0]).r(21, 66, 40, 1, COAT[2]).r(37, 65, 9, 7, COAT[2]).line(24, 46, 21, 94, COAT[2], 2).line(30, 74, 27, 95, COAT[2]).line(54, 74, 58, 95, COAT[0]).r(16, 96, 51, 1, COAT[2]);
    // The hood: a point, a shadow at the neck.
    b.spans(41, 6, [8, 14, 18, 21, 24, 26, 28, 29, 30, 31, 32, 32, 33, 33, 33, 33, 33, 32, 32, 31, 31, 30, 30, 31, 33, 36, 38, 39, 38, 36], "#0b0911");
    b.spans(41, 7, [6, 12, 16, 19, 22, 24, 26, 27, 28, 29, 30, 30, 31, 31, 31, 31, 31, 30, 30, 29, 29, 28, 28, 29, 31, 34, 36, 37, 36], COAT[2]);
    b.line(41, 8, 41, 30, COAT[1]).line(32, 13, 29, 24, COAT[3], 2).r(27, 32, 28, 2, COAT[0]);
    // The other arm, bent, with the envelope in its hand.
    limb(b, [[61, 42], [68, 57], [80, 52]], 6, cloth, 0);
    b.r(84, 46, 3, 11, "#b99a76");
    b.r(90, 38, 23, 16, "#0b0911").r(91, 39, 21, 14, PAPER[3]).line(91, 39, 101, 46, PAPER[0]).line(111, 39, 101, 46, PAPER[0]).r(100, 45, 3, 3, "#a8352a");
    limb(b, [[89, 51], [94, 52]], 4, ["#0b0911", SKIN[0], SKIN[1], SKIN[2]], 0);
    b.r(95, 48, 5, 2, SKIN[2]).r(95, 51, 6, 2, SKIN[1]).r(95, 54, 5, 1, SKIN[0]);
  }, 116, 136);

const antenna = () =>
  still("antenna", (b) => {
    for (let y = 0; y < H; y++) b.r(0, y, W, 1, NIGHT[y < 60 ? 0 : 1]);
    b.r(0, 132, W, 48, "#2a2131");
    for (let y = 132; y < 180; y += 8) for (let x = ((y / 4) % 2) * 9 - 9; x < W; x += 18) b.r(x, y, 17, 7, "#382b3c").r(x, y, 17, 1, "#4a3a4c");
    b.r(158, 40, 4, 96, "#5f6679").r(158, 40, 1, 96, "#8b91a0");
    for (const [y, w] of [[48, 74], [60, 58], [72, 44], [84, 30]]) b.r(160 - w / 2, y, w, 3, "#5f6679").r(160 - w / 2, y, w, 1, "#8b91a0");
    b.r(152, 130, 16, 8, "#443b52");
  });
const WIRE = [[160, 134], [186, 150], [214, 142], [240, 156]];
const bolt = still.bind(null, "bolt", (b) => {
  const pts = [[196, -4], [182, 14], [190, 18], [172, 34], [178, 37], [161, 46]];
  for (let i = 1; i < pts.length; i++) b.line(...pts[i - 1], ...pts[i], "#dbe9fa", 3).line(...pts[i - 1], ...pts[i], "#ffffff", 1);
});

const clockFace = () =>
  still("clock", (b) => {
    b.r(0, 0, W, H, "#241d2e");
    for (let x = 0; x < W; x += 20) b.r(x, 0, 1, H, "#2b2337");
    b.r(0, 138, W, 42, WOOD[1]).r(0, 138, W, 2, WOOD[3]);
    b.r(78, 52, 164, 88, "#17131e").r(80, 54, 160, 84, "#3b3441").r(80, 54, 160, 2, "#6b6074").r(90, 64, 140, 62, "#120b0d").r(92, 140, 14, 4, "#17131e").r(214, 140, 14, 4, "#17131e");
  });
const SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
function digit(b, n, x, y, on, k = 1) {
  const [w, h] = [22 * k, 21 * k];
  const T = 5 * k;
  const at = { a: [T, 0, w, T], b: [w + T, T, T, h - T], c: [w + T, h + T, T, h - T], d: [T, 2 * h, w, T], e: [0, h + T, T, h - T], f: [0, T, T, h - T], g: [T, h, w, T] };
  for (const [s, r] of Object.entries(at)) b.r(x + r[0], y + r[1], r[2], r[3], SEG[n].includes(s) ? on : "#2a1216");
}
export function clock(b, text, on = "#ff5a48", x = 98, y = 72, k = 1) {
  const [h, m, s] = text;
  digit(b, h, x, y, on, k);
  b.r(x + 40 * k, y + 13 * k, 5 * k, 5 * k, on).r(x + 40 * k, y + 31 * k, 5 * k, 5 * k, on);
  digit(b, m, x + 53 * k, y, on, k);
  digit(b, s, x + 93 * k, y, on, k);
}

export { NIGHT, WARM, WOOD, PAPER, SKIN, COAT, CRACK, WIRE, PANES, antenna, bolt, clamp, clockFace, drops, ease, hooded, letterSheet, mailRow, pan, rain, still, street, telly };
