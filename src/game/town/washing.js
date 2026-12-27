// The washing of five families, in Gang Belakang. It belongs to somebody, and
// neither the rain nor the wind cares whose it is. None of this is a mission:
// nobody asked him, and he can let it hang.
import { doors } from "../pace.js";
import { canvas, sprite } from "./brush.js";
import { hangs } from "./cloth.js";
import { lane as cut } from "./kota.js";
import { holding } from "./piring.js";
import { HELD } from "./selasa/gerak.js";

const pick = (list, n) => list[Math.abs(n) % list.length];
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// `x`: where it hangs. `dry`: how many seconds of rain it can take.
const LINES = [{ from: 14, to: 106, y: 480 }, { from: 194, to: 366, y: 480 }];
const FOOT = 548;
const WASH = [
  { id: "towel", x: 34, dry: 38, weight: 1.3, who: "cook", what: "the striped towel" },
  { id: "smock", x: 60, dry: 32, weight: 1.2, who: "guard", what: "the shirt with paint on it" },
  { id: "shirt2", x: 88, dry: 24, weight: 0.9, who: "barista", what: "a white shirt" },
  { id: "sheet", x: 222, dry: 44, weight: 1.9, who: "nenek", what: "the flowered sheet", big: 2 },
  { id: "apron", x: 260, dry: 30, weight: 1.4, who: "cook", what: "a red apron" },
  { id: "sock", x: 279, dry: 17, weight: 0.5, who: "student", what: "one sock" },
  { id: "shirt1", x: 299, dry: 22, weight: 0.9, who: "barista", what: "a white shirt" },
  { id: "vest", x: 326, dry: 28, weight: 1.3, who: "guard", what: "the vest with the stripe" },
  { id: "tee", x: 351, dry: 24, weight: 0.8, who: "student", what: "a grey T-shirt" },
];
const BASKET = { x: 344, y: 460 };
const ARMS = 3;
const cloth = {};
const picture = (id) => (cloth[id] ||= cut(id));
const wash = (t) => t.vars.wash || {};
const visits = (t) => Number(t.vars.lanes) || 0;
const wet = (t) => t.skies.town.level > 0;
// Hung up again a few doors later, when it has stopped and the stones are dry.
const hanging = (t) => {
  const w = wash(t);
  return (w.at === undefined || doors(t.vars) - w.at >= 4) && !wet(t) && t.skies.town.soak < 0.5 && t.skies.town.cover < 0.2;
};
export const onLine = (s, id) => s.out && !s.taken.has(id);

// ------------------------------------------------------------------- pictures
const dark = new WeakMap();
const soaked = (img) => {
  if (dark.has(img)) return dark.get(img);
  const c = canvas(img.width, img.height);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(34,46,72,.42)";
  g.fillRect(0, 0, c.width, c.height);
  dark.set(img, c);
  return c;
};
// The same thing dropped on the stones. When a gust is coming, one side of it
// lifts before the rest does.
const dropped = {};
const lying = (id, k) =>
  (dropped[id + k] ||= (() => {
    const img = picture(id);
    const h = Math.max(6, Math.round(img.height * 0.4));
    const c = canvas(img.width + 4, h + 6);
    const g = c.getContext("2d");
    for (let x = 0; x < img.width; x++) {
      const up = Math.round(k * Math.max(0, x / img.width - 0.45) * 9 + Math.sin(x * 0.55) * 0.8);
      g.drawImage(img, x, 0, 1, img.height, 2 + x, 5 - up, 1, h + (up >> 1));
    }
    return c;
  })());
const heap = (n) => {
  const f = picture("folded");
  return (g, x, y) => {
    for (let i = 0; i < n; i++) g.drawImage(f, Math.round(x - 8 + (i % 2)), Math.round(y - 5 - i * 6));
  };
};
const rope = ({ from, to }) =>
  sprite(to - from, 12, (b) => {
    for (let x = 0; x < to - from; x++) b.r(x, Math.round(2 + Math.sin((x / (to - from)) * Math.PI) * 5), 1, 1, "#8f8a86");
  }, null);
const lineOf = (x) => LINES.find((q) => x > q.from && x < q.to);
const sag = (x) => {
  const l = lineOf(x);
  return 1 + Math.sin(((x - l.from) / (l.to - l.from)) * Math.PI) * 5;
};

