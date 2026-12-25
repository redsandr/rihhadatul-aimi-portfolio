// The gallery, and the three renders Sebas can walk into. The layouts follow
// the real pictures; the pixels are drawn here.
import { Brush, INK, RAMP, random, sprite } from "./brush.js";
import { artworks } from "../content.js";
import { gild } from "./frame.js";
import { bathroom, tidy } from "./rooms.js";
import { guardDesk } from "./props.js";

const { wood, dark, steel, cream, red, stone } = RAMP;
const lit = (x, y, r, color, power = 1, flicker = 0, key) => ({
  x,
  y,
  r,
  color,
  power,
  flicker,
  key,
});
const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
const planks = (b, x, y, w, h, colors, len = 64, tall = 11) => {
  for (let j = 0; j * tall < h; j++) {
    const fh = Math.min(tall, h - j * tall);
    b.r(x, y + j * tall, w, fh, colors[1 + ((j * 7) % (colors.length - 1))]).r(
      x,
      y + j * tall,
      w,
      1,
      colors[0],
    );
    for (let i = (j * 27) % len; i < w; i += len)
      b.r(x + i, y + j * tall, 1, fh, colors[0]);
  }
};
export const ART_SCENES = {
  "witch-room-final.webp": "witch",
  "madness-corridor.webp": "corridor",
  "house.webp": "house",
  "bathroom.webp": "bathroom",
  "tidy-room.webp": "tidy",
};
export const artOf = (scene) =>
  artworks.findIndex((a) => ART_SCENES[a.file] === scene);

// ---------------------------------------------------------------- gallery
export function buildGallery() {
  const W = 1140;
  const H = 300;
  const b = new Brush(W, H);
  b.r(0, 0, W, H, "#15111b")
    .r(8, 14, W - 16, 96, "#3a3545")
    .r(8, 14, W - 16, 30, "#332e3f")
    .r(8, 100, W - 16, 10, wood[1])
    .r(8, 100, W - 16, 1, wood[3]);
  planks(
    b,
    8,
    110,
    W - 16,
    H - 126,
    ["#3f2c30", "#6b4a42", "#734f45", "#7a554a"],
    84,
    13,
  );
  b.r(8, 110, W - 16, 5, "#1d172455")
    .r(0, 6, W, 9, wood[1])
    .r(0, 6, W, 2, wood[3]);
  for (const x of [0, W - 8]) b.r(x, 6, 8, H - 14, wood[1]);
  b.r(0, H - 17, W, 9, wood[1])
    .r(0, H - 17, W, 2, wood[3])
    .r(0, H - 8, W, 8, wood[0]);
  // A long runner under the pictures.
  b.r(40, 128, W - 80, 30, red[1])
    .r(40, 131, W - 80, 1, "#c4a05a")
    .r(40, 154, W - 80, 1, "#c4a05a");
  b.r(W / 2 - 20, H - 17, 40, 17, "#3d3040")
    .r(W / 2 - 18, H - 30, 36, 12, red[2])
    .r(W / 2 - 16, H - 28, 32, 8, red[1]);
  const size = (a) =>
    a.tall
      ? [38, 66]
      : /madness|tidy/.test(a.file)
        ? [58, 58]
        : a.file === "bathroom.webp"
          ? [70, 56]
          : [96, 54];
  let x = 30;
  const arts = artworks.map((a, index) => {
    const [w, h] = size(a);
    const top = 58 - h / 2;
    const cx = Math.round(x + w / 2);
    x += w + 25;
    const enter = ART_SCENES[a.file];
    const gold = enter ? ["#80613b", "#e5cf8b"] : [wood[1], wood[3]];
    b.r(cx - w / 2 - 5, top - 5, w + 10, h + 10, gold[0])
      .r(cx - w / 2 - 5, top - 5, w + 10, 2, gold[1])
      .r(cx - w / 2 - 5, top - 5, 2, h + 10, gold[1]);
    b.r(cx - w / 2 - 1, top - 1, w + 2, h + 2, INK)
      .r(cx - 11, 93, 22, 5, cream[3])
      .r(cx - 8, 95, 14, 1, cream[1]);
    return { file: a.file, index, x: cx, y: 122, w, h, top, enter };
  });
  const bench = sprite(62, 20, (s) =>
    s
      .r(2, 3, 58, 9, red[2])
      .r(2, 3, 58, 1, red[4])
      .r(2, 12, 58, 3, wood[1])
      .r(6, 15, 4, 4, wood[0])
      .r(52, 15, 4, 4, wood[0]),
  );
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [16, 118, W - 16, H - 18],
    exit: [W / 2, H - 22],
    door: "home",
    arts,
    doors: arts
      .filter((a) => a.enter)
      .map((a) => ({ x: a.x, y: a.y, to: a.enter, art: true })),
    items: [
      ...[220, 450, 700, 930].map((bx) => item(bench, bx, 212, [58, 10])),
      item(guardDesk(), 1090, 216, [68, 12]),
    ],
    state: {},
    props: [
      {
        id: "desk",
        x: 1090,
        y: 228,
        reach: 26,
        mark: [1090, 160],
        verb: "Start the night shift",
        open: "night",
      },
    ],
    people: [],
    ambient: [122, 114, 132],
    lights: arts.flatMap((a) => [
      lit(
        a.x,
        a.top + a.h / 2,
        Math.round(a.w * 0.72 + 22),
        "255,232,200",
        0.95,
      ),
      lit(a.x, 140, 52, "255,196,130", a.enter ? 0.75 : 0.35),
    ]),
  };
}

