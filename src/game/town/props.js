import { Brush, INK, RAMP, random, sprite } from "./brush.js";
import { LAMP } from "./scale.js";

const { wood, dark, steel, cream, red, olive, teal, stone } = RAMP;
const LIT = ["#e58b42", "#f3ab58", "#ffc66d", "#ffe3a6"];

export const lampPost = () =>
  sprite(24, LAMP + 1, (b) => {
    const h = LAMP + 1;
    b.r(10, 26, 4, h - 32, steel[1]).r(10, 26, 1, h - 32, steel[2]);
    b.r(8, h - 22, 8, 12, steel[1]).r(8, h - 22, 1, 12, steel[2]);
    b.r(7, h - 10, 10, 6, steel[1])
      .r(7, h - 10, 10, 1, steel[2])
      .r(5, h - 5, 14, 4, steel[1]);
    b.r(8, 30, 8, 2, steel[2]).r(9, 62, 6, 2, steel[2]).r(9, h - 24, 6, 2, steel[2]);
    b.spans(12, 2, [2, 4, 8, 12, 14], steel[1]);
    b.r(6, 7, 12, 17, LIT[1]).r(8, 8, 8, 14, LIT[2]).r(10, 10, 4, 9, LIT[3]);
    b.r(6, 7, 1, 17, steel[1])
      .r(17, 7, 1, 17, steel[1])
      .r(5, 23, 14, 3, steel[1]);
  });

export const tree = (seed = 1, w = 72, h = 100) =>
  sprite(w, h, (b) => {
    const rand = random(seed);
    const cx = w / 2;
    // The crown starts above people's heads, so they can stand under it.
    const big = w / 72;
    const low = Math.min(h - 58, h * 0.6);
    b.r(cx - 4, h * 0.36, 9, h * 0.64 - 1, wood[1])
      .r(cx - 4, h * 0.36, 2, h * 0.64 - 1, wood[2])
      .r(cx + 1, h * 0.5, 1, h * 0.3, wood[0])
      .r(cx - 6, h - 7, 13, 3, wood[1])
      .r(cx - 8, h - 4, 17, 3, wood[1])
      .line(cx, h * 0.62, cx - 13 * big, h * 0.47, wood[1], 3)
      .line(cx, h * 0.58, cx + 14 * big, h * 0.44, wood[1], 3);
    const puffs = Array.from({ length: 15 }, () => {
      const r = Math.round((10 + Math.floor(rand() * 6)) * big);
      return [cx + (rand() - 0.5) * (w - 2 * r - 4), r + 1 + rand() * (low - 2 * r), r];
    });
    for (const [x, y, r] of puffs)
      b.ell(Math.round(x), Math.round(y) + 4, r + 1, r, teal[0]);
    for (const [x, y, r] of puffs)
      b.ell(Math.round(x), Math.round(y), r, r - 1, teal[1]);
    for (const [x, y, r] of puffs)
      b.ell(Math.round(x) - 2, Math.round(y) - 3, r - 4, r - 5, "#43604f");
    for (const [x, y, r] of puffs)
      for (let i = 0; i < 9 * big * big; i++)
        b.r(
          x - r + rand() * r * 1.5,
          y - r + rand() * r * 1.4,
          2,
          1,
          i % 3 ? "#5b7a58" : "#7b9364",
        );
  });

export const palm = (seed = 1) =>
  sprite(112, 160, (b) => {
    for (let i = 0; i < 116; i++) {
      const x = 54 + Math.round(Math.sin(i / 52) * 6);
      b.r(x - 3, 158 - i, 6, 1, i % 6 < 1 ? wood[1] : wood[2]).r(
        x - 3,
        158 - i,
        1,
        1,
        wood[3],
      );
    }
    const top = [59, 42];
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + (k / 8) * Math.PI;
      const len = 42 + ((k * seed) % 3) * 4;
      for (let i = 0; i < len; i++) {
        const u = i / len;
        const x = top[0] + Math.cos(a) * i * 1.1;
        const y = top[1] + Math.sin(a) * i * 0.75 + u * u * 34;
        const t = Math.round(6 * (1 - Math.abs(u - 0.4)));
        b.r(x, y, 2, t, k % 2 ? teal[1] : "#43604f").r(x, y, 1, 1, "#7b9364");
      }
    }
    b.ell(56, 46, 3, 3, wood[1]).ell(62, 47, 3, 3, wood[2]).ell(59, 49, 3, 3, wood[1]);
  });

export const bush = (seed = 1, w = 40) =>
  sprite(w, 26, (b) => {
    const rand = random(seed);
    for (let i = 0; i < 6; i++)
      b.ell(
        8 + Math.round(rand() * (w - 16)),
        16,
        7,
        8,
        i % 2 ? teal[1] : "#3a5548",
      );
    for (let i = 0; i < 26; i++)
      b.r(
        3 + rand() * (w - 8),
        7 + rand() * 14,
        2,
        1,
        i % 4 ? "#5b7a58" : "#93a56b",
      );
  });

export const pot = (seed = 1) =>
  sprite(24, 34, (b) => {
    const rand = random(seed);
    b.spans(12, 21, [16, 16, 14, 14, 13, 12, 12, 11, 10, 10, 10], red[2]).r(
      4,
      21,
      16,
      2,
      red[3],
    );
    for (let i = 0; i < 11; i++) {
      const x = 12 + (rand() - 0.5) * 16;
      b.line(12, 20, x, 4 + rand() * 11, i % 2 ? "#43604f" : "#5b7a58", 2);
    }
    b.r(9, 8, 2, 1, "#93a56b").r(14, 11, 2, 1, "#93a56b");
  });

