// What Lyusha sees. The room is the same room: the floor in here is the floor
// he walks on, looked at from a hand's breadth above it. She has no words for
// most of this, so there are very few of them.
import { canvas } from "../brush.js";
import { hand as fingers } from "../../tangan.js";
import { seaside } from "../selasa/malam.js";
import { H, W } from "../bench.js";
import { LINE, clamp, ease, lerp, own } from "../rabu/layar.js";
import { behind, paw } from "./cakar.js";

// ---------------------------------------------------------------- on the sill
// The glass is cold and she isn't, so she can only see where her paw has been.
const [L, R, T, B] = [18, 158, 8, 116];
const CELL = 2;
const [NX, NY] = [(R - L) / CELL, (B - T) / CELL];
// The lamp, and how far the whole view has been moved over to make room for it.
const OFF = 32;
const LAMP = 66 + OFF;
const WOOD = ["#2b2029", "#573b37", "#785044", "#a87556"];

export function pane(t, tell = () => {}) {
  const post = t.scenes.street.items.find((i) => i.x === 560 && i.y === 418)?.img;
  const s = { c: 0, wiped: 0, storm: -1, lamp: 1, flash: 0, breath: 0, fog: new Float32Array(NX * NY).fill(1), drops: [], paw: { x: 104, y: 112 }, head: { x: 84, y: 150 }, idle: 0, seen: 0 };
  for (let i = 0; i < 15; i++) s.drops.push({ x: L + ((i * 53) % (R - L)), y: T + ((i * 37) % (B - T)), v: 0, r: 1 + (i % 3 === 0), wait: (i % 7) * 1.4 });
  const mist = canvas(NX, NY);
  const q = mist.getContext("2d");
  const im = q.createImageData(NX, NY);
  const clear = () => {
    // Round the lamp: that's where anything would be.
    let n = 0;
    let all = 0;
    for (let j = 8; j < 50; j += 2) for (let i = 28; i < 54; i += 2) all++, (n += s.fog[j * NX + i] < 0.45);
    return n / all;
  };
  const it = {
    from: { x: 60, y: 96 },
    bare: true,
    peek: s,
    say: "",
    hint: "Drag her paw over the glass.",
    leave: "Hop down",
    tick(dt, hand) {
      s.c += dt;
      // Left alone, the paw goes back down to the sill, and she looks.
      s.idle = hand.down ? 0 : s.idle + dt;
      const rest = s.idle > 0.7 || !s.touched;
      if (hand.down) s.touched = true;
      const [px, py] = rest ? [s.head.x + 20, 112] : [hand.x, hand.y];
      s.paw.x += (px - s.paw.x) * Math.min(1, dt * (rest ? 5 : 20));
      s.paw.y += (py - s.paw.y) * Math.min(1, dt * (rest ? 5 : 20));
      // The rest of her comes along, a little later: up on her toes for the top.
      s.head.x += (clamp(s.paw.x - 20, 34, 128) - s.head.x) * Math.min(1, dt * 5);
      s.head.y += ((rest ? 146 : clamp(s.paw.y + 58, 104, 148)) - s.head.y) * Math.min(1, dt * 6);
      if (hand.down && s.storm < 0) {
        const [cx, cy] = [(s.paw.x - L) / CELL, (s.paw.y + 5 - T) / CELL];
        for (let j = -5; j <= 5; j++)
          for (let i = -5; i <= 5; i++) {
            const [x, y] = [Math.round(cx + i), Math.round(cy + j)];
            if (x < 0 || y < 0 || x >= NX || y >= NY || i * i + j * j > 23) continue;
            const at = y * NX + x;
            s.wiped += s.fog[at] * 0.5;
            s.fog[at] *= 0.35;
          }
        if (Math.hypot(hand.dx, hand.dy) > 0.6 && (s.rub = (s.rub || 0) - dt) < 0) (s.rub = 0.24), t.on.sound("line");
      }
      // In, and out. Out is warm.
      const was = Math.floor(s.breath);
      s.breath += dt / 3.4;
      const out = Math.max(0, Math.sin((s.breath % 1) * Math.PI * 2 - 1.2));
      if (Math.floor(s.breath) !== was) s.puff = 1;
      for (let j = 0; j < NY; j++)
        for (let i = 0; i < NX; i++) {
          const d = Math.hypot((i - NX * 0.5) / 26, (j - NY * 1.02) / 20);
          const at = j * NX + i;
          s.fog[at] = Math.min(1, s.fog[at] + dt * (0.012 + Math.max(0, 1 - d) * out * 1.1));
        }
      for (const d of s.drops) {
        if ((d.wait -= dt) > 0) continue;
        d.v = Math.min(60, d.v + dt * (18 + d.r * 16));
        d.y += d.v * dt;
        if (Math.random() < dt * 1.2) (d.v *= 0.15), (d.wait = Math.random() * 1.4);
        const at = Math.round((d.y - T) / CELL) * NX + Math.round((d.x - L) / CELL);
        if (at >= 0 && at < s.fog.length) s.fog[at] *= 0.8;
        if (d.y > B) Object.assign(d, { x: L + Math.random() * (R - L), y: T - 2, v: 0, wait: 1 + Math.random() * 5 });
      }
      if (s.storm < 0) {
        const n = clear();
        if (n > 0.5) s.seen += dt;
        if (s.wiped > 8 && s.c > 1.5 && !s.first) (s.first = true);
        if (s.seen > 0.8 && !s.second) (s.second = true), (it.hint = "");
        if (s.seen > 6 || s.c > 24) (s.storm = 0), (it.leave = ""), (it.hint = ""), (it.say = "");
        return;
      }
      // One long breath of light, and then the sound of it.
      const before = s.storm;
      s.storm += dt;
      const k = s.storm;
      s.flash = k < 0.5 ? ease(k / 0.5) : Math.max(0, 1 - (k - 0.5) / 2.2) ** 2;
      if (before < 1.1 && k >= 1.1) t.on.sound("thunder");
      if (k > 1.5) s.lamp = Math.max(0, s.lamp - dt / 0.7);
      if (before < 1.5 && k >= 1.5) tell("dark");
      if (k > 4) it.over = "storm";
    },
    draw(g) {
      const b = own(it, g);
      b.r(0, 0, W, H, "#3a2b33");
      g.save();
      g.beginPath();
      g.rect(L, T, R - L, B - T);
      g.clip();
      // Lower down than he stands, so there is more pavement and less sky.
      const sea = seaside();
      const dy = -6;
      g.drawImage(sea, 22, 12, 1, 116, 0, 12 + dy, 22 + OFF, 116);
      g.drawImage(sea, 22, 12, 176, 116, 22 + OFF, 12 + dy, 176, 116);
      b.r(0, 120 + dy, W, 30, "#33384e").r(0, 0, W, 12, "#1c2240");
      // No moon tonight, and nothing beyond the rail.
      g.globalAlpha = 0.62;
      b.r(L, T, R - L, B - T, "#1a2036");
      g.globalAlpha = 1;
      // Close under it, so its foot is somewhere below the sill.
      const foot = T + 5 + (post?.height || 100);
      if (s.lamp > 0.02) {
        for (const [rad, a] of [[34, 0.09], [22, 0.12], [11, 0.2]]) (g.globalAlpha = a * s.lamp), b.ell(LAMP, T + 16, rad, rad, "#ffce80");
        for (const [rx, a] of [[46, 0.1], [30, 0.14], [12, 0.14]]) (g.globalAlpha = a * s.lamp), b.ell(LAMP, 108, rx, rx > 20 ? 7 : 3, "#ffce80");
        g.globalAlpha = 1;
      }
      if (post) {
        g.drawImage(post, LAMP - Math.floor(post.width / 2), foot - post.height);
        if (s.lamp < 1) (g.globalAlpha = 0.6 * (1 - s.lamp)), b.r(LAMP - Math.floor(post.width / 2), T + 4, post.width, 26, "#1a2036"), (g.globalAlpha = 1);
      }
      const time = t.reduced ? 0 : s.c;
      for (let i = 0; i < 70; i++) {
        const y = (i * 41.7 + time * (230 + (i % 4) * 30)) % (B - T + 14);
        const x = L + ((i * 29.3 - y * 0.16 + 400) % (R - L));
        g.globalAlpha = Math.abs(x - LAMP) < 26 && s.lamp > 0.3 ? 0.7 : 0.34;
        b.r(x, T + y - 10, 1, 8, "#a9bdd6");
      }
      for (let i = 0; i < 9; i++) {
        const a = (time * 1.6 + i * 0.39) % 1;
        g.globalAlpha = 0.5 * (1 - a);
        b.r(L + ((i * 47 + Math.floor(time * 1.6 + i * 0.39) * 31) % (R - L)) - a * 3, 100 + ((i * 7) % 14), 1 + a * 6, 1, "#a9bdd6");
      }
      g.globalAlpha = 1;
      // Water on this side of it all.
      for (const d of s.drops) b.r(d.x, d.y - 3, d.r, 4, "#8fa6c8").r(d.x, d.y, d.r + 1, 2, "#dbe6f6");
      for (let i = 0; i < NX * NY; i++) {
        // In five steps, like everything else around here.
        const a = Math.floor(s.fog[i] * 5 + 0.3) / 5;
        im.data.set([140, 152, 184, Math.min(1, a) * 190], i * 4);
      }
      q.putImageData(im, 0, 0);
      g.drawImage(mist, 0, 0, NX, NY, L, T, R - L, B - T);
      if (s.flash > 0.02) {
        g.globalAlpha = Math.round(s.flash * 8) / 8 * (t.reduced ? 0.25 : 0.62);
        b.r(L, T, R - L, B - T, "#dbe4ff");
        // For that long there is somebody in the glass.
        g.globalAlpha = Math.round(s.flash * 5) / 5 * 0.55;
        reflected(b, Math.round(clamp(s.head.x, L + 26, R - 26)), 80);
        g.globalAlpha = 1;
      }
      g.restore();
      for (const [x, y, w, h] of [[L - 8, T - 8, R - L + 16, 8], [L - 8, T, 8, B - T], [R, T, 8, B - T], [L - 14, B, R - L + 40, 15]]) b.r(x - 1, y - 1, w + 2, h + 2, LINE), b.r(x, y, w, h, WOOD[2]), b.r(x, y, w, 1, WOOD[3]), b.r(x, y + h - 2, w, 2, WOOD[1]);
      b.r(L + 68, T, 5, B - T, LINE).r(L + 69, T, 3, B - T, WOOD[2]).r(L + 69, T, 1, B - T, WOOD[3]);
      // The curtain is drawn on that side. He did that before he went.
      for (const [x, w] of [[0, 14], [R - 6, W - R + 6]]) {
        b.r(x, 0, w, H, "#5a2a34");
        // Heavy cloth: no two folds are as wide as each other.
        for (let i = 1, n = 0; i < w; i += 6 + ((n * 5) % 7), n++) {
          const f = 2 + ((n * 3) % 3);
          b.r(x + i, 0, f, H, "#7a3a40").r(x + i, 0, 1, H, "#8f4a4c").r(x + i + f, 0, 2, H, "#4a212c").r(x + i + f + 2, 0, 1, H, "#3f1c26");
        }
        b.r(x ? x - 1 : w, 0, 1, H, LINE);
      }
      b.r(14, B + 15, R - 20, H, "#33262f").r(14, B + 15, R - 20, 1, "#4a3743");
      // At the sound she's off the sill before it's over.
      const off = Math.max(0, s.storm - 1.2) * 150;
      if (off < 90) behind(b, Math.round(s.head.x), Math.round(s.head.y + off), { x: Math.round(clamp(s.paw.x, L + 8, R - 8)), y: Math.round(Math.max(T + 2, s.paw.y) + off) }, { ear: s.storm > 0 ? 1 : 0, glass: s.paw.y < B - 14 && off === 0 });
    },
  };
  return it;
}
function reflected(b, x, y) {
  // Two ears, a round head, and eyes that are all pupil.
  for (const o of [-1, 1]) for (let i = 0; i < 16; i++) b.r(o < 0 ? x - 16 : x + 15 - i, y - 28 + i, i + 1, 1, "#f4f1f8");
  b.ell(x, y + 32, 24, 28, "#e2deea").ell(x, y + 12, 16, 12, "#ebe7f1").ell(x, y - 6, 17, 13, "#f4f1f8");
  for (const o of [-1, 1]) b.ell(x + o * 7, y - 7, 3, 3, "#2b3a52");
  b.r(x - 1, y - 1, 3, 2, "#e8a3ae");
}

