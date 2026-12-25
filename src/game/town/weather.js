// The sky over everything. In town the clock is stuck at 2:14, but the clouds
// were never told. Inside Theresa's game the sun moves when the story does.
import { sheltered } from "./rain.js";

const KINDS = {
  clear: { rain: 0, snow: 0, fog: 0, wind: 0.15, cloud: 0.05 },
  drizzle: { rain: 0.35, snow: 0, fog: 0.2, wind: 0.2, cloud: 0.6 },
  rain: { rain: 0.75, snow: 0, fog: 0.25, wind: 0.35, cloud: 0.85 },
  storm: { rain: 1, snow: 0, fog: 0.3, wind: 0.95, cloud: 1 },
  fog: { rain: 0, snow: 0, fog: 1, wind: 0.05, cloud: 0.5 },
  wind: { rain: 0, snow: 0, fog: 0, wind: 1, cloud: 0.3 },
  frost: { rain: 0, snow: 0.85, fog: 0.35, wind: 0.45, cloud: 0.55 },
};
// What may follow what, so a storm builds up instead of falling from nowhere.
const NEXT = {
  clear: ["wind", "drizzle", "fog", "wind"],
  wind: ["clear", "drizzle", "rain"],
  drizzle: ["rain", "clear", "fog"],
  rain: ["storm", "drizzle", "drizzle"],
  storm: ["rain", "drizzle"],
  fog: ["clear", "drizzle"],
  frost: ["clear"],
};
export const weather = () => ({
  kind: "clear",
  left: 50,
  ...KINDS.clear,
  glow: 0,
  bolt: 12,
  day: 0,
  gold: 0,
});
const ramp = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
// How much daylight there is, and how golden it is, at an hour of the day.
export function sunAt(hour) {
  const h = ((hour % 24) + 24) % 24;
  return {
    day: ramp(h, 5.3, 8) * (1 - ramp(h, 17, 19.6)),
    gold:
      Math.max(0, 1 - Math.abs(h - 6.2) / 1.7) +
      Math.max(0, 1 - Math.abs(h - 18) / 1.8),
  };
}

export function turn(w, dt, { want, hour, still }) {
  if (want) {
    if (w.kind !== want) Object.assign(w, { kind: want, left: 30 });
  } else if ((w.left -= dt) < 0) {
    const list = NEXT[w.kind];
    w.kind = list[Math.floor(Math.random() * list.length)];
    w.left = 75 + Math.random() * 85;
  }
  // It drifts from one to the next. Coming into a scene it's already there.
  const k = still ? 1 : 1 - Math.exp(-dt * 0.35);
  for (const [id, v] of Object.entries(KINDS[w.kind])) w[id] += (v - w[id]) * k;
  const sun = sunAt(hour);
  const s = still ? 1 : 1 - Math.exp(-dt * 0.55);
  w.day += (sun.day - w.day) * s;
  w.gold += (sun.gold - w.gold) * s;
  // Lightning stays behind the hills: a slow glow, and the sound comes later.
  w.glow = Math.max(0, w.glow - dt * 0.7);
  w.lift = (w.lift || 0) + (w.glow - (w.lift || 0)) * Math.min(1, dt * 5);
  if (w.kind === "storm" && w.rain > 0.6 && (w.bolt -= dt) < 0) {
    w.bolt = 16 + Math.random() * 18;
    w.glow = 1;
    return "thunder";
  }
}

