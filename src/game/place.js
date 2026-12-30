// A camera inside the town: any corner of any place, close up, at any hour,
// with whoever was there. Films use it so they happen where they happened.
import { DRESS, marks, outfit } from "./town/dress.js";
import { drawGround, drawPools } from "./town/ground.js";
import { caps, lying } from "./town/snow.js";
import { drawWeather, lit as coldly } from "./town/weather.js";
import { NIGHT } from "./town/wet.js";
import { sheltered } from "./town/roofs.js";

const HOURS = {
  night: { mul: [104, 110, 164], sky: ["#0f0f20", "#1f2446", "#2b3260"], lamps: 1 },
  dark: { mul: [40, 44, 78], sky: ["#090914", "#12142a", "#1a1e3a"], lamps: 0 },
  blue: { mul: [140, 158, 208], sky: ["#22305e", "#4a6296", "#8fa8c8"], lamps: 0.55 },
  gold: { mul: [255, 212, 178], sky: ["#5d6ba0", "#e39a78", "#ffd9a0"], lamps: 0.15 },
  day: { mul: [255, 246, 232], sky: ["#7fb0dc", "#b4d6ec", "#e8f2f4"], lamps: 0 },
  room: { mul: [206, 176, 160], sky: ["#17131e", "#17131e", "#17131e"], lamps: 0.8 },
  late: { mul: [255, 226, 190], sky: ["#6f93c4", "#e8c79a", "#ffe2b4"], lamps: 0.1 },
};
const glows = {};
const maps = {};
const glow = (r, color) => {
  const key = r + color;
  if (!glows[key]) {
    const c = document.createElement("canvas");
    c.width = c.height = r * 2;
    const g = c.getContext("2d");
    const f = g.createRadialGradient(r, r, 0, r, r, r);
    f.addColorStop(0, `rgba(${color},.55)`);
    f.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = f;
    g.fillRect(0, 0, r * 2, r * 2);
    glows[key] = c;
  }
  return glows[key];
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// A film about tonight happens in tonight's weather: the same snow on the same
// ground, coming down in the same wind. A morning or a memory has its own.
const tonight = (town, id, hour, [w, h, ox, oy]) => {
  const scene = town.scenes[id];
  if (hour !== "night" || !(scene.outdoor || scene.horizon)) return null;
  return Object.assign(Object.create(town), {
    w: Math.ceil(w), h: Math.ceil(h), origin: [ox, oy], scene, sceneId: id,
    time: town.reduced ? 0 : performance.now() / 1000,
    prints: town.sceneId === id ? town.prints : [],
  });
};

export function place(b, art, set, t, voice) {
  const { town } = art;
  const { at, zoom = 2, hour = "night", cast = [], under, over, lamps, plain } = set;
  const scene = town.scenes[at[0]];
  // How the place is at that moment, where the film knows better than the map.
  const state = set.state ? { ...scene.state, ...set.state } : scene.state;
  const { g } = b;
  const [W, H] = [b.w, b.h];
  const [w, h] = [W / zoom, H / zoom];
  const ox = Math.round(clamp(at[1] - w / 2, 0, Math.max(0, scene.w - w)));
  const oy = Math.round(at[2] - h / 2);
  const mood = HOURS[hour];
  // The sky first, then the ground it hangs over.
  mood.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (i * H) / 3, W, H / 3 + 1);
  });
  g.save();
  g.scale(zoom, zoom);
  g.translate(-ox, -oy);
  if (at[0] === "street") {
    g.fillStyle = "#2f5478";
    g.fillRect(ox, 436, w + 2, 60);
  }
  g.drawImage(scene.bg, 0, 0);
  const eye = tonight(town, at[0], hour, [w, h, ox, oy]);
  const sky = eye?.wx;
  if (eye) {
    g.imageSmoothingEnabled = false;
    g.save();
    g.translate(ox, oy);
    drawGround(g, eye);
    drawPools(g, eye);
    lying(g, eye, sky.cover);
    g.restore();
  }
  under?.(g, t);
  const things = [];
  for (const i of plain ? [] : scene.items) {
    const img = typeof i.img === "function" ? i.img(state, t, town) : i.img;
    if (img && i.x + img.width / 2 > ox && i.x - img.width / 2 < ox + w)
      things.push({
        img, x: i.x - img.width / 2, y: i.y - img.height + 1 - (i.lift || 0), z: i.y + (i.above || 0),
        white: sky?.cover > 0.03 && typeof i.img !== "function" && !(scene.flat && sheltered(at[0], i.x, i.y)),
      });
  }
  for (const p of cast) {
    if (!p || p.x === undefined) continue;
    const plain = p.id === "sebas" ? (eye && town.me.plain) || art.me : art.guest(p.id);
    // And whoever is in it has put on what they put on for it.
    const on = p.on || (eye ? outfit(eye, { x: p.x, y: p.y, sheet: plain }, p.id) : p.id === "sebas" ? DRESS[at[0]] : marks(town.flags, p.id));
    const sheet = on && plain.wear && Object.values(on).some(Boolean) ? plain.wear(JSON.stringify(on), on) : plain;
    const go = p.to ? clamp((t - (p.from || 0)) / (p.sec || 2), 0, 1) : 0;
    const x = p.x + (p.to ? (p.to[0] - p.x) * go : 0);
    const y = p.y + (p.to ? (p.to[1] - p.y) * go : 0);
    const moving = go > 0 && go < 1;
    const face = (go >= 1 && p.then) || p.face || "down";
    const says = voice?.id === p.id;
    const blink = !art.still && (t + p.x * 0.37) % 4.1 < 0.13;
    const lips = says && voice.t < voice.sec && Math.floor(voice.t * 8) % 2 === 1;
    const [m] = [says ? voice.mood || p.mood || "calm" : p.mood || "calm"];
    let img;
    if (moving) {
      const { fine } = sheet[face];
      img = art.still ? sheet[face][0] : fine ? fine[Math.floor(t * 30) % fine.length] : sheet[face][Math.floor(t * 7) % sheet[face].length];
    }
    else if (p.sit) img = face === "down" && sheet.look ? sheet.look(m, blink, lips, true) : sheet.sit?.[face] || sheet[face][0];
    else img = face === "down" && sheet.look ? sheet.look(m, blink, lips, false) : sheet[face][0];
    g.globalAlpha = 1;
    things.push({ img, x: x - img.width / 2, y: y - img.height + 1 - (p.lift || 0), z: y + (p.above || 0), a: p.alpha?.(t) ?? 1, sh: !p.sit && !p.lift });
  }
  for (const q of things.sort((a, c) => a.z - c.z)) {
    if (q.sh) {
      g.fillStyle = "rgba(16,11,22,.32)";
      g.beginPath();
      g.ellipse(q.x + q.img.width / 2, q.z, 11, 3.5, 0, 0, 7);
      g.fill();
    }
    g.globalAlpha = q.a ?? 1;
    g.drawImage(q.img, Math.round(q.x), Math.round(q.y));
    const top = q.white && caps(q.img);
    if (top) {
      g.globalAlpha *= Math.min(1, sky.cover * 1.5);
      g.drawImage(top, Math.round(q.x), Math.round(q.y));
    }
    g.globalAlpha = 1;
  }
  g.restore();
  // The light of the hour with the lamps in it, laid over everything at once,
  // the way the town does it: a lamp shows what is there, it doesn't cover it.
  const power = lamps ?? mood.lamps;
  const dim = hour === "night" ? (at[0] === "street" ? NIGHT : scene.film?.base || mood.mul) : hour === "room" ? scene.ambient || mood.mul : mood.mul;
  const base = eye ? coldly(scene.film?.base || at[0] === "street" ? dim : scene.ambient || dim, { ...sky, day: 0, gold: 0 }) : dim;
  const map = (maps[`${w},${h}`] ||= Object.assign(document.createElement("canvas"), { width: Math.ceil(w), height: Math.ceil(h) }));
  const m = map.getContext("2d");
  m.globalCompositeOperation = "source-over";
  m.globalAlpha = 1;
  m.fillStyle = `rgb(${base})`;
  m.fillRect(0, 0, map.width, map.height);
  m.globalCompositeOperation = "lighter";
  const lit = [...(set.only ? [] : scene.lights || []), ...(set.lights || [])].filter((l) => !l.key || state?.[l.key]);
  if (power)
    for (const l of lit) {
      const r = l.r || 60;
      const [x, y] = [l.x - ox, l.y - oy];
      if (x + r < 0 || x - r > w || y + r < 0 || y - r > h) continue;
      const wave = l.flicker && !art.still ? 1 - l.flicker * (0.5 + 0.5 * Math.sin(t * 9 + l.x) * Math.sin(t * 5.3 + l.y)) : 1;
      m.globalAlpha = Math.min(1, (l.power || 0.8) * power * wave * 0.92);
      m.drawImage(town.glowOf(r, String(l.color || "255,190,112")), Math.round(x - r), Math.round(y - r));
    }
  g.imageSmoothingEnabled = false;
  g.globalCompositeOperation = "multiply";
  g.drawImage(map, 0, 0, map.width * zoom, map.height * zoom);
  g.globalCompositeOperation = "lighter";
  if (power && !set.only)
    for (const [x, y, r, a = 0.34] of scene.halos || []) {
      if (x + r < ox || x - r > ox + w || y + r < oy || y - r > oy + h) continue;
      g.globalAlpha = Math.min(0.7, a) * Math.min(1, power);
      g.drawImage(glow(r, "255,180,96"), (x - r - ox) * zoom, (y - r - oy) * zoom, r * 2 * zoom, r * 2 * zoom);
    }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  if (eye) {
    g.save();
    g.scale(zoom, zoom);
    drawWeather(g, eye, { ...sky, day: 0 }, scene.horizon || 236);
    g.restore();
    g.globalAlpha = 1;
  }
  over?.(b, t, [ox, oy, zoom]);
  // A tall phone only sees the middle of this, so it looks at whoever matters.
  const seen = cast.filter((p) => p && p.x > ox && p.x < ox + w);
  const mid = seen.reduce((sum, p) => sum + p.x, 0) / (seen.length || 1);
  const who = seen.find((p) => p.id === voice?.id);
  if (seen.length) art.focus = ((who ? who.x * 0.6 + mid * 0.4 : mid) - ox) * zoom;
}