// ------------------------------------------------------------- under the desk
// Out from the kneehole towards the street side of the room. (EX, EY) is where
// her eyes are on the map, and one map pixel at distance d is F / d on screen.
const [EX, EY, EYE, F, HZ, MID] = [215, 135, 12, 292, 58, 110];
const across = (x, d) => MID - ((x - EX) * F) / d;
const upon = (h, d) => HZ + ((EYE - h) * F) / d;
const WALL = 195;
const [TOP, LEFT, RIGHT] = [24, 21, 199];

let boards;
// The floor, read off the map one pixel at a time, rug and doormat and all.
function ground(t) {
  if (boards) return boards;
  const { bg } = t.scenes.home;
  const from = typeof bg === "function" ? bg(t.scenes.home.state) : bg;
  const data = from.getContext("2d").getImageData(0, 0, from.width, from.height).data;
  if (!data[(200 * from.width + 100) * 4 + 3]) return null;
  const c = canvas(W + 12, H);
  const g = c.getContext("2d");
  const im = g.createImageData(c.width, H);
  for (let y = HZ + 1; y < H; y++) {
    const d = (EYE * F) / (y + 0.5 - HZ);
    if (d > WALL) continue;
    for (let x = 0; x < c.width; x++) {
      const mx = clamp(Math.round(EX - ((x - 6 - MID) * d) / F), 0, from.width - 1);
      const my = clamp(Math.round(EY + d), 0, 331);
      const at = (my * from.width + mx) * 4;
      im.data.set([data[at], data[at + 1], data[at + 2], 255], (y * c.width + x) * 4);
    }
  }
  g.putImageData(im, 0, 0);
  return (boards = c);
}

