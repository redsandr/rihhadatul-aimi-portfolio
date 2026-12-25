// The night cases that happen somewhere else: a house that is almost Sebas's,
// a field of dead monitors, and flat 302. Homages in mood, not in design:
// everything here is original.
import { Brush, RAMP, canvas, random, sprite } from "./brush.js";
import * as make from "./props.js";

const { wood, steel } = RAMP;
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
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const WAY = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// What is left over when the books don't balance. Too tall, made of receipts.
const remainder = (f) =>
  sprite(
    56,
    104,
    (b) => {
      const sway = f ? 1 : 0;
      b.spans(
        28,
        34,
        [
          8, 12, 15, 17, 18, 18, 17, 16, 16, 15, 15, 15, 15, 14, 14, 14, 14, 15,
          15, 16, 16, 16, 17, 17, 18, 18, 18, 19, 19, 20, 20, 20, 21, 21, 22,
          22,
        ],
        "#cfc6b4",
      );
      for (let i = 0; i < 12; i++) {
        const x = 17 + i * 2;
        const len = 26 + ((i * 11 + f * 3) % 15);
        b.r(x, 66, 2, len, i % 2 ? "#d9d1c0" : "#a99f8f").r(
          x,
          66 + len,
          1,
          2,
          "#8d8478",
        );
      }
      for (let y = 40; y < 92; y += 4)
        b.r(20 + ((y * 7) % 5), y, 6 + ((y * 3) % 7), 1, "#7a7168");
      for (const y of [48, 61, 77]) b.r(29, y, 6, 1, "#a8352a");
      // Arms that reach the floor
      for (const [x, d] of [
        [17, -1],
        [38, 1],
      ]) {
        b.line(x, 38, x + d * (6 + sway), 62, "#b9b0a0", 2).line(
          x + d * (6 + sway),
          62,
          x + d * 4,
          92,
          "#a99f8f",
          2,
        );
        for (let i = 0; i < 4; i++)
          b.r(x + d * 4 - 2 + i * 2, 92, 1, 7, "#8d8478");
      }
      b.r(26, 28, 5, 8, "#a99f8f");
      b.spans(
        28,
        6,
        [
          8, 12, 14, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 15, 14, 14, 13, 12,
          11, 10, 8, 6,
        ],
        "#e6dfd0",
      );
      b.r(20, 9, 1, 13, "#b9b0a0").r(35, 9, 1, 13, "#b9b0a0");
      // No face. Just a total, crossed out.
      b.r(23, 15, 10, 1, "#a8352a")
        .r(23, 18, 10, 1, "#a8352a")
        .line(22, 21, 34, 12, "#6b2430");
    },
    "#0c090d",
  );
const FIGURE = () => [remainder(0), remainder(1)];

function noise(g, w, h, amount, time) {
  if (amount <= 0) return;
  for (let i = 0; i < 26 * amount; i++) {
    const y = Math.floor(
      ((Math.sin(i * 91.7 + Math.floor(time * 14) * 3.1) + 1) / 2) * h,
    );
    g.globalAlpha = 0.05 + 0.13 * amount;
    g.fillStyle = i % 3 ? "#d9d1c0" : "#a8352a";
    g.fillRect(0, y, w, 1);
  }
  g.globalAlpha = 1;
}

