// Ciri can't lift anything heavier than a twig, so that is what she teaches him
// with. One thing only: the sword goes up just before it lands, and not a moment
// earlier. It is the same button at the same moment as in a real fight.
import { drawSign } from "./reads.js";
import { age, drawImpacts, impact, METAL, puppet, scatter } from "./puppet.js";

const on = (t, f) => t.flags.has(f);
const INK = "#1d1724";
const ROUNDS = 3;
// How long before it lands still counts, and how much kinder that gets.
const TIMELY = 0.26;
const KINDER = 0.05;
const LIFT = [1.05, 0.8, 0.7];
const AT = { x: 661, y: 247 };

const SAID = {
  early: ["Too soon. Now you’re only holding a sword up. Wait for me.", "calm"],
  late: [["That was your hand.", "smug"], ["That was the same hand.", "smug"], ["Don’t look at the twig. Look at my shoulder.", "calm"]],
  fooled: ["I didn’t mean that one. Wait until I mean it.", "smug"],
  good: [["THAT. Did you feel it? It went past you.", "happy"], ["Again. Quicker.", "excited"]],
};
export const learns = (t) => on(t, "wt-up") && !on(t, "r6-parry") && !on(t, "r6-on") && !t.scene.state.fight;

export function* twig(t) {
  const { me } = t;
  const s = t.scene.state;
  const old = t.people().find((p) => p.id === "ciri");
  if (!old) return;
  const her = t.actor("ciri", old.x, old.y, { sit: "front", looks: "tired" });
  t.stand();
  yield t.goes(me, AT.x, AT.y, 66);
  me.face = "left";
  t.look = { x: 640, y: t.h * t.css < 460 ? 262 : 226 };
  yield 0.3;
  yield t.says(her, "I’m going to hit you with a twig.", "calm");
  yield t.says(me, "... Why?");
  yield t.says(her, "It’s all I can lift. And somebody’s got to walk on the outside.", "calm");
  const d = (s.drill = { me: { guard: false, at: -9, nick: -9, turned: -9 }, mode: "rest", k: 0, time: 0, n: 0, misses: 0, fx: [], sign: false, due: false });
  t.on.sound("blade");
  yield 0.6;
  yield t.says(her, "When it comes, put the sword up. Not before. Just before it lands.", "calm");
  t.drill = {
    duck(kind) {
      if (kind === "block" && !d.me.guard) {
        Object.assign(d.me, { guard: true, at: d.time });
        t.on.sound("cloth");
      } else if (kind === "unblock") d.me.guard = false;
    },
  };
  const panel = () =>
    t.vitals({
      hp: 1, full: 1, only: ["block"], foe: "Ciri, with a twig", aim: "Block just before it lands", left: 1, food: 0, meter: null, calm: null,
      guard: d.me.guard, due: d.due ? "block" : null,
    });
  // One stroke: up, a moment, and down. Says what came of it.
  const stroke = (long, fake) => {
    Object.assign(d, { mode: "lift", k: 0, sign: !fake });
    const from = d.time;
    let early = false;
    t.on.sound("twig");
    return (dt) => {
      d.k = Math.min(1, (d.time - from) / long);
      const left = from + long - d.time;
      d.due = !fake && left < TIMELY && left > 0;
      if (d.me.guard && left > TIMELY + d.misses * KINDER) early = true;
      if (left > 0) return false;
      const up = d.me.guard;
      d.sign = d.due = false;
      if (fake) {
        d.mode = "rest";
        d.got = up || early ? "fooled" : "stood";
        return true;
      }
      d.mode = "down";
      d.hitAt = d.time;
      const [x, y] = [me.x - 14, me.y - 32];
      if (up && d.time - d.me.at < TIMELY + d.misses * KINDER) {
        d.me.turned = d.time;
        d.me.guard = false;
        t.on.sound("parry");
        impact(d.fx, x, y, 1.2);
        scatter(d.fx, "spark", x, me.y, 32, 9, -1, 1.1);
        d.got = "good";
      } else {
        d.me.nick = d.time;
        t.on.sound(up ? "block" : "tap");
        d.got = up ? "early" : "late";
      }
      return true;
    };
  };
  const tick = (dt) => {
    d.time += dt;
    d.fx = age(d.fx, dt);
    panel();
  };
  const run = function* (step) {
    let f = step;
    if (typeof step === "number") {
      let n = step;
      f = (dt) => (n -= dt) <= 0;
    }
    yield (dt) => (tick(dt), f(dt));
  };
  panel();
  yield* run(0.9);
  while (d.n < ROUNDS) {
    // The third time she pretends first, once.
    const fake = d.n === 2 && !d.feinted;
    if (fake) d.feinted = true;
    yield* run(stroke(fake ? 0.42 : LIFT[d.n] + Math.min(0.4, d.misses * 0.06), fake));
    yield* run(0.5);
    d.mode = "rest";
    if (d.got === "stood") {
      yield* run(0.25);
      continue;
    }
    const line = d.got === "fooled" ? SAID.fooled : d.got === "early" ? SAID.early : d.got === "late" ? SAID.late[Math.min(2, d.late = (d.late ?? -1) + 1)] : SAID.good[d.n];
    if (d.got === "good") d.n++;
    else if (d.got !== "fooled") d.misses++;
    if (line) t.speak(her, ...line);
    d.me.guard = false;
    yield* run(line ? 1.7 : 0.5);
  }
  t.vitals(null);
  t.drill = null;
  yield 0.2;
  yield t.says(her, "There. You waited.", "happy");
  yield t.says(me, "Who taught you that?");
  yield t.says(her, "An old man with bad knees. He used a broom.", "warm");
  yield t.says(her, "He’d like it that I’m sitting down.", "calm");
  s.drill = null;
  t.on.sound("blade");
  t.on.flag("r6-parry");
  yield 0.5;
  t.hand("ciri", her.x, her.y);
}

