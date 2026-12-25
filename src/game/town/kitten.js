// Lyusha in motion. There are no separate drawings for walking, sitting and
// sleeping: it is one small skeleton, and every pose slides into the next.
import { sprite } from "./brush.js";

const [SHADE, FUR, LIGHT] = ["#b3b0c2", "#e9e6ee", "#fffdfa"];
const PINK = "#e8a3ae";
const EYE = "#2b3a52";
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
// How it feels about the last few seconds.
export function live(c, dt, want = 0) {
  c.clock += dt;
  // Off slowly, and slowing down before it gets there.
  c.v += (want - c.v) * Math.min(1, dt * (want > c.v ? 6 : 9));
  if (!want && c.v < 10) c.v = 0;
  const going = c.v > 0;
  c.still = going ? 0 : c.still + dt;
  c.sit = near(c.sit, !going && c.still > 0.35 ? 1 : 0, dt, going ? 7 : 3.2);
  c.loaf = near(c.loaf, c.still > 14 ? 1 : 0, dt, going ? 7 : 1.1);
  // A paw gets washed now and then. It is always the same paw.
  const t = c.still % 9;
  c.lick = near(c.lick, c.still > 3 && c.still < 13 && t > 4 && t < 6.4 ? 1 : 0, dt, 5);
  c.turn = Math.max(0, c.turn - dt * 9);
  if (c.dir !== c.was) {
    if (c.was) c.turn = 1;
    c.was = c.dir;
  }
}

