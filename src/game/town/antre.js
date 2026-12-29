// Four people by a lamp post who would like to eat. They come one at a time
// while he and Ciri are busy with a plate, so whoever looks up sees it happen.
// What they say is in ../antre.js.
import { ASIDE, BROTH, EARLY, GO, HERS, KEEP, MINE, MOVING, NORMAL, OVER, PAID, WALL, WORD, served } from "../antre.js";
import { bowl, stack } from "./bawaan.js";
import { gives } from "./duet.js";
import { holding } from "./piring.js";
import { HELD, free, pose } from "./selasa/gerak.js";

const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const find = (t, id) => t.people().find((p) => p.id === id);
const still = (p, face) => Object.assign(p, { face, step: 0, moving: false });

// -------------------------------------------------------------- the queue itself
const here = (id) => (t) => on(t, "case-flat") && find(t, id);
const ROW = [
  { id: "nenek", x: 1034, y: 396, from: "r1-sit" },
  { id: "student", x: 1070, y: 393, from: "r1-sit", door: [928, 240] },
  { id: "nurse", x: 1106, y: 396, from: "r1-bowl" },
  { id: "courier", x: 1146, y: 393, from: "r1-bowl" },
  { id: "guard", x: 1062, y: 348, from: "sa-on", face: "down" },
  { id: "ashley", x: 1180, y: 396, from: "sa-on", when: here("ashley") },
  { id: "andrew", x: 1208, y: 394, from: "sa-on", when: here("andrew") },
];
const waits = (t) => on(t, "r1-sit") && !on(t, "sa") && !on(t, "r2-on") && !Number(t.vars.fri);
const clears = (t) => {
  const q = t.queue;
  t.queue = null;
  t.stage = t.stage.filter((p) => !q.guests.some((g) => g.p === p));
};
export function queueing(t, dt) {
  if (t.queue && (t.queue.hop !== t.hop || t.mode !== "play" || t.feast || t.trip)) clears(t);
  if (t.sceneId !== "street" || t.mode !== "play" || t.feast || t.trip) return;
  // Once it has moved, whoever got a seat keeps it until he goes somewhere.
  if (!waits(t)) return void (t.unqueued = t.hop);
  // Walking in on it, he finds them there. Otherwise he sees them come.
  const found = !t.queue && t.unqueued !== t.hop;
  const q = (t.queue ||= { hop: t.hop, guests: [], next: t.time + 1.2 });
  for (const r of ROW) {
    // In a save from before there was a bowl they are simply all there.
    if (!on(t, r.from) && !(r.from === "r1-bowl" && on(t, "r1"))) continue;
    let g = q.guests.find((o) => o.id === r.id);
    if (!g) {
      if (r.when && !r.when(t)) continue;
      if (!found && (t.time < q.next || q.guests.some((o) => !o.off))) continue;
      const old = find(t, r.id);
      const [x, y] = found ? [r.x, r.y] : old ? [old.x, old.y + (old.sit ? 14 : 0)] : r.door || [1460, 306];
      const at = found ? { x, y } : t.free(x, y);
      q.next = t.time + 1.4;
      q.guests.push((g = { id: r.id, home: found, off: found, p: t.actor(r.id, at.x, at.y, { play: null, sit: null, face: r.face || "left" }) }));
      if (!found && !old) t.on.sound("door");
    }
    const { p } = g;
    if (on(t, `q-${r.id}`)) p.load = stack[0];
    if (!g.home) {
      g.off ||= far(p, r) < 260;
      if (t.walk(p, t.free(r.x, r.y), dt, 74)) {
        g.home = true;
        still(p, r.face || "left");
      }
    } else if (!p.act && !p.moving && far(p, t.me) > 74 && !t.bubbles.some((b) => b.p === p)) p.face = r.face || "left";
  }
  if (t.cut || t.held || !on(t, "sa-on") || q.said || far(t.me, ROW[0]) > 130) return;
  q.said = true;
  KEEP.forEach(([id, text, mood], i) =>
    t.after(0.3 + i * 3.2, () => {
      const g = !t.cut && !t.held && t.queue?.guests.find((o) => o.id === id);
      if (g) t.speak(g.p, text, mood);
    }),
  );
}
const guest = (t, id) => t.queue?.guests.find((g) => g.id === id)?.p;

// ------------------------------------------------------------------- the broth
const chef = (t) => {
  const old = find(t, "cook");
  return t.actor("cook", old?.x ?? 716, old?.y ?? 384);
};
const COUNTER = { x: 760, y: 420 };
function* ladles(t) {
  const { me } = t;
  const cook = chef(t);
  yield t.goes(me, COUNTER.x, COUNTER.y, 78);
  me.face = t.toward(me, cook);
  still(cook, "down");
  yield pose(cook, { ...HELD, front: [-6, -25] }, 0.35);
  t.on.sound("pour");
  cook.act.paint = holding(bowl);
  yield 0.7;
  yield t.says(cook, ...BROTH.hot);
  free(cook);
  yield* gives(t, cook, me, bowl);
  t.on.flag("r1-bowl");
}
export const pot = {
  id: "broth", x: COUNTER.x, y: COUNTER.y, reach: 44, first: true, mark: [746, 336], verb: "Take the bowl of broth",
  gone: (s, t) => !on(t, "r1-sit") || on(t, "r1-bowl") || on(t, "r1") || Boolean(t.cut),
  act: (s, t) => {
    t.direct(ladles);
    return [null, null];
  },
};

