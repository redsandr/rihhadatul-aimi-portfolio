// Three games Sebas loves, as places to walk into through the console at home.
// Fan tributes, drawn and written from scratch: the mill (Kingdom Come:
// Deliverance), the ward (Fran Bow) and the dungeon (Fear & Hunger).
import { Brush, RAMP, random, sprite } from "./brush.js";
import * as make from "./props.js";

const { wood, steel, cream, red, stone } = RAMP;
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
const FIRE = "255,176,96";

export const tv = (on) =>
  sprite(48, 48, (b) => {
    b.block(2, 30, 44, 6, 10, wood)
      .r(5, 2, 34, 28, "#2b2a33")
      .r(5, 2, 34, 2, "#5f6679");
    b.r(8, 6, 24, 19, on === "saved" ? "#d9a27a" : on ? "#6fb3a8" : "#14161b")
      .r(34, 8, 3, 3, red[3])
      .r(34, 14, 3, 2, steel[3])
      .r(34, 18, 3, 2, steel[3]);
    // Morning on the other side of the glass, and a road with nobody on it.
    if (on === "saved")
      b.r(8, 6, 24, 5, "#f0c79a").r(8, 18, 24, 7, "#5f7a4a").r(18, 18, 3, 7, "#c4a273").r(24, 12, 5, 6, "#6a473d").r(12, 21, 1, 1, "#e9e6ee").dither(8, 6, 24, 19, "#f7e2c0", 5);
    else if (on)
      b.r(8, 18, 24, 7, "#3f6b4a")
        .r(12, 13, 5, 7, "#f2e4c4")
        .r(22, 11, 6, 9, "#1d1724")
        .dither(8, 6, 24, 19, "#a9d8c8", 4);
    b.r(10, 32, 18, 5, "#8b91a0")
      .r(10, 32, 18, 1, "#c4cad0")
      .r(13, 34, 7, 1, "#1d1724")
      .r(34, 32, 7, 5, "#96332f");
  });

// ------------------------------------------------------------------ The mill
const HERBS = [
  {
    id: "daisy",
    x: 404,
    y: 344,
    good: true,
    name: "White petals, yellow button",
    petals: ["#f5f1e8", "#ffcf6b"],
    text: "Chamomile. Smells like apples and going to bed.",
  },
  {
    id: "bell",
    x: 438,
    y: 330,
    name: "Black shiny berries",
    petals: ["#3b2a4a", "#17121b"],
    text: "Shiny, black, sweet. That’s nightshade. She said no berries, and now I know why.",
  },
  {
    id: "mint",
    x: 472,
    y: 346,
    good: true,
    name: "Toothed leaves, square stem",
    petals: ["#6fae7a", "#4d7a52"],
    text: "Square stem. Mint. My sinuses just filed a report.",
  },
  {
    id: "hood",
    x: 506,
    y: 332,
    name: "Tall blue hoods",
    petals: ["#5a63b0", "#3b3f7a"],
    text: "Blue hoods. Monkshood. Pretty, and absolutely not for tea.",
  },
  {
    id: "balm",
    x: 540,
    y: 346,
    good: true,
    name: "Crinkled leaves, smells of lemon",
    petals: ["#a9c27a", "#76b26c"],
    text: "Lemon balm. That’s all three she asked for, if I counted right.",
  },
  {
    id: "nettle",
    x: 574,
    y: 332,
    name: "Leaves with tiny hairs",
    petals: ["#5b7a45", "#3f5a35"],
    text: "Nettle. I found out with my hand.",
  },
];
export const GOOD_HERBS = HERBS.filter((h) => h.good).map((h) => `t3-${h.id}`);
const GRAVES = [
  [84, 330],
  [118, 324],
  [152, 330],
];
const LAMPS = [
  [250, 262],
  [330, 296],
  [410, 262],
];
const atTable = (t) =>
  (t.flags.has("t1-empty") || t.flags.has("t1-sit")) && !t.flags.has("t2-on");
