// The night cases that happen somewhere else: a house that is almost Sebas's,
// a field of dead monitors, and flat 302. Homages in mood, not in design:
// everything here is original.
import { odd, place } from "./kota.js";
import { RAMP, canvas, random, sprite } from "./brush.js";
import * as make from "./props.js";
import { found } from "./caught.js";

const { steel } = RAMP;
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
  const wall = (w) => odd(`sekat${w}`);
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
    bg: place("kantor", W, H),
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
      // Chairs and plants are never quite where he left them. Only behind his back.
      for (const i of t.scene.items) {
        if (!i.solid || i.solid[0] > 20) continue;
        i.home ??= i.x;
        if (t.onScreen(i)) i.due = 1.5;
        else if ((i.due = (i.due ?? 1.5) - dt) < 0) {
          i.due = 5 + Math.random() * 6;
          i.x = i.home + Math.round(Math.random() * 26 - 13);
          t.grids = {};
        }
      }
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
        s.grace = 9;
        t.direct((q) => found(q, s, () => q.wipe(() => {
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
        })));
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

// ---------------------------------------------------------------- Flat 302
export function flat() {
  const W = 440;
  const H = 300;
  const stove = make.stove();
  const pot = odd("panci");
  const mattress = odd("kasur");
  const plates = odd("piring");
  const tvs = [odd("tv0"), odd("tv1")];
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
    bg: place("flat", W, H),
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
      item(make.chair(), 294, 220, [16, 8]),
      item(make.chair(), 366, 220, [16, 8]),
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
          ? t.flags.has("tape-off")
            ? "Empty. They’ve left the light on, and the door open. There’s a third plate, washed."
            : "Empty. The tape was cut from the inside. There’s a third plate, washed."
          : t.flags.has("tape-off")
            ? "Two people. The tape’s in a ball by the door. It’s still dark in here."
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
