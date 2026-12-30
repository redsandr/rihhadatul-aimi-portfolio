// What Sebas carries. Nothing here is loot: each thing was handed over by
// somebody, in a conversation, and the bag only remembers it. Everything is
// worked out from what has already happened, so an old save has its things too.
import { friends } from "./bonds.js";
import { sprite } from "./town/brush.js";

// Satay he has had wrapped, and how much of that he has eaten: zul-w1, zul-e1,
// and so on, for as long as there's a stall.
export const parcels = (flags, what = "w") => {
  let n = 0;
  while (flags.has(`zul-${what}${n + 1}`)) n++;
  return n;
};

// Food that somebody hands over in the middle of a talk really goes in the bag.
export const PACKED = { "prep-th": "bread" };

const WOOD = ["#49332f", "#785044", "#a87556", "#c9946a"];
const STEEL = ["#3d4155", "#5f6679", "#8b91a0", "#c9d6e2"];
const GOLD = ["#8a6330", "#c4a05a", "#ffcf86"];
const RED = ["#6b2430", "#96332f", "#bd4a3c", "#d97056"];
const GREEN = ["#3c4636", "#5b7a58", "#7d9c6b"];
const PAPER = ["#b99a76", "#d8c19a", "#f2e4c4"];

// 28 by 28 pictures, all lit from the same side.
const ART = {
  cigarette: (b) => {
    b.line(5, 19, 18, 12, PAPER[2], 3).line(18, 12, 23, 9, "#c9946a", 3);
    b.r(4, 19, 3, 3, RED[2]).r(4, 14, 1, 3, "#8b91a0").r(5, 10, 1, 3, "#8b91a0").r(4, 7, 1, 2, "#8b91a0");
  },
  tins: (b) => {
    b.r(9, 2, 10, 2, STEEL[1]).r(6, 4, 2, 21, STEEL[1]).r(20, 4, 2, 21, STEEL[1]);
    [["#efeae0", "#cfc9bb"], ["#6f9a78", "#4d7458"], ["#5f86b8", "#42618c"]].forEach(([a, d], n) => {
      const h = n === 2 ? 8 : 6;
      b.r(7, 5 + n * 6, 14, h, "#1d1724").r(8, 6 + n * 6, 12, h - 2, a).r(8, 4 + n * 6 + h - 1, 12, 1, d).r(17, 7 + n * 6, 2, h - 3, d);
    });
  },
  sword: (b) => {
    b.line(6, 21, 21, 4, STEEL[3], 3).line(7, 21, 21, 5, "#ffffff", 1);
    b.line(3, 15, 11, 23, GOLD[1], 2).line(3, 24, 6, 21, WOOD[0], 3).r(2, 24, 3, 3, GOLD[1]);
  },
  iron: (b) => {
    b.line(6, 21, 20, 5, STEEL[2], 3).line(8, 21, 20, 7, STEEL[1], 1);
    b.line(3, 15, 11, 23, WOOD[1], 2).line(3, 24, 6, 21, PAPER[1], 3).r(2, 24, 3, 3, WOOD[1]);
  },
  apron: (b) => {
    b.spans(14, 4, [8, 8, 8, 10], PAPER[1]).r(9, 2, 1, 4, WOOD[1]).r(18, 2, 1, 4, WOOD[1]);
    b.r(5, 9, 18, 15, PAPER[2]).r(5, 22, 18, 2, PAPER[0]).r(8, 17, 12, 1, PAPER[0]);
    b.tiny("BOSS", 14, 11, RED[1]);
  },
  coin: (b) => b.ell(14, 14, 9, 9, GOLD[0]).ell(14, 13, 8, 8, GOLD[1]).ell(13, 12, 5, 5, GOLD[2]).ell(14, 13, 3, 3, GOLD[1]),
  pills: (b) => {
    b.r(8, 4, 12, 4, PAPER[2]).r(8, 7, 12, 1, PAPER[0]);
    b.r(7, 9, 14, 15, "#a8453d").r(7, 9, 3, 15, "#d97056").r(8, 13, 12, 7, PAPER[2]).r(10, 15, 8, 1, RED[1]).r(10, 17, 5, 1, PAPER[0]);
  },
  bell: (b) => {
    b.r(12, 3, 4, 4, RED[2]).spans(14, 7, [6, 10, 12, 14, 14, 14, 16, 16, 18, 18, 20], GOLD[1]);
    b.r(8, 9, 2, 8, GOLD[2]).r(4, 18, 20, 2, GOLD[0]).ell(14, 21, 2, 2, GOLD[0]);
  },
  goatbell: (b) => {
    b.r(7, 3, 14, 3, WOOD[1]).r(9, 6, 10, 15, "#8f765f").r(7, 14, 14, 8, "#8f765f").r(9, 6, 2, 14, "#c9a86f").r(7, 21, 14, 2, "#5b4a4a").r(12, 23, 4, 3, STEEL[0]);
    b.tiny("11", 14, 13, "#3b2c2b");
  },
  badge: (b) => {
    b.ell(14, 13, 10, 10, "#7f6bb0").ell(13, 12, 8, 8, "#a493cf").r(8, 11, 12, 5, PAPER[2]).r(9, 13, 3, 1, RED[1]).r(13, 12, 1, 3, GREEN[1]).r(14, 12, 2, 1, GREEN[1]).r(14, 14, 2, 1, GREEN[1]).r(17, 13, 2, 1, RED[1]);
  },
  tape: (b) => {
    b.r(3, 7, 22, 15, "#3b3441").r(3, 7, 22, 2, "#6b6074").r(6, 10, 16, 6, "#d2566a").ell(10, 13, 2, 2, PAPER[2]).ell(18, 13, 2, 2, PAPER[2]).r(8, 19, 12, 3, "#231a24");
  },
  map: (b) => {
    b.r(4, 5, 20, 18, PAPER[1]).r(4, 5, 20, 1, PAPER[2]).r(10, 5, 1, 18, PAPER[0]).r(17, 5, 1, 18, PAPER[0]);
    b.line(6, 19, 13, 14, RED[1]).line(13, 14, 21, 9, RED[1]).r(20, 7, 3, 3, RED[2]).ell(19, 10, 4, 3, WOOD[2]).ell(19, 10, 3, 2, PAPER[1]);
  },
  box: (b) => {
    b.block(4, 6, 20, 6, 12, ["#231a24", "#49332f", "#573b37", "#785044", "#a87556"]);
    for (const [x, y] of [[4, 6], [21, 6], [4, 21], [21, 21]]) b.r(x, y, 3, 3, GOLD[1]);
    b.ell(14, 17, 4, 4, GOLD[1]).ell(14, 17, 2, 2, "#3b2c2b");
  },
  whiskas: (b) => {
    b.r(6, 4, 16, 21, "#7d58a6").r(6, 4, 3, 21, "#a884cc").r(19, 4, 3, 21, "#5b3f7d").r(6, 3, 16, 2, "#e9e6ee").r(6, 5, 16, 1, "#5b3f7d");
    b.ell(14, 13, 5, 3, PAPER[2]).r(18, 11, 3, 2, PAPER[2]).r(18, 14, 3, 2, PAPER[2]).r(11, 12, 1, 1, "#5b3f7d").r(9, 20, 10, 2, PAPER[1]);
  },
  plaster: (b) => b.r(3, 9, 22, 11, "#1d1724").r(4, 10, 20, 9, "#f0e6d0").r(10, 10, 8, 9, "#e2c9a4").r(13, 11, 2, 7, "#e0a04c").r(11, 13, 6, 2, "#e0a04c").r(12, 15, 4, 1, "#e0a04c"),
  fishball: (b) => b.ell(14, 15, 8, 7, "#8a5f42").ell(14, 14, 8, 7, "#c99a68").ell(12, 12, 4, 3, "#f0d3a0").r(17, 17, 2, 1, "#8a5f42").r(10, 18, 2, 1, "#8a5f42"),
  leaf: (b) => {
    b.spans(14, 4, [2, 4, 7, 9, 11, 12, 12, 12, 11, 11, 10, 8, 6, 4], GREEN[1]).r(13, 5, 1, 19, GREEN[2]).line(13, 12, 9, 9, GREEN[2]).line(14, 14, 18, 11, GREEN[2]).r(13, 18, 2, 6, GREEN[0]);
  },
  pocket: (b) => {
    b.r(5, 5, 18, 13, "#33354a").spans(14, 18, [18, 16, 14, 10], "#33354a").r(5, 5, 18, 3, "#4a4d66");
    for (let i = 0; i < 8; i++) b.r(7 + i * 2, 12 + (i % 2), 1, 2, RED[2]);
    b.r(22, 9, 1, 7, GOLD[1]).r(21, 7, 3, 2, STEEL[3]);
  },
  card: (b) => {
    b.r(4, 6, 20, 16, PAPER[2]).r(4, 21, 20, 1, PAPER[0]).r(9, 14, 10, 4, "#d2566a").r(9, 14, 10, 1, "#f6d3d8").r(13, 10, 2, 4, PAPER[1]).r(13, 8, 2, 2, GOLD[2]);
    b.r(20, 6, 4, 4, PAPER[0]);
  },
  helmet: (b) => {
    b.spans(14, 5, [10, 14, 17, 19, 20, 21, 21, 21, 21], "#e08aa5").spans(14, 14, [21, 21, 20, 18], "#b8607f").r(13, 11, 12, 5, "#2b3a52").r(14, 12, 6, 1, "#8fb4c9").r(7, 7, 5, 2, "#f6c3d2");
  },
  whistle: (b) => {
    b.r(13, 8, 11, 5, STEEL[2]).r(13, 8, 11, 1, STEEL[3]).ell(10, 14, 6, 6, STEEL[2]).ell(9, 13, 4, 4, STEEL[3]).ell(10, 14, 2, 2, "#1d1724").line(4, 12, 6, 4, RED[2], 2);
  },
  floater: (b) => {
    b.r(13, 2, 1, 7, STEEL[1]).ell(14, 14, 6, 6, PAPER[2]).r(8, 14, 13, 1, "#1d1724");
    for (let y = 8; y < 14; y++) b.r(14 - (y - 7), y, (y - 7) * 2, 1, RED[2]);
    b.r(13, 20, 1, 5, STEEL[1]);
  },
  gloves: (b) => {
    for (const x of [4, 15]) b.r(x, 9, 9, 13, "#4f6a62").r(x, 9, 2, 13, "#6f8c78").r(x, 19, 9, 3, RED[2]).r(x, 6, 2, 3, "#4f6a62").r(x + 3, 5, 2, 4, "#4f6a62").r(x + 6, 6, 2, 3, "#4f6a62");
  },
  page: (b) => {
    b.r(6, 3, 16, 22, PAPER[2]).r(6, 24, 16, 1, PAPER[0]);
    for (let y = 6; y < 22; y += 3) b.r(8, y, 10 - (y % 4), 1, "#8f765f");
    b.r(20, 11, 1, 5, RED[2]).r(18, 13, 4, 1, RED[2]);
    for (let y = 4; y < 24; y += 2) b.r(11 + (y % 4 ? 1 : 0), y, 2, 1, "#8b849155");
  },
  photo: (b) => {
    b.r(3, 5, 22, 19, "#f2ede2").r(3, 23, 22, 1, PAPER[0]).r(5, 7, 18, 12, "#22283d").r(5, 15, 18, 4, "#3c4636").r(10, 10, 6, 7, "#785044").r(12, 13, 2, 2, "#ffc66d").ell(20, 9, 1, 1, PAPER[2]);
  },
  us: (b) => {
    b.r(3, 4, 22, 21, "#fffaf0").r(3, 24, 22, 1, PAPER[0]).r(5, 6, 18, 14, "#d98f86").r(5, 6, 18, 5, "#8f7fae").r(5, 15, 18, 5, "#5b6d47").ell(14, 13, 3, 3, "#fff3cf");
    b.r(9, 13, 4, 6, "#231e2d").r(10, 10, 3, 3, "#ecc0a0").r(10, 9, 3, 2, "#17141f").r(14, 13, 4, 6, "#e4dfd4").r(13, 10, 3, 3, "#ecc0a0").r(13, 9, 4, 2, "#dfe3ea");
  },
  // The ward, in crayon, with a door in it, and the door open.
  drawing: (b) => b.r(3, 5, 22, 18, "#2a2a3c").r(4, 6, 20, 16, "#f3ead2").r(6, 8, 7, 5, "#8fb0c8").r(9, 8, 1, 5, "#f3ead2").r(16, 9, 6, 11, "#5f8f5a").r(17, 10, 4, 10, "#f0c65a").r(6, 17, 3, 3, "#d8a23a").r(7, 15, 1, 2, "#c9793a").r(11, 17, 2, 3, "#5a5262").r(4, 20, 20, 1, "#b98a5e"),
  lighter: (b) => b.r(9, 5, 10, 19, "#2a2a3c").r(10, 6, 8, 17, STEEL[2]).r(10, 6, 2, 17, STEEL[3]).r(10, 11, 8, 1, STEEL[1]).r(11, 15, 6, 4, STEEL[1]),
  pen: (b) => b.line(6, 21, 20, 7, "#3f7a8c", 4).line(7, 20, 19, 8, "#7fb3bf", 1).line(4, 24, 6, 21, STEEL[3], 2).r(20, 5, 4, 4, "#2b4a56"),
  cup: (b) => {
    b.r(8, 7, 12, 15, "#b9d2d6").r(9, 10, 10, 11, "#3b2620").r(9, 10, 10, 2, "#7a4a37").r(8, 7, 1, 14, "#ffffff").r(6, 23, 16, 2, PAPER[1]).r(8, 21, 12, 2, "#8fb4c9");
  },
  sticker: (b) => {
    b.r(3, 7, 22, 14, GOLD[1]).r(3, 7, 22, 2, GOLD[2]).r(5, 11, 18, 8, "#1d1724").tiny("CARE", 14, 13, GOLD[2]).r(22, 18, 3, 3, PAPER[2]);
  },
  mint: (b) => {
    b.spans(14, 17, [12, 12, 11, 10, 9, 8, 8], "#a8584a").r(8, 17, 12, 2, "#c9786a").r(13, 8, 2, 9, GREEN[0]);
    for (const [x, y] of [[9, 8], [16, 6], [8, 13], [17, 11], [12, 4]]) b.ell(x + 1, y, 3, 2, GREEN[1]).r(x, y - 1, 2, 1, GREEN[2]);
  },
  stars: (b) => {
    b.r(3, 4, 22, 20, "#22283d").r(3, 4, 22, 1, "#303c59");
    const p = [[6, 18], [10, 13], [15, 14], [18, 9], [22, 7]];
    p.forEach(([x, y], i) => (i && b.line(...p[i - 1], x, y, "#5f6679"), b.r(x, y, 2, 2, GOLD[2])));
    b.r(8, 8, 1, 1, PAPER[2]).r(20, 18, 1, 1, PAPER[2]).r(13, 20, 1, 1, PAPER[2]);
  },
  umbrella: (b) => b.spans(14, 5, [4, 10, 15, 19, 21, 23, 24], STEEL[1]).r(6, 8, 8, 1, STEEL[2]).r(13, 12, 2, 11, WOOD[1]).r(10, 22, 5, 2, WOOD[1]),
  zulplate: (b) => {
    b.ell(14, 15, 11, 6, "#8b91a0").ell(14, 14, 11, 6, "#dfe6ee").ell(14, 14, 7, 3, "#c9d6e2").ell(14, 14, 6, 2, "#eef4f8").r(23, 11, 2, 2, "#8b91a0");
  },
  bread: (b) => {
    b.ell(14, 16, 11, 7, "#785044").ell(14, 15, 10, 6, "#a87556").ell(13, 13, 7, 3, "#c9946a");
    for (const x of [8, 13, 18]) b.line(x, 14, x + 3, 10, "#e7c99a");
    b.r(22, 12, 3, 7, "#f2e4c4").r(22, 13, 2, 5, "#fff6e0");
  },
  sate: (b) => {
    for (const y of [8, 14, 20]) {
      b.line(3, y + 1, 25, y - 3, "#c9946a");
      for (let i = 0; i < 4; i++) b.r(7 + i * 4, y - 1 - Math.round(i * 0.7), 3, 4, i % 2 ? "#785044" : "#96583a");
    }
  },
  herbs: (b) => {
    for (let i = -3; i < 4; i++) b.line(14 + i, 18, 14 + i * 3, 5 + Math.abs(i), i % 2 ? GREEN[1] : GREEN[2], 2);
    for (const [x, y] of [[6, 6], [13, 4], [20, 6]]) b.r(x, y, 3, 3, PAPER[2]).r(x + 1, y + 1, 1, 1, GOLD[2]);
    b.r(10, 17, 8, 3, RED[2]).r(12, 20, 4, 5, GREEN[0]);
  },
  cups: (b) => {
    for (const x of [3, 11, 19]) b.r(x, 10, 7, 11, "#b9d2d6").r(x + 1, 13, 5, 7, "#3b2620").r(x, 10, 1, 10, "#ffffff");
    b.r(2, 22, 25, 2, WOOD[2]);
  },
  fan: (b) => {
    for (let y = 0; y < 14; y++) b.r(14 - Math.round(4 + Math.sqrt(y) * 2), 4 + y, Math.round(8 + Math.sqrt(y) * 4), 1, y % 2 ? "#c9a45a" : "#a07c3c");
    for (let i = 0; i < 6; i++) b.r(4 + i * 4, 6 + (i % 3), 1, 11, "#e4c67e");
    b.r(4, 17, 20, 2, WOOD[1]).r(13, 18, 3, 8, WOOD[2]).r(13, 18, 1, 8, WOOD[3]);
  },
  paints: (b) => {
    b.r(3, 6, 22, 17, "#231a24").r(4, 7, 20, 15, "#e9e6ee").r(4, 7, 20, 1, "#ffffff");
    ["#a8352a", "#d9893a", "#f0c04a", "#5b7a58", "#3f8a7a", "#33466e", "#7f6bb0", "#573b37"].forEach((c, i) => b.r(6 + (i % 4) * 4, 9 + (i >> 2) * 5, 3, 3, c));
    b.r(6, 12, 3, 0, "#fff").line(8, 26, 23, 19, WOOD[2], 2).r(22, 18, 3, 2, "#33466e");
  },
  rope: (b) => {
    for (const [y, w] of [[20, 10], [15, 9], [10, 8]]) b.ell(14, y, w, 4, "#8a6b3c").ell(14, y - 1, w - 1, 3, "#c9a45a").ell(14, y - 1, w - 4, 1, "#6b5230");
    b.line(22, 19, 26, 24, "#c9a45a", 2);
  },
  thread: (b) => {
    b.r(8, 4, 12, 3, WOOD[3]).r(8, 21, 12, 3, WOOD[2]).r(9, 7, 10, 14, RED[1]);
    for (let y = 8; y < 21; y += 2) b.r(9, y, 10, 1, RED[2]);
    b.r(9, 7, 2, 14, RED[3]).line(19, 18, 25, 24, RED[2]);
  },
  film: (b) => {
    b.r(6, 7, 12, 16, "#231a24").r(7, 8, 10, 14, GOLD[1]).r(7, 12, 10, 5, "#231a24").tiny("36", 12, 13, PAPER[2]).r(9, 4, 6, 3, STEEL[1]).r(18, 9, 6, 12, "#4a3428");
    for (let y = 10; y < 20; y += 3) b.r(22, y, 1, 2, PAPER[1]);
  },
  noodles: (b) => {
    b.ell(14, 13, 11, 4, "#f2e4c4").ell(14, 13, 9, 3, "#c98a4b").r(8, 12, 5, 2, "#ffe9a8").r(14, 13, 6, 1, "#ffe9a8").ell(18, 12, 3, 2, "#fff7e4").r(18, 11, 1, 1, GOLD[1]);
    b.spans(14, 15, [22, 22, 21, 19, 17, 14, 10], "#4f6a8a").r(5, 17, 18, 1, "#e9e6ee").r(10, 5, 1, 4, "#c9d6e2").r(15, 3, 1, 5, "#c9d6e2").line(20, 10, 26, 3, WOOD[2]);
  },
  salt: (b) => {
    b.spans(14, 8, [10, 13, 15, 17, 18, 18, 18, 18, 18, 18, 17, 16, 15], PAPER[1]).r(6, 11, 2, 8, PAPER[2]).r(9, 4, 10, 4, PAPER[1]).r(8, 7, 12, 2, RED[2]).r(5, 6, 4, 2, RED[2]).r(19, 6, 4, 2, RED[2]);
    b.tiny("11", 14, 13, WOOD[0]);
  },
  redlight: (b) => {
    b.line(8, 22, 16, 13, STEEL[0], 6).line(8, 21, 16, 12, STEEL[1], 3).ell(18, 10, 5, 5, "#5b1f2a").ell(18, 10, 4, 4, "#e0463c").ell(17, 9, 2, 2, "#ff9d86");
    b.r(23, 5, 2, 1, "#e0463c").r(24, 9, 2, 1, "#e0463c").r(20, 3, 1, 2, "#e0463c");
  },
  stamps: (b) => {
    for (const [x, y] of [[4, 4], [15, 4], [4, 15], [15, 15]]) {
      b.r(x, y, 10, 10, PAPER[2]).r(x + 1, y + 1, 8, 8, "#33466e").r(x + 2, y + 6, 6, 2, WOOD[2]).r(x + 4, y + 2, 1, 4, PAPER[2]).r(x + 5, y + 3, 2, 3, PAPER[1]);
    }
  },
};
const drawn = {};
export const picture = (id) =>
  (drawn[id] ||= sprite(28, 28, (b) => ART[id](b)).toDataURL());
