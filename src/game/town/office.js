// The guard's room at night and the four rooms on its cameras. Everything that
// never moves is painted once; `watch` adds what lives: the fan, steam, doors
// that slide, dust in the lamplight and whoever is standing in the doorway.
import { Brush, RAMP, random } from "./brush.js";
import { brokoli, komala, talion } from "./props.js";

export const VIEW = [480, 270];
const [W, H] = VIEW;
const FLOOR = 184;
const DOOR = { left: 74, right: 406 };
const HALF = 40;
const TOP = 58;
const lerp = (a, b, k) => a + (b - a) * k;

// Light laid on in flat steps, so it stays pixel art.
function pool(g, x, y, rx, ry, color, strength, steps = 7) {
  g.save();
  g.fillStyle = color;
  g.globalAlpha = strength / steps;
  for (let i = steps; i > 0; i--) {
    const [a, b] = [(rx * i) / steps, (ry * i) / steps];
    for (let dy = -Math.floor(b); dy <= b; dy += 2) {
      const w = Math.round((a * Math.sqrt(Math.max(0, 1 - (dy / b) ** 2))) / 2) * 2;
      g.fillRect(Math.round(x - w), Math.round(y + dy), w * 2, 2);
    }
  }
  g.restore();
}
function frameOn(b, x, y, w, h, paint) {
  b.r(x - 4, y - 4, w + 8, h + 8, "#3b2a26")
    .r(x - 3, y - 3, w + 6, h + 6, "#8a6a3f")
    .r(x - 3, y - 3, w + 6, 1, "#c4a05a")
    .r(x - 1, y - 1, w + 2, h + 2, "#241a20")
    .r(x, y, w, h, paint[0]);
  b.r(x, y + h * 0.62, w, h * 0.38, paint[1]);
  b.ell(x + w * 0.66, y + h * 0.34, Math.max(2, Math.floor(h * 0.13)), Math.max(2, Math.floor(h * 0.13)), paint[2]);
  b.line(x + 2, y + h * 0.66, x + w * 0.4, y + h * 0.42, paint[3], 2).line(x + w * 0.4, y + h * 0.42, x + w * 0.7, y + h * 0.7, paint[3], 2);
}
const PAINTS = [
  ["#33436b", "#1f2a44", "#e7d8b8", "#4f6a62"],
  ["#6b3f3a", "#3b2430", "#e8a15b", "#8a4a3c"],
  ["#2f5550", "#1c3436", "#b9d0a8", "#4f7a62"],
  ["#4a3a63", "#2a2140", "#d9b0c8", "#6b4f80"],
];
// Speckle and grain over whatever is there already.
function wear(b, x, y, w, h, seed, n) {
  const rnd = random(seed);
  for (let i = 0; i < n; i++)
    b.r(x + rnd() * w, y + rnd() * h, 1 + Math.floor(rnd() * 4), 1, rnd() > 0.5 ? "#0f0b1430" : "#fff0d214");
}
function crt(b, x, y, w, h, glass) {
  b.r(x, y, w, h, "#17131c").r(x + 1, y + 1, w - 2, h - 2, "#4a4654").r(x + 1, y + 1, w - 2, 1, "#77727f");
  b.r(x + 3, y + 3, w - 6, h - 9, "#17131c").r(x + 4, y + 4, w - 8, h - 11, glass);
  b.r(x + w - 9, y + h - 4, 2, 2, "#6fae7a").r(x + 4, y + h - 4, 8, 1, "#2e2a36");
  b.r(x + w / 2 - 6, y + h, 12, 3, "#2e2a36");
}