// ------------------------------------------------------- three portions, paid for
export function* whispers(t) {
  const { me } = t;
  if (far(me, COUNTER) > 60) {
    const old = find(t, "cook");
    if (old) yield t.says(old, ...WORD);
    t.stand();
    yield t.goes(me, COUNTER.x, COUNTER.y, 78);
  }
  const cook = chef(t);
  me.face = t.toward(me, cook);
  yield t.hears("cook");
  yield () => !t.held;
  if (!on(t, "sa-on")) return;
  yield* gives(t, cook, me, stack[2]);
  yield t.says(cook, ...NORMAL);
}
function* over(t, id) {
  const { me } = t;
  const p = guest(t, id);
  me.face = t.toward(me, p);
  yield t.offers(p, OVER[id]);
  yield () => !t.held;
  t.words = null;
  yield* gives(t, me, p, stack[0]);
  t.on.flag(`q-${id}`);
  p.load = stack[0];
  still(p, t.toward(p, me));
  if (!served(t.flags)) return;
  const nenek = guest(t, "nenek");
  if (nenek) yield t.says(nenek, ...GO);
}
const word = (line) => function* (t, id) {
  const p = guest(t, id);
  t.me.face = t.toward(t.me, p);
  yield t.says(p, ...line);
};
// What talking to one of them turns into.
export function queued(t, id) {
  if (id === "cook" && on(t, "r1") && !on(t, "sa-on") && !on(t, "r2-on")) return whispers;
  if (!waits(t) || !guest(t, id)) return null;
  const has = on(t, `q-${id}`);
  const play = PAID.includes(id) && !has ? (on(t, "sa-on") ? over : word(EARLY[id])) : word(ASIDE[id]);
  return (q) => play(q, id);
}

// ------------------------------------------------------------------- it moves
// The last bit is between other people's knees: straight there.
const slides = (t, p, x, y, pace = 58) => (dt) => {
  const [dx, dy] = [x - p.x, y - p.y];
  const d = Math.hypot(dx, dy);
  if (d < 1.5 || t.reduced) return Object.assign(p, { x, y, step: 0, moving: false }), true;
  const go = Math.min(d, pace * dt);
  Object.assign(p, { x: p.x + (dx / d) * go, y: p.y + (dy / d) * go, step: (p.step || 0) + go, moving: true, face: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up" });
  return false;
};
const seats = (t, p, near, [x, y], pace = 84) => {
  const go = t.goes(p, ...near, pace);
  let there = false;
  let last = null;
  return (dt) => {
    if (!there) return (there = go(dt)), false;
    last ||= slides(t, p, x, y);
    if (!last(dt)) return false;
    Object.assign(p, { sit: "front", way: null, load: null, eat: "sate" });
    return true;
  };
};
export function* moves(t, seb) {
  const { me } = t;
  const q = t.queue;
  const her = t.actor("ciri", 896, 388, { sit: null });
  t.on.sound("cloth");
  Object.assign(her, t.free(896, 424));
  const [nenek, student, courier] = ["nenek", "student", "courier"].map((id) => guest(t, id));
  // Whoever has a plate by now is still here when all of this is over.
  const keep = (p) => p && (p.play = null);
  if (seb) (keep(seb), q?.guests.push({ id: "sebastian", p: seb, home: true }));
  const walks = [t.goes(her, HERS[0], 414, 70)];
  if (seb) walks.push(seats(t, seb, [882, 416], [896, 388]));
  if (nenek) walks.push(seats(t, nenek, [848, 416], [836, 414]));
  if (student) walks.push(seats(t, student, [946, 412], [930, 388], 96));
  if (courier) {
    t.speak(courier, ...MOVING.courier);
    walks.push(t.goes(courier, COUNTER.x + 34, COUNTER.y, 120));
  }
  const left = new Set(walks);
  let wait = 7;
  yield (dt) => {
    for (const w of [...left]) if (w(dt)) left.delete(w);
    return !left.size || (wait -= dt) < 0;
  };
  if (courier) {
    const cook = find(t, "cook");
    still(courier, "left");
    if (cook) yield t.says(cook, "THANK you! LADIES AND GENTLEMEN!", "happy");
    t.on.sound("bag");
    courier.load = stack[0];
    q.guests = q.guests.filter((g) => g.p !== courier);
    t.stage = t.stage.filter((p) => p !== courier);
    t.settle(0);
  }
  if (student && seb) {
    yield t.says(student, ...MOVING.under);
    yield t.says(seb, ...MOVING.seb);
  }
  yield slides(t, her, ...HERS);
  Object.assign(her, { sit: "front", way: null });
  yield t.goes(me, MINE[0], 414, 74);
  yield slides(t, me, ...MINE);
  t.sit(...MINE, "front");
  t.look = { x: 950, y: 404, low: 26 };
  yield 0.8;
  yield t.offers(her, WALL);
  yield () => !t.held;
  t.words = null;
  t.look = null;
}
