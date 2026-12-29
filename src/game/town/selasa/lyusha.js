// The sixth receipt, and who is on it. Pulling works, if it's slow and her eyes
// are shut. An empty box works. So does taking your hand away.
import { Brush } from "../brush.js";
import { H, W } from "../bench.js";
import { SLIPS, slip } from "./kertas.js";

const [SHADE, FUR, LIGHT] = ["#b3b0c2", "#e9e6ee", "#fffdfa"];
const [LINE, PINK, BLUSH] = ["#1d1724", "#e8a3ae", "#f6d3d8"];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const X = 104;

// The same cat as on the floor, only near: white, pink ears, dark blue eyes.
// mood 0 is fine and 1 is not; lid 0 is open; look is where her eyes go.
export function bigCat(b, { mood = 0, lid = 0, look = [0, 0], tail = 0, paw = 0, breath = 0 }) {
  const R = (x, y, w, h, c) => b.r(X + x, y, w, h, c);
  const E = (x, y, rx, ry, c) => b.ell(X + x, y, rx, ry, c);
  // Tail: round the front when she's content, up and down when she isn't.
  const lift = Math.round(tail * 12);
  for (let i = 0; i < 26; i++) {
    const k = i / 25;
    const [x, y] = [-46 - Math.sin(k * 2.6) * 18, 128 - k * (10 + lift * 1.6) - Math.sin(k * 3.1) * lift * 0.5];
    E(Math.round(x), Math.round(y), 5, 5, LINE);
  }
  for (let i = 0; i < 26; i++) {
    const k = i / 25;
    const [x, y] = [-46 - Math.sin(k * 2.6) * 18, 128 - k * (10 + lift * 1.6) - Math.sin(k * 3.1) * lift * 0.5];
    E(Math.round(x), Math.round(y), 4, 4, k > 0.8 ? LIGHT : FUR);
  }
  // A loaf.
  E(0, 108 - breath, 50, 29 + breath, LINE);
  E(0, 108 - breath, 49, 28 + breath, FUR);
  b.g.globalAlpha = 1;
  for (let y = 126; y < 136; y++) {
    const w = Math.round(49 * Math.sqrt(Math.max(0, 1 - ((y - 108) / (28.35 + breath)) ** 2)));
    R(-w, y, w * 2, 1, SHADE);
  }
  E(-20, 92 - breath, 20, 8, LIGHT);
  // Feet, tucked in. One of them isn't always.
  for (const s of [-1, 1]) {
    const up = s > 0 ? paw : 0;
    const [x, y] = [s * 15 + up * 26, 131 - Math.sin(Math.min(1, up) * Math.PI) * 16 + (up >= 1 ? 1 : 0)];
    if (up > 0.02)
      for (const [r, c] of [[8, LINE], [7, FUR]]) for (let i = 0; i <= 12; i++) E(Math.round(lerp(18, x - 2, i / 12)), Math.round(lerp(118, y - 2, i / 12)), r, r, c);
    E(Math.round(x), Math.round(y), 13, 7, LINE);
    E(Math.round(x), Math.round(y), 12, 6, LIGHT);
    R(x - 4, y + 1, 1, 4, SHADE), R(x + 3, y + 1, 1, 4, SHADE);
  }
  const hy = Math.round(70 - breath + mood * 2);
  // Ears: up, then sideways, then gone.
  const back = clamp(mood, 0, 1);
  for (const s of [-1, 1]) {
    const tip = [s * lerp(24, 38, back), hy - lerp(37, 17, back)];
    const [a, z] = [[s * 8, hy - 19], [s * 29, hy - 5]];
    for (let pass = 0; pass < 3; pass++) {
      const c = [LINE, FUR, PINK][pass];
      const n = 22;
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        const inset = pass === 2 ? 0.26 : 0;
        const kk = inset + k * (1 - inset * 2);
        const [x, y] = [lerp(a[0], z[0], kk), lerp(a[1], z[1], kk)];
        const reach = pass === 2 ? 0.7 : 1;
        const o = pass ? 0 : 1;
        b.line(X + x - o, y - o, X + lerp(x, tip[0], reach) - o, lerp(y, tip[1], reach) - o, c, pass ? 1 : 3);
      }
    }
  }
  E(0, hy, 33, 25, LINE);
  E(0, hy, 32, 24, FUR);
  E(0, hy + 14, 24, 9, FUR);
  E(-10, hy - 15, 14, 5, LIGHT);
  R(-20, hy + 22, 40, 1, SHADE), R(-14, hy + 23, 28, 1, SHADE);
  // Eyes. They do most of the talking.
  for (const s of [-1, 1]) {
    const x = s * 14;
    const open = Math.round(lerp(13, 1, lid));
    if (open <= 3) {
      for (let i = -6; i <= 6; i++) R(x + i, hy + 2 + Math.round((36 - i * i) / 18), 1, 2, "#2b3a52");
      continue;
    }
    const y = hy + 3 - open / 2;
    b.spans(X + x, Math.round(y) - 1, Array.from({ length: open + 2 }, (_, i) => Math.round(15 * Math.sqrt(1 - ((i - (open + 1) / 2) / ((open + 2) / 2)) ** 2) + 2)), LINE);
    b.spans(X + x, Math.round(y), Array.from({ length: open }, (_, i) => Math.round(13 * Math.sqrt(1 - ((i - (open - 1) / 2) / (open / 2 + 0.3)) ** 2))), "#6d8fb8");
    const wide = Math.round(lerp(4, 9, mood));
    const [dx, dy] = [Math.round(look[0] * 3), Math.round(look[1] * 2)];
    b.spans(X + x + dx, Math.round(y + 1 + dy * 0.5), Array.from({ length: Math.max(1, open - 2) }, (_, i, l) => Math.max(2, Math.round(wide * (1 - Math.abs(i - (open - 3) / 2) / (open * 0.75))))), "#1d2740");
    R(x + dx - 3, y + 2, 3, 2, LIGHT);
    // The upper lid comes down before anything else does.
    if (mood > 0.35) for (let i = 0; i < 8; i++) R(s * (7 + i * 2), y - 1 + Math.round((1 - i / 7) * mood * 3), 2, 2, LINE);
  }
  b.spans(X, hy + 9, [7, 5, 3], "#c97886").r(X - 2, hy + 9, 3, 1, PINK);
  R(0, hy + 12, 1, 3, "#8d879c");
  for (let i = 0; i < 6; i++) {
    const d = mood > 0.6 ? Math.round(i / 3) : -Math.round(Math.sin((i / 5) * 3.1) * 2);
    R(-1 - i, hy + 15 - d, 1, 1, "#5c566e"), R(1 + i, hy + 15 - d, 1, 1, "#5c566e");
  }
  E(-23, hy + 11, 4, 2, BLUSH), E(23, hy + 11, 4, 2, BLUSH);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.line(X + s * 25, hy + 9 + i * 3, X + s * 43, hy + 5 + i * 5 + Math.round(mood * 3), SHADE);
}
let rug;
const floor = () =>
  (rug ??= (() => {
    const b = new Brush(W, H);
    b.r(0, 0, W, H, "#7d2f30").r(0, 0, W, 30, "#6b2a2c");
    for (let y = 0; y < H; y += 4) b.r(0, y, W, 1, "#74292c");
    b.r(0, 26, W, 3, "#c4a05a").r(0, 33, W, 1, "#c4a05a");
    for (let x = 14; x < W; x += 34) for (let i = -6; i <= 6; i++) b.r(x - (6 - Math.abs(i)), 60 + i, (6 - Math.abs(i)) * 2 + 1, 1, "#c4a05a"), b.r(x + 17 - (6 - Math.abs(i)), 146 + i, (6 - Math.abs(i)) * 2 + 1, 1, "#a8803f");
    b.g.globalAlpha = 0.14;
    b.ell(X, 100, 110, 66, "#ffd58a").ell(X, 104, 82, 46, "#ffd58a");
    b.g.globalAlpha = 1;
    return b.c;
  })());

