// The evenings with Lyusha that aren't a Tuesday: a packet from the warung, the
// red bowl, the string, a hand. And what she does for him, once she can count
// on him. The rules are in ../lyusha.js, the movements are Tuesday's own.
import { bench, H, W } from "./bench.js";
import { Brush, sprite } from "./brush.js";
import { live, deed } from "./kitten.js";
import { low } from "./nights.js";
import { HELD, LOW, drop, fall, free, petting, pose, tilt, walks } from "./selasa/gerak.js";
import { string } from "./selasa/tali.js";
import { beside, playground, stands } from "./where.js";
import { POCKET, STAGES, TAB, bond, cared, due, fetches, passed, pockets, tab } from "../lyusha.js";

const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nth = {};
const next = (id, list) => list[(nth[id] = (nth[id] ?? -1) + 1) % list.length];
const mumble = (t, text) => (t.think(text), 0.9 + text.length * 0.04);
const BOWL = { x: 286, y: 320 };
const MEALS = ["sate", "bread", "fishmeal"];

// ------------------------------------------------------------------ her things
const PACK = ["#5b3f7d", "#7d58a6", "#a884cc"];
const packet = (torn) =>
  sprite(12, 14, (b) => {
    b.r(1, 2, 10, 11, PACK[1]).r(1, 2, 2, 11, PACK[2]).r(9, 2, 2, 11, PACK[0]);
    if (torn) b.r(1, 1, 10, 2, "#3a2420").r(1, 1, 2, 1, PACK[2]).r(5, 1, 3, 1, PACK[2]);
    else b.r(1, 1, 10, 1, "#e9e6ee").r(1, 2, 10, 1, PACK[0]);
    // The one with the fish on it.
    b.r(3, 6, 3, 3, "#f2e4c4").r(2, 7, 5, 1, "#f2e4c4").r(7, 6, 1, 3, "#f2e4c4").r(8, 5, 1, 1, "#f2e4c4").r(8, 9, 1, 1, "#f2e4c4").r(3, 7, 1, 1, PACK[0]).r(3, 11, 6, 1, "#d8c19a");
  });
export const art = {
  shut: packet(false),
  torn: packet(true),
  ball: sprite(8, 7, (b) => b.r(2, 1, 4, 5, "#c99a68").r(1, 2, 6, 3, "#c99a68").r(2, 1, 3, 2, "#f0d3a0").r(2, 5, 4, 1, "#8a5f42")),
};
// A cardboard box with the lid torn off: three packets, or what's left of them.
const shelf = [0, 1, 2, 3].map((n) =>
  sprite(24, 19, (b) => {
    for (let i = 0; i < n; i++) b.r(3 + i * 6, 1 + (i % 2), 6, 10, PACK[1]).r(3 + i * 6, 1 + (i % 2), 1, 10, PACK[2]).r(3 + i * 6, 1 + (i % 2), 6, 1, "#e9e6ee").r(5 + i * 6, 5 + (i % 2), 3, 2, "#f2e4c4");
    b.r(1, 9, 22, 9, "#a87556").r(1, 9, 22, 1, "#c9946a").r(1, 16, 22, 2, "#785044").r(4, 11, 16, 4, "#f2e4c4").r(6, 12, 12, 2, PACK[0]);
  }),
);
const meal = [1, 2, 3].map((n) =>
  sprite(12, 7, (b) => {
    b.r(6 - n - 1, 5, n * 2 + 2, 1, "#6f4a33").r(6 - n, 4 - (n > 1), n * 2, 1 + (n > 1), "#8a5f42").r(6 - n + 1, 3 - (n > 1), 2, 1, "#b98a5a");
    if (n > 2) b.r(4, 1, 4, 2, "#8a5f42").r(5, 1, 2, 1, "#c99a68");
  }, null),
);
const holding = (img) => (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 8 - img.height));

