// The ground remembers the weather. One shower only wets it, several in a row
// turn it to mud and join the puddles up; warm nights dry it out, crack it and
// turn the grass yellow. Both are plain numbers from 0 to 1 on the sky object:
// `soak` and `parch`. Snow has its own, `cover`. Everything here reads those.
import { canvas, random } from "./brush.js";
import { gloss } from "./wet.js";

const clamp = (x) => Math.max(0, Math.min(1, x));
// `melted` is how much snow has just turned into water.
export function weatherGround(w, dt, melted = 0) {
  const dry = w.rain < 0.05 && w.cold < 0.5;
  w.soak = clamp(w.soak + w.rain * 0.011 * dt + melted * 0.6 - (dry ? 0.0024 + w.wind * 0.002 + w.heat * 0.006 + w.day * 0.003 : 0) * dt);
  w.parch = clamp(w.parch + (dry && w.soak < 0.1 ? 0.0004 + w.heat * 0.006 + w.day * 0.0012 : 0) * dt - (w.rain * 0.03 + w.soak * 0.008 + w.cold * 0.004) * dt);
}
export const land = (w) => ["soak", "parch", "cover"].map((k) => Math.round(w[k] * 100) / 100);
export const restore = (w, saved) => saved && ([w.soak, w.parch, w.cover] = saved);

const SOFT = /grass|dirt|leaves/;
// Mud and deep snow pull at the shoes, but only a little.
export function footing(t) {
  if (!t.open) return 1;
  const { soak, cover } = t.wx;
  const mud = SOFT.test(t.scene.floor || "") ? Math.max(0, soak - 0.35) * 0.2 : 0;
  return (1 - Math.max(mud, Math.max(0, cover - 0.3) * (t.bike.on && t.kit.grip ? 0.06 : 0.18))) * (inPool(t, t.me) ? (t.bike.on ? (t.kit.grip ? 0.9 : 0.68) : 0.85) : 1);
}
// How keen the fish are. Rain washes supper into the sea; a drought keeps them deep.
export const bite = (t) => (t.wetness ? 0.5 : 1) / (t.kit.fish || 1) * (1 - t.skies.town.soak * 0.35 + t.skies.town.parch * 0.9);

// From the foot of the walls down to the water, if there is any.
export const reach = (t) => (t.scene.flat ? [Math.min(...t.scene.flat.snow.map((r) => r[1])), t.scene.bounds[3] - 6] : t.scene.outdoor ? [206, 438] : [Math.round(t.scene.horizon || 236), t.scene.h]);

