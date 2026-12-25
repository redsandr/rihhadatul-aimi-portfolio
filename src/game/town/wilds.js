// Outside town: a crossroad, a forest, a hill. The road that starts past the
// last lamp post, and everything that happens along it.
import { rescue } from "./arcs.js";
import * as make from "./props.js";
import { Brush, RAMP, flip, random, sprite } from "./brush.js";
import { bout } from "./fight.js";

const { wood, steel, cream, stone } = RAMP;
const FIRE = "255,176,92";
const MOON = "150,180,220";
const lit = (x, y, r, color, power = 1, flicker = 0) => ({
  x,
  y,
  r,
  color,
  power,
  flicker,
});
const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
// Something in the way that has already been painted on the ground.
const wall = (x, y, w, d) => ({ img: null, x, y, solid: [w, d] });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const on = (t, id) => t.flags.has(id);
const step = (t, a, z) => on(t, a) && !on(t, z);
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

// ------------------------------------------------------------ painting ground
function sky(b, W, h, seed, stars = 90) {
  const rand = random(seed);
  for (let y = 0; y < h; y++) {
    const k = y / h;
    b.r(0, y, W, 1, `rgb(${20 + k * 34},${26 + k * 40},${50 + k * 46})`);
  }
  for (let i = 0; i < stars; i++)
    b.r(
      rand() * W,
      rand() * h * 0.8,
      1,
      1,
      rand() > 0.3 ? "#e7d8b8" : "#9fb4d8",
    );
}
function ridge(b, W, y, high, wave, color, seed) {
  for (let x = 0; x < W; x++) {
    const h =
      high *
      (0.6 +
        0.28 * Math.sin(x / wave + seed) +
        0.12 * Math.sin(x / (wave / 4.3) + seed * 2));
    b.r(x, y - h, 1, h + 1, color);
  }
}
function ground(b, W, y0, H, seed, base, colors, blades) {
  const rand = random(seed);
  b.r(0, y0, W, H - y0, base);
  for (let i = 0; i < (W * (H - y0)) / 42; i++)
    b.r(
      rand() * W,
      y0 + rand() * (H - y0),
      1 + rand() * 3,
      1,
      pick(rand, colors),
    );
  for (let i = 0; i < (W * (H - y0)) / 420; i++) {
    const [x, y] = [rand() * W, y0 + 6 + rand() * (H - y0 - 8)];
    b.r(x, y - 3, 1, 4, blades[0]).r(x + 1, y - 2, 1, 2, blades[1]);
  }
}
const DIRT = ["#8a7355", "#7d684c", "#96805f", "#6f5c44"];
function road(b, pts, wide, seed, colors = DIRT) {
  const rand = random(seed);
  for (let i = 1; i < pts.length; i++) {
    const [a, c] = [pts[i - 1], pts[i]];
    const n = Math.hypot(c[0] - a[0], c[1] - a[1]);
    for (let k = 0; k < (n * wide) / 9; k++) {
      const u = rand();
      const off = (rand() + rand() - 1) * wide;
      const [dx, dy] = [(c[0] - a[0]) / n, (c[1] - a[1]) / n];
      b.r(
        a[0] + (c[0] - a[0]) * u - dy * off,
        a[1] + (c[1] - a[1]) * u + dx * off * 0.8,
        3 + rand() * 4,
        2,
        pick(rand, colors),
      );
    }
  }
}
const toRoad = (pts, x, y) => {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const k = Math.max(
      0,
      Math.min(
        1,
        ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) /
          ((bx - ax) ** 2 + (by - ay) ** 2),
      ),
    );
    best = Math.min(
      best,
      Math.hypot(x - ax - (bx - ax) * k, y - ay - (by - ay) * k),
    );
  }
  return best;
};

// -------------------------------------------------------------------- sprites
const pine = (seed, w = 66, h = 128) =>
  sprite(w, h, (b) => {
    const rand = random(seed);
    const cx = w / 2;
    b.r(cx - 4, h - 44, 8, 43, wood[1]).r(cx - 4, h - 44, 2, 43, wood[2]);
    for (let k = 0; k < 5; k++) {
      const top = 4 + k * ((h - 40) / 6);
      const tall = 34;
      for (let y = 0; y < tall; y++) {
        const half = Math.round(
          (y / tall) * (10 + k * 4.4) + (y % 6 < 3 ? 1 : -1),
        );
        if (half < 1) continue;
        b.r(cx - half, top + y, half * 2, 1, ["#1f3134", "#253b38"][k % 2]).r(
          cx - half,
          top + y,
          Math.max(1, half * 0.7),
          1,
          "#2f4a42",
        );
      }
      for (let i = 0; i < 16; i++)
        b.r(
          cx - 6 - k * 4 + rand() * (12 + k * 7),
          top + 10 + rand() * 22,
          3,
          1,
          rand() > 0.5 ? "#43604f" : "#1a282c",
        );
    }
  });
const birch = () =>
  sprite(54, 112, (b) => {
    const rand = random(7);
    b.r(23, 30, 8, 80, "#c9c6bb").r(23, 30, 2, 80, "#e8e5d8");
    for (let i = 0; i < 16; i++)
      b.r(
        24 + rand() * 4,
        36 + i * 4.6,
        2 + rand() * 4,
        i % 3 ? 1 : 2,
        "#4a4650",
      );
    for (let i = 0; i < 18; i++)
      b.ell(
        10 + Math.round(rand() * 34),
        10 + Math.round(rand() * 34),
        7,
        5,
        ["#5b6342", "#777b50", "#8f8b52"][i % 3],
      );
    b.r(25, 74, 4, 10, "#c98a4b").r(26, 82, 2, 5, "#ffc66d");
  });
const oak = () =>
  sprite(150, 156, (b) => {
    const rand = random(31);
    b.r(62, 78, 26, 76, wood[1])
      .r(62, 78, 6, 76, wood[2])
      .r(54, 146, 42, 8, wood[1]);
    b.line(70, 92, 34, 58, wood[1], 7)
      .line(80, 90, 118, 52, wood[1], 7)
      .line(74, 80, 74, 40, wood[1], 7);
    b.ell(77, 112, 6, 9, "#17121b");
    for (let i = 0; i < 40; i++) {
      const a = rand() * 6.3;
      const r = Math.sqrt(rand());
      b.ell(
        Math.round(75 + Math.cos(a) * r * 58),
        Math.round(44 + Math.sin(a) * r * 30),
        13,
        10,
        ["#22352f", "#2b4238", "#35513f"][i % 3],
      );
    }
    for (let i = 0; i < 130; i++)
      b.r(16 + rand() * 118, 10 + rand() * 66, 3, 1, "#4c6a4c");
  });
const signpost = () =>
  sprite(76, 92, (b) => {
    b.r(35, 6, 6, 84, wood[2])
      .r(35, 6, 2, 84, wood[3])
      .r(31, 86, 14, 5, stone[2]);
    const arm = (y, left, word) => {
      const x = left ? 2 : 36;
      b.r(x + (left ? 5 : 0), y, 33, 11, wood[3])
        .r(x + (left ? 5 : 0), y, 33, 1, wood[4])
        .r(x + (left ? 5 : 0), y + 10, 33, 1, wood[1]);
      for (let i = 0; i < 5; i++)
        b.r(left ? x + 5 - i : x + 32 + i, y + i, 1, 11 - i * 2, wood[3]);
      b.tiny(word, x + (left ? 22 : 16), y + 3, "#2b2029");
    };
    arm(14, true, "TOWN");
    arm(27, false, "MILL");
    arm(40, true, "FOREST");
    arm(53, false, "HILL");
    b.r(33, 2, 10, 4, wood[1]);
  });
const cow = (f) =>
  sprite(64, 44, (b) => {
    b.ell(30, 20, 20, 10, "#d6d0c4")
      .r(12, 16, 36, 12, "#d6d0c4")
      .ell(22, 17, 6, 5, "#4c3a34")
      .ell(38, 21, 7, 4, "#4c3a34");
    for (const x of [14, 20, 38, 44])
      b.r(x, 28, 4, 13, "#bdb5a8").r(x, 39, 4, 3, "#2b2029");
    const y = f ? 3 : 0;
    b.ell(53, 14 + y, 6, 6, "#d6d0c4")
      .ell(56, 18 + y, 4, 3, "#c99a8c")
      .r(48, 6 + y, 3, 3, "#e7d8b8")
      .r(56, 6 + y, 3, 3, "#e7d8b8")
      .r(54, 12 + y, 1, 2, "#17121b")
      .r(45, 11 + y, 4, 3, "#4c3a34");
    b.r(49, 22 + y, 5, 4, "#c4a05a").line(9, 15, 6, 28, "#d6d0c4", 2);
  });
