// The music, played live from small scores. Every melody here was written for
// this town; there are no recordings and no borrowed tunes.
//
// A score is a tempo, a scale, a row of chords (one per bar) and some parts.
// A pattern is one bar, one character per step:
//   0-9 a-e  a note   ( chord part: 0 is the root, 1 the third, 2 the fifth
//                       `free` part: a step of the scale )
//   *  +     the whole chord, or the chord with its seventh
//   x o      a drum, loud or soft
//   _        hold the note before it       .  nothing
// Several patterns after each other take turns, bar by bar. `in` names the
// passes a part plays in, so a loop keeps changing for about two minutes.
import { audio, isMuted } from "./sfx.js";
import { LEVELS, SKETCHES } from "./loudness.js";
import { MORE, SETS, SKY } from "./songs.js";
import { DAYS, THEMES } from "./themes.js";

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
// Close cousins of two gamelan tunings, for the parts that should smell of home.
const SLENDRO = [0, 2, 5, 7, 9];
const PELOG = [0, 1, 3, 7, 8];

const SCORES = {
  // The street at one in the morning: slow drums, warm keys, a bronze melody.
  street: {
    bpm: 76, root: 57, scale: MINOR, chords: [0, 5, 3, 4], swing: 0.18, passes: 4,
    parts: [
      { i: "keys", v: 0.5, p: "*_____.....*____ *_____....*_____" },
      { i: "bass", o: -2, v: 0.8, p: "0____.0_..2__... 0____...0_4_.2.." },
      { i: "bronze", o: 1, v: 0.4, free: SLENDRO, in: [1, 3], p: "7___5_4_2___.... 4___5___7_____.. 9___7_5_4___5___ 2_______........" },
      { i: "bronze", o: 1, v: 0.25, in: [2], p: "0...2...4...2... 4...2...1...2..." },
      { i: "kick", v: 0.5, p: "x.....x...x....." },
      { i: "snare", v: 0.26, in: [0, 1, 3], p: "....x.......x..." },
      { i: "hat", v: 0.16, in: [1, 2, 3], p: "x.o.x.o.x.o.x.oo" },
    ],
  },
  // When everything is checked and the sun is up.
  morning: {
    bpm: 84, root: 60, scale: MAJOR, chords: [0, 4, 5, 3], swing: 0.12, passes: 2,
    parts: [
      { i: "pluck", v: 0.5, p: "0.2.4.2.1.2.4.2." },
      { i: "pad", v: 0.4, p: "*_______________" },
      { i: "bass", o: -2, v: 0.7, p: "0______.0___2___" },
      { i: "flute", o: 1, v: 0.36, free: true, in: [1], p: "4___5_4_2___1___ 1___2___4_____.. 5___4_2_0___2___ 3_______4_______" },
      { i: "shaker", v: 0.16, p: "o.x.o.x.o.x.o.x." },
    ],
  },
  warung: {
    bpm: 92, root: 53, scale: MAJOR, chords: [0, 5, 1, 4], swing: 0.3, passes: 3,
    parts: [
      { i: "keys", v: 0.42, p: "..*_..*_..*_..*_ ..*_..*_...*__.." },
      { i: "bass", o: -1, v: 0.7, p: "0___2___4___2___ 0___2___4___5___" },
      { i: "pluck", o: 1, v: 0.36, free: true, in: [1, 2], p: "4_5_7___5_4_2___ ....2_4_5_4_2_1_ 1___3_4_5___3___ 4___.2_.1___...." },
      { i: "brush", v: 0.3, p: "x..ox.o.x..ox.o." },
    ],
  },
  home: {
    bpm: 66, root: 60, scale: MAJOR, chords: [0, 2, 3, 0], passes: 3,
    parts: [
      { i: "pad", v: 0.34, p: "*_______________" },
      { i: "keys", v: 0.42, p: "0...2...4...2... 0...1...4......." },
      { i: "keys", o: 1, v: 0.36, free: true, in: [1, 2], p: "........4___2___ ....1___2_______ ........5___4___ 2_______........" },
    ],
  },
  gallery: {
    bpm: 60, root: 62, scale: DORIAN, chords: [0, 3, 6, 0], passes: 2,
    parts: [
      { i: "pad", v: 0.42, p: "*_______________" },
      { i: "glass", o: 1, v: 0.3, p: "0.....2.....4... ....2.......5..." },
      { i: "glass", o: 2, v: 0.18, in: [1], p: "......4.......2. ..1.......4....." },
    ],
  },
  archive: {
    bpm: 72, root: 55, scale: DORIAN, chords: [0, 6, 3, 4], passes: 3,
    parts: [
      { i: "pluck", v: 0.4, p: "0..2..4.0..2..4. 0..2..4...2.1..." },
      { i: "bass", o: -1, v: 0.5, p: "0_______........" },
      { i: "tick", v: 0.12, p: "x...o...x...o..." },
      { i: "string", o: 1, v: 0.22, free: true, in: [1, 2], p: "4_______3_______ 2___________1___ 3_______5_______ 4_______________" },
    ],
  },
  // Theresa's mill: a waltz for a small room.
  mill: {
    bpm: 88, beats: 3, n: 12, root: 62, scale: DORIAN, chords: [0, 6, 3, 0, 0, 6, 4, 0], passes: 2,
    parts: [
      { i: "lute", v: 0.44, p: "0...2...4... 0...2.4.2..." },
      { i: "bass", o: -1, v: 0.5, p: "0_________.." },
      { i: "flute", o: 1, v: 0.34, free: true, in: [1], p: "4_____5_4_2_ 1_____2_1_.. 3___4_5_____ 4___________ 7_____5_4_5_ 6___5_4___.. 4_2_1_2_4_1_ 0__________." },
    ],
  },
  supper: {
    bpm: 80, root: 60, scale: MAJOR, chords: [3, 4, 2, 5, 3, 4, 0, 0], passes: 2,
    parts: [
      { i: "lute", v: 0.44, p: "0.2.4.2.0.2.4.2. 0.2.4.2.1.2.4..." },
      { i: "pad", v: 0.3, p: "*_______________" },
      { i: "bass", o: -1, v: 0.55, p: "0_______0___2___" },
      { i: "bronze", o: 1, v: 0.3, free: SLENDRO, in: [1], p: "7_____5_4___.... 5_______........ 4_____5_7___9___ 7_______........" },
    ],
  },
  crossroad: {
    bpm: 70, root: 57, scale: DORIAN, chords: [0, 3, 0, 6], passes: 3,
    parts: [
      { i: "lute", v: 0.42, p: "0..2..4...2..... 0..2..4.5.4....." },
      { i: "pad", v: 0.26, p: "*_______________" },
      { i: "flute", o: 1, v: 0.32, free: true, in: [1, 2], p: "4_______5___4___ 2_______........ 1___2___4_______ 3___1___........" },
      { i: "tom", v: 0.18, in: [2], p: "x.....o...x....." },
    ],
  },
  // Up the back steps: five kitchens, one radio, and nobody in a hurry.
  lane: {
    bpm: 72, root: 55, scale: MAJOR, chords: [0, 5, 3, 4], passes: 3,
    parts: [
      { i: "lute", v: 0.4, p: "0...4.2.0...4... 0...4.2.1......." },
      { i: "bass", o: -1, v: 0.42, p: "0_____......4___" },
      { i: "keys", o: 1, v: 0.24, free: true, in: [1, 2], p: "........4_2_1___ ....2___0_______ ........3_2_1_2_ 4_______........" },
      { i: "tick", v: 0.08, in: [2], p: "....x.......x..." },
    ],
  },
  courtyard: {
    bpm: 62, root: 60, scale: MAJOR, chords: [0, 2, 5, 3], passes: 3,
    parts: [
      { i: "pad", v: 0.24, p: "*_______________" },
      { i: "pluck", v: 0.34, p: "0.....2...4..... ....2.....1....." },
      { i: "bronze", o: 1, v: 0.22, free: SLENDRO, in: [1, 2], p: "........7___5___ 4_______........ ....5_____7_____ 4_______2_______" },
    ],
  },
  forest: {
    bpm: 58, root: 50, scale: MINOR, chords: [0, 0, 5, 4], passes: 3,
    parts: [
      { i: "drone", v: 0.4, p: "0_______________" },
      { i: "string", o: 1, v: 0.24, p: "2_______........ 4_______2___...." },
      { i: "bronze", o: 1, v: 0.26, free: PELOG, in: [0, 2], p: "7.....8.....5... ............4... 5.....4.....2... ................" },
      { i: "flute", o: 1, v: 0.26, free: true, in: [1], p: "........7___8_7_ 4___________.... ........5___4___ 2_______1_______" },
      { i: "tom", v: 0.14, p: "x............... ..........o....." },
    ],
  },
  battle: {
    bpm: 140, root: 50, scale: PHRYGIAN, chords: [0, 0, 1, 0, 5, 5, 1, 4], passes: 2,
    parts: [
      { i: "bass", o: -1, v: 0.75, p: "0.00.00.0.00.0.2" },
      { i: "string", v: 0.3, p: "0.2.0.4.0.2.0.4. 0.2.0.4.5.4.2.1." },
      { i: "horn", o: 1, v: 0.3, free: true, in: [1], p: "0_______4_______ 3___1___0_______ 5_______4___3___ 4_______1_______" },
      { i: "tom", v: 0.5, p: "x..x..x.x..x.xx. x..x..x.x.x.xxxx" },
      { i: "kick", v: 0.5, p: "x.......x......." },
      { i: "hat", v: 0.12, p: "x.x.x.x.x.x.x.x." },
    ],
  },
  lost: {
    bpm: 52, root: 57, scale: MINOR, chords: [0, 5, 3, 4], passes: 2,
    parts: [
      { i: "pad", v: 0.38, p: "*_______________" },
      { i: "string", o: 1, v: 0.3, free: true, p: "4_______3___2___ 2___________.... 1_______2___3___ 1_______________" },
    ],
  },
  camp: {
    bpm: 68, root: 55, scale: MAJOR, chords: [0, 3, 0, 4], passes: 3,
    parts: [
      { i: "lute", v: 0.5, p: "0.2.4...2.4..... 0.2.4.5.4.2....." },
      { i: "bass", o: -1, v: 0.45, p: "0_______........" },
      { i: "flute", o: 1, v: 0.3, free: true, in: [1, 2], p: "4_____5_7_______ 5___4___2_______ 1_____2_4_______ 4___1___........" },
    ],
  },
  hill: {
    bpm: 56, root: 64, scale: MAJOR, chords: [0, 4, 3, 3], passes: 3,
    parts: [
      { i: "pad", v: 0.42, p: "*_______________" },
      { i: "glass", o: 1, v: 0.3, p: "0...2...4...7... ..4...2...1....." },
      { i: "bass", o: -2, v: 0.5, p: "0_______________" },
      { i: "flute", o: 1, v: 0.24, free: true, in: [2], p: "4_______5_______ 2_______________ 3_______4___5___ 1_______________" },
    ],
  },
  // Two Sebastians and a pot of coffee.
  noir: {
    bpm: 62, root: 50, scale: MINOR, chords: [0, 3, 5, 4], swing: 0.32, passes: 3,
    parts: [
      { i: "bass", v: 0.8, p: "0___2___4___2___ 0___4___5___4___" },
      { i: "keys", o: 1, v: 0.34, p: "....*__.....*__. ......*___......" },
      { i: "brush", v: 0.34, p: "x..ox..ox..ox..o" },
      { i: "horn", o: 1, v: 0.24, free: true, in: [1, 2], p: "....4___5_4_2___ 1_______........ ....2___4_5_4___ 3_____1_0_______" },
    ],
  },
  race: {
    bpm: 128, root: 57, scale: DORIAN, chords: [0, 3, 6, 4], swing: 0.1, passes: 2,
    parts: [
      { i: "bass", o: -1, v: 0.7, p: "0.0.2.0.4.0.2.0." },
      { i: "pluck", o: 1, v: 0.4, p: "0.2.4.2.5.4.2.4. ..4.2.4.5.4.2.0." },
      { i: "kick", v: 0.55, p: "x...x...x...x..." },
      { i: "snare", v: 0.24, p: "....x.......x..o" },
      { i: "hat", v: 0.16, p: "..x...x...x...x." },
    ],
  },
  ward: {
    bpm: 74, beats: 3, n: 12, root: 60, scale: MINOR, chords: [0, 4, 5, 4], passes: 2,
    parts: [
      { i: "box", o: 1, v: 0.38, p: "0...2...4... 0...4...2..." },
      { i: "box", o: 2, v: 0.28, free: true, in: [1], p: "4_____3_2___ 1_______.... 5_____4_3___ 4_______...." },
      { i: "drone", o: -1, v: 0.22, p: "0___________" },
    ],
  },
  dungeon: {
    bpm: 48, root: 45, scale: PHRYGIAN, chords: [0, 1, 0, 4], passes: 2,
    parts: [
      { i: "drone", v: 0.5, p: "0_______________" },
      { i: "tom", v: 0.3, p: "x.....o........." },
      { i: "horn", o: 1, v: 0.14, in: [1], p: "0_______1_______ ................" },
      { i: "bronze", o: 1, v: 0.14, free: PELOG, p: "......7......... ............6..." },
    ],
  },
  flat: {
    bpm: 82, root: 52, scale: MINOR, chords: [0, 5, 0, 4], swing: 0.22, passes: 3,
    parts: [
      { i: "bass", v: 0.7, p: "0..0..2...0..... 0..0..4...2....." },
      { i: "box", o: 1, v: 0.26, p: "....2.....4..... ..4.....2......." },
      { i: "tick", v: 0.16, p: "x.o.x.o.x.o.x.o." },
      { i: "keys", o: 1, v: 0.26, free: true, in: [1, 2], p: "4___.3__4___.... 5___.4__2___.... 4___.3__1___.... 3___1___0___...." },
    ],
  },
  dread: {
    bpm: 40, root: 41, scale: PHRYGIAN, chords: [0, 0, 1, 0], passes: 2,
    parts: [
      { i: "drone", v: 0.5, p: "0_______________" },
      { i: "glass", o: 2, v: 0.12, p: "..........0..... ....1..........." },
      { i: "string", o: 1, v: 0.12, in: [1], p: "2_______________ 1_______________" },
    ],
  },
  watch: {
    bpm: 60, root: 47, scale: MINOR, chords: [0, 0, 5, 0], passes: 2,
    parts: [
      { i: "drone", v: 0.36, p: "0_______________" },
      { i: "tick", v: 0.26, p: "x...o...x...o..." },
      { i: "box", o: 2, v: 0.12, in: [1], p: "4.....2......... 1..............." },
    ],
  },
  // Somebody is saying something that matters.
  close: {
    bpm: 64, root: 57, scale: MAJOR, chords: [3, 0, 4, 5], passes: 2,
    parts: [
      { i: "pad", v: 0.34, p: "*_______________" },
      { i: "keys", v: 0.38, p: "0...2...4...2... 0...2.....4....." },
      { i: "string", o: 1, v: 0.18, free: true, in: [1], p: "4_______5_______ 4___2___........ 1_______2_______ 0_______________" },
    ],
  },
};
SCORES.inside = SCORES.dread;
Object.assign(SCORES, MORE, THEMES, DAYS);
export const themed = (id) => Object.hasOwn(THEMES, id);

