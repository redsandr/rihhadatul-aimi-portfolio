// What his hands do when he isn't walking, fighting or eating. Each one is a
// path for the right hand, drawn facing right; from the front and from behind
// the same path is folded towards whatever he is looking at.
import { arc } from "./hands.js";
const smooth = (k) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
const HOME = [-1, -19.5];
// Out, held for a while, and back.
const hold = (k, a = 0.28, b = 0.68) => smooth(k / a) * (1 - smooth((k - b) / (1 - b)));
const tap = (k, n) => Math.abs(Math.sin(k * Math.PI * n));

// way: [seconds, k => [x, y of the hand, lean, squash]]
const WAYS = {
  touch: [0.8, (k) => [13, -28, 4, 1, hold(k)]],
  pat: [0.95, (k) => [12, -27 + tap(k, 5) * 4, 3, 1 + tap(k, 5), hold(k, 0.2, 0.75)]],
  press: [0.55, (k) => [15 - 2 * smooth(k * 2), -31, 5, 0, hold(k, 0.36, 0.5)]],
  knock: [0.95, (k) => [11 + tap(k, 6) * 4, -36, 2, 0, hold(k, 0.18, 0.8)]],
  lean: [1.7, (k) => [13, -37, 8, 1, hold(k, 0.2, 0.8)]],
  peek: [1.25, (k) => [10, -17, 9, 11, hold(k, 0.26, 0.7)]],
  think: [1.5, (k) => [5, -39 + tap(k, 3), 3, 0, hold(k, 0.2, 0.8)]],
  trace: [1.15, (k) => [12 + Math.sin(k * 9) * 2, -26 - k * 11, 4, 0, hold(k, 0.2, 0.8)]],
  cover: [9, (k) => [3, -48, 3, 1, hold(k, 0.05, 0.95)]],
  // Both ends of something open, drawn together from the top down.
  mend: [2.3, (k) => [17 + Math.sin(k * 34) * 0.7, -48 + 34 * smooth((k - 0.2) / 0.56), 5, 9 * smooth((k - 0.42) / 0.34) * (1 - smooth((k - 0.84) / 0.14)), hold(k, 0.18, 0.84)]],
  // For people.
  wave: [1, (k) => [12 + Math.sin(k * 22) * 2.5, -43 - Math.cos(k * 22), -1, 0, hold(k, 0.2, 0.78)]],
  nod: [1.15, (k) => [2, -19, 2 * tap(k, 2), 2 * tap(k, 2), hold(k, 0.15, 0.8)]],
  chest: [1.1, (k) => [6, -30, 1, 1, hold(k, 0.25, 0.75)]],
  open: [1.1, (k) => [12, -25 - tap(k, 2) * 3, 1, 0, hold(k, 0.2, 0.75)]],
  point: [1, (k) => [15, -35, 3, 0, hold(k, 0.2, 0.75)]],
  neck: [1.4, (k) => [-1 + tap(k, 4), -43, -2, 1, hold(k, 0.22, 0.8)]],
  give: [1.2, (k) => [15, -27, 4, 0, hold(k, 0.25, 0.7)]],
  // ---------------------------------------------- and these have an owner each
  // (see manner.js). The second path is what the hand does seen from the front,
  // for whatever can't simply be folded forward: a face, a hip, a hat.
  salute: [1.1, (k) => [6, -47, -1, 0, hold(k, 0.16, 0.74)], (k) => [-7, -48, 0, 0, hold(k, 0.16, 0.74)]],
  two: [1, (k) => [k < 0.5 ? 6 : 13, k < 0.5 ? -47 : -44, 0, 0, hold(k, 0.18, 0.78)], (k) => [k < 0.5 ? -8 : -15, k < 0.5 ? -48 : -45, 0, 0, hold(k, 0.18, 0.78)]],
  small: [1.1, (k) => [8 + Math.sin(k * 24) * 1.4, -34, 1, 1, hold(k, 0.2, 0.78)], (k) => [-10 + Math.sin(k * 24) * 1.4, -35, 1, 1, hold(k, 0.2, 0.78)]],
  raise: [1.1, (k) => [9, -34, 0, 0, hold(k, 0.24, 0.72)], (k) => [-11, -35, 0, 0, hold(k, 0.24, 0.72)]],
  bow: [1.5, (k) => [4, -27, 9 * hold(k, 0.3, 0.62), 6 * hold(k, 0.3, 0.62), hold(k, 0.2, 0.8)], (k) => [-1, -27, 0, 8 * hold(k, 0.3, 0.62), hold(k, 0.2, 0.8)]],
  flourish: [1.9, (k) => [k < 0.45 ? 14 : 4, k < 0.45 ? -40 : -26, 10 * hold(k, 0.5, 0.74), 7 * hold(k, 0.5, 0.74), hold(k, 0.18, 0.84)], (k) => [-13 + smooth((k - 0.3) / 0.25) * 12, -40 + smooth((k - 0.3) / 0.25) * 14, 0, 9 * hold(k, 0.5, 0.74), hold(k, 0.18, 0.84)]],
  // Palm down, the way you call somebody over here.
  beckon: [1.4, (k) => [14, -32 + tap(k, 5) * 4, 2, 0, hold(k, 0.18, 0.8)], (k) => [-14, -33 + tap(k, 5) * 4, 0, 1, hold(k, 0.18, 0.8)]],
  finger: [1.4, (k) => [11 + Math.sin(k * 26) * 1.8, -38, 2, 0, hold(k, 0.2, 0.8)], (k) => [-12 + Math.sin(k * 26) * 1.8, -38, 0, 0, hold(k, 0.2, 0.8)]],
  thumb: [1.2, (k) => [-7, -38, -2, 0, hold(k, 0.22, 0.76)], (k) => [-15, -37, 0, 0, hold(k, 0.22, 0.76)]],
  hips: [2.4, (k) => [-2, -23, -1, 0, hold(k, 0.14, 0.86)], (k) => [-7, -23, 0, 0, hold(k, 0.14, 0.86), "out"]],
  cross: [3.6, (k) => [7, -28, 0, 1, hold(k, 0.12, 0.88)], (k) => [4, -28, 0, 1, hold(k, 0.12, 0.88)]],
  // The whole of him laughs. The hand is only there to hold it in.
  belly: [1.7, (k) => [6, -25, -4 * hold(k, 0.2, 0.8), tap(k, 6) * 2, hold(k, 0.18, 0.8)], (k) => [-1, -24, 0, -1 + tap(k, 6) * 2.4, hold(k, 0.18, 0.8)]],
  offer: [1.3, (k) => [15, -29, 5, 1, hold(k, 0.26, 0.74)], (k) => [-6, -25, 0, 2, hold(k, 0.26, 0.74)]],
  count: [1.5, (k) => [12, -33 - Math.floor(k * 6) % 2 * 2, 1, 0, hold(k, 0.16, 0.84)], (k) => [-12, -33 - Math.floor(k * 6) % 2 * 2, 0, 0, hold(k, 0.16, 0.84)]],
  hurry: [0.9, (k) => [11 + tap(k, 6) * 3, -29 + tap(k, 6) * 2, 4, tap(k, 6), hold(k, 0.14, 0.84)], (k) => [-13 + tap(k, 6) * 3, -29, 0, tap(k, 6), hold(k, 0.14, 0.84)]],
  frame: [1.7, (k) => [13, -43, 1, 1, hold(k, 0.2, 0.82)], (k) => [-9, -45, 0, 1, hold(k, 0.2, 0.82)]],
  up: [1.8, (k) => [9, -48, -3, -1, hold(k, 0.24, 0.8)], (k) => [-12, -48, 0, -1, hold(k, 0.24, 0.8)]],
  draw: [2.2, (k) => [10 + Math.sin(k * 11) * 3, -46 + Math.cos(k * 16) * 3, -2, 0, hold(k, 0.16, 0.86)], (k) => [-12 + Math.sin(k * 11) * 3, -46 + Math.cos(k * 16) * 3, 0, 0, hold(k, 0.16, 0.86)]],
  jaw: [1.9, (k) => [6, -38 + tap(k, 4) * 1.5, 1, 0, hold(k, 0.18, 0.84)], (k) => [-2, -38 + tap(k, 4) * 1.5, 0, 0, hold(k, 0.18, 0.84)]],
  beard: [2.2, (k) => [6, -37 + tap(k, 3) * 4, 1, 1, hold(k, 0.18, 0.84)], (k) => [-1, -37 + tap(k, 3) * 4, 0, 1, hold(k, 0.18, 0.84)]],
  glasses: [1.1, (k) => [7, -45, 0, 0, hold(k, 0.26, 0.66)], (k) => [-2, -45, 0, 0, hold(k, 0.26, 0.66)]],
  sigh: [2.1, (k) => [6, -44, 3 * hold(k, 0.3, 0.7), 2 * hold(k, 0.3, 0.7), hold(k, 0.2, 0.78)], (k) => [-1, -44, 0, 2 * hold(k, 0.3, 0.7), hold(k, 0.2, 0.78)]],
  dust: [1.3, (k) => [9 + tap(k, 7) * 3, -27, 1, tap(k, 7) * 0.8, hold(k, 0.14, 0.84)], (k) => [-3 - tap(k, 7) * 3, -27, 0, tap(k, 7) * 0.8, hold(k, 0.14, 0.84)]],
  belt: [1.3, (k) => [3, -21 - tap(k, 2) * 2, -1, -tap(k, 2), hold(k, 0.2, 0.8)], (k) => [-5, -21 - tap(k, 2) * 2, 0, -tap(k, 2), hold(k, 0.2, 0.8)]],
  twirl: [2.4, (k) => [4 + Math.cos(k * 28), -39 + Math.sin(k * 28), 0, 0, hold(k, 0.14, 0.86)], (k) => [-8 + Math.cos(k * 28) * 1.6, -38 + Math.sin(k * 28) * 1.6, 0, 0, hold(k, 0.14, 0.86)]],
  back: [2.2, (k) => [-6, -23 + tap(k, 5) * 2, -4 * hold(k, 0.2, 0.8), 0, hold(k, 0.2, 0.8)], (k) => [-11, -23 + tap(k, 5) * 2, 0, -1.5 * hold(k, 0.2, 0.8), hold(k, 0.2, 0.8)]],
  cast: [2.2, (k) => (k < 0.42 ? [-5, -41, -4, 0, smooth(k / 0.3)] : [14, -33, 6 * (1 - smooth((k - 0.5) / 0.4)), 2, 1 - smooth((k - 0.84) / 0.16)])],
  flip: [1.6, (k) => [10, -28 - (k > 0.3 && k < 0.42 ? 4 : 0), 0, 0, hold(k, 0.16, 0.86)], (k) => [-9, -28 - (k > 0.3 && k < 0.42 ? 4 : 0), 0, 0, hold(k, 0.16, 0.86)]],
  // Fingers on a counter that isn't there: four beats, and then he hears it.
  drum: [2.2, (k) => [9, -21 - (k < 0.6 ? tap(k, 9) * 2 : 0), 0, 0, hold(k, 0.14, 0.86)], (k) => [-13, -22 - (k < 0.6 ? tap(k, 9) * 2 : 0), 0, 0, hold(k, 0.14, 0.86)]],
  cheer: [1.1, (k) => [6, -48 + tap(k, 3) * 5, -1, -2 * tap(k, 3), hold(k, 0.16, 0.8)], (k) => [-11, -48 + tap(k, 3) * 5, 0, -2 * tap(k, 3), hold(k, 0.16, 0.8)]],
  // Whatever they're holding, held on to.
  hug: [2.6, (k) => [7, -27 + Math.sin(k * 60) * 0.5, -3, 3, hold(k, 0.12, 0.86)], (k) => [2, -27 + Math.sin(k * 60) * 0.5, 0, 3, hold(k, 0.12, 0.86)]],
  stamp: [1.1, (k) => [2, -20, 2 * tap(k, 2), 3 * tap(k, 2), hold(k, 0.1, 0.86)], (k) => [-10, -20, 0, 3 * tap(k, 2), hold(k, 0.1, 0.86)]],
  // Shoulders first, no sound at all.
  giggle: [2, (k) => [6, -37, 2, 1 + tap(k, 9) * 1.6, hold(k, 0.18, 0.84)], (k) => [-1, -37, 0, 1 + tap(k, 9) * 1.6, hold(k, 0.18, 0.84)]],
  droop: [3.4, (k) => [0, -18.5, 4, 3.5, hold(k, 0.3, 0.7)], (k) => [-8, -18.5, 0, 3.5, hold(k, 0.3, 0.7)]],
  breathe: [3, (k) => [5, -28, -1, -2.4 * Math.sin(Math.min(1, k * 1.5) * Math.PI), hold(k, 0.2, 0.8)], (k) => [-1, -28, 0, -2.4 * Math.sin(Math.min(1, k * 1.5) * Math.PI), hold(k, 0.2, 0.8)]],
  crouch: [2.8, (k) => [11, -38, 5, 11, hold(k, 0.22, 0.8)], (k) => [-7, -40, 0, 11, hold(k, 0.22, 0.8)]],
  rattle: [1.7, (k) => [8 + Math.sin(k * 40) * 1.4, -42, 2, 0, hold(k, 0.2, 0.82)], (k) => [-9 + Math.sin(k * 40) * 1.4, -42, 0, 0, hold(k, 0.2, 0.82)]],
};
export const lasts = (way) => WAYS[way][0];
// Some things are only done alone, and facing us.
export const handy = (way) => way in WAYS;