const FAR = 66;
export function under(t) {
  const paper = slip(SLIPS[5]);
  // The slip lies on its side under her, with one corner out in the world.
  const lying = new Brush(paper.height, paper.width);
  lying.g.translate(0, paper.width);
  lying.g.rotate(-Math.PI / 2);
  lying.g.drawImage(paper, 0, 0);
  const s = { pull: 0, held: false, grab: 0, mood: 0, clock: 0, free: 0, slaps: 0, paw: 0, hit: 0, lid: 0, wait: 0, tail: 0 };
  const it = {
    from: { x: 178, y: 126 },
    say: "She’s on it. All four feet.",
    hint: "One corner is sticking out. Pull it, slowly. Watch her ears.",
    leave: "Leave her alone",
    left: "left",
    options: () => (s.slaps || s.clock > 9 ? [["box", "Give her the empty envelope"]] : []),
    pick: () => (it.over = "box"),
    tick(dt, hand) {
      s.clock += dt;
      const beat = s.clock % 5.4;
      const shut = s.free > 6.4 || (beat > 3.4 && beat < 5.1 && s.mood < 0.6 && !s.hit);
      s.lid += clamp((shut ? 1 : 0) - s.lid, -dt * 4, dt * (s.free > 6.4 ? 1.1 : 2.4));
      const edge = { x: 164 + s.pull, y: 112 };
      if (hand.down && !hand.was && Math.abs(hand.x - edge.x) < 30 && Math.abs(hand.y - edge.y) < 36) (s.held = true), (s.grab = hand.x - s.pull);
      if (!hand.down) s.held = false;
      if (s.hit) {
        // A paw. It's heavier than it looks.
        s.hit += dt;
        s.held = false;
        s.paw = s.hit < 0.22 ? s.hit / 0.22 : s.hit < 1.5 ? 1 : Math.max(0, 1 - (s.hit - 1.5) / 0.3);
        if (s.hit > 0.2) s.pull = Math.max(0, s.pull - dt * 190);
        if (s.hit > 1.8) s.hit = 0;
      } else if (s.held) {
        s.free = 0;
        const want = clamp(hand.x - s.grab, 0, FAR + 6);
        const go = clamp(want - s.pull, -dt * 60, dt * 70);
        s.pull += go;
        const pace = go / Math.max(dt, 0.001);
        const sees = s.lid < 0.5;
        if (pace > 3) s.mood += dt * (sees ? 0.5 + pace / 45 : pace > 34 ? 0.9 : 0.04);
        else s.mood -= dt * 0.22;
        if (s.mood >= 1) {
          s.hit = 0.01;
          s.mood = 0.35;
          s.slaps++;
          t.on.sound("knock");
          it.say = ["That’s a whole paw on my paperwork.", "She does this every time.", "Come on. Give.", "I’m going to lose this, aren’t I."][Math.min(3, s.slaps - 1)];
          it.hint = s.slaps > 1 ? "Or take your hand off it, and see what she does." : "She felt that. Try when her eyes are shut, or stop pulling.";
        } else if (s.pull > FAR) it.over = "pull";
      } else {
        s.mood = Math.max(0, s.mood - dt * 0.3);
        s.free += dt;
        // It slides back a little. She's sitting on the rest of it.
        s.pull = Math.max(0, s.pull - dt * 9);
        if (s.free > 4 && s.free - dt <= 4) (it.say = "... All right. I’m not doing anything."), (it.hint = "");
        if (s.free > 9) it.over = "wait";
      }
      s.mood = clamp(s.mood, 0, 1);
      const slap = s.mood > 0.25 ? (Math.sin(s.clock * (3 + s.mood * 9)) + 1) / 2 : 0;
      s.tail += (slap * s.mood - s.tail) * Math.min(1, dt * 12);
    },
    draw(g, hand) {
      const b = it.b || (it.b = Object.assign(new Brush(1, 1), { w: W, h: H }));
      b.g = g;
      b.img(floor(), 0, 0);
      b.g.globalAlpha = 0.34;
      b.ell(X, 134, 62, 10, "#1d1430");
      b.g.globalAlpha = 1;
      const x = Math.round(88 + s.pull);
      b.r(x - 1, 65, 90, 82, LINE).img(lying.c, x, 66).r(x, 145, 88, 1, "#8f7f68");
      if (!s.held && s.pull < 6 && !t.reduced && Math.sin(t.time * 4) > 0) b.r(x + 80, 70, 5, 2, "#fff6d0").r(x + 83, 70, 2, 5, "#fff6d0");
      // She keeps an eye on the hand, or on him.
      const aim = s.free > 3 ? [0, -0.4] : [clamp((hand.x - X) / 60, -1, 1), clamp((hand.y - 72) / 50, -1, 1)];
      bigCat(b, { mood: s.mood, lid: s.lid, look: aim, tail: t.reduced ? 0 : s.tail, paw: s.paw, breath: t.reduced ? 0 : Math.round((Math.sin(s.clock * 1.7) + 1) / 2) });
    },
  };
  return it;
}
