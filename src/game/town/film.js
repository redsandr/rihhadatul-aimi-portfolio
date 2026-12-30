// The camera department. Each place has its own light: shafts from windows and
// lamps, long shadows that fall away from whatever is burning, haze, a wet or
// polished floor, one colour for the dark and one for the light, and something
// out of focus close to the lens.
import { unlit } from "./gelap.js";
import { bough, cable, drizzle, LEAFY } from "./wet.js";
import { canvas, random } from "./brush.js";

const DARK = "#0d0a15";
const beam = (x, y, w, len, dx, spread, color, a = 0.2, more = {}) => ({ x, y, w, len, dx, spread, color, a, ...more });
const light = (x, y, r, color, power = 1, flicker = 0) => ({ x, y, r, color, power, flicker });
const WARM = "255,190,112";
const MOON = "128,162,232";
const PALE = "220,232,255";

// base: what the dark looks like. grade: [colour above, colour below, strength].
// near: what stands between us and the room. night: fades out in daylight.
export const FILM = {
  street: {
    grade: ["#1f3d5c", "#a8683a", 0.26],
    fog: ["126,142,196", 0.1, 230, 470],
    cones: true,
    near: [["palm", 60, 1], ["fern", 330, 0], ["palm", 640, 1], ["fern", 1060, 0], ["palm", 1330, -1]],
    wire: true,
    beams: [
      beam(545, 143, 16, 76, 0, 44, "255,206,130", 0.22),
      beam(856, 180, 62, 60, -24, 32, "255,186,100", 0.2),
      beam(1003, 180, 62, 60, 24, 32, "255,186,100", 0.2),
      beam(1216, 186, 150, 76, 0, 60, "255,70,56", 0.26),
      beam(1400, 176, 30, 60, 8, 34, "255,186,100", 0.2),
    ],
  },
  home: {
    base: [96, 88, 122],
    grade: ["#4456a0", "#b0804a", 0.3],
    beams: [
      beam(240, 46, 46, 250, 86, 54, MOON, 0.26, { bars: 2 }),
      beam(118, 78, 14, 56, 14, 62, WARM, 0.26),
      beam(86, 150, 20, 96, 0, 90, WARM, 0.16),
      beam(172, 296, 40, 60, 26, 60, "120,230,200", 0.16),
    ],
    lights: [light(290, 250, 70, MOON, 0.75), light(172, 330, 62, "120,220,196", 0.6, 0.05)],
    near: [["plant", 20, 0], ["bulbs", 256, 1], ["plant", 500, 0]],
    mirror: [100, 0.1],
  },
  archive: {
    base: [78, 94, 104],
    grade: ["#1f5a56", "#c08a3c", 0.38],
    beams: [
      beam(104, 0, 40, 262, 78, 40, "190,224,214", 0.2, { bars: 2 }),
      beam(318, 0, 40, 262, 78, 40, "190,224,214", 0.2, { bars: 2 }),
      beam(352, 186, 14, 60, -10, 70, "150,230,170", 0.2),
    ],
    lights: [light(188, 226, 78, "170,214,206", 0.7), light(398, 226, 78, "170,214,206", 0.7), light(330, 210, 70, "255,214,140", 0.75)],
    near: [["books", 30, 0], ["books", 440, 0]],
    mirror: [112, 0.12],
  },
  warung: {
    base: [106, 82, 92],
    grade: ["#5a2a50", "#e08a34", 0.36],
    beams: [
      beam(330, 116, 22, 116, 0, 128, "255,196,110", 0.24),
      beam(84, 104, 22, 112, 0, 110, "255,196,110", 0.22),
      beam(512, 104, 18, 112, 0, 96, "255,196,110", 0.22),
      beam(338, 40, 44, 200, -66, 40, MOON, 0.14, { bars: 2 }),
      beam(418, 40, 44, 200, -66, 40, MOON, 0.14, { bars: 2 }),
    ],
    lights: [light(330, 214, 96, WARM, 0.85, 0.02), light(84, 214, 80, WARM, 0.8, 0.02), light(512, 200, 80, WARM, 0.8, 0.02)],
    near: [["plant", 10, 0], ["cups", 280, 1], ["plant", 566, 0]],
    fog: ["255,206,150", 0.05, 40, 200],
    mirror: [100, 0.12],
  },
  gallery: {
    base: [88, 80, 114],
    grade: ["#4a3a86", "#c0705a", 0.32],
    spots: true,
    near: [["rope", 180, 0], ["rope", 620, 0], ["rope", 1000, 0]],
    mirror: [112, 0.14],
  },
  tidy: {
    base: [80, 82, 116],
    grade: ["#27408a", "#c9722e", 0.36],
    beams: [
      beam(112, 40, 40, 200, 46, 46, "160,190,240", 0.34, { bars: 2 }),
      beam(203, 82, 14, 160, 0, 170, "255,226,170", 0.26),
    ],
    lights: [light(152, 226, 66, MOON, 0.8), light(203, 206, 92, "255,220,160", 0.8)],
    mirror: [104, 0.12],
  },
  bathroom: {
    base: [98, 112, 84],
    grade: ["#8aa03a", "#4a3a70", 0.34],
    beams: [
      beam(50, 34, 40, 210, 4, 40, "214,240,130", 0.2, { hum: 0.4 }),
      beam(112, 34, 40, 210, 2, 40, "214,240,130", 0.2),
      beam(176, 34, 40, 210, 0, 40, "214,240,130", 0.2, { hum: 0.9 }),
    ],
    lights: [light(50, 210, 60, "214,240,130", 0.7), light(112, 220, 60, "214,240,130", 0.75), light(176, 210, 60, "214,240,130", 0.7)],
    fog: ["170,200,110", 0.07, 180, 300],
    mirror: [132, 0.26],
  },
  corridor: {
    base: [84, 74, 40],
    grade: ["#7a6a10", "#2a1838", 0.4],
    beams: [90, 230, 370, 510].map((y, i) => beam(130, y, 40, 96, 0, 70, "255,232,130", 0.24, { hum: i % 2 ? 0.7 : 0 })),
    lights: [90, 230, 370, 510].map((y) => light(130, y + 84, 74, "255,228,120", 0.85)),
    fog: ["240,214,110", 0.08, 0, 640],
    mirror: [0, 0],
  },
  witch: {
    grade: ["#1c4a44", "#d4601e", 0.34],
    beams: [
      beam(240, 84, 90, 170, 0, 150, "255,200,110", 0.18),
      beam(192, 46, 18, 150, 40, 24, "150,220,170", 0.18),
    ],
    near: [["curtain", 0, 1], ["curtain", 480, 1]],
    mirror: [116, 0.1],
  },
  inside: {
    base: [186, 188, 176],
    grade: ["#7a8a70", "#c0a07a", 0.16],
    // Four tubes, all on, all humming. Nothing in here has a proper shadow.
    beams: [96, 236, 376, 516].map((x, i) => beam(x, 12, 60, 190, 0, 26, "238,246,220", 0.12, { hum: i === 2 ? 0.5 : 0.12 })),
    lights: [light(236, 130, 110, "236,240,214", 0.35), light(420, 280, 110, "236,240,214", 0.3), light(120, 320, 110, "236,240,214", 0.3), light(560, 400, 90, "236,240,214", 0.3)],
    mirror: [100, 0.1],
  },
  grave: {
    base: [134, 92, 116],
    grade: ["#c04a4a", "#4a3a90", 0.32],
    beams: [
      beam(552, 60, 60, 420, -190, 150, "255,90,60", 0.18),
      beam(562, 60, 44, 440, 40, 120, "255,90,60", 0.15),
      beam(540, 60, 44, 420, -400, 120, "255,90,60", 0.12),
    ],
    screens: true,
    fog: ["214,70,80", 0.16, 200, 540],
    near: [["dead", 40, 0], ["dead", 420, 0], ["dead", 780, 0]],
  },
  flat: {
    base: [80, 76, 92],
    grade: ["#24485a", "#b0601e", 0.42],
    beams: [
      ...[34, 48, 63].map((y, i) => beam(100, y, 78, 178 - i * 4, 96 + i * 14, 14, "255,168,84", 0.17, { flat: 5 })),
      beam(226, 62, 10, 170, 0, 190, "255,214,140", 0.24, { hum: 0.25 }),
    ],
    lights: [light(226, 200, 118, "255,206,130", 0.95, 0.04), light(190, 236, 60, "255,160,80", 0.5)],
    fog: ["200,180,150", 0.06, 60, 300],
    near: [["laundry", 230, 1]],
    mirror: [100, 0.06],
  },
  mill: {
    grade: ["#5064b0", "#d8a05a", 0.28],
    beams: [
      beam(262, 98, 20, 130, -30, 44, "255,196,104", 0.2, { night: true }),
      beam(312, 98, 20, 130, 30, 44, "255,196,104", 0.2, { night: true }),
      beam(166, 182, 18, 50, 0, 60, "255,140,60", 0.26, { night: true }),
      beam(610, 0, 60, 420, -30, 50, PALE, 0.08, { night: true }),
    ],
    lights: [light(166, 214, 62, "255,140,60", 0.8, 0.1), light(300, 212, 80, WARM, 0.6), light(520, 236, 66, "255,190,100", 0.8, 0.05)],
    lanterns: [[254, 200, 330, 236], [330, 236, 406, 200]],
    flies: 16,
    fog: ["150,170,214", 0.09, 190, 420],
    near: [["grass", 60, 0], ["twig", 20, 1], ["grass", 420, 0], ["twig", 600, 1]],
  },
  lane: {
    base: [128, 132, 172],
    grade: ["#4a5cae", "#c08a5a", 0.26],
    beams: [
      beam(498, 540, 26, 92, -20, 44, "255,186,96", 0.2, { night: true }),
      beam(252, 572, 22, 112, 0, 62, "255,190,108", 0.2, { night: true }),
      beam(64, 372, 30, 70, 10, 40, "255,160,84", 0.2, { night: true }),
    ],
    flies: 10,
    fog: ["150,166,214", 0.1, 180, 760],
    near: [["twig", 40, 1], ["palm", 470, 1]],
  },
  crossroad: {
    base: [134, 140, 176],
    grade: ["#4060b0", "#a08a4a", 0.3],
    beams: [
      beam(617, 40, 40, 400, -60, 130, "176,200,255", 0.14, { night: true }),
      beam(617, 40, 30, 380, -330, 110, "176,200,255", 0.09, { night: true }),
      beam(86, 204, 22, 80, 14, 60, "255,186,96", 0.26, { night: true }),
    ],
    lights: [light(92, 254, 70, WARM, 0.85, 0.03), light(430, 236, 64, WARM, 0.6, 0.04)],
    glitter: [617, 345, 470, 60],
    flies: 18,
    fog: ["150,176,224", 0.12, 150, 470],
    near: [["grass", 90, 0], ["grass", 420, 0], ["grass", 700, 0], ["palm", 560, 1]],
  },
  forest: {
    base: [128, 142, 162],
    grade: ["#3a8a96", "#5a58b0", 0.3],
    beams: [
      beam(180, 40, 40, 300, 60, 60, "150,214,224", 0.2, { night: true }),
      beam(330, 120, 30, 330, 80, 60, "150,214,224", 0.17, { night: true }),
      beam(470, 210, 40, 330, 70, 70, "150,214,224", 0.2, { night: true }),
      beam(610, 60, 36, 300, 60, 60, "150,214,224", 0.16, { night: true }),
      beam(130, 340, 34, 260, 30, 80, "150,214,224", 0.18, { night: true }),
      beam(380, 420, 36, 290, 50, 70, "150,214,224", 0.18, { night: true }),
    ],
    lights: [light(500, 420, 84, "120,190,210", 0.55), light(160, 540, 84, "130,190,230", 0.6), light(240, 260, 74, "130,200,210", 0.5), light(430, 640, 76, "130,190,220", 0.5)],
    flies: 22,
    fog: ["136,190,206", 0.15, 120, 730],
    near: [["trunk", 40, 0], ["fern", 260, 0], ["pine", 300, 1], ["fern", 560, 0], ["trunk", 790, 0], ["pine", 720, 1]],
  },
  hill: {
    base: [134, 136, 178],
    grade: ["#5a50b0", "#c88a5a", 0.3],
    beams: [beam(300, 0, 200, 210, 60, 160, "150,160,240", 0.09, { night: true })],
    lights: [light(340, 232, 72, WARM, 0.85, 0.05), light(189, 154, 16, WARM, 1), light(282, 158, 34, "255,170,96", 0.7), light(107, 160, 30, WARM, 0.5), light(350, 162, 24, "255,120,84", 0.6), light(398, 152, 24, WARM, 0.6), light(236, 164, 16, WARM, 0.7)],
    flies: 16,
    fog: ["160,170,226", 0.09, 150, 400],
    near: [["grass", 60, 0], ["grass", 330, 0], ["grass", 590, 0]],
  },
  ward: {
    base: [82, 104, 122],
    grade: ["#1d5a78", "#d99a4a", 0.36],
    beams: [
      beam(88, 50, 60, 240, 116, 60, "160,206,255", 0.34, { bars: 4 }),
      beam(436, 200, 16, 60, 0, 90, "255,206,130", 0.26),
    ],
    lights: [light(176, 226, 96, "160,204,250", 0.95), light(436, 236, 92, "255,206,136", 0.95, 0.03), light(250, 210, 70, "255,232,196", 0.6)],
    near: [["stars", 260, 1]],
    mirror: [110, 0.2],
  },
  dungeon: {
    base: [92, 80, 104],
    grade: ["#3a5aa0", "#d07a3a", 0.34],
    beams: [
      beam(388, 40, 36, 190, -20, 90, "150,184,240", 0.28),
      beam(104, 60, 14, 90, 0, 90, "255,140,56", 0.2),
    ],
    torches: [[150, 62], [300, 62], [480, 62], [590, 62]],
    lights: [light(380, 170, 80, "150,184,240", 0.8)],
    fog: ["150,130,170", 0.11, 120, 450],
    near: [["chains", 90, 1], ["chains", 420, 1], ["chains", 620, 1]],
    mirror: [94, 0.12],
  },
};

