import { Brush, INK, RAMP, canvas, random, sprite } from "./brush.js";
import { CAST, cat, person } from "./people.js";
import * as make from "./props.js";
import { buildArt, buildGallery } from "./art.js";
import { flat, grave, inside } from "./under.js";
import { dungeon, litter, mill, tv, ward } from "./worlds.js";
import { employ } from "./jobs.js";
import { crossroad, forest, hill, scatter, } from "./wilds.js";

const { wood, dark, steel, cream, red, olive, teal, stone } = RAMP;
const WARM = "255,184,104";
const PALE = "255,214,150";

// Where each stop is. spot: the player's feet. look: where they face.
export const STOPS = {
  ledger: { scene: "home", spot: [150, 146], look: "up", mark: [150, 66] },
  gallery: { scene: "home", spot: [400, 146], look: "up", mark: [400, 60] },
  fskill: { scene: "home", spot: [86, 262], look: "up", mark: [86, 160] },
  rag: { scene: "archive", spot: [318, 254], look: "up", mark: [318, 184] },
  cognifi: {
    scene: "warung",
    spot: [246, 208],
    look: "right",
    mark: [336, 130],
  },
  sate: { scene: "street", spot: [676, 410], look: "right", mark: [752, 300] },
  mail: { scene: "street", spot: [470, 410], look: "up", mark: [470, 338] },
  photo: { scene: "street", spot: [1216, 222], look: "up", mark: [1216, 142] },
};
export const RECEIPTS = {
  flyrank: ["home", 178, 250],
  flowistic: ["home", 230, 160],
  degree: ["home", 330, 190],
  threed: ["gallery", 600, 190],
  thesis: ["archive", 60, 250],
  audit: ["archive", 424, 150],
  manifesto: ["warung", 66, 280],
  beauty: ["street", 1360, 236],
  peran: ["street", 210, 396],
  paknek: ["street", 880, 398],
  aureon: ["street", 640, 262],
};
export const BIKE_START = [590, 262];

export const hash = (x, y) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5;
  return v - Math.floor(v);
};

const LIT = "#fff0d21c";
const WORN = "#1d17242e";
export function bricks(b, x, y, w, h, colors, bw = 12, bh = 6) {
  b.r(x, y, w, h, colors[0]);
  for (let j = 0; j * bh < h; j++)
    for (let i = -1; i * bw < w; i++) {
      const bx = i * bw + (j % 2 ? bw / 2 : 0);
      const x0 = Math.max(0, bx);
      const x1 = Math.min(w, bx + bw - 1);
      if (x1 <= x0) continue;
      const c =
        colors[1 + Math.floor(hash(i + x, j + y) * (colors.length - 1))];
      const [px, py] = [x + x0, y + j * bh];
      const [pw, ph] = [x1 - x0, Math.min(bh - 1, h - j * bh)];
      b.r(px, py, pw, ph, c);
      if (ph < 3) continue;
      // Light on the upper edge, wear on the lower one, and a face of its own.
      const n = hash(px + 3, py + 7);
      b.r(px, py, pw, 1, LIT).r(px, py + ph - 1, pw, 1, WORN);
      if (pw > 5) {
        b.r(px + 1 + n * (pw - 4), py + 1 + ((n * 97) % (ph - 2)), 2, 1, n > 0.5 ? WORN : LIT);
        if (n > 0.86) b.r(px + pw - 2, py, 2, 2, colors[0]);
        if (n < 0.1) b.r(px + 1, py + 1, pw * 0.45, ph - 2, WORN);
      }
    }
}
function planks(b, x, y, w, h, colors, step = 9) {
  for (let i = 0; i * step < w; i++) {
    const c = colors[1 + Math.floor(hash(i, x) * (colors.length - 1))];
    const pw = Math.min(step, w - i * step);
    b.r(x + i * step, y, pw, h, c).r(x + i * step, y, 1, h, colors[0]);
    b.r(x + i * step + 1, y, 1, h, LIT);
    // Grain that wanders, and a nail where each board is fixed.
    for (let k = 0; k < h / 13; k++) {
      const gy = y + hash(i, k) * (h - 9);
      const gx = x + i * step + 2 + Math.floor(hash(k, i) * Math.max(1, pw - 4));
      b.r(gx, gy, 1, 4 + hash(k, i + 5) * 5, k % 3 ? WORN : LIT);
    }
    if (pw > 6)
      b.r(x + i * step + 4, y + 3, 1, 1, colors[0]).r(x + i * step + 4, y + h - 5, 1, 1, colors[0]);
    if (hash(i + 9, x) > 0.8 && h > 40) {
      const ky = y + 12 + hash(i, 40) * (h - 28);
      b.r(x + i * step + 3, ky, 4, 3, WORN).r(x + i * step + 4, ky + 1, 2, 1, colors[0]);
    }
  }
}
function tiles(b, x, y, w, h, colors, bw = 10, bh = 7) {
  for (let j = 0; j * bh < h; j++)
    for (let i = -1; i * bw < w; i++) {
      const bx = i * bw + (j % 2 ? bw / 2 : 0);
      const x0 = Math.max(0, bx);
      const x1 = Math.min(w, bx + bw);
      if (x1 <= x0) continue;
      const c =
        colors[1 + Math.floor(hash(i * 3 + x, j) * (colors.length - 1))];
      b.r(x + x0, y + j * bh, x1 - x0, bh, c)
        .r(x + x0, y + j * bh + bh - 1, x1 - x0, 1, colors[0])
        .r(x + x0, y + j * bh, 1, bh, colors[0])
        .r(x + x0 + 1, y + j * bh, x1 - x0 - 1, 1, LIT);
      const n = hash(i + 31, j + x);
      if (n > 0.9) b.r(x + x0 + 2, y + j * bh + 2, 4, 2, "#5b7a5833");
      else if (n < 0.12) b.r(x + x0 + 1, y + j * bh + 1, x1 - x0 - 1, bh - 2, WORN);
    }
}
function awning(b, x, y, w, h, ramps = [red, cream]) {
  const step = 16;
  for (let i = 0; i * step < w; i++) {
    const c = ramps[i % 2];
    b.r(x + i * step, y, step, h, c[3])
      .r(x + i * step, y, step, 2, c[4])
      .r(x + i * step, y + h - 6, step, 6, c[2])
      .r(x + i * step + 3, y + 2, 1, h - 4, LIT)
      .r(x + i * step + step - 2, y + 2, 2, h - 2, WORN)
      .dither(x + i * step + 1, y + h - 8, step - 2, 2, c[2], 2);
    b.r(x + i * step + 1, y + h, step - 2, 3, c[2]).r(
      x + i * step + 3,
      y + h + 3,
      step - 6,
      1,
      c[2],
    );
  }
  b.r(x, y + h + 4, w, 3, "#1d172466");
}
function litWindow(b, x, y, w, h, people = 0) {
  b.r(x - 3, y - 3, w + 6, h + 6, dark[1])
    .r(x - 3, y - 3, w + 6, 1, dark[3])
    .r(x - 5, y + h + 3, w + 10, 4, dark[3])
    .r(x - 5, y + h + 6, w + 10, 1, dark[1]);
  b.r(x, y, w, h, "#e79a4c")
    .r(x, y, w, Math.floor(h * 0.45), "#ffc66d")
    .dither(x, y + Math.floor(h * 0.45), w, 3, "#ffc66d");
  for (let i = 0; i < people; i++) {
    const px = x + 12 + (i * (w - 24)) / Math.max(1, people - 1 || 1);
    b.ell(Math.round(px), y + h - 13, 5, 5, "#7a4a37").spans(
      Math.round(px),
      y + h - 8,
      [8, 12, 14, 14, 14, 14, 14, 14],
      "#7a4a37",
    );
  }
  b.r(x + w / 2 - 1, y, 2, h, dark[1]).r(x, y + h / 2 - 5, w, 2, dark[1]);
}
function door(b, x, y, w, h) {
  b.r(x - 4, y - 4, w + 8, h + 4, dark[1]).r(x - 4, y - 4, w + 8, 1, dark[3]);
  b.r(x, y, w, h, wood[2]).r(x, y, 2, h, wood[3]);
  b.r(x + 5, y + 5, w - 10, 20, "#ffc66d")
    .r(x + w / 2 - 1, y + 5, 2, 20, wood[1])
    .r(x + 5, y + 14, w - 10, 2, wood[1]);
  b.r(x + 5, y + 32, w - 10, h - 38, wood[1])
    .r(x + 7, y + 34, w - 14, h - 42, wood[2])
    .r(x + w - 6, y + 30, 3, 3, "#e5cf8b");
  b.r(x - 8, y + h, w + 16, 5, stone[3]).r(x - 8, y + h, w + 16, 1, stone[4]);
}
function signboard(b, cx, y, w, text, size) {
  b.r(cx - w / 2, y, w, size + 12, wood[1])
    .r(cx - w / 2 + 2, y + 2, w - 4, size + 8, dark[1])
    .r(cx - w / 2, y, w, 1, wood[3]);
  b.text(text, cx, y + 5, size, "#ffcf86");
}
function ivy(b, x, y, w, h, seed) {
  const rand = random(seed);
  for (let i = 0; i < (w * h) / 26; i++) {
    const px = x + rand() * w;
    const py = y + rand() * rand() * h;
    b.r(
      px,
      py,
      3,
      2,
      ["#33474a", "#43604f", "#5b7a58"][Math.floor(rand() * 3)],
    );
  }
}

