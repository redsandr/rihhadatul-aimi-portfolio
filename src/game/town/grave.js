// The field behind the box: dead screens, and the thing that takes totals.
import { odd, place } from "./kota.js";
import { random, RAMP, sprite } from "./brush.js";
import { bout } from "./fight.js";
import { picture } from "./foes.js";
import { partner } from "./mates.js";

const { steel } = RAMP;
const on = (t, f) => t.flags.has(f);
const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
const lit = (x, y, r, color, power = 1) => ({ x, y, r, color, power, flicker: 0 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const LAIR = { x: 470, y: 226 };
const FIELD = { x: 560, y: 322 };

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
// ------------------------------------------------------------- the small plays
const beside = (f, id) => f.mates.find((m) => m.id === id);
const joins = (f, id, p) => {
  const m = partner(p.x, p.y, undefined, { id });
  f.mates.push(m);
  if (id === "ciri") f.ciri = m;
  return m;
};
// He pulls it out. The ground notices, and so does the man by the fire.
function* drawn(t, s, ring) {
  const girl = t.company();
  t.me.face = "left";
  yield 1.5;
  t.on.sound("low");
  t.quake(4);
  yield 0.7;
  const f = (s.fight = ring.start(t, "grave", s.fails));
  f.dir = -1;
  s.phase = "fight";
  if (girl) joins(f, "ciri", girl);
  yield (dt) => ring.rise(f, dt, t);
  if (f.ciri) {
    yield t.says(f.ciri, "They’re coming out of the GROUND, Sebas!", "scared");
    yield t.says(f.ciri, "... They’ve stopped. They stop when you LOOK at them.", "worried");
  } else yield t.says(t.me, "They only move when I’m not looking. I’d have preferred the other way round.");
  // He was sitting there the whole time.
  const old = t.people().find((p) => p.id === "guts");
  if (!t.friday) {
    const p = t.actor("guts", old?.x ?? 70, old?.y ?? 470, { sit: old ? "front" : null, vanish: true });
    t.look = { x: Math.max(200, p.x), y: p.y };
    yield 0.9;
    if (old) {
      Object.assign(p, t.free(p.x, p.y + 12), { sit: null });
      yield 0.8;
      yield t.says(p, "Hm.", "calm");
    } else yield t.says(p, "You left the box open.", "calm");
    t.look = p;
    yield t.goes(p, t.me.x - 66, t.me.y + 14, old ? 190 : 330);
    p.face = "right";
    t.look = null;
    yield t.says(p, "You’re holding it like a broom.", "tired");
    yield t.says(t.me, "It’s the only thing I know how to hold!");
    yield t.says(p, "Then sweep.", "calm");
    joins(f, "guts", p);
    t.stage = t.stage.filter((q) => q !== p);
  }
  s.company = f.mates.map((m) => m.id);
}
// What somebody notices about the ones that come next. Said once.
const NOTICED = [
  null,
  ["guts", "The tall ones wait for you to swing. So don’t.", "It’s standing there. It’s waiting for me to miss."],
  ["guts", "All that iron’s on the front of it.", "Nobody ever dusts the back of a screen. There’s nothing there."],
  ["ciri", "... Sebas? Was that you, just now? Talking?", "Somebody’s standing there. ... Nobody’s standing there."],
];
const notice = (t, f) => {
  const [who, line, alone] = NOTICED[f.wave];
  const m = beside(f, who);
  if (m) t.speak(m, line, who === "ciri" ? "scared" : "calm");
  else t.think(alone);
};
// The last line of the account gets up.
function* stands(t, s, ring, go) {
  const f = s.fight;
  yield 0.9;
  t.on.sound("low");
  t.quake(5);
  go();
  const boss = Object.assign(f.foes[0], LAIR, { mode: "still", wait: 0, up: 0 });
  t.look = { x: LAIR.x, y: LAIR.y + 10 };
  yield 0.6;
  yield (dt) => (boss.up = Math.min(1, boss.up + dt * 0.5)) >= 1;
  yield 0.5;
  yield t.says(t.me, "There you are. The difference.");
  if (beside(f, "guts")) yield t.says(beside(f, "guts"), "That one’s yours. I’ll keep the rest off.", "calm");
  else if (f.ciri) yield t.says(f.ciri, "It’s TALL. Why is it always tall?", "worried");
  t.look = null;
  f.hp = Math.min(f.full, f.hp + 2);
  Object.assign(boss, { mode: "stalk", clock: 0.8 });
}
// It isn't killed. It balances.
function* folds(t, s) {
  const f = s.fight;
  const boss = (s.fold = Object.assign(f.fallen, { mode: "still", up: 1, hit: 0 }));
  yield 0.8;
  t.look = { x: boss.x, y: boss.y - 10 };
  t.on.sound("paper");
  let puff = 0;
  yield (dt) => {
    boss.up = Math.max(0, boss.up - dt * 0.4);
    if ((puff -= dt) < 0) {
      puff = 0.16;
      t.burst(boss.x, boss.y - 100 * boss.up, "#e6dfd0");
    }
    return boss.up <= 0;
  };
  s.fold = null;
  t.on.sound("light");
  t.on.flag("case-grave");
  t.on.flag("tape-grave");
  yield t.says(t.me, "Difference: Rp0. It folded itself up like paper.");
  t.look = null;
  const guts = beside(f, "guts");
  if (f.ciri) yield t.says(f.ciri, "Is that all it wanted? For somebody to finish the sum?", "surprised");
  if (guts) {
    yield t.says(guts, "Most things that size are small, inside.", "tired");
    yield t.says(t.me, "Thank you. For getting up.");
    yield t.says(guts, "You were in front of my fire.", "calm");
  }
  // Everybody goes on from where they're standing.
  for (const m of f.mates) t.hand(m.id, m.x, m.y);
  if (f.ciri && t.pal?.id === "ciri") Object.assign(t.pal, { x: f.ciri.x, y: f.ciri.y, way: null });
  Object.assign(s, { fight: null, phase: "won" });
  t.vitals(null);
}

export function grave() {
  const W = 800;
  const H = 540;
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
        i % 5 === 3 ? blade(50) : odd(`nisan${i % 12}`),
        x,
        y,
        i % 5 === 3 ? [8, 4] : [26, 7],
      ),
    );
  }
  const slab = blade(84);
  const ring = bout({
    at: [FIELD.x, FIELD.y],
    size: 126,
    next(t, f, go) {
      const s = t.scene.state;
      if (f.wave === NOTICED.length) t.direct((q) => stands(q, s, ring, go));
      else {
        go();
        notice(t, f);
      }
      return true;
    },
    win: (t, f) => {
      if (f) f.won = true;
      t.direct((q) => folds(q, t.scene.state));
    },
    lose(t, f) {
      const s = t.scene.state;
      t.after(1.1, () =>
        t.wipe(() => {
          s.fails++;
          Object.assign(t.me, t.free(FIELD.x + 40, FIELD.y + 50));
          t.snap();
          // From where it went wrong, not from the beginning.
          s.fight = ring.start(t, "grave", s.fails, f.wave);
          s.company.forEach((id, i) => joins(s.fight, id, { x: t.me.x - 50 + i * 100, y: t.me.y - 8 }));
          const guts = beside(s.fight, "guts");
          if (guts) t.speak(guts, "Up.", "calm");
          else if (s.fight.ciri) t.speak(s.fight.ciri, "Up. Again. I’ve got you.", "worried");
          else t.think("Again. I’ve failed worse builds than this.");
        }),
      );
    },
  });
  return {
    w: W,
    h: H,
    bg: place("kubur", W, H),
    bounds: [24, 134, W - 24, H - 20],
    start: [60, 470],
    door: "home",
    dread: 0.8,
    dark: true,
    ambient: [104, 72, 82],
    dust: "#d9603a",
    state: { phase: "track", at: 0, fails: 0, fight: null, fold: null, company: [] },
    people: [
      { id: "guts", x: 330, y: 330, sit: "front", reach: 44, brave: () => true, when: (t) => !on(t, "guts-fed") && !t.scene.state.fight?.mates.some((m) => m.id === "guts") },
    ],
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
        [14, 6],
        { bump: (s) => s.phase === "track" },
      ),
    ],
    lights: [
      lit(560, 60, 190, "220,90,60", 0.7),
      lit(SWORD[0], SWORD[1] - 20, 90, "240,190,150", 0.6),
      lit(200, 300, 150, "170,80,80", 0.35),
      lit(420, 440, 150, "170,80,80", 0.35),
    ],
    begin(t, s) {
      Object.assign(s, { phase: "track", at: 0, fails: 0, fight: null, fold: null });
      t.muse(["The box opened into a field.", "Every screen I ever left on. Follow the tracks."]);
      if (t.company()?.id === "ciri")
        t.after(5, () => t.company() && !t.cut && t.speak(t.company(), "You said it was a PARCEL.", "surprised"));
    },
    aim: (s) => (s.phase === "track" ? (s.at < TRACKS.length ? TRACKS[s.at] : SWORD) : null),
    action: (s) => (s.fight && !s.fight.over ? "Swing" : null),
    act: (t, s) => ring.swing(t, s.fight),
    duck: (t, s, kind) => s.fight && ring.duck(t, s.fight, kind),
    pace: (s) => (s.fight ? ring.pace(s.fight) : 1),
    puppet: (s) => Boolean(s.fight),
    tune: (s) => (s.fight ? "hunt" : null),
    // Enough to see them by. Less, when something is there that shouldn't be.
    mood: (s) =>
      s.fight
        ? [
            lit(FIELD.x, FIELD.y, 230, "210,130,110", s.fight.foes.some((h) => h.kind === "ghost") ? 0.45 : 0.8),
            ...s.fight.foes.filter((h) => /ghost|screen|difference/.test(h.kind) && h.up > 0.5).map((h) => lit(h.x, h.y - 40, 62, h.kind === "ghost" ? "190,200,230" : h.kind === "screen" ? "150,220,190" : "255,120,90", 0.7)),
          ]
        : [],
    tick(t, s, dt) {
      if (!s.fight) return;
      ring.tick(t, s.fight, dt);
      if (s.fight) ring.show(t, s.fight);
    },
    actors: (s, time, t) => [...(s.fight ? ring.actors(s.fight, time, t) : []), ...(s.fold ? [picture(s.fold, t, time)] : [])],
    paint(g, ox, oy, t) {
      if (this.state.fight) ring.paint(g, ox, oy, t, this.state.fight);
    },
    over(g, t) {
      const { fight } = this.state;
      if (!fight) return;
      ring.sparks(g, t, fight);
      ring.veil(g, t, fight);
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
          t.musing = [];
          t.direct((q) => drawn(q, s, ring));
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

