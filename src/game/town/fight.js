// A fight for two. Sebas dodges, blocks and makes openings, Ciri uses them.
// The forest runs whole bouts of it; the grave only borrows Ciri.
import { turned } from "./brush.js";
import {
  age,
  crack,
  creature,
  drawImpacts,
  dust,
  impact,
  LANDS,
  METAL,
  puppet,
  ROLL,
  STRIKE,
  SWING,
} from "./puppet.js";

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// On the ground, up and down is shorter than it looks.
const floor = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.5);
const turnTo = (a, b) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  return Math.abs(dx) > Math.abs(dy)
    ? dx > 0
      ? "right"
      : "left"
    : dy > 0
      ? "down"
      : "up";
};

// ---------------------------------------------------------- Ciri, on her feet
export const partner = (x, y, every = 1.5) => ({
  x,
  y,
  face: "right",
  step: 0,
  swing: 0,
  cool: 0.8,
  every,
  trail: [],
});
// She walks up to one of them, cuts, and steps away. If it's far she runs so
// fast that it leaves a green line, but she always crosses the ground.
export function assist(c, prey, t, dt, hit) {
  c.cool = Math.max(0, c.cool - dt);
  c.trail = c.trail.filter((g) => (g.age += dt) < 0.4);
  if (c.swing > 0) {
    c.swing = Math.max(0, c.swing - dt);
    if (!c.landed && c.swing < 0.2) {
      c.landed = true;
      if (prey && dist(c, prey) < 50) hit(prey);
    }
    return;
  }
  const goal = prey
    ? { x: prey.x + (c.x < prey.x ? -25 : 25), y: prey.y + 2 }
    : { x: t.me.x + (c.x < t.me.x ? -44 : 44), y: t.me.y - 6 };
  const d = dist(c, goal);
  if (d < 6) c.dash = 0;
  if (d > 130 && !c.dash && !c.cool) {
    c.dash = 0.5;
    t.on.sound("blink");
  }
  c.dash = Math.max(0, (c.dash || 0) - dt);
  if (d > 5) {
    const v = Math.min(d, (c.dash ? 430 : 124) * dt);
    if (c.dash) c.trail.push({ x: c.x, y: c.y, age: 0 });
    c.x += ((goal.x - c.x) / d) * v;
    c.y += ((goal.y - c.y) / d) * v;
    c.step += v;
    c.face = turnTo(c, goal);
  } else {
    c.step = 0;
    c.face = turnTo(c, prey || t.me);
  }
  if (prey && d < 14 && !c.cool) {
    c.step = 0;
    c.face = turnTo(c, prey);
    c.swing = SWING;
    c.combo = ((c.combo ?? -1) + 1) % 3;
    c.landed = false;
    c.cool = c.every;
    t.on.sound("swing");
  }
}
export function drawPartner(c, t, { metal = METAL.silver, foe, act } = {}) {
  const sheet = t.guest("ciri");
  if (foe && !(c.swing > 0)) c.way = foe.x >= c.x ? 1 : -1;
  else if (!foe && c.step) c.way = c.face === "left" ? -1 : c.face === "right" ? 1 : c.way;
  const dir = c.way || 1;
  const list = c.trail.map((g) => ({
    img: sheet[dir > 0 ? "right" : "left"][1],
    x: g.x,
    y: g.y,
    z: g.y - 1,
    ghost: 0.45 - g.age,
  }));
  if (c.down > 0 || c.pin > 0)
    list.push({
      img: sheet.look(c.pin > 0 ? "scared" : "tired", false, false, true),
      x: c.x,
      y: c.y + 1,
      z: c.y,
      shade: 18,
    });
  else
    list.push(
      puppet(
        c,
        act ||
          (c.swing > 0
            ? { kind: "cut", k: 1 - c.swing / SWING, n: c.combo || 0 }
            : { kind: "idle" }),
        {
          sheet,
          dir,
          step: t.gait(c, 42),
          metal,
          time: t.time + 1,
          still: t.reduced,
        },
      ),
    );
  return list;
}

// ------------------------------------------------------------------- the bout
const MEAL = ["sate", "bread", "fishmeal"];
export const meals = (vars) =>
  MEAL.reduce((n, id) => n + (Number(vars[id]) || 0), 0);
const CALLS = ["Together!", "Left side’s mine!", "NOW, Sebas!"];
const HOWLS = { duel: [], last: [3], pack: [3, 4, 1] };
export const NAMES = {
  duel: "The rider",
  last: "The rider",
  pack: "The hounds",
};

