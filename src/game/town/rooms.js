// Two more renders to walk into. Bathroom comes from a horror game Sebas
// finished in 2014, modeled on his junior high school. Tidy Room is for resting.
import { Brush, RAMP, random, sprite } from "./brush.js";
import { gild } from "./frame.js";

const { wood, steel, cream, red } = RAMP;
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

// ---------------------------------------------------------------- Bathroom
const MIRRORS = [48, 92, 136, 180];
const STALLS = [250, 292, 334, 376, 418];
const LOCKED = 3;
export const SHOTS = [
  {
    id: "mirror",
    x: 92,
    y: 138,
    text: "One of me in the mirror. Two of me on the phone.",
  },
  {
    id: "tap",
    x: 180,
    y: 138,
    text: "Handprints, all around the tap. Small ones.",
  },
  {
    id: "shoes",
    x: 334,
    y: 142,
    text: "School shoes under the door. Nobody in them.",
  },
  { id: "bin", x: 214, y: 236, text: "The bin is looking back." },
];

function stallDoor(ajar) {
  return sprite(38, 74, (b) => {
    const w = ajar ? 14 : 34;
    b.r(2, 2, w, 64, "#5d6a63")
      .r(2, 2, w, 1, "#8a9a90")
      .r(2, 2, 1, 64, "#77867d");
    const rand = random(ajar ? 5 : 9);
    for (let i = 0; i < 90; i++)
      b.r(
        3 + rand() * (w - 3),
        4 + rand() * 60,
        1 + rand() * 3,
        1 + rand() * 2,
        ["#6e4a2e", "#4b3a2c", "#7f5a38", "#4c5852"][Math.floor(rand() * 4)],
      );
    b.r(2, 58, w, 8, "#5a3f2b");
    if (!ajar) b.r(28, 32, 4, 3, steel[4]).r(27, 38, 6, 2, "#96332f");
  });
}
function basin() {
  return sprite(40, 34, (b) => {
    b.r(2, 6, 36, 12, "#c8bd8c")
      .r(2, 6, 36, 2, "#e6dcae")
      .r(5, 9, 30, 6, "#8f8659")
      .r(2, 17, 36, 3, "#9c9263");
    b.r(18, 1, 4, 8, steel[3])
      .r(16, 1, 8, 2, steel[4])
      .r(18, 8, 2, 2, steel[1]);
    b.r(18, 20, 4, 8, "#a59b6c")
      .r(18, 26, 10, 3, "#a59b6c")
      .r(26, 20, 3, 8, "#8f8659");
    b.r(6, 12, 3, 5, "#7a6238").r(30, 14, 4, 5, "#7a6238");
  });
}
const bin = () =>
  sprite(34, 24, (b) => {
    b.ell(8, 13, 6, 9, "#3c3a38")
      .r(8, 4, 20, 18, "#4b4845")
      .r(8, 4, 20, 2, "#6a6662")
      .r(8, 19, 20, 3, "#322f2f")
      .ell(8, 13, 4, 7, "#171418");
    for (const x of [14, 20, 25]) b.r(x, 4, 1, 18, "#3a3735");
  });

