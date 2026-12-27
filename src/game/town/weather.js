// The sky over everything. In town the clock is stuck at 2:14, but the clouds
// were never told. Inside Theresa's game the sun moves when the story does.
import { lampsOn, rainfall } from "./wet.js";
import { sheltered } from "./rain.js";
import { deal } from "./sky.js";
import { isWater, weatherGround } from "./ground.js";

const DRY = { rain: 0, snow: 0, fog: 0, wind: 0.12, cloud: 0.05, cold: 0, heat: 0 };
// `feels`: which of them says that it has really started.
export const KINDS = {
  clear: {},
  breeze: { wind: 0.42, cloud: 0.18 },
  wind: { wind: 1, cloud: 0.3, feels: "wind" },
  haze: { heat: 1, fog: 0.12, wind: 0.04, cloud: 0.22, feels: "heat" },
  overcast: { cloud: 0.85, wind: 0.24, fog: 0.08, feels: "cloud" },
  mist: { fog: 0.5, wind: 0.05, cloud: 0.35, feels: "fog" },
  fog: { fog: 1, wind: 0.05, cloud: 0.5, feels: "fog" },
  sunrain: { rain: 0.34, wind: 0.2, cloud: 0.12, feels: "rain" },
  drizzle: { rain: 0.35, fog: 0.2, wind: 0.2, cloud: 0.6, feels: "rain" },
  rain: { rain: 0.75, fog: 0.25, wind: 0.35, cloud: 0.85, feels: "rain" },
  storm: { rain: 1, fog: 0.3, wind: 0.95, cloud: 1, feels: "rain" },
  // The cold comes in this order, and it leaves by the last one.
  chill: { cold: 0.55, wind: 0.4, fog: 0.22, cloud: 0.35, feels: "cold" },
  flurry: { cold: 0.8, snow: 0.28, wind: 0.3, fog: 0.25, cloud: 0.5, feels: "snow" },
  frost: { cold: 1, snow: 0.85, fog: 0.35, wind: 0.5, cloud: 0.6, feels: "snow" },
  blizzard: { cold: 1, snow: 1.35, fog: 0.6, wind: 1, cloud: 0.8, feels: "snow" },
  thaw: { cold: 0.25, snow: 0.1, fog: 0.4, wind: 0.08, cloud: 0.3, feels: "fog" },
};
export const feltAs = (s) => (KINDS[s.kind].feels ? s[KINDS[s.kind].feels] : 0);
const COLD = /chill|flurry|frost|blizzard/;
// How fast each of them can change: cold and mist creep, a shower doesn't.
const PACE = { rain: 0.24, snow: 0.16, fog: 0.13, wind: 0.3, cloud: 0.16, cold: 0.2, heat: 0.1 };
export const weather = (soak = 0) => ({
  kind: "clear",
  left: 0,
  spell: [],
  ...DRY,
  cover: 0,
  soak,
  parch: 0,
  blow: 0,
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

export function turn(w, dt, { want, hour, still, winter, deck = "usual" }) {
  if (want) {
    w.kind = want;
    w.asked = true;
    w.left = 0;
  } else if (w.asked) {
    // The story has let go of it. Cold needs a while to leave.
    w.asked = false;
    w.spell = COLD.test(w.kind) ? [["thaw", 45], ["clear", 60]] : [];
    w.left = COLD.test(w.kind) ? 0 : 25;
  }
  if (!want && (w.left -= dt) < 0) {
    if (!w.spell.length) w.spell = deal(w, deck);
    [w.kind, w.left] = w.spell.shift();
  }
  // It drifts from one to the next, also through a door. Only the very first
  // sky is simply there.
  const now = !w.begun;
  w.begun = true;
  const to = { ...DRY, ...KINDS[w.kind] };
  for (const [id, pace] of Object.entries(PACE)) w[id] += (to[id] - w[id]) * (now ? 1 : 1 - Math.exp(-dt * pace));
  // Wind comes in breaths. What it has pushed is added up, so a change of wind
  // never throws the rain sideways.
  w.clock = (w.clock || 0) + dt;
  w.gust = w.wind * (0.72 + 0.28 * Math.sin(w.clock * 0.7) * Math.sin(w.clock * 0.31 + 1) + 0.18 * Math.sin(w.clock * 1.9));
  w.blow += w.gust * dt;
  // Snow lies down slowly and goes slower.
  // In a real winter what has fallen stays, and there is always some.
  const melt = winter ? 0 : (1 - w.cold) * (0.02 + w.rain * 0.05) + w.day * 0.02;
  const lay = w.cover;
  const least = winter && w.cover < 0.45 ? 0.012 : 0;
  w.cover = Math.max(0, Math.min(winter ? 0.8 : 1, w.cover + dt * (w.snow * 0.022 - melt + least)));
  weatherGround(w, dt, Math.max(0, lay - w.cover));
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
      sky.addColorStop(0, css([92 + gold * 40, 146 - gold * 30, 204 - gold * 60], day * (0.95 - Math.min(1, gold) * 0.75)));
      sky.addColorStop(0.55, css([150 + gold * 70, 188 - gold * 20, 218 - gold * 80], day * (0.8 - Math.min(1, gold) * 0.6)));
      sky.addColorStop(1, css([255, 186, 128], Math.min(0.75, gold * 0.6)));
      g.fillStyle = sky;
      g.fillRect(0, 0, w, horizon);
    }
    // The ground was painted for moonlight, so it's lifted, not covered.
    g.globalCompositeOperation = "color-dodge";
    g.fillStyle = css([46, 48, 44], Math.min(1, day + gold * 0.2));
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
// A place whose sky is a sheet of its own: roofs in front of it are ground, not
// sky, so the picture is lifted by itself and laid over it.
let front = null;
export function lifted(g, bg, ox, oy, w, h, { day, gold }) {
  const k = Math.min(1, day + gold * 0.2);
  if (k < 0.02) return void g.drawImage(bg, -ox, -oy);
  if (front?.width !== w || front.height !== h) front = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = front.getContext("2d");
  c.globalCompositeOperation = "copy";
  c.drawImage(bg, -ox, -oy);
  c.globalCompositeOperation = "color-dodge";
  c.fillStyle = css([46, 48, 44], k);
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(bg, -ox, -oy);
  c.globalCompositeOperation = "source-over";
  g.drawImage(front, 0, 0);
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
  // Snow gives the light back, and all of it is blue. A close night is amber.
  const { cold = 0, cover = 0, heat = 0 } = s;
  return [
    c[0] * (1 - 0.2 * wet - 0.13 * cold + 0.05 * heat) + lift * 14 + cover * 12,
    c[1] * (1 - 0.14 * wet - 0.03 * cold) + lift * 14 + cover * 18,
    c[2] * (1 - 0.04 * wet + 0.06 * cold - 0.1 * heat) + lift * 18 + cover * 26,
  ];
}

const hash = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
// Rain, snow and fog between the player and the street.
export function drawWeather(g, t, s, ground) {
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
  if (s.rain > 0.03) {
    rainfall(g, t, s, (x, y) => sheltered(t.sceneId, x, y));
    const glow = lampsOn(t);
    g.fillStyle = s.day > 0.4 ? "#e4edf6" : "#a9bcdc";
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
      if (s.day <= 0.4) g.fillStyle = glow(x, y) > 0.4 ? "#ffdea0" : "#a9bcdc";
      g.globalAlpha = 0.5 * (1 - age * 2);
      const r = Math.round(1 + age * 5);
      g.fillRect(Math.round(x) - r, Math.round(y), 2, 1);
      g.fillRect(Math.round(x) + r, Math.round(y), 2, 1);
      if (age < 0.2) g.fillRect(Math.round(x), Math.round(y) - 2, 1, 2);
    }
    // Rings, wherever there is water to make them in
    for (let k = 0; k < 90 * many; k++) {
      const beat = time * 1.3 + hash(k + 5) * 7;
      const cycle = Math.floor(beat);
      const age = beat - cycle;
      const x = hash(cycle * 3 + k * 11) * w;
      const y = ground - oy + hash(cycle * 5 + k * 17) * (h - Math.max(0, ground - oy));
      if (!isWater(t, x + ox, y + oy, 0.01)) continue;
      const r = 1 + age * 7;
      g.globalAlpha = 0.55 * s.rain * (1 - age);
      for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r * 0.4], [0, r * 0.4]]) g.fillRect(Math.round(x + dx) - 1, Math.round(y + dy), 3, 1);
    }
  }
  if (s.snow > 0.02) {
    // Three depths: dust far away, flakes among the people, and a few so close
    // to the glass that they are only soft.
    for (const [layer, count, size, fall, push, slide] of [
      [0, 120, 1, 17, 26, 0.6],
      [1, 90, 2, 34, 52, 0.95],
      [2, 14, 4, 62, 104, 1.35],
    ]) {
      const n = count * s.snow * many;
      const [spanX, spanY] = [w + 60, h + 40];
      g.fillStyle = layer === 2 ? "#cfe0f4" : "#eaf3ff";
      for (let i = 0; i < n; i++) {
        const seed = i + layer * 311;
        const v = fall * (0.7 + hash(seed) * 0.6);
        const y = ((((hash(seed + 3) * 900 + time * v - oy * slide) % spanY) + spanY) % spanY) - 20;
        const sway = Math.sin(time * (0.7 + hash(seed + 9)) + i) * (10 - layer * 2) * (1.2 - Math.min(1, s.gust));
        const x = ((((hash(seed + 700) * 1400 - ox * slide + sway - s.blow * push) % spanX) + spanX) % spanX) - 30;
        // The last flake is only half there, so more snow is never a jump.
        g.globalAlpha = Math.min(1, n - i) * (layer === 2 ? 0.2 : 0.4 + hash(seed + 40) * 0.45);
        const d = layer === 1 && i % 3 ? 1 : size;
        const streak = layer && s.gust > 0.75 ? Math.round((s.gust - 0.7) * 9 * layer) : 0;
        g.fillRect(Math.round(x), Math.round(y), d + streak, d);
      }
    }
    // Loose snow running along the ground
    if (s.gust > 0.5 && s.cover > 0.1)
      for (let i = 0; i < 9 * many; i++) {
        const x = (((hash(i + 60) * 1400 - ox - s.blow * (120 + (i % 4) * 30)) % (w + 160)) + w + 160) % (w + 160) - 80;
        const y = ground - oy + hash(i + 21) * (h * 0.8) + Math.sin(time * 2 + i) * 3;
        g.globalAlpha = 0.16 * (s.gust - 0.4) * 2;
        g.fillStyle = "#eaf3ff";
        g.fillRect(Math.round(x), Math.round(y), 26 + (i % 3) * 12, 1);
        g.fillRect(Math.round(x) + 9, Math.round(y) - 1, 16, 1);
      }
  }
  // Leaves and paper on a windy night
  if (s.wind > 0.35 && s.cold < 0.5 && !t.scene.dark) {
    const n = Math.round(16 * (s.wind - 0.3) * many);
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
  haze: "It’s two in the morning and it’s warm as a mouth. Something’s building up, or nothing is.",
  overcast: "The stars have gone. Somebody’s pulled the lid over.",
  sunrain: "It’s raining out of a clear sky. Nenek says that means a tiger’s getting married.",
  mist: "Mist. The lamps have all got haloes. Undeserved, some of them.",
  chill: "It’s gone cold. It doesn’t go cold here.",
  thaw: "It’s dripping. Everything’s letting go at once.",
  fog: "Fog off the sea. The street ends three lamps earlier than usual.",
  wind: "Windy. Somebody’s receipt just overtook me. I hope it’s not one of mine.",
  flurry: "It’s snowing. It doesn’t snow here. It has never once snowed here.",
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
const ROOFED = ["home", "archive", "warung", "gallery", "flat", "tidy"];
const TILED = /gallery|bathroom|corridor|ward|warung/;
const HOLLOW = /dungeon|inside|corridor/;
const step = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
// What the sky sounds like from here. Rain isn't one noise turned up and down:
// a few drops, then rain, then the kind you have to shout over. Under leaves,
// under tin and under a ceiling it's something else again.
export function under(t, w) {
  const { rain, wind, gust = wind, cover } = w;
  const id = t.sceneId;
  if (!t.open)
    return {
      space: HOLLOW.test(id) ? "hall" : TILED.test(id) ? "tile" : "room",
      layers: !ROOFED.includes(id)
        ? {}
        : id === "warung"
          ? { tin: step(0.05, 1, rain) * 0.85, roof: rain * 0.4, draught: step(0.35, 1, wind) }
          : { roof: rain, draught: step(0.35, 1, wind) },
    };
  const heavy = step(0.65, 1, rain);
  const steady = step(0.22, 0.6, rain) * (1 - heavy * 0.35);
  const leaves = t.scene.floor === "leaves";
  // Along the shops there are awnings, and awnings are tin.
  const awning = id === "street" && t.me.y < 262 && ((t.me.x > 440 && t.me.x < 690) || (t.me.x > 790 && t.me.x < 1350)) ? 1 : 0;
  return {
    space: "open",
    layers: {
      drizzle: step(0.02, 0.25, rain) * (1 - steady * 0.7),
      rain: steady * (leaves ? 0.35 : awning ? 0.7 : 1),
      downpour: heavy * (leaves ? 0.6 : awning ? 0.65 : 1),
      canopy: leaves ? step(0.05, 0.6, rain) : 0,
      tin: awning * step(0.1, 0.8, rain) * 0.8,
      wind: Math.max(0, gust) * 1.1,
      whistle: step(0.55, 1, gust) * 0.8,
      hush: step(0.1, 0.5, cover),
    },
  };
}
// Noises that belong to the sky and the hour rather than to one place.
export function extraCalls(s, sea) {
  const out = [];
  if (s.day > 0.35) out.push("bird", "sparrow", sea ? "gull" : "bird");
  if (s.gold > 0.5 && s.day < 0.75) out.push("rooster");
  if (s.day < 0.2 && s.rain < 0.2) out.push(sea ? "kentongan" : "nightbird", "gecko");
  if (s.wind > 0.6) out.push("creak", "can", "gust");
  if (s.fog > 0.6 && sea) out.push("foghorn", "foghorn");
  if (s.rain > 0.3 || (s.cover > 0.1 && s.cold < 0.4)) out.push("gutter", "drops");
  // Snow is mostly what you stop hearing.
  return s.cold > 0.5 ? out.filter((c) => /gust|creak/.test(c)) : out;
}