function room() {
  const b = new Brush(W, H);
  const { g } = b;
  const rnd = random(11);
  // Wall: old green plaster over a wooden wainscot.
  b.r(0, 0, W, FLOOR, "#33373f");
  for (let x = 0; x < W; x += 24) b.r(x, 14, 12, 118, "#363b43");
  for (let i = 0; i < 26; i++) b.r(rnd() * W, 20 + rnd() * 100, 3 + rnd() * 9, 1, "#2b2f37");
  b.r(0, 0, W, 14, "#1c1923").r(0, 14, W, 2, "#4a4a50");
  b.r(0, 128, W, 3, "#8a5f45").r(0, 131, W, 1, "#2b2029").r(0, 132, W, FLOOR - 132, "#573b37");
  for (let x = 4; x < W; x += 30) b.r(x, 138, 22, 36, "#4a312f").r(x, 138, 22, 1, "#33232a").r(x, 173, 22, 1, "#785044").r(x + 21, 138, 1, 36, "#694740");
  b.r(0, FLOOR - 5, W, 5, "#3b2a2b").r(0, FLOOR - 5, W, 1, "#785044");
  // A pipe and its brackets, and a cable that somebody stapled up.
  b.r(0, 22, W, 5, "#5c5560").r(0, 22, W, 1, "#8b8590").r(0, 26, W, 1, "#2b2734");
  for (const x of [18, 128, 238, 348, 458]) b.r(x, 20, 5, 9, "#3d3946").r(x, 20, 5, 1, "#77727f");
  for (let x = 124; x < 356; x++) b.r(x, 34 + Math.round(Math.sin(((x - 124) % 58) / 58 * Math.PI) * 4), 1, 1, "#17131c");
  // Floor: worn checks that shrink towards the wall.
  b.r(0, FLOOR, W, H - FLOOR, "#3a3038");
  let y = FLOOR;
  for (let row = 0; y < H; row++) {
    const deep = 6 + row * 4;
    const wide = 30 + row * 9;
    for (let i = -10; i < 10; i++)
      if ((i + row) % 2 === 0) b.r(W / 2 + i * wide, y, wide, deep, "#4b3d42");
    b.r(0, y, W, 1, "#2b232b");
    y += deep;
  }
  wear(b, 0, 14, W, H - 14, 5, 1700);

  // Two doorways, each with a corridor behind it.
  for (const side of ["left", "right"]) {
    const cx = DOOR[side];
    const [x0, x1] = [cx - HALF, cx + HALF];
    b.r(x0 - 8, TOP - 10, HALF * 2 + 16, FLOOR - TOP + 10, "#2b2029")
      .r(x0 - 6, TOP - 8, HALF * 2 + 12, FLOOR - TOP + 8, "#77727f")
      .r(x0 - 6, TOP - 8, HALF * 2 + 12, 1, "#aeaca8")
      .r(x0 - 3, TOP - 5, HALF * 2 + 6, FLOOR - TOP + 5, "#45414f")
      .r(x0, TOP, HALF * 2, FLOOR - TOP, "#14111b");
    // Yellow and black on the sill, for people who carry coffee.
    for (let i = 0; i < 10; i++) b.r(x0 + i * 8, FLOOR, 4, 3, "#c4a05a").r(x0 + 4 + i * 8, FLOOR, 4, 3, "#241d24");
    // Walls, ceiling and floor running away to a far door.
    const far = [cx - 14, cx + 14, TOP + 26, FLOOR - 38];
    for (let d = 0; d < 26; d++) {
      const k = d / 26;
      const [a, c, t, f] = [lerp(x0, far[0], k), lerp(x1, far[1], k), lerp(TOP, far[2], k), lerp(FLOOR, far[3], k)];
      const lamp = d === 9 || d === 18;
      const wall = ["#2a2f38", "#262a33", "#21252e"][Math.floor(k * 3)];
      b.r(a, t, 2, f - t, wall).r(c - 2, t, 2, f - t, wall);
      b.r(a, f - 2, c - a, 3, d % 5 ? ["#3a2c33", "#30252d", "#271f27"][Math.floor(k * 3)] : "#1b161f");
      b.r(a, t, c - a, 2, lamp ? "#8f8a6a" : "#1c1a24");
    }
    b.r(far[0], far[2], 28, far[3] - far[2], "#1a1822").r(cx - 7, far[2] + 8, 14, far[3] - far[2] - 8, "#2e2632").r(cx + 3, far[2] + 30, 2, 2, "#c4a05a");
    b.r(cx - 6, far[2] + 2, 12, 4, side === "left" ? "#4f8a62" : "#a8553a");
    // Sign and switch.
    b.r(cx - 20, TOP - 24, 40, 11, "#241d24").r(cx - 19, TOP - 23, 38, 9, "#e2d3ae").text(side === "left" ? "WEST" : "EAST", cx, TOP - 23, 8, "#2b2029");
    const sx = side === "left" ? x1 + 13 : x0 - 23;
    b.r(sx, 100, 10, 16, "#241d24").r(sx + 1, 101, 8, 14, "#8b8590").r(sx + 3, 103, 4, 4, "#a8352a").r(sx + 3, 109, 4, 4, "#4f8a62");
  }

  // A window onto the hall: the pictures, the moon on the floor, nobody there.
  const [vx, vy, vw, vh] = [152, 44, 176, 74];
  b.r(vx - 7, vy - 7, vw + 14, vh + 16, "#2b2029").r(vx - 6, vy - 6, vw + 12, vh + 12, "#785044").r(vx - 6, vy - 6, vw + 12, 1, "#a87556").r(vx - 2, vy - 2, vw + 4, vh + 4, "#241a20");
  b.r(vx, vy, vw, vh, "#1b2036").r(vx, vy + 50, vw, 24, "#161628").r(vx, vy + 49, vw, 1, "#2f3554");
  for (let i = 0; i < 4; i++) frameOn(b, vx + 14 + i * 42, vy + 14, 24, 20, PAINTS[i]);
  g.globalAlpha = 0.55;
  b.r(vx, vy, vw, vh, "#1a2040");
  g.globalAlpha = 1;
  for (let i = 0; i < 24; i++) b.r(vx + 44 + i * 1.6, vy + 50 + i, 34, 1, i % 2 ? "#2c3a63" : "#26325a").r(vx + 112 + i * 1.6, vy + 50 + i, 26, 1, i % 2 ? "#2c3a63" : "#26325a");
  b.r(vx + 58, vy, 3, vh, "#3b2a26").r(vx + 117, vy, 3, vh, "#3b2a26");
  g.globalAlpha = 0.09;
  for (let i = 0; i < vh; i++) b.r(vx + 20 + (vh - i) * 0.5, vy + i, 12, 1, "#cfe0ff").r(vx + 38 + (vh - i) * 0.5, vy + i, 4, 1, "#cfe0ff");
  g.globalAlpha = 1;
  b.r(vx - 10, vy + vh + 8, vw + 20, 4, "#a87556").r(vx - 10, vy + vh + 12, vw + 20, 2, "#49332f");
  // On the sill: a cactus, a trophy, a row of small visitors' badges.
  b.r(vx + 6, vy + vh, 9, 8, "#a8553a").r(vx + 6, vy + vh, 9, 2, "#c9705a").r(vx + 8, vy + vh - 10, 5, 10, "#4f7a5a").r(vx + 6, vy + vh - 7, 2, 4, "#4f7a5a").r(vx + 9, vy + vh - 10, 1, 9, "#7aa57c");
  b.r(vx + vw - 16, vy + vh + 4, 9, 4, "#49332f").r(vx + vw - 14, vy + vh - 3, 5, 7, "#c4a05a").r(vx + vw - 16, vy + vh - 6, 9, 4, "#e5cf8b");

  // Pinned up: two drawings by somebody small, the rota, and the keys.
  const pin = (x, y, w, h, c) => b.r(x + 1, y + 1, w, h, "#1d1a2450").r(x, y, w, h, c).r(x + w / 2, y - 1, 2, 2, "#a8352a");
  pin(133, 60, 13, 16, "#e9dfc6");
  b.ell(139, 67, 4, 3, "#8b8f96").ell(135, 64, 1, 1, "#8b8f96").ell(143, 64, 1, 1, "#8b8f96").r(138, 67, 2, 2, "#2b2029");
  pin(133, 84, 13, 16, "#dfe3c8");
  b.ell(139, 89, 4, 3, "#5f8f5a").r(138, 92, 3, 5, "#a9c27a");
  pin(334, 58, 14, 20, "#e9dfc6");
  for (let i = 0; i < 6; i++) b.r(336, 62 + i * 2.6, 6 + ((i * 5) % 5), 1, i === 3 ? "#a8352a" : "#8f765f");
  b.r(334, 88, 15, 5, "#785044");
  for (let i = 0; i < 3; i++) b.r(336 + i * 5, 92, 1, 5 + (i % 2) * 2, "#c4a05a").r(335 + i * 5, 96 + (i % 2) * 2, 3, 3, "#c4a05a");
  // A filing cabinet and a coat, just inside each door.
  b.block(128, 144, 26, 5, 38, RAMP.steel).r(130, 152, 22, 13, "#4a5064").r(130, 168, 22, 12, "#4a5064").r(138, 157, 6, 2, "#b4b9bc").r(138, 172, 6, 2, "#b4b9bc");
  b.r(133, 137, 14, 7, "#a87556").r(133, 137, 14, 1, "#c9946a").r(139, 137, 2, 7, "#785044");
  b.r(338, 104, 3, 78, "#49332f").r(331, 180, 17, 3, "#49332f").r(333, 106, 13, 2, "#785044");
  b.spans(340, 108, [6, 10, 13, 14, 14, 14, 13, 13, 13, 13, 13, 14, 14, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15, 15, 14], "#2f3d57").r(339, 110, 1, 22, "#1f2a40").r(334, 113, 1, 18, "#465a7d");
  b.spans(340, 101, [9, 11, 11], "#2f3d57").r(334, 104, 13, 1, "#17131c").r(339, 102, 3, 1, "#c4a05a");
  return b.c;
}
// The desk is in front of everything, so he's looking over it.
function desk() {
  const b = new Brush(W, H);
  b.r(84, 214, 312, 9, "#a87556").r(84, 214, 312, 1, "#d6a27a").r(84, 221, 312, 2, "#785044").r(84, 223, 312, 47, "#49332f").r(84, 223, 312, 2, "#2b2029");
  for (const x of [94, 316]) b.r(x, 229, 70, 18, "#573b37").r(x, 229, 70, 1, "#785044").r(x, 250, 70, 20, "#573b37").r(x, 250, 70, 1, "#785044").r(x + 28, 236, 14, 3, "#c4a05a").r(x + 28, 257, 14, 3, "#c4a05a");
  b.r(172, 229, 136, 41, "#2b2029");
  wear(b, 84, 215, 312, 55, 9, 420);
  // Screens: the plan of the building in the middle, two old ones beside it.
  crt(b, 150, 176, 44, 36, "#1d2b2c");
  crt(b, 286, 176, 44, 36, "#1d2b2c");
  crt(b, 200, 162, 80, 50, "#1c3632");
  b.r(207, 169, 30, 14, "#3f7a68").r(208, 170, 28, 12, "#1c3632").r(243, 169, 30, 14, "#3f7a68").r(244, 170, 28, 12, "#1c3632");
  b.r(207, 187, 30, 12, "#3f7a68").r(208, 188, 28, 10, "#1c3632").r(243, 187, 30, 12, "#3f7a68").r(244, 188, 28, 10, "#1c3632").r(238, 176, 4, 18, "#2b5549");
  b.tiny("HALL", 222, 173, "#8fd0b0").tiny("WEST", 258, 173, "#8fd0b0").tiny("EAST", 222, 190, "#8fd0b0").tiny("STORE", 258, 190, "#8fd0b0");
  // Keyboard, papers, phone, radio, a plate with half a sandwich.
  b.r(214, 213, 52, 6, "#2e2a36").r(214, 213, 52, 1, "#5c5560");
  for (let i = 0; i < 16; i++) b.r(217 + i * 3, 215, 2, 1, "#8b8590").r(217 + i * 3, 217, 2, 1, "#77727f");
  b.r(174, 214, 26, 5, "#e9dfc6").r(177, 212, 26, 5, "#f2ead8").r(180, 214, 16, 1, "#8f765f").r(180, 216, 10, 1, "#8f765f");
  b.r(338, 202, 26, 13, "#6b2430").r(338, 202, 26, 1, "#96332f").r(341, 206, 10, 6, "#241a20").r(355, 206, 5, 5, "#c4a05a").line(360, 201, 372, 184, "#8b8590");
  for (let i = 0; i < 4; i++) b.r(342 + i * 2, 207, 1, 4, "#5b4a4a");
  b.r(374, 211, 16, 4, "#d8c19a").r(377, 207, 9, 4, "#e0b77c").r(377, 209, 9, 1, "#5b7a42");
  // Lamp, bent over the papers.
  b.r(112, 211, 18, 4, "#3c4636").r(120, 184, 3, 28, "#5b6342").line(121, 184, 136, 172, "#5b6342", 3);
  b.spans(141, 168, [6, 10, 14, 18, 22, 24], "#5b6342").r(130, 173, 23, 1, "#fff0b8").r(133, 168, 5, 4, "#9a9a62");
  // The mug
  b.r(92, 203, 12, 12, "#a8352a").r(92, 203, 12, 1, "#d97056").r(94, 204, 8, 1, "#3b2420").r(104, 206, 3, 6, "#a8352a").r(95, 207, 3, 4, "#e7d8b8");
  // Stand for the fan
  b.r(303, 170, 3, 6, "#5c5560");
  return b.c;
}
// What the cameras see. All four in the same tired green.
function hall() {
  const b = new Brush(W, H);
  b.r(0, 0, W, 150, "#22322d").r(0, 150, W, 120, "#2f443b");
  for (let i = 0; i < 9; i++) b.r(0, 150 + i * i * 1.5, W, 1, "#263830");
  for (let i = -9; i < 10; i++) b.line(W / 2 + i * 26, 150, W / 2 + i * 92, H, "#263830");
  // The carpet, and ropes along it.
  for (let y = 150; y < H; y++) { const w = 46 + (y - 150) * 1.5; b.r(W / 2 - w / 2, y, w, 1, "#4a5a45").r(W / 2 - w / 2, y, 3, 1, "#71805e").r(W / 2 + w / 2 - 3, y, 3, 1, "#71805e"); }
  for (let i = 0; i < 4; i++) frameOn(b, 26 + i * 118, 40, 72, 56, [["#50705f", "#37524a", "#a9c2a0", "#6f8f76"], ["#5a6a50", "#3b4a3c", "#c0cfa8", "#7a8a62"]][i % 2]);
  for (const x of [0, 112, 230, 348, 462]) b.r(x, 0, 16, 156, "#3a5148").r(x, 0, 3, 156, "#4f6a5d").r(x + 13, 0, 3, 156, "#26382f").r(x - 3, 146, 22, 10, "#466056");
  for (const [x, y] of [[176, 176], [150, 206], [304, 176], [330, 206]]) b.r(x, y - 22, 3, 24, "#8fa583").r(x - 3, y, 9, 3, "#5d7360").r(x - 1, y - 25, 5, 4, "#b9cfa8");
  b.line(177, 158, 151, 188, "#7a6a50", 2).line(305, 158, 331, 188, "#7a6a50", 2);
  wear(b, 0, 0, W, H, 21, 1500);
  return b.c;
}
function wing(flipped) {
  const b = new Brush(W, H);
  b.r(0, 0, W, H, "#1b2723");
  const far = [200, 280, 78, 150];
  for (let d = 0; d < 60; d++) {
    const k = 1 - (1 - d / 60) ** 1.6;
    const [a, c, t, f] = [lerp(-20, far[0], k), lerp(W + 20, far[1], k), lerp(-14, far[2], k), lerp(H + 10, far[3], k)];
    const s = Math.floor(k * 4);
    b.r(a, t, 9, f - t, ["#3a5047", "#33473f", "#2c3e37", "#25352f"][s]).r(c - 9, t, 9, f - t, ["#36493f", "#2f4138", "#293a32", "#22312b"][s]);
    b.r(a, f - 6, c - a, 8, d % 4 < 2 ? ["#41564a", "#394c41", "#314238", "#29382f"][s] : ["#35473d", "#2f3f36", "#29372f", "#222e28"][s]);
    b.r(a, t, c - a, 4, d === 14 || d === 34 ? "#b9cfa8" : "#1a2420");
  }
  b.r(far[0], far[2], 80, 72, "#22302a").r(224, 96, 32, 54, "#33463c").r(226, 98, 28, 52, "#1a2420").r(249, 124, 3, 3, "#a9bd86");
  // Glass cases on one side, a bench and a plant on the other.
  for (const [x, y, w, h] of [[34, 96, 62, 120], [122, 104, 38, 74], [174, 108, 20, 48]]) {
    b.r(x, y + h * 0.62, w, h * 0.38, "#46594c").r(x, y + h * 0.62, w, 2, "#6b806e").r(x, y, w, h * 0.62, "#4d695d").r(x + 2, y + 2, w - 4, h * 0.62 - 4, "#2a3b34").line(x + 4, y + h * 0.45, x + w * 0.5, y + 4, "#5f7d6f", 2);
    b.ell(x + w / 2, y + h * 0.47, w * 0.18, h * 0.08, "#8fa583").r(x + w / 2 - 1, y + h * 0.5, 3, h * 0.1, "#6b806e");
  }
  b.r(330, 178, 74, 9, "#6b7a5e").r(330, 178, 74, 1, "#93a37e").r(336, 187, 5, 22, "#46594c").r(393, 187, 5, 22, "#46594c");
  b.r(424, 176, 26, 34, "#59685a").r(424, 176, 26, 3, "#7d8f7a");
  for (const [x, y] of [[424, 130], [434, 118], [446, 126], [456, 140], [416, 146]]) b.line(437, 178, x, y, "#6f8f6a", 3).ell(x, y, 5, 3, "#7fa076");
  wear(b, 0, 0, W, H, flipped ? 31 : 32, 1500);
  if (!flipped) return b.c;
  const m = new Brush(W, H);
  m.g.translate(W, 0);
  m.g.scale(-1, 1);
  m.g.drawImage(b.c, 0, 0);
  return m.c;
}
function store() {
  const b = new Brush(W, H);
  b.r(0, 0, W, 160, "#22302b").r(0, 160, W, 110, "#33463d");
  for (let y = 12; y < 160; y += 14) for (let x = (y / 14) % 2 ? -14 : 0; x < W; x += 30) b.r(x, y, 28, 12, "#26362f");
  for (let i = 0; i < 7; i++) b.r(0, 162 + i * i * 2.4, W, 1, "#283830");
  // Shelves with everything that has no label.
  b.r(24, 30, 180, 134, "#1a2420");
  for (let r = 0; r < 4; r++) {
    b.r(20, 58 + r * 34, 188, 5, "#5d7360").r(20, 58 + r * 34, 188, 1, "#85997f");
    const rnd = random(50 + r);
    for (let x = 28; x < 190; ) { const w = 9 + Math.floor(rnd() * 14); const h = 9 + Math.floor(rnd() * 16); if (r !== 1 || x < 84 || x > 140) b.r(x, 58 + r * 34 - h, w, h, ["#4f6458", "#6b7a5e", "#3f564b", "#77876f"][Math.floor(rnd() * 4)]).r(x, 58 + r * 34 - h, w, 1, "#8fa583"); x += w + 3; }
  }
  b.r(20, 26, 5, 142, "#46594c").r(203, 26, 5, 142, "#46594c");
  // Statues under sheets, crates, and a ladder.
  for (const [x, h] of [[262, 104], [306, 82]]) for (let i = 0; i < h; i++) { const w = 15 + Math.min(20, i * 0.42) + (i < 14 ? -8 + i * 0.6 : 0); b.r(x - w / 2, 190 - h + i, w, 1, "#9aab95").r(x - w / 2, 190 - h + i, 3, 1, "#74866f").r(x + 2 + Math.sin(i * 0.12) * 3, 190 - h + i, 2, 1, "#7f917b"); }
  for (const [x, y, w, h] of [[356, 138, 78, 66], [376, 96, 48, 42], [226, 186, 50, 44]]) { b.r(x, y, w, h, "#5d6f5b").r(x, y, w, 3, "#8fa583").line(x + 3, y + h - 3, x + w - 4, y + 4, "#47584a", 3); for (let i = 1; i < 4; i++) b.r(x, y + (h * i) / 4, w, 1, "#47584a"); }
  b.line(448, 60, 456, 214, "#6b7a5e", 4).line(470, 60, 478, 214, "#6b7a5e", 4);
  for (let i = 0; i < 9; i++) b.r(449 + i, 74 + i * 16, 22, 3, "#85997f");
  wear(b, 0, 0, W, H, 41, 1500);
  return b.c;
}

