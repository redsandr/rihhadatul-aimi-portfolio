// What changes hands in this town is seen changing hands. Nothing here knows
// about anybody in particular: the bag says what's new or gone and who it came
// from, and whoever that is does it if they're standing (or sitting) there.
import { carried, image } from "../bag.js";
import { gives, pat } from "./duet.js";

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Things that end with a hand on a shoulder instead of something in it.
const PATS = { "gl-3": "guts", w1: "sebastian" };

// A flag has just been put down: was there anything in it?
export function noted(t, id, before) {
  if (t.mode !== "play") return;
  const was = new Set(carried(before).map((c) => c.id));
  const now = carried(t.flags);
  const have = new Set(now.map((c) => c.id));
  const next = [];
  for (const c of carried(before))
    if (c.now && !have.has(c.id) && c.hands !== false) next.push({ from: "me", to: null, thing: c });
  for (const c of now) if (c.from && !was.has(c.id) && c.hands !== false) next.push({ from: c.from, to: "me", thing: c });
  if (PATS[id]) next.push({ from: PATS[id], to: "me" });
  if (next.length) t.owed = [...(t.owed || []), ...next.map((o) => ({ ...o, hop: t.hop, at: t.time }))];
}
// The moment nobody is talking any more, it happens.
export function owes(t) {
  if (!t.owed?.length) return null;
  const list = t.owed;
  t.owed = null;
  if (t.night || t.trip || t.bike.on || t.me.sit || t.reduced || t.scene.state.fight) return null;
  const jobs = [];
  for (const o of list) {
    // Too late, or it happened in a film: then it has been seen already.
    if (o.hop !== t.hop || t.time - o.at > 90) continue;
    const id = o.from === "me" ? t.lastTalk?.id : o.from;
    const p = t.people().find((q) => q.id === id);
    if (!p?.sheet?.arm || p.sheet.small || p.lying || p.astride || far(p, t.me) > 110) continue;
    if (!jobs.some((j) => j.id === id && (j.from === "me") === (o.from === "me"))) jobs.push({ ...o, id });
  }
  return jobs.length ? () => hand(t, jobs) : null;
}
function* hand(t, jobs) {
  for (const j of jobs) {
    const old = t.people().find((q) => q.id === j.id);
    if (!old) continue;
    const pal = t.company()?.id === j.id;
    const p = t.actor(j.id, old.x, old.y, { sit: old.sit, eat: old.eat, face: old.face, above: old.above, mood: old.mood });
    const [a, b] = j.from === "me" ? [t.me, p] : [p, t.me];
    if (j.thing) yield* gives(t, a, b, image(j.thing));
    else yield* pat(t, a, b);
    if (pal) {
      t.stage = t.stage.filter((q) => q !== p);
      if (t.pal) Object.assign(t.pal, { x: p.x, y: p.y, face: p.face });
    } else t.hand(j.id, p.x, p.y);
  }
}