function onWall(s, g, ox, oy, t) {
  // The reflection arrives half a second late.
  const [, x, y, face] = s.trail[0] || [0, t.me.x, t.me.y, t.me.face];
  if (y < 190)
    for (const m of MIRRORS) {
      if (Math.abs(m - x) > 26) continue;
      g.save();
      g.beginPath();
      g.rect(m - 13 - ox, 48 - oy, 26, 40);
      g.clip();
      g.globalAlpha = 0.72;
      const sheet = t.me.sheet;
      const odd = s.wrong > t.time;
      const f = odd ? "down" : { up: "down", down: "up" }[face] || face;
      const rise = Math.round((y - 132) * 0.3);
      g.drawImage(sheet[f][0], Math.round(x - sheet[f][0].width / 2 - ox), 114 - sheet[f][0].height + rise - oy);
      if ((t.lens && t.flags.has("phone")) && m === 92)
        g.drawImage(sheet.down[0], Math.round(x + 17 - sheet.down[0].width / 2 - ox), 110 - sheet.down[0].height + rise - oy);
      g.restore();
    }
  MIRRORS.forEach((m, i) => {
    if (!s.taps[i]) return;
    g.fillStyle = ["#8fa0a8", "#8a5a34", "#7d1f1c", "#1a1416"][
      Math.min(3, s.taps[i] - 1)
    ];
    g.fillRect(m - 1 - ox, 106 - oy, 2, 7 + (Math.floor(t.time * 10) % 2));
  });
  if (!(t.lens && t.flags.has("phone"))) return;
  const got = (id) => t.flags.has(`shot-${id}`);
  g.globalAlpha = got("tap") ? 0.35 : 0.9;
  g.fillStyle = "#6b1712";
  for (const [hx, hy] of [
    [166, 100],
    [190, 96],
    [174, 92],
    [196, 108],
  ])
    for (const [dx, dy, w, h] of [
      [0, 3, 6, 5],
      [0, 0, 1, 3],
      [2, -1, 1, 4],
      [4, 0, 1, 3],
      [6, 3, 2, 1],
    ])
      g.fillRect(hx + dx - ox, hy + dy - oy, w, h);
  g.globalAlpha = got("shoes") ? 0.35 : 1;
  g.fillStyle = "#0a090b";
  g.fillRect(325 - ox, 124 - oy, 7, 4);
  g.fillRect(336 - ox, 124 - oy, 7, 4);
  g.fillStyle = "#e8e4d8";
  g.fillRect(326 - ox, 121 - oy, 5, 3);
  g.fillRect(337 - ox, 121 - oy, 5, 3);
}
function inBin(g, ox, oy, t) {
  g.globalAlpha = t.flags.has("shot-bin") ? 0.35 : 1;
  g.fillStyle = Math.sin(t.time * 1.1) > 0.96 ? "#171418" : "#f0ecd2";
  g.fillRect(203 - ox, 193 - oy, 2, 2);
  g.fillRect(208 - ox, 193 - oy, 2, 2);
}
// The clock shows the visitor's real time.
function hands(g, ox, oy) {
  const now = new Date();
  const hand = (turn, len, color) => {
    g.fillStyle = color;
    for (let i = 1; i <= len; i++)
      g.fillRect(
        Math.round(40 + Math.sin(turn * Math.PI * 2) * i - ox),
        Math.round(53 - Math.cos(turn * Math.PI * 2) * i - oy),
        1,
        1,
      );
  };
  const m = now.getMinutes() / 60;
  hand(((now.getHours() % 12) + m) / 12, 5, "#f2e4c4");
  hand(m, 8, "#f2e4c4");
  hand(now.getSeconds() / 60, 8, "#d2566a");
}

