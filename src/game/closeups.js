// The few things that are bigger than the town: an envelope, two cups, a loaf,
// a photograph, and a screen that finally says something else.
import { reaching, resting } from "./hands.js";
import { CRACK, H, NIGHT, PAPER, W, WARM, WOOD, clamp, clock, during, glow, put, rain, shade, still } from "./drawing.js";

const HIS = [["#17141f", "#322b3e", "#443b52"], ["#f2e4c4", "#d8c19a"]];
const wear = (a, b, c, cuff = ["#f2e4c4", "#d8c19a"], skin) => [[a, b, c], cuff, skin];
const TAN = ["#9c6248", "#c98d68", "#e6b58e"];
const DEEP = ["#6f4433", "#96634a", "#b98363"];
export const SLEEVES = {
  sebas: HIS,
  cook: wear("#8c2f27", "#b8443a", "#d9705c", ["#f2e4c4", "#d8c19a"], TAN),
  barista: wear("#23423a", "#34604f", "#5a8a6f", ["#e9e6ee", "#c9c4d2"], TAN),
  archivist: wear("#3a3350", "#544a72", "#776b98"),
  courier: wear("#9c5a22", "#cf8238", "#eba85c", ["#33466e", "#24345a"], TAN),
  nurse: wear("#7fa3a8", "#a9cbd0", "#d3e8ea", ["#ffffff", "#d8e4ea"]),
  guard: wear("#22304f", "#33466e", "#50689a", ["#cda95a", "#a4803a"], DEEP),
  fisher: wear("#2f4a44", "#47695f", "#69907f", ["#b98a5e", "#8a6a55"], DEEP),
  nenek: wear("#7a2f45", "#a34a60", "#c97386", ["#f2e4c4", "#d8c19a"], TAN),
  driver: wear("#1f4a38", "#2f6b4f", "#4f9270", ["#17141f", "#0f0c14"], DEEP),
  photographer: wear("#2b2733", "#443e50", "#665e76", ["#c5402f", "#8c2f27"]),
  student: wear("#5b4a78", "#7d6a9c", "#a694c2"),
  keeper: wear("#6a5233", "#94764a", "#bb9c6b", ["#e9dcc0", "#c9b48c"], TAN),
  stars: wear("#1f2a55", "#33447c", "#5468a6"),
  rider: wear("#5a2a22", "#84443a", "#ac6656", ["#cda95a", "#a4803a"], ["#a98678", "#d0b0a0", "#ead2c4"]),
  theresa: wear("#d8c9b0", "#f1e8d6", "#fffaf0", ["#fffaf0", "#d8c9b0"]),
  ciri: wear("#b9b2a4", "#e4dfd4", "#fbf8f0", ["#6a473d", "#49332f"]),
  sebastian: wear("#33302e", "#524c47", "#746c64", ["#e9e6ee", "#c9c4d2"]),
};
const tilt = (b, img, x, y, angle, flip) => {
  const { g } = b;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.rotate(angle);
  if (flip) g.scale(1, -1);
  g.drawImage(img, -8, -22);
  g.restore();
};
export const sleeved = (id) => resting(...(SLEEVES[id] || HIS));

const boxSide = () =>
  still("boxside", (b) => {
    for (let y = 0; y < H; y++) b.r(0, y, W, 1, y < 60 ? NIGHT[0] : NIGHT[1]);
    b.r(0, 128, W, 52, "#23212f").r(0, 126, W, 2, "#565066");
    for (let y = 130; y < 180; y += 10) for (let x = ((y / 10) % 2) * 14 - 14; x < W; x += 28) b.r(x, y, 27, 9, "#2b2838");
    b.r(18, 14, 98, 166, "#2a1016").r(20, 16, 94, 164, "#a8352a").r(20, 16, 94, 5, "#d4604c").r(20, 16, 18, 164, "#bf4636").r(100, 16, 14, 164, "#7a2430");
    b.r(30, 34, 56, 34, "#7a2430").r(32, 36, 52, 30, PAPER[2]).tiny("COLLECTION", 58, 42, WOOD[1]).text("2:15", 58, 50, 11, "#a8352a");
    // The slot, and the brass lip people have worn smooth.
    b.r(104, 78, 14, 26, "#cda95a").r(104, 78, 14, 2, "#ffe2a0").r(106, 81, 12, 20, "#1a0c10").r(104, 102, 14, 2, "#8a6a3a");
  });
