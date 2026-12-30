import { alone, dark } from "../malam.js";
import { RAMP, canvas, sprite } from "./brush.js";
import { cat } from "./people.js";
import { WHO } from "./orang.data.js";
import { orang, people } from "./orang.js";
import { LAMP } from "./scale.js";
import * as make from "./props.js";
import { buildArt, buildGallery } from "./art.js";
import { outlook, place, thing, tree } from "./kota.js";
import { art as things } from "./selasa/gerak.js";
import { HERS, onWall } from "../antre.js";
import { grave } from "./grave.js";
import { lane } from "./lane.js";
import { flat, inside } from "./under.js";
import { dungeon, litter, mill, tv, ward } from "./worlds.js";
import { employ } from "./jobs.js";
import { crossroad, forest, hill, scatter } from "./wilds.js";

// The eleventh night, from her table to the mailbox.
const first = (t) => t.flags.has("pro-on") && !t.flags.has("pro");
const { steel, red, olive, teal } = RAMP;
const WARM = "255,184,104";
const PALE = "255,214,150";

// Where each stop is. spot: the player's feet. look: where they face.
export const STOPS = {
  ledger: { scene: "home", spot: [150, 146], look: "up", mark: [150, 66] },
  gallery: { scene: "home", spot: [380, 138], look: "up", mark: [400, 60] },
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

// Each scene lists its floor, its furniture (sorted by the y of its feet) and
// its lights. solid: [width, depth] of the footprint, measured up from y.
export function buildScenes(media) {
  const cast = Object.fromEntries(
    Object.keys(WHO).map((id) => [id, orang(id)]),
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
  const lamp = thing("lamp");
  const knight = make.talion();
  const sleepy = [make.komala(0), make.komala(1)];
  const lamps = [
    [340, 262],
    [730, 262],
    [1086, 262],
    [1448, 262],
    [120, 418],
    [560, 418],
    [1000, 418],
    [1300, 418],
  ];
  const street = {
    w: W,
    h: 476,
    outdoor: true,
    bg: place("jalan", W, 476),
    bounds: [14, 214, W - 14, 417],
    items: [
      ...lamps.map(([x, y]) => item(lamp, x, y, [12, 6])),
      item(thing("tree1"), 32, 214, [18, 8], { tree: true }),
      item(thing("tree2"), 356, 212, [18, 8], { tree: true }),
      item(thing("tree3"), 1090, 210, [18, 8], { tree: true }),
      item(thing("board"), 704, 216, [54, 8]),
      item(make.menuBoard("KOPI", 2), 992, 226, [22, 8]),
      item(make.menuBoard("FOTO", 4), 1168, 224, [22, 8]),
      item(thing("pole"), 392, 214, [8, 6]),
      item(thing("pole"), 1068, 214, [8, 6]),
      item(make.flowerBox(60, 3), 855, 212, null),
      item(make.flowerBox(60, 5), 1001, 212, null),
      item(make.scooter(), 262, 262, [40, 8]),
      item(make.drum(), 664, 382, [18, 8]),
      item(make.crate(["#5b7a58", "#777b50"]), 836, 392, [24, 10]),
      item(tree("kelapa1"), 290, 418, [12, 6], { tree: true }),
      item(tree("kelapa2"), 1110, 418, [12, 6], { tree: true }),
      item(tree("kelapa3"), 1440, 418, [12, 6], { tree: true }),
      item(make.bench(), 456, 220, [54, 12]),
      item(make.bench(), 380, 414, [54, 12]),
      item(make.bench(), 1210, 414, [54, 12]),
      item(thing("lidah"), 508, 214, [16, 8]),
      item(thing("bunga"), 580, 214, [16, 8]),
      item(thing("bunga2"), 892, 214, [16, 8]),
      item(thing("lidah2"), 966, 214, [16, 8]),
      item(thing("bunga"), 1140, 214, [16, 8]),
      item(tree("semak3"), 80, 214, [30, 8]),
      item(tree("semak1"), 268, 214, [30, 8]),
      item(thing("cabai"), 1366, 214, [16, 8]),
      item(thing("lidah"), 1440, 214, [16, 8]),
      item(make.crate([olive[3], "#c4a05a"]), 838, 214, [24, 10]),
      item(make.mailbox(), 470, 394, [20, 8]),
      item(thing("cart"), 769, 409, [110, 20]),
      // The cloth over it: whoever stands under it, or behind it, is still seen.
      item(thing("tarp", 42), 770, 365, null, { above: 46, tree: true }),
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
            !has("ciri-met") || (has("case-ciri") && !has("r1-on")) || (has("r2-on") && !has("r2"))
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
          // Before the map, and again once she's back out of the wood.
          ((t.flags.has("r1-on") && !t.flags.has("r2-on")) || (t.flags.has("r2") && !t.flags.has("prep-go") && !t.flags.has("r4-met")) || (t.flags.has("r6-home") && !t.flags.has("r6-ask"))) &&
          !(onWall(t.flags) && !street.state.porch) &&
          (["r1", "r1-broth"].some((f) => t.flags.has(f)) && !t.flags.has("r2")) === fed &&
          Boolean(street.state.porch) === porch,
      })),
      { id: "ciri", x: HERS[0], y: HERS[1], sit: "front", reach: 44, when: (t) => onWall(t.flags) && !street.state.porch },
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
      ...lamps.map(([x, y]) => lit(x, y - LAMP + 16, 116, WARM, 1, 0.03)),
      ...lamps.map(([x, y]) => lit(x, y - 4, 82, WARM, 0.6)),
      // What is lit from inside, and what falls out of it onto the pavement.
      ...[856, 1003].map((x) => lit(x, 156, 74, WARM, 0.95)),
      ...[545, 856, 928, 1003].map((x) => lit(x, 224, 58, WARM, 0.6)),
      lit(928, 172, 44, WARM, 0.8),
      lit(545, 82, 58, WARM, 0.95),
      lit(545, 146, 46, PALE, 0.9),
      lit(101, 142, 46),
      lit(263, 142, 46),
      lit(184, 124, 58),
      lit(184, 48, 46, PALE, 0.6),
      lit(801, 75, 46, "255,92,84", 0.9),
      lit(1216, 72, 80, PALE, 0.95),
      lit(769, 168, 34, WARM, 0.8),
      lit(1216, 150, 92, "255,96,72", 1),
      lit(1216, 226, 64, "255,96,72", 0.5),
      lit(728, 366, 100, "255,150,70", 1, 0.1),
      lit(752, 392, 70, WARM, 0.7),
      lit(470, 372, 40, PALE, 0.5),
      lit(1404, 8, 56, WARM, 0.85),
      lit(1439, 66, 34, WARM, 0.7),
      lit(758, 322, 74, WARM, 0.85),
      lit(1400, 158, 58, WARM, 0.7),
      lit(1400, 226, 50, WARM, 0.4),
      lit(704, 180, 62, PALE, 0.8),
      ...[156, 212].map((x) => lit(x, 135, 34, WARM, 0.8)),
    ],
    halos: [
      ...lamps.map(([x, y]) => [x, y - LAMP + 16, 30]),
      [728, 364, 26],
      ...[156, 212].map((x) => [x, 134, 9]),
      [545, 141, 9],
      [769, 166, 9],
      [758, 321, 12],
      [801, 75, 22, 0.2],
      ...[856, 1003].map((x) => [x, 150, 46, 0.3]),
      [545, 80, 30, 0.3],
    ],
    lampX: lamps.map(([x]) => x),
    leaves: true,
    smoke: [
      [704, 352],
      [724, 350],
      [742, 352],
    ],
    doors: [
      { x: 184, y: 214, to: "archive", name: "the archive" },
      { x: 544, y: 214, to: "home", name: "my place" },
      {
        // Up between the notice board and the coffee shop.
        x: 765,
        y: 214,
        to: "lane",
        name: "the lane",
        lock: (t) => (t.flags.has("pro") ? null : "Those are other people’s stairs. I don’t know anybody up there."),
      },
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
          ["leaves", "Komala. That’s my koala. She was a render this morning."]
        ),
      },
      {
        id: "brokoli",
        x: 826,
        y: 414,
        reach: 22,
        quiet: true,
        // He has to get up and bend over it.
        feet: true,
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
  const homeBg = place("kos", 512, 352);
  // Real renders hang on the wall; they're drawn in once they've loaded.
  const frames = [
    ["witch-room-final.webp", 304, 26, 54, 32],
    ["madness-corridor.webp", 368, 22, 26, 26],
    ["house.webp", 404, 22, 44, 25],
  ];
  const screens = [tv(true), tv("saved"), tv(false)];
  const home = {
    w: 512,
    h: 352,
    bg: homeBg,
    bounds: [16, 104, 496, 334],
    exit: [256, 330],
    items: [
      // The door is on the street side, so this one looks out at the back.
      item(outlook(44, 38, "roofs"), 240, 67, null),
      item(make.streetPane(), 310, 351, null),
      item(make.bookshelf(4), 40, 118, [54, 16]),
      item(make.ledgerDesk(), 150, 132, [102, 26]),
      item(make.renderDesk(), 400, 132, [102, 26]),
      item(make.pressBench(), 86, 246, [90, 28]),
      item(make.bed(), 460, 292, [58, 80]),
      item(make.pot(3), 286, 114, [16, 8]),
      item(make.pot(8), 28, 322, [16, 8]),
      item(make.stove(), 398, 322, [48, 22]),
      item(things.kettle, 406, 294, null, { above: 29 }),
      item(make.crate([red[3], olive[3], "#c4a05a"]), 350, 324, [24, 12]),
      item(make.bookshelf(11, 44, 70), 116, 328, [42, 14]),
      item((st, _, t) => screens[dark(t.flags) ? 2 : (Number(t.vars.fri) || 0) > 5 ? 1 : 0], 172, 328, [44, 12]),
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
      lit(310, 338, 46, "255,206,140", 0.62),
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
        // Until the cat has got out there's only one thing on it he wants.
        verb: (s, t) => (first(t) ? "Go in to Theresa" : "Look at the console"),
        leads: (t) => ((first(t) && !t.flags.has("pro-eat")) || alone(t)) && "mill",
        gone: (s, t) => dark(t.flags),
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
  const cab = (x, ramp, open, i) =>
    item(make.cabinet(ramp, open, i), x, 112, [32, 18]);
  const archive = {
    w: 480,
    h: 320,
    bg: place("arsip", 480, 320),
    bounds: [16, 100, 464, 302],
    exit: [240, 298],
    items: [
      item(outlook(32, 54, "roofs"), 240, 77, null),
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
    bg: place("kopi", 580, 320),
    bounds: [16, 100, 564, 302],
    exit: [290, 298],
    // His own way out, to the crates and the tap.
    doors: [{ x: 555, y: 100, to: "lane", name: "the lane", lock: (t) => (t.flags.has("pro") ? null : "Staff only. There’s no sign. There’s just his apron, hanging on it.") }],
    items: [
      item(outlook(48, 36, "roofs"), 340, 63, null),
      item(outlook(48, 36, "roofs", 40), 420, 63, null),
      item(make.counter(150), 104, 158, [148, 22]),
      item(make.marble(112, 26), 336, 230, [146, 58]),
      item(make.cups(4), 336, 205, null, { above: 26 }),
      item(make.stool(), 306, 262, null),
      item(make.stool(), 366, 262, null),
      item(make.marble(56, 20), 84, 250, [54, 22]),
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
      [136, 100],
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
    lane: lane(),
  };
  litter(scenes);
  scatter(scenes);
  employ(scenes);
  for (const scene of Object.values(scenes))
    for (const p of scene.people) p.sheet = cast[p.id];
  const loaded = [
    people(),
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