// ------------------------------------------------------------ close to the lens
const made = {};
const paint = (w, h, draw) => {
  const c = canvas(w, h);
  draw(c.getContext("2d"), (x, y, a, b, col = DARK) => {
    const g = c.getContext("2d");
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
  });
  return c;
};
const blade = (r, x, h, y0, lean) => {
  for (let i = 0; i < h; i++) r(x + lean * (i / h) ** 2, y0 - i, Math.max(1, 4 - (i / h) * 4), 1);
};
const NEAR = {
  grass: () => paint(130, 38, (_, r) => { const n = random(5); for (let i = 0; i < 34; i++) blade(r, 6 + n() * 116, 10 + n() * 26, 38, (n() - 0.5) * 20); }),
  fern: () => paint(110, 44, (_, r) => { for (let k = -4; k <= 4; k++) for (let i = 0; i < 40; i++) { const x = 55 + k * i * 0.32; const y = 44 - i * (1 - Math.abs(k) * 0.12) + (Math.abs(k) * i * i) / 260; r(x, y, 2, 2); if (i % 4 === 0) r(x - 4 + i * 0.05, y + 1, 9 - i * 0.12, 1); } }),
  plant: () => paint(74, 46, (_, r) => { for (let k = -3; k <= 3; k++) for (let i = 0; i < 40; i++) r(37 + k * i * 0.26 + Math.sin(i * 0.1) * k, 46 - i * (1 - Math.abs(k) * 0.1), 7 * Math.sin((i / 40) * 3.1) + 1, 1); }),
  trunk: () => paint(46, 240, (_, r) => { for (let i = 0; i < 240; i++) r(10 + Math.sin(i * 0.03) * 3 - (i > 214 ? (i - 214) * 0.4 : 0), i, 24 + (i > 214 ? (i - 214) * 0.8 : 0), 1); for (const [y, d] of [[60, 1], [130, -1]]) for (let i = 0; i < 14; i++) r(d > 0 ? 32 + i : 10 - i, y - i * 0.6, 2, 3); }),
  books: () => paint(120, 40, (_, r) => { const n = random(3); let x = 4; while (x < 108) { const w = 5 + n() * 6; const h = 20 + n() * 18; r(x, 40 - h, w, h); r(x + 1, 40 - h + 3, w - 2, 1, "#2a2436"); x += w + 1; } }),
  cups: () => paint(150, 34, (_, r) => { r(0, 0, 150, 4); for (let i = 0; i < 6; i++) { const x = 12 + i * 24; r(x + 4, 4, 1, 6); r(x, 10, 11, 13); r(x + 11, 13, 3, 6); r(x + 1, 11, 1, 10, "#3a2a30"); } }),
  bulbs: () => paint(260, 28, (_, r) => { for (let i = 0; i < 260; i++) r(i, 2 + Math.sin(((i % 65) / 65) * 3.14) * 12, 1, 1); }),
  rope: () => paint(170, 50, (_, r) => { for (const x of [10, 152]) { r(x, 6, 5, 44); r(x - 3, 2, 11, 6); r(x - 6, 46, 17, 4); r(x + 1, 3, 1, 40, "#5a4630"); } for (let i = 0; i < 138; i++) r(14 + i, 12 + Math.sin((i / 138) * 3.14) * 20, 1, 5, "#1c0d16"); }),
  curtain: () => paint(60, 170, (_, r) => { for (let i = 0; i < 170; i++) r(0, i, 40 - Math.sin(i * 0.02) * 10 - i * 0.06, 1); for (const x of [8, 18, 27]) r(x, 0, 1, 160, "#1c1a2a"); }),
  laundry: () => paint(210, 48, (_, r) => { for (let i = 0; i < 210; i++) r(i, 3 + Math.sin((i / 210) * 3.14) * 8, 1, 1); r(36, 8, 20, 21); r(30, 9, 8, 7); r(54, 9, 8, 7); r(42, 8, 8, 2, "#1c1a2a"); r(94, 11, 6, 20); r(103, 11, 6, 17); r(142, 9, 22, 16); }),
  stars: () => paint(240, 58, (_, r) => { [[20, 30], [64, 46], [110, 24], [158, 44], [206, 32]].forEach(([x, l], i) => { r(x, 0, 1, l, "#c9b98a60"); const c = "#e8d08a"; if (i % 2) { for (let j = -4; j <= 4; j++) { const a = Math.sqrt(21 - j * j); const z = Math.abs(j) < 4 ? Math.sqrt(16 - j * j) : 0; const from = Math.round(x - a); r(from, l + 4 + j, Math.max(1, Math.round(x + 3 - z) - from), 1, c); } } else { r(x - 1, l, 3, 9, c); r(x - 4, l + 3, 9, 3, c); r(x - 2, l + 2, 5, 5, c); } }); }),
  chains: () => paint(30, 70, (_, r) => { for (let i = 0; i < 11; i++) { const y = i * 6; if (i % 2) r(13, y, 3, 7); else { r(11, y, 7, 1); r(11, y + 6, 7, 1); r(11, y, 2, 7); r(16, y, 2, 7); } } r(9, 64, 11, 2); r(9, 62, 2, 6); r(18, 62, 2, 6); }),
  dead: () => paint(120, 56, (_, r) => { const twig = (x, y, a, l) => { for (let i = 0; i < l; i++) r(x + Math.cos(a) * i, y + Math.sin(a) * i, Math.max(1, l / 9 - i / 9), 2); if (l > 9) { twig(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, a - 0.6, l * 0.55); twig(x + Math.cos(a) * l * 0.8, y + Math.sin(a) * l * 0.8, a + 0.5, l * 0.5); } }; for (const [x, a] of [[24, -1.9], [40, -1.3], [70, -1.7], [92, -1.1]]) twig(x, 56, a, 38); }),
};

