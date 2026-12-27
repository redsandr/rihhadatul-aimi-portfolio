// Where two of them can do something together. Every place is worked out from
// where they are standing: what's solid, what can be reached, and what hangs in
// front of it on the screen. No room has a spot of its own in here.
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ------------------------------------------------------- what stands in front
// Floor can be free and still be behind something: a window sill, a counter.
// Somebody small who sits there looks as if she's in a box.
const masks = new WeakMap();
function mask(img) {
  let m = masks.get(img);
  if (m === undefined) {
    m = null;
    try {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      m = g.getImageData(0, 0, c.width, c.height);
    } catch {}
    masks.set(img, m);
  }
  return m;
}
const CAT = { w: 11, h: 16 };
export function covered(t, x, y, { w, h } = CAT) {
  const known = (t.coveredAt ??= {});
  if (known.hop !== t.hop) Object.assign(known, { hop: t.hop, cells: new Map() });
  const key = `${Math.round(x / 3)},${Math.round(y / 3)},${w}`;
  if (known.cells.has(key)) return known.cells.get(key);
  let hid = 0;
  let all = 0;
  const front = t.scene.items.filter((i) => i.img?.width && i.y + (i.above || 0) > y + 0.5 && Math.abs(i.x - x) < i.img.width / 2 + w && i.y - i.img.height < y);
  for (let dx = -w; dx <= w; dx += 2)
    for (let dy = -h; dy <= 0; dy += 2) {
      all++;
      if (front.some((i) => {
        const m = mask(i.img);
        const [px, py] = [Math.round(x + dx - i.x + i.img.width / 2), Math.round(y + dy - i.y + i.img.height)];
        return m && px >= 0 && py >= 0 && px < m.width && py < m.height && m.data[(py * m.width + px) * 4 + 3] > 120;
      })) hid++;
    }
  const out = hid / all > 0.16;
  known.cells.set(key, out);
  return out;
}
export const stands = (t, x, y) => !t.blocked(x, y, false) && !covered(t, x, y);
// Free floor on the other side of a wall is no use to anybody.
export function reaches(t, p, to) {
  if (t.clear(p, to, false)) return true;
  const last = t.route(to.x, to.y, p).at(-1);
  return Boolean(last) && far(last, to) < 6;
}

// ------------------------------------------------------------- places for two
const RINGS = [[0, 0]];
for (let r = 7; r <= 98; r += 7) for (let a = 0; a < 12; a++) RINGS.push([Math.cos((a * Math.PI) / 6) * r, Math.sin((a * Math.PI) / 6) * r * 0.8]);
// Her, and him beside her at arm's length: as few steps as possible for both,
// and his count double. She only gets up if she has to.
export function together(t, c, gap = 24, { still = false } = {}) {
  const { me } = t;
  const list = [];
  for (const [dx, dy] of still ? RINGS.slice(0, 1) : RINGS) {
    const cat = { x: c.x + dx, y: c.y + dy };
    if (!stands(t, cat.x, cat.y)) continue;
    for (const s of [-1, 1]) {
      const him = { x: cat.x + s * gap, y: cat.y + 1.5 };
      if (t.blocked(him.x, him.y, false) || !t.clear(cat, him, false)) continue;
      list.push({ cat, him, cost: far(cat, c) + far(him, me) * 2 });
    }
  }
  list.sort((a, b) => a.cost - b.cost);
  return list.slice(0, 12).find((p) => reaches(t, me, p.him) && reaches(t, c, p.cat)) || null;
}
// Where somebody stands to reach somebody else: at arm's length if there's floor
// for it, on the side they come from, and as few steps as possible.
export function facing(t, goes, stays, gap) {
  const own = goes.x <= stays.x ? -1 : 1;
  const low = stays.sit ? 5 : -1;
  const list = [];
  for (const more of [0, 5, 10, -4])
    for (const dy of [0, 6, -6, 12, -12])
      for (const s of [own, -own]) {
        const at = { x: stays.x + s * (gap + more), y: stays.y + low + dy };
        if (!t.blocked(at.x, at.y, false)) list.push({ ...at, cost: far(at, goes) + Math.abs(more) * 2 + Math.abs(dy) * 3 + (s === own ? 0 : 8) });
      }
  list.sort((a, b) => a.cost - b.cost);
  const side = list.slice(0, 8).find((p) => far(p, goes) < 3 || (reaches(t, goes, p) && walked(t, goes, p) < 130));
  if (side || Math.abs(goes.y - stays.y) > 66) return side || null;
  // A counter between them. Across it, then, and not straight above each other.
  return [own, -own].map((s) => ({ x: stays.x + s * gap * 0.8, y: goes.y })).find((p) => !t.blocked(p.x, p.y, false) && reaches(t, goes, p) && walked(t, goes, p) < 60) || null;
}
const walked = (t, p, to) => {
  if (t.clear(p, to, false)) return far(p, to);
  let [n, at] = [0, p];
  for (const q of t.route(to.x, to.y, p)) (n += far(at, q)), (at = q);
  return n;
};
// He stays where he is, and she comes to him.
export function beside(t, c, gap = 21) {
  const { me } = t;
  const side = c.x < me.x ? -1 : 1;
  for (const more of [0, 7, 14, 24])
    for (const s of [side, -side])
      for (const dy of [2, -8, 8, -16, 16]) {
        const at = { x: me.x + s * (gap + more), y: me.y + dy };
        if (stands(t, at.x, at.y) && reaches(t, c, at)) return at;
      }
  return { x: c.x, y: c.y };
}