// A place drawn with walls in it says itself what lies flat. 0 is a wall, 1 is
// a roof, 2 gets wet and never stands under water, 3 is floor.
export function lies({ flat }, x, y) {
  if (!flat) return 3;
  const on = (list) => list.some(([a, b, c, d]) => x >= a && x < c && y >= b && y < d);
  return on(flat.but) ? 0 : on(flat.floor) ? 3 : on(flat.wet) ? 2 : on(flat.snow) ? 1 : 0;
}
// ----------------------------------------------------------------- puddles
// No list of puddles anywhere. Every bit of ground is a little higher or lower
// than the next, grass drinks and stone doesn't, the gutter is lowest of all.
// Water simply stands in the lowest part of it: a shower fills a few hollows, a
// long night joins them up, and it dries from the edges in.
// Earth drinks most of what a street has to put up with.
const share = (w, soft) => clamp(w.soak) ** 1.6 * (soft ? 0.11 : 0.2);
const GUTTER = [274, 294];
function noise(seed, sx, sy) {
  const rand = random(seed);
  const N = 64;
  const v = Array.from({ length: N * N }, () => rand());
  const s = (k) => k * k * (3 - 2 * k);
  return (x, y) => {
    const [gx, gy] = [x / sx, y / sy];
    const [ix, iy] = [Math.floor(gx), Math.floor(gy)];
    const [fx, fy] = [s(gx - ix), s(gy - iy)];
    const at = (a, b) => v[((b % N) + N) % N * N + (((a % N) + N) % N)];
    const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx;
    const low = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx;
    return top + (low - top) * fy;
  };
}
// The lie of the land, as “how much rain before this spot is under water”.
function hollows(w, h, top, data, street, scene) {
  const [big, small, rough] = [noise(11, 74, 19), noise(29, 27, 8), noise(47, 7, 3)];
  const raw = new Float32Array(w * h).fill(9);
  const tally = new Uint32Array(400);
  let n = 0;
  for (let y = 10; y < h; y++)
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4;
      if (data[at + 3] < 200) continue;
      const [r, g, b] = [data[at], data[at + 1], data[at + 2]];
      if (scene.flat ? lies(scene, x, y + top) < 3 : b > r * 1.42 && b > g * 1.15) continue;
      const green = g > r * 1.04 && g > b * 1.02;
      const gutter = street && y + top >= GUTTER[0] && y + top <= GUTTER[1];
      const v = big(x, y) * 0.62 + small(x, y) * 0.3 + rough(x, y) * 0.08 + (green ? 0.12 : 0) - (gutter ? 0.13 : 0) + 0.2;
      raw[y * w + x] = v;
      tally[Math.min(399, Math.floor(v * 250))]++;
      n++;
    }
  // Turned into a share of the ground, so “a fifth” is a fifth on every map.
  let sum = 0;
  const rank = Float32Array.from(tally, (c) => (sum += c) / (n || 1));
  const out = new Uint16Array(w * h);
  for (let i = 0; i < raw.length; i++) {
    const v = raw[i] * 250;
    const k = Math.min(398, Math.floor(v));
    out[i] = raw[i] > 8 ? 65535 : Math.round(((k ? rank[k - 1] : 0) + (rank[k] - (k ? rank[k - 1] : 0)) * (v - k)) * 60000);
  }
  return out;
}
export function isWater(t, x, y, deep = 0) {
  if (!t.open || t.wx.soak < 0.06) return false;
  const l = read(t);
  if (!l.low) return false;
  const [px, py] = [Math.round(x), Math.round(y) - l.top];
  return px >= 0 && py >= 0 && px < l.w && py < l.h && l.low[py * l.w + px] < (share(t.wx, t.sceneId !== "street") - deep) * 60000;
}
export const inPool = (t, p) => isWater(t, p.x, p.y, 0.004);
// The nearest water worth sweeping.
export function nearestWater(t, from, within) {
  let best = null;
  for (let y = -within / 2; y <= within / 2; y += 9)
    for (let x = -within; x <= within; x += 14) {
      const d = Math.hypot(x, y * 1.4);
      if (d < within && (!best || d < best.d) && isWater(t, from.x + x, from.y + y, 0.02) && !t.blocked(from.x + x, from.y + y, false)) best = { x: from.x + x, y: from.y + y, d };
    }
  return best;
}
// Painted again only when the water has moved, never every frame.
function sheet(t) {
  const l = read(t);
  if (!l.low) return null;
  const { cold = 0, day = 0 } = t.wx;
  const [level, ice, sun] = [Math.round(share(t.wx, t.sceneId !== "street") * 1000), Math.round(clamp((cold - 0.4) * 2.4) * 5) / 5, Math.round(day * 4) / 4];
  const key = `${level},${ice},${sun}`;
  if (l.key === key) return l.pool;
  l.key = key;
  l.pool ||= canvas(l.w, l.h);
  const g = l.pool.getContext("2d");
  const im = (l.ink ||= g.createImageData(l.w, l.h));
  const mix = (a, b, k) => a + (b - a) * k;
  const tone = (night, noon, frozen) => night.map((v, i) => mix(mix(v, noon[i], sun), frozen[i], ice));
  const [rim, body, sky] = [tone([48, 46, 56], [70, 82, 96], [84, 98, 122]), tone([64, 76, 102], [86, 112, 138], [98, 116, 144]), tone([116, 134, 168], [148, 180, 204], [168, 184, 204])];
  const top = level * 60;
  for (let i = 0; i < l.low.length; i++) {
    const d = top - l.low[i];
    if (d <= 0) {
      im.data[i * 4 + 3] = 0;
      continue;
    }
    const y = Math.floor(i / l.w);
    // Wet edge, water, and in the deep part a strip of sky.
    const x = i % l.w;
    const c = d < 260 ? rim : d > 900 && l.gleam(x, y) > 0.7 ? sky : body;
    im.data.set([c[0], c[1], c[2], d < 260 ? 90 + d / 3 : 205], i * 4);
  }
  g.putImageData(im, 0, 0);
  return l.pool;
}
// The water as it lies now, for whoever wants to be seen in it.
export const poolOf = (t) => {
  const c = t.wx.soak >= 0.06 && sheet(t);
  return c ? { c, top: layers.top, key: layers.key } : null;
};
export function drawPools(g, t) {
  if (t.wx.soak >= 0.06) {
    const c = sheet(t);
    if (c) g.drawImage(c, -t.origin[0], layers.top - t.origin[1]);
  }
  // Rings from feet and wheels
  g.fillStyle = "#8fa6cc";
  for (const q of t.rings || []) {
    if (q.step) continue;
    const [r, x, y] = [3 + q.age * 15, q.x - t.origin[0], q.y - t.origin[1]];
    g.globalAlpha = 0.5 * (1 - q.age);
    for (let a = 0; a < 6.28; a += 0.5) {
      const [px, py] = [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.4];
      if (isWater(t, px + t.origin[0], py + t.origin[1])) g.fillRect(Math.round(px), Math.round(py), 2, 1);
    }
  }
  g.globalAlpha = 1;
}

