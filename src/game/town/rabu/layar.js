// What's on his screens on a Wednesday: the photograph, a friend's messages, and
// the pieces every window is made of. The computer and the phone show the same
// thing, because it is the same message.
import { FRIEND } from "../../prologue.js";
import { Brush, canvas, random } from "../brush.js";
import { H, W } from "../bench.js";
import { letters, wide } from "./huruf.js";

export const LINE = "#1d1724";
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = (k) => k * k * (3 - 2 * k);
export const lerp = (a, b, k) => a + (b - a) * k;
export const inside = (p, x, y, w, h) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
// One brush per close-up, pointed at whatever it has to draw on.
export const own = (it, g) => {
  const b = it.b || (it.b = Object.assign(new Brush(1, 1), { w: W, h: H }));
  b.text = (...a) => letters(b, ...a);
  b.g = g;
  return b;
};
export { wide };

export const TONE = { back: "#262a3c", side: "#1f2232", bar: "#33384e", rule: "#3d435b", theirs: "#e9e2d0", mine: "#a9c4ae", ink: "#3a2b33", dim: "#8b91b0", pale: "#cfd3dc" };
export const WHO = {
  [FRIEND]: "#e29a4a", "Tyre shop": "#5f8f9a", "Paint shop": "#bd5a48", "Print shop": "#8a6aa8", "Tyre shop Jr": "#6d9a6a", Landlord: "#a88a5a",
};
export function face(b, who, x, y) {
  const c = WHO[who] || TONE.dim;
  b.r(x + 1, y, 8, 10, c).r(x, y + 1, 10, 8, c).r(x + 2, y + 1, 6, 1, "#ffffff50");
  b.text(who[0], x + 5, y - 1, 13, "#fff6e0");
}
// A bubble, as wide as what's in it.
export function says(b, text, x, y, { mine = false, size = 13, right } = {}) {
  const w = wide(text, size) + 9;
  const at = right === undefined ? x : right - w;
  b.r(at + 1, y, w - 2, 14, mine ? TONE.mine : TONE.theirs).r(at, y + 1, w, 12, mine ? TONE.mine : TONE.theirs);
  b.text(text, at + 5, y, size, TONE.ink, "left");
  return w;
}
export function dots(b, x, y, time, still) {
  b.r(x + 1, y, 22, 14, TONE.theirs).r(x, y + 1, 24, 12, TONE.theirs);
  for (let i = 0; i < 3; i++) b.r(x + 5 + i * 6, y + 6 - (!still && Math.floor(time * 5) % 3 === i ? 2 : 0), 3, 3, "#8f7f68");
}

// The photograph. A terrace somewhere else, a table, four chairs. Three of them
// have somebody's things on them.
let shot;
export const [PW, PH] = [92, 58];
export function photo() {
  if (shot) return shot;
  const b = new Brush(PW, PH);
  ["#2a2f55", "#3a3b66", "#574a70", "#7d5a70"].forEach((c, i) => b.r(0, i * 5, PW, 5, c));
  const r = random(5);
  for (let i = 0; i < 9; i++) b.r(r() * PW, r() * 10, 1, 1, "#cfd3dc");
  // Somebody else's roofs, and a wall to sit against.
  for (const [x, y, w] of [[0, 13, 20], [18, 10, 24], [44, 14, 22], [66, 11, 26]]) b.r(x, y, w, 14, "#2b2540").r(x, y, w, 1, "#453a5c");
  for (const [x, y] of [[6, 17], [27, 14], [52, 17], [75, 15], [82, 15]]) b.r(x, y, 3, 3, "#e0a860");
  b.r(0, 21, PW, 9, "#6b4a44").r(0, 21, PW, 1, "#a87556");
  for (let x = 0; x < PW; x += 11) b.r(x, 25, 6, 1, "#5b3a32");
  b.r(0, 30, PW, 28, "#8a6a55");
  for (let y = 34; y < PH; y += 6) b.r(0, y, PW, 1, "#755848");
  // A string of bulbs, hung by somebody in a hurry.
  for (let x = 0; x < PW; x++) b.r(x, 3 + Math.sin((x / PW) * 3.1) * 5, 1, 1, "#1d1724");
  for (let x = 6; x < PW; x += 13) b.r(x, 5 + Math.sin((x / PW) * 3.1) * 5, 2, 3, "#ffd98a").r(x, 4 + Math.sin((x / PW) * 3.1) * 5, 2, 1, "#fff6d0");
  const chair = (x, y, back, c = ["#5b3a32", "#8a5a44", "#b07a58"]) => {
    b.r(x - 1, y - 1, 18, 21, LINE).r(x, y, 16, 3, c[2]).r(x, y, 2, 19, c[1]).r(x + 14, y, 2, 19, c[1]).r(x + 2, y + 5, 12, 2, c[1]);
    b.r(x + 2, y + 3, 12, 2, back ? "#6b4a44" : "#755848").r(x + 2, y + 7, 12, 3, back ? "#6b4a44" : "#755848").r(x, y + 10, 16, 5, c[2]).r(x, y + 14, 16, 1, c[0]).r(x + 2, y + 15, 12, 4, "#5f483c");
  };
  chair(20, 17, true), chair(56, 17, true);
  // A cap on one.
  b.r(23, 13, 10, 5, LINE).r(24, 13, 8, 4, "#4f7f8a").r(24, 13, 8, 1, "#7fb3a0").r(31, 16, 6, 2, "#33605a");
  // A guitar that has the next one all to itself.
  b.line(68, 6, 65, 19, LINE, 4).line(69, 7, 66, 19, "#c4a05a", 2).ell(64, 22, 6, 5, LINE).ell(64, 22, 5, 4, "#c98a4b").ell(64, 22, 1, 1, LINE);
  // The table, with a cloth that has been washed a lot.
  b.r(16, 28, 60, 15, LINE).r(17, 28, 58, 13, "#e9e2d0").r(17, 40, 58, 2, "#b9a98c");
  for (let x = 17; x < 75; x += 6) b.r(x, 28, 3, 13, "#d98a7a");
  for (let y = 30; y < 41; y += 5) b.r(17, y, 58, 2, "#d9a08c");
  for (const [x, y] of [[26, 31], [60, 31], [27, 37], [62, 37]]) b.ell(x, y, 5, 2, "#8f7f68").ell(x, y - 1, 5, 2, "#fffaf0");
  b.r(43, 24, 4, 10, LINE).r(44, 25, 2, 8, "#6d9a6a").r(44, 23, 2, 2, "#c4a05a").ell(51, 34, 4, 2, "#96433a").ell(51, 33, 3, 1, "#f0c96a");
  chair(20, 38, false), chair(56, 38, false);
  // A jacket on the third. On the fourth, a piece of paper.
  b.r(19, 37, 18, 14, LINE).r(20, 37, 16, 13, "#5a6a3a").r(20, 37, 16, 2, "#7d8a50").r(27, 39, 2, 11, "#3f4a28");
  b.r(52, 39, 25, 10, LINE).r(53, 40, 23, 8, "#fffaf0").tiny("YOURS", 64, 41, "#a8352a");
  return (shot = b.c);
}
// It comes in the way pictures do on his connection: in blocks first.
const coarse = {};
export function loading(k) {
  const px = k < 0.3 ? 12 : k < 0.6 ? 6 : k < 1 ? 3 : 1;
  if (px === 1) return photo();
  if (coarse[px]) return coarse[px];
  const [w, h] = [Math.ceil(PW / px), Math.ceil(PH / px)];
  const small = canvas(w, h);
  const s = small.getContext("2d");
  s.imageSmoothingEnabled = false;
  s.drawImage(photo(), 0, 0, w * px, h * px, 0, 0, w, h);
  const c = canvas(PW, PH);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.drawImage(small, 0, 0, w, h, 0, 0, w * px, h * px);
  return (coarse[px] = c);
}

