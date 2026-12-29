// Work that happens in rooms that already exist: a supper table on the street,
// loose thesis pages, a fishing line, a delivery round, and the detective who
// finally sits down somewhere.
import { gate } from "./putar.js";
import { bite } from "./ground.js";
import * as make from "./props.js";
import { RAMP, sprite } from "./brush.js";
import { bar, owls } from "./wilds.js";
import { MINE, onWall } from "../antre.js";
import { pot } from "./antre.js";
import { joins, serves } from "./awal.js";

const { wood, cream } = RAMP;
const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
const lit = (x, y, r, color, power = 1, flicker = 0) => ({
  x,
  y,
  r,
  color,
  power,
  flicker,
});
const FIRE = "255,176,92";
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const on = (t, id) => t.flags.has(id);
const step = (t, a, z) => on(t, a) && !on(t, z);
// Whenever she's at the table with nothing else in front of her.
const atHers = (t) => on(t, "r1-on") && !["prep-go", "r4-met"].some((f) => on(t, f)) && !step(t, "r2-on", "r2");
// Nobody leaves by accident. He goes when he has told Ciri he's ready.
const notYet = (t) =>
  ["prep-go", "in-crossroad", "r4-met"].some((f) => on(t, f))
    ? null
    : on(t, "sp2")
      ? "That’s the way out. Not without Ciri, and not before I’ve told somebody."
      : "Past here it’s the map’s turn. I said I’d go with Ciri, and she’s still sitting down.";

// A small table, empty or laid for supper.
const board = (n) =>
  sprite(76, 32, (s) => {
    s.block(3, 9, 70, 11, 6, wood)
      .r(8, 24, 5, 7, wood[1])
      .r(63, 24, 5, 7, wood[1]);
    s.r(36, 2, 4, 9, cream[4]).r(37, 0, 2, 3, "#ffcf6b");
    if (n)
      for (const x of [20, 56]) {
        s.ell(x, 14, 10, 4, "#e9e4d8").ell(x, 14, 7, 2, "#cdb283");
        for (let i = 0; i < 4; i++)
          s.r(x - 8, 11 + i * 2, 16, 1, "#a87556").r(
            x - 5,
            11 + i * 2,
            8,
            1,
            "#6b3a22",
          );
      }
    if (n > 1)
      s.r(29, 8, 5, 6, "#8f3a30").r(43, 8, 5, 6, "#8f3a30").r(29, 8, 5, 1, "#e7d8b8");
  });
const coffee = sprite(76, 32, (s) => {
  s.block(3, 9, 70, 11, 6, wood)
    .r(8, 24, 5, 7, wood[1])
    .r(63, 24, 5, 7, wood[1]);
  for (const x of [18, 54])
    s.r(x, 6, 7, 8, "#e9e4d8").r(x + 1, 6, 5, 2, "#3b2418").r(x + 7, 8, 2, 3, "#e9e4d8");
  s.ell(38, 13, 5, 2, "#8b91a0").r(35, 11, 5, 1, "#f2e4c4").r(39, 10, 2, 1, "#ff9a4a");
});
const page = (f) =>
  sprite(16, 12, (s) =>
    f
      ? s.line(2, 8, 13, 3, "#f3e6c8", 3).line(4, 8, 11, 5, "#a89a80")
      : s.r(3, 2, 10, 8, "#f3e6c8").r(5, 4, 6, 1, "#a89a80").r(5, 6, 5, 1, "#a89a80"),
  );
const sheets = [page(0), page(1)];

export const PAGES_LOST = [
  [150, 246],
  [420, 300],
  [560, 396],
  [700, 330],
  [890, 300],
  [1060, 392],
  [1250, 330],
];
// The courier's round, by street number.
export const DROPS = [
  [184, 236, "Archive. Slid it under the rooster."],
  [928, 236, "Warung. The coffee man signed with a coffee ring."],
  [470, 404, "Mailbox. A parcel for a mailbox. I don’t ask."],
  [1216, 236, "Photo studio. “Do not bend.” I bent with it."],
  [1400, 236, "Flats, third floor. Somebody up there clapped."],
];
const CATCH = [
  "A sandal. Left. The sea keeps the right ones.",
  "A tin of biscuits, sealed, with sewing thread inside. Even out here.",
  "An actual fish. We looked at each other. I said sorry first.",
];

