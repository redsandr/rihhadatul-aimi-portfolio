// What each of them wants, and how it goes about it. A foe has a stance, one or
// two blows of its own, a way of getting out of his, and an idea about him.
// Every real blow shows itself first. A pretended one shows itself without the
// mark over its head: that's how he can tell.
import { canvas } from "./brush.js";
import { ENDS, RIDER, body } from "./horrors.js";

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const floor = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.5);
const chance = (n) => Math.random() < n;
const set = (h, mode, clock, more) => Object.assign(h, { mode, clock, long: clock }, more);
const go = (h, x, y, v, dt) => {
  h.x += x * v * dt;
  h.y += y * v * dt * 0.8;
  h.stride += v * dt;
};
// Where he'll be by the time it gets there, if he does what he always does.
const ahead = (h, q, c, sec) => {
  const [x, y] = q === c.me ? [q.x + c.f.vx * sec, q.y + c.f.vy * sec] : [q.x, q.y];
  const d = Math.hypot(x - h.x, y - h.y) || 1;
  return [(x - h.x) / d, (y - h.y) / d];
};
const busy = (f) => f.swing > 0 || f.heavy > 0 || f.eating > f.time;
const STILL = { flat: 0, rear: 0, jaw: 0.1, reach: 0, still: 1, curl: 0, twist: 0 };
const THIN = { crouch: 0, bend: 3, arm: 0.9, lift: 0, reach: 0, tilt: 0, walk: 1, wide: 0, cross: 0 };
const BOX = { crouch: 0, bend: 0, raise: 0, slam: 0, dark: 0 };
const DOG = { stretch: 0, low: 0.35, sit: 0, rear: 0, jaw: 0.15, run: 1, bristle: 0 };
// How each of them covers itself, how often, and for how long. The screen always
// does, a ghost doesn't need to, and the starved one never learned.
export const WARDS = {
  crawler: { odds: 0.16, sec: 0.8, stance: { ...STILL, flat: 1, curl: 0.62, reach: -0.7, still: 0, rate: 20 } },
  clerk: { odds: 0.3, sec: 1, stance: { ...THIN, crouch: 13, bend: 10, tilt: -0.5, walk: 0, wide: 0.8, cross: 1, rate: 17 } },
  hound: { odds: 0.2, sec: 0.8, stance: { ...DOG, low: 1.15, sit: 0.15, jaw: 0.5, run: 0, bristle: 1, rate: 19 } },
  alpha: { odds: 0.34, sec: 1.1, stance: { ...DOG, low: 1.2, jaw: 0.1, run: 0, bristle: 1, rate: 13 } },
  difference: { odds: 0.3, sec: 1.1, stance: { ...THIN, crouch: 10, bend: 12, tilt: 0.6, walk: 0, wide: 1.1, cross: 1, rate: 12 } },
};

// A leap at somebody, with teeth or fingers in front.
function leap(h, c, { v, sec, then, rest, lead = 0 }) {
  const { q, dt } = c;
  if (h.mode === "tell") {
    if (h.clock > 0) return true;
    if (h.fake) {
      // It only wanted to see which way he'd go.
      h.fake = false;
      set(h, "slip", 0.26, { aim: [-c.uy * h.spin, c.ux * h.spin], v: 210, next: 0.3 });
      return true;
    }
    set(h, "leap", sec, { aim: ahead(h, q, c, lead), struck: false });
    c.t.on.sound("swing");
    c.warn(h, q);
    return true;
  }
  if (h.mode !== "leap") return false;
  go(h, ...h.aim, v, dt);
  c.touch(h, 17);
  if (h.clock < 0) then ? then() : set(h, "pant", rest);
  return true;
}
// A long arm that goes past everything in front of it.
function sweep(h, c, { reach, sec = 0.22, rest }) {
  if (h.mode === "tell") {
    if (h.clock > 0) return true;
    if (h.fake) return set(h, "stalk", 0.16, { fake: false, again: true }), true;
    set(h, "sweep", sec, { struck: false });
    c.t.on.sound("swing");
    c.warn(h, c.q);
    return true;
  }
  if (h.mode !== "sweep") return false;
  c.reach(h, (p) => floor(p, h) < reach && (p.x - h.x) * h.dir > -12);
  if (h.clock < 0) set(h, "pant", rest);
  return true;
}
const rests = (h, c, clock) => {
  if (h.mode === "slip") {
    go(h, ...h.aim, h.v, c.dt);
    if (h.clock < 0) set(h, h.next ? "tell" : "stalk", h.next || (h.run ? 0 : 0.4), { next: 0, fake: false });
    return true;
  }
  if (h.mode !== "pant") return false;
  if (h.clock < 0) set(h, "stalk", clock());
  return true;
};

