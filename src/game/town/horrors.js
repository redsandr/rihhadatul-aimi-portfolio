// The bodies of everything that comes at him in the dark. They are drawn bone by
// bone every frame, so a stance can flow into a blow instead of flipping to it.
import { canvas } from "./brush.js";

const W = 220;
const H = 188;
const FX = W / 2;
const FY = 162;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (k) => Math.max(0, Math.min(1, k));
const smooth = (k) => ((k = clamp(k)), k * k * (3 - 2 * k));

// Everything is measured from the feet, facing right.
// `over`: on its back, legs in the air.
const pencil = (g, dir, rim, over = false) => {
  const dot = (x, y, w, color) => {
    const s = rim ? w + 2 : w;
    if (over) y = -15 - y;
    g.fillStyle = rim || color;
    g.fillRect(Math.round(FX + dir * x - s / 2), Math.round(FY + y - s / 2), Math.round(s), Math.round(s));
  };
  const line = (a, b, w, color, end = w) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.8));
    for (let i = 0; i <= n; i++) dot(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(w, end, i / n), color);
  };
  // Two bones and the joint between them. `bend` is which way the joint goes.
  const bone = (a, b, long, bend, w, color, low = color) => {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const n = Math.hypot(dx, dy) || 1;
    const d = Math.min(long * 2 - 0.2, n);
    const out = Math.sqrt(Math.max(0, long * long - (d / 2) ** 2)) * bend;
    const mid = [a[0] + dx / 2 - (dy / n) * out, a[1] + dy / 2 + (dx / n) * out];
    line(a, mid, w, color);
    line(mid, b, w, low, Math.max(2, w - 1));
    return mid;
  };
  return { dot, line, bone, rim: Boolean(rim) };
};
// A face with the inside showing through: no lips, no lids, cheeks gone.
const ROWS = [5, 8, 9.5, 10, 10, 9.5, 9, 8.5, 6.5, 6, 6, 5];
const skull = (p, [x, y], s, { jaw = 0, eye = "#8c2a2c", tip = 0 } = {}) => {
  // Put on crooked: every row a little further over than the last.
  const lean = (i) => (6 - i) * tip * s;
  ROWS.forEach((w, i) => {
    const low = i > 8 ? jaw * 6 * s : 0;
    const at = y + (i - 6) * s + low;
    p.line([x + lean(i) - (w / 2 - 1) * s, at], [x + lean(i) + (w / 2 - 1) * s, at], 2 * s, i > 7 ? "#b3a692" : i < 2 ? "#e4dac6" : "#d3c6b1");
  });
  if (p.rim) return;
  p.line([x - 3.5 * s, y + 1 * s], [x - 1.5 * s, y + 3 * s], 1.6 * s, "#8d7f72", 1);
  // The holes go down further than eyes do, and something has run out of them.
  for (const e of [-0.8, 3]) {
    const ex = x + e * s + tip * 2 * s;
    p.dot(ex, y - 1.5 * s, 3.4 * s, "#1c1218");
    p.line([ex, y], [ex - tip, y + 2.4 * s], 1, "#5a3438");
    if (eye) p.dot(ex + 0.4 * s, y - 1.5 * s, 1 + (s > 1.2), eye);
  }
  p.dot(x + 1.8 * s, y + 1.2 * s, 1, "#5c4a48");
  const gap = 1 + jaw * 6 * s;
  for (let i = 0; i < gap; i++) p.line([x - 2 * s, y + 3 * s + i], [x + 3 * s, y + 3 * s + i], 1, "#1a0c12");
  // Too many, too long, and not in a row.
  for (const [i, q] of [-2, -0.8, 0.4, 1.6, 2.6].entries()) {
    const long = jaw > 0.3 ? 1 + (i % 2) + (s > 1.2) : 0;
    p.line([x + q * s, y + 3 * s], [x + q * s, y + 3 * s + long], 1, "#efe6d2");
    if (jaw > 0.3) p.line([x + q * s + 0.5, y + 3 * s + gap], [x + q * s + 0.5, y + 3 * s + gap - 1 - ((i + 1) % 2)], 1, "#efe6d2");
  }
};
// Paper that keeps coming out, and never says what it was for.
const strip = (p, from, long, time, drift, red) => {
  for (let i = 0; i < long; i++) {
    const u = i / long;
    const x = from[0] + Math.sin(time * 2.2 + i * 0.22 + from[0]) * 3 * u - drift * u * 9;
    p.dot(x, from[1] + i, 3, i % 5 === 3 ? "#9a9184" : "#e3dac7");
    if (red && i % 9 === 4) p.dot(x, from[1] + i, 1, "#a8352a");
  }
};

// ------------------------------------------------------------- small change
// Four arms, no legs, and a face somebody rubbed out.
function crawler(p, o, h, time) {
  const flat = o.flat * 6;
  const curl = o.curl || 0;
  const hip = [-15 + curl * 5, -11 + flat];
  const chest = [9 + o.reach * 5, -13 - o.rear * 20 + flat];
  const feet = [-24, -9, 8, 21];
  feet.forEach((x, i) => {
    const far = i % 2;
    const a = h.stride * 0.16 + i * 2.1;
    const front = i > 1;
    const from = front ? chest : hip;
    const at = [lerp(x + Math.sin(a) * 7, x * 0.35 + Math.sin(time * 19 + i * 2) * 1.6, curl), lerp(-Math.max(0, Math.cos(a)) * 5, 5 - (i % 2) * 4, curl)];
    const up = [chest[0] + 15 + far * 4, chest[1] - 8 + far * 9 + Math.sin(time * 9 + i) * 2 * o.rear];
    const to = front ? [lerp(at[0], up[0], o.rear), lerp(at[1], up[1], o.rear)] : at;
    // The elbows are higher than the back.
    const mid = [lerp(from[0], to[0], 0.62) + (front ? 4 : -4), Math.min(from[1], to[1]) - (14 - o.flat * 7 - o.rear * 8) * (1 - curl)];
    p.line(from, mid, 4, far ? "#2a2029" : "#42333c", 3);
    p.line(mid, to, 3.4, far ? "#5e4c4c" : "#a08a7e", 2);
    // Fingers, one after the other, on whatever it's standing on.
    for (const k of [-1, 0, 1]) {
      const tap = !o.rear && Math.sin(time * 7 + i * 2 - k) > 0.7 ? 1.5 : 0;
      p.line(to, [to[0] + 5 + (front ? 2 : 0) - Math.abs(k) + o.rear * 2, to[1] + k * (1 + o.rear * 3) - tap - o.rear * 2], 1.6, "#d6c7b2", 1);
    }
  });
  p.line(hip, chest, 8, "#33262f", 7);
  for (let i = 0; i < 6; i++) {
    const k = i / 5;
    const [bx, by] = [lerp(hip[0], chest[0], k), lerp(hip[1], chest[1], k) - 4];
    p.dot(bx, by, 2, "#8f7a70");
    p.line([bx, by], [bx - 2, by - 3 - (i % 2) * 2], 1.6, "#b7a48f", 1);
  }
  const head = [chest[0] + 9 + o.rear * 2, chest[1] + 2 - o.rear * 7 + Math.sin(time * 1.7 + h.off) * o.still];
  p.line(chest, head, 4, "#5e4c4c");
  // The further it thinks it is from being seen, the further round it goes.
  skull(p, head, 1.05, { jaw: o.jaw, eye: o.jaw > 0.3 && !curl ? "#d9b06a" : null, tip: o.twist || 0 });
  if (p.rim) return;
  p.line([head[0] - 6, head[1] - 7], [head[0] - 9, head[1] + 7], 3, "#17111a", 1);
  p.line([head[0] - 2, head[1] - 8], [head[0] + 3, head[1] - 6], 2, "#17111a");
  for (let i = 0; i < 5; i++) p.line([head[0] - 5 + i, head[1] - 6], [head[0] - 8 + i * 1.6 + Math.sin(time * 2 + i), head[1] + 4 + (i % 2) * 4], 1.6, "#17111a", 1);
}