export const bench = () =>
  sprite(58, 32, (b) => {
    for (const x of [5, 48]) b.r(x, 12, 4, 18, wood[1]);
    for (const y of [3, 8]) b.r(2, y, 54, 4, wood[2]).r(2, y, 54, 1, wood[3]);
    b.r(1, 16, 56, 5, wood[3])
      .r(1, 16, 56, 1, wood[4])
      .r(1, 21, 56, 3, wood[2]);
  });

export const fence = (w) =>
  sprite(w, 36, (b) => {
    b.r(1, 13, w - 2, 3, dark[2]).r(1, 25, w - 2, 3, dark[2]);
    for (let x = 2; x < w - 7; x += 11)
      b.r(x, 5, 6, 30, dark[3])
        .r(x + 1, 3, 4, 2, dark[3])
        .r(x, 5, 1, 30, dark[4]);
  });

export const mailbox = () =>
  sprite(26, 48, (b) => {
    b.r(10, 32, 6, 14, steel[1]).r(7, 44, 12, 3, steel[1]);
    b.spans(13, 5, [12, 16, 18, 20, 20], red[3])
      .r(3, 10, 20, 23, red[2])
      .r(3, 10, 3, 23, red[3])
      .r(20, 10, 3, 23, red[1]);
    b.r(7, 14, 12, 3, INK)
      .r(7, 13, 12, 1, red[4])
      .r(7, 21, 12, 7, cream[4])
      .r(8, 23, 10, 1, cream[1])
      .r(8, 25, 7, 1, cream[1]);
  });

export const crate = (stuff) =>
  sprite(28, 28, (b) => {
    b.block(2, 7, 24, 8, 12, wood)
      .r(4, 8, 20, 6, wood[0])
      .r(2, 20, 24, 1, wood[1]);
    if (stuff)
      for (let i = 0; i < 7; i++)
        b.ell(6 + i * 3, 10 + (i % 2) * 2, 2, 2, stuff[i % stuff.length]);
  });

export const sateStall = () =>
  sprite(118, 100, (b) => {
    for (const x of [6, 108]) b.r(x, 26, 3, 50, wood[1]);
    b.block(4, 58, 110, 12, 22, red);
    for (let x = 9; x < 104; x += 16) b.r(x, 73, 12, 5, red[1]);
    b.text("SATE MATANG", 59, 71, 11, "#ffe3a6");
    for (const x of [24, 94])
      b.ell(x, 90, 8, 8, INK)
        .ell(x, 90, 5, 5, steel[2])
        .ell(x, 90, 2, 2, steel[3]);
    b.r(10, 55, 52, 9, steel[0])
      .r(10, 55, 52, 1, steel[2])
      .r(12, 57, 48, 5, "#7c2a20");
    for (let i = 0; i < 10; i++)
      b.r(13 + i * 5, 57 + (i % 3), 3, 2, LIT[i % 3]);
    for (let i = 0; i < 7; i++)
      b.r(14 + i * 7, 50, 2, 15, wood[4])
        .r(13 + i * 7, 52, 4, 3, "#8a4a2a")
        .r(13 + i * 7, 57, 4, 3, "#a65a30");
    for (let i = 0; i < 3; i++)
      b.ell(74 + i * 13, 62, 5, 3, cream[4]).ell(
        74 + i * 13,
        61,
        3,
        1,
        i % 2 ? LIT[0] : olive[3],
      );
    for (let i = 0; i < 14; i++) {
      const c = i % 2 ? cream : red;
      b.r(3 + i * 8, 8, 8, 14, c[3])
        .r(3 + i * 8, 8, 8, 2, c[4])
        .r(3 + i * 8, 20, 8, 4, c[2])
        .r(4 + i * 8, 24, 6, 2, c[2]);
    }
  });

export const bike = (dir, paint = teal) => {
  if (dir === "side")
    return sprite(60, 38, (b) => {
      for (const x of [12, 48])
        b.ell(x, 27, 9, 9, INK)
          .ell(x, 27, 6, 6, steel[2])
          .ell(x, 27, 5, 5, "#2b2a3a")
          .ell(x, 27, 2, 2, steel[3]);
      b.line(48, 27, 42, 8, steel[3], 3).line(12, 27, 27, 25, steel[2], 3);
      b.r(22, 15, 18, 14, paint[2])
        .r(22, 15, 18, 2, paint[3])
        .r(25, 20, 12, 5, "#c4a05a")
        .r(29, 21, 2, 3, INK)
        .r(33, 21, 2, 3, INK);
      b.spans(33, 9, [14, 18, 20, 20, 18], cream[3]).r(26, 9, 10, 1, cream[4]);
      b.r(6, 11, 20, 4, "#2b2835")
        .r(6, 11, 20, 1, "#4b4757")
        .r(3, 13, 6, 3, paint[2])
        .r(2, 14, 2, 3, red[3]);
      b.r(38, 5, 7, 2, INK).r(43, 9, 6, 5, steel[2]).r(48, 10, 2, 3, LIT[3]);
    });
  const up = dir === "up";
  return sprite(28, 46, (b) => {
    b.r(11, 26, 6, 18, INK).r(12, 28, 4, 14, steel[1]);
    b.r(8, 14, 12, 18, teal[2])
      .r(8, 14, 12, 2, teal[3])
      .r(9, 8, 10, 9, cream[3])
      .r(9, 8, 10, 1, cream[4]);
    b.r(3, 8, 22, 2, INK).r(2, 7, 4, 4, INK).r(22, 7, 4, 4, INK);
    if (up)
      b.r(9, 18, 10, 12, "#2b2835")
        .r(9, 18, 10, 1, "#4b4757")
        .r(11, 31, 6, 2, red[3]);
    else b.ell(14, 14, 4, 4, steel[1]).ell(14, 14, 3, 3, LIT[3]);
  });
};