export const KINDS = {
  // It comes closer when he isn't looking. When he looks, it was always there.
  crawler: {
    bits: "coin", weight: 1, name: "Small change", hp: 2, size: 26, dodge: 0.3, ash: "#a8352a",
    think(h, c) {
      if (leap(h, c, { v: 285, sec: 0.32, rest: 0.8 }) || rests(h, c, () => 0.3 + Math.random() * 0.8)) return;
      const { f, me, d, ux, uy, dt } = c;
      h.seen = (h.x - me.x) * f.dir > 0 && Math.abs(h.y - me.y) < 70 && dist(h, me) < 230;
      if (h.seen) go(h, ux * 0.3 - uy * h.spin, uy * 0.3 + ux * h.spin, d > 120 ? 40 : 13, dt);
      else go(h, ux, uy, 108, dt);
      if (d < 56 && h.clock < 0 && c.free()) c.tell(h, h.seen ? 0.52 : 0.44);
    },
    slip: (h, c) => set(h, "slip", 0.3, { aim: [-c.uy * h.spin, c.ux * h.spin], v: 230, next: 0 }),
    stance: (h) =>
      h.mode === "tell"
        ? { ...STILL, rear: 1, jaw: 1, reach: -0.8, still: 0, rate: 16 }
        : h.mode === "leap"
          ? { ...STILL, flat: 0.2, rear: 0.35, jaw: 1, reach: 1.6, still: 0, rate: 26 }
          : h.mode === "pant" || h.mode === "slip"
            ? { ...STILL, flat: 1, jaw: 0, still: 0, rate: 18 }
            : h.up < 1
              ? { ...STILL, rear: 0.9, reach: 0.5, jaw: 0, still: 0 }
              : { ...STILL, flat: h.seen ? 0.7 : 0.1, jaw: h.seen ? 0 : 0.5, twist: h.seen ? 0 : 0.75 },
  },
  // It stays where he can't reach it and waits for him to miss.
  clerk: {
    bits: "paper", weight: 1.2, name: "The clerk", hp: 5, size: 20, dodge: 0.55, ash: "#e3dac7",
    think(h, c) {
      if (h.mode === "cast") {
        if (h.clock > 0) return;
        c.post(h);
        return set(h, "pant", 0.7);
      }
      if (sweep(h, c, { reach: 76, rest: 1 }) || rests(h, c, () => 0.7 + Math.random())) return;
      const { f, d, q, me, ux, uy, dt } = c;
      // From over there: three things he was supposed to have signed.
      if (d > 104 && d < 210 && h.clock < 0.5 && q === me && f.time > (h.ink ?? 4) && c.free()) {
        c.t.on.sound("paper");
        return set(h, "cast", 0.6, { ink: f.time + 7 + Math.random() * 4, aim: [ux, uy], dir: ux > 0 ? 1 : -1 });
      }
      const pull = Math.max(-1, Math.min(1, (d - 88) / 20));
      go(h, ux * pull - uy * 0.55 * h.spin, uy * pull + ux * 0.55 * h.spin, d < 60 ? 84 : 52, dt);
      if (d > 108 || !c.free()) return;
      // His sword is on the wrong side of him. Now.
      if (q === me && (busy(f) || f.breath < 1) && h.clock < 0.9) return c.tell(h, 0.4);
      if (h.again) return void ((h.again = false), c.tell(h, 0.42));
      if (h.clock < 0) c.tell(h, 0.66, chance(0.36));
    },
    // Straight back from the hips, as if somebody had folded it.
    slip: (h, c) => set(h, "slip", 0.36, { aim: [-c.ux, -c.uy], v: 92, next: chance(0.5) ? 0.4 : 0 }),
    stance(h, time) {
      const tick = Math.floor(time * 1.1 + h.off) % 4 === 0 ? 1 : -0.25;
      if (h.mode === "tell") return { ...THIN, crouch: 5, bend: -6, arm: -2.1, lift: 1, reach: 0.4, tilt: 1, walk: 0, wide: 0.7, rate: h.fake ? 9 : 14 };
      if (h.mode === "cast") return { ...THIN, crouch: 3, bend: -9, arm: -2.6, lift: 1, reach: 0.2, tilt: 0.6, walk: 0, wide: 0.6, rate: 12 };
      if (h.mode === "sweep") return { ...THIN, crouch: 11, bend: 15, arm: 0.45, lift: 1, reach: 1, tilt: -0.6, walk: 0, wide: 1, rate: 30 };
      if (h.mode === "pant") return { ...THIN, crouch: 13, bend: 13, arm: 1.1, lift: 1, reach: 0.9, tilt: -0.8, walk: 0, wide: 0.8, rate: 8 };
      if (h.mode === "slip") return { ...THIN, crouch: 8, bend: -24, arm: 0.4, lift: 0.4, tilt: -1.4, walk: 0, wide: 1, rate: 24 };
      return { ...THIN, tilt: tick, rate: 9 };
    },
  },
  // All glass and iron in front. There's nothing on the back of a screen.
  screen: {
    bits: "glass", weight: 3, name: "The screen", hp: 8, size: 34, guard: true, poise: true, ash: "#8fb8a4",
    think(h, c) {
      const { d, q, ux, uy, dt, t } = c;
      if (h.mode === "tell") {
        if (h.clock > 0) return;
        set(h, "slam", 0.16, { struck: false, at: { x: h.x + h.dir * 32, y: h.y } });
        c.warn(h, q);
        return;
      }
      if (h.mode === "slam") {
        if (h.clock > 0) return;
        c.pound(h.at.x, h.at.y);
        c.reach(h, (p) => floor(p, h.at) < 48);
        return set(h, "pant", 1.35);
      }
      // A cable across the grass, and then a pull.
      if (h.mode === "cast") {
        if (h.clock > 0) return;
        t.on.sound("clang");
        c.haul(h);
        return set(h, "tell", 0.6);
      }
      if (rests(h, c, () => 0.5 + Math.random() * 0.6)) return;
      // Every step of it can be felt.
      if (Math.floor(h.stride / 27) !== h.foot) {
        h.foot = Math.floor(h.stride / 27);
        c.step(h, 2);
      }
      // It takes a moment to turn all that round.
      const want = q.x > h.x ? 1 : -1;
      h.turn = want === h.dir ? 0 : (h.turn || 0) + dt;
      if (h.turn > 0.55) Object.assign(h, { dir: want, turn: 0 });
      go(h, ux, uy, d > 44 ? 42 : 0, dt);
      h.far = d > 130 ? (h.far || 0) + dt : 0;
      if (h.clock > 0 || !c.free()) return;
      if (h.far > 2.2 && q === c.me) set(h, "cast", 0.8, { far: 0, aim: [ux, uy] });
      else if (d < 58) c.tell(h, 0.8);
    },
    stance: (h) =>
      h.mode === "tell"
        ? { ...BOX, crouch: -4, bend: -5, raise: 1, rate: 9 }
        : h.mode === "slam"
          ? { ...BOX, crouch: 9, bend: 12, raise: 1, slam: 1, rate: 34 }
          : h.mode === "pant"
            ? { ...BOX, crouch: 9, bend: 9, raise: 1, slam: 1, dark: 1, rate: 10 }
            : h.mode === "cast"
              ? { ...BOX, crouch: 5, bend: 7, raise: 0.5, rate: 10 }
              : BOX,
  },
  // Iron goes through it. It has to be here to hold him, and that's the moment
  // it can be hurt. Before that it borrows a voice he'd turn round for.
  ghost: {
    bits: "mist", weight: 0.6, name: "Somebody who waited", hp: 4, size: 0, ash: "#e6dfd0",
    thin: (h) => !/tell|leap|pant/.test(h.mode),
    think(h, c) {
      const { f, t, me, q, d, ux, uy, dt } = c;
      if (h.mode === "tell") {
        if (h.clock > 0) return;
        set(h, "leap", 0.5, { aim: ahead(h, q, c, 0.1), struck: false });
        t.on.sound("wind");
        return c.warn(h, q);
      }
      if (h.mode === "leap") {
        go(h, ...h.aim, 215, dt);
        if (c.touch(h, 22) === me) f.breath = 0;
        if (h.clock < 0) set(h, "pant", 0.95);
        return;
      }
      if (h.mode === "pant") return void (h.clock < 0 && set(h, "stalk", 1.6 + Math.random()));
      if (!h.said && h.clock < 0.8 && d > 70) {
        h.said = true;
        t.speak(h, c.lure(), "calm");
      }
      // Always to where his back is.
      const back = { x: me.x - f.dir * 62, y: me.y - 4 };
      const k = Math.hypot(back.x - h.x, back.y - h.y) || 1;
      go(h, (back.x - h.x) / k, (back.y - h.y) / k, Math.min(k * 2, 74), dt);
      // If he won't hold still for that, then from wherever it is.
      if ((h.clock < 0 && k < 26 || h.clock < -2.2 && d < 120) && c.free()) return void c.tell(h, 0.74);
      if (h.clock < -3) h.x += (ux * 60 * dt), (h.y += uy * 60 * dt);
    },
    stance: (h) =>
      h.mode === "tell"
        ? { bend: -3, bow: 0, open: 1, tilt: 0.5, face: 1, rate: 7 }
        : h.mode === "leap"
          ? { bend: 11, bow: 0, open: 1, tilt: -0.3, face: 1, rate: 14 }
          : h.mode === "pant"
            ? { bend: 8, bow: 1, open: 0.4, tilt: 0.9, face: 0.5, rate: 5 }
            : { bend: 0, bow: 0.8, open: 0, tilt: -0.5, face: 0, rate: 5 },
  },
  // Out of the ground, where his feet are about to be.
  hands: {
    bits: "soil", weight: 1, name: "The hands", hp: 1, size: 22, ash: "#c9b8a4",
    think(h, c) {
      const { f, t, me } = c;
      if (h.mode === "stalk") {
        if (h.clock > 0) return;
        Object.assign(h, { x: me.x + f.vx * 0.55, y: me.y + f.vy * 0.55 });
        t.on.sound("low");
        return set(h, "sprout", 0.62);
      }
      if (h.mode === "sprout") return void (h.clock < 0 && set(h, "grab", 2.4));
      if (h.mode === "grab") {
        if (f.held !== h && dist(h, me) < 22 && !(f.hop > 0 || f.roll > 0)) c.grip(h);
        if (h.clock < 0 && f.held !== h) set(h, "stalk", 2 + Math.random() * 2);
        return;
      }
      if (h.clock < 0) set(h, "stalk", 1.5);
    },
    stance: (h) => (h.mode === "grab" ? { tall: 1, shut: h.holds ? 1 : 0, rate: 16 } : { tall: 0, shut: 0, rate: 9 }),
  },
  // The last line. It has watched all the others lose, and it took notes. Every
  // third of it that goes, it stops holding something back.
  difference: {
    bits: "paper", weight: 3, name: "The difference", hp: 64, size: 34, poise: true, dodge: 0.3, ash: "#e6dfd0",
    think(h, c) {
      const { f, t, q, d, ux, uy, dt, me } = c;
      const low = h.hp / h.full;
      const part = low < 0.34 ? 2 : low < 0.67 ? 1 : 0;
      const rest = [1.15, 0.9, 0.7][part];
      // Straight on from one blow to the next, once it's angry.
      const after = () =>
        part && !h.chained && chance(0.3 + part * 0.2)
          ? (Object.assign(h, { chained: true, dir: q.x > h.x ? 1 : -1 }), d < 110 ? c.tell(h, 0.4) : charge(0.42))
          : set(h, "pant", rest + (h.chained ? 0.35 : 0), { chained: false });
      const charge = (sec) => {
        t.on.sound("low");
        set(h, "wind", sec, { aim: ahead(h, q, c, 0.12), fake: part > 0 && chance(0.4) });
      };
      if (h.mode === "scream") {
        if (h.clock > 0) return;
        c.summon(part === 1 ? ["crawler", "crawler", "hands"] : ["ghost", "hands"]);
        return set(h, "stalk", 0.7);
      }
      if (h.mode === "wind") {
        if (h.clock > 0) return;
        if (h.fake) {
          // One step, and it stops. Then it goes where he went the last times.
          const side = Math.max(-0.42, Math.min(0.42, f.habit));
          const [x, y] = ahead(h, q, c, 0.1);
          return set(h, "wind", 0.42, { fake: false, aim: [x - y * side, y + x * side] });
        }
        t.on.sound("gallop");
        set(h, "leap", 0.46, { struck: false });
        return c.warn(h, q);
      }
      if (h.mode === "leap") {
        go(h, ...h.aim, 390, dt);
        c.touch(h, 22);
        if (h.clock < 0) after();
        return;
      }
      // Into the ground, along under it, and up where he has his back.
      if (h.mode === "sink") return void (h.clock < 0 && set(h, "under", 1.1));
      if (h.mode === "under") {
        if (h.clock > 0.42) {
          const k = Math.min(1, dt * 5);
          h.x += (me.x - f.dir * 26 - h.x) * k;
          h.y += (me.y - h.y) * k;
        }
        if (h.clock > 0) return;
        c.pound(h.x, h.y);
        h.struck = false;
        c.reach(h, (p) => floor(p, h) < 38);
        return set(h, "emerge", 0.3);
      }
      if (h.mode === "emerge") return void (h.clock < 0 && after());
      // Everything he ever paid for, coming down.
      if (h.mode === "rain") {
        if (h.clock < 0) set(h, "pant", rest);
        return;
      }
      if (h.mode === "sweep") {
        c.reach(h, (p) => floor(p, h) < 96 && (p.x - h.x) * h.dir > -14);
        if (h.clock > 0) return;
        if (part && !h.second) {
          h.dir = q.x > h.x ? 1 : -1;
          return void c.tell(h, 0.34, false, { second: true });
        }
        h.second = false;
        return after();
      }
      if (sweep(h, c, { reach: 96, sec: 0.24, rest }) || rests(h, c, () => 0.12 + Math.random() * (0.45 - part * 0.15))) return;
      go(h, ux, uy, d > 60 ? 52 + part * 12 : 0, dt);
      if (part > (h.part || 0)) {
        h.part = part;
        t.on.sound("static");
        c.shove(h, 120);
        t.quake(5);
        return set(h, "scream", 1.1);
      }
      if (h.clock > 0) return;
      h.turns = (h.turns || 0) + 1;
      const turn = h.turns % 5;
      if (turn === 2) {
        t.on.sound("low");
        return set(h, "sink", 0.6);
      }
      if (turn === 4) {
        c.rain(5 + part * 3);
        return set(h, "rain", 1.3);
      }
      // One step back is room enough to run at somebody.
      if (turn === 3 && d < 92) return set(h, "slip", 0.32, { aim: [-ux, -uy], v: 260, next: 0, run: true });
      if (d < 92 && !h.run) return c.tell(h, 0.58, part > 0 && chance(0.25));
      h.run = false;
      charge(0.7 - part * 0.08);
    },
    slip: (h, c) => set(h, "slip", 0.3, { aim: [-c.uy * h.spin, c.ux * h.spin], v: 190, next: 0.4 }),
    stance(h, time) {
      if (h.mode === "wind") return { ...THIN, crouch: 20, bend: -14, arm: -2.6, lift: 1, reach: 0.2, tilt: 1, walk: 0, wide: 1.2, rate: 10 };
      if (h.mode === "leap") return { ...THIN, crouch: 16, bend: 30, arm: 0, lift: 1, reach: 1, tilt: -1, walk: 0, wide: 1.8, rate: 26 };
      if (h.mode === "scream" || h.mode === "rain") return { ...THIN, crouch: -4, bend: -20, arm: -1.7, lift: 1, reach: 0.9, tilt: Math.sin(time * 30), walk: 0, wide: 1.4, rate: 9 };
      if (h.mode === "still") return { ...THIN, bend: 5, tilt: 0.6, walk: 0, rate: 4 };
      return KINDS.clerk.stance(h, time);
    },
  },
  // ------------------------------------------------------------ in the forest
  // One of a pair, always the one he isn't facing.
  hound: {
    bits: "ice", weight: 1, name: "The hounds", hp: 2, size: 24, dodge: 0.3, ash: "#bfe6ff",
    think(h, c) {
      if (leap(h, c, { v: 295, sec: 0.42, rest: 0.95 }) || rests(h, c, () => 0.7 + Math.random() * 1.4)) return;
      const { f, me, d, ux, uy, dt } = c;
      // Round towards his back, and never through the front of him.
      const behind = (h.x - me.x) * f.dir < 0;
      if (!behind) h.spin = (h.y > me.y ? 1 : -1) * f.dir;
      const pull = Math.max(-1, Math.min(1, (d - 72) / 24));
      go(h, ux * pull - uy * 0.8 * h.spin, uy * pull + ux * 0.8 * h.spin, behind ? 56 : 88, dt);
      if (d < 120 && c.free() && (h.clock < 0 || (behind && busy(f) && h.clock < 0.8))) c.tell(h, 0.52, chance(0.24));
    },
    slip: (h, c) => set(h, "slip", 0.28, { aim: [-c.ux * 0.8 - c.uy * h.spin * 0.6, -c.uy * 0.8 + c.ux * h.spin * 0.6], v: 220, next: 0 }),
    stance: (h) =>
      h.mode === "tell"
        ? { ...DOG, low: 1, sit: 0.6, jaw: 0.7, run: 0, stretch: -0.7, rate: 14 }
        : h.mode === "leap"
          ? { ...DOG, low: 0, jaw: 1, run: 0, stretch: 1, rear: 0.35, rate: 24 }
          : h.mode === "pant"
            ? { ...DOG, low: 0.7, jaw: 0.5, run: 0.2 }
            : h.mode === "slip"
              ? { ...DOG, low: 0.1, rear: 0.5, stretch: 0.3, run: 0, rate: 22 }
              : DOG,
  },
  // Starved. In, out, and in again before he has his feet back.
  runner: {
    bits: "ice", weight: 0.7, name: "The hounds", hp: 1, size: 18, dodge: 0.45, ash: "#dff1ff",
    think(h, c) {
      const again = () =>
        h.twice ? set(h, "pant", 0.8, { twice: false }) : set(h, "tell", 0.24, { twice: true, fake: false });
      if (leap(h, c, { v: 340, sec: 0.3, then: again, lead: 0.2 }) || rests(h, c, () => 1 + Math.random())) return;
      const { d, ux, uy, dt } = c;
      const pull = Math.max(-1, Math.min(1, (d - 112) / 24));
      go(h, ux * pull - uy * h.spin, uy * pull + ux * h.spin, 118, dt);
      if (h.clock < 0 && d < 150 && c.free()) c.tell(h, 0.44);
    },
    slip: (h, c) => set(h, "slip", 0.3, { aim: [-c.ux, -c.uy], v: 280, next: 0 }),
    stance: (h) => KINDS.hound.stance(h),
  },
  // The one the others look at first.
  alpha: {
    bits: "ice", weight: 2.6, name: "The big one", hp: 14, size: 36, poise: true, dodge: 0.15, ash: "#bfe6ff",
    think(h, c) {
      const { f, t, d, ux, uy, dt } = c;
      const low = h.hp / h.full;
      // In, for a long time. Then out, and everything in front of him goes white.
      if (h.mode === "inhale") {
        if (h.clock > 0) return;
        t.on.sound("wind");
        return set(h, "exhale", 0.8, { struck: false });
      }
      if (h.mode === "exhale") {
        c.breathe(h);
        const [ax, ay] = h.aim;
        c.reach(h, (p) => {
          const [x, y] = [p.x - h.x, p.y - h.y];
          const along = x * ax + y * ay;
          return along > 0 && along < 124 && Math.abs(x * ay - y * ax) < 12 + along * 0.38;
        });
        if (h.clock < 0) set(h, "pant", 1.1);
        return;
      }
      if (h.mode === "howl") {
        if (h.clock > 0) return;
        for (const q of f.foes) if (q !== h) q.clock = Math.min(q.clock, 0.15);
        return set(h, "stalk", 0.9);
      }
      const again = () => {
        h.left = (h.left || 0) - 1;
        if (h.left > 0) set(h, "tell", 0.34, { fake: false });
        else set(h, "pant", low < 0.5 ? 1.25 : 0.95);
      };
      if (leap(h, c, { v: 335, sec: 0.42, then: again, lead: 0.16 }) || rests(h, c, () => 0.6 + Math.random() * 0.8)) return;
      const pull = Math.max(-1, Math.min(1, (d - 88) / 24));
      go(h, ux * pull - uy * 0.7 * h.spin, uy * pull + ux * 0.7 * h.spin, 64, dt);
      if (h.clock > 0) return;
      if (low < 0.6 && !h.called) {
        h.called = 1;
        t.on.sound("howl");
        c.summon(["hound", "runner"]);
        return set(h, "howl", 1);
      }
      if (low < 0.75 && d < 112 && f.time > (h.lungs ?? 0) && c.free()) {
        t.on.sound("low");
        return set(h, "inhale", 0.85, { lungs: f.time + 8, aim: [ux, uy], dir: ux > 0 ? 1 : -1 });
      }
      if (f.foes.length > 1 && chance(0.4)) return t.on.sound("howl"), set(h, "howl", 0.8);
      if (d < 130 && c.free()) {
        h.left = low < 0.6 ? 3 : 1;
        c.tell(h, 0.62, chance(0.22));
      }
    },
    slip: (h, c) => set(h, "slip", 0.26, { aim: [-c.ux, -c.uy], v: 200, next: 0.4 }),
    stance: (h) => (h.mode === "inhale" ? { ...DOG, low: -0.6, rear: 0.5, sit: 0.5, jaw: 0.35, run: 0, stretch: -0.5, rate: 6 } : h.mode === "exhale" ? { ...DOG, low: 0.55, jaw: 1.1, run: 0, stretch: 0.4, rate: 22 } : h.mode === "howl" ? { ...DOG, low: -0.9, rear: 0.7, jaw: 0.9, run: 0, rate: 8 } : KINDS.hound.stance(h)),
  },
};