// ---------------------------------------------------------------- the clerk
// Too thin, very patient, and it has all evening. The last line of the account
// is one of these that nobody ever stopped adding to.
function clerk(p, now, h, time, { s = 1, arms = 1 } = {}) {
  // It was folded up, and it can be again: legs, then the back, and the head
  // clicks round last of all.
  const u = h.up ?? 1;
  const open = h.d ? 1 - clamp(h.d * 1.35) : u;
  if (open < 0.06) {
    p.line([-13 * s, -1], [13 * s, -1], 2.4, "#e3dac7");
    if (!p.rim) p.line([-9 * s, -1.4], [6 * s, -1.4], 1, "#a8352a");
    return;
  }
  const o = open < 1 ? { ...now, crouch: lerp(52 * s, now.crouch, smooth(open / 0.62)), bend: lerp(-26, now.bend, smooth((open - 0.4) / 0.42)), lift: now.lift * open, tilt: open < 0.86 ? 1.7 : now.tilt, walk: 0 } : now;
  const hip = [-o.bend * 0.2, -38 * s + o.crouch];
  const neck = [o.bend, Math.min(-6, -73 * s + o.crouch * 1.3 + Math.abs(o.bend) * 0.3)];
  const walk = Math.sin(h.stride * 0.09) * 9 * o.walk;
  const leg = (x, c) => {
    p.bone(hip, [x, 0], 20.5 * s, -1, 5 * s, c);
    p.line([x - 1, 0], [x + 5 * s, 0], 3, "#120d14");
  };
  leg(-8 * s - walk - o.wide * 7, "#17121b");
  const side = [neck[0], neck[1] + 5 * s];
  for (let i = 1; i < arms; i++) {
    const sway = Math.sin(time * 1.3 + i * 2) * 5;
    const at = [lerp(side[0] - 16 - i * 7 + sway + o.reach * 34, side[0] + 23 - i * 3, o.cross || 0), lerp(side[1] + 34 - o.reach * 26 - i * 6, side[1] + i * 15, o.cross || 0)];
    p.bone([side[0] - 2, side[1] + 6 * i], at, 22 * s, 1, 3 * s, "#2b212c", "#4a3a40");
    for (const k of [-3, 0, 3]) p.line(at, [at[0] + 6, at[1] + 5 + k], 1.6, "#b8a998", 1);
  }
  // the arm at rest hangs lower than an arm should
  // ... unless both of them are folded over what it calls a chest.
  const cross = o.cross || 0;
  const rest = [lerp(side[0] - 7 + walk * 0.6, side[0] + 21 * s, cross), lerp(side[1] + 41 * s, side[1] - 3 * s, cross)];
  p.bone([side[0] - 3, side[1]], rest, 22 * s, 1, 4 * s, "#1f1822", "#2f2530");
  for (const k of [-2, 0, 2]) p.line(rest, [rest[0] + k * 1.4, rest[1] + 8 * s], 2, "#a39484", 1);
  leg(8 * s + walk + o.wide * 9, "#231b27");
  p.line(hip, neck, 7 * s, "#231b27", 11 * s);
  if (!p.rim) {
    p.line([neck[0] + 2, neck[1] + 2], [hip[0] + 3, hip[1] - 5], 3 * s, "#a49a8e", 2);
    p.line([neck[0] + 3, neck[1] + 4], [neck[0] + 4, neck[1] + 18 * s], 2, "#8c2a2c", 3);
  }
  if (arms > 1) for (let i = 0; i < 6; i++) strip(p, [side[0] - 10 + i * 4, side[1] + 8 + (i % 3) * 7], 20 + ((i * 13) % 22), time, h.drift, true);
  // The other one does the work.
  const far = (30 + o.reach * 14) * s;
  const hand = [
    lerp(side[0] + 8, side[0] + Math.cos(o.arm) * far, o.lift),
    lerp(side[1] + 40 * s, side[1] + Math.sin(o.arm) * far, o.lift),
  ];
  if (cross) hand[0] = lerp(hand[0], side[0] + 17 * s, cross), hand[1] = lerp(hand[1], side[1] + 11 * s, cross);
  p.bone([side[0] + 3, side[1]], hand, 22 * s, o.arm < 0 ? 1 : -1, 4 * s, "#2f2530", "#3b2f3b");
  // Where the hand has just been.
  if (!p.rim) {
    h.hands = [hand, ...(h.hands || [])].slice(0, 7);
    if (h.mode === "sweep")
      h.hands.forEach((q, i) => i && p.line(h.hands[i - 1], q, (5 - i * 0.6) * s, i < 3 ? "#e9d9c0" : "#8d5a50", (4 - i * 0.5) * s));
  }
  const point = lerp(Math.atan2(hand[1] - side[1], hand[0] - side[0]), -1.1, cross);
  for (const k of [-0.5, -0.15, 0.2, 0.5])
{
    // Each finger has one joint more than it needs.
    const mid = [hand[0] + Math.cos(point + k) * 7 * s, hand[1] + Math.sin(point + k) * 7 * s];
    p.line(hand, mid, 2, "#d6c7b2", 1.6);
    p.line(mid, [mid[0] + Math.cos(point + k * 0.2 + o.lift * 0.5) * 8 * s, mid[1] + Math.sin(point + k * 0.2 + o.lift * 0.5) * 8 * s], 1.6, "#efe4cf", 1);
  }
  // The head is put on slightly wrong, and it corrects that now and then.
  const head = [neck[0] + 4 + o.tilt * 5, neck[1] - 9 * s + Math.abs(o.tilt) * 2];
  p.line(neck, head, 3 * s, "#b8a998");
  skull(p, head, s * 1.06, { jaw: o.lift * 0.9, eye: open < 0.9 ? null : o.lift > 0.5 ? "#ff6a4a" : "#b03a34", tip: o.tilt * 0.16 });
  // The same patience, twice more, in smaller writing.
  if (arms > 1 && open > 0.8) skull(p, [neck[0] - 9, neck[1] + 15], 0.62, { eye: "#8c2a2c", tip: -0.2 + Math.sin(time * 0.8) * 0.1, jaw: o.lift * 0.5 }), skull(p, [neck[0] + 1, neck[1] + 27], 0.52, { eye: "#8c2a2c", tip: 0.25, jaw: o.lift * 0.5 });
  if (!p.rim) for (let i = 0; i < 6; i++) p.line([head[0] - (4 - i) * s, head[1] - 6.5 * s], [head[0] - (5.5 - i * 0.8) * s, head[1] - (3 - (i % 2)) * s], 1.6, "#17111a", 1);
  strip(p, [head[0] + 1 * s, head[1] + (5 + o.lift * 4) * s], 17 * s, time, h.drift, true);
}