export function bathroom() {
  const W = 460;
  const H = 300;
  const b = new Brush(W, H);
  const rand = random(14);
  b.r(0, 0, W, H, "#0e0c0d");
  // Tiles, stained from the top down
  b.r(10, 10, W - 20, 116, "#34321f");
  for (let y = 0; y < 12; y++)
    for (let x = 0; x < 44; x++)
      b.r(
        10 + x * 10,
        10 + y * 10,
        9,
        9,
        ["#8b8759", "#96925f", "#827d50", "#9b9766"][Math.floor(rand() * 4)],
      );
  for (let i = 0; i < 70; i++) {
    const x = 12 + rand() * (W - 26);
    const y = 10 + rand() * 60;
    const h = 14 + rand() * 60;
    b.r(
      x,
      y,
      1 + rand() * 2,
      Math.min(h, 124 - y),
      rand() > 0.5 ? "#5c4a2766" : "#3f3b2466",
    );
  }
  b.r(10, 118, W - 20, 8, "#3d3a27").r(10, 118, W - 20, 1, "#6d6a48");
  // Floor, brown checks
  for (let y = 0; y < 17; y++)
    for (let x = 0; x < 44; x++)
      b.r(
        10 + x * 10,
        126 + y * 10,
        9,
        9,
        (x + y) % 2
          ? ["#5d4631", "#664c35"][Math.floor(rand() * 2)]
          : ["#7a603f", "#846946", "#6f573a"][Math.floor(rand() * 3)],
      );
  b.r(10, 126, W - 20, 160, "#1c161222").r(10, 126, W - 20, 6, "#0e0c0d77");
  for (let i = 0; i < 9; i++)
    b.ell(
      30 + Math.round(rand() * 400),
      150 + Math.round(rand() * 120),
      10 + Math.round(rand() * 22),
      3 + Math.round(rand() * 5),
      "#2c211933",
    );
  b.ell(230, 210, 7, 4, "#1c1612")
    .ell(230, 210, 5, 3, "#4b463d")
    .dither(225, 208, 10, 5, "#1c1612");
  // High windows with grey light in them
  for (const x of [36, 98, 160]) {
    b.r(x - 2, 14, 40, 22, "#2b2919")
      .r(x, 16, 36, 18, "#c9c98c")
      .r(x, 16, 36, 7, "#e4e3ae");
    for (let i = 0; i < 4; i++) b.r(x + 8 + i * 8, 16, 1, 18, "#5e5c3a");
    b.r(x, 25, 36, 1, "#5e5c3a");
  }
  for (const x of MIRRORS)
    b.r(x - 15, 46, 30, 44, "#3b3a30")
      .r(x - 13, 48, 26, 40, "#59625c")
      .line(x - 10, 60, x + 2, 48, "#8a958d", 2)
      .line(x - 4, 66, x + 10, 50, "#717c75");
  // Writing, scratched where a cleaner would not look
  b.text("DON'T", 214, 52, 10, "#2f2a1c")
    .text("LOOK", 214, 62, 10, "#2f2a1c")
    .text("BACK", 214, 72, 10, "#2f2a1c");
  // Stalls: what is behind the doors
  for (const x of STALLS) {
    b.r(x - 20, 40, 40, 88, "#1b1a16").r(x - 17, 44, 34, 82, "#26241c");
    b.ell(x, 112, 9, 5, "#a59b6c")
      .ell(x, 111, 6, 3, "#2a271c")
      .r(x - 8, 92, 16, 14, "#8f8659")
      .r(x - 8, 92, 16, 2, "#b3a978");
    b.r(x - 22, 38, 4, 92, "#4a554f").r(x - 22, 38, 1, 92, "#74837a");
  }
  b.r(436, 38, 4, 92, "#4a554f");
  b.text("3 3 4 5", STALLS[0], 62, 9, "#8f8659");
  gild(b, W, H);
  const closed = stallDoor(false);
  const open = stallDoor(true);
  const cam = (t) => t.lens && t.flags.has("phone");
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [18, 132, W - 18, H - 18],
    exit: [W / 2, H - 22],
    door: "gallery",
    dark: true,
    dust: "#c9c98c",
    ambient: [96, 98, 80],
    state: { stall: [0, 0, 0, 0, 0], taps: [0, 0, 0, 0], seen: 0, trail: [] },
    people: [],
    items: [
      ...MIRRORS.map((x) => item(basin(), x, 130, null)),
      ...STALLS.map((x, i) =>
        item((s) => (s.stall[i] ? open : closed), x - 1, 130, null),
      ),
      item(bin(), 214, 206, [30, 12]),
    ],
    lights: [
      ...[54, 116, 178].map((x) => lit(x, 26, 56, "210,214,150", 0.8)),
      ...[70, 130, 190].map((x) => lit(x, 150, 66, "190,196,140", 0.42)),
      lit(334, 66, 90, "200,206,150", 0.6, 0.55),
      lit(334, 170, 90, "180,186,140", 0.4, 0.55),
    ],
    begin(t) {
      const { flags } = t;
      if (SHOTS.every((q) => flags.has(`shot-${q.id}`)))
        this.state.stall[LOCKED] = 1;
      if (!flags.has("saw-bathroom")) {
        t.on.flag("saw-bathroom");
        t.muse([
          "I know this room. I built it in 2014.",
          "My junior high school. I kept going back to photograph it and study it.",
        ]);
      }
    },
    tick(t, s, dt) {
      s.trail.push([t.time, t.me.x, t.me.y, t.me.face]);
      while (s.trail.length > 2 && t.time - s.trail[0][0] > 0.55)
        s.trail.shift();
      s.drip = (s.drip || 2) - dt;
      if (s.drip < 0) {
        s.drip = 1.6 + Math.random() * 3.4;
        t.on.sound("drip");
      }
    },
    // On the wall and in the basins: behind anybody who stands at them.
    layers: (s, t) => [
      { z: 130.5, draw: (g, ox, oy) => onWall(s, g, ox, oy, t) },
      ...(t.lens && t.flags.has("phone") ? [{ z: 206.5, draw: (g, ox, oy) => inBin(g, ox, oy, t) }] : []),
    ],
    props: [
      ...SHOTS.map((shot) => ({
        id: `shot-${shot.id}`,
        x: shot.x,
        y: shot.y,
        reach: 34,
        first: true,
        gone: (s, t) => !cam(t) || t.flags.has(`shot-${shot.id}`),
        verb: "Take the photo",
        act: (s, t) => {
          t.flash = 1;
          t.on.flag(`shot-${shot.id}`);
          const left = SHOTS.filter(
            (q) => q.id !== shot.id && !t.flags.has(`shot-${q.id}`),
          ).length;
          if (!left) {
            s.stall[LOCKED] = 1;
            setTimeout(() => t.on.sound("creak"), 900);
          }
          return [
            "shutter",
            left ? shot.text : `${shot.text} And that door just opened.`,
          ];
        },
      })),
      {
        id: "mirror",
        x: 70,
        y: 140,
        reach: 26,
        mark: [70, 44],
        verb: "Look in the mirror",
        act: (s, t) => {
          s.wrong = t.time + 2.4;
          s.seen++;
          return [
            "low",
            [
              "It moves when I move. Just not straight away.",
              "I turned around. It didn’t.",
              "Rendering delay. That’s what I’m calling it.",
            ][(s.seen - 1) % 3],
          ];
        },
      },
      {
        id: "tap",
        x: 146,
        y: 140,
        reach: 26,
        mark: [146, 44],
        verb: "Turn the tap",
        act: (s) => {
          const i = 2;
          s.taps[i] = (s.taps[i] + 1) % 5;
          if (s.taps[i] === 2) s.taps[0] = 1;
          return [
            "water",
            [
              "It stopped by itself. Polite.",
              "Water. Good start.",
              "Rust. The first tap is running too, and I haven’t touched it.",
              "That isn’t rust.",
              "I’m going to stop turning this one.",
            ][s.taps[i]],
          ];
        },
      },
      {
        id: "writing",
        x: 214,
        y: 142,
        reach: 20,
        mark: [214, 46],
        verb: "Read the wall",
        act: (s, t) => {
          t.on.flag("wall");
          return [
            "paper",
            t.flags.has("phone")
              ? "“Don’t look back.” The phone sees more than I do. Hold it up."
              : "“Don’t look back.” Somebody left something in the last stall.",
          ];
        },
      },
      ...STALLS.map((x, i) => ({
        id: `stall-${i}`,
        x,
        y: 142,
        reach: 20,
        mark: [x, 40],
        verb: (s, t) =>
          i === LOCKED && !s.stall[i]
            ? "Try the locked stall"
            : i === LOCKED
              ? "Look inside"
              : s.stall[i]
                ? i === 4 && !t.flags.has("phone")
                  ? "Pick up the phone"
                  : "Close the stall"
                : "Open the stall",
        act: (s, t) => {
          if (i === LOCKED) {
            if (!s.stall[i])
              return [
                "knock",
                "Locked from the inside. Something knocked back.",
              ];
            if (!t.flags.has("case-stall")) {
              t.on.flag("tape-prologue");
              t.on.flag("case-stall");
              return [
                "light",
                "Empty. Just a cassette, and a hole in the wall where my hallway should be.",
              ];
            }
            t.visit("inside");
            return ["creak", ""];
          }
          if (i === 4 && s.stall[i] && !t.flags.has("phone")) {
            t.on.flag("phone");
            return [
              "light",
              "An old phone. The camera still works. Let’s see what it sees.",
            ];
          }
          s.stall[i] = s.stall[i] ? 0 : 1;
          return [
            "creak",
            s.stall[i]
              ? [
                  "“3 3 4 5” on the wall. Sounds like a tune.",
                  "A mop. The scariest thing in any school.",
                  "Nobody. I heard somebody.",
                  "",
                  "There’s a phone on the tank.",
                ][i]
              : "Closed. Better.",
          ];
        },
      })),
      {
        id: "bin",
        x: 214,
        y: 222,
        reach: 20,
        mark: [214, 180],
        verb: "Check the bin",
        gone: (s, t) => cam(t) && !t.flags.has("shot-bin"),
        act: () => ["land", "Empty. Good. I don’t want to know."],
      },
    ],
  };
}