// ----------------------------------------------------------- the drum machine
export const BEAT = ["Kick", "Snare", "Hat", "Bass", "Keys", "Bronze"];
const MACHINE = [
  ["kick", 0.55],
  ["snare", 0.28],
  ["hat", 0.18],
  ["bass", 0.75],
  ["keys", 0.4],
  ["bronze", 0.4],
];
const LOOP_KEY = "audit-loop";
const LOOP_CHORDS = [0, 5, 3, 4];
export function loadBeat() {
  try {
    const g = JSON.parse(localStorage.getItem(LOOP_KEY));
    if (g.length === 6 && g.every((r) => r.length === 8))
      return g.map((r) => r.map((v) => (v ? 1 : 0)));
  } catch {}
  return BEAT.map(() => Array(8).fill(0));
}
export function saveBeat(grid) {
  try {
    localStorage.setItem(LOOP_KEY, JSON.stringify(grid));
  } catch {}
}
function machine(grid, to, bar, k, at) {
  const c = LOOP_CHORDS[bar % 4];
  MACHINE.forEach(([i, v], r) => {
    if (!grid[r][k]) return;
    if (r < 3) return strike(i, to, at, v);
    const len = r === 3 ? 0.4 : 0.9;
    const notes = r === 4 ? [0, 2, 4] : [r === 3 ? 0 : [0, 2, 4, 2][k >> 1]];
    for (const n of notes)
      voice(i, to, at, pitch(57 + (r - 4) * 12 + (r === 3 ? -12 : 0), MINOR, c + n), len, v);
  });
}
const LOOP_STEP = 60 / 80 / 2;
// Plays a grid until the returned function is called; tells which step is on.
export function beat(grid, onStep) {
  const a = audio();
  if (!a) return () => {};
  const to = a.ctx.createGain();
  to.gain.value = 0.55;
  to.connect(a.fx);
  let n = beat.n || 0;
  let next = Math.max(a.ctx.currentTime + 0.05, beat.next || 0);
  if (next > a.ctx.currentTime + 1) next = a.ctx.currentTime + 0.05;
  const shown = new Set();
  const id = setInterval(() => {
    while (next < a.ctx.currentTime + 0.12) {
      const k = n % 8;
      machine(grid, to, n >> 3, k, next);
      const wait = setTimeout(
        () => (shown.delete(wait), onStep(k)),
        Math.max(0, (next - a.ctx.currentTime) * 1000),
      );
      shown.add(wait);
      n++;
      next += LOOP_STEP;
    }
    beat.n = n;
    beat.next = next;
  }, 30);
  return () => {
    clearInterval(id);
    shown.forEach(clearTimeout);
    to.gain.setTargetAtTime(0, a.ctx.currentTime, 0.1);
    setTimeout(() => to.disconnect(), 1500);
  };
}