export function watch() {
  const art = { room: room(), desk: desk(), cams: [hall(), wing(false), wing(true), store()], komala: komala(0), brokoli: brokoli(), tall: talion() };
  const shut = { left: 0, right: 0 };
  let last = 0;
  return function draw(g, s, names, time, calm) {
    const dt = Math.min(0.1, Math.max(0, time - last));
    last = time;
    g.imageSmoothingEnabled = false;
    // `foot` is where it stands; `tall` how many pixels high it should look.
    const put = (img, cx, foot, high, dim = 0) => {
      const k = high / img.height;
      const w = Math.round(img.width * k);
      g.drawImage(img, Math.round(cx - w / 2), Math.round(foot - high), w, Math.round(high));
      if (!dim) return;
    };
    for (const door of ["left", "right"]) {
      const to = s[door] ? 1 : 0;
      shut[door] = calm ? to : shut[door] + Math.sign(to - shut[door]) * Math.min(Math.abs(to - shut[door]), dt * 5);
    }
    if (s.cam >= 0) return camera(g, s, names, time, calm, put);
    g.drawImage(art.room, 0, 0);
    // Whoever is waiting, in the light of the doorway.
    const sway = calm ? 0 : Math.round(Math.sin(time * 1.6));
    if (s.tall.at === 3) put(art.tall, DOOR.left + sway, FLOOR + 1, 116);
    else if (s.komala.at === 3) put(art.komala, DOOR.left + sway, FLOOR + 1, 62);
    if (s.brokoli.at === 3) put(art.brokoli, DOOR.right - sway, FLOOR + 1, 68);
    for (const door of ["left", "right"]) {
      const h = Math.round((FLOOR - TOP) * shut[door]);
      if (!h) continue;
      const x = DOOR[door] - HALF;
      const r = (dx, y, w, hh, c) => { const y0 = Math.max(TOP, y); const y1 = Math.min(TOP + h, y + hh); if (y1 > y0) { g.fillStyle = c; g.fillRect(x + dx, y0, w, y1 - y0); } };
      const base = TOP + h - (FLOOR - TOP);
      r(0, base, 80, 126, "#6d6a78");
      for (let i = 0; i < 9; i++) r(0, base + 4 + i * 13, 80, 1, "#8f8b98"), r(0, base + 14 + i * 13, 80, 2, "#4d4957");
      r(0, base, 2, 126, "#8f8b98");
      r(78, base, 2, 126, "#45414f");
      r(28, base + 44, 24, 16, "#2b2734");
      r(30, base + 46, 20, 12, "#3d5560");
      r(0, base + 118, 80, 8, "#c4a05a");
      for (let i = 0; i < 10; i++) r(i * 8, base + 118, 4, 8, "#241d24");
    }
    const lit = s.power > 0;
    if (lit) {
      pool(g, DOOR.left, FLOOR - 40, 34, 60, "#8fd0a0", 0.13);
      pool(g, DOOR.right, FLOOR - 40, 34, 60, "#ffb878", 0.13);
      pool(g, 240, 190, 120, 60, "#7fd8b8", 0.1);
    }
    g.drawImage(art.desk, 0, 0);
    // The fan
    g.fillStyle = "#77727f";
    const [fx, fy] = [304, 160];
    for (let a = 0; a < 28; a++) g.fillRect(Math.round(fx + Math.cos((a / 28) * 6.283) * 12), Math.round(fy + Math.sin((a / 28) * 6.283) * 12), 1, 1);
    const spin = calm || !lit ? 0.4 : time * 7;
    g.fillStyle = "#a9a5b0";
    for (let i = 0; i < 3; i++) for (let r = 2; r < 10; r++) g.fillRect(Math.round(fx + Math.cos(spin + i * 2.094 + r * 0.05) * r) - 1, Math.round(fy + Math.sin(spin + i * 2.094 + r * 0.05) * r) - 1, 3, 2);
    g.fillStyle = "#3d3946";
    g.fillRect(fx - 2, fy - 2, 4, 4);
    if (!lit) {
      g.globalAlpha = 0.72;
      g.fillStyle = "#0a0913";
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
      pool(g, 240, 96, 100, 50, "#7f9be0", 0.14);
      return;
    }
    // Quiet lines moving down the old screens.
    g.fillStyle = "#4f8a78";
    for (const [x, y, w, h] of [[154, 180, 36, 25], [290, 180, 36, 25]]) {
      const at = calm ? 6 : Math.floor(time * 7) % h;
      g.globalAlpha = 0.5;
      g.fillRect(x, y + at, w, 1);
      g.globalAlpha = 0.18;
      for (let i = 0; i < h; i += 2) g.fillRect(x, y + i, w, 1);
    }
    g.globalAlpha = 1;
    // Lamplight, steam, and dust that only shows inside it.
    pool(g, 141, 214, 74, 40, "#ffd890", 0.3);
    pool(g, 141, 178, 26, 14, "#fff0b8", 0.2);
    if (!calm) {
      for (let i = 0; i < 5; i++) {
        const k = (time * 0.35 + i / 5) % 1;
        g.globalAlpha = 0.3 * (1 - k);
        g.fillStyle = "#f2ead8";
        g.fillRect(Math.round(97 + Math.sin(time * 1.4 + i * 2) * 2 * k + (i % 2) * 2), Math.round(201 - k * 20), 2, 2);
      }
      g.fillStyle = "#ffe9b8";
      for (let i = 0; i < 14; i++) {
        const k = (time * 0.05 + i * 0.137) % 1;
        g.globalAlpha = 0.45 * Math.sin(k * Math.PI);
        g.fillRect(Math.round(100 + ((i * 47) % 90) + Math.sin(time * 0.5 + i) * 5), Math.round(212 - k * 46), 1, 1);
      }
    }
    g.globalAlpha = 1;
    // Dark towards the edges.
    g.fillStyle = "#0d0a14";
    for (let i = 0; i < 8; i++) {
      g.globalAlpha = 0.09;
      g.fillRect(0, 0, W, (8 - i) * 5);
      g.fillRect(0, 0, (8 - i) * 5, H);
      g.fillRect(W - (8 - i) * 5, 0, (8 - i) * 5, H);
    }
    g.globalAlpha = 1;
  };
  function camera(g, s, names, time, calm, put) {
    g.drawImage(art.cams[s.cam], 0, 0);
    const who = names[s.cam][1];
    if (who === "tall" && s.tall.at < 3) put(art.tall, [240, 268, 330][s.tall.at], [166, 206, 262][s.tall.at], [74, 122, 196][s.tall.at]);
    if ((who === "komala" || who === "brokoli") && (s[who].at === 1 || s[who].at === 2)) {
      const near = s[who].at === 2;
      const x = who === "komala" ? (near ? 300 : 232) : near ? 180 : 248;
      put(art[who], x, near ? 250 : 166, near ? 118 : 42);
    }
    if (s.cam === 3) {
      if (!s.komala.at) put(art.komala, 112, 92, 26);
      if (!s.brokoli.at) put(art.brokoli, 400, 96, 34);
    }
    // One cold tone over all of it, lines, and the corners of an old lens.
    g.globalAlpha = 0.2;
    g.fillStyle = "#1d3a2e";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#0a120e";
    for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
    const roll = calm ? 60 : (time * 26) % (H + 40);
    g.globalAlpha = 0.07;
    g.fillStyle = "#d8f0d8";
    g.fillRect(0, Math.round(roll) - 30, W, 26);
    g.fillStyle = "#070c0a";
    g.globalAlpha = 0.13;
    for (let i = 0; i < 8; i++) {
      g.fillRect(0, 0, W, (8 - i) * 5);
      g.fillRect(0, H - (8 - i) * 5, W, (8 - i) * 5);
      g.fillRect(0, 0, (8 - i) * 7, H);
      g.fillRect(W - (8 - i) * 7, 0, (8 - i) * 7, H);
    }
    g.globalAlpha = 1;
    g.fillStyle = "#d8ecd0";
    for (const [x, y, dx, dy] of [[14, 12, 1, 1], [W - 14, 12, -1, 1], [14, H - 12, 1, -1], [W - 14, H - 12, -1, -1]]) {
      g.fillRect(Math.min(x, x + dx * 14), y, 14, 1);
      g.fillRect(x, Math.min(y, y + dy * 10), 1, 10);
    }
    g.fillStyle = "#d9603a";
    if (calm || time % 2 < 1.3) g.fillRect(24, 22, 6, 6);
    g.fillStyle = "#d8ecd0";
    g.font = '20px "Jersey 20"';
    g.textBaseline = "top";
    g.fillText(names[s.cam][0], 36, 15);
  }
}