// ------------------------------------------------------------- Inside Home
export const PAGES = [
  "The books balanced on Tuesday. On Wednesday there was a chair I don’t own.",
  "It only moves when I’m not looking. I’ve started sleeping with the lamp on.",
  "I counted the rooms again. There’s one more than there are doors.",
  "It isn’t angry. It’s owed. Page four of four. Run.",
];
const PAGE_AT = [
  [560, 158],
  [66, 292],
  [560, 288],
  [92, 404],
];
export function inside() {
  const W = 640;
  const H = 460;
  const b = new Brush(W, H);
  const rand = random(66);
  b.r(0, 0, W, H, "#0b090d").r(8, 14, W - 16, 86, "#4d4a44");
  for (let x = 8; x < W - 8; x += 12) b.r(x, 14, 4, 86, "#45423d");
  b.r(8, 94, W - 16, 6, "#2f2523");
  for (let j = 0; j * 12 < H - 116; j++) {
    b.r(
      8,
      100 + j * 12,
      W - 16,
      12,
      ["#4d3b36", "#523f39", "#483732"][j % 3],
    ).r(8, 100 + j * 12, W - 16, 1, "#352825");
    for (let x = (j * 37) % 60; x < W - 16; x += 60)
      b.r(8 + x, 100 + j * 12, 1, 12, "#352825");
  }
  // The same words as on the wall at home. More of them.
  for (let i = 0; i < 24; i++)
    b.text(
      "CEK LAGI.",
      56 + (i % 8) * 74 + ((i * 13) % 17),
      18 + Math.floor(i / 8) * 25 + ((i * 7) % 9),
      i % 3 ? 9 : 12,
      i % 5 ? "#8d8478" : "#8a2f28",
    );
  for (let i = 0; i < 26; i++) {
    const x = 12 + rand() * (W - 30);
    b.r(x, 14, 2, 20 + rand() * 60, "#2f2a2766");
  }
  // A long stain that stops at the bed
  for (let i = 0; i < 90; i++)
    b.ell(
      Math.round(60 + i * 5.4),
      Math.round(260 + Math.sin(i / 7) * 14),
      5,
      2,
      "#2c1a1a55",
    );
  b.r(0, 6, W, 9, wood[1])
    .r(0, H - 17, W, 17, wood[0])
    .r(0, 6, 8, H - 8, wood[0])
    .r(W - 8, 6, 8, H - 8, wood[0]);
  b.r(W - 130, H - 17, 44, 17, "#6b2430").r(W - 130, H - 17, 44, 2, "#a8352a");
  const wall = (w) =>
    sprite(w, 66, (s) => {
      s.r(0, 0, w, 10, "#6a655c")
        .r(0, 0, w, 1, "#8d877b")
        .r(0, 10, w, 56, "#45423d");
      for (let x = 0; x < w; x += 12) s.r(x, 10, 4, 50, "#3d3a35");
      s.r(0, 60, w, 6, "#2f2523");
      for (let i = 0; i < w / 26; i++)
        s.r(6 + i * 26, 18 + ((i * 17) % 20), 1, 14, "#8d8478").r(
          9 + i * 26,
          18 + ((i * 17) % 20),
          1,
          14,
          "#8d8478",
        );
    });
  const chair = make.chair();
  const upside = canvas(chair.width, chair.height);
  const u = upside.getContext("2d");
  u.scale(1, -1);
  u.drawImage(chair, 0, -chair.height);
  const figure = FIGURE();
  const home = { x: 86, y: 150 };
  const reset = (s) => Object.assign(s, { wx: 330, wy: 420, grace: 1.6 });
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [16, 108, W - 16, H - 18],
    exit: [W - 108, H - 22],
    door: "gallery",
    start: [86, 150],
    dark: true,
    torch: true,
    dust: "#d9d1c0",
    ambient: [58, 52, 62],
    state: { pages: [], wx: 330, wy: 420, caught: 0, awake: false, grace: 0 },
    people: [],
    items: [
      item(make.bed(), 36, 188, [58, 60]),
      item(make.ledgerDesk(), 250, 136, [102, 26]),
      item(make.bookshelf(4), 420, 120, [54, 16]),
      item(make.bookshelf(9), 600, 120, [54, 16]),
      item(wall(230), 131, 236, [230, 14]),
      item(wall(270), 489, 236, [270, 14]),
      item(wall(330), 330, 348, [330, 14]),
      item(wall(110), 71, 348, [110, 14]),
      item(chair, 330, 180, [18, 8]),
      item(chair, 356, 184, [18, 8]),
      item(upside, 210, 96, null),
      item(upside, 330, 88, null),
      item(upside, 520, 92, null),
      item(make.cabinet(steel, 2, 3), 470, 420, [32, 16]),
      item(make.cabinet(steel, 0, 6), 230, 432, [32, 16]),
      item(chair, 420, 290, [18, 8]),
      item(make.pot(3), 280, 282, [16, 8]),
    ],
    lights: [
      lit(66, 130, 90, "220,200,160", 0.7, 0.2),
      lit(PAGE_AT[0][0], 140, 60, "210,214,190", 0.5, 0.6),
      lit(330, 280, 70, "190,60,50", 0.35, 0.5),
      lit(W - 108, H - 30, 70, "220,70,50", 0.7, 0.3),
    ],
    begin(t, s) {
      Object.assign(s, { pages: [], awake: false });
      reset(s);
      t.muse([
        "This is my house. No, it’s the shape of my house.",
        "Something is standing at the end of the hall.",
      ]);
    },
    dread: 1,
    aim: (s) => {
      const next = PAGE_AT.findIndex((_, i) => !s.pages.includes(i));
      return next < 0 ? [W - 108, H - 22] : PAGE_AT[next];
    },
    exitOpen: (s) => s.pages.length === 4,
    shut: "Locked. It’s waiting for four pages.",
    leave(t) {
      t.on.flag("case-inside");
      t.on.flag("tape-inside");
    },
    tick(t, s, dt) {
      if (!s.awake) return;
      const w = { x: s.wx, y: s.wy };
      const d = dist(w, t.me);
      const [vx, vy] = WAY[t.me.face];
      const facing =
        ((w.x - t.me.x) * vx + (w.y - t.me.y) * vy) / (d || 1) > 0.4;
      const chase = s.pages.length === 4;
      s.seen = facing && d < 230 && !chase;
      s.fear = Math.max(0, 1 - d / 190);
      if ((s.grace -= dt) > 0) return;
      if (!s.seen) {
        const v = (chase ? 80 : 40 + s.pages.length * 9) * dt;
        s.wx += ((t.me.x - w.x) / (d || 1)) * v;
        s.wy += ((t.me.y - w.y) / (d || 1)) * v;
        s.walk = (s.walk || 0) + v;
        s.beat = (s.beat || 0) - dt;
        if (s.beat < 0) {
          s.beat = 0.35 + (1 - s.fear) * 0.9;
          t.on.sound("heart", s.fear);
        }
      }
      if (d < 15) {
        s.caught++;
        t.on.sound("static");
        s.grace = 9;
        t.wipe(() => {
          Object.assign(t.me, chase ? { x: 330, y: 280 } : home);
          reset(s);
          if (chase) Object.assign(s, { wx: 60, wy: 280 });
          t.snap();
          t.think(
            [
              "Awake. Same room. It let me go.",
              "It’s not trying to hurt me. It’s trying to be counted.",
              "Look at it. Keep looking at it.",
            ][(s.caught - 1) % 3],
          );
        });
      }
    },
    actors(s, time) {
      const img = figure[s.seen ? 0 : Math.floor((s.walk || 0) / 9) % 2];
      return [
        { img, x: Math.round(s.wx), y: Math.round(s.wy), z: s.wy, shade: 20 },
      ];
    },
    paint(g, ox, oy, t) {
      if (this.state.awake)
        noise(
          g,
          t.w,
          t.h,
          t.reduced ? 0 : (this.state.fear || 0) * 0.8,
          t.time,
        );
    },
    props: PAGE_AT.map(([x, y], i) => ({
      id: `page-${i}`,
      x,
      y,
      reach: 22,
      gone: (s) => s.pages.includes(i),
      verb: "Read the page",
      act: (s, t) => {
        s.pages.push(i);
        s.awake = true;
        const n = s.pages.length;
        if (n === 4) Object.assign(s, { grace: 1.4 });
        t.on.sound(n === 4 ? "static" : "paper");
        return ["low", PAGES[n - 1]];
      },
    })),
  };
}

