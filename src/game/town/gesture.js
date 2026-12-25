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
  // For people.
  wave: [1, (k) => [12 + Math.sin(k * 22) * 2.5, -43 - Math.cos(k * 22), -1, 0, hold(k, 0.2, 0.78)]],
  nod: [0.7, (k) => [2, -19, 3 * tap(k, 2), 3 * tap(k, 2), hold(k, 0.15, 0.8)]],
  chest: [1.1, (k) => [6, -30, 1, 1, hold(k, 0.25, 0.75)]],
  open: [1.1, (k) => [12, -25 - tap(k, 2) * 3, 1, 0, hold(k, 0.2, 0.75)]],
  point: [1, (k) => [15, -35, 3, 0, hold(k, 0.2, 0.75)]],
  neck: [1.4, (k) => [-1 + tap(k, 4), -43, -2, 1, hold(k, 0.22, 0.8)]],
  give: [1.2, (k) => [15, -27, 4, 0, hold(k, 0.25, 0.7)]],
};
export const lasts = (way) => WAYS[way][0];

// What suits the thing in front of him. More than one, so it never looks stuck.
const SUIT = [
  [/knock/i, ["knock"]],
  [/lean/i, ["lean"]],
  [/look in|drawer|crate|cabinet|take|pick|pour|drink/i, ["peek", "touch"]],
  [/read|look|listen|smell|follow/i, ["think", "trace", "touch"]],
  [/press|use|switch|turn|light|start|play|open/i, ["press", "touch"]],
  [/touch|check|straighten|feel/i, ["pat", "touch", "trace"]],
];
export const HELLO = ["wave", "nod", "chest", "open"];
export const TALK = ["open", "chest", "point", "neck", "nod", "think"];
let last = "";
export function pick(list) {
  const rest = list.length > 1 ? list.filter((w) => w !== last) : list;
  return (last = rest[Math.floor(Math.random() * rest.length)]);
}
export const suits = (verb = "") => pick(SUIT.find(([re]) => re.test(verb))?.[1] || ["touch", "pat", "press"]);

// face "side" gives the hand as drawn; "down" and "up" fold it forward.
export function gesture(way, k, face = "side") {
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
  shiver: [2.2, (k) => ({ to: [-4 + Math.sin(k * 60) * 0.8, -31], on: hold(k, 0.14, 0.84), squash: 2 + Math.sin(k * 60) * 0.6 })],
};
export const idleFor = (way) => IDLE[way][0];
export function idling(way, k) {
  const { to, on, squash = 0, ...face } = IDLE[way][1](Math.max(0, Math.min(1, k)));
  const eased = smooth(Math.min(1, Math.min(k, 1 - k) * 6));
  return { hand: arc(FRONT, to, on, [-8, -34]), squash: squash * eased, held: on > 0.7, ...face };
}
