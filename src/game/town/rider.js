// The rider: how he moves and how he looks while nobody is fighting him, the
// hounds round the clearing, and getting her to the camp. What happens between
// him and them is in hutan.js.
import { sprite } from "./brush.js";
import { carries } from "./duet.js";
import { knight, shadowOf } from "./foes.js";

// Where it lies once his hand has opened.
const dropped = sprite(56, 10, (b) => b.line(12, 5, 52, 4, "#aebfd0", 4).line(13, 4, 52, 3, "#e6f2fb").r(8, 2, 3, 7, "#6b5a44").r(2, 4, 7, 3, "#4a3a34"));

export const iron = (s, x, y, dir = -1) => (s.iron = { x, y, dir, frame: 0, lean: 0, squash: 0, ghost: 1 });
// He doesn't hurry. Every step lands.
export const walks = (t, r, x, y, v) => {
  let next = 0;
  return (dt) => {
    const [dx, dy] = [x - r.x, y - r.y];
    const d = Math.hypot(dx, dy);
    if (d < 3) return (r.frame = 0), true;
    r.x += (dx / d) * Math.min(d, v * dt);
    r.y += (dy / d) * Math.min(d, v * dt);
    r.dir = dx < 0 ? -1 : 1;
    if ((next -= dt) < 0) {
      next = 0.62;
      r.frame = r.frame ? 0 : 1;
      t.on.sound("land");
      t.quake(1.6);
      t.burst(r.x, r.y - 4, "#dff1ff");
    }
    return false;
  };
};
export const slides = (r, id, to, sec) => {
  const from = r[id];
  let k = 0;
  return (dt) => {
    k = Math.min(1, k + dt / sec);
    r[id] = from + (to - from) * k * k * (3 - 2 * k);
    return k >= 1;
  };
};

// Twelve of them, and they let him count.
export function* circled(t, oak) {
  const s = t.scene.state;
  const { me } = t;
  s.hush = 0;
  yield slides(s, "hush", 1, 1.4);
  yield t.says(me, "That’s my breath. I can see my breath.");
  s.eyes = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * 5 * Math.PI) / 6 + 0.4;
    s.eyes.push({ ...lair(oak, i), at: t.time });
    me.face = Math.cos(a) > 0 ? "right" : "left";
    t.on.sound(i % 4 ? "twig" : "low");
    if (i === 1) yield t.says(me, "One. ... Two.");
    else yield Math.max(0.16, 0.7 - i * 0.06);
  }
  yield t.says(me, "Twelve. And one of me. That doesn’t balance.");
  // The nearest ones come first. The others stay where they are, and watch.
  yield* closing(t, oak, "Back to the oak. Back to the OAK.");
  s.hush = 0;
}
// He gives ground, and the camera lets go of him to look at what's coming.
function* closing(t, oak, words) {
  const s = t.scene.state;
  const { me } = t;
  const [first] = [...s.eyes].sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
  t.on.sound("howl");
  t.look = { x: (first.x + me.x) / 2, y: (first.y + me.y) / 2 };
  yield 0.9;
  me.face = first.x > me.x ? "right" : "left";
  yield* [t.says(me, words, "scared")];
  t.look = null;
}
// Round the clearing, just past where the light stops.
const lair = (oak, i) => {
  const a = (i * 5 * Math.PI) / 6 + 0.4;
  return { x: oak.x + Math.cos(a) * (196 + (i % 3) * 20), y: oak.y + 14 + Math.sin(a) * (106 + (i % 2) * 14) };
};
export const lairs = (oak, n, t) =>
  Array.from({ length: n }, (_, i) => ({ ...lair(oak, i), at: t.time + i * 0.08 }));

// The ground freezing towards the oak, in cracks. k is how far it has got.
const CRACKS = Array.from({ length: 13 }, (_, i) => {
  const y = (i - 6) * 7 + ((i * 5) % 4);
  return Array.from({ length: 22 }, (_, n) => [n * 15 + ((i * 7) % 9), y * (1 - n / 40) + Math.sin(n * 1.7 + i * 2.1) * 5]);
});
export const frozen = (k, oak) => ({
  z: 1,
  draw(g, ox, oy) {
    const from = oak.x + 270 - ox;
    const y0 = oak.y - 14 - oy;
    CRACKS.forEach((line, i) => {
      const far = k * (15 + ((i * 3) % 8));
      line.forEach(([x, y], n) => {
        if (n > far) return;
        g.globalAlpha = 0.2;
        g.fillStyle = "#bfe0f2";
        g.fillRect(Math.round(from - x - 10), Math.round(y0 + y) - 1, 17, 5);
        g.globalAlpha = 0.62;
        g.fillStyle = "#e6f5ff";
        g.fillRect(Math.round(from - x - 8), Math.round(y0 + y), 9, 1);
        g.fillRect(Math.round(from - x - 12 + (n % 3)), Math.round(y0 + y) + (n % 2 ? 1 : -1), 5, 1);
      });
    });
  },
});
export function eyes(g, list, t) {
  const [ox, oy] = t.origin;
  for (const [i, e] of list.entries()) {
    const age = t.time - e.at;
    const way = e.x > t.me.x ? -1 : 1;
    const [x, y] = [Math.round(e.x - ox) + way * 20, Math.round(e.y - oy) - 24];
    g.globalAlpha = Math.min(1, age * 2.4);
    const shut = !t.reduced && (t.time * 0.8 + i * 0.37) % 2.6 < 0.09;
    if (!shut) {
      g.globalAlpha *= 0.45;
      g.drawImage(t.glowOf(9, "255,196,96"), x - 9, y - 8);
      g.globalAlpha = Math.min(1, age * 2.4);
    }
    g.fillStyle = "#ffe2a0";
    for (const d of [0, -5]) g.fillRect(x + way * d, y, 2, shut ? 1 : 2);
  }
  g.globalAlpha = 1;
}
// The eyes first. Then you notice what they are in.
export const lurking = (list, t) =>
  list.map((e, i) => {
    const { img, drop } = shadowOf(e.x > t.me.x ? -1 : 1);
    const sway = t.reduced ? 0 : Math.sin(t.time * 1.6 + i) * 0.8;
    return { img, x: e.x, y: e.y + drop + Math.round(sway), z: e.y, shade: 0, ghost: 0.86 * Math.max(0.001, Math.min(1, (t.time - e.at - 0.5) * 1.3)) };
  });