// --------------------------------------------------------------- Tidy Room
export function tidy() {
  const W = 400;
  const H = 290;
  const b = new Brush(W, H);
  b.r(0, 0, W, H, "#0f1a1c")
    .r(10, 10, W - 20, 100, "#3a3542")
    .r(10, 10, W - 20, 20, "#332e3b");
  for (let x = 10; x < W - 10; x += 16) b.r(x, 10, 1, 92, "#342f3c");
  b.r(10, 100, W - 20, 10, "#584a4c").r(10, 100, W - 20, 1, "#7b686a");
  for (let y = 0; y < 14; y++) {
    b.r(
      10,
      110 + y * 12,
      W - 20,
      12,
      ["#6f6152", "#766858", "#6a5c4e"][y % 3],
    ).r(10, 110 + y * 12, W - 20, 1, "#5b4e43");
    for (let x = (y * 31) % 70; x < W - 20; x += 70)
      b.r(10 + x, 110 + y * 12, 1, 12, "#5b4e43");
  }
  b.r(10, 110, W - 20, 6, "#1d172466");
  // Window with the orange curtains
  b.r(78, 24, 74, 62, "#4a3437")
    .r(84, 28, 62, 50, "#b9c0c9")
    .r(84, 28, 62, 18, "#dfe3e4")
    .r(114, 28, 2, 50, "#6e6f78")
    .r(84, 52, 62, 2, "#6e6f78");
  b.r(66, 20, 98, 4, wood[1])
    .ell(66, 22, 4, 4, wood[2])
    .ell(164, 22, 4, 4, wood[2]);
  for (const x0 of [70, 136])
    for (let i = 0; i < 26; i++)
      b.r(
        x0 + i,
        24,
        1,
        70 + (i % 5 < 2 ? 2 : 0),
        ["#b4582a", "#cf6d35", "#e08446", "#cf6d35", "#9a4722"][i % 5],
      );
  // The frame nobody filled
  b.r(256, 28, 80, 48, "#a08c62")
    .r(256, 28, 80, 2, "#cdbb8c")
    .r(256, 74, 80, 2, "#6f6042")
    .r(262, 34, 68, 36, "#2a2631");
  // Rug
  b.r(130, 176, 140, 66, "#4a3431")
    .r(133, 179, 134, 60, "#5a3f39")
    .r(137, 183, 126, 52, "#4a3431");
  gild(b, W, H);
  const clock = sprite(36, 36, (s) => {
    s.ell(18, 18, 15, 15, "#22363a").ell(18, 18, 12, 12, "#17262a");
    for (let i = 0; i < 12; i++)
      s.r(
        18 + Math.sin((i * Math.PI) / 6) * 10,
        18 - Math.cos((i * Math.PI) / 6) * 10,
        1,
        1,
        "#d6dcd8",
      );
  });
  const armchair = sprite(58, 58, (s) => {
    s.r(8, 6, 42, 34, "#4d3a38")
      .r(8, 6, 42, 3, "#6d5450")
      .r(2, 20, 12, 32, "#594442")
      .r(44, 20, 12, 32, "#594442")
      .r(2, 20, 12, 3, "#7b615c")
      .r(44, 20, 12, 3, "#7b615c")
      .r(12, 34, 34, 18, "#644d49")
      .r(12, 34, 34, 3, "#7b615c")
      .r(5, 52, 5, 4, "#c9b9a4")
      .r(48, 52, 5, 4, "#c9b9a4");
    s.r(18, 20, 20, 17, "#d8ccb4")
      .r(18, 20, 20, 2, "#efe5cf")
      .r(18, 35, 20, 2, "#a89a82");
  });
  const sofa = sprite(118, 60, (s) => {
    s.r(8, 6, 102, 34, "#4d3a38")
      .r(8, 6, 102, 3, "#6d5450")
      .r(58, 8, 2, 30, "#3b2c2b")
      .r(2, 20, 14, 34, "#594442")
      .r(102, 20, 14, 34, "#594442")
      .r(2, 20, 14, 3, "#7b615c")
      .r(102, 20, 14, 3, "#7b615c")
      .r(14, 34, 90, 20, "#644d49")
      .r(14, 34, 90, 3, "#7b615c")
      .r(58, 37, 1, 17, "#4d3a38")
      .r(5, 54, 5, 4, "#c9b9a4")
      .r(108, 54, 5, 4, "#c9b9a4");
    s.r(18, 18, 18, 17, "#d8ccb4")
      .r(18, 18, 18, 2, "#efe5cf")
      .r(86, 20, 16, 15, "#d8ccb4")
      .r(86, 20, 16, 2, "#efe5cf");
  });
  const table = (cup, donut) =>
    sprite(76, 36, (s) => {
      s.ell(38, 13, 34, 9, "#5c675c")
        .ell(38, 11, 34, 9, "#7a8678")
        .ell(32, 9, 18, 4, "#8b9788");
      for (const x of [16, 36, 56]) s.r(x, 20, 5, 13, "#465046");
      if (cup)
        s.ell(26, 10, 8, 3, "#e9e4d8")
          .r(21, 3, 10, 7, "#f5f1e8")
          .r(23, 3, 6, 2, "#5b3a28")
          .r(31, 5, 2, 3, "#e9e4d8");
      s.ell(48, 12, 9, 3, "#e9e4d8");
      if (donut)
        s.ell(48, 8, donut > 2 ? 6 : 4, 4, "#d2566a")
          .r(46, 6, 5, 1, "#f08c9c")
          .r(47, 8, 3, 1, "#8f2f42");
    });
  const plant = sprite(40, 58, (s) => {
    s.ell(20, 30, 16, 5, "#6d6a5e")
      .ell(20, 29, 16, 4, "#868374")
      .r(18, 33, 4, 22, "#3f3d38")
      .ell(20, 54, 9, 2, "#3f3d38");
    s.r(13, 17, 14, 11, "#d8ccb4").r(13, 17, 14, 2, "#efe5cf");
    for (const [x, h] of [
      [14, 10],
      [17, 14],
      [20, 16],
      [23, 13],
      [26, 9],
    ])
      s.r(x, 18 - h, 2, h, x % 2 ? "#4d7a52" : "#5f9160");
  });
  const player = sprite(34, 24, (s) => {
    s.r(2, 4, 30, 18, "#3b3441")
      .r(2, 4, 30, 2, "#6b6074")
      .r(6, 9, 22, 7, "#cdb892")
      .ell(12, 12, 2, 2, "#2b2230")
      .ell(22, 12, 2, 2, "#2b2230")
      .r(6, 18, 4, 2, red[3])
      .r(12, 18, 4, 2, cream[3])
      .r(18, 18, 4, 2, cream[3])
      .r(26, 0, 1, 5, steel[3]);
  });
  const tables = {};
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [18, 122, W - 18, H - 18],
    exit: [W / 2, H - 22],
    door: "gallery",
    ambient: [104, 98, 118],
    state: { lamp: true, cup: true, donut: 3 },
    people: [],
    items: [
      item(clock, 40, 70, null),
      item(armchair, 72, 186, [52, 26]),
      item(sofa, 286, 170, [112, 28]),
      item(plant, 190, 142, [26, 10]),
      item(player, 368, 146, [28, 10]),
      item(
        (s) => (tables[`${s.cup}${s.donut}`] ??= table(s.cup, s.donut)),
        200,
        218,
        [64, 16],
      ),
      item(
        sprite(28, 56, (s) =>
          s
            .r(13, 0, 1, 26, "#1d1724")
            .r(9, 26, 9, 6, "#2b2631")
            .ell(14, 41, 10, 10, "#fff1cf")
            .ell(14, 40, 7, 7, "#fffaf0"),
        ),
        208,
        88,
        null,
        { above: 200 },
      ),
    ],
    lights: [
      lit(208, 72, 150, "255,226,176", 1, 0, "lamp"),
      lit(208, 200, 130, "255,206,150", 0.7, 0, "lamp"),
      lit(114, 60, 60, "170,190,214", 0.7),
      lit(114, 150, 60, "150,170,200", 0.35),
    ],
    halos: [],
    begin(t) {
      if (!t.flags.has("saw-tidy")) {
        t.on.flag("saw-tidy");
        t.muse(["One lamp, two sofas, nothing to check. Sit down a minute."]);
      }
    },
    layers: () => [{ z: 0, draw: hands }],
    props: [
      {
        id: "sofa",
        x: 286,
        y: 182,
        reach: 30,
        mark: [286, 106],
        verb: "Sit down",
        act: (s, t) => {
          t.sit(286, 172, "front");
          t.on.flag("sat");
          return ["land", "I could stay here for the length of one song."];
        },
      },
      {
        id: "coffee",
        x: 176,
        y: 226,
        reach: 24,
        mark: [184, 180],
        verb: (s) => (s.cup ? "Drink the coffee" : "Pour another"),
        act: (s, t) => {
          s.cup = !s.cup;
          if (s.cup)
            return ["water", "Fresh pot. Nobody made it. I won’t ask."];
          return [
            "cup",
            t.coffee() ||
              "Still warm. That makes no sense, and I’m not complaining.",
          ];
        },
      },
      {
        id: "donut",
        x: 224,
        y: 226,
        reach: 24,
        mark: [220, 180],
        verb: (s) => (s.donut ? "Eat the donut" : "Look at the plate"),
        act: (s) => {
          if (!s.donut) return ["land", "Gone. I regret nothing."];
          s.donut--;
          return [
            "bite",
            [
              "That was the whole donut.",
              "Clay, technically.",
              "Strawberry. I modeled the glaze myself.",
            ][s.donut],
          ];
        },
      },
      {
        id: "clock",
        x: 40,
        y: 130,
        reach: 24,
        mark: [40, 32],
        verb: "Check the time",
        act: (s, t) => {
          const now = new Date();
          const late = now.getHours() >= 22 || now.getHours() < 5;
          t.on.flag("s-clock");
          return [
            "tap",
            `${now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}. That’s your clock, not mine. ${late ? "You’re up late as well." : "You have time."}`,
          ];
        },
      },
      {
        id: "frame",
        x: 330,
        y: 128,
        reach: 18,
        mark: [296, 26],
        verb: "Look at the empty frame",
        act: () => ["paper", "An empty frame. Save it for the next one."],
      },
      {
        id: "lamp",
        x: 208,
        y: 152,
        reach: 20,
        mark: [208, 26],
        verb: (s) => (s.lamp ? "Switch off the lamp" : "Switch on the lamp"),
        act: (s) => (
          (s.lamp = !s.lamp),
          [
            "tap",
            s.lamp
              ? "There. Room again."
              : "Without the lamp it’s just geometry.",
          ]
        ),
      },
      {
        id: "player",
        x: 366,
        y: 158,
        reach: 26,
        mark: [368, 116],
        verb: "Use the cassette player",
        open: "tapes",
      },
    ],
  };
}