export const receiptSprite = () =>
  sprite(14, 18, (b) => {
    b.r(2, 2, 10, 13, cream[4]).r(2, 2, 10, 1, "#fff6dc");
    for (let x = 2; x < 12; x += 2) b.r(x, 15, 1, 1, cream[4]);
    b.r(4, 5, 6, 1, cream[1])
      .r(4, 7, 4, 1, cream[1])
      .r(4, 9, 5, 1, cream[1])
      .r(4, 12, 6, 1, red[3]);
  });

export const marker = () =>
  sprite(16, 18, (b) => {
    b.spans(8, 2, [10, 12, 12, 12, 12, 12, 12, 10, 6, 4, 2], "#e5a94f").r(
      3,
      3,
      9,
      1,
      "#ffe3a6",
    );
    b.r(7, 4, 2, 4, INK).r(7, 9, 2, 2, INK);
  });
export const hint = () =>
  sprite(12, 12, (b) =>
    b.spans(6, 2, [2, 4, 6, 8, 6, 4, 2], "#e7d8b8").r(5, 4, 2, 3, "#fff6dc"),
  );
export const stamped = () =>
  sprite(20, 20, (b) => {
    b.ell(10, 10, 8, 8, red[3]).ell(10, 10, 6, 6, cream[4]);
    b.line(6, 10, 9, 13, red[2], 2).line(9, 13, 14, 6, red[2], 2);
  });

export const rod = () =>
  sprite(30, 60, (b) => {
    b.line(3, 34, 25, 6, wood[3], 1)
      .line(25, 6, 27, 57, "#b4b9bc88")
      .r(2, 33, 4, 4, wood[1]);
  });
export const bucket = () =>
  sprite(16, 16, (b) => {
    b.spans(8, 4, [12, 12, 11, 11, 10, 10, 10, 9, 8], steel[2])
      .r(2, 4, 12, 2, steel[3])
      .r(4, 5, 8, 1, "#303c59");
  });
export const laptop = () =>
  sprite(24, 16, (b) => {
    b.r(3, 1, 18, 11, steel[1])
      .r(3, 1, 18, 1, steel[3])
      .r(10, 5, 4, 3, steel[3])
      .r(1, 12, 22, 2, steel[2])
      // What it throws on the table, so it stands there instead of hovering.
      .r(0, 14, 24, 2, "#49332f");
  });

// --- indoors -------------------------------------------------------------
export const pendant = () =>
  sprite(30, 54, (b) => {
    b.r(14, 0, 2, 34, INK)
      .spans(15, 32, [6, 10, 14, 18, 22, 24, 26], steel[1])
      .r(4, 38, 22, 1, steel[3]);
    b.spans(15, 39, [10, 10, 8, 6], LIT[2]).r(12, 39, 6, 2, LIT[3]);
  });

export const bookshelf = (seed = 1, w = 56, h = 84) =>
  sprite(w, h, (b) => {
    const rand = random(seed);
    b.r(1, 4, w - 2, h - 5, wood[1])
      .r(1, 1, w - 2, 5, wood[3])
      .r(1, 1, w - 2, 1, wood[4]);
    for (let y = 9; y < h - 16; y += 19) {
      b.r(4, y, w - 8, 16, wood[0]);
      for (let x = 5; x < w - 9;) {
        const bw = 2 + Math.floor(rand() * 3);
        const bh = 9 + Math.floor(rand() * 6);
        const c = [red, teal, olive, cream, steel, wood][
          Math.floor(rand() * 6)
        ];
        if (rand() > 0.12)
          b.r(x, y + 16 - bh, bw, bh, c[2 + Math.floor(rand() * 2)]).r(
            x,
            y + 18 - bh,
            bw,
            1,
            c[4],
          );
        x += bw + (rand() > 0.85 ? 3 : 0);
      }
      b.r(3, y + 16, w - 6, 2, wood[3]);
    }
    b.r(1, h - 4, w - 2, 3, wood[0]);
  });

export const cabinet = (ramp = steel, open = -1, seed = 1) =>
  sprite(34, 86, (b) => {
    b.block(1, 1, 32, 10, 74, ramp);
    for (let i = 0; i < 4; i++) {
      const y = 14 + i * 17;
      const o = i === open ? 5 : 0;
      if (o)
        b.r(4, y - 3, 26, 6, INK)
          .r(6, y - 4, 22, 5, cream[4])
          .r(9, y - 4, 1, 5, cream[1])
          .r(15, y - 5, 5, 2, red[3])
          .r(22, y - 4, 1, 5, cream[1]);
      b.r(4, y + o, 26, 14, ramp[3])
        .r(4, y + o, 26, 1, ramp[4])
        .r(4, y + 13 + o, 26, 1, ramp[1]);
      b.r(12, y + 4 + o, 10, 4, cream[4])
        .r(14, y + 5 + o, 5 + ((i * seed) % 3), 1, cream[1])
        .r(14, y + 10 + o, 6, 2, ramp[0]);
    }
  });