// ---------------------------------------------------------------- the screen
// It was switched off, and it took that badly.
function screen(p, o, h, time) {
  const hip = [-5, -23 + o.crouch];
  const chest = [1 + o.bend, -43 + o.crouch];
  const step = Math.sin(h.stride * 0.12) * 6;
  for (let i = 0; i < 3; i++) {
    const tail = [-30 - i * 7 + Math.sin(time * 1.4 + i) * 2, -1];
    p.line([chest[0] - 8, chest[1] + 5 + i * 4], [-20 - i * 4, -10 + i * 3], 2, "#1c1820");
    p.line([-20 - i * 4, -10 + i * 3], tail, 2, "#1c1820");
  }
  const heavy = (from, to, c) => {
    p.bone(from, to, 19, 1, 7, c);
    p.dot(to[0], to[1], 11, "#4b4652");
    if (!p.rim) for (const [x, y] of [[-3, -2], [0, -2], [3, -2], [-3, 2], [0, 2], [3, 2]]) p.dot(to[0] + x, to[1] + y, 2, "#a39cab");
  };
  const up = [chest[0] - 13, chest[1] - 34];
  const down = [33, -5];
  const hang = (x, k) => {
    const a = [x, -11 + Math.sin(h.stride * 0.12 + k) * 2];
    const b = [lerp(a[0], up[0] + k * 5, o.raise), lerp(a[1], up[1] + k * 3, o.raise)];
    return [lerp(b[0], down[0] + k * 5, o.slam), lerp(b[1], down[1], o.slam)];
  };
  heavy([chest[0] - 6, chest[1] + 2], hang(-12, -1), "#262129");
  p.bone(hip, [-9 - step, 0], 13, -1, 7, "#1f1a23");
  p.bone(hip, [6 + step, 0], 13, -1, 7, "#2a242e");
  p.line(hip, chest, 17, "#2f2933", 21);
  // Up over its head they're behind the glass. Everywhere else, in front of it.
  const near = () => heavy([chest[0] + 7, chest[1] + 3], hang(15, 1), "#37303c");
  const above = o.raise - o.slam > 0.35;
  if (above) near();
  const [x, y] = [chest[0] + 12 + o.bend * 0.4, chest[1] - 5];
  for (let i = -10; i <= 10; i += 5) p.line([x - 9, y + i * 0.8], [x + 9, y + i * 0.8], 7, "#6f6877");
  if (!p.rim) {
    const off = h.d ? smooth(h.d * 1.8) : 0;
    const glass = off > 0.3 || o.dark > 0.5 ? "#141a1c" : o.raise > 0.4 ? "#c9d8c4" : "#6d9484";
    for (let i = -6; i <= 6; i += 3) p.line([x - 6, y + i], [x + 7, y + i], 3, glass);
    // A piece of it is missing, and what's behind that isn't a machine.
    p.line([x + 9, y - 9], [x + 3, y - 4], 1.4, "#0b0e10", 1);
    p.line([x + 3, y - 4], [x + 6, y - 1], 1, "#0b0e10");
    if (off > 0.3) {
      // Down to one dot. It stays there for a long time.
      const r = Math.max(1, 14 * (1 - off));
      p.line([x - r / 2, y], [x + r / 2, y], off > 0.9 ? 2 : 1.4, h.d > 0.94 ? "#4c5a58" : "#f2fff0");
    } else if (o.dark < 0.5) {
      // Hit it, and for a moment the picture isn't where the picture is.
      const slip = h.hit > 0 ? Math.round(Math.sin(time * 90) * 4) : 0;
      const ink = "#101614";
      if (o.raise > 0.4) {
        // All it has left on it is a mouth.
        p.line([x - 7, y + slip], [x + 8, y + slip], 11, ink);
        for (let i = -6; i <= 7; i += 3) {
          p.line([x + i, y - 5 + slip], [x + i + 0.5, y - 1.5 + slip], 2, "#eef8e8", 1);
          p.line([x + i + 1.5, y + 5 + slip], [x + i + 1.5, y + 2 + slip], 2, "#eef8e8", 1);
        }
      } else {
        const look = Math.sin(time * 0.9 + h.off) * 2;
        // Two eyes that go looking, and what might be a smile.
        p.line([x - 3 + look + slip, y - 5], [x - 3 + look, y + 1], 2.4, ink);
        p.line([x + 4 + look - slip, y - 5], [x + 4 + look, y + 1], 2.4, ink);
        p.line([x - 5, y + 5], [x + 7, y + 4 + Math.sin(time * 0.7)], 1, ink);
      }
      const row = y - 7 + ((time * 9 + h.off * 5) % 14);
      p.line([x - 7, row], [x + 7, row], 1, "#e6f2e0");
    } else p.line([x - 5, y + 5], [x + 2, y - 5], 1, "#4c5a58");
  }
  if (!above) near();
}