const goatImg = (f) =>
  sprite(36, 32, (b) => {
    b.r(8, 13, 18, 9, "#e6dfd0")
      .r(8, 13, 18, 2, "#f6f1e6")
      .r(6, 11, 3, 4, "#e6dfd0");
    const k = f ? 2 : 0;
    b.r(9 + k, 22, 3, 8, "#cfc6b4").r(22 - k, 22, 3, 8, "#cfc6b4");
    b.r(24, 6, 8, 8, "#e6dfd0")
      .r(30, 9, 3, 4, "#cfc6b4")
      .r(24, 2, 2, 5, "#8f765f")
      .r(28, 2, 2, 5, "#8f765f")
      .r(29, 8, 1, 2, "#17121b")
      .r(27, 14, 3, 4, "#cfc6b4")
      .r(23, 13, 4, 3, "#c4a05a");
  });
const hound = (f) =>
  sprite(44, 28, (b) => {
    const c = ["#2a3350", "#46587e", "#8fb4d8"];
    b.r(9, 9, 22, 9, c[1])
      .r(9, 9, 22, 2, c[2])
      .r(28, 5, 9, 8, c[1])
      .r(35, 9, 6, 4, c[1])
      .r(29, 2, 2, 4, c[2])
      .r(34, 2, 2, 4, c[2])
      .r(33, 7, 2, 2, "#e8f6ff");
    b.line(9, 10, 2, 5, c[2], 2);
    const k = f ? 4 : 0;
    b.r(10 + k, 17, 3, 9, c[0])
      .r(15 - k / 2, 17, 3, 9, c[1])
      .r(26 - k, 17, 3, 9, c[0])
      .r(30 + k / 2, 17, 3, 8, c[1]);
    for (let i = 0; i < 6; i++) b.r(11 + i * 3, 7 - (i % 2), 1, 3, "#dff1ff");
  });
// The rider: a man somewhere inside a lot of old iron.
const riderImg = (pose) =>
  sprite(76, 96, (b) => {
    const c = ["#14161f", "#262b3b", "#3f4a62", "#6d7f9c"];
    const y = pose === 1 ? 1 : 0;
    b.r(24, 40 + y, 28, 48, c[0]);
    for (let i = 0; i < 9; i++) b.r(22 + i * 4, 82 + (i % 3) * 3, 3, 8, c[0]);
    b.r(28, 66 + y, 8, 26, c[1])
      .r(40, 66 + y, 8, 26, c[1])
      .r(28, 66 + y, 2, 26, c[2])
      .r(40, 66 + y, 2, 26, c[2]);
    b.r(26, 40 + y, 24, 28, c[1])
      .r(26, 40 + y, 24, 2, c[2])
      .r(30, 46 + y, 16, 1, c[2])
      .r(32, 53 + y, 12, 1, c[2])
      .r(34, 60 + y, 8, 1, c[2]);
    b.ell(23, 44 + y, 7, 5, c[2])
      .ell(53, 44 + y, 7, 5, c[2])
      .ell(23, 42 + y, 5, 2, c[3])
      .ell(53, 42 + y, 5, 2, c[3]);
    b.r(30, 20 + y, 16, 20, c[2])
      .r(30, 20 + y, 3, 20, c[3])
      .r(33, 17 + y, 10, 4, c[2])
      .r(32, 27 + y, 12, 3, "#0b0c12")
      .r(34, 28 + y, 2, 1, "#bfe6ff")
      .r(40, 28 + y, 2, 1, "#bfe6ff")
      .r(37, 30 + y, 2, 9, c[1]);
    for (const s of [-1, 1]) {
      const x = 38 + s * 8;
      b.line(x, 20 + y, x + s * 10, 8 + y, "#8d8678", 2)
        .line(x + s * 6, 13 + y, x + s * 6, 2 + y, "#8d8678", 2)
        .line(x + s * 10, 8 + y, x + s * 17, 6 + y, "#8d8678", 2);
    }
    if (pose === 2)
      b.line(56, 46, 66, 4, "#aebfd0", 4)
        .line(57, 46, 67, 4, "#e6f2fb", 1)
        .r(51, 44, 10, 3, "#6b5a44");
    else
      b.line(60, 50 + y, 62, 92, "#aebfd0", 4)
        .r(56, 48 + y, 11, 3, "#6b5a44")
        .r(60, 40 + y, 3, 9, "#4a3a34");
    for (let i = 0; i < 14; i++)
      b.r(
        24 + ((i * 11) % 30),
        38 + y + ((i * 17) % 40),
        1,
        3,
        i % 2 ? "#dff1ff" : "#9fc6e6",
      );
  });
// Until he has lost the fight, nobody has seen what is under the helmet.
let armour = null;
export const helm = (t) =>
  on(t, "r6-won") ? null : (armour ||= [0, 1, 2].map(riderImg))[0];
const flame = (f) =>
  sprite(40, 40, (b) => {
    b.line(8, 34, 30, 30, wood[2], 4)
      .line(10, 29, 32, 35, wood[1], 4)
      .ell(20, 35, 14, 3, "#5a5048");
    const h = [20, 24, 18][f];
    for (let i = 0; i < h; i++) {
      const w = Math.round((1 - i / h) * 9 + Math.sin(i + f * 2) * 1.4);
      if (w > 0) b.r(20 - w, 31 - i, w * 2, 1, "#d9603a");
      if (w > 3 && i < h * 0.7) b.r(23 - w, 31 - i, w * 2 - 6, 1, "#ffb65a");
      if (w > 5 && i < h * 0.4) b.r(25 - w, 31 - i, w * 2 - 10, 1, "#fff0c4");
    }
  });
const log = () =>
  sprite(58, 20, (b) =>
    b
      .r(4, 5, 48, 12, wood[2])
      .r(4, 5, 48, 3, wood[3])
      .ell(52, 11, 4, 5, wood[4])
      .ell(52, 11, 2, 2, wood[2])
      .r(4, 15, 48, 2, wood[1]),
  );
const tent = () =>
  sprite(86, 64, (b) => {
    for (let y = 0; y < 50; y++)
      b.r(43 - y * 0.8, 8 + y, y * 1.6, 1, y % 7 ? "#6d6a5a" : "#5a584c");
    for (let y = 14; y < 50; y++)
      b.r(43 - (y - 14) * 0.35, 8 + y, (y - 14) * 0.7, 1, "#17121b");
    b.line(43, 4, 43, 14, wood[2], 2).line(3, 58, 12, 50, cream[2]);
  });
// A stone lantern, dark or burning.
const toro = (lit) =>
  sprite(28, 46, (b) => {
    b.r(4, 40, 20, 5, stone[1])
      .r(10, 24, 8, 17, stone[2])
      .r(10, 24, 2, 17, stone[3])
      .r(5, 20, 18, 5, stone[2])
      .r(7, 9, 14, 12, stone[3])
      .r(10, 11, 8, 8, lit ? "#ffcf6b" : "#23222f")
      .spans(14, 2, [6, 12, 18, 24, 24], stone[2])
      .r(13, 0, 2, 3, stone[3]);
    if (lit) b.r(12, 13, 4, 5, "#fff3cf");
    b.r(5, 41, 6, 2, "#5b7a58").r(18, 22, 4, 2, "#5b7a58");
  });
const bell = () =>
  sprite(48, 66, (b) => {
    b.r(4, 6, 5, 58, "#8f3a30")
      .r(39, 6, 5, 58, "#8f3a30")
      .r(0, 4, 48, 5, "#a8453a")
      .r(3, 13, 42, 3, "#8f3a30");
    b.r(23, 16, 2, 6, cream[2])
      .spans(24, 22, [8, 12, 14, 14, 14, 15, 15, 16, 16, 17, 18, 20], "#8f7446")
      .r(18, 24, 2, 8, "#c4a05a")
      .r(22, 34, 4, 3, "#5b4a34");
  });
const scope = () =>
  sprite(52, 60, (b) => {
    b.line(26, 30, 12, 58, wood[2], 3)
      .line(26, 30, 40, 58, wood[2], 3)
      .line(26, 30, 26, 56, wood[1], 3);
    b.line(12, 34, 42, 8, steel[2], 8)
      .line(12, 34, 42, 8, steel[4], 2)
      .r(40, 4, 9, 10, steel[1])
      .r(8, 34, 7, 6, steel[1]);
  });