export const table = (w, top, ramp = wood) =>
  sprite(w, top + 22, (b) => {
    b.r(4, top + 5, 4, 16, ramp[1]).r(w - 8, top + 5, 4, 16, ramp[1]);
    b.r(1, 1, w - 2, top, ramp[3])
      .r(1, 1, w - 2, 1, ramp[4])
      .r(1, top + 1, w - 2, 5, ramp[2])
      .r(1, top + 5, w - 2, 1, ramp[1]);
    for (let y = 6; y < top; y += 6) b.r(3, y, w - 6, 1, ramp[2]);
  });

// The old kind: a slab of marble on iron feet, a ring where every cup has been.
export const marble = (w, top) =>
  sprite(w, top + 22, (b) => {
    for (const x of [7, w - 12]) b.r(x, top + 5, 4, 15, "#2b2835").r(x, top + 5, 1, 15, "#5d5a68").r(x - 4, top + 19, 12, 2, "#2b2835");
    b.r(10, top + 11, w - 20, 2, "#2b2835");
    b.r(1, 1, w - 2, top, "#a39b90").r(1, 1, w - 2, 1, "#c4bcae").r(1, top + 1, w - 2, 4, "#756a62").r(1, top + 4, w - 2, 1, "#6a5c56");
    const r = random(w);
    for (let i = 0; i < w / 14; i++) {
      let [x, y] = [4 + r() * (w - 20), 4 + r() * (top - 8)];
      for (let k = 0; k < 9; k++) { b.r(x, y, 2, 1, "#8a8279"); x = Math.min(w - 5, x + 1 + r()); y = Math.max(3, Math.min(top - 2, y + (r() - 0.45) * 2)); }
    }
  });

export const ledgerDesk = () =>
  sprite(104, 66, (b) => {
    b.block(1, 18, 102, 22, 24, wood);
    for (const x of [6, 72]) {
      b.r(x, 43, 26, 9, wood[3])
        .r(x, 53, 26, 8, wood[3])
        .r(x + 10, 47, 6, 2, wood[0])
        .r(x + 10, 56, 6, 2, wood[0]);
    }
    b.r(34, 42, 36, 23, wood[0]);
    // open ledger
    b.r(33, 21, 40, 16, red[2])
      .r(35, 20, 18, 15, cream[4])
      .r(54, 20, 17, 15, cream[4])
      .r(53, 20, 1, 16, cream[2]);
    for (let y = 23; y < 33; y += 2)
      b.r(37, y, 8, 1, cream[1])
        .r(47, y, 4, 1, cream[1])
        .r(56, y, 7, 1, cream[1])
        .r(65, y, 4, 1, y === 29 ? red[3] : cream[1]);
    for (let i = 0; i < 4; i++)
      for (let c = 0; c < [5, 3, 6, 2][i]; c++)
        b.r(
          79 + (i % 2) * 8,
          32 - c * 2 - Math.floor(i / 2) * 6,
          7,
          2,
          c % 2 ? "#c4a05a" : "#e5cf8b",
        );
    // desk lamp and calculator
    b.r(11, 31, 10, 3, steel[1])
      .line(16, 30, 12, 14, steel[2], 2)
      .line(12, 14, 20, 8, steel[2], 2)
      .spans(23, 7, [8, 10, 12, 14], teal[2])
      .r(18, 11, 11, 1, LIT[3]);
    b.r(24, 28, 7, 9, steel[1])
      .r(25, 29, 5, 2, "#93ab8d")
      .r(25, 32, 1, 1, cream[4])
      .r(27, 32, 1, 1, cream[4])
      .r(29, 32, 1, 1, cream[4])
      .r(25, 34, 1, 1, cream[4])
      .r(27, 34, 1, 1, cream[4]);
  });

export const renderDesk = () =>
  sprite(104, 74, (b) => {
    b.block(1, 28, 102, 20, 24, dark);
    b.r(8, 52, 4, 20, dark[1])
      .r(92, 52, 4, 20, dark[1])
      .r(68, 52, 20, 20, steel[1])
      .r(70, 54, 16, 2, steel[2])
      .r(72, 60, 3, 3, "#d97056");
    for (const [x, w] of [
      [8, 48],
      [59, 36],
    ]) {
      b.r(x + w / 2 - 3, 28, 6, 9, steel[1]).r(
        x + w / 2 - 8,
        36,
        16,
        2,
        steel[2],
      );
      b.r(x, 1, w, 28, steel[0]).r(x + 2, 3, w - 4, 23, "#22283d");
    }
    // a room in wireframe on one screen, its nodes on the other
    b.line(12, 24, 22, 8, "#7fb0a8")
      .line(52, 24, 42, 8, "#7fb0a8")
      .line(22, 8, 42, 8, "#7fb0a8")
      .line(22, 8, 22, 18, "#7fb0a8")
      .line(42, 8, 42, 18, "#7fb0a8")
      .line(22, 18, 42, 18, "#7fb0a8")
      .line(12, 24, 22, 18, "#7fb0a8")
      .line(52, 24, 42, 18, "#7fb0a8");
    b.r(29, 10, 6, 8, LIT[2]);
    for (const [x, y, c] of [
      [63, 6, red[3]],
      [76, 10, "#c4a05a"],
      [84, 5, teal[3]],
      [66, 17, olive[3]],
      [80, 18, red[3]],
    ])
      b.r(x, y, 7, 5, c);
    b.line(70, 9, 76, 12, cream[3])
      .line(73, 19, 80, 20, cream[3])
      .line(83, 12, 84, 8, cream[3]);
    b.r(20, 40, 24, 5, steel[1])
      .dither(21, 41, 22, 3, steel[3])
      .r(49, 40, 5, 6, steel[2]);
    b.ell(66, 42, 4, 3, cream[4]).ell(66, 41, 3, 1, "#573b37");
  });