const soaked = (t) => t.flags.has("t1") && t.wetness > 0 && t.sceneId === "mill" && !t.me.sit;
export function mill() {
  const W = 640;
  const H = 420;
  const b = new Brush(W, H);
  const rand = random(1403);
  b.r(0, 0, W, 130, "#1b2036");
  for (let y = 0; y < 130; y++)
    b.r(0, y, W, 1, `rgb(${24 + y * 0.35},${30 + y * 0.34},${54 + y * 0.32})`);
  for (let i = 0; i < 70; i++) b.r(rand() * W, rand() * 80, 1, 1, "#e7d8b8");
  for (let x = 0; x < W; x++) {
    const h = 26 + Math.sin(x / 61) * 12 + Math.sin(x / 17) * 3;
    b.r(x, 130 - h, 1, h, "#1f2a33");
  }
  b.r(0, 128, W, H - 128, "#4c5b3c");
  for (let i = 0; i < 5200; i++)
    b.r(
      rand() * W,
      128 + rand() * (H - 128),
      1 + rand() * 3,
      1,
      ["#57683f", "#435235", "#617347", "#3c4a31"][Math.floor(rand() * 4)],
    );
  for (let i = 0; i < 500; i++) {
    const [x, y] = [rand() * W, 134 + rand() * (H - 140)];
    b.r(x, y - 3, 1, 4, "#6c8050").r(x + 1, y - 2, 1, 2, "#57683f");
  }
  // Path from the gate to the door, and a trodden dancing ground
  for (let i = 0; i < 1500; i++) {
    const y = 176 + rand() * (H - 176);
    const x = W / 2 + Math.sin(y / 38) * 14 + (rand() - 0.5) * 46;
    b.r(
      x,
      y,
      3 + rand() * 4,
      2,
      ["#8a7355", "#7d684c", "#96805f"][Math.floor(rand() * 3)],
    );
  }
  for (let i = 0; i < 900; i++) {
    const a = rand() * 6.3;
    const r = Math.sqrt(rand());
    b.r(
      330 + Math.cos(a) * r * 74,
      262 + Math.sin(a) * r * 26,
      4,
      2,
      ["#8a7355", "#96805f", "#7d684c"][Math.floor(rand() * 3)],
    );
  }
  // Stream on the right, with moonlight
  for (let y = 128; y < H; y++) {
    const x = 596 + Math.sin(y / 30) * 7;
    b.r(x - 5, y, W - x + 5, 1, "#33402f").r(x, y, W - x, 1, "#2f4660");
    if (y % 5 === 0) b.r(x + 6 + ((y * 7) % 20), y, 12, 1, "#6f8fb0");
  }
  // The mill: stone below, beams and plaster above, thatch on top
  b.r(196, 92, 180, 84, stone[2]);
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 16; x++)
      b.r(
        196 + x * 12 - (y % 2) * 5,
        118 + y * 6,
        11,
        5,
        ["#7a7770", "#6d6a66", "#88857d", "#62605e"][Math.floor(rand() * 4)],
      );
  b.r(190, 58, 192, 60, "#c9b894").r(190, 58, 192, 2, "#e0d2b2");
  for (const x of [190, 236, 284, 332, 378]) b.r(x, 58, 5, 60, wood[1]);
  b.r(190, 58, 192, 4, wood[1])
    .r(190, 114, 192, 5, wood[1])
    .line(241, 112, 280, 64, wood[1], 4)
    .line(337, 64, 374, 112, wood[1], 4);
  for (let i = 0; i < 46; i++) {
    const w = 214 - i * 2.4;
    b.r(
      286 - w / 2,
      62 - i,
      w,
      1,
      i % 4 ? ["#8f7446", "#9c8150", "#80673d"][i % 3] : "#6b5532",
    );
  }
  b.r(250, 74, 22, 24, "#4a3123")
    .r(253, 77, 16, 18, "#ffc66d")
    .r(260, 77, 2, 18, "#4a3123")
    .r(253, 85, 16, 2, "#4a3123");
  b.r(302, 74, 22, 24, "#4a3123")
    .r(305, 77, 16, 18, "#ffc66d")
    .r(312, 77, 2, 18, "#4a3123")
    .r(305, 85, 16, 2, "#4a3123");
  b.r(268, 122, 36, 54, wood[0]).r(271, 125, 30, 51, wood[2]);
  for (let i = 0; i < 5; i++) b.r(271 + i * 6, 125, 1, 51, wood[1]);
  b.r(294, 150, 3, 4, "#c4a05a").r(262, 174, 48, 5, stone[3]);
  b.r(0, 410, W, 10, "#2f3a29").r(W / 2 - 24, 404, 48, 16, "#8a7355");
  for (const x of [W / 2 - 28, W / 2 + 24])
    b.r(x, 388, 5, 32, wood[1]).r(x, 388, 5, 2, wood[3]);

  const wheel = (f) =>
    sprite(78, 80, (s) => {
      const a0 = (f * Math.PI) / 16;
      for (let i = 0; i < 8; i++) {
        const a = a0 + (i * Math.PI) / 4;
        s.line(
          38,
          40,
          38 + Math.cos(a) * 32,
          40 + Math.sin(a) * 32,
          wood[2],
          3,
        );
        s.r(35 + Math.cos(a) * 34, 37 + Math.sin(a) * 34, 8, 8, wood[1]);
      }
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2;
        s.r(37 + Math.cos(a) * 32, 39 + Math.sin(a) * 32, 3, 3, wood[3]);
        s.r(38 + Math.cos(a) * 21, 40 + Math.sin(a) * 21, 2, 2, wood[2]);
      }
      s.ell(39, 41, 5, 5, wood[1]).ell(39, 41, 2, 2, steel[3]);
    });
  const wheels = [0, 1, 2, 3].map(wheel);
  const cross = (on) =>
    sprite(24, 40, (s) => {
      s.r(10, 4, 4, 28, wood[2])
        .r(4, 11, 16, 4, wood[2])
        .r(10, 4, 1, 28, wood[3])
        .ell(12, 34, 9, 3, "#5b5144");
      s.r(18, 28, 3, 7, "#efe5cf");
      if (on) s.r(18, 24, 3, 4, "#ffcf6b").r(19, 23, 1, 2, "#fff0c4");
    });
  const crosses = [cross(false), cross(true)];
  const lantern = (on) =>
    sprite(20, 66, (s) => {
      s.r(9, 8, 3, 56, wood[2]).r(9, 8, 1, 56, wood[3]).r(3, 6, 14, 3, wood[1]);
      if (on !== null)
        s.r(3, 10, 9, 12, "#2b2230").r(5, 12, 5, 8, on ? "#ffcf6b" : "#463a45");
    });
  const lanterns = [lantern(null), lantern(true)];
  const cart = (n) =>
    sprite(72, 42, (s) => {
      s.r(4, 18, 58, 12, wood[2])
        .r(4, 18, 58, 2, wood[4])
        .r(4, 24, 58, 1, wood[1])
        .line(60, 20, 71, 26, wood[2], 3);
      s.ell(18, 32, 8, 8, wood[1])
        .ell(18, 32, 5, 5, wood[3])
        .ell(46, 32, 8, 8, wood[1])
        .ell(46, 32, 5, 5, wood[3]);
      for (let i = 0; i < n; i++)
        s.ell(15 + i * 17, 12, 8, 7, "#d8c19a").r(
          12 + i * 17,
          4,
          6,
          3,
          "#a5895f",
        );
    });
  const carts = [0, 1, 2, 3].map(cart);
  const stoneBase = sprite(54, 34, (s) => {
    s.ell(27, 22, 24, 8, stone[1])
      .ell(27, 18, 24, 8, stone[3])
      .ell(27, 14, 18, 6, stone[2])
      .ell(27, 11, 18, 6, stone[4])
      .ell(27, 11, 4, 2, stone[0])
      .r(26, 0, 3, 11, wood[2]);
  });
  const oven = sprite(48, 50, (s) => {
    s.ell(24, 24, 20, 20, "#a5714f")
      .r(4, 24, 40, 20, "#8f5f43")
      .ell(24, 32, 10, 9, "#2b1a18")
      .r(14, 32, 20, 9, "#2b1a18")
      .ell(24, 36, 7, 4, "#e58b42")
      .r(3, 44, 42, 3, stone[2])
      .r(30, 0, 7, 12, "#6b4a3a");
  });
  const bread = sprite(20, 12, (s) =>
    s
      .ell(10, 7, 8, 4, "#c98a4b")
      .r(5, 4, 9, 1, "#e6b06c")
      .line(6, 5, 8, 8, "#80613b")
      .line(11, 4, 13, 8, "#80613b"),
  );
  const table = (full) =>
    sprite(84, 34, (s) => {
      s.block(3, 8, 78, 14, 6, wood)
        .r(8, 27, 5, 6, wood[1])
        .r(71, 27, 5, 6, wood[1])
        .r(38, 1, 5, 9, cream[4])
        .r(39, 0, 3, 2, "#ffcf6b");
      if (full)
        s.ell(20, 13, 9, 3, "#e9e4d8")
          .r(14, 11, 12, 2, "#8a4a2c")
          .ell(62, 13, 9, 3, "#e9e4d8")
          .ell(62, 11, 6, 3, "#c98a4b")
          .r(30, 8, 5, 6, "#785a45")
          .r(48, 8, 5, 6, "#785a45");
    });
  const tables = [table(false), table(true)];
  const herb = (h) =>
    sprite(16, 22, (s) => {
      const [p, q] = h.petals;
      s.r(7, 8, 2, 13, "#4d7a52")
        .r(3, 13, 4, 2, "#5f9160")
        .r(9, 11, 4, 2, "#5f9160")
        .ell(8, 6, 4, 4, p)
        .ell(8, 6, 1, 1, q)
        .r(3, 9, 2, 2, p)
        .r(12, 8, 2, 2, p);
    });
  const herbs = Object.fromEntries(HERBS.map((h) => [h.id, herb(h)]));
  const on = (t, id) => t.flags.has(id);
  const step = (t, a, z) => on(t, a) && !on(t, z);
  const sacks = (t) => [1, 2, 3].filter((n) => on(t, `t2-${n}`)).length;
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [16, 184, 588, H - 14],
    exit: [W / 2, H - 18],
    door: "home",
    ambient: [126, 122, 156],
    dust: "#cfe8a0",
    state: { carry: false, spin: 0 },
    people: [
      {
        id: "theresa",
        x: 252,
        y: 206,
        face: "down",
        // Under her own eaves, also when the rain chases her off the table.
        when: (t) => !atTable(t) || soaked(t),
      },
      // He came without the food. She stays at the table and waits.
      {
        id: "theresa",
        x: 572,
        y: 275,
        sit: "left",
        face: "left",
        reach: 40,
        when: (t) => atTable(t) && !on(t, "t1-sit"),
      },
      // Supper is for two: she sits down as well, and she eats.
      {
        id: "theresa",
        x: 572,
        y: 275,
        sit: "left",
        face: "left",
        reach: 40,
        eat: "bread",
        when: (t) => step(t, "t1-sit", "t2-on") && !soaked(t),
      },
    ],
    floor: "grass",
    tune: (s, t) =>
      step(t, "t1-sit", "t1") || (t.me.sit && !on(t, "t2-on"))
        ? "supper"
        : "mill",
    horizon: 129,
    // Her game was paused, so the sun only moves when somebody's playing.
    hour: (t) => {
      if (!on(t, "t1")) return 20;
      if (!on(t, "t3-on")) return 8;
      if (!on(t, "t4-on")) return 15;
      if (!on(t, "t5-on")) return 22;
      if (!on(t, "t5")) return 18.4;
      return [7, 12, 17.8, 21][t.hop % 4];
    },
    forecast: (s, t) =>
      (atTable(t) && !on(t, "t1")) || step(t, "t4-on", "t4") || step(t, "t5-on", "t5") ? "clear" : null,
    bed: { stream: 0.8, crickets: 0.5 },
    calls: ["owl", "leaves", "frog"],
    sources: [{ bed: "fire", x: 166, y: 200, r: 120 }],
    items: [
      item(
        (s, time) => wheels[s.spin ? Math.floor(time * 7) % 4 : 0],
        420,
        178,
        null,
        { above: -6 },
      ),
      item(
        (s, _, t) => carts[3 - sacks(t) - (s.carry ? 1 : 0)],
        76,
        240,
        [62, 12],
      ),
      item(stoneBase, 452, 226, [48, 14]),
      item(oven, 166, 204, [42, 14]),
      item(
        (s, _, t) => (step(t, "t1-on", "t1-bread") ? bread : null),
        166,
        196,
        null,
        { above: 12 },
      ),
      item(
        (s, _, t) => tables[+step(t, "t1-bread", "t2-on")],
        520,
        270,
        [76, 14],
      ),
      item(make.stool(), 468, 274, null, { above: -10 }),
      item(make.stool(), 572, 274, null, { above: -10 }),
      ...GRAVES.map(([x, y], i) =>
        item((s, _, t) => crosses[+on(t, `t4-${i + 1}`)], x, y, [16, 6]),
      ),
      ...LAMPS.map(([x, y], i) =>
        item((s, _, t) => lanterns[+on(t, `t5-${i + 1}`)], x, y, [6, 4]),
      ),
      ...HERBS.map((h) =>
        item(
          (s, _, t) => (on(t, `t3-${h.id}`) ? null : herbs[h.id]),
          h.x,
          h.y,
          null,
        ),
      ),
      item(make.tree(14, 84, 118), 40, 208, [18, 8]),
      item(make.tree(23, 80, 112), 560, 206, [18, 8]),
      item(make.bush(8), 28, 378, [30, 8]),
      item(make.bush(17), 560, 398, [30, 8]),
      item(make.bush(4), 196, 392, [30, 8]),
    ],
    lights: [
      lit(261, 88, 70, FIRE, 0.95),
      lit(313, 88, 70, FIRE, 0.95),
      lit(286, 200, 90, FIRE, 0.6),
      lit(166, 192, 62, FIRE, 0.9, 0.2),
      lit(520, 244, 80, FIRE, 0.9, 0.05),
      lit(480, 350, 100, "150,180,220", 0.4),
      lit(118, 320, 70, "150,180,220", 0.35),
      lit(620, 260, 90, "120,150,210", 0.5),
    ],
    mood: () => [],
    smoke: [[172, 154]],
    // Cart, stone, cart, stone.
    aim: (s, t) =>
      step(t, "t2-on", "t2")
        ? s.carry || sacks(t) === 3
          ? [452, 240]
          : [76, 254]
        : null,
    pace: (s) => (s.carry ? 0.68 : 1),
    begin(t) {
      // Whatever he was carrying, he's still carrying.
      if (this.state.carry) t.me.haul = { way: "carry", t: 0 };
      const next = !on(t, "t1-on")
        ? [
            "Hay, warm bread, no notifications. I know this game. I always end up here when it gets loud.",
          ]
        : on(t, "t5")
          ? ["The pocket holds. I checked twice."]
          : ["She left the lamp on. She always does."];
      t.muse(next);
    },
    paint(g, ox, oy, t) {
      g.globalCompositeOperation = "lighter";
      LAMPS.forEach(([x, y], i) => {
        if (!on(t, `t5-${i + 1}`)) return;
        g.globalAlpha = 0.45;
        g.drawImage(t.glowOf(46, FIRE), x - 48 - ox, y - 94 - oy);
      });
      GRAVES.forEach(([x, y], i) => {
        if (!on(t, `t4-${i + 1}`)) return;
        g.globalAlpha = 0.5;
        g.drawImage(t.glowOf(24, FIRE), x - 16 - ox, y - 38 - oy);
      });
      // Fireflies over the herbs
      if (t.wx.day < 0.5) {
      g.globalAlpha = 0.9;
      g.fillStyle = "#d8f29a";
      const c = t.reduced ? 2 : t.time;
      for (let i = 0; i < 12; i++)
        if (Math.sin(c * 1.7 + i * 2.2) > 0)
          g.fillRect(
            Math.round(
              400 + ((i * 67) % 180) + Math.sin(c * 0.7 + i) * 12 - ox,
            ),
            Math.round(300 + ((i * 31) % 50) + Math.cos(c * 0.9 + i) * 8 - oy),
            1,
            1,
          );
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    },
    props: [
      {
        id: "bread",
        x: 166,
        y: 216,
        reach: 26,
        mark: [166, 160],
        gone: (s, t) => !step(t, "t1-on", "t1-bread"),
        verb: "Take the bread out",
        act: (s, t) => (
          t.on.flag("t1-bread"),
          ["paper", "Rye. Hot enough to count as an injury."]
        ),
      },
      {
        id: "seat",
        x: 494,
        y: 292,
        reach: 30,
        mark: [520, 230],
        gone: (s, t) =>
          !on(t, "t1-on") ||
          on(t, "t2-on") ||
          Boolean(t.me.sit),
        verb: (s, t) =>
          on(t, "t1") ? "Sit with Theresa again" : "Sit down and eat with her",
        act: (s, t) => {
          // No satay: he sits down anyway, and she has something to say.
          const late = !on(t, "t1-sate");
          t.sit(468, 275, "right", late ? null : "sate");
          if (!late) {
            t.on.flag("t1-bread");
            t.on.flag("t1-sit");
          } else if (!on(t, "t1-late")) t.on.flag("t1-empty");
          else return ["land", "She’s waiting. The plate’s waiting. Run, Sebas."];
          if (!on(t, "t1")) {
            // She has to walk over and sit down first, like anybody.
            const her = t.people().find((p) => p.id === "theresa");
            if (her && !her.sit) t.after(0.5, () => t.cry(her, ["[warm] Sit, sit. I’m coming."]));
            t.together("theresa");
          }
          return [late ? "land" : "bite", ""];
        },
      },
      {
        id: "cart",
        x: 76,
        y: 252,
        reach: 34,
        mark: [76, 192],
        gone: (s, t) => !step(t, "t2-on", "t2") || s.carry || Boolean(t.me.haul) || sacks(t) === 3,
        verb: "Lift a sack",
        act: (s, t) => {
          t.me.face = t.me.x > 76 ? "left" : "right";
          t.heave("lift", () => {
            t.on.sound("land");
            t.think("Thirty kilos. My back would like that in writing.");
          });
          t.after(0.55, () => (s.carry = true));
          return ["cloth", ""];
        },
      },
      {
        id: "stone",
        x: 452,
        y: 238,
        reach: 34,
        mark: [452, 186],
        gone: (s, t) => !step(t, "t2-on", "t2") || t.straining || (!s.carry && sacks(t) < 3),
        verb: (s, t) =>
          sacks(t) === 3 && !s.carry ? "Open the sluice" : "Pour the grain",
        act: (s, t) => {
          if (!s.carry) {
            s.spin = 1;
            t.on.flag("t2");
            return [
              "water",
              "There it goes. A whole river, doing one small job properly.",
            ];
          }
          const n = sacks(t) + 1;
          // Right up to the stone first, or the grain feeds the grass.
          const { x, y } = t.free(t.me.x > 484 ? 526 : 440, 238);
          const pour = () => {
            t.me.face = t.me.x > 484 ? "left" : "right";
            t.after(0.8, () => t.on.sound("leaves"));
            t.heave("pour", () => {
              s.carry = false;
              t.on.flag(`t2-${n}`);
              t.think(
                [
                  "",
                  "One. Two to go.",
                  "Two. I’m sweating in two languages.",
                  "Three. Now the sluice, that lever by the stone.",
                ][n],
              );
            });
          };
          if (Math.hypot(t.me.x - x, t.me.y - y) < 4) pour();
          else t.walkTo(x, y, pour);
          return ["cloth", ""];
        },
      },
      ...HERBS.map((h) => ({
        id: `herb-${h.id}`,
        x: h.x,
        y: h.y + 4,
        reach: 18,
        mark: [h.x, h.y - 20],
        gone: (s, t) => !step(t, "t3-on", "t3") || on(t, `t3-${h.id}`),
        verb: `Pick: ${h.name.toLowerCase()}`,
        act: (s, t) => {
          t.on.flag(`t3-${h.id}`);
          return [h.good ? "good" : "bad", h.text];
        },
      })),
      ...GRAVES.map(([x, y], i) => ({
        id: `candle-${i}`,
        x,
        y: y + 10,
        reach: 18,
        mark: [x, y - 36],
        gone: (s, t) => !step(t, "t4-on", "t4") || on(t, `t4-${i + 1}`),
        verb: "Light the candle",
        act: (s, t) => {
          t.on.flag(`t4-${i + 1}`);
          const n = [1, 2, 3].filter((k) => on(t, `t4-${k}`)).length;
          return [
            "match",
            [
              "",
              "One. The wind can wait its turn.",
              "Two. I didn’t know them. I’m glad somebody says their names.",
              "Three. I’ll go and stand with her now.",
            ][n],
          ];
        },
      })),
      ...LAMPS.map(([x, y], i) => ({
        id: `lamp-${i}`,
        x,
        y: y + 8,
        reach: 20,
        mark: [x, y - 62],
        gone: (s, t) => !step(t, "t5-on", "t5") || on(t, `t5-${i + 1}`),
        verb: "Hang a lantern",
        act: (s, t) => (
          t.on.flag(`t5-${i + 1}`),
          [
            "match",
            [
              "Crooked. Charming, I’ll say if she asks.",
              "That one’s straight. I measured with my thumb.",
              "Now it looks like a dance floor. That’s unfortunate for me.",
            ][i],
          ]
        ),
      })),
      {
        id: "dance",
        x: 330,
        y: 262,
        reach: 40,
        mark: [330, 216],
        first: true,
        gone: (s, t) =>
          on(t, "t5") || ![1, 2, 3].every((k) => on(t, `t5-${k}`)),
        verb: "Ask Theresa to dance",
        open: "dance",
      },
      {
        id: "well",
        x: 580,
        y: 300,
        reach: 24,
        quiet: true,
        verb: "Look at the stream",
        act: () => ["water", "Moon in the water, moon in the sky. Balanced."],
      },
    ],
  };
}