const css = ([r, g, b], a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
// Painted skies are night skies. This lays the hour of the day over them.
export function daylight(g, w, h, horizon, s) {
  const { day, gold, cloud, lift = 0 } = s;
  if (day > 0.02 || gold > 0.02) {
    if (horizon > 0) {
      const sky = g.createLinearGradient(0, Math.min(0, horizon - 210), 0, horizon);
      sky.addColorStop(0, css([92 + gold * 40, 146 - gold * 30, 204 - gold * 60], day * 0.95));
      sky.addColorStop(0.55, css([150 + gold * 70, 188 - gold * 20, 218 - gold * 80], day * 0.8));
      sky.addColorStop(1, css([255, 186, 128], Math.min(0.75, gold * 0.6)));
      g.fillStyle = sky;
      g.fillRect(0, 0, w, horizon);
    }
    // The ground was painted for moonlight, so it's lifted, not covered.
    g.globalCompositeOperation = "color-dodge";
    g.fillStyle = css([92, 96, 92], Math.min(1, day + gold * 0.2));
    g.fillRect(0, Math.max(0, horizon), w, h);
    g.globalCompositeOperation = "source-over";
  }
  if (horizon > 0 && (cloud > 0.08 || lift > 0.02)) {
    const c = 34 + day * 110;
    g.fillStyle = css([c, c + 5, c + 16], cloud * 0.42);
    g.fillRect(0, 0, w, horizon);
    if (lift > 0.02) {
      g.fillStyle = css([150, 160, 205], lift * 0.2);
      g.fillRect(0, 0, w, horizon);
    }
  }
}
// What the hour and the clouds do to the light on everything else.
export function lit([r, g, b], s) {
  const { day, gold, rain, cloud, lift = 0 } = s;
  const mix = (a, z, k) => a + (z - a) * Math.min(1, k);
  const c = [
    mix(mix(r, 252, day), 255, gold * 0.4),
    mix(mix(g, 250, day), 214, gold * 0.35),
    mix(mix(b, 244, day), 168, gold * 0.4),
  ];
  const wet = rain * 0.7 + cloud * day * 0.5;
  return [
    c[0] * (1 - 0.2 * wet) + lift * 14,
    c[1] * (1 - 0.14 * wet) + lift * 14,
    c[2] * (1 - 0.04 * wet) + lift * 18,
  ];
}

const hash = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
// Rain, snow and fog between the player and the street.
export function drawWeather(g, t, s, ground, puddles) {
  const { w, h, reduced } = t;
  const [ox, oy] = t.origin;
  const time = t.time;
  const many = (w * h) / 130000;
  if (s.fog > 0.05) {
    const veil = 1 - s.day * 0.35;
    g.fillStyle = css([150, 160, 182], 0.13 * s.fog * veil);
    g.fillRect(0, 0, w, h);
    const bank = t.glowOf(90, "168,178,204");
    for (let i = 0; i < 8; i++) {
      const span = w + 420;
      const x = ((((i * 233 + (reduced ? 0 : time * (6 + i * 2)) - ox * 0.8) % span) + span) % span) - 300;
      g.globalAlpha = 0.24 * s.fog * veil;
      g.drawImage(bank, Math.round(x), Math.round(ground - 34 + i * 27 - oy), 330, 74);
    }
    g.globalAlpha = 1;
  }
  if (reduced) return;
  const slant = s.wind * 3.4;
  if (s.rain > 0.03) {
    g.fillStyle = s.day > 0.4 ? "#e4edf6" : "#a9bcdc";
    const n = Math.round(260 * s.rain * many);
    for (let i = 0; i < n; i++) {
      const near = i % 3;
      const v = 300 + near * 110;
      const y = ((hash(i) * 900 + time * v) % (h + 40)) - 20;
      const x = (((hash(i + 900) * 1400 - ox * (0.8 + near * 0.15) - y * slant * 0.16 + (time * s.wind * 40)) % (w + 40)) + w + 40) % (w + 40) - 20;
      if (sheltered(t.sceneId, x + ox, y + oy)) continue;
      const len = 4 + near * 2;
      g.globalAlpha = 0.22 + near * 0.13;
      const lean = Math.round(slant * 0.45);
      g.fillRect(Math.round(x), Math.round(y), 1, len);
      g.fillRect(Math.round(x) - lean, Math.round(y) + len, 1, len - 1);
    }
    // Where it lands
    const m = Math.round(64 * s.rain * many);
    for (let i = 0; i < m; i++) {
      const beat = time * 2.1 + hash(i + 50) * 9;
      const cycle = Math.floor(beat);
      const age = beat - cycle;
      if (age > 0.5) continue;
      const y = ground + hash(i * 7 + cycle * 13) * (t.scene.h - ground) - oy;
      const x = (((hash(i * 3 + cycle * 29) * (w + 60) - ox) % (w + 60)) + w + 60) % (w + 60) - 30;
      if (sheltered(t.sceneId, x + ox, y + oy)) continue;
      g.globalAlpha = 0.5 * (1 - age * 2);
      const r = Math.round(1 + age * 5);
      g.fillRect(Math.round(x) - r, Math.round(y), 2, 1);
      g.fillRect(Math.round(x) + r, Math.round(y), 2, 1);
      if (age < 0.2) g.fillRect(Math.round(x), Math.round(y) - 2, 1, 2);
    }
    for (const [i, [px, py, rx, ry]] of (puddles || []).entries())
      for (let k = 0; k < 4; k++) {
        const beat = time * 1.3 + k * 0.27 + i * 0.4;
        const cycle = Math.floor(beat);
        const age = beat - cycle;
        const x = px + (hash(cycle + k * 11 + i) - 0.5) * rx - ox;
        const y = py + (hash(cycle + k * 17 + i) - 0.5) * ry - oy;
        const r = 1 + age * 7;
        g.globalAlpha = 0.55 * s.rain * (1 - age);
        for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r * 0.4], [0, r * 0.4]])
          g.fillRect(Math.round(x + dx) - 1, Math.round(y + dy), 3, 1);
      }
  }
  if (s.snow > 0.03) {
    g.fillStyle = "#e6f1ff";
    const n = Math.round(90 * s.snow * many);
    for (let i = 0; i < n; i++) {
      const v = 22 + hash(i) * 26;
      const y = ((hash(i + 3) * 900 + time * v) % (h + 10)) - 5;
      const x = (((hash(i + 700) * 1400 - ox * 0.9 + Math.sin(time * 0.9 + i) * 9 - time * s.wind * 34) % (w + 20)) + w + 20) % (w + 20) - 10;
      g.globalAlpha = 0.35 + hash(i + 40) * 0.45;
      const d = i % 5 ? 1 : 2;
      g.fillRect(Math.round(x), Math.round(y), d, d);
    }
  }
  // Leaves and paper on a windy night
  if (s.wind > 0.6 && !t.scene.dark) {
    const n = Math.round(16 * (s.wind - 0.5) * many);
    for (let i = 0; i < n; i++) {
      const life = (time * (0.16 + (i % 4) * 0.03) + hash(i)) % 1;
      const x = (1 - life) * (w + 60) - 30;
      const y = ground - oy + hash(i + 77) * (h * 0.6) + Math.sin(time * 3 + i) * 8 - 40;
      g.globalAlpha = 0.85;
      g.fillStyle = ["#a5773f", "#777b50", "#c98a4b", "#e7d8b8"][i % 4];
      g.fillRect(Math.round(x), Math.round(y), Math.sin(time * 7 + i) > 0 ? 4 : 2, Math.sin(time * 5 + i) > 0 ? 1 : 2);
    }
  }
  g.globalAlpha = 1;
}