const [DOOR_E, DOOR_W] = [275, 237];
const HAND = { skin: "night", cloth: "night", cuff: true };

export function under(t, { early = false, tell = () => {} } = {}) {
  const s = { stage: early ? "wait" : "dark", c: 0, all: 0, lamp: early ? 1 : 0, tv: early ? 1 : 0, flash: 0, door: 0, him: 0, step: 0, pool: 0, arm: 0, pocket: 0, turn: 0, gaze: 0, drops: [] };
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  const at = (sec, dt) => s.c >= sec && s.c - dt < sec;
  const it = {
    from: { x: 110, y: 120 },
    bare: true,
    peek: s,
    say: "",
    hint: "",
    leave: early ? "Come out" : "",
    options: () => (s.stage === "lit" && s.c > 3.2 ? [["out", "Come out"]] : []),
    pick: () => (it.over = "out"),
    tick(dt, hand) {
      s.c += dt;
      s.all += dt;
      s.gaze += (clamp((hand.x - MID) / 22, -5, 5) - s.gaze) * Math.min(1, dt * 3);
      if (s.stage === "wait") {
        if (s.c > 13) go("storm"), (it.leave = ""), (it.say = "");
      } else if (s.stage === "storm") {
        s.flash = s.c < 0.5 ? ease(s.c / 0.5) : Math.max(0, 1 - (s.c - 0.5) / 2.2) ** 2;
        if (at(1.1, dt)) t.on.sound("thunder");
        if (s.c > 1.6) s.lamp = Math.max(0, s.lamp - dt * 3), (s.tv = Math.max(0, s.tv - dt * 5));
        if (at(1.6, dt)) t.on.sound("switch"), tell("dark");
        if (s.c > 3.4) go("dark");
      } else if (s.stage === "dark") {
        s.flash = 0;
        if (at(4.2, dt)) t.on.sound("keys");
        if (at(5.1, dt)) t.on.sound("handle");
        if (s.c > 5.6) go("door"), t.on.sound("creak");
      } else if (s.stage === "door") {
        s.door = ease(clamp(s.c / 1.1, 0, 1)) - ease(clamp((s.c - 3.7) / 0.9, 0, 1));
        const was = s.him;
        s.him = clamp((s.c - 1.1) / 3, 0, 1);
        const beat = (k) => Math.floor(k * 4);
        if (beat(s.him) !== beat(was)) t.on.sound("step", { floor: "puddle", who: "sebas", soft: 0.7 });
        s.step = s.him < 1 ? s.him * 4 : 0;
        if (at(4.55, dt)) t.on.sound("latch");
        if (s.c > 5.2) go("drip");
      } else if (s.stage === "drip") {
        // It stays where it was for a while. Then it goes back.
        s.arm = ease(clamp((s.c - 3.2) / 1.5, 0, 1));
        s.pocket = ease(clamp((s.c - 5.9) / 1.6, 0, 1));
        if (at(6.2, dt)) t.on.sound("cloth");
        if (s.c > 9.6) go("lit"), t.on.sound("click"), tell("lit");
      } else if (s.stage === "lit") {
        s.tv = Math.min(1, s.tv + dt * (s.c < 0.4 ? 0.8 : 2));
        s.turn = ease(clamp((s.c - 1.5) / 0.7, 0, 1));
        if (s.c > 16) it.over = "out";
      }
      // Off the hem, off the sleeve, off the end of his nose.
      if (s.him > 0.2) {
        s.pool = Math.min(1, s.pool + dt * (s.him >= 1 ? 0.13 : 0.03));
        if ((s.next = (s.next ?? 0.2) - dt) < 0) {
          s.next = 0.16 + Math.random() * 0.4;
          s.drops.push({ x: (Math.random() - 0.5) * 50, y: -31, v: 0 });
          if ((s.plip = (s.plip || 0) + 1) % 5 === 0) t.on.sound("drops");
        }
      }
      for (const d of s.drops) (d.v += dt * 420), (d.y += d.v * dt);
      s.drops = s.drops.filter((d) => d.y < 2);
    },
    draw(g) {
      const b = own(it, g);
      const gaze = Math.round(s.gaze);
      b.r(0, 0, W, H, "#17131e");
      g.save();
      g.translate(-gaze, 0);
      room(b, g);
      g.restore();
      desk(b, g, gaze);
    },
  };
  function room(b, g) {
    // The wall by the street, as far down as anybody has painted it.
    b.r(-10, 0, W + 20, 72, "#737d63").r(-10, 71, W + 20, 5, "#785044").r(-10, 71, W + 20, 1, "#c9946a");
    for (let i = 0; i < 9; i++) b.r((i * 67) % 230 - 8, 28 + ((i * 23) % 40), 9, 1, "#4f6a62");
    const floor = ground(t);
    if (floor) g.drawImage(floor, -6, 0);
    else b.r(-10, 76, W + 20, H, "#785044");
    // The way out.
    const [x0, x1] = [Math.round(across(DOOR_E, WALL)), Math.round(across(DOOR_W, WALL))];
    b.r(x0 - 7, 0, x1 - x0 + 14, 76, LINE).r(x0 - 6, 0, x1 - x0 + 12, 76, "#a5704a").r(x0 - 6, 0, 1, 76, "#c9946a").r(x0 - 1, 0, x1 - x0 + 2, 76, LINE);
    const open = s.door > 0.01;
    if (open) {
      b.r(x0, 0, x1 - x0, 76, "#1c2338").r(x0, 62, x1 - x0, 14, "#2f3750").r(x0, 62, x1 - x0, 1, "#46506e");
      const time = t.reduced ? 0 : s.all;
      for (let i = 0; i < 26; i++) {
        const y = (i * 23.3 + time * 210) % 84;
        b.r(x0 + ((i * 11.7 - y * 0.15 + 90) % (x1 - x0 - 1)), y - 8, 1, 7, "#6f86ac");
      }
    }
    leaf(b, x1);
    stand(b);
    set(b);
    // All of that by whatever light there is.
    const dim = lerp(0.64, 0.28, s.lamp) - s.flash * 0.34;
    g.globalAlpha = Math.round(clamp(dim, 0, 0.9) * 20) / 20;
    b.r(-10, 0, W + 20, H, "#0c0d1c");
    g.globalAlpha = 1;
    if (s.lamp > 0.05) for (const [rx, a] of [[90, 0.06], [58, 0.07]]) (g.globalAlpha = a * s.lamp), b.ell(74, 112, rx, 30, "#ffce80");
    if (s.flash > 0.02) (g.globalAlpha = Math.round(s.flash * 6) / 6 * 0.3), b.r(-10, 0, W + 20, H, "#cfdcff");
    g.globalAlpha = 1;
    if (open) {
      // What comes in with him lies along the floor.
      g.globalAlpha = 0.16 * s.door;
      for (let i = 0; i < 26; i++) b.r(x0 - i * 0.5, 76 + i, (x1 - x0) * s.door + i, 1, "#7f96c4");
      g.globalAlpha = 1;
      const w = Math.round((x1 - x0) * s.door * 0.72);
      g.globalAlpha = 0.4;
      b.r(x0, 0, w, 62, "#33405f");
      g.globalAlpha = 1;
    }
    glass(b, g);
    if (s.him > 0) legs(b, g);
  }
  // Hung on the side of the stand, so it swings in towards her.
  function leaf(b, x1) {
    const a = s.door * 1.25;
    const n = 40;
    let last = null;
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * (DOOR_E - DOOR_W);
      const d = WALL - Math.sin(a) * u;
      const x = Math.round(across(DOOR_W + Math.cos(a) * u, d));
      const low = Math.round(upon(0, d));
      const from = last === null ? x : Math.min(last, x);
      const inner = i > 5 && i < n - 5;
      b.r(from, 0, Math.max(1, Math.abs((last ?? x) - x) + 1), low, i === n ? "#8fbd84" : inner ? "#3a6246" : "#4f7f58");
      if (inner) b.r(from, Math.round(upon(9, d)), Math.max(1, Math.abs((last ?? x) - x) + 1), 6, "#4f7f58");
      last = x;
    }
    b.r(x1 - 1, 0, 1, 76, LINE);
  }
  const bar = (b, x, w, h0, h1, d, c) => {
    const [a, z] = [Math.round(across(x + w, d)), Math.round(across(x, d))];
    const [y, e] = [Math.round(upon(h1, d)), Math.round(upon(h0, d))];
    b.r(a, y, z - a, e - y, c);
    return [a, y, z - a, e - y];
  };
  // The coat stand, with nothing on it: he's wearing it.
  function stand(b) {
    const d = 190;
    bar(b, 204, 4, 3, 60, d, LINE), bar(b, 205, 2, 3, 60, d, "#4a2f22");
    bar(b, 197, 18, 0, 5, d, LINE), bar(b, 198, 16, 0.6, 2.6, d, "#33201a"), bar(b, 200, 12, 2.6, 4.4, d, "#4a2f22");
  }
  // His cabinet and the set on it.
  function set(b) {
    const d = 188;
    bar(b, 148, 48, 0, 18, d, LINE);
    const [x, y, w, h] = bar(b, 149, 46, 1, 17, d, "#785044");
    b.r(x, y, w, 2, "#a87556").r(x, y + 9, w, h - 9, "#573b37").r(x + w - 34, y + 3, 27, 7, "#8b91a0").r(x + w - 34, y + 3, 27, 1, "#c4cad0").r(x + w - 29, y + 6, 12, 1, LINE).r(x + 5, y + 3, 11, 7, "#96332f");
    bar(b, 154, 36, 18, 50, d, LINE);
    bar(b, 155, 34, 18, 49, d, "#2b2a33");
  }
  function glass(b, g) {
    const d = 188;
    const [x, y, w, h] = bar(b, 158, 25, 22, 46, d, "#0d0b13");
    if (s.tv < 0.05) return void b.r(x + 2, y + 2, 5, 1, "#23222f");
    g.globalAlpha = s.tv;
    // Four small pictures. From here it's mostly the colour of them.
    const [cw, ch] = [Math.floor(w / 2) - 1, Math.floor(h / 2) - 1];
    [["#3f6b4a", "#c9b48c"], ["#2f4a3a", "#8a6a48"], ["#3b3540", "#6a5f6c"], ["#8fa39a", "#c9d2c4"]].forEach(([c, e], i) => {
      const [px, py] = [x + 1 + (i % 2) * (cw + 1), y + 1 + (i >> 1) * (ch + 1)];
      b.r(px, py, cw, ch, c).r(px, py + ch - 5, cw, 5, e).r(px + 4, py + ch - 7, cw - 8, 4, "#e9e6ee").r(px + 5, py + ch - 6, cw - 10, 2, "#141020");
    });
    for (const [rad, a] of [[42, 0.1], [28, 0.14]]) (g.globalAlpha = a * s.tv), b.ell(x + w / 2, y + h / 2 + 4, rad, rad, "#8fdcc8");
    // And on the boards in front of it.
    for (const [rx, ry, a] of [[52, 20, 0.12], [34, 13, 0.14]]) (g.globalAlpha = a * s.tv), b.ell(x + w / 2 - 8, 88, rx, ry, "#8fdcc8");
    g.globalAlpha = 1;
  }
  // As much of him as fits. He comes in, he stops, and he drips.
  function legs(b, g) {
    const k = ease(s.him);
    const d = lerp(192, 118, k);
    const x = Math.round(across(lerp(256, 233, k), d));
    const z = F / d / (F / 118);
    const y = Math.round(upon(0, d));
    const px = (n) => Math.max(1, Math.round(n * z));
    const lit = s.tv > 0.05 && s.stage === "lit" ? s.tv : 0;
    // Puddle first, and the lamp of the set in it.
    if (s.pool > 0.03) {
      const [rx, ry] = [Math.round(12 + s.pool * 30), Math.round(3 + s.pool * 5)];
      b.ell(x + 2, y + 1, rx, ry, "#171c30").ell(x, y, Math.round(rx * 0.8), Math.max(1, ry - 2), "#222a44");
      b.r(x - rx * 0.6, y - 1, rx * 0.5, 1, "#4a5a82");
      if (lit) (g.globalAlpha = lit), b.r(x + rx * 0.25, y + 1, rx * 0.55, 1, "#8fdcc8").r(x + rx * 0.4, y + 3, rx * 0.3, 1, "#5aa392"), (g.globalAlpha = 1);
    }
    const phase = s.him < 1 ? Math.sin(s.step * Math.PI) : 0;
    const coat = ["#0d0c12", "#191b23", "#23262f", "#343a46"];
    const hem = y - px(33);
    for (const [side, swing] of [[-1, phase], [1, -phase]]) {
      const lift = px(Math.max(0, swing) * 5);
      const cx = x + side * px(11);
      const foot = y - lift;
      // Trouser leg, stuck to him, and a shoe that has given up.
      b.r(cx - px(8), hem - 6, px(16), foot - hem - px(5) + 6, LINE).r(cx - px(7), hem - 6, px(14), foot - hem - px(6) + 6, "#1e1c28").r(cx - px(7), hem - 6, px(4), foot - hem - px(6) + 6, "#2b2938").r(cx + px(1), hem + 4, 1, foot - hem - px(14), "#13111a").r(cx - px(3), hem + px(12), px(7), 1, "#13111a").r(cx - px(5), hem + px(18), px(6), 1, "#13111a");
      const toe = Math.round(side * px(2) + s.turn * 5);
      const w = px(11);
      b.r(cx - w + toe, foot - px(8), w * 2, px(10), LINE).r(cx - w + 1 + toe, foot - px(7), w * 2 - 2, px(8), "#2a2632").r(cx - w + 2 + toe, foot - px(7), w * 2 - 5, 1, "#565066").r(cx - w + 1 + toe, foot, w * 2 - 2, 1, "#8f8a9c");
      for (let i = 0; i < 3; i++) b.r(cx - px(3) + toe, foot - px(7) + i * 2, px(6), 1, "#8f8a9c");
      b.r(cx - w + 3 + toe, foot - px(4), 2, 1, "#7f8db0");
      if (lit) (g.globalAlpha = lit), b.r(cx + w - 3 + toe, foot - px(6), 1, px(6), "#8fdcc8").r(cx + px(7), hem + 2, 1, foot - hem - px(12), "#4f8a80"), (g.globalAlpha = 1);
    }
    // The coat. It comes down to there, and it's twice as heavy as it was.
    const w = px(27);
    b.r(x - w - 1, 0, w * 2 + 2, hem + 1, LINE).r(x - w, 0, w * 2, hem, coat[2]).r(x - w, 0, px(9), hem, coat[3]).r(x + w - px(12), 0, px(12), hem, coat[1]);
    for (const o of [-13, 9, 18]) b.r(x + px(o), 0, 1, hem - 2, coat[0]);
    b.r(x - 1, 0, 1, hem, coat[0]).r(x - w, hem - 2, w * 2, 1, coat[0]);
    for (let i = 0; i < 11; i++) b.r(x - w + 4 + ((i * 17) % (w * 2 - 8)), (i * 13) % Math.max(1, hem - 4), 1, 2, "#5b6a8c");
    if (lit) (g.globalAlpha = lit), b.r(x + w - 1, 0, 1, hem, "#8fdcc8"), (g.globalAlpha = 1);
    for (const q of s.drops) b.r(x + q.x * z, y + q.y * z, 1, 2, "#9fb4d8");
    if (s.him >= 1) arm(b, g, x + w - px(15), hem);
    else b.r(x + w - 4, 0, px(11), hem - 6, LINE).r(x + w - 3, 0, px(9), hem - 7, coat[2]);
  }
  // The pocket, and the hand that has nowhere else to be.
  function arm(b, g, x, hem) {
    const coat = ["#0d0c12", "#191b23", "#23262f", "#343a46"];
    const mouth = hem - 24;
    // One corner of it is still dry.
    b.r(x - 1, mouth - 6, 10, 8, LINE).r(x, mouth - 5, 8, 7, "#e9dcc0").r(x, mouth - 5, 8, 1, "#fffaf0");
    const shake = t.reduced ? 0 : Math.sin(s.all * 31) * 0.8 * s.arm * (1 - s.pocket);
    // Down at his side, then up beside it, then in.
    const hx = lerp(lerp(x + 27, x + 21, s.arm), x + 4, s.pocket);
    const hy = lerp(lerp(hem - 30, hem - 42, s.arm), hem - 9, s.pocket * s.pocket) + shake;
    g.save();
    // Once it goes in, the rest of it is behind the cloth.
    if (s.pocket > 0.02) g.beginPath(), g.rect(0, 0, W, mouth + 1), g.clip();
    fingers(b, "hold", hx, hy, { ...HAND, turn: lerp(178, 192, s.pocket), bent: lerp(0, 8, s.pocket), k: 0.42, flip: true });
    g.restore();
    const [w, h] = [26, hem - mouth - 2];
    b.r(x - 9, mouth, w + 2, h + 1, LINE).r(x - 8, mouth + 1, w, h - 1, coat[2]).r(x - 8, mouth + 1, w, 3, coat[3]).r(x - 8, mouth + 4, w, 1, coat[0]);
    for (let i = 0; i < w - 2; i += 4) b.r(x - 7 + i, mouth + 6, 2, 1, "#454c5a");
    if (s.pocket > 0.5) b.r(x - 2, mouth + 8, 14, 1, coat[3]).r(x + 1, mouth + 13, 9, 1, coat[1]);
  }
  // What she's under. It moves a little when she does.
  function desk(b, g, gaze) {
    const o = -gaze * 2;
    b.r(0, 0, W, TOP, "#2b2029").r(0, TOP - 6, W, 5, "#3a2a2c").r(0, TOP - 1, W, 1, "#573b37").r(0, TOP, W, 1, LINE);
    for (let i = 0; i < 6; i++) b.r((i * 47 + 9) % 210, 3 + ((i * 7) % 13), 16, 1, "#231a24");
    b.r(0, 0, LEFT + o, H, "#2b2029").r(LEFT - 3 + o, TOP, 3, H, "#49332f").r(LEFT + o, TOP, 1, H, LINE);
    b.r(RIGHT + o, 0, W - RIGHT + 20, H, "#2b2029").r(RIGHT + o, TOP, 2, H, "#49332f").r(RIGHT - 1 + o, TOP, 1, H, LINE);
    // Her own two feet, and what grows out of her cheeks.
    const low = 151 + (t.reduced ? 0 : Math.round(Math.sin(s.all * 2.2) * 0.6));
    for (const x of [92, 124]) paw(b, x - gaze, low, 20, { dark: s.lamp < 0.4 });
    g.globalAlpha = 0.5;
    for (const [x0, y0, x1, y1] of [[0, 128, 34, 122], [0, 138, 38, 136], [0, 149, 34, 151], [220, 128, 186, 122], [220, 138, 182, 136], [220, 149, 186, 151]]) b.line(x0, y0, x1, y1, "#cfcbdc");
    g.globalAlpha = 1;
  }
  return it;
}
