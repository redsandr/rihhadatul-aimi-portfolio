// Every sound but the music. No audio files, nothing plays before a user gesture.
// Everything runs through one of three groups, so the music can step back for a
// voice or a win: `fx` for sounds, `air` for places, `band` for music.js.
//
// Things that knock, tear, splash or bark are made in foley.js. Weather and
// rooms are in air.js. What stays here is whatever is a tone: bells, phones,
// birds, the cat, and the little fanfares. And who hears what from where.
import { airs, bed } from "./air.js";
import { foley, knows, later, noise, RATE, Sieve, take, warm } from "./foley.js";

let ctx = null;
let out = null;
let muted = false;
try {
  muted = localStorage.getItem("audit-muted") === "1";
} catch {}

export const isMuted = () => muted;
export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem("audit-muted", value ? "1" : "0");
  } catch {}
  out?.main.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.1);
}
// The shared context and its groups, once the player has touched something.
export const audio = () => ctx && { ctx, ...out };
let stocked = false;
export function unlock() {
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    const main = ctx.createGain();
    main.gain.value = muted ? 0 : 1;
    // Catches the odd moment when many things happen at once.
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -14;
    limit.ratio.value = 5;
    main.connect(limit).connect(ctx.destination);
    const group = () => {
      const g = ctx.createGain();
      g.connect(main);
      return g;
    };
    out = { main, fx: group(), air: group(), band: group() };
    // The music is in front. A place is behind it, and so is nearly everything
    // anybody does there.
    out.fx.gain.value = 0.55;
    out.air.gain.value = 0.62;
    space(where);
  }
  if (ctx.state === "suspended") ctx.resume();
  if (!stocked) (stocked = true), later(() => ready("walk"));
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) ctx?.suspend();
  else ctx?.resume();
});

const { PI, random, sin, max, min } = Math;

// ------------------------------------------------------- the sound of a place
const playing = {};
// The test room listens to one of them at a time.
let alone = null;
export const solo = (id) => (id !== undefined && ((alone = id), beds({})), alone);
export { airs };
export function beds(want) {
  if (!ctx) return;
  if (alone) want = { [alone]: 1 };
  for (const id of new Set([...Object.keys(want), ...Object.keys(playing)])) {
    const level = max(0, want[id] || 0);
    if (!playing[id]) {
      if (!level || !airs.includes(id)) continue;
      const amp = ctx.createGain();
      amp.gain.value = 0;
      amp.connect(out.air);
      const b = (playing[id] = { amp, level: 0, id });
      // It may take a moment to be made. It comes in quietly whenever it is.
      bed(ctx, id, (buffer) => {
        const source = ctx.createBufferSource();
        Object.assign(source, { buffer, loop: true });
        source.connect(amp);
        source.start(0, random() * buffer.duration);
        b.on = true;
        amp.gain.setTargetAtTime(b.level, ctx.currentTime, 0.8);
      });
    }
    const b = playing[id];
    if (Math.abs(b.level - level) < 0.01 && level) continue;
    if (b.level === level) continue;
    b.level = level;
    if (b.on) b.amp.gain.setTargetAtTime(level, ctx.currentTime, 0.5);
  }
}

