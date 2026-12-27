// Lyusha in motion. There are no separate drawings for walking, sitting and
// sleeping: it is one small skeleton, and every pose slides into the next.
import { sprite } from "./brush.js";

const [SHADE, FUR, LIGHT] = ["#b3b0c2", "#e9e6ee", "#fffdfa"];
const PINK = "#e8a3ae";
const EYE = "#2b3a52";
const MOUTH = "#8a3c4a";
const [W, H, X, Y] = [44, 40, 22, 35];
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const near = (v, want, dt, speed) => {
  const d = want - v;
  return Math.abs(d) < dt * speed ? want : v + Math.sign(d) * dt * speed;
};

export const kitten = () => ({
  x: 0, y: 0, dir: 1, face: "right", step: 0,
  v: 0, sit: 1, loaf: 0, lick: 0, turn: 0, wag: 0, still: 0, clock: 0, hopY: 0,
});
// The things it does because it's this cat. When is up to nature.js.
// [seconds, on its feet?, k => how far into it]
const up = (k, a = 0.2, b = 0.8) => ease(Math.max(0, Math.min(1, k / a))) * ease(Math.max(0, Math.min(1, (1 - k) / (1 - b))));
const DEEDS = {
  // Front down, back end up, then all of it the other way.
  stretch: [2.8, true, (k) => ({ bow: up(k, 0.24, 0.5), long: k > 0.5 ? up((k - 0.5) * 2, 0.4, 0.7) : 0, shut: k > 0.12 && k < 0.5, tail: 1 })],
  // It wiggles, it jumps, it misses.
  pounce: [2.9, true, (k) => {
    const j = Math.max(0, Math.min(1, (k - 0.56) / 0.16));
    return { bow: k < 0.56 ? up(k / 0.56, 0.26, 0.97) * 0.75 : 0, hip: k > 0.16 && k < 0.54 ? Math.round(Math.sin(k * 92) * 1.4) : 0, hop: Math.sin(j * Math.PI) * 8, dx: 15 * ease(j) * (1 - ease(Math.max(0, (k - 0.86) / 0.14))), tail: 0, bend: k > 0.74 && k < 0.9 ? 1 : 0 };
  }],
  knead: [3.8, false, (k) => ({ paws: k > 0.08 && k < 0.92 ? (Math.sin(k * 44) > 0 ? 1 : 2) : 0, shut: k > 0.12 && k < 0.92 })],
  // A slow blink. From a cat, that is a great deal.
  slow: [2.8, false, (k) => ({ face: true, shut: k > 0.36 && k < 0.7 })],
  scratch: [1.9, false, (k) => ({ leg: k > 0.1 && k < 0.9 ? 1 + (Math.sin(k * 80) > 0) : 0, shut: k > 0.1 && k < 0.9 })],
  slap: [2.6, false, (k) => ({ slap: Math.sin(k * 22) > 0.2 ? 1 : 0, flat: 1 })],
  flick: [1.5, true, (k) => ({ paw: k > 0.12 && k < 0.86 ? 1 + (Math.sin(k * 52) > 0) : 0, bend: 0.5, flat: 1 })],
  rub: [2.4, true, (k) => ({ dx: 9 * up(k, 0.36, 0.6), bend: 0.7 * up(k), shut: k > 0.26 && k < 0.74, tail: 1 })],
  sniff: [2.2, true, (k) => ({ dx: 11 * up(k, 0.42, 0.78), bend: up(k, 0.3, 0.72), hip: k > 0.4 && k < 0.7 ? Math.round(Math.sin(k * 60) * 0.6) : 0 })],
  // Head in the bowl. It goes on for as long as the bowl does.
  eat: [5.2, true, (k) => ({ bow: 0.6 * up(k, 0.07, 0.94), bend: 1.7 * up(k, 0.07, 0.94), nib: k > 0.07 && k < 0.94 && Math.sin(k * 76) > 0 ? 1 : 0, shut: k > 0.3 && k < 0.7 })],
  lips: [1.7, false, (k) => ({ face: true, tongue: Math.sin(k * 24) > 0 ? 1 : 0, shut: k > 0.55 && k < 0.8 })],
  yawn: [2.3, false, (k) => ({ mew: k > 0.24 && k < 0.7 ? 2 : k > 0.14 && k < 0.78 ? 1 : 0, py: -Math.round(2 * up(k, 0.3, 0.7)), shut: k > 0.18 && k < 0.8 })],
  mew: [0.9, false, (k) => ({ mew: k > 0.12 && k < 0.7 ? 1 : 0, py: -Math.round(1.4 * up(k)) })],
  // What they say to birds, behind glass.
  chirp: [1.5, false, (k) => ({ mew: Math.sin(k * 58) > 0 ? 1 : 0, px: 1, wide: 1 })],
  shake: [0.9, true, (k) => ({ px: Math.round(Math.sin(k * 40) * 2), ear: Math.sin(k * 40 + 1) > 0, bend: 0.4, shut: true, hip: Math.round(Math.sin(k * 40 + 2)) })],
  // Round and round. She has never caught it.
  chase: [2.2, true, (k) => ({ quarter: Math.floor(k * 13.99) % 4, tail: 0, bend: 0.6 })],
  circle: [2.6, true, (k) => ({ quarter: Math.floor(k * 7.99) % 4, bend: 0.8, low: 0.4 })],
  flop: [8, false, (k) => (k < 0.04 || k > 0.96 ? { low: 1 } : { lie: "flop", beat: Math.floor(k * 9) % 2, shut: k > 0.3 && k < 0.86 })],
  roll: [5.6, false, (k) => (k < 0.05 || k > 0.95 ? { low: 1 } : k < 0.17 || k > 0.84 ? { lie: "flop", beat: 0 } : { lie: "belly", beat: Math.floor(k * 26) % 4, shut: k > 0.34 && k < 0.7 })],
  // Two paws on somebody's leg.
  beg: [2.6, true, (k) => (k < 0.08 || k > 0.92 ? { pitch: 0.6 } : { lie: "tall", beat: Math.floor(k * 13) % 2, mew: k > 0.3 && k < 0.46 ? 1 : 0 })],
  // Into the hand, not away from it.
  butt: [1.5, true, (k) => ({ dx: 4 * up(k, 0.3, 0.6), py: -Math.round(2 * up(k, 0.3, 0.6)), px: Math.round(2 * up(k, 0.3, 0.6)), raise: up(k), shut: k > 0.2 && k < 0.84, tail: 1 })],
  raise: [1.6, true, (k) => ({ raise: 3.4 * up(k, 0.4, 0.7), arch: 0.3 * up(k, 0.4, 0.7), shut: k > 0.2 && k < 0.86, tail: 1 })],
  bat: [1.1, false, (k) => ({ paw: k < 0.1 || k > 0.92 ? 0 : [2, 3, 1, 3, 2, 1][Math.floor(k * 6) % 6], wide: 1, px: 1 })],
  claw: [2.6, true, (k) => ({ bow: 0.8 * up(k, 0.14, 0.86), hip: k > 0.14 && k < 0.86 ? Math.round(Math.sin(k * 60) * 1.3) : 0, nib: Math.sin(k * 60) > 0 ? 1 : 0, tail: 1 })],
  arch: [1.7, true, (k) => ({ arch: up(k, 0.1, 0.8), flat: 1, tail: 1, puff: up(k, 0.08, 0.85), dx: -6 * ease(k) })],
};
export function deed(c, id) {
  c.deed = { id, t: 0 };
}
const NONE = {};
export const spell = (id) => DEEDS[id][0];
const doing = (c) => (c.deed ? DEEDS[c.deed.id][2](Math.min(1, c.deed.t / DEEDS[c.deed.id][0])) : NONE);
// How far it has gone from its own spot for it.
export const strayed = (c) => (doing(c).dx || 0) * c.dir;
// How it feels about the last few seconds.
export function live(c, dt, want = 0) {
  c.clock += dt;
  // Off slowly, and slowing down before it gets there.
  c.v += (want - c.v) * Math.min(1, dt * (want > c.v ? 6 : 9));
  if (!want && c.v < 10) c.v = 0;
  const going = c.v > 0;
  c.still = going ? 0 : c.still + dt;
  if (c.deed) {
    c.deed.t += dt;
    // Where the arch took it is where it stays.
    if (c.deed.t > DEEDS[c.deed.id][0]) {
      if (c.deed.id === "arch") c.x -= 6 * c.dir;
      c.deed = null;
      c.still = Math.min(c.still, 6);
    } else if (going) c.deed = null;
  }
  const feet = c.deed && DEEDS[c.deed.id][1];
  c.sit = near(c.sit, !going && !feet && c.still > 0.35 ? 1 : 0, dt, going || feet ? 7 : 3.2);
  c.loaf = near(c.loaf, (c.still > 14 || c.hide > 0) && !c.deed ? 1 : 0, dt, going || c.deed ? 7 : c.hide > 0 ? 5 : 1.1);
  // Long enough in one place, and it's a circle.
  c.curl = near(c.curl || 0, c.still > (c.cold ? 18 : 34) && c.loaf === 1 ? 1 : 0, dt, going || c.deed ? 9 : 1.4);
  // A paw gets washed now and then. It is always the same paw.
  const t = c.still % 9;
  c.lick = near(c.lick, !c.deed && !(c.hide > 0) && c.still > 3 && c.still < 13 && t > 4 && t < 6.4 ? 1 : 0, dt, 5);
  c.turn = Math.max(0, c.turn - dt * 9);
  if (c.dir !== c.was) {
    if (c.was) c.turn = 1;
    c.was = c.dir;
  }
}