// ------------------------------------------------------------------ The ward
const FINDS = [
  {
    id: "ribbon",
    other: false,
    x: 116,
    y: 232,
    mark: [116, 196],
    verb: "Look under the bed",
    text: "A teal ribbon with black fur on it. He was here.",
  },
  {
    id: "bell",
    other: true,
    x: 306,
    y: 134,
    mark: [306, 34],
    verb: "Reach into the clock",
    text: "In this version the clock has a mouth. It was holding a small bell. It let me take it.",
  },
  {
    id: "key",
    other: true,
    x: 420,
    y: 238,
    mark: [420, 198],
    verb: "Ask the toy box",
    text: "The toys are awake over here. One of them handed me a key and said “finally”.",
  },
];
export function ward() {
  const W = 520;
  const H = 330;
  const paint = (other) => {
    const b = new Brush(W, H);
    const rand = random(other ? 13 : 7);
    b.r(0, 0, W, H, other ? "#0d0709" : "#16181a");
    b.r(8, 14, W - 16, 88, other ? "#4a1d24" : "#8fa79a")
      .r(8, 66, W - 16, 36, other ? "#32141b" : "#6f8a80")
      .r(8, 64, W - 16, 3, other ? "#6b2430" : "#b9cabb");
    for (let x = 8; x < W - 8; x += 24)
      b.r(x, 14, 1, 50, other ? "#3b161d" : "#839c90");
    for (let j = 0; j * 18 < H - 118; j++)
      for (let i = 0; i * 18 < W - 16; i++)
        b.r(
          8 + i * 18,
          102 + j * 18,
          Math.min(18, W - 16 - i * 18),
          Math.min(18, H - 118 - j * 18),
          (i + j) % 2
            ? other
              ? "#3a1a20"
              : "#c9c2ae"
            : other
              ? "#1c0f14"
              : "#5e6b6a",
        );
    // Window, clock, drawings by children
    b.r(60, 24, 60, 38, other ? "#1a0b10" : "#50605c").r(
      64,
      28,
      52,
      30,
      other ? "#a8352a" : "#2f3f5e",
    );
    for (let i = 0; i < 4; i++)
      b.r(74 + i * 11, 28, 2, 30, other ? "#1a0b10" : "#50605c");
    if (!other) b.ell(100, 38, 5, 5, "#e7d8b8");
    else
      b.ell(90, 43, 13, 9, "#e6dfd0")
        .ell(90, 43, 5, 6, "#7d1f1c")
        .ell(90, 43, 2, 4, "#0d0709");
    b.r(292, 30, 28, 58, wood[1])
      .r(295, 33, 22, 52, other ? "#1a0b10" : wood[2])
      .ell(306, 44, 8, 8, cream[4])
      .r(306, 38, 1, 6, "#1d1724")
      .r(306, 44, 5, 1, "#1d1724");
    if (other)
      for (let i = 0; i < 6; i++)
        b.r(297 + i * 3, 60, 2, 5, cream[4])
          .r(297 + i * 3, 74, 2, -4, cream[4])
          .r(297 + i * 3, 71, 2, 5, cream[4]);
    else b.r(305, 58, 2, 14, "#c4a05a").ell(306, 74, 4, 4, "#c4a05a");
    for (const [x, c] of [
      [150, "#d2566a"],
      [186, "#5a63b0"],
      [222, "#6fae7a"],
    ]) {
      b.r(x, 30, 24, 20, "#efe8d6")
        .ell(x + 12, 40, 5, 5, c)
        .r(x + 11, 34, 2, 3, c);
      if (other)
        b.r(x + 9, 39, 2, 2, "#0d0709")
          .r(x + 14, 39, 2, 2, "#0d0709")
          .r(x + 8, 43, 9, 1, "#0d0709");
    }
    if (other) {
      for (let i = 0; i < 22; i++) {
        let x = rand() * W;
        let y = 14;
        for (let k = 0; k < 16 + rand() * 18; k++) {
          b.r(x, y, 2, 4, "#140a0e");
          x += (rand() - 0.5) * 7;
          y += 3;
        }
      }
      for (let i = 0; i < 34; i++) {
        const [x, y] = [14 + rand() * (W - 30), 116 + rand() * (H - 150)];
        b.ell(
          Math.round(x),
          Math.round(y),
          2 + Math.round(rand() * 7),
          1 + Math.round(rand() * 2),
          "#7d1f1c55",
        );
      }
      for (const [x, y] of [
        [36, 84],
        [260, 40],
        [476, 50],
        [368, 28],
      ])
        b.ell(x, y, 5, 3, "#e6dfd0").ell(x, y, 2, 2, "#0d0709");
    } else {
      for (let i = 0; i < 60; i++)
        b.r(
          10 + rand() * (W - 24),
          110 + rand() * (H - 140),
          2 + rand() * 6,
          1,
          "#4b575622",
        );
    }
    b.r(0, 6, W, 9, other ? "#1a0b10" : "#50605c")
      .r(0, H - 17, W, 17, other ? "#1a0b10" : "#39454a")
      .r(0, 6, 8, H, other ? "#1a0b10" : "#39454a")
      .r(W - 8, 6, 8, H, other ? "#1a0b10" : "#39454a");
    b.r(W / 2 - 20, H - 17, 40, 17, "#3d3040");
    return b.c;
  };
  const rooms = [paint(false), paint(true)];
  const bed = (other) =>
    sprite(74, 46, (s) => {
      s.r(3, 4, 4, 40, steel[other ? 1 : 3])
        .r(67, 10, 4, 34, steel[other ? 1 : 3])
        .r(5, 14, 64, 20, other ? "#7d5a5a" : "#e6e6dd")
        .r(5, 14, 64, 2, other ? "#a87a72" : "#ffffff")
        .r(5, 32, 64, 5, other ? "#3b161d" : "#aeb9b2")
        .r(8, 12, 16, 11, other ? "#c9a99a" : "#f7f7f0")
        .r(30, 14, 39, 19, other ? "#6b2430" : "#7ea6a0");
      if (other) s.r(44, 20, 3, 3, "#ffcf6b").r(52, 20, 3, 3, "#ffcf6b");
    });
  const beds = [bed(false), bed(true)];
  const wardrobe = (other, open) =>
    sprite(60, 86, (s) => {
      s.r(3, 3, 54, 78, wood[other ? 0 : 1])
        .r(6, 7, 48, 72, open ? "#120b10" : wood[other ? 1 : 2])
        .r(3, 3, 54, 3, wood[other ? 2 : 4]);
      if (!open)
        s.r(29, 7, 2, 72, wood[0])
          .r(25, 42, 3, 5, "#c4a05a")
          .r(32, 42, 3, 5, "#c4a05a");
      else {
        s.ell(30, 64, 11, 9, "#17121b")
          .ell(30, 50, 8, 7, "#17121b")
          .r(23, 40, 4, 6, "#17121b")
          .r(33, 40, 4, 6, "#17121b")
          .r(25, 49, 4, 3, "#ffcf6b")
          .r(32, 49, 4, 3, "#ffcf6b")
          .r(27, 49, 1, 3, "#17121b")
          .r(33, 49, 1, 3, "#17121b")
          .r(25, 58, 10, 2, "#3f8f8a");
      }
      if (other && !open)
        s.ell(20, 28, 5, 3, "#e6dfd0")
          .ell(20, 28, 2, 2, "#0d0709")
          .ell(41, 28, 5, 3, "#e6dfd0")
          .ell(41, 28, 2, 2, "#0d0709");
    });
  const wardrobes = [
    wardrobe(false, false),
    wardrobe(true, false),
    wardrobe(false, true),
    wardrobe(true, true),
  ];
  const toys = (other) =>
    sprite(48, 34, (s) => {
      s.block(3, 14, 42, 8, 11, red)
        .ell(14, 9, 6, 6, "#c98a4b")
        .r(10, 2, 3, 3, "#c98a4b")
        .r(17, 2, 3, 3, "#c98a4b")
        .r(30, 4, 10, 10, "#5a63b0")
        .ell(35, 4, 3, 3, "#f3dfd0");
      for (const x of [12, 16]) s.r(x, 8, 1, 2, other ? "#ffcf6b" : INKY);
      if (other) s.r(33, 3, 1, 2, "#a8352a").r(36, 3, 1, 2, "#a8352a");
    });
  const boxes = [toys(false), toys(true)];
  const cart = sprite(40, 40, (s) =>
    s
      .r(4, 8, 32, 3, steel[4])
      .r(4, 24, 32, 3, steel[3])
      .r(5, 8, 2, 28, steel[2])
      .r(33, 8, 2, 28, steel[2])
      .r(9, 2, 5, 6, "#d9914a")
      .r(17, 3, 4, 5, "#a8352a")
      .r(25, 1, 5, 7, "#6fb3a8")
      .ell(8, 36, 2, 2, "#1d1724")
      .ell(32, 36, 2, 2, "#1d1724"),
  );
  const shadow = (f) =>
    sprite(
      26,
      74,
      (s) => {
        s.spans(
          13,
          4,
          [
            6, 9, 10, 10, 10, 9, 8, 6, 6, 12, 15, 16, 16, 16, 15, 15, 14, 14,
            13, 13, 13, 12, 12, 12, 12, 12, 11, 11, 11, 11, 11, 11, 10, 10, 10,
            10,
          ],
          "#0a0608",
        );
        for (let i = 0; i < 5; i++)
          s.r(6 + i * 3, 38, 2, 16 + ((i * 7 + f * 5) % 14), "#0a0608");
        s.r(9, 9, 2, 2, "#e6dfd0").r(15, 9, 2, 2, "#e6dfd0");
      },
      "#7d1f1c",
    );
  const shadows = [shadow(0), shadow(1)];
  const has = (t, id) => t.flags.has(id);
  const all = (t) => FINDS.every((q) => has(t, `fran-${q.id}`));
  return {
    w: W,
    h: H,
    bg: (s) => rooms[+s.other],
    bounds: [16, 112, W - 16, H - 18],
    exit: [W / 2, H - 22],
    door: "home",
    dread: 0.35,
    ambient: [134, 138, 136],
    state: { other: false },
    people: [{ id: "fran", x: 250, y: 196, face: "down" }],
    items: [
      item((s) => beds[+s.other], 116, 218, [68, 18]),
      item((s) => beds[+s.other], 116, 290, [68, 18]),
      item((s) => beds[+s.other], 420, 296, [68, 18]),
      item(
        (s, _, t) => wardrobes[+s.other + (has(t, "fran-cat") ? 2 : 0)],
        440,
        128,
        [52, 18],
      ),
      item((s) => boxes[+s.other], 420, 224, [42, 12]),
      item(cart, 200, 138, [32, 8]),
      item(make.pot(6), 30, 126, [16, 8]),
    ],
    lights: [
      lit(90, 50, 80, "150,176,220", 0.5),
      lit(250, 180, 150, "255,240,210", 0.5),
      lit(420, 200, 90, "255,226,190", 0.35),
    ],
    begin(t, s) {
      s.other = false;
      t.muse([
        has(t, "case-fran")
          ? "Quiet ward. Somebody drew a cat on the wall, very large."
          : "A children’s ward. Clean floor, one yellow dress, no visitors. I remember this game. It broke my heart politely.",
      ]);
    },
    action: (s, t) => (has(t, "fran-met") ? "Shake the bottle" : null),
    act(t, s) {
      s.other = !s.other;
      t.on.sound(s.other ? "low" : "light");
      t.on.mood(s.other ? 0.9 : 0.35);
      if (s.other && !has(t, "fran-flip")) {
        t.on.flag("fran-flip");
        t.think("Same room. More honest about it.");
      }
    },
    mood: (s, time) =>
      s.other
        ? [lit(260, 180, 220, "200,60,50", 0.35 + Math.sin(time) * 0.05)]
        : [],
    aim: (s) => s.lead || null,
    tick(t, s) {
      if (!has(t, "fran-met") || has(t, "case-fran"))
        return void (s.lead = null);
      const next = FINDS.find((q) => !has(t, `fran-${q.id}`));
      s.lead = next
        ? [next.x, next.y]
        : has(t, "fran-cat")
          ? [250, 200]
          : [440, 142];
      if (next && next.other && !s.other && !s.told && dist(t.me, next) < 40) {
        s.told = true;
        t.think("Nothing here. Not in this version. Shake the bottle.");
      }
    },
    actors: (s, time) =>
      s.other
        ? [
            [330, 170, 0],
            [60, 180, 2],
            [340, 290, 4],
          ].map(([x, y, k]) => ({
            img: shadows[Math.floor(time * 2 + k) % 2],
            x: x + Math.round(Math.sin(time * 0.6 + k) * 7),
            y,
            z: y,
            shade: 16,
          }))
        : [],
    props: [
      ...FINDS.map((q) => ({
        id: `find-${q.id}`,
        x: q.x,
        y: q.y,
        reach: 28,
        mark: q.mark,
        gone: (s, t) =>
          !has(t, "fran-met") || has(t, `fran-${q.id}`) || s.other !== q.other,
        verb: q.verb,
        act: (s, t) => (t.on.flag(`fran-${q.id}`), ["paper", q.text]),
      })),
      {
        id: "wardrobe",
        x: 440,
        y: 142,
        reach: 30,
        mark: [440, 38],
        gone: (s, t) => !has(t, "fran-met") || has(t, "fran-cat"),
        verb: "Open the wardrobe",
        act: (s, t) => {
          if (!all(t))
            return [
              "knock",
              "Locked. Something inside is purring, out of spite.",
            ];
          if (!s.other)
            return [
              "bad",
              "The key doesn’t fit this wardrobe. It fits the other one.",
            ];
          t.on.flag("fran-cat");
          return [
            "purr",
            "Two yellow eyes. A very offended “good evening”. Mister Midnight, I presume.",
          ];
        },
      },
      {
        id: "cartful",
        x: 200,
        y: 150,
        reach: 22,
        quiet: true,
        verb: "Look at the medicine trolley",
        act: (s) => [
          "tap",
          s.other
            ? "The labels say “be quiet” in every language I know."
            : "Three bottles. All the labels point to the wall.",
        ],
      },
    ],
  };
}
const INKY = "#1d1724";

