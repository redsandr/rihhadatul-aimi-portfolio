// Small synthesized sounds. No audio files, nothing plays before a user gesture.
let ctx = null;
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
  if (value) engine(0);
  sea?.gain.setTargetAtTime(value ? 0 : SEA, ctx.currentTime, 0.2);
}
export function unlock() {
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (Audio) ctx = new Audio();
  }
  if (ctx?.state === "suspended") ctx.resume();
  if (ctx && !sea) startSea();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) ctx?.suspend();
  else ctx?.resume();
});

// Waves: filtered noise that swells about every nine seconds.
const SEA = 0.035;
let sea = null;
function startSea() {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 620;
  const swell = ctx.createGain();
  swell.gain.value = 0.6;
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  lfo.frequency.value = 0.11;
  depth.gain.value = 0.4;
  lfo.connect(depth).connect(swell.gain);
  sea = ctx.createGain();
  sea.gain.value = 0;
  sea.gain.setTargetAtTime(muted ? 0 : SEA, ctx.currentTime, 1.5);
  source.connect(filter).connect(swell).connect(sea).connect(ctx.destination);
  source.start();
  lfo.start();
}

// The motorbike is electric, so it whines instead of roaring.
let motor = null;
export function engine(level) {
  if (!ctx || (!motor && !level)) return;
  if (!motor) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = "triangle";
    amp.gain.value = 0;
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    motor = { osc, amp };
  }
  const on = level > 0.03 && !muted;
  motor.osc.frequency.setTargetAtTime(90 + level * 330, ctx.currentTime, 0.08);
  motor.amp.gain.setTargetAtTime(
    on ? 0.012 + level * 0.018 : 0,
    ctx.currentTime,
    0.07,
  );
}

function tone(freq, start, length, { type = "sine", gain = 0.08, to } = {}) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + length);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}
function thump(start, length, cutoff, gain) {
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
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(t);
}

const sounds = {
  step: () => thump(0, 0.05, 520 + Math.random() * 200, 0.1),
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
};
export function play(name) {
  if (muted || !ctx || ctx.state !== "running") return;
  sounds[name]?.();
}