// One hand is enough for these, so his legs can be doing something else.
const EASY = /^(wave|nod|salute|open|point|count|think|beard|neck|shoulder|finger|thumb|chest|up|beckon|belly|brow|mop|collar|watch|raise|two|small|cap|glasses|ear|hurry|offer|hair|iron|jaw|bow)$/;
export const easy = (way) => EASY.test(way) && way in WAYS;

// What suits the thing in front of him. More than one, so it never looks stuck.
const SUIT = [
  [/knock/i, ["knock"]],
  [/lean/i, ["lean"]],
  [/look in|drawer|crate|cabinet|take|pick|pour|drink/i, ["peek", "touch"]],
  [/read|look|listen|smell|follow/i, ["think", "trace", "touch"]],
  [/press|use|switch|turn|light|start|play|open/i, ["press", "touch"]],
  [/touch|check|straighten|feel/i, ["pat", "touch", "trace"]],
];
let last = "";
export function pick(list) {
  if (!list?.length) return null;
  const rest = list.length > 1 ? list.filter((w) => w !== last) : list;
  return (last = rest[Math.floor(Math.random() * rest.length)]);
}
export const suits = (verb = "") => pick(SUIT.find(([re]) => re.test(verb))?.[1] || ["touch", "pat", "press"]);

// face "side" gives the hand as drawn; "down" and "up" fold it forward.
export function gesture(way, k, face = "side") {
  const own = face !== "side" && WAYS[way][2];
  if (own) {
    // From behind it's the same arm on the other side of the picture.
    const [x, y, lean, squash, on, out] = own(Math.max(0, Math.min(1, k)));
    const s = face === "up" ? -1 : 1;
    return { hand: arc([-9 * s, -19.5], [x * s, y], on, [-8 * s, -34]), lean: lean * on, squash: squash * Math.max(on, 0.0001), dx: 0, blade: 0, out: Boolean(out) };
  }
  const [x, y, lean, squash, on] = WAYS[way][1](Math.max(0, Math.min(1, k)));
  const hand = arc(HOME, [x, y], on);
  if (face === "side") return { hand, lean: lean * on, squash: squash * on, dx: 0, blade: 0 };
  const out = hand[0] - HOME[0];
  const down = face === "down";
  return {
    hand: down
      ? [-9 + out * 0.35, hand[1] + out * 0.45]
      : [9 + out * 0.25, hand[1] - out * 0.4],
    lean: 0,
    squash: (squash + lean * 0.45) * on,
    dx: 0,
    blade: 0,
  };
}

