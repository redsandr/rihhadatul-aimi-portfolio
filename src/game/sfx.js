// Small synthesized sounds. No audio files, nothing plays before a user gesture.
// Everything runs through one of three groups, so the music can step back for a
// voice or a win: `fx` for sounds, `air` for places, `band` for music.js.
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
  }
  if (ctx.state === "suspended") ctx.resume();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) ctx?.suspend();
  else ctx?.resume();
});

// ------------------------------------------------------- the sound of a place
// Each one is six seconds of drawn noise that loops without a seam.
const { PI, random, sin } = Math;
const noise = () => random() * 2 - 1;
const low = (k) => {
  let y = 0;
  return (x) => (y += k * (x - y));
};
const LOOP = 6;
const wave = (t, n, phase = 0) => sin(((2 * PI * n) / LOOP) * t + phase);
const AIR = {
  sea: () => {
    const f = low(0.08);
    return (t) => f(noise()) * (0.75 + 0.55 * wave(t, 1)) * 0.5;
  },
  wind: () => {
    const f = low(0.03);
    const g = low(0.004);
    return (t) => {
      const x = f(noise());
      return (x - g(x)) * (0.7 + 0.4 * wave(t, 1) + 0.25 * wave(t, 3, 2)) * 1.1;
    };
  },
  stream: () => {
    const f = low(0.35);
    const g = low(0.09);
    return (t) => {
      const x = f(noise());
      return (x - g(x)) * (0.8 + 0.2 * wave(t, 7) * wave(t, 5, 1)) * 0.2;
    };
  },
  crickets: () => (t) => {
    const one = (hz, n, at) =>
      sin(2 * PI * hz * t) *
      Math.max(0, wave(t, n * 9, at)) ** 3 *
      (wave(t, n, at) > 0.1 ? 1 : 0);
    return one(4200, 8, 0) * 0.035 + one(3850, 5, 2) * 0.025;
  },
  fire: () => {
    const f = low(0.04);
    let pop = 0;
    return () => {
      if (random() < 0.00022) pop = 0.4 + random() * 0.5;
      pop *= 0.993;
      return f(noise()) * 0.32 + noise() * pop * 0.22;
    };
  },
  sizzle: () => {
    const g = low(0.35);
    let pop = 0;
    return () => {
      if (random() < 0.0006) pop = random();
      pop *= 0.99;
      const x = noise();
      return (x - g(x)) * (0.05 + pop * 0.12);
    };
  },
  room: () => {
    const f = low(0.02);
    const g = low(0.06);
    return (t) =>
      f(noise()) * 0.4 +
      g(noise()) * Math.max(0, wave(t, 11) * wave(t, 4, 1)) * 0.28;
  },
};
// Rain in the open: a wide hiss with drops in it.
AIR.rain = () => {
  const f = low(0.55);
  const g = low(0.12);
  let drop = 0;
  return () => {
    const x = f(noise());
    if (random() < 0.0009) drop = 0.5 + random() * 0.5;
    drop *= 0.985;
    return (x - g(x)) * 0.34 + noise() * drop * 0.22;
  };
};
// The same rain, heard from under a roof.
AIR.roof = () => {
  const f = low(0.05);
  const g = low(0.16);
  let drop = 0;
  return () => {
    if (random() < 0.0022) drop = 0.4 + random() * 0.6;
    drop *= 0.992;
    return f(noise()) * 0.8 + g(noise() * drop) * 1.1;
  };
};
const LOUD = {
  rain: 0.3,
  roof: 0.34,
  sea: 0.16,
  wind: 0.2,
  stream: 0.16,
  crickets: 0.35,
  fire: 0.3,
  sizzle: 0.35,
  room: 0.15,
};
const playing = {};
export function beds(want) {
  if (!ctx) return;
  for (const id of new Set([...Object.keys(want), ...Object.keys(playing)])) {
    const level = Math.max(0, want[id] || 0);
    if (!playing[id]) {
      if (!level || !AIR[id]) continue;
      const rate = ctx.sampleRate;
      const size = LOOP * rate;
      const tail = rate >> 1;
      const make = AIR[id]();
      const buffer = ctx.createBuffer(1, size, rate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = make(i / rate);
      // Fold what would come next over the start, so the loop has no edge.
      for (let i = 0; i < tail; i++) {
        const k = i / tail;
        data[i] = data[i] * k + make(LOOP + i / rate) * (1 - k);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const amp = ctx.createGain();
      amp.gain.value = 0;
      source.connect(amp).connect(out.air);
      source.start();
      playing[id] = { amp, level: 0 };
    }
    const bed = playing[id];
    if (Math.abs(bed.level - level) < 0.01) continue;
    bed.level = level;
    bed.amp.gain.setTargetAtTime(level * LOUD[id], ctx.currentTime, 0.5);
  }
}

// A small two-stroke: a buzz, not a roar.
let motor = null;
export function engine(level) {
  if (!ctx || (!motor && !level)) return;
  if (!motor) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = "sawtooth";
    amp.gain.value = 0;
    const box = ctx.createBiquadFilter();
    box.type = "lowpass";
    box.frequency.value = 520;
    osc.connect(box).connect(amp).connect(out.fx);
    osc.start();
    motor = { osc, amp };
  }
  const on = level > 0.03;
  motor.osc.frequency.setTargetAtTime(46 + level * 96, ctx.currentTime, 0.08);
  motor.amp.gain.setTargetAtTime(
    on ? 0.012 + level * 0.018 : 0,
    ctx.currentTime,
    0.07,
  );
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
  osc.connect(amp).connect(out.fx);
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
  source.connect(filter).connect(amp).connect(out.fx);
  source.start(t);
}

const sounds = {
  // One syllable. Everybody in town has their own pitch.
  voice: (pitch = 200) =>
    tone(pitch * (0.94 + Math.random() * 0.14), 0, 0.055, {
      type: "triangle",
      gain: 0.028,
    }),
  honk: () => {
    for (const at of [0, 0.16]) {
      tone(466, at, 0.12, { type: "square", gain: 0.025 });
      tone(587, at, 0.12, { type: "square", gain: 0.018 });
    }
  },
  low: () => {
    tone(58, 0, 1.6, { to: 44, gain: 0.16, type: "triangle" });
    tone(61, 0.05, 1.5, { gain: 0.1 });
  },
  heart: (fear = 0) => {
    tone(52, 0, 0.16, { to: 40, gain: 0.1 + fear * 0.2 });
    tone(48, 0.17, 0.18, { to: 38, gain: 0.07 + fear * 0.14 });
  },
  static: () => {
    thump(0, 0.5, 7000, 0.16);
    thump(0.05, 0.4, 900, 0.3);
  },
  shutter: () => {
    thump(0, 0.05, 7000, 0.25);
    thump(0.09, 0.06, 4200, 0.2);
  },
  swing: () => thump(0, 0.22, 1500, 0.22),
  hit: () => {
    thump(0, 0.14, 700, 0.6);
    tone(170, 0, 0.12, { to: 60, gain: 0.14, type: "triangle" });
  },
  drip: () => tone(1250, 0, 0.09, { to: 760, gain: 0.02 }),
  water: () => thump(0, 0.6, 1900, 0.12),
  cup: () => {
    tone(1480, 0, 0.16, { gain: 0.03 });
    tone(2210, 0.02, 0.1, { gain: 0.015 });
  },
  bite: () => [0, 0.12, 0.22].forEach((t) => thump(t, 0.06, 1600, 0.25)),
  purr: () =>
    [0, 0.14, 0.28, 0.42].forEach((t) =>
      tone(46, t, 0.12, { type: "sawtooth", gain: 0.03 }),
    ),
  // Every floor answers a shoe differently.
  step: (floor) => {
    const r = Math.random();
    if (floor === "wood") {
      thump(0, 0.05, 340 + r * 90, 0.16);
      tone(150 + r * 30, 0, 0.04, { gain: 0.02, type: "triangle" });
    } else if (floor === "leaves") {
      thump(0, 0.09, 2600 + r * 1200, 0.05, "bandpass");
      thump(0.03, 0.06, 1500, 0.05);
    } else if (floor === "grass") thump(0, 0.08, 1300 + r * 400, 0.06);
    else if (floor === "wet") {
      thump(0, 0.07, 620 + r * 200, 0.08);
      thump(0.012, 0.11, 3000 + r * 1600, 0.045, "bandpass", 1.6);
    } else if (floor === "snow") {
      // A creak under the crunch
      thump(0, 0.1, 1900 + r * 700, 0.07, "bandpass", 1.2);
      thump(0.05, 0.07, 3400 + r * 900, 0.035, "bandpass");
      tone(210 + r * 40, 0.02, 0.06, { gain: 0.006, type: "triangle", to: 160 });
    } else if (floor === "tile") {
      thump(0, 0.035, 1500 + r * 500, 0.1);
      tone(620 + r * 90, 0, 0.03, { gain: 0.007 });
      thump(0.11, 0.05, 900, 0.018);
    } else if (floor === "dirt") {
      thump(0, 0.08, 480 + r * 160, 0.1);
      thump(0.02, 0.06, 2100 + r * 700, 0.022, "bandpass");
    } else if (floor === "carpet") thump(0, 0.09, 210 + r * 50, 0.13);
    else thump(0, 0.05, 520 + r * 200, 0.1);
  },
  jump: () => tone(260, 0, 0.16, { to: 520, gain: 0.05, type: "triangle" }),
  land: () => thump(0, 0.1, 300, 0.25),
  splash: () => thump(0, 0.16, 2400 + Math.random() * 900, 0.07),
  firework: () => {
    thump(0.05, 0.5, 900, 0.35);
    tone(1200, 0, 0.12, { to: 300, gain: 0.02 });
  },
  paper: () => {
    thump(0, 0.12, 5200, 0.09);
    tone(660, 0.04, 0.14, { type: "triangle", gain: 0.05 });
    tone(990, 0.12, 0.2, { type: "triangle", gain: 0.05 });
  },
  note: (freq) => {
    tone(freq, 0, 1.4, { type: "triangle", gain: 0.11 });
    tone(freq * 2, 0, 0.7, { gain: 0.025 });
  },
  match: () => {
    thump(0, 0.18, 6200, 0.12);
    thump(0.12, 0.3, 1800, 0.08);
  },
  knock: () => [0, 0.22, 0.44].forEach((t) => thump(t, 0.12, 200, 0.9)),
  creak: () => tone(140, 0, 0.7, { to: 230, type: "sawtooth", gain: 0.02 }),
  tap: () => tone(420, 0, 0.06, { type: "triangle", gain: 0.05 }),
  good: () => {
    tone(523, 0, 0.12, { type: "triangle", gain: 0.06 });
    tone(784, 0.08, 0.2, { type: "triangle", gain: 0.06 });
  },
  bad: () => tone(190, 0, 0.18, { to: 130, type: "triangle", gain: 0.08 }),
  stamp: () => {
    thump(0, 0.22, 240, 0.9);
    tone(95, 0, 0.2, { to: 48, gain: 0.25 });
  },
  light: () =>
    [392, 494, 587, 784].forEach((f, i) =>
      tone(f, i * 0.14, 0.9, { type: "triangle", gain: 0.05 }),
    ),
  // ------------------------------------------------- things to eat and drink
  sip: () => thump(0, 0.22, 1700, 0.06, "bandpass", 3),
  spoon: () =>
    [0, 0.13, 0.29].forEach((t, i) =>
      tone(2700 + i * 190, t, 0.1, { gain: 0.012 }),
    ),
  sizzle: () => {
    thump(0, 0.7, 5200, 0.16, "highpass");
    tone(784, 0.05, 0.2, { type: "triangle", gain: 0.05 });
  },
  lighter: () => {
    thump(0, 0.03, 5200, 0.2);
    thump(0.13, 0.03, 5200, 0.2);
    thump(0.17, 0.45, 1500, 0.09);
  },
  // ------------------------------------------------------------- out of doors
  dog: () =>
    [0, 0.24].forEach((t) => {
      tone(430, t, 0.1, { to: 260, type: "sawtooth", gain: 0.008 });
      thump(t, 0.08, 900, 0.03);
    }),
  scooter: () =>
    tone(95, 0, 2.4, { to: 150, type: "sawtooth", gain: 0.006 }),
  leaves: () => {
    thump(0, 0.9, 2600, 0.035, "bandpass");
    thump(0.35, 0.8, 1900, 0.03, "bandpass");
  },
  leaf: () => {
    thump(0, 0.14, 3400, 0.12, "bandpass");
    tone(880, 0.05, 0.16, { type: "triangle", gain: 0.04 });
  },
  twig: () => {
    thump(0, 0.025, 3200, 0.12);
    thump(0.05, 0.03, 2000, 0.07);
  },
  owl: () => {
    tone(392, 0, 0.22, { to: 370, gain: 0.022 });
    tone(392, 0.34, 0.12, { gain: 0.016 });
    tone(392, 0.5, 0.5, { to: 340, gain: 0.024 });
  },
  chirp: () => [0, 0.13, 0.3].forEach((t) => tone(1500, t, 0.07, { to: 1150, gain: 0.03, type: "triangle" })),
  frog: () =>
    [0, 0.09, 0.18].forEach((t) =>
      tone(210, t, 0.06, { to: 290, type: "square", gain: 0.006 }),
    ),
  moo: () => {
    tone(128, 0, 1.1, { to: 104, type: "sawtooth", gain: 0.018 });
    tone(257, 0.05, 1, { to: 205, gain: 0.02 });
  },
  goat: () =>
    [0, 0.07, 0.14, 0.21, 0.28].forEach((t) =>
      tone(430 - t * 180, t, 0.065, { type: "sawtooth", gain: 0.02 }),
    ),
  bees: () =>
    [0, 0.2, 0.4].forEach((t) =>
      tone(190 + t * 90, t, 0.3, { to: 235, type: "sawtooth", gain: 0.012 }),
    ),
  // A deputy's whistle, and a coin that has made up its mind.
  whistle: () => {
    for (const d of [0, 0.03]) tone(2350 + d * 900, 0, 0.62, { to: 2480, type: "square", gain: 0.018 });
  },
  coin: () => [0, 0.09, 0.17, 0.24, 0.3].forEach((t, i) => tone(1870 + i * 60, t, 0.5 - t, { gain: 0.045 - i * 0.005 })),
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
  cast: () => thump(0, 0.35, 2400, 0.08, "bandpass"),
  plop: () => {
    tone(340, 0, 0.12, { to: 110, gain: 0.1 });
    thump(0.03, 0.2, 1700, 0.08);
  },
  gust: () => thump(0, 1.4, 700, 0.35, "bandpass"),
  // ----------------------------------------------------------- the weather
  thunder: () => {
    thump(0, 3.4, 105, 1.1);
    thump(0.35, 2.6, 70, 1);
    thump(0.9, 2.2, 150, 0.35);
    tone(41, 0.1, 2.8, { to: 31, gain: 0.09, type: "triangle" });
  },
  gutter: () =>
    [0, 0.13, 0.21, 0.4, 0.47, 0.7].forEach((t) =>
      tone(520 + Math.random() * 420, t, 0.07, { to: 300, gain: 0.011 }),
    ),
  drops: () =>
    [0, 0.31, 0.52].forEach((t) =>
      tone(1300 + Math.random() * 700, t, 0.06, { to: 820, gain: 0.012 }),
    ),
  foghorn: () => {
    tone(82, 0, 2.6, { gain: 0.035, type: "triangle" });
    tone(123, 0.02, 2.5, { gain: 0.016 });
    tone(78, 3, 1.4, { gain: 0.02, type: "triangle" });
  },
  can: () => {
    let at = 0;
    for (let i = 0; i < 6; i++) {
      tone(1500 - i * 70 + Math.random() * 200, at, 0.06, {
        type: "square",
        gain: 0.005,
      });
      at += 0.1 + Math.random() * 0.14;
    }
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
  gull: () => {
    for (const t of [0, 0.42, 0.8])
      tone(1050, t, 0.32, { to: 690, type: "triangle", gain: 0.013 });
  },
  rooster: () => {
    tone(520, 0, 0.16, { to: 640, type: "sawtooth", gain: 0.009 });
    tone(640, 0.2, 0.14, { to: 760, type: "sawtooth", gain: 0.01 });
    tone(760, 0.38, 0.75, { to: 480, type: "sawtooth", gain: 0.012 });
  },
  nightbird: () => {
    for (const t of [0, 0.5, 1])
      tone(860, t, 0.2, { to: 1180, gain: 0.01 });
  },
  crow: () => {
    for (const t of [0, 0.36])
      tone(520, t, 0.24, { to: 380, type: "sawtooth", gain: 0.014 });
  },
  // The night watch taps a hollow log. The gecko says its own name.
  kentongan: () =>
    [0, 0.2, 0.4, 0.95, 1.15].forEach((t) => {
      tone(410, t, 0.09, { to: 330, type: "triangle", gain: 0.035 });
      thump(t, 0.05, 900, 0.05);
    }),
  gecko: () => {
    for (let i = 0; i < 4; i++) {
      tone(690, i * 0.55, 0.1, { to: 560, type: "square", gain: 0.006 });
      tone(430, i * 0.55 + 0.17, 0.2, { to: 350, type: "square", gain: 0.007 });
    }
  },
  // ------------------------------------------------------------- old rooms
  clock: () =>
    [0, 0.5, 1, 1.5].forEach((t, i) =>
      tone(i % 2 ? 1700 : 2050, t, 0.025, { type: "square", gain: 0.006 }),
    ),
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
  typing: () => {
    let at = 0;
    for (let i = 0; i < 9; i++) {
      thump(at, 0.025, 3300 + Math.random() * 1600, 0.05);
      at += 0.07 + Math.random() * 0.12;
    }
    tone(2093, at + 0.1, 0.5, { gain: 0.01 });
  },
  frame: () => thump(0, 0.18, 520, 0.12),
  farstep: () =>
    [0, 0.52, 1.02, 1.55].forEach((t, i) =>
      thump(t, 0.09, 240, 0.11 - i * 0.02),
    ),
  pipe: () => {
    tone(196, 0, 0.5, { to: 188, gain: 0.02 });
    tone(523, 0, 0.18, { gain: 0.007 });
    tone(196, 0.75, 0.4, { to: 186, gain: 0.011 });
  },
  rat: () => {
    for (let i = 0; i < 6; i++) thump(i * 0.06, 0.03, 4200, 0.03);
    tone(3100, 0.42, 0.05, { to: 3700, gain: 0.006 });
  },
  neighbour: () => {
    thump(0, 0.1, 210, 0.3);
    thump(0.6, 0.09, 230, 0.22);
    tone(210, 1, 0.5, { to: 180, gain: 0.006, type: "triangle" });
  },
  trolley: () => {
    for (let i = 0; i < 9; i++)
      thump(i * 0.17, 0.04, 1500 + (i % 2) * 500, 0.035);
    tone(1900, 0.3, 1.1, { to: 2150, gain: 0.003 });
  },
  chain: () => {
    for (let i = 0; i < 6; i++)
      tone(1900 + Math.random() * 1300, i * 0.06 + Math.random() * 0.03, 0.09, {
        type: "square",
        gain: 0.004,
      });
  },
  cloth: () => thump(0, 0.13, 1500, 0.09, "bandpass"),
  sit: () => {
    thump(0, 0.13, 1400, 0.06, "bandpass");
    thump(0.08, 0.1, 240, 0.3);
  },
  // --------------------------------------------------------- the rider's side
  howl: () => {
    tone(290, 0, 0.5, { to: 520, gain: 0.03 });
    tone(520, 0.45, 1.5, { to: 330, gain: 0.035 });
    tone(415, 0.8, 1.3, { to: 262, gain: 0.02 });
  },
  horn: () => {
    for (const f of [98, 147, 196]) {
      tone(f, 0, 1.1, { type: "sawtooth", gain: 0.022 });
      tone(f * 0.94, 1, 1.6, { type: "sawtooth", gain: 0.026 });
    }
  },
  clang: () => {
    for (const f of [830, 1370, 2110, 2960])
      tone(f, 0, 0.35, { type: "square", gain: 0.011 });
    thump(0, 0.05, 6000, 0.18);
  },
  click: () => thump(0, 0.04, 2200, 0.4),
  jingle: () => [2400, 3100, 2750].forEach((f, i) => tone(f, i * 0.07, 0.18, { gain: 0.02 })),
  rev: () => [0, 0.34].forEach((t, i) => tone(58, t, 0.5, { to: 120 + i * 40, type: "sawtooth", gain: 0.05 })),
  // An old bell, twice, in another room.
  ring: () => {
    for (const t of [0, 0.5]) for (let i = 0; i < 7; i++) tone(i % 2 ? 1560 : 1320, t + i * 0.05, 0.09, { type: "triangle", gain: 0.035 });
  },
  save: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.22, 2.2, { gain: 0.045 })),
  wave: () => {
    thump(0, 1.4, 700, 0.12);
    thump(0.5, 1.8, 1700, 0.05, "bandpass");
  },
  blade: () => [1760, 2637].forEach((f, i) => tone(f, i * 0.03, 1.3, { gain: 0.022 })),
  slash: () => {
    thump(0, 0.16, 3600, 0.3, "bandpass");
    thump(0.05, 0.12, 600, 0.35);
  },
  // ------------------------------------------------------------- a real fight
  whoosh: () => {
    thump(0, 0.3, 900, 0.3, "bandpass");
    thump(0.04, 0.26, 2400, 0.12, "bandpass");
  },
  charge: () => {
    tone(150, 0, 0.42, { to: 300, type: "triangle", gain: 0.035 });
    thump(0, 0.4, 420, 0.14);
    thump(0.42, 0.2, 1300, 0.34, "bandpass");
  },
  thud: () => {
    thump(0, 0.26, 190, 1);
    thump(0, 0.05, 2600, 0.4);
    tone(96, 0, 0.3, { to: 38, type: "triangle", gain: 0.2 });
    thump(0.07, 0.3, 700, 0.12);
  },
  punch: () => {
    thump(0, 0.07, 900, 0.5);
    tone(190, 0, 0.09, { to: 80, type: "triangle", gain: 0.12 });
  },
  tumble: () =>
    [0, 0.09, 0.2].forEach((t, i) => {
      thump(t, 0.09, 2300 - i * 500, 0.12, "bandpass");
      thump(t + 0.02, 0.07, 260, 0.16);
    }),
  gallop: () =>
    [0, 0.09, 0.2, 0.36, 0.45, 0.56].forEach((t) =>
      thump(t, 0.07, 260, 0.45),
    ),
  hurt: () => {
    tone(220, 0, 0.2, { to: 105, type: "triangle", gain: 0.14 });
    thump(0, 0.12, 500, 0.4);
  },
  // ------------------------------------------------------ paper, doors, work
  page: () => thump(0, 0.16, 4200, 0.12, "bandpass"),
  map: () => {
    thump(0, 0.2, 4200, 0.12, "bandpass");
    [392, 523, 659].forEach((f, i) =>
      tone(f, 0.12 + i * 0.11, 0.7, { type: "triangle", gain: 0.06 }),
    );
  },
  door: () => {
    tone(120, 0, 0.35, { to: 175, type: "sawtooth", gain: 0.014 });
    thump(0.3, 0.12, 260, 0.45);
  },
  parcel: () => {
    thump(0, 0.1, 380, 0.5);
    tone(659, 0.05, 0.14, { type: "triangle", gain: 0.06 });
    tone(988, 0.13, 0.22, { type: "triangle", gain: 0.06 });
  },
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
  tape: () => {
    thump(0, 0.05, 1500, 0.35);
    thump(0.12, 0.06, 900, 0.4);
    tone(330, 0.24, 0.5, { to: 440, type: "triangle", gain: 0.05 });
  },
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
  "note star light good win lose quest finished secret tape map start bell horn paper parcel voice".split(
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
export function play(name, value) {
  if (muted || !ctx || ctx.state !== "running") return;
  if (import.meta.env?.DEV && !sounds[name]) console.warn("No sound:", name);
  vary = TUNED.has(name) ? 1 : 0.92 + Math.random() * 0.16;
  sounds[name]?.(value);
  vary = 1;
  if (BIG[name]) {
    const now = ctx.currentTime;
    const { gain } = out.band;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(0.35, now, 0.05);
    gain.setTargetAtTime(1, now + BIG[name], 0.5);
  }
}
