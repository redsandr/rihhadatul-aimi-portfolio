// The music, played live from small scores. Every melody here was written for
// this town; there are no recordings and no borrowed tunes.
//
// A score is a tempo, a scale, a row of chords (one per bar) and some parts.
// A pattern is one bar, one character per step:
//   0-9 a-e  a note   ( chord part: 0 is the root, 1 the third, 2 the fifth
//                       `free` part: a step of the scale )
//   *        the whole chord
//   x o      a drum, loud or soft
//   _        hold the note before it       .  nothing
// Several patterns after each other take turns, bar by bar. `in` names the
// passes a part plays in, so a loop keeps changing for about two minutes.
import { audio, isMuted } from "./sfx.js";
import { MORE, SETS, SKY } from "./songs.js";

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
Object.assign(SCORES, MORE);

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
  pluck: { of: [["triangle", 1, 0.55], ["sine", 2, 0.12]], a: 0.004, d: 0.55 },
  lute: { of: [["triangle", 1, 0.5], ["sawtooth", 1.002, 0.09]], a: 0.004, d: 1.1, cut: 2200 },
  bass: { of: [["triangle", 1, 0.6], ["sine", 1, 0.4]], a: 0.012, d: 0.9, hold: true, cut: 700 },
  pad: { of: [["sawtooth", 1.003, 0.11], ["sawtooth", 0.997, 0.11], ["sine", 1, 0.2]], a: 1.1, d: 1.6, hold: true, cut: 900 },
  string: { of: [["sawtooth", 1, 0.2], ["sawtooth", 1.005, 0.14]], a: 0.16, d: 0.5, hold: true, cut: 1500, vib: 4 },
  flute: { of: [["sine", 1, 0.55], ["triangle", 1, 0.14], ["sine", 2, 0.05]], a: 0.07, d: 0.3, hold: true, vib: 5 },
  horn: { of: [["sawtooth", 1, 0.22], ["triangle", 1, 0.3]], a: 0.09, d: 0.4, hold: true, cut: 950 },
  // Struck metal: the upper partials are deliberately not in tune.
  bronze: { of: [["sine", 1, 0.5], ["sine", 2.76, 0.16], ["sine", 5.4, 0.05]], a: 0.003, d: 1.9 },
  glass: { of: [["sine", 1, 0.45], ["sine", 3.01, 0.08]], a: 0.005, d: 2.4 },
  box: { of: [["sine", 1, 0.45], ["sine", 4.02, 0.1]], a: 0.003, d: 1.1 },
  drone: { of: [["sawtooth", 1.002, 0.16], ["triangle", 0.5, 0.36], ["sawtooth", 0.998, 0.16]], a: 1.8, d: 2.2, hold: true, cut: 320 },
};
function voice(name, to, at, note, length, vol) {
  const { ctx } = audio();
  const v = VOICES[name];
  const f = hz(note);
  const amp = ctx.createGain();
  const peak = vol * 0.34;
  const end = v.hold ? at + Math.max(length, v.a) + v.d : at + v.d;
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.linearRampToValueAtTime(peak, at + v.a);
  if (v.hold) {
    amp.gain.setValueAtTime(peak, at + Math.max(length, v.a));
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
  } else amp.gain.exponentialRampToValueAtTime(0.0001, end);
  let into = amp;
  if (v.cut) {
    into = ctx.createBiquadFilter();
    into.type = "lowpass";
    into.frequency.value = v.cut;
    into.connect(amp);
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
    osc.frequency.value = f * times;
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
};
function strike(name, to, at, vol) {
  const { ctx } = audio();
  const [n, body] = DRUMS[name];
  const env = (length, loud) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * loud * 0.5, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    g.connect(to);
    return g;
  };
  if (n) {
    if (!hiss) {
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const [type, cut, length, loud] = n;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    src.buffer = hiss;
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

function bar(s, to, n, start, step) {
  const size = s.n || 16;
  const { shift, quiet } = band.dress;
  const pass = Math.floor(n / s.chords.length) % s.passes;
  const chord = s.chords[n % s.chords.length];
  for (const part of s.parts) {
    if (part.in && !part.in.includes(pass)) continue;
    // Somebody sits out the first few bars, or a whole passage.
    if (quiet.includes(part) && n % (s.chords.length * s.passes) < s.chords.length) continue;
    const row = part.p[n % part.p.length];
    for (let k = 0; k < size; k++) {
      const c = row[k];
      if (!c || c === "." || c === "_") continue;
      const at = start + (k + (k % 2 ? s.swing || 0 : 0)) * step;
      if (c === "x" || c === "o") {
        strike(part.i, to, at, part.v * (c === "x" ? 1 : 0.5));
        continue;
      }
      let long = 1;
      while (row[k + long] === "_") long++;
      const root = s.root + shift + 12 * (part.o || 0);
      const loud = part.v * (0.9 + Math.random() * 0.2);
      if (c === "*")
        for (const d of [0, 2, 4])
          voice(part.i, to, at, pitch(root, s.scale, chord + d), long * step, loud * 0.7);
      else {
        const d = parseInt(c, 16);
        // In a chord part, the numbers climb the scale from the chord's root.
        const [scale, note] = part.free
          ? [part.free === true ? s.scale : part.free, d]
          : [s.scale, chord + d];
        voice(part.i, to, at, pitch(root, scale, note), long * step, loud);
      }
    }
  }
}

const AHEAD = 0.35;
let world = "";
let sky = "";
// How far each place has got through its own songs.
const turn = {};
let cue = null;
let band = null;
let clock = 0;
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
// Written for quiet instruments, so they get a little more room.
const SOFT = new Set(
  "misty velvet toybox drip hayloft roots coins frosty window noonday elegy milky sleepless downpour dustlight".split(" "),
);
const FIGHTS = new Set(["battle", "hunt", "winter"]);
// The next song of a place. What the sky is doing gets every other turn.
function song(place) {
  const own = SETS[place] || [place];
  const wet = SETS[place] && place === world ? SKY[sky] : null;
  const n = (turn[place] = (turn[place] ?? Math.floor(Math.random() * own.length) - 1) + 1);
  if (wet && n % 2 === 0) return wet[(n >> 1) % wet.length];
  return own[(wet ? n >> 1 : n) % own.length];
}
function swap(rest = false) {
  const a = audio();
  if (!a) return;
  const place = on ? (cue ?? world) : "";
  if (band?.place === place && !band.over) return;
  const name = place && song(place);
  const now = a.ctx.currentTime;
  if (band) {
    const { gain, room } = band;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, FIGHTS.has(name) ? 0.15 : 0.6);
    setTimeout(() => (gain.disconnect(), room.disconnect()), 5000);
    band = null;
  }
  if (name !== "loop" && !SCORES[name]) {
    if (!place) band = null;
    return;
  }
  const sharp = FIGHTS.has(name);
  const gain = a.ctx.createGain();
  // Worry closes the room a little, and calm opens it again.
  const room = a.ctx.createBiquadFilter();
  room.type = "lowpass";
  room.frequency.value = 9000;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.setTargetAtTime(0.6 * (SOFT.has(name) ? 1.7 : 1), now + 0.1, sharp ? 0.1 : 0.9);
  gain.connect(room).connect(a.band);
  // The same song is never quite the same: a different key, a hair slower or
  // faster, and one player who comes in late.
  const s = SCORES[name];
  const spare = s?.parts.filter((p) => !p.in && !/bass|drone/.test(p.i)) || [];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  band = {
    name,
    place,
    gain,
    room,
    n: 0,
    // A breath between two songs, so the street can be heard.
    next: now + (sharp ? 0.1 : rest ? 5 + Math.random() * 5 : 0.5),
    dress: {
      shift: s && !sharp ? pick([-2, 0, 0, 0, 2, 3]) : 0,
      pace: sharp ? 1 : 0.97 + Math.random() * 0.06,
      quiet: spare.length > 1 && Math.random() < 0.6 ? [pick(spare)] : [],
    },
  };
  if (name === "loop") band.grid = loadBeat();
  clock ||= setInterval(tick, 90);
}
function tick() {
  const a = audio();
  if (!band || !a || a.ctx.state !== "running") return;
  // After a pause, pick the tune up from here instead of catching up.
  if (band.next < a.ctx.currentTime) band.next = a.ctx.currentTime + 0.05;
  while (band.next < a.ctx.currentTime + AHEAD) {
    if (band.grid) {
      if (!isMuted())
        machine(band.grid, band.gain, band.n >> 3, band.n % 8, band.next);
      band.next += LOOP_STEP;
    } else {
      const s = SCORES[band.name];
      const long = (60 / (s.bpm * band.dress.pace)) * (s.beats || 4);
      // Twice through, and then something else, if this place has it.
      if (
        (SETS[band.place]?.length > 1 || SKY[sky]) &&
        band.n >= s.chords.length * s.passes * 2
      ) {
        band.over = true;
        return swap(true);
      }
      if (!isMuted()) bar(s, band.gain, band.n, band.next, long / (s.n || 16));
      band.next += long;
    }
    band.n++;
  }
}
// What this place plays, and what a moment plays instead of it: a name, "" for
// silence, or null to hand it back to the place.
export function tune(name, weather = "") {
  sky = weather;
  // The quiet house has nothing playing in it at all.
  world = name === "silence" ? "" : SCORES[name] || SETS[name] || name === "loop" ? name : "gallery";
  swap();
}
export function moment(name) {
  cue = name;
  swap();
}
const HEAVY = { sad: 1300, worried: 1700, scared: 900, tired: 2000, angry: 2400 };
export function shade(mood) {
  const a = audio();
  if (a && band)
    band.room.frequency.setTargetAtTime(HEAVY[mood] || 9000, a.ctx.currentTime, 0.7);
}
export const nowPlaying = () => band?.name || "";
export const scores = Object.keys(SCORES);
export const songbook = SCORES;