// The same thing, the size it has in somebody's hands.
const LONG = new Set(["sword", "iron"]);
const held = {};
export const image = ({ id, art = id }) => {
  if (held[art]) return held[art];
  const n = LONG.has(art) ? 26 : 14;
  return (held[art] = sprite(n, n, (b) => {
    b.g.imageSmoothingEnabled = false;
    b.g.drawImage(sprite(28, 28, (q) => ART[art](q)), 0, 0, n, n);
  }));
};

const f = (...ids) => (k) => ids.every((id) => k.has(id));

// from: who gave it. has / gone: when it comes and goes.
// says: what they said about it. looks: what he thinks, one at a time.
// use: a button, a sound, and what happens.
export const things = [
  {
    id: "cigarette", from: "sebastian", name: "Sebastian’s cigarette", has: f("case-seb"),
    note: "From his last pack.",
    says: "I don’t share these. I’m sharing these.",
    looks: ["I don’t smoke it. I check that it’s there, the way you check a door.", "It’s a bit bent now. So was he, and he came in and sat down anyway."],
    use: ["Put it behind my ear", "cloth", ["Lucky there, he said. The cook asked me if I was a carpenter."]],
  },
  {
    id: "silver", art: "sword", from: "ciri", name: "The silver sword", has: f("r5"),
    note: "It’s a loan. She took the iron one.",
    says: "I like knowing it’s in a house with a kettle.",
    looks: ["It weighs less than I expected and more than I’d like.", "There’s a nick near the guard. She never said from what, and she knew I’d see it."],
    use: ["Draw it a little", "swing", ["It hums. Very quietly. I put it back before the neighbours did."]],
  },
  {
    id: "iron", now: true, from: "theresa", name: "Theresa’s iron sword", has: f("r5-iron"), gone: f("r5"),
    note: "For Ciri. It hung over the mill door.",
    says: "You shouldn’t be able to lift one without noticing.",
    looks: ["There’s a clean cloth round the handle. For the ribs, not for me."],
  },
  {
    id: "dockleaf", art: "leaf", from: "theresa", name: "A dock leaf", has: f("t3"),
    note: "For nettle hands.",
    says: "Give me your hand. ... There. Better?",
    looks: ["I should have thrown it away. I pressed it between January and February.", "It’s dry now. My hand still remembers which finger."],
    use: ["Smell it", "leaf", ["Grass, and a little bit of her kitchen."]],
  },
  {
    id: "pocket", hands: false, from: "theresa", name: "A mended pocket", has: f("t5"),
    note: "She found the hole all my receipts fell through.",
    says: "You’re the least careless man I’ve met. You’ve a hole. It’s different.",
    looks: ["Red thread on a black coat. She said it was the only colour she had. She has nine colours.", "Nothing has fallen out since. I keep checking, because then I get to see the stitches."],
  },
  {
    id: "crossmap", hands: false, art: "map", from: "ciri", name: "The road map", has: f("r2"),
    note: "I drew it. She wouldn’t take it.",
    says: "You keep it. Then I’ve got to come with you.",
    looks: ["The coffee ring is somewhere north-east of the world.", "She added a cow. It has a sword."],
  },
  {
    id: "tornpage", art: "page", from: "sebastian", name: "A torn page", has: f("w2"),
    note: "From a file called The man at the mailbox. No name on it.",
    says: "I don’t write down what a man hasn’t told me himself.",
    looks: ["It’s got the whole case on it. The time, the place, the hood. And then a line, and nothing on the line.", "He pressed hard. You can feel where he didn’t write it."],
  },
  {
    id: "lastlighter", hands: false, art: "lighter", from: "sebastian", name: "An empty lighter", has: f("posted", "w1", "fin"),
    note: "“So one of us quits.”",
    says: "Sebastian.",
    looks: ["It doesn’t light. That’s what it’s for."],
    use: ["Try it", "click", ["Nothing. Good."]],
  },
  {
    id: "sheet", art: "page", name: "A sheet of music", has: f("s-tune"),
    note: "Four notes in pencil. The rest in somebody else’s handwriting.",
    looks: ["I played four notes. It knew the other eleven.", "There’s a coffee ring on it. The piano’s been drinking."],
  },
  {
    id: "us", hands: false, from: "ciri", name: "The two of us, on a hill", has: f("has-photo"),
    note: "Ten seconds. She leaned on the last one.",
    says: "What do I do with my face?",
    looks: ["Neither of us is looking at the camera. It’s the best one on the roll.", "It’s the only proof there was a night like that.", "I look tired. I look happy. I didn’t know I could do both."],
  },
  {
    id: "apron", from: "cook", name: "An apron that says BOSS", has: f("gr"),
    note: "For five plates out of five.",
    says: "Don’t get ideas, it came like that.",
    looks: ["It smells like smoke and promotion.", "My eyebrows grew back. The apron stayed."],
    use: ["Put it on", "cloth", ["For a second the whole street needed something from me. I took it off."]],
  },
  {
    id: "coin", from: "cahara", name: "Cahara’s coin", has: f("ch"),
    note: "He doesn’t want to decide things with it any more.",
    says: "I trust gravity, and only on Tuesdays!",
    looks: ["Worn nearly smooth on both sides. I can’t tell which one I’m looking at. He never let me check."],
    use: ["Flip it", "tap", ["Heads.", "Heads.", "Heads again. What are the odds. I’m starting to think he knew the odds."]],
  },
  {
    id: "pills", from: "fran", name: "Fran’s bottle", has: f("fran-met"),
    note: "You don’t swallow them. You only shake the bottle.",
    says: "Don’t mind the tall ones. They’re just sad.",
    looks: ["The label has been drawn on. It says “for seeing”.", "It’s mostly buttons. I counted. It’s all buttons."],
    use: ["Shake it", "drops", ["Nothing changed. I checked behind the wardrobe anyway."]],
  },
  {
    id: "midnight", art: "bell", from: "fran", name: "Mister Midnight’s bell", has: f("case-fran"),
    note: "He says I may have it.",
    says: "He says you have kind hands and an untidy mind.",
    looks: ["Small enough for a cat who doesn’t want to be found."],
    use: ["Ring it", "bell", ["Lyusha looked at me as if I’d read her diary."]],
  },
  {
    id: "badge", from: "fran", name: "An ASSISTANT badge", has: f("fran-badge"),
    note: "She made it. The second S is a snake.",
    says: "That’s where I keep the good ones, too.",
    looks: ["I wear it on the inside of the jacket. I’ve never been this qualified."],
  },
  {
    id: "ashtape", art: "tape", from: "ashley", name: "Ashley’s tape", has: f("tape-flat"),
    note: "You can play it from Missions, under Tapes.",
    says: "It’s about us. Well, it isn’t, but I’ve decided.",
    looks: ["There’s a sticker over an older sticker. The older one says ANDY’S. DO NOT."],
  },
  {
    id: "mint", from: "andrew", name: "A mint cutting", has: f("pl"),
    note: "From Basil. Who is a mint.",
    says: "If ours dies, I want to know one of them made it.",
    looks: ["It leans towards the window. I turned it round. It leaned back.", "I water it at eight in the morning. That’s the deal."],
    use: ["Water it", "water", ["There you go, Basil the Second."]],
  },
  {
    id: "box", from: "courier", name: "The box nobody sent", has: f("parcel"),
    note: "Brass corners, three rings, no address.",
    says: "Sign nothing. I don’t want it linked to me.",
    looks: ["It’s warm on the side that faces me."],
    use: ["Shake it", "knock", ["It shook back. I’m putting it down now."]],
  },
  {
    id: "sticker", from: "courier", name: "A HANDLE WITH CARE sticker", has: f("xp"),
    note: "His last one.",
    says: "I ran out of boxes that needed it.",
    looks: ["I stuck it on the laptop first. Then I moved it to the coat."],
  },
  {
    id: "glass", hands: false, art: "cup", from: "barista", name: "Your own glass", has: f("sg"),
    note: "It stays on the top shelf, and it’s yours when you come in.",
    says: "It was his. It’s the only one without a chip.",
    looks: ["You can see the maker’s mark if you finish the coffee. I always finish the coffee.", "He washed it twice before he gave it to me, and he only washes things once."],
  },
  {
    id: "whistle", from: "guard", name: "A deputy’s whistle", has: f("owl"),
    note: "Second in command, after the owl.",
    says: "Only in an emergency. Or if you’re bored. Not after ten.",
    looks: ["Engraved: PROPERTY OF THE NEIGHBOURHOOD. That’s me, I suppose. I’m in it."],
    use: ["Blow it", "bird", ["Somewhere up the street a chair fell over. “COMING!”"]],
  },
  {
    id: "float", art: "floater", from: "fisher", name: "A hand-carved float", has: f("fs"),
    note: "Forty years old, and it never once caught anything by itself.",
    says: "You don’t watch the water. You watch this. The water does what it likes.",
    looks: ["The red’s been painted over so many times it’s round again.", "It’s on my desk. I look at it when a number won’t come."],
  },
  {
    id: "gloves", from: "nenek", name: "Gloves with no fingers", has: f("so-2"),
    note: "So I can type in them.",
    says: "I left the fingers out. I’ve seen what you do with yours all night.",
    looks: ["The left one is a size bigger. She says it isn’t.", "She measured my hands without me noticing. Twenty years of practice at not being noticed."],
    use: ["Put them on", "cloth", ["Warm. I typed the word “warm” to check."]],
  },
  {
    id: "page", from: "student", name: "Page sixty-one", has: f("pg"),
    note: "The first print, with the tyre mark on it.",
    says: "The new one’s in the thesis. This one’s the one that got away.",
    looks: ["In the margin, in pencil: “Good.” With the full stop.", "I also file it under evidence."],
  },
  {
    id: "photo", from: "photographer", name: "The crooked photo", has: f("ph"),
    note: "The mill, from where you stand when you don’t want to go home yet.",
    says: "I made two. One for the window, one for whoever took it.",
    looks: ["The lit window is a bit left of the middle. That’s where I was looking.", "You can’t see her in it. You can see that somebody’s in."],
  },
  {
    id: "helmet", from: "driver", name: "The pink helmet", has: f("rd"),
    note: "It was never for customers.",
    says: "It was my daughter’s size, once. Now it’s yours. Don’t argue, it’s the law.",
    looks: ["There’s a sticker of a rabbit inside, where only the wearer knows.", "It fits. I’m not telling anybody it fits."],
  },
  {
    id: "pen", from: "nurse", name: "A pen that works", has: f("umbrella-back"),
    note: "The only one in the hospital.",
    says: "Eleven people have tried to steal it. I’m giving it to you so they stop.",
    looks: ["It says WARD 4 and, in smaller letters, HANDS OFF.", "I signed one thing with it. It felt like a prescription."],
  },
  {
    id: "goatbell", from: "keeper", name: "Eleven’s old bell", has: f("gt"),
    note: "The spare. She hangs the new one up too.",
    says: "If you ever want to be fetched, you hang it where somebody can find it.",
    looks: ["There’s a tooth mark in it. Goats.", "I haven’t hung it anywhere. I know which hook I’d use."],
    use: ["Ring it", "goat", ["That was the bell. That was NOT me. She’s behind me, isn’t she."]],
  },
  {
    id: "stars", from: "stars", name: "A chart with a skewer in it", has: f("st"),
    note: "A copy of the sky, with my mistake left in.",
    says: "It’s a satellite and two aeroplanes. I’m keeping it. The sky can take a joke.",
    looks: ["Waluku. Gubug Penceng. Wuluh. I say them on the stairs now."],
  },
  {
    id: "card", from: "rider", name: "A very late birthday card", has: f("pk"),
    note: "The address is gone. He gave it to whoever looked like they needed one.",
    says: "I am very late with it. But it has kept its colours.",
    looks: ["“Many happy returns. Come home when you’re tired.” It isn’t signed.", "It isn’t my birthday. I put it on the shelf anyway, standing up."],
  },
  // --- on him only until he hands it over
  { id: "cups", now: true, from: "barista", name: "Hot coffees, to deliver", has: f("cups"), gone: f("cup-guard", "cup-nurse", "cup-fisher"), note: "The guard, the nurse, the old man by the water.", says: "Hot, please. Not warm. Hot.", looks: ["If I spill one I’m writing it off."] },
  { id: "brolly", art: "umbrella", now: true, from: "barista", name: "A grey umbrella", has: f("umbrella"), gone: f("umbrella-back"), note: "Somebody lost it in March.", looks: ["It’s somebody’s. It has the handle of a thing that’s been missed."] },
  { id: "supper", art: "sate", now: true, from: "cook", name: "Two portions, extra sauce", has: f("t1-sate"), gone: (k) => k.has("t1-sit") || k.has("t1"), note: "For the mill, while it’s hot.", says: "If it’s too hot, tell your friend it’s MY fault.", looks: ["The broth’s in its own bag. I can feel how warm it is."] },
  { id: "book", art: "page", now: true, from: "cook", name: "The cook’s book", has: f("buku-on"), gone: f("buku"), note: "Two weeks of satay, and a bank slip.", says: "There’s sauce on the second page. It’s clean sauce.", looks: ["A school notebook with a rocket on the cover. The rocket’s got sauce on it as well."] },
  { id: "wrapped", art: "sate", now: true, quiet: true, from: "cook", name: "Two portions, wrapped", has: (k) => parcels(k) > parcels(k, "e"), note: "The sauce is in its own bag. It’s for at home, on the edge of the bed.", looks: ["I can feel how warm it is through my jacket."] },
  { id: "zulplate", art: "zulplate", now: true, to: "cook", hands: false, name: "Bang Zul’s plate", has: f("zul-plate"), gone: f("zul-back"), note: "It goes back to the stall. I’ve washed it.", looks: ["White, with a chip at the edge. He’s got six of these. Five, tonight."] },
  { id: "tea", art: "herbs", now: true, name: "Herbs for Theresa", has: (k) => ["daisy", "mint", "balm"].some((h) => k.has(`t3-${h}`)), gone: f("t3"), note: "Chamomile, mint, balm. Not nettle.", looks: ["I picked nettle first. We don’t talk about it."] },
  { id: "medicine", art: "herbs", now: true, name: "Turmeric for Ciri", has: f("r5-kunyit"), gone: f("r5"), note: "Fresh, in newspaper. The nurse asked for it.", looks: ["My jacket is yellow now. Only the one pocket."] },
  { id: "tenfield", art: "sate", now: true, from: "cook", name: "Ten sticks for the field", has: f("guts-sate"), gone: f("guts-fed"), note: "Peanut on the side.", looks: ["They’re for somebody who looks at food like a locked door."] },
  { id: "ten", art: "sate", now: true, from: "cook", name: "Ten sticks for Cahara", has: f("ch-sate"), gone: f("ch"), note: "With rice, and a chilli for morale.", looks: ["He’s going to say he isn’t hungry. He’s going to say it with his mouth full."] },
];
// The one right thing for a neighbour, from finding it to handing it over.
things.push({
  id: "tins", now: true, from: "nenek", name: "Three tins", has: f("tr-back"), gone: f("tins"),
  note: "One’s got no chilli in it. One’s got two eggs. One’s bigger than the other two together.",
  says: "I say it once.",
  looks: ["It’s warm on the side that’s nearest me.", "The handle’s been mended with wire. Neatly, and more than once."],
});
for (const [who, { gift }] of Object.entries(friends))
  things.push({
    id: `for-${who}`,
    art: gift.art || { mixtape: "tape", ridegloves: "gloves" }[gift.id] || gift.id,
    now: true,
    to: who,
    name: gift.name,
    has: f(`has-${who}`),
    gone: f(`gift-${who}`),
    note: gift.note,
    looks: gift.looks,
  });
export const carried = (flags) =>
  things.filter((t) => t.has(flags) && !t.gone?.(flags));
export const keepsakes = things.filter((t) => !t.now).length;
