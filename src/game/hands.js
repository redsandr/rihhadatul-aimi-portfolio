// Hands, drawn once and properly: a back, four fingers with joints, a thumb,
// a cuff and a sleeve that goes all the way up.
import { Brush } from "./town/brush.js";

const LIGHT = ["#c98f74", "#ecc0a0", "#fadcc2"];
const INK = "#5a3436";
const NAIL = ["#fbe6d8", "#fff6ee"];
// A rounded limb between two points, with its outline.
function limb(b, pts, r, [line, dark, mid, lite], light = -1) {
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
export { limb };

const kept = {};
const keep = (key, w, h, paint) => {
  if (!kept[key]) {
    const b = new Brush(w, h);
    paint(b);
    kept[key] = b.c;
  }
  return kept[key];
};
const tones = (skin) => [INK, ...(skin || LIGHT)];

// Seen from the back, fingers down, coming out of a sleeve. 64 by 150, the
// fingertips end at y 146 and the wrist sits at x 34.
export const reaching = (sleeve, cuff, skin) =>
  keep(`reach${sleeve}${cuff}${skin}`, 64, 150, (b) => {
    const s = tones(skin);
    const [, dark, mid, lite] = s;
    // The sleeve, narrowing to the wrist, with two folds.
    for (let y = 0; y < 82; y++) {
      const w = 36 - y * 0.07;
      const x = Math.round(35 - w / 2);
      b.r(x - 1, y, w + 2, 1, "#0b0911").r(x, y, w, 1, sleeve[1]).r(x, y, 7, 1, sleeve[2]).r(x + w - 9, y, 9, 1, sleeve[0]);
    }
    for (const y of [22, 50, 70]) b.line(20, y, 34, y + 5, sleeve[0]).line(20, y + 1, 32, y + 5, sleeve[2]);
    b.r(18, 82, 34, 3, INK).r(20, 84, 30, 7, cuff[1]).r(20, 84, 30, 2, cuff[0]).r(19, 84, 1, 7, INK).r(50, 84, 1, 7, INK);
    // Thumb first, it sits behind the knuckles.
    limb(b, [[22, 100], [14, 111], [12, 123]], 4, s);
    b.r(10, 121, 3, 5, NAIL[0]);
    // The back of the hand.
    for (let y = 91; y < 117; y++) {
      const k = (y - 91) / 26;
      const w = 23 + Math.sin(Math.min(1, k * 1.25) * 1.57) * 9;
      const x = Math.round(35 - w / 2);
      b.r(x - 1, y, w + 2, 1, INK).r(x, y, w, 1, mid).r(x + w - 5, y, 5, 1, dark).r(x + 1, y, 4, 1, lite);
    }
    // Little finger to first finger, each a little different.
    for (const [x, len, lean] of [[48, 16, 1], [40, 23, 0], [31.5, 26, 0], [23, 22, -1]]) {
      limb(b, [[x, 115], [x + lean * 0.5, 115 + len * 0.5], [x + lean, 115 + len]], 3.6, s);
      const [nx, ny] = [Math.round(x + lean - 2), Math.round(115 + len - 1)];
      b.r(nx, ny - 1, 4, 4, NAIL[0]).r(nx, ny + 2, 4, 1, NAIL[1]).r(x - 1, 115 + Math.round(len * 0.42), 3, 1, dark);
    }
    // The knuckles are only a hint, or it’s somebody’s grandfather.
    b.r(20, 104, 31, 11, mid).r(20, 104, 3, 11, lite);
    for (const x of [24, 32, 40, 48]) b.r(x - 2, 112, 4, 1, dark).r(x - 1, 110, 3, 1, lite);
    b.r(25, 93, 16, 2, lite);
  });

// A hand laid sideways, palm down, coming from the right. For envelopes,
// tables and other people’s hands. Fingertips at x 4, and a sleeve long enough
// to always leave the picture: an arm that stops in mid-air looks cut off.
export const resting = (sleeve, cuff, skin) =>
  keep(`rest${sleeve}${cuff}${skin}`, 380, 44, (b) => {
    const s = tones(skin);
    const [, dark, mid, lite] = s;
    // Wider towards the elbow, with a crease wherever it bends.
    for (let x = 66; x < 380; x++) {
      const w = Math.min(5, Math.round((x - 66) * 0.03));
      b.r(x, 8 - w, 1, 30 + w * 2, "#0b0911").r(x, 9 - w, 1, 28 + w * 2, sleeve[1]).r(x, 9 - w, 1, 6 + w, sleeve[2]).r(x, 30, 1, 7 + w, sleeve[0]);
    }
    for (const [x, d] of [[82, 14], [100, 14], [128, 20], [150, 12], [190, 18], [226, 14], [270, 20], [330, 16]]) b.line(x, 9, x - 5, 9 + d, sleeve[0]).line(x + 1, 9, x - 3, 7 + d, sleeve[2]);
    b.r(60, 10, 7, 26, INK).r(61, 11, 6, 24, cuff[1]).r(61, 11, 6, 5, cuff[0]);
    limb(b, [[52, 33], [40, 38], [30, 38]], 3.4, s, 0);
    for (let x = 33; x < 61; x++) {
      const h = 25 - ((x - 33) / 28) * 4;
      const y = Math.round(22 - h / 2);
      b.r(x, y - 1, 1, h + 2, INK).r(x, y, 1, h, mid).r(x, y, 1, 4, lite).r(x, y + h - 5, 1, 5, dark);
    }
    for (const [y, len] of [[31, 17], [25, 25], [18.5, 28], [12.5, 23]]) {
      limb(b, [[35, y], [35 - len * 0.5, y - 0.6], [35 - len, y + 0.6]], 3, s, 0);
      b.r(35 - len - 2, y - 1, 4, 3, NAIL[0]).r(35 - Math.round(len * 0.42), y - 1, 1, 3, dark);
    }
    b.r(34, 11, 6, 22, mid);
    for (const y of [13, 19, 25, 31]) b.r(35, y - 1, 1, 3, dark).r(37, y - 1, 1, 2, lite);
  });