// ------------------------------------------------------------ the instruments
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const pitch = (root, scale, d) =>
  root + 12 * Math.floor(d / scale.length) + scale[((d % scale.length) + scale.length) % scale.length];

// [wave, times the pitch, how loud] for each partial, then the envelope.
const VOICES = {
  keys: { of: [["sine", 1, 0.5], ["sine", 2, 0.16], ["triangle", 1.003, 0.2]], a: 0.008, d: 1.6 },
  bass: { of: [["triangle", 1, 0.6], ["sine", 1, 0.4]], a: 0.012, d: 0.9, hold: true, cut: 700 },
  pad: { of: [["sawtooth", 1.003, 0.11], ["sawtooth", 0.997, 0.11], ["sine", 1, 0.2]], a: 1.1, d: 1.6, hold: true, cut: 900 },
  string: { of: [["sawtooth", 1, 0.2], ["sawtooth", 1.005, 0.14]], a: 0.16, d: 0.5, hold: true, cut: 1500, vib: 4 },
  cello: { of: [["sawtooth", 1, 0.3], ["triangle", 1.002, 0.22]], a: 0.14, d: 0.45, hold: true, cut: 1050, vib: 4.6 },
  fiddle: { of: [["sawtooth", 1, 0.22], ["sawtooth", 1.003, 0.1], ["triangle", 2, 0.05]], a: 0.07, d: 0.28, hold: true, cut: 2300, vib: 5.6 },
  flute: { of: [["sine", 1, 0.55], ["triangle", 1, 0.14], ["sine", 2, 0.05]], a: 0.07, d: 0.3, hold: true, vib: 5, air: 0.05 },
  suling: { of: [["sine", 1, 0.5], ["sine", 2, 0.12], ["triangle", 1.002, 0.12]], a: 0.05, d: 0.22, hold: true, vib: 5.8, air: 0.12, slide: true },
  whistle: { of: [["sine", 1, 0.55]], a: 0.04, d: 0.16, hold: true, vib: 6, air: 0.06, slide: true },
  horn: { of: [["sawtooth", 1, 0.22], ["triangle", 1, 0.3]], a: 0.09, d: 0.4, hold: true, cut: 950 },
  // Only the odd partials: that's what a reed in a wooden tube does.
  clarinet: { of: [["sine", 1, 0.5], ["sine", 3, 0.17], ["sine", 5, 0.06], ["sine", 7, 0.02]], a: 0.04, d: 0.18, hold: true, cut: 2600, vib: 4.4 },
  reed: { of: [["square", 1.004, 0.1], ["square", 0.996, 0.1], ["sawtooth", 2, 0.03]], a: 0.06, d: 0.16, hold: true, cut: 1700, vib: 5 },
  choir: { of: [["triangle", 1.004, 0.24], ["triangle", 0.995, 0.24], ["sine", 2, 0.05]], a: 0.9, d: 1.4, hold: true, cut: 1100, vib: 4.2 },
  // Struck metal: the upper partials are deliberately not in tune.
  bronze: { of: [["sine", 1, 0.5], ["sine", 2.76, 0.16], ["sine", 5.4, 0.05]], a: 0.003, d: 1.9 },
  glass: { of: [["sine", 1, 0.45], ["sine", 3.01, 0.08]], a: 0.005, d: 2.4 },
  box: { of: [["sine", 1, 0.45], ["sine", 4.02, 0.1]], a: 0.003, d: 1.1 },
  kalimba: { of: [["sine", 1, 0.55], ["sine", 5.8, 0.06], ["triangle", 1, 0.08]], a: 0.003, d: 0.8 },
  marimba: { of: [["sine", 1, 0.6], ["sine", 3.98, 0.12], ["sine", 9.2, 0.03]], a: 0.002, d: 0.42 },
  drone: { of: [["sawtooth", 1.002, 0.16], ["triangle", 0.5, 0.36], ["sawtooth", 0.998, 0.16]], a: 1.8, d: 2.2, hold: true, cut: 320 },
};
// Strings and hammers are made once per note and kept: a plucked string is a
// burst of noise going round a loop that wears it smooth.
const STRINGS = {
  guitar: { bright: 0.42, keep: 0.9965, sec: 2.6, v: 1.35 },
  steel: { bright: 0.78, keep: 0.9972, sec: 2.6, v: 1 },
  lute: { bright: 0.6, keep: 0.9955, sec: 1.9, v: 1.15 },
  pluck: { bright: 0.5, keep: 0.988, sec: 1, v: 1.25 },
  harp: { bright: 0.3, keep: 0.9984, sec: 3.4, v: 1.45 },
  upright: { bright: 0.2, keep: 0.994, sec: 1.6, v: 2.3 },
  piano: { sec: 3.2, v: 1.05 },
};
const struck = new Map();
function wire(ctx, name, note) {
  const key = `${name}${note}`;
  const had = struck.get(key);
  if (had) return had;
  const how = STRINGS[name];
  const rate = 32000;
  const size = Math.floor(rate * how.sec);
  const buffer = ctx.createBuffer(1, size, rate);
  const d = buffer.getChannelData(0);
  const f = hz(note);
  let tuned = 1;
  if (name === "piano") {
    // Each partial a little sharper than it should be, and gone a little sooner.
    for (let n = 1; n <= 9; n++) {
      const w = (2 * Math.PI * f * n * Math.sqrt(1 + 0.0004 * n * n)) / rate;
      if (w > 2.6) break;
      const [c, sn] = [Math.cos(w), Math.sin(w)];
      let [x, y] = [0, (0.5 / n ** 1.35) * (n === 7 ? 0.2 : 1)];
      const wear = Math.exp(-(0.9 + n * 0.75 + note * 0.012) / rate);
      for (let i = 0; i < size; i++) {
        d[i] += x;
        [x, y] = [(x * c + y * sn) * wear, (y * c - x * sn) * wear];
      }
    }
    for (let i = 0; i < 500; i++) d[i] += (Math.random() * 2 - 1) * 0.05 * (1 - i / 500) ** 2;
  } else {
    const period = Math.max(2, Math.floor(rate / f - 0.5));
    tuned = (f * (period + 0.5)) / rate;
    const loop = new Float32Array(period);
    let y = 0;
    for (let i = 0; i < period; i++) loop[i] = y += how.bright * (Math.random() * 2 - 1 - y);
    const mean = loop.reduce((p, q) => p + q, 0) / period;
    const top = Math.max(...loop.map((q) => Math.abs(q - mean))) || 1;
    for (let i = 0; i < period; i++) loop[i] = (loop[i] - mean) / top;
    let last = 0;
    for (let i = 0; i < size; i++) {
      const q = loop[i % period];
      d[i] = q * 0.6;
      loop[i % period] = (q + last) * 0.5 * how.keep;
      last = q;
    }
  }
  // Nothing starts or stops with a click.
  for (let i = 0; i < 40; i++) d[i] *= i / 40;
  for (let i = 0; i < 2400; i++) d[size - 1 - i] *= i / 2400;
  const kept = { buffer, tuned };
  if (struck.size > 260) struck.delete(struck.keys().next().value);
  struck.set(key, kept);
  return kept;
}
function hissing(ctx) {
  if (!hiss) {
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return hiss;
}
function voice(name, to, at, note, length, vol) {
  const { context: ctx } = to;
  if (STRINGS[name]) {
    const { buffer, tuned } = wire(ctx, name, note);
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = tuned;
    const loud = vol * 0.34 * STRINGS[name].v;
    // It rings for as long as it's written, and then a finger stops it.
    const stop = at + Math.max(length, 0.18) + (name === "harp" ? 1.4 : 0.35);
    g.gain.setValueAtTime(loud, at);
    g.gain.setValueAtTime(loud, stop - 0.3);
    g.gain.linearRampToValueAtTime(0, stop);
    src.connect(g).connect(to);
    src.start(at);
    src.stop(stop + 0.02);
    return;
  }
  const v = VOICES[name];
  const f = hz(note);
  const amp = ctx.createGain();
  const peak = vol * 0.34;
  const swell = v.hold ? Math.min(v.a, Math.max(0.03, length * 0.6)) : v.a;
  const end = v.hold ? at + Math.max(length, swell) + v.d : at + v.d;
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.linearRampToValueAtTime(peak, at + swell);
  if (v.hold) {
    amp.gain.setValueAtTime(peak, at + Math.max(length, swell));
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
  } else amp.gain.exponentialRampToValueAtTime(0.0001, end);
  let into = amp;
  if (v.cut) {
    into = ctx.createBiquadFilter();
    into.type = "lowpass";
    into.frequency.value = v.cut;
    into.connect(amp);
  }
  // Breath in the tube, just enough to hear a person.
  if (v.air) {
    const src = ctx.createBufferSource();
    const band = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.buffer = hissing(ctx);
    src.loop = true;
    band.type = "bandpass";
    band.frequency.value = Math.min(9000, f * 2.2);
    g.gain.value = v.air;
    src.connect(band).connect(g).connect(amp);
    src.start(at, Math.random() * 0.8);
    src.stop(end);
  }
  let wobble = null;
  if (v.vib && length > 0.4) {
    const lfo = ctx.createOscillator();
    wobble = ctx.createGain();
    lfo.frequency.value = v.vib;
    wobble.gain.setValueAtTime(0, at);
    wobble.gain.linearRampToValueAtTime(f * 0.006, at + 0.4);
    lfo.connect(wobble);
    lfo.start(at);
    lfo.stop(end);
  }
  v.of.forEach(([type, times, loud]) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    if (v.slide) {
      osc.frequency.setValueAtTime(f * times * 0.965, at);
      osc.frequency.linearRampToValueAtTime(f * times, at + 0.07);
    } else osc.frequency.value = f * times;
    wobble?.connect(osc.frequency);
    g.gain.value = loud;
    osc.connect(g).connect(into);
    osc.start(at);
    osc.stop(end + 0.05);
  });
  amp.connect(to);
}
let hiss = null;
const DRUMS = {
  // [noise filter, cutoff, length, loudness], [from Hz, to Hz, length, loudness]
  kick: [null, [120, 42, 0.24, 1]],
  tom: [["lowpass", 500, 0.12, 0.3], [150, 72, 0.3, 0.8]],
  snare: [["bandpass", 1900, 0.17, 0.9], [210, 160, 0.09, 0.35]],
  hat: [["highpass", 7200, 0.045, 0.7], null],
  shaker: [["highpass", 5200, 0.07, 0.5], null],
  brush: [["bandpass", 3600, 0.16, 0.45], null],
  tick: [["highpass", 3000, 0.02, 0.8], [1900, 1700, 0.02, 0.2]],
  rim: [["bandpass", 2400, 0.03, 0.8], [820, 700, 0.04, 0.4]],
  triangle: [["highpass", 8000, 0.03, 0.2], [4300, 4290, 0.9, 0.35]],
  cajon: [["lowpass", 1500, 0.07, 0.6], [128, 74, 0.16, 0.8]],
  kendang: [["bandpass", 1100, 0.05, 0.5], [230, 118, 0.2, 0.8]],
};
function strike(name, to, at, vol) {
  const { context: ctx } = to;
  const [n, body] = DRUMS[name];
  const env = (length, loud) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * loud * 0.5, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    g.connect(to);
    return g;
  };
  if (n) {
    const [type, cut, length, loud] = n;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    src.buffer = hissing(ctx);
    filter.type = type;
    filter.frequency.value = cut;
    src.connect(filter).connect(env(length, loud));
    src.start(at, Math.random() * 0.7, length + 0.02);
  }
  if (body) {
    const [from, down, length, loud] = body;
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(down, at + length);
    osc.connect(env(length, loud));
    osc.start(at);
    osc.stop(at + length + 0.02);
  }
}

