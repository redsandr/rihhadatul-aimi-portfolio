// The things that make a place itself: a floor with a pattern, what people left
// on it, and what hangs from the ceiling. `flat` lies on the ground and nobody
// trips over it; anything tall has a small footprint of its own.
import { RAMP, random, sprite } from "./brush.js";

const { wood, red, stone } = RAMP;
const lay = (scene, img, x, y) => scene.items.push({ img, x, y, above: -600 });
const stand = (scene, img, x, y, solid) => {
  scene.items.push({ img, x, y, solid });
  scene.solids?.push({ x, y, w: solid[0], d: solid[1] });
};
// From the ceiling: over everybody's head, swinging very slightly.
const hang = (scene, img, x, y, sway = 1) =>
  scene.items.push({ img, get x() { return x + Math.round(Math.sin(performance.now() / 1400 + x) * sway * (calm() ? 0 : 1)); }, y, above: 700 });
const calm = () => (quiet ??= window.matchMedia("(prefers-reduced-motion: reduce)").matches);
let quiet;

const papers = (seed, n, w = 60, h = 22) =>
  sprite(w, h, (b) => { const r = random(seed); for (let i = 0; i < n; i++) { const [x, y] = [2 + r() * (w - 14), 1 + r() * (h - 9)]; b.r(x, y, 10, 7, ["#e9dfc6", "#d8c9a4", "#f2ead8"][i % 3]).r(x + 2, y + 2, 6, 1, "#8f765f").r(x + 2, y + 4, 4, 1, "#8f765f"); } }, null);
const stack = (seed, n = 6) =>
  sprite(24, n * 4 + 4, (b) => { const r = random(seed); for (let i = 0; i < n; i++) { const w = 13 + r() * 6; const x = 11 - w / 2 + r() * 3; b.r(x, n * 4 - i * 4 - 2, w, 4, ["#6b2430", "#33474a", "#785044", "#5b6342", "#4a3a63"][(i + seed) % 5]).r(x + w - 2, n * 4 - i * 4 - 1, 2, 2, "#e7d8b8"); } });
const puddle = (w, h, tone = "#2b3a52", shine = "#8fa6d0") =>
  sprite(w, h, (b) => { b.ell(w / 2, h / 2, w / 2 - 2, Math.floor(h / 2) - 1, tone); b.r(w * 0.3, h * 0.35, w * 0.24, 1, shine).r(w * 0.5, h * 0.6, w * 0.16, 1, shine); }, null);
const candles = (n) =>
  sprite(n * 7 + 4, 18, (b) => { for (let i = 0; i < n; i++) { const h = 5 + ((i * 5) % 6); b.r(3 + i * 7, 16 - h, 4, h, "#e9dfc6").r(3 + i * 7, 16 - h, 1, h, "#fff6e0").r(4 + i * 7, 12 - h, 2, 3, "#ffcf6b").r(2 + i * 7, 15, 6, 1, "#c9b98a"); } });
const flowers = (seed, colors, w = 70, h = 26, n = 13) =>
  sprite(w, h, (b) => { const r = random(seed); for (let i = 0; i < n; i++) { const [x, y] = [3 + r() * (w - 8), 5 + r() * (h - 12)]; const c = colors[i % colors.length]; b.r(x + 1, y + 2, 1, 5, "#4f7a4a").r(x - 1, y + 4, 2, 1, "#5f8f5a").r(x, y - 1, 3, 3, c).r(x + 1, y, 1, 1, "#ffe9b0"); } }, null);
// It says what it is, because feet want to know.
const rug = (w, h, a, c, d) =>
  Object.assign(sprite(w, h, (b) => { b.r(2, 0, w - 4, h, a).r(4, 2, w - 8, h - 4, c).r(7, 5, w - 14, h - 10, a); for (let x = 12; x < w - 12; x += 12) b.ell(x, h / 2, 3, 3, d).r(x - 1, h / 2 - 1, 2, 2, c); for (let y = 1; y < h; y += 3) b.r(0, y, 2, 1, "#d8c19a").r(w - 2, y, 2, 1, "#d8c19a"); }, null), { rug: true });
