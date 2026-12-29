// What a cold night leaves behind. Snow lies where it fell, on the ground and
// along the top of everything; people walk through it and leave a trail; and
// when it turns warm it goes the way it came, a bit at a time.
import { canvas, random } from "./brush.js";
import { reach, read } from "./ground.js";

const TILE = 160;
const STEPS = 7;
let tiles = null;
// Seven stages of the same patches growing into each other.
const ground = () => {
  if (tiles) return tiles;
  const rand = random(77);
  const blobs = Array.from({ length: 46 }, () => [rand() * TILE, rand() * TILE, 9 + rand() * 20, 4 + rand() * 7, rand() * 0.75]);
  const grain = Array.from({ length: TILE * TILE }, () => rand());
  tiles = Array.from({ length: STEPS }, (_, n) => {
    const c = canvas(TILE, TILE);
    const g = c.getContext("2d");
    const k = (n + 1) / STEPS;
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) {
        let v = 0;
        for (const [bx, by, rx, ry, late] of blobs) {
          let dx = Math.abs(x - bx);
          let dy = Math.abs(y - by);
          if (dx > TILE / 2) dx = TILE - dx;
          if (dy > TILE / 2) dy = TILE - dy;
          const d = (dx / rx) ** 2 + (dy / ry) ** 2;
          v = Math.max(v, (k * 1.7 - late) * (1.5 - d));
        }
        const q = v + (grain[y * TILE + x] - 0.5) * 0.35;
        if (q < 0.36 && !(k > 0.8 && q > -0.3)) continue;
        g.fillStyle = q > 0.75 ? "#dfeaf6" : q > 0.36 ? "#c3d4e8" : "#a9bdd6";
        g.fillRect(x, y, 1, 1);
      }
    return c;
  });
  return tiles;
};
// One for the town and one for a film over it, or they would take turns.
const sheets = new WeakMap();
export function lying(view, t, cover) {
  if (cover < 0.02) return;
  const [from, to] = reach(t);
  let sheet = sheets.get(view.canvas);
  if (sheet?.width !== t.w || sheet.height !== t.h) sheets.set(view.canvas, (sheet = canvas(t.w, t.h)));
  const g = sheet.getContext("2d");
  g.clearRect(0, 0, t.w, t.h);
  const [ox, oy] = t.origin;
  const at = cover * STEPS;
  const n = Math.min(STEPS - 1, Math.floor(at));
  const top = Math.max(0, from - oy);
  g.save();
  g.beginPath();
  g.rect(-ox, top, t.scene.w, Math.max(0, to - oy - top));
  g.clip();
  // One stage under the next, so nothing ever pops up.
  for (const [tile, a] of [[ground()[n - 1], 1], [ground()[n], Math.min(1, at - n)]]) {
    if (!tile || a <= 0) continue;
    g.globalAlpha = a * 0.62;
    for (let y = -((oy % TILE) + TILE) % TILE; y < t.h; y += TILE)
      for (let x = -((ox % TILE) + TILE) % TILE; x < t.w; x += TILE) g.drawImage(tile, Math.round(x), Math.round(y));
  }
  const { bare } = read(t);
  if (bare) {
    g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-out";
    g.drawImage(bare, -ox, from - oy);
    g.globalCompositeOperation = "source-over";
  }
  // Where people have been
  g.fillStyle = "#4b5c78";
  for (const p of t.prints || []) {
    g.globalAlpha = Math.min(0.55, cover) * Math.max(0, 1 - p.age);
    g.fillRect(Math.round(p.x - ox) - 2, Math.round(p.y - oy) - 1, 4, 2);
  }
  g.restore();
  g.globalAlpha = 1;
  view.globalAlpha = 1;
  view.drawImage(sheet, 0, 0);
}
// The same patches close to the camera: on the ground under a hand, say.
export function drift(g, x, y, w, h, cover, light, zoom = 2) {
  if (cover < 0.05) return;
  const tile = ground()[Math.min(STEPS - 1, Math.floor(cover * STEPS))];
  const c = canvas(Math.ceil(w / zoom), Math.ceil(h / zoom));
  const d = c.getContext("2d");
  for (let i = -30; i < c.width; i += TILE) for (let j = -20; j < c.height; j += TILE) d.drawImage(tile, i, j);
  // Lit by whatever is burning there, and by nothing else.
  d.globalCompositeOperation = "source-atop";
  const f = d.createLinearGradient(0, 0, 0, c.height);
  light.forEach((col, i) => f.addColorStop(i / (light.length - 1), col));
  d.fillStyle = f;
  d.fillRect(0, 0, c.width, c.height);
  // It lies in heaps, so the far side of it is never a straight line.
  for (let i = 0; i < c.width; i++) {
    const cut = 5 + Math.sin(i * 0.052) * 3 + Math.sin(i * 0.17 + 1) * 1.6 + (((i >> 1) * 37) % 3) * 0.7;
    d.clearRect(i, 0, 1, Math.max(0, Math.round(cut)));
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(c, x, y, c.width * zoom, c.height * zoom);
}
// Everybody, not only him. New snow fills them in again.
export function treads(t, dt, cover, snow) {
  t.prints = (t.printed === t.hop && t.prints) || [];
  t.printed = t.hop;
  for (const p of t.prints) p.age += dt * (0.012 + snow * 0.05);
  if (t.prints.length) t.prints = t.prints.filter((p) => p.age < 1).slice(-160);
  if (cover < 0.12) return;
  const beasts = (t.scene.state.fight?.foes || []).filter((h) => h.up > 0.15 && !/leap|under|sink/.test(h.mode));
  for (const p of [t.me, ...t.people(), ...beasts]) {
    if (p.sit || p.lying) continue;
    const was = p.trod?.hop === t.hop ? p.trod : (p.trod = { hop: t.hop, x: p.x, y: p.y, left: 1 });
    const d = Math.hypot(p.x - was.x, p.y - was.y);
    if (d < 9) continue;
    const side = (was.left = -was.left) * 3;
    if (d < 40) t.prints.push({ x: p.x + (Math.abs(p.x - was.x) > Math.abs(p.y - was.y) ? 0 : side), y: p.y + (Math.abs(p.x - was.x) > Math.abs(p.y - was.y) ? side * 0.5 : 0), age: 0 });
    Object.assign(was, { x: p.x, y: p.y });
  }
}
// The same thing, with snow along every edge that faces the sky.
const capped = new WeakMap();
export function caps(img) {
  if (capped.has(img)) return capped.get(img);
  const { width: w, height: h } = img;
  const src = img.getContext?.("2d").getImageData(0, 0, w, h).data;
  if (!src) return null;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const solid = (x, y) => y >= 0 && y < h && src[(y * w + x) * 4 + 3] > 120;
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h - 6; y++) {
      if (!solid(x, y) || solid(x, y - 1)) continue;
      const thick = 1 + ((x * 7 + y * 3) % 5 < 3) + ((x * 13 + y) % 11 < 3);
      for (let i = 0; i < thick && solid(x, y + i); i++) {
        g.fillStyle = i ? "#c3d4e8" : "#eef5fc";
        g.fillRect(x, y + i, 1, 1);
      }
    }
  capped.set(img, c);
  return c;
}
// Breath, when it's cold enough to see it.
export function breath(t, dt, cold) {
  if (cold < 0.4 || t.reduced) return;
  for (const p of [t.me, ...t.people()]) {
    if (p.frames || p.lying) continue;
    if ((p.puff = (p.puff ?? Math.random() * 2.6) - dt) > 0) continue;
    p.puff = (p.moving ? 1.5 : 2.7) + Math.random() * 0.5;
    const way = p.face === "left" ? -1 : p.face === "right" ? 1 : 0;
    if (p.face === "up") continue;
    // Beside the face, never in front of it.
    for (let i = 0; i < 4; i++)
      t.smoke.push({ x: p.x + (way || 0.8) * (10 + i * 2.4), y: p.y - (p.sit ? 30 : 38) - i * 0.8, age: 1.1 + i * 0.14, drift: (way || 0.8) * 9 + (t.wx.gust || 0) * -8, color: "#dce8f6", small: true });
  }
}
