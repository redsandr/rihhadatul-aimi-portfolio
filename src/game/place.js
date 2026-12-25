// A camera inside the town: any corner of any place, close up, at any hour,
// with whoever was there. Films use it so they happen where they happened.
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

export function place(b, art, set, t, voice) {
  const { town } = art;
  const { at, zoom = 2, hour = "night", cast = [], under, over, lamps, plain } = set;
  const scene = town.scenes[at[0]];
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
  under?.(g, t);
  const things = [];
  for (const i of plain ? [] : scene.items) {
    const img = typeof i.img === "function" ? i.img(scene.state, t, town) : i.img;
    if (img && i.x + img.width / 2 > ox && i.x - img.width / 2 < ox + w)
      things.push({ img, x: i.x - img.width / 2, y: i.y - img.height + 1 - (i.lift || 0), z: i.y + (i.above || 0) });
  }
  for (const p of cast) {
    if (!p || p.x === undefined) continue;
    const sheet = p.id === "sebas" ? art.me : art.guest(p.id);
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
    if (p.lying && sheet.lying) img = sheet.lying;
    else if (moving) {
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
    g.globalAlpha = 1;
  }
  g.restore();
  // The light of the hour, then the lamps that are still on.
  g.globalCompositeOperation = "multiply";
  g.fillStyle = `rgb(${mood.mul})`;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "lighter";
  const power = lamps ?? mood.lamps;
  if (power)
    for (const l of [...(set.only ? [] : scene.lights || []), ...(set.lights || [])]) {
      const r = Math.round((l.r || 60) * zoom * 0.8);
      const [x, y] = [(l.x - ox) * zoom, (l.y - oy) * zoom];
      if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) continue;
      g.globalAlpha = Math.min(1, (l.power || 0.8) * power * 0.75);
      g.drawImage(glow(r, String(l.color || "255,190,112")), Math.round(x - r), Math.round(y - r));
    }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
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