export const pressBench = () =>
  sprite(92, 84, (b) => {
    b.block(1, 40, 90, 18, 24, steel);
    for (const x of [6, 78]) b.r(x, 62, 7, 20, steel[1]);
    b.r(22, 4, 6, 40, teal[2])
      .r(50, 4, 6, 40, teal[2])
      .r(22, 4, 1, 40, teal[3])
      .r(50, 4, 1, 40, teal[3]);
    b.r(19, 1, 40, 11, teal[2]).r(19, 1, 40, 2, teal[3]);
    for (const x of [3, 34, 64])
      b.r(x, 44, 15, 10, cream[4])
        .r(x + 2, 46, 8, 1, cream[1])
        .r(x + 2, 48, 10, 1, cream[1])
        .r(x + 2, 50, 6, 1, cream[1]);
    b.r(73, 49, 4, 3, red[3]);
    // Bolted to the top, so it stands on the bench and not behind it.
    for (const x of [19, 47]) b.r(x, 42, 12, 5, INK).r(x + 1, 42, 10, 3, teal[3]).r(x + 1, 45, 10, 1, teal[1]);
    b.r(66, 21, 24, 18, steel[0]).r(68, 23, 20, 13, "#26352f");
    for (let i = 0; i < 4; i++)
      b.r(70, 25 + i * 3, [11, 7, 14, 9][i], 1, i === 2 ? LIT[2] : "#93ab8d");
    b.text("fskill", 46, 60, 18, cream[4]);
  });
export const pressHead = () =>
  sprite(20, 28, (b) => {
    b.r(7, 1, 6, 13, wood[3])
      .r(7, 1, 2, 13, wood[4])
      .spans(10, 13, [10, 14, 16, 18], wood[2])
      .r(1, 17, 18, 8, red[2])
      .r(1, 17, 18, 2, red[3])
      .r(1, 24, 18, 2, INK);
  });

export const bed = () =>
  sprite(60, 92, (b) => {
    b.r(1, 2, 58, 16, wood[2])
      .r(1, 2, 58, 2, wood[4])
      .r(1, 80, 58, 10, wood[2])
      .r(1, 80, 58, 1, wood[4]);
    b.r(3, 14, 54, 68, cream[3])
      .r(10, 17, 40, 15, cream[4])
      .r(10, 30, 40, 2, cream[2]);
    b.r(3, 38, 54, 45, red[2]).r(3, 38, 54, 7, red[3]).r(3, 45, 54, 1, red[1]);
    for (let y = 50; y < 80; y += 9)
      for (let x = 8 + (y % 2) * 6; x < 54; x += 12) b.r(x, y, 3, 3, "#c4a05a");
  });

export const chair = () =>
  sprite(22, 32, (b) => {
    b.r(3, 1, 16, 12, wood[2])
      .r(3, 1, 16, 2, wood[3])
      .r(6, 5, 2, 7, wood[1])
      .r(10, 5, 2, 7, wood[1])
      .r(14, 5, 2, 7, wood[1]);
    b.r(2, 13, 18, 6, wood[3])
      .r(2, 19, 18, 2, wood[1])
      .r(3, 21, 3, 9, wood[1])
      .r(16, 21, 3, 9, wood[1]);
  });
export const stool = () =>
  sprite(20, 20, (b) => {
    b.r(4, 9, 3, 9, wood[1])
      .r(13, 9, 3, 9, wood[1])
      .ell(10, 6, 8, 3, red[3])
      .r(2, 7, 16, 3, red[2]);
  });

export const counter = (w) =>
  sprite(w, 58, (b) => {
    b.block(1, 14, w - 2, 16, 26, wood);
    for (let x = 6; x < w - 20; x += 24)
      b.r(x, 35, 19, 16, wood[1]).r(x + 1, 36, 17, 14, wood[2]);
    // kettle, cloth filter, glasses
    b.spans(20, 8, [8, 12, 14, 16, 16, 16, 16, 14, 14], steel[3])
      .r(27, 11, 5, 2, steel[3])
      .r(16, 5, 8, 2, steel[1])
      .r(14, 10, 2, 5, steel[4]);
    b.r(43, 2, 12, 2, steel[2])
      .spans(49, 4, [10, 10, 9, 8, 8, 7, 6, 5, 4], cream[3])
      .r(44, 14, 10, 8, "#c4a05a")
      .r(46, 14, 6, 1, "#3a2420");
    for (let i = 0; i < 4; i++)
      b.r(64 + i * 9, 17, 6, 7, "#8b91a0").r(65 + i * 9, 19, 4, 5, "#4a2c22");
    for (let i = 0; i < 3; i++)
      b.r(w - 24, 23 - i * 3, 16, 2, cream[4]).r(
        w - 24,
        24 - i * 3,
        16,
        1,
        cream[2],
      );
  });

export const cups = (n) =>
  sprite(n * 14, 12, (b) => {
    for (let i = 0; i < n; i++)
      b.ell(6 + i * 14, 9, 6, 2, "#49332f")
        .ell(6 + i * 14, 7, 5, 3, cream[4])
        .r(3 + i * 14, 2, 6, 6, "#a9aeb8")
        .r(4 + i * 14, 3, 4, 4, "#4a2c22");
  });

