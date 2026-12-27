// What his hands do on a Tuesday. A thing is in his hand from the moment he
// has it until the moment it stands where it will stay, and that is the same
// pixel both times. The cat answers every one of these in her own way.
import { sprite } from "../brush.js";
import { deed, kitten, live, spell } from "../kitten.js";
import { stands, together } from "../where.js";

const mix = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LINE = "#1d1724";

// ------------------------------------------------------------------- his body
const LEGS = { sink: 0, front: 4, back: -4, knee: 0 };
const REST = { hand: [-1, -20], lean: 0, squash: 0, dx: 0, legs: LEGS };
// Down on his heels, one hand free.
export const LOW = { hand: [14, -24], lean: 9, squash: 1, dx: 0, legs: { sink: 14, front: 10, back: -9, knee: 0 } };
export const HELD = { hand: [10, -28], front: [-3, -27], back: [4, -28], lean: 0, squash: 0, dx: 0, walk: true };
// From however he is now to `to`, in so many seconds. Things stay in his hands.
export function pose(p, to, sec = 0.4) {
  const was = p.act?.kind === "pose" ? p.act : { ...REST };
  const from = { ...REST, ...was, legs: { ...LEGS, ...was.legs } };
  const next = { ...from, ...to, legs: { ...from.legs, ...(to.legs || (to.walk ? LEGS : null)) } };
  const two = to.other === null ? null : to.other || from.other;
  const act = (p.act = { ...from, ...to, hand: from.hand, front: from.front || to.front, back: from.back || to.back, lean: from.lean, squash: from.squash, dx: from.dx || 0, kind: "pose", other: from.other || two, legs: from.legs, walk: Boolean(to.walk || (from.walk && !to.legs)) });
  let k = 0;
  const pair = (a, b, e) => (a && b ? a.map((v, i) => mix(v, b[i], e)) : b || a);
  return (dt) => {
    // Somebody ended the play, and he has his own arms back.
    if (p.act !== act) return true;
    k = Math.min(1, k + dt / sec);
    const e = ease(k);
    Object.assign(act, {
      hand: pair(from.hand, next.hand, e), front: pair(from.front, next.front, e), back: pair(from.back, next.back, e),
      lean: mix(from.lean, next.lean, e), squash: mix(from.squash, next.squash, e), dx: mix(from.dx || 0, next.dx || 0, e),
      legs: Object.fromEntries(Object.keys(LEGS).map((i) => [i, mix(from.legs[i] || 0, next.legs[i] || 0, e)])),
    });
    if (two) act.other = pair(from.other || [6, -20], two, e);
    if (k < 1) return false;
    // Upright again: his own legs, so he can walk off with it.
    if (to.walk || next.legs.sink < 0.5) act.walk = true;
    if (to.other === null) act.other = undefined;
    return true;
  };
}
export const free = (p) => (p.act = null);
export const all = (...steps) => {
  const left = steps.map((f) => ({ f }));
  return (dt) => left.reduce((n, s) => ((s.done ||= s.f(dt)), n && s.done), true);
};

