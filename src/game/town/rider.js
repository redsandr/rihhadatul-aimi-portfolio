// The rider: how he comes, how he goes, and who turns out to be in there. He is
// never simply standing somewhere. First the horn, then the cold, then him.
import { sprite } from "./brush.js";
import { carries } from "./duet.js";
import { knight, shadowOf } from "./foes.js";

// Where it lies once his hand has opened.
const dropped = sprite(56, 10, (b) => b.line(12, 5, 52, 4, "#aebfd0", 4).line(13, 4, 52, 3, "#e6f2fb").r(8, 2, 3, 7, "#6b5a44").r(2, 4, 7, 3, "#4a3a34"));

const iron = (s, x, y, dir = -1) => (s.iron = { x, y, dir, frame: 0, lean: 0, squash: 0, ghost: 1 });
// He doesn't hurry. Every step lands.
const walks = (t, r, x, y, v) => {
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
const slides = (r, id, to, sec) => {
  const from = r[id];
  let k = 0;
  return (dt) => {
    k = Math.min(1, k + dt / sec);
    r[id] = from + (to - from) * k * k * (3 - 2 * k);
    return k >= 1;
  };
};

// The first time, and the last time.
export function* arrives(t, oak) {
  const s = t.scene.state;
  const { me } = t;
  const last = t.flags.has("r6-on");
  const her = t.actor("ciri");
  if (!s.iron) {
    // Every small light in the wood goes out, the far ones first.
    Object.assign(s, { hush: 0, frost: 0 });
    yield () => !t.bubbles.length;
    t.on.sound("wind");
    yield slides(s, "hush", 1, last ? 1.2 : 2.4);
    her.face = "right";
    t.show(her, "wow");
    if (!last) {
      yield t.says(her, "Stop. The frogs have stopped.", "worried");
      yield t.says(me, "I can’t hear any frogs.");
      yield t.says(her, "... No.", "scared");
    }
    t.on.sound("horn");
    yield 1.6;
    if (last) yield t.says(her, "There. He never could be late.", "calm");
    else {
      yield t.says(me, "That’s a long way off.");
      // The second one comes from the other side.
      t.on.sound("horn");
      t.quake(2);
      her.face = me.face = "left";
      yield 1.2;
      yield t.says(her, "That one wasn’t.", "scared");
      her.face = me.face = "right";
    }
    // The cold gets here before he does, along the ground.
    const r = iron(s, oak.x + 236, oak.y - 27);
    Object.assign(r, { rise: 0 });
    t.look = { x: oak.x + 150, y: oak.y - 6 };
    yield 0.5;
    t.on.sound("wind");
    yield slides(s, "frost", 1, last ? 1.4 : 2.6);
    // Antlers, where there weren’t any branches.
    yield slides(r, "rise", 0.36, 1.5);
    yield last ? 0.5 : 1.3;
    if (!last) yield t.says(her, "Don’t run. He likes it when they run.", "calm");
    t.on.sound("low");
    const out = slides(r, "rise", 1, 1.1);
    const on = walks(t, r, oak.x + 90, oak.y - 20, last ? 74 : 56);
    yield (dt) => (out(dt), on(dt));
    Object.assign(r, { rise: 1, lean: 0 });
    t.on.sound("horn");
    t.quake(5);
    for (let i = 0; i < 4; i++) t.burst(r.x + (i - 2) * 16, r.y - 4, "#dff1ff");
    yield 0.9;
    // She doesn’t walk round him. She is simply in front of him.
    t.on.sound("blink");
    t.burst(her.x, her.y - 24, "#8ff0b0");
    Object.assign(her, { ...t.free(me.x + 30, me.y - 2), way: null, face: "right" });
    t.burst(her.x, her.y - 24, "#8ff0b0");
    me.face = "right";
    yield 0.7;
    t.look = null;
  }
  if (last) {
    // He doesn't come alone. He lifts one finger, and the trees open their eyes.
    if (!s.eyes?.length) {
      t.look = { x: oak.x + 60, y: oak.y - 10 };
      s.iron.frame = 2;
      t.on.sound("low");
      yield 0.7;
      const seen = [[212, -40], [196, 44], [250, 8], [-196, -34], [-204, 38], [30, -112]];
      s.eyes = [];
      for (const [i, [x, y]] of seen.entries()) {
        s.eyes.push({ x: oak.x + x, y: oak.y + y, at: t.time });
        t.on.sound(i % 2 ? "twig" : "low");
        if (i === 3) {
          her.face = me.face = "left";
          t.show(her, "wow");
          t.look = { x: oak.x - 70, y: oak.y };
          yield 0.6;
          yield t.says(her, "And behind us. Of course behind us.", "worried");
        } else yield 0.34;
      }
      t.on.sound("howl");
      yield t.goes(her, me.x + 16, me.y + 2, 90);
      her.face = "right";
      me.face = "left";
      t.look = null;
      yield 0.5;
      yield t.says(me, "Your back’s cold.");
      yield t.says(her, "So’s yours. Keep it there.", "warm");
    }
    return void (yield t.says(her, "Plain iron, this time. Come ON, then!", "angry"));
  }
  if (t.flags.has("r4-met")) return;
  t.look = { x: oak.x + 46, y: oak.y + 10 };
  yield t.hears("ciri");
  yield () => !t.held;
  t.look = null;
  if (!t.flags.has("r4-met")) s.wait = 2.5;
}

// Nobody was ever going to win that one. She throws him, and it costs her.
export function* beaten(t, f) {
  const s = t.scene.state;
  const { me } = t;
  const r = iron(s, f.boss.x, f.boss.y);
  const her = t.actor("ciri", f.ciri.x, f.ciri.y);
  s.fight = null;
  t.vitals(null);
  me.lying = true;
  yield 0.7;
  t.look = { x: me.x + 20, y: me.y - 10 };
  yield walks(t, r, me.x + 46, me.y - 4, 120);
  Object.assign(r, { frame: 2, lean: 5 });
  t.on.sound("low");
  yield 0.8;
  yield t.says(her, "NOT HIM!", "scared");
  t.on.sound("blink");
  t.burst(her.x, her.y - 24, "#8ff0b0");
  Object.assign(her, { x: me.x + 22, y: me.y + 3, face: "right", way: null });
  yield 0.18;
  t.on.sound("clang");
  t.quake(7);
  for (let i = 0; i < 3; i++) t.burst(her.x + 8, her.y - 14 - i * 12, "#dff1ff");
  Object.assign(r, { frame: 0, lean: -10 });
  yield 0.5;
  // Everything she has left, all at once, at arm's length.
  t.on.sound("light");
  for (let i = 0; i < 6; i++) t.burst(r.x, r.y - 8 - i * 13, "#8ff0b0");
  yield (dt) => (r.x += 460 * dt) > me.x + 470;
  s.iron = null;
  her.lying = true;
  t.on.sound("land");
  yield 1.3;
  me.lying = false;
  yield t.says(me, "Ciri? ... Ciri!");
  yield t.goes(me, her.x - 24, her.y + 3, 96);
  me.face = "right";
  yield 0.5;
  Object.assign(her, { lying: false, sit: "front", step: 0 });
  t.look = null;
  yield t.says(me, "He had a postbag on. Under all that iron. Who goes to war with a postbag?");
  t.on.flag("r4-down");
  yield t.hears("ciri");
  yield () => !t.held;
  t.hand("ciri", her.x, her.y, { stays: true });
}

// The iron comes off, and there's somebody in it.
export function* thaws(t, f) {
  const s = t.scene.state;
  const { me } = t;
  const r = iron(s, f.boss.x, f.boss.y);
  const her = t.actor("ciri", f.ciri.x, f.ciri.y);
  s.fight = null;
  t.vitals(null);
  t.look = { x: r.x, y: r.y - 8 };
  r.lean = -7;
  // Nobody takes their eyes off him.
  for (const p of [her, me]) p.face = p.x < r.x ? "right" : "left";
  yield 0.4;
  // One knee, and then the other.
  yield slides(r, "squash", 16, 0.35);
  t.on.sound("land");
  t.quake(4);
  yield 0.45;
  yield slides(r, "squash", 30, 0.5);
  r.lean = 4;
  Object.assign(r, { frame: 3, sword: { x: r.x + 40, y: r.y + 10 } });
  t.on.sound("clang");
  t.quake(5);
  t.burst(r.x + 20, r.y - 4, "#aebfd0");
  yield 0.9;
  yield t.goes(her, r.x - 42, r.y + 8, 84);
  her.face = "right";
  yield t.says(her, "It’s over. Hold still, and it’s over.", "angry");
  yield 0.8;
  yield t.goes(me, r.x - 66, r.y + 26, 84);
  me.face = "right";
  yield t.says(me, "Ciri. Wait. There’s breath coming out of it.");
  yield 1;
  her.face = "right";
  yield t.says(her, "...", "surprised");
  for (let i = 0; i < 3; i++) {
    t.on.sound("clang");
    t.quake(1.5 + i);
    for (let k = 0; k <= i; k++) t.burst(r.x + (i - 1) * 12, r.y - 14 - k * 16, "#dff1ff");
    r.lean = i % 2 ? 3 : -3;
    yield 0.75 - i * 0.15;
  }
  // The helmet first. Then all the rest of it, like ice off a roof.
  t.on.flag("r6-won");
  const man = t.actor("rider", r.x, r.y + 2, { sit: "front", face: "down", looks: "tired" });
  t.on.sound("wind");
  for (let i = 0; i < 5; i++) t.burst(r.x, r.y - 6 - i * 14, "#dff1ff");
  yield slides(r, "ghost", 0, 1.5);
  s.iron = null;
  // And the frogs, as if they'd only been waiting for somebody to say so.
  t.scene.state.frost ||= 1;
  s.hush = 0;
  yield slides(s, "frost", 0, 1.2);
  yield t.says(her, "... It’s an old man.", "surprised");
  yield t.says(me, "It’s a postman.");
  yield 0.6;
  t.look = null;
  yield t.says(me, "It’s stopped snowing.");
  yield 0.9;
  t.show(man, "wow");
  yield t.hears("rider");
  yield () => !t.held;
  t.hand("ciri", her.x, her.y);
  t.hand("rider", man.x, man.y, { stays: true });
}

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
    yield t.goes(me, her.x - 26, her.y + 4, 70);
    me.face = "right";
  }
  yield 0.4;
  const film = t.shows("honey");
  yield film.done;
  t.on.flag("r5-tended");
  yield 0.5;
  t.after(0.1, () => t.on.arrive("npc:ciri"));
}
export function* toCamp(t) {
  const { me } = t;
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
  yield t.says(her, "If I’m asleep when you’re back, don’t tiptoe. I hate waking up to somebody tiptoeing.", "warm");
  t.hand("ciri", her.x, her.y);
}