const pendant = (drop, shade, glow) =>
  sprite(44, drop + 30, (b) => { b.r(21, 0, 2, drop, "#241a20"); b.spans(22, drop, [6, 12, 18, 24, 28, 32, 34, 36, 36], shade[1]); for (let i = 0; i < 9; i += 2) b.spans(22, drop + i, [[6, 12, 18, 24, 28, 32, 34, 36, 36][i]], shade[0]); b.r(5, drop + 9, 34, 1, shade[2]).ell(22, drop + 12, 4, 3, glow); });
const palm = () =>
  sprite(52, 60, (b) => { b.block(18, 44, 16, 3, 12, red); for (let k = -3; k <= 3; k++) for (let i = 0; i < 24; i++) { const x = 26 + k * i * 0.36; const y = 44 - i * 1.6 + Math.abs(k) * (i * i) * 0.034; b.r(x, y, 2, 2, i % 3 ? "#4f7a5a" : "#74a077").r(x - 2 + (k > 0 ? 3 : 0), y + 2, 2, 2, "#39614a"); } });

function warung(scene) {
  // A fan that has been on low since before the student was born.
  const blades = Array.from({ length: 8 }, (_, f) => sprite(64, 100, (b) => {
    b.r(31, 0, 2, 84, "#2b2029").r(27, 82, 10, 6, "#6d6a78").r(27, 82, 10, 1, "#b4aeb8");
    for (let k = 0; k < 4; k++) { const a = ((f / 8 + k) * Math.PI) / 2; for (let i = 6; i < 30; i++) { const [x, y] = [32 + Math.cos(a) * i, 88 + Math.sin(a) * i * 0.26]; b.r(x - 1, y, 2, i > 12 ? 3 : 1, i > 25 ? "#c9945a" : "#8f6644"); } }
    b.r(30, 89, 4, 3, "#e0c06a");
  }));
  scene.items.push({ img: (_, time, t) => blades[t.reduced ? 1 : Math.floor(time * 11) % 8], x: 422, y: 114, above: 700 });
  const rattan = ["#8a5f36", "#c9945a", "#f0c98a"];
  hang(scene, pendant(86, rattan, "#fff0b8"), 330, 115);
  hang(scene, pendant(74, rattan, "#fff0b8"), 136, 103);
  hang(scene, pendant(74, rattan, "#fff0b8"), 512, 103);
  // A tin of crackers, a stack of stools, and somebody's sandals.
  stand(scene, sprite(38, 38, (b) => b.block(3, 6, 32, 5, 26, RAMP.steel).r(4, 15, 30, 10, "#a8352a").text("KRUPUK", 19, 17, 5, "#f2e4c4").r(5, 3, 28, 4, "#b4b9bc")), 242, 120, [30, 8]);
  lay(scene, sprite(24, 10, (b) => b.r(2, 3, 8, 4, "#3f5f5a").r(13, 4, 8, 4, "#3f5f5a").r(5, 3, 1, 2, "#e0c48a").r(16, 4, 1, 2, "#e0c48a"), null), 330, 294);
}
function home(scene) {
  lay(scene, papers(4, 5, 54, 20), 150, 158);
  lay(scene, papers(8, 3, 40, 18), 350, 178);
  // How he lives, by how many people have made him eat something: first like
  // this, then with a second cushion out, then with one again.
  const lived = (t) => ["r1", "buku", "t2", "sp2", "r3", "t3", "sp3", "r6", "gm", "fr"].filter((f) => t.flags.has(f)).length;
  const alone = (t) => (Number(t.vars.fri) || 0) > 4;
  const when = (img, x, y, ok, above = -600) => scene.items.push({ img: (_, __, t) => (ok(t) ? img : null), x, y, above });
  const cup = (b, x, y) => b.r(x, y, 9, 9, "#d9d2c0").r(x, y, 9, 2, "#f2ead8").r(x, y + 3, 9, 3, "#a8352a").r(x + 1, y + 8, 7, 1, "#8f8778").r(x + 6, y - 5, 1, 6, "#c9a45a").r(x + 8, y - 4, 1, 5, "#c9a45a");
  when(sprite(40, 22, (b) => { cup(b, 3, 10); cup(b, 15, 7); b.r(27, 14, 10, 6, "#d9d2c0").r(27, 14, 3, 6, "#a8352a").r(36, 15, 2, 4, "#6a5c56"); }), 214, 158, (t) => lived(t) < 2);
  when(sprite(58, 24, (b) => { b.ell(24, 15, 20, 7, "#2b2835").ell(20, 12, 13, 6, "#3d3a4a").r(8, 12, 14, 2, "#5d5a68").ell(38, 14, 12, 6, "#6b2430").r(32, 10, 10, 2, "#96332f").r(40, 17, 12, 3, "#8b91a0").r(4, 18, 9, 3, "#d9d2c0"); }), 184, 188, (t) => lived(t) < 3);
  // The bin bag that can wait. By the stove, tied, with two ears.
  when(sprite(26, 24, (b) => {
    b.ell(13, 16, 11, 7, "#23202c").ell(13, 14, 9, 7, "#23202c").ell(9, 13, 5, 5, "#3a3646").ell(8, 12, 2, 2, "#57526a");
    b.line(13, 8, 9, 16, "#14121a").line(14, 8, 18, 17, "#14121a").line(13, 9, 13, 14, "#14121a").r(18, 12, 2, 4, "#3a3646").r(5, 19, 6, 1, "#3a3646");
    b.r(11, 5, 5, 3, "#3a3646").r(11, 7, 5, 1, "#a8352a").line(11, 5, 7, 2, "#3a3646").line(12, 5, 8, 1, "#3a3646").line(15, 5, 19, 2, "#3a3646").line(15, 5, 18, 1, "#3a3646");
  }), 428, 328, (t) => lived(t) < 4, 0);
  // Two books he was in the middle of. Open and face down: that's a pause too.
  // They stay like that until the morning everybody goes home.
  const face = (a, c, m) => sprite(18, 9, (b) => {
    for (let i = 0; i < 6; i++) b.r(8 - i, 1 + i, 2 + i * 2, 1, i ? c : a);
    b.r(2, 7, 14, 1, "#efe2c2").line(8, 1, 3, 6, a).r(10, 3, 3, 2, m);
  });
  const reading = (t) => t.flags.has("wed-end") && !(Number(t.vars.fri) >= 6) && !t.flags.has("sv-books");
  when(face("#4a4656", "#23202c", "#a8352a"), 30, 40, reading, 90);
  when(face("#f2ead8", "#c9bfa6", "#4b6a8a"), 50, 40, reading, 90);
  const cushion = (a, c) => sprite(34, 16, (b) => b.ell(17, 9, 15, 5, a).ell(17, 7, 14, 5, c).r(10, 5, 9, 1, "#f2ead83c").r(16, 7, 3, 2, a));
  when(cushion("#5a2a34", "#96433a"), 236, 252, (t) => lived(t) > 3);
  when(cushion("#23413f", "#3f6a5f"), 290, 256, (t) => (lived(t) > 3 && !alone(t)) || t.flags.has("cushion"));
  when(sprite(36, 18, (b) => { b.ell(18, 11, 16, 5, "#573b37").ell(18, 10, 15, 4, "#8a5f42"); for (const x of [10, 21]) b.r(x, 5, 6, 5, "#e9dfc6").r(x, 5, 6, 1, "#3b2a26").r(x + 6, 6, 1, 3, "#e9dfc6"); }), 263, 246, (t) => lived(t) > 3 && !alone(t));
  when(sprite(26, 18, (b) => { b.ell(13, 11, 11, 5, "#573b37").ell(13, 10, 10, 4, "#8a5f42").r(10, 5, 6, 5, "#e9dfc6").r(10, 5, 6, 1, "#3b2a26").r(16, 6, 1, 3, "#e9dfc6"); }), 263, 246, alone);
  // Lyusha's corner
  stand(scene, sprite(38, 20, (b) => b.ell(19, 11, 17, 7, "#33474a").ell(19, 10, 13, 5, "#6f8c78").ell(19, 11, 11, 4, "#e7d8b8").r(9, 10, 6, 1, "#c9b98a")), 312, 318, [26, 6]);
  lay(scene, sprite(26, 10, (b) => b.ell(7, 5, 5, 3, "#a8352a").ell(7, 4, 3, 1, "#e7d8b8").ell(19, 5, 5, 3, "#4f6a8a").ell(19, 4, 3, 1, "#9fc4e8")), 286, 324);
  lay(scene, sprite(22, 10, (b) => b.r(1, 3, 8, 4, "#4a3a63").r(12, 4, 8, 4, "#4a3a63").r(2, 3, 3, 2, "#7a6a9a").r(13, 4, 3, 2, "#7a6a9a")), 229, 325);
  stand(scene, stack(2, 7), 62, 300, [16, 6]);
  stand(scene, stack(5, 5), 440, 178, [16, 6]);
  // A tall lamp by the bed
  stand(scene, sprite(26, 66, (b) => b.r(12, 20, 2, 42, wood[1]).r(6, 61, 14, 3, wood[1]).spans(13, 6, [10, 12, 14, 16, 18, 20, 20, 22, 22, 24, 24, 24], "#e8c98a").r(1, 17, 24, 1, "#fff0c0").r(4, 10, 2, 7, "#fff0c0")), 418, 232, [10, 5]);
  scene.lights.push({ x: 418, y: 184, r: 74, color: "255,200,120", power: 0.95, flicker: 0 });
}
function archive(scene) {
  hang(scene, pendant(70, ["#1f4a3c", "#2f6a52", "#8fd0a0"], "#f4ffd8"), 188, 96);
  hang(scene, pendant(70, ["#1f4a3c", "#2f6a52", "#8fd0a0"], "#f4ffd8"), 398, 96);
  stand(scene, stack(1, 9), 146, 150, [16, 6]);
  stand(scene, stack(4, 6), 148, 246, [16, 6]);
  stand(scene, stack(3, 8), 428, 190, [16, 6]);
  stand(scene, sprite(32, 46, (b) => b.r(8, 40, 16, 3, wood[1]).r(15, 30, 2, 11, wood[2]).ell(16, 17, 12, 12, "#3f6a8a").ell(12, 13, 4, 4, "#7a9a5a").ell(20, 20, 4, 5, "#7a9a5a").r(4, 16, 1, 6, "#c4a05a").r(27, 12, 1, 8, "#c4a05a").r(8, 9, 4, 1, "#9fc4e8")), 428, 252, [18, 7]);
  // The ladder that reaches the top shelf
  lay(scene, papers(12, 4, 50, 18), 300, 236);
}
function gallery(scene) {
  for (const x of [262, 500, 738, 976]) stand(scene, palm(), x, 280, [14, 6]);
}
function flat(scene) {
  lay(scene, rug(120, 54, "#3b2a3a", "#6a4450", "#a8785a"), 222, 236);
  lay(scene, candles(4), 206, 152);
  scene.lights.push({ x: 206, y: 146, r: 46, color: "255,170,80", power: 0.8, flicker: 0.12 });
  stand(scene, sprite(30, 26, (b) => { for (const [x, y] of [[4, 16], [13, 16], [22, 16], [8, 8], [17, 8]]) b.r(x - 2, y, 8, 8, "#8b91a0").r(x - 2, y + 2, 8, 4, y > 10 ? "#a8553a" : "#c98a3a").r(x - 2, y, 8, 1, "#d8dbe0"); }), 40, 262, [24, 7]);
  lay(scene, sprite(60, 30, (b) => { for (let i = 0; i < 4; i++) b.r(2 + i * 14, 8, 12, 1, "#d8d0c0").r(2 + i * 14, 20, 12, 1, "#d8d0c0").r(2 + i * 14, 8, 1, 13, "#d8d0c0"); b.r(57, 8, 1, 13, "#d8d0c0"); }, null), 330, 262);
  hang(scene, sprite(12, 66, (b) => b.r(5, 0, 1, 54, "#17131c").r(3, 54, 6, 4, "#5c5560").ell(6, 60, 3, 3, "#fff0b8")), 226, 66, 1.6);
}
function tidy(scene) {
  stand(scene, stack(6, 5), 322, 232, [16, 6]);
  lay(scene, sprite(22, 10, (b) => b.r(1, 3, 8, 4, "#c9722e").r(12, 4, 8, 4, "#c9722e")), 236, 266);
  stand(scene, sprite(26, 60, (b) => b.r(12, 18, 2, 38, "#1d1724").r(6, 55, 14, 3, "#1d1724").spans(13, 5, [8, 12, 16, 18, 20, 22, 22, 22, 22, 22], "#d9d2c0").r(2, 15, 22, 1, "#fff6dc")), 36, 226, [10, 5]);
  scene.lights.push({ x: 36, y: 180, r: 60, color: "255,224,170", power: 0.8, flicker: 0 });
}
function ward(scene) {
  lay(scene, sprite(120, 44, (b) => { const c = ["#e08a8a", "#8ab0e0", "#e0c46a", "#8ac08a"]; for (let i = 0; i < 6; i++) { const x = 4 + i * 18; const y = i % 2 ? 12 : 20; b.r(x, y, 16, 1, c[i % 4]).r(x, y + 14, 16, 1, c[i % 4]).r(x, y, 1, 15, c[i % 4]).r(x + 15, y, 1, 15, c[i % 4]).r(x + 6, y + 5, 3, 5, c[i % 4]); } }, null), 300, 282);
  lay(scene, sprite(30, 14, (b) => b.r(2, 4, 8, 8, "#d9603a").r(12, 5, 7, 7, "#4f7ab0").r(21, 4, 7, 8, "#e0b44a").r(4, 6, 4, 1, "#fff0d0").r(14, 7, 3, 3, "#fff0d0")), 366, 264);
  lay(scene, papers(21, 4, 50, 20), 204, 206);
}
function dungeon(scene) {
  for (const [x, y, w] of [[140, 232, 60], [330, 250, 74], [520, 260, 66], [240, 400, 70], [470, 392, 60]]) lay(scene, puddle(w, 18, "#1f2a44", "#7f9bd0"), x, y);
  for (const [x, y] of [[90, 268], [410, 224], [580, 210]]) lay(scene, sprite(64, 22, (b) => { const r = random(x); for (let i = 0; i < 60; i++) b.line(4 + r() * 50, 3 + r() * 15, 10 + r() * 50, 3 + r() * 15, ["#a88a4a", "#c9a95e", "#7a6236"][i % 3]); }, null), x, y);
  for (const [x, y] of [[196, 168], [560, 172]]) lay(scene, sprite(40, 16, (b) => b.ell(18, 9, 15, 5, "#3f5f3f").ell(12, 8, 6, 3, "#5f8a52").ell(25, 9, 5, 3, "#5f8a52"), null), x, y + 12);
}
function grave(scene) {
  // Cables run from stone to stone, and something still travels along them.
  const at = scene.items.filter((i) => i.solid && i.y > 130).sort((a, b) => a.x - b.x);
  const g = scene.bg.getContext("2d");
  for (let i = 1; i < at.length; i++) {
    const [a, b] = [at[i - 1], at[i]];
    if (Math.hypot(a.x - b.x, a.y - b.y) > 230) continue;
    for (let k = 0; k <= 1; k += 0.004) { const x = a.x + (b.x - a.x) * k; const y = a.y + (b.y - a.y) * k + Math.sin(k * 3.14) * 16; g.fillStyle = "#0e0a14"; g.fillRect(Math.round(x), Math.round(y), 2, 2); if (Math.floor(k * 250) % 26 < 3) { g.fillStyle = "#5fd0a8"; g.fillRect(Math.round(x), Math.round(y), 2, 1); } }
  }
  for (const [x, y] of [[250, 250], [430, 330], [600, 400], [120, 330]]) { lay(scene, candles(3), x, y); scene.lights.push({ x, y: y - 8, r: 46, color: "255,150,80", power: 0.75, flicker: 0.14 }); }
  for (const [x, y] of [[320, 220], [520, 460], [690, 330]]) lay(scene, flowers(x, ["#d94a5a", "#b8324a"], 60, 24, 11), x, y);
}
function inside(scene) {
  for (const [x, y, n] of [[300, 220, 9], [180, 260, 8], [420, 400, 9], [120, 390, 7], [540, 250, 8]]) lay(scene, papers(x + y, n, 86, 34), x, y);
  for (const [x, y] of [[350, 420], [560, 300]]) lay(scene, puddle(70, 18, "#2a1520", "#c05a50"), x, y);
}
function bathroom(scene) {
  for (const [x, y, w] of [[90, 176, 74], [180, 252, 92], [330, 200, 70], [380, 268, 60]]) lay(scene, puddle(w, 20, "#2c3a24", "#c8dc8a"), x, y);
  lay(scene, sprite(26, 14, (b) => { b.ell(13, 7, 11, 5, "#5c6350"); for (let i = 0; i < 5; i++) b.r(6 + i * 4, 4, 1, 7, "#1d1724"); }), 260, 246);
}
function mill(scene) {
  const hay = sprite(50, 34, (b) => { b.block(3, 5, 44, 9, 18, ["#5a4020", "#8a6430", "#b8893f", "#d6ab58", "#efcb7c"]); const r = random(6); for (let i = 0; i < 70; i++) b.r(4 + r() * 41, 6 + r() * 25, 4, 1, r() > 0.5 ? "#efcb7c" : "#8a6430"); b.r(14, 5, 2, 27, "#6b4a2a").r(34, 5, 2, 27, "#6b4a2a"); });
  stand(scene, hay, 120, 246, [44, 12]);
  stand(scene, hay, 566, 360, [44, 12]);
  for (const [x, y] of [[80, 380], [230, 390], [420, 380], [560, 330], [200, 280]]) lay(scene, flowers(x, ["#e0c46a", "#f2e4c4", "#c97a9a"], 76, 26, 13), x, y);
  for (let i = 0; i < 6; i++) stand(scene, sprite(18, 46, (b) => b.r(8, 14, 2, 30, "#5f8a4a").r(4, 26, 4, 2, "#5f8a4a").r(10, 32, 4, 2, "#5f8a4a").ell(9, 9, 7, 7, "#e8b23a").ell(9, 9, 3, 3, "#5a3420")), 28 + i * 15, 318 + (i % 2) * 7, [6, 4]);
  lay(scene, sprite(40, 18, (b) => { for (const [x, y, c] of [[9, 9, "#f2ead8"], [28, 10, "#c98a5a"]]) b.ell(x, y, 6, 4, c).ell(x + 6, y - 3, 2, 2, c).r(x + 8, y - 3, 2, 1, "#e0a03a").r(x + 5, y - 6, 2, 2, "#c93a2a"); }), 214, 252);
}
function crossroad(scene) {
  stand(scene, sprite(50, 62, (b) => b.r(23, 8, 3, 50, wood[2]).r(5, 24, 40, 3, wood[2]).spans(25, 24, [22, 22, 20, 20, 18, 18, 18, 18, 20, 20, 20, 20, 22, 22], "#96543a").r(8, 24, 8, 8, "#96543a").r(35, 24, 8, 8, "#96543a").ell(25, 15, 6, 6, "#d8c19a").r(16, 9, 18, 3, "#8a6a3a").spans(25, 3, [6, 8, 10, 12, 12, 12], "#a8854a").r(22, 15, 1, 1, "#2b2029").r(27, 15, 1, 1, "#2b2029").r(3, 27, 5, 2, "#d6ab58").r(43, 27, 5, 2, "#d6ab58")), 520, 336, [10, 5]);
  stand(scene, sprite(30, 44, (b) => b.block(5, 28, 20, 4, 10, stone).r(8, 14, 14, 14, stone[2]).r(10, 17, 10, 11, "#241a20").r(4, 10, 22, 4, red[2]).r(7, 7, 16, 3, red[3]).r(14, 21, 2, 6, "#e9dfc6").r(14, 18, 2, 3, "#ffcf6b")), 330, 256, [20, 7]);
  scene.lights.push({ x: 330, y: 238, r: 58, color: "255,176,90", power: 0.9, flicker: 0.1 });
  for (const [x, y] of [[60, 290], [260, 280], [470, 282], [700, 290], [150, 440], [300, 440]]) lay(scene, flowers(x, ["#e9dfc6", "#9ab0e8", "#e0a0b8"], 80, 26, 13), x, y);
}
function hill(scene) {
  lay(scene, rug(84, 40, "#7a3038", "#c96a5a", "#f0d0a0"), 330, 290);
  lay(scene, sprite(32, 20, (b) => b.r(4, 3, 7, 14, "#3f6a8a").r(5, 1, 5, 3, "#c4c8cc").r(16, 11, 6, 5, "#e9dfc6").r(25, 11, 5, 5, "#e9dfc6").r(4, 6, 1, 9, "#7fa8c8")), 316, 282);
  stand(scene, sprite(16, 24, (b) => b.r(4, 6, 8, 13, "#2b2029").r(5, 8, 6, 9, "#ffcf7a").r(6, 9, 3, 7, "#fff0c0").r(3, 19, 10, 3, "#3b2a26").r(6, 2, 4, 4, "#3b2a26")), 372, 252, [8, 4]);
  scene.lights.push({ x: 372, y: 240, r: 74, color: "255,196,110", power: 1, flicker: 0.05 });
  for (const [x, y] of [[90, 270], [200, 240], [470, 330], [560, 300], [330, 370], [200, 350], [60, 330]]) lay(scene, flowers(x, ["#c9b8f0", "#f2e4c4", "#8ab0e8"], 84, 28, 14), x, y);
}
function forest(scene) {
  const ring = sprite(70, 28, (b) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; const [x, y] = [35 + Math.cos(a) * 27, 15 + Math.sin(a) * 8]; b.r(x, y, 2, 4, "#d8d0c0").r(x - 2, y - 2, 6, 3, i % 2 ? "#5fd0c8" : "#4fa8d0").r(x - 1, y - 2, 2, 1, "#d8fff8"); } });
  for (const [x, y] of [[300, 480], [560, 330], [200, 330]]) { lay(scene, ring, x, y); scene.lights.push({ x, y: y - 10, r: 56, color: "90,220,220", power: 0.7, flicker: 0.05 }); }
  for (const [x, y] of [[480, 470], [350, 590], [520, 640], [150, 280], [620, 330], [390, 520]]) lay(scene, flowers(x, ["#7ad0d8", "#a0b8f0"], 70, 26, 11), x, y);
}
// Seen a little from above: the far side, the floor with its ribs and three
// benches, and the near side with its planks.
const rowboat = () =>
  sprite(140, 58, (b) => {
    const [L, R] = [6, 133];
    const mid = (L + R) / 2;
    const rim = 21;
    // The bow is on the right, and higher; the stern is cut off square.
    const edge = (x) => {
      const k = (x - mid) / (mid - L);
      const open = k < 0 ? Math.sqrt(Math.max(0, 1 - Math.pow(-k, 6) * 0.72)) : Math.pow(Math.max(0, 1 - Math.pow(k, 2.2)), 0.8);
      const lift = Math.round(k > 0 ? k * k * 6 : k * k * 2);
      return { k, half: Math.round(open * 9), lift };
    };
    for (let x = L; x <= R; x++) {
      const { k, half, lift } = edge(x);
      const [far, near] = [rim - half - lift, rim + half - lift];
      const deep = Math.round(17 - (k > 0 ? Math.pow(k, 4) * 5 : Math.pow(k, 4) * 3));
      // Inside.
      b.r(x, far, 1, near - far, "#3a2623").r(x, far + 2, 1, Math.min(4, near - far), "#5a3a2e");
      if ((x - L) % 11 === 5) b.r(x, far + 2, 1, near - far - 2, "#6e4a36");
      // The near side: three planks, each one lapping over the next.
      for (let i = 0; i < deep; i++) b.r(x, near + i, 1, 1, i < 2 ? "#e0c493" : i < 6 ? "#a04a3e" : i === 6 ? "#5c2a2a" : i < 11 ? "#8a3f38" : i === 11 ? "#4a2226" : "#6e3230");
      b.r(x, far - 1, 1, 2, "#c4a273");
      // Where it sits in the water.
      b.r(x, near + deep, 1, 2, "#1c2438");
    }
    b.r(L, 13, 2, 24, "#c4a273").r(R - 1, 12, 3, 13, "#c4a273").r(R + 1, 12, 1, 13, "#8a6a48");
    for (const x of [28, 62, 96]) b.r(x, 11, 9, 19, "#33201e").r(x, 11, 8, 17, "#a87a4e").r(x, 11, 2, 17, "#c89a66").r(x + 7, 11, 1, 17, "#7a5638");
    // Oars, laid along the benches, with the blades over the stern.
    b.line(14, 17, 90, 21, "#e0c493").line(14, 18, 90, 22, "#8a6a48").r(5, 14, 12, 5, "#d8b47e").r(5, 18, 12, 1, "#8a6a48");
    b.line(18, 25, 92, 25, "#e0c493").line(18, 26, 92, 26, "#8a6a48").r(9, 23, 12, 5, "#d8b47e").r(9, 27, 12, 1, "#8a6a48");
    for (const x of [52, 80]) b.r(x, 28, 3, 4, "#8b8590").r(x, 28, 1, 4, "#c4c8cc");
    // A lamp on the front bench, still on.
    b.r(97, 14, 9, 11, "#2b2029").r(98, 15, 7, 8, "#ffcf7a").r(99, 16, 3, 5, "#fff0c0").r(98, 11, 7, 3, "#3b2a26").r(100, 8, 3, 3, "#3b2a26");
    // A coil of rope in the bow.
    b.ell(116, 18, 6, 3, "#c9b98a").ell(116, 18, 3, 1, "#6e5a3e");
  });