// --------------------------------------------------------------- the player
for (const s of Object.values(SCORES))
  for (const part of s.parts)
    if (typeof part.p === "string") part.p = part.p.split(" ");

const DRUMMY = (part) => part.i in DRUMS;
// Where everybody sits. The lead is in the middle, the bass nearly.
const SEAT = { upright: -0.06, bass: 0, guitar: -0.34, steel: 0.36, harp: 0.3, piano: -0.18, keys: 0.22, pluck: 0.28, marimba: -0.3, reed: 0.24, cello: -0.26, fiddle: 0.12, shaker: 0.42, hat: 0.3, brush: -0.2, rim: 0.26, triangle: -0.44, glass: 0.3, bronze: 0.2 };
function bar(b, s, n, start, step) {
  const size = s.n || 16;
  const { shift, quiet, level, near } = b.dress;
  const pass = Math.floor(n / s.chords.length) % s.passes;
  const chord = s.chords[n % s.chords.length];
  const grown = s.parts.some((p) => p.lead);
  s.parts.forEach((part, seat) => {
    if (grown && (part.k || 0) > (near ? Math.max(1, level) : level)) return;
    // A stranger hears the first part of it only.
    if (part.in && !(grown && s.parts[0].in && !level ? seat === 0 : part.in.includes(pass))) return;
    // Drums come in once the rest has settled, leave first, and don't belong
    // in a quiet talk at all.
    if (DRUMMY(part) && (near || n < b.settle || b.gone)) return;
    // Somebody sits out the first few bars, or a whole passage.
    if (quiet.includes(part) && n % (s.chords.length * s.passes) < s.chords.length) return;
    const to = (b.seats[seat] ||= chair(b, part));
    const row = part.p[n % part.p.length];
    // A quiet talk: a softer player takes the lead.
    const who = near && part.lead && !/guitar|harp|glass|box|cello/.test(part.i) ? "piano" : part.i;
    for (let k = 0; k < size; k++) {
      const c = row[k];
      if (!c || c === "." || c === "_") continue;
      // People aren't clocks.
      const at = Math.max(start, start + (k + (k % 2 ? s.swing || 0 : 0)) * step + (Math.random() - 0.5) * 0.012);
      if (c === "x" || c === "o") {
        strike(part.i, to, at, part.v * (c === "x" ? 1 : 0.5) * (0.85 + Math.random() * 0.3));
        continue;
      }
      let long = 1;
      while (row[k + long] === "_") long++;
      const root = s.root + shift + 12 * (part.o || 0);
      const loud = part.v * (0.86 + Math.random() * 0.2) * (k % 4 ? 0.92 : 1.04);
      if (c === "*" || c === "+")
        (c === "+" ? [0, 2, 4, 6] : [0, 2, 4]).forEach((d, i) =>
          voice(who, to, at + (part.strum ? i * 0.022 : 0), pitch(root, s.scale, chord + d), long * step, loud * 0.62));
      else {
        const d = parseInt(c, 16);
        // In a chord part, the numbers climb the scale from the chord's root.
        const [scale, note] = part.free
          ? [part.free === true ? s.scale : part.free, d]
          : [s.scale, chord + d];
        voice(who, to, at, pitch(root, scale, note), long * step, loud);
      }
    }
  });
}
// The last thing anybody plays: home, and let it ring.
function coda(b, s, at, step) {
  for (const [seat, part] of s.parts.entries()) {
    if (DRUMMY(part) || !b.seats[seat] || part.in) continue;
    const root = s.root + b.dress.shift + 12 * (part.o || 0);
    const notes = part.lead ? [7] : /upright|bass|drone/.test(part.i) ? [0] : [0, 2, 4];
    notes.forEach((d, i) => voice(part.i, b.seats[seat], at + i * 0.09, pitch(root, s.scale, d), step * 14, part.v * 0.7));
  }
}
function chair(b, part) {
  const { ctx } = audio();
  if (!ctx.createStereoPanner) return b.gain;
  const p = ctx.createStereoPanner();
  p.pan.value = part.lead ? 0.04 : SEAT[part.i] || 0;
  p.connect(b.gain);
  return p;
}
// The room everybody plays in. One for all of them.
let hall = null;
function room(a) {
  if (hall?.context === a.ctx) return hall;
  const { ctx } = a;
  const size = Math.floor(ctx.sampleRate * 2.3);
  const echo = ctx.createBuffer(2, size, ctx.sampleRate);
  for (const c of [0, 1]) {
    const d = echo.getChannelData(c);
    let y = 0;
    for (let i = 0; i < size; i++) {
      const k = i / size;
      // Walls first, and then the dark end of it.
      y += (0.5 - k * 0.42) * (Math.random() * 2 - 1 - y);
      d[i] = y * (1 - k) ** 3.2 * Math.min(1, i / 700);
    }
  }
  hall = ctx.createConvolver();
  hall.buffer = echo;
  const wet = ctx.createGain();
  wet.gain.value = 0.34;
  hall.connect(wet).connect(a.band);
  return hall;
}

