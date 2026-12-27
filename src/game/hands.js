// Two hands that many close-ups share, kept once for everybody who wears a
// different sleeve. How a hand is built is in tangan.js.
import { pixels, print } from "./tangan.js";

const LIGHT = ["#c98f74", "#ecc0a0", "#fadcc2"];
const SLEEVE = "#0b0911";
const kept = {};
const keep = (key, make) => (kept[key] ||= make());
const blend = (a, b) => "#" + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, "0")).join("");
// Sleeves come as dark, middle, light; cuffs as light, dark; skin as three.
const wearing = (sleeve, cuff, skin) => {
  const [dark, mid, lite] = skin || LIGHT;
  return [skin ? "#3f2520" : "#5a3436", dark, mid, lite, blend(lite, "#f6d8cc"), blend(lite, "#ffffff"), blend(dark, mid), SLEEVE, cuff[1], cuff[0], blend(cuff[0], "#ffffff"), SLEEVE, sleeve[0], sleeve[1], sleeve[2]];
};

// Seen from the back, fingers down, coming out of a sleeve. 64 by 150, the
// fingertips end at y 146 and the wrist sits at x 34.
export const reaching = (sleeve, cuff, skin) =>
  keep(`reach${sleeve}${cuff}${skin}`, () => print(pixels("flat", { w: 64, h: 150, ox: 34, oy: 86, turn: 180, flip: true, k: 0.98 }), wearing(sleeve, cuff, skin)));

// A hand laid sideways, palm down, coming from the right. For envelopes,
// tables and other people’s hands. Fingertips at x 4, and a sleeve long enough
// to always leave the picture: an arm that stops in mid-air looks cut off.
export const resting = (sleeve, cuff, skin) =>
  keep(`rest${sleeve}${cuff}${skin}`, () => print(pixels("flat", { w: 380, h: 44, ox: 62, oy: 18, turn: -90, k: 0.92, reach: 360 }), wearing(sleeve, cuff, skin)));

// A rounded limb between two points, with its outline.
export function limb(b, pts, r, [line, dark, mid, lite], light = -1) {
  const run = (grow, color, dx = 0, dy = 0, thin = 0) => {
    for (let i = 1; i < pts.length; i++) {
      const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k <= n; k++) {
        const x = x0 + ((x1 - x0) * k) / n;
        const y = y0 + ((y1 - y0) * k) / n;
        b.ell(Math.round(x + dx), Math.round(y + dy), r + grow - thin, r + grow - thin, color);
      }
    }
  };
  run(1, line);
  run(0, dark);
  run(0, mid, light * 0.8, 0, 0.8);
  if (r > 2) run(0, lite, light * 1.6, -0.4, r * 0.62);
}