// ------------------------------------------------------------------ what counts
export const here = (t) => on(t, "s-cat") && !t.catHome && !t.scene.dark && !t.bike.on;
// They did something together. If that changed anything, he notices.
function shared(t, what) {
  const was = bond(t.vars);
  const p = cared(t.vars, what);
  const now = bond({ paw: p });
  // Her weight on his knee is worth more than a glass of water.
  t.set("paw", now >= 2 && what !== "ate" ? { ...p, calm: 1 } : p);
  if (now > was) {
    t.dare(1);
    t.on.sound("stamp");
    t.muse([STAGES[now].note]);
  } else if (now >= 2 && what !== "ate" && !t.told?.calm) {
    (t.told ||= {}).calm = true;
    t.muse(["My hands have stopped. I hadn’t noticed they’d started."]);
  }
}
// Whoever plays with her has her until it is over, however it ends. She's
// wherever she is: nobody puts her anywhere first.
export function mine(t) {
  const c = t.stray;
  Object.assign(c, { jump: null, way: null, v: 0, go: false, hide: 0, deed: null, plan: null });
  return (t.loose = c);
}
export function lets(t) {
  const c = t.stray;
  if (t.loose !== c) return;
  t.loose = t.yarn = null;
  Object.assign(c, { quiet: false, peer: null, pose: null, prowl: 0, up: 0, over: 0, plan: null, v: 0, way: null });
}
// Every tick, before she thinks of following anybody. True: she's busy.
export function busy(t, c, dt) {
  if (t.scene.state?.bits) fall(t.scene.state, dt);
  // Broken off halfway: nothing stays on the ground. She'll bring another.
  if (!t.cut) t.crumb = null;
  if (t.loose === c) {
    if (t.cut) {
      if (c.seen === c.clock) live(c, dt, 0);
      c.seen = c.clock;
      return true;
    }
    lets(t);
  }
  if (c.eats > 0) {
    if (c.dish !== t.hop) return (c.eats = 0), false;
    c.eats -= dt;
    c.dir = 1;
    const s = t.scene.state;
    s.meal = Math.max(0, Math.min(s.meal || 0, (c.eats - 2) / 5));
    if (!c.deed) deed(c, c.eats > 3 ? "eat" : "lips");
    live(c, dt, 0);
    return true;
  }
  // A fight is no place for somebody that size. She has found the edge of it.
  const den = t.scene.state?.fight?.den;
  if (den && !t.reduced) {
    const there = far(c, den) < 5;
    live(c, dt, there ? 0 : 170);
    if (!there) t.walk(c, den, dt, Math.max(40, c.v));
    else {
      c.dir = t.me.x < c.x ? -1 : 1;
      c.still = Math.min(c.still, 2);
      if (!c.deed && Math.random() < dt * 0.12) deed(c, "arch");
    }
    if (c.face === "left") c.dir = -1;
    if (c.face === "right") c.dir = 1;
    return true;
  }
  return false;
}