// --------------------------------------------------------- from one to the next
// A change of music is two bands and one door. The old one plays on while it
// walks away, without its drums. The new one begins on the old one's beat, in
// a key that agrees with it and near its tempo, and finds its own feet within
// a few bars. Whoever was interrupted remembers the bar they'd got to.
const AHEAD = 0.35;
let world = "";
let sky = "";
// How far each place has got through its own songs.
const turn = {};
let cue = null;
let band = null;
let bands = [];
let clock = 0;
let behind = false;
let on = true;
try {
  on = localStorage.getItem("audit-music") !== "0";
} catch {}
export const hasMusic = () => on;
export function setMusic(value) {
  on = value;
  try {
    localStorage.setItem("audit-music", value ? "1" : "0");
  } catch {}
  swap();
}
const FIGHTS = new Set(["battle", "hunt", "winter"]);
// Everybody is brought to the same loudness (measured, see loudness.js).
const even = (name, level = 2) => 0.6 * ((!level && SKETCHES[name]) || LEVELS[name] || 1);
// The next song of a place. What the sky is doing gets every other turn.
function song(place) {
  const own = SETS[place] || [place];
  const wet = SETS[place] && place === world ? SKY[sky] : null;
  const n = (turn[place] = (turn[place] ?? Math.floor(Math.random() * own.length) - 1) + 1);
  if (wet && n % 2 === 0) return wet[(n >> 1) % wet.length];
  return own[(wet ? n >> 1 : n) % own.length];
}
// How loud a band is at a moment, half-way through a fade or not.
const at = ({ fade: f }, now) => {
  const k = Math.max(0, Math.min(1, (now - f.t0) / (f.t1 - f.t0 || 1)));
  return f.to > f.from ? f.from + (f.to - f.from) * Math.sin((k * Math.PI) / 2) : f.to + (f.from - f.to) * Math.cos((k * Math.PI) / 2);
};
// Equal power: the two of them together are never louder or softer than one.
function fade(b, to, now, sec) {
  const from = at(b, now);
  b.fade = { from, to, t0: now, t1: now + sec };
  const { gain } = b.gain;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(from, now);
  for (let i = 1; i <= 20; i++) gain.linearRampToValueAtTime(at(b, now + (sec * i) / 20), now + (sec * i) / 20);
}
const total = (s) => s.chords.length * s.passes * 2;
const beatOf = (b) => 60 / ((SCORES[b.name]?.bpm || 80) * (b.pace || 1));
// The smallest step up or down that makes two roots neighbours.
function agree(root, other) {
  for (const d of [0, 1, -1, 2, -2, 3, -3]) if ([0, 5, 7].includes((((root + d - other) % 12) + 12) % 12)) return d;
  return 0;
}
// "friend~" is the quiet version, "cook2" how well he knows them, and "cook|"
// is somebody on the other side of a door.
const read = (spec) => {
  const [, name, level, marks] = spec.match(/^(.*?)(\d?)([~|]*)$/);
  return { name, level: level ? +level : 2, near: marks.includes("~"), shut: marks.includes("|") };
};
const HEAVY = { sad: 1300, worried: 1700, scared: 900, tired: 2000, angry: 2400 };
let feeling = 9000;
const muffle = (a, b, sec = 0.5) => b.room.frequency.setTargetAtTime(behind ? 520 : feeling, a.ctx.currentTime, sec);