// ------------------------------------------------------------------ his things
export const art = {
  tin: sprite(13, 9, (b) => b.r(1, 1, 11, 7, "#8b91a0").r(1, 1, 11, 1, "#dfe6ee").r(1, 3, 11, 3, "#4f7f8a").r(4, 3, 4, 2, "#f0dfb4").r(8, 4, 1, 1, "#f0dfb4").r(1, 7, 11, 1, "#5f6679")),
  open: sprite(15, 12, (b) => b.r(1, 4, 11, 7, "#8b91a0").r(1, 4, 11, 1, "#3a2420").r(2, 4, 9, 1, "#8a5f42").r(1, 6, 11, 3, "#4f7f8a").r(4, 6, 4, 2, "#f0dfb4").r(8, 7, 1, 1, "#f0dfb4").r(1, 10, 11, 1, "#5f6679").line(12, 3, 13, 1, "#dfe6ee")),
  cup: sprite(13, 12, (b) => b.r(1, 1, 11, 2, "#f6efdc").r(2, 3, 9, 8, "#e4dcc6").r(2, 5, 9, 3, "#b03a2e").r(4, 6, 3, 1, "#f0c96a").r(9, 3, 2, 8, "#c4b99e").r(3, 10, 7, 1, "#a79c84")),
  // The lid down, and the fork across it so it stays that way.
  lid: sprite(17, 13, (b) => b.r(3, 2, 11, 2, "#f6efdc").r(4, 4, 9, 8, "#e4dcc6").r(4, 6, 9, 3, "#b03a2e").r(6, 7, 3, 1, "#f0c96a").r(11, 4, 2, 8, "#c4b99e").r(5, 11, 7, 1, "#a79c84").r(1, 1, 14, 1, "#dfe6ee").r(13, 0, 3, 1, "#dfe6ee")),
  empty: sprite(17, 17, (b) => b.r(3, 6, 11, 2, "#5b3a2a").r(3, 6, 11, 1, "#f6efdc").r(4, 8, 9, 8, "#e4dcc6").r(4, 10, 9, 3, "#b03a2e").r(6, 11, 3, 1, "#f0c96a").r(11, 8, 2, 8, "#c4b99e").r(5, 15, 7, 1, "#a79c84").line(8, 6, 11, 1, "#dfe6ee").r(11, 0, 2, 2, "#dfe6ee")),
  kettle: sprite(21, 16, (b) => b.r(6, 1, 8, 1, "#3a2420").r(5, 2, 1, 3, "#3a2420").r(14, 2, 1, 3, "#3a2420").r(9, 3, 2, 2, "#3a2420").spans(10, 5, [8, 10, 12, 13, 14, 14, 14, 13, 11], "#6f8c78").r(5, 6, 4, 3, "#a9c4ae").r(4, 12, 12, 2, "#4f6a62").line(16, 10, 19, 6, "#6f8c78", 2)),
};
// A thing at an angle, in whole pixels. (ax, ay) is where he holds it.
const turned = new Map();
export function tilt(g, img, x, y, a, ax, ay, dir = 1) {
  const n = Math.round((a * 180) / Math.PI / 9);
  const id = `${n}|${dir}|${ax},${ay}`;
  let list = turned.get(img);
  if (!list) turned.set(img, (list = {}));
  if (!list[id]) {
    const size = 2 * Math.ceil(Math.hypot(img.width, img.height)) + 2;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const to = c.getContext("2d");
    const [d, m] = [img.getContext("2d").getImageData(0, 0, img.width, img.height), size / 2];
    const [cos, sin] = [Math.cos((n * Math.PI) / 20), Math.sin((n * Math.PI) / 20)];
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const [u, v] = [(i - m) * dir, j - m];
        const [px, py] = [Math.round(cos * u + sin * v + ax), Math.round(-sin * u + cos * v + ay)];
        if (px < 0 || py < 0 || px >= img.width || py >= img.height) continue;
        const o = (py * img.width + px) * 4;
        if (d.data[o + 3] < 128) continue;
        to.fillStyle = `rgb(${d.data[o]},${d.data[o + 1]},${d.data[o + 2]})`;
        to.fillRect(i, j, 1, 1);
      }
    list[id] = c;
  }
  g.drawImage(list[id], Math.round(x - list[id].width / 2), Math.round(y - list[id].height / 2));
}
export function steam(g, x, y, time, n = 3, tall = 14) {
  g.fillStyle = "#e9e6ee";
  for (let i = 0; i < n; i++) {
    const k = (time * 0.5 + i / n) % 1;
    g.globalAlpha = 0.45 * (1 - k);
    g.fillRect(Math.round(x + (i - 1) * 2 + Math.sin(time * 2 + i * 2) * 2), Math.round(y - k * tall), 1, 3);
  }
  g.globalAlpha = 1;
}
// What falls out of things. All of it lands somewhere on purpose.
export const drop = (s, x, y, floor, color, w = 2, vx = 0) => (s.bits ||= []).push({ x, y, floor, color, w, vx, v: 0, t: 0 });
export function fall(s, dt) {
  for (const p of s.bits || []) {
    p.t += dt;
    if (p.y >= p.floor) continue;
    p.v += dt * 300;
    p.x += p.vx * dt;
    p.y = Math.min(p.floor, p.y + p.v * dt);
    if (p.y >= p.floor) p.t = 0;
  }
  if (s.bits) s.bits = s.bits.filter((p) => p.y < p.floor || p.t < 0.05);
}