// Turns lines of talk into shots over one picture.
//   ciri: [warm] text     somebody says it       > text     Sebas says it
//   (text)                nobody says it         ~ sound    plays with the next line
//   ? label => reply      a choice               @hold label|seconds|cap
//   @tap label|n|rival seconds                   @quiet seconds
//   @drop label|seconds|label                    held, and then let go of
//   = n                   the picture moves on to its step n
export function reel(draw, text) {
  const shots = [];
  let sound = null;
  let step = 0;
  for (const raw of text.trim().split("\n")) {
    const line = raw.trim().replace(/'/g, "’").replace(/"([^"]*)"/g, "“$1”");
    if (!line) continue;
    if (line.startsWith("~ ")) sound = line.slice(2);
    else if (line.startsWith("= ")) step = Number(line.slice(2));
    else if (line.startsWith("? ")) {
      const [label, reply] = line.slice(2).split(" => ");
      const last = shots[shots.length - 1];
      (last.pick ||= []).push([label, ...(reply ? [voiceOf(reply)] : [])]);
    } else if (line.startsWith("@")) {
      const [, kind, rest] = line.match(/^@(\w+) ?(.*)$/);
      const [label, n, cap] = rest.split("|");
      const last = shots[shots.length - 1];
      if (kind === "quiet") shots.push({ scene: draw, draw, step, sec: Number(label), mute: true, say: "", sound });
      else if (kind === "drop") last.drop = { label, n: Number(n), then: cap };
      else last[kind] = { label, n: Number(n), cap: Number(cap) || 0 };
      if (kind === "quiet") sound = null;
    } else {
      const said = voiceOf(line);
      shots.push({ scene: draw, draw, step, sound, ...said, sec: 2 + said.say.length * 0.062 });
      sound = null;
    }
  }
  return shots;
}
export function voiceOf(line) {
  const [, id, rest] = line.match(/^(>|[a-z]+:)? ?(.*)$/);
  const [, mood, say] = rest.match(/^(?:\[(\w+)\] ?)?(.*)$/);
  const who = id === ">" ? "sebas" : id ? id.slice(0, -1) : null;
  return { who, mood, say: who ? say : say.replace(/^\((.*)\)$/, "$1") };
}