// ------------------------------------------------------------- the map itself
// Taken from the painted ground, pixel by pixel, so it always fits: only grass
// goes yellow, only earth cracks, only what is ground gets dark with water.
// The last two are kept: a film can be somewhere else than he is.
let layers = null;
let other = null;
export function read(t) {
  if (layers?.id === t.sceneId) return layers;
  [layers, other] = [other, layers];
  if (layers?.id === t.sceneId) return layers;
  const bg = t.scene.bg;
  if (!bg?.getContext) return (layers = { id: t.sceneId });
  const [top, end] = reach(t);
  const [w, h] = [bg.width, Math.min(end, bg.height) - top];
  const { data } = bg.getContext("2d").getImageData(0, top, w, h);
  const rand = random(19);
  const cell = 26;
  const [cw, ch] = [Math.ceil(w / cell) + 2, Math.ceil(h / (cell * 0.6)) + 2];
  const patch = noise(83, 38, 13);
  const seeds = Array.from({ length: cw * ch }, () => [rand(), rand(), rand()]);
  const make = () => {
    const c = canvas(w, h);
    const g = c.getContext("2d");
    return { c, g, im: g.createImageData(w, h) };
  };
  const [d1, d2, w1, w2, bare] = [make(), make(), make(), make(), make()];
  const put = (l, at, r, g, b, a) => {
    l.im.data[at] = r;
    l.im.data[at + 1] = g;
    l.im.data[at + 2] = b;
    l.im.data[at + 3] = a;
  };
  const soft = SOFT.test(t.scene.floor || "");
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4;
      if (data[at + 3] < 200) continue;
      const [r, g, b] = [data[at], data[at + 1], data[at + 2]];
      const lum = r * 0.4 + g * 0.45 + b * 0.15;
      // The nearest two of a scatter of points: patches, and the cracks between.
      const [cx, cy] = [x / cell, y / (cell * 0.6)];
      let [a1, a2] = [9, 9];
      const who = patch(x, y);
      for (let j = Math.floor(cy) - 1; j <= Math.floor(cy) + 1; j++)
        for (let i = Math.floor(cx) - 1; i <= Math.floor(cx) + 1; i++) {
          const s = seeds[((j + ch) % ch) * cw + ((i + cw) % cw)];
          const d = Math.hypot(i + s[0] - cx, j + s[1] - cy);
          if (d < a1) [a2, a1] = [a1, d];
          else if (d < a2) a2 = d;
        }
      // Snow keeps off open water, and thins out against the walls.
      const kind = lies(t.scene, x, y + top);
      if (kind === 0) {
        put(bare, at, 0, 0, 0, 255);
        continue;
      }
      if (kind === 1) continue;
      if (!t.scene.flat && b > r * 1.42 && b > g * 1.15) {
        put(bare, at, 0, 0, 0, 255);
        continue;
      }
      if (!t.scene.flat && y < 16 && who * 16 > y) put(bare, at, 0, 0, 0, 255 * (1 - y / 16));
      const early = who + (((x * 7 + y * 13) % 9) / 9 - 0.5) * 0.25 < 0.5;
      const green = g > r * 1.04 && g > b * 1.02;
      const earth = !green && r > b * 1.08;
      if (green) put(early ? d1 : d2, at, lum * 1.42, lum * 1.16, lum * 0.55, 215);
      else if (soft && earth) {
        const crack = a2 - a1 < 0.05;
        if (crack) put(d2, at, r * 0.45, g * 0.42, b * 0.45, 235);
        else put(early ? d1 : d2, at, r * 1.16 + 8, g * 1.1 + 6, b * 0.98, 150);
      }
      const shine = (x * 31 + y * 57 + ((x * y) % 7)) % 97 === 0;
      if (shine) put(w2, at, 120, 140, 176, 150);
      else put(early ? w1 : w2, at, r * (soft && earth ? 0.56 : 0.68), g * (soft && earth ? 0.56 : 0.72), b * (soft && earth ? 0.6 : 0.86), 190);
    }
  for (const l of [d1, d2, w1, w2, bare]) l.g.putImageData(l.im, 0, 0);
  const gleam = noise(61, 21, 1.6);
  const low = hollows(w, h, top, data, t.scene.outdoor, t.scene);
  return (layers = { id: t.sceneId, top, w, h, low, gleam, dry: [d1.c, d2.c], wet: [w1.c, w2.c], bare: bare.c });
}
export function drawGround(g, t) {
  const { soak, parch } = t.wx;
  if (soak > 0.03 || parch > 0.12) {
    const l = read(t);
    const [ox, oy] = t.origin;
    for (const [pair, k] of [[l.dry, (parch - 0.12) / 0.88], [l.wet, soak]])
      pair?.forEach((c, i) => {
        // The second half of the patches only gives in when it lasts.
        const a = clamp(i ? k * 2 - 0.9 : k * 2);
        if (a <= 0) return;
        g.globalAlpha = a * 0.85;
        g.drawImage(c, -ox, l.top - oy);
      });
    g.globalAlpha = 1;
  }
}

