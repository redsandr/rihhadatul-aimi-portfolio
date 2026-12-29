// One person as the town uses them: every way they can stand, walk, sit, ride,
// feel and hold something. Where the drawings come from is somebody else's
// business (hero.js for Sebas, orang.js for everybody else).
import { canvas, flip } from "./brush.js";
import { dressed } from "./dress.js";

// One walk is this many drawings.
export const FINE = 24;
// How far the tips of somebody's hair have come away from where they hang.
// The first is at rest; to the back, then to the front.
export const LAGS = [0, 0.5, 1, 1.6, -0.5, -1, -1.6];
export const nearest = (lag) => {
  let best = 0;
  for (let i = 1; i < LAGS.length; i++) if (Math.abs(LAGS[i] - lag) < Math.abs(LAGS[best] - lag)) best = i;
  return best;
};
const lazy = (n, get) => {
  const out = [];
  for (let i = 0; i < n; i++) Object.defineProperty(out, i, { get: () => get(i), enumerable: true });
  return out;
};

// page(name) gives a drawing. face(under, mood, blink, talk, sit) puts a
// feeling on one that looks at us, and may leave it as it is.
export function figure(all) {
  const { page, face, bare, asleep, drawn, ready, ...facts } = all;
  // The same person in something else. A few at a time are kept.
  const closet = new Map();
  facts.wear = (key, on) => {
    if (!closet.has(key)) {
      if (closet.size > 3) closet.delete(closet.keys().next().value);
      closet.set(key, figure({ ...dressed(all, on), key }));
    }
    return closet.get(key);
  };
  const made = new Map();
  // The oldest go first when there are many: a face can be made again.
  const once = (name, make) => {
    if (made.has(name)) return made.get(name);
    if (made.size > 260) made.delete(made.keys().next().value);
    const img = make();
    // A sheet that hasn't come in yet gives an empty page. Not one to keep.
    if (!ready || ready()) made.set(name, img);
    return img;
  };
  const mirror = (name) => once(`< ${name}`, () => flip(page(name)));
  // Nine drawings, all twenty four in `fine`, and the hair in `sway`.
  const ways = (name, back, few) => {
    const draw = back ? mirror : page;
    const out = lazy(9, (i) => draw(i ? `${name} ${(i - 1) * 3}` : name));
    if (few) return out;
    out.fine = lazy(FINE, (i) => draw(`${name} ${i}`));
    out.sway = lazy(LAGS.length, (i) => draw(i ? `${name} ~${i}` : name));
    return out;
  };
  const four = (pre, few) => ({
    down: ways(`${pre}down`, false, few),
    up: ways(`${pre}up`, false, few),
    right: ways(`${pre}right`, false, few),
    left: ways(`${pre}right`, true, few),
  });
  const build = (pre) => {
    let spare = null;
    const body = {
      ...facts,
      ...four(pre),
      // The same body with the right arm, and whatever is in it, left off.
      get free() {
        return pre ? body : (spare ||= build("free "));
      },
      look(mood = "calm", blink, talk, sit, sway = 0) {
        const name = `${pre}${sit ? "sit down" : "down"}${sway ? ` ~${sway}` : ""}`;
        return once(`${name} ${mood}${blink ? 1 : 0}${talk ? 1 : 0}`, () => face(page(name), mood, blink ? 1 : 0, talk ? 1 : 0, sit) || page(name));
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
      trunk: {
        get side() { return page("trunk side"); },
        get front() { return page("trunk front"); },
        get back() { return page("trunk back"); },
      },
      // Both arms, nothing in them: for lying down.
      get flat() { return page(bare || "right"); },
      // The same with their eyes shut.
      get doze() { return page(asleep || bare || "right"); },
    };
    // The blade is in the hand now, so it isn't on the back as well.
    body.drawn = drawn ? four("drawn ", true) : null;
    return body;
  };
  return build("");
}
export const copy = (img) => {
  const c = canvas(img.width, img.height);
  c.getContext("2d").drawImage(img, 0, 0);
  return c;
};
