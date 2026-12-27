// Putting satay on the sticks. Grilling is about when; this is about what comes
// before what. The first piece on slides all the way down to the handle, so
// whatever has to be at the point goes on last.
import { doors } from "./pace.js";

export const SORTS = { big: { name: "big piece", thick: 3 }, small: { name: "small piece", thick: 1 }, fat: { name: "piece of fat", thick: 2 } };
export const LONG = 4;
export const STICKS = 4;
const KINDS = Object.keys(SORTS);

// What's wrong with a stick, from the handle (0) to the point, or null.
export function fault(stick) {
  const last = stick.length - 1;
  if (stick[last] === "fat") return "drips";
  if (stick[0] === "fat") return "greasy";
  if (stick[last] !== "big") return "thin";
  if (stick.some((s, i) => i && s === stick[i - 1])) return "twins";
  return null;
}
export const thick = (stick) => stick.reduce((n, s) => n + SORTS[s].thick, 0);
// Thickest first onto the coals. Two that are the same can go either way round.
export const inOrder = (sticks, order) => order.every((k, i) => !i || thick(sticks[order[i - 1]]) >= thick(sticks[k]));

const every = (n) => (n ? every(n - 1).flatMap((s) => KINDS.map((k) => [...s, k])) : [[]]);
const RIGHT = every(LONG).filter((s) => !fault(s));
const any = (list) => list[Math.floor(Math.random() * list.length)];
// A board he can always finish: it's counted from four sticks that are right,
// and they're never all equally thick.
export function board() {
  let sticks;
  do sticks = Array.from({ length: STICKS }, () => any(RIGHT));
  while (new Set(sticks.map(thick)).size < 2);
  return Object.fromEntries(KINDS.map((k) => [k, sticks.flat().filter((s) => s === k).length]));
}

// ------------------------------------------------- the tray he helped to make
const GAP = 10;
export const last = (vars) => vars.tray || { n: 0, at: -GAP };
// Known to the talk list: he's in his own kitchen, and it's been a while.
export const canPrep = ({ vars }) => vars.homes?.cook?.at === "c" && doors(vars) - last(vars).at >= GAP;
// What the tray is worth at the grill, while it's still there.
export const ready = (vars) => (vars.tray && !vars.tray.gone ? vars.tray : null);
export const eaten = (t) => ready(t.vars) && t.set("tray", { ...t.vars.tray, gone: true });