// --------------------------------------------------------------- The dungeon
const CRATES = [
  { x: 190, y: 172, loot: "torch" },
  { x: 330, y: 150, loot: "food" },
  { x: 566, y: 176, loot: "torch" },
  { x: 236, y: 398, loot: "food" },
  { x: 410, y: 300, loot: "torch" },
];
const CELL_DOOR = [84, 212];
const KEY = [574, 392];
const PATROL = [
  [300, 230],
  [520, 230],
  [520, 390],
  [300, 390],
];
export function dungeon() {
  const W = 640;
  const H = 450;
  const b = new Brush(W, H);
  const rand = random(1564);
  b.r(0, 0, W, H, "#070608");
  const block = (x, y, w, h, set) => {
    b.r(x, y, w, h, set[0]);
    for (let j = 0; j * 9 < h; j++)
      for (let i = -1; i * 17 < w; i++) {
        const x0 = Math.max(0, i * 17 + (j % 2) * 8);
        const x1 = Math.min(w, i * 17 + (j % 2) * 8 + 16);
        if (x1 > x0)
          b.r(
            x + x0,
            y + j * 9,
            x1 - x0,
            Math.min(8, h - j * 9),
            set[1 + Math.floor(rand() * (set.length - 1))],
          );
      }
  };
  const WALL = ["#2a2524", "#5a504b", "#4f4643", "#655a53", "#463e3c"];
  block(8, 14, W - 16, 86, WALL);
  b.r(8, 94, W - 16, 6, "#1c1817");
  for (let y = 100; y < H - 17; y += 16)
    for (let x = 8; x < W - 8; x += 24)
      b.r(
        x + ((y / 16) % 2 ? 0 : -12),
        y,
        23,
        15,
        ["#3f3936", "#443d39", "#39332f", "#4a423d"][Math.floor(rand() * 4)],
      );
  b.r(0, 100, 8, H, "#1c1817")
    .r(W - 8, 14, 8, H, "#1c1817")
    .r(0, H - 17, W, 17, "#1c1817")
    .r(0, 6, W, 9, "#1c1817");
  for (let i = 0; i < 40; i++)
    b.ell(
      Math.round(20 + rand() * (W - 40)),
      Math.round(110 + rand() * (H - 140)),
      3 + Math.round(rand() * 12),
      1 + Math.round(rand() * 3),
      "#1c181755",
    );
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 78;
    b.r(x, 14, 1, 24, "#6d6460")
      .r(x - 1, 38, 3, 4, "#6d6460")
      .r(x - 1, 44, 3, 4, "#524a47");
  }
  b.text("FEAR", 300, 40, 12, "#7d2a24").text("HUNGER", 456, 58, 12, "#7d2a24");
  // Stairs up, behind a grille
  b.r(286, 34, 0, 0, "#000").r(376, 22, 50, 78, "#120e10");
  for (let i = 0; i < 7; i++)
    b.r(
      380 + i * 2,
      90 - i * 9,
      42 - i * 4,
      8,
      [
        "#6d6460",
        "#625955",
        "#574f4c",
        "#4c4542",
        "#413b39",
        "#373231",
        "#2d2928",
      ][i],
    );
  b.r(W / 2 - 20, H - 17, 0, 0, "#000");
  const wall = (w, h = 54) =>
    sprite(w, h, (s) => {
      s.r(0, 0, w, 10, "#756a62")
        .r(0, 0, w, 1, "#93877d")
        .r(0, 10, w, h - 10, "#4f4643");
      for (let j = 0; j < (h - 10) / 9; j++)
        for (let i = -1; i * 17 < w; i++)
          s.r(
            i * 17 + (j % 2) * 8,
            10 + j * 9,
            16,
            8,
            ["#5a504b", "#4a423f", "#544a46"][(i + j * 2 + 3) % 3],
          );
      s.r(0, h - 4, w, 4, "#1c1817");
    });
  const bars = (open) =>
    sprite(52, 60, (s) => {
      s.r(0, 0, 52, 4, steel[1]);
      for (let i = 0; i < (open ? 2 : 7); i++)
        s.r(2 + i * (open ? 4 : 8), 3, 3, 54, steel[2]).r(
          2 + i * (open ? 4 : 8),
          3,
          1,
          54,
          steel[3],
        );
      if (!open)
        s.r(0, 26, 52, 3, steel[1])
          .r(38, 28, 8, 8, "#80613b")
          .r(41, 31, 2, 3, "#1d1724");
    });
  const barred = [bars(false), bars(true)];
  const crate = (open) =>
    sprite(30, 28, (s) => {
      s.block(2, 6, 26, 8, 12, wood)
        .line(3, 25, 26, 15, wood[1])
        .r(2, 16, 26, 1, wood[1]);
      if (open) s.r(4, 7, 22, 6, "#120e10");
    });
  const crates = [crate(false), crate(true)];
  const hook = sprite(22, 30, (s) =>
    s
      .r(2, 2, 18, 4, wood[2])
      .r(10, 6, 2, 5, steel[2])
      .ell(11, 15, 4, 4, "#c4a05a")
      .ell(11, 15, 2, 2, "#1d1724")
      .r(10, 19, 2, 8, "#c4a05a")
      .r(12, 23, 3, 2, "#c4a05a"),
  );
  // A warder built like a door: hood, apron, lantern. No detail you'd want.
  const warder = (f) =>
    sprite(48, 84, (s) => {
      s.spans(
        24,
        6,
        [10, 14, 17, 18, 19, 19, 19, 18, 18, 17, 17, 18],
        "#4a3b30",
      );
      s.r(18, 12, 4, 3, "#120e10")
        .r(26, 12, 4, 3, "#120e10")
        .r(19, 13, 1, 1, "#e58b42")
        .r(28, 13, 1, 1, "#e58b42")
        .r(17, 18, 15, 1, "#2b211b");
      s.spans(
        24,
        18,
        [
          24, 30, 34, 36, 37, 38, 38, 38, 37, 37, 36, 36, 36, 35, 35, 35, 35,
          35, 35, 35, 35, 35, 34, 34, 34, 34, 33, 33, 33, 33, 32, 32, 32, 32,
        ],
        "#6b5a4c",
      );
      s.r(14, 30, 20, 34, "#8a7a63")
        .r(14, 30, 20, 1, "#a5957b")
        .r(16, 46, 16, 1, "#5d4f40");
      s.r(4, 24 + f, 7, 26, "#6b5a4c")
        .r(37, 24 - f, 7, 26, "#6b5a4c")
        .r(5, 50 + f, 5, 5, "#a5785a")
        .r(38, 50 - f, 5, 5, "#a5785a");
      s.r(38, 55 - f, 6, 9, "#2b2230").r(39, 56 - f, 4, 7, "#ffcf6b");
      s.r(13, 58, 9, 22 - f * 2, "#3a322c")
        .r(26, 58, 9, 20 + f * 2, "#3a322c")
        .r(11, 79 - f * 2, 12, 4, "#1c1613")
        .r(26, 77 + f * 2, 12, 4, "#1c1613");
    });
  const warders = [warder(0), warder(1)];
  const has = (t, id) => t.flags.has(id);
  const relight = (s) => {
    s.torch = 1;
  };
  const wake = (t, s, line) => {
    t.on.sound("static");
    t.wipe(() => {
      Object.assign(t.me, { x: 190, y: 300 });
      relight(s);
      s.hunger = Math.max(0.5, s.hunger);
      Object.assign(s.w, { x: 520, y: 390, leg: 3, hunt: 0 });
      t.snap();
      t.think(line);
    });
  };
  return {
    w: W,
    h: H,
    bg: b.c,
    bounds: [16, 108, W - 16, H - 20],
    start: [190, 300],
    exit: [401, 1000],
    door: "home",
    dark: true,
    dread: 0.9,
    ambient: [34, 30, 36],
    state: {
      torch: 1,
      hunger: 1,
      open: CRATES.map(() => false),
      w: { x: 520, y: 230, leg: 1, hunt: 0 },
    },
    people: [
      {
        id: "cahara",
        x: 84,
        y: 176,
        face: "down",
        reach: 44,
        when: (t) => !has(t, "dun-free"),
      },
      {
        id: "cahara",
        x: 366,
        y: 128,
        face: "down",
        reach: 30,
        when: (t) => has(t, "dun-free"),
      },
    ],
    items: [
      item(wall(60), 38, 200, [60, 12]),
      item(
        (s, _, t) => barred[+has(t, "dun-free")],
        CELL_DOOR[0],
        200,
        [52, 12],
      ),
      item(wall(40), 130, 200, [40, 12]),
      item(wall(12, 100), 144, 200, [12, 96]),
      item(wall(120), 226, 260, [120, 12]),
      item(wall(110), 408, 194, [110, 12]),
      item(wall(12, 90), 460, 250, [12, 60]),
      item(wall(130), 400, 352, [130, 12]),
      item(wall(90), 100, 348, [90, 12]),
      ...CRATES.map((c, i) =>
        item((s) => crates[+s.open[i]], c.x, c.y, [24, 10]),
      ),
      item(
        (s, _, t) => (has(t, "dun-key") ? null : hook),
        KEY[0],
        KEY[1] - 20,
        null,
      ),
      item(wall(70), 590, 366, [70, 12]),
    ],
    lights: [
      lit(401, 60, 80, "150,176,220", 0.8),
      lit(401, 130, 60, "150,176,220", 0.5),
      lit(84, 150, 50, "150,130,120", 0.5),
    ],
    pace: (s) => (s.hunger < 0.12 ? 0.68 : 1),
    begin(t, s) {
      Object.assign(s, { torch: 1, hunger: 1, open: CRATES.map(() => false) });
      Object.assign(s.w, { x: 520, y: 230, leg: 1, hunt: 0 });
      t.muse([
        has(t, "case-dungeon")
          ? "Empty cell. He took the bars as well, somehow."
          : "A torch, a coin, and nothing for dinner. This game never once felt sorry for me.",
      ]);
    },
    // The torch is the light: it shrinks as it burns.
    mood(s, time) {
      const { me } = this.at || {};
      const out = [lit(s.w.x + 17, s.w.y - 26, 74, FIRE, 0.95, 0.1)];
      if (me && s.torch > 0)
        out.push(
          lit(
            me.x,
            me.y - 24,
            Math.round(46 + 14 * Math.ceil(s.torch * 5)),
            FIRE,
            0.95 * (0.92 + Math.sin(time * 11) * 0.05),
          ),
        );
      return out;
    },
    aim: (s) => s.lead || null,
    tick(t, s, dt) {
      this.at = t;
      s.torch = Math.max(0, s.torch - dt / 85);
      s.hunger = Math.max(0, s.hunger - dt / 150);
      if (!s.torch && !s.dim) {
        s.dim = true;
        t.think("Dark. Bad news: I can’t see. Good news: neither can he.");
      }
      if (s.torch) s.dim = false;
      if (s.hunger < 0.12 && !s.weak) {
        s.weak = true;
        t.think("Too hungry to run. There must be food in one of these.");
      }
      if (s.hunger > 0.3) s.weak = false;
      s.lead = !has(t, "dun-met")
        ? [84, 218]
        : !has(t, "dun-key")
          ? KEY
          : !has(t, "dun-free")
            ? [CELL_DOOR[0], 218]
            : [401, 112];
      const w = s.w;
      const d = dist(w, t.me);
      const sees = d < (s.torch ? 104 : 26) && t.clear(w, t.me);
      if (sees && !w.hunt) {
        t.on.sound("low");
        t.think("He saw the light.");
      }
      w.hunt = sees ? 2.2 : Math.max(0, w.hunt - dt);
      const to = w.hunt ? t.me : { x: PATROL[w.leg][0], y: PATROL[w.leg][1] };
      const k = dist(w, to) || 1;
      const v = (w.hunt ? 70 : 40) * dt;
      const [nx, ny] = [
        w.x + ((to.x - w.x) / k) * v,
        w.y + ((to.y - w.y) / k) * v,
      ];
      if (!t.blocked(nx, w.y, false)) w.x = nx;
      if (!t.blocked(w.x, ny, false)) w.y = ny;
      w.step = (w.step || 0) + v;
      if (!w.hunt && k < 6) w.leg = (w.leg + 1) % 4;
      w.beat = (w.beat || 0) - dt;
      if (w.beat < 0 && d < 170) {
        w.beat = 0.7;
        t.on.sound("land");
      }
      if (d < 18)
        wake(
          t,
          s,
          "Woke up by the wall. He took my coins and left my shoes. Professional.",
        );
    },
    actors: (s) => [
      {
        img: warders[Math.floor((s.w.step || 0) / 14) % 2],
        x: Math.round(s.w.x),
        y: Math.round(s.w.y),
        z: s.w.y,
        shade: 28,
      },
    ],
    over(g, t) {
      const s = this.state;
      // Under his feet, where the player is already looking.
      const left = Math.round(t.me.x - t.origin[0] - 31);
      const below = Math.round(t.me.y - t.origin[1] + 8);
      const bar = (y, v, color, icon) => {
        g.fillStyle = "#120e10";
        g.fillRect(left, y - 1, 62, 7);
        g.fillStyle = "#3a322c";
        g.fillRect(left + 11, y, 50, 5);
        g.fillStyle = color;
        g.fillRect(left + 11, y, Math.round(50 * v), 5);
        icon(left + 2, y);
      };
      const y = below;
      bar(
        y,
        s.torch,
        "#ffb05c",
        (x, k) => (
          g.fillRect(x + 1, k, 3, 4),
          (g.fillStyle = "#785044"),
          g.fillRect(x + 2, k + 4, 1, 3)
        ),
      );
      bar(
        y + 7,
        s.hunger,
        "#c98a4b",
        (x, k) => (
          g.fillRect(x, k + 1, 5, 4),
          (g.fillStyle = "#e7d8b8"),
          g.fillRect(x + 4, k + 5, 2, 2)
        ),
      );
      if (s.coin && t.time - s.coin.at < 1.5) {
        const age = t.time - s.coin.at;
        const spin = age < 0.7 && !t.reduced ? Math.abs(Math.cos(age * 22)) : 1;
        const r = 13;
        const cx = Math.round(t.w / 2);
        const cy = Math.round(
          t.h * 0.3 - Math.sin(Math.min(1, age / 0.7) * Math.PI) * 24,
        );
        for (let j = -r; j <= r; j++) {
          const w = Math.round(Math.sqrt(r * r - j * j) * spin);
          g.fillStyle = "#80613b";
          g.fillRect(cx - w - 1, cy + j, w * 2 + 2, 1);
          g.fillStyle = "#e5cf8b";
          g.fillRect(cx - w, cy + j, w * 2, 1);
        }
        if (age > 0.7) {
          g.fillStyle = "#80613b";
          if (s.coin.heads)
            for (const [x, k, w, h] of [
              [-4, -6, 8, 7],
              [-6, 2, 12, 4],
              [-3, 1, 6, 2],
            ])
              g.fillRect(cx + x, cy + k, w, h);
          else
            for (const [x, k, w, h] of [
              [-1, -7, 2, 14],
              [-6, -4, 12, 2],
              [-4, 3, 8, 2],
            ])
              g.fillRect(cx + x, cy + k, w, h);
        }
      }
    },
    props: [
      ...CRATES.map((c, i) => ({
        id: `crate-${i}`,
        x: c.x,
        y: c.y + 12,
        reach: 24,
        mark: [c.x, c.y - 28],
        gone: (s) => s.open[i],
        verb: "Flip a coin and search",
        act: (s, t) => {
          s.open[i] = true;
          // Never two bad tosses in a row: this is a portfolio, not the real thing.
          const heads = s.tails ? true : Math.random() < 0.6;
          s.tails = !heads;
          s.coin = { heads, at: t.time };
          if (!heads) {
            s.hunger = Math.max(0, s.hunger - 0.25);
            return [
              "bad",
              "Tails. A rat. It looked at me like I was the disappointment.",
            ];
          }
          if (c.loot === "torch") relight(s);
          else s.hunger = 1;
          return [
            "good",
            c.loot === "torch"
              ? "Heads. A fresh torch."
              : "Heads. Dried meat. I’m not going to ask of what.",
          ];
        },
      })),
      {
        id: "key",
        x: KEY[0],
        y: KEY[1],
        reach: 26,
        mark: [KEY[0], KEY[1] - 58],
        gone: (s, t) => has(t, "dun-key") || !has(t, "dun-met"),
        verb: "Take the key",
        act: (s, t) => (
          t.on.flag("dun-key"),
          ["good", "Got it. Now the long way back, quietly."]
        ),
      },
      {
        id: "cell",
        x: CELL_DOOR[0],
        y: 214,
        reach: 28,
        first: true,
        mark: [CELL_DOOR[0], 132],
        gone: (s, t) => has(t, "dun-free") || !has(t, "dun-key"),
        verb: "Unlock the cell",
        act: (s, t) => {
          t.on.flag("dun-free");
          t.grids = {};
          return [
            "creak",
            "Open. Stairs are up north, by the grey light. After you.",
          ];
        },
      },
      {
        id: "stairs",
        x: 401,
        y: 114,
        reach: 26,
        mark: [401, 26],
        verb: "Climb the stairs",
        act: (s, t) => {
          if (has(t, "dun-free") && !has(t, "case-dungeon")) {
            t.on.flag("case-dungeon");
            t.on.flag("tape-dungeon");
          }
          t.visit("home");
          return ["land", ""];
        },
      },
    ],
  };
}