// ------------------------------------------------------- the walls around it
// How long a knock stays in the air here: seconds, how dark, how much of it.
const SPACES = {
  open: [0.9, 0.3, 0.07],
  room: [0.45, 0.35, 0.16],
  tile: [1.1, 0.7, 0.24],
  hall: [2.4, 0.3, 0.38],
};
const halls = {};
let where = "open";
export function space(id) {
  where = SPACES[id] ? id : "room";
  if (!ctx) return;
  if (!halls[where]) {
    const [sec, bright, wet] = SPACES[where];
    // Unlike everything else, this has to be made at the machine's own speed.
    const rate = ctx.sampleRate;
    const n = Math.floor(sec * rate);
    const buffer = ctx.createBuffer(2, n, rate);
    for (const c of [0, 1]) {
      const d = buffer.getChannelData(c);
      let y = 0;
      for (let i = 0; i < n; i++) {
        const k = i / n;
        y += bright * (1 - k * 0.7) * (noise() - y);
        d[i] = y * (1 - k) ** 4;
      }
      // The nearest walls first, one at a time.
      for (let i = 0; i < 5; i++) d[Math.floor((0.006 + random() * (where === "hall" ? 0.09 : 0.035)) * rate)] += (random() - 0.5) * 1.4;
    }
    const send = ctx.createGain();
    const box = ctx.createConvolver();
    const amp = ctx.createGain();
    box.buffer = buffer;
    amp.gain.value = wet;
    send.connect(box).connect(amp).connect(out.fx);
    halls[where] = send;
  }
  out.echo = halls[where];
}
// One noise out of the box. `at` is where it is from where he stands: `pan` from
// -1 to 1, `far` from 0 to 1. Far things are quieter, duller, and more room than
// thing.
// Whatever goes on and on is noticed less and less, until it stops for a while.
const heard = {};
function dulled(name) {
  const h = (heard[name] ||= { much: 0, at: 0 });
  h.much = h.much * 0.5 ** ((ctx.currentTime - h.at) / 2.5) + 1;
  h.at = ctx.currentTime;
  return max(0.58, 1.08 - h.much * 0.08);
}
function drop(name, { gain = 1, rate = 1, at = 0, dry } = {}) {
  const t = ctx.currentTime + at * (0.8 + random() * 0.5);
  const source = ctx.createBufferSource();
  source.buffer = take(ctx, name);
  source.playbackRate.value = rate * vary * (0.94 + random() * 0.12);
  const amp = ctx.createGain();
  amp.gain.value = gain * dulled(name) * (0.82 + random() * 0.3) * (1 - here.far) ** 1.4;
  let last = source.connect(amp);
  // A little brighter or duller than the last time.
  const tint = ctx.createBiquadFilter();
  Object.assign(tint, { type: "highshelf" });
  tint.frequency.value = 1800;
  tint.gain.value = (random() - 0.6) * 7;
  last = last.connect(tint);
  if (here.far > 0.12) {
    const wall = ctx.createBiquadFilter();
    wall.type = "lowpass";
    wall.frequency.value = 15000 * 0.09 ** here.far;
    last = last.connect(wall);
  }
  last.connect(here.to);
  if (!dry && out.echo && !here.dry) {
    const send = ctx.createGain();
    send.gain.value = 1 + here.far * 1.2;
    last.connect(send).connect(out.echo);
  }
  source.start(t);
}

// A small two-stroke: fifty little explosions a second in a tin pipe, and none
// of them quite like the last.
let bang = null;
function twostroke() {
  if (bang) return bang;
  const [fires, n] = [60, Math.floor(RATE * 1.2)];
  bang = ctx.createBuffer(1, n, RATE);
  const d = bang.getChannelData(0);
  const pipe = new Sieve(900, 0.8, "low");
  // Six different ones, in no particular order.
  const pops = Array.from({ length: 6 }, () =>
    Float32Array.from({ length: Math.floor(n / 14) }, (_, i) => {
      const t = i / RATE;
      return sin(2 * PI * 118 * t) * Math.exp(-t * 70) + sin(2 * PI * 287 * t) * Math.exp(-t * 110) * 0.6 + noise() * Math.exp(-t * 300) * 0.7;
    }),
  );
  for (let k = 0; k < fires; k++) {
    const from = Math.floor((k / fires) * n + random() * 26);
    const [loud, pop] = [0.7 + random() * 0.5, pops[Math.floor(random() * 6)]];
    for (let i = 0; i < pop.length; i++) d[(from + i) % n] += loud * pop[i];
  }
  for (let i = 0; i < n * 2; i++) (i >= n ? (d[i - n] = pipe.run(d[i - n]) * 0.6) : pipe.run(d[i]));
  return bang;
}
let motor = null;
export function engine(level) {
  if (!ctx || (!motor && !level)) return;
  if (!motor) {
    const run = ctx.createBufferSource();
    const amp = ctx.createGain();
    amp.gain.value = 0;
    Object.assign(run, { buffer: twostroke(), loop: true });
    run.connect(amp).connect(out.fx);
    run.start();
    motor = { run, amp };
  }
  const on = level > 0.03;
  motor.run.playbackRate.setTargetAtTime(0.62 + level * 1.15, ctx.currentTime, 0.12);
  motor.amp.gain.setTargetAtTime(on ? 0.05 + level * 0.06 : 0, ctx.currentTime, 0.09);
}
// The same engine, for a moment: [when, how fast] in turns.
function vroom(ways, gain) {
  const t = ctx.currentTime;
  const run = ctx.createBufferSource();
  const amp = ctx.createGain();
  Object.assign(run, { buffer: twostroke(), loop: true });
  const end = ways[ways.length - 1][0];
  amp.gain.setValueAtTime(0.0001, t);
  for (const [at, rate, loud] of ways) {
    run.playbackRate.linearRampToValueAtTime(rate * vary, t + at + 0.001);
    amp.gain.linearRampToValueAtTime(gain * loud + 0.0001, t + at + 0.001);
  }
  run.connect(amp).connect(here.to);
  run.start(t);
  run.stop(t + end + 0.05);
}