function buildings(b) {
  // Archive: stone, columns, a tired pediment.
  bricks(
    b,
    64,
    70,
    240,
    134,
    ["#33344a", "#45465a", "#4d4e62", "#565769"],
    20,
    10,
  );
  b.spans(
    184,
    34,
    Array.from({ length: 32 }, (_, i) => 20 + i * 8),
    "#565769",
  );
  b.spans(
    184,
    40,
    Array.from({ length: 22 }, (_, i) => 10 + i * 8),
    "#3d4155",
  );
  b.r(56, 66, 256, 8, stone[3])
    .r(56, 66, 256, 2, stone[4])
    .r(56, 74, 256, 2, stone[1]);
  for (const x of [80, 132, 220, 272])
    b.r(x, 78, 16, 122, stone[3])
      .r(x, 78, 4, 122, stone[4])
      .r(x + 13, 78, 3, 122, stone[2])
      .r(x - 3, 76, 22, 5, stone[3])
      .r(x - 3, 197, 22, 7, stone[3]);
  litWindow(b, 102, 112, 24, 44);
  litWindow(b, 242, 112, 24, 44);
  signboard(b, 184, 84, 78, "ARSIP", 16);
  door(b, 169, 138, 30, 62);

  // Sebas's house: wood, a red carved gable like a rumoh Aceh.
  planks(b, 412, 96, 264, 108, ["#3a2a2c", "#5a3d38", "#644539", "#6e4c3e"]);
  tiles(b, 392, 40, 304, 58, ["#2f2333", "#46323b", "#513a40", "#5b4246"]);
  b.r(388, 94, 312, 6, wood[1]).r(388, 94, 312, 1, wood[3]);
  b.spans(
    544,
    8,
    Array.from({ length: 62 }, (_, i) => 6 + i * 3),
    wood[1],
  );
  b.spans(
    544,
    15,
    Array.from({ length: 50 }, (_, i) => 4 + i * 3),
    red[2],
  );
  b.spans(
    544,
    24,
    Array.from({ length: 34 }, (_, i) => 2 + i * 3),
    red[1],
  );
  for (const [x, y] of [
    [544, 34],
    [528, 46],
    [560, 46],
    [512, 54],
    [576, 54],
    [544, 50],
  ])
    b.spans(x, y - 4, [2, 4, 6, 8, 6, 4, 2], "#e6b25a").r(
      x - 1,
      y - 1,
      2,
      2,
      red[1],
    );
  b.r(446, 68, 196, 3, wood[3]);
  signboard(b, 544, 74, 116, "SEBAS", 22);
  awning(b, 420, 108, 256, 18);
  litWindow(b, 432, 142, 66, 38, 1);
  litWindow(b, 590, 142, 66, 38);
  door(b, 527, 138, 34, 62);
  ivy(b, 396, 92, 26, 90, 5);
  ivy(b, 664, 60, 34, 100, 9);

  // Warung kopi.
  bricks(
    b,
    800,
    72,
    256,
    132,
    ["#3a2f3c", "#5b434a", "#644a4c", "#6d5150"],
    14,
    7,
  );
  tiles(
    b,
    790,
    40,
    276,
    34,
    ["#22283d", "#303c59", "#374564", "#3f4d6c"],
    12,
    8,
  );
  signboard(b, 928, 60, 176, "WARUNG KOPI", 20);
  awning(b, 800, 100, 256, 18, [teal, cream]);
  litWindow(b, 816, 136, 78, 44, 3);
  litWindow(b, 962, 136, 78, 44, 2);
  door(b, 911, 138, 34, 62);
  ivy(b, 1036, 74, 22, 70, 3);

  // Photo studio. Indonesian ID photos use this red backdrop.
  planks(
    b,
    1120,
    80,
    192,
    124,
    ["#2f2b3d", "#454357", "#4c4a60", "#535168"],
    12,
  );
  tiles(
    b,
    1112,
    52,
    208,
    30,
    ["#231a24", "#3a2a2c", "#443133", "#4e3839"],
    12,
    8,
  );
  signboard(b, 1216, 68, 150, "PAS FOTO 3x4", 18);
  b.r(1152, 106, 128, 78, dark[1])
    .r(1152, 106, 128, 1, dark[3])
    .r(1156, 110, 120, 70, "#d92b1f")
    .r(1156, 110, 120, 10, "#ef4a37")
    .r(1156, 168, 120, 12, "#a81f18");
  b.r(1206, 154, 22, 4, wood[3])
    .r(1208, 158, 3, 18, wood[1])
    .r(1223, 158, 3, 18, wood[1]);
  b.r(1250, 130, 14, 10, INK)
    .r(1246, 133, 4, 5, steel[3])
    .r(1256, 140, 2, 38, steel[1])
    .line(1257, 150, 1249, 178, steel[1])
    .line(1257, 150, 1266, 178, steel[1]);
  b.r(1160, 112, 3, 60, "#ff8a72").r(1167, 112, 1, 60, "#ff8a72");
  b.r(1146, 184, 140, 6, dark[3]).r(1146, 189, 140, 2, dark[1]);
  flats(b);
}