// ------------------------------------------------------------ Digital Grave
const TRACKS = [
  [120, 440, "Footprints. Deep, too far apart. Tall, then. No hurry in them."],
  [236, 372, "Paper. A till receipt with no items on it. Only a total."],
  [
    352,
    420,
    "The grass is folded, not broken. It stood here for a long time, looking at the town.",
  ],
  [
    470,
    340,
    "Claw marks on a monitor. Four fingers. It was trying to turn it off.",
  ],
  [590, 402, "The trail stops. It doesn’t end. It’s behind me."],
];
const SWORD = [664, 300];
const WAVES = [4, 6, 8];
function tomb(seed) {
  return sprite(34, 44, (b) => {
    const tilt = seed % 3;
    b.r(6 + tilt, 40, 22, 3, "#231c22");
    b.r(4, 8, 27, 24, "#5d5560")
      .r(4, 8, 27, 2, "#7d7480")
      .r(4, 30, 27, 2, "#3b343f")
      .r(7, 11, 21, 16, "#161a22")
      .r(13, 32, 9, 6, "#4a434e")
      .r(8, 37, 18, 3, "#5d5560");
    if (seed % 4 === 0)
      b.r(9, 14, 10, 1, "#7da08a")
        .r(9, 17, 14, 1, "#4f6a5c")
        .r(9, 20, 7, 1, "#4f6a5c");
    else if (seed % 4 === 1) b.dither(8, 12, 19, 14, "#4a5560", 3);
    else if (seed % 4 === 2) b.text("404", 17, 13, 10, "#a8352a");
    else b.line(10, 13, 25, 24, "#3a4450").line(17, 11, 14, 26, "#3a4450");
    b.r(2 + seed * 3, 36, 5, 5, "#3a4438");
  });
}
const blade = (h) =>
  sprite(22, h, (b) => {
    b.r(8, 0, 5, 12, "#4a3b3a")
      .r(3, 12, 16, 4, steel[1])
      .r(3, 12, 16, 1, steel[3])
      .r(6, 16, 10, h - 20, steel[2])
      .r(6, 16, 3, h - 20, steel[4])
      .r(14, 16, 2, h - 20, steel[1]);
  });
const deadTree = (seed) =>
  sprite(84, 122, (b) => {
    const rand = random(seed);
    b.line(42, 120, 40, 60, "#2b2126", 7).line(40, 62, 44, 24, "#2b2126", 4);
    for (let i = 0; i < 9; i++) {
      const y = 28 + i * 6;
      const d = i % 2 ? 1 : -1;
      const len = 14 + rand() * 20;
      b.line(42, y + 12, 42 + d * len, y, "#2b2126", 2)
        .line(42 + d * len, y, 42 + d * (len + 7), y - 9, "#2b2126")
        .line(42 + d * len * 0.6, y + 5, 42 + d * len * 0.7, y - 8, "#2b2126");
    }
    b.line(39, 118, 38, 64, "#4a3a40");
  });