// ------------------------------------------------------------------------- her
export function* walks(t, x, y, pace = 70) {
  const c = t.loose;
  Object.assign(c, { deed: null, way: null, quiet: true, plan: null, pose: null, prowl: 0 });
  yield (dt) => {
    live(c, dt, pace);
    const there = t.walk(c, { x, y }, dt, Math.max(20, c.v));
    if (c.face === "left") c.dir = -1;
    if (c.face === "right") c.dir = 1;
    if (there) c.v = 0;
    return there;
  };
  c.quiet = false;
}
// From wherever she happens to be, on her own feet. If that's up on something
// she gets down first, and if it's far she hurries.
export function* comes(t, x, y) {
  const c = t.loose;
  if (c.over || c.up) {
    const floor = t.free(c.x, c.y + 6);
    yield* hops(t, floor.x, floor.y, { high: 7, over: 0 });
  }
  const to = t.free(x, y);
  yield* walks(t, to.x, to.y, Math.hypot(to.x - c.x, to.y - c.y) > 150 ? 170 : 84);
  c.over = 0;
}
// Where there is no floor to find a way over: a bed, a sill.
export function* pads(t, x, y, pace = 26) {
  const c = t.loose;
  Object.assign(c, { deed: null, quiet: true, pose: null, peer: null });
  yield (dt) => {
    const [dx, dy] = [x - c.x, y - c.y];
    const d = Math.hypot(dx, dy);
    live(c, dt, pace);
    const go = Math.min(d, Math.max(8, c.v) * dt);
    if (d < 0.6) return (c.v = 0), true;
    if (Math.abs(dx) > 1) c.dir = dx < 0 ? -1 : 1;
    c.face = c.dir < 0 ? "left" : "right";
    c.step = (c.step || 0) + go * 1.4;
    Object.assign(c, { x: c.x + (dx / d) * go, y: c.y + (dy / d) * go });
    return false;
  };
}
// Up onto something: she looks, she folds up like a spring, and she's there.
export function* hops(t, x, y, { high = 14, over = 0 } = {}) {
  const c = t.loose;
  Object.assign(c, { deed: null, quiet: true, still: 0, sit: 0 });
  if (Math.abs(x - c.x) > 3) c.dir = x < c.x ? -1 : 1;
  c.peer = [1, -3, 1];
  yield (dt) => (live(c, dt, 0), (c.k = (c.k || 0) + dt) > 0.5);
  c.k = 0;
  yield (dt) => {
    c.k += dt;
    live(c, dt, 0);
    c.pose = { low: 0.75, hip: Math.round(Math.sin(c.k * 26) * 1.2), tail: 0 };
    return c.k > 0.5;
  };
  t.on.sound("jump");
  const from = { x: c.x, y: c.y };
  const sec = 0.34 + Math.hypot(x - c.x, y - c.y) / 420;
  c.k = 0;
  c.peer = null;
  yield (dt) => {
    const k = (c.k = Math.min(1, c.k + dt / sec));
    live(c, dt, 0);
    if (k > 0.5) c.over = over;
    c.x = mix(from.x, x, k);
    c.y = mix(from.y, y, k);
    c.up = Math.sin(k * Math.PI) * high;
    c.pose = { pitch: Math.round(Math.cos(k * Math.PI) * 4) / 4, hop: k > 0.1 && k < 0.9 ? 3 : 0 };
    return k >= 1;
  };
  t.on.sound("land");
  c.up = c.k = 0;
  c.pose = { low: 0.75 };
  yield 0.13;
  c.pose = null;
  c.quiet = false;
}