// Standing water. The lamps above are mirrored in it while the game runs.
export const PUDDLES = [
  [214, 330, 34, 7],
  [560, 300, 28, 6],
  [784, 336, 40, 8],
  [1090, 322, 36, 7],
  [1330, 298, 30, 6],
  [388, 246, 18, 4],
  [1022, 252, 22, 4],
];
// Rusunawa: four floors, one light on.
function flats(b) {
  bricks(
    b,
    1336,
    -10,
    132,
    214,
    ["#3a3841", "#55525c", "#5b5862", "#625e68"],
    22,
    9,
  );
  for (let f = 0; f < 4; f++) {
    const y = 8 + f * 40;
    b.r(1330, y + 34, 144, 4, stone[2]).r(1330, y + 34, 144, 1, stone[4]);
    if (f === 3) break;
    for (let i = 0; i < 3; i++) {
      const x = 1346 + i * 42;
      const on = f === 1 && i === 1;
      b.r(x, y + 4, 26, 24, "#1d1a24")
        .r(x + 2, y + 6, 22, 20, on ? "#e0b45c" : "#2b3046")
        .r(x + 12, y + 6, 2, 20, "#1d1a24");
      if (on)
        b.line(x, y + 8, x + 25, y + 20, wood[2], 3).line(
          x,
          y + 20,
          x + 25,
          y + 10,
          wood[2],
          3,
        );
      else if ((i + f) % 2) b.r(x + 2, y + 6, 22, 7, "#3d4766");
    }
    b.line(1350, y + 30, 1450, y + 31, "#1d1724");
    for (let i = 0; i < 6; i++)
      b.r(
        1354 + i * 16 + ((f * 7) % 9),
        y + 31,
        8,
        8 + (i % 3) * 2,
        ["#8a3a48", "#d8c19a", "#4b5c78", "#777b50"][(i + f) % 4],
      );
  }
  signboard(b, 1400, 112, 72, "RUSUN C", 11);
  door(b, 1385, 142, 30, 58);
}
function paintStreet(W, H) {
  const b = new Brush(W, H);
  const rand = random(4);
  // Far roofs behind the buildings.
  for (let x = -20; x < W;) {
    const w = 50 + rand() * 70;
    const h = 60 + rand() * 60;
    b.r(x, 204 - h - 36, w, h + 36, "#1f2438").r(
      x,
      204 - h - 36,
      w,
      2,
      "#2b3250",
    );
    for (let i = 0; i < 7; i++)
      if (rand() > 0.62)
        b.r(x + 6 + rand() * (w - 14), 210 - h - rand() * 30, 4, 5, "#d9914a");
    x += w + rand() * 18;
  }
  b.r(0, 150, W, 54, "#23303a");
  bricks(b, 0, 172, W, 32, ["#2b2a3a", "#3a3a4d", "#414156"], 16, 8);
  b.r(0, 170, W, 3, stone[2]);
  buildings(b);
  for (const x of [160, 210, 516, 572, 900, 956]) {
    b.r(x - 2, 144, 5, 2, "#1d1724").r(x, 141, 1, 4, "#1d1724");
    b.r(x - 2, 146, 5, 7, "#ffd98a")
      .r(x - 1, 147, 3, 4, "#fff3cf")
      .r(x - 3, 153, 7, 1, "#1d1724");
  }
  // Curtains, sills, vents, a door number, a poster nobody took down.
  for (const [x, y, w, h, c] of [
    [432, 142, 66, 38, "#96332f"],
    [590, 142, 66, 38, "#96332f"],
    [816, 136, 78, 44, "#4f6a62"],
    [962, 136, 78, 44, "#4f6a62"],
  ])
    for (let i = 0; i < 9; i++) {
      const drop = h - 6 - i * i * 0.45;
      b.r(x + i, y, 1, drop, i % 3 ? c : "#1d172455").r(
        x + w - 1 - i,
        y,
        1,
        drop,
        i % 3 ? c : "#1d172455",
      );
    }
  b.r(1044, 96, 20, 14, steel[3])
    .r(1044, 96, 20, 1, steel[4])
    .r(1047, 99, 9, 8, steel[1])
    .r(1049, 100, 5, 6, steel[2])
    .r(1054, 110, 1, 24, steel[1]);
  b.r(1086, 128, 22, 30, cream[3])
    .text("DICARI", 1097, 129, 8, red[2])
    .ell(1097, 145, 4, 4, "#c98a4b")
    .r(1092, 139, 2, 3, "#c98a4b")
    .r(1100, 139, 2, 3, "#c98a4b")
    .r(1090, 153, 14, 1, cream[1]);
  for (const [x, w] of [
    [64, 240],
    [412, 264],
    [800, 256],
    [1120, 192],
  ]) {
    b.r(x, 194, w, 10, "#1d172433").dither(x, 188, w, 6, "#1d172444", 3);
    for (let i = 0; i < w; i += 4)
      if (rand() > 0.55)
        b.r(
          x + i,
          198 + rand() * 5,
          4,
          3,
          rand() > 0.5 ? "#3f5a45" : "#4c6a52",
        );
  }
  // Sidewalk: small setts, worn paler where people walk.
  const setts = [
    "#38323f",
    "#544a55",
    "#5f5259",
    "#685860",
    "#594e5b",
    "#6f5e61",
  ];
  bricks(b, 0, 204, W, 64, setts, 18, 8);
  for (let i = 0; i < 900; i++)
    b.r(
      rand() * W,
      224 + rand() * 30,
      2 + rand() * 4,
      1,
      rand() > 0.4 ? "#7b696955" : "#3d364355",
    );
  b.r(0, 204, W, 3, "#1d1724aa")
    .r(0, 207, W, 5, "#1d172455")
    .r(0, 212, W, 5, "#1d172428");
  for (let x = 0; x < W; x += 3)
    if (rand() > 0.6)
      b.r(x, 203 + rand() * 3, 3, 2, rand() > 0.5 ? "#3f5a45" : "#54704f");
  // Curb, gutter and drains
  b.r(0, 268, W, 3, stone[4])
    .r(0, 271, W, 6, stone[2])
    .r(0, 277, W, 3, "#1f1e2a");
  for (let x = 0; x < W; x += 30) b.r(x, 268, 1, 9, stone[1]);
  for (const x of [150, 500, 880, 1240])
    b.r(x, 270, 26, 7, "#1b1923")
      .r(x + 3, 271, 2, 5, steel[2])
      .r(x + 8, 271, 2, 5, steel[2])
      .r(x + 13, 271, 2, 5, steel[2])
      .r(x + 18, 271, 2, 5, steel[2]);
  // Asphalt: patched, stained, still wet.
  b.r(0, 280, W, 82, "#363545");
  for (let i = 0; i < 5200; i++)
    b.r(
      rand() * W,
      280 + rand() * 82,
      1 + rand() * 2,
      1,
      ["#403f51", "#2e2d3c", "#474659"][Math.floor(rand() * 3)],
    );
  for (let i = 0; i < 8; i++) {
    const [x, y, w, h] = [
      rand() * W,
      284 + rand() * 50,
      40 + rand() * 60,
      12 + rand() * 14,
    ];
    b.r(x, y, w, h, "#302f3e")
      .r(x, y, w, 1, "#282734")
      .dither(x, y, w, h, "#3a3949", 4);
  }
  // Cracks that somebody filled with tar, and pebbles that catch the lamps.
  for (let i = 0; i < 12; i++) {
    let [x, y] = [rand() * W, 286 + rand() * 60];
    for (let k = 0; k < 16; k++) {
      b.r(x, y, 2, 1, "#24232f");
      if (k % 4 === 0) b.r(x, y + 1, 1, 1, "#4d4c60");
      x += 1 + rand() * 2;
      y = Math.min(357, Math.max(282, y + (rand() - 0.5) * 3));
    }
  }
  for (let i = 0; i < 420; i++)
    b.r(rand() * W, 282 + rand() * 76, 1, 1, rand() > 0.5 ? "#5d5c70" : "#26252f");
  for (const y of [294, 303, 337, 346]) b.dither(0, y, W, 3, "#2c2b39", 4);
  for (let x = 10; x < W; x += 52)
    if (x < 630 || x > 720)
      b.r(x, 319, 28, 3, "#a58a5c").dither(x, 319, 28, 3, "#7d6b52", 6);
  // The crossing, straight from the house to the satay stall
  for (let y = 285; y < 356; y += 12)
    b.r(646, y, 62, 6, "#a8a3a2").dither(646, y, 62, 6, "#7d7a80", 4);
  for (const [x, y] of [
    [420, 338],
    [1010, 300],
  ])
    b.ell(x, y, 10, 5, "#2a2936")
      .ell(x, y, 8, 4, "#4a495a")
      .dither(x - 6, y - 3, 12, 6, "#2a2936");
  for (const [x, y, rx, ry] of PUDDLES)
    b.ell(x, y, rx + 1, ry + 1, "#2b2a39")
      .ell(x, y, rx, ry, "#262d49")
      .ell(
        x - rx * 0.2,
        y - 1,
        Math.round(rx * 0.6),
        Math.max(1, ry - 2),
        "#31395a",
      );
  b.r(0, 359, W, 3, "#1f1e2a")
    .r(0, 362, W, 5, stone[2])
    .r(0, 362, W, 1, stone[4]);
  // Promenade: herringbone brick and a low sea wall
  b.r(0, 367, W, 53, "#4a3f49");
  for (let y = 0; y < 53; y += 6)
    for (let x = -12; x < W; x += 12) {
      const c = ["#665558", "#705d5c", "#5f5054", "#786361"][
        Math.floor(hash(x, y) * 4)
      ];
      const up = ((x / 12 + y / 6) & 1) === 0;
      b.r(x + (y % 12 ? 6 : 0), 367 + y, up ? 11 : 5, 5, c)
        .r(x + (y % 12 ? 6 : 0), 367 + y, 11, 1, LIT)
        .r(x + (y % 12 ? 6 : 0), 371 + y, 11, 1, WORN);
      const n = hash(x + 5, y + 2);
      if (n > 0.93) b.r(x + 2, 370 + y, 5, 2, "#5b7a5844");
      if (!up) b.r(x + (y % 12 ? 6 : 0) + 6, 367 + y, 5, 5, "#6b595b");
    }
  b.r(0, 367, W, 3, "#1d172444");
  b.r(0, 418, W, 10, stone[3])
    .r(0, 418, W, 2, stone[4])
    .r(0, 428, W, 10, stone[1]);
  for (let x = 0; x < W; x += 40)
    b.r(x, 418, 1, 20, stone[1]).r(x + 1, 419, 1, 8, stone[4]);
  for (let x = 0; x < W; x += 5)
    if (rand() > 0.5) b.r(x, 434 + rand() * 3, 5, 3, "#33474a");
  // Fallen leaves gather under the trees.
  for (const tx of [32, 356, 768, 1090])
    for (let i = 0; i < 34; i++)
      b.r(
        tx + (rand() - 0.5) * 130,
        212 + rand() * rand() * 54,
        2,
        1,
        ["#8a6a3e", "#5b6342", "#a5773f", "#777b50"][Math.floor(rand() * 4)],
      );
  return b.c;
}