// --------------------------------------------------------- walking through it
const HEY = {
  nenek: "[surprised] I bathed on Thursday, thank you!",
  cook: "[laughing] That’s going in the sauce, Bang!",
  courier: "[scared] The PARCELS!",
  guard: "[worried] Speed! Speed, Mas! ... And water!",
  nurse: "[tired] I had one clean uniform. One.",
  fisher: "Hm.",
  student: "[scared] My thesis is in this bag!",
  photographer: "[excited] AGAIN! Do it again! I had the lens cap on!",
  sebastian: "[tired] I’ve been shot at with more warning.",
  ashley: "[laughing] ANDY! He made a WAVE!",
  andrew: "[angry] We walk on this side for a reason.",
  driver: "[happy] That’s my puddle! I do that to people!",
};
const anyone = ["[surprised] Hey!", "[angry] Mind the puddle!", "[tired] ... Thank you. Lovely."];
const plain = (line) => line.match(/^\[(\w+)\] (.*)$/)?.slice(1).reverse() || [line, "neutral"];
export function tread(t, dt) {
  if (t.reduced || !t.open) return;
  const { me } = t;
  const { parch, cover } = t.wx;
  const step = Math.floor((me.step || 0) / (t.bike.on ? 9 : 15));
  const wet = inPool(t, me);
  if (wet && !me.wading && me.moving) {
    t.on.sound("splash");
    t.shed(me.x, me.y - 6, "#8fa6cc", t.bike.on ? 22 : 7);
    if (t.bike.on)
      for (const p of t.people()) {
        if (p.pal || p.frames || Math.hypot(p.x - me.x, (p.y - me.y) * 1.3) > 62 || (p.drenched || -99) > t.time - 45) continue;
        p.drenched = t.time;
        t.shed(p.x, p.y - 20, "#8fa6cc", 9);
        if (!t.held) t.speak(p, ...plain(HEY[p.id] || anyone[Math.floor(t.time) % anyone.length]));
        break;
      }
  }
  t.rings = (t.rings || []).filter((q) => (q.age += dt * 1.3) < 1);
  for (const p of [me, ...t.people()]) {
    const foot = Math.floor((p.step || 0) / 15);
    if (p.moving && foot !== p.ringed && t.rings.length < 24 && (p === me ? wet : inPool(t, p))) t.rings.push({ x: p.x, y: p.y, age: 0 });
    // On wet stone every step throws up a little.
    else if (p.moving && foot !== p.ringed && t.sceneId === "street" && gloss(t) > 0.35 && t.rings.length < 24) t.rings.push({ x: p.x + (foot % 2 ? 4 : -3), y: p.y, age: 0, step: true });
    p.ringed = foot;
  }
  me.wading = wet;
  // Dry ground gets up and follows him.
  if (me.moving && step !== me.dusted && parch > 0.35 && cover < 0.1 && !wet)
    for (let i = 0; i < (t.bike.on ? 2 : 1); i++)
      t.smoke.push({ x: me.x + (Math.random() - 0.5) * 8, y: me.y - 1, age: 1.7 - parch * 0.8, drift: (Math.random() - 0.5) * 8 + t.wx.gust * -8, color: "#b9a27c" });
  me.dusted = step;
}

