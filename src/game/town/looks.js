// What is on somebody's face, and why. Nothing here belongs to a scene: it comes
// from the weather, from what the story says about them, or from something that
// has just happened, and that goes away again by itself.

const has = (t, f) => t.flags.has(f);
// From the story. Hurt until she is looked after, and a plaster until it's over.
const STORY = {
  ciri: [["hurt", (t) => has(t, "r4") && !has(t, "r5") && !has(t, "r5-tended")], ["plaster", (t) => (has(t, "r5") || has(t, "r5-tended")) && !has(t, "r6-won")]],
};
const sore = (t, id) => (STORY[id] || []).some(([, when]) => when(t));
// How long each of them stays, in seconds.
const LASTS = { hurt: 260, sauce: 200, sweat: 45, wet: 26, flour: 240, mud: 200, snow: 16, plaster: 400 };
// Nobody has told these two that it's cold.
const HARDY = new Set(["ciri", "guts", "rider"]);

export function smear(t, id, what, secs = LASTS[what]) {
  ((t.smears ||= {})[id] ||= {})[what] = t.time + secs;
}
export const wipe = (t, id, what) => what ? delete t.smears?.[id]?.[what] : delete t.smears?.[id];

export function outside(t, p) {
  if (!p || !t.open || !t.scene.outdoor) return;
  const under = t.roofed(p) || Boolean(p.brolly);
  if (under) return;
  if (t.wx.rain >= 0.25) smear(t, p.id || "sebas", "wet");
  if (t.wx.snow > 0.3) smear(t, p.id || "sebas", "snow");
}
export const freezing = (t, id) => Boolean(t.open && t.scene.outdoor && t.wx.cold > 0.5 && !HARDY.has(id));

export function looks(t, id) {
  const p = id === "sebas" ? t.me : t.people().find((q) => q.id === id);
  outside(t, p && (p.id ? p : Object.assign(Object.create(p), { id })));
  const on = new Set();
  for (const [what, when] of STORY[id] || []) if (when(t)) on.add(what);
  if (freezing(t, id)) on.add("flush");
  for (const [what, until] of Object.entries(t.smears?.[id] || {})) if (until > t.time) on.add(what);
  // Rain washes the rest of it off.
  if (on.has("wet")) for (const what of ["sauce", "flour", "mud"]) if (on.delete(what)) wipe(t, id, what);
  return ["hurt", "plaster", "mud", "flush", "flour", "sauce", "sweat", "wet", "snow"].filter((w) => on.has(w));
}
// The words say one thing, and the body has its own opinion.
export function bodyOf(t, id, mood, on) {
  if ((t.chews?.[id] || 0) > t.time) return "eating";
  if (on.includes("hurt") && id !== "sebas" && /^(tired|scared)$/.test(mood)) return "hurt";
  // Laughing hurts. It gets as far as a smile.
  if (sore(t, id) && /^(laughing|excited)$/.test(mood)) return "warm";
  if (mood === "calm" && t.wx?.cold > 0.85 && freezing(t, id)) return "cold";
  return mood;
}