export function room(W, H, wallH, wall, floor) {
  const b = new Brush(W, H);
  b.r(0, 0, W, H, "#15111b");
  wall(b, 8, 14, W - 16, wallH - 14);
  floor(b, 8, wallH, W - 16, H - wallH - 16);
  // Corners gather shadow, and the floor under the wall gathers dust.
  for (let i = 0; i < 4; i++)
    b.r(8, 14, 3 + i * 4, H - 31, "#1d172412").r(W - 11 - i * 4, 14, 3 + i * 4, H - 31, "#1d172412");
  b.dither(8, wallH + 5, W - 16, 3, "#1d172433", 3).dither(8, 16, W - 16, 5, "#1d172444", 2);
  b.r(8, wallH, W - 16, 5, "#1d172455")
    .r(8, wallH - 6, W - 16, 6, wood[1])
    .r(8, wallH - 6, W - 16, 1, wood[3]);
  b.r(0, 6, W, 9, wood[2]).r(0, 6, W, 2, wood[4]).r(0, 14, W, 2, wood[0]);
  for (const x of [0, W - 8])
    b.r(x, 6, 8, H - 14, wood[1])
      .r(x + (x ? 0 : 7), 14, 1, H - 22, wood[0])
      .r(x, 6, 8, 2, wood[3]);
  b.r(0, H - 17, W, 9, wood[2])
    .r(0, H - 17, W, 2, wood[4])
    .r(0, H - 8, W, 8, wood[0]);
  // Doorway in the middle of the front wall.
  const cx = W / 2;
  b.r(cx - 20, H - 17, 40, 17, "#3d3040")
    .r(cx - 22, H - 17, 3, 17, wood[3])
    .r(cx + 19, H - 17, 3, 17, wood[3]);
  b.r(cx - 18, H - 30, 36, 12, "#7a4a3a")
    .r(cx - 16, H - 28, 32, 8, "#96332f")
    .dither(cx - 15, H - 27, 30, 6, "#bd4a3c", 4);
  return b;
}
const wallpaper = (colors, stripe) => (b, x, y, w, h) => {
  b.r(x, y, w, h, colors[1]);
  for (let i = 0; i < w; i += 12) {
    b.r(x + i, y, stripe, h, colors[0]).r(x + i, y, 1, h, LIT);
    // A small printed flower on every other stripe, faded near the window side.
    for (let j = 8 + ((i / 12) % 2) * 9; j < h - 38; j += 18) {
      const fx = x + i + stripe + 3;
      if (fx + 2 > x + w) continue;
      b.r(fx - 1, y + j, 3, 1, colors[0]).r(fx, y + j - 1, 1, 3, colors[0]).r(fx, y + j, 1, 1, "#e7d8b866");
      b.r(fx, y + j + 3, 1, 3, WORN);
    }
    if (hash(i, w) > 0.82) b.r(x + i + 2, y + hash(w, i) * (h - 60), 5, 9, WORN);
  }
  b.r(x, y + h - 30, w, 24, wood[2]).r(x, y + h - 31, w, 2, wood[4]);
  for (let i = 0; i < w; i += 14) {
    b.r(x + i, y + h - 29, 1, 23, wood[1]).r(x + i + 1, y + h - 29, 1, 23, LIT);
    b.r(x + i + 4 + (i % 3), y + h - 26 + hash(i, 3) * 6, 1, 9, WORN);
  }
  b.r(x, y + h - 8, w, 2, WORN);
};
const floorboards = (colors) => (b, x, y, w, h) => {
  for (let j = 0; j * 12 < h; j++) {
    const fh = Math.min(12, h - j * 12);
    for (let i = -1; i * 56 < w; i++) {
      const bx = i * 56 + ((j * 23) % 56);
      const x0 = Math.max(0, bx);
      const x1 = Math.min(w, bx + 56);
      if (x1 <= x0) continue;
      const c = colors[1 + Math.floor(hash(i, j) * (colors.length - 1))];
      b.r(x + x0, y + j * 12, x1 - x0, fh, c).r(
        x + x0,
        y + j * 12,
        1,
        fh,
        colors[0],
      );
      // Two nails, some grain, and boards that have been walked on.
      const bw = x1 - x0;
      const [px, py] = [x + x0, y + j * 12];
      if (fh < 10 || bw < 10) continue;
      const n = hash(i + 17, j + 5);
      b.r(px + 1, py + 1, bw - 1, 1, LIT).r(px + 1, py + fh - 1, bw - 1, 1, WORN);
      b.r(px + 3, py + 3, 1, 1, colors[0]).r(px + 3, py + 9, 1, 1, colors[0]);
      for (let k = 0; k < 3; k++) {
        const gx = px + 7 + hash(i * 3 + k, j) * Math.max(1, bw - 24);
        b.r(gx, py + 3 + k * 3, Math.min(6 + hash(k, i + j) * 12, px + bw - gx - 1), 1, k % 2 ? LIT : WORN);
      }
      if (n > 0.84 && bw > 30) b.r(px + bw / 2, py + 5, 5, 3, WORN).r(px + bw / 2 + 1, py + 6, 3, 1, colors[0]);
    }
    b.r(x, y + j * 12, w, 1, colors[0]);
  }
};
const checker = (a, c, line) => (b, x, y, w, h) => {
  for (let j = 0; j * 16 < h; j++)
    for (let i = 0; i * 16 < w; i++) {
      const tw = Math.min(16, w - i * 16);
      const th = Math.min(16, h - j * 16);
      const light = (i + j) % 2;
      b.r(x + i * 16, y + j * 16, tw, th, light ? a : c)
        .r(x + i * 16, y + j * 16, tw, 1, line)
        .r(x + i * 16, y + j * 16, 1, th, line);
      if (tw < 16 || th < 16) continue;
      const [px, py] = [x + i * 16, y + j * 16];
      const n = hash(i + 4, j * 3);
      b.r(px + 1, py + 1, 14, 1, LIT).r(px + 1, py + 1, 1, 14, LIT).r(px + 1, py + 15, 15, 1, WORN);
      // Speckled stone, polished in the middle, and one in ten is cracked.
      for (let k = 0; k < 4; k++)
        b.r(px + 3 + hash(i + k, j) * 11, py + 3 + hash(j, i + k * 7) * 11, k % 2 ? 2 : 1, 1, k % 2 ? LIT : WORN);
      if (n > 0.9) b.line(px + 3, py + 12, px + 8, py + 7, line).line(px + 8, py + 7, px + 13, py + 5, line);
      else if (n < 0.12) b.r(px + 1, py + 1, 14, 14, WORN);
    }
};
function nightWindow(b, x, y, w, h) {
  b.r(x - 4, y - 4, w + 8, h + 8, wood[1])
    .r(x - 4, y - 4, w + 8, 1, wood[4])
    .r(x, y, w, h, "#303c59")
    .r(x, y, w, h / 2, "#22283d");
  b.ell(x + w - 9, y + 9, 5, 5, "#e7d8b8")
    .r(x + 6, y + 6, 1, 1, "#b4b9bc")
    .r(x + 16, y + 11, 1, 1, "#b4b9bc")
    .r(x + 10, y + 17, 1, 1, "#b4b9bc");
  b.r(x + w / 2 - 1, y, 2, h, wood[1])
    .r(x, y + h / 2, w, 2, wood[1])
    .r(x - 6, y + h + 4, w + 12, 4, wood[3]);
}
const rug = (b, x, y, w, h, r) => {
  b.r(x, y, w, h, r[2])
    .r(x + 3, y + 3, w - 6, h - 6, "#c4a05a")
    .r(x + 5, y + 5, w - 10, h - 10, r[2])
    .r(x + 12, y + 12, w - 24, h - 24, r[1]);
  const gems = Math.floor((w - 36) / 14);
  for (let i = 0; i <= gems; i++)
    b.spans(
      x + w / 2 + (i - gems / 2) * 14,
      y + h / 2 - 4,
      [2, 4, 6, 8, 6, 4, 2],
      "#c4a05a",
    );
  for (let j = y; j < y + h; j += 3)
    b.r(x - 2, j, 2, 1, cream[3]).r(x + w, j, 2, 1, cream[3]);
};
function poster(b, x, y, w, h, title) {
  b.r(x, y, w, h, wood[1])
    .r(x + 2, y + 2, w - 4, h - 4, "#2c2a30")
    .text(title, x + w / 2, y + 5, 10, cream[4]);
  for (let i = 0; i < (h - 26) / 6; i++)
    b.r(x + 8, y + 21 + i * 6, w - 28 - ((i * 7) % 12), 1, cream[2]).r(
      x + w - 14,
      y + 21 + i * 6,
      6,
      1,
      "#c4a05a",
    );
}