const hive = () =>
  sprite(30, 40, (b) => {
    b.r(4, 34, 4, 6, wood[1])
      .r(22, 34, 4, 6, wood[1])
      .r(1, 30, 28, 5, wood[2]);
    b.spans(
      15,
      6,
      [
        6, 12, 16, 18, 20, 20, 22, 22, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24,
        24, 24, 22, 22, 20, 20,
      ],
      "#c4a05a",
    );
    for (let y = 9; y < 30; y += 4) b.r(4, y, 22, 1, "#8f7446");
    b.ell(15, 25, 3, 2, "#2b2029");
  });
const flower = (petal, heart) =>
  sprite(26, 22, (b) => {
    for (const [x, y] of [
      [6, 8],
      [13, 4],
      [20, 9],
      [10, 13],
      [17, 14],
    ])
      b.r(x, y + 2, 1, 19 - y, "#4d7a52")
        .ell(x, y, 3, 2, petal)
        .r(x - 1, y, 2, 1, heart);
  });
const stones = () =>
  sprite(24, 12, (b) =>
    b
      .ell(8, 8, 6, 3, stone[3])
      .ell(17, 9, 4, 2, stone[4])
      .ell(13, 5, 3, 2, "#b9c4c9"),
  );
const leafImg = () =>
  sprite(14, 10, (b) =>
    b.ell(7, 5, 5, 3, "#b0453a").line(1, 8, 12, 2, "#6b2430"),
  );
const shellImg = () =>
  sprite(14, 11, (b) =>
    b
      .ell(7, 6, 5, 4, "#ecd3c2")
      .line(7, 9, 3, 3, "#c99a8c")
      .line(7, 9, 7, 2, "#c99a8c")
      .line(7, 9, 11, 3, "#c99a8c"),
  );
const owl = (f) =>
  sprite(20, 26, (b) => {
    b.ell(10, 16, 7, 8, "#8f765f")
      .ell(10, 18, 4, 5, "#d8c19a")
      .ell(10, 8, 7, 6, "#a58a6e")
      .r(4, 1, 2, 3, "#8f765f")
      .r(14, 1, 2, 3, "#8f765f");
    if (f === 2) b.r(6, 9, 3, 1, "#2b2029").r(12, 9, 3, 1, "#2b2029");
    else if (f === 1) b.r(5, 5, 10, 6, "#8f765f");
    else
      b.ell(7, 8, 2, 2, "#ffcf6b")
        .ell(13, 8, 2, 2, "#ffcf6b")
        .r(7, 8, 1, 1, "#17121b")
        .r(13, 8, 1, 1, "#17121b");
    if (f !== 1) b.r(9, 10, 2, 2, "#c98a4b");
  });
const nest = () =>
  sprite(30, 14, (b) => {
    for (let i = 0; i < 18; i++)
      b.line(
        2 + i,
        6 + (i % 5),
        12 + i,
        8 + ((i * 3) % 5),
        i % 2 ? wood[3] : wood[2],
      );
    b.line(18, 6, 26, 0, "#e7d8b8", 2);
  });

// ------------------------------------------------------- carrying and picking
// Small things a mission leaves lying about. `on` and `off` are flags.
export const FINDS = [
  {
    id: "m-2",
    on: "r2-on",
    scene: "warung",
    x: 130,
    y: 268,
    mark: [102, 206],
    verb: "Look under the coffee glass",
    sound: "map",
    text: "Somebody has been using the north-east corner of the world as a coaster.",
  },
  {
    id: "r5-yarrow",
    on: "r4",
    scene: "crossroad",
    x: 250,
    y: 236,
    img: flower("#efe9da", "#c4a05a"),
    verb: "Pick the yarrow",
    sound: "leaf",
    text: "Yarrow. White, flat on top, smells like a cupboard. It slows the blood down.",
  },
  {
    id: "r5-resin",
    on: "r4",
    scene: "forest",
    x: 742,
    y: 520,
    mark: [735, 420],
    verb: "Take some birch resin",
    sound: "leaf",
    text: "Resin. My fingers are now one finger.",
  },
  {
    id: "r5-honey",
    on: "r4",
    scene: "hill",
    x: 540,
    y: 250,
    mark: [540, 196],
    verb: "Ask the bees politely",
    sound: "bees",
    text: "I said it was for a friend. They let me have a spoonful and one warning.",
  },
  {
    id: "ft-leaf",
    on: "ft-on",
    scene: "forest",
    x: 300,
    y: 560,
    img: leafImg(),
    verb: "Pick up the red leaf",
    sound: "leaf",
    text: "The only red one in a green forest. She’d say it was showing off.",
  },
  {
    id: "ft-stone",
    on: "ft-on",
    scene: "hill",
    x: 130,
    y: 262,
    img: stones(),
    verb: "Take the smooth stone",
    sound: "tap",
    text: "Warm on one side. It’s been up here all day looking at the town.",
  },
  {
    id: "ft-shell",
    on: "ft-on",
    scene: "street",
    x: 1180,
    y: 408,
    img: shellImg(),
    verb: "Pick up the shell",
    sound: "splash",
    text: "You can hear the sea in it. You can also hear the sea without it. Still.",
  },
  {
    id: "pl-cut",
    on: "pl-on",
    scene: "mill",
    x: 196,
    y: 380,
    mark: [196, 350],
    verb: "Take a cutting",
    open: "cutting",
    sound: "leaf",
    text: "Theresa says: cut below the knot, keep it wet, don’t make speeches at it.",
  },
  {
    id: "pl-pot",
    on: "pl-on",
    scene: "street",
    x: 966,
    y: 224,
    mark: [966, 178],
    verb: "Borrow the empty pot",
    sound: "land",
    text: "There’s a note in it. “Take me, I’m only collecting rain. The coffee man.”",
  },
  {
    id: "pl-soil",
    on: "pl-on",
    scene: "crossroad",
    x: 520,
    y: 388,
    mark: [520, 360],
    verb: "Scoop up some field soil",
    sound: "step",
    text: "Black, wet, and it has a worm in it. The worm looks employed.",
  },
  {
    id: "owl-seen",
    on: "owl-on",
    scene: "street",
    x: 118,
    y: 226,
    mark: [118, 40],
    verb: "Look up at the owl",
    sound: "owl",
    text: "It looked at me. Then it looked at me again, from the other side of its own head.",
  },
  {
    id: "owl-feather",
    on: "owl-seen",
    scene: "forest",
    x: 300,
    y: 300,
    mark: [300, 250],
    img: nest(),
    verb: "Look at the fallen nest",
    sound: "leaf",
    text: "An old nest and one good feather. So that’s why it moved to the archive. It needed a roof.",
  },
  ...[
    [
      "crossroad",
      380,
      330,
      [380, 300],
      "Four roads and one cow. The cow didn’t blink. Professional.",
    ],
    [
      "forest",
      300,
      524,
      [240, 500],
      "The pond, with a second forest in it, upside down.",
    ],
    [
      "hill",
      210,
      214,
      [210, 176],
      "Every light in town at once. I know who’s awake behind most of them.",
    ],
    [
      "mill",
      330,
      330,
      [330, 300],
      "The wheel, the lamp in the window. This one I’m keeping a copy of.",
    ],
  ].map(([scene, x, y, mark, text]) => ({
    id: `ph-${scene}`,
    on: "ph-on",
    scene,
    x,
    y,
    mark,
    verb: "Take the photograph",
    sound: "shutter",
    flash: true,
    text,
  })),
];
// These are played out now, in errands.js. The list still knows where they are.
const PLAYED = /^(ph-|ft-)/;
export function scatter(scenes) {
  for (const f of FINDS) {
    if (PLAYED.test(f.id)) continue;
    const gone = (s, t) => !step(t, f.on, f.id);
    const s = scenes[f.scene];
    if (f.img)
      s.items.push(
        item((_, __, t) => (gone(_, t) ? null : f.img), f.x, f.y, null),
      );
    (s.props ||= []).push({
      id: f.id,
      x: f.x,
      y: f.y + 2,
      reach: 30,
      first: true,
      mark: f.mark || [f.x, f.y - 22],
      gone,
      verb: f.verb,
      open: f.open,
      act: (_, t) => {
        t.on.flag(f.id);
        if (f.flash) t.flash = 1;
        return [f.sound, f.text];
      },
    });
  }
}

