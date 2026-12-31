// Whoever fights beside him. Ciri is never where she was: quick cuts, a spin, a
// blink to the side. Guts is always where he was: the sword lies on his shoulder
// until it's needed, and when something comes, it hits the flat of it.
import { from } from "./footfall.js";
import { dust, impact, METAL, puppet, scatter, SWING } from "./puppet.js";

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const turnTo = (a, b) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
};
// edge, middle, shine, grip, guard, how wide
export const SLAB = ["#3a3d4a", "#7d8291", "#c4cad0", "#4a3b3a", "#3d4155", 9];

const AWAY = 0.3;
const STYLE = {
  ciri: {
    pace: 128, reach: 25, swing: SWING * 0.86, every: 1.9, side: -44, blinks: true,
    metal: METAL.silver, long: 30, ready: "ready",
    blow: (n) => (n === 3 ? "lunge" : n === 2 ? "spin" : "cut"),
    hits: (n) => (n === 2 ? 50 : 0),
    force: 1,
  },
  guts: {
    pace: 88, reach: 40, swing: 0.86, every: 2.9, side: 50, blinks: false,
    metal: SLAB, long: 50, ready: "carry",
    // Too close for the sword is not too close for the other arm.
    blow: (n) => (n === 4 ? "iron" : "great"),
    hits: (n) => (n === 4 ? 46 : 70),
    force: 2,
  },
};
export const FIGHTERS = new Set(Object.keys(STYLE));
export const partner = (x, y, every, more) => ({
  id: "ciri", x, y, face: "right", step: 0, swing: 0, cool: 0.8, combo: -1, trail: [], every, ...more,
});
const blink = (m, t, x, y) => {
  for (let i = 0; i < 5; i++) m.trail.push({ x: m.x + ((x - m.x) * i) / 5, y: m.y + ((y - m.y) * i) / 5, age: 0.05 * i });
  Object.assign(m, { x, y, flash: 0.22, fresh: 0.5 });
  t.on.sound("blink");
};

