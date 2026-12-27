// Gang Belakang, up the stairs behind the coffee shop: three terraces, five
// homes, one tap, one table. Who is home is decided in homes.js. What hangs on
// the line belongs to somebody, and the rain doesn't care whose it is.
import { trusts } from "../bonds.js";
import * as make from "./props.js";
import { canvas, sprite } from "./brush.js";
import { lane as cut, place, thing as street } from "./kota.js";
import { low } from "./nights.js";
import { seated } from "./seats.js";
import { hangs } from "./cloth.js";
import { listens, taps } from "./kentong.js";
import { laundry } from "./washing.js";

// Cut out once, however often it is asked for.
const kept = {};
const thing = (id) => (kept[id] ||= cut(id));
const WARM = "255,184,104";
const FIRE = "255,140,70";
const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
const wall = (x, y, w, d) => ({ img: null, x, y, solid: [w, d] });
const lit = (x, y, r, color, power, flicker = 0) => ({ x, y, r, color, power, flicker });
const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pick = (list, n) => list[Math.abs(n) % list.length];

// ------------------------------------------------------------- her six chairs
// Each of them has something on it that somebody left. Nobody explains this.
export const CHAIRS = [[36, 201], [59, 201], [82, 201], [150, 201], [173, 201], [196, 201]];
const HERS = 3;