// ------------------------------------------------------------- what never moves
// Weight under the furniture, and the room upside down in a polished floor.
export function develop(scenes) {
  for (const [id, scene] of Object.entries(scenes)) {
    const film = FILM[id];
    if (!film) continue;
    scene.film = film;
    if (film.base) scene.ambient = film.base;
    if (film.lights) scene.lights = [...scene.lights, ...film.lights];
    for (const [x, y] of film.torches || []) scene.lights.push(light(x, y + 34, 84, "255,146,62", 1, 0.16), light(x, y + 80, 62, "255,140,60", 0.6, 0.12));
    if (film.screens)
      for (const i of scene.items) if (i.x && i.solid && i.y > 110) scene.lights.push(light(i.x, i.y - 18, 40, "130,220,190", 0.6, 0.05));
    if (!scene.bg?.getContext) continue;
    const g = scene.bg.getContext("2d");
    for (const i of scene.items) {
      if (!i.solid || i.tree || scene.dark) continue;
      const [w] = i.solid;
      for (let k = 0; k < 5; k++) {
        g.fillStyle = "rgba(14,9,20,.13)";
        g.fillRect(Math.round(i.x - w / 2 - 4 + k + 3), Math.round(i.y - 4), Math.round(w + 8 - k * 2 + 4), 4 + k * 2);
      }
    }
  }
}
export function polish(id, scene) {
  const [y0, a] = scene.film?.mirror || [];
  if (!a || !scene.bg?.getContext) return;
  const { bg } = scene;
  const g = bg.getContext("2d");
  const deep = Math.min(y0, bg.height - y0, 96);
  const c = canvas(bg.width, deep);
  const m = c.getContext("2d");
  m.translate(0, y0);
  m.scale(1, -1);
  m.drawImage(bg, 0, 0);
  for (const i of scene.items) {
    const img = typeof i.img === "function" ? null : i.img;
    if (img && Math.abs(i.y - y0) < 34) m.drawImage(img, Math.round(i.x - img.width / 2), Math.round(y0 - img.height));
  }
  // Rows breathe apart, the further from the wall the weaker.
  for (let y = 0; y < deep; y++) {
    g.globalAlpha = a * (1 - y / deep);
    g.drawImage(c, 0, y, bg.width, 1, 10 + Math.round(Math.sin(y * 0.9)), y0 + y, bg.width - 20, 1);
  }
  g.globalAlpha = 1;
}