// Her arm and what's in it, over the drawing of her sitting there.
const thick = (g, x0, y0, x1, y1, w, c) => {
  g.fillStyle = c;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - w / 2), Math.round(y0 + ((y1 - y0) * i) / n - w / 2), w, w);
};
const REST = { hand: [13, -24], a: -0.95 };
const UP = { hand: [10, -44], a: -2.0 };
const DOWN = { hand: [19, -33], a: 0.05 };
const mix = (a, b, k) => a + (b - a) * k;
const between = (p, q, k) => ({ hand: [mix(p.hand[0], q.hand[0], k), mix(p.hand[1], q.hand[1], k)], a: mix(p.a, q.a, k) });
export function drilling(t, s) {
  const d = s.drill;
  if (!d) return [];
  const { me } = t;
  const her = t.people().find((p) => p.id === "ciri");
  const lands = Math.min(1, (d.time - (d.hitAt ?? -9)) / 0.4);
  const e = d.k * d.k * (3 - 2 * d.k);
  const arm = d.mode === "lift" ? (e < 0.86 ? between(REST, UP, Math.min(1, e / 0.7)) : between(UP, DOWN, (e - 0.86) / 0.14)) : d.mode === "down" ? between(DOWN, REST, Math.max(0, lands - 0.35) / 0.65) : REST;
  const { turned, nick, guard } = d.me;
  const act = d.time - turned < 0.42 ? { kind: "turned", k: (d.time - turned) / 0.42, n: 1 }
    : guard ? { kind: "guard", n: 1, hit: Math.max(0, 1 - (d.time - nick) / 0.32) }
    : { kind: "idle", n: 0 };
  return [
    puppet(me, { ...act, style: "raw" }, { sheet: me.sheet, dir: -1, walks: null, metal: METAL.silver, long: 30, time: t.time, still: t.reduced }),
    her && {
      z: her.y + 6,
      draw(g, ox, oy) {
        const [x, y] = [her.x - ox, her.y - oy];
        const [hx, hy] = [x + arm.hand[0], y + arm.hand[1]];
        const shoulder = [x + 6, y - 32];
        const elbow = [(shoulder[0] + hx) / 2 + 1, Math.max(shoulder[1], hy) + (arm.hand[1] > -30 ? 3 : -2)];
        const tip = [hx + Math.cos(arm.a) * 23, hy + Math.sin(arm.a) * 23];
        thick(g, hx - Math.cos(arm.a) * 3, hy - Math.sin(arm.a) * 3, ...tip, 4, INK);
        thick(g, hx - Math.cos(arm.a) * 3, hy - Math.sin(arm.a) * 3, ...tip, 2, "#8a5f42");
        g.fillStyle = "#6f9a4e";
        g.fillRect(Math.round(tip[0]) - 1, Math.round(tip[1]) - 3, 3, 2);
        thick(g, ...shoulder, ...elbow, 6, INK);
        thick(g, ...elbow, hx, hy, 5, INK);
        thick(g, ...shoulder, ...elbow, 4, "#e6e3da");
        thick(g, ...elbow, hx, hy, 3, "#cfcabd");
        thick(g, hx, hy, hx, hy, 5, INK);
        thick(g, hx, hy, hx, hy, 3, "#e8b48c");
      },
    },
    {
      z: 9999,
      draw(g) {
        drawImpacts(g, d.fx, ...t.origin);
        if (d.sign && her) drawSign(g, "hold", her.x - t.origin[0], her.y - t.origin[1] - 76);
      },
    },
  ].filter(Boolean);
}