// ----------------------------------------------------------------- the ghost
// A long white dress with nobody's feet under it. The hair is where the face
// should be, until it isn't.
function ghost(p, o, h, time) {
  // Hair first, hanging there. The rest comes down out of it.
  const u = h.up ?? 1;
  const down = smooth((u - 0.3) / 0.7);
  const float = -9 - Math.sin(time * 1.6 + h.off) * 3 - (h.d || 0) * 16;
  const neck = [o.bend, -62 + float + o.bow * 7];
  const cloth = ["#6f6a72", "#a8a29c", "#d3ccc0"];
  const head = [neck[0] + 3 + o.tilt * 7, neck[1] - 4 + o.bow * 9 + Math.abs(o.tilt) * 2];
  const strand = (x, to, long, i) =>
    p.line([x, head[1] - 9 + (x - head[0]) ** 2 * 0.11], [to + Math.sin(time * 1.4 + i) * 2 - h.drift * 7, head[1] + long], 2.4, i % 3 ? "#120e14" : "#2f2632", 1);
  // What hangs down behind.
  for (let i = 0; i < 7; i++) strand(head[0] - 7 + i * 2, head[0] - 9 + i * 2.4 - o.open * 5, 36 + ((i * 7) % 15), i);
  // A dress somebody was buried in. It's narrow at the shoulders and torn below.
  if (u > 0.3) {
    const hem = (k, i) => [k * (14 + o.open * 5) - h.drift * 9 + Math.sin(time * 2.3 + i * 0.9) * 3, lerp(neck[1] + 12, float - 2 + ((i * 7) % 11), down)];
    p.line([neck[0], neck[1] + 6], [neck[0], neck[1] + 7], 12, cloth[1]);
    for (let i = 0; i < 11; i++) {
      const k = (i - 5) / 5;
      const at = hem(k, i);
      const hip = [neck[0] + k * 6 + (at[0] - neck[0] - k * 6) * 0.3, lerp(neck[1] + 8, at[1], 0.5)];
      p.line([neck[0] + k * 4, neck[1] + 7], hip, 4.4, cloth[i % 4 ? (k < -0.3 ? 0 : 1) : 2]);
      p.line(hip, at, 4, cloth[i % 3 ? (k < -0.3 ? 0 : 1) : 2], 1.6);
    }
  }
  if (u > 0.6) for (const s of [-1, 1]) {
    // One arm goes over the head and one comes from below, so there's no way out.
    const at = [
      lerp(neck[0] + s * (h.d ? 2 : 7), neck[0] + 27 - s * 3, o.open),
      lerp(neck[1] + (h.d ? 22 : 38), neck[1] + 9 + s * 12, o.open),
    ];
    const mid = p.bone([neck[0] + s * 5, neck[1] + 9], at, 20, o.open > 0.5 ? s * 0.7 : s * -0.8, 4, cloth[s > 0 ? 2 : 1], cloth[1]);
    for (let i = 0; i < 12; i++) p.dot(lerp(mid[0], at[0], i / 12), lerp(mid[1], at[1], i / 12) + i * 0.7, 2.6, cloth[0]);
    for (const k of [-3, -1, 1, 3]) {
      const joint = [at[0] + (h.d ? 1 : 3) + o.open * 5, at[1] + (h.d ? 2 : 1) + k * (0.8 + o.open)];
      p.line(at, joint, 1.6, "#d8d0c0", 1.4);
      p.line(joint, [joint[0] + 3 + o.open * 4, joint[1] + 2 + k * 0.4], 1.4, "#efe8d8", 1);
    }
  }
  // Round the head, and then what's in front of it.
  p.line([head[0] - 1, head[1] - 9], [head[0] + 2, head[1] - 9], 6, "#120e14");
  p.line([head[0] - 2, head[1] - 5], [head[0] + 3, head[1] - 5], 10, "#120e14");
  p.line([head[0] - 2, head[1] - 2], [head[0] + 2, head[1] + 3], 12, "#120e14", 9);
  if (!p.rim && o.face > 0.25) {
    // A long white face, with nothing left in the eyes.
    const wide = 4 + o.face * 4;
    const long = 7 + o.face * 15;
    for (let y = -6; y < long; y++) {
      const w = wide * Math.min(1, (y + 9) / 5) * (y > long - 6 ? (long - y + 2) / 8 : 1);
      p.line([head[0] + 2 - w / 2, head[1] + y], [head[0] + 2 + w / 2, head[1] + y], 1.4, y < -3 ? "#b9b1a6" : "#e6dfd2");
    }
    for (const x of [0, 5]) {
      p.dot(head[0] + x - 0.5, head[1] - 2, 3.4, "#0b080c");
      // Whoever was crying has been doing it for years.
      p.line([head[0] + x - 0.5, head[1]], [head[0] + x + (x ? 0.5 : -1.5), head[1] + 4 + o.face * 7], 1, "#4a3a44");
    }
    // It opens further down than there is any face for.
    const open = o.face * 14;
    for (let y = 0; y < open; y++) {
      const w = Math.sin(((y + 1) / (open + 1)) * Math.PI) * 4.4;
      p.line([head[0] + 2 - w / 2, head[1] + 4 + y], [head[0] + 2 + w / 2, head[1] + 4 + y], 1.4, "#0b080c");
    }
  }
  // Parted by nothing, until it wants him to see.
  for (let i = 0; i < 9; i++) {
    const x = head[0] - 6 + i * 1.7;
    const out = i > 4 ? o.face * 5 : -o.face * 4;
    strand(x + out * 0.9 * (Math.abs(i - 4) < 3 ? 1 : 0.4), x + out * 1.6, 30 + ((i * 11) % 13), i);
  }
}
// ------------------------------------------------------------------ the hands
// They don't want anything. They just don't let go.
function hands(p, o, h, time) {
  for (let i = 0; i < 7; i++) {
    const x = -24 + i * 8;
    // One finger, one hand, and then all of them. They go the same way, and the
    // last one waves.
    const here = h.d ? clamp((1 - h.d) * 5 - ((i * 3) % 7) * 0.6) : clamp(o.tall * 2.4 - ((i * 3) % 7) * 0.2);
    if (here < 0.04) continue;
    const tall = (20 + ((i * 17) % 19)) * here;
    const last = h.d && i === 0 ? Math.sin(time * 11) * 7 : 0;
    const sway = Math.sin(time * (2 + o.shut * 5) + i * 1.9 + h.off) * (5 - o.shut * 3) + (h.hit > 0 ? Math.sin(time * 70 + i) * 3 : 0) + last;
    const wrist = [x + sway - x * 0.55 * o.shut, -tall];
    p.bone([x, 2], wrist, Math.max(4, tall * 0.56), i % 2 ? 1 : -1, 4, i % 2 ? "#7a6a66" : "#a8968a");
    for (let k = -2; k <= 2; k++) {
      const a = -1.57 + k * (0.5 - o.shut * 0.22) + sway * 0.03;
      const mid = [wrist[0] + Math.cos(a) * 6, wrist[1] + Math.sin(a) * 6];
      p.line(wrist, mid, 2.4, "#c9b8a4");
      // The little finger closes first.
      const shut = clamp(o.shut * 2 - (k + 2) * 0.22);
      const tip = [mid[0] + Math.cos(a) * (6 - shut * 5) - k * shut * 2, mid[1] + Math.sin(a) * 6 * (1 - shut * 1.7)];
      p.line(mid, tip, 1.6, "#d8ccb8", 1);
      p.dot(...tip, 1, "#3a2028");
    }
  }
}