// ------------------------------------------------ Things guests left in town
const tear = (f) =>
  sprite(
    26,
    60,
    (b) => {
      for (let y = 0; y < 52; y++) {
        const w = Math.round(
          Math.sin((y / 52) * Math.PI) * 6 + Math.sin(y * 0.9 + f * 2) * 1.6,
        );
        const x = 13 + Math.round(Math.sin(y / 7 + f) * 2);
        if (w > 0)
          b.r(x - w, 4 + y, w * 2, 1, "#4fbf86").r(
            x - Math.max(0, w - 2),
            4 + y,
            Math.max(0, w - 2) * 2,
            1,
            "#c8ffd8",
          );
      }
    },
    "#1f5a44",
  );
const device = (live) =>
  sprite(22, 16, (b) => {
    b.r(3, 6, 16, 8, "#4b4845")
      .r(3, 6, 16, 1, "#8b91a0")
      .ell(8, 10, 3, 3, "#c4a05a")
      .r(14, 8, 3, 3, live ? "#e5402f" : "#5f8a5a")
      .line(1, 13, 5, 14, "#a8352a")
      .line(17, 14, 21, 12, "#5a63b0");
  });
export const TEARS = [
  ["street", 1120, 330, "Closed. It smelled of snow and burnt sugar."],
  [
    "archive",
    250,
    262,
    "Closed. Forty folders are now filed under a language that isn’t ours.",
  ],
  [
    "gallery",
    575,
    190,
    "Closed. For a second all the paintings looked at me. All of them approved.",
  ],
];
export const TRAPS = [
  ["home", 330, 176],
  ["archive", 390, 160],
  ["warung", 236, 172],
];
export function litter(scenes) {
  const tears = [tear(0), tear(1), tear(2)];
  const wired = [device(true), device(false)];
  const has = (t, id) => t.flags.has(id);
  TEARS.forEach(([scene, x, y, text], i) => {
    const id = `tear-${i}`;
    const open = (t) => has(t, "ciri-met") && !has(t, id);
    scenes[scene].items.push(
      item(
        (s, time, t) => (open(t) ? tears[Math.floor(time * 6) % 3] : null),
        x,
        y,
        null,
      ),
    );
    (scenes[scene].props ||= []).push({
      id,
      x,
      y,
      reach: 28,
      mark: [x, y - 60],
      gone: (s, t) => !open(t),
      verb: "Close the tear",
      act: (s, t) => {
        t.on.flag(id);
        t.burst(x, y - 30, "#8ff0b0");
        return ["static", text];
      },
    });
  });
  TRAPS.forEach(([scene, x, y], i) => {
    const id = `trap-${i}`;
    scenes[scene].items.push(
      item(
        (s, _, t) => (has(t, "seb-met") ? wired[+has(t, id)] : null),
        x,
        y,
        null,
      ),
    );
    (scenes[scene].props ||= []).push({
      id,
      x,
      y: y + 4,
      reach: 26,
      mark: [x, y - 18],
      gone: (s, t) => !has(t, "seb-met") || has(t, id),
      verb: "Disarm the trap",
      open: `trap:${i}`,
    });
  });
}
