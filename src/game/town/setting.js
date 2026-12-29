// Theresa's table, laid for one more. The game on his television and the yard
// he walks into are the same place, so the plate, the basket and the way she
// slides that plate over to his side are the same here and there, to the pixel.
import { canvas, sprite } from "./brush.js";

const LINE = "#1d1724";
// Her side of the table, behind it. The plate starts next to her and ends in
// front of his stool.
export const TABLE = { back: 255, far: 552, near: 512, plate: [538, 498], y: 253, z: 271 };
export const STOOL = { x: 468, y: 274, tucked: 482 };
export const BASKET = { x: 551, y: 251 };
// Where the wood starts, seen from her side. Past here her arms are over it.
export const EDGE = 241;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const soft = (k) => ((k = clamp(k)), k * k * k * (k * (k * 6 - 15) + 10));
const mix = (a, b, k) => a + (b - a) * k;
// The whole of it as one movement, `k` seconds in. She leans over the table and
// takes hold of the rim, her weight goes back for a moment and then forward, she
// walks it along, lets it go, and it glides the last bit by itself.
const [GRIP, PUSH, LONG, GO] = [0.7, 1, 2.5, 0.6];
const LET = PUSH + LONG * GO;
export const SERVED = LET + 1.7;
const away = (u) => ((u = clamp(u)), 6 * u ** 2 - 8 * u ** 3 + 3 * u ** 4);
const plateAt = (k) => {
  const u = (k - PUSH) / LONG;
  // A finger's breadth back first.
  const back = 1.3 * Math.sin(Math.PI * clamp((k - GRIP) / (PUSH + 0.25 - GRIP))) ** 2;
  return { x: mix(...TABLE.plate, away(u)) + back, y: mix(TABLE.y - 4, TABLE.y, soft((u - 0.3) / 0.62)) };
};
const RIM = [7, -7];
const herAt = (k) => plateAt(k).x + mix(TABLE.far - TABLE.plate[0], 18, soft((k - PUSH) / (LET - PUSH)));
const SPEED = (herAt(LET - 0.02) - herAt(LET)) / 0.02;
export function serve(k) {
  const plate = plateAt(k);
  const [took, gone] = [soft(k / GRIP), k - LET];
  const up = soft((gone - 0.12) / 1);
  const dip = Math.sin(Math.PI * clamp((k - GRIP) / (PUSH + 0.2 - GRIP))) ** 2;
  const reach = soft((k - PUSH) / (LET + 0.12 - PUSH));
  const held = plateAt(Math.min(k, LET));
  const left = herAt(LET) - TABLE.near;
  // Her hand goes after it for a bit, and stays there, open, before it comes home.
  const on = 1 - Math.exp(-Math.max(0, gone) * 7);
  return {
    x: k < LET ? herAt(k) : TABLE.near + left * Math.exp((-gone * SPEED) / left),
    y: TABLE.back + 3 * took * (1 - up),
    plate,
    speed: (plateAt(k + 0.02).x - plate.x) / 0.02,
    act: {
      hand: [-1, -20],
      lean: (took * 5 - dip * 2.4 + reach * 4) * (1 - up),
      squash: (took * 6 + reach * 1.5) * (1 - up),
      both: true,
      touch: [held.x + RIM[0] - on * 3.5, held.y + RIM[1] - on * 0.5, took * (1 - soft((gone - 0.3) / 0.65))],
      over: EDGE,
    },
    done: k >= SERVED,
  };
}

// What's on it leans the other way whenever the plate changes its mind.
const dish = (left, s = 0) =>
  sprite(19, 9, (b) => {
    b.ell(9, 5, 8, 3, LINE).ell(9, 4, 8, 3, "#e7d8b8").ell(9, 4, 6, 2, "#c4ad84");
    if (left > 0.6) b.ell(9 + s, 3, 5, 2, "#8a4b2c").r(6 + s, 2, 5, 1, "#b8703f").r(11 + s * 2, 3, 2, 1, "#d98a5a").r(7 + s * 2, 4, 1, 1, "#d98a5a");
    else if (!left) b.r(7, 4, 1, 1, "#8a4b2c").r(11, 3, 1, 1, "#8a4b2c");
    else b.ell(11, 4, 3, 1, "#8a4b2c").r(10, 3, 3, 1, "#b8703f");
  });
export const plates = { full: dish(1), half: dish(0.5), done: dish(0) };
const swung = { "-1": dish(1, -1), 1: dish(1, 1) };
// Straight from the pot. The steam is left behind a little when it moves.
const [PW, PH] = [45, 26];
let tray;
export function hot(time, speed = 0, sway = 0) {
  tray ||= canvas(PW, PH);
  const g = tray.getContext("2d");
  g.clearRect(0, 0, PW, PH);
  g.fillStyle = "#e9e6ee";
  for (let i = 0; i < 4; i++) {
    const k = (time * 0.42 + i / 4) % 1;
    g.globalAlpha = 0.42 * Math.sin(Math.PI * k) ** 0.7;
    g.fillRect(Math.round(PW / 2 + (i - 1.5) * 2.4 + Math.sin(time * 1.7 + i * 2 + k * 3) * 1.6 - speed * k * 0.42), Math.round(PH - 9 - k * 14), 1, 3);
  }
  g.globalAlpha = 1;
  g.drawImage(swung[sway] || plates.full, (PW - 19) / 2, PH - 9);
  return tray;
}
// It changes its mind twice: when she starts, and when it stops.
export const swayOf = (k) => (k > PUSH + 0.08 && k < PUSH + 0.42 ? 1 : k > LET + 0.25 && k < LET + 0.6 ? -1 : 0);
export const PUSHED = PUSH;
export const loaf = sprite(11, 8, (b) => b.ell(5, 4, 5, 3, LINE).ell(5, 4, 4, 2, "#b8783a").r(3, 2, 5, 1, "#dda55a").r(4, 3, 1, 2, "#7d4a22").r(7, 3, 1, 2, "#7d4a22"));
const woven = (n) =>
  sprite(19, 16, (b) => {
    for (const [x, y] of [[6, 5], [12, 5], [9, 3]].slice(0, n)) b.ell(x, y, 4, 2, LINE).ell(x, y, 3, 1, "#b8783a").r(x - 2, y - 1, 4, 1, "#dda55a");
    b.r(1, 6, 17, 9, LINE).r(2, 7, 15, 7, "#8c6236").r(2, 7, 15, 1, "#c39252");
    for (let y = 9; y < 14; y += 2) for (let x = 2 + (y % 4 === 1 ? 0 : 2); x < 16; x += 4) b.r(x, y, 2, 1, "#c39252");
  });
export const baskets = [0, 1, 2, 3].map(woven);