// --------------------------------------------------------------------- in rain
const TOLD = {
  all: ["That’s all of it, and all of it dry.", "Every last sock. Somebody’s going to think the wind did it."],
  most: ["Most of it’s dry. The rest got a second wash.", "I’ve got what I could carry."],
  none: ["Too late. It’s wetter than when it went up.", "I stood here and watched it rain on other people’s shirts."],
};
const UP = { ...HELD, kind: "pose", hand: [7, -46], back: [2, -44], paint: null, walk: true };
const lifts = (t, s) => {
  t.on.sound("cloth");
  t.me.act = { ...UP };
  s.lift = 0.32;
};
// Pulled down one at a time, as many as two arms hold, and carried in under
// the house.
function takes(t, s, c) {
  const load = s.arms.reduce((n, q) => n + (q.big || 1), 0);
  if (load + (c.big || 1) > ARMS) return t.think("My arms are full. In under the house with it first.");
  s.taken.add(c.id);
  s.arms.push({ ...c, wet: (s.damp[c.id] || 0) >= 1 });
  lifts(t, s);
  if (!s.race) s.early = true;
}
function drops(t, s) {
  t.on.sound("cloth");
  s.in.push(...s.arms);
  s.arms = [];
  s.lift = 0;
  t.me.act = null;
  t.reach(BASKET.x, BASKET.y - 12);
  if (WASH.every((c) => s.taken.has(c.id))) settles(t, s);
}
// What became of it. The owners bring it up themselves, once, when he meets them.
function settles(t, s) {
  if (!s.out) return;
  const dry = s.in.filter((q) => !q.wet).map((q) => q.id);
  const lost = WASH.filter((c) => !dry.includes(c.id)).map((c) => c.id);
  s.out = false;
  s.race = null;
  s.basket = s.in.length;
  if (s.arms.length) t.me.act = null;
  s.arms = [];
  const n = wash(t).n || 0;
  t.set("wash", { at: doors(t.vars), n: n + 1, dry, lost, told: s.in.length ? [] : ["nobody"] });
  if (s.in.length) t.after(0.7, () => t.think(pick(TOLD[lost.length ? (dry.length ? "most" : "none") : "all"], n)));
}
function rains(t, s, dt) {
  const w = t.wx;
  if (w.level > 0) {
    s.peg = null;
    if (!s.race) {
      s.race = { sec: 0 };
      if (!s.early) t.after(0.6, () => s.out && t.think(t.flags.has("wash-known") ? "The washing!" : "That’s five families’ washing, and I’m the only one out here."));
      t.on.flag("wash-known");
    }
    const sec = t.held ? 0 : dt;
    s.race.sec += sec;
    for (const c of WASH) if (!s.taken.has(c.id)) s.damp[c.id] = Math.min(1, (s.damp[c.id] || 0) + (sec * (0.6 + w.rain)) / c.dry);
    if (WASH.every((c) => s.taken.has(c.id) || s.damp[c.id] >= 1) && !s.arms.length) settles(t, s);
  } else if (s.race && w.rain < 0.05 && !s.arms.length) settles(t, s);
}
// Somebody who has come out to help takes the next dry thing off by themselves.
export const nextDry = (s) => (s.race && WASH.find((q) => !s.taken.has(q.id) && (s.damp[q.id] || 0) < 1)) || null;
export function helps(t, s, c) {
  if (!s.race || s.taken.has(c.id)) return;
  s.taken.add(c.id);
  s.in.push({ ...c, wet: false });
  t.on.sound("cloth");
  if (WASH.every((q) => s.taken.has(q.id)) && !s.arms.length) settles(t, s);
}