// ---------------------------------------------------------------- the hounds
// Cold in the shape of a dog. The ribs are the part it remembered best.
function hound(p, o, h, time, { s = 1, lean = false, crown = false } = {}) {
  const c = ["#1d2438", "#34436a", "#6d90ba", "#dff1ff"];
  // Out of the dark, the eyes are first.
  if (h.come && h.up < 0.32) {
    if (!p.rim) for (const x of [20, 25]) p.dot(x * s, -27 * s, 2, lean ? "#ff8a6a" : c[3]);
    return;
  }
  const [st, low] = [o.stretch, o.low * 7 * s];
  const hip = [(-13 - st * 6) * s, -18 * s + low * 0.4 + o.sit * 7 * s];
  const chest = [(10 + st * 7) * s, -20 * s + low - o.rear * 9 * s];
  // Over on its side, legs straight out. The big one goes down on his knees.
  const flat = h.d && !crown ? smooth(h.d * 3.2) : 0;
  if (flat) hip[1] = lerp(hip[1], -5 * s, flat), chest[1] = lerp(chest[1], -6 * s, flat);
  const reach = st < 0 ? st * 0.35 : st;
  [[hip, -15, 1, 0], [chest, 12, -1, 1], [hip, -11, 1, 2.9], [chest, 8, -1, 3.8]].forEach(([from, x, bend, off], i) => {
    const a = h.stride * 0.13 + off;
    const run = o.run;
    const to = [
      (x + (i % 2 ? reach * 15 : -reach * 13)) * s + Math.sin(a) * 9 * run * s,
      -Math.max(0, Math.cos(a)) * 7 * run * s - st * 6 * s - (i % 2 ? o.rear * 12 * s : 0),
    ];
    if (flat) to[0] = lerp(to[0], from[0] + (12 - i * 2) * s, flat), to[1] = lerp(to[1], i < 2 ? -7 * s : -1, flat);
    if (flat > 0.5 && i < 2) return;
    p.bone(from, to, 10.5 * s, bend, (lean ? 2.4 : 4) * s, i < 2 ? c[0] : c[1], i < 2 ? c[0] : c[2]);
    p.dot(to[0] + 1, to[1], 3 * s, c[2]);
    for (const n of [1, 3]) p.line([to[0] + n * s, to[1]], [to[0] + (n + 2.4) * s, to[1] + 1], 1, c[3]);
  });
  p.line(hip, chest, (lean ? 6 : 9) * s, c[1], (lean ? 8 : 12) * s);
  const wag = Math.sin(time * 5 + h.off) * 3;
  p.line(hip, [hip[0] - 12 * s, hip[1] - (4 - o.low * 9) * s + wag], 3 * s, c[2], 1);
  const neck = [chest[0] + (8 + flat * 2) * s, Math.min(-4 * s, chest[1] - (7 - o.low * 11) * s)];
  const nose = [neck[0] + 12 * s, neck[1] + (3 + o.low * 2) * s];
  p.line(chest, neck, 7 * s, c[1], 6 * s);
  const jaw = [neck[0] + 9 * s, neck[1] + (5 + o.jaw * 8) * s];
  p.line([neck[0] + 1, neck[1] + 3 * s], jaw, 3 * s, lean ? "#b8c6d6" : c[1], 2);
  // Dog as far as the eyes. After that it's what was under the dog.
  p.dot(...neck, 9 * s, lean ? "#cfdbe6" : c[1]);
  p.line(neck, nose, 6 * s, lean ? "#cfdbe6" : c[2], 3 * s);
  p.line([neck[0] + 5 * s, neck[1] - 1 * s], [nose[0], nose[1] - 1], 2.4 * s, "#d3dfec", 2);
  for (const x of [-3, 1]) p.line([neck[0] + x * s, neck[1] - 4 * s], [neck[0] + (x - 3 - o.low * 3) * s, neck[1] - (10 - o.low * 4) * s], 3 * s, c[2], 1);
  if (p.rim) return;
  for (let i = 0; i < 4 + lean; i++) {
    const k = 0.24 + i * 0.17;
    const [rx, ry] = [lerp(hip[0], chest[0], k), lerp(hip[1], chest[1], k)];
    p.line([rx, ry - 2 * s], [rx - 1.5 * s, ry + 4 * s], 1.4, lean ? "#9fb8d0" : "#7fa2c9");
    p.line([rx + 1.6, ry - 1 * s], [rx, ry + 4 * s], 1, "#0f1524");
  }
  // The breath inside it.
  p.line([nose[0] - 9 * s, nose[1] + 3 * s], [nose[0] - 1, nose[1] + 2 * s], 1 + o.jaw * 3, "#0b0d16");
  if (o.jaw > 0.1)
    for (const [i, x] of [-8, -6, -4, -2, 0].entries()) {
      const long = (1 + o.jaw * (i % 2 ? 2 : 4)) * s;
      p.line([nose[0] + x * s, nose[1] + 1.5 * s], [nose[0] + (x - 0.4) * s, nose[1] + 1.5 * s + long], 1.6, c[3], 1);
      if (o.jaw > 0.4 && i < 4) p.line([lerp(neck[0] + 4 * s, jaw[0], i / 3), lerp(neck[1] + 4 * s, jaw[1], i / 3) - 1], [lerp(neck[0] + 4 * s, jaw[0], i / 3), lerp(neck[1] + 4 * s, jaw[1], i / 3) - 3 * s], 1, c[3]);
    }
  // The eye is where the light is, and it leaves some of it behind.
  if (!lean && !h.d) p.line([neck[0] + 3 * s, neck[1] - 1], [neck[0] + (3 - Math.min(9, Math.abs(h.drift || 0) * 6)) * s, neck[1] - 2], 1.4 * s, "#8fc4ff", 1);
  p.dot(neck[0] + 3 * s, neck[1] - 1, (lean ? 3 : 2) * s, lean ? "#0b0d16" : h.d ? c[1] : c[3]);
  if (lean) p.dot(neck[0] + 3 * s, neck[1] - 1, 1, "#ff8a6a");
  for (let i = 0; i < 6; i++) {
    const k = i / 5;
    const at = [lerp(hip[0], chest[0], k), lerp(hip[1], chest[1], k) - 4 * s];
    // Up on end, all of them, and leaning the way he's coming from.
    const up = o.bristle || 0;
    p.line(at, [at[0] - (3 + o.low * 2 - up * 9) * s, at[1] - (5 + (i % 2) * 4 + Math.max(0, o.low) * 3 + (crown ? 3 : 0) + up * 6) * s], 2 + up, i % 2 ? c[3] : "#a9cdee", 1);
  }
  if (crown)
{
    // It falls before he does.
    const drop = h.d ? smooth(h.d * 1.7) : 0;
    const shield = o.bristle || 0;
    const [cx, cy] = [neck[0] + drop * 13 + shield * 7, lerp(neck[1], -2, drop)];
    if (h.d < 0.62 || !h.d) for (const [x, y] of [[-13, -15], [-8, -21], [-2, -25], [5, -22], [9, -15]]) p.line([cx - 1 + x * 0.3, cy - 4 * s * (1 - drop)], [cx + lerp(x, -y * 0.9, shield) + drop * 6, cy + lerp(y, x * 0.9 - 4, shield) * (1 - drop * 0.5)], 3 + shield, "#a9c8e4", 1), !shield && p.dot(cx + x * 0.7, cy + y * 0.6 * (1 - drop * 0.4), 1, "#f2fbff");
    // Somebody tried, once.
    p.line([neck[0] + 1, neck[1] - 5 * s], [neck[0] + 7 * s, neck[1] + 1], 1, "#8a4a58");
  }
}