export const readingTable = () =>
  sprite(116, 58, (b) => {
    b.r(6, 34, 5, 22, dark[1])
      .r(105, 34, 5, 22, dark[1])
      .r(1, 14, 114, 18, dark[3])
      .r(1, 14, 114, 1, dark[4])
      .r(1, 32, 114, 6, dark[2])
      .r(1, 37, 114, 1, dark[0]);
    b.r(34, 17, 22, 13, cream[4])
      .r(58, 17, 22, 13, cream[4])
      .r(38, 20, 14, 1, cream[1])
      .r(38, 22, 11, 1, cream[1])
      .r(38, 24, 14, 2, "#e5cf8b")
      .r(38, 27, 9, 1, cream[1]);
    for (let y = 20; y < 29; y += 2) b.r(61, y, 15 - (y % 4), 1, cream[1]);
    b.ell(70, 24, 5, 4, steel[2])
      .ell(70, 24, 4, 3, "#dfe6dc")
      .line(74, 27, 80, 31, wood[3], 2);
    b.r(95, 26, 10, 3, "#80613b")
      .r(99, 12, 2, 14, "#c4a05a")
      .spans(100, 5, [14, 18, 20, 20, 18], "#3f7a5b")
      .r(93, 5, 6, 1, "#7fb58c")
      .r(92, 10, 17, 1, LIT[3]);
    for (let i = 0; i < 4; i++)
      b.r(8 + (i % 2), 25 - i * 3, 18, 3, [red, teal, cream, olive][i][2]).r(
        8 + (i % 2),
        25 - i * 3,
        18,
        1,
        [red, teal, cream, olive][i][3],
      );
  });

export const stove = () =>
  sprite(50, 58, (b) => {
    b.block(1, 14, 48, 16, 26, steel)
      .r(6, 34, 38, 16, steel[0])
      .r(8, 36, 34, 11, "#3a2420")
      .r(8, 34, 34, 1, steel[4]);
    b.ell(14, 21, 7, 3, INK).ell(35, 21, 7, 3, INK).r(9, 24, 10, 1, LIT[1]);
    b.r(7, 8, 14, 12, steel[3])
      .r(7, 8, 14, 2, steel[4])
      .r(5, 10, 2, 3, steel[1])
      .r(21, 10, 2, 3, steel[1]);
  });

// ------------------------------------------------------- street furniture
export const menuBoard = (title, seed = 1) =>
  sprite(26, 40, (b) => {
    b.line(4, 38, 8, 4, wood[1], 2).line(21, 38, 17, 4, wood[1], 2);
    b.r(4, 4, 18, 28, wood[2])
      .r(4, 4, 18, 1, wood[4])
      .r(6, 6, 14, 24, "#23282b");
    b.text(title, 13, 7, 9, cream[4]);
    for (let i = 0; i < 5; i++)
      b.r(
        8,
        17 + i * 3,
        5 + ((i * 5 + seed * 3) % 5),
        1,
        i % 2 ? "#c4a05a" : cream[2],
      );
  });
export const noticeBoard = () =>
  sprite(66, 74, (b) => {
    b.r(8, 18, 5, 55, wood[1])
      .r(53, 18, 5, 55, wood[1])
      .r(8, 18, 1, 55, wood[3])
      .r(53, 18, 1, 55, wood[3]);
    b.spans(33, 4, [30, 38, 46, 54, 62, 64], red[2]).spans(
      33,
      9,
      [64, 60],
      red[1],
    );
    b.r(4, 14, 58, 38, wood[2])
      .r(4, 14, 58, 2, wood[4])
      .r(4, 50, 58, 2, wood[1])
      .r(7, 17, 52, 32, "#5c4032");
    for (const [x, y, w, h, c] of [
      [10, 19, 13, 15, cream[4]],
      [26, 18, 15, 12, cream[3]],
      [44, 20, 12, 16, "#e9cfa0"],
      [12, 36, 15, 11, "#d9c6a4"],
      [30, 32, 12, 15, cream[4]],
      [45, 38, 11, 9, cream[3]],
    ]) {
      b.r(x, y, w, h, c)
        .r(x, y + h - 1, w, 1, cream[1])
        .r(x + (w >> 1), y + 1, 2, 2, red[3]);
      for (let i = 0; i < (h - 6) / 3; i++)
        b.r(x + 2, y + 5 + i * 3, w - 5 - (i % 2) * 2, 1, cream[1]);
    }
    b.r(33, 36, 6, 6, red[2]).r(34, 37, 4, 4, red[3]);
  });
export const pole = () =>
  sprite(60, 190, (b) => {
    b.r(28, 6, 5, 183, "#4a3b3a")
      .r(28, 6, 1, 183, "#6d5550")
      .r(32, 6, 1, 183, "#2f2529");
    b.r(8, 16, 44, 4, "#4a3b3a")
      .r(8, 16, 44, 1, "#6d5550")
      .r(14, 28, 32, 3, "#4a3b3a");
    for (const x of [10, 20, 38, 48])
      b.r(x, 11, 3, 5, steel[3]).r(x, 11, 3, 1, steel[4]);
    b.r(34, 40, 13, 20, steel[2])
      .r(34, 40, 13, 2, steel[3])
      .r(36, 45, 9, 1, steel[1])
      .r(36, 48, 9, 1, steel[1]);
    b.r(24, 118, 11, 14, cream[3])
      .r(26, 121, 7, 1, red[2])
      .r(26, 124, 7, 1, cream[1])
      .r(26, 127, 5, 1, cream[1]);
  });