// A room tone for the places that should not feel like home.
let drone = null;
export function mood(level) {
  if (!ctx || (!drone && !level)) return;
  if (!drone) {
    const amp = ctx.createGain();
    amp.gain.value = 0;
    for (const f of [41, 43.5, 82.7]) {
      const osc = ctx.createOscillator();
      osc.type = f > 60 ? "sine" : "triangle";
      osc.frequency.value = f;
      osc.connect(amp);
      osc.start();
    }
    amp.connect(out.air);
    drone = amp;
  }
  drone.gain.setTargetAtTime(level * 0.07, ctx.currentTime, 0.8);
}

// Set for each sound as it starts, so no two footsteps are the same recording.
let vary = 1;
// And where it is: how far off, and on which side.
let here = { far: 0 };
function tone(freq, start, length, { type = "sine", gain = 0.08, to } = {}) {
  freq *= vary;
  if (to) to *= vary;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + length);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(here.to);
  osc.start(t);
  osc.stop(t + length + 0.02);
}
function thump(start, length, cutoff, gain, type = "lowpass", q = 0.7) {
  const t = ctx.currentTime + start;
  const size = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 3;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  source.buffer = buffer;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.value = cutoff * vary;
  amp.gain.value = gain * (0.85 + Math.random() * 0.3);
  source.connect(filter).connect(amp).connect(here.to);
  source.start(t);
}

// A cat, from the pitch up: `shape` is where the voice goes, and the mouth
// opens in the middle of the word.
function mewl(start, length, shape, gain, open = 2100) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const mouth = ctx.createBiquadFilter();
  osc.type = "sawtooth";
  mouth.type = "bandpass";
  mouth.Q.value = 1.8;
  mouth.frequency.setValueAtTime(750, t);
  mouth.frequency.linearRampToValueAtTime(open, t + length * 0.45);
  mouth.frequency.linearRampToValueAtTime(820, t + length);
  shape.forEach((f, i) => osc.frequency[i ? "linearRampToValueAtTime" : "setValueAtTime"](f * vary, t + (length * i) / (shape.length - 1)));
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.linearRampToValueAtTime(gain, t + Math.min(0.06, length * 0.3));
  amp.gain.setValueAtTime(gain, t + length * 0.6);
  amp.gain.linearRampToValueAtTime(0.0001, t + length);
  osc.connect(mouth).connect(amp).connect(here.to);
  osc.start(t);
  osc.stop(t + length + 0.02);
}
// Who is walking. Nobody on this street has the same shoes.
const said = { at: 0, way: 1 };
const WEARS = {
  plain: { gain: 0.85 },
  sebas: {},
  // Forty kilos of iron and a man under it.
  guts: { gain: 1.45, rate: 0.74, over: [["plate2", 1.1]] },
  ciri: { gain: 0.85, rate: 1.05, over: [["jingle", 0.12, 0.4]] },
  guard: { gain: 1.1, rate: 0.93, over: [["keys", 1, 0.7]] },
  courier: { gain: 0.9, rate: 1.12 },
  nenek: { gain: 0.55, rate: 1.1, over: [["sandal", 1]] },
  cook: { gain: 0.7, over: [["sandal", 0.9]] },
  driver: { gain: 0.7, over: [["sandal", 0.9]] },
  fisher: { gain: 1.15, rate: 0.86 },
  dad: { gain: 1.1, rate: 0.86 },
  keeper: { gain: 1.1, rate: 0.88 },
  nurse: { gain: 0.12, rate: 1.1 },
  student: { gain: 0.75, rate: 1.1 },
  fran: { gain: 0.45, rate: 1.24 },
  theresa: { gain: 0.8, rate: 1.06 },
  sebastian: { gain: 1, rate: 0.95 },
  cahara: { gain: 1, rate: 0.92, over: [["keys", 0.5, 0.4]] },
  cat: { gain: 1, only: "paw" },
  beast: { gain: 5, rate: 0.8, only: "paw" },
};