function headSide(b, x, y, { blink, ear }) {
  const flick = ear ? 1 : 0;
  b.r(x - 5, y - 8 + flick, 3, 5, FUR).r(x + 1, y - 8, 3, 5, FUR);
  b.r(x - 4, y - 6 + flick, 1, 3, PINK).r(x + 2, y - 6, 1, 2, PINK);
  b.spans(x, y - 5, [8, 10, 12, 12, 12, 12, 11, 8], FUR).r(x - 4, y - 5, 6, 1, LIGHT);
  if (blink) b.r(x + 1, y, 3, 1, EYE);
  else b.r(x + 2, y - 2, 2, 3, EYE).r(x + 2, y - 2, 1, 1, LIGHT);
  b.r(x + 5, y, 1, 1, PINK).r(x, y + 1, 2, 1, "#f6d3d8");
}
function headFront(b, x, y, { blink, ear }) {
  const flick = ear ? 1 : 0;
  b.r(x - 6, y - 7 + flick, 3, 4, FUR).r(x + 3, y - 7, 3, 4, FUR);
  b.r(x - 5, y - 6 + flick, 1, 2, PINK).r(x + 4, y - 6, 1, 2, PINK);
  b.spans(x, y - 4, [8, 11, 12, 12, 12, 11, 8], FUR).r(x - 4, y - 4, 7, 1, LIGHT);
  if (blink) b.r(x - 4, y, 3, 1, EYE).r(x + 2, y, 3, 1, EYE);
  else
    b.r(x - 4, y - 1, 2, 3, EYE)
      .r(x + 2, y - 1, 2, 3, EYE)
      .r(x - 4, y - 1, 1, 1, LIGHT)
      .r(x + 2, y - 1, 1, 1, LIGHT);
  b.r(x - 1, y + 1, 2, 1, PINK);
  b.r(x - 5, y + 2, 2, 1, "#f6d3d8").r(x + 3, y + 2, 2, 1, "#f6d3d8");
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
function side(b, { sit, loaf, lick, ph, run, wag, blink, ear, look, breath }) {
  const s = ease(sit);
  const l = ease(loaf);
  const go = ph >= 0;
  const a = go ? (ph / 8) * 6.283 : 0;
  // A trot bounces twice a stride; a gallop leaves the ground once.
  const bob = !go ? 0 : run ? Math.max(0, Math.sin(a)) * 4 : Math.abs(Math.sin(a)) * 1.6;
  const reach = run && go ? Math.cos(a) * 2 : 0;
  const low = l * 4;
  const hip = [X - lerp(5, 3.5, s) - reach, Y - lerp(6.5, 5, s) + low * 0.3 - bob];
  const chest = [X + lerp(4, 2, s) + reach, Y - lerp(7, 8.5, s) + low * 1.1 - bob];
  const head = [
    X + lerp(8, 4, s) + reach + l * 2,
    Y - lerp(12.5, 15.5, s) + l * 5.5 - bob * (go ? 0.7 : 1) + (lick ? 2 * lick : 0),
  ];
  // Tail: a question mark on the move, a scarf when sitting.
  const w = wag * lerp(2, 1.2, s);
  const up = go || s < 0.5;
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
    const dx = go ? Math.cos(k) * (run ? 4 : 2.6) : 0;
    const lift = go ? Math.max(0, -Math.sin(k)) * (run ? 2 : 2.4) : 0;
    const from = at[1] + 2;
    const to = Y - lift - (run && go ? bob * 0.8 : 0);
    if (to - from < 1 || l > 0.7) return;
    b.r(at[0] + dx * 0.5 - 1, from, 2, Math.max(1, (to - from) / 2), far ? SHADE : FUR);
    b.r(at[0] + dx - 1, (from + to) / 2, back && !go ? 3 : 2, (to - from) / 2 + 1, far ? SHADE : FUR);
  };
  legs([hip[0] + 1, hip[1]], run ? 0.5 : Math.PI, true, true);
  legs([chest[0] + 1, chest[1]], run ? 2.6 : 0, true);
  // One soft shape from hip to chest.
  for (let i = 0; i <= 8; i++) {
    const k = i / 8;
    const r = lerp(lerp(3.4, 5, s), 3.2, k) + l * 0.8 + breath * 0.4;
    b.ell(Math.round(lerp(hip[0], chest[0], k)), Math.round(lerp(hip[1], chest[1], k)), Math.round(r), Math.round(r), FUR);
  }
  b.r(hip[0] - 3, Math.min(Y, hip[1] + lerp(3, 5, s)), lerp(8, 9, s), 1, SHADE);
  b.r(hip[0], hip[1] - 3 - s, 5, 1, LIGHT);
  legs(hip, 0, false, true);
  if (lick > 0.3 && s > 0.8) {
    // The paw goes to the mouth, or the other way round.
    b.line(chest[0] + 1, chest[1] + 2, chest[0] + 5, head[1] + 4, FUR, 2);
    b.r(chest[0] - 1, chest[1] + 2, 2, Y - chest[1] - 1, SHADE);
  } else legs(chest, run ? 3.1 : Math.PI, false);
  // A neck, so the head belongs to somebody.
  b.line(chest[0], chest[1] - 2, head[0] - 1, head[1] + 2, FUR, 4);
  if (l > 0.7) b.r(X + 3, Y - 1, 4, 2, FUR).r(X + 7, Y, 1, 1, SHADE);
  const x = Math.round(head[0]);
  const y = Math.round(head[1]);
  if (look) headFront(b, x, y, { blink, ear });
  else headSide(b, x, y, { blink: blink || l > 0.6 || lick > 0.5, ear });
}
// From the front (or from behind), coming (or going).
function flat(b, back, { sit, loaf, ph, run, wag, blink, ear, breath }) {
  const s = ease(sit);
  const l = ease(loaf);
  const go = ph >= 0;
  const a = go ? (ph / 8) * 6.283 : 0;
  const bob = go ? Math.abs(Math.sin(a)) * (run ? 3 : 1.6) : 0;
  const sway = go ? Math.sin(a) * 1 : 0;
  const mid = Y - lerp(6, 6, s) + l * 2 - bob;
  const head = [Math.round(X + sway), Math.round(Y - lerp(13, 15, s) + l * 4 - bob * 0.7)];
  const tail = () => {
    curve(
      b,
      [
        [X, mid + 1],
        [X + lerp(9, 10, s) + wag, mid + lerp(1, 4, s)],
        [X + lerp(9, 8, s) + wag, lerp(mid - 9, Y - 6, s)],
      ],
      back ? SHADE : FUR,
      2,
    );
  };
  if (!back) tail();
  if (back) face();
  b.ell(X, Math.round(mid), 5 + Math.round(s + breath * 0.4), Math.round(lerp(4, 5, s) - l), FUR);
  b.r(X - 4, Math.min(Y, mid + lerp(4, 6, s)), 8, 1, SHADE);
  for (const [dx, off] of [[-4, 0], [2, Math.PI]]) {
    const lift = go ? Math.max(0, Math.sin(a + off)) * 2.5 : 0;
    if (l < 0.7) b.r(X + dx, mid + 1, 3, Y - mid - lift, back ? FUR : LIGHT);
  }
  if (l < 0.7) b.r(X - 1, mid + 2, 2, Y - mid - 1, SHADE);
  if (back) tail();
  else face();
  function face() {
    if (!back) return headFront(b, ...head, { blink: blink || l > 0.6, ear });
    const [x, y] = head;
    b.r(x - 6, y - 7 + (ear ? 1 : 0), 3, 4, FUR).r(x + 3, y - 7, 3, 4, FUR);
    b.spans(x, y - 4, [8, 11, 12, 12, 12, 11, 8], FUR).r(x - 4, y - 4, 7, 1, LIGHT);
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
  const view = c.turn > 0.05 ? "down" : go && /up|down/.test(c.face) ? c.face : c.view || "side";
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
    look: !go && c.still > 1.4 && c.loaf < 0.2 && c.lick < 0.1 && (t % 8) < 2.6,
    breath: go ? 0 : Math.round((Math.sin(t * (c.loaf > 0.5 ? 1.6 : 2.6)) + 1) / 2),
  };
  const id = `${view}${Object.values(o).join()}`;
  let pair = made.get(id);
  if (!pair) {
    if (made.size > 1600) made.clear();
    const img = sprite(W, H, (b) => (view === "side" ? side(b, o) : flat(b, view === "up", o)));
    made.set(id, (pair = { right: img }));
  }
  return c.dir < 0 && view === "side" ? (pair.left ||= mirror(pair.right)) : pair.right;
}
export const PAWS = H - 1 - Y - 1;