// ---------------------------------------------------------------- petting her
const LINES = {
  chin: ["Under the chin. That’s the spot.", "She’s leaning so hard she’s going to fall over."],
  back: ["Every time I get to the tail, up she goes.", "Again? Again. All right. Again."],
  belly: ["Not the belly. I know. I KNOW.", "Ow. All four feet."],
  side: ["She’s warm on one side. She’s been on my keyboard again.", "She’s nearly asleep. I can’t move now."],
  knee: ["Two paws on my knee. What? What do you want?", "Yes, I see you."],
  asleep: ["I’m not here. Go on. Sleep.", "She’s listening. With one ear, anyway."],
};
const nth = {};
const line = (id) => LINES[id][(nth[id] = (nth[id] ?? -1) + 1) % LINES[id].length];
let round = -1;
// `list` is what she allows, `strokes` how long for, `line` what he says instead.
export function* petting(t, { list = ["chin", "back", "belly", "knee", "side"], strokes: most, line: own } = {}) {
  const { me, loose: c } = t;
  const asleep = c.curl > 0.4;
  const how = asleep ? "asleep" : list[(round = (round + 1) % list.length)];
  Object.assign(c, { way: null, plan: null, quiet: true, deed: asleep ? null : c.deed });
  // Down beside her, where there's floor for both of them and nothing hangs in
  // front of it. She stays where she is if she can, and always if she's asleep.
  const gap = { back: 21, chin: 25, knee: 23, asleep: 25 }[how] || 28;
  const spot = (asleep && together(t, c, gap, { still: true })) || together(t, c, gap);
  if (!spot) return void ((c.quiet = false), t.think("She’s in a good place, and there’s no room in it for me."));
  const go = t.goes(me, spot.him.x, spot.him.y, 70);
  const she = Math.hypot(spot.cat.x - c.x, spot.cat.y - c.y) > 3 ? walks(t, spot.cat.x, spot.cat.y, 60) : null;
  const follows = she?.next().value || ((dt) => (live(c, dt, 0), true));
  let wait = 9;
  let [here, there] = [false, false];
  yield (dt) => {
    here ||= go(dt);
    if (she && there) live(c, dt, 0);
    else there = follows(dt);
    return (here && there) || (wait -= dt) < 0;
  };
  c.quiet = true;
  // Something came between them. Better no hand than one through a wall.
  if (Math.hypot(me.x - c.x, me.y - c.y) > 40) return void Object.assign(c, { quiet: false, way: null, v: 0 });
  const way = me.x < c.x ? 1 : -1;
  Object.assign(me, { face: way > 0 ? "right" : "left", moving: false, step: 0 });
  const at = { x: me.x + way * gap, y: me.y - 1.5 };
  // Along his hand or towards it: that decides what he gets to stroke.
  c.dir = how === "back" ? way : -way;
  if (how === "belly" || how === "side") c.dir = -way;
  const settle = (dt) => (live(c, dt, 0), (c.x += (at.x - c.x) * Math.min(1, dt * 7)), (c.y += (at.y - c.y) * Math.min(1, dt * 7)));
  const down = pose(me, { ...LOW, hand: [17, -30] }, 0.45);
  yield (dt) => (settle(dt), down(dt));
  // Her nose first. It's still the same hand, but one has to check.
  if (!asleep) {
    c.still = 0.2;
    let k = 0;
    yield (dt) => {
      settle(dt);
      k = Math.min(1, k + dt * 2);
      c.peer = how === "back" ? null : [Math.sin(k * Math.PI) * 3, 0, 1];
      return k >= 1;
    };
    c.peer = null;
  }
  // Where the hand goes, once per stroke: along the head, the back or the side.
  const path = {
    chin: (u, n) => [14 + Math.sin(n * 20) * 1.4, -27 + Math.cos(n * 20) * 1.2],
    back: (u) => [11 + u * 8, -31 + Math.sin(u * 3.1) * -2 + u],
    belly: (u, n) => [17 + Math.sin(n * 9) * 2, -26 + Math.cos(n * 13)],
    side: (u) => [15 + u * 5, -25 - Math.sin(u * 3.1) * 2],
    knee: (u) => [9 + u * 6, -39 + u * 4],
    asleep: (u) => [13 + u * 6, -28 - Math.sin(u * 3.1)],
  }[how];
  const say = own || line(how);
  const strokes = most || (how === "belly" ? 3 : 4);
  if (how === "knee") Object.assign(c, { x: me.x + way * 24 });
  let [n, told, was] = [0, false, -1];
  yield (dt) => {
    n += dt * (how === "asleep" ? 0.75 : 0.95);
    if (how !== "knee") settle(dt);
    else live(c, dt, 0);
    const i = Math.floor(n);
    const u = n - i;
    // Down along her, and back through the air.
    const [x, y] = path(u < 0.62 ? ease(u / 0.62) : 1 - ease((u - 0.62) / 0.38), n);
    Object.assign(me.act, { hand: [x, y - (u > 0.62 && how !== "chin" && how !== "belly" ? Math.sin(((u - 0.62) / 0.38) * Math.PI) * 5 : 0)], squash: 1 + Math.sin(u * 6.28) * 0.6 });
    const firm = u < 0.62 ? Math.sin((u / 0.62) * Math.PI) : 0;
    if (how === "chin") (c.sit = 1), (c.pose = { py: -Math.round(1 + firm), px: 1, blink: true, look: false });
    if (how === "back") (c.sit = 0), (c.pose = { raise: Math.round(firm * 7) / 2, tail: 1, blink: firm > 0.3, arch: Math.round(firm * 2) / 8, look: false });
    if (how === "side") c.pose = { lie: "flop", beat: Math.floor(n * 1.6) % 2, blink: n > 1 };
    if (how === "knee") (c.sit = 0), (c.pose = { lie: "tall", beat: Math.floor(n * 3) % 2, blink: firm > 0.4 });
    if (how === "belly") c.pose = n < 0.35 ? { lie: "flop", beat: 0 } : n < 2.1 ? { lie: "belly", beat: Math.floor(n * 7) % 4, blink: true } : { lie: "kick", beat: Math.floor(n * 11) % 2 };
    if (how === "asleep") (c.still = Math.max(c.still, 40)), (c.pose = { ear: u > 0.3 && u < 0.42, breath: Math.round((Math.sin(n * 2) + 1) / 2) });
    if (i !== was) {
      was = i;
      if (how === "belly" && i === 2) t.on.sound("cloth");
    }
    if (n > 1.4 && !told) (told = true), t.think(say);
    return n >= strokes;
  };
  c.pose = null;
  if (how === "belly") deed(c, "shake");
  else if (how === "back") deed(c, "circle");
  else if (how === "chin") deed(c, "yawn");
  else if (how === "side") (c.still = 15), deed(c, "flop");
  else if (how === "knee") (c.still = 0.4), deed(c, "butt");
  const up = pose(me, { ...REST, walk: true }, 0.35);
  yield (dt) => (live(c, dt, 0), up(dt));
  free(me);
  Object.assign(c, { quiet: false, peer: null });
}

