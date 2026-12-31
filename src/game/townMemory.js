import { close, parts } from "./benang.js";
import { rushing } from "./pace.js";

// A name or a friendship stamp alone says nothing about the search.
// The old prologue greeting is evidence of the conversation in pre-update saves.
export const askedCook = (flags) => flags.has("cook-search") || flags.has("~cook-hello-1");
export const knowsSafe = (flags) => flags.has("cook-saw-cat") || flags.has("cook-told-cat");

export function atGrill(t, cook) {
  return (
    t.sceneId === "street" &&
    cook &&
    !cook.trek &&
    !cook.home &&
    Math.hypot(cook.x - 716, cook.y - 384) < 22 &&
    Math.hypot(t.me.x - cook.x, t.me.y - cook.y) < 58
  );
}

export function canSeeCat(t, cook) {
  if (!atGrill(t, cook) || !t.catHere || t.catHome || t.bike.on || t.stray.inside === t.hop) return false;
  const cat = t.stray;
  // His boots overlap the grill's collision footprint. Check from above
  // the counter to the cat, without letting a ray pass through the cart.
  const from = { x: cook.x, y: cook.y - 18 };
  return (
    Math.hypot(cat.x - cook.x, cat.y - cook.y) < 54 &&
    t.onScreen(cook) &&
    t.onScreen(cat) &&
    t.clear(from, cat, false)
  );
}

export function acknowledgeCat(t, cook) {
  if (
    t.mode !== "play" ||
    !t.flags.has("pro") ||
    knowsSafe(t.flags) ||
    t.flags.has("posted") ||
    Number(t.vars.fri) ||
    rushing(t.flags) ||
    t.danger ||
    t.trip ||
    t.feast ||
    t.night ||
    t.way ||
    t.script ||
    t.bubbles.length ||
    cook.mute ||
    cook.act ||
    cook.job ||
    !canSeeCat(t, cook)
  )
    return false;
  t.on.flag("cook-saw-cat");
  cook.hailed = true;
  cook.glance = t.toward(cook, t.stray);
  t.wag(cook, "offer");
  const line = askedCook(t.flags) ? "Found her! Better move these sticks." : "Mind the coals, little one.";
  t.speak(cook, line, "warm");
  t.nextBubble = 3;
  t.quietFor = 2.6;
  return true;
}

// The normal patrol ends at x=400. He checks his stride approaching the
// painted edge rather than being sent across the tile for a demonstration.
export const TILE = { x: 372, y: 240 };
export function tileSpeed(t, p, dx, dy = 0) {
  if (
    p.id !== "courier" ||
    t.sceneId !== "street" ||
    p.mute ||
    p.pal ||
    p.led ||
    t.mode !== "play" ||
    t.cut ||
    t.way ||
    t.danger ||
    t.trip ||
    t.held ||
    t.goal?.npc === p.id ||
    t.awaited?.has(p.id) ||
    t.flags.has("posted") ||
    Number(t.vars.fri) ||
    parts(t.vars, "tile") < 3 ||
    rushing(t.flags)
  )
    return 1;
  const x = TILE.x - p.x,
    y = TILE.y - p.y;
  const distance = Math.hypot(x, y),
    length = Math.hypot(dx, dy);
  if (!length || distance < 15 || distance > 46 || x * dx + y * dy <= 0) return 1;
  return Math.abs(x * dy - y * dx) / length <= 12 ? 0.46 : 1;
}

// First visits outrank repeats. Rotate within a tier when another resident
// has already been offered a chance, even if the player walked on.
export function nextVisitor(candidates, last, waits = {}) {
  const first = candidates.filter((c) => c.first);
  const pool = first.length ? first : candidates;
  const i = pool.findIndex((c) => c.id === last);
  const order = [...pool.slice(i + 1), ...pool.slice(0, i + 1)];
  return order.reduce((best, c) =>
    !best || (waits[c.id] || 0) > (waits[best.id] || 0) ? c : best, null);
}

// Count only doors where the visitor could actually have been selected.
// Keep credit across rain, urgent scenes and other ineligible visits.
export function scheduleVisit(t, candidates) {
  if (!candidates.length) return null;
  const key = t.sceneId;
  const waits = t.vars.visitWait?.[key] || {};
  const chosen = nextVisitor(candidates, t.vars.lastVisitor?.[key], waits);
  if (candidates.length > 1 || waits[chosen.id]) {
    const next = { ...waits };
    for (const c of candidates) {
      if (c === chosen) delete next[c.id];
      else next[c.id] = (next[c.id] || 0) + 1;
    }
    t.set("visitWait", { ...t.vars.visitWait, [key]: next });
    t.set("lastVisitor", { ...t.vars.lastVisitor, [key]: chosen.id });
  }
  return chosen;
}

// This exchange is only possible on a real visit, never on trust alone.
export function takingABreak(t) {
  return (
    t.sceneId === "street" &&
    t.duos.break?.on &&
    close("break", t.vars) &&
    !t.vars.breakPlate &&
    !t.wetness &&
    !t.trip &&
    !t.cut &&
    !t.way &&
    !t.danger &&
    !t.me.eat &&
    !rushing(t.flags) &&
    !t.flags.has("posted") &&
    !Number(t.vars.fri)
  );
}
