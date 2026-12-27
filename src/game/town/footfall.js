// Who steps on what. The floor isn't looked up by place, it's read from the
// painted ground under the shoe, so a path sounds like a path and the grass
// beside it like grass, on every map, also the ones nobody has drawn yet.
// Then the weather has its say: puddles, mud, snow, a street still wet.
import { inPool } from "./ground.js";
import { gloss } from "./wet.js";

const CELL = 4;
const maps = new WeakMap();
// g grass, e earth, w water, . whatever people have built.
function read(bg) {
  if (maps.has(bg)) return maps.get(bg);
  const [w, h] = [Math.floor(bg.width / CELL), Math.floor(bg.height / CELL)];
  const c = document.createElement("canvas");
  Object.assign(c, { width: w, height: h });
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(bg, 0, 0, w, h);
  const { data } = g.getImageData(0, 0, w, h);
  const is = new Uint8Array(w * h);
  for (let i = 0; i < is.length; i++) {
    const [r, gr, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
    is[i] = b > r * 1.42 && b > gr * 1.15 ? 3 : gr > r * 1.04 && gr > b * 1.02 ? 1 : r > b * 1.08 ? 2 : 0;
  }
  const map = { w, h, is };
  maps.set(bg, map);
  return map;
}
// Most of what is around a foot, so one blade of grass doesn't make a lawn.
function under(bg, x, y) {
  const { w, h, is } = read(bg);
  const n = [0, 0, 0, 0];
  const [cx, cy] = [Math.floor(x / CELL), Math.floor(y / CELL)];
  for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) if (cx + i >= 0 && cx + i < w && cy + j >= 0 && cy + j < h) n[is[(cy + j) * w + cx + i]]++;
  return n.indexOf(Math.max(...n));
}
// Carpets that are painted into the floor. The ones that lie on it say so.
const RUGS = {
  home: [[206, 199, 323, 263], [366, 134, 437, 164]],
  warung: [[410, 233, 507, 267]],
};
RUGS.tuesday = RUGS.wednesday = RUGS.thursday = RUGS.home;
const on = ([x1, y1, x2, y2], x, y) => x > x1 && x < x2 && y > y1 && y < y2;

export function floorAt(t, x, y) {
  const { scene, sceneId: id } = t;
  if ((RUGS[id] || []).some((r) => on(r, x, y))) return "carpet";
  for (const { img, x: rx, y: ry } of scene.items || [])
    if (img?.rug && Math.abs(x - rx) < img.width / 2 && y < ry && y > ry - img.height) return "carpet";
  const base = scene.floor || "stone";
  if (!t.open) return base;
  const { rain, soak, cover } = t.wx;
  const p = { x, y };
  if (cover > 0.35) return "snow";
  if (soak >= 0.06 && inPool(t, p)) return "puddle";
  let floor = base;
  if (scene.flat) floor = y > 340 && y < 402 ? "wood" : "stone";
  else if (id === "street") floor = y > 283 && y < 363 ? "road" : "stone";
  else if (scene.bg?.getContext) {
    const kind = under(scene.bg, x, y);
    floor = kind === 3 ? "puddle" : kind === 1 ? (base === "leaves" ? "leaves" : "grass") : kind === 2 ? (base === "dirt" && id !== "crossroad" ? "dirt" : "path") : base;
  }
  if (/dirt|path/.test(floor) && soak > 0.5) return "mud";
  if (/stone|road/.test(floor) && (rain > 0.3 || gloss(t) > 0.35)) return "wet";
  return floor;
}

// ------------------------------------------------------------ from over there
// Where a noise is, for somebody standing where he stands: which side of the
// picture, and how far from him.
export function from(t, p) {
  if (!p) return undefined;
  const { me } = t;
  const d = Math.hypot(p.x - me.x, (p.y - me.y) * 1.2);
  return {
    pan: Math.max(-0.8, Math.min(0.8, (((p.x - t.origin[0]) / t.w) * 2 - 1) * 0.75)),
    far: Math.max(0, Math.min(1, (d - 46) / 250)),
  };
}