// Everything they sent, from the top.
export const SENT = ["Saturday. My place.", null, "Four chairs, three of us.", "The fourth one wobbles.", "It’s yours. You coming?"];
const TOPS = [0, 17, 78, 94, 110];
export const TALL = 126;
// `n` of them have arrived; the next one may still be on its way.
export function thread(b, x, y, { n = SENT.length, load = 1, typing = false, seen = "", time = 0, still = false } = {}) {
  SENT.forEach((text, i) => {
    if (i >= n) return;
    if (text) return says(b, text, x, y + TOPS[i]);
    b.r(x, y + TOPS[i], PW + 2, PH + 1, TONE.theirs).img(loading(load), x + 1, y + TOPS[i] + 1);
  });
  if (typing && n < SENT.length) dots(b, x, y + TOPS[n], time, still);
  if (seen) b.text(seen, x + 1, y + TALL - 1, 13, TONE.dim, "left");
}
// The line he's writing on, and the button that isn't pressed.
export function composer(b, x, y, w, text, { cursor = false, ready = false, mark = null, off = 0, draft = false } = {}) {
  b.r(x, y, w, 16, LINE).r(x + 1, y + 1, w - 2, 14, "#f4efe2");
  const bx = x + w - 17;
  // A page he's still writing has nothing on it to send it with.
  if (draft) b.r(bx, y + 1, 16, 14, "#d3c39c").r(bx + 4, y + 3, 8, 10, "#8f765f").r(bx + 5, y + 4, 6, 8, "#fbf4e0").r(bx + 6, y + 6, 4, 1, "#a8937a").r(bx + 6, y + 8, 4, 1, "#a8937a").r(bx + 6, y + 10, 2, 1, "#a8937a");
  else b.r(bx, y + 1, 16, 14, ready ? "#33605a" : "#b9b2a4").r(bx + 4, y + 7, 7, 2, "#fff6e0").r(bx + 8, y + 4, 2, 8, "#fff6e0").r(bx + 10, y + 6, 2, 4, "#fff6e0");
  const lead = text.slice(0, off);
  // Longer than the box: it's the end of it that shows.
  const past = Math.max(0, wide(text) - (w - 26));
  b.g.save();
  b.g.beginPath();
  b.g.rect(x + 1, y + 1, w - 18, 14);
  b.g.clip();
  if (mark) {
    const from = wide(text.slice(0, mark[0]));
    b.r(x + 4 + from - past, y + 2, Math.max(2, wide(text.slice(mark[0], mark[1])) + 1), 12, "#f0c96a");
  }
  if (text) b.text(text, x + 4 - past, y + 1, 13, TONE.ink, "left");
  if (cursor) b.r(x + 5 - past + wide(lead ? lead : text), y + 3, 1, 10, TONE.ink);
  b.g.restore();
}
// The computer's own frame, round whatever is on it.
export function monitor(b, clock) {
  b.r(0, 0, W, H, "#17141d").r(3, 2, W - 6, H - 10, LINE).r(5, 4, W - 10, H - 14, TONE.back);
  b.r(0, H - 8, W, 8, "#4b4654").r(0, H - 8, W, 1, "#6d6a78").r(W / 2 - 3, H - 5, 6, 2, "#8fe0b0");
  if (clock) b.text(clock, W - 28, 5, 13, TONE.dim);
}