// A pointed ear, a little further out at the tip than at the root.
function pointed(b, x, y, out, pink = true) {
  b.r(x + out, y - 1, 1, 1, FUR).r(x + Math.min(0, out), y, 2, 1, FUR).r(x - 1, y + 1, 3, 1, FUR).r(x - 2 + (out > 0), y + 2, 4, 3, FUR);
  if (pink) b.r(x, y + 1, 1, 1, PINK).r(x - (out < 0 ? 0 : 0), y + 2, 1, 2, PINK);
}
// An ear laid back: that's not happiness. s is the side it points to.
function laid(b, x, y, s) {
  for (let i = 0; i < 4; i++) b.r(s > 0 ? x + i : x - i, y - Math.floor(i / 2), 1, 4 - i, FUR);
  b.r(s > 0 ? x + 1 : x - 1, y + 1, 1, 1, PINK);
}
function headSide(b, x, y, { blink, ear, flat, mew, wide, tongue }) {
  if (flat) laid(b, x - 5, y - 4, -1), b.r(x - 2, y - 6, 3, 1, FUR);
  else {
    pointed(b, x - 3, y - 8 + (ear ? 1 : 0), -1);
    pointed(b, x + 2, y - 8, 1, false);
  }
  b.spans(x, y - 5, [7, 10, 11, 12, 12, 12, 10, 7], FUR).r(x - 3, y - 5, 5, 1, LIGHT);
  // The muzzle, just far enough out to be a nose.
  b.r(x + 4, y - 1, 3, 3, FUR).r(x + 6, y - 1, 1, 1, PINK).r(x + 4, y + 1, 2, 1, SHADE);
  if (blink) b.r(x + 1, y - 1, 3, 1, EYE);
  else b.r(x + (wide ? 1 : 2), y - 3, wide ? 3 : 2, 3, EYE).r(x + 2, y - 3, 1, 1, LIGHT);
  b.r(x, y + 1, 2, 1, "#f6d3d8");
  if (mew) b.r(x + 3, y + 1, 3, mew > 1 ? 3 : 1, MOUTH).r(x + 3, y + (mew > 1 ? 4 : 2), 3, 1, FUR);
  if (mew > 1) b.r(x + 4, y + 3, 1, 1, PINK);
  if (tongue) b.r(x + 5, y + 1, 2, 1, PINK);
}
function headFront(b, x, y, { blink, ear, flat, mew, tongue }) {
  if (flat) laid(b, x - 6, y - 3, -1), laid(b, x + 6, y - 3, 1);
  else {
    pointed(b, x - 4, y - 7 + (ear ? 1 : 0), -1);
    pointed(b, x + 3, y - 7, 1);
  }
  b.spans(x, y - 4, [8, 11, 13, 13, 13, 11, 8], FUR).r(x - 3, y - 4, 6, 1, LIGHT);
  if (blink) b.r(x - 4, y, 3, 1, EYE).r(x + 2, y, 3, 1, EYE);
  else
    b.r(x - 4, y - 2, 2, 3, EYE)
      .r(x + 2, y - 2, 2, 3, EYE)
      .r(x - 4, y - 2, 1, 1, LIGHT)
      .r(x + 2, y - 2, 1, 1, LIGHT);
  b.r(x - 1, y, 2, 1, PINK).r(x - 1, y + 1, 1, 1, SHADE).r(x, y + 1, 1, 1, SHADE);
  b.r(x - 6, y + 1, 2, 1, "#f6d3d8").r(x + 4, y + 1, 2, 1, "#f6d3d8");
  if (mew) b.r(x - 1, y + 1, 3, mew > 1 ? 3 : 2, MOUTH);
  if (tongue) b.r(x - 1, y + 1, 2, 2, PINK);
}
function curve(b, pts, color, w) {
  const [a, m, z] = pts;
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const [u, v] = [1 - k, k];
    b.r(
      u * u * a[0] + 2 * u * v * m[0] + v * v * z[0],
      u * u * a[1] + 2 * u * v * m[1] + v * v * z[1],
      w,
      w,
      color,
    );
  }
}
// From the side, facing right.
function side(b, { sit, loaf, lick, ph, run, wag, blink, ear, look, breath, curl, flat, bow = 0, long = 0, hip: sway = 0, hop = 0, bend = 0, arch = 0, puff = 0, tail, paws, paw, leg, slap, pitch = 0, low: prowl = 0, px = 0, py = 0, nib = 0, raise = 0, lie, beat = 0, mew, wide, tongue }) {
  if (curl) return curled(b, breath, ear);
  if (lie) return lying(b, { lie, beat, breath, blink, wag, ear, mew });
  const s = ease(sit);
  const l = ease(loaf);
  const go = ph >= 0;
  const a = go ? (ph / 8) * 6.283 : 0;
  // A trot bounces twice a stride; a gallop leaves the ground once.
  const bob = !go ? hop : run ? Math.max(0, Math.sin(a)) * 4 : Math.abs(Math.sin(a)) * 1.6;
  const reach = run && go ? Math.cos(a) * 2 : 0;
  const low = l * 4;
  const hip = [X - lerp(5, 3.5, s) - reach + sway + arch * 2 - long, Y - lerp(6.5, 5, s) + low * 0.3 - bob - bow - arch * 2 - raise + prowl * 2.4 + pitch * 4];
  const chest = [X + lerp(4, 2, s) + reach + bow * 2 - arch * 1.5 + long * 2, Y - lerp(7, 8.5, s) + low * 1.1 - bob + bow * 4 - arch - long * 1.5 + prowl * 2.6 - pitch * 5];
  const head = [
    X + lerp(8, 4, s) + reach + l * 2 + bow * 2 + bend * 2 + long * 2 - (leg ? 2 : 0) + prowl * 3 + px + pitch,
    Y - lerp(12.5, 14.5, s) + l * 4.5 - bob * (go ? 0.7 : 1) + (lick ? 2 * lick : 0) + bow * 6 + bend * 4 + arch * 2 - long * 2 + (leg ? 1 : 0) + (paws ? 1 : 0) + prowl * 6 + py + nib - pitch * 6,
  ];
  // Tail: a question mark on the move, a scarf when sitting.
  const w = wag * lerp(2, 1.2, s);
  const up = go || s < 0.5;
  // Straight up: sure of itself, or trying to be twice the size.
  if (tail && up) {
    const top = hip[1] - 11 - puff * 2;
    b.line(hip[0] - 2, hip[1], hip[0] - 4, hip[1] - 5, FUR, 2);
    b.line(hip[0] - 4, hip[1] - 5, hip[0] - 4 + (puff ? 0 : Math.sign(wag)), top, FUR, 2);
    // Like a bottle brush, thin where it starts.
    if (puff > 0.3) for (let j = 0; j < 9; j++) b.r(hip[0] - 5 - (j % 2), hip[1] - 5 - j, 4 + (j % 2) * 2, 1, j % 3 ? FUR : LIGHT);
  } else if (prowl > 0.4 && up) curve(b, [hip, [hip[0] - 6, hip[1] + 2], [hip[0] - 12, hip[1] + 1 + wag]], FUR, 2);
  // In the air it steers.
  else if (pitch && up) curve(b, [hip, [hip[0] - 5, hip[1] - pitch * 2], [hip[0] - 11, hip[1] + pitch * 5]], FUR, 2);
  else if (up)
  curve(
    b,
    [
      hip,
      [hip[0] - lerp(6, 7, s), hip[1] - lerp(1, -4, s)],
      [hip[0] - lerp(5, 4, s) + w, lerp(hip[1] - 10, Y - 3, s) + (up ? 0 : wag)],
    ],
    FUR,
    2,
  );
  const legs = (at, off, far, back) => {
    const k = a + off;
    // In the air the front ones reach and the back ones trail.
    const dx = go ? Math.cos(k) * (run ? 4 : 2.6) : hop ? (back ? -1 : 1) * Math.min(5, hop) : 0;
    const lift = go ? Math.max(0, -Math.sin(k)) * (run ? 2 : 2.4) : 0;
    const from = at[1] + 2;
    const to = Y - lift - (run && go ? bob * 0.8 : hop ? hop + 1 : 0);
    if (to - from < 1 || l > 0.7) return;
    b.r(at[0] + dx * 0.5 - 1, from, 2, Math.max(1, (to - from) / 2), far ? SHADE : FUR);
    b.r(at[0] + dx - 1, (from + to) / 2, back && !go ? 3 : 2, (to - from) / 2 + 1, far ? SHADE : FUR);
  };
  legs([hip[0] + 1, hip[1]], run ? 0.5 : Math.PI, true, true);
  legs([chest[0] + 1, chest[1]], run ? 2.6 : 0, true);
  // One soft shape from hip to chest.
  for (let i = 0; i <= 8; i++) {
    const k = i / 8;
    const r = lerp(lerp(3.4, 5, s), 3.2, k) + l * 0.8;
    // Breathing lifts the back, and nothing else.
    const rise = (i > 1 && i < 6 ? breath : 0) + Math.round(Math.sin(k * Math.PI) * arch * 4);
    if (puff > 0.4 && i % 2) b.r(lerp(hip[0], chest[0], k), lerp(hip[1], chest[1], k) - rise - r - 2, 1, 2, FUR);
    b.ell(Math.round(lerp(hip[0], chest[0], k)), Math.round(lerp(hip[1], chest[1], k)) - rise, Math.round(r), Math.round(r), FUR);
  }
  b.r(hip[0] - 3, Math.min(Y, hip[1] + lerp(3, 5, s)), lerp(8, 9, s), 1, SHADE);
  b.r(hip[0], hip[1] - 3 - s, 5, 1, LIGHT);
  legs(hip, 0, false, true);
  if (lick > 0.3 && s > 0.8) {
    // The paw goes to the mouth, or the other way round.
    b.line(chest[0] + 1, chest[1] + 2, chest[0] + 5, head[1] + 4, FUR, 2);
    b.r(chest[0] - 1, chest[1] + 2, 2, Y - chest[1] - 1, SHADE);
  } else if (paw) {
    // One foot is wet. This is somebody's fault.
    const y = chest[1] + [0, 4, 0, -5][paw];
    b.line(chest[0] + 2, chest[1] + 3, chest[0] + 7, y, FUR, 2);
    b.r(chest[0] + 8, y, 2, 2, LIGHT);
  } else if (bow > 0.3) b.r(chest[0] + 1, Y - 1, 7, 2, FUR).r(chest[0] + 7, Y, 1, 1, SHADE);
  else legs(chest, run ? 3.1 : Math.PI, false);
  // A neck, so the head belongs to somebody.
  b.line(chest[0] - s, chest[1] - 2, head[0] - 2, head[1] + 2, FUR, 5);
  if (s > 0.6 && !go) {
    const hx = Math.round(hip[0]);
    const cx = Math.round(chest[0]);
    if (l < 0.5) {
      // The big back leg in front of the belly, and two front paws side by side.
      b.r(hx + 1, Y - 8, 2, 1, SHADE).r(hx + 3, Y - 7, 1, 2, SHADE).r(hx + 4, Y - 5, 1, 3, SHADE);
      b.r(cx + 1, Y - 5, 1, 5, SHADE).r(cx, Y - 1, 1, 1, LIGHT).r(cx + 2, Y, 2, 1, LIGHT);
      // Left, right, left, right.
      if (paws) b.r(cx + 1, Y - 4, 4, 5, SHADE).r(cx + 2, Y - (paws > 1 ? 4 : 1), 4, 2, FUR).r(cx + 5, Y - (paws > 1 ? 4 : 1), 1, 1, SHADE).r(cx + 4, Y - (paws > 1 ? 1 : 4), 3, 2, LIGHT);
      if (leg) {
        // The knee sticks out behind, and the foot goes to the ear.
        const [px, py] = [head[0] - 8, head[1] - 3 - (leg > 1 ? 2 : 0)];
        b.line(hx, Y - 6, hx - 4, Y - 11, FUR, 3), b.line(hx - 4, Y - 11, px, py, FUR, 3), b.line(hx - 1, Y - 5, hx - 2, Y - 9, SHADE, 1);
        b.r(px, py - 1, 3, 2, LIGHT);
      }
    }
    // The tail comes round from behind and lies over the paws.
    const tip = Math.round(wag * 0.5);
    if (slap) b.r(hx - 6, Y - 4, 2, 2, FUR).r(hx - 8, Y - 7, 2, 4, FUR).r(hx - 9, Y - 9, 2, 3, FUR);
    else b.r(hx - 5, Y - 3, 2, 2, FUR).r(hx - 4, Y - 1, 8 + tip, 2, FUR).r(hx - 3, Y - 2, 6 + tip, 1, SHADE).r(hx + 4 + tip, Y - 2, 2, 2, FUR);
  }
  if (l > 0.7) b.r(X + 3, Y - 1, 4, 2, FUR).r(X + 7, Y, 1, 1, SHADE);
  const x = Math.round(head[0]);
  const y = Math.round(head[1]);
  if (look) headFront(b, x, y, { blink, ear, flat, mew, tongue });
  else headSide(b, x, y, { blink: blink || (l > 0.6 && !flat && !wide) || lick > 0.5, ear, flat, mew, wide, tongue: tongue || (lick > 0.8 ? 1 : 0) });
}
// On her side, on her back, with something held in all four feet, or up on two.
function lying(b, { lie, beat, breath, blink, wag, ear, mew }) {
  const leg = (x0, y0, x1, y1, far, pad) => {
    b.line(x0, y0, x1, y1, far ? SHADE : FUR, 3);
    if (pad) b.r(x1, y1, 2, 1, PINK);
  };
  if (lie === "tall") {
    curve(b, [[X - 4, Y - 4], [X - 9, Y - 1], [X - 13, Y - 3 + wag]], FUR, 2);
    leg(X - 2, Y - 4, X, Y - 1, true), b.r(X, Y - 1, 4, 2, SHADE);
    leg(X + 3, Y - 14, X + 9, Y - 15 + beat * 2, true);
    for (let i = 0; i <= 8; i++) b.ell(Math.round(lerp(X - 3, X + 2, i / 8)), Math.round(lerp(Y - 6, Y - 15, i / 8)), i < 4 ? 5 : 4, 4, FUR);
    b.r(X - 5, Y - 9, 1, 6, LIGHT);
    leg(X - 4, Y - 4, X - 3, Y - 1), b.r(X - 4, Y - 1, 5, 2, FUR);
    leg(X + 2, Y - 13, X + 9, Y - 18 - beat * 2), b.r(X + 10, Y - 18 - beat * 2, 2, 2, LIGHT);
    return headSide(b, X + 4, Y - 21, { blink, ear, mew, wide: 1 });
  }
  const flat = lie === "belly" ? 6 : 5;
  curve(b, [[X - 9, Y - 3], [X - 14, Y - 1], [X - 17, Y - 3 + wag]], FUR, 2);
  if (lie === "flop") {
    leg(X - 6, Y - 3, X - 1, Y - 1, true), leg(X + 3, Y - 4, X + 9, Y - 3, true);
    b.ell(X - 2, Y - flat - 1, 10, flat - 1 + breath, FUR).r(X - 8, Y - 10 - breath, 10, 1, LIGHT);
    b.r(X - 11, Y - 1, 18, 1, SHADE);
    leg(X - 8, Y - 3, X - 3 + beat, Y - 1), leg(X + 1, Y - 3, X + 8, Y - 1), b.r(X + 9, Y - 1, 2, 2, LIGHT);
    return headFront(b, X + 11, Y - 5, { blink, ear, mew });
  }
  if (lie === "kick") {
    // Held with the front ones, and the back ones doing all the talking.
    b.ell(X - 3, Y - 5, 9, 4, FUR).r(X - 8, Y - 9, 9, 1, LIGHT).r(X - 11, Y - 1, 18, 1, SHADE);
    const far = beat % 2 ? 12 : 7;
    const near = beat % 2 ? 4 : 10;
    b.line(X - 4, Y - 6, X + 3, Y - far, SHADE, 2).r(X + 3, Y - far, 3, 2, SHADE);
    headSide(b, X + 10, Y - 6, { blink: true, wide: 0 });
    b.line(X - 5, Y - 5, X + 2, Y - near, SHADE, 4).line(X - 5, Y - 5, X + 2, Y - near, FUR, 3).r(X + 3, Y - near, 3, 3, LIGHT).r(X + 5, Y - near + 1, 1, 1, PINK);
    b.line(X + 3, Y - 4, X + 11, Y - 2, SHADE, 3).line(X + 3, Y - 4, X + 11, Y - 2, FUR, 2);
    return b.r(X + 12, Y - 3, 3, 2, LIGHT);
  }
  // Belly up. It's a trap.
  const w = [0, 1, 0, -1][beat];
  b.ell(X - 2, Y - 4, 10, 4, FUR).r(X - 11, Y - 1, 18, 1, SHADE).ell(X - 2, Y - 6, 6, 2, LIGHT);
  // Folded at the wrist, the way they only are when nobody is on duty.
  for (const [x, h, s] of [[-11, 5, w], [-5, 6, -w], [2, 5, w], [7, 4, -w]]) {
    b.r(X + x, Y - 6 - h, 2, h + 1, FUR).r(X + x + s, Y - 8 - h, 3, 2, FUR).r(X + x + 1 + s, Y - 8 - h, 1, 1, PINK).r(X + x + 1, Y - 5 - h, 1, h, SHADE);
  }
  b.g.save();
  b.g.translate(0, (Y - 5) * 2 - 1);
  b.g.scale(1, -1);
  headFront(b, X + 11 + (w > 0 ? 1 : 0), Y - 6, { blink, ear, mew });
  b.g.restore();
}
// Asleep: a circle with ears.
function curled(b, breath, ear) {
  const y = Y - 5 - breath;
  b.ell(X - 1, y, 10, 5 + breath, FUR).r(X - 6, y - 4, 8, 1, LIGHT);
  b.r(X - 8, Y, 15, 1, SHADE).r(X - 9, y + 1, 1, 3, SHADE);
  // Its nose is under its own tail.
  pointed(b, X + 3, Y - 12 + (ear ? 1 : 0), -1);
  pointed(b, X + 8, Y - 12, 1, false);
  b.spans(X + 6, Y - 9, [6, 9, 10, 11, 11, 10, 8], FUR).r(X + 3, Y - 9, 5, 1, LIGHT);
  b.r(X + 7, Y - 5, 3, 1, EYE);
  for (let i = 0; i < 13; i++) b.r(X - 5 + i, Y - 2 + Math.round(Math.sin(i / 4) * 1.2), 2, 2, FUR).r(X - 5 + i, Y - 3 + Math.round(Math.sin(i / 4) * 1.2), 1, 1, SHADE);
  b.r(X + 8, Y - 3, 2, 2, LIGHT);
}
// From the front (or from behind), coming (or going).
function flat(b, back, { sit, loaf, ph, run, wag, blink, ear, breath, px = 0, py = 0, mew }) {
  const s = ease(sit);
  const l = ease(loaf);
  const go = ph >= 0;
  const a = go ? (ph / 8) * 6.283 : 0;
  const bob = go ? Math.abs(Math.sin(a)) * (run ? 3 : 1.6) : 0;
  const sway = go ? Math.sin(a) * 1 : 0;
  const mid = Y - lerp(6, 6, s) + l * 2 - bob;
  const head = [Math.round(X + sway + px), Math.round(Y - lerp(13, 15, s) + l * 4 - bob * 0.7 + py)];
  const tail = () => {
    if (back) b.r(X + 1, mid + 2, 4, 1, SHADE);
    curve(
      b,
      [
        [X, mid + 1],
        [X + lerp(9, 10, s) + wag, mid + lerp(1, 4, s)],
        [X + lerp(9, 8, s) + wag, lerp(mid - 9, Y - 6, s)],
      ],
      FUR,
      2,
    );
  };
  if (!back) tail();
  // Something for the head to sit on.
  b.r(head[0] - 3, head[1], 6, Math.max(1, Math.round(mid) - head[1]), FUR);
  if (back) face();
  b.ell(X, Math.round(mid), 5 + Math.round(s), Math.round(lerp(4, 5, s) - l), FUR);
  b.r(X - 4, Math.min(Y, mid + lerp(4, 6, s)), 8, 1, SHADE);
  for (const [dx, off] of [[-4, 0], [2, Math.PI]]) {
    const lift = go ? Math.max(0, Math.sin(a + off)) * 2.5 : 0;
    if (l < 0.7) b.r(X + dx, mid + 1, 3, Y - mid - lift, back ? FUR : LIGHT);
  }
  if (l < 0.7) b.r(X - 1, mid + 2, 2, Y - mid - 1, SHADE);
  if (back) tail();
  else face();
  function face() {
    if (!back) return headFront(b, ...head, { blink: blink || l > 0.6, ear, mew });
    const [x, y] = head;
    pointed(b, x - 4, y - 7 + (ear ? 1 : 0), -1, false);
    pointed(b, x + 3, y - 7, 1, false);
    b.spans(x, y - 4, [8, 11, 13, 13, 13, 11, 8], FUR).r(x - 4, y - 4, 7, 1, LIGHT);
    // Looking along something: a cheek and a nose come round the side.
    if (Math.abs(px) > 1) b.r(x + (px > 0 ? 6 : -8), y - 1, 2, 3, FUR).r(x + (px > 0 ? 8 : -9), y - 1, 1, 1, PINK);
  }
}