// ------------------------------------------------------ Abandon Witch Room
const PAPERS = [
  [96, 208],
  [186, 258],
  [306, 246],
  [288, 148],
];
const NOTE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];

function witchRoom() {
  const W = 480;
  const H = 300;
  const b = new Brush(W, H);
  const pine = ["#22302a", "#2c3f36", "#3a5145", "#4d6757"];
  b.r(0, 0, W, H, "#15111b").r(10, 10, W - 20, 52, "#75675a");
  for (let y = 12; y < 62; y += 4) b.r(10, y, W - 20, 1, "#6a5d52");
  b.r(10, 62, W - 20, 50, "#7a4a30")
    .r(10, 62, W - 20, 2, "#a36a42")
    .r(10, 104, W - 20, 8, "#4d2e22");
  for (let x = 18; x < W - 40; x += 46)
    b.r(x, 69, 36, 30, "#5f3825")
      .r(x + 2, 71, 32, 26, "#6f432c")
      .r(x + 2, 71, 32, 1, "#8d5a39");
  planks(
    b,
    10,
    112,
    W - 20,
    H - 126,
    ["#2e2422", "#5a4638", "#63503f", "#55402f"],
    72,
    12,
  );
  // Drapes along the ceiling, one tied back in the corner.
  for (const [x, w] of [
    [96, 84],
    [180, 78],
    [290, 82],
    [372, 98],
  ])
    for (let i = 0; i < w; i++) {
      const drop = 14 + Math.round(Math.sin((i / w) * Math.PI) * 18);
      b.r(x + i, 10, 1, drop, pine[1 + ((i >> 2) % 3)]).r(
        x + i,
        10 + drop - 2,
        1,
        2,
        pine[0],
      );
    }
  for (let y = 12; y < 124; y++) {
    const half =
      y < 84
        ? 28 - Math.round(((y - 12) / 72) ** 2 * 20)
        : 8 + Math.round((y - 84) / 7);
    for (let i = -half; i < half; i++)
      b.r(262 + i, y, 1, 1, pine[1 + (((i + 40) >> 2) % 3)]);
  }
  b.r(253, 82, 18, 4, "#c4a05a");
  // Door with the wood behind its glass.
  b.r(170, 30, 46, 82, "#4d2e22")
    .r(174, 34, 38, 78, "#955a36")
    .r(174, 34, 2, 78, "#b8764a")
    .r(184, 42, 20, 38, "#4b2e22");
  b.r(186, 44, 16, 34, "#7d9a76").r(186, 66, 16, 12, "#5b7a4a");
  for (const [x, t] of [
    [188, 46],
    [193, 44],
    [198, 50],
  ])
    b.r(x, t, 1, 78 - t, "#3e5243").line(x, t + 8, x + 4, t + 2, "#3e5243");
  b.r(178, 76, 5, 2, "#e5cf8b").r(180, 92, 26, 14, "#7f4b2d");
  // The big dark panel over the sofa.
  b.r(322, 36, 104, 50, "#2e2422")
    .r(325, 39, 98, 44, "#8d5a39")
    .r(328, 42, 92, 38, "#a8703f")
    .dither(328, 62, 92, 18, "#8d5a39");
  // Rug, orange and worn.
  const rand = random(12);
  b.r(118, 164, 246, 108, "#8c3f1f");
  for (let i = 0; i < 1500; i++)
    b.r(
      119 + rand() * 242,
      165 + rand() * 105,
      2 + rand() * 4,
      1,
      ["#a84e24", "#c06431", "#78341c", "#9a4722"][Math.floor(rand() * 4)],
    );
  for (let i = 0; i < 246; i += 3)
    b.r(118 + i, 162 + (i % 2), 1, 3, "#c06431").r(
      118 + i,
      271,
      1,
      3,
      "#78341c",
    );
  gild(b, W, H);

  const cabinet = sprite(52, 72, (s) => {
    s.block(1, 1, 50, 8, 62, steel)
      .r(5, 13, 19, 44, steel[1])
      .r(28, 13, 19, 44, steel[1]);
    for (const x of [8, 31])
      for (let y = 17; y < 36; y += 6)
        s.spans(x + 6, y, [2, 6, 10, 6, 2], steel[3]);
    s.r(5, 59, 42, 6, steel[1])
      .r(3, 70, 4, 2, steel[1])
      .r(45, 70, 4, 2, steel[1]);
  });
  const dresser = sprite(74, 70, (s) => {
    s.block(1, 22, 72, 16, 30, wood)
      .r(5, 42, 62, 11, wood[1])
      .r(5, 55, 62, 11, wood[1])
      .r(33, 46, 6, 2, "#c4a05a")
      .r(33, 59, 6, 2, "#c4a05a");
    s.r(10, 8, 7, 22, "#2a3a2c")
      .r(12, 1, 3, 8, "#2a3a2c")
      .r(12, 1, 3, 3, "#b0552e")
      .r(11, 16, 5, 7, cream[3]);
    s.ell(44, 29, 9, 5, "#a8602c")
      .ell(44, 29, 3, 2, "#3a2420")
      .r(51, 27, 18, 3, "#573b37")
      .r(67, 26, 5, 5, "#3a2420");
  });
  const table = sprite(92, 58, (s) => {
    s.ell(46, 18, 43, 14, pine[2]).r(3, 18, 86, 16, pine[1]);
    for (let i = 0; i < 86; i++)
      s.r(
        3 + i,
        32,
        1,
        10 + Math.round(Math.abs(Math.sin(i * 0.16)) * 11),
        pine[(i >> 2) % 3],
      );
    s.ell(46, 17, 42, 12, pine[2])
      .r(20, 16, 14, 8, cream[4])
      .r(54, 18, 16, 7, cream[4])
      .r(22, 18, 9, 1, cream[1])
      .r(22, 20, 7, 1, cream[1])
      .r(56, 20, 10, 1, cream[1]);
  });
  const holder = (on) =>
    sprite(34, 36, (s) => {
      s.r(16, 14, 2, 18, "#c4a05a")
        .spans(17, 31, [8, 12, 14], "#c4a05a")
        .r(6, 18, 22, 2, "#c4a05a")
        .r(6, 15, 2, 4, "#c4a05a")
        .r(26, 15, 2, 4, "#c4a05a");
      for (const [x, y] of [
        [5, 9],
        [15, 6],
        [25, 9],
      ]) {
        s.r(x, y, 4, 8, cream[4]);
        if (on)
          s.r(x + 1, y - 4, 2, 4, "#ffc66d").r(x + 1, y - 5, 1, 1, "#fff3dc");
      }
    });
  const armchair = (dir) =>
    sprite(34, 50, (s) => {
      s.spans(17, 1, [10, 18, 24, 26], "#2e2836")
        .r(4, 5, 26, 22, "#2e2836")
        .r(8, 8, 18, 15, "#463e50")
        .dither(9, 9, 16, 13, "#5a5066", 4);
      s.r(3, 27, 28, 9, "#463e50")
        .r(3, 27, 28, 1, "#6d6279")
        .r(3, 36, 28, 3, "#231d2a")
        .r(5, 39, 3, 9, "#231d2a")
        .r(26, 39, 3, 9, "#231d2a");
      if (dir)
        s.r(12, 3, 15, 15, cream[2])
          .r(14, 17, 10, 7, cream[2])
          .r(16, 5, 2, 17, cream[1]);
      else s.r(10, 29, 12, 5, cream[4]);
    });
  const sofa = sprite(116, 52, (s) => {
    s.spans(58, 1, [70, 90, 100, 104], "#7a6040")
      .r(6, 5, 104, 22, "#8f7550")
      .r(10, 27, 96, 12, "#a58a5f")
      .r(10, 27, 96, 1, "#c4a878")
      .r(57, 27, 2, 12, "#6b5438");
    s.r(1, 16, 13, 28, "#8f7550")
      .r(102, 16, 13, 28, "#8f7550")
      .r(1, 16, 13, 2, "#c4a878")
      .r(102, 16, 13, 2, "#c4a878")
      .r(10, 39, 96, 6, "#6b5438")
      .r(6, 45, 4, 5, wood[0])
      .r(106, 45, 4, 5, wood[0]);
    s.r(22, 12, 18, 15, cream[2])
      .r(24, 14, 14, 11, cream[3])
      .r(76, 12, 18, 15, "#6b5438")
      .r(79, 15, 12, 9, "#a58a5f");
  });
  const piano = sprite(104, 78, (s) => {
    s.block(1, 12, 102, 10, 54, [
      "#0f0d14",
      "#1b1822",
      "#26222f",
      "#3a3546",
      "#5a5368",
    ]);
    s.r(28, 1, 48, 20, "#26222f")
      .r(32, 2, 19, 16, cream[4])
      .r(53, 2, 19, 16, cream[4]);
    for (let y = 5; y < 17; y += 3)
      s.r(34, y, 15, 1, cream[1]).r(55, y, 14, 1, cream[1]);
    s.r(3, 36, 98, 12, "#1b1822").r(6, 37, 92, 9, "#f2ead8");
    for (let x = 6; x < 98; x += 6) s.r(x, 37, 1, 9, "#9a8f86");
    for (let i = 0; i < 15; i++)
      if (![2, 6].includes(i % 7)) s.r(10 + i * 6, 37, 3, 5, INK);
    s.r(40, 70, 6, 6, "#c4a05a").r(56, 70, 6, 6, "#c4a05a");
  });
  const plant = sprite(34, 42, (s) => {
    s.spans(
      17,
      27,
      [18, 18, 16, 16, 15, 14, 13, 12, 11, 10, 10, 10],
      "#b0653f",
    ).r(8, 27, 18, 2, "#cf8558");
    const r = random(5);
    for (let i = 0; i < 14; i++)
      s.ell(
        Math.round(6 + r() * 22),
        Math.round(7 + r() * 17),
        4,
        2,
        i % 2 ? "#4d6757" : "#6b8a63",
      );
  });
  const chandelier = (on) =>
    sprite(132, 66, (s) => {
      s.r(65, 0, 2, 30, "#8f765f")
        .ell(66, 46, 17, 6, "#b99a76")
        .ell(66, 44, 15, 4, "#d8c19a")
        .r(63, 52, 6, 6, "#b99a76");
      for (const [x, y] of [
        [14, 26],
        [36, 14],
        [58, 24],
        [74, 24],
        [96, 14],
        [118, 26],
      ]) {
        s.line(x, y + 20, 66, 46, "#b99a76", 2).r(
          x - 2,
          y + 14,
          4,
          8,
          "#c4a05a",
        );
        s.spans(
          x,
          y,
          [12, 13, 14, 15, 16, 17, 18, 19, 20, 20, 21, 21, 22, 22],
          on ? "#ffc66d" : "#8f765f",
        ).spans(x, y + 8, [16, 18, 18, 18, 18], on ? "#ffe3a6" : "#a08870");
      }
    });
  const paper = sprite(24, 14, (s) =>
    s
      .r(3, 2, 17, 9, cream[4])
      .r(5, 4, 11, 1, cream[1])
      .r(5, 6, 13, 1, cream[1])
      .r(5, 8, 8, 1, cream[1]),
  );
  const art = {
    candle: [holder(false), holder(true)],
    lamp: [chandelier(false), chandelier(true)],
  };
  const state = { candles: true, lamp: true, papers: [] };
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [18, 120, W - 18, H - 16],
    exit: [W / 2, H - 20],
    door: "gallery",
    state,
    ambient: [138, 116, 116],
    items: [
      item(cabinet, 136, 122, [48, 12]),
      item(dresser, 52, 176, [70, 26]),
      item(armchair(true), 160, 194, [28, 12]),
      item(table, 240, 218, [84, 26]),
      item((s) => art.candle[+s.candles], 240, 194, null, { above: 26 }),
      item(armchair(false), 322, 206, [28, 12]),
      item(sofa, 384, 156, [112, 26]),
      item(plant, 446, 184, [22, 10]),
      item(piano, 406, 262, [100, 26]),
      item((s) => art.lamp[+s.lamp], 240, 102, null, { above: 900 }),
      ...PAPERS.map(([x, y], i) =>
        item((s) => (s.papers.includes(i) ? null : paper), x, y, null, {
          above: -40,
        }),
      ),
    ],
    people: [],
    lights: [
      lit(240, 66, 150, "255,190,116", 1, 0.02, "lamp"),
      lit(240, 190, 130, "255,176,96", 0.6, 0.02, "lamp"),
      lit(240, 168, 92, "255,170,80", 1, 0.12, "candles"),
      lit(194, 62, 48, "170,210,170", 0.75),
      lit(384, 66, 92, "255,176,90", 0.7),
      lit(406, 226, 74, "255,220,180", 0.55),
    ],
    props: [
      {
        id: "piano",
        x: 406,
        y: 272,
        reach: 34,
        mark: [406, 182],
        verb: "Play the piano",
        open: "piano",
      },
      {
        id: "candles",
        x: 240,
        y: 226,
        reach: 30,
        mark: [240, 152],
        verb: (s) => (s.candles ? "Blow out the candles" : "Light the candles"),
        act: (s) => (
          (s.candles = !s.candles),
          [
            "match",
            s.candles
              ? "There. Three flames, and the whole table comes back."
              : "Darker. Now you can see how much the candles were doing.",
          ]
        ),
      },
      {
        id: "lamp",
        x: 194,
        y: 122,
        reach: 22,
        mark: [220, 70],
        verb: (s) =>
          s.lamp ? "Switch off the chandelier" : "Switch on the chandelier",
        act: (s) => (
          (s.lamp = !s.lamp),
          [
            "tap",
            s.lamp
              ? "Warm from above, green from the door."
              : "Only the candles and that window now.",
          ]
        ),
      },
      {
        id: "sofa",
        x: 384,
        y: 164,
        reach: 26,
        mark: [384, 98],
        verb: "Check the sofa",
        act: () => ["land", "Dusty. Nobody has sat here since I finished it."],
      },
      {
        id: "dresser",
        x: 52,
        y: 184,
        reach: 28,
        mark: [52, 102],
        verb: "Look at the bottle",
        act: () => ["tap", "Empty. The guitar is a better find."],
      },
      ...PAPERS.map(([x, y], i) => ({
        id: `paper-${i}`,
        x,
        y,
        reach: 18,
        verb: "Pick up the paper",
        open: `pass-${i}`,
        gone: (s) => s.papers.includes(i),
      })),
    ],
  };
}