// What somebody does when nothing is happening. Always turned to us, because
// that's when you can see it. Each one: seconds, and what the hand and face do.
const FRONT = [-9, -19.5];
const IDLE = {
  yawn: [2.6, (k) => ({ to: [-4, -38], on: hold(k, 0.22, 0.72), squash: -1.5, shut: k > 0.2 && k < 0.78, open: k > 0.16 && k < 0.74 })],
  stretch: [2.8, (k) => ({ to: [-11 + Math.sin(k * 16), -48], on: hold(k, 0.26, 0.74), squash: -3, shut: k > 0.24 && k < 0.8 })],
  hair: [1.9, (k) => ({ to: [-6 + tap(k, 3) * 3, -46], on: hold(k, 0.22, 0.76), squash: 0.5 })],
  // The letter is still there. It always is.
  pocket: [3.4, (k) => ({ to: [-6, -22 + tap(k, 2)], on: hold(k, 0.14, 0.86), squash: 1, mood: "sad", shut: k > 0.44 && k < 0.6 })],
  phone: [4.4, (k) => ({ to: [-4, -28 + (k > 0.3 && k < 0.75 ? tap(k, 9) : 0)], on: hold(k, 0.13, 0.86), squash: 1, item: "phone", shut: k > 0.5 && k < 0.53 })],
  watch: [2.2, (k) => ({ to: [-3, -30], on: hold(k, 0.2, 0.74), squash: 1, item: "watch" })],
  foot: [2.4, (k) => ({ to: FRONT, on: 0, squash: tap(k, 8) * 1.3 })],
  palm: [2.8, (k) => ({ to: [-15, -31], on: hold(k, 0.2, 0.78), squash: 0 })],
  // Whose these are is in manner.js too.
  brow: [2, (k) => ({ to: [-7 + smooth((k - 0.25) / 0.45) * 9, -47], on: hold(k, 0.22, 0.76), squash: 1, shut: k > 0.3 && k < 0.66 })],
  mop: [2, (k) => ({ to: [-7 + smooth((k - 0.25) / 0.45) * 9, -47], on: hold(k, 0.22, 0.76), squash: 1.5, shut: k > 0.3 && k < 0.66 })],
  eyes: [2.4, (k) => ({ to: [-2 + tap(k, 5) * 1.5, -44], on: hold(k, 0.2, 0.78), squash: 1.5, shut: k > 0.18 && k < 0.84 })],
  cap: [1.6, (k) => ({ to: [-6, -51 - tap(k, 2)], on: hold(k, 0.24, 0.74), squash: 0 })],
  helmet: [1.8, (k) => ({ to: [-7, -50 + tap(k, 4) * 2.4], on: hold(k, 0.24, 0.76), squash: tap(k, 4) * 0.6 })],
  ear: [1.8, (k) => ({ to: [-7 + smooth((k - 0.3) / 0.3) * -1.5, -45 + smooth((k - 0.3) / 0.3) * 4], on: hold(k, 0.24, 0.72), squash: 0 })],
  collar: [2, (k) => ({ to: [-5, -36 - tap(k, 2) * 2], on: hold(k, 0.22, 0.78), squash: 0.5 })],
  shoulder: [2.4, (k) => ({ to: [3, -34], on: hold(k, 0.2, 0.8), squash: Math.sin(k * 14) * 1.2 * hold(k, 0.2, 0.8), shut: k > 0.4 && k < 0.6 })],
  iron: [2.6, (k) => ({ to: [-12, -30], on: hold(k, 0.18, 0.82), squash: 0.5, item: "fist" })],
  knee: [2.6, (k) => ({ to: [-7, -13 + tap(k, 6) * 2], on: hold(k, 0.24, 0.8), squash: 4.5 * hold(k, 0.24, 0.8) })],
  pockets: [2, (k) => ({ to: k < 0.5 ? [-6, -22] : [2, -26], on: hold(k, 0.16, 0.84), squash: tap(k, 6) * 0.7 })],
  gaze: [3.2, (k) => ({ to: [-9, -46], on: hold(k, 0.16, 0.86), squash: -2 * hold(k, 0.16, 0.86) })],
  shiver: [2.2, (k) => ({ to: [-4 + Math.sin(k * 60) * 0.8, -31], on: hold(k, 0.14, 0.84), squash: 2 + Math.sin(k * 60) * 0.6 })],
};
// Anything else somebody may do on their own is one of the hands' ways above.
export const idleFor = (way) => (IDLE[way] || WAYS[way])[0];
export function idling(way, k) {
  if (!IDLE[way]) return { ...gesture(way, k, "down"), held: true, shut: /sigh|breathe/.test(way) && k > 0.24 && k < 0.8 };
  const { to, on, squash = 0, ...face } = IDLE[way][1](Math.max(0, Math.min(1, k)));
  const eased = smooth(Math.min(1, Math.min(k, 1 - k) * 6));
  return { hand: arc(FRONT, to, on, [-8, -34]), squash: squash * eased, held: on > 0.7, ...face };
}