const shade = (f) =>
  sprite(
    30,
    44,
    (b) => {
      b.spans(
        15,
        4,
        [
          8, 12, 14, 16, 16, 16, 16, 15, 14, 13, 15, 18, 20, 20, 20, 20, 19, 19,
          18, 18, 18, 18, 17, 17, 17, 16, 16, 16,
        ],
        "#1a141c",
      );
      for (let i = 0; i < 7; i++)
        b.r(6 + i * 3, 31, 2, 5 + ((i * 5 + f * 4) % 8), "#1a141c");
      b.r(10, 10, 3, 2, "#e6dfd0")
        .r(17, 10, 3, 2, "#e6dfd0")
        .r(11, 15, 8, 1, "#a8352a");
      b.r(4, 18 + f, 3, 12, "#1a141c").r(24, 19 - f, 3, 12, "#1a141c");
    },
    "#6b2430",
  );

export function grave() {
  const W = 800;
  const H = 540;
  const b = new Brush(W, H);
  const rand = random(88);
  for (let y = 0; y < 120; y++) {
    const k = y / 120;
    b.r(
      0,
      y,
      W,
      1,
      `rgb(${Math.round(24 + k * 84)},${Math.round(12 + k * 22)},${Math.round(24 + k * 26)})`,
    );
  }
  // Eclipse
  b.ell(560, 46, 34, 34, "#7d1f1c")
    .ell(560, 46, 30, 30, "#d9603a")
    .ell(560, 46, 27, 27, "#120c12");
  for (let x = 0; x < W; x += 1) {
    const h = 14 + Math.sin(x / 47) * 8 + Math.sin(x / 13) * 3;
    b.r(x, 120 - h, 1, h, "#1d1319");
  }
  b.r(0, 120, W, H - 120, "#3b2f35");
  for (let i = 0; i < 5200; i++)
    b.r(
      rand() * W,
      120 + rand() * (H - 120),
      1 + rand() * 3,
      1,
      ["#46383d", "#32272d", "#4f4043", "#2b2127"][Math.floor(rand() * 4)],
    );
  for (let i = 0; i < 620; i++) {
    const [x, y] = [rand() * W, 126 + rand() * (H - 130)];
    b.line(
      x,
      y,
      x + rand() * 4 - 2,
      y - 4 - rand() * 5,
      rand() > 0.3 ? "#5a4a42" : "#6e4038",
    );
  }
  for (let i = 0; i < 5; i++) {
    const [x, y] = TRACKS[i];
    for (let k = 0; k < 4; k++)
      b.ell(
        Math.round(x - 40 + k * 24),
        Math.round(y + 10 + (k % 2) * 9),
        4,
        2,
        "#1f171c",
      );
  }
  const tombs = [];
  for (let i = 0; i < 26; i++) {
    const x = 60 + ((i * 149) % 690);
    const y = 158 + ((i * 97) % 350);
    if (Math.abs(x - SWORD[0]) < 60 && Math.abs(y - SWORD[1]) < 60) continue;
    if (TRACKS.some(([a, c]) => Math.abs(x - a) < 44 && Math.abs(y - c) < 34))
      continue;
    if (y > 200 && y < 470 && x > 260 && x < 540 && i % 2) continue;
    tombs.push(
      item(
        i % 5 === 3 ? blade(50) : tomb(i),
        x,
        y,
        i % 5 === 3 ? [8, 4] : [26, 7],
      ),
    );
  }
  const figure = FIGURE();
  const wisps = [shade(0), shade(1)];
  const slab = blade(84);
  const spawn = (s, t) => {
    const n = WAVES[s.wave];
    s.foes = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + s.wave;
      return {
        x: Math.max(
          30,
          Math.min(W - 30, t.me.x + Math.cos(a) * (150 + (i % 3) * 34)),
        ),
        y: Math.max(
          136,
          Math.min(H - 24, t.me.y + Math.sin(a) * (120 + (i % 2) * 30)),
        ),
        v: 34 + s.wave * 5 + (i % 3) * 5,
        hp: 1,
        off: i,
      };
    });
  };
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [24, 134, W - 24, H - 20],
    start: [60, 470],
    door: "home",
    dread: 0.8,
    dark: true,
    ambient: [104, 72, 82],
    dust: "#d9603a",
    state: {
      phase: "track",
      at: 0,
      hp: 5,
      foes: [],
      wave: 0,
      swing: 0,
      hurt: 0,
      boss: null,
    },
    people: [],
    items: [
      ...tombs,
      item(deadTree(3), 180, 210, [10, 6]),
      item(deadTree(8), 430, 180, [10, 6]),
      item(deadTree(5), 740, 420, [10, 6]),
      item(deadTree(11), 40, 330, [10, 6]),
      item(
        (s) => (s.phase === "track" ? slab : null),
        SWORD[0],
        SWORD[1],
        null,
      ),
    ],
    lights: [
      lit(560, 60, 190, "220,90,60", 0.7),
      lit(SWORD[0], SWORD[1] - 20, 90, "240,190,150", 0.6),
      lit(200, 300, 150, "170,80,80", 0.35),
      lit(420, 440, 150, "170,80,80", 0.35),
    ],
    begin(t, s) {
      Object.assign(s, {
        phase: "track",
        at: 0,
        hp: 5,
        foes: [],
        wave: 0,
        swing: 0,
        hurt: 0,
        boss: null,
        over: 0,
      });
      t.muse([
        "The box opened into a field.",
        "Every screen I ever left on. Follow the tracks.",
      ]);
      s.ciri = t.flags.has("case-ciri") ? { x: 90, y: 470, clock: 3 } : null;
    },
    aim: (s) =>
      s.phase === "track"
        ? s.at < TRACKS.length
          ? TRACKS[s.at]
          : SWORD
        : null,
    action: (s) => (s.phase === "fight" || s.phase === "boss" ? "Swing" : null),
    act(t, s) {
      if (s.swing > 0.05) return;
      s.swing = 0.34;
      s.landed = false;
      t.on.sound("swing");
    },
    tick(t, s, dt) {
      s.swing = Math.max(0, s.swing - dt);
      s.hurt = Math.max(0, s.hurt - dt);
      if (s.phase !== "fight" && s.phase !== "boss") return;
      const { me } = t;
      // Ciri keeps her promise: every few seconds she blinks to one of them.
      if (s.ciri && (s.ciri.clock -= dt) < 0) {
        s.ciri.clock = 3.4;
        const prey = s.boss || s.foes[0];
        if (prey) {
          t.burst(s.ciri.x, s.ciri.y - 24, "#8ff0b0");
          Object.assign(s.ciri, { x: prey.x + 20, y: prey.y + 2 });
          t.burst(s.ciri.x, s.ciri.y - 24, "#8ff0b0");
          t.on.sound("swing");
          if (s.boss) s.boss.hp--;
          else s.foes.shift();
        }
      }
      const [vx, vy] = WAY[me.face];
      const hits = (f, reach) => {
        const d = dist(f, me);
        return (
          d < reach &&
          ((f.x - me.x) * vx + (f.y - me.y) * vy) / (d || 1) > -0.15
        );
      };
      const wound = () => {
        if (s.hurt > 0) return;
        s.hp--;
        s.hurt = 1.1;
        t.on.sound("bad");
        if (s.hp > 0) return;
        t.on.sound("static");
        t.wipe(() => {
          s.hp = 5;
          Object.assign(me, t.free(SWORD[0] - 60, SWORD[1] + 30));
          t.snap();
          if (s.phase === "boss") s.boss = { x: 420, y: 200, hp: 8, clock: 2 };
          else spawn(s, t);
          t.think("Again. I’ve failed worse builds than this.");
        });
      };
      if (s.swing > 0 && s.swing < 0.26 && !s.landed) {
        const dead = s.foes.filter((f) => hits(f, 54));
        if (dead.length) {
          s.landed = true;
          for (const f of dead) t.burst(f.x, f.y - 20, "#a8352a");
          s.foes = s.foes.filter((f) => !dead.includes(f));
          t.on.sound("hit");
        }
        if (s.boss && hits(s.boss, 60)) {
          s.landed = true;
          s.boss.hp--;
          s.boss.reel = 0.5;
          t.burst(s.boss.x, s.boss.y - 46, "#d9d1c0");
          t.on.sound("hit");
        }
      }
      for (const f of s.foes) {
        const d = dist(f, me) || 1;
        const wob = Math.sin(t.time * 2 + f.off) * 0.5;
        f.x += ((me.x - f.x) / d + wob * ((me.y - f.y) / d)) * f.v * dt;
        f.y += ((me.y - f.y) / d - wob * ((me.x - f.x) / d)) * f.v * dt;
        if (d < 14) wound();
      }
      if (s.phase === "fight" && !s.foes.length) {
        s.wave++;
        if (s.wave < WAVES.length) {
          t.think(
            [
              "More of them. Smaller than the first ones, and faster.",
              "One more line and it adds up.",
            ][s.wave - 1],
          );
          spawn(s, t);
        } else {
          s.phase = "boss";
          s.hp = Math.min(5, s.hp + 2);
          s.boss = { x: 420, y: 190, hp: 8, clock: 2.4 };
          t.think("There you are. The difference.");
          t.on.sound("low");
        }
      }
      const { boss } = s;
      if (!boss) return;
      boss.reel = Math.max(0, (boss.reel || 0) - dt);
      const d = dist(boss, me) || 1;
      if (boss.hp <= 0) {
        s.phase = "won";
        s.boss = null;
        for (let i = 0; i < 4; i++)
          t.burst(boss.x, boss.y - 20 - i * 18, "#e6dfd0");
        t.on.sound("light");
        t.on.flag("case-grave");
        t.on.flag("tape-grave");
        t.think("Difference: Rp0. It folded itself up like paper.");
        return;
      }
      boss.clock -= dt;
      if (boss.clock < 0) {
        if (boss.dash) {
          boss.dash = null;
          boss.clock = 1.7;
        } else if (boss.wind) {
          boss.dash = boss.wind;
          boss.wind = null;
          boss.clock = 0.5;
          t.on.sound("swing");
        } else {
          boss.wind = [(me.x - boss.x) / d, (me.y - boss.y) / d];
          boss.clock = 0.75;
          t.on.sound("low");
        }
      }
      if (boss.dash) {
        boss.x = Math.max(
          30,
          Math.min(W - 30, boss.x + boss.dash[0] * 330 * dt),
        );
        boss.y = Math.max(
          150,
          Math.min(H - 24, boss.y + boss.dash[1] * 330 * dt),
        );
      } else if (!boss.wind && !boss.reel) {
        boss.x += ((me.x - boss.x) / d) * 36 * dt;
        boss.y += ((me.y - boss.y) / d) * 36 * dt;
      }
      if (d < 18) wound();
    },
    actors(s, time, t) {
      const list = s.foes.map((f) => ({
        img: wisps[Math.floor(time * 4 + f.off) % 2],
        x: f.x,
        y: f.y,
        z: f.y,
        shade: 16,
      }));
      if (s.ciri && s.phase !== "won")
        list.push({
          img: t.guest("ciri").left[0],
          x: s.ciri.x,
          y: s.ciri.y,
          z: s.ciri.y,
          shade: 18,
        });
      if (s.boss)
        list.push({
          img: figure[Math.floor(time * 3) % 2],
          x: s.boss.x + (s.boss.reel ? Math.round(Math.sin(time * 60)) * 2 : 0),
          y: s.boss.y,
          z: s.boss.y,
          shade: 24,
        });
      return list;
    },
    paint(g, ox, oy, t) {
      const s = this.state;
      const { me } = t;
      if (s.boss?.wind) {
        g.fillStyle = "#d9603a";
        for (let i = 2; i < 22; i++) {
          g.globalAlpha = 0.5;
          g.fillRect(
            Math.round(s.boss.x + s.boss.wind[0] * i * 8 - ox) - 1,
            Math.round(s.boss.y + s.boss.wind[1] * i * 8 - oy) - 1,
            3,
            2,
          );
        }
        g.globalAlpha = 1;
      }
      if (s.phase === "track") return;
      // The slab: on his back when idle, a wide arc when it swings.
      const base = {
        right: 0,
        down: Math.PI / 2,
        left: Math.PI,
        up: -Math.PI / 2,
      }[me.face];
      const flip = me.face === "left" ? -1 : 1;
      const k = 1 - s.swing / 0.34;
      const a = s.swing > 0 ? base + flip * (-1.5 + k * 3) : base + flip * 2.35;
      const [cx, cy] = [me.x - ox, me.y - 24 - oy];
      if (s.swing > 0)
        for (let i = 0; i < 16; i++) {
          const q = base + flip * (-1.5 + k * 3 * (i / 16));
          g.globalAlpha = (i / 16) * 0.6;
          g.fillStyle = "#f2e4c4";
          for (const r of [36, 42, 47])
            g.fillRect(
              Math.round(cx + Math.cos(q) * r),
              Math.round(cy + Math.sin(q) * r * 0.8),
              3,
              3,
            );
        }
      g.globalAlpha = 1;
      const from = s.swing > 0 ? 9 : -14;
      for (let r = from; r < from + 40; r++) {
        const x = Math.round(cx + Math.cos(a) * r);
        const y = Math.round(cy + Math.sin(a) * r * (s.swing > 0 ? 0.85 : 1));
        const grip = r < from + 8;
        g.fillStyle = grip ? "#4a3b3a" : "#1a141c";
        g.fillRect(x - 3, y - 3, grip ? 4 : 7, grip ? 4 : 7);
      }
      for (let r = from + 8; r < from + 39; r++) {
        const x = Math.round(cx + Math.cos(a) * r);
        const y = Math.round(cy + Math.sin(a) * r * (s.swing > 0 ? 0.85 : 1));
        g.fillStyle = "#8b91a0";
        g.fillRect(x - 2, y - 2, 5, 5);
        g.fillStyle = "#c4cad0";
        g.fillRect(x - 2, y - 2, 2, 2);
      }
    },
    over(g, t) {
      const s = this.state;
      if (s.phase !== "fight" && s.phase !== "boss") return;
      for (let i = 0; i < 5; i++) {
        const x = 12 + i * 13;
        const y = t.h - 22;
        g.fillStyle = "#120c12";
        g.fillRect(x - 1, y - 1, 11, 10);
        g.fillStyle = i < s.hp ? "#bd4a3c" : "#45323a";
        for (const [dx, dy, w, h] of [
          [0, 1, 4, 3],
          [5, 1, 4, 3],
          [1, 0, 2, 1],
          [6, 0, 2, 1],
          [0, 3, 9, 1],
          [1, 4, 7, 1],
          [2, 5, 5, 1],
          [3, 6, 3, 1],
          [4, 7, 1, 1],
        ])
          g.fillRect(x + dx, y + dy, w, h);
      }
      if (s.boss) {
        const w = 120;
        const x = Math.round(t.w / 2 - w / 2);
        g.fillStyle = "#120c12";
        g.fillRect(x - 2, 34, w + 4, 8);
        g.fillStyle = "#e6dfd0";
        g.fillRect(x, 36, Math.round((w * s.boss.hp) / 8), 4);
      }
      if (s.hurt > 0.8) {
        g.globalAlpha = 0.3;
        g.fillStyle = "#a8352a";
        g.fillRect(0, 0, t.w, t.h);
        g.globalAlpha = 1;
      }
    },
    props: [
      ...TRACKS.map(([x, y, text], i) => ({
        id: `track-${i}`,
        x,
        y,
        reach: 34,
        gone: (s) => s.phase !== "track" || s.at !== i,
        verb: "Look closer",
        act: (s) => (s.at++, ["low", text]),
      })),
      {
        id: "slab",
        x: SWORD[0],
        y: SWORD[1] + 12,
        reach: 34,
        mark: [SWORD[0], SWORD[1] - 84],
        gone: (s) => s.phase !== "track" || s.at < TRACKS.length,
        verb: "Pull out the slab of iron",
        act: (s, t) => {
          s.phase = "fight";
          s.wave = 0;
          s.hp = 5;
          spawn(s, t);
          return ["stamp", "Too big, too thick, too heavy. It’ll do."];
        },
      },
      {
        id: "out",
        x: 420,
        y: 300,
        reach: 60,
        mark: [420, 250],
        gone: (s) => s.phase !== "won",
        verb: "Go home",
        act: (s, t) => (t.visit("home"), ["creak", ""]),
      },
    ],
  };
}