// ------------------------------------------------------------------ the place
export function lane() {
  const W = 560;
  const H = 800;
  const chair = thing("chair");
  const kentong = thing("kentongan");
  const wash = laundry();
  const post = thing("post");
  const scene = {
    w: W, h: H,
    bg: place("gang", W, H),
    // The sky is a sheet of its own, so that daylight colours it and not the roofs.
    sky: place("ganglangit", W, 150),
    // What lies flat: rain stands in the first kind, only darkens the second,
    // and the third is roof, where nothing stays but snow.
    flat: {
      floor: [[0, 184, W, 243], [0, 243, 322, 285], [0, 434, 376, 553], [376, 434, W, 487], [0, 627, 384, 766], [384, 665, W, 766]],
      wet: [[252, 286, 310, 436], [116, 552, 178, 627]],
      snow: [[14, 70, 224, 100], [272, 102, 360, 122], [391, 62, 489, 90], [7, 313, 241, 343], [324, 245, 554, 269], [378, 489, 556, 511], [0, 284, 246, 288], [0, 552, 114, 557], [184, 552, 380, 557]],
      but: [[262, 628, 330, 655], [330, 398, 548, 452], [278, 184, 354, 206], [20, 184, 218, 212], [12, 434, 236, 446]],
    },
    floor: "stone",
    horizon: 100,
    tune: "lane",
    bed: { wind: 0.4, crickets: 0.5, sea: 0.12 },
    calls: ["gecko", "dog", "leaves"],
    bounds: [8, 187, W - 8, 772],
    edges: [
      { to: "street", side: "down", at: [213, 770], r: 28, in: [213, 738] },
      { to: "warung", side: "down", at: [452, 770], r: 18, in: [452, 742] },
    ],
    ambient: [88, 95, 148],
    slopes: [[250, 284, 312, 438], [114, 550, 180, 628]],
    state: { ...wash.state, rung: -9 },
    forecast: wash.forecast,
    actors: wash.loose,
    items: [
      // the top terrace
      ...CHAIRS.map(([x, y], i) => item(chair, x, y, i === HERS ? null : [14, 6])),
      ...CHAIRS.map(([x, y], i) =>
        item((_, __, t) => {
          const id = t && i !== HERS && seated(t.flags)[i > HERS ? i - 1 : i];
          return id ? thing(`left-${id}`) : null;
        }, x, y - 11, null, { above: 12 }),
      ),
      item(thing("fence1"), 56, 226, [84, 6]),
      item(thing("fence2"), 177, 226, [90, 6]),
      wall(224, 224, 6, 40),
      wall(6, 224, 10, 40),
      wall(316, 206, 76, 24),
      item((s, time) => (time - s.rung < 1.2 ? tilted(kentong, Math.sin((time - s.rung) * 22) * (1.2 - (time - s.rung))) : kentong), 291, 156, null, { above: 52 }),
      ...[0, 1, 2, 3].map((i) =>
        item((_, time, t) => hangs(`paper${i}`, thing(`paper${i}`), 500 + i * 14, 0.5, time, t), 500 + i * 14, 160, null, { above: 28 })),
      item(sprite(66, 4, (b) => { for (let x = 0; x < 66; x++) b.r(x, Math.round(1 + Math.sin((x / 66) * Math.PI) * 2), 1, 1, "#8f8a86"); }, null), 520, 145, null, { above: 42 }),
      item(thing("pole"), 552, 192, [6, 6]),
      item(street("bunga"), 238, 190, [16, 8]),
      item(street("lidah"), 382, 190, [16, 8]),
      item(street("cabai"), 24, 242, [16, 8]),
      item(thing("parapet"), 124, 292, [250, 10]),
      wall(441, 304, 236, 58),
      wall(124, 434, 246, 142),
      wall(324, 434, 14, 188),
      wall(441, 400, 236, 110),
      // the middle one
      ...[334, 465, 545].map((x) => item(post, x, 437, [8, 6])),
      item(thing("flight"), 505, 439, null),
      wall(526, 439, 44, 8),
      item(thing("table"), 400, 444, [122, 12]),
      ...[370, 430].map((x) => item(thing("stool"), x, 468, null)),
      item(thing("coal"), 112, 446, [40, 8]),
      item(street("bunga2"), 180, 446, [16, 8]),
      ...wash.items,
      wall(56, 618, 112, 64),
      wall(284, 618, 196, 64),
      wall(556, 470, 10, 80),
      wall(468, 662, 184, 174),
      // the bottom one
      item(street("lamp"), 252, 692, [8, 6]),
      wall(296, 655, 68, 26),
      item(thing("crates"), 524, 744, [46, 14]),
      item(make.crate(["#573b37", "#785044"]), 492, 742, null, { above: -12 }),
      item(street("bunga"), 30, 646, [16, 8]),
      item(make.bucket(), 338, 652, [12, 6]),
      item(make.scooter(), 60, 716, [40, 8]),
      wall(88, 782, 176, 18),
      wall(339, 782, 176, 18),
      wall(520, 782, 84, 18),
    ],
    people: [],
    lights: [
      lit(115, 116, 78, WARM, 1, 0.02), lit(175, 136, 44, WARM, 0.7), lit(115, 206, 70, WARM, 0.4),
      lit(316, 142, 74, WARM, 0.95, 0.03), lit(316, 214, 70, WARM, 0.5),
      lit(440, 116, 60, WARM, 0.8), lit(460, 130, 44, WARM, 0.8), lit(440, 200, 60, WARM, 0.35),
      lit(373, 306, 54, WARM, 0.9), lit(400, 372, 96, WARM, 1.1, 0.02), lit(400, 440, 90, WARM, 0.6),
      lit(64, 400, 88, FIRE, 1.1, 0.06), lit(64, 450, 78, FIRE, 0.6, 0.06), lit(100, 364, 54, WARM, 0.7), lit(157, 382, 40, WARM, 0.6),
      lit(498, 550, 44, WARM, 0.7),
      lit(252, 572, 116, WARM, 1, 0.01), lit(252, 692, 104, WARM, 0.7),
      lit(452, 764, 84, WARM, 0.9),
    ],
    halos: [[252, 572, 26], [115, 114, 16, 0.24], [316, 140, 16, 0.24], [400, 370, 18, 0.26], [440, 114, 13, 0.2]],
    begin(t, s) {
      t.set("lanes", (Number(t.vars.lanes) || 0) + 1);
      wash.begin(t, s);
      Object.assign(s, { said: [], heard: false, told: false, called: false, fooled: false, lesson: false, comer: null, crew: false, pupil: null });
    },
    quits: wash.quits,
    tick(t, s, dt) {
      wash.tick(t, s, dt);
      listens(t, s);
    },
    // Wet steps, frozen steps: nobody runs on them.
    steep(t, p) {
      if (!this.slopes.some(([a, b, c, d]) => p.x > a && p.x < c && p.y > b && p.y < d)) return 1;
      const w = t.wx;
      return w.cover > 0.2 || w.cold > 0.75 ? 0.5 : w.soak > 0.4 ? 0.64 : 0.78;
    },
    props: [
      ...wash.props,
      { id: "tap", x: 312, y: 662, reach: 24, quiet: true, mark: [306, 604], verb: "Turn the tap", act: (s, t) => ["water", t.wx.cold > 0.75 ? "It coughs. Then ice, about the length of a finger." : pick(["Cold, and a bit of rust, and then it’s fine.", "There’s a list on the wall of who fills their bucket when. Somebody’s crossed out all the times and written “whenever”."], t.vars.lanes || 0)] },
      { id: "list", x: 246, y: 636, reach: 20, quiet: true, mark: [246, 594], verb: "Read the paper", act: () => ["paper", "WATER. Satay first, he’s cooking. Then coffee. Then whoever’s up. Don’t wake number five. Underneath, in another pen: she IS up."] },
      { id: "rota", x: 336, y: 216, reach: 24, quiet: true, mark: [306, 158], verb: "Read the watch list", act: () => ["paper", "Four columns for four people. One name in all of them, and somebody’s written “still him” across the weekend."] },
      { id: "kentong", x: 292, y: 214, reach: 18, quiet: true, mark: [291, 140], verb: "Tap the kentongan", act: (s, t) => void taps(t, s) },
      { id: "sea", x: 72, y: 276, reach: 44, quiet: true, mark: [72, 262], verb: "Look out over the roofs", act: (s, t) => { t.me.face = "down"; return ["wave", t.wx.fog > 0.4 ? "Nothing down there but white. I can hear it, though." : pick(["The street’s down there, and then the wall, and then the sea. From up here it’s one thing.", "My roof’s the one with the bent aerial. The kitchen light’s on. It’s always on.", "You can hear everybody from up here. Nobody looks up."], t.vars.lanes || 0)]; } },
      { id: "chairs", x: 118, y: 212, reach: 16, quiet: true, mark: [173, 176], verb: "Look at the chairs", act: (s, t) => { const n = seated(t.flags).length; return ["tap", n === 0 ? "Six chairs. One of them has a cushion." : n < 5 ? "Six chairs. Somebody’s left something on one of them." : "Six chairs. There’s no room to sit down."]; } },
      { id: "shoe", x: 486, y: 456, reach: 18, quiet: true, mark: [457, 330], verb: "Look up at the gallery", act: (s, t) => ["tap", trusts("student", t.flags) ? "One shoe outside Naufal’s door. Only the one." : "One shoe outside the door. Only the one."] },
      { id: "chalk", x: 352, y: 456, reach: 14, quiet: true, mark: [368, 372], verb: "Read the board", act: (s, t) => ["paper", scoreboard(t)] },
      { id: "kitchen", x: 66, y: 450, reach: 18, quiet: true, mark: [64, 372], verb: "Look into the kitchen", gone: (s, t) => t.people().some((p) => p.id === "cook"), act: (s, t) => ["stick", pick(["There’s no door in the frame. The hinges have been painted over.", "Something’s on a low flame, and there’s a plate over it. It isn’t mine to lift."], t.vars.lanes || 0)] },
      { id: "store", x: 480, y: 674, reach: 22, quiet: true, mark: [479, 624], verb: "Try the store", act: () => ["bad", "Padlocked. Coffee, by the smell. A lot of it."] },
      { id: "way-up", x: 452, y: 676, reach: 14, quiet: true, mark: [430, 610], verb: "Look up the iron stairs", act: () => ["tap", "One window. The curtain’s half closed, and it has faded exactly that far."] },
      { id: "knock-n", x: 115, y: 196, reach: 15, quiet: true, mark: [115, 150], verb: "Knock on the green door", gone: (s, t) => t.people().some((p) => p.id === "nenek"), act: () => ["knock", "Nobody. There’s a thread across the step. Knitting wool. Red."] },
      { id: "knock-r", x: 421, y: 196, reach: 15, quiet: true, mark: [421, 150], verb: "Knock on the blue door", gone: (s, t) => t.people().some((p) => p.id === "guard"), act: (s, t) => ["knock", "Nobody home. It smells of paint, down here at the gap."] },
      {
        id: "table", x: 400, y: 462, reach: 40, mark: [400, 402], after: 4,
        gone: (s, t) => Boolean(t.cut || s.arms.length || low(t)),
        verb: "Sit down at the long table",
        act: (s, t) => void t.table?.(),
      },
    ],
  };
  return scene;
}
// Turned a little on its string.
const turned = new Map();
function tilted(img, a) {
  const k = Math.round(a * 4);
  if (!k) return img;
  if (turned.has(k)) return turned.get(k);
  const c = canvas(img.width + 12, img.height);
  const g = c.getContext("2d");
  for (let y = 0; y < img.height; y++) g.drawImage(img, 0, y, img.width, 1, 6 + Math.round((k * y) / img.height), y, img.width, 1);
  turned.set(k, c);
  return c;
}
export const scoreboard = (t) => {
  const d = t.vars.domino || {};
  if (!d.n) return "DOMINOES, in chalk. There are drawings where the names should be. The cup has the most strokes.";
  return `DOMINOES, in chalk. There’s a black jacket on it now. That’s me. ${d.won || 0} won, ${d.n - (d.won || 0)} lost.`;
};