// Half out of the dark: the top of him is clear, and the rest is still coming.
const TALL = 104;
const rising = (r, { img, x, y: foot }) => ({
  z: r.y,
  draw(g, ox, oy) {
    const { width: w, height: h } = img;
    for (let y = 0; y < h; y += 4) {
      g.globalAlpha = Math.max(0, Math.min(1, (r.rise * 1.35 - (y - (h - 26 - TALL)) / TALL) * 4)) * (r.ghost ?? 1);
      if (g.globalAlpha > 0) g.drawImage(img, 0, y, w, 4, Math.round(x - ox - w / 2), Math.round(foot - oy - h + 1) + y, w, 4);
    }
  },
});

// How he looks while nobody is fighting him.
const held = (r) => (r.frame === 3 ? "knees" : r.squash > 8 ? "stagger" : r.lean < -6 ? "reel" : r.frame === 2 ? "raise" : "stalk");
export const looming = (r, t) => {
  if (r.rise < 1) return [rising(r, knight(r, t, "stalk"))];
  return [
    ...(r.sword ? [{ img: dropped, x: r.sword.x, y: r.sword.y, z: r.y - 1, ghost: Math.min(1, r.ghost * 2) }] : []),
    knight(r, t, held(r), { shade: r.ghost > 0.3 ? 34 : 0, ...(r.ghost < 1 && { ghost: r.ghost }) }),
  ];
};

// She can't walk to the camp by herself, and he isn't going to watch her try.
const CAMP = { x: 664, y: 214 };
const hers = (t) => t.people().find((p) => p.id === "ciri");
export const hurtByOak = (t) => {
  if (!t.flags.has("r4") || t.flags.has("r5") || t.scene.state.fight || t.me.sit || t.bike.on) return false;
  const p = hers(t);
  return Boolean(p && Math.hypot(p.x - CAMP.x, p.y - CAMP.y) > 90 && Math.hypot(p.x - t.me.x, p.y - t.me.y) < 90);
};
// He kneels, opens the bundle, and the rest of it is a film.
export function* tends(t) {
  const { me } = t;
  const her = hers(t);
  if (her) {
    const nurse = t.people().some((p) => p.id === "nurse") && t.actor("nurse");
    const go = [t.goes(me, her.x - 26, her.y + 4, 70), nurse && t.goes(nurse, her.x + 32, her.y + 10, 70)].filter(Boolean);
    yield (dt) => go.map((f) => f(dt)).every(Boolean);
    me.face = "right";
    if (nurse) nurse.face = "left";
  }
  yield 0.4;
  const film = t.shows("honey");
  yield film.done;
  t.on.flag("r5-tended");
  yield 0.5;
  yield t.hears("ciri");
  yield () => !t.held;
}
export function* toCamp(t) {
  const { me } = t;
  const camp = t.scene.state;
  camp.fire = false;
  const old = hers(t);
  const her = t.actor("ciri", old.x, old.y, { sit: "front", looks: "tired" });
  yield t.goes(me, her.x - 26, her.y + 3, 80);
  yield t.says(me, "You’re not crawling anywhere. Get on my back.");
  let k = 0;
  const said = [
    [3.4, () => t.says(her, "Ow. Ow. ... You’re bony. That’s not a complaint.", "hurt")],
    [5.6, () => t.says(me, "Tell me if I’m going too fast.")],
    [7.8, () => t.says(her, "Talk about something. Anything.", "tired")],
    [10, () => t.says(me, "I count the lamp posts on my street. When I can’t sleep.")],
  ];
  const talks = (dt) => {
    k += dt;
    while (said.length && k > said[0][0]) said.shift()[1]();
  };
  const log = { x: CAMP.x - 46, y: CAMP.y + 22, sit: "front" };
  const step = carries(t, me, her, log.x + 15, log.y + 3, { seat: log, way: 1 });
  for (const f of step) yield typeof f === "function" ? (dt) => (talks(dt), f(dt)) : f;
  yield t.says(her, "And how many are there?", "curious");
  yield t.says(me, "It depends how tired I am.");
  yield t.goes(me, CAMP.x - 14, CAMP.y + 24, 60);
  me.face = "right";
  yield 0.5;
  t.on.sound("match");
  camp.fire = true;
  t.burst(CAMP.x, CAMP.y - 4, "#ffb24a");
  yield 0.8;
  yield t.says(her, "If I’m asleep when you’re back, don’t tiptoe. I hate waking up to somebody tiptoeing.", "warm");
  t.hand("ciri", her.x, her.y);
}