// ------------------------------------------------------------ room to play in
// As much floor as there is round a point, with nothing on it.
const REACH = [120, 74, 120, 64];
export function yard(t, at) {
  const [x0, y0, x1, y1] = t.scene.bounds;
  const r = [at.x - 8, at.y - 6, at.x + 8, at.y + 6];
  const strip = (a, b, c, d) => {
    if (a < x0 + 4 || b < y0 + 4 || c > x1 - 4 || d > y1 - 4) return false;
    let [n, behind] = [0, 0];
    for (let x = a; x <= c; x += 6)
      for (let y = b; y <= d; y += 6) {
        if (t.blocked(x, y, false)) return false;
        if (n++ % 2 === 0 && covered(t, x, y)) behind++;
      }
    // A lamp post in it is fine. A whole counter in front of it isn't.
    return behind <= n * 0.12;
  };
  if (!strip(...r)) return r;
  for (let k = 0, stuck = 0; stuck < 4; k = (k + 1) % 4) {
    const to = r[k] + (k < 2 ? -6 : 6);
    const limit = k % 2 ? at.y + (k < 2 ? -REACH[1] : REACH[3]) : at.x + (k < 2 ? -REACH[0] : REACH[2]);
    // Only the new edge: the rest of it has been looked at.
    const edge = [[to, r[1], to, r[3]], [r[0], to, r[2], to], [to, r[1], to, r[3]], [r[0], to, r[2], to]][k];
    if ((k < 2 ? to >= limit : to <= limit) && strip(...edge)) (r[k] = to), (stuck = 0);
    else stuck++;
  }
  return r;
}
const room = (r) => Math.min(1, (r[2] - r[0]) / 200) + Math.min(1, (r[3] - r[1]) / 96);
export const plenty = (r) => r[2] - r[0] >= 130 && r[3] - r[1] >= 48;
// Here if there's room, and otherwise the nearest place that has it.
export function playground(t) {
  const { me } = t;
  const own = yard(t, me);
  if (plenty(own)) return { at: { x: me.x, y: me.y }, yard: own };
  const list = [];
  for (let r = 20; r <= 180; r += 20)
    for (let a = 0; a < 12; a++) {
      const at = { x: me.x + Math.cos((a * Math.PI) / 6) * r, y: me.y + Math.sin((a * Math.PI) / 6) * r * 0.8 };
      if (t.blocked(at.x, at.y, false)) continue;
      const y = yard(t, at);
      if (plenty(y)) list.push({ at, yard: y, cost: r - room(y) * 30 });
    }
  list.sort((a, b) => a.cost - b.cost);
  return list.slice(0, 10).find((p) => reaches(t, me, p.at)) || null;
}