export const flowerBox = (w = 54, seed = 1) =>
  sprite(w, 18, (b) => {
    b.r(2, 9, w - 4, 8, wood[2])
      .r(2, 9, w - 4, 1, wood[4])
      .r(2, 15, w - 4, 2, wood[1]);
    for (let i = 0; i < w - 8; i += 4) {
      const k = (i * 7 + seed * 13) % 5;
      b.r(3 + i, 4 + (k % 3), 4, 6, k % 2 ? "#43604f" : "#5b7a58");
      if (k > 1)
        b.r(4 + i, 2 + (k % 3), 3, 3, ["#d97056", "#e6b25a", "#d8a0a8"][k % 3]);
    }
  });
export const scooter = () =>
  sprite(52, 36, (b) => {
    for (const x of [10, 41])
      b.ell(x, 28, 7, 7, "#1b1720")
        .ell(x, 28, 4, 4, steel[2])
        .r(x - 1, 27, 2, 2, steel[4]);
    b.r(8, 16, 18, 9, cream[3])
      .r(8, 16, 18, 2, cream[4])
      .r(6, 20, 6, 6, cream[2])
      .r(12, 25, 20, 3, steel[1]);
    b.line(38, 24, 33, 7, cream[3], 4)
      .line(39, 24, 35, 8, cream[4], 1)
      .r(8, 12, 19, 4, "#2b2029")
      .r(8, 12, 19, 1, "#4d3e46");
    b.r(28, 5, 9, 2, steel[1]).r(35, 9, 4, 4, "#ffe2a6").r(4, 18, 3, 3, red[3]);
  });
export const drum = (c = teal) =>
  sprite(20, 28, (b) => {
    b.spans(10, 2, [12, 16, 18], c[3])
      .r(1, 5, 18, 20, c[2])
      .r(1, 5, 3, 20, c[3])
      .r(15, 5, 4, 20, c[1])
      .r(1, 11, 18, 1, c[1])
      .r(1, 18, 18, 1, c[1])
      .spans(10, 25, [16, 12], c[1]);
  });
// A line of bulbs, hung between two points.
export const bulbs = (w, sag, step = 22) => {
  const spots = [];
  const c = sprite(
    w,
    sag + 12,
    (b) => {
      const y = (x) => Math.round(4 * sag * (x / w) * (1 - x / w)) + 1;
      for (let x = 0; x < w; x++) b.r(x, y(x), 1, 1, "#1d1724");
      for (let x = step / 2; x < w; x += step) {
        b.r(x, y(x) + 1, 1, 2, "#1d1724")
          .r(x - 1, y(x) + 3, 3, 4, "#ffd98a")
          .r(x, y(x) + 4, 1, 2, "#fff6dc");
        spots.push([x, y(x) + 5]);
      }
    },
    null,
  );
  return { c, spots };
};

// Sebas's own 3D characters, in pixels.
export const komala = (f = 0) =>
  sprite(34, 22, (b) => {
    b.ell(20, 14, 11, 6, "#8b91a0")
      .ell(20, 16, 9, 4, "#a4aab6")
      .ell(9, 12, 7, 6, "#9aa0ae");
    b.ell(3, 7, 3, 3, "#8b91a0")
      .ell(14, 6, 3, 3, "#8b91a0")
      .r(2, 7, 2, 2, "#d8a0a8")
      .r(13, 6, 2, 2, "#d8a0a8");
    b.r(5, 11, 2, 1, INK)
      .r(10, 11, 2, 1, INK)
      .r(7, 12, 3, 4, "#2b2230")
      .r(24, 18 - f, 6, 3, "#8b91a0");
  });
export const brokoli = () =>
  sprite(18, 22, (b) => {
    b.r(7, 11, 5, 9, "#a9c27a")
      .r(7, 11, 1, 9, "#c7dc98")
      .ell(5, 9, 4, 4, "#3f7a45")
      .ell(13, 9, 4, 4, "#3f7a45")
      .ell(9, 6, 5, 5, "#4f8f52")
      .r(6, 3, 3, 1, "#76b26c")
      .r(12, 7, 2, 1, "#76b26c");
    b.r(7, 14, 1, 2, INK).r(11, 14, 1, 2, INK);
  });
export const talion = () =>
  sprite(
    36,
    66,
    (b) => {
      const c = "#17121b";
      b.spans(18, 4, [4, 8, 10, 10, 10, 10, 8, 8], c).r(17, 0, 2, 5, c);
      b.spans(
        18,
        12,
        [
          22, 26, 28, 26, 22, 18, 17, 16, 16, 16, 15, 15, 16, 18, 19, 20, 21,
          22, 23, 24, 24, 25, 25, 26,
        ],
        c,
      );
      b.r(9, 14, 3, 18, c)
        .r(25, 14, 3, 18, c)
        .r(12, 36, 5, 26, c)
        .r(20, 36, 5, 26, c)
        .r(30, 18, 2, 46, c)
        .r(27, 28, 8, 2, c);
      b.r(15, 8, 2, 1, "#e5794a").r(20, 8, 2, 1, "#e5794a");
    },
    "#0b090d",
  );