// -------------------------------------------------------------------- the warung
const LINES = {
  buy: ["[calm] Eight thousand. I’ll put it on the tab.", "[calm] Ocean fish. She’s got taste, that one. You’re only the courier.", "[warm] Again? She’s eating better than the investors."],
  full: ["Two’s enough. My coat isn’t a pantry.", "Two in the pocket already. I rustle when I walk."],
  owe: "[curious] That makes three on the tab. Don’t pay me. Look at the page. It’s off by something, and I’ve been staring at it since Tuesday.",
  even: "[laughing] THERE. You’ve got a face like a man who’s found a coin. We’re even. Three packets.",
  later: "[calm] Later, then. It’s been wrong for days. It can be wrong tonight.",
};
function* buys(t) {
  const { me } = t;
  const him = t.people().find((p) => p.id === "barista");
  const tells = (text) => {
    const [, mood, words] = text.match(/^\[(\w+)\] (.*)$/);
    return him ? t.says(him, words, mood) : 0.2;
  };
  yield t.goes(me, 121, 166, 74);
  me.face = "up";
  if (pockets(t.vars) >= POCKET) return void t.think(next("full", LINES.full));
  if (tab(t.vars) >= TAB) {
    yield tells(LINES.owe);
    const how = yield* bench(t, page());
    if (how !== "right") return void (yield tells(LINES.later));
    t.set("paw", { ...t.vars.paw, tab: 0 });
    t.on.sound("paper");
    yield 0.4;
    yield tells(LINES.even);
  }
  yield pose(me, { ...HELD, back: [19, -45] }, 0.35);
  t.set("whiskas", pockets(t.vars) + 1);
  t.on.sound("cloth");
  me.act.paint = holding(art.shut);
  yield 0.15;
  yield pose(me, { back: [6, -34] }, 0.3);
  me.face = "right";
  yield pose(me, { hand: [10, -33] }, 0.2);
  yield 0.5;
  // Into the inside pocket, next to the string.
  yield pose(me, { hand: [2, -29] }, 0.3);
  me.act.paint = null;
  t.on.sound("cloth");
  yield 0.15;
  free(me);
  t.set("paw", { ...t.vars.paw, tab: tab(t.vars) + 1 });
  me.face = "up";
  yield tells(next("buy", LINES.buy));
}
// His book, and one line in it that doesn't add up. It's never the same one.
const GOODS = [["Kopi hitam", 8], ["Roti bakar", 15], ["Es teh", 5], ["Pisang goreng", 10], ["Whiskas", 8], ["Kopi susu", 12]];
function page() {
  const pick = [...GOODS].sort(() => Math.random() - 0.5).slice(0, 3);
  const bad = Math.floor(Math.random() * 3);
  const rows = pick.map(([name, price], i) => {
    const n = 2 + Math.floor(Math.random() * 4);
    return { name, price, n, sum: n * price + (i === bad ? (Math.random() < 0.5 ? price : 10) : 0) };
  });
  const it = {
    say: "Three lines, in pencil. One of them’s wrong.",
    hint: "How many, times how much. Which line doesn’t add up?",
    leave: "Not tonight",
    left: "left",
    found: null,
    since: 0,
    options: () => (it.found === null ? rows.map((r, i) => [String(i), r.name]) : []),
    pick(id) {
      if (it.found !== null) return;
      if (+id !== bad) {
        const r = rows[id];
        it.say = `${r.n} times ${r.price} is ${r.sum}. That one’s fine.`;
        return;
      }
      it.found = bad;
      it.say = `${rows[bad].n} times ${rows[bad].price} is ${rows[bad].n * rows[bad].price}. Not ${rows[bad].sum}.`;
      it.hint = "";
      it.leave = "";
    },
    tick(dt) {
      if (it.found !== null && (it.since += dt) > 2.4) it.over = "right";
    },
    draw(g) {
      it.sheet ??= (() => {
        const b = new Brush(W, H);
        b.r(0, 0, W, H, "#6d483c");
        for (let y = 0; y < H; y += 20) b.r(0, y, W, 1, "#87604e").r(0, y + 19, W, 1, "#5b3a32");
        b.r(25, 13, 174, 140, "#1d1724").r(24, 10, 174, 140, "#e4d6b4").r(24, 10, 174, 2, "#f3e9cf").r(24, 146, 174, 4, "#c9b894");
        for (let i = 0; i < 7; i++) b.r(30, 40 + i * 16, 162, 1, "#cdbf9d");
        b.r(44, 10, 1, 140, "#d2866f").text("BON SEBAS", 118, 16, 16, "#4a3b3a");
        rows.forEach((r, i) => {
          const y = 44 + i * 32;
          b.text(r.name, 50, y - 2, 13, "#4a3b3a", "left").text(`${r.n} x ${r.price}.000`, 50, y + 12, 13, "#8a7564", "left").text(`${r.sum}.000`, 166, y + 5, 15, "#4a3b3a");
        });
        return b.c;
      })();
      g.drawImage(it.sheet, 0, 0);
      if (it.found === null) return;
      // A red pencil, and a ring that isn't quite round.
      const [cx, cy, k] = [166, 57 + it.found * 32, Math.min(1, it.since / 0.5)];
      g.fillStyle = "#b03a2e";
      for (let a = 0; a < 6.6 * k; a += 0.03) g.fillRect(Math.round(cx + Math.cos(a - 2) * (26 + a * 0.4)), Math.round(cy + Math.sin(a - 2) * (11 + a * 0.3)), 2, 2);
    },
  };
  return it;
}