// --------------------------------------------------------------------- in wind
// One peg gives. It doesn't go far at once: it lies there, a corner of it
// lifts, and then it's off again. Whoever runs after it is always late; whoever
// has seen which way the rest of the washing leans can be there first.
const LIGHT = ["tee", "towel", "smock", "sock", "apron"];
const WAY = [[150, 524], [147, 596], [212, 690], [312, 712], [412, 704], [500, 706]];
const REST = 1.9;
function pegGives(t, s) {
  const c = WASH.find((q) => q.id === pick(LIGHT, t.vars.blown?.n || 0));
  if (!onLine(s, c.id)) return;
  s.taken.add(c.id);
  t.on.sound("gust");
  t.on.sound("stick");
  s.fly = { c, stop: -1, ...hop({ x: c.x, y: FOOT - 14 }, WAY[0], 34) };
  t.think(pick([`There goes ${c.what}.`, "A peg. I heard a peg."], t.vars.blown?.n || 0));
}
const hop = (from, [x, y], up) => ({ from, to: { x, y }, x: from.x, y: from.y, h: up, up, k: 0, long: Math.max(0.9, Math.min(1.7, far(from, { x, y }) / 78)), rest: 0 });
function flies(t, s, dt) {
  const f = s.fly;
  if (!f || t.held || t.cut) return;
  if (f.k < 1) {
    f.k = Math.min(1, f.k + dt / f.long);
    const k = f.k * f.k * (3 - 2 * f.k);
    f.x = f.from.x + (f.to.x - f.from.x) * k;
    f.y = f.from.y + (f.to.y - f.from.y) * k;
    // The first time it starts at the height of the line.
    f.h = f.stop < 0 ? f.up * (1 - k) + Math.sin(f.k * Math.PI) * 12 : Math.sin(f.k * Math.PI) * f.up;
    if (f.over) f.h = f.up * k;
    if (f.k === 1) {
      if (f.over) return void lost(t, s);
      f.stop++;
    }
    return;
  }
  // The first time it's gone just as he bends down.
  if (f.stop === 0 && f.rest < REST - 0.45 && far(t.me, f) < 52) f.rest = REST - 0.45;
  if ((f.rest += dt) < REST) return;
  t.on.sound("gust");
  const next = WAY[f.stop + 1];
  Object.assign(f, next ? hop(f, next, 26) : { ...hop(f, [600, 640], 130), long: 2, over: true });
}
function lost(t, s) {
  const { c } = s.fly;
  s.fly = null;
  t.set("blown", { at: doors(t.vars), n: (t.vars.blown?.n || 0) + 1, id: c.id, got: false });
  t.think("Over the wall, and gone. It’ll be halfway to the harbour.");
}
function caught(t, s) {
  const { c } = s.fly;
  s.fly = null;
  s.peg = c;
  s.arms = [{ ...c, wet: false }];
  lifts(t, s);
}
function pegsBack(t, s) {
  const c = s.peg;
  s.peg = null;
  s.arms = [];
  s.taken.delete(c.id);
  lifts(t, s);
  t.on.sound("stick");
  t.set("blown", { at: doors(t.vars), n: (t.vars.blown?.n || 0) + 1, id: c.id, got: true });
  t.after(0.8, () => t.think(pick(["Two pegs this time.", "Same peg, same place. Nobody needs to know it’s been out."], t.vars.blown.n)));
}