// Something on four legs that has decided to come along.
function heel(o, t, dt, gap = 26) {
  const d = dist(o, t.me);
  if (d > 260) Object.assign(o, { x: t.me.x, y: t.me.y + 2 });
  o.moving = d > gap + 6;
  if (!o.moving) return;
  const v = Math.min(d - gap, (d > 80 ? 160 : 94) * dt);
  if (Math.abs(t.me.x - o.x) > 3) o.dir = t.me.x > o.x ? 1 : -1;
  o.x += ((t.me.x - o.x) / d) * v;
  o.y += ((t.me.y - o.y) / d) * v;
  o.step = (o.step || 0) + v;
}
const goats = [goatImg(0), goatImg(1)];
const goatsLeft = goats.map(flip);
export const drawGoat = (o, time) => ({
  img: (o.dir < 0 ? goatsLeft : goats)[
    o.moving ? Math.floor(time * 7) % 2 : 0
  ],
  x: o.x,
  y: o.y,
  z: o.y,
  shade: 20,
});

// ------------------------------------------------------------- the crossroad
const CROSS = [
  [
    [0, 306],
    [380, 306],
    [760, 300],
  ],
  [
    [386, 120],
    [380, 306],
    [392, 470],
  ],
];
export function crossroad() {
  const W = 760;
  const H = 470;
  const b = new Brush(W, H);
  const rand = random(77);
  sky(b, W, 130, 12);
  b.ell(620, 34, 11, 11, "#e7d8b8").ell(616, 31, 2, 1, "#cbbd9f");
  ridge(b, W, 126, 64, 96, "#1c2540", 1.2);
  ridge(b, W, 128, 34, 40, "#1a2a36", 3.1);
  // The first trees of the forest stand along the north side.
  for (let x = -10; x < W; x += 17) {
    const h = 30 + rand() * 34;
    for (let y = 0; y < h; y++)
      b.r(
        x + 12 - (y / h) * 11,
        134 - h + y,
        (y / h) * 22,
        1,
        (x / 17) & 1 ? "#1b2b2f" : "#213430",
      );
  }
  ground(
    b,
    W,
    130,
    H,
    5,
    "#3f4f3d",
    ["#4b5c44", "#37463a", "#566848", "#32403a"],
    ["#5f7450", "#4b5c44"],
  );
  b.r(0, 130, W, 5, "#24312f");
  // Rice terraces: flat water that holds the moon.
  for (const [x, y, w, h] of [
    [452, 344, 132, 34],
    [598, 344, 146, 34],
    [470, 392, 120, 36],
    [604, 392, 140, 36],
    [500, 442, 240, 24],
  ]) {
    b.r(x - 4, y - 4, w + 8, h + 8, "#5b5b3e")
      .r(x - 4, y - 4, w + 8, 1, "#7d7a50")
      .r(x, y, w, h, "#2a3c58");
    for (let i = 0; i < (w * h) / 60; i++)
      b.r(x + rand() * (w - 2), y + 2 + rand() * (h - 6), 1, 4, "#5f8a5a");
    for (let i = 0; i < w / 16; i++)
      b.r(
        x + rand() * (w - 14),
        y + rand() * h,
        8 + rand() * 6,
        1,
        i % 4 ? "#3a5070" : "#93a9c9",
      );
  }
  for (const [i, line] of CROSS.entries()) road(b, line, 34 - i * 4, 20 + i);
  for (const [x, y] of [
    [60, 296],
    [140, 312],
    [250, 298],
    [560, 296],
    [680, 306],
  ])
    b.r(x, y, 26, 1, "#6a573f").r(x + 4, y + 9, 26, 1, "#6a573f");
  // Wayside stones and an old low wall
  for (let x = 40; x < 210; x += 13)
    b.r(x, 176 + Math.sin(x) * 2, 12, 9, stone[2]).r(
      x,
      176 + Math.sin(x) * 2,
      12,
      2,
      stone[3],
    );
  const post = signpost();
  const cows = [cow(0), cow(1)];
  const hut = sprite(104, 84, (s) => {
    for (let i = 0; i < 30; i++)
      s.r(
        52 - i * 1.7,
        4 + i,
        i * 3.4,
        1,
        i % 4 ? ["#8f7446", "#9c8150"][i % 2] : "#6b5532",
      );
    s.r(12, 34, 80, 40, "#6a5238");
    for (let x = 12; x < 92; x += 6) s.r(x, 34, 1, 40, "#49392a");
    s.r(18, 40, 22, 18, "#ffc66d")
      .r(28, 40, 2, 18, "#49392a")
      .r(18, 48, 22, 2, "#49392a")
      .r(56, 42, 22, 32, "#2b2029");
    s.r(8, 72, 90, 4, wood[1])
      .r(12, 76, 5, 7, wood[1])
      .r(86, 76, 5, 7, wood[1]);
  });
  return {
    w: W,
    h: H,
    bg: b.c,
    floor: "dirt",
    horizon: 130,
    tune: "crossroad",
    bed: { wind: 0.5, crickets: 0.6 },
    calls: ["owl", "leaves", "moo", "frog"],
    bounds: [10, 148, W - 10, H - 8],
    start: null,
    edges: [
      { to: "street", side: "left", at: [16, 306], r: 60, in: [44, 306] },
      { to: "mill", side: "right", at: [W - 16, 300], r: 60, in: [716, 300] },
      { to: "forest", side: "up", at: [386, 153], r: 46, in: [386, 182] },
      { to: "hill", side: "down", at: [390, H - 13], r: 46, in: [390, 428] },
    ],
    ambient: [112, 116, 154],
    dust: "#cfe8a0",
    state: { goat: { x: 0, y: 0, dir: 1 } },
    people: [
      { id: "keeper", x: 236, y: 372, face: "down", reach: 34 },
      {
        id: "driver",
        x: 118,
        y: 344,
        face: "right",
        when: (t) => step(t, "rd-on", "rd-up"),
      },
      {
        id: "rider",
        x: 300,
        y: 384,
        face: "down",
        mask: helm,
        when: (t) => on(t, "r6"),
      },
    ],
    items: [
      item(post, 430, 270, [12, 8]),
      item(
        (s, time) => cows[Math.floor(time * 0.5) % 5 === 4 ? 1 : 0],
        172,
        372,
        [48, 12],
      ),
      item(hut, 110, 250, [90, 26]),
      item(make.fence(72), 270, 424, [70, 6]),
      item(make.fence(72), 198, 430, [70, 6]),
      item(pine(3), 250, 176, [14, 8]),
      item(pine(9), 316, 168, [14, 8]),
      item(pine(12), 470, 170, [14, 8]),
      item(pine(5), 560, 176, [14, 8]),
      item(pine(8), 640, 168, [14, 8]),
      item(pine(14), 712, 182, [14, 8]),
      item(make.tree(41, 84, 118), 590, 264, [18, 8]),
      item(make.bush(8), 300, 262, [30, 8]),
      item(make.bush(3), 330, 440, [30, 8]),
      item(make.bush(13), 60, 420, [30, 8]),
      item(make.bush(5), 676, 266, [30, 8]),
      wall(518, 380, 132, 34),
      wall(672, 380, 146, 34),
      wall(530, 430, 120, 34),
      wall(676, 430, 140, 34),
      wall(620, 468, 240, 24),
    ],
    lights: [
      lit(430, 224, 96, FIRE, 0.95, 0.06),
      lit(100, 224, 74, FIRE, 0.9),
      lit(110, 268, 60, FIRE, 0.6),
      lit(620, 380, 120, MOON, 0.45),
      lit(386, 150, 80, MOON, 0.4),
      lit(386, 420, 90, MOON, 0.35),
    ],
    begin(t, s) {
      Object.assign(s.goat, { x: t.me.x, y: t.me.y + 2 });
      t.muse(
        on(t, "r3-sign")
          ? []
          : [
              "Four roads, one post, and every arm of it pointing the wrong way.",
              "Somebody turned them round on purpose.",
            ],
      );
    },
    tick(t, s, dt) {
      if (!step(t, "gt-caught", "gt")) return;
      heel(s.goat, t, dt);
      if (!on(t, "gt-back") && dist(s.goat, { x: 236, y: 372 }) < 74) {
        t.on.flag("gt-back");
        t.on.sound("goat");
      }
    },
    actors: (s, time, t) =>
      step(t, "gt-caught", "gt")
        ? [drawGoat(s.goat, time)]
        : t.trip?.id === "keeper"
          ? []
        : on(t, "with-keeper")
          ? // Eleven names, in and around one hut.
            [[104, 278, 1], [128, 288, -1], [152, 276, 1], [178, 292, -1], [206, 400, 1], [92, 292, 1]].map(([x, y, dir], i) =>
              drawGoat({ x, y, dir, moving: false }, time + i))
        : on(t, "gt")
          ? [drawGoat({ x: 206, y: 400, dir: 1 }, time)]
          : [],
    paint(g, ox, oy, t) {
      // The lantern on the post, and fireflies over the rice
      g.fillStyle = "#ffcf6b";
      g.fillRect(447 - ox, 214 - oy, 5, 7);
      g.fillStyle = "#5b4a34";
      g.fillRect(446 - ox, 212 - oy, 7, 2);
      fireflies(g, ox, oy, t, 14, [460, 330, 290, 130]);
    },
    props: [
      {
        id: "post",
        x: 430,
        y: 284,
        reach: 34,
        mark: [430, 170],
        verb: "Read the signpost",
        open: "signpost",
      },
      {
        id: "cow",
        x: 176,
        y: 388,
        reach: 26,
        quiet: true,
        verb: "Greet the cow",
        act: (s, t) => {
          const n = (s.moo = (s.moo || 0) + 1);
          if (n === 3) t.on.flag("s-cow");
          return [
            "moo",
            [
              "The cow. THE cow. Nobody told me about the cow.",
              "She’s chewing. I think she’s been chewing since before the road.",
              "All right. We understand each other. No further questions.",
            ][(n - 1) % 3],
          ];
        },
      },
      {
        id: "field",
        x: 440,
        y: 366,
        reach: 24,
        quiet: true,
        verb: "Look at the rice field",
        act: () => [
          "frog",
          "Every square has its own moon. Nobody has to share.",
        ],
      },
    ],
  };
}
function fireflies(g, ox, oy, t, n, [x, y, w, h]) {
  if (t.wx.day > 0.5 || t.wx.rain > 0.5) return;
  const c = t.reduced ? 2 : t.time;
  g.fillStyle = "#d8f29a";
  for (let i = 0; i < n; i++)
    if (Math.sin(c * 1.7 + i * 2.2) > 0)
      g.fillRect(
        Math.round(x + ((i * 67) % w) + Math.sin(c * 0.7 + i) * 12 - ox),
        Math.round(y + ((i * 31) % h) + Math.cos(c * 0.9 + i) * 8 - oy),
        1,
        1,
      );
}