// ---------------------------------------------------------------------- the bowl
const FED = [
  ["Eight thousand rupiah, and she eats it like it’s nothing. Good. It should be nothing.", "That’s the sound the flat’s supposed to make."],
  ["She looked up once, to see if I was still here. I’m still here.", "Slower. Nobody’s going to audit your bowl."],
  ["She left me the last bit. I explained about cat food. She’s disappointed in me.", "She eats with one ear on the door. I’d like to tell her she can put it down."],
  ["We’ve got a routine. I’ve never had a routine that purred.", "Good evening to you, too."],
];
function* feeds(t) {
  const { me } = t;
  const s = t.scene.state;
  const c = mine(t);
  const promise = on(t, "wk-bag") && !on(t, "wk");
  yield t.goes(me, BOWL.x + 30, BOWL.y + 3, 80);
  me.face = "left";
  yield pose(me, { ...HELD, hand: [2, -29] }, 0.3);
  t.on.sound("cloth");
  me.act.paint = holding(art.shut);
  yield pose(me, { hand: [11, -33] }, 0.3);
  // She has heard that. She could hear that from another town.
  c.peer = [1, -1, 1];
  for (let i = 0; i < 2; i++) {
    yield pose(me, { hand: [12, -36] }, 0.09);
    yield pose(me, { hand: [11, -33] }, 0.09);
    t.on.sound("paper");
  }
  yield* walks(t, me.x - 25, me.y + 2, 150);
  c.quiet = true;
  c.dir = 1;
  deed(c, "beg");
  yield 0.4;
  t.speak(c, "MRRP.");
  yield pose(me, { other: [14, -40] }, 0.25);
  yield 0.1;
  t.on.sound("paper");
  me.act.paint = holding(art.torn);
  yield pose(me, { other: [5, -44] }, 0.22);
  yield pose(me, { other: null }, 0.2);
  // Down to the bowl, and she goes round the other side of it.
  yield* walks(t, BOWL.x - 36, BOWL.y + 1, 110);
  Object.assign(c, { v: 0, dir: 1, quiet: true, still: 0.2 });
  yield t.goes(me, BOWL.x + 13, BOWL.y + 2, 46);
  me.face = "left";
  s.meal = 0;
  let a = 0;
  me.act.paint = (g, x, y, dir) => tilt(g, art.torn, x, y, a, 6, 9, dir);
  yield pose(me, { ...LOW, hand: [8, -30], lean: 6 }, 0.45);
  yield (dt) => (a = Math.min(2.2, a + dt * 5)) >= 2.2;
  for (let i = 0; i < 3; i++) {
    // From the bottom up, between two fingers. Nothing stays in the packet.
    yield pose(me, { squash: 3, hand: [8, -28] }, 0.16);
    t.on.sound(i ? "drops" : "tap");
    const lip = me.x - 14;
    for (let j = 0; j < 4; j++) drop(s, lip + (Math.random() - 0.5) * 4, me.y - 13 - j * 2, BOWL.y - 4, j % 3 ? "#8a5f42" : "#b98a5a", 2, (BOWL.x - lip) * 3);
    yield pose(me, { squash: 1, hand: [8, -30] }, 0.16);
    yield 0.12;
    s.meal = i + 1;
  }
  yield* walks(t, BOWL.x - 24, BOWL.y + 1, 50);
  Object.assign(c, { dir: 1, eats: 17, dish: t.hop, quiet: true });
  deed(c, "eat");
  yield (dt) => (a = Math.max(0, a - dt * 6)) <= 0;
  me.act.paint = holding(art.torn);
  yield pose(me, HELD, 0.45);
  yield pose(me, { hand: [2, -29] }, 0.25);
  me.act.paint = null;
  t.on.sound("cloth");
  yield 0.1;
  free(me);
  me.face = "left";
  if (promise) {
    t.set("cat", "with");
    t.on.flag("wk");
    shared(t, "ate");
    return void (yield mumble(t, "Ocean fish. As promised. I’m forgiven until Tuesday."));
  }
  t.set("whiskas", pockets(t.vars) - 1);
  const good = due(t.vars, "ate");
  shared(t, "ate");
  yield mumble(t, !good ? "She’s eating it to be polite. She had some a minute ago." : low(t) ? "One bowl. One coat on the hook. ... Eat. I’m not going anywhere." : next(`fed${bond(t.vars)}`, FED[bond(t.vars)]));
}