function street(scene) {
  // A rowing boat, tied to the wall. Thirty-four pixels to the metre, like the
  // people: two of them could sit down in it.
  const boat = rowboat();
  const rock = () => (calm() ? 0 : Math.round(Math.sin(performance.now() / 1300) * 1.4));
  scene.items.push({ img: boat, x: 960, get y() { return 488 + rock(); }, above: 60 });
  scene.lights.push({ x: 1003, y: 446, r: 62, color: "255,190,110", power: 0.95, flicker: 0.04 });
  // Fishing nets, chalk, sandals: people live here.
  lay(scene, sprite(64, 24, (b) => { b.ell(32, 14, 28, 8, "#3f5a5a"); for (let i = 0; i < 12; i++) b.line(6 + i * 5, 8, 2 + i * 5, 21, "#7a9a92").line(4 + i * 5, 8, 10 + i * 5, 21, "#7a9a92"); b.ell(12, 9, 3, 3, "#d9803a").ell(46, 11, 3, 3, "#d9803a"); }), 610, 424);
  lay(scene, sprite(80, 22, (b) => { for (let i = 0; i < 5; i++) b.r(2 + i * 15, 6 - (i % 2) * 3, 13, 1, "#d8d8e8").r(2 + i * 15, 16 - (i % 2) * 3, 13, 1, "#d8d8e8").r(2 + i * 15, 6 - (i % 2) * 3, 1, 11, "#d8d8e8"); }, null), 780, 262);
}
export function decorate(scenes) {
  for (const [id, fn] of Object.entries({ warung, home, archive, gallery, flat, tidy, ward, dungeon, grave, inside, bathroom, mill, crossroad, hill, forest, street })) if (scenes[id]) fn(scenes[id]);
}
