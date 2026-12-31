// A fight with somebody beside him. Sebas dodges, blocks and makes openings, and
// they use them. What the others think is in foes.js, how his friends fight is
// in mates.js; this is the ring they all meet in, and the rider.
import { from as whence } from "./footfall.js";
import { backs, calm, howls } from "./lyusha.js";
import { smear } from "./looks.js";
import { dropping, drops, fallen } from "./fall.js";
import { JOLT, KINDS, WARDS, going, knight, picture, spawn, warning } from "./foes.js";
import { apart, assist, drawPartner, partner, skill, SLAB, spare, turnTo } from "./mates.js";
import { answerTo, drawSign, headOver, readThreats, threatensPlayer } from "./reads.js";
import { helpers } from "./help.js";
import { assistPhase, beginAssist, CLOSES, glanceTarget, resolveAssist } from "./combatCues.js";
import { blockCost, guardContact } from "../guard.js";
import { lesson } from "./lesson.js";
import { sheets } from "./shots.js";
import {
  age,
  crack,
  drawImpacts,
  dust,
  impact,
  LANDS,
  METAL,
  puppet,
  ROLL,
  scatter,
  slash,
  STRIKE,
  SWING,
} from "./puppet.js";

const lerp = (a, b, k) => a + (b - a) * k;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// On the ground, up and down is shorter than it looks.
const floor = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.5);
// ------------------------------------------------------------------- the bout
const MEAL = ["sate", "bread", "fishmeal"];
export const meals = (vars) =>
  MEAL.reduce((n, id) => n + (Number(vars[id]) || 0), 0);
const CALLS = ["Together!", "Left side’s mine!", "NOW, Sebas!"];
// Who comes, and in what company. Every wave needs a different idea.
export const WAVES = {
  duel: [],
  last: [["hound", "runner", "hound"]],
  pack: [["hound", "hound", "runner"], ["runner", "hound", "runner", "hound"], ["alpha"]],
  grave: [
    ["crawler", "crawler", "crawler", "crawler", "crawler"],
    ["clerk", "crawler", "clerk", "crawler", "crawler"],
    ["screen", "hands", "clerk", "crawler"],
    ["ghost", "crawler", "ghost", "crawler", "hands"],
    ["difference"],
  ],
};
const HOP = 0.26;
const BREATH = 4;
const REBOUND = 0.3;
const BROKEN = 0.95;
const FOCUS = 24; // seconds until he can do it again
const HELPED = { ciri: ["Hold on! On my word!", "Duck when I say!"], guts: ["Stay low.", "Wait for it."] };
const GOT = { ciri: ["HA! Did you SEE that?", "Again! Like that!"], guts: ["Good.", "Hm. Better."] };
// Where it's coming from: 0 above, 1 straight on, 2 at the knees, 3 all of it.
// What he, or they, hit it with.
const tool = (f, t, who) => (who !== t.me && who !== f ? (who.id === "guts" ? "great" : "blade") : f.bare ? "fist" : f.stick ? "stick" : "blade");
const level = (h) =>
  h.falls || h.kind === "screen" || (!h.kind && h.mode === "raise") || (h.kind === "rider" && h.mode === "raise") ? 0
  : /crawler|hound|runner/.test(h.kind) ? 2
  : /alpha/.test(h.kind) || /dash|leap/.test(h.mode || "") ? 3
  : 1;
// Things that need more than a step to the side.
const BIG = (h) => /difference|screen|alpha/.test(h.kind) && /tell|leap|slam|under|wind/.test(h.mode);