// First thoughts about each kind of weather, once a night.
export const REMARKS = {
  drizzle: "Drizzle. The kind that doesn’t admit it’s rain.",
  rain: "It’s raining properly now. The clock’s stuck, but nobody told the clouds.",
  storm: "Thunder. Same direction as the first time. I’m choosing not to read into that.",
  fog: "Fog off the sea. The street ends three lamps earlier than usual.",
  wind: "Windy. Somebody’s receipt just overtook me. I hope it’s not one of mine.",
  frost: "It’s snowing. It doesn’t snow here. It has never once snowed here.",
};

// ------------------------------------------------- how each place sounds
// Floor, background and the odd noise, for scenes that don't bring their own.
export const PLACES = {
  home: { floor: "wood", bed: { room: 0.5 }, calls: ["clock", "fridge", "gecko", "neon"] },
  archive: { floor: "wood", bed: { room: 0.6 }, calls: ["page", "clock", "creak", "typing"] },
  gallery: { floor: "tile", bed: { room: 0.5 }, calls: ["neon", "farstep", "frame"] },
  bathroom: { floor: "tile", bed: { room: 0.8 }, calls: ["drip", "pipe", "farstep"] },
  corridor: { floor: "tile", bed: { room: 0.9 }, calls: ["neon", "farstep", "pipe"] },
  witch: { floor: "wood", bed: { wind: 0.4 }, calls: ["creak", "page", "rat"] },
  tidy: { floor: "carpet", bed: { room: 0.3 }, calls: ["clock", "chime"] },
  inside: { floor: "wood", bed: { room: 0.9 }, calls: ["creak", "farstep", "pipe"] },
  flat: { floor: "wood", bed: { room: 0.6 }, calls: ["pipe", "neighbour", "fridge", "clock"] },
  ward: { floor: "tile", bed: { room: 0.6 }, calls: ["trolley", "neon", "clock", "chime"] },
  dungeon: { floor: "stone", bed: { room: 1 }, calls: ["chain", "drip", "rat", "farstep"] },
  grave: { floor: "dirt", bed: { wind: 1 }, calls: ["crow", "gust", "twig"] },
};
export const ROOFED = ["home", "archive", "warung", "gallery", "flat", "tidy"];
// Noises that belong to the sky and the hour rather than to one place.
export function extraCalls(s, sea) {
  const out = [];
  if (s.day > 0.35) out.push("bird", "sparrow", sea ? "gull" : "bird");
  if (s.gold > 0.5 && s.day < 0.75) out.push("rooster");
  if (s.day < 0.2 && s.rain < 0.2) out.push(sea ? "kentongan" : "nightbird", "gecko");
  if (s.wind > 0.6) out.push("creak", "can", "gust");
  if (s.fog > 0.6 && sea) out.push("foghorn", "foghorn");
  if (s.rain > 0.3) out.push("gutter", "drops");
  return out;
}