// ------------------------------------------------------------------ the shoes
const HALF = 18.5;
// A foot is down when the drawing puts it down. Where nobody draws legs, it
// goes by how far they have come.
function lands(t, p, stride) {
  const s = (p.sole ||= {});
  const drawn = p.legs && !t.reduced && t.time - p.legs.at < 0.2;
  const now = drawn ? Math.floor(p.legs.turn * 2) : Math.floor(((p.step || 0) + stride / 2) / stride);
  const was = s.drawn === drawn ? s.now : undefined;
  Object.assign(s, { now, drawn });
  if (was === undefined || was === now) return false;
  return drawn ? !p.legs.rest || p.legs.still < 0.1 : now > was;
}
// Whoever has paws, and whatever comes out of the trees, goes by the ground.
function covers(p, stride) {
  const s = (p.pads ||= { x: p.x, y: p.y, gone: 0 });
  const d = Math.hypot(p.x - s.x, p.y - s.y);
  s.x = p.x;
  s.y = p.y;
  // Being put somewhere isn't walking.
  if (d > 14) return (s.gone = 0), false;
  if ((s.gone += d) < stride) return false;
  s.gone = 0;
  return true;
}
const quietly = (t) => t.mode !== "play" || t.night?.dream;
export function footfall(t) {
  if (quietly(t)) return;
  const { me } = t;
  const others = [];
  const steps = (p, how, stride = HALF) => {
    if (p.sit || p.hidden || p.trek === "ride") return;
    if (lands(t, p, stride)) others.push([p, how]);
  };
  // For one evening the feet are hers.
  if (t.scene.state?.paws) {
    if (covers(me, 13)) others.push([me, { who: "cat", soft: 0.6 }]);
  } else if (!t.bike.on && lands(t, me, 19)) {
    const f = t.scene.state?.fight;
    const v = f ? Math.hypot(f.vx || 0, f.vy || 0) : 0;
    t.on.sound("step", { floor: floorAt(t, me.x, me.y), who: "sebas", run: Math.min(1, v / 130), soft: damp(t) }, { pan: from(t, me).pan * 0.5 });
  }
  const near = (p) => Math.abs(p.x - me.x) < 260 && Math.abs(p.y - me.y) < 170;
  const met = new Set([me]);
  for (const p of [...t.people(), ...(t.fighters || [])]) {
    if (met.has(p) || !near(p)) continue;
    met.add(p);
    if (p.frames || p.id === "cat") {
      if (covers(p, 13)) others.push([p, { who: "cat", soft: 0.6 }]);
    } else steps(p, { who: p.id, soft: 0.5 });
  }
  const c = t.stray;
  if (c && !met.has(c) && !c.inside && near(c) && covers(c, 13)) others.push([c, { who: "cat", soft: 0.6 }]);
  for (const h of t.scene.state?.fight?.foes || [])
    if (/hound|runner|alpha/.test(h.kind) && !/leap/.test(h.mode) && near(h) && covers(h, 17)) others.push([h, { who: "beast", soft: h.kind === "alpha" ? 1.3 : 0.7 }]);
  // The nearest three. A crowd is not a drum kit.
  if (!others.length) return;
  others.sort(([a], [b]) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
  for (const [p, how] of others.slice(0, 3)) t.on.sound("step", { floor: floorAt(t, p.x, p.y), ...how }, from(t, p));
}
// Straight in out of the rain, the first few steps still have the street in them.
function damp(t) {
  const s = (t.soles ||= { wet: 0 });
  if (t.open) s.wet = /wet|puddle|mud|snow/.test(floorAt(t, t.me.x, t.me.y)) ? 9 : 0;
  else if (s.wet > 0) t.on.sound("step-wet", null, { far: 0.45 + 0.05 * (9 - s.wet--) });
  return 1;
}

// ------------------------------------------------------------------ the doors
const DOORS = [
  [/warung/, "door-beads"],
  [/gallery/, "door-glass"],
  [/archive/, "door-heavy"],
  [/witch|inside|house/, "door-old"],
  [/ward|corridor|bathroom/, "door-swing"],
  [/dungeon/, "door-iron"],
];
// From one place to the next. A path from one field to another has no door.
export function doorway(a, was, b, id) {
  const out = (s) => Boolean(!s || s.outdoor || s.horizon);
  if (out(a) && out(b)) return null;
  const inner = out(b) ? was : id;
  return DOORS.find(([test]) => test.test(inner))?.[1] || "door";
}