function swap(rest = false) {
  const a = audio();
  if (!a) return;
  const spec = on ? (cue ?? world) : "";
  const { name: place, level, near, shut } = read(spec);
  if (behind !== shut) {
    behind = shut;
    for (const b of bands) muffle(a, b, 0.25);
  }
  const key = place && `${place}${near ? "~" : ""}`;
  const now = a.ctx.currentTime;
  if (band?.key === key && !band.over) {
    if (band.dress.level !== level) fade(band, even(band.name, level), now, 1.5);
    band.dress.level = level;
    return;
  }
  const old = band;
  // Somebody who was only interrupted picks it up again.
  const back = !rest && key && bands.find((b) => b.key === key && !b.over && b !== old && now - b.left < 100);
  const name = key && (back ? back.name : song(place));
  const known = name === "loop" || SCORES[name];
  const sharp = FIGHTS.has(name) || FIGHTS.has(old?.name);
  const sec = sharp ? 0.9 : !known ? 2.6 : near || old?.dress?.near ? 3.4 : 4.6;
  if (old) {
    old.gone = true;
    old.left = now;
    // A song that ended by itself is already leaving.
    fade(old, 0, now, old.over ? 5 : sec);
    band = null;
  }
  if (!known) return;
  // On the other one's beat, if there is one to be heard.
  let start = now + (rest ? 5 + Math.random() * 5 : old ? 0.12 : 0.5);
  if (old && !rest && !old.grid && at(old, now) > 0.05) {
    const beat = beatOf(old);
    start = old.start + Math.ceil((start - old.start) / beat) * beat;
  }
  if (back) {
    band = back;
    // Still walking away? Then it never stopped playing.
    if (back.asleep) Object.assign(back, { next: start, settle: back.n + 1 });
    Object.assign(back, { gone: false, asleep: false });
    back.dress.level = level;
    muffle(a, back);
    fade(back, even(name, level), start, sec * 0.8);
    return;
  }
  const s = SCORES[name];
  const gain = a.ctx.createGain();
  // Worry closes the room a little, and calm opens it again.
  const filter = a.ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = behind ? 520 : feeling;
  gain.gain.setValueAtTime(0, now);
  gain.connect(filter).connect(a.band);
  if (!sharp) filter.connect(room(a));
  const spare = s?.parts.filter((p) => !p.in && !p.lead && !/bass|upright|drone/.test(p.i)) || [];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  // Two speeds that are nearly the same, or nearly double, may start as one.
  let lean = 1;
  const meets = old && !rest && !old.grid && s && !sharp && at(old, now) > 0.05;
  if (meets) {
    const ratio = SCORES[old.name].bpm * (old.pace || 1) / s.bpm;
    lean = [ratio, ratio / 2, ratio * 2].find((q) => q > 0.86 && q < 1.16) || 1;
  }
  band = {
    name, key, gain, room: filter, seats: [], n: 0,
    fade: { from: 0, to: 0, t0: now, t1: now },
    next: start, start, settle: meets ? 2 : 0, lean, left: 0,
    dress: {
      // The same song is never quite the same: another key now and then, and
      // one player who comes in late. What it follows decides the key.
      shift: meets ? agree(s.root, SCORES[old.name].root + old.dress.shift) : s && !sharp && !themed(name) ? pick([-2, 0, 0, 0, 2]) : 0,
      pace: (sharp ? 1 : 0.98 + Math.random() * 0.04) * (near ? 0.86 : 1),
      quiet: spare.length > 1 && !themed(name) && Math.random() < 0.6 ? [pick(spare)] : [],
      level, near,
    },
  };
  // A song that has the street to itself just begins. Otherwise it arrives.
  fade(band, even(name, level), start, old && !rest ? sec : sharp ? 0.2 : 1.4);
  if (name === "loop") band.grid = loadBeat();
  bands.push(band);
  // Three bands waiting in the wings is plenty.
  const waiting = bands.filter((b) => b.asleep).sort((p, q) => q.left - p.left);
  for (const b of bands.filter((b) => b.asleep && (b.over || now - b.left > 100 || waiting.indexOf(b) > 2))) drop(b);
  clock ||= setInterval(tick, 90);
}
function drop(b) {
  bands = bands.filter((q) => q !== b);
  b.gain.disconnect();
  b.room.disconnect();
  b.seats.forEach((q) => q?.disconnect());
}
function tick() {
  const a = audio();
  if (!a || a.ctx.state !== "running") return;
  const now = a.ctx.currentTime;
  for (const b of [...bands]) {
    if (b.asleep) continue;
    if (b.gone && now > b.fade.t1 + 0.3) {
      b.asleep = true;
      if (b.over) drop(b);
      continue;
    }
    if (b.over) continue;
    // After a pause, pick the tune up from here instead of catching up.
    if (b.next < now) b.next = now + 0.05;
    while (b.next < now + AHEAD && !b.over) {
      if (b.grid) {
        if (!isMuted()) machine(b.grid, b.gain, b.n >> 3, b.n % 8, b.next);
        b.next += LOOP_STEP;
      } else {
        const s = SCORES[b.name];
        // From the tempo it was handed to its own, over four bars.
        b.pace = b.dress.pace * (1 + (b.lean - 1) * Math.max(0, 1 - b.n / 4));
        const long = (60 / (s.bpm * b.pace)) * (s.beats || 4);
        // Twice through, and then something else, if this place has it.
        if (b === band && b.n >= total(s)) {
          const place = b.key.replace("~", "");
          if (!isMuted()) coda(b, s, b.next, long / (s.n || 16));
          if (SETS[place]?.length > 1 || (SETS[place] && SKY[sky])) {
            b.over = true;
            swap(true);
            break;
          }
          // Its own tune again, after a breath.
          b.n = 0;
          b.next += long * 2.5;
          continue;
        }
        b.start = b.next;
        if (!isMuted()) bar(b, s, b.n, b.next, long / (s.n || 16));
        b.next += long;
      }
      b.n++;
    }
  }
}
// What this place plays, and what a moment plays instead of it: a name, "" for
// silence, or null to hand it back to the place.
export function tune(name, weather = "") {
  sky = weather;
  const { name: id } = read(name || "");
  // The quiet house has nothing playing in it at all.
  const next = name === "silence" || !name ? "" : SCORES[id] || SETS[id] || id === "loop" ? name : "gallery";
  if (next === world && !band?.over && band) return;
  world = next;
  swap();
}
export function moment(name) {
  cue = name;
  swap();
}
export function shade(mood) {
  const a = audio();
  feeling = HEAVY[mood] || 9000;
  if (a && band) muffle(a, band, 0.7);
}
export const nowPlaying = () => band?.name || "";
export const scores = Object.keys(SCORES);
export const songbook = SCORES;
// For the test room: who is on stage, and how loud each of them is right now.
export const stage = () => {
  const a = audio();
  return a ? bands.filter((b) => !b.asleep).map((b) => ({ name: b.name, key: b.key, bar: b.n, shift: b.dress.shift, level: b.dress.level, pace: +(b.pace || 1).toFixed(3), vol: +at(b, a.ctx.currentTime).toFixed(3), gone: Boolean(b.gone) })) : [];
};
// One song on its own, on paper, for measuring how loud it is.
export async function render(name, sec = 24, level = 2, near = false) {
  const s = SCORES[name];
  const ctx = new OfflineAudioContext(2, 32000 * sec, 32000);
  const gain = ctx.createGain();
  gain.gain.value = 0.6;
  gain.connect(ctx.destination);
  const b = { gain, seats: s.parts.map(() => gain), settle: 0, dress: { shift: 0, quiet: [], level, near } };
  const long = (60 / s.bpm) * (s.beats || 4);
  for (let n = 0; n * long < sec; n++) bar(b, s, n, n * long + 0.05, long / (s.n || 16));
  const kept = hiss;
  const out = await ctx.startRendering();
  hiss = kept;
  return out;
}
