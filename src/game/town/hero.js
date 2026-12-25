// Sebas, as drawn in art/sebas. The drawings are kept as text, so they are
// there the moment the town opens; each is unpacked when it is first needed.
import { canvas, flip } from "./brush.js";
import { H, PAGES, PAL, W } from "./hero.data.js";
import moods from "../art/sebas/moods.png";

// One walk is this many drawings.
export const FINE = 24;
const inks = PAL.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
const ABC = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const made = new Map();
function page(name, under) {
  if (made.has(name)) return made.get(name);
  const c = canvas(W, H);
  const g = c.getContext("2d");
  if (under) g.drawImage(under, 0, 0);
  const img = g.getImageData(0, 0, W, H);
  let at = 0;
  for (const [, ch, n] of PAGES[name].matchAll(/([a-zA-Z.])(\d*)/g)) {
    const end = at + Number(n || 1);
    const ink = inks[ABC.indexOf(ch)];
    if (ink) for (let i = at; i < end; i++) img.data.set([...ink, 255], i * 4);
    at = end;
  }
  g.putImageData(img, 0, 0);
  made.set(name, c);
  return c;
}
const once = (name, make) => made.get(name) || (made.set(name, make()), made.get(name));
const lazy = (n, get) => {
  const out = [];
  for (let i = 0; i < n; i++) Object.defineProperty(out, i, { get: () => get(i), enumerable: true });
  return out;
};
// Nine drawings the way everybody else has them, and all twenty four in `fine`.
function ways(name, back) {
  const draw = (key) => (back ? once(`< ${key}`, () => flip(page(key))) : page(key));
  const out = lazy(9, (i) => draw(i ? `${name} ${(i - 1) * 3}` : name));
  out.fine = lazy(FINE, (i) => draw(`${name} ${i}`));
  return out;
}
const mirror = (name) => once(`< ${name}`, () => flip(page(name)));
function body(free) {
  const pre = free ? "free " : "";
  return {
    hero: true,
    // How much lower his shoulders are than the ones the arms were made for.
    k: 0.9,
    small: false,
    arm: { upper: "#231e29", shade: "#17131c", cuff: "#463d4d", fore: "#231e29", under: "#17131c", hand: "#d49474", rolled: false },
    leg: { mid: "#282838", sole: "#2b1c1c", toe: "#4b3029" },
    down: ways(`${pre}down`),
    up: ways(`${pre}up`),
    right: ways(`${pre}right`),
    left: ways(`${pre}right`, true),
    get free() {
      return free ? this : (this.spare ||= body(true));
    },
    trunk: {
      get side() { return page("trunk side"); },
      get front() { return page("trunk front"); },
      get back() { return page("trunk back"); },
    },
    look(mood = "calm", blink, talk, sit) {
      const base = `${pre}${sit ? "sit down" : "down"}`;
      const key = `face ${sit ? "sit" : "up"} ${mood}${blink ? 1 : 0}${talk ? 1 : 0}`;
      if (!PAGES[key]) return page(base);
      if (!free) return page(key, page(base));
      // The same face on the body without its arm.
      return once(`${pre}${key}`, () => {
        const c = canvas(W, H);
        const g = c.getContext("2d");
        g.drawImage(page(base), 0, 0);
        const top = sit ? 30 : 25;
        g.drawImage(page(key, page(base.slice(5))), 0, 0, W, top, 0, 0, W, top);
        return c;
      });
    },
    get ride() { return page("ride"); },
    get rideLeft() { return mirror("ride"); },
    get sitRight() { return page(`${pre}sit right`); },
    get sitLeft() { return mirror(`${pre}sit right`); },
    get sitFront() { return page(`${pre}sit down`); },
    get sitBack() { return page(`${pre}sit up`); },
    sit: {
      get right() { return page(`${pre}sit right`); },
      get left() { return mirror(`${pre}sit right`); },
      get up() { return page(`${pre}sit up`); },
    },
  };
}
export const hero = () => body(false);

// ---------------------------------------------------------------- his face, near
export const MOODS = ["calm", "happy", "warm", "laughing", "excited", "shy", "sad", "worried", "scared", "angry", "smug", "surprised", "curious", "tired"];
const book = new Image();
export const portraits = new Promise((done) => {
  book.onload = book.onerror = done;
  book.src = moods;
});
// blink: 1 half, 2 shut. talk: 1 between two sounds, 2 open.
export function portrait(mood = "calm", blink = 0, talk = 0, tight = false) {
  if (!book.naturalWidth) return null;
  const row = Math.max(0, MOODS.indexOf(mood));
  const col = blink ? Number(blink) : talk ? 2 + Number(talk) : 0;
  const out = tight ? canvas(52, 52) : canvas(84, 84);
  const [x, y] = tight ? [33, 27] : [9, 0];
  out.getContext("2d").drawImage(book, col * 100 + x, row * 100 + y, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}