// ----------------------------------------------------------------- his errands
// Now and then the sky changes its mind while he's standing here.
const SKY = {
  rain: { key: "washed", sky: [["overcast", 12], ["drizzle", 70]] },
  wind: { key: "blew", sky: [["breeze", 5], ["wind", 40]] },
};
export const soon = (kind, wait) => ({ ...SKY[kind], kind, wait, sec: 0 });
const due = (t, last, first, gap) => (last === undefined ? visits(t) >= first : visits(t) - last >= gap);
// He comes in and it's already raining: whoever was home has seen to it.
function begin(t, s) {
  Object.assign(s, { arms: [], in: [], damp: {}, taken: new Set(), race: null, early: false, lift: 0, plan: null, fly: null, peg: null });
  s.out = hanging(t);
  s.basket = s.out ? 0 : wash(t).at === undefined ? WASH.length : (wash(t).dry || []).length;
  if (!s.out || t.trip) return;
  if (due(t, t.vars.washed, 2, 7)) s.plan = soon("rain", 14 + Math.random() * 14);
  else if (due(t, t.vars.blew, 4, 8)) s.plan = soon("wind", 8 + Math.random() * 10);
}
function forecast(s, t) {
  if (!s.plan || t.trip || t.vars.fri) return null;
  let at = s.plan.sec - s.plan.wait;
  if (at < 0) return null;
  for (const [kind, sec] of s.plan.sky) if ((at -= sec) < 0) return kind;
  s.plan = null;
  return null;
}
function tick(t, s, dt) {
  const { me } = t;
  // One thing at a time: whatever is going on up here ends first.
  if (s.plan && !t.held && !t.cut && !t.way) {
    s.plan.sec += dt;
    if (s.plan.sec > s.plan.wait && !s.plan.told) {
      s.plan.told = true;
      t.set(s.plan.key, visits(t));
    }
  }
  if (s.lift > 0 && (s.lift -= dt) <= 0) me.act = null;
  if (s.arms.length && !me.act && !t.cut && !me.sit && !(s.lift > 0))
    me.act = { ...HELD, kind: "pose", hand: [9, -27], back: [6, -27], walk: true, paint: s.peg ? holding(picture(s.peg.id)) : heap(s.arms.length) };
  if (!s.out || t.cut) return;
  rains(t, s, dt);
  flies(t, s, dt);
  // It waits for somebody to see it: from the top terrace he'd only hear it.
  if (s.plan?.kind === "wind" && !s.plan.gone && t.wx.wind > 0.72 && me.y > 440 && !t.way && !t.held) {
    s.plan.gone = true;
    pegGives(t, s);
  }
}
function quits(t, s) {
  // With somebody's shirt over his arm he doesn't leave. He pegs it up on the way.
  if (s.peg) t.set("blown", { at: doors(t.vars), n: (t.vars.blown?.n || 0) + 1, id: s.peg.id, got: true });
  if (s.race || s.in.length) settles(t, s);
  if (s.arms.length) t.me.act = null;
  s.arms = [];
  s.peg = s.fly = null;
}

// ------------------------------------------------- what the owners say about it
const THANKS = {
  cook: {
    dry: ["[happy] My apron’s dry! It’s never been dry in its life!", "[warm] Somebody took my towel in. I know who doesn’t sleep in this town."],
    wet: ["[laughing] Did you see my apron? You could water a garden with it!"],
    got: ["[laughing] I saw you from the kitchen! Down the stairs, after my towel! I couldn’t come, I had a pan!"],
    gone: ["[laughing] My towel’s gone to sea! It’ll be back. The last one came home on the courier."],
  },
  barista: { dry: ["[calm] Two white shirts, dry, and folded wrong. Thank you.", "[calm] You folded my shirts. I refolded them. Thank you."], wet: ["[calm] Two wet shirts. It’s all right. I own two more."] },
  guard: {
    dry: ["[shy] The shirt with the ... stains. You took it in. It’s only an old shirt. Thank you.", "[calm] I’ve noted it. “Laundry: secured.” I left the name blank."],
    wet: ["[calm] Laundry, lost to weather. I’ve written it down. Nobody’s blamed."],
    got: ["[surprised] You ran after my shirt. ... I wouldn’t have. I’d have written down which way it went."],
    gone: ["[calm] One shirt, last seen above the wall. I’ve got the time and the direction."],
  },
  nenek: { dry: ["[warm] My sheet’s dry, nak. I’ll sleep on it tonight and think about nothing.", "[smug] Red flowers, folded in three. Your mother taught you that."], wet: ["[laughing] My sheet’s had two baths. It’s cleaner than I am."] },
  student: {
    dry: ["[shy] You saved my sock. I mean it. I’d have worn the wet one.", "[happy] A dry T-shirt! That’s the best news this week, and it’s a T-shirt."],
    wet: ["[tired] The sock’s wet. That’s fine. It’s only half a problem."],
    got: ["[shy] That was mine, that you ran after. I watched from the window. I should’ve come down. Thank you."],
    gone: ["[tired] The wind’s got my T-shirt. I’ve got the other one on. It’s fine."],
  },
};
// What this neighbour still has to say about it, if anything. Once each.
export function owed(t, id) {
  const now = doors(t.vars);
  const mine = (c) => WASH.find((q) => q.id === c).who === id;
  const b = t.vars.blown;
  if (b && !b.told && mine(b.id) && now > b.at) {
    t.set("blown", { ...b, told: true });
    return pick(THANKS[id][b.got ? "got" : "gone"], b.n);
  }
  const w = wash(t);
  if (!THANKS[id] || !w.dry || w.told.includes("nobody") || w.told.includes(id) || now <= w.at) return null;
  t.set("wash", { ...w, told: [...w.told, id] });
  return pick(THANKS[id][w.dry.some(mine) ? "dry" : "wet"], w.n || 0);
}