export function employ(scenes) {
  const { street, warung, mill } = scenes;
  const plates = [board(0), board(1), board(2)];

  // ------------------------------------------------------------- the street
  const led = {
    id: "sebastian",
    x: 1330,
    y: 312,
    walk: [900, 1330],
    led: true,
    eat: "smoke",
    when: (t) => step(t, "w1-go", "w1-in"),
  };
  const seb = street.people.find((p) => p.id === "sebastian");
  seb.when = (t) => !on(t, "w1-go") || on(t, "w1-out");
  street.people.push(led);
  street.items.push(
    item((s, _, t) => plates[atHers(t) && on(t, "r1-sit") && !s.porch && !t.feast ? 2 : 0], 912, 404, [
      70, 12,
    ]),
    item(make.stool(), 896, 386, null, { above: -10 }),
    item(make.stool(), 930, 386, null, { above: -10 }),
    item(
      (_, time) => owls[Math.floor(time * 0.7) % 7 === 3 ? 1 : +(time % 5 < 0.2) * 2],
      118,
      76,
      null,
    ),
  );
  street.lights.push(lit(912, 380, 70, FIRE, 0.9, 0.05));
  street.edges = [
    {
      to: "crossroad",
      side: "right",
      at: [1461, 322],
      r: 44,
      in: [1428, 322],
      lock: (t) =>
        on(t, "has-map")
          ? notYet(t)
          : "The road goes on past the last lamp. Without a map I’d be back here in an hour. Or never.",
    },
  ];
  street.tune = (s, t) =>
    s.run
      ? "race"
      : t.finished
        ? "morning"
        : step(t, "r1-sit", "r2-on") && dist(t.me, s.porch ? { x: 458, y: 226 } : { x: 912, y: 390 }) < 120
          ? "supper"
          : "street";
  street.bed = { sea: 1, crickets: 0.12 };
  street.calls = ["dog", "scooter", "leaves"];
  street.sources = [{ bed: "sizzle", x: 740, y: 388, r: 210 }];
  street.floor = "stone";
  // Nobody stands by the sea with a rod in a thunderstorm, so it holds off.
  street.forecast = (s, t) =>
    step(t, "fs-on", "fs") && t.wx.kind === "storm" ? "rain" : null;
  Object.assign(street.state, { pages: 0, fish: null, run: null, slack: 0, porch: false });

  const { tick, actors } = street;
  street.begin = (t, s) => {
    s.run = s.fish = null;
    led.x = 1330;
    led.y = 312;
    if (on(t, "w1")) t.on.flag("w1-out");
  };
  street.aim = (s) => (s.run ? DROPS[s.run.i] : null);
  // Dry paper runs. Wet paper sticks to the road and gives up.
  const loose = (t) => 1 - Math.min(1, (t.wx.rain || 0) * 2);
  const spot = (i, time, k = 1) => [
    PAGES_LOST[i][0] + Math.sin(time * 0.6 + i * 2) * 44 * k,
    PAGES_LOST[i][1] + Math.sin(time * 1.1 + i) * 8 * k,
  ];
  const runner = street.people.find((p) => p.id === "courier");
  const [west] = runner.walk;
  street.tick = (t, s, dt) => {
    tick(t, s, dt);
    s.wall = onWall(t.flags);
    // He goes round people who are eating.
    (runner.dryer?.walk || runner.walk)[0] = s.porch && on(t, "r1-on") && !on(t, "r2-on") ? 520 : west;
    if (led.when(t)) {
      // Down the pavement to the coffee, at the speed of a man with bad knees.
      const goal = led.x > 1100 ? { x: 1096, y: 250 } : { x: 928, y: 222 };
      const d = dist(led, goal) || 1;
      const v = Math.min(d, (dist(led, t.me) > 260 ? 30 : 58) * dt);
      led.x += ((goal.x - led.x) / d) * v;
      led.y += ((goal.y - led.y) / d) * v;
      led.step += v;
      led.face = "left";
      if (goal.x === 928 && d < 3) {
        t.on.flag("w1-in");
        t.on.sound("door");
      }
    }
    if (step(t, "pg-on", "pg"))
      PAGES_LOST.forEach((_, i) => {
        if (on(t, `pg-${i}`)) return;
        const [x, y] = spot(i, t.reduced ? 0 : t.time, loose(t));
        if (dist(t.me, { x, y }) > 19) return;
        t.on.flag(`pg-${i}`);
        t.on.sound("page");
        if (t.wetness && !on(t, "pg-wet")) {
          t.on.flag("pg-wet");
          return t.think("Rain has glued it to the road. It peels off in one piece, like a very sad sticker.");
        }
        const n = PAGES_LOST.filter((_, k) => on(t, `pg-${k}`)).length;
        t.think(
          [
            "",
            "Page 12. It says “see page 11”.",
            "Page 40. There’s a coffee ring on the conclusion.",
            "Page 3. “This study aims to”. It got away while aiming.",
            "Page 61. A comma has been circled five times. In love, I think.",
            "Page 74. The last one. No, the sixty-eighth is the last one. Help.",
            "Page 19. Somebody drew the cat in the margin.",
            "That’s seven. All of them, slightly more travelled.",
          ][n],
        );
      });
    const f = s.fish;
    if (f) {
      f.at += dt;
      if (dist(t.me, { x: 230, y: 412 }) > 26) {
        s.fish = null;
        t.think("The line went slack. So did I.");
      } else if (!f.bite && f.at > f.when) {
        f.bite = true;
        t.on.sound("plop");
        t.relabel();
      } else if (f.bite && f.at > f.when + 1.5) {
        s.fish = null;
        t.think("Gone. It took the bait and left a review.");
        t.relabel();
      }
    }
    if (step(t, "xp-on", "xp-done")) {
      if (t.bike.on && !s.run) {
        const all = 46 + s.slack + (t.wetness ? 9 : 0);
        s.run = { i: 0, left: all, all };
        t.on.sound("start");
        t.think(t.wetness ? "Five parcels under my jacket, wet road. I get nine more seconds and I’d like to use them alive." : "Five parcels. Follow the arrow. Don’t brake for dignity.");
      }
      const r = s.run;
      if (r) {
        r.left -= dt;
        const [x, y, text] = DROPS[r.i];
        if (dist(t.me, { x, y }) < 40) {
          t.on.sound("parcel");
          t.burst(t.me.x, t.me.y - 20, "#f2e4c4");
          t.think(text);
          if (++r.i === DROPS.length) {
            s.run = null;
            t.on.flag("xp-done");
          }
        } else if (r.left < 0) {
          s.run = null;
          s.slack += 12;
          t.on.sound("lose");
          t.dismount();
          t.think(
            "Too slow. The courier says I can have more time if I get back on. He isn’t angry. He’s sweating.",
          );
        }
      }
    }
  };
  street.actors = (s, time, t) => {
    const list = actors(s, time, t);
    if (step(t, "pg-on", "pg"))
      PAGES_LOST.forEach((_, i) => {
        if (on(t, `pg-${i}`)) return;
        const k = loose(t);
        const [x, y] = spot(i, time, k);
        list.push({
          img: sheets[k < 0.2 ? 0 : Math.floor(time * 3 + i) % 2],
          x,
          y: y - 3 * k - Math.abs(Math.sin(time * 2 + i)) * 7 * k,
          z: y,
          shade: 8,
          shadeY: y,
        });
      });
    return list;
  };
  street.paint = (g, ox, oy, t) => {
    const f = street.state.fish;
    if (!f) return;
    const dip = f.bite ? 4 : Math.sin(t.time * 2) * 1.2;
    const [x0, y0] = [t.me.x + 8 - ox, t.me.y - 34 - oy];
    const [x1, y1] = [212 - ox, 452 - oy + dip];
    g.fillStyle = "#785044";
    for (let i = 0; i < 26; i++)
      g.fillRect(Math.round(x0 - i * 0.7), Math.round(y0 + 12 - i * 0.7), 2, 2);
    g.fillStyle = "#c7cfd2";
    for (let i = 0; i <= 30; i++) {
      const k = i / 30;
      g.fillRect(
        Math.round(x0 - 18 + (x1 - x0 + 18) * k),
        Math.round(y0 - 6 + (y1 - y0 + 6) * k + Math.sin(k * 3.1) * 8),
        1,
        1,
      );
    }
    g.fillStyle = "#bd4a3c";
    g.fillRect(Math.round(x1) - 2, Math.round(y1) - 2, 4, 4);
    g.fillStyle = "#f2e4c4";
    g.fillRect(Math.round(x1) - 2, Math.round(y1), 4, 2);
  };
  street.over = (g, t) => {
    const r = street.state.run;
    if (!r) return;
    bar(g, t, r.left / r.all, r.left < 10 ? "#bd4a3c" : "#ffc66d");
    DROPS.forEach((_, i) => {
      const x = Math.round(t.w / 2 - 35 + i * 15);
      g.fillStyle = "#120c12";
      g.fillRect(x - 1, 45, 11, 10);
      g.fillStyle = i < r.i ? "#6fae7a" : "#c98a4b";
      g.fillRect(x, 46, 9, 8);
      g.fillStyle = i < r.i ? "#4f8a5a" : "#8f5f34";
      g.fillRect(x + 4, 46, 1, 8);
    });
  };
  street.props.push(
    pot,
    {
      id: "supper",
      get x() {
        return street.state.porch ? 470 : street.state.wall ? MINE[0] : 930;
      },
      get y() {
        return street.state.porch ? 236 : 412;
      },
      reach: 40,
      first: true,
      get mark() {
        return street.state.porch ? [458, 172] : [street.state.wall ? MINE[0] : 912, street.state.wall ? 380 : 344];
      },
      // She's waiting for a bowl of broth, and it isn't going to walk here.
      gone: (s, t) => !atHers(t) || Boolean(t.me.sit || t.feast) || (on(t, "r1-sit") && !on(t, "r1-bowl") && !on(t, "r1")),
      verb: (s, t) => (on(t, "r1") ? "Sit with Ciri again" : on(t, "r1-sit") ? "Put the broth down" : "Sit down next to Ciri"),
      act: (s, t) => {
        if (!on(t, "r1")) {
          t.direct(on(t, "r1-sit") ? joins : serves);
          return ["step", ""];
        }
        if (s.wall && !s.porch) {
          t.sit(...MINE, "front");
          return ["sit", ""];
        }
        if (s.porch) t.sit(470, 219, "front", null, 222);
        else t.sit(930, 388, "front");
        return ["sit", ""];
      },
    },
    {
      id: "line",
      x: 230,
      y: 412,
      reach: 22,
      first: true,
      mark: [230, 380],
      gone: (s, t) => !step(t, "fs-on", "fs-3") && !t.trip?.fish,
      verb: (s) =>
        !s.fish ? "Cast the line" : s.fish.bite ? "Pull it in!" : "Wait for it",
      act: (s, t) => {
        if (!s.fish) {
          // They bite better in the rain, and for a while after it.
          s.fish = { at: 0, when: (1.8 + Math.random() * 2.6) * bite(t) };
          t.me.face = "down";
          return ["cast", ""];
        }
        if (!s.fish.bite) {
          s.fish = null;
          return ["splash", "Too early. The fisherman said “Hm.” It was a different Hm."];
        }
        s.fish = null;
        if (t.trip?.fish) return ["splash", t.trip.fish()];
        const n = [1, 2, 3].find((k) => !on(t, `fs-${k}`));
        t.on.flag(`fs-${n}`);
        return ["splash", CATCH[n - 1]];
      },
    },
  );

  // ------------------------------------------------------------- the warung
  const { begin } = warung;
  warung.begin = (t, s) => {
    begin?.(t, s);
    if (on(t, "w1-go")) t.on.flag("w1-in");
  };
  warung.items.push(
    item((s, _, t) => (step(t, "w1-in", "w1-out") ? coffee : plates[0]), 512, 206, [
      70, 12,
    ]),
    item(make.stool(), 496, 188, null, { above: -10 }),
    item(make.stool(), 530, 188, null, { above: -10 }),
  );
  warung.lights.push(lit(512, 164, 92, FIRE, 0.95, 0.03));
  warung.people.push({
    id: "sebastian",
    x: 496,
    y: 190,
    sit: "front",
    reach: 44,
    eat: "smoke",
    when: (t) => step(t, "w1-in", "w1-out"),
  });
  warung.props.push({
    id: "chair",
    x: 530,
    y: 216,
    reach: 36,
    first: true,
    mark: [512, 142],
    gone: (s, t) => !step(t, "w1-in", "w1-out") || Boolean(t.me.sit),
    verb: "Sit down with Sebastian",
    act: (s, t) => {
      t.sit(530, 190, "front", on(t, "seb-smoke") ? "smoke" : "cup");
      t.on.flag("w1-sit");
      if (!on(t, "w1")) t.together("sebastian");
      return ["cup", ""];
    },
  });
  warung.props.push({
    id: "beat",
    verb: "Use the drum machine",
    x: 104,
    y: 176,
    reach: 32,
    mark: [104, 128],
    open: "beat",
    gone: (s, t) => !on(t, "sg-on"),
  });
  warung.tune = (s, t) =>
    step(t, "w1-in", "w1-out") && t.me.sit
      ? "noir"
      : on(t, "sg-1")
        ? "loop"
        : "warung";
  warung.bed = { room: 0.6 };
  warung.calls = ["cup", "spoon"];
  warung.floor = "tile";

  // --------------------------------------------------------------- the mill
  // There is a road past the gate. It comes back in by the gate.
  mill.edges = [
    {
      to: "crossroad",
      side: "left",
      at: [22, 306],
      r: 40,
      in: [48, 306],
      play: gate,
    },
  ];
}