// ---------------------------------------------------------------- Flat 302
export function flat() {
  const W = 440;
  const H = 300;
  const b = new Brush(W, H);
  const rand = random(302);
  b.r(0, 0, W, H, "#0e0b10").r(8, 14, W - 16, 88, "#5d5a50");
  for (let i = 0; i < 40; i++)
    b.r(
      10 + rand() * (W - 30),
      16 + rand() * 70,
      8 + rand() * 22,
      6 + rand() * 12,
      rand() > 0.5 ? "#575448" : "#646155",
    );
  b.r(8, 96, W - 16, 6, "#3a332f");
  for (let y = 0; y * 14 < H - 118; y++)
    for (let x = 0; x * 14 < W - 16; x++)
      b.r(
        8 + x * 14,
        102 + y * 14,
        14,
        14,
        (x + y) % 2 ? "#57504a" : "#625a52",
      ).r(8 + x * 14, 102 + y * 14, 14, 1, "#4a433e");
  // Boarded window, with light in the cracks
  b.r(60, 26, 84, 50, "#1c1a1c").r(64, 30, 76, 42, "#c9b26a");
  for (const [y, k] of [
    [28, 0],
    [40, 2],
    [52, -2],
    [64, 1],
  ])
    b.line(58, y + 4, 146, y + 4 + k, wood[2], 9).line(
      58,
      y,
      146,
      y + k,
      wood[3],
    );
  // Tally marks
  for (let i = 0; i < 9; i++) {
    const x = 226 + (i % 5) * 20;
    const y = 30 + Math.floor(i / 5) * 18;
    for (let k = 0; k < 4; k++) b.r(x + k * 3, y, 1, 11, "#2b2620");
    b.line(x - 2, y + 9, x + 11, y + 2, "#2b2620");
  }
  b.r(350, 22, 40, 76, "#4a3b36")
    .r(353, 25, 34, 73, "#6d5648")
    .r(380, 62, 3, 4, "#c4a05a");
  for (const [x0, y0, x1, y1] of [
    [344, 30, 396, 60],
    [344, 62, 396, 38],
    [344, 76, 396, 84],
  ])
    b.line(x0, y0, x1, y1, "#d8b13a", 5).line(
      x0,
      y0 + 2,
      x1,
      y1 + 2,
      "#8d6f1f",
    );
  b.r(0, 6, W, 9, "#2f2a2a")
    .r(0, H - 17, W, 17, "#2f2a2a")
    .r(0, 6, 8, H, "#2f2a2a")
    .r(W - 8, 6, 8, H, "#2f2a2a")
    .r(W / 2 - 20, H - 17, 40, 17, "#3d3040");
  const stove = make.stove();
  const pot = sprite(34, 26, (s) => {
    s.r(4, 8, 26, 15, steel[2])
      .r(4, 8, 26, 2, steel[4])
      .r(1, 11, 4, 3, steel[1])
      .r(29, 11, 4, 3, steel[1])
      .ell(17, 7, 13, 3, steel[3])
      .r(15, 2, 4, 3, "#2b2029");
  });
  const mattress = sprite(84, 44, (s) => {
    s.r(2, 6, 80, 34, "#a99f8f")
      .r(2, 6, 80, 3, "#cbc2b2")
      .r(2, 36, 80, 4, "#7a7168")
      .r(6, 10, 22, 16, "#d9d1c0")
      .r(34, 12, 46, 26, "#6b5560")
      .r(34, 12, 46, 3, "#87707a");
  });
  const plates = sprite(66, 34, (s) => {
    s.ell(33, 14, 30, 9, "#5a4334")
      .ell(33, 12, 30, 9, "#785a45")
      .r(12, 22, 4, 10, "#3f2e26")
      .r(50, 22, 4, 10, "#3f2e26");
    for (const x of [16, 33, 50])
      s.ell(x, 12, 6, 3, "#e6dfd0").ell(x, 12, 4, 2, "#b9b0a0");
  });
  const tv = (on) =>
    sprite(44, 42, (s) => {
      s.r(4, 26, 36, 13, "#4a3b36")
        .r(4, 26, 36, 2, "#6d5648")
        .r(6, 4, 32, 23, "#322b30")
        .r(9, 7, 22, 16, on ? "#aab4ba" : "#14161b")
        .r(33, 9, 3, 3, "#8d8478");
      if (on) s.dither(9, 7, 22, 16, "#3b444b", 3).r(9, 13, 22, 2, "#d6dcd8");
    });
  const tvs = [tv(false), tv(true)];
  const has = (t, id) => t.flags.has(`flat-${id}`);
  const find = (id, x, y, mark, verb, text, sound = "paper") => ({
    id,
    x,
    y,
    reach: 26,
    mark,
    gone: (s, t) => has(t, id) || !has(t, "met"),
    verb,
    act: (s, t) => (t.on.flag(`flat-${id}`), [sound, text]),
  });
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [16, 110, W - 16, H - 18],
    exit: [W / 2, H - 22],
    door: "street",
    dark: true,
    dread: 0.4,
    ambient: [108, 98, 104],
    state: { power: false },
    people: [
      {
        id: "andrew",
        x: 176,
        y: 158,
        face: "down",
        when: (t) => !t.flags.has("case-flat"),
      },
      {
        id: "ashley",
        x: 236,
        y: 158,
        face: "down",
        when: (t) => !t.flags.has("case-flat"),
      },
    ],
    items: [
      item((s) => tvs[s.power ? 1 : 0], 44, 132, [38, 14]),
      item(stove, 300, 122, [48, 18]),
      item(pot, 300, 96, null, { above: 30 }),
      item(mattress, 66, 232, [78, 22]),
      item(plates, 330, 214, [58, 14]),
      item(make.bookshelf(5, 44, 70), 404, 250, [42, 14]),
      item(make.crate(["#d9d1c0", "#a99f8f"]), 148, 252, [24, 12]),
      item(make.chair(), 288, 220, [16, 8]),
      item(make.chair(), 374, 220, [16, 8]),
    ],
    lights: [
      lit(102, 50, 60, "240,206,120", 0.7),
      lit(102, 130, 80, "240,206,120", 0.35),
      lit(206, 140, 90, "255,190,120", 0.7, 0.12),
      lit(300, 90, 60, "255,140,70", 0.6, 0.2),
      lit(44, 110, 80, "170,196,210", 0.8, 0.5, "power"),
      lit(330, 190, 90, "255,214,150", 0.8, 0.05, "power"),
    ],
    begin(t) {
      t.muse([
        t.flags.has("case-flat")
          ? "Empty. The tape was cut from the inside. There’s a third plate, washed."
          : "Two people. The door behind me was taped from the outside.",
      ]);
    },
    props: [
      find(
        "fuse",
        404,
        264,
        [404, 176],
        "Search the shelf",
        "A fuse, inside a tin of buttons.",
      ),
      find(
        "salt",
        148,
        264,
        [148, 222],
        "Look in the crate",
        "Salt. And eleven empty noodle packets.",
      ),
      find(
        "opener",
        66,
        246,
        [66, 186],
        "Check under the mattress",
        "A tin opener. Under a pillow. I have questions.",
        "tap",
      ),
      {
        id: "pot",
        x: 300,
        y: 134,
        reach: 24,
        mark: [300, 66],
        verb: "Lift the lid",
        act: (s, t) => {
          if (!t.flags.has("flat-fed"))
            return [
              "bad",
              has(t, "met")
                ? "They both said no at the same time."
                : "Somebody says: “Don’t.”",
            ];
          return ["bite", "Instant noodles. That’s all it ever was."];
        },
      },
      {
        id: "plates",
        x: 330,
        y: 228,
        reach: 24,
        mark: [330, 176],
        verb: "Count the plates",
        act: (s, t) => [
          "land",
          t.flags.has("case-flat")
            ? "Three plates. The third one has my name on it."
            : "Three plates. Two people.",
        ],
      },
    ],
  };
}