// ----------------------------------------------------------- for the lane itself
const POLES = [14, 106, 194, 366];
export function laundry() {
  const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
  const pole = picture("pole");
  const hung = (c) => {
    const y = Math.round(lineOf(c.x).y + sag(c.x) + picture(c.id).height - 1);
    const img = (s, time, t) => {
      if (!onLine(s, c.id)) return null;
      const heavy = (s.damp[c.id] || 0) >= 1;
      return hangs(c.id, heavy ? soaked(picture(c.id)) : picture(c.id), c.x, c.weight * (heavy ? 2.4 : 1), time, t);
    };
    return item(img, c.x, y, null, { above: FOOT - y });
  };
  const near = (t, f) => f.stop > 0 && far(t.me, f) < 30 && f.h < 36;
  const flying = {
    id: "wash-fly", reach: 34, first: true, quiet: true,
    get x() { return scene.fly?.x ?? -999; },
    get y() { return scene.fly?.y ?? -999; },
    gone: (s, t) => !(scene.fly = s.fly) || s.fly.over || !near(t, s.fly),
    verb: "Grab it",
    act: (s, t) => void caught(t, s),
  };
  const scene = { fly: null };
  return {
    state: { out: false, arms: [], in: [], damp: {}, taken: new Set(), basket: 0 },
    begin, quits, tick, forecast,
    // The one that has got away.
    loose(s, time, t) {
      const f = s.fly;
      if (!f) return [];
      const air = f.k < 1;
      const stir = t.reduced || air ? 0 : f.rest > REST - 0.7 ? 1 + (Math.floor(time * 9) % 2) : 0;
      return [{ img: air ? hangs("loose", picture(f.c.id), f.x, 0.6, time, t, 1.3) : lying(f.c.id, stir), x: f.x, y: f.y - f.h, z: f.y, shade: air ? 12 : 0, shadeY: f.y }];
    },
    items: [
      item((s) => picture(`basket${Math.min(3, Math.ceil((s.in.length || (s.out ? 0 : s.basket)) / 3))}`), BASKET.x, BASKET.y, null),
      ...POLES.map((x) => item(pole, x, FOOT + 2, [6, 5])),
      ...LINES.map((l) => item(rope(l), (l.from + l.to) / 2, l.y + 11, null, { above: FOOT - l.y - 12 })),
      ...WASH.map(hung),
    ],
    props: [
      flying,
      ...WASH.map((c) => ({
        id: `wash-${c.id}`, x: c.x, y: FOOT - 14, reach: 22, mark: [c.x, 480 + sag(c.x) + 10], quiet: true,
        gone: (s, t) => !onLine(s, c.id) || t.wx.rain < 0.08,
        verb: () => `Take in ${c.what}`,
        act: (s, t) => void takes(t, s, c),
      })),
      ...WASH.filter((c) => LIGHT.includes(c.id)).map((c) => ({
        id: `peg-${c.id}`, x: c.x, y: FOOT - 14, reach: 26, first: true, mark: [c.x, 480 + sag(c.x) + 10],
        gone: (s) => s.peg?.id !== c.id,
        verb: "Peg it up again",
        act: (s, t) => void pegsBack(t, s),
      })),
      {
        id: "wash-in", x: BASKET.x, y: BASKET.y + 10, reach: 34, first: true, mark: [BASKET.x, BASKET.y - 34],
        gone: (s) => !s.arms.length || Boolean(s.peg),
        verb: "Put it in the basket",
        act: (s, t) => void drops(t, s),
      },
      {
        id: "line", x: 236, y: FOOT - 14, reach: 26, quiet: true, mark: [230, 500],
        gone: (s, t) => Boolean(s.peg || s.fly) || (s.out && t.wx.rain >= 0.08),
        verb: "Look at the washing",
        act: (s, t) => [
          "cloth",
          s.out
            ? pick(["White shirts, one after the other. Same shirt, same peg, same distance.", "One sock. I looked for the other one on the ground. I looked for quite a while.", "The sheet has red flowers. It smells of the sea and a little of satay.", "There’s blue on this sleeve. Not the kind you get from a fence."], visits(t))
            : "Nothing on it but pegs.",
        ],
      },
    ],
  };
}