export function bout({ at: [cx, cy], size = 98, trunk = null, win, lose, thrown, next, aside }) {
  const keep = (p) => {
    const k = Math.hypot((p.x - cx) / 1.6, p.y - cy);
    if (k > size) {
      p.x = cx + ((p.x - cx) * size) / k;
      p.y = cy + ((p.y - cy) * size) / k;
    }
  };
  // Out of the ground, or out of the dark between the trees: first a pair of
  // eyes, then the rest of it, walking. Nothing is ever simply there.
  const summon = (f, t, kinds) => {
    const grave = f.kind === "grave";
    t.on.sound(grave ? "low" : "howl");
    kinds.forEach((kind, i) => {
      const a = (i / kinds.length) * 6.28 + f.wave * 1.3 + 0.4;
      const far = grave ? 0.62 + (i % 2) * 0.2 : 0.94;
      const [x, y] = [cx + Math.cos(a) * size * 1.6 * far, cy + Math.sin(a) * size * far];
      const lair = !grave && ((t.scene.state.eyes || []).sort((p, q) => dist(p, { x, y }) - dist(q, { x, y })).shift() || { x: cx + (x - cx) * 1.6, y: cy + (y - cy) * 1.45, at: t.time + i * 0.25 });
      f.foes.push(
        spawn(kind, lair ? lair.x : x, lair ? lair.y : y, i, {
          ...(lair && { come: { x, y }, eyes: lair }),
          guard: KINDS[kind].guard,
          up: grave && kind === "ghost" ? 1 : 0,
          wait: grave ? i * 0.45 : 0.9 + i * 0.4,
        }),
      );
    });
    f.total = f.foes.reduce((n, h) => n + h.hp, 0);
  };
  // For the plays before a fight: they get up while everybody watches.
  const wake = (f, h, dt, t) => {
    if ((h.wait -= dt) >= 0) return;
    if (!h.come) return void (h.up = Math.min(1, h.up + dt * 1.15));
    const d = dist(h, h.come);
    const v = Math.min(d, (h.kind === "alpha" ? 46 : 74) * dt);
    const long = (h.far ||= Math.max(1, d));
    if (d > 0.5) {
      h.x += ((h.come.x - h.x) / d) * v;
      h.y += ((h.come.y - h.y) / d) * v;
      h.stride = (h.stride || 0) + v;
      h.dir = cx > h.x ? 1 : -1;
    }
    const was = h.up;
    h.up = Math.min(1, 1 - (d - v) / long + 0.001);
    if (was < 0.5 && h.up >= 0.5 && t && h.kind === "alpha") t.on.sound("low");
    if (h.kind === "alpha" && t && !t.reduced && Math.floor(was * 5) !== Math.floor(h.up * 5)) {
      t.on.sound("land");
      t.quake(2);
    }
    if (h.up >= 1) h.come = null;
  };
  const rise = (f, dt, t) => {
    for (const h of f.foes) if (h.up < 1) wake(f, h, dt, t);
    return f.foes.every((h) => h.up >= 1);
  };
  const start = (t, kind, fails = 0, from = 0) => {
    // Whatever he was thinking, he stops.
    t.on.stock?.("fight");
    t.musing = [];
    // A supper, a plaster, a mended coat, and being stubborn.
    const real = kind !== "duel";
    const more = (t.vars.fed ? 1 : 0) + (t.vars.patched && real ? 1 : 0) + (t.vars.mended && real ? 1 : 0) + Math.min(2, fails);
    if (t.vars.patched && real) t.set("patched", null);
    // Nenek's double thread lasts for one of these. Then there's a new hole.
    if (t.vars.mended && real) t.set("mended", 0);
    if (real) t.set("torn", 1);
    const soothed = kind !== "duel" && calm(t);
    const f = {
      kind,
      fails,
      hp: 5 + more,
      full: 5 + more,
      // What people have taught him, and what they put in his pockets.
      kit: t.kit,
      lungs: BREATH + (t.kit.breath || 0),
      whistle: kind !== "duel" && Boolean(t.kit.whistle),
      coin: kind === "grave" && Boolean(t.kit.coin) && t.vars.tossed !== t.vars.fri + "/" + t.vars.slept,
      still: 0,
      firm: 0,
      steady: Boolean(t.vars.steady) || soothed,
      // Lyusha, somewhere at the edge of it, and what she'd do for him.
      paw: kind !== "duel" && backs(t) >= 3,
      den: t.free(cx - size * 1.6 - 34, cy + 18),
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
      falls: [],
      wave: from,
      time: 0,
      stop: 0,
      hop: 0,
      breath: BREATH + (t.kit.breath || 0),
      held: null,
      eating: 0,
      // How fast he's going, and which side he tends to jump to.
      vx: 0,
      vy: 0,
      habit: 0,
      stick: kind === "duel",
      // Behind the sword, since when, and what that has cost him.
      guard: false,
      guardAt: -9,
      nick: -9,
      level: 1,
      broken: 0,
      bounced: 0,
      focus: 0,
      calmAt: 4,
      sure: false,
      shots: [],
      ice: [],
      save: null,
      saveAt: 5,
      pinch: 7,
      spam: [],
      ciri: null,
      // Whoever came along fights along, whatever it is they've walked into.
      mates: helpers(t, { x: cx, y: cy }, /pack|grave/.test(kind) ? [] : ["ciri"], kind === "duel" ? 2 : 1.4),
      boss:
        /pack|grave/.test(kind)
          ? null
          : { x: cx + 90, y: cy - 30, hp: 12, full: 12, mode: "stalk", clock: 1.6, face: -1 },
    };
    t.stop();
    t.hush();
    t.keys.clear();
    f.ciri = f.mates.find((m) => m.id === "ciri") || null;
    if (kind === "duel") f.lesson = lesson({ cx, cy, size });
    if (WAVES[kind].length) summon(f, t, WAVES[kind][from]);
    if (kind !== "grave") t.on.sound("horn");
    if (f.steady) t.think(soothed ? "There’s cat hair on my sleeve. My hands aren’t shaking. Those two are related." : "Breathe. Hands on something real. Theresa was right about that.");
    return f;
  };
  const wound = (f, t, from) => {
    const clear = f.roll > 0 || (f.hop > 0.04 && f.safe);
    if (clear && !f.close && !f.over) {
      // Close enough to feel it go past. Time is kind about that, for a moment.
      f.close = true;
      f.slow = t.reduced ? 0 : 0.42;
      f.meter = Math.min(100, f.meter + 12);
      t.on.sound("whoosh");
      return;
    }
    if (f.hurt > 0 || clear || f.duo || f.save) return;
    const { me } = t;
    if (f.guard && holds(f, t, from)) return;
    // Guts pushed him with one finger until he stopped falling over.
    if (f.kit.brace && f.still > 0.28 && !f.firm && !f.held) {
      Object.assign(f, { firm: 7, stood: f.time + 0.5, hurt: 0.4 });
      f.dir = from.x > me.x ? 1 : -1;
      f.push = [-f.dir * 90, 0];
      t.on.sound("block");
      jolt(f, t, 0.12, 5);
      t.kick(-f.dir * 5, 0);
      dust(f.fx, me.x - f.dir * 12, me.y, 9);
      scatter(f.fx, "spark", me.x + f.dir * 14, me.y, 34, 14, f.dir, 1.3);
      impact(f.fx, me.x + f.dir * 14, me.y - 32, 1.5);
      if (KINDS[from.kind] && !KINDS[from.kind].poise) Object.assign(from, { mode: "pant", clock: 1.1, hit: 0.2, from: f.dir, kx: f.dir * 260 });
      gain(f, 16);
      if (!f.proud && !f.kit.timely) t.think("... I’m still up. Knees. They bend.");
      f.proud = true;
      return;
    }
    f.hurt = 1.15;
    f.heavy = f.swing = f.hop = 0;
    loosen(f);
    jolt(f, t, 0.09, 4);
    impact(f.fx, me.x, me.y - 30, 0.9, "#ff9d86");
    dust(f.fx, me.x, me.y, 6);
    f.dir = from.x > me.x ? 1 : -1;
    const d = dist(from, me) || 1;
    const thrown = f.kit.feet ? 130 : 230;
    f.push = [((me.x - from.x) / d) * thrown, ((me.y - from.y) / d) * thrown];
    t.kick(((me.x - from.x) / d) * 6, ((me.y - from.y) / d) * 4);
    if (f.steady) {
      f.steady = false;
      t.on.sound("clang");
      return t.think("That should have landed. It didn’t. I’m all right.");
    }
    f.hp--;
    smear(t, "sebas", "hurt");
    t.on.sound("hurt");
    if (f.hp === 1 && f.ciri)
      t.speak(f.ciri, "Get back! Behind me! Eat something!", "scared");
    if (f.hp > 0) return;
    if (f.coin) {
      // Cahara's coin. He never said which side was the good one.
      f.coin = false;
      f.hp = 1;
      f.hurt = 2;
      t.set("tossed", t.vars.fri + "/" + t.vars.slept);
      t.on.sound("coin");
      f.rises = f.time + 1.1;
      jolt(f, t, 0.3, 3);
      return t.think("Something in my pocket rang. ... Heads. Get up, Sebas.");
    }
    if (f.paw) {
      // She isn't brave. She's only very loud, and exactly once.
      f.paw = false;
      f.hp = 1;
      f.hurt = 2.4;
      f.rises = f.time + 1.1;
      howls(t);
      for (const h of f.foes) if (h.up >= 1) Object.assign(h, { mode: "pant", clock: 2, kx: 0, dir: f.den.x > h.x ? 1 : -1 });
      if (f.boss) stagger(f, t, 1.6);
      if (f.held) loosen(f);
      jolt(f, t, 0.3, 3);
      return t.think("That was Lyusha. Everything’s turned round to look at her. ... Up. Get up. She’s watching.");
    }
    f.over = true;
    // Backwards, away from whatever it was.
    f.down = drops(t, f.dir);
    jolt(f, t, 0.2, 6);
    t.on.sound("lose");
    t.dare?.(-1);
    lose(t, f);
  };
  // The sword was up. Was it up in time, and is there enough of him behind it?
  const holds = (f, t, from) => {
    const { me } = t;
    const kind = KINDS[from.kind];
    const boss = from === f.boss;
    const big = boss || kind?.poise || from.falls;
    const result = guardContact(f, from.x - me.x, big, answerTo(from, f) === "dodge");
    // Nobody holds off mist, or cold, or a wardrobe coming down.
    if (result === "dodge") {
      f.guardFeedback = null;
      f.guard = false;
      if (!f.told) t.think(f.stick || f.bare ? "I can’t stop THAT with this. Out of the way, next time." : "A sword doesn’t stop THAT. Out of the way, next time.");
      f.told = true;
      return false;
    }
    if (result === "behind") {
      f.guardFeedback = null;
      return false;
    }
    f.guardFeedback = {
      text: result === "parry" ? "Parry" : result === "held" ? "Held" : "Broken",
      until: f.time + (result === "broken" ? BROKEN : 0.65),
    };
    const n = level(from);
    const at = [me.x + f.dir * (n === 0 ? 4 : 15), me.y - [50, 32, 20, 30][n]];
    f.level = n;
    if (result === "parry") {
      // Exactly then.
      Object.assign(f, { turned: f.time + 0.38, stood: f.time + 0.5, breath: Math.min(f.lungs, f.breath + 1), slow: t.reduced ? 0 : 0.3 });
      t.on.sound("parry");
      impact(f.fx, ...at, 1.6);
      scatter(f.fx, "spark", at[0], me.y, me.y - at[1], 18, f.dir, 1.5);
      jolt(f, t, 0.12, 4);
      gain(f, 18);
      if (from.shot) Object.assign(from.shot, { vx: -from.shot.vx * 1.7, vy: -from.shot.vy * 1.7, mine: true, life: 1.4 }), (from.shot.spared = true);
      else if (boss) stagger(f, t, 1.6), (f.parried = true);
      else if (kind) Object.assign(from, { mode: "pant", clock: big ? 1.15 : 1.5, hit: 0.2, from: f.dir, kx: f.dir * (big ? 60 : 210) });
      if (!f.proud && !f.kit.timely) t.think("... It went PAST me. I did that.");
      f.proud = true;
      return true;
    }
    if (result === "broken") {
      Object.assign(f, { guard: false, broken: BROKEN, breath: 0 });
      f.push = [-f.dir * 210, 0];
      t.on.sound("breaks");
      t.on.sound("tumble");
      jolt(f, t, 0.1, 5);
      scatter(f.fx, "spark", at[0], me.y, me.y - at[1], 12, -f.dir, 1.2);
      if (!f.gasp) t.think("My arms are gone. They’re just... gone.");
      f.gasp = true;
      // A small one only gets through. A big one gets him as well.
      return !big;
    }
    f.breath -= blockCost(big, f.kit.brace);
    f.puffed = f.time + 0.5;
    f.nick = f.time;
    f.push = [-f.dir * (big ? 215 : 105) * (f.kit.brace ? 0.55 : 1), 0];
    t.on.sound("block");
    impact(f.fx, ...at, big ? 1.2 : 0.8);
    scatter(f.fx, "spark", at[0], me.y, me.y - at[1], big ? 12 : 7, f.dir, 1.1);
    dust(f.fx, me.x - f.dir * 10, me.y, big ? 8 : 4);
    t.kick(-f.dir * (big ? 4 : 2), 0);
    jolt(f, t, big ? 0.07 : 0.04, big ? 4 : 2);
    gain(f, 5);
    if (from.shot) from.shot.life = 0;
    else if (boss && from.mode === "dash") Object.assign(from, { mode: "rest", clock: 0.95, pinning: false });
    else if (kind && !big) Object.assign(from, { mode: "pant", clock: 0.75, hit: 0.12, from: f.dir, kx: f.dir * 130 });
    return true;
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
    if (r.pull) for (const [id, v] of Object.entries(JOLT.rider)) r.pull[id] = (r.pull[id] || 0) - v * Math.min(2, n);
    Object.assign(r, { shake: 0.4, hit: 0.22, from: r.x > (f.ciri?.x ?? cx) ? 1 : -1 });
    impact(f.fx, r.x, r.y - 42, 0.8 + n * 0.25, "#dff1ff");
    scatter(f.fx, "ice", r.x, r.y, 44, 7 + n * 3, r.from, 0.9);
    t.on.sound("strike", { n, on: "iron" }, whence(t, r));
    jolt(f, t, 0.05 + n * 0.02, 2 + n);
  };
  const stagger = (f, t, sec) => {
    Object.assign(f.boss, { mode: "reel", clock: f.boss.stuck ? Math.max(f.boss.clock, sec) : sec, shake: 0.3 });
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
      // An interrupted feint must not silence the next attack.
      r.fake = false;
      r.aimsAtPlayer = undefined;
      const low = r.hp / r.full;
      const pins = f.kind === "last" && ((low < 0.7 && !r.pins) || (low < 0.3 && r.pins === 1));
      if (pins) {
        r.pins = (r.pins || 0) + 1;
        r.prey = "ciri";
        r.pinning = true;
      }
      const slow = f.fails ? 1.2 : 1;
      // The lower he gets, the less he waits, and the more he pretends.
      r.anger = low < 0.35 ? 2 : low < 0.7 ? 1 : 0;
      r.turns = (r.turns || 0) + 1;
      if (!pins && r.anger && f.kind === "last" && r.turns % 4 === 0) {
        r.mode = "raise";
        r.clock = 0.7 * slow;
        for (let i = 0; i < 4 + r.anger * 2; i++)
          f.falls.push({ x: me.x + (i ? (Math.random() - 0.5) * 180 : 0), y: me.y + (i ? (Math.random() - 0.5) * 110 : 0), clock: 0.8 + i * 0.17, long: 0.8 });
      } else if (!pins && low < 0.65 && Math.random() < 0.34) {
        r.mode = "frost";
        r.clock = 0.95 * slow;
      } else if (!pins && floor(r, me) < 66 && Math.random() < 0.75) {
        r.mode = "raise";
        r.clock = 0.7 * slow;
      } else {
        const q = r.prey === "ciri" && !(c.down > 0) ? c : me;
        const k = dist(r, q) || 1;
        r.aimsAtPlayer = q === me;
        r.aim = [(q.x - r.x) / k, (q.y - r.y) / k];
        r.mode = "wind";
        r.clock = 0.78 * slow;
        r.fake = !pins && r.anger > 0 && Math.random() < 0.35;
        r.more = !pins && r.anger > 1 && Math.random() < 0.6;
      }
      t.on.sound("low");
    } else if (r.mode === "wind") {
      if (r.clock <= 0 && r.fake) {
        // The horse that isn't there stops dead, and he picks another line.
        const side = Math.max(-0.4, Math.min(0.4, f.habit));
        const [x, y] = [(prey.x - r.x) / d, (prey.y - r.y) / d];
        Object.assign(r, { fake: false, aimsAtPlayer: prey === me, clock: 0.44, aim: [x - y * side, y + x * side] });
        t.on.sound("low");
      } else if (r.clock <= 0) {
        r.mode = "dash";
        r.clock = 0.5;
        t.on.sound("gallop");
      }
    } else if (r.mode === "dash") {
      r.x += r.aim[0] * 370 * dt;
      r.y += r.aim[1] * 370 * dt;
      const swung = f.swing > 0.16 && dist(r, me) < 40;
      if (swung && !f.stick) {
        // Met on the edge of the sword, at the right moment. What hits him also
        // takes his line away, so ask where he was going first.
        const from = -Math.sign(r.aim[0]);
        stagger(f, t, 1.9);
        f.parried = true;
        gain(f, 28);
        jolt(f, t, 0.14, 5);
        f.slow = t.reduced ? 0 : 0.35;
        t.on.sound("clang");
        scatter(f.fx, "spark", (r.x + me.x) / 2, r.y, 36, 18, from, 1.5);
        impact(f.fx, (r.x + me.x) / 2, r.y - 34, 1.6);
        if (c) t.speak(c, ["You TURNED him!", "Like that! Again like that!"][(f.time | 0) % 2], "excited");
        return keep(r);
      }
      if (dist(r, me) < 22) wound(f, t, r);
      // A tree doesn't get out of the way for anybody, and antlers are wide.
      if (trunk && f.kind === "last" && Math.hypot(r.x - trunk.x, (r.y - trunk.y) * 1.2) < trunk.r) {
        Object.assign(r, { mode: "reel", clock: 3.4, stuck: true, pinning: false, more: false, shake: 0.4, aim: null, face: trunk.x > r.x ? 1 : -1 });
        Object.assign(f, { parried: true, trunks: (f.trunks || 0) + 1 });
        jolt(f, t, 0.16, 8);
        t.on.sound("thud");
        t.on.sound("breaks", undefined, whence(t, r));
        impact(f.fx, trunk.x, trunk.y - 50, 1.8, "#dff1ff");
        scatter(f.fx, "soil", trunk.x, trunk.y, 40, 16, 0, 1.4);
        gain(f, 22);
        if (c) t.speak(c, ["He’s STUCK! In the TREE! Go, go!", "Again! He never learns!"][Math.min(1, f.trunks - 1)], "excited");
        return keep(r);
      }
      if (r.pinning && dist(r, c) < 26) {
        r.pinning = false;
        r.mode = "pin";
        r.clock = 4.6;
        c.pin = 4.6;
        Object.assign(c, { x: r.x - 20, y: r.y + 8 });
        t.speak(c, "Sebas! A little HELP!", "scared");
        t.on.sound("clang");
      } else if (r.clock <= 0 && r.more) {
        // Straight round, and again.
        Object.assign(r, { more: false, mode: "wind", aimsAtPlayer: true, clock: 0.46, aim: [(me.x - r.x) / (dist(r, me) || 1), (me.y - r.y) / (dist(r, me) || 1)] });
        t.on.sound("low");
      } else if (r.clock <= 0) {
        r.mode = "rest";
        r.pinning = false;
        r.clock = f.kind === "duel" ? 1 : [1.45, 1.25, 1.05][r.anger || 0];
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
      if (r.stuck) t.on.sound("twig"), (r.stuck = false);
      r.mode = "stalk";
      r.clock = (f.kind === "duel" ? 0.5 : 0.75) + Math.random() * 0.7;
      f.parried = false;
    }
    keep(r);
  };
  const loosen = (f) => {
    if (!f.held) return;
    Object.assign(f.held, { holds: false, mode: "pant", clock: 1 });
    f.held = null;
  };
  // Who is close and worth it. Never more than two at once on him.
  const hunt = (f, t, dt) => {
    const { me } = t;
    const at = /tell|leap|sweep|slam|cast|wind|inhale|exhale/;
    pincer(f, t);
    const slow = 1 + Math.min(3, f.fails) * 0.1;
    for (const h of [...f.foes]) {
      if (h.up < 1) {
        wake(f, h, dt, t);
        continue;
      }
      h.clock -= dt;
      h.x += h.kx * dt;
      h.y += h.ky * dt;
      h.kx *= 1 - Math.min(1, dt * 7);
      h.ky *= 1 - Math.min(1, dt * 7);
      if (!at.test(h.mode)) {
        const mate = near(f.mates.filter((m) => !(m.down > 0 || m.pin > 0)), h);
        h.prey = mate && dist(mate, h) * 1.3 < dist(me, h) ? mate : me;
      }
      const q = h.prey || me;
      const d = dist(h, q) || 1;
      const [ux, uy] = [(q.x - h.x) / d, (q.y - h.y) / d];
      if (!/leap|sweep|slam|pant|slip/.test(h.mode) && h.kind !== "screen") h.dir = q.x > h.x ? 1 : -1;
      // One blow lands on somebody once.
      const land = (p, held) => {
        if (h.struck) return null;
        h.struck = true;
        if (p === me) return wound(f, t, h), me;
        if (p.id !== "guts" && !held) return null;
        // The flat of the big sword. It wasn't expecting that.
        if (!KINDS[h.kind].poise) Object.assign(h, { mode: "pant", clock: 1.2, hit: 0.2, from: -h.dir });
        return p;
      };
      // Behind whatever it hides behind. Some of them come out of it swinging.
      if (h.mode === "ward") {
        h.dir = q.x > h.x ? 1 : -1;
        if (h.clock > 0) continue;
        if (Math.random() < 0.45 && d < 90 && KINDS[h.kind].dodge) Object.assign(h, { mode: "tell", clock: 0.46 * slow, long: 0.46 * slow, fake: false, struck: false });
        else Object.assign(h, { mode: "stalk", clock: 0.4 });
        continue;
      }
      const before = h.mode;
      KINDS[h.kind].think(h, {
        f, t, dt, me, q, d, ux, uy,
        free: () => {
          const others = f.foes.filter((o) => o !== h && at.test(o.mode));
          return others.length < 3 && (q !== me || others.filter((o) => o.prey === me).length < 2);
        },
        tell(o, sec, fake = false, more) {
          Object.assign(o, { mode: "tell", clock: sec * slow, long: sec * slow, fake, ...more });
          t.on.sound("tell", o.kind, whence(t, o));
        },
        warn: (o, p) => p !== me && spare(p, o, t, f.fx) && land(p, true),
        touch: (o, r) => (dist(o, me) < r ? land(me) : dist(o, q) < r ? land(q) : null),
        reach: (o, test) => test(me) && land(me),
        step(o, force) {
          dust(f.fx, o.x, o.y, 4);
          t.on.sound("land", undefined, whence(t, o));
          if (!t.reduced && dist(o, me) < 170) t.quake(force);
        },
        pound(x, y) {
          crack(f.fx, x, y);
          dust(f.fx, x, y, 10);
          scatter(f.fx, f.kind === "grave" ? "soil" : "ice", x, y, 4, 16, 0, 1.3);
          t.on.sound("thud");
          if (!t.reduced) t.quake(4);
        },
        haul(o) {
          const [x, y] = [me.x - o.x, me.y - o.y];
          const along = x * o.aim[0] + y * o.aim[1];
          if (along > 0 && Math.abs(x * o.aim[1] - y * o.aim[0]) < 20 && !(f.hop > 0 || f.roll > 0)) f.push = [-o.aim[0] * 640, -o.aim[1] * 640];
        },
        shove(o, r) {
          if (dist(o, me) < r) f.push = [-ux * 330, -uy * 330];
        },
        grip(o) {
          f.held = o;
          Object.assign(o, { holds: true, clock: 2.4 });
          t.stop();
          t.on.sound("cloth");
        },
        rain(n) {
          for (let i = 0; i < n; i++)
            f.falls.push({ x: me.x + (i ? (Math.random() - 0.5) * 190 : 0), y: me.y + (i ? (Math.random() - 0.5) * 110 : 0), clock: 0.8 + i * 0.16, long: 0.8 });
        },
        // Three sheets, fanned out, and all of them want something from him.
        post(o) {
          t.on.sound("paper");
          for (const a of [-0.24, 0, 0.24]) {
            const [x, y] = [o.aim[0] * Math.cos(a) - o.aim[1] * Math.sin(a), o.aim[0] * Math.sin(a) + o.aim[1] * Math.cos(a)];
            f.shots.push({ x: o.x + o.dir * 18, y: o.y, vx: x * 155, vy: y * 155, z: 36, life: 1.9, off: a * 9 });
          }
        },
        breathe(o) {
          const u = Math.random();
          const w = (Math.random() - 0.5) * 2 * (6 + u * 118 * 0.34);
          scatter(f.fx, "ice", o.x + o.aim[0] * (18 + u * 100) - o.aim[1] * w, o.y + o.aim[1] * (18 + u * 100) + o.aim[0] * w, 6 + Math.random() * 16, 1, o.dir, 0.8);
        },
        lure: () => (f.mates.length ? "Sebas. I’m over here." : "Sebas? Is that you? It’s cold out here."),
        summon: (kinds) => summon(f, t, kinds),
      });
      // Where one of the cold ones comes down, the ground remembers it.
      if (before === "leap" && h.mode !== "leap" && /hound|alpha/.test(h.kind)) f.ice.push({ x: h.x, y: h.y, r: h.kind === "alpha" ? 30 : 19, life: 5.5 });
      for (const o of f.foes)
        if (o !== h && o.up >= 1 && !/leap|under|sink/.test(h.mode) && h.kind !== "hands" && dist(o, h) < 24) {
          h.x += Math.sign(h.x - o.x || 1) * 34 * dt;
          h.y += Math.sign(h.y - o.y || 1) * 22 * dt;
        }
      keep(h);
    }
    if (f.held && !f.foes.includes(f.held)) f.held = null;
    if (f.held && f.held.clock < 0) loosen(f);
  };
  // Two of them on two sides of him, and one of them breathes in.
  const pincer = (f, t) => {
    if (f.link && (f.link.until < f.time || !f.link.pair.every((h) => f.foes.includes(h) && /tell|leap/.test(h.mode)))) f.link = null;
    if (f.time < f.pinch || f.save || f.held) return;
    const { me } = t;
    const able = f.foes.filter((h) => h.up >= 1 && h.mode === "stalk" && /crawler|hound|runner/.test(h.kind) && dist(h, me) < 150 && dist(h, me) > 40);
    for (const a of able)
      for (const b of able) {
        if (a === b) continue;
        const [da, db] = [dist(a, me), dist(b, me)];
        if (((a.x - me.x) * (b.x - me.x) + (a.y - me.y) * (b.y - me.y)) / (da * db) > -0.6) continue;
        const sec = 0.78 * (1 + Math.min(3, f.fails) * 0.12);
        for (const h of [a, b]) Object.assign(h, { mode: "tell", clock: sec, long: sec, fake: false, prey: me });
        Object.assign(f, { pinch: f.time + 10 + Math.random() * 5, link: { pair: [a, b], until: f.time + sec } });
        t.on.sound(f.kind === "grave" ? "static" : "howl");
        if (!f.pinched) t.think("Both sides, at the same time. They’ve REHEARSED this.");
        f.pinched = true;
        return;
      }
    f.pinch = f.time + 0.4;
  };
  const bite = (f, t, h, n, from) => {
    const kind = KINDS[h.kind];
    if (h.up < 1 || h.hp <= 0 || /slip|sink|under/.test(h.mode)) return false;
    // Nothing there to hit, yet.
    if (kind.thin?.(h)) {
      if (from === t.me && !f.through) {
        f.through = true;
        t.think("It went straight through. It isn’t here. Not until it wants something.");
      }
      return false;
    }
    if (kind.guard && !/pant/.test(h.mode) && (from.x - h.x) * h.dir > 0 && n < 3) {
      t.on.sound("clang");
      impact(f.fx, h.x + h.dir * 16, h.y - 40, 0.9);
      scatter(f.fx, "spark", h.x + h.dir * 16, h.y, 40, 9, h.dir, 1.2);
      if (from === t.me) f.push = [h.dir * 150, 0];
      return false;
    }
    // Covered. The strong blow opens it, and so does a very large man.
    let open = false;
    if (h.mode === "ward" && (from.x - h.x) * h.dir > 0) {
      const mid = h.y - Math.min(34, (kind.size || 34) * 0.7);
      if (n < 3 && from.id !== "guts") {
        t.on.sound("block", undefined, whence(t, h));
        impact(f.fx, h.x + h.dir * 13, mid, 0.8);
        scatter(f.fx, kind.bits, h.x + h.dir * 13, h.y, h.y - mid, 4, h.dir, 0.8);
        Object.assign(h, { kx: -h.dir * 50, clock: Math.max(h.clock, 0.3) });
        if (from === t.me) {
          Object.assign(f, { swing: 0, bounced: REBOUND, rest: 0.42, push: [h.dir * 130, 0], lunge: null });
          if (!f.stopped) t.think("It’s covering itself. Right. Then harder. Or from the other side.");
          f.stopped = true;
        }
        return false;
      }
      open = true;
      t.on.sound("breaks", undefined, whence(t, h));
      scatter(f.fx, kind.bits, h.x, h.y, h.y - mid, 16, -h.dir, 1.5);
    }
    // Hit it often enough in one go and it stops putting up with it.
    if (h.kind === "difference") {
      h.sore = f.time - (h.soreAt ?? 0) > 1.6 ? n : (h.sore || 0) + n;
      h.soreAt = f.time;
      if (h.sore > 6 && /stalk|pant/.test(h.mode)) {
        const away = h.x > from.x ? 1 : -1;
        Object.assign(h, { mode: "slip", clock: 0.3, long: 0.3, aim: [away, 0], v: 270, next: 0, run: true, sore: 0 });
        t.on.sound("whoosh");
        return false;
      }
      // His friends keep it busy. They don't finish it for him.
      if (from !== t.me) n = 1;
    }
    h.hp -= n;
    const d = dist(h, from) || 1;
    const force = (230 + n * 70) * (from === t.me ? (f.kit.feet ? 1.2 : 0.85) : from.id === "guts" ? 1.5 : 1) / Math.max(0.8, kind.weight * (kind.poise ? 2 : 1));
    // The blow goes into the body of it, and out of the other side as pieces.
    const side = Math.sign(h.x - from.x) || 1;
    if (h.pull)
      for (const [id, v] of Object.entries(JOLT[h.kind])) h.pull[id] = (h.pull[id] || 0) + v * Math.min(2, n) * (id === "bend" ? side * h.dir : 1);
    scatter(f.fx, kind.bits, h.x, h.y, Math.min(46, 20 + kind.size), 4 + n * 4, side, 0.7 + n * 0.2);
    h.kx = ((h.x - from.x) / d) * force;
    h.ky = ((h.y - from.y) / d) * force * 0.7;
    Object.assign(h, { hit: 0.2, from: Math.sign(h.kx) || 1 });
    // The big ones finish what they started.
    if (!kind.poise || n >= 3 && !/leap|sweep/.test(h.mode)) Object.assign(h, { mode: "pant", clock: kind.poise ? 0.9 : 0.6 });
    if (open) Object.assign(h, { mode: "pant", clock: 1.6 });
    const mid = h.y - Math.min(34, (kind.size || 34) * 0.7);
    impact(f.fx, h.x, mid, 0.6 + n * 0.25, kind.ash);
    // Which way the blade was going when it got there.
    const blow = from === t.me ? (f.heavy > 0 ? 0 : f.combo) : from.combo || 0;
    slash(f.fx, h.x, mid, { angle: from.id === "guts" ? [0.06, 1.15, -1.1][blow % 3] : [0.9, -0.95, 0][blow % 3], dir: side, long: 20 + n * 9, wide: 2 + n, color: kind.ash });
    if (kind.weight < 2) dust(f.fx, h.x + side * 8, h.y, 2 + n);
    t.kick(side * (1.5 + n * 1.6), n > 1 ? 2 : 0.5);
    t.on.sound("strike", { n, on: kind.bits, by: tool(f, t, from), last: h.hp <= 0 }, whence(t, h));
    if (kind.bits === "ice" && (h.hp <= 0 || Math.random() < 0.5)) t.on.sound("yelp", h.kind, whence(t, h));
    jolt(f, t, 0.035 + n * 0.028, 1 + n);
    if (h.hp > 0) return true;
    jolt(f, t, 0.09, 3 + kind.weight);
    scatter(f.fx, kind.bits, h.x, h.y, 30, 16 + kind.weight * 7, side, 1.35);
    if (f.held === h) f.held = null;
    f.foes = f.foes.filter((q) => q !== h);
    f.fallen = h;
    if (!t.reduced && h.kind !== "difference") (f.dead ||= []).push(Object.assign(h, { diedAt: t.time, mode: "gone" }));
    // The last one standing goes down slowly.
    if (!f.foes.length && !t.reduced) f.slow = Math.max(f.slow, 0.5);
    if (h.kind === "difference") {
      // The others were only ever part of it.
      for (const q of f.foes) {
        t.burst(q.x, q.y - 14, KINDS[q.kind].ash);
        if (!t.reduced) (f.dead ||= []).push(Object.assign(q, { diedAt: t.time, mode: "gone" }));
      }
      f.foes = [];
      return true;
    }
    t.burst(h.x, h.y - 12, kind.ash);
    dust(f.fx, h.x, h.y, 6);
    return true;
  };
  // ------------------------------------------------------------ a hand from them
  // Too much at once for one man: held, or two on him, or nearly down. Somebody
  // comes, and it depends on him whether that makes two of them or only a shield.
  const needs = (f, t) => {
    if (f.save || f.duo || f.kind === "duel" || f.time < f.saveAt || f.roll > 0 || f.hop > 0 || !f.mates.length) return null;
    const { me } = t;
    const all = [...f.foes, ...(f.boss && !f.foes.length ? [f.boss] : [])];
    const at = all.filter((h) => /tell|wind|raise/.test(h.mode) && threatensPlayer(h, f, me) && dist(h, me) < 130);
    if (!(f.held || at.length > 1 || (at.length && (f.hp <= 2 || f.broken > 0)))) return null;
    const m = near(f.mates.filter((q) => !(q.down > 0 || q.pin > 0 || q.flick || q.whole > 0)), me);
    return m && { m, foes: [...new Set([...(f.held ? [f.held] : []), ...at])] };
  };
  const comes = (f, t, { m, foes }) => {
    f.save = beginAssist(m, foes, f.fails);
    Object.assign(f, { guard: false, swing: 0, heavy: 0, rest: 0, push: null });
    Object.assign(m, { swing: 0, brace: 0, parry: 0, step: 0 });
    t.stop();
    t.on.sound("light");
    t.speak(m, HELPED[m.id][(f.time | 0) % 2], m.id === "guts" ? "calm" : "worried");
  };
  // Pressed. Once only: hammering on it isn't timing.
  const now = (f, t, timeout = false) => {
    const s = f.save;
    if (!resolveAssist(s, timeout)) return;
    f.lastAssist = { reason: s.reason, at: s.end };
    const { m } = s;
    const foes = s.foes.filter((h) => h === f.boss || f.foes.includes(h));
    f.saveAt = f.time + (s.done === "good" ? 12 : 17);
    if (f.held) loosen(f);
    if (s.done === "good") {
      const q = foes[0];
      f.dir = q ? (q.x >= t.me.x ? 1 : -1) : f.dir;
      Object.assign(f, { swing: SWING, combo: 2, cut: f.bare ? null : "answer", struck: new Set(f.foes), breath: Math.min(f.lungs, f.breath + 2), slow: t.reduced ? 0 : 0.5 });
      if (f.boss) f.struck.add(f.boss);
      m.way = -f.dir;
      if (m.id === "guts") Object.assign(m, { whole: 0.5 });
      else Object.assign(m, { swing: SWING, combo: 0, landed: true });
      for (const h of f.foes.filter((h) => foes.includes(h) || dist(h, t.me) < 84)) bite(f, t, h, 3, m.id === "guts" ? m : t.me);
      if (foes.includes(f.boss)) stagger(f, t, 1.8), cut(f, t, 1), (f.parried = true);
      gain(f, 25);
      jolt(f, t, 0.14, 6);
      t.on.sound("clang");
      if (!((f.helped = (f.helped || 0) + 1) % 2 === 0)) t.speak(m, GOT[m.id][(f.time | 0) % 2], m.id === "guts" ? "calm" : "laughing");
    } else {
      // Then somebody else has to stand there and take it.
      for (const h of foes) if (KINDS[h.kind]) Object.assign(h, { mode: "pant", clock: 1.1, kx: (h.x > t.me.x ? 1 : -1) * 170 });
      if (foes.includes(f.boss)) Object.assign(f.boss, { mode: "rest", clock: 1 });
      impact(f.fx, m.x, m.y - 30, 1.1);
      dust(f.fx, m.x, m.y, 7);
      t.on.sound("clang");
      if (m.id === "guts") Object.assign(m, { brace: 0.9, block: "brace" });
      else {
        m.down = 2.6;
        t.speak(m, s.reason === "missed" ? "Ow. ... I’m fine. Keep moving!" : "Ow. ... I’m fine. You were EARLY. Or late. One of those.", "tired");
      }
    }
    f.hurt = Math.max(f.hurt, 0.55);
  };
  const helping = (f, t, dt) => {
    const s = f.save;
    const { me } = t;
    const was = s.at;
    s.at += dt;
    const { m } = s;
    // Beside him before the thought is finished, whichever way each of them does that.
    if (!s.done) {
      const q = s.foes[0];
      const side = q ? (q.x >= me.x ? 1 : -1) : f.dir;
      const goal = { x: me.x + side * 25, y: me.y + 3 };
      if (m.id === "ciri" && !s.here) {
        s.here = true;
        for (let i = 0; i < 6; i++) m.trail.push({ x: lerp(m.x, goal.x, i / 6), y: lerp(m.y, goal.y, i / 6), age: 0.05 * i });
        Object.assign(m, goal, { flash: 0.2 });
      }
      const k = 1 - Math.exp(-dt * 11);
      m.x += (goal.x - m.x) * k;
      m.y += (goal.y - m.y) * k;
      m.way = side;
      f.dir = side;
      if (was < CLOSES - 0.3 && s.at >= CLOSES - 0.3) t.on.sound("tap");
      if (s.at > s.closes) now(f, t, true);
    }
    m.trail = m.trail.filter((g) => (g.age += dt) < 0.4);
    m.flash = Math.max(0, (m.flash || 0) - dt);
    if (s.done && s.at > s.end + 0.12) f.save = null;
  };
  // Guts holds it out flat, and Sebas has stopped asking why.
  const thrownAt = (f, t, dt) => {
    const d = f.duo;
    const { me } = t;
    const g = d.who;
    const c = f.mates.find((m) => m.id === "ciri" && !(m.down > 0 || m.pin > 0));
    const alive = f.foes.includes(d.q) || d.q === f.boss;
    if (alive && d.at < 0.95) d.to = { x: d.q.x, y: d.q.y };
    const was = d.at;
    d.at += dt;
    const passed = (when) => was < when && d.at >= when;
    const ramp = { x: d.to.x - d.side * 96, y: d.to.y + 4 };
    if (d.at < 0.95) {
      const k = Math.min(1, dt * 9);
      g.x += (ramp.x - g.x) * k;
      g.y += (ramp.y - g.y) * k;
      g.way = d.side;
      f.dir = d.side;
    }
    if (d.at < 0.5) {
      const k = Math.min(1, dt * 8);
      me.x += (g.x + d.side * 18 - me.x) * k;
      me.y += (g.y + 1 - me.y) * k;
      d.from = { x: me.x, y: me.y };
    } else if (d.at < 0.98) {
      if (passed(0.5)) t.on.sound("whoosh"), dust(f.fx, g.x + d.side * 20, g.y, 9);
      const u = (d.at - 0.5) / 0.48;
      me.x = lerp(d.from.x, d.to.x - d.side * 26, u);
      me.y = lerp(d.from.y, d.to.y + 3, u);
      f.air = Math.sin(u * Math.PI) * 66;
      if (!t.reduced && Math.random() < dt * 40) f.fx.push({ kind: "ring", x: me.x, y: me.y - 30 - f.air, age: 0.25, life: 0.4 });
    }
    if (passed(0.98)) {
      f.air = 0;
      f.heavy = STRIKE * (1 - LANDS) * 0.96;
      crack(f.fx, d.to.x, d.to.y);
      dust(f.fx, d.to.x, d.to.y, 14);
      t.on.sound("thud");
      jolt(f, t, 0.14, 8);
      for (const h of [...f.foes]) if (h === d.q || dist(h, d.to) < 62) bite(f, t, h, h === d.q ? 4 : 3, me);
      if (d.q === f.boss) cut(f, t, 3);
    }
    if (d.at > 1) f.heavy = Math.max(0.01, f.heavy - dt);
    // And he comes after him, at his own speed.
    if (passed(1.05)) Object.assign(g, { swing: 0.6, combo: 0, landed: true }), t.on.sound("whoosh");
    if (d.at > 1.05) g.x += (d.to.x - d.side * 52 - g.x) * Math.min(1, dt * 10), (g.swing = Math.max(0.01, g.swing - dt));
    if (passed(1.4)) {
      for (const h of [...f.foes]) if (dist(h, g) < 84 && (h.x - g.x) * d.side > -10) bite(f, t, h, 3, g);
      if (!t.reduced) t.quake(5);
      dust(f.fx, g.x + d.side * 40, g.y, 9);
    }
    // All three of them, if she's there.
    if (c && passed(1.2)) {
      const q = near(f.foes, d.to) || d.to;
      for (let i = 0; i < 6; i++) c.trail.push({ x: lerp(c.x, q.x + d.side * 30, i / 6), y: lerp(c.y, q.y, i / 6), age: 0.05 * i });
      Object.assign(c, { x: q.x + d.side * 30, y: q.y + 1, way: -d.side, swing: SWING, combo: 2, landed: true, flash: 0.2 });
      t.on.sound("blink");
      if (f.foes.includes(q)) bite(f, t, q, 2, c);
    }
    for (const m of f.mates) (m.trail = m.trail.filter((q) => (q.age += dt) < 0.4)), (m.flash = Math.max(0, (m.flash || 0) - dt));
    if (c && d.at > 1.2) c.swing = Math.max(0, c.swing - dt);
    if (d.at > 1.75) {
      Object.assign(f, { duo: null, hurt: 0.6, heavy: 0, air: 0 });
      g.swing = 0;
      if (f.boss) stagger(f, t, 0.9);
    }
  };
  const near = (list, p) => [...list].sort((a, b) => dist(a, p) - dist(b, p))[0];
  // The bell and the whistle know before he does.
  const alarms = (f, t) => {
    const { me } = t;
    if (f.kit.bell)
      for (const h of f.foes)
        if (h.mode === "tell" && !h.rung && threatensPlayer(h, f, me) && (h.x - me.x) * f.dir < 0 && dist(h, me) < 130) {
          h.rung = true;
          if (f.kit.ears) t.speak(t.stray, "MRR!");
          t.on.sound(f.kit.ears ? "grump" : "bell");
          me.emote = { id: "wow", life: 0.7 };
        } else if (h.mode !== "tell") h.rung = false;
    if (!f.whistle || f.foes.filter((h) => h.up >= 1 && dist(h, me) < 92).length < 3) return;
    f.whistle = false;
    t.on.sound("whistle");
    t.think("Deputy’s whistle. BACK. All of you, back!");
    for (const h of f.foes) {
      if (h.up < 1 || KINDS[h.kind].poise) continue;
      const d = dist(h, me) || 1;
      Object.assign(h, { mode: "pant", clock: 1.7, kx: ((h.x - me.x) / d) * 300, ky: ((h.y - me.y) / d) * 200 });
    }
    f.fx.push({ kind: "ring", x: me.x, y: me.y - 34, age: 0, life: 0.5 });
  };

  const tick = (t, f, dt) => {
    const result = advance(t, f, dt);
    // Read after hunt and ride, including the frame a feint becomes real.
    readThreats(f, t.me, KINDS);
    return result;
  };
  const advance = (t, f, dt) => {
    f.fx = age(f.fx, dt);
    if (f.over) return void (f.down && dropping(t, t.me, f.down));
    const { me } = t;
    if (f.stop > 0) return void (f.stop -= dt);
    if (f.save) helping(f, t, dt);
    if (f.save && !f.save.done) return;
    if (f.slow > 0) {
      f.slow -= dt;
      dt *= 0.35;
    }
    for (const q of [...f.foes, f.boss]) if (q) q.hit = Math.max(0, (q.hit || 0) - dt);
    f.time += dt;
    f.swing = Math.max(0, f.swing - dt);
    f.rest = Math.max(0, f.rest - dt);
    f.hurt = Math.max(0, f.hurt - dt);
    f.broken = Math.max(0, f.broken - dt);
    f.bounced = Math.max(0, f.bounced - dt);
    f.focus = Math.max(0, f.focus - dt);
    if (f.guard && (f.hurt > 0.8 || f.held || f.roll > 0 || f.hop > 0 || f.heavy > 0 || f.duo)) f.guard = false;
    if (f.guard) {
      const q = guardTarget(t, f);
      if (q && dist(q, me) < 170) f.level = level(q);
      // He can walk backwards behind it. Turning round takes him a moment.
      const close = near([...f.foes, ...(f.boss ? [f.boss] : [])].filter(h => threatensPlayer(h, f, me)), me);
      const wrong = close && dist(close, me) < 130 && (close.x - me.x) * f.dir < -12;
      f.about = wrong ? (f.about || 0) + dt : 0;
      if (f.about > 0.45) Object.assign(f, { dir: -f.dir, about: 0 });
    } else if (f.hold) {
      // Still leaning on the button: up again as soon as there's an arm free. That
      // is never the right moment, only a sword in the way.
      guard(t, f, true);
      if (f.guard) f.guardAt = -9;
    }
    f.slick = f.ice.some((q) => floor(q, me) < q.r * 1.1);
    if (f.time > (f.puffed || 0)) f.breath = Math.min(f.lungs, f.breath + dt * (f.guard ? 0.3 : 1) * (t.vars.awake ? 0.95 : 0.7) * (t.wx?.cold > 0.5 && !f.kit.warm ? 0.8 : 1));
    // Standing on purpose: feet apart, nothing in the air, eyes on it.
    f.firm = Math.max(0, f.firm - dt);
    f.still = me.moving || f.swing > 0 || f.heavy > 0 || f.roll > 0 || f.hop > 0 || f.hurt > 0 ? 0 : f.still + dt;
    alarms(f, t);
    const was = f.was || me;
    const ease = Math.min(1, dt * 6);
    f.vx += (Math.max(-140, Math.min(140, (me.x - was.x) / dt)) - f.vx) * ease;
    f.vy += (Math.max(-140, Math.min(140, (me.y - was.y) / dt)) - f.vy) * ease;
    f.was = { x: me.x, y: me.y };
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
    if (f.lunge && f.swing > SWING * 0.45) shove(...f.lunge);
    else f.lunge = null;
    if (f.hop > 0) {
      f.hop = Math.max(0, f.hop - dt);
      const v = (f.safe ? 330 : 150) * (f.hop / HOP);
      shove(f.way[0] * v, f.way[1] * v);
    }
    const all = [...f.foes, ...(f.boss ? [f.boss] : [])];
    const foe = near(all, me);
    if (!f.guard && !(f.swing > 0) && !(f.heavy > 0) && !(f.roll > 0) && !(f.hop > 0) && !(f.hurt > 0.85)) {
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
    const call = needs(f, t);
    if (call) return void comes(f, t, call);
    if (f.duo?.who?.id === "guts") thrownAt(f, t, dt);
    // The two of them at once: a line from the left and a line from the right.
    else if (f.duo) {
      const q = (f.boss && !f.foes.length ? f.boss : f.foes.find((h) => KINDS[h.kind].poise)) || { x: cx, y: cy };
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
            if (hits(h, 72) && bite(f, t, h, f.sure ? 4 : 3, me)) gain(f, 16);
          const r = f.boss;
          if (r && hits(r, 74)) {
            t.on.sound("strike", { n: 3, on: "iron", by: tool(f, t, me) });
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
            if (bite(f, t, h, (f.combo === 2 ? 2 : 1) + (f.focus > 0 ? 1 : 0), me)) gain(f, 12);
          }
        const r = f.boss;
        if (r && !f.struck.has(r) && hits(r, 54) && r.mode !== "dash" && !r.away) {
          f.struck.add(r);
          // On his feet he puts the sword in the way, and that sounds different.
          if (r.mode === "stalk" && !f.bare) t.on.sound("clang");
          else t.on.sound("strike", { n: 1, on: "iron", by: tool(f, t, me) });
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
          } else {
            // On his feet he simply puts it in the way.
            if (r.mode === "stalk") Object.assign(r, { warded: 0.45 }), Object.assign(f, { swing: 0, bounced: REBOUND, rest: 0.4, push: [-f.dir * 140, 0] });
            gain(f, 3);
          }
        }
      }
      for (const m of f.mates) {
        m.down = Math.max(0, (m.down || 0) - dt);
        if (m.pin > 0 || m.down) {
          m.trail = m.trail.filter((g) => (g.age += dt) < 0.4);
          continue;
        }
        const r = f.boss;
        const seen = f.foes.filter((h) => h.up >= 1 && !KINDS[h.kind].thin?.(h) && !/sink|under/.test(h.mode) && (h.kind !== "hands" || h.mode === "grab"));
        const open = r && !f.foes.length && (f.lesson ? f.lesson.hers(r) : r.mode === "reel") && r.mode !== "dash";
        // Guts looks after whatever is closest to Sebas.
        const prey = f.held || near(seen, m.id === "guts" ? me : m) || (open ? r : null);
        if (skill(m, seen, t, dt, f.fx, (q, n) => bite(f, t, q, n, m) && gain(f, 3))) {
          keep(m);
          continue;
        }
        assist(m, open ? [r] : f.foes, prey, t, dt, f.fx, (q, n) => {
          if (q !== r) return void (bite(f, t, q, n, m) && gain(f, 4));
          if (f.kind !== "duel") return cut(f, t, f.parried ? 2 : 1);
          t.on.sound("clang");
          impact(f.fx, r.x, r.y - 40, 1);
          const k = (f.said = (f.said || 0) + 1);
          if (k === 1) t.speak(m, "It just slides off him! All of it!", "scared");
          if (k === 4) t.speak(m, "Nothing! I might as well be DUSTING him!", "angry");
        });
        if (r?.mode === "reel" && m.cool > 0.5) m.cool = 0.12;
        keep(m);
      }
      apart(f.mates, me);
      // While he breathes, the rest of it goes at a quarter of the speed.
      if (f.focus > 0) dt *= 0.32;
      hunt(f, t, dt);
      if (f.boss && !f.over && !f.lesson?.rides(f, t, dt)) ride(f, t, dt);
      f.boss && (f.boss.warded = Math.max(0, (f.boss.warded || 0) - dt));
    }
    flying(f, t, dt);
    for (const q of f.ice) q.life -= dt;
    f.ice = f.ice.filter((q) => q.life > 0);
    for (const q of f.rings) {
      q.r += 118 * dt;
      if (Math.abs(floor(q, me) - q.r) < 8) wound(f, t, q);
    }
    f.rings = f.rings.filter((q) => q.r < 190);
    for (const q of f.falls)
      if ((q.clock -= dt) <= 0) {
        crack(f.fx, q.x, q.y);
        dust(f.fx, q.x, q.y, 6);
        t.on.sound("land", undefined, whence(t, q));
        if (floor(q, me) < 26) wound(f, t, Object.assign(q, { falls: true }));
      }
    f.falls = f.falls.filter((q) => q.clock > 0);
    if (f.over) return;
    const waves = WAVES[f.kind];
    // Between two of them it goes quiet, and that is the bad part.
    const more = !f.foes.length && f.wave + 1 < waves.length && f.kind !== "grave";
    if (more && !f.lull) {
      f.lull = 2.3;
      t.on.sound("howl");
      t.think(
        f.wave === 1
          ? "One left. Oh. That one’s the size of the sofa."
          : "They’ve stopped. ... No. They’re talking about me.",
      );
    }
    if (more && (f.lull -= dt) > 0) {
      if (f.lull < 1 && f.lull + dt >= 1) t.on.sound("low");
    } else if (!f.foes.length && f.wave < waves.length) {
      f.lull = 0;
      f.wave++;
      if (f.wave < waves.length) {
        if (f.kind === "grave") f.hp = Math.min(f.full, f.hp + 1);
        // A place can have something to say about who comes next.
        if (!next?.(t, f, () => summon(f, t, waves[f.wave]))) summon(f, t, waves[f.wave]);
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
      // The oak is the one thing here that's stronger than he is.
      if (trunk && !f.foes.length && !f.trunks && !f.oak && c && !(c.down > 0 || c.pin > 0) && r.mode === "stalk" && (f.alone = (f.alone || 0) + dt) > 5) {
        f.oak = true;
        f.oakAt = f.time;
        t.speak(c, "The OAK! Stand in front of it, and don’t be there when he comes!", "worried");
      }
      if (r.hp < 7) aside?.(t, f);
      const calls = r.hp < 8 ? (r.hp < 4 ? 2 : 1) : 0;
      if (calls > (r.called || 0) && r.hp > 0 && !f.duo) {
        r.called = calls;
        summon(f, t, calls === 1 ? ["hound", "hound"] : ["runner", "hound"]);
        t.speak(c, "Two more! Together, quick!", "worried");
      }
      if (r.hp <= 0) {
        f.over = true;
        return win(t, f);
      }
    }
    if (f.lesson?.tick(f, t, dt)) {
      f.over = true;
      thrown(t, f);
    }
  };

  // Paper has no weight, but it has edges.
  const flying = (f, t, dt) => {
    const { me } = t;
    for (const q of f.shots) {
      q.life -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt * 0.8;
      if (q.mine) {
        const h = f.foes.find((o) => o.up >= 1 && Math.abs(o.x - q.x) < 20 && Math.abs(o.y - q.y) < 20);
        if (h) (q.life = 0), bite(f, t, h, 2, me);
        continue;
      }
      if (Math.abs(q.x - me.x) > 14 || Math.abs(q.y - me.y) > 13) {
        // In half, if he happens to be swinging.
        if (f.swing > 0.08 && f.swing < 0.28 && dist(q, me) < 46 && (q.x - me.x) * f.dir > 0) (q.life = 0), scatter(f.fx, "paper", q.x, me.y, q.z, 9, f.dir, 1), t.on.sound("paper"), gain(f, 4);
        continue;
      }
      wound(f, t, { x: q.x - q.vx * 0.2, y: q.y, shot: q });
      if (!q.spared) (q.life = 0), scatter(f.fx, "paper", me.x, me.y, q.z, 6, -Math.sign(q.vx), 0.8);
    }
    f.shots = f.shots.filter((q) => q.life > 0);
  };
  const guardTarget = (t, f) => {
    const all = [...f.foes.filter((h) => h.up >= 1), ...(f.boss ? [f.boss] : [])];
    const threats = all.filter((h) => threatensPlayer(h, f, t.me));
    const active = near(threats.filter((h) => /^(leap|sweep|slam|dash|exhale)$/.test(h.mode)), t.me);
    const cue = readThreats(f, t.me, KINDS);
    return active || (cue?.sign === "hold" && cue) || near(threats, t.me) || near(f.shots, t.me);
  };
  // Up with it, facing whatever means it most.
  const guard = (t, f, on) => {
    f.hold = on;
    if (!on) {
      f.about = 0;
      f.guard = false;
      return;
    }
    if (f.over || f.guard || f.duo || f.save || f.held || f.broken > 0 || f.swing > 0.12 || f.heavy > 0 || f.roll > 0 || f.hop > 0.05 || f.hurt > 0.8) return;
    const q = guardTarget(t, f);
    if (q && dist(q, t.me) < 170) f.dir = q.x >= t.me.x ? 1 : -1;
    Object.assign(f, { guard: true, guardAt: f.time, level: q ? level(q) : 1, swing: 0 });
    t.on.sound("cloth");
  };
  // Everything a button can do.
  const swing = (t, f) => {
    if (f.save) return now(f, t);
    if (f.guard) f.guard = false;
    if (f.broken > 0 || f.bounced > 0) return;
    if (f.over || f.swing > 0.05 || f.roll > 0 || f.hop > 0.1 || f.rest > 0 || f.duo || f.heavy > 0) return;
    aim(t, f, 70);
    // Down, up, and then the point, if he keeps going.
    f.combo = f.time - (f.last ?? -9) < 0.62 ? (f.combo + 1) % 3 : 0;
    // Straight out of somebody else's blow, or straight out of a run.
    const answer = f.stood > f.time - 0.5 || (f.parried && f.boss?.mode === "reel" && !f.answered);
    f.answered = Boolean(f.parried && answer);
    f.cut = f.bare ? null : answer ? "answer" : Math.hypot(f.vx, f.vy) > 92 && !f.combo ? "rush" : null;
    if (answer) f.combo = 2;
    f.last = f.time;
    f.swing = SWING;
    f.struck = new Set();
    // A step goes with it, towards whoever it is meant for.
    const q = near([...f.foes.filter((h) => h.up >= 1), ...(f.boss ? [f.boss] : [])], t.me);
    const gap = q ? dist(q, t.me) : 0;
    f.lunge = q && gap > 30 && gap < 92 ? [((q.x - t.me.x) / gap) * 190, ((q.y - t.me.y) / gap) * 150] : [f.dir * 45, 0];
    f.rest = (t.vars.awake ? 0.34 : 0.38) + (f.combo === 2 ? (f.kit.feet ? 0.05 : 0.2) : 0) + (t.wx?.cold > 0.5 && !f.kit.warm ? 0.05 : 0);
    t.on.sound(f.bare ? "swipe" : f.combo === 2 ? "whoosh" : "swing");
    // They have eyes, most of them. Not twice running, and not the third blow.
    f.spam = [...f.spam.filter((at) => at > f.time - 2.6), f.time];
    for (const h of f.foes) {
      const ward = WARDS[h.kind];
      // The same thing over and over is easy to stand behind something for.
      if (ward && h.up >= 1 && /stalk|pant/.test(h.mode) && !(h.mode === "pant" && h.clock > 0.45) && dist(h, t.me) < 70 && !(h.shy > f.time) && !answer && !(f.focus > 0) &&
        (t.me.x - h.x) * h.dir > 0 && Math.random() < ward.odds + Math.max(0, f.spam.length - 3) * 0.11) {
        Object.assign(h, { mode: "ward", clock: ward.sec, long: ward.sec, shy: f.time + 3.2 });
        continue;
      }
      const kind = KINDS[h.kind];
      const d = dist(h, t.me) || 1;
      if (!kind.slip || h.up < 1 || h.mode !== "stalk" || h.wary > f.time || d > 62 || f.combo === 2) continue;
      if (Math.random() > kind.dodge) continue;
      h.wary = f.time + 2.4;
      kind.slip(h, { f, t, me: t.me, ux: (t.me.x - h.x) / d, uy: (t.me.y - h.y) / d });
    }
  };
  // A thumb on glass can't aim, so he turns to whoever is close.
  const aim = (t, f, reach) => {
    const q = near([...f.foes, ...(f.boss ? [f.boss] : [])], t.me);
    if (q && dist(q, t.me) < reach) f.dir = q.x >= t.me.x ? 1 : -1;
  };
  const duck = (t, f, kind) => {
    if (kind === "unblock") return guard(t, f, false);
    if (f.save && /strike|call|block|swing/.test(kind)) return now(f, t);
    if (f.over || f.duo || f.save || (f.broken > 0 && kind !== "eat")) return;
    if ((kind === "eat" || kind === "patch") && f.eating > f.time) return;
    if (kind === "block") return guard(t, f, true);
    const { me } = t;
    if (kind === "focus") {
      if (f.time < f.calmAt || f.swing > 0 || f.heavy > 0 || f.held) return;
      const long = f.steady ? 3.4 : 2.6;
      Object.assign(f, { focus: long, calm: f.time, calmAt: f.time + FOCUS, guard: false, breath: Math.min(f.lungs, f.breath + 1) });
      t.on.sound("breath");
      if (!f.calmed) t.think("In. ... Out. One line at a time, like everything else.");
      f.calmed = true;
      return;
    }
    if (f.guard && kind !== "block") f.guard = false;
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
      if (f.roll > 0 || f.hop > 0.05) return;
      let dx = 0;
      let dy = 0;
      for (const k of t.keys)
        if (/Left|KeyA/.test(k)) dx--;
        else if (/Right|KeyD/.test(k)) dx++;
        else if (/Up|KeyW/.test(k)) dy--;
        else if (/Down|KeyS/.test(k)) dy++;
      if (!dx && !dy && t.path?.length)
        [dx, dy] = [t.path[0].x - me.x, t.path[0].y - me.y];
      const all = [...f.foes.filter((h) => h.up >= 1), ...(f.boss ? [f.boss] : [])];
      const danger = near(all.filter((h) => /tell|leap|slam|under|wind|dash|raise/.test(h.mode)), me) || near(all, me);
      // Standing still, he gets out of the line of it, or simply backs off.
      if (!dx && !dy) {
        // Keep the original movement cost. Only automatic steering changes.
        const active = near(all.filter(h => /^(leap|slam|dash)$/.test(h.mode) && threatensPlayer(h, f, me)), me);
        const cue = readThreats(f, me, KINDS);
        const avoid = active || (cue?.sign !== "break" && cue) || near(all.filter(h => threatensPlayer(h, f, me)), me);
        const a = avoid?.aim;
        [dx, dy] = a ? [-a[1], a[0]] : avoid ? [me.x - avoid.x, me.y - avoid.y] : [-f.dir, 0];
        const out = { x: me.x + dx * 40, y: me.y + dy * 40 };
        if (a && dist(out, { x: cx, y: cy }) > dist(me, { x: cx, y: cy })) [dx, dy] = [-dx, -dy];
      }
      const d = Math.hypot(dx, dy) || 1;
      f.way = [dx / d, dy / d];
      if (danger) {
        const side = Math.sign((danger.x - me.x) * f.way[1] - (danger.y - me.y) * f.way[0]);
        f.habit = f.habit * 0.55 - side * 0.45;
      }
      // A blow he has only thought about can still be called off.
      f.heavy = f.swing = 0;
      f.rest = Math.min(f.rest, 0.1);
      f.close = false;
      t.stop();
      if (f.held) loosen(f);
      // A step is enough for teeth. For anything the size of a wardrobe, or if
      // he asks twice, he goes over his shoulder.
      const big = (danger && (BIG(danger) || (danger === f.boss && /wind|dash|raise/.test(danger.mode)))) || f.time - (f.stepped ?? -9) < 0.42;
      const cost = big ? 2 : 1;
      f.puffed = f.time + 0.45;
      if (f.breath < cost) {
        // Nothing left in him: a stumble, and it doesn't save him.
        Object.assign(f, { hop: HOP, safe: false });
        if ((f.wheezed || 0) < f.time) t.think("Can’t... breathe... in a second.");
        f.wheezed = f.time + 9;
        return void t.on.sound("cloth");
      }
      f.breath -= cost;
      if (!big) {
        Object.assign(f, { hop: HOP, safe: true, stepped: f.time });
        dust(f.fx, me.x, me.y, 3);
        return void t.on.sound("whoosh");
      }
      f.roll = ROLL;
      f.stepped = -9;
      if (Math.abs(dx) > 0.2) f.dir = dx > 0 ? 1 : -1;
      dust(f.fx, me.x, me.y, 5);
      t.on.sound("tumble");
    } else if (kind === "call" && f.mates.length) {
      const free = f.mates.filter((m) => !(m.flick || m.whole > 0));
      // Whoever didn't have the last one.
      const who = free.find((m) => m !== f.lastWith) || free[0] || f.mates[0];
      if (f.meter < 100 || f.kind === "duel") {
        if ((f.asked || 0) > f.time) return;
        f.asked = f.time + 3;
        return void t.speak(who, who.id === "guts" ? "Not yet." : "Not yet! Tire him out first!", who.id === "guts" ? "calm" : "worried");
      }
      f.meter = 0;
      f.calls = f.time + 0.3;
      who.pin = who.down = 0;
      f.lastWith = who;
      const q = f.foes.find((h) => KINDS[h.kind].poise) || near(f.foes, me) || f.boss;
      f.duo = { at: 0, hits: 0, who, q, to: { x: q?.x ?? cx, y: q?.y ?? cy }, side: q && q.x < me.x ? -1 : 1 };
      Object.assign(who, { swing: 0, brace: 0, parry: 0 });
      t.speak(who, who.id === "guts" ? ["Run at me.", "Up."][(f.time | 0) % 2] : CALLS[(f.time | 0) % 3], who.id === "guts" ? "calm" : "excited");
      t.on.sound("light");
    } else if (kind === "patch" && f.hp < f.full && Number(t.vars.plaster) > 0) {
      // On first, and then you carry on.
      t.give("plaster", -1);
      f.hp = Math.min(f.full, f.hp + 3);
      f.rest = 0.7;
      f.eating = f.time + 0.7;
      smear(t, "sebas", "plaster");
      t.on.sound("paper");
      t.think("On first. Then carry on. She said it in that order.");
    } else if (kind === "eat" && f.hp < f.full) {
      const id = MEAL.find((k) => Number(t.vars[k]) > 0);
      if (!id) return;
      t.give(id, -1);
      f.hp = Math.min(f.full, f.hp + 2 + (f.kit.meal || 0));
      f.rest = 0.7;
      f.eating = f.time + 0.7;
      t.on.sound("bite");
      t.think("Still warm. Nobody tells you how much of courage is lunch.");
    }
  };
  const show = (t, f) =>
    t.vitals(
      f && !f.gone
        ? {
            over: Boolean(f.over),
            usingItem: f.eating > f.time,
            hp: f.hp,
            full: f.full,
            steady: f.steady,
            breath: Math.floor(f.breath * 20) / 20,
            guardResult: f.guardFeedback?.until > f.time && !f.save && !f.over ? f.guardFeedback.text : null,
            lungs: f.lungs,
            firm: f.kit.brace ? !f.firm : null,
            meter: f.mates.length && f.kind !== "duel" ? Math.round(f.meter) : null,
            now: Boolean(f.save && !f.save.done),
            guard: f.guard,
            calm: f.kind === "duel" ? null : Math.round(Math.min(1, 1 - (f.calmAt - f.time) / FOCUS) * 20) * 5,
            foe: f.boss ? "The rider" : KINDS[(f.foes.find((h) => KINDS[h.kind].poise) || f.foes[0])?.kind]?.name || "",
            bare: Boolean(f.bare),
            due: f.due || null,
            // The first time there's nothing to count down. There's only a way out.
            aim: f.lesson?.aim || null,
            left: f.boss
              ? Math.max(0, f.boss.hp / f.boss.full)
              : ((h) => (h ? h.hp / h.full : f.foes.reduce((n, q) => n + q.hp, 0) / f.total || 0))(f.foes.find((h) => h.kind === "difference")),
            food: meals(t.vars),
            plaster: f.hp < f.full ? Number(t.vars.plaster) || 0 : 0,
          }
        : null,
    );

  // --------------------------------------------------------------- the picture
  const self = (f, t) => {
    const { me } = t;
    if (f.down) return fallen(me, t, f.down);
    if (f.won) f.wonAt ??= t.time;
    const since = f.won ? t.time - f.wonAt : 0;
    const act = f.won
      ? f.kit.feet
        ? { kind: "lower", k: Math.min(1, since / 1.8) }
        : since < 2.6 ? { kind: "spent" } : { kind: "lower", k: 1 }
      : f.roll > 0
          ? { kind: "roll", k: 1 - f.roll / ROLL }
          : f.hop > 0
            ? { kind: "hop", k: 1 - f.hop / HOP, n: Math.sign(f.way[0] * f.dir) }
          : f.rises > f.time
              ? { kind: "rise", k: 1 - (f.rises - f.time) / 1.1 }
          : f.hurt > 0.8
            ? { kind: "hurt", k: (1.15 - f.hurt) / 0.35 }
            : f.air > 0
              ? { kind: "fly", k: (f.duo?.at - 0.5) / 0.48 }
            : f.broken > 0
              ? { kind: "broken", k: 1 - f.broken / BROKEN }
            : f.turned > f.time
              ? { kind: "turned", k: 1 - (f.turned - f.time) / 0.38, n: f.level }
            : f.bounced > 0
              ? { kind: "rebound", k: 1 - f.bounced / REBOUND }
            : f.guard || f.save
              ? { kind: "guard", n: f.save ? 1 : f.level, hit: Math.max(0, 1 - (f.time - f.nick) / 0.32), bare: f.bare }
            : f.heavy > 0
              ? { kind: "strike", k: 1 - f.heavy / STRIKE }
              : f.swing > 0
                ? { kind: f.bare ? "punch" : f.cut || "cut", k: 1 - f.swing / SWING, n: f.combo }
                : f.eating > f.time
                  ? { kind: "eat", k: 1 - (f.eating - f.time) / 0.7, bare: true }
                : f.calls > f.time
                  ? { kind: "call", k: 1 - (f.calls - f.time) / 0.5 }
                : f.time - (f.calm ?? -9) < 0.45
                  ? { kind: "focus", k: (f.time - f.calm) / 0.45 }
                : f.stood > f.time
                  ? { kind: "brace", k: 1 - (f.stood - f.time) / 0.5 }
                  : { kind: "idle", n: f.hp <= 2 ? 1 : 0 };
    const duel = f.kind === "duel";
    const drawn = puppet(me, { ...act, style: f.kit.feet ? "taught" : "raw" }, {
      sheet: me.sheet,
      dir: f.dir,
      walks: !f.over && (me.moving || Boolean(f.duo)) && !(f.roll > 0 || f.hop > 0),
      metal: act.bare ? null : duel ? (f.stick ? METAL.stick : null) : f.kind === "grave" ? [...SLAB.slice(0, 5), 6] : METAL.silver,
      long: duel ? 24 : f.kind === "grave" ? 40 : 30,
      time: t.time,
      white: f.hurt > 1.05 && !t.reduced ? 0.55 : 0,
      still: t.reduced,
    });
    return f.air > 0 ? { ...drawn, y: drawn.y - Math.round(f.air) } : drawn;
  };
  const actors = (f, time, t, art) => {
    const list = [];
    for (const h of f.foes) list.push(picture(h, t, time));
    f.dead = f.dead?.filter((h) => going(h, t));
    for (const h of f.dead || []) list.push(picture(h, t, time));
    const r = f.boss;
    if (r && !r.gone) {
      const to = r.aim ? Math.sign(r.aim[0]) || 1 : r.face || 1;
      if (/stalk|wind|dash/.test(r.mode)) r.dir = to;
      list.push(knight(r, t, r.warded > 0 && r.mode === "stalk" ? "ward" : r.stuck ? "pin" : r.mode === "reel" && r.hp < 3 ? "stagger" : r.mode));
    }
    for (const m of f.mates)
      list.push(
        ...drawPartner(m, t, {
          glance: glanceTarget(f, m, trunk),
          metal: f.kind === "last" ? METAL.iron : null,
          foe: near([...f.foes, ...(r ? [r] : [])], m),
          act: f.won ? partnerWon(m, t.time - (f.wonAt ?? t.time)) : withHim(f, m),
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
    for (const q of f.shots) list.push({ img: sheets()[Math.floor(((time * 9 + q.off) % 8 + 8) % 8)], x: q.x, y: q.y - q.z + 11, z: q.y, shade: 7, shadeY: q.y });
    return list;
  };
  // She wipes it and puts it away. He puts his in the ground and stays.
  const withHim = (f, m) => {
    if (f.duo?.who === m && m.id === "guts" && f.duo.at < 1.05) return { kind: "offer", k: Math.min(1, f.duo.at / 0.62) };
    if (f.save?.m === m && !f.save.done) return { kind: m.id === "guts" ? "brace" : "parry", k: m.id === "guts" ? 0.7 : 0.5, n: 2 };
    return null;
  };
  const partnerWon = (m, s) => (m.id === "guts" ? { kind: "plant", k: Math.min(1, s / 1.2) } : s < 2.6 ? { kind: "wipe", k: Math.min(1, s / 2.6) } : { kind: "idle", bare: true });
  const me0 = (t, f) => (f.dir > 0 ? t.me.sheet.sitRight : t.me.sheet.sitLeft);
  const sparks = (g, t, f) => {
    drawImpacts(g, f.fx, ...t.origin);
    if (!f.over)
      for (const h of [...f.foes, ...(f.boss ? [f.boss] : [])])
        if (h.sign) drawSign(g, h.sign, h.x - t.origin[0], h.y - t.origin[1] - headOver(h, f) + (t.reduced ? 0 : Math.round(Math.sin(t.time * 9))), h === f.priority);
    f.lesson?.over(g, t, f);
    const s = f.save;
    if (!s || s.done || f.over) return;
    const x = t.me.x - t.origin[0], y = t.me.y - 30 - t.origin[1];
    const ready = assistPhase(s) === "ready";
    const radius = 27 + Math.max(0, 1 - s.at / CLOSES) * 44;
    // Never let the shrinking rim fill the two missing arcs after the window.
    if (!t.reduced && radius > 31) circle(g, x, y, radius, "#ffffff", 0.85, false);
    circle(g, x, y, 27, ready ? "#fff0c4" : "#ffcf70", 1, !ready);
  };
  const circle = (g, x, y, r, color, alpha, gaps) => {
    g.globalAlpha = alpha;
    g.fillStyle = color;
    const n = Math.ceil(r * 2 * Math.PI);
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * 2 * Math.PI;
      if (gaps && Math.abs(Math.sin(angle)) < 0.18) continue;
      g.fillRect(Math.round(x + Math.cos(angle) * r) - 1, Math.round(y + Math.sin(angle) * r) - 1, 2, 2);
    }
    g.globalAlpha = 1;
  };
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
    for (const q of f.ice) {
      const wide = q.r * Math.min(1, q.life * 1.5);
      g.fillStyle = "#cfe8fa";
      for (let dy = -Math.round(wide * 0.55); dy <= wide * 0.55; dy += 2) {
        const w = Math.sqrt(Math.max(0, 1 - (dy / (wide * 0.56)) ** 2)) * wide;
        g.globalAlpha = 0.34;
        g.fillRect(Math.round(q.x - w - ox), Math.round(q.y + dy - oy), Math.round(w * 2), 2);
      }
      g.globalAlpha = 0.8;
      for (let i = 0; i < 5; i++) g.fillRect(Math.round(q.x - ox + Math.cos(i * 2.4) * wide * 0.6), Math.round(q.y - oy + Math.sin(i * 2.4) * wide * 0.3), 6 - (i % 3), 1);
    }
    // They have agreed on something. It goes straight through him.
    if (f.link) {
      const [a, b] = f.link.pair;
      g.fillStyle = f.kind === "grave" ? "#ff8a5c" : "#bfe6ff";
      g.globalAlpha = 0.75;
      for (let i = 0; i <= 1; i += 0.045) g.fillRect(Math.round(lerp(a.x, b.x, i) - ox) - 1, Math.round(lerp(a.y, b.y, i) - oy), 4, 2);
    }
    f.lesson?.paint(f, t, (x, y, w, color, alpha, gap) => loop(g, x - ox, y - oy, w, color, alpha, gap));
    if (f.focus > 0) loop(g, t.me.x - ox, t.me.y - oy, 20 + f.focus * 12, "#ffcf70", 0.7, 2);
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
    const ink = {
      loop: (x, y, w, color, alpha) => loop(g, x - ox, y - oy, w, color, alpha),
      dot(x, y, w, color, alpha) {
        g.globalAlpha = alpha;
        g.fillStyle = color;
        g.fillRect(Math.round(x - ox - w / 2), Math.round(y - oy - w / 2), w, Math.max(2, w - 1));
      },
    };
    for (const h of f.foes) if (h.up >= 1) warning(h, ink, t.time);
    for (const q of f.falls) {
      const k = Math.min(1, Math.max(0, q.clock / q.long));
      const hue = r ? "#bfe6ff" : "#ff8a5c";
      ink.loop(q.x, q.y, 26, hue, 0.8);
      ink.loop(q.x, q.y, 26 * k, hue, 0.4);
      // It has been falling for a while by the time he looks up.
      for (let i = 0; i < 9; i++) ink.dot(q.x + Math.sin(i * 2 + t.time * 5) * 3, q.y - k * 230 - i * 4, 4, r ? "#dff1ff" : i % 3 ? "#e3dac7" : "#a8352a", 0.9);
    }
    if (f.held) ink.loop(t.me.x, t.me.y, 18, "#ff8a5c", 0.9);
    g.globalAlpha = 1;
  };
  const veil = (g, t, f) => {
    if (f.focus > 0 && !f.over) {
      g.globalAlpha = 0.16 * Math.min(1, f.focus * 2);
      g.fillStyle = "#101a33";
      g.fillRect(0, 0, t.w, t.h);
      g.globalAlpha = 1;
    }
    if (!(f.hurt > 0.85) || f.over) return;
    g.globalAlpha = t.reduced ? 0.12 : 0.25;
    g.fillStyle = "#6fa4d8";
    g.fillRect(0, 0, t.w, t.h);
    g.globalAlpha = 1;
  };
  // Nobody runs with a sword over their head.
  const pace = (f) =>
    f.over || f.held || f.hop > 0 || f.roll > 0 || f.duo || f.save || f.stop > 0
      ? 0
      : f.broken > 0
        ? 0.15
      : f.guard
        ? 0.4
      : f.heavy > 0
        ? 0.12
        : f.swing > 0
          ? 0.45
          : f.hurt > 0.8
            ? 0.3
            : f.slick
              ? 0.6
              : 1;
  return { rise, start, tick, swing, duck, show, actors, paint, veil, sparks, pace, keep };
}
