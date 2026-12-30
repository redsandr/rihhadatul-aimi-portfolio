// How much of the light is on. The lamps themselves don't know: this says it
// for the room he is in, and everything that shines asks here first.
import { dark } from "../malam.js";
import { quiet } from "./malam/sepi.js";

const FIRE = "255,170,90";
const candle = (x, y, r = 74, power = 1) => ({ x, y, r, color: FIRE, power, flicker: 0.12 });
export const CANDLES = [[362, 424], [398, 422], [436, 424]];
const none = () => 0;
// base: what's left of the night itself. of: what's left of one lamp.
export function dimmer(t) {
  const { sceneId: id, scene } = t;
  const s = scene.state || {};
  if (t.mode !== "play") return null;
  if (id === "home" && s.off) return { base: 0.55, of: (l) => ([170, 240, 310].includes(l.x) ? 0.9 : 0.05) };
  if (id === "mill" && quiet(t) && t.flags.has("kn-mill")) return { base: 0.86, of: (l) => (l.x === 520 ? 0.4 : 1) };
  if (!dark(t.flags)) return null;
  // Only what burns by itself.
  if (id === "street") return { base: 0.5, of: (l) => (l.x === 728 ? 0.85 : 0), more: s.wicks };
  if (id === "lane") return { base: 0.5, of: none, more: s.wicks || CANDLES.slice(0, candles(t)).map(([x, y]) => candle(x, y, 104)) };
  if (["home", "warung", "archive", "flat"].includes(id)) return { base: 0.3, of: none, more: s.wicks };
  return null;
}
export const wick = candle;
export const unlit = (t) => t.mode === "play" && dark(t.flags);
export const candles = (t) => (t.flags.has("lo-table") ? 3 : Number(t.vars.wicks) || 0);
// He has the torch from the guard, for as long as he wants it on.
export const beam = (t) => dark(t.flags) && t.flags.has("lo-torch") && !t.torchOff && t.mode === "play";
