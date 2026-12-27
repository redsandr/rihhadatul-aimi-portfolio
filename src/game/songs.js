// More of the town's music, in the same small notation as music.js. Every one
// of these was written for this game.
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
const SLENDRO = [0, 2, 5, 7, 9];
const PELOG = [0, 1, 3, 7, 8];

export const MORE = {
  // --- the street
  lastbus: {
    bpm: 84, root: 55, scale: DORIAN, chords: [0, 3, 1, 4], swing: 0.24, passes: 3,
    parts: [
      { i: "keys", v: 0.42, p: "..*___..*___.... ..*___....*___.." },
      { i: "bass", o: -1, v: 0.8, p: "0__0..2_4__.2... 0__0..4_5__4.2.." },
      { i: "horn", o: 1, v: 0.2, free: true, in: [1, 2], p: "4_____5_7___5_4_ 2_______........ 3_____4_5___4_2_ 1_______........" },
      { i: "kick", v: 0.5, p: "x..x......x....." },
      { i: "brush", v: 0.3, p: "o.x.o.x.o.x.o.xo" },
    ],
  },
  bulbs: {
    bpm: 70, root: 60, scale: MAJOR, chords: [0, 5, 1, 4, 2, 5, 3, 4], swing: 0.2, passes: 2,
    parts: [
      { i: "pluck", v: 0.42, p: "0...4.2...1.2... 0...2.4...5.4..." },
      { i: "bass", o: -2, v: 0.7, p: "0_____2_4_______" },
      { i: "bronze", o: 1, v: 0.3, free: SLENDRO, in: [1], p: "9_____7_5___4___ 5_______........ 7_____5_4___2___ 4_______........" },
      { i: "shaker", v: 0.14, p: "..x...x...x...x." },
    ],
  },
  // Rain on tin, and nowhere to be.
  rainy: {
    bpm: 62, root: 58, scale: MAJOR, chords: [0, 2, 5, 3], swing: 0.16, passes: 3,
    parts: [
      { i: "keys", v: 0.44, p: "0.2.4...6...4.2. 0.2.4...5...4..." },
      { i: "pad", v: 0.26, p: "*_______________" },
      { i: "glass", o: 1, v: 0.2, free: true, in: [1, 2], p: "....7.....6..... ..5.......4..... ....6.....5..... ..4.......2....." },
      { i: "bass", o: -1, v: 0.5, p: "0_______....2___" },
      { i: "brush", v: 0.16, in: [2], p: "x...o...x...o..." },
    ],
  },
  downpour: {
    bpm: 74, root: 50, scale: MINOR, chords: [0, 5, 2, 6], passes: 3,
    parts: [
      { i: "drone", v: 0.28, p: "0_______________" },
      { i: "keys", o: 1, v: 0.36, p: "0.4.2.4.0.4.2.4. 0.4.2.5.0.5.2.4." },
      { i: "string", o: 1, v: 0.24, free: true, in: [1, 2], p: "4_______5_______ 7_______6___5___ 4_______2_______ 3_______________" },
      { i: "tom", v: 0.2, in: [2], p: "x.....x.....x..." },
    ],
  },
  misty: {
    bpm: 50, root: 57, scale: DORIAN, chords: [0, 6, 0, 3], passes: 3,
    parts: [
      { i: "pad", v: 0.36, p: "*_______________" },
      { i: "bronze", v: 0.24, free: PELOG, p: "4.........3..... ......5......... 7.........5..... ................" },
      { i: "flute", o: 1, v: 0.2, free: true, in: [1], p: "....4_______3___ 2___________.... ....5_______4___ 1___________...." },
    ],
  },
  frosty: {
    bpm: 58, root: 62, scale: MINOR, chords: [0, 3, 5, 0], passes: 3,
    parts: [
      { i: "glass", o: 1, v: 0.3, p: "0..2..4..7..4.2. 0..2..4..5..4..." },
      { i: "pad", v: 0.3, p: "*_______________" },
      { i: "box", o: 1, v: 0.2, free: true, in: [1, 2], p: "7_____8_7___4___ 5_______........ 4_____5_4___2___ 0_______........" },
    ],
  },
  // --- the day after
  market: {
    bpm: 104, root: 57, scale: MAJOR, chords: [0, 3, 4, 0], swing: 0.14, passes: 3,
    parts: [
      { i: "pluck", o: 1, v: 0.4, p: "0.24.42.0.24.5.4 2.45.54.2.42.1.." },
      { i: "bass", o: -1, v: 0.7, p: "0...4...0...4.2." },
      { i: "bronze", o: 1, v: 0.26, free: SLENDRO, in: [1, 2], p: "5_7_9___7_5_4___ 5___2___4_____.. 7_9_a___9_7_5___ 4___5___2_____.." },
      { i: "tom", v: 0.24, p: "x..o..x.x..o..xo" },
      { i: "shaker", v: 0.18, p: "x.ox.ox.x.ox.ox." },
    ],
  },
  noonday: {
    bpm: 78, root: 55, scale: LYDIAN, chords: [0, 1, 0, 4], passes: 3,
    parts: [
      { i: "lute", v: 0.44, p: "0..4..2.5..4.2.. 0..4..2.1..2...." },
      { i: "pad", v: 0.26, p: "*_______________" },
      { i: "flute", o: 1, v: 0.28, free: true, in: [1, 2], p: "4___6_7_____6_4_ 2___________.... 3___4_6_____4_2_ 1___________...." },
    ],
  },
  // --- the warung: a slow one with a lilt, and one for the regulars
  kopi: {
    bpm: 76, root: 58, scale: MAJOR, chords: [0, 0, 3, 4, 0, 5, 4, 0], swing: 0.12, passes: 2,
    parts: [
      { i: "lute", v: 0.4, p: "0.42.42.0.42.42. 0.42.42.1.42.4.." },
      { i: "bass", o: -1, v: 0.65, p: "0_____4_0___2_4_" },
      { i: "string", o: 1, v: 0.24, free: true, in: [0], p: "4_____5_4_2_____ 1___2___4_______ 5_____7_5_4_____ 4___3_1_........" },
      { i: "flute", o: 1, v: 0.3, free: true, in: [1], p: "7___5_4_5_______ 4___2___1_______ 3_4_5___7_5_4___ 2_______........" },
      { i: "tick", v: 0.1, p: "x.o.x.o.x.o.x.o." },
    ],
  },
  regulars: {
    bpm: 100, root: 52, scale: DORIAN, chords: [0, 0, 3, 0], swing: 0.3, passes: 3,
    parts: [
      { i: "bass", v: 0.75, p: "0_2_4_2_5_4_2_1_ 0_2_4_5_7_5_4_2_" },
      { i: "keys", o: 1, v: 0.32, p: "..*...*....*.... ...*....*...*..." },
      { i: "brush", v: 0.32, p: "x.oxx.oxx.oxx.ox" },
      { i: "pluck", o: 1, v: 0.3, free: true, in: [1, 2], p: "..4_5_7_..7_5_4_ 5___4___........ ..2_4_5_..5_4_2_ 1___0___........" },
    ],
  },
  // --- his room, late
  desk: {
    bpm: 72, root: 57, scale: MINOR, chords: [5, 3, 0, 4], swing: 0.26, passes: 3,
    parts: [
      { i: "keys", v: 0.44, p: "*___..*_....*___ *___..*_...*____" },
      { i: "bass", o: -1, v: 0.7, p: "0____...0_..4___" },
      { i: "kick", v: 0.4, p: "x......x..x....." },
      { i: "snare", v: 0.16, p: "....x.......x..." },
      { i: "box", o: 1, v: 0.18, free: true, in: [1, 2], p: "....7_5_4___.... ....4_2_1___.... ....5_4_2___.... ................" },
    ],
  },
  window: {
    bpm: 54, root: 63, scale: MAJOR, chords: [0, 4, 5, 2], passes: 3,
    parts: [
      { i: "keys", v: 0.4, p: "0.....2.4....... 2.....4.7......." },
      { i: "keys", o: -1, v: 0.3, p: "0_______........" },
      { i: "string", o: 1, v: 0.14, free: true, in: [2], p: "4_______________ 3_______________ 2_______________ 1_______________" },
    ],
  },
  // --- the gallery and the rooms inside the pictures
  velvet: {
    bpm: 66, root: 59, scale: LYDIAN, chords: [0, 1, 4, 0], swing: 0.1, passes: 3,
    parts: [
      { i: "keys", v: 0.36, p: "0...4...6...4... 0...2...5......." },
      { i: "pad", v: 0.3, p: "*_______________" },
      { i: "glass", o: 1, v: 0.2, free: true, in: [1, 2], p: "......7___6_____ ....4_____...... ......5___4_____ ................" },
    ],
  },
  candles: {
    bpm: 84, beats: 3, n: 12, root: 57, scale: MINOR, chords: [0, 5, 3, 4, 0, 2, 4, 0], passes: 2,
    parts: [
      { i: "box", v: 0.36, p: "0...2.4.2... 0...4...2.1." },
      { i: "string", v: 0.24, free: true, in: [1], p: "4_______5___ 7_____5_4___ 3_______4___ 1___________" },
      { i: "bass", o: -1, v: 0.45, p: "0___________" },
    ],
  },
  toybox: {
    bpm: 92, root: 65, scale: MAJOR, chords: [0, 5, 3, 4], swing: 0.18, passes: 3,
    parts: [
      { i: "box", v: 0.36, p: "0.4.2.4.5.4.2... 0.4.2.4.1.2.4..." },
      { i: "pluck", o: -1, v: 0.34, p: "0...4...2...4..." },
      { i: "glass", o: 1, v: 0.22, free: true, in: [1, 2], p: "7_____5_4_______ 2_____4_5_______ 4_____2_1_______ 2_______........" },
    ],
  },
  sofa: {
    bpm: 68, root: 53, scale: MAJOR, chords: [3, 2, 1, 0], swing: 0.28, passes: 3,
    parts: [
      { i: "keys", v: 0.42, p: "*_____..*___.... *___..*_......*_" },
      { i: "bass", o: -1, v: 0.7, p: "0___..0_2___4___" },
      { i: "kick", v: 0.42, p: "x.....x...x....." },
      { i: "snare", v: 0.18, p: "....x.......x..." },
      { i: "hat", v: 0.12, in: [1, 2], p: "x.xox.xox.xox.xo" },
    ],
  },
  drip: {
    bpm: 46, root: 48, scale: PHRYGIAN, chords: [0, 0, 1, 0], passes: 3,
    parts: [
      { i: "drone", v: 0.32, p: "0_______________" },
      { i: "glass", o: 2, v: 0.2, p: "4.......1....... ......0......... 2...........1... ................" },
      { i: "keys", v: 0.2, in: [1], p: "0_______1_______ 0_______________" },
    ],
  },
  elegy: {
    bpm: 54, root: 50, scale: MINOR, chords: [0, 3, 5, 4, 0, 5, 3, 4], passes: 2,
    parts: [
      { i: "string", v: 0.3, p: "0_______2_______ 4_______2_______" },
      { i: "pad", v: 0.3, p: "*_______________" },
      { i: "horn", o: 1, v: 0.2, free: true, in: [1], p: "4_______7_______ 6___5___4_______ 3_______5_______ 4_______________" },
      { i: "tom", v: 0.2, p: "x............... ................" },
    ],
  },
  // --- the archive
  dustlight: {
    bpm: 60, root: 58, scale: DORIAN, chords: [0, 3, 1, 4], passes: 3,
    parts: [
      { i: "keys", v: 0.36, p: "0..4..2.5..2..4. 0..4..2........." },
      { i: "tick", v: 0.12, p: "x.......x......." },
      { i: "flute", o: 1, v: 0.2, free: true, in: [1, 2], p: "4_____5_4___2___ 1_______________ 2_____4_2___1___ 0_______________" },
    ],
  },
  // --- Theresa's place: one for work, one for dancing
  flour: {
    bpm: 98, root: 57, scale: MAJOR, chords: [0, 3, 0, 4], swing: 0.08, passes: 3,
    parts: [
      { i: "lute", v: 0.44, p: "0.2.4.2.0.2.4.5. 4.2.0.2.4.2.1..." },
      { i: "bass", o: -1, v: 0.5, p: "0___4___0___4___" },
      { i: "flute", o: 1, v: 0.32, free: true, in: [1, 2], p: "4_5_7___5_4_2___ 4___5_4_2_______ 3_4_5___4_2_1___ 2___1___0_______" },
      { i: "tom", v: 0.2, p: "x...o...x...o.o." },
    ],
  },
  hayloft: {
    bpm: 72, beats: 3, n: 12, root: 60, scale: MAJOR, chords: [0, 2, 3, 0, 5, 1, 4, 4], passes: 2,
    parts: [
      { i: "lute", v: 0.42, p: "0...4...2... 0...4.2.1..." },
      { i: "string", v: 0.22, free: true, in: [1], p: "4_______5___ 4_____2_1___ 5_______7___ 4___________" },
      { i: "pad", v: 0.22, p: "*___________" },
    ],
  },
  // --- the roads
  milestone: {
    bpm: 82, root: 52, scale: MINOR, chords: [0, 6, 5, 6], passes: 3,
    parts: [
      { i: "lute", v: 0.44, p: "0.4.2.4.0.4.2.4. 0.4.2.5.4.2.1..." },
      { i: "bass", o: -1, v: 0.5, p: "0_______0_____2_" },
      { i: "string", o: 1, v: 0.24, free: true, in: [1, 2], p: "4_______2___4___ 5___________4___ 7_______5___4___ 2_______________" },
      { i: "tom", v: 0.22, p: "x.....x.o......." },
    ],
  },
  roots: {
    bpm: 66, root: 45, scale: DORIAN, chords: [0, 0, 3, 6], passes: 3,
    parts: [
      { i: "drone", v: 0.34, p: "0_______________" },
      { i: "lute", o: 1, v: 0.34, p: "0.....2...4..... ....5...4...2..." },
      { i: "horn", o: 1, v: 0.18, free: true, in: [1, 2], p: "4___________5___ 7_______________ 5___________4___ 2_______________" },
      { i: "tom", v: 0.2, p: "x...o.....x....." },
    ],
  },
  milky: {
    bpm: 60, root: 57, scale: LYDIAN, chords: [0, 4, 1, 0], passes: 3,
    parts: [
      { i: "glass", o: 1, v: 0.28, p: "0.4.7.4.2.4.6.4. 0.4.7.8.7.4.2..." },
      { i: "pad", v: 0.4, p: "*_______________" },
      { i: "string", o: 1, v: 0.16, free: true, in: [1, 2], p: "4_______________ 6_______7_______ 4_______________ 2_______________" },
    ],
  },
  embers: {
    bpm: 58, root: 57, scale: MINOR, chords: [5, 6, 0, 0], passes: 3,
    parts: [
      { i: "lute", v: 0.46, p: "0...2...4.2..... 0...2...5.4....." },
      { i: "string", v: 0.2, free: true, in: [1, 2], p: "4_______5___4___ 2_______________ 4_______7___5___ 4_______________" },
      { i: "bass", o: -1, v: 0.4, p: "0_______........" },
    ],
  },
  // --- fights: one each, so he can tell them apart with his eyes shut
  hunt: {
    bpm: 152, root: 52, scale: MINOR, chords: [0, 0, 5, 6], passes: 3,
    parts: [
      { i: "bass", o: -1, v: 0.75, p: "0.0.00.00.0.00.4" },
      { i: "tom", v: 0.5, p: "x.xx.xx.x.xx.xxx" },
      { i: "string", o: 1, v: 0.26, p: "0.4.2.4.0.4.2.4. 0.5.2.5.4.2.1.0." },
      { i: "horn", v: 0.26, free: true, in: [1, 2], p: "4___4_5_7_______ 5___4_2_4_______ 7___7_8_9_______ 7___5___4_______" },
      { i: "kick", v: 0.5, p: "x...x...x...x..." },
    ],
  },
  winter: {
    bpm: 132, root: 47, scale: PHRYGIAN, chords: [0, 1, 0, 5, 3, 1, 4, 4], passes: 2,
    parts: [
      { i: "drone", v: 0.36, p: "0_______________" },
      { i: "bass", v: 0.7, p: "0..0..0.0..0.0.0" },
      { i: "string", o: 1, v: 0.3, p: "0.1.0.4.0.1.0.5. 4.2.1.0.4.2.1.0." },
      { i: "horn", o: 1, v: 0.32, free: true, in: [1], p: "7_______5___4___ 5_______4_______ 4_______2___1___ 0_______________" },
      { i: "bronze", o: 1, v: 0.24, free: PELOG, p: "4.......7....... 5.......8......." },
      { i: "tom", v: 0.52, p: "x..x..x.x..xx.x. x..x..x.xxx.xxxx" },
      { i: "kick", v: 0.55, p: "x.......x.x....." },
    ],
  },
  // --- the ward, the cells, the third floor
  sleepless: {
    bpm: 66, beats: 3, n: 12, root: 57, scale: MAJOR, chords: [0, 3, 4, 0], passes: 3,
    parts: [
      { i: "box", o: 1, v: 0.34, p: "0...4...2... 4...2...1..." },
      { i: "pad", v: 0.24, p: "*___________" },
      { i: "flute", o: 1, v: 0.18, free: true, in: [1, 2], p: "4_______2___ 1_________.. 5_______4___ 2_________.." },
    ],
  },
  coins: {
    bpm: 54, root: 43, scale: MINOR, chords: [0, 5, 0, 1], passes: 3,
    parts: [
      { i: "drone", v: 0.44, p: "0_______________" },
      { i: "lute", o: 1, v: 0.26, p: "0.......2...1... ........4......." },
      { i: "tick", o: 0, v: 0.18, p: "x..............o ................" },
      { i: "string", o: 1, v: 0.14, in: [1, 2], p: "4_______________ 5_______________" },
    ],
  },
  tape: {
    bpm: 96, root: 50, scale: MINOR, chords: [0, 0, 3, 4], swing: 0.26, passes: 3,
    parts: [
      { i: "bass", v: 0.75, p: "0.0..2..4.2..1.. 0.0..4..5.4..2.." },
      { i: "box", o: 1, v: 0.24, p: "..4...2...4.5... ..4...2...1....." },
      { i: "kick", v: 0.45, p: "x..x..x...x....." },
      { i: "snare", v: 0.2, p: "....x.......x.o." },
      { i: "tick", v: 0.14, p: "x.xxx.xxx.xxx.xx" },
    ],
  },
};

// What each place takes turns with.
export const SETS = {
  street: ["street", "lastbus", "bulbs"],
  morning: ["morning", "market", "noonday"],
  warung: ["warung", "kopi", "regulars"],
  home: ["home", "desk", "window"],
  gallery: ["gallery", "velvet"],
  witch: ["candles"],
  house: ["toybox"],
  tidy: ["sofa"],
  bathroom: ["drip"],
  grave: ["elegy", "dread"],
  archive: ["archive", "dustlight"],
  mill: ["mill", "flour", "hayloft"],
  lane: ["lane", "courtyard"],
  crossroad: ["crossroad", "milestone"],
  forest: ["forest", "roots"],
  hill: ["hill", "milky"],
  camp: ["camp", "embers"],
  ward: ["ward", "sleepless"],
  dungeon: ["dungeon", "coins"],
  flat: ["flat", "tape"],
};
// And what the sky asks for, under an open one.
export const SKY = {
  rain: ["rainy"],
  drizzle: ["rainy"],
  storm: ["downpour"],
  fog: ["misty"],
  frost: ["frosty"],
};