const SMALL = /crawler|hound|runner/;
const PARRY = 0.42;
const TURN = 0.78;
// What only they can do. They choose the moment themselves, and it's never when
// one ordinary blow would do. True while they're at it.
//   ciri: three of them, one after the other, before the first has noticed
//   guts: once all the way round, and whoever was standing there isn't
export function skill(m, foes, t, dt, fx, hit) {
  m.ready = (m.ready ?? 9) - dt;
  if (m.flick) {
    const s = m.flick;
    m.trail = m.trail.filter((g) => (g.age += dt) < 0.4);
    m.flash = Math.max(0, (m.flash || 0) - dt);
    m.swing = Math.max(0.001, m.swing - dt);
    if ((s.clock -= dt) > 0) return true;
    s.list = s.list.filter((q) => foes.includes(q));
    const q = s.list[s.n % (s.list.length || 1)];
    if (!q || s.n >= 3) {
      Object.assign(m, { flick: null, swing: 0, cool: 0.8, away: AWAY });
      return true;
    }
    const side = s.n % 2 ? 1 : -1;
    blink(m, t, q.x + side * 24, q.y + 2);
    Object.assign(m, { way: -side, face: side > 0 ? "left" : "right", combo: s.n % 2 ? 1 : 0, swing: STYLE.ciri.swing * 0.72, landed: true, step: 0 });
    hit(q, 2);
    s.n++;
    s.clock = 0.2;
    return true;
  }
  if (m.whole > 0) {
    const was = m.whole;
    m.whole = Math.max(0, m.whole - dt);
    const half = TURN * 0.55;
    if (was > half && m.whole <= half) {
      for (const q of foes.filter((h) => dist(h, m) < 92)) hit(q, 3);
      dust(fx, m.x - 40, m.y, 8), dust(fx, m.x + 40, m.y, 8);
      if (!t.reduced) t.quake(5);
      t.on.sound("thud");
    }
    if (!m.whole) m.cool = 1.2;
    return true;
  }
  if (m.sore || m.ready > 0 || m.swing > 0 || m.brace > 0 || m.parry > 0) return false;
  const close = foes.filter((q) => dist(q, m) < (m.id === "guts" ? 88 : 190));
  if (close.length < (m.id === "guts" ? 3 : 2)) return false;
  m.ready = m.id === "guts" ? 13 : 15;
  t.on.sound(m.id === "guts" ? "charge" : "blink");
  if (m.id === "guts") Object.assign(m, { whole: TURN, swing: 0, step: 0 });
  else Object.assign(m, { flick: { list: close.slice(0, 3), n: 0, clock: 0 }, swing: 0.001, step: 0 });
  m.shown = (m.shown || 0) + 1;
  if (m.shown === 1) t.speak(m, m.id === "guts" ? "Down." : "Don’t blink!", m.id === "guts" ? "calm" : "excited");
  return true;
}
// `hit(foe, force)` for everybody the blow goes through.
export function assist(m, foes, prey, t, dt, fx, hit) {
  const style = STYLE[m.id];
  m.cool = Math.max(0, m.cool - dt);
  m.flash = Math.max(0, (m.flash || 0) - dt);
  m.brace = Math.max(0, (m.brace || 0) - dt);
  m.parry = Math.max(0, (m.parry || 0) - dt);
  m.fresh = Math.max(0, (m.fresh || 0) - dt);
  m.trail = m.trail.filter((g) => (g.age += dt) < 0.4);
  if (m.swing > 0) {
    m.swing = Math.max(0, m.swing - dt);
    if (!m.swing && m.id === "ciri" && m.combo === 2) m.away = AWAY;
    if (!m.landed && m.swing < style.swing * 0.52) {
      m.landed = true;
      const wide = style.hits(m.combo);
      const there = wide
        ? foes.filter((q) => dist(q, m) < wide && (m.combo === 2 || (q.x - m.x) * (m.way || 1) > -14))
        : prey && dist(m, prey) < 54 ? [prey] : [];
      for (const q of there) hit(q, style.force);
      if (m.id === "guts") {
        dust(fx, m.x + (m.way || 1) * 40, m.y, 7);
        scatter(fx, "soil", m.x + (m.way || 1) * 46, m.y, 3, 7, m.way || 1);
        if (!t.reduced) t.quake(there.length ? 5 : 2);
      }
    }
    return;
  }
  if (m.brace > 0 || m.parry > 0) return void (m.step = 0);
  // The spin takes her out again, on her heel.
  if (m.away > 0) {
    m.away = Math.max(0, m.away - dt);
    m.x -= (m.way || 1) * 150 * dt;
    m.step = 0;
    return;
  }
  // Anything that is only strong in front gets visited from behind.
  const side = prey ? (prey.guard || prey.mode === "ward" ? -prey.dir : m.x < prey.x ? -1 : 1) : 0;
  const goal = prey
    ? { x: prey.x + side * style.reach, y: prey.y + 2 }
    : { x: t.me.x + style.side, y: t.me.y - 7 };
  const d = dist(m, goal);
  if (style.blinks && !m.sore && prey && d > 84 && !m.cool) blink(m, t, goal.x, goal.y);
  else if (d > 5) {
    const v = Math.min(d, style.pace * (m.sore ? 0.72 : 1) * dt);
    m.x += ((goal.x - m.x) / d) * v;
    m.y += ((goal.y - m.y) / d) * v;
    m.step += v;
    m.face = turnTo(m, goal);
  } else {
    m.step = 0;
    m.face = turnTo(m, prey || t.me);
  }
  if (!prey || m.cool || d > (m.id === "guts" ? 26 : 14)) return;
  m.way = prey.x >= m.x ? 1 : -1;
  const combo = m.id === "ciri" && m.fresh > 0 ? 3 : m.id === "guts" && dist(m, prey) < 34 && m.combo !== 4 ? 4 : (m.combo + 1) % 3;
  Object.assign(m, { step: 0, swing: style.swing, combo, fresh: 0, landed: false, face: turnTo(m, prey) });
  // Two quick ones, the spin, and out again.
  m.cool = (m.every || style.every) * (m.id === "ciri" && m.combo < 2 ? 0.42 : 1) * (m.sore ? 1.35 : 1);
  t.on.sound(m.id === "guts" ? "whoosh" : "swing", undefined, from(t, m));
}
// Something is coming at one of them. True if it's stopped dead.
export function spare(m, h, t, fx) {
  if (m.id === "guts") {
    // The arm for the small ones, the roof for whatever comes down, and the flat
    // of it for everything else.
    Object.assign(m, { brace: 0.55, swing: 0, step: 0, way: h.x >= m.x ? 1 : -1, block: SMALL.test(h.kind) ? "ironward" : /screen/.test(h.kind) || !h.kind ? "over" : "brace" });
    impact(fx, m.x + m.way * 16, m.y - 30, 1.1);
    scatter(fx, "spark", m.x + m.way * 18, m.y, 32, 12, m.way, 1.2);
    t.on.sound("block", undefined, from(t, m));
    return true;
  }
  // Teeth she turns aside. What weighs more than she does, she isn't there for.
  if (SMALL.test(h.kind) && !(m.parry > 0)) {
    m.turns = ((m.turns ?? -1) + 1) % 3;
    Object.assign(m, { parry: PARRY, swing: 0, step: 0, cool: 0.1, way: h.x >= m.x ? 1 : -1 });
    impact(fx, m.x + m.way * 16, m.y - 28, 0.8);
    scatter(fx, "spark", m.x + m.way * 16, m.y, 30, 8, m.way, 1);
    t.on.sound("clang", undefined, from(t, m));
    return true;
  }
  const [x, y] = h.aim || [h.x < m.x ? 1 : -1, 0];
  const side = Math.sin(t.time * 7) > 0 ? 1 : -1;
  m.swing = 0;
  m.cool = 0.12;
  blink(m, t, m.x - y * 46 * side + x * 10, m.y + x * 34 * side);
  return false;
}
// Nobody stands inside anybody else.
export function apart(mates, me) {
  const all = [me, ...mates];
  for (const m of mates)
    for (const q of all) {
      if (q === m) continue;
      const [dx, dy] = [m.x - q.x, (m.y - q.y) * 2];
      const d = Math.hypot(dx, dy);
      if (d < 27) m.x += ((dx || 1) / (d || 1)) * (27 - d) * 0.3;
    }
}
export function drawPartner(m, t, { metal, foe, act, glance } = {}) {
  const style = STYLE[m.id];
  const sheet = t.guest(m.id);
  if (foe && !(m.swing > 0)) m.way = foe.x >= m.x ? 1 : -1;
  else if (!foe && m.step) m.way = m.face === "left" ? -1 : m.face === "right" ? 1 : m.way;
  const look = glance && turnTo(m, glance);
  const dir = look === "left" ? -1 : look === "right" ? 1 : m.way || 1;
  const list = m.trail.map((g) => ({
    img: sheet[dir > 0 ? "right" : "left"][1], x: g.x, y: g.y, z: g.y - 1, ghost: Math.max(0, 0.45 - g.age),
  }));
  if (m.down > 0 || m.pin > 0) {
    const kind = m.pin > 0 ? "pinned" : "knee";
    list.push(puppet(m, { kind, style: m.id }, { sheet, dir, metal: metal || style.metal, long: style.long, time: t.time, still: false }));
    return list;
  }
  const doing =
    act ||
    (m.swing > 0
      ? { kind: style.blow(m.combo), k: Math.max(0, 1 - m.swing / style.swing), n: m.combo }
      : m.away > 0
        ? { kind: "away", k: 1 - m.away / AWAY }
      : m.whole > 0
        ? { kind: "spin", k: 1 - m.whole / TURN, n: 9 }
      : m.parry > 0
        ? { kind: "parry", k: 1 - m.parry / PARRY, n: m.turns }
      : m.brace > 0
        ? { kind: m.block || "brace", k: 1 - m.brace / 0.55 }
        : { kind: foe ? style.ready : m.id === "guts" ? "carry" : "idle" });
  list.push(
    puppet(m, { ...doing, look, style: m.id }, {
      sheet, dir,
      walks: m.step > 0 && !(m.away > 0),
      metal: act?.bare ? null : metal || style.metal,
      long: style.long,
      time: t.time + 1,
      white: m.flash > 0.12 && !t.reduced ? 0.45 : 0,
      still: t.reduced,
    }),
  );
  return list;
}