// Each scene lists its floor, its furniture (sorted by the y of its feet) and
// its lights. solid: [width, depth] of the footprint, measured up from y.
export function buildScenes(media) {
  const cast = Object.fromEntries(
    Object.entries(CAST).map(([k, v]) => [k, person(v)]),
  );
  const kitty = cat();
  const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
  const lit = (x, y, r, color = WARM, power = 1, flicker = 0) => ({
    x,
    y,
    r,
    color,
    power,
    flicker,
  });

  // ---------------------------------------------------------------- street
  const W = 1480;
  const lamp = make.lampPost();
  const knight = make.talion();
  const sleepy = [make.komala(0), make.komala(1)];
  const string = make.bulbs(344, 26);
  const string2 = make.bulbs(276, 20);
  const strung = [
    ...string.spots.map(([x, y]) => [x + 393, y + 128 - string.c.height]),
    ...string2.spots.map(([x, y]) => [x + 790, y + 134 - string2.c.height]),
  ];
  const lamps = [
    [340, 262],
    [730, 262],
    [1086, 262],
    [1400, 262],
    [120, 418],
    [560, 418],
    [1000, 418],
    [1300, 418],
  ];
  const street = {
    w: W,
    h: 476,
    outdoor: true,
    bg: paintStreet(W, 476),
    bounds: [14, 214, W - 14, 417],
    items: [
      ...lamps.map(([x, y]) => item(lamp, x, y, [12, 6])),
      item(make.tree(3), 32, 214, [18, 8]),
      item(make.tree(8, 80, 112), 356, 212, [18, 8]),
      item(make.tree(12, 84, 118), 774, 212, [18, 8]),
      item(make.noticeBoard(), 704, 216, [54, 8]),
      item(make.menuBoard("KOPI", 2), 992, 226, [22, 8]),
      item(make.menuBoard("FOTO", 4), 1168, 224, [22, 8]),
      item(make.pole(), 392, 212, [8, 6]),
      item(make.pole(), 1068, 212, [8, 6]),
      item(make.flowerBox(60, 3), 855, 206, null),
      item(make.flowerBox(60, 5), 1001, 206, null),
      item(make.scooter(), 262, 262, [40, 8]),
      item(make.drum(), 664, 382, [18, 8]),
      item(make.crate(["#5b7a58", "#777b50"]), 836, 392, [24, 10]),
      item(string.c, 565, 128, null, { above: 200 }),
      item(string2.c, 928, 134, null, { above: 200 }),
      item(make.tree(5, 76, 104), 1090, 210, [18, 8]),
      item(make.palm(1), 290, 418, [12, 6]),
      item(make.palm(2), 1110, 418, [12, 6]),
      item(make.palm(3), 1440, 418, [12, 6]),
      item(make.bench(), 456, 220, [54, 12]),
      item(make.bench(), 380, 414, [54, 12]),
      item(make.bench(), 1210, 414, [54, 12]),
      item(make.pot(2), 508, 212, [16, 8]),
      item(make.pot(7), 580, 212, [16, 8]),
      item(make.pot(4), 892, 212, [16, 8]),
      item(make.pot(9), 966, 212, [16, 8]),
      item(make.pot(6), 1140, 212, [16, 8]),
      item(make.bush(2), 80, 214, [30, 8]),
      item(make.bush(6), 268, 214, [30, 8]),
      item(make.pot(12), 1366, 212, [16, 8]),
      item(make.pot(3), 1440, 212, [16, 8]),
      item(make.crate([olive[3], "#c4a05a"]), 838, 214, [24, 10]),
      item(make.mailbox(), 470, 394, [20, 8]),
      item(make.sateStall(), 752, 408, [110, 20]),
      item(make.stool(), 836, 412, [14, 8]),
      item(make.bike("side", [0, 0, "#3f7a5b", "#6aa27c"]), 812, 262, [48, 8]),
      item(make.rod(), 322, 440, null),
      item((_, time) => sleepy[Math.floor(time * 0.8) % 2], 254, 68, null),
      item(make.brokoli(), 836, 386, null, { above: 8 }),
      item(make.bottle(), 262, 412, null),
      item(make.bucket(), 336, 414, [12, 6]),
    ],
    people: [
      { id: "cook", x: 716, y: 384, face: "down", reach: 40 },
      { id: "nurse", x: 960, y: 244, walk: [850, 1150] },
      { id: "courier", x: 640, y: 236, walk: [400, 700] },
      { id: "guard", x: 230, y: 238, walk: [90, 330] },
      { id: "fisher", x: 308, y: 413, face: "down" },
      { id: "nenek", x: 392, y: 412, sit: "bench", above: 3, reach: 34 },
      { id: "driver", x: 776, y: 244, face: "down" },
      { id: "photographer", x: 1272, y: 226, face: "down" },
      {
        id: "ciri",
        x: 610,
        y: 344,
        face: "down",
        when: (t) => {
          const has = (id) => t.flags.has(id);
          return (
            !has("r1-on") || (has("r2-on") && !has("r2"))
          );
        },
      },
      // At the supper table, first waiting, then eating.
      ...[[false, false], [true, false], [false, true], [true, true]].map(([fed, porch]) => ({
        id: "ciri",
        // When it rains, supper moves to the bench under his awning.
        x: porch ? 446 : 896,
        y: porch ? 219 : 388,
        above: porch ? 3 : 0,
        sit: "front",
        reach: 44,
        eat: fed ? "sate" : null,
        when: (t) =>
          t.flags.has("r1-on") &&
          !t.flags.has("r2-on") &&
          t.flags.has("r1-plates") === fed &&
          Boolean(street.state.porch) === porch,
      })),
      { id: "sebastian", x: 1330, y: 312, face: "down" },
      {
        id: "andrew",
        x: 1336,
        y: 244,
        face: "down",
        when: (t) => t.flags.has("case-flat"),
      },
      {
        id: "ashley",
        x: 1362,
        y: 246,
        face: "down",
        when: (t) => t.flags.has("case-flat"),
      },
    ],
    lights: [
      ...lamps.map(([x, y]) => lit(x, y - 74, 104, WARM, 1, 0.03)),
      ...lamps.map(([x, y]) => lit(x, y - 4, 74, WARM, 0.55)),
      ...[465, 623, 855, 1001].map((x) => lit(x, 166, 74, WARM, 0.95)),
      ...[465, 544, 623, 855, 928, 1001].map((x) => lit(x, 226, 58, WARM, 0.6)),
      lit(114, 134, 44),
      lit(254, 134, 44),
      lit(184, 158, 56),
      lit(544, 78, 66, PALE, 0.9),
      lit(184, 92, 46, PALE, 0.7),
      lit(928, 72, 84, PALE, 0.9),
      lit(1216, 78, 70, PALE, 0.9),
      lit(1216, 150, 92, "255,96,72", 1),
      lit(1216, 226, 64, "255,96,72", 0.5),
      lit(728, 366, 100, "255,150,70", 1, 0.1),
      lit(752, 392, 70, WARM, 0.7),
      lit(470, 372, 40, PALE, 0.5),
      lit(1401, 62, 50, WARM, 0.8),
      lit(1400, 168, 54, WARM, 0.7),
      lit(1400, 226, 50, WARM, 0.4),
      lit(704, 180, 62, PALE, 0.8),
      ...[160, 210, 516, 572, 900, 956].map((x) => lit(x, 150, 34, WARM, 0.8)),
      ...strung
        .filter((_, i) => i % 2)
        .map(([x, y]) => lit(x, y + 6, 46, WARM, 0.42)),
    ],
    halos: [
      ...lamps.map(([x, y]) => [x, y - 74, 30]),
      [728, 364, 26],
      ...strung.map(([x, y]) => [x, y, 9]),
      ...[465, 623, 855, 1001].map((x) => [x, 160, 46, 0.3]),
    ],
    lampX: lamps.map(([x]) => x),
    puddles: PUDDLES,
    leaves: true,
    smoke: [
      [704, 352],
      [724, 350],
      [742, 352],
    ],
    doors: [
      { x: 184, y: 214, to: "archive", name: "the archive" },
      { x: 544, y: 214, to: "home", name: "my place" },
      { x: 928, y: 214, to: "warung", name: "the warung kopi" },
      {
        x: 1400,
        y: 214,
        to: "flat",
        name: "the flats",
        lock: (t) =>
          t.flags.has("go-flat")
            ? null
            : "Taped shut, floor three. Nobody asked me to go up there. Yet.",
      },
    ],
    state: {},
    tick(t, s) {
      if (t.flags.has("s-talion") || t.done.size < 3) return;
      const d = 1450 - t.me.x;
      if (d < 210 && t.sceneId === "street") {
        s.seen ??= t.time;
        if (t.time - s.seen > 2.2) {
          t.on.flag("s-talion");
          t.think(
            "Armor. At this hour. I modeled that sword, he has no right to look that good.",
          );
        }
      }
    },
    actors(s, time, t) {
      if (
        t.done.size < 3 ||
        (t.flags.has("s-talion") && !(s.seen && t.time - s.seen < 6))
      )
        return [];
      const gone = s.seen ? Math.max(0, t.time - s.seen - 2.4) * 26 : 0;
      return [{ img: knight, x: 1452 + gone, y: 322, z: 322, shade: 20 }];
    },
    props: [
      {
        id: "board",
        first: true,
        x: 704,
        y: 230,
        reach: 30,
        mark: [704, 136],
        verb: "Read the notice board",
        open: "board",
      },
      {
        id: "komala",
        x: 254,
        y: 226,
        reach: 24,
        quiet: true,
        gone: (s, t) => t.flags.has("s-komala"),
        verb: "Look up at the roof",
        act: (s, t) => (
          t.on.flag("s-komala"),
          ["purr", "Komala. That’s my koala. She was a render this morning."]
        ),
      },
      {
        id: "brokoli",
        x: 826,
        y: 414,
        reach: 22,
        quiet: true,
        gone: (s, t) => t.flags.has("s-brokoli"),
        verb: "Look in the crate",
        act: (s, t) => (
          t.on.flag("s-brokoli"),
          ["tap", "Brokoli. Still taking himself very seriously."]
        ),
      },
      {
        id: "bottle",
        x: 262,
        y: 414,
        reach: 20,
        quiet: true,
        gone: (s, t) => t.flags.has("s-bottle"),
        verb: "Pick up the bottle",
        act: (s, t) => (
          t.on.flag("s-bottle"),
          ["paper", "A note: “If found, please check again.” That’s my line."]
        ),
      },
    ],
  };

  // ------------------------------------------------------------------ home
  const homeBg = room(
    512,
    352,
    96,
    wallpaper(["#8a6a55", "#977560"], 5),
    floorboards(["#6a473d", "#7d5546", "#835a49", "#89604d"]),
  );
  nightWindow(homeBg, 218, 30, 44, 38);
  rug(homeBg, 206, 200, 116, 64, red);
  rug(homeBg, 366, 134, 70, 30, teal);
  // Real renders hang on the wall; they're drawn in once they've loaded.
  const frames = [
    ["witch-room-final.webp", 304, 26, 54, 32],
    ["madness-corridor.webp", 368, 22, 26, 26],
    ["house.webp", 404, 22, 44, 25],
  ];
  for (const [, x, y, w, h] of frames)
    homeBg
      .r(x - 3, y - 3, w + 6, h + 6, wood[1])
      .r(x - 3, y - 3, w + 6, 1, wood[4])
      .r(x, y, w, h, "#2b2029");
  // The way through to the gallery
  homeBg
    .r(461, 22, 30, 74, wood[1])
    .r(464, 25, 24, 71, "#2a2636")
    .r(464, 25, 24, 3, wood[0])
    .r(461, 22, 30, 1, wood[4])
    .r(470, 34, 12, 9, "#d9914a")
    .r(466, 94, 20, 2, stone[3]);
  homeBg.text("CEK LAGI.", 146, 24, 18, "#e7d8b8");
  const screens = [tv(true), tv("saved")];
  const home = {
    w: 512,
    h: 352,
    bg: homeBg.c,
    bounds: [16, 104, 496, 334],
    exit: [256, 330],
    items: [
      item(make.bookshelf(4), 40, 118, [54, 16]),
      item(make.ledgerDesk(), 150, 132, [102, 26]),
      item(make.renderDesk(), 400, 132, [102, 26]),
      item(make.pressBench(), 86, 246, [90, 28]),
      item(make.bed(), 460, 292, [58, 80]),
      item(make.pot(3), 286, 114, [16, 8]),
      item(make.pot(8), 28, 322, [16, 8]),
      item(make.stove(), 398, 322, [48, 22]),
      item(make.crate([red[3], olive[3], "#c4a05a"]), 350, 324, [24, 12]),
      item(make.bookshelf(11, 44, 70), 116, 328, [42, 14]),
      item((st, _, t) => screens[(Number(t.vars.fri) || 0) > 5 ? 1 : 0], 172, 328, [44, 12]),
    ],
    people: [{ id: "cat", frames: kitty, x: 296, y: 236 }],
    press: { x: 86, y: 246, head: make.pressHead() },
    lights: [
      lit(118, 74, 88, PALE, 1),
      lit(150, 110, 60, WARM, 0.7),
      lit(400, 90, 92, "150,200,220", 0.55),
      lit(400, 60, 92, PALE, 0.7),
      lit(86, 196, 84, WARM, 0.9),
      lit(256, 206, 130, WARM, 0.85, 0.02),
      lit(398, 288, 70, "255,150,70", 0.9, 0.08),
      lit(240, 60, 66, "120,150,210", 0.6),
      lit(460, 230, 80, WARM, 0.5),
      lit(476, 66, 46, PALE, 0.8),
      lit(170, 296, 54, "140,220,200", 0.8, 0.06),
    ],
    lamps: [
      [86, 172],
      [256, 190],
      [440, 214],
    ],
    door: "street",
    doors: [{ x: 476, y: 104, to: "gallery" }],
    state: { read: 0 },
    props: [
      {
        id: "console",
        x: 172,
        y: 306,
        reach: 28,
        mark: [172, 272],
        verb: "Look at the console",
        open: "console",
      },
      {
        id: "wall",
        x: 208,
        y: 116,
        reach: 18,
        quiet: true,
        gone: (s, t) => t.flags.has("s-wall"),
        verb: "Read the wall",
        act: (s, t) => {
          s.read++;
          if (s.read === 3) t.on.flag("s-wall");
          return [
            "tap",
            [
              "“Cek lagi.” Check again.",
              "Checked again. Still says check again.",
              "Third time. Fine. You’d make a good auditor.",
            ][Math.min(2, s.read - 1)],
          ];
        },
      },
      {
        id: "kettle",
        x: 398,
        y: 330,
        reach: 22,
        quiet: true,
        verb: "Make coffee",
        act: (s, t) => [
          "cup",
          t.coffee() || "Kopi, no sugar. Now I can hear colors in the ledger.",
        ],
      },
    ],
  };

  // --------------------------------------------------------------- archive
  const archBg = room(
    480,
    320,
    92,
    wallpaper(["#4f5a63", "#59656c"], 4),
    checker("#6b635f", "#5d555a", "#524a52"),
  );
  poster(archBg, 214, 26, 52, 44, "A - Z");
  rug(archBg, 254, 238, 130, 44, teal);
  const cab = (x, ramp, open, i) =>
    item(make.cabinet(ramp, open, i), x, 112, [32, 18]);
  const archive = {
    w: 480,
    h: 320,
    bg: archBg.c,
    bounds: [16, 100, 464, 302],
    exit: [240, 298],
    items: [
      cab(34, steel, 1, 1),
      cab(68, teal, -1, 2),
      cab(102, steel, 2, 3),
      cab(136, red, -1, 4),
      cab(170, steel, 0, 5),
      cab(300, steel, -1, 6),
      cab(334, teal, 2, 7),
      cab(368, steel, 1, 8),
      cab(402, red, 3, 9),
      cab(436, steel, -1, 2),
      item(make.bookshelf(7, 92, 72), 82, 196, [90, 14]),
      item(make.bookshelf(9, 92, 72), 82, 270, [90, 14]),
      item(make.readingTable(), 318, 236, [114, 24]),
      item(make.crate(["#e7d8b8", "#d8c19a"]), 190, 206, [24, 12]),
      item(make.pot(5), 446, 296, [16, 8]),
      item(make.pot(12), 30, 298, [16, 8]),
    ],
    people: [{ id: "archivist", x: 218, y: 134, face: "down" }],
    lights: [
      lit(362, 192, 100, "190,240,190", 0.65),
      lit(318, 210, 84, PALE, 0.9),
      lit(110, 128, 110, PALE, 0.65),
      lit(370, 118, 104, PALE, 0.6),
      lit(240, 170, 110, WARM, 0.6),
      lit(82, 226, 80, WARM, 0.55),
      lit(240, 300, 60, "120,150,210", 0.5),
    ],
    lamps: [
      [110, 130],
      [240, 164],
      [420, 142],
    ],
    door: "street",
    state: {},
    props: [
      {
        id: "book",
        x: 190,
        y: 222,
        reach: 26,
        mark: [190, 178],
        gone: (s, t) => !t.flags.has("go-name"),
        verb: "Open the visitors’ book",
        open: "name",
      },
    ],
  };

  // ---------------------------------------------------------------- warung
  const warBg = room(
    580,
    320,
    92,
    wallpaper(["#7d5a45", "#8b6650"], 6),
    checker("#98735a", "#83604f", "#74544a"),
  );
  for (const y of [30, 52]) {
    warBg.r(30, y + 14, 150, 4, wood[3]).r(30, y + 17, 150, 1, wood[0]);
    for (let i = 0; i < 13; i++)
      warBg
        .r(
          34 + i * 11,
          y + 2,
          7,
          12,
          ["#c4a05a", "#96332f", "#e7d8b8", "#4f6a62", "#573b37"][
            (i * 3 + y) % 5
          ],
        )
        .r(35 + i * 11, y, 5, 2, steel[2]);
  }
  poster(warBg, 216, 24, 60, 56, "KOPI");
  nightWindow(warBg, 316, 28, 48, 36);
  nightWindow(warBg, 396, 28, 48, 36);
  poster(warBg, 476, 24, 64, 56, "KOPI SUSU");
  const brolly = make.umbrella();
  const guests = [
    { id: "fomo", x: 306, y: 196, sit: "front", reach: 38 },
    { id: "loss", x: 366, y: 196, sit: "front", reach: 38 },
    { id: "calm", x: 306, y: 258, sit: "back" },
    { id: "sure", x: 366, y: 258, sit: "back" },
  ];
  const warung = {
    w: 580,
    h: 320,
    bg: warBg.c,
    bounds: [16, 100, 564, 302],
    exit: [290, 298],
    items: [
      item(make.counter(150), 104, 158, [148, 22]),
      item(make.table(112, 26), 336, 230, [146, 58]),
      item(make.cups(4), 336, 205, null, { above: 26 }),
      item(make.stool(), 306, 262, null),
      item(make.stool(), 366, 262, null),
      item(make.table(56, 20), 84, 250, [54, 22]),
      item(make.cups(1), 104, 226, null, { above: 26 }),
      item(make.laptop(), 80, 227, null, { above: 25 }),
      item(make.chair(), 38, 254, [18, 8]),
      item(make.chair(), 130, 254, [18, 8]),
      item(make.pot(6), 412, 112, [16, 8]),
      item(
        (_, time, t) => (t.flags.has("umbrella") ? null : brolly),
        448,
        124,
        null,
      ),
      item(make.pot(10), 446, 298, [16, 8]),
      item(make.crate(["#573b37", "#785044"]), 206, 118, [24, 12]),
    ],
    people: [
      { id: "barista", x: 96, y: 130, face: "down", reach: 44 },
      { id: "student", x: 84, y: 228, sit: "front", reach: 40 },
      ...guests,
    ],
    lights: [
      lit(104, 104, 96, WARM, 1),
      lit(336, 176, 112, WARM, 1, 0.02),
      lit(84, 212, 76, WARM, 0.8),
      lit(240, 220, 110, WARM, 0.5),
      lit(340, 50, 56, "120,150,210", 0.55),
      lit(420, 50, 56, "120,150,210", 0.55),
      lit(290, 300, 60, "120,150,210", 0.5),
    ],
    lamps: [
      [104, 100],
      [84, 196],
      [336, 164],
    ],
    smoke: [[58, 112]],
    door: "street",
    state: {},
    props: [
      {
        id: "umbrella",
        x: 440,
        y: 140,
        reach: 24,
        quiet: true,
        gone: (s, t) => t.flags.has("umbrella"),
        verb: "Take the grey umbrella",
        act: (s, t) => (
          t.on.flag("umbrella"),
          [
            "land",
            "Grey. Name tag from a hospital. This isn’t the coffee man’s.",
          ]
        ),
      },
    ],
  };

  const gallery = buildGallery();
  const scenes = {
    street,
    home,
    archive,
    warung,
    gallery,
    ...buildArt(),
    inside: inside(),
    grave: grave(),
    flat: flat(),
    mill: mill(),
    ward: ward(),
    dungeon: dungeon(),
    crossroad: crossroad(),
    forest: forest(),
    hill: hill(),
  };
  litter(scenes);
  scatter(scenes);
  employ(scenes);
  for (const scene of Object.values(scenes))
    for (const p of scene.people) p.sheet = cast[p.id];
  const loaded = [
    ...frames.map(([file, x, y, w, h]) =>
      hang(home.bg, media(file), x, y, w, h),
    ),
    ...gallery.arts.map((a) =>
      hang(gallery.bg, media(a.file), a.x - a.w / 2, a.top, a.w, a.h),
    ),
  ];
  return { scenes, cast, loaded: Promise.all(loaded) };
}

// Shrinks a real render onto a wall.
function hang(wall, src, x, y, w, h) {
  return new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      const small = canvas(w, h);
      const g = small.getContext("2d");
      g.imageSmoothingQuality = "high";
      const s = Math.max(w / img.width, h / img.height);
      g.filter = "brightness(1.25)";
      g.drawImage(
        img,
        (w - img.width * s) / 2,
        (h - img.height * s) / 2,
        img.width * s,
        img.height * s,
      );
      wall.getContext("2d").drawImage(small, x, y);
      done();
    };
    img.onerror = done;
    img.src = src;
  });
}

export const glow = (r, color) => {
  const c = canvas(r * 2, r * 2);
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, `rgba(${color},1)`);
  grad.addColorStop(0.35, `rgba(${color},.62)`);
  grad.addColorStop(0.7, `rgba(${color},.2)`);
  grad.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, r * 2, r * 2);
  return c;
};
export { sprite };