// ------------------------------------------------------------- a hand, a string
const KINDS = [["back", "chin"], ["side", "chin", "back"], ["knee", "back", "side", "chin"], ["belly", "knee", "chin", "back", "side"]];
function* strokes(t) {
  const c = t.stray;
  // While it thunders she is glad of anybody. She's glad it's him.
  const storm = t.time - (c.scared ?? -99) < 16;
  mine(t);
  const n = bond(t.vars);
  yield* petting(t, { list: KINDS[n], strokes: n ? 4 : 2, line: storm ? next("storm", ["That was only the sky. It does that. I’ve got you.", "It’s a long way off. Count with me. One. Two."]) : low(t) ? next("low", ["Still here. Both of us.", "You’re the only one who hasn’t gone anywhere."]) : null });
  if (storm) shared(t, "storm");
  else shared(t, "pet");
  if (n) return;
  // Not rude. She just has somewhere to be, two steps away.
  lets(t);
  t.loose = c;
  const way = c.x < t.me.x ? -1 : 1;
  const to = [[26, 4], [20, -10], [20, 14], [10, -16]].map(([x, y]) => ({ x: c.x + x * way, y: c.y + y })).find((p) => stands(t, p.x, p.y) && t.clear(c, p, false));
  if (to) yield* walks(t, to.x, to.y, 40);
  t.think(next("brief", ["And that’s my allowance.", "Two strokes. She keeps books, too."]));
}
function* plays(t) {
  const { me } = t;
  if (t.wetness && !t.roofed(me)) return void t.think("Not in the rain. She’d hold me personally responsible.");
  const floor = playground(t);
  if (!floor) return void t.think("Not here. One of us would end up under something, and it’d be me.");
  const c = mine(t);
  if (far(floor.at, me) > 4) yield t.goes(me, floor.at.x, floor.at.y, 80);
  const r = floor.yard;
  me.face = c.x < me.x ? "left" : "right";
  yield pose(me, { ...HELD, hand: [2, -29] }, 0.25);
  t.on.sound("cloth");
  c.still = 1;
  c.quiet = true;
  // Opposite him, and on the same bit of floor: that's where the string is.
  const fits = (p) => p.x > r[0] + 8 && p.x < r[2] - 8 && p.y > r[1] + 6 && p.y < r[3] - 6;
  if (far(c, me) < 34 || far(c, me) > 110 || !fits(c)) {
    const s = me.face === "left" ? -1 : 1;
    const to = [[52, 0], [-52, 0], [44, 18], [-44, 18], [40, -20], [-40, -20], [0, 30], [0, -30]].map(([x, y]) => ({ x: me.x + x * s, y: me.y + y })).find((p) => fits(p) && stands(t, p.x, p.y)) || { x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2 };
    yield* walks(t, to.x, to.y, 90);
    me.face = c.x < me.x ? "left" : "right";
  }
  c.quiet = true;
  const it = string(t, c, (t.yarn = {}), r);
  yield* bench(t, it);
  const good = it.peek.got;
  it.end();
  t.yarn = null;
  c.quiet = false;
  c.deed = null;
  yield 0.3;
  const back = beside(t, c, 21);
  yield* walks(t, back.x, back.y, 60);
  if (!good) return void t.think("She’s looking at the string, and then at me. We’ll try again when I’m paying attention.");
  shared(t, "play");
  yield mumble(t, low(t) ? "I laughed. Just then. It sounded like somebody else’s flat." : next("played", ["And that’s her, finished. The tiger’s closed for the evening.", "She won. She always wins. I’ve stopped keeping a record.", "I should be working. She’s made a strong case."]));
}