// ------------------------------------------------------------------ the rider
// Old iron with a job to do. It isn't angry. It's late.
const IRON = ["#14161f", "#262b3b", "#3f4a62", "#6d7f9c"];
function rider(p, o, h, time) {
  const c = IRON;
  const kneel = o.kneel || 0;
  const hip = [-o.bend * 0.25, -44 + o.crouch + kneel * 24];
  const neck = [o.bend, -75 + o.crouch * 1.15 + Math.abs(o.bend) * 0.25 + kneel * 25];
  const walk = Math.sin(h.stride * 0.075) * 11 * o.walk;
  // What was a cloak once. It hears about everything last.
  for (let i = 0; i < 9; i++) {
    const k = i / 8;
    const from = [neck[0] - 11 + k * 13, neck[1] + 5];
    const wave = Math.sin(time * 2.1 + i * 0.8) * (2 + Math.abs(h.drift) * 2);
    const to = [hip[0] - 21 + k * 19 - h.drift * 15 + wave, Math.min(-1, -4 - ((i * 7) % 11) - Math.abs(h.drift) * 7)];
    p.line(from, to, 5, i % 3 ? c[0] : "#1b1f2c", 2);
  }
  const leg = (x, on, color, light) => {
    const lift = Math.max(0, on) * 5 * o.walk;
    const at = [x, -lift];
    const knee = p.bone(hip, kneel > 0.3 && x < 0 ? [-20 * kneel + x * (1 - kneel), -1] : at, 23.5, -1, 8, color, c[1]);
    if (!p.rim) p.dot(...knee, 6, light), p.line([knee[0] + 1, knee[1] + 3], [at[0] + 2, at[1] - 4], 2, light, 1);
    p.line([at[0] - 3, at[1] - 1], [at[0] + 7, at[1] - 1], 4, c[2]);
  };
  leg(-7 - walk - o.wide * 11, -Math.cos(h.stride * 0.075), c[0], c[1]);
  // The other hand. When things go badly it looks for a bag that isn't there.
  const side = [neck[0] - 1, neck[1] + 8];
  const free = [lerp(side[0] - 13 + walk * 0.5, hip[0] + 8, o.feel || 0), lerp(side[1] + 33, hip[1] - 3, o.feel || 0)];
  p.bone([side[0] - 7, side[1]], free, 18.5, 1, 6, c[0], c[1]);
  p.dot(...free, 7, c[2]);
  for (const k of [-2, 0, 2]) p.line(free, [free[0] + 2 + k, free[1] + 6], 1.6, c[3], 1);
  leg(8 + walk + o.wide * 13, Math.cos(h.stride * 0.075), c[1], c[3]);
  // Plate over nothing.
  p.line(hip, [neck[0], neck[1] + 8], 17, c[1], 23);
  if (!p.rim) {
    for (let i = 0; i < 4; i++) {
      const k = 0.2 + i * 0.22;
      const [x, y] = [lerp(hip[0], neck[0], k), lerp(hip[1], neck[1] + 8, k)];
      p.line([x - 6 - i, y], [x + 8 + i * 0.6, y - 1], 1, c[2]);
    }
    p.line([neck[0] + 8, neck[1] + 10], [hip[0] + 7, hip[1] - 2], 2, c[3], 1);
    // The strap of something.
    p.line([neck[0] - 7, neck[1] + 6], [hip[0] + 7, hip[1] - 3], 2, "#5a4a3a");
  }
  // Hurt, and what comes out is cold.
  p.dot(neck[0] - 11, neck[1] + 7, 12, c[2]), p.dot(neck[0] + 10, neck[1] + 7, 12, c[2]);
  if (!p.rim) {
    p.line([neck[0] + 6, neck[1] + 2], [neck[0] + 14, neck[1] + 3], 2, c[3]);
    for (const x of [-15, -11, 9, 14]) p.line([neck[0] + x, neck[1] + 12], [neck[0] + x, neck[1] + 16 + (Math.abs(x) % 4)], 2, "#dff1ff", 1);
  }
  // The helmet, and the antlers that grew out of it.
  const head = [neck[0] + 3 + o.nod * 6 + o.tilt * 4, neck[1] - 6 + o.nod * 7];
  for (const s of [-1, 1]) {
    const root = [head[0] + s * 5, head[1] - 8];
    const one = [root[0] + s * 9 - o.nod * 3 * s, root[1] - 9 + o.nod * 4];
    const two = [one[0] + s * 4, one[1] - 13 + o.nod * 6];
    p.line(root, one, 3, "#8d8678", 2.4), p.line(one, two, 2.4, "#8d8678", 1);
    p.line([one[0] - s * 3, one[1] + 3], [one[0] - s * 2, one[1] - 9], 2, "#a59d8c", 1);
    p.line(one, [one[0] + s * 10, one[1] - 4], 2, "#a59d8c", 1);
    p.line([one[0] + s * 2, one[1] - 6], [one[0] + s * 9, one[1] - 12], 1.6, "#a59d8c", 1);
  }
  p.line([head[0] - 1, head[1] - 7], [head[0] - 1, head[1] + 8], 14, c[2], 12);
  p.dot(head[0], head[1] - 8, 11, c[2]);
  if (!p.rim) {
    p.line([head[0] - 7, head[1] - 9], [head[0] - 7, head[1] + 8], 2, c[1]);
    p.line([head[0] + 1, head[1] - 12], [head[0] + 2, head[1] + 9], 1.6, c[3]);
    p.line([head[0] - 4, head[1] - 2], [head[0] + 7, head[1] - 2], 4, "#0b0c12");
    const lit = o.dim ? "#4d6272" : "#bfe6ff";
    for (const x of [-1.5, 5]) p.dot(head[0] + x, head[1] - 2, 2, lit), !o.dim && p.line([head[0] + x, head[1] - 2], [head[0] + x - 3 - Math.abs(h.drift) * 6, head[1] - 3], 1, "#7fb6e6");
    for (let i = 0; i < 3; i++) p.line([head[0] + i * 3, head[1] + 4], [head[0] + i * 3, head[1] + 7], 1, "#0b0c12");
    // Iron doesn't breathe. This does.
    if (o.steam)
      for (let i = 0; i < 6; i++) {
        const age = (time * 0.7 + i / 6) % 1;
        p.dot(head[0] + 9 + age * 13, head[1] + 4 - age * 9 + Math.sin(i * 3 + age * 6) * 2, 1 + (1 - age) * 3 * o.steam, age < 0.5 ? "#dff1ff" : "#8fb4d8");
      }
  }
  if (o.empty) {
    p.bone([neck[0] + 8, neck[1] + 8], [neck[0] + 12, Math.min(-4, neck[1] + 38)], 18.5, -1, 6, c[1], c[2]);
    return void p.dot(neck[0] + 12, Math.min(-4, neck[1] + 38), 7, c[3]);
  }
  // The sword is never carried. It's dragged, and it's leaned on, and it falls.
  const hand = [neck[0] + o.hx, neck[1] + o.hy];
  const [cx, cy] = [Math.cos(o.blade), Math.sin(o.blade)];
  const tip = [hand[0] + cx * 52, Math.min(-0.5, hand[1] + cy * 52)];
  if (!p.rim) {
    h.edge = [tip, ...(h.edge || [])].slice(0, 6);
    if (o.fast) h.edge.forEach((q, i) => i && p.line(h.edge[i - 1], q, 5 - i * 0.7, i < 3 ? "#dff1ff" : "#7fa2c9", 4 - i * 0.6));
  }
  p.line([hand[0] - cx * 8, hand[1] - cy * 8], hand, 3, "#4a3a34");
  p.line(hand, tip, 5, "#aebfd0", 3);
  if (!p.rim) {
    p.line([hand[0] - cy * 1.4, hand[1] - cx * 1.4], [tip[0], tip[1] - 1], 1.4, "#f0f9ff", 1);
    for (let i = 1; i < 5; i++) p.dot(lerp(hand[0], tip[0], i / 5) + cy * 2, lerp(hand[1], tip[1], i / 5) + 2, 1, "#5c7391");
  }
  p.line([hand[0] - cy * 6, hand[1] + cx * 6], [hand[0] + cy * 6, hand[1] - cx * 6], 3, "#6b5a44");
  p.bone([neck[0] + 8, neck[1] + 8], hand, 18.5, o.hy < 0 ? 1 : -1, 7, c[1], c[2]);
  p.dot(...hand, 7, c[3]);
}
const UP = { crouch: 0, bend: 0, nod: 0, tilt: 0, walk: 0, wide: 0.2, hx: -17, hy: 41, blade: 2.45, feel: 0, steam: 0, kneel: 0 };
export const RIDER = {
  stalk: { ...UP, bend: 3, walk: 1, rate: 7 },
  wind: { ...UP, crouch: 9, bend: -11, wide: 1.1, hx: -25, hy: 27, blade: 2.62, nod: 0.4, steam: 0.7, rate: 9 },
  dash: { ...UP, crouch: 13, bend: 27, wide: 1.7, hx: 23, hy: 14, blade: 0.12, nod: 0.3, fast: 1, rate: 24 },
  raise: { ...UP, crouch: -3, bend: -9, wide: 0.9, hx: 4, hy: -26, blade: -1.95, tilt: -0.6, rate: 8 },
  frost: { ...UP, crouch: -2, bend: -3, wide: 0.7, hx: 17, hy: 3, blade: 1.55, tilt: -0.9, steam: 1, rate: 8 },
  // Whatever it was, it cost him something.
  // Straight up in front of him, and nothing gets past it.
  ward: { ...UP, crouch: 6, bend: -3, wide: 0.9, hx: 19, hy: 21, blade: -1.5, nod: 0.3, rate: 19 },
  rest: { ...UP, crouch: 11, bend: 17, wide: 1, hx: 15, hy: 25, blade: 1.2, nod: 1, steam: 1, rate: 15 },
  pin: { ...UP, crouch: 9, bend: 20, wide: 1.3, hx: 18, hy: 13, blade: 0.55, nod: 0.6, steam: 0.6, rate: 13 },
  reel: { ...UP, crouch: 13, bend: -7, wide: 1.2, hx: -13, hy: 38, blade: 2.2, nod: 0.7, feel: 1, steam: 1, dim: 1, rate: 10 },
  // On his knees his head hangs, and his hand is empty.
  knees: { ...UP, bend: 9, kneel: 1, nod: 1.2, feel: 1, steam: 0.7, dim: 1, empty: 1, rate: 7 },
};
RIDER.stagger = { ...RIDER.reel, kneel: 0.5, bend: 13, rate: 7 };