// --------------------------------------------------------- Madness Corridor
function corridor() {
  const W = 260;
  const H = 640;
  const b = new Brush(W, H);
  const wall = ["#3a3014", "#6d5a22", "#8d762e", "#a88f3c", "#c4ab52"];
  const L = 52;
  const R = W - 52;
  b.r(0, 0, W, H, "#15111b").r(10, 10, W - 20, H - 24, "#241d10");
  // Floorboards run away from you. The middle repeats, so it can loop.
  for (let x = L; x < R; x += 13)
    b.r(
      x,
      120,
      12,
      H - 134,
      ["#6b5a2c", "#746232", "#62522a"][((x - L) / 13) % 3],
    )
      .r(x + 12, 120, 1, H - 134, "#2f2713")
      .r(x + 1, 120, 1, H - 134, "#8a7640");
  for (let y = 120; y < H; y += 40)
    for (let x = L; x < R; x += 13)
      b.r(x, y + ((x * 7) % 40), 12, 1, "#3a3014");
  for (const [x, d] of [
    [10, 1],
    [R, -1],
  ]) {
    b.r(x, 10, L - 10, H - 24, wall[1])
      .r(d > 0 ? L - 5 : R, 60, 5, H - 74, wall[0])
      .r(d > 0 ? L - 7 : R + 5, 60, 2, H - 74, wall[2]);
    for (let y = 20; y < H; y += 80) {
      b.ell(x + 20, y + 22, 9, 17, "#5f4f1e").ell(
        x + 17,
        y + 14,
        5,
        9,
        "#54461a",
      );
      b.line(x + 28, y + 50, x + 22, y + 60, wall[0]).line(
        x + 22,
        y + 60,
        x + 26,
        y + 68,
        wall[0],
      );
    }
  }
  b.r(L, 10, R - L, 110, wall[2])
    .r(L, 10, R - L, 16, "#4d3f1a")
    .r(L, 18, R - L, 3, wall[0])
    .r(L, 110, R - L, 10, wall[0])
    .r(L, 110, R - L, 1, wall[3]);
  const rand = random(9);
  for (let i = 0; i < 260; i++)
    b.r(
      L + 2 + rand() * (R - L - 8),
      28 + rand() * 78,
      1 + rand() * 4,
      1,
      wall[1 + Math.floor(rand() * 3)],
    );
  b.r(172, 28, 34, 46, wall[1])
    .line(172, 60, 184, 30, wall[0])
    .line(174, 76, 206, 72, wall[0]);
  b.r(104, 38, 52, 82, "#4a241a")
    .r(109, 43, 42, 77, "#6f3a28")
    .r(109, 43, 2, 77, "#8c4d35");
  for (const x of [113, 132])
    b.r(x, 48, 15, 34, "#59301f").r(x, 88, 15, 26, "#59301f");
  b.r(111, 82, 5, 11, "#e5cf8b").r(113, 88, 1, 3, INK);
  // Window on the left wall, night behind it.
  b.r(18, 40, 22, 74, INK)
    .r(20, 43, 18, 32, "#2f2f63")
    .r(20, 79, 18, 32, "#2f2f63")
    .r(22, 45, 5, 28, "#46468a")
    .r(22, 81, 5, 28, "#46468a");
  gild(b, W, H);
  const lamp = (on) =>
    sprite(30, 34, (s) =>
      s
        .r(1, 14, 4, 14, "#d8c19a")
        .r(4, 20, 12, 2, "#d8c19a")
        .r(15, 17, 2, 5, "#d8c19a")
        .spans(
          17,
          2,
          [10, 11, 12, 13, 14, 15, 16, 17, 18, 18, 19, 20, 20, 21, 22],
          on ? "#fff3dc" : "#8f8468",
        ),
    );
  const curtain = (i) =>
    sprite(34, 92, (s) => {
      for (let y = 2; y < 88; y++) {
        const x = Math.round(4 + (y / 88) ** 2 * (13 + i * 5));
        s.r(x, y, 11, 1, wall[4])
          .r(x + 3, y, 2, 1, wall[2])
          .r(x + 8, y, 2, 1, wall[2])
          .r(x + 10, y, 1, 1, wall[1]);
      }
    });
  const lamps = [lamp(false), lamp(true)];
  const cloth = [curtain(0), curtain(1)];
  const state = { lamp: true, loops: 0, door: 0 };
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [L + 6, 126, R - 6, H - 16],
    exit: [W / 2, H - 20],
    door: "gallery",
    state,
    ambient: [150, 134, 92],
    items: [
      item((s) => lamps[+s.lamp], 82, 72, null, { above: 60 }),
      item((s, t) => cloth[Math.floor(t * 1.2) % 2], 40, 128, null, {
        above: 20,
      }),
    ],
    people: [],
    lights: [
      lit(90, 54, 110, "255,240,170", 1, 0.14, "lamp"),
      lit(130, 118, 150, "230,200,96", 0.85, 0.1, "lamp"),
      lit(130, 260, 110, "200,170,80", 0.4, 0, "lamp"),
      lit(30, 78, 44, "90,90,220", 0.9),
      lit(130, 600, 80, "255,214,150", 0.5),
    ],
    props: [
      {
        id: "door",
        x: 130,
        y: 126,
        reach: 24,
        mark: [130, 36],
        verb: (s) => ["Try the handle", "Knock", "Open the door"][s.door],
        act: (s, town) => {
          s.door++;
          if (s.door === 1)
            return ["bad", "Locked. I should know. I made the lock."];
          if (s.door === 2) return ["knock", "Something knocked back."];
          s.door = 0;
          s.loops = 0;
          town.visit("gallery");
          return ["creak", ""];
        },
      },
      {
        id: "lamp",
        x: 84,
        y: 128,
        reach: 24,
        verb: (s) => (s.lamp ? "Switch off the lamp" : "Switch on the lamp"),
        act: (s) => (
          (s.lamp = !s.lamp),
          [
            "tap",
            s.lamp
              ? "One lamp. That’s all the light this place gets."
              : "Bad idea.",
          ]
        ),
      },
    ],
    // The corridor grows while you walk it, twice.
    tick: (town, s) => {
      if (town.me.y < 300 && s.loops < 2 && town.me.face === "up") {
        s.loops++;
        if (s.loops === 2) town.on.flag("s-loop");
        town.shift(240);
        town.think(
          s.loops === 1
            ? "The door was closer a moment ago."
            : "I’m sure I walked this part already.",
        );
      }
      if (town.me.y > 560 && s.loops === 2 && town.me.face === "down")
        s.loops = 0;
    },
  };
}