export function bout({ at: [cx, cy], win, lose, thrown }) {
  const keep = (p) => {
    const k = Math.hypot((p.x - cx) / 1.6, p.y - cy);
    if (k > 98) {
      p.x = cx + ((p.x - cx) * 98) / k;
      p.y = cy + ((p.y - cy) * 98) / k;
    }
  };
  const hounds = (f, t, n, strong) => {
    t.on.sound("howl");
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + f.wave * 1.3 + 0.4;
      f.foes.push({
        x: cx + Math.cos(a) * 176,
        y: cy + Math.sin(a) * 100,
        hp: strong ? 6 : f.wave ? 2 : 1,
        big: strong,
        mode: "stalk",
        clock: 1.2 + i * 0.7,
        off: i * 1.7,
        spin: i % 2 ? 1 : -1,
        dir: 1,
        kx: 0,
        ky: 0,
      });
    }
  };
  const start = (t, kind, fails = 0) => {
    // Whatever he was thinking, he stops.
    t.musing = [];
    const more = (t.vars.fed ? 1 : 0) + Math.min(2, fails);
    const f = {
      kind,
      fails,
      hp: 5 + more,
      full: 5 + more,
      steady: Boolean(t.vars.steady),
      meter: 0,
      swing: 0,
      combo: 0,
      heavy: 0,
      roll: 0,
      slow: 0,
      dir: 1,
      fx: [],
      rest: 0,
      hurt: 0,
      foes: [],
      rings: [],
      wave: 0,
      time: 0,
      stop: 0,
      stick: kind === "duel",
      ciri: kind === "pack" ? null : partner(cx - 60, cy + 30, kind === "duel" ? 2 : 1.7),
      boss:
        kind === "pack"
          ? null
          : { x: cx + 90, y: cy - 30, hp: 12, full: 12, mode: "stalk", clock: 1.6, face: -1 },
    };
    t.stop();
    t.hush();
    t.keys.clear();
    if (HOWLS[kind].length) hounds(f, t, HOWLS[kind][0]);
    t.on.sound("horn");
    if (f.steady) t.think("Breathe. Hands on something real. Theresa was right about that.");
    return f;
  };
  const wound = (f, t, from) => {
    if (f.roll > 0 && !f.close && !f.over) {
      // Close enough to feel it go past. Time is kind about that, for a moment.
      f.close = true;
      f.slow = t.reduced ? 0 : 0.42;
      f.meter = Math.min(100, f.meter + 12);
      t.on.sound("whoosh");
      return;
    }
    if (f.hurt > 0 || f.roll > 0 || f.duo) return;
    const { me } = t;
    f.hurt = 1.15;
    f.heavy = f.swing = 0;
    jolt(f, t, 0.09, 4);
    impact(f.fx, me.x, me.y - 30, 0.9, "#ff9d86");
    f.dir = from.x > me.x ? 1 : -1;
    const d = dist(from, me) || 1;
    f.push = [((me.x - from.x) / d) * 210, ((me.y - from.y) / d) * 210];
    if (f.steady) {
      f.steady = false;
      t.on.sound("clang");
      return t.think("That should have landed. It didn’t. I’m all right.");
    }
    f.hp--;
    t.on.sound("hurt");
    if (f.hp === 1 && f.ciri)
      t.speak(f.ciri, "Get back! Behind me! Eat something!", "scared");
    if (f.hp > 0) return;
    f.over = true;
    f.fell = 0;
    jolt(f, t, 0.2, 6);
    dust(f.fx, me.x, me.y, 9);
    t.on.sound("land");
    t.on.sound("lose");
    t.dare?.(-1);
    lose(t, f);
  };
  // The blink in which everything stands still, and the ground feels it.
  const jolt = (f, t, stop, shake) => {
    if (t.reduced) return;
    f.stop = Math.max(f.stop, stop);
    t.quake(shake);
  };
  // Only iron, and only while he is off balance.
  const cut = (f, t, n) => {
    const { boss: r } = f;
    r.hp -= n;
    Object.assign(r, { shake: 0.4, hit: 0.22, from: r.x > (f.ciri?.x ?? cx) ? 1 : -1 });
    impact(f.fx, r.x, r.y - 42, 0.8 + n * 0.25, "#dff1ff");
    t.on.sound("slash");
    jolt(f, t, 0.05 + n * 0.02, 2 + n);
  };
  const stagger = (f, t, sec) => {
    Object.assign(f.boss, { mode: "reel", clock: sec, shake: 0.3 });
    f.boss.aim = null;
  };
  const gain = (f, n) => (f.meter = Math.min(100, f.meter + n));

  const ride = (f, t, dt) => {
    const r = f.boss;
    const { me } = t;
    const c = f.ciri;
    r.shake = Math.max(0, (r.shake || 0) - dt);
    r.clock -= dt;
    // With hounds about he keeps to the far side, and Ciri keeps him there.
    if (f.foes.length && f.kind === "last") {
      r.x += (cx + 104 - r.x) * dt * 1.6;
      r.y += (cy - 44 - r.y) * dt * 1.6;
      r.mode = "stalk";
      r.clock = 1;
      return;
    }
    const prey = r.prey === "ciri" && !(c.down > 0) ? c : me;
    const d = dist(r, prey) || 1;
    if (r.mode === "stalk") {
      const v = (d > 60 ? 46 : 20) * dt;
      r.x += ((prey.x - r.x) / d) * v;
      r.y += ((prey.y - r.y) / d) * v;
      r.face = prey.x > r.x ? 1 : -1;
      if (r.clock > 0) return;
      const low = r.hp / r.full;
      const pins = f.kind === "last" && ((low < 0.7 && !r.pins) || (low < 0.3 && r.pins === 1));
      if (pins) {
        r.pins = (r.pins || 0) + 1;
        r.prey = "ciri";
        r.pinning = true;
      }
      const slow = f.fails ? 1.2 : 1;
      if (!pins && low < 0.65 && Math.random() < 0.34) {
        r.mode = "frost";
        r.clock = 0.95 * slow;
      } else if (!pins && floor(r, me) < 66 && Math.random() < 0.75) {
        r.mode = "raise";
        r.clock = 0.7 * slow;
      } else {
        const q = r.prey === "ciri" && !(c.down > 0) ? c : me;
        const k = dist(r, q) || 1;
        r.aim = [(q.x - r.x) / k, (q.y - r.y) / k];
        r.mode = "wind";
        r.clock = 0.78 * slow;
      }
      t.on.sound("low");
    } else if (r.mode === "wind") {
      if (r.clock <= 0) {
        r.mode = "dash";
        r.clock = 0.5;
        t.on.sound("gallop");
      }
    } else if (r.mode === "dash") {
      r.x += r.aim[0] * 370 * dt;
      r.y += r.aim[1] * 370 * dt;
      const swung = f.swing > 0.16 && dist(r, me) < 40;
      if (swung && !f.stick) {
        // Met on the edge of the sword, at the right moment.
        stagger(f, t, 1.9);
        f.parried = true;
        gain(f, 28);
        jolt(f, t, 0.14, 5);
        f.slow = t.reduced ? 0 : 0.35;
        t.on.sound("clang");
        impact(f.fx, (r.x + me.x) / 2, r.y - 34, 1.6);
        if (c) t.speak(c, ["You TURNED him!", "Like that! Again like that!"][(f.time | 0) % 2], "excited");
        return keep(r);
      }
      if (dist(r, me) < 22) wound(f, t, r);
      if (r.pinning && dist(r, c) < 26) {
        r.pinning = false;
        r.mode = "pin";
        r.clock = 4.6;
        c.pin = 4.6;
        Object.assign(c, { x: r.x - 20, y: r.y + 8 });
        t.speak(c, "Sebas! A little HELP!", "scared");
        t.on.sound("clang");
      } else if (r.clock <= 0) {
        r.mode = "rest";
        r.pinning = false;
        r.clock = f.kind === "duel" ? 1 : 1.45;
        r.prey = Math.random() < (f.kind === "duel" ? 0.35 : 0.25) ? "ciri" : "me";
        t.on.sound("land");
      }
    } else if (r.mode === "raise") {
      if (r.clock <= 0) {
        t.on.sound("thud");
        crack(f.fx, r.x, r.y);
        dust(f.fx, r.x, r.y, 10);
        if (!t.reduced) t.quake(4);
        if (floor(r, me) < 68) wound(f, t, r);
        r.mode = "rest";
        r.clock = 1.25;
      }
    } else if (r.mode === "frost") {
      if (r.clock <= 0) {
        f.rings.push({ x: r.x, y: r.y, r: 12 });
        t.on.sound("static");
        r.mode = "rest";
        r.clock = 1.5;
      }
    } else if (r.mode === "pin") {
      c.pin = Math.max(0, r.clock);
      if (r.clock <= 0) {
        c.pin = 0;
        c.down = 7;
        r.mode = "rest";
        r.clock = 0.8;
        r.prey = "me";
        t.speak(c, "I’m all right! I’m... give me a moment!", "tired");
      }
    } else if (r.clock <= 0) {
      r.mode = "stalk";
      r.clock = (f.kind === "duel" ? 0.5 : 0.75) + Math.random() * 0.7;
      f.parried = false;
    }
    keep(r);
  };
  const hunt = (f, t, dt) => {
    const { me } = t;
    let biting = f.foes.filter((h) => h.mode === "tell" || h.mode === "leap").length;
    for (const h of f.foes) {
      h.clock -= dt;
      h.x += h.kx * dt;
      h.y += h.ky * dt;
      h.kx *= 1 - Math.min(1, dt * 7);
      h.ky *= 1 - Math.min(1, dt * 7);
      const d = dist(h, me) || 1;
      const [ux, uy] = [(me.x - h.x) / d, (me.y - h.y) / d];
      if (h.mode !== "leap") h.dir = me.x > h.x ? 1 : -1;
      if (h.mode === "stalk") {
        // Round and round, closing in, and never more than two at a time.
        const want = h.big ? 84 : 70;
        const v = h.big ? 62 : 74;
        const pull = Math.max(-1, Math.min(1, (d - want) / 24));
        h.x += (ux * pull - uy * 0.8 * h.spin) * v * dt;
        h.y += (uy * pull + ux * 0.8 * h.spin) * v * dt;
        if (h.clock < 0 && d < 120 && biting < 2) {
          h.mode = "tell";
          h.clock = h.big ? 0.62 : 0.52;
          biting++;
          t.on.sound("low");
        }
      } else if (h.mode === "tell") {
        if (h.clock < 0) {
          h.mode = "leap";
          h.clock = 0.42;
          h.aim = [ux, uy];
          t.on.sound("swing");
        }
      } else if (h.mode === "leap") {
        const v = h.big ? 330 : 290;
        h.x += h.aim[0] * v * dt;
        h.y += h.aim[1] * v * dt;
        if (d < 17) wound(f, t, h);
        if (h.clock < 0) {
          h.mode = "pant";
          h.clock = h.big ? 0.7 : 0.95;
        }
      } else if (h.clock < 0) {
        h.mode = "stalk";
        h.clock = 0.8 + Math.random() * 1.6;
        h.spin *= Math.random() < 0.4 ? -1 : 1;
      }
      keep(h);
    }
  };
  const bite = (f, t, h, n, from) => {
    h.hp -= n;
    const d = dist(h, from) || 1;
    const force = 230 + n * 70;
    h.kx = ((h.x - from.x) / d) * force;
    h.ky = ((h.y - from.y) / d) * force * 0.7;
    Object.assign(h, { mode: "pant", clock: 0.6, hit: 0.2, from: Math.sign(h.kx) || 1 });
    impact(f.fx, h.x, h.y - 14, 0.6 + n * 0.25, "#bfe6ff");
    t.on.sound(n > 1 ? "thud" : "slash");
    jolt(f, t, 0.03 + n * 0.025, 1 + n);
    if (h.hp > 0) return;
    // It comes apart into cold air.
    f.foes = f.foes.filter((q) => q !== h);
    t.burst(h.x, h.y - 12, "#bfe6ff");
    dust(f.fx, h.x, h.y, 6);
  };
  const near = (list, p) => [...list].sort((a, b) => dist(a, p) - dist(b, p))[0];

  const tick = (t, f, dt) => {
    f.fx = age(f.fx, dt);
    if (f.over) return void (f.fell !== undefined && (f.fell += dt));
    const { me } = t;
    if (f.stop > 0) return void (f.stop -= dt);
    if (f.slow > 0) {
      f.slow -= dt;
      dt *= 0.35;
    }
    for (const q of [...f.foes, f.boss]) if (q) q.hit = Math.max(0, (q.hit || 0) - dt);
    f.time += dt;
    f.swing = Math.max(0, f.swing - dt);
    f.rest = Math.max(0, f.rest - dt);
    f.hurt = Math.max(0, f.hurt - dt);
    const shove = (vx, vy) => {
      if (!t.blocked(me.x + vx * dt, me.y, false)) me.x += vx * dt;
      if (!t.blocked(me.x, me.y + vy * dt, false)) me.y += vy * dt;
    };
    if (f.roll > 0) {
      f.roll = Math.max(0, f.roll - dt);
      // Fast off the mark, slow into the crouch.
      const v = 130 + 220 * (f.roll / ROLL);
      shove(f.way[0] * v, f.way[1] * v);
      if (!f.roll) dust(f.fx, me.x, me.y, 4);
    }
    const foe = near([...f.foes, ...(f.boss ? [f.boss] : [])], me);
    if (!(f.swing > 0) && !(f.heavy > 0) && !(f.roll > 0) && !(f.hurt > 0.85)) {
      if (foe && dist(foe, me) < 110) f.dir = foe.x >= me.x ? 1 : -1;
      else if (me.moving && /left|right/.test(me.face)) f.dir = me.face === "left" ? -1 : 1;
    }
    if (f.push) {
      shove(...f.push);
      f.push = f.push.map((v) => v * (1 - Math.min(1, dt * 9)));
      if (Math.hypot(...f.push) < 12) f.push = null;
    }
    keep(me);
    const c = f.ciri;
    // The two of them at once: a line from the left and a line from the right.
    if (f.duo) {
      const q = f.boss && !f.foes.length ? f.boss : { x: cx, y: cy };
      f.duo.at += dt;
      const k = Math.min(1, dt * 9);
      const flip = f.duo.at > 0.55 ? -1 : 1;
      me.x += (q.x - 34 * flip - me.x) * k;
      me.y += (q.y + 4 - me.y) * k;
      c.trail.push({ x: c.x, y: c.y, age: 0 });
      c.trail = c.trail.filter((g) => (g.age += dt) < 0.4);
      c.x += (q.x + 34 * flip - c.x) * k;
      c.y += (q.y + 2 - c.y) * k;
      me.face = turnTo(me, q);
      c.face = turnTo(c, q);
      for (const [i, when] of [0.28, 0.75].entries())
        if (f.duo.at > when && f.duo.hits === i) {
          f.duo.hits++;
          f.swing = c.swing = SWING;
          f.combo = c.combo = i * 2;
          f.dir = c.x > me.x ? 1 : -1;
          f.struck = new Set(f.foes);
          t.on.sound("swing");
          if (f.foes.length) for (const h of [...f.foes]) bite(f, t, h, 2, q);
          else if (f.boss) cut(f, t, 2);
        }
      c.swing = Math.max(0, c.swing - dt);
      if (f.duo.at > 1.2) {
        f.duo = null;
        f.hurt = 0.6;
        if (f.boss) stagger(f, t, 0.9);
      }
    } else {
      // In front of him, or so close that front doesn't matter.
      const hits = (q, reach) =>
        dist(q, me) < reach && (q.x - me.x) * f.dir > -16;
      if (f.heavy > 0) {
        const was = f.heavy;
        f.heavy = Math.max(0, f.heavy - dt);
        const at = STRIKE * (1 - LANDS);
        if (was > at && f.heavy <= at) {
          const [x, y] = [me.x + f.dir * 38, me.y];
          crack(f.fx, x, y);
          dust(f.fx, x, y, 12);
          t.on.sound("thud");
          jolt(f, t, 0.12, 7);
          shove(f.dir * 300, 0);
          for (const h of [...f.foes])
            if (hits(h, 72)) {
              bite(f, t, h, 3, me);
              gain(f, 16);
            }
          const r = f.boss;
          if (r && hits(r, 74)) {
            t.on.sound("clang");
            impact(f.fx, r.x - f.dir * 8, r.y - 36, 1.9);
            Object.assign(r, { hit: 0.25, from: f.dir });
            if (r.mode === "pin") {
              c.pin = 0;
              t.speak(c, "I owe you a swan!", "laughing");
            }
            if (/rest|pin|raise|reel/.test(r.mode)) {
              // Iron remembers being hit by all of somebody at once.
              stagger(f, t, 2.1);
              f.parried = true;
              gain(f, 30);
            } else gain(f, 6);
          }
        }
      }
      if (f.swing > 0.1 && f.swing < 0.26) {
        for (const h of [...f.foes])
          if (!f.struck.has(h) && hits(h, 50)) {
            f.struck.add(h);
            // The third one in a row has his weight in it.
            bite(f, t, h, f.bare ? 0.5 : f.combo === 2 ? 2 : 1, me);
            gain(f, 12);
          }
        const r = f.boss;
        if (r && !f.struck.has(r) && hits(r, 54) && r.mode !== "dash") {
          f.struck.add(r);
          t.on.sound(f.bare ? "punch" : "clang");
          impact(f.fx, r.x - f.dir * 10, r.y - 36, f.bare ? 0.6 : 1);
          Object.assign(r, { hit: 0.15, from: f.dir });
          jolt(f, t, 0.05, 2);
          if (f.bare) {
            if (!f.ow) t.think("Ow. That’s armour. I have punched a cupboard.");
            f.ow = true;
          } else if (f.stick) {
            f.stick = false;
            f.bare = true;
            t.think("It broke. It was a stick. I don’t know what I expected.");
          } else if (r.mode === "pin") {
            c.pin = 0;
            stagger(f, t, 1.7);
            f.parried = true;
            gain(f, 30);
            t.speak(c, "I owe you a swan!", "laughing");
          } else if (r.mode === "rest") {
            stagger(f, t, 1.35);
            gain(f, 16);
          } else gain(f, 3);
        }
      }
      if (c) {
        c.down = Math.max(0, (c.down || 0) - dt);
        c.trail = c.trail.filter((g) => (g.age += dt) < 0.4);
        if (!(c.pin > 0) && !c.down) {
          const r = f.boss;
          const prey =
            f.foes.length > 0
              ? near(f.foes, c)
              : r && (r.mode === "reel" || f.kind === "duel") && r.mode !== "dash"
                ? r
                : null;
          assist(c, prey, t, dt, (q) => {
            if (q !== r) {
              bite(f, t, q, 1, c);
              return gain(f, 5);
            }
            if (f.kind === "duel") {
              t.on.sound("clang");
              impact(f.fx, r.x, r.y - 40, 1);
              const n = (f.said = (f.said || 0) + 1);
              if (n === 1)
                t.speak(c, "It just slides off! Stay BEHIND me!", "scared");
              if (n === 3)
                t.speak(c, "Wrong sword. I brought the wrong sword.", "angry");
              return;
            }
            cut(f, t, f.parried ? 2 : 1);
          });
          if (r?.mode === "reel" && c.cool > 0.5) c.cool = 0.12;
          keep(c);
        }
      }
      hunt(f, t, dt);
      if (f.boss && !f.over) ride(f, t, dt);
    }
    for (const q of f.rings) {
      q.r += 118 * dt;
      if (Math.abs(floor(q, me) - q.r) < 8) wound(f, t, q);
    }
    f.rings = f.rings.filter((q) => q.r < 190);
    if (f.over) return;
    if (!f.foes.length && f.wave < HOWLS[f.kind].length) {
      f.wave++;
      if (f.wave < HOWLS[f.kind].length) {
        t.think(
          f.wave === 2
            ? "One left. Oh. That one’s the size of the sofa."
            : "Four. They’ve told their friends.",
        );
        hounds(f, t, HOWLS[f.kind][f.wave], f.wave === 2);
      } else if (f.boss) {
        f.hp = Math.min(f.full, f.hp + 1);
        t.speak(c, "Now him! He swings, he’s slow. THEN you hit him!", "excited");
      } else {
        f.over = true;
        return win(t, f);
      }
    }
    // Twice, when it gets bad for him, he whistles.
    const r = f.boss;
    if (r && f.kind === "last") {
      const calls = r.hp < 8 ? (r.hp < 4 ? 2 : 1) : 0;
      if (calls > (r.called || 0) && r.hp > 0 && !f.duo) {
        r.called = calls;
        hounds(f, t, 2);
        t.speak(c, "Two more! Together, quick!", "worried");
      }
      if (r.hp <= 0) {
        f.over = true;
        return win(t, f);
      }
    }
    if (f.kind === "duel" && f.time > 26) {
      f.over = true;
      thrown(t, f);
    }
  };

  // Everything a button can do.
  const swing = (t, f) => {
    if (f.over || f.swing > 0.05 || f.roll > 0 || f.rest > 0 || f.duo || f.heavy > 0) return;
    aim(t, f, 70);
    // Down, up, and then the point, if he keeps going.
    f.combo = f.time - (f.last ?? -9) < 0.62 ? (f.combo + 1) % 3 : 0;
    f.last = f.time;
    f.swing = SWING;
    f.struck = new Set();
    f.rest = (t.vars.awake ? 0.34 : 0.38) + (f.combo === 2 ? 0.16 : 0);
    t.on.sound("swing");
  };
  // A thumb on glass can't aim, so he turns to whoever is close.
  const aim = (t, f, reach) => {
    const q = near([...f.foes, ...(f.boss ? [f.boss] : [])], t.me);
    if (q && dist(q, t.me) < reach) f.dir = q.x >= t.me.x ? 1 : -1;
  };
  const duck = (t, f, kind) => {
    if (f.over || f.duo) return;
    const { me } = t;
    if (kind === "strike") {
      if (f.heavy > 0 || f.roll > 0 || f.rest > 0 || f.bare) return;
      aim(t, f, 100);
      t.stop();
      f.swing = 0;
      f.heavy = STRIKE;
      f.rest = STRIKE + 0.12;
      t.on.sound("charge");
      return;
    }
    if (kind === "roll") {
      if (f.roll > 0 || f.tired > f.time) return;
      let dx = 0;
      let dy = 0;
      for (const k of t.keys)
        if (/Left|KeyA/.test(k)) dx--;
        else if (/Right|KeyD/.test(k)) dx++;
        else if (/Up|KeyW/.test(k)) dy--;
        else if (/Down|KeyS/.test(k)) dy++;
      if (!dx && !dy && t.path?.length)
        [dx, dy] = [t.path[0].x - me.x, t.path[0].y - me.y];
      // Standing still, he jumps away from the nearest teeth, sideways.
      if (!dx && !dy) {
        const q = near([...f.foes, ...(f.boss ? [f.boss] : [])], me);
        const a = q?.aim || (q ? [me.x - q.x, me.y - q.y] : [f.dir, 0]);
        [dx, dy] = q?.aim ? [-a[1], a[0]] : a;
        const out = { x: me.x + dx * 40, y: me.y + dy * 40 };
        if (q?.aim && dist(out, { x: cx, y: cy }) > dist(me, { x: cx, y: cy }))
          [dx, dy] = [-dx, -dy];
      }
      const d = Math.hypot(dx, dy) || 1;
      f.way = [dx / d, dy / d];
      f.roll = ROLL;
      // A blow he has only thought about can still be called off.
      f.heavy = f.swing = 0;
      f.rest = Math.min(f.rest, 0.1);
      f.close = false;
      if (Math.abs(dx) > 0.2) f.dir = dx > 0 ? 1 : -1;
      dust(f.fx, me.x, me.y, 5);
      f.tired = f.time + (t.vars.awake ? 0.55 : 0.7);
      t.stop();
      t.on.sound("tumble");
    } else if (kind === "call" && f.ciri) {
      if (f.meter < 100 || f.kind === "duel") {
        if ((f.asked || 0) > f.time) return;
        f.asked = f.time + 3;
        return void t.speak(f.ciri, "Not yet! Tire him out first!", "worried");
      }
      f.meter = 0;
      f.ciri.pin = f.ciri.down = 0;
      f.duo = { at: 0, hits: 0 };
      t.speak(f.ciri, CALLS[(f.time | 0) % 3], "excited");
      t.on.sound("light");
    } else if (kind === "eat" && f.hp < f.full) {
      const id = MEAL.find((k) => Number(t.vars[k]) > 0);
      if (!id) return;
      t.give(id, -1);
      f.hp = Math.min(f.full, f.hp + 2);
      f.rest = 0.7;
      t.on.sound("bite");
      t.think("Still warm. Nobody tells you how much of courage is lunch.");
    }
  };
  const show = (t, f) =>
    t.vitals(
      f && !f.gone
        ? {
            hp: f.hp,
            full: f.full,
            steady: f.steady,
            meter: f.ciri && f.kind === "last" ? Math.round(f.meter) : null,
            foe: NAMES[f.kind],
            bare: Boolean(f.bare),
            left: f.boss
              ? f.kind === "duel"
                ? 1
                : Math.max(0, f.boss.hp / f.boss.full)
              : f.foes.reduce((n, h) => n + h.hp, 0) / 6 || 0,
            food: meals(t.vars),
          }
        : null,
    );

  // --------------------------------------------------------------- the picture
  const self = (f, t) => {
    const { me } = t;
    if (f.fell > 0.16)
      return {
        img: (me.flat ||= turned(me.sheet.right[0])),
        x: me.x,
        y: me.y + 6,
        z: me.y,
        shade: 44,
      };
    const act = f.won
      ? { kind: "cheer" }
      : f.fell !== undefined
        ? { kind: "hurt", k: 0 }
        : f.roll > 0
          ? { kind: "roll", k: 1 - f.roll / ROLL }
          : f.hurt > 0.8
            ? { kind: "hurt", k: (1.15 - f.hurt) / 0.35 }
            : f.heavy > 0
              ? { kind: "strike", k: 1 - f.heavy / STRIKE }
              : f.swing > 0
                ? { kind: f.bare ? "punch" : "cut", k: 1 - f.swing / SWING, n: f.combo }
                : { kind: "idle", n: f.hp <= 2 ? 1 : 0 };
    const duel = f.kind === "duel";
    return puppet(me, act, {
      sheet: me.sheet,
      dir: f.dir,
      step: t.gait(me, 46),
      metal: duel ? (f.stick ? METAL.stick : null) : METAL.silver,
      long: duel ? 24 : 30,
      time: t.time,
      white: f.hurt > 1.05 && !t.reduced ? 0.55 : 0,
      still: t.reduced,
    });
  };
  const actors = (f, time, t, art) => {
    const list = [];
    for (const h of f.foes) {
      const run = h.mode === "leap" ? 14 : h.mode === "tell" ? 0 : 7;
      const img = (h.dir > 0 ? art.hound : art.houndLeft)[Math.floor(time * run + h.off) % 2];
      const k = t.reduced ? 0 : h.hit / 0.2 || 0;
      // Ears back and down before the jump, long and thin during it.
      const o =
        k > 0
          ? { lean: h.from * 9 * k, squash: 5 * k, white: k > 0.5 ? 0.7 : 0 }
          : h.mode === "tell"
            ? { lean: -h.dir * 7, squash: 6 }
            : h.mode === "leap"
              ? { lean: h.dir * 9, squash: -3 }
              : h.mode === "pant"
                ? { squash: 2 + Math.sin(time * 14) }
                : {};
      list.push({
        img: creature(h, img, o),
        x: h.x + (h.mode === "tell" && !t.reduced ? Math.round(Math.sin(time * 50)) : 0),
        y: h.y + (h.mode === "leap" ? -8 : 0),
        z: h.y,
        shade: 22,
        shadeY: h.y,
        size: h.big ? 1.5 : 1,
      });
    }
    const r = f.boss;
    if (r && !r.gone) {
      const k = t.reduced ? 0 : r.hit / 0.22 || 0;
      const to = r.aim ? Math.sign(r.aim[0]) || 1 : r.face || 1;
      const o =
        k > 0
          ? { lean: (r.from || 1) * 12 * k, squash: 4 * k, white: k > 0.6 ? 0.6 : 0 }
          : r.mode === "wind"
            ? { lean: -to * 9, squash: 6 }
            : r.mode === "dash"
              ? { lean: to * 15, squash: 5 }
              : r.mode === "raise" || r.mode === "frost"
                ? { lean: -to * 6, squash: -3 }
                : r.mode === "reel"
                  ? { lean: Math.sin(time * 6) * 7, squash: 8 }
                  : r.mode === "rest"
                    ? { lean: to * 5, squash: 6 + Math.sin(time * 6) }
                    : {};
      list.push({
        img: creature(
          r,
          art.rider[/wind|dash|raise|pin|frost/.test(r.mode) ? 2 : Math.floor(time * 2) % 2],
          t.reduced ? {} : o,
        ),
        x: r.x,
        y: r.y,
        z: r.y,
        shade: 34,
      });
    }
    if (f.ciri && !f.ciri.gone)
      list.push(
        ...drawPartner(f.ciri, t, {
          metal: f.kind === "duel" ? METAL.silver : METAL.iron,
          foe: near([...f.foes, ...(r ? [r] : [])], f.ciri),
          act: f.won ? { kind: "cheer" } : null,
        }),
      );
    if (f.roll > 0 && !t.reduced)
      for (const n of [1, 2])
        list.push({
          img: me0(t, f),
          x: t.me.x - f.way[0] * 13 * n,
          y: t.me.y - f.way[1] * 13 * n,
          z: t.me.y - 1,
          ghost: 0.3 / n,
        });
    list.push(self(f, t));
    return list;
  };
  const me0 = (t, f) => (f.dir > 0 ? t.me.sheet.sitRight : t.me.sheet.sitLeft);
  const sparks = (g, t, f) => drawImpacts(g, f.fx, ...t.origin);
  const loop = (g, x, y, r, color, alpha, gap = 1) => {
    g.fillStyle = color;
    g.globalAlpha = alpha;
    const n = Math.max(20, Math.round((r * 2.4) / gap));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283;
      g.fillRect(
        Math.round(x + Math.cos(a) * r) - 1,
        Math.round(y + (Math.sin(a) * r) / 1.5) - 1,
        3,
        2,
      );
    }
    g.globalAlpha = 1;
  };
  const paint = (g, ox, oy, t, f) => {
    if (f.over) return;
    const r = f.boss;
    if (r?.mode === "wind" && r.aim)
      for (let i = 2; i < 24; i++) {
        g.globalAlpha = 0.65;
        g.fillStyle = "#bfe6ff";
        g.fillRect(
          Math.round(r.x + r.aim[0] * i * 8 - ox) - 1,
          Math.round(r.y + r.aim[1] * i * 8 - oy) - 1,
          4,
          2,
        );
      }
    if (r?.mode === "raise") {
      loop(g, r.x - ox, r.y - oy, 68, "#ffb09a", 0.8);
      loop(g, r.x - ox, r.y - oy, 68 * (1 - r.clock / 0.85), "#ffb09a", 0.45);
    }
    if (r?.mode === "frost") loop(g, r.x - ox, r.y - oy, 14, "#dff1ff", 0.9);
    for (const q of f.rings) {
      loop(g, q.x - ox, q.y - oy, q.r, "#dff1ff", 0.85, 0.7);
      loop(g, q.x - ox, q.y - oy, Math.max(4, q.r - 6), "#6fa4d8", 0.5);
    }
    if (r && /rest|reel|pin/.test(r.mode) && f.kind !== "duel" && !f.foes.length)
      loop(g, r.x - ox, r.y - oy, 24, "#8fd6a0", 0.85, 2);
    for (const h of f.foes)
      if (h.mode === "tell") {
        g.fillStyle = "#ffe3a6";
        g.fillRect(Math.round(h.x - ox) - 1, Math.round(h.y - oy) - 34, 3, 7);
        g.fillRect(Math.round(h.x - ox) - 1, Math.round(h.y - oy) - 25, 3, 3);
      }
    g.globalAlpha = 1;
  };
  const veil = (g, t, f) => {
    if (!(f.hurt > 0.85) || f.over) return;
    g.globalAlpha = t.reduced ? 0.12 : 0.25;
    g.fillStyle = "#6fa4d8";
    g.fillRect(0, 0, t.w, t.h);
    g.globalAlpha = 1;
  };
  // Nobody runs with a sword over their head.
  const pace = (f) =>
    f.over || f.roll > 0 || f.duo || f.stop > 0
      ? 0
      : f.heavy > 0
        ? 0.12
        : f.swing > 0
          ? 0.45
          : f.hurt > 0.8
            ? 0.3
            : 1;
  return { start, tick, swing, duck, show, actors, paint, veil, sparks, pace, keep };
}