// ------------------------------------------------------ what she does by herself
// An evening has places in it, and each one is for something else.
const SPOTS = [
  [296, 238, ["roll", "claw", "flop", "chase"]], [312, 316, ["circle", "knead", "yawn"]], [286, 132, ["sniff", "bat"]],
  [214, 318, ["sniff", "scratch"]], [400, 158, ["stretch", "flop"]], [352, 268, ["yawn", "slow"]], [262, 226, ["claw", "chase", "roll"]], [120, 156, ["sniff", "stretch"]],
];
export function wander(t, c, dt) {
  const near = Math.hypot(t.me.x - c.x, t.me.y - c.y);
  // Up at him when he's close, and then she stays where she is.
  c.peer = near < 62 && !c.v && !c.deed && c.curl < 0.1 ? [(t.me.x - c.x) * c.dir > 6 ? 1 : 0, -1] : null;
  if (c.plan) {
    const { to } = c.plan;
    if (near < 30 && c.v < 40) c.plan = c.way = null;
    else {
      live(c, dt, c.plan.pace);
      if (t.walk(c, to, dt, Math.max(16, c.v))) {
        deed(c, c.plan.act);
        Object.assign(c, { v: 0, still: 0.4, plan: null, next: 9 + Math.random() * 13 });
      }
      if (c.face === "left") c.dir = -1;
      if (c.face === "right") c.dir = 1;
      return true;
    }
  }
  live(c, dt, 0);
  if (t.reduced || c.deed || near < 60) return false;
  if ((c.next = (c.next ?? 8) - dt) > 0) return false;
  const list = SPOTS.filter(([x, y]) => Math.hypot(x - c.x, y - c.y) > 40 && stands(t, x, y));
  if (!list.length) return false;
  const [x, y, acts] = list[Math.floor(Math.random() * list.length)];
  c.plan = { to: t.free(x, y), act: acts[Math.floor(Math.random() * acts.length)], pace: Math.random() < 0.2 ? 132 : 52 };
  c.still = 0;
  return true;
}
export { clamp, deed, ease, kitten, live, mix, LINE, spell };