// ----------------------------------------------------------- what she brings him
const GIFTS = [
  "A fish ball. Still warm. Somewhere on this street, somebody’s counting and getting one less.",
  "Another one. She puts it down as if it were an invoice.",
  "She’s watching me until I put it in my pocket. All right. All right. It’s in the pocket.",
];
export function door(t) {
  if (!on(t, "pro")) return;
  t.set("paw", passed(t.vars));
  const c = t.stray;
  Object.assign(c, { eats: 0, gift: false });
  if (!here(t) || !t.scene.outdoor || !fetches(t.vars) || MEALS.some((id) => Number(t.vars[id]) > 0)) return;
  // She was gone for a moment. Now she's back, and she has something.
  c.gift = true;
}
function* takes(t) {
  const { me } = t;
  const c = mine(t);
  const to = beside(t, c, 32);
  yield* walks(t, to.x, to.y, 80);
  c.quiet = true;
  c.dir = c.x < me.x ? 1 : -1;
  me.face = c.dir > 0 ? "left" : "right";
  yield 0.4;
  // Down it goes, straight out of her mouth, on the floor between the two of them.
  c.gift = false;
  t.crumb = { x: c.x + c.dir * 13, y: c.y + 0.6, up: 6 };
  yield (dt) => (t.crumb.up = Math.max(0, t.crumb.up - 60 * dt)) === 0;
  t.on.sound("tap");
  yield 0.7;
  yield pose(me, { ...LOW, hand: [Math.abs(t.crumb.x - me.x), -4] }, 0.45);
  yield 0.12;
  t.crumb = null;
  me.act.paint = (g, x, y) => g.drawImage(art.ball, Math.round(x - 3), Math.round(y - 8));
  yield pose(me, { ...HELD, hand: [10, -33] }, 0.45);
  yield 0.5;
  yield pose(me, { hand: [2, -29] }, 0.25);
  me.act.paint = null;
  t.on.sound("cloth");
  free(me);
  t.give("fishmeal", 1);
  t.set("paw", { ...t.vars.paw, gift: t.vars.paw.doors || 0 });
  deed(c, "slow");
  yield mumble(t, next("gift", GIFTS));
}
// Talking to her, when she has her mouth full.
export const handsOver = (t, id) => (id === "cat" && t.stray.gift && here(t) && !t.scene.state?.fight ? takes : null);
// What the talk with her can start.
// Whatever she's holding comes first: she won't be stroked with her mouth full.
export const start = (t, what) => t.direct(what !== "bowl" && t.stray.gift && here(t) ? takes : { pet: strokes, string: plays, bowl: feeds }[what]);
// What lies about because of her, and what she has in her mouth.
export function drawn(t, list) {
  t.yarn?.rope?.(list);
  const c = t.stray;
  const p = t.crumb || (c.gift && here(t) && !t.bike.on ? { x: c.x + c.dir * 13, y: c.y + 0.6, up: 6 } : null);
  if (p) list.push({ z: p.y + 0.4, draw: (g, ox, oy) => g.drawImage(art.ball, Math.round(p.x - 4 - ox), Math.round(p.y - 5 - (p.up || 0) - oy)) });
  for (const q of (t.sceneId === "home" && t.scene.state.bits) || [])
    list.push({ z: q.floor + 6, draw: (g, ox, oy) => ((g.fillStyle = q.color), g.fillRect(Math.round(q.x - ox), Math.round(q.y - oy), q.w, q.w)) });
}

// --------------------------------------------------------------------- in trouble
// Taken once, at the start of a fight: hands that were busy with a cat. Only
// while she's there to see it. At home it keeps until she comes along.
export function calm(t) {
  if (!t.vars.paw?.calm || !here(t)) return false;
  t.set("paw", { ...t.vars.paw, calm: 0 });
  return true;
}
export const backs = (t) => (here(t) ? bond(t.vars) : 0);
export function howls(t) {
  const c = t.stray;
  deed(c, "arch");
  t.speak(c, "MRRRAAAAOOOW!");
  t.on.sound("howl");
}

// --------------------------------------------------------------------- the places
export function care({ home, warung }) {
  home.items.push({ img: (s) => meal[Math.ceil(s.meal || 0) - 1] || null, x: 280, y: 320, above: 1 });
  const packs = (t) => pockets(t.vars) + (on(t, "wk-bag") && !on(t, "wk") ? 1 : 0);
  home.props.push({
    id: "cat-bowl", x: 296, y: 326, reach: 24, mark: [286, 300],
    get first() { return Boolean(this.full); },
    gone(s, t) {
      this.full = packs(t) > 0;
      return !on(t, "s-cat") || t.stray.eats > 0;
    },
    verb: (s, t) => (packs(t) ? "Fill Lyusha’s bowl" : "Look at the red bowl"),
    act: (s, t) => {
      if (packs(t)) return start(t, "bowl"), [null, null];
      return ["tap", next("empty", ["Licked so clean I can see myself. I look tired.", "Empty. The warung keeps Whiskas on the counter. That’s two doors down.", "She isn’t complaining. She’s sitting next to it, that’s all."])];
    },
  });
  warung.items.push({ img: (s, _, t) => shelf[Math.max(1, 3 - pockets(t.vars))], x: 142, y: 128, above: 32 });
  warung.props.push({
    id: "whiskas", x: 128, y: 170, reach: 22, mark: [142, 106], quiet: true,
    gone: (s, t) => !on(t, "pro") || (on(t, "bk-dead") && !on(t, "wk")),
    verb: "Take a packet of Whiskas",
    act: (s, t) => (t.direct(buys), [null, null]),
  });
}