// ------------------------------------------------------------------ all of it
// Coming apart, in crumbs and from the top. Drawn once, for every amount of it.
const CRUMBS = [];
const crumbs = (k) => {
  const n = Math.min(15, Math.floor(clamp(k) * 16));
  if (CRUMBS[n]) return CRUMBS[n];
  const c = canvas(W, H);
  const g = c.getContext("2d");
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
      const noise = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      if (noise * 0.62 + (y / FY) * 0.38 < (n / 15) * 1.02) g.fillRect(x, y, 2, 2);
    }
  return (CRUMBS[n] = c);
};
const erode = (g, k) => {
  if (k <= 0) return;
  g.globalCompositeOperation = "destination-out";
  g.drawImage(crumbs(k), 0, 0);
  g.globalCompositeOperation = "source-over";
};
// How it ends for each of them: what it does, and how long that takes.
export const ENDS = {
  crawler: [1.2, { flat: 0, rear: 0, jaw: 0.9, reach: 0, still: 0, curl: 1, twist: 0.5, rate: 15 }],
  clerk: [1.5, { crouch: 0, bend: -4, arm: 0.9, lift: 0, reach: 0, tilt: 1.4, walk: 0, wide: 0, rate: 12 }],
  screen: [2.4, { crouch: 13, bend: 15, raise: 0, slam: 0.5, dark: 0, rate: 9 }],
  ghost: [2, { bend: 2, bow: 1, open: 0, tilt: 0, face: 0, rate: 5 }],
  hands: [1.3, { tall: 1, shut: 0, rate: 10 }],
  difference: [0, {}],
  hound: [1.3, { stretch: -0.2, low: 1, sit: 1, rear: 0, jaw: 0.6, run: 0, rate: 12 }],
  runner: [1.1, { stretch: 0.3, low: 1.1, sit: 1.2, rear: 0, jaw: 0.8, run: 0, rate: 14 }],
  alpha: [2.3, { stretch: 0, low: 1.2, sit: 0.1, rear: 0, jaw: 0.3, run: 0, rate: 7 }],
};
const BODY = {
  crawler: [crawler, "#74303a"],
  clerk: [clerk, "#74303a"],
  screen: [screen, "#74303a"],
  difference: [(p, o, h, time) => clerk(p, o, h, time, { s: 1.4, arms: 3 }), "#9a3a3c"],
  ghost: [ghost, "#2a2230"],
  hands: [hands, "#74303a"],
  hound: [hound, "#0c101c"],
  runner: [(p, o, h, time) => hound(p, o, h, time, { s: 0.86, lean: true }), "#0c101c"],
  alpha: [(p, o, h, time) => hound(p, o, h, time, { s: 1.5, crown: true }), "#0c101c"],
  rider: [rider, "#090b12"],
};
// How deep in the ground each of them starts. The rest have their own way in.
const DEEP = { crawler: 46 };
// `want` is the stance it is on its way to. It gets there at its own speed.
export function body(h, want, time, { white = 0, up = 1, lean = 0 } = {}) {
  const dt = Math.min(0.05, Math.max(0, time - (h.seenAt ?? time)));
  h.seenAt = time;
  h.pose ||= { ...want };
  h.pull ||= {};
  // Everything is on a spring: it overshoots a little and swings back, and the
  // heavier it is the longer that takes.
  const rate = want.rate || 13;
  for (let left = dt; left > 0; left -= 0.012) {
    const s = Math.min(0.012, left);
    for (const id in want) {
      if (id === "rate") continue;
      h.pose[id] ??= want[id];
      h.pull[id] = (h.pull[id] || 0) + ((want[id] - h.pose[id]) * rate * rate - (h.pull[id] || 0) * rate * 1.15) * s;
      h.pose[id] += h.pull[id] * s;
    }
  }
  // Hair, cloth and paper only hear about a movement afterwards.
  const speed = dt ? Math.max(-2.4, Math.min(2.4, ((h.x - (h.wasX ?? h.x)) / dt / 110) * h.dir)) : 0;
  h.wasX = h.x;
  h.drift = lerp(h.drift || 0, speed + lean * 0.5, 1 - Math.exp(-dt * 5));
  h.sheet ||= canvas(W, H);
  const g = h.sheet.getContext("2d");
  g.clearRect(0, 0, W, H);
  g.save();
  // Whatever is still in the ground isn't drawn.
  g.beginPath();
  g.rect(0, 0, W, FY + 3);
  g.clip();
  g.translate(0, Math.round((1 - up) * (DEEP[h.kind] || 0)));
  const [draw, rim] = BODY[h.kind];
  const { d = 0 } = h;
  const pose = { ...h.pose, dim: want.dim, fast: want.fast, empty: want.empty };
  const over = h.kind === "crawler" && d > 0.14;
  if (up > 0.02 || !/clerk|difference/.test(h.kind)) {
    draw(pencil(g, h.dir, rim, over), pose, h, time);
    draw(pencil(g, h.dir, null, over), pose, h, time);
  }
  // Only a line of light in the dark, and then a picture, and then what it's on.
  if (h.kind === "screen" && up < 1) {
    erode(g, 1 - smooth((up - 0.4) / 0.6));
    const wide = 3 + 15 * smooth(up / 0.3);
    const tall = 1 + 11 * smooth((up - 0.3) / 0.3);
    g.fillStyle = "#c9d8c4";
    g.fillRect(Math.round(FX + h.dir * 13 - wide / 2), Math.round(FY - 48 - tall / 2), Math.round(wide), Math.round(tall));
  }
  // The big one and the folded ones have their own end. The rest crumble.
  if (d) erode(g, h.kind === "clerk" ? (d - 0.88) / 0.12 : h.kind === "hands" ? 0 : (d - 0.52) / 0.46);
  g.restore();
  if (white > 0) {
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = white;
    g.fillStyle = "#fff6e6";
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }
  return { img: h.sheet, y: h.y + H - FY - 1 };
}