export const spawn = (kind, x, y, i, more) => ({
  kind, x, y,
  hp: KINDS[kind].hp,
  full: KINDS[kind].hp,
  mode: "stalk",
  clock: 0.9 + i * 0.5,
  off: i * 1.7,
  spin: i % 2 ? 1 : -1,
  dir: 1,
  kx: 0,
  ky: 0,
  hit: 0,
  wary: 0,
  stride: i * 11,
  up: 1,
  ...more,
});

// All anybody can see of one that hasn't made up its mind yet.
const shapes = {};
export function shadowOf(way = 1) {
  if (shapes[way]) return shapes[way];
  const h = spawn("hound", 0, 0, 0, { dir: way });
  const { img, y: drop } = body(h, KINDS.hound.stance(h, 0), 0, { up: 1 });
  const c = canvas(img.width, img.height);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#070a14";
  g.fillRect(0, 0, c.width, c.height);
  return (shapes[way] = { img: c, drop });
}
// One of them as a picture.
export function picture(h, t, time) {
  const kind = KINDS[h.kind];
  // Nobody counts a dead one's bruises down any more, so its last one is by the clock.
  const sore = h.diedAt === undefined ? h.hit : 0.2 - (t.time - h.diedAt) * 1.6;
  const k = t.reduced ? 0 : Math.max(0, sore) / 0.2;
  const up = h.mode === "sink" ? h.clock / h.long : h.mode === "under" ? 0 : h.mode === "emerge" ? 1 - h.clock / h.long : h.come ? 1 : h.up;
  const shiver = h.mode === "tell" && !h.fake && !t.reduced ? Math.round(Math.sin(time * 50)) : 0;
  // How far gone it is, for one that's going.
  h.d = h.diedAt === undefined ? 0 : Math.max(0.001, Math.min(1, (t.time - h.diedAt) / ENDS[h.kind][0]));
  const drawn = body(h, h.d ? ENDS[h.kind][1] : h.mode === "ward" ? WARDS[h.kind].stance : kind.stance(h, time), time, {
    white: k > 0.5 ? 0.45 : 0,
    up: Math.max(0, Math.min(1, up)),
    lean: h.mode === "leap" || h.mode === "sweep" ? 1 : 0,
  });
  return {
    img: drawn.img,
    x: h.x + shiver + (k > 0 ? h.from * 5 * k : 0),
    y: drawn.y - (h.mode === "leap" && kind.size < 34 ? Math.sin((1 - Math.max(0, h.clock) / h.long) * Math.PI) * 9 : 0),
    z: h.y,
    shade: up > 0.2 ? kind.size : 0,
    shadeY: h.y,
    // Still in the dark: only as much of it as the moon has found.
    ...(h.come && { ghost: h.up < 0.32 ? Math.min(1, h.up * 8) : Math.min(1, 0.25 + (h.up - 0.32) * 1.4), shade: h.up > 0.6 ? kind.size : 0 }),
    ...(h.d && { shade: h.d < 0.6 ? kind.size : 0 }),
    ...(!h.d && kind.thin?.(h) && { ghost: (t.kit.sight ? 0.62 : 0.34) + Math.sin(time * 2 + h.off) * 0.08 }),
  };
}
// The rider, wherever he is: in a fight, coming out of the trees, or going down.
export function knight(r, t, mode, more) {
  const been = r.beenX ?? r.x;
  const gone = Math.hypot(r.x - been, r.y - (r.beenY ?? r.y));
  Object.assign(r, { kind: "rider", off: 0, stride: (r.stride || 0) + Math.min(9, gone), beenX: r.x, beenY: r.y });
  r.dir ??= t.me.x > r.x ? 1 : -1;
  const want = RIDER[mode] || RIDER.stalk;
  const k = t.reduced ? 0 : Math.max(0, r.hit || 0) / 0.22;
  const { img, y } = body(r, mode === "stalk" && gone < 0.05 ? { ...want, walk: 0 } : want, t.time, { white: k > 0.6 ? 0.26 : 0 });
  // The tip of the sword is on the ground, and the ground hears it.
  const shake = mode === "wind" && !t.reduced ? Math.round(Math.sin(t.time * 46) * 0.7) : 0;
  return { img, x: r.x + shake, y, z: r.y, shade: 34, shadeY: r.y, ...more };
}
// Still there for a moment, after.
export const going = (h, t) => t.time - h.diedAt < ENDS[h.kind][0];
// Where a blow goes through each of them: [bend, crouch, and whatever is loose].
export const JOLT = {
  crawler: { twist: 14, flat: 9 },
  clerk: { bend: 260, tilt: -16, crouch: 40 },
  screen: { bend: 60, crouch: 50 },
  ghost: { bend: 150, open: 9 },
  hands: {},
  difference: { bend: 40, tilt: 9 },
  hound: { low: 13, sit: 12, stretch: -9 },
  runner: { low: 16, sit: 14, stretch: -12 },
  rider: { bend: 90, tilt: -9, nod: 7 },
  // Only his head turns, and then it comes back.
  alpha: { low: 5, jaw: 7 },
};
// What the ground shows before something lands on it.
export function warning(h, { loop, dot }, time) {
  const cold = KINDS[h.kind].ash === "#bfe6ff" || h.kind === "runner";
  const hot = cold ? "#bfe6ff" : "#ff8a5c";
  const [x, y] = [h.x, h.y];
  if (h.mode === "tell" && !h.fake) {
    const top = { clerk: 98, difference: 134, screen: 92, ghost: 94, alpha: 58 }[h.kind] || 44;
    for (let i = 0; i < 7; i++) if (i !== 5) dot(x, y - top + i * 2, 3, "#ffe3a6", 1);
  }
  if (h.mode === "tell" && /clerk|difference/.test(h.kind)) {
    const reach = h.kind === "clerk" ? 76 : 96;
    for (let a = -1.45; a <= 1.45; a += 0.09) dot(x + Math.cos(a) * reach * h.dir, y + (Math.sin(a) * reach) / 1.5, 2, hot, h.fake ? 0.2 : 0.75);
  }
  if (h.mode === "inhale" && h.aim)
    for (let i = 2; i < 13; i++)
      for (const s of [-1, 1]) {
        const w = 12 + i * 10 * 0.38;
        dot(x + h.aim[0] * i * 10 - h.aim[1] * w * s, y + h.aim[1] * i * 10 + h.aim[0] * w * s, 3, hot, 0.7);
      }
  if (h.kind === "screen" && (h.mode === "tell" || h.mode === "slam")) {
    loop(x + h.dir * 32, y, 48, hot, 0.75);
    loop(x + h.dir * 32, y, 48 * (1 - Math.max(0, h.clock) / h.long), hot, 0.4);
  }
  if ((h.mode === "wind" || h.mode === "cast") && h.aim)
    for (let i = 2; i < 24; i++) dot(x + h.aim[0] * i * 8, y + h.aim[1] * i * 8, 3, hot, h.fake ? 0.22 : 0.65);
  if (h.kind === "hands" && h.mode === "sprout") {
    loop(x, y, 22, hot, 0.8);
    loop(x, y, 22 * (1 - Math.max(0, h.clock) / h.long), hot, 0.4);
  }
  if (h.mode === "under" || h.mode === "sink") {
    const set = h.mode === "under" && h.clock < 0.42;
    loop(x, y, set ? 38 : 15 + Math.sin(time * 18) * 3, set ? hot : "#5a4650", set ? 0.85 : 0.6);
    for (let i = 0; i < 5; i++) dot(x + Math.sin(time * 11 + i * 2) * 13, y - Math.abs(Math.sin(time * 9 + i)) * 7, 3, "#5a4650", 0.8);
  }
}
