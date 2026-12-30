// Whose hand it is, seen from close by. The colours are the ones they walk
// about in, so nobody has another skin or another shirt in a close-up.
import { hand } from "../../tangan.js";
import { WHO } from "../orang.data.js";

const part = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, k) => "#" + part(a).map((v, i) => Math.round(v + (part(b)[i] - v) * k).toString(16).padStart(2, "0")).join("");
const NIGHT = "#1d1724";
const LAMP = "#fff0d8";
const kept = {};
function look(id, arm = WHO[id].arm) {
  if (kept[id]) return kept[id];
  const s = arm.hand;
  const skin = [mix(s, NIGHT, 0.68), mix(s, NIGHT, 0.3), s, mix(s, LAMP, 0.32), mix(s, LAMP, 0.34), mix(s, LAMP, 0.66), mix(s, "#a05040", 0.28)];
  const cloth = [[NIGHT, arm.upper, arm.cuff, mix(arm.cuff, LAMP, 0.4)], [NIGHT, arm.shade, arm.upper, arm.cuff]];
  return (kept[id] = { skin, cloth, cuff: !arm.rolled });
}
// `short` is where a rolled sleeve begins.
export const theirs = (b, id, pose, x, y, how) => hand(b, pose, x, y, { ...look(id), thin: 0.8, short: 60, ...how });
// His own. At the mill he wears what they wear there, so his sleeves do too.
export const his = (b, pose, x, y, { t, ...how } = {}) => {
  if (t?.sceneId !== "mill") return hand(b, pose, x, y, how);
  const { cloth, cuff } = look("mill", t.me.sheet.arm);
  hand(b, pose, x, y, { cloth, cuff, thin: 0.8, short: 60, ...how });
};
