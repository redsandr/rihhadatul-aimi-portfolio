// A piece of string, and what it does to her. The string is a real one: it has
// a length, it drags over the floor, and it flies when it is flicked. She is a
// hunter with a plan, up to the moment she isn't.
import { live } from "../kitten.js";
import { free, pose } from "./gerak.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const N = 23;
const LONG = 112;
const SEG = LONG / (N - 1);
const STEP = 1 / 240;
// Where there is floor and nothing to trip over.
const RUG = [146, 160, 348, 298];
const LINES = {
  miss: ["Missed.", "Ooh. So close.", "The rug got in her way."],
  got: ["Got it. She has no idea what to do with it now.", "Again? All right, again.", "She won’t let go of it."],
  air: ["Out of the air. Show-off."],
};

export function string(t, cat, state, AREA = RUG) {
  const { me } = t;
  const side = () => (me.face === "left" ? -1 : 1);
  const s = { mode: "watch", t: 0, keen: 0, got: 0, miss: 0, tug: 0, lift: 0, flick: 0, vx: 0, vy: 0, wag: 0, left: 0, clock: 0 };
  const hold = { x: me.x + side() * 13, y: me.y, z: 32 };
  const pts = Array.from({ length: N }, (_, i) => {
    const p = { x: hold.x + side() * i * 1.6, y: hold.y + (i % 3) - 1, z: Math.max(0, hold.z - i * 3) };
    return Object.assign(p, { px: p.x, py: p.y, pz: p.z });
  });
  const tip = Object.assign(pts[N - 1], { vx: 0, vy: 0, vz: 0 });
  const nth = { miss: 0, got: 0 };
  const set = (mode, more) => Object.assign(s, { mode, t: 0 }, more);
  me.act = null;
  const reach = pose(me, { hand: [13, -31], lean: 2, squash: 0, walk: true }, 0.3);

  const it = {
    world: true,
    from: { x: cat.x + (cat.x < me.x ? 26 : -26), y: cat.y + 6 },
    quick: 170,
    say: "It’s only string. She doesn’t care.",
    hint: "Drag it slowly over the floor. Flick it, and it flies.",
    leave: "Put the string away",
    left: "done",
    tick(dt, hand) {
      s.clock += dt;
      s.t += dt;
      reach(dt);
      his(dt, hand);
      for (let left = Math.min(dt, 0.05); left > 0; left -= STEP) rope(STEP, hand);
      s.pace = (s.pace || 0) + (Math.hypot(tip.vx, tip.vy, tip.vz) - (s.pace || 0)) * Math.min(1, dt * 10);
      hers(dt, hand);
      // Three is a game. After that she has made her point.
      if ((s.got >= 3 || s.got + s.miss >= 7 || s.clock > 75) && s.mode === "watch" && s.t > 0.4) set("done");
    },
    draw(g, hand, ox, oy) {
      if (Math.hypot(hand.x - tip.x, hand.y - tip.y) < 16 || s.mode === "hold") return;
      g.globalAlpha = 0.6;
      g.fillStyle = "#fff6d0";
      g.fillRect(Math.round(hand.x - ox) - 1, Math.round(hand.y - oy) - 1, 3, 3);
      g.globalAlpha = 1;
    },
  };
  // His end. The arm goes where the string goes, and the wrist does the flicking.
  function his(dt, hand) {
    const goal = { x: clamp(hand.x, AREA[0] - 20, AREA[2] + 20), y: clamp(hand.y, AREA[1], AREA[3] + 20) };
    if (Math.abs(goal.x - me.x) > 14) me.face = goal.x < me.x ? "left" : "right";
    const d = far(me, goal);
    // Too short: a step closer. Never one onto the cat.
    s.walks = d > (s.walks ? 84 : 104);
    if (s.walks && far(cat, me) > 26) {
      const [dx, dy] = [((goal.x - me.x) / d) * 62 * dt, ((goal.y - me.y) / d) * 62 * dt];
      if (!t.blocked(me.x + dx, me.y)) me.x += dx;
      if (!t.blocked(me.x, me.y + dy)) me.y += dy;
      me.step = (me.step || 0) + Math.hypot(dx, dy);
      me.moving = true;
    } else (me.moving = false), (me.step = 0);
    s.flick = Math.max(0, s.flick - dt * 2.6);
    if (hand.speed > 420) s.flick = Math.min(1, s.flick + dt * 7);
    s.lift += (s.flick - s.lift) * Math.min(1, dt * 14);
    const lean = clamp((goal.y - me.y) / 40, -1, 1);
    const at = [13 + s.lift * 2, -31 - s.lift * 11 + lean * 4];
    if (me.act?.kind === "pose") {
      const h = me.act.hand;
      h[0] += (at[0] - h[0]) * Math.min(1, dt * 12);
      h[1] += (at[1] - h[1]) * Math.min(1, dt * 12);
      Object.assign(hold, { x: me.x + side() * h[0], y: me.y, z: -h[1] });
    }
    s.goal = goal;
  }
  function rope(dt, hand) {
    const mine = s.mode === "hold";
    if (mine) {
      const w = Math.sin(s.t * 24) * (s.t % 1.4 < 0.8 ? 1.5 : 0);
      const to = { x: cat.x + cat.dir * 9 + w, y: cat.y + 1, z: 5 };
      for (const k of ["x", "y", "z"]) (tip[k] += (to[k] - tip[k]) * 0.2), (tip[`v${k}`] = 0);
    } else {
      // The loose end is on a spring, so it swings past and comes back.
      let [gx, gy] = [s.goal.x, s.goal.y];
      const d = Math.hypot(gx - hold.x, gy - hold.y) || 1;
      const flat = Math.sqrt(Math.max(1, (LONG - 4) ** 2 - hold.z ** 2));
      if (d > flat) (gx = hold.x + ((gx - hold.x) / d) * flat), (gy = hold.y + ((gy - hold.y) / d) * flat);
      const floor = tip.z < 0.6;
      const drag = floor ? 13 : 7;
      tip.vx += ((gx - tip.x) * 120 - tip.vx * drag) * dt;
      tip.vy += ((gy - tip.y) * 120 - tip.vy * drag) * dt;
      tip.vz += (s.flick * 1500 - 620) * dt - tip.vz * 3 * dt;
      tip.x += tip.vx * dt;
      tip.y += tip.vy * dt;
      tip.z = clamp(tip.z + tip.vz * dt, 0, 40);
      if (!tip.z && tip.vz < 0) tip.vz *= -0.3;
    }
    for (let i = 1; i < N - 1; i++) {
      const p = pts[i];
      const f = p.z < 0.4 ? 0.965 : 0.992;
      const [vx, vy, vz] = [(p.x - p.px) * f, (p.y - p.py) * f, (p.z - p.pz) * 0.992];
      Object.assign(p, { px: p.x, py: p.y, pz: p.z, x: p.x + vx, y: p.y + vy, z: Math.max(0, p.z + vz - 520 * dt * dt) });
    }
    Object.assign(pts[0], hold);
    for (let k = 0; k < 5; k++)
      for (let i = 0; i < N - 1; i++) {
        const [p, q] = [pts[i], pts[i + 1]];
        const [dx, dy, dz] = [q.x - p.x, q.y - p.y, q.z - p.z];
        const len = Math.hypot(dx, dy, dz) || 1;
        // String gives, it never pushes.
        if (len <= SEG) continue;
        const a = i ? 0.5 : 0;
        const b = i < N - 2 ? 0.5 : 0;
        const off = (len - SEG) / len / (a + b || 1);
        (p.x += dx * off * a), (p.y += dy * off * a), (p.z = Math.max(0, p.z + dz * off * a));
        (q.x -= dx * off * b), (q.y -= dy * off * b), (q.z = Math.max(0, q.z - dz * off * b));
      }
  }
  // ------------------------------------------------------------------- her side
  const near = (x, y) => clamp(x, AREA[0], AREA[2]) === x && clamp(y, AREA[1], AREA[3]) === y && !t.blocked(x, y);
  function moves(dt) {
    const [nx, ny] = [cat.x + s.vx * dt, cat.y + s.vy * dt];
    // Wherever she starts, she can always get back onto the floor they play on.
    const out = (x, y) => Math.max(AREA[0] - x, x - AREA[2], 0) + Math.max(AREA[1] - y, y - AREA[3], 0);
    const may = (x, y) => near(x, y) || (out(cat.x, cat.y) > 0 && out(x, y) < out(cat.x, cat.y));
    if (may(nx, cat.y)) cat.x = nx;
    else s.vx *= -0.2;
    if (may(cat.x, ny)) cat.y = ny;
    else s.vy *= -0.2;
    const v = Math.hypot(s.vx, s.vy);
    cat.v = v < 6 ? 0 : v;
    cat.step = (cat.step || 0) + v * dt;
    if (v > 12) {
      const flat = Math.abs(s.vx) > Math.abs(s.vy) * 0.75;
      cat.face = flat ? (s.vx < 0 ? "left" : "right") : s.vy < 0 ? "up" : "down";
      if (flat) cat.dir = s.vx < 0 ? -1 : 1;
    }
  }
  // Steering, not teleporting: she has weight, and she runs a little too far.
  const heads = (dt, to, top, pull) => {
    const d = Math.hypot(to.x - cat.x, to.y - cat.y) || 1;
    const want = Math.min(top, d * 5);
    const [ax, ay] = [((to.x - cat.x) / d) * want - s.vx, ((to.y - cat.y) / d) * want - s.vy];
    const a = Math.hypot(ax, ay) || 1;
    const k = Math.min(1, (pull * dt) / a);
    (s.vx += ax * k), (s.vy += ay * k);
  };
  const slows = (dt, k) => ((s.vx *= Math.exp(-k * dt)), (s.vy *= Math.exp(-k * dt)));
  const turns = () => Math.abs(tip.x - cat.x) > 5 && (cat.dir = tip.x < cat.x ? -1 : 1);
  function hers(dt, hand) {
    const gap = Math.hypot(tip.x - cat.x, tip.y - cat.y);
    const fast = s.pace;
    live(cat, dt, Math.hypot(s.vx, s.vy));
    // Her eyes are on it from the first second to the last.
    const up = clamp((10 - tip.z) / 8, -3, 2);
    cat.peer = /hold|zoom|done/.test(s.mode) ? null : [clamp(((tip.x - cat.x) * cat.dir) / 12, -2, 3), Math.round(up + clamp((tip.y - cat.y) / 24, -1, 1)), 1];
    cat.prowl = 0;
    cat.pose = null;
    if (s.mode === "watch") {
      slows(dt, 12);
      cat.still = Math.min(cat.still, 5);
      if (s.t > 0.12) turns();
      if (gap < 150) s.keen += dt * (fast > 24 ? 1.6 + fast / 160 : 0.35);
      if (s.keen > 1 && s.t > 0.3) set(gap > 62 ? "stalk" : "ready", { left: 0.4 + Math.random() * 0.5, keen: 0 });
      else if (gap < 26 && fast > 20) set("bat", { left: 0.9, hits: 0 });
    } else if (s.mode === "stalk") {
      // It moves, she stops. It stops, she moves. Flat as a rug, either way.
      const frozen = fast > 40 && fast < 190;
      if (frozen) slows(dt, 14);
      else heads(dt, tip, 40, 260);
      cat.prowl = 1;
      cat.still = 0.2;
      if (gap > 5 && Math.hypot(s.vx, s.vy) < 12) turns();
      if (fast > 260 && s.t > 0.25) set("chase");
      else if (gap < 56) set("ready", { left: 0.35 + Math.random() * 0.55 });
      else if (s.t > 7) set("chase");
    } else if (s.mode === "ready") {
      slows(dt, 14);
      turns();
      cat.still = 0.2;
      s.wag += dt;
      cat.pose = { low: 0.9, hip: s.t > 0.12 ? Math.round(Math.sin(s.t * 27) * 1.4) : 0, tail: 0, px: 1, py: Math.min(0, Math.round(up)), wide: 1 };
      if (gap > 88) set("chase");
      else if (s.t > s.left) leap(gap);
    } else if (s.mode === "chase") {
      heads(dt, { x: tip.x + tip.vx * 0.08, y: tip.y + tip.vy * 0.08 }, 205, 900);
      if (gap < 46) leap(gap);
      else if (s.t > 3.4) set("watch", { keen: 0.2 });
    } else if (s.mode === "leap") {
      const k = Math.min(1, s.t / s.sec);
      cat.up = Math.sin(k * Math.PI) * s.high;
      cat.pose = { pitch: Math.round(Math.cos(k * Math.PI) * 4) / 4, hop: k > 0.12 && k < 0.88 ? 3 : 0, wide: 1 };
      // Something in the air is something to hit in the air.
      if (k > 0.35 && k < 0.8 && tip.z > 12 && gap < 17) {
        cat.up = 0;
        caught("air");
      } else if (k >= 1) lands(gap);
    } else if (s.mode === "land") {
      slows(dt, 7);
      cat.pose = { low: 0.8 * Math.max(0, 1 - s.t * 4), tail: s.t > 0.2 ? 1 : 0 };
      if (s.t > 0.3) set("watch", { keen: 0.35 });
    } else if (s.mode === "bat") {
      slows(dt, 12);
      turns();
      cat.still = Math.max(1, Math.min(cat.still, 3));
      const beat = Math.floor(s.t * 7.5);
      const high = tip.z > 9;
      cat.pose = high ? { lie: "tall", beat: beat % 2 } : { paw: [0, tip.z > 3 ? 2 : 1, 1, 0][beat % 4], wide: 1, px: 1 };
      if (beat !== s.beat) {
        s.beat = beat;
        if (gap < 28 && beat % 4 === 1) {
          s.hits++;
          t.on.sound("cloth");
          tip.vx += cat.dir * (90 + Math.random() * 90);
          tip.vy += (Math.random() - 0.5) * 160;
          tip.vz += 60;
        }
      }
      if (gap > 44) set("watch", { keen: 0.6 });
      else if (s.hits >= 3 && s.t > s.left) leap(gap);
    } else if (s.mode === "hold") {
      slows(dt, 10);
      // On her side with it, back feet going. If he pulls, she comes along.
      const kick = s.t % 1.4 < 0.8;
      cat.still = 1;
      cat.pose = { lie: "kick", beat: kick ? Math.floor(s.t * 13) % 2 : 0 };
      const pull = Math.hypot(hand.x - tip.x, hand.y - tip.y);
      s.tug += Math.hypot(hand.dx, hand.dy);
      if (pull > 26) {
        const k = Math.min(26, (pull - 26) * 0.6);
        s.vx += (((hand.x - tip.x) / pull) * k - s.vx) * Math.min(1, dt * 8);
        s.vy += (((hand.y - tip.y) / pull) * k - s.vy) * Math.min(1, dt * 8);
        if (near(cat.x + s.vx * dt, cat.y + s.vy * dt)) (cat.x += s.vx * dt), (cat.y += s.vy * dt);
      }
      cat.v = 0;
      if ((s.t > 1.3 && s.tug > 110) || s.t > 4.2) {
        tip.vz = 90;
        t.on.sound("cloth");
        // Off, for no reason, at full speed. Then back, as if nobody saw.
        const spots = [[0.09, 0.87], [0.91, 0.14], [0.91, 0.91], [0.12, 0.12], [0.51, 0.07]].map(([a, b]) => [AREA[0] + a * (AREA[2] - AREA[0]), AREA[1] + b * (AREA[3] - AREA[1])]).filter(([x, y]) => Math.hypot(x - cat.x, y - cat.y) > 80 && near(x, y));
        const [x, y] = spots[Math.floor(Math.random() * spots.length)] || [cat.x, cat.y];
        set(s.got % 2 || s.got > 2 ? "zoom" : "land", { to: { x, y }, turns: 2, tug: 0 });
        it.hint = "Let it lie still, and she’ll come for it.";
      }
      return;
    } else if (s.mode === "zoom") {
      heads(dt, s.to, 235, 1100);
      cat.pose = null;
      if (Math.hypot(s.to.x - cat.x, s.to.y - cat.y) < 26 || s.t > 1.5) {
        if (--s.turns > 0) (s.to = { x: clamp(AREA[0] + AREA[2] - s.to.x, AREA[0] + 12, AREA[2] - 12), y: clamp(AREA[1] + AREA[3] - s.to.y, AREA[1] + 12, AREA[3] - 12) }), (s.t = 0);
        else set("land");
      }
    } else if (s.mode === "done") {
      slows(dt, 9);
      cat.v = 0;
      cat.still = 1;
      if (s.t < 0.25) cat.pose = { low: 1 };
      else {
        if (!s.flat) (s.flat = true), t.on.sound("land"), (it.say = "She’s done. The floor has her now.");
        cat.pose = { lie: "flop", beat: Math.floor(s.t * 2) % 2, blink: s.t > 1.5 };
      }
      if (s.t > 2.8) it.over = "done";
      return;
    }
    moves(dt);
  }
  function leap(gap) {
    // At where it will be. Usually.
    const sec = 0.26 + Math.min(70, gap) / 330;
    const to = { x: tip.x + tip.vx * 0.12 - cat.dir * 8, y: tip.y + tip.vy * 0.12 + 1 };
    turns();
    const d = Math.hypot(to.x - cat.x, to.y - cat.y) || 1;
    const go = Math.min(d, 78) / sec;
    set("leap", { sec, high: 9 + Math.min(70, gap) * 0.13 + Math.min(12, tip.z * 0.6), vx: ((to.x - cat.x) / d) * go, vy: ((to.y - cat.y) / d) * go });
    t.on.sound("jump");
  }
  function lands(gap) {
    cat.up = 0;
    t.on.sound("land");
    if (gap < 19 && tip.z < 12) return caught("got");
    s.miss++;
    if (gap < 30) return set("bat", { left: 0.5, hits: 0, beat: -1 });
    it.say = LINES.miss[nth.miss++ % 3];
    set("land");
  }
  function caught(how) {
    s.got++;
    cat.up = 0;
    turns();
    it.say = how === "air" ? LINES.air[0] : LINES.got[nth.got++ % 3];
    it.hint = "She’s got it. Tug, and she’ll let go. Probably.";
    set("hold", { tug: 0 });
  }
  // ------------------------------------------------------------- how it looks
  state.rope = (list) => {
    const px = (g, ox, oy, a, b, c, lift, w = 1) => {
      const [x0, y0, x1, y1] = [a.x - ox, a.y - a.z * lift - oy, b.x - ox, b.y - b.z * lift - oy].map(Math.round);
      const m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      g.fillStyle = c;
      for (let k = 0; k <= m; k++) g.fillRect(Math.round(x0 + ((x1 - x0) * k) / m), Math.round(y0 + ((y1 - y0) * k) / m), 1, w);
    };
    for (let i = 0; i < N - 1; i += 2) {
      const run = pts.slice(i, i + 3);
      const z = i < 4 ? me.y + 0.4 : run.reduce((n, p) => n + p.y, 0) / run.length;
      list.push({
        z,
        draw(g, ox, oy) {
          g.globalAlpha = 0.35;
          for (let j = 0; j < run.length - 1; j++) if (run[j].z > 1.5) px(g, ox, oy, run[j], run[j + 1], "#1d1724", 0);
          g.globalAlpha = 1;
          for (let j = 0; j < run.length - 1; j++) px(g, ox, oy + 1, run[j], run[j + 1], "#3a1c22", 1);
          for (let j = 0; j < run.length - 1; j++) px(g, ox, oy, run[j], run[j + 1], "#f0826a", 1);
        },
      });
    }
    // A knot, and two ends that trail behind it.
    list.push({
      z: s.mode === "hold" ? cat.y + 0.8 : tip.y + 0.5,
      draw(g, ox, oy) {
        const [x, y] = [Math.round(tip.x - ox), Math.round(tip.y - tip.z - oy)];
        const q = pts[N - 3];
        const a = Math.atan2(tip.y - tip.z - q.y + q.z, tip.x - q.x);
        g.globalAlpha = 0.35;
        g.fillStyle = "#1d1724";
        g.fillRect(x - 3, Math.round(tip.y - oy) + 2, 7, 2);
        g.globalAlpha = 1;
        for (const [c, o] of [["#1d1724", 1], ["#f0826a", 0]])
          for (const e of [-0.5, 0.5])
            for (let i = 2; i < 7; i++) {
              g.fillStyle = c;
              g.fillRect(Math.round(x + Math.cos(a + e + Math.sin(t.time * 9 + i) * 0.12) * i), Math.round(y + Math.sin(a + e) * i) + o, 1, 1);
            }
        g.fillStyle = "#1d1724";
        g.fillRect(x - 3, y - 3, 6, 6);
        g.fillStyle = "#f0826a";
        g.fillRect(x - 2, y - 2, 4, 4);
        g.fillStyle = "#ffc1ab";
        g.fillRect(x - 2, y - 2, 2, 1);
      },
    });
  };
  it.end = () => {
    state.rope = null;
    if (me.act?.kind === "pose") free(me);
    Object.assign(cat, { peer: null, pose: null, prowl: 0, up: 0, v: 0, still: 1 });
    Object.assign(me, { moving: false, step: 0 });
  };
  it.peek = s;
  return it;
}
