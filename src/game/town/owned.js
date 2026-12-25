// The thing somebody always has with them, drawn at the end of an arm that is
// moving. At rest it is part of their picture (art/warga/kota.py); these are the
// same things in the same colours, for as long as the arm is busy.
import { INK } from "./brush.js";

const stick = (f, a, b, color, w = 2) => (f.line(...a, ...b, w + 2, INK), f.line(...a, ...b, w, color));
const card = (f, x, y, w, h, color) => {
  for (let i = -w - 1; i <= w + 1; i++) for (let j = -h - 1; j <= h + 1; j++) f.put(x + i, y + j, 1, INK);
  for (let i = -w; i <= w; i++) for (let j = -h; j <= h; j++) f.put(x + i, y + j, 1, color);
};
// When the hand is wanted for a face, a hat or a knee, the thing waits: long
// ones stand in the elbow where they always stand, small ones go to the other hand.
const FACE = /^(beard|brow|mop|eyes|ear|cap|collar|jaw|yawn|hair|neck|think|glasses|sigh|belly|giggle|back|cross|hug|shoulder|pocket|small)$/;
const LONG = { rod: 1, crook: 1, cane: 1, lamp: 1, basket: 1 };
export function tucked(own, way, k, view) {
  if (!FACE.test(way) || own === "fan") return null;
  if (own === "crook" && view === "side") return [9, -21];
  const home = view === "side" ? [-1, -19.5] : [view === "back" ? 9 : -9, -19.5];
  // The rod rests on a shoulder, so it's held higher up than the rest.
  if (own === "rod") return view === "side" ? [1, -27] : [home[0], -27];
  if (LONG[own]) return home;
  const to = view === "side" ? [8, -20] : view === "back" ? [3, -22] : [3, -20];
  const on = Math.min(1, k * 7, (1 - k) * 7);
  return home.map((v, i) => v + (to[i] - v) * on);
}
// (f, [x, y] of the hand, s: 1 towards where he looks, act)
export const OWNED = {
  fan(f, [x, y], s, { k = 0, way }) {
    // Past the face and not in front of it.
    const up = /brow|mop/.test(way) ? -2.1 : 1.1;
    const a = f.along(x, y, (s < 0 ? Math.PI - up - (up < 0 ? 1.6 : 0) : up) + Math.sin(k * 18) * (up < 0 ? 0.1 : 0.3));
    for (let r = 3; r < 14; r++) for (let w = -6; w <= 6; w++) if (Math.abs(w) < 6.5 - Math.max(0, 7 - r) * 0.7) a(r, w, 2, INK);
    for (let r = 4; r < 13; r++) for (let w = -5; w <= 5; w++) if (Math.abs(w) < 5.5 - Math.max(0, 7 - r) * 0.7) a(r, w, 1.2, (r + w + 20) % 4 === 0 ? "#97744a" : (r - w + 20) % 4 === 0 ? "#e2c284" : "#c29d62");
    for (let r = -2; r < 5; r++) a(r, 0, 2, "#6b4532");
  },
  lamp(f, [x, y], s, { way }) {
    const up = way === "point" ? -0.25 : way === "salute" ? 1.4 : 1.2;
    const a = f.along(x, y, s < 0 ? Math.PI - up : up);
    for (let r = -3; r < 9; r++) a(r, 0, 5, INK);
    for (let r = -2; r < 6; r++) a(r, 0, 3, "#2b2733"), a(r, 0, 1, "#8b8f98");
    a(6.5, 0, 4, "#ffe9a8");
  },
  rod(f, [x, y], s, { way, k = 0, view }) {
    const back = Math.sin(Math.min(1, k / 0.42) * Math.PI * 0.5);
    const cast = way === "cast" ? (k < 0.42 ? -1.9 - back * 0.7 : -0.5 - (1 - Math.min(1, (k - 0.42) / 0.1)) * 2) : view === "side" ? -2.58 : -1.86;
    const a = way !== "cast" && view === "front" ? cast : s < 0 ? Math.PI - cast : way !== "cast" && view === "back" ? Math.PI - cast : cast;
    const tip = [x + Math.cos(a) * 34, y + Math.sin(a) * 34];
    stick(f, [x - Math.cos(a) * 5, y - Math.sin(a) * 5], tip, "#a8814e", 1.6);
    f.line(x - Math.cos(a) * 5, y - Math.sin(a) * 5, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 2, "#5a3a2c");
    const far = way === "cast" && k > 0.46 ? Math.min(1, (k - 0.46) / 0.16) : 0;
    const end = [tip[0] + s * far * 30, tip[1] + 9 + far * 22];
    for (let i = 0; i <= 12; i++) f.put(tip[0] + (end[0] - tip[0]) * (i / 12), tip[1] + (end[1] - tip[1]) * (i / 12) ** (far ? 2 : 1), 1, "#d8d3c4");
    f.put(...end, 2, "#c5402f");
  },
  basket(f, [x, y]) {
    for (let i = -4; i <= 4; i++) f.put(x + i, y + 1 - Math.sqrt(16 - i * i) * 0.9 + 4, 1.4, "#8a6040");
    for (let j = 0; j < 7; j++) {
      const w = 5 - j * 0.25;
      f.line(x - w - 1, y + 5 + j, x + w + 1, y + 5 + j, 1, INK);
      for (let i = -4; i <= 4; i++) f.put(x + i, y + 5 + j, 1, j < 1 ? "#dcb684" : (Math.round(i) + j) % 2 ? "#b98a5e" : "#8a6040");
    }
  },
  crook(f, [x, y], s, { way }) {
    // On the ground, whatever the hand does; only lifted to say hello with.
    const foot = way === "raise" ? y + 26 : -1;
    stick(f, [x, foot], [x, y - 13], "#8a6040");
    stick(f, [x, y - 13], [x + s * 3, y - 17], "#a8784e");
    stick(f, [x + s * 3, y - 17], [x + s * 6, y - 13], "#a8784e");
    f.put(x + s * 6, y - 10, 3, "#e6c57c");
  },
  cane(f, [x, y], s) {
    stick(f, [x, y], [x + s, -1], "#6b4532");
    stick(f, [x - 2, y - 2], [x + 2, y - 2], "#8f6245");
  },
  chart(f, [x, y], s, { way }) {
    const a = way === "up" || way === "draw" ? -1.15 : -0.35;
    const [c, n] = [Math.cos(a) * s, Math.sin(a)];
    f.line(x - c * 7, y - n * 7, x + c * 8, y + n * 8, 6, INK);
    f.line(x - c * 7, y - n * 7, x + c * 8, y + n * 8, 4, "#c9b487");
    f.line(x - c * 7, y - n * 7 - 1, x + c * 8, y + n * 8 - 1, 1.4, "#efe0b8");
    f.put(x + c * 3, y + n * 3, 3, "#c5402f");
  },
  pages(f, [x, y]) {
    card(f, x, y - 3, 4, 5, "#f3ecdc");
    for (let j = -6; j < 1; j += 2) f.line(x - 2, y + j, x + 2, y + j, 1, "#b9b0a4");
  },
  phone(f, [x, y]) {
    card(f, x, y - 3, 2, 4, "#1c2230");
    for (let j = -5; j < 1; j++) f.line(x - 1, y + j, x + 1, y + j, 1, "#7fe0d0");
  },
  slip(f, [x, y]) {
    card(f, x, y - 3, 3, 5, "#f3ecdc");
    f.line(x - 2, y - 6, x + 2, y - 1, 1, "#c5402f");
  },
  cup(f, [x, y]) {
    card(f, x, y - 3, 3, 3, "#e8d8c4");
    f.line(x - 2, y - 5, x + 2, y - 5, 1, "#b0552a");
  },
  folder(f, [x, y]) {
    card(f, x, y - 3, 5, 5, "#2f6a7a");
    f.line(x - 3, y - 6, x + 3, y - 6, 1, "#9fc6cc");
  },
};