const made = new Map();
const mirror = (c) => {
  const out = document.createElement("canvas");
  out.width = c.width;
  out.height = c.height;
  const g = out.getContext("2d");
  g.translate(c.width, 0);
  g.scale(-1, 1);
  g.drawImage(c, 0, 0);
  return out;
};
const q = (v, n) => Math.round(v * n) / n;
export function kittenFrame(c, still = false) {
  const go = c.v > 0;
  const t = still ? 0 : c.clock;
  const run = c.v > 128;
  // Turning round goes through facing us, not through a mirror.
  const now = still || go ? NONE : doing(c);
  const about = now.quarter;
  const view = about !== undefined ? ["side", "down", "side", "up"][about] : c.turn > 0.05 ? "down" : go && /up|down/.test(c.face) ? c.face : c.view || "side";
  const left = (c.dir < 0) !== (about === 2);
  // Whatever she is watching, her head goes with it.
  const peer = !c.deed && c.peer && c.curl !== 1 && c.lick < 0.1 && !still ? c.peer : null;
  const o = {
    sit: q(c.sit, 6),
    loaf: q(c.loaf, 6),
    lick: q(c.lick, 3) && (Math.sin(t * 11) > 0 ? 1 : 0.67) * q(c.lick, 3),
    ph: go ? Math.floor(c.step / (run ? 6.4 : 3.4)) % 8 : -1,
    run,
    wag: Math.round(Math.sin(t * (go ? 7 : 2.1)) * 2),
    blink: !go && t % 3.7 < 0.14,
    ear: t % 5.3 > 5.15 || (t % 5.3 > 4.9 && t % 5.3 < 5),
    // It checks that he is still there.
    look: now.face || (!c.deed && !(c.curl > 0) && !(c.hide > 0) && !go && c.still > 1.4 && c.loaf < 0.2 && c.lick < 0.1 && (t % 8) < 2.6),
    curl: c.curl > 0.5 ? 1 : 0,
    flat: now.flat || (!go && c.hide > 0) ? 1 : 0,
    breath: go ? 0 : Math.round((Math.sin(t * (c.loaf > 0.5 ? 1.6 : 2.6)) + 1) / 2),
  };
  if (peer) Object.assign(o, { px: Math.round(peer[0]), py: Math.round(peer[1]), wide: 1, look: o.look && !peer[2] });
  if (c.prowl) o.low = q(c.prowl, 4);
  // `pose`: held by whoever is playing with her, for as long as that takes.
  if (c.pose && !still) Object.assign(o, c.pose);
 if (now !== NONE) {
    for (const k in now) if (k !== "dx" && k !== "face" && k !== "shut" && k !== "quarter") o[k] = typeof now[k] === "number" ? q(now[k], k === "hop" || k === "hip" ? 1 : 4) : now[k];
    o.blink = Boolean(now.shut);
  }
  const id = `${view}${JSON.stringify(o)}`;
  let pair = made.get(id);
  if (!pair) {
    if (made.size > 1600) made.clear();
    const img = sprite(W, H, (b) => (view === "side" ? side(b, o) : flat(b, view === "up", o)));
    made.set(id, (pair = { right: img }));
  }
  return left && view === "side" ? (pair.left ||= mirror(pair.right)) : pair.right;
}
export const PAWS = H - 1 - Y - 1;