// ------------------------------------------------------------------- House
function clayHouse() {
  const W = 600;
  const H = 420;
  const b = new Brush(W, H);
  const snow = ["#7a6a9c", "#a487ae", "#bd97b6", "#cfa6c0", "#e2bccf"];
  b.r(0, 0, W, H, snow[2]);
  const rand = random(31);
  // Big clay facets.
  for (let i = 0; i < 26; i++) {
    const x = rand() * W;
    const y = 90 + rand() * H;
    const w = 60 + rand() * 120;
    for (let k = 0; k < 26; k++)
      b.r(x + k * 2, y + k, w - k * 3, 1, i % 3 ? snow[3] : snow[1]);
  }
  b.r(10, 10, W - 20, 70, "#5d5672").r(10, 76, W - 20, 10, "#8d7a9e");
  for (let x = 10; x < W; x += 90)
    for (let k = 0; k < 30; k++) b.r(x + k, 46 - k, 90 - k * 2, 1, "#6d6484");
  for (let i = 0; i < 60; i++) {
    const x = 20 + rand() * (W - 40);
    const y = 110 + rand() * (H - 140);
    b.line(x, y, x - 2, y - 5, snow[1]).line(x + 2, y, x + 3, y - 4, snow[4]);
  }
  for (let i = 0; i < 7; i++)
    b.r(274 + (i % 2) * 3, 262 + i * 18, 40, 13, snow[4]).r(
      274 + (i % 2) * 3,
      274 + i * 18,
      40,
      2,
      snow[0],
    );
  gild(b, W, H);
  const pine = (s = 1) => {
    const w = Math.round(68 * s);
    const h = Math.round(104 * s);
    return sprite(w, h, (t) => {
      const cx = w / 2;
      t.r(cx - 4, h - 18, 8, 17, "#a487ae").r(cx + 1, h - 18, 3, 17, "#7a6a9c");
      for (let k = 2; k >= 0; k--) {
        const top = Math.round(h * (0.02 + k * 0.23));
        const tall = Math.round(h * 0.38);
        for (let y = 0; y < tall; y++) {
          const half = Math.max(
            1,
            Math.round((y / tall) * w * (0.28 + k * 0.095)),
          );
          t.r(cx - half, top + y, half * 2, 1, "#d3b4d2")
            .r(
              cx + Math.round(half * 0.25),
              top + y,
              Math.round(half * 0.75),
              1,
              "#b795bf",
            )
            .r(
              cx + Math.round(half * 0.7),
              top + y,
              Math.round(half * 0.3),
              1,
              "#9079ad",
            );
          if (y > tall - 3) t.r(cx - half, top + y, half * 2, 1, "#9079ad");
          t.r(
            cx - half,
            top + y,
            Math.max(1, Math.round(half * 0.25)),
            1,
            "#ecd3e2",
          );
        }
      }
    });
  };
  const house = (fire) =>
    sprite(168, 166, (t) => {
      t.r(18, 84, 132, 78, "#d6b3ca")
        .r(18, 84, 4, 78, "#ecd3e2")
        .r(142, 84, 8, 78, "#a98ab4")
        .r(18, 158, 132, 4, "#8d7a9e");
      for (let y = 0; y < 48; y++)
        t.r(84 - y * 1.38, 38 + y, y * 2.76, 1, "#f6cfae");
      t.r(82, 50, 4, 36, "#bd97b6").r(40, 76, 88, 4, "#bd97b6");
      for (let y = 0; y < 60; y++) {
        const x = Math.round(y * 1.38);
        for (const [px, c] of [
          [84 - x - 9, "#c8aed6"],
          [84 + x - 5, "#a58cc4"],
        ])
          t.r(px, 26 + y, 15, 1, y % 12 < 2 ? "#7a6a9c" : c);
      }
      t.r(112, 14, 22, 44, "#c8aed6")
        .r(126, 14, 8, 44, "#9079ad")
        .r(109, 10, 28, 7, "#e2cde8")
        .r(114, 11, 18, 3, fire ? "#e58b42" : "#5d5672");
      const glow = fire ? "#ffe9b8" : "#f6cfae";
      t.spans(84, 106, [12, 20, 26, 28, 30], glow)
        .r(69, 111, 30, 51, glow)
        .r(69, 132, 30, 1, "#f0b890")
        .r(69, 146, 30, 1, "#f0b890")
        .r(99, 108, 9, 54, "#c39fc0")
        .r(66, 108, 3, 54, "#a98ab4");
      t.r(34, 112, 20, 22, "#a98ab4")
        .r(36, 114, 16, 18, glow)
        .r(116, 112, 20, 22, "#a98ab4")
        .r(118, 114, 16, 18, glow);
    });
  const houses = [house(false), house(true)];
  const lantern = sprite(20, 40, (t) =>
    t
      .r(8, 16, 4, 22, "#7a6a9c")
      .r(4, 37, 12, 2, "#7a6a9c")
      .r(4, 4, 12, 13, "#5d5672")
      .r(6, 6, 8, 9, "#ffe9b8")
      .spans(10, 1, [4, 8, 12], "#5d5672"),
  );
  const moods = [
    [
      "255,132,178",
      "120,120,255",
      "Pink key light, blue fill. That’s how I rendered it.",
    ],
    ["120,170,255", "90,220,220", "All blue. Same house, different story."],
    [
      "255,176,84",
      "255,110,90",
      "Late afternoon. Cosier, and a bit of a cliché.",
    ],
  ];
  const state = { mood: 0, fire: false, shaken: 0 };
  const near = pine(1.15);
  const mid = pine(1);
  const small = pine(0.72);
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [20, 116, W - 20, H - 16],
    exit: [W / 2, H - 20],
    door: "gallery",
    state,
    ambient: [138, 116, 158],
    items: [
      item((s) => houses[+s.fire], 294, 252, [134, 58]),
      item(lantern, 382, 270, [10, 5]),
      item(near, 118, 330, [22, 10]),
      item(mid, 172, 200, [18, 8]),
      item(mid, 80, 226, [18, 8]),
      item(small, 218, 150, [14, 7]),
      item(small, 130, 142, [14, 7]),
      item(small, 44, 138, [14, 7]),
      item(mid, 470, 210, [18, 8]),
      item(near, 534, 318, [22, 10]),
      item(small, 410, 146, [14, 7]),
      item(small, 516, 142, [14, 7]),
      item(small, 566, 200, [14, 7]),
      item(mid, 446, 372, [18, 8]),
    ],
    people: [],
    lights: [
      lit(294, 214, 92, "255,206,140", 0.9),
      lit(294, 290, 84, "255,196,130", 0.75),
      lit(382, 238, 60, "255,214,150", 0.9),
    ],
    mood: (s) => [
      lit(470, 240, 260, moods[s.mood][0], 0.62),
      lit(110, 200, 240, moods[s.mood][1], 0.5),
    ],
    get smoke() {
      return state.fire
        ? [
            [317, 98],
            [319, 96],
          ]
        : [];
    },
    props: [
      {
        id: "lantern",
        x: 382,
        y: 276,
        reach: 26,
        mark: [382, 226],
        verb: "Change the light",
        act: (s) => (
          (s.mood = (s.mood + 1) % moods.length),
          ["light", moods[s.mood][2]]
        ),
      },
      {
        id: "fire",
        x: 294,
        y: 258,
        reach: 26,
        mark: [294, 188],
        verb: (s) => (s.fire ? "Put out the fire" : "Light the fireplace"),
        act: (s) => (
          (s.fire = !s.fire),
          [
            "match",
            s.fire
              ? "Now somebody lives here."
              : "And the house is empty again.",
          ]
        ),
      },
      ...[
        [118, 336],
        [534, 324],
        [446, 378],
      ].map(([x, y], i) => ({
        id: `tree-${i}`,
        x,
        y,
        reach: 24,
        verb: "Shake the tree",
        act: (s, town) => {
          town.burst(x, y - 60);
          s.shaken++;
          return [
            "paper",
            [
              "It’s clay. It still sheds.",
              "Every one of these is the same tree, turned.",
              "Stop shaking my trees.",
            ][(s.shaken - 1) % 3],
          ];
        },
      })),
    ],
  };
}

export const buildArt = () => ({
  witch: witchRoom(),
  corridor: corridor(),
  house: clayHouse(),
  bathroom: bathroom(),
  tidy: tidy(),
});
export { NOTE };