// ----------------------------------------------------------------- the forest
const OAK = { x: 430, y: 400 };
const CAMP = { x: 664, y: 214 };
const PATHS = [
  [
    [430, 720],
    [424, 600],
    [430, 400],
    [540, 300],
    [664, 226],
  ],
  [
    [430, 400],
    [300, 316],
    [180, 262],
  ],
  [
    [424, 600],
    [290, 560],
    [230, 536],
  ],
  [
    [430, 430],
    [600, 496],
    [742, 520],
  ],
];
// The shrine: five lanterns, lit in the order the bell remembers.
export const LANTERNS = [
  [96, 262],
  [128, 204],
  [180, 184],
  [232, 204],
  [262, 262],
];
const GOAT = [
  [640, 520],
  [540, 316],
  [330, 340],
  [214, 540],
];
export function forest() {
  const W = 860;
  const H = 730;
  const b = new Brush(W, H);
  const rand = random(301);
  sky(b, W, 110, 40, 50);
  for (let x = -10; x < W; x += 11) {
    const h = 50 + rand() * 60;
    for (let y = 0; y < h; y++)
      b.r(
        x + 9 - (y / h) * 9,
        124 - h + y,
        (y / h) * 18,
        1,
        x % 2 ? "#16242a" : "#1a2b2c",
      );
  }
  ground(
    b,
    W,
    116,
    H,
    9,
    "#26352f",
    ["#2f4137", "#1f2c29", "#374b3b", "#243430"],
    ["#3f5a45", "#2f4137"],
  );
  b.r(0, 116, W, 8, "#131d20");
  PATHS.forEach((p, i) =>
    road(b, p, i ? 20 : 26, 50 + i, [
      "#5f5342",
      "#544939",
      "#6b5d49",
      "#4a4134",
    ]),
  );
  for (const [x, y, rx, ry] of [
    [OAK.x, OAK.y + 14, 150, 92],
    [CAMP.x, CAMP.y + 14, 84, 44],
    [180, 256, 88, 40],
  ])
    for (let i = 0; i < rx * ry * 0.13; i++) {
      const a = rand() * 6.3;
      const r = Math.sqrt(rand());
      b.r(
        x + Math.cos(a) * r * rx,
        y + Math.sin(a) * r * ry,
        4,
        2,
        pick(rand, ["#4d4c3b", "#575443", "#434536", "#5f5a47"]),
      );
    }
  // Pond
  b.ell(170, 540, 74, 34, "#1c2a2e")
    .ell(170, 540, 70, 31, "#22344c")
    .ell(160, 534, 44, 16, "#2c4260");
  for (let i = 0; i < 16; i++)
    b.r(
      116 + rand() * 96,
      518 + rand() * 42,
      8 + rand() * 8,
      1,
      i % 3 ? "#35506f" : "#93a9c9",
    );
  for (let i = 0; i < 700; i++)
    b.r(
      rand() * W,
      130 + rand() * (H - 136),
      2,
      1,
      pick(rand, ["#6b4d34", "#80613b", "#4a5a3a"]),
    );
  // Mushrooms that glow a little
  const caps = [
    [320, 470],
    [560, 420],
    [520, 210],
    [110, 330],
    [700, 420],
    [360, 640],
    [500, 640],
    [600, 330],
  ];
  for (const [x, y] of caps)
    for (const [dx, h] of [
      [0, 6],
      [7, 4],
      [-6, 3],
    ])
      b.r(x + dx, y - h, 2, h, "#b9c4c9").ell(
        x + dx + 1,
        y - h,
        3,
        2,
        "#7fd8c8",
      );
  const trees = [];
  const art = [1, 2, 3, 4, 5].map((i) =>
    pine(60 + i, 62 + i * 3, 118 + i * 6),
  );
  for (let i = 0; i < 1400 && trees.length < 74; i++) {
    const [x, y] = [18 + rand() * (W - 36), 146 + rand() * (H - 168)];
    if (PATHS.some((p) => toRoad(p, x, y) < 42)) continue;
    if (Math.hypot((x - OAK.x) / 1.5, y - OAK.y) < 122) continue;
    if (Math.hypot((x - CAMP.x) / 1.4, y - CAMP.y) < 68) continue;
    if (Math.hypot((x - 180) / 1.4, y - 232) < 82) continue;
    if (Math.hypot((x - 176) / 1.6, y - 540) < 60) continue;
    if (Math.hypot(x - 742, y - 510) < 44 || Math.hypot(x - 300, y - 300) < 40)
      continue;
    if (trees.some((q) => Math.hypot(q.x - x, (q.y - y) * 1.5) < 44)) continue;
    // Nothing tall right in front of the places people sit, fight or look.
    if (
      [CAMP, { x: 180, y: 256 }, { x: 170, y: 540 }].some(
        (q) => Math.abs(q.x - x) < 112 && y > q.y && y - q.y < 152,
      )
    )
      continue;
    trees.push(
      item(art[i % 5], Math.round(x), Math.round(y), [14, 8], { tree: true }),
    );
  }
  const fires = [flame(0), flame(1), flame(2)];
  const lamps = [toro(false), toro(true)];
  const beast = [hound(0), hound(1)];
  const beastLeft = beast.map(flip);
  const knight = (armour ||= [0, 1, 2].map(riderImg));
  const door = (f) =>
    sprite(34, 70, (s) => {
      for (let y = 0; y < 66; y++) {
        const w =
          Math.sin((y / 66) * Math.PI) * 11 + Math.sin(y * 0.7 + f * 2) * 2;
        if (w > 1)
          s.r(17 - w, 2 + y, w * 2, 1, "#3f9c6c").r(
            17 - w * 0.5,
            2 + y,
            w,
            1,
            "#c9ffe0",
          );
      }
    });
  const doors = [door(0), door(1), door(2)];
  // Whoever was in the fight stays where they are when it ends, and walks on
  // from there instead of turning up somewhere else.
  const settleFrom = (t, f) => {
    if (f.ciri) t.hand("ciri", f.ciri.x, f.ciri.y);
    if (f.boss) t.hand("rider", f.boss.x, f.boss.y);
  };
  const ring = bout({
    at: [OAK.x, OAK.y + 14],
    win(t, f) {
      const s = t.scene.state;
      f.won = true;
      t.on.sound("win");
      const done = () => {
        settleFrom(t, f);
        s.fight = null;
        t.vitals(null);
        t.on.flag(f.kind === "pack" ? "pk-won" : "r6-won");
        if (f.kind === "pack")
          return t.think("Quiet. Even the frogs are clapping.");
        t.after(1.4, () => t.on.arrive("npc:rider"));
      };
      if (f.boss)
        for (let i = 0; i < 4; i++)
          t.burst(f.boss.x, f.boss.y - 14 - i * 16, "#dff1ff");
      t.after(1.3, done);
    },
    lose(t, f) {
      const s = t.scene.state;
      if (f.kind === "duel") return t.after(0.9, () => beaten(t, f));
      // The first time he goes down out there, somebody has been counting candles.
      if (f.kind === "last" && !on(t, "th-save") && f.boss && f.ciri)
        return t.after(0.6, () =>
          t.direct((q) => rescue(q, f, { oak: OAK, camp: CAMP, clear: () => ((s.fight = null), (s.wait = 4), t.vitals(null)) })),
        );
      t.after(1.1, () =>
        t.wipe(() => {
          s.fails = (s.fails || 0) + 1;
          Object.assign(t.me, t.free(OAK.x - 30, OAK.y + 60));
          t.snap();
          s.fight = ring.start(t, f.kind, s.fails);
          if (s.fight.ciri)
            t.speak(s.fight.ciri, "Up. Again. I’ve got you.", "worried");
          else t.think("Again. Slower. Let them come to me.");
        }),
      );
    },
    thrown: (t, f) => beaten(t, f),
  });
  // The first time, nobody was ever going to win.
  const beaten = (t, f) => {
    const s = t.scene.state;
    t.burst(f.ciri.x, f.ciri.y - 24, "#dff1ff");
    t.burst(f.boss.x, f.boss.y - 30, "#8ff0b0");
    t.on.sound("clang");
    t.on.sound("lose");
    t.quake(6);
    t.hand("ciri", f.ciri.x, f.ciri.y);
    s.fight = null;
    t.vitals(null);
    t.on.flag("r4-down");
    t.after(1.3, () => t.on.arrive("npc:ciri"));
  };
  return {
    w: W,
    h: H,
    bg: b.c,
    floor: "leaves",
    knight,
    horizon: 116,
    // The cold comes with the rider, and it goes when he does.
    forecast: (s, t) =>
      step(t, "r3", "r6-won") || step(t, "pk-on", "pk-won") ? "frost" : null,
    tune: (s, t) =>
      s.fight
        ? { duel: "battle", last: "winter", pack: "hunt" }[s.fight.kind]
        : step(t, "r4-down", "r4")
          ? "lost"
          : dist(t.me, CAMP) < 110
            ? "camp"
            : "forest",
    bed: { wind: 0.8, crickets: 0.45 },
    sources: [{ bed: "fire", x: CAMP.x, y: CAMP.y, r: 190 }],
    calls: ["owl", "leaves", "twig", "frog"],
    bounds: [16, 134, W - 16, H - 10],
    edges: [
      { to: "crossroad", side: "down", at: [430, H - 15], r: 52, in: [430, 684] },
    ],
    ambient: [84, 98, 124],
    dust: "#b7f0d8",
    lanterns: LANTERNS,
    state: {
      fight: null,
      wait: 0,
      fails: 0,
      goat: { x: GOAT[0][0], y: GOAT[0][1], i: 0, dir: 1 },
      order: [],
      show: -1,
      litten: [],
    },
    people: [
      {
        id: "ciri",
        x: OAK.x - 40,
        y: OAK.y + 28,
        sit: "front",
        reach: 40,
        when: (t) => step(t, "r4-down", "r4"),
      },
      {
        id: "ciri",
        x: CAMP.x - 46,
        y: CAMP.y + 22,
        sit: "front",
        reach: 40,
        when: (t) =>
          step(t, "r4", "r6-on") ||
          step(t, "r6-won", "r6"),
      },
      {
        id: "rider",
        x: OAK.x + 74,
        y: OAK.y - 26,
        face: "down",
        reach: 30,
        mask: helm,
        when: (t) => step(t, "r6-won", "r6"),
      },
    ],
    items: [
      ...trees,
      item(oak(), OAK.x + 6, OAK.y - 46, [34, 12]),
      item(birch(), 735, 508, [12, 8]),
      item(
        (s, time) => fires[Math.floor(time * 8) % 3],
        CAMP.x,
        CAMP.y + 6,
        [26, 10],
      ),
      item(log(), CAMP.x - 46, CAMP.y + 28, null, { above: -8 }),
      item(log(), CAMP.x + 48, CAMP.y + 30, null, { above: -8 }),
      item(tent(), CAMP.x + 62, CAMP.y - 22, [70, 18]),
      item(
        (s, time, t) => (s.door ? doors[Math.floor(time * 5) % 3] : null),
        CAMP.x - 78,
        CAMP.y - 18,
        null,
      ),
      item(bell(), 180, 232, [40, 8]),
      ...LANTERNS.map(([x, y], i) =>
        item(
          (s, _, t) =>
            lamps[+(on(t, "lt-lit") || s.show === i || s.litten.includes(i))],
          x,
          y,
          [18, 8],
        ),
      ),
      wall(170, 560, 132, 44),
    ],
    lights: [
      lit(CAMP.x, CAMP.y - 6, 128, FIRE, 1, 0.16),
      lit(OAK.x, OAK.y, 170, MOON, 0.6),
      lit(170, 530, 90, MOON, 0.5),
      lit(430, 660, 110, MOON, 0.45),
      lit(180, 230, 100, MOON, 0.35),
      lit(740, 500, 80, MOON, 0.4),
      ...caps.map(([x, y]) => lit(x, y - 4, 30, "110,220,200", 0.7)),
    ],
    mood: (s) => [
      ...LANTERNS.filter((_, i) => s.all || s.show === i || s.litten.includes(i))
        .map(([x, y]) => lit(x, y - 28, 56, FIRE, 0.95, 0.05)),
      ...(s.fight?.boss
        ? [lit(s.fight.boss.x, s.fight.boss.y - 40, 74, "150,200,255", 0.85)]
        : []),
      ...(s.fight ? [lit(OAK.x, OAK.y + 10, 210, "150,176,214", 0.75)] : []),
      ...(s.door ? [lit(CAMP.x - 78, CAMP.y - 50, 70, "130,240,180", 0.8)] : []),
    ],
    begin(t, s) {
      Object.assign(s, { fight: null, wait: 0, litten: [], show: -1 });
      s.all = on(t, "lt-lit");
      s.door = (on(t, "wt-door") || on(t, "r6-on")) && !on(t, "r6");
      if (step(t, "gt-caught", "gt"))
        Object.assign(s.goat, { x: t.me.x, y: t.me.y });
      else Object.assign(s.goat, { x: GOAT[0][0], y: GOAT[0][1], i: 0 });
      t.muse(
        step(t, "r4", "r5")
          ? ["Hoofbeats. Far off. Mostly."]
          : !on(t, "r4")
            ? ["Pine, wet earth, and no signal. My phone has never been so calm."]
            : [],
      );
    },
    action: (s) => (s.fight && !s.fight.over ? "Swing" : null),
    act: (t, s) => ring.swing(t, s.fight),
    duck: (t, s, kind) => s.fight && ring.duck(t, s.fight, kind),
    pace: (s) => (s.fight ? ring.pace(s.fight) : 1),
    puppet: (s) => Boolean(s.fight),
    tick(t, s, dt) {
      const { me } = t;
      // The lanterns show their order once the bell has been rung.
      if (s.playing) {
        s.playing.at += dt;
        const n = Math.floor(s.playing.at / 0.75);
        const k = s.playing.at % 0.75 < 0.55 ? s.order[n] : -1;
        if (k !== s.show && k >= 0 && k !== undefined)
          t.on.sound("note", 330 * 1.189 ** k);
        s.show = k ?? -1;
        if (n >= s.order.length) {
          s.playing = null;
          s.show = -1;
        }
      }
      // The goat keeps one hop ahead until it runs out of forest.
      if (step(t, "gt-on", "gt-caught")) {
        const o = s.goat;
        const [gx, gy] = GOAT[o.i];
        const d = dist(o, { x: gx, y: gy });
        o.moving = d > 4;
        if (o.moving) {
          o.x += ((gx - o.x) / d) * Math.min(d, 150 * dt);
          o.y += ((gy - o.y) / d) * Math.min(d, 150 * dt);
          o.dir = gx > o.x ? 1 : -1;
        } else if (o.i < GOAT.length - 1 && dist(o, me) < 58) {
          o.i++;
          t.on.sound("goat");
          t.think(
            [
              "Left. It went left. Goats don’t signal.",
              "It looked back. It’s enjoying this.",
              "Towards the water. Nowhere to go after that, my friend.",
            ][o.i - 1],
          );
        }
      } else if (step(t, "gt-caught", "gt")) heel(s.goat, t, dt);

      const near = Math.hypot((me.x - OAK.x) / 1.4, me.y - OAK.y) < 62;
      s.wait = Math.max(0, s.wait - dt);
      if (!s.fight && near && !s.wait) {
        if (step(t, "r3", "r4-met")) {
          s.wait = 2.5;
          t.stop();
          t.on.sound("horn");
          return t.on.arrive("npc:ciri");
        }
        if (step(t, "r4-met", "r4-down")) return void (s.fight = ring.start(t, "duel", s.fails));
        if (step(t, "r6-on", "r6-won")) return void (s.fight = ring.start(t, "last", s.fails));
        if (step(t, "pk-on", "pk-won")) return void (s.fight = ring.start(t, "pack", s.fails));
      }
      if (!s.fight) return;
      ring.tick(t, s.fight, dt);
      if (s.fight) ring.show(t, s.fight);
    },
    actors(s, time, t) {
      const list = s.fight
        ? ring.actors(s.fight, time, t, {
            hound: beast,
            houndLeft: beastLeft,
            rider: knight,
          })
        : [];
      if (step(t, "r3", "r4-down") && !s.fight)
        list.push({
          img: knight[Math.floor(time * 2) % 2],
          x: OAK.x + 90,
          y: OAK.y - 20,
          z: OAK.y - 20,
          shade: 34,
        });
      if (step(t, "gt-on", "gt")) list.push(drawGoat(s.goat, time));
      return list;
    },
    paint(g, ox, oy, t) {
      const s = this.state;
      fireflies(g, ox, oy, t, 22, [60, 160, 740, 520]);
      if (s.fight) ring.paint(g, ox, oy, t, s.fight);
    },
    // After the dark has been laid over everything, so sparks are light.
    over(g, t) {
      const { fight } = this.state;
      if (!fight) return;
      ring.sparks(g, t, fight);
      ring.veil(g, t, fight);
    },
    props: [
      {
        id: "goat",
        x: GOAT[3][0],
        y: GOAT[3][1],
        reach: 40,
        mark: [GOAT[3][0], GOAT[3][1] - 34],
        gone: (s, t) =>
          !step(t, "gt-on", "gt-caught") ||
          s.goat.i < GOAT.length - 1 ||
          s.goat.moving,
        verb: "Put the bell back on",
        act: (s, t) => {
          t.on.flag("gt-caught");
          return [
            "bell",
            "There. You ding again. She was worried, you know. ... You do know.",
          ];
        },
      },
      {
        id: "bell",
        x: 180,
        y: 250,
        reach: 30,
        mark: [180, 156],
        gone: (s, t) => !step(t, "lt-on", "lt-lit") || Boolean(s.playing),
        verb: (s) => (s.order.length ? "Ring it again" : "Ring the shrine bell"),
        act: (s) => {
          if (!s.order.length)
            s.order = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
          s.litten = [];
          s.playing = { at: -0.6 };
          return ["bell", "Watch the lanterns. Then light them the same way."];
        },
      },
      ...LANTERNS.map(([x, y], i) => ({
        id: `toro-${i}`,
        x,
        y: y + 10,
        reach: 24,
        mark: [x, y - 46],
        gone: (s, t) =>
          !step(t, "lt-on", "lt-lit") ||
          !s.order.length ||
          Boolean(s.playing) ||
          s.litten.includes(i),
        verb: "Light the lantern",
        act: (s, t) => {
          if (s.order[s.litten.length] !== i) {
            s.litten = [];
            return [
              "gust",
              "Wrong one. The wind took all of them, very politely. The bell will show me again.",
            ];
          }
          s.litten = [...s.litten, i];
          if (s.litten.length < 5)
            return ["match", ["", "One.", "Two.", "Three.", "Four. Don’t breathe."][s.litten.length]];
          s.all = true;
          t.on.flag("lt-lit");
          return ["light", "Five. The whole forest leaned in to look."];
        },
      })),
      {
        id: "fire",
        x: CAMP.x + 46,
        y: CAMP.y + 40,
        reach: 34,
        mark: [CAMP.x + 48, CAMP.y - 6],
        gone: (s, t) => !on(t, "r4") || step(t, "r6-on", "r6-won"),
        verb: "Sit by the fire",
        act: (s, t) => {
          t.sit(CAMP.x + 46, CAMP.y + 24, "front");
          if (step(t, "r6-won", "r6")) {
            t.on.flag("r6-sit");
            t.together("ciri");
          }
          return ["step", "Warm front, cold back. That’s how you know it’s real."];
        },
      },
      {
        id: "oak",
        x: OAK.x + 6,
        y: OAK.y - 34,
        reach: 28,
        quiet: true,
        verb: "Look into the hollow",
        act: (s, t) => {
          t.on.flag("s-hollow");
          return [
            "leaves",
            "Somebody carved a tally in here. It stops at four hundred and one. Then a smiley face.",
          ];
        },
      },
    ],
  };
}