// `force` is how far the letter is in, 0 to 1. `hands` are ids, in the order
// they came.
export function pushing(b, t, { force, hands, time = "214", green = 0, wet = true }) {
  b.focus = 186;
  b.img(boxSide(), 0, 0);
  const shake = force > 0.05 && force < 1 ? Math.round(Math.sin(t * 26) * (hands.length > 5 ? 0.4 : 1)) : 0;
  const x = 172 - force * 92;
  b.g.save();
  b.g.beginPath();
  b.g.rect(108, 0, W, H);
  b.g.clip();
  b.r(x, 80 + shake, 72, 21, "#6f5540").r(x + 1, 81 + shake, 70, 19, PAPER[3]).r(x + 1, 97 + shake, 70, 3, PAPER[1]);
  b.r(x + 34, 86 + shake, 30, 1, WOOD[3]).r(x + 34, 90 + shake, 22, 1, WOOD[3]).r(x + 6, 84 + shake, 8, 10, "#a8352a");
  b.g.restore();
  // His hand is the one nearest the letter. Everybody else comes in around it.
  const ring = [[0, 0, 0], [6, 17, 0.32], [4, -13, -0.34], [22, 27, 0.62], [20, -21, -0.62], [38, 8, 0.14], [40, -8, -0.16], [44, 32, 0.8], [42, -27, -0.82], [58, 18, 0.4], [58, -16, -0.42], [70, 34, 0.9], [68, -30, -0.95], [80, 6, 0.05], [84, 24, 0.5], [84, -20, -0.5]];
  hands.map((id, i) => [id, ring[i % ring.length], i]).reverse().forEach(([id, [dx, dy, a], i]) => {
    const came = i ? during(t, 0, 0.7) : 1;
    const late = i === hands.length - 1 && i ? (1 - came) * 90 : 0;
    tilt(b, sleeved(id), x + 46 + dx + late, 92 + dy + shake, a, dy < -10);
  });
  if (wet) rain(b, t, 34);
  b.r(246, 8, 66, 30, "#17131e").r(247, 9, 64, 28, "#2b2733");
  clock(b, time, "#ff5a48", 250, 13, 0.42);
  glow(b, 60, 60, 150, "255,150,110", 0.16);
  if (green) glow(b, 300, 60, 230, CRACK, green);
}
// The back of the envelope, with everybody who pushed.
export function signed(b, t, names) {
  b.r(0, 0, W, H, "#201a28");
  b.r(56, 22, 212, 138, "#0f0c14").r(54, 20, 212, 136, PAPER[1]).r(54, 20, 212, 132, PAPER[3]).line(54, 20, 160, 92, PAPER[1]).line(265, 20, 160, 92, PAPER[1]);
  names.forEach((name, i) => {
    if (t < 0.3 + i * 0.22) return;
    const col = i % 3;
    const row = Math.floor(i / 3);
    b.text(name, 92 + col * 68, 40 + row * 21 + ((i * 5) % 4), 8, ["#33466e", "#7a2430", "#34604f", "#5b4a78"][i % 4]);
  });
  glow(b, 160, 60, 190, "255,200,130", 0.2);
}
// A table from above the knees: two cups, and how far apart they are.
export function cups(b, t, { gap, loaf = 0, hours = "night", hands = false }) {
  const base = still(`cups${hours}`, (q) => {
    q.r(0, 0, W, H, hours === "night" ? "#17152a" : "#6a5a52");
    for (let i = 0; i < 26; i++) q.r((i * 97) % W, (i * 31) % 66, 1, 1, "#6a76a8");
    q.r(0, 78, W, 102, WOOD[2]).r(0, 78, W, 3, WOOD[4]).r(0, 81, W, 2, WOOD[3]);
    for (let y = 98; y < 180; y += 22) q.r(0, y, W, 1, WOOD[1]).r(0, y + 1, W, 1, WOOD[3]);
    q.ell(160, 62, 3, 9, WARM[4]).r(156, 70, 8, 18, PAPER[2]).r(150, 87, 20, 4, WOOD[1]);
  });
  b.img(base, 0, 0);
  const cup = (x, c, d) => {
    b.g.globalAlpha = 0.35;
    b.ell(x + 4, 144, 24, 5, "#0f0c14");
    b.g.globalAlpha = 1;
    b.r(x - 19, 106, 38, 36, "#2a1a20").r(x - 18, 107, 36, 34, c).r(x - 18, 107, 6, 34, d).ell(x, 107, 18, 5, "#2a1a20").ell(x, 107, 16, 4, "#6b4630").ell(x - 3, 106, 7, 1, "#a8795a");
    const s = Math.sin(t * 1.4 + x);
    b.g.globalAlpha = 0.22;
    b.line(x - 4, 96, x - 2 + s * 3, 80, "#ffffff", 2).line(x + 5, 95, x + 4 - s * 3, 74, "#ffffff", 2);
    b.g.globalAlpha = 1;
  };
  cup(160 - gap / 2 - 19, "#3f4a78", "#6473a8");
  cup(160 + gap / 2 + 19, "#c98a4b", "#e8b57a");
  if (hands) {
    b.img(sleeved("theresa"), 160 + gap / 2 + 24, 112);
  }
  if (loaf) bread(b, 160, 158, loaf);
  glow(b, 160, 66, 130, "255,190,112", 0.42);
}
// One loaf. `cut` goes from whole to two pieces, `lean` says which is bigger.
export function bread(b, x, y, cut, lean = 0) {
  const gap = Math.max(0, cut - 0.35) * 46;
  const half = (cx, w, side) => {
    b.ell(cx, y, w + 1, 21, "#4a2a1c").ell(cx, y - 1, w, 19, "#b06a34").ell(cx - 2, y - 5, w - 6, 12, "#d18d4c").ell(cx - 5, y - 9, w - 16, 4, "#eeb872");
    for (let i = -1; i < 2; i++) b.line(cx + i * 13 - 4, y - 13, cx + i * 13 + 5, y - 5, "#f6dba8", 2);
    if (gap) for (let j = -15; j < 16; j++) b.r(side > 0 ? cx - w + Math.abs(j) / 4 : cx + w - 7 - Math.abs(j) / 4, y + j, 7, 1, j % 5 ? "#f6e3bd" : "#dcbf8c");
  };
  if (!gap) return half(x, 56, 0);
  half(x - 28 - gap - lean * 6, 32 - lean * 9, -1);
  half(x + 28 + gap - lean * 6, 32 + lean * 9, 1);
}
// The screen at home, with one word on it.
export function screen(b, t, { word, who, sheet, warm = 0 }) {
  b.r(0, 0, W, H, "#1b1626").r(0, 150, W, 30, WOOD[0]).r(0, 150, W, 1, WOOD[2]);
  b.r(62, 16, 196, 136, "#2b2733").r(64, 18, 192, 2, "#4a4458").r(70, 24, 180, 120, "#0d0b13");
  b.r(74, 28, 172, 112, "#5b6a94").r(74, 84, 172, 56, "#3f5a3f").r(90, 56, 62, 54, WOOD[3]).spans(121, 38, Array.from({ length: 18 }, (_, i) => 10 + i * 4), "#8a4a34").r(112, 84, 18, 26, WOOD[1]);
  b.ell(186, 92, 22, 22, WOOD[1]).ell(186, 92, 17, 17, "#4d6a55");
  const a = t * 0.5;
  for (let i = 0; i < 4; i++) b.line(186 - Math.cos(a + i * 0.785) * 21, 92 - Math.sin(a + i * 0.785) * 21, 186 + Math.cos(a + i * 0.785) * 21, 92 + Math.sin(a + i * 0.785) * 21, WOOD[1], 2);
  b.r(74, 124, 172, 16, "#3f6f94");
  if (who) put(b, sheet[who.face][who.step || 0], who.x, who.y, 1);
  if (warm) glow(b, 160, 84, 190, "255,226,170", warm);
  b.g.globalAlpha = 0.35;
  for (let y = 24; y < 144; y += 2) b.r(70, y, 180, 1, "#0d0b13");
  b.g.globalAlpha = 1;
  if (word) b.r(116, 72, 88, 20, "#0d0b13").r(116, 72, 88, 1, "#e9e6ee").r(116, 91, 88, 1, "#e9e6ee").tiny(word, 160, 77, word === "SAVED" ? "#9ff0c4" : "#ffffff", 2);
  b.r(96, 152, 58, 12, "#2b2733").r(146, 157, 3, 3, word === "SAVED" ? "#6fd68a" : "#e79a4c");
  glow(b, 160, 84, 170, word === "SAVED" ? "160,230,190" : "120,170,220", 0.2);
}
// Two people on a hill, one of them leaning at the last second.
export function photo(b, art, x, y, k = 1, lean = 1) {
  const { g } = b;
  g.save();
  g.translate(x, y);
  g.rotate(-0.03);
  g.scale(k, k);
  b.r(-71, -56, 142, 124, "#0f0c14").r(-70, -57, 140, 122, "#fffaf0");
  g.beginPath();
  g.rect(-62, -49, 124, 88);
  g.clip();
  ["#5d6ba0", "#8f7fae", "#d98f86", "#f6b98a", "#ffdca0"].forEach((c, i) => b.r(-62, -49 + i * 13, 124, 14, c));
  b.ell(6, 14, 15, 15, "#fff3cf").r(-62, 14, 124, 30, "#4a5a3c").spans(0, 8, Array.from({ length: 8 }, (_, i) => 60 + i * 10), "#5b6d47");
  const sit = (s, m) => (s.look ? s.look(m, false, false, true) : s.down[0]);
  const me = sit(art.me, "shy");
  g.drawImage(me, -30 - me.width / 2, 46 - me.height);
  g.save();
  const her = sit(art.guest("ciri"), "warm");
  g.translate(4 - lean * 7, 46);
  g.rotate(-0.16 * lean);
  g.drawImage(her, -her.width / 2, -her.height);
  g.restore();
  g.restore();
}
export { reaching, shade, clamp };