export const umbrella = () =>
  sprite(14, 40, (b) => {
    b.line(9, 2, 5, 34, "#6d6a72", 3)
      .line(10, 2, 6, 30, "#8f8c94")
      .r(8, 0, 2, 4, steel[4])
      .r(2, 35, 5, 2, wood[2])
      .r(1, 33, 2, 3, wood[2]);
  });
export const bottle = () =>
  sprite(14, 10, (b) => {
    b.r(1, 3, 8, 5, "#7fa08a")
      .r(9, 4, 3, 3, "#6b8a76")
      .r(12, 4, 2, 3, wood[3])
      .r(3, 4, 5, 3, cream[4]);
  });
export const guardDesk = () =>
  sprite(74, 54, (b) => {
    b.block(3, 26, 68, 10, 16, wood)
      .r(6, 42, 5, 11, wood[1])
      .r(63, 42, 5, 11, wood[1]);
    for (const x of [10, 32, 54]) {
      b.r(x - 4, 6, 19, 17, steel[1])
        .r(x - 2, 8, 15, 12, "#1c2b2c")
        .dither(x - 2, 8, 15, 12, "#4f7a6a", 3)
        .r(x + 2, 23, 7, 4, steel[1]);
    }
    b.r(12, 29, 10, 4, cream[4])
      .r(48, 28, 6, 5, red[3])
      .r(49, 27, 4, 1, "#3b2a26");
  });
export const goalArrow = () =>
  sprite(
    17,
    16,
    (b) => {
      b.r(6, 1, 5, 6, "#ffcf6b")
        .spans(8, 7, [15, 13, 11, 9, 7, 5, 3, 1], "#ffcf6b")
        .r(6, 1, 1, 6, "#fff0c4")
        .r(2, 7, 4, 1, "#fff0c4");
    },
    "#5a2a1c",
  );

export const bang = () =>
  sprite(
    11,
    16,
    (b) =>
      b
        .r(3, 1, 5, 9, "#ffcf6b")
        .r(4, 1, 2, 8, "#fff0c4")
        .r(3, 12, 5, 3, "#ffcf6b"),
    "#5a2a1c",
  );

// Small feelings that float over a head.
const EMOTES = {
  heart: [
    "#d2566a",
    [".xx.xx.", "xxxxxxx", "xxxxxxx", ".xxxxx.", "..xxx..", "...x..."],
  ],
  note: [
    "#ffcf6b",
    ["..xxxx.", "..x..x.", "..x..x.", ".xx.xx.", "xxxxxx.", ".x..x.."],
  ],
  drop: [
    "#6f9fd0",
    ["...x...", "..xx...", "..xxx..", ".xxxxx.", ".xxxxx.", "..xxx.."],
  ],
  anger: [
    "#c5402f",
    ["..x.x..", ".xx.xx.", ".......", ".xx.xx.", "..x.x..", "......."],
  ],
  sleep: [
    "#a9b9d8",
    ["xxxx...", "..x....", ".x..xxx", "xxxx.x.", "....xxx", "......."],
  ],
  dots: [
    "#4b3f4f",
    [".......", ".......", "xx.x.xx", "xx.x.xx", ".......", "......."],
  ],
  what: [
    "#4b3f4f",
    ["..xxx..", ".x...x.", "....x..", "...x...", ".......", "...x..."],
  ],
  wow: [
    "#c5402f",
    ["...x...", "...x...", "...x...", "...x...", ".......", "...x..."],
  ],
  spark: [
    "#ffb84a",
    ["...x...", ".x.x.x.", "..xxx..", "xxxxxxx", "..xxx..", ".x.x.x."],
  ],
  cup: [
    "#785044",
    ["..x.x..", ".......", "xxxxxx.", "xxxxxxx", "xxxxxx.", ".xxxx.."],
  ],
};
export const emotes = () =>
  Object.fromEntries(
    Object.entries(EMOTES).map(([id, [color, map]]) => [
      id,
      sprite(17, 17, (b) => {
        b.r(2, 1, 13, 11, "#f2e4c4")
          .r(1, 2, 15, 9, "#f2e4c4")
          .r(7, 12, 3, 1, "#f2e4c4")
          .r(8, 13, 1, 1, "#f2e4c4");
        map.forEach((row, j) =>
          [...row].forEach(
            (c, i) => c === "x" && b.r(5 + i, 3 + j, 1, 1, color),
          ),
        );
      }),
    ]),
  );

// Things that were left behind.
let hers;
export const sword = () =>
  (hers ||= sprite(14, 44, (b) => {
    b.r(5, 0, 4, 30, "#2a2a3c").r(6, 1, 2, 29, "#c9d6e2").r(6, 1, 1, 29, "#ffffff").r(1, 29, 12, 3, "#8b91a0").r(1, 29, 12, 1, "#e9e6ee").r(5, 32, 4, 9, "#49332f").r(5, 41, 4, 3, "#8b91a0");
  }));
let laid;
export const supper = () =>
  (laid ||= sprite(74, 22, (b) => {
    for (const x of [14, 60]) b.ell(x, 14, 11, 4, "#2a1a20").ell(x, 13, 10, 3, "#e9e6ee").ell(x, 13, 6, 2, "#c9c4d2");
    b.ell(37, 12, 12, 7, "#4a2a1c").ell(37, 11, 11, 6, "#b06a34").ell(36, 9, 8, 3, "#e0a860").r(30, 7, 3, 1, "#f6dba8").r(37, 6, 3, 1, "#f6dba8");
    b.r(44, 17, 9, 4, "#fff7e4").r(45, 18, 6, 1, "#8f765f");
  }));