// A list of ways to say the same thing takes turns, and never the same one
// twice in a row.
const sounds = {
  // Every floor answers a shoe differently, and every pair of shoes is
  // somebody's. `floor` may be only a name, or { floor, who, run }.
  step: (how) => {
    const { floor = "stone", who, run = 0, soft = 1 } = typeof how === "string" ? { floor: how } : how || {};
    const { gain = 1, rate = 1, over = [], only } = WEARS[who] || WEARS.plain;
    const loud = gain * soft * (1 + run * 0.35) * 0.7;
    if (only) return drop(only === "paw" ? (/wood|tile|stone|road/.test(floor) && random() < 0.5 ? "claws" : "pad") : only, { gain: loud, rate });
    const name = `step-${floor}`;
    drop(knows(name) ? name : "step-stone", { gain: loud, rate: rate * (1 + run * 0.05) });
    for (const [extra, g, odds = 1] of over) if (random() < odds) drop(extra, { gain: g * soft * 0.7, at: 0.02 });
    // Old boards. Not every one of them, and never on time.
    if (floor === "wood" && random() < 0.05) drop("board", { gain: 0.8 * soft, at: 0.04 });
  },
  // A blow that lands. `n` is how much of him was in it, `on` what it landed in,
  // `by` what with, and `last` if that was the end of it.
  strike: ({ n = 1, on = "cloth", by = "blade", last = false } = {}) => {
    const deep = by === "great" ? 0.82 : 1;
    if (by === "blade") drop("slash", { gain: n > 1 ? 0.45 : 0.7 });
    if (by === "great") drop("slash", { gain: 0.5, rate: 0.62 });
    if (by === "fist") drop("punch", { gain: 0.85 });
    if (by === "stick") drop("stick", { gain: 2.4, rate: 0.7 });
    drop(`blow${min(3, max(1, Math.round(n)) + (by === "great" ? 1 : 0))}`, { gain: 0.66, rate: deep });
    if (knows(`in-${on}`)) drop(`in-${on}`, { gain: 0.72 + n * 0.1, at: 0.008 });
    if (last && knows(`end-${on}`)) drop(`end-${on}`, { gain: 0.85, at: 0.06 });
  },
  // What each of them does just before.
  tell: (kind) => {
    if (/hound|runner/.test(kind)) drop("growl", { gain: 1.1, rate: 1.15 });
    else if (kind === "alpha") (drop("growl", { gain: 1.5, rate: 0.66 }), drop("low", { gain: 0.6 }));
    else if (kind === "crawler") (drop("jingle", { gain: 1.3 }), drop("creak", { gain: 0.7, rate: 1.5 }));
    else if (kind === "clerk") (drop("sheet", { gain: 1.3 }), drop("stick", { gain: 0.8, at: 0.12 }));
    else if (kind === "screen") (drop("static", { gain: 0.7 }), drop("low", { gain: 0.6 }));
    else if (kind === "ghost") drop("breath", { gain: 1.6 });
    else if (kind === "hands") drop("in-soil", { gain: 0.8, rate: 0.8 });
    else drop("low", { gain: 1 });
  },
  yelp: (kind) => drop("yelp", { rate: kind === "alpha" ? 0.62 : kind === "runner" ? 1.15 : 1, gain: kind === "alpha" ? 1.4 : 1 }),
  heart: (fear = 0) => drop("heart", { gain: 0.35 + fear * 1.1, dry: true }),
  jump: () => (drop("swipe", { gain: 0.8 }), tone(260, 0, 0.14, { to: 480, gain: 0.018, type: "triangle" })),
  firework: () => (tone(900, 0, 0.5, { to: 1900, gain: 0.012 }), drop("thud", { gain: 0.8, at: 0.5, rate: 0.7 }), drop("sizzle", { gain: 0.35, at: 0.62, rate: 1.3 })),
  // Found something: the paper first, and then the two notes.
  paper: () => {
    drop("sheet", { gain: 1.1 });
    tone(660, 0.04, 0.14, { type: "triangle", gain: 0.05 });
    tone(990, 0.12, 0.2, { type: "triangle", gain: 0.05 });
  },
  leaf: () => (drop("leaf"), tone(880, 0.05, 0.16, { type: "triangle", gain: 0.03 })),
  stamp: () => (drop("ink", { gain: 1.1 }), drop("thud", { gain: 0.25 })),
  sizzle: () => (drop("sizzle"), tone(784, 0.05, 0.2, { type: "triangle", gain: 0.03 })),
  good: () => {
    tone(523, 0, 0.12, { type: "triangle", gain: 0.06 });
    tone(784, 0.08, 0.2, { type: "triangle", gain: 0.06 });
  },
  sent: () => (drop("page", { gain: 0.7, rate: 1.3, dry: true }), tone(660, 0.02, 0.16, { to: 990, gain: 0.02 })),
  rows: () => [0, 0.13, 0.22, 0.38, 0.5, 0.71, 0.84].forEach((at) => drop("wheel", { at, dry: true })),
  buzz: () => {
    // On a table. The table joins in.
    for (const at of [0, 0.42]) {
      tone(148, at, 0.3, { type: "square", gain: 0.01 });
      for (let i = 0; i < 7; i++) drop("glass", { at: at + i * 0.042, gain: 0.5, rate: 0.5 });
    }
  },
  lens: () => (drop("click", { gain: 0.8, rate: 1.3 }), drop("pick", { gain: 0.7, at: 0.12 })),
  parcel: () => (drop("put", { gain: 1.4, rate: 0.8 }), tone(659, 0.05, 0.14, { type: "triangle", gain: 0.06 }), tone(988, 0.13, 0.22, { type: "triangle", gain: 0.06 })),
  map: () => (drop("page"), [392, 523, 659].forEach((f, i) => tone(f, 0.12 + i * 0.11, 0.7, { type: "triangle", gain: 0.06 }))),
  tape: () => (drop("tape"), tone(330, 0.24, 0.5, { to: 440, type: "triangle", gain: 0.05 })),
  // Somebody else's evening, going past the end of the street.
  scooter: () => vroom([[0, 1, 0], [0.9, 1.25, 1], [1.7, 1.15, 0.8], [3, 0.95, 0]], 0.036),
  rev: () => vroom([[0, 0.7, 0.4], [0.14, 1.7, 1], [0.36, 0.9, 0.7], [0.52, 1.9, 1], [1.1, 0.7, 0]], 0.13),
  // One syllable. Everybody in town has their own pitch, and wanders round it:
  // up a little, down a little, some swallowed, and a breath before starting over.
  voice: (pitch = 200) => {
    const now = ctx.currentTime;
    if (now - said.at > 0.7) said.way = 1.1;
    said.at = now;
    if (random() < 0.14) return void (said.way = 1.08);
    said.way += (0.96 - said.way) * 0.3 + (random() - 0.5) * 0.2;
    const f = pitch * said.way;
    const long = 0.035 + random() ** 2 * 0.075;
    const loud = 0.024 + random() * 0.02;
    const open = random();
    tone(f, 0, long, { type: "triangle", to: f * (0.86 + random() * 0.24), gain: loud });
    // Which vowel it was.
    tone(f * (open < 0.4 ? 2 : open < 0.75 ? 3 : 4), 0, long * 0.7, { to: f * (open < 0.4 ? 2.2 : 2.7), gain: loud * 0.4 });
  },
  honk: () => {
    for (const at of [0, 0.16]) {
      tone(466, at, 0.12, { type: "square", gain: 0.025 });
      tone(587, at, 0.12, { type: "square", gain: 0.018 });
    }
  },
  // Every floor answers a shoe differently.
  // Only paper: nobody has found anything.
  note: (freq = 440) => {
    tone(freq, 0, 1.4, { type: "triangle", gain: 0.11 });
    tone(freq * 2, 0, 0.7, { gain: 0.025 });
  },
  bad: () => tone(190, 0, 0.18, { to: 130, type: "triangle", gain: 0.08 }),
  light: () =>
    [392, 494, 587, 784].forEach((f, i) =>
      tone(f, i * 0.14, 0.9, { type: "triangle", gain: 0.05 }),
    ),
  // ------------------------------------------------- things to eat and drink
  // ------------------------------------------------------------- out of doors
  chirp: () => [0, 0.13, 0.3].forEach((t) => tone(1500, t, 0.07, { to: 1150, gain: 0.03, type: "triangle" })),
  bees: () =>
    [0, 0.2, 0.4].forEach((t) =>
      tone(190 + t * 90, t, 0.3, { to: 235, type: "sawtooth", gain: 0.012 }),
    ),
  // A deputy's whistle.
  whistle: () => {
    for (const d of [0, 0.03]) tone(2350 + d * 900, 0, 0.62, { to: 2480, type: "square", gain: 0.018 });
  },
  bell: () => {
    for (const [f, g] of [
      [392, 0.09],
      [923, 0.05],
      [1290, 0.025],
    ])
      tone(f, 0, 2.6, { gain: g });
  },
  star: (n = 0) =>
    tone([523, 587, 659, 784, 880, 1047, 1175][n % 7], 0, 0.9, { gain: 0.07 }),
  // ----------------------------------------------------------- the weather
  foghorn: () => {
    tone(82, 0, 2.6, { gain: 0.035, type: "triangle" });
    tone(123, 0.02, 2.5, { gain: 0.016 });
    tone(78, 3, 1.4, { gain: 0.02, type: "triangle" });
  },
  // -------------------------------------------- mornings, and the wrong hour
  bird: () => {
    const f = 2300 + Math.random() * 900;
    for (let i = 0; i < 4; i++)
      tone(f, i * 0.13, 0.09, { to: f * (i % 2 ? 0.8 : 1.25), gain: 0.014 });
  },
  sparrow: () => {
    for (let i = 0; i < 7; i++)
      tone(3600 + Math.random() * 900, i * 0.075, 0.04, {
        to: 3000,
        gain: 0.009,
      });
  },
  nightbird: () => {
    for (const t of [0, 0.5, 1])
      tone(860, t, 0.2, { to: 1180, gain: 0.01 });
  },
  // ------------------------------------------------------------- old rooms
  chime: () =>
    [880, 1174, 1318].forEach((f, i) =>
      tone(f, i * 0.23 + Math.random() * 0.08, 1.6, { gain: 0.012 }),
    ),
  fridge: () => {
    tone(98, 0, 2.6, { type: "triangle", gain: 0.012 });
    thump(2.5, 0.12, 160, 0.3);
  },
  neon: () => {
    for (const t of [0, 0.09, 0.32])
      tone(120, t, 0.07, { type: "sawtooth", gain: 0.006 });
    tone(240, 0.42, 0.9, { type: "sawtooth", gain: 0.0025 });
  },
  // Somebody who's paying, and somebody who isn't. The second one doesn't push.
  ping: () => [0, 0.09].forEach((t, i) => tone(i ? 1175 : 880, t, 0.16, { type: "triangle", gain: 0.05 })),
  soft: () => tone(587, 0, 0.7, { gain: 0.03 }),
  // ------------------------------------------------- his screen, on a Wednesday
  // Ilham's is the start of a tune. Nobody else's is.
  hello: () => [587, 494, 587, 784].forEach((f, i) => tone(f, [0, 0.16, 0.24, 0.32][i], i === 3 ? 0.9 : 0.4, { type: "triangle", gain: 0.036 })),
  line: () => tone(587, 0, 0.35, { type: "triangle", gain: 0.022 }),
  // Every client has a noise of their own. None of them is a tune.
  mail: (who = 0) => {
    const [a, b, gap] = [[880, 1175, 0.09], [740, 740, 0.13], [1047, 880, 0.07], [1319, 1568, 0.06], [523, 523, 0.18]][who % 5];
    tone(a, 0, 0.16, { type: "triangle", gain: 0.045 });
    tone(b, gap, 0.2, { type: "triangle", gain: 0.045 });
  },
  nag: () => [0, 0.08, 0.16].forEach((t) => tone(1175, t, 0.07, { type: "square", gain: 0.011 })),
  seen: () => [0, 0.09].forEach((t) => tone(1760, t, 0.05, { gain: 0.012 })),
  // One finger, two fingers: each a step higher.
  finger: (n = 1) => (tone([392, 440, 494, 587, 659, 392][n % 6], 0, 0.14, { type: "triangle", gain: 0.05 }), thump(0, 0.04, 1700, 0.05, "bandpass")),
  // ----------------------------------------------------------------- Lyusha
  mew: [
    () => mewl(0, 0.34, [620, 880, 700], 0.05),
    () => mewl(0, 0.26, [760, 960, 890], 0.045, 2500),
    () => mewl(0, 0.44, [560, 820, 800, 520], 0.05),
  ],
  beg: () => mewl(0, 0.78, [640, 980, 1010, 900, 600], 0.055, 2600),
  chirrup: [() => [0, 0.07, 0.14].forEach((t, i) => mewl(t, 0.075, [430 + i * 90, 560 + i * 110], 0.045, 1700)), () => mewl(0, 0.22, [420, 470, 760], 0.045, 1900)],
  grump: () => (mewl(0, 0.4, [410, 360, 300], 0.05, 1100), mewl(0.44, 0.2, [330, 290], 0.035, 900)),
  yawn: () => mewl(0, 0.9, [520, 780, 690, 380], 0.028, 1900),
  // --------------------------------------------------------- the rider's side
  horn: () => {
    for (const f of [98, 147, 196]) {
      tone(f, 0, 1.1, { type: "sawtooth", gain: 0.022 });
      tone(f * 0.94, 1, 1.6, { type: "sawtooth", gain: 0.026 });
    }
  },
  // An old bell, twice, in another room.
  ring: () => {
    for (const t of [0, 0.5]) for (let i = 0; i < 7; i++) tone(i % 2 ? 1560 : 1320, t + i * 0.05, 0.09, { type: "triangle", gain: 0.035 });
  },
  save: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.22, 2.2, { gain: 0.045 })),
  blink: () => tone(1318, 0, 0.3, { gain: 0.03 }),
  start: () =>
    [440, 440, 880].forEach((f, i) =>
      tone(f, i * 0.22, i === 2 ? 0.5 : 0.12, { type: "square", gain: 0.02 }),
    ),
  // ---------------------------------------------------------- little fanfares
  quest: () => {
    thump(0, 0.14, 4200, 0.08, "bandpass");
    [294, 440, 587].forEach((f, i) =>
      tone(f, 0.05 + i * 0.13, 0.8, { type: "triangle", gain: 0.065 }),
    );
  },
  finished: () => {
    thump(0, 0.2, 240, 0.7);
    [392, 523, 659, 784].forEach((f, i) =>
      tone(f, 0.12 + i * 0.12, 1.1, { type: "triangle", gain: 0.065 }),
    );
    tone(1047, 0.62, 1.6, { gain: 0.05 });
  },
  secret: () =>
    [659, 932, 784, 1109, 988].forEach((f, i) =>
      tone(f, i * 0.09, 0.7, { gain: 0.05 }),
    ),
  win: () => {
    [262, 330, 392, 523, 659].forEach((f, i) =>
      tone(f, i * 0.1, 1.5, { type: "triangle", gain: 0.07 }),
    );
    tone(131, 0, 1.6, { type: "triangle", gain: 0.12 });
  },
  lose: () => {
    [330, 311, 262, 196].forEach((f, i) =>
      tone(f, i * 0.28, 1.1, { type: "triangle", gain: 0.07 }),
    );
    tone(65, 0.2, 2.2, { to: 49, type: "triangle", gain: 0.14 });
  },
};
// These have to stay in tune with the music, or with each other.
const TUNED = new Set(
  "note star light good win lose quest finished secret tape map start bell horn paper parcel voice hello line finger".split(
    " ",
  ),
);
// The music steps back for these, for this many seconds.
const BIG = {
  finished: 1.8,
  secret: 1.1,
  quest: 1,
  tape: 0.9,
  win: 2.2,
  lose: 2.4,
  horn: 2,
  stamp: 0.5,
  light: 1.2,
  map: 1,
};
// These are made of foley, which already knows how far away it is.
const HEARD = new Set("step strike tell yelp heart stamp buzz lens".split(" "));
const last = {};
export const soundbook = [...new Set([...Object.keys(sounds), ...foley])];
// These come out of the screen, not out of the street.
const FLAT = /^(tap|key|space|enter|typing|mouse|wheel|line|hello|mail|nag|seen|voice|note|star|good|bad|finger|ping|soft|sent|rows|glass|heart|quest|finished|secret|win|lose|light|save|start|map|tape|blink)$/;
export function play(name, value, at) {
  if (muted || !ctx || ctx.state !== "running") return;
  if (at?.far >= 1) return;
  if (import.meta.env?.DEV && !sounds[name] && !knows(name)) console.warn("No sound:", name);
  vary = TUNED.has(name) ? 1 : 0.93 + random() * 0.14;
  here = { far: max(0, at?.far || 0), dry: FLAT.test(name), to: out.fx };
  if (at?.pan && ctx.createStereoPanner) {
    here.to = ctx.createStereoPanner();
    here.to.pan.value = max(-1, min(1, at.pan));
    here.to.connect(out.fx);
  }
  if (here.far && sounds[name] && !HEARD.has(name)) {
    // Tones know nothing about distance, so they are turned down on the way.
    const amp = ctx.createGain();
    amp.gain.value = (1 - here.far) ** 1.4;
    amp.connect(here.to);
    here.to = amp;
  }
  let ways = sounds[name];
  if (Array.isArray(ways)) {
    const next = (last[name] + 1 + Math.floor(random() * (ways.length - 1))) % ways.length || 0;
    ways = ways[(last[name] = next)];
  }
  if (ways) ways(value);
  else if (knows(name)) drop(name);
  vary = 1;
  if (BIG[name]) {
    const now = ctx.currentTime;
    const { gain } = out.band;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(0.5, now, 0.05);
    gain.setTargetAtTime(1, now + BIG[name], 0.5);
  }
}
// What he's about to need, made while nobody's listening.
const KITS = {
  walk: ["step-stone", "step-road", "step-wood", "step-path", "step-grass", "step-tile", "tap", "cloth", "door", "click", "cup"],
  wet: ["step-wet", "step-puddle", "step-mud", "splash", "drops", "gutter", "thunder"],
  fight: ["swing", "slash", "blow1", "blow2", "blow3", "clang", "parry", "block", "hurt", "tumble", "whoosh", "land", "thud", "growl", "yelp", "howl", "low", "in-ice", "end-ice", "charge", "step-leaves", "pad"],
};
export const ready = (kit) => ctx && warm(ctx, KITS[kit] || []);