export function bar(g, t, k, color, y = 34) {
  const w = 120;
  const x = Math.round(t.w / 2 - w / 2);
  g.fillStyle = "#120c12";
  g.fillRect(x - 2, y, w + 4, 8);
  g.fillStyle = color;
  g.fillRect(x, y + 2, Math.round(w * Math.max(0, k)), 4);
}

// ------------------------------------------------------------------- the hill
export function hill() {
  const W = 640;
  const H = 400;
  const b = new Brush(W, H);
  const rand = random(909);
  sky(b, W, 170, 3, 260);
  // The band across the middle of the sky
  for (let i = 0; i < 900; i++) {
    const x = rand() * W;
    const y = 66 - (x - W / 2) * 0.16 + (rand() + rand() + rand() - 1.5) * 34;
    if (y > 0 && y < 140)
      b.r(x, y, 1, 1, pick(rand, ["#5a6796", "#6f7bab", "#8d97c2", "#46527e"]));
  }
  ridge(b, W, 158, 74, 120, "#1b2440", 0.4);
  ridge(b, W, 160, 30, 46, "#1a2634", 2);
  // The sea, and the whole town being awake
  b.r(0, 150, W, 34, "#1d2a44");
  for (let i = 0; i < 70; i++)
    b.r(rand() * W, 152 + rand() * 12, 6 + rand() * 9, 1, "#33476b");
  for (let x = 60; x < 420; x += 9) {
    const h = 8 + rand() * 16;
    b.r(x, 176 - h, 9, h + 8, "#141a2a");
    for (let y = 178 - h; y < 178; y += 4)
      if (rand() > 0.45)
        b.r(x + 2 + rand() * 4, y, 2, 2, pick(rand, ["#ffc66d", "#ffe3a6", "#e58b42"]));
  }
  for (let x = 70; x < 420; x += 34)
    b.r(x, 176, 2, 2, "#ffe9b8").r(x, 182, 2, 1, "#c98a4b");
  b.r(520, 164, 14, 18, "#1c2230").r(524, 170, 3, 3, "#ffc66d").ell(540, 176, 6, 6, "#232b3b");
  ground(
    b,
    W,
    184,
    H,
    14,
    "#3a4a3c",
    ["#46583f", "#324036", "#516545", "#2c3a34"],
    ["#5f7450", "#46583f"],
  );
  b.r(0, 184, W, 4, "#1c2828");
  for (let x = 0; x < W; x += 5)
    b.r(x, 182 - rand() * 4, 2, 6, rand() > 0.5 ? "#46583f" : "#5f7450");
  road(
    b,
    [
      [120, 400],
      [140, 320],
      [260, 280],
      [420, 270],
      [520, 280],
    ],
    20,
    71,
  );
  const eyes = scope();
  const bees = hive();
  const flags = make.bulbs(150, 12, 20);
  return {
    w: W,
    h: H,
    bg: b.c,
    floor: "grass",
    horizon: 170,
    forecast: (s, t) =>
      step(t, "st-on", "st") ? "clear" : null,
    tune: "hill",
    bed: { wind: 1, crickets: 0.35 },
    calls: ["leaves", "owl"],
    bounds: [16, 200, W - 16, H - 8],
    edges: [
      { to: "crossroad", side: "down", at: [120, H - 13], r: 46, in: [124, 356] },
    ],
    ambient: [114, 118, 160],
    dust: "#cfe8a0",
    state: {},
    people: [
      { id: "stars", x: 456, y: 252, face: "left", reach: 34 },
      {
        id: "driver",
        x: 250,
        y: 222,
        face: "up",
        when: (t) => step(t, "rd-up", "rd"),
      },
    ],
    items: [
      item(make.bench(), 320, 246, [54, 12]),
      item(eyes, 414, 250, [24, 8]),
      item(bees, 540, 240, [24, 8]),
      item(make.tree(33, 84, 118), 586, 262, [18, 8]),
      item(pine(4), 40, 250, [14, 8]),
      item(make.fence(110), 120, 206, null),
      item(make.fence(110), 250, 206, null),
      item(make.bush(6), 610, 360, [30, 8]),
      item(make.bush(10), 40, 372, [30, 8]),
      item(make.crate(["#c4a05a", "#96332f"]), 490, 240, [24, 10]),
      item(flags.c, 498, 190, null, { above: 200 }),
    ],
    lights: [
      lit(470, 222, 84, FIRE, 0.85, 0.05),
      lit(240, 172, 150, "255,190,120", 0.5),
      lit(320, 230, 120, MOON, 0.4),
      lit(140, 330, 90, MOON, 0.35),
      ...flags.spots.map(([x, y]) =>
        lit(x + 498 - 75, y + 190 - flags.c.height, 22, FIRE, 0.7),
      ),
    ],
    begin(t) {
      if (!on(t, "s-view"))
        t.muse([
          "Oh.",
          "That’s all of it. My whole street fits behind my thumb.",
        ]);
      t.on.flag("s-view");
    },
    props: [
      {
        id: "bench",
        x: 320,
        y: 262,
        reach: 26,
        mark: [320, 206],
        verb: "Sit down and look",
        act: (s, t) => {
          // The bench looks out over the town, so we see him from behind.
          t.sit(320, 243, "back");
          const lines = [
            "The satay smoke is the grey line. The orange square is my kitchen. I left the light on.",
            "Somebody down there just turned a lamp off. Good night, whoever.",
            "From up here every bill is very small.",
          ];
          return ["gust", lines[(s.n = (s.n || 0) + 1) % 3]];
        },
      },
      {
        id: "scope",
        x: 410,
        y: 262,
        reach: 26,
        mark: [414, 184],
        verb: "Look through the telescope",
        open: "stars",
      },
    ],
  };
}