// ------------------------------------------------------------- what they say
const wx = (f) => Object.assign((k) => Boolean(k.land && f(k.land, k)), { land: true });
export const dusty = wx((l, k) => l.parch > 0.45 && !k.wet);
export const muddy = wx((l, k) => l.soak > 0.55 && !k.wet && l.cover < 0.1);
export const white = wx((l) => l.cover > 0.35);
export const warm = wx((l, k) => l.heat > 0.6 && !k.wet);
export const UNDERFOOT = {
  street: [
    [dusty, `nenek: [worried] My chili’s hanging its head.
      driver: [curious] Water it?
      nenek: [smug] I’m waiting to see who else notices.`],
    [dusty, `fisher: They’ve gone deep.
      courier: [curious] The fish? How do you know?
      fisher: Hm. I would.`],
    [warm, `cook: [laughing] I don’t need coals tonight. I could grill on the pavement.
      guard: [worried] You’d need a permit for the pavement.`],
    [warm, `nurse: [tired] Everybody drink something. That’s not advice, that’s a round.
      cook: [excited] Iced tea! Iced tea for the whole street! Two thousand!`],
    [muddy, `courier: [worried] I’ve lost a shoe. It’s still in the road. It’s standing up.
      guard: [calm] Which road?
      courier: [sad] All of it.`],
    [muddy, `photographer: [happy] The puddles have joined up. I’ve got a lake now.
      sebastian: [tired] Congratulations. It’s in my shoe.`],
    [muddy, `fisher: Good water tonight.
      nenek: [laughing] Everybody else looks at the sky. He looks at the drain.
      fisher: Hm. That’s where supper comes out.`],
    [white, `guard: [worried] What do I write? Nobody’s ever reported this.
      nenek: [calm] Write “cold.” Write “pretty.”
      guard: [shy] ... I’ve written “cold.”`],
  ],
  lane: [
    [muddy, `nenek: [calm] The gutter’s talking again.
      guard: [curious] What does it say?
      nenek: [smug] That somebody ought to sweep the leaves out of it.`],
    [warm, `student: [tired] It’s cooler on the stairs than it is in my room.
      cook: [happy] It’s cooler in my OVEN than it is in your room!`],
    [white, `guard: [worried] The stairs are frozen. I’ve put up a sign.
      nenek: [curious] Where?
      guard: [shy] ... At the bottom of the stairs. I can’t get down there.`],
  ],
  crossroad: [
    [dusty, `keeper: [worried] There’s no green left on this side. They’ve started on the sign.`],
    [muddy, `keeper: [tired] Ten goats, forty feet, one floor. I’m not going to describe it.`],
    [white, `keeper: [scared] They won’t go out. Goats go out in anything. They’re looking at the trees.`],
  ],
  mill: [
    [muddy, `theresa: [happy] Mind the yard, it’ll have your boots. It’s got one of mine from spring.`],
    [dusty, `theresa: [worried] The stream’s low. I can hear the stones. You shouldn’t hear the stones.`],
  ],
};