// --------------------------------------------------------------- every frame
const scratch = canvas(200, 150);
const flat = (img) => {
  const g = scratch.getContext("2d");
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, 200, 150);
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#0b0813";
  g.fillRect(0, 0, 200, 150);
  return scratch;
};
// The two lamps that throw a shadow from here: which way, how long, how dark.
// Walking from one lamp to the next, the old shadow has to be gone by the time
// the new one takes its place, or it jumps. So each is only as dark as it is
// stronger than the third.
const step3 = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
export function castsAt(lights, state, x, y) {
  const near = [];
  for (const l of lights) {
    if (l.power < 0.5 || (l.key && !state[l.key])) continue;
    const [dx, dy] = [x - l.x, y - (l.y + 26)];
    const far = Math.hypot(dx, dy);
    if (far > 4 && far < l.r * 1.7) near.push([(1 - far / (l.r * 1.7)) * l.power * step3((far - 4) / 18), dx / far, dy / far, far]);
  }
  near.sort((a, b) => b[0] - a[0]);
  const third = near[2]?.[0] || 0;
  return near.slice(0, 2).map(([k, a, b, far]) => [a, b, Math.min(1.15, 0.4 + far / 110), k * step3((k - third) / 0.14) * 0.5]);
}
// Shadows of people and trees, thrown away from the nearest lamps.
export function shadows(g, list, town, ox, oy) {
  const { scene } = town;
  const day = town.open ? town.wx.day : 0;
  for (const d of list) {
    if (!d.img) continue;
    const { width: w, height: h } = d.img;
    if (!d.shade || d.shade > 30 || d.shadeX !== undefined || h < 36 || w > 200 || h > 150 || d.size || d.ghost !== undefined) continue;
    const [x, y] = [d.x, d.shadeY ?? d.y];
    if (x < ox - 60 || x > ox + town.w + 60) continue;
    const casts = castsAt(scene.lights, scene.state, x, y).map(([a, b, long, k]) => [a, b, long, k * (1 - day)]);
    if (town.open) casts.push([-0.8, 0.45, 0.6, 0.16 + day * 0.16]);
    if (!casts.length) continue;
    const s = flat(d.img);
    const foot = d.img.height > 100 ? 121 : h;
    for (const [a, b, long, alpha] of casts) {
      if (alpha < 0.01) continue;
      g.save();
      g.globalAlpha = alpha;
      // Across his shoulders one way, his height along the floor the other.
      // It turns with him, a little every step, so its edge can't be hard pixels.
      g.imageSmoothingEnabled = true;
      g.transform(0.4 + 0.6 * Math.abs(b), -0.26 * a * Math.max(-1, Math.min(1, b * 3)), -a * long * 0.72, -(b * 0.5 + 0.06) * long, Math.round(x - ox), Math.round(y - oy));
      g.drawImage(s, 0, 0, w, h, -w / 2, -foot, w, h);
      g.restore();
    }
  }
}
const shafts = new WeakMap();
function shaftOf(b) {
  if (shafts.has(b)) return shafts.get(b);
  const [half, end] = [b.w / 2, (b.w + b.spread) / 2];
  const left = Math.min(-half, b.dx - end) - 4;
  const right = Math.max(half, b.dx + end) + 4;
  const c = canvas(right - left, b.len);
  const g = c.getContext("2d");
  const n = b.bars || 1;
  for (let y = 0; y < b.len; y++) {
    const k = y / b.len;
    const mid = b.dx * k - left;
    const wide = b.w + b.spread * k;
    // In from the edge in three steps, so it stays on the pixel grid.
    const fade = Math.sin(Math.min(1, k * 5) * 1.57) * (1 - k) ** 0.75;
    for (let i = 0; i < n; i++) {
      const pane = wide / n;
      const x = mid - wide / 2 + i * pane + (n > 1 ? pane * 0.07 : 0);
      const pw = pane * (n > 1 ? 0.86 : 1);
      for (const [inset, a] of [[0, 0.3], [0.1, 0.3], [0.22, 0.4]]) {
        g.fillStyle = `rgba(${b.color},${(fade * a).toFixed(3)})`;
        g.fillRect(Math.round(x + pw * inset), y, Math.round(pw * (1 - inset * 2)), 1);
      }
    }
  }
  const out = { c, left };
  shafts.set(b, out);
  return out;
}
let bank = null;
let washed = null;
export function expose(g, town, ox, oy) {
  const { scene, w, h } = town;
  const { film } = scene;
  if (!film) return;
  const t = town.reduced ? 0 : town.time;
  const late = scene.outdoor ? Math.max(0, town.dawn * 2 - 1) : 0;
  const day = Math.max(late, town.open ? town.wx.day : 0);
  g.globalCompositeOperation = "lighter";
  // When the street has no power, only the sky still comes in.
  const out = unlit(town);
  const shaft = (b) => {
    if (out && !b.night) return;
    if (b.x + 260 < ox || b.x - 460 > ox + w || b.y > oy + h || b.y + b.len < oy) return;
    const { c, left } = shaftOf(b);
    const dark = b.night || scene.outdoor ? 1 - day * 0.9 : 1;
    // Slow, small and never a flash: an old tube, not a strobe.
    const hum = b.hum && !town.reduced ? 1 - b.hum * 0.22 * (0.5 + 0.5 * Math.sin(t * 2.1 + b.x) * Math.sin(t * 0.7 + b.y)) : 1;
    g.globalAlpha = b.a * dark * hum * (0.94 + 0.06 * Math.sin(t * 0.6 + b.x));
    if (g.globalAlpha < 0.01) return;
    g.drawImage(c, Math.round(b.x + left - ox), Math.round(b.y - oy));
    // Dust hangs where the light is.
    g.fillStyle = `rgb(${b.color})`;
    for (let i = 0; i < 9; i++) {
      const k = (i * 0.137 + t * (0.012 + (i % 3) * 0.006) + b.x * 0.01) % 1;
      const x = b.x + b.dx * k + Math.sin(i * 4.1 + t * 0.35) * (b.w + b.spread * k) * 0.38;
      g.globalAlpha = Math.min(1, b.a * 2.2) * dark * Math.sin(k * 3.14) * (0.5 + 0.5 * Math.sin(t * 0.8 + i * 2));
      if (g.globalAlpha > 0.02) g.fillRect(Math.round(x - ox), Math.round(b.y + b.len * k - oy), 1, 1);
    }
    drizzle(g, town, b, ox, oy, b.a * 3.4 * dark);
  };
  for (const b of film.beams || []) shaft(b);
  if (film.cones) {
    film.lamps ||= scene.halos.filter((q) => q[2] < 90).slice(0, 12).map(([x, y, r]) => beam(x, y, 12, r === 30 ? 108 : 78, 0, 86, "255,206,120", 0.2));
    film.lamps.forEach(shaft);
  }
  if (film.spots) {
    film.lamps ||= scene.arts.map((a) => beam(a.x, 0, 16, 176, 0, a.w * 1.15, "255,226,180", 0.24));
    film.lamps.forEach(shaft);
  }
  for (const [x, y] of film.torches || []) {
    const [sx, sy] = [Math.round(x - ox), Math.round(y - oy)];
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    for (const [dx, dy, a, b, c] of [[-2, 0, 5, 15, "#3b2a26"], [-4, -2, 9, 4, "#5c5560"]]) { g.fillStyle = c; g.fillRect(sx + dx, sy + dy, a, b); }
    for (const [n, c, tall] of [[7, "#c9431e", 15], [5, "#f08a2c", 11], [3, "#ffe08a", 7]])
      for (let i = 0; i < tall; i++) {
        const wd = Math.max(1, Math.round(n * Math.sin(((i + 2) / (tall + 3)) * 3.1)));
        g.fillStyle = c;
        g.fillRect(sx - (wd >> 1) + Math.round(Math.sin(t * 6 + i * 0.7 + x) * (i / tall) * 1.6), sy - 3 - i, wd, 1);
      }
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.24;
    g.drawImage(town.glowOf(34, "255,150,70"), sx - 34, sy - 42);
  }
  for (const [x0, y0, x1, y1] of (!out && film.lanterns) || []) {
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.fillStyle = "#2b2029";
    for (let i = 0, n = Math.abs(x1 - x0); i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - ox), Math.round(y0 + ((y1 - y0) * i) / n + Math.sin((i / n) * 3.14) * 12 - oy) - 1, 1, 1);
    for (let i = 1; i < 5; i++) {
      const k = i / 5;
      const x = Math.round(x0 + (x1 - x0) * k - ox);
      const y = Math.round(y0 + (y1 - y0) * k + Math.sin(k * 3.14) * 12 - oy);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.fillStyle = "#2b2029";
      g.fillRect(x - 3, y, 7, 9);
      g.fillStyle = ["#ffcf7a", "#f0955a", "#ffe0a0"][i % 3];
      g.fillRect(x - 2, y + 1, 5, 7);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.3 * (1 - day);
      g.drawImage(town.glowOf(24, "255,180,90"), x - 24, y - 20);
    }
  }
  if (film.glitter) {
    const [mx, y0, y1, wide] = film.glitter;
    g.fillStyle = "#cfe0ff";
    for (let i = 0; i < 46; i++) {
      const y = y0 + ((i * 37) % (y1 - y0));
      const x = mx + Math.sin(i * 7.7) * wide * (0.5 + ((y - y0) / (y1 - y0)) * 0.7);
      g.globalAlpha = 0.5 * (1 - day) * Math.max(0, Math.sin(t * 1.3 + i * 2.2));
      g.fillRect(Math.round(x - ox), Math.round(y - oy), 5 + (i % 6), 1);
    }
  }
  if (film.flies)
    for (let i = 0; i < film.flies * (1 - (town.scene.state?.hush || 0)); i++) {
      const x = scene.w * ((i * 0.618) % 1) + Math.sin(t * 0.5 + i * 3) * 26 - ox;
      const y = scene.h * (0.42 + ((i * 0.37) % 0.55)) + Math.cos(t * 0.4 + i * 5) * 16 - oy;
      const a = Math.max(0, Math.sin(t * 0.9 + i * 2.4)) * (1 - day);
      if (a < 0.05 || x < -12 || x > w + 12) continue;
      g.globalAlpha = a * 0.4;
      g.drawImage(town.glowOf(9, "210,255,130"), Math.round(x) - 9, Math.round(y) - 9);
      g.globalAlpha = a;
      g.fillStyle = "#f0ffc0";
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  g.globalCompositeOperation = "source-over";
  if (film.fog) {
    const [color, a, y0, y1] = film.fog;
    const mist = town.glowOf(90, color);
    for (let i = 0; i < 7; i++) {
      const span = w + 420;
      const x = ((((i * 197 + t * (4 + (i % 3) * 3) - ox * (0.8 + (i % 3) * 0.2)) % span) + span) % span) - 260;
      const y = y0 + ((y1 - y0) * i) / 6 - oy;
      if (y < -40 || y > h + 40) continue;
      g.globalAlpha = a * (1 - day * 0.8) * (0.8 + 0.2 * Math.sin(t * 0.3 + i));
      g.drawImage(mist, x, y - 26, 320, 58);
    }
  }
  // One colour for the dark end of the picture and one for the bright end.
  if (film.grade) {
    const [top, low, a] = film.grade;
    const key = [w, h, top].join();
    if (washed !== key) {
      washed = key;
      bank = canvas(w, h);
      const q = bank.getContext("2d");
      const grad = q.createLinearGradient(w * 0.2, 0, w * 0.45, h);
      grad.addColorStop(0, top);
      grad.addColorStop(1, low);
      q.fillStyle = grad;
      q.fillRect(0, 0, w, h);
    }
    g.globalCompositeOperation = "soft-light";
    g.globalAlpha = a * 1.5 * (1 - day * 0.75);
    g.drawImage(bank, 0, 0);
    g.globalCompositeOperation = "source-over";
  }
  g.globalAlpha = 1;
}
// Out of focus, a little faster than the room, and gone when he needs the view.
export function foreground(g, town, ox, oy) {
  const { scene, w, h, me } = town;
  if (!scene.film?.near || town.cut) return;
  if (scene.film.wire) cable(g, town, ox);
  // This is closer than the room, so it goes faster than the room, and that
  // never comes out in whole pixels: rounded, it went one, two, one, two. It's
  // out of focus anyway, so it follows the camera itself and lands in between.
  const eye = { x: town.cam.x - w / 2 - (town.knock?.[0] || 0), y: oy };
  if (Math.abs(eye.x - ox) > 3) eye.x = ox;
  g.imageSmoothingEnabled = true;
  for (const [kind, x, up] of scene.film.near) {
    const leafy = LEAFY.test(kind);
    // Wind takes a bough by its tip; indoors and in reduced motion it hangs still.
    const push = town.reduced ? 0 : Math.sin(town.time * 0.8 + x) * 0.9 + (town.open ? (town.wx.gust || 0) * (2 + 1.2 * Math.sin(town.time * 3.1 + x)) : 0);
    const img = leafy ? bough(kind, push, up < 0) : (made[kind] ||= NEAR[kind]());
    const sx = x - eye.x - img.width / 2 + (x - eye.x - w / 2) * 0.4;
    if (sx > w || sx + img.width < 0) continue;
    const y = up ? Math.min(0, (scene.bounds[1] - 60 - oy) * 0.12) : h - img.height + 5;
    const [mx, my] = [me.x - ox, me.y - oy];
    const close = mx > sx - 14 && mx < sx + img.width + 14 && (up ? my - 56 < y + img.height : my > y - 4);
    const now = (town.veil ||= {});
    const key = kind + x;
    now[key] = (now[key] ?? 1) + ((close ? 0.12 : 1) - (now[key] ?? 1)) * 0.12;
    g.globalAlpha = now[key] * (kind === "stars" ? 0.85 : 0.94);
    const sway = town.reduced ? 0 : Math.sin(town.time * 0.7 + x) * (!leafy && (up || /grass|fern/.test(kind)) ? 1.4 : 0);
    g.drawImage(img, sx + sway, y);
    if (kind === "bulbs") {
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 12; i++) {
        const k = 10 + i * 21.6;
        const by = 3 + Math.sin(((k % 65) / 65) * 3.14) * 12;
        g.globalAlpha = now[key] * 0.5;
        g.drawImage(town.glowOf(9, "255,196,104"), Math.round(sx + k) - 9, Math.round(y + by) - 8);
        g.globalAlpha = now[key];
        g.fillStyle = "#ffe2a0";
        g.fillRect(Math.round(sx + k) - 1, Math.round(y + by), 3, 3);
      }
      g.globalCompositeOperation = "source-over";
    }
  }
  g.imageSmoothingEnabled = false;
  g.globalAlpha = 1;
}