// ------------------------------------------------------------------- the map
// One sheet of paper with the whole world on it. The puzzle cuts it up, the
// signpost quotes it and the map panel travels by it.
export const PLACES = {
  street: { name: "Town", x: 118, y: 214, way: "west" },
  crossroad: { name: "The crossroad", x: 300, y: 208 },
  forest: { name: "The forest", x: 300, y: 82, way: "north" },
  mill: { name: "The mill", x: 482, y: 206, way: "east" },
  hill: { name: "The hill", x: 306, y: 334, way: "south" },
};
let sheet = null;
export function worldMap() {
  if (sheet) return sheet;
  const W = 600;
  const H = 400;
  const b = new Brush(W, H);
  const rand = random(1945);
  b.r(0, 0, W, H, "#e3cfa0");
  for (let i = 0; i < 2600; i++)
    b.r(
      rand() * W,
      rand() * H,
      2 + rand() * 5,
      1,
      pick(rand, ["#d8c190", "#ead8ae", "#cdb480"]),
    );
  const ink = "#5b3a2a";
  // The coast runs along the south-west.
  for (let y = 0; y < H; y++) {
    const edge = 26 + Math.max(0, y - 236) * 1.25 + Math.sin(y / 14) * 7;
    b.r(0, y, edge, 1, "#9db7b4").r(edge, y, 3, 1, ink);
    if (y % 9 === 0 && edge > 20) b.r(6 + (y % 23), y, 12, 1, "#7d9c9c");
  }
  const way = (x0, y0, x1, y1) => {
    const n = Math.hypot(x1 - x0, y1 - y0) / 9;
    for (let i = 0; i < n; i++)
      b.r(
        x0 + ((x1 - x0) * i) / n,
        y0 + ((y1 - y0) * i) / n + Math.sin(i) * 2,
        6,
        3,
        "#a8352a",
      );
  };
  way(160, 212, 440, 206);
  way(300, 120, 302, 306);
  // Town
  for (let i = 0; i < 9; i++) {
    const [x, y, w, h] = [66 + i * 11, 196 + (i % 3) * 7, 15, 13 + (i % 2) * 8];
    b.r(x, y - h, w, h, "#c98a4b")
      .r(x, y - h, w, 1, ink)
      .r(x, y - h, 1, h, ink)
      .r(x + w - 1, y - h, 1, h, ink)
      .r(x - 1, y - h - 4, w + 2, 4, "#96332f")
      .r(x + 5, y - h + 5, 3, 4, "#ffe3a6");
  }
  // Forest
  for (let i = 0; i < 46; i++) {
    const [x, y] = [206 + rand() * 190, 40 + rand() * 76];
    if (Math.hypot(x - 300, y - 104) < 20) continue;
    for (let k = 0; k < 16; k++)
      b.r(x - k * 0.45, y - 16 + k, k * 0.9 + 1, 1, "#4f6a4c");
    b.r(x - 1, y, 2, 4, ink);
  }
  // Mill, with its wheel
  b.r(466, 176, 34, 26, "#b9a37c")
    .r(466, 176, 34, 1, ink)
    .r(466, 176, 1, 26, ink)
    .r(499, 176, 1, 26, ink);
  for (let i = 0; i < 16; i++) b.r(483 - i * 1.4, 160 + i, i * 2.8, 1, "#8f6a3c");
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * 6.283;
    b.r(512 + Math.cos(a) * 12, 194 + Math.sin(a) * 12, 2, 2, ink);
  }
  for (let y = 140; y < 262; y += 3)
    b.r(532 + Math.sin(y / 9) * 5, y, 8, 2, "#7d9c9c");
  // Hill, with a bench on it
  for (let i = 0; i < 44; i++)
    b.r(306 - Math.sqrt(i) * 11, 306 + i, Math.sqrt(i) * 22, 1, "#b2b07c");
  for (let i = 0; i < 88; i++)
    b.r(262 + i, 350 - Math.sqrt(Math.max(0, 44 * 44 - (i - 44) ** 2)), 2, 2, ink);
  b.r(298, 300, 16, 2, ink).r(299, 302, 2, 4, ink).r(311, 302, 2, 4, ink);
  // Rice, a cow, and a star for the crossroad
  for (let i = 0; i < 12; i++)
    b.r(388 + (i % 4) * 16, 262 + Math.floor(i / 4) * 14, 12, 8, i % 2 ? "#a9b98c" : "#93a97f");
  b.ell(300, 210, 7, 7, "#a8352a").ell(300, 210, 4, 4, "#e3cfa0");
  // Compass
  b.line(546, 40, 546, 88, ink, 2)
    .line(522, 64, 570, 64, ink, 2)
    .spans(547, 30, [2, 4, 6, 8, 10], "#a8352a");
  b.text("N", 547, 10, 16, ink);
  for (const [word, x, y] of [
    ["TOWN", 116, 222],
    ["FOREST", 300, 128],
    ["MILL", 484, 212],
    ["HILL", 306, 356],
    ["RICE", 418, 306],
    ["SEA", 40, 352],
  ])
    b.text(word, x, y, 17, ink);
  // Folds
  for (const x of [200, 400]) b.r(x, 0, 1, H, "#c4aa78");
  b.r(0, 200, W, 1, "#c4aa78");
  sheet = b.c.toDataURL("image/png");
  return sheet;
}

// -------------------------------------------------------------------- the owl
// Lives on the archive roof whether or not anybody believes the guard.
export const owls = [owl(0), owl(1), owl(2)];
