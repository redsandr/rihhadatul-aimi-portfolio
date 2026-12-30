// The cracks. The moment he opens his hand every one of them lights up again,
// and each stays open until the sun has got to it. Nobody has to hurry: the sun
// only goes up a step when somebody has gone home.
import { on, partOf } from "../way.js";
import { tear } from "../sobek.js";

export const WAYS = {
  guts: { scene: "street", x: 96, y: 402 },
  fran: { scene: "street", x: 316, y: 226 },
  cahara: { scene: "street", x: 655, y: 226 },
  tenma: { scene: "street", x: 1318, y: 226 },
  andrew: { scene: "street", x: 1464, y: 226 },
  // Next to the lamp she fell past, the first time. It’s only there for her.
  ciri: { scene: "street", x: 592, y: 330 },
  hill: { scene: "hill", x: 436, y: 250 },
};
const GREEN = "130,240,180";
export const gone = (t, id) => on(t, `bye-${id}`);
// Whoever still has somewhere to be. The two of them share one.
export const LEAVE = ["guts", "fran", "cahara", "tenma", "andrew"];
export const left = (flags) => LEAVE.filter((id) => !flags.has(`bye-${id}`)).length;
const wants = (t, id) => {
  const part = partOf(t);
  // While they are lighting up, the play says which.
  if (t.cracks && t.cut) return t.cracks.has(id);
  if (part < 1 || part > 4 || id === "ciri") return false;
  return id === "hill" ? part < 4 : !gone(t, id);
};
const kept = new Map();
const cut = (f, shut, out) => {
  const [a, b] = [Math.round(shut * 12) / 12, Math.round(out * 6) / 6];
  const key = `${f},${a},${b}`;
  if (!kept.has(key)) kept.set(key, tear(f, a, b));
  return kept.get(key);
};
// `k`: how far open. `out`: how much of the seam it leaves has gone.
function grows(t, s) {
  if (s.waysAt === t.time) return;
  const dt = s.waysAt === undefined ? 0 : Math.min(0.1, Math.max(0, t.time - s.waysAt));
  s.waysAt = t.time;
  s.ways ||= {};
  for (const id of Object.keys(WAYS)) {
    if (WAYS[id].scene !== t.sceneId) continue;
    const want = wants(t, id);
    const w = (s.ways[id] ||= { k: want ? 1 : 0, out: 0 });
    if (want) (w.k = Math.min(1, w.k + dt / 0.9)), (w.out = 0);
    else if (w.k > 0) w.k = Math.max(0, w.k - dt / 1.3);
    else w.out = Math.min(1, w.out + dt / 0.6);
  }
}
const shown = (s, id, time, t) => {
  if (t.sceneId === WAYS[id].scene) grows(t, s);
  const w = s.ways?.[id];
  if (!w || (w.k <= 0 && (w.out >= 1 || !w.was))) return null;
  w.was = true;
  return cut(t.reduced ? 0 : Math.floor(time * 6) % 3, 1 - w.k, w.k > 0 ? 0 : w.out);
};
export function celah(scenes) {
  for (const [id, { scene, x, y }] of Object.entries(WAYS)) scenes[scene].items.push({ img: (s, time, t) => shown(s, id, time, t), x, y, solid: null });
  for (const name of ["street", "hill"]) {
    const scene = scenes[name];
    const { mood } = scene;
    const mine = Object.entries(WAYS).filter(([, w]) => w.scene === name);
    scene.mood = (s, time) => [
      ...(mood?.call(scene, s, time) || []),
      ...mine.filter(([id]) => s.ways?.[id]?.k > 0).map(([id, { x, y }]) => ({ x, y: y - 26, r: 62, color: GREEN, power: 0.85 * s.ways[id].k, flicker: 0.08 })),
    ];
  }
}
// Somebody walks into the light, and for a moment there’s only their outline.
export function* through(t, p, id, pace = 58) {
  const { x, y } = WAYS[id];
  // The last step is one nobody else can take, so it isn’t asked for.
  yield t.goes(p, x, y + 8, pace);
  p.face = "up";
  t.on.sound("light");
  yield 0.5;
  p.vanish = true;
  t.stage = t.stage.filter((q) => q !== p);
}
