// The played half of the prologue: a plate, a door, a street full of faces,
// and a cat beside a mailbox.
import { friends } from "../bonds.js";
import { asked } from "../prologue.js";
import { PUSHED, STOOL, TABLE, serve, swayOf } from "./setting.js";
import { HELD, all, free, pose, walks } from "./selasa/gerak.js";
import { PAWS, kitten, kittenFrame, live } from "./kitten.js";
import { lets, mine } from "./lyusha.js";

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const on = (t, f) => t.flags.has(f);
const BOX = { x: 492, y: 410 };
const toward = (p, q) =>
  Math.abs(q.x - p.x) > Math.abs(q.y - p.y) ? (q.x > p.x ? "right" : "left") : q.y > p.y ? "down" : "up";
// The cat walks to a place, with its own opinion about the speed.
const trots = (t, c, to, pace) => (dt) => {
  live(c, dt, pace);
  const there = t.walk(c, to, dt, Math.max(20, c.v));
  if (c.face === "left") c.dir = -1;
  if (c.face === "right") c.dir = 1;
  return there;
};

// The same thing she did on his television on Tuesday, with the same plate, to
// the same side. Nobody says so. She does it the first time he walks in himself.
const dishOf = (t) => t.scenes.mill.items.find((i) => i.plate);
export function* serving(t, her) {
  const dish = dishOf(t);
  Object.assign(dish, { at: TABLE.plate[0], down: -4 });
  Object.assign(her, { x: TABLE.far, y: TABLE.back, face: "left", moving: false });
  t.me.face = "right";
  yield 0.5;
  let k = 0;
  yield (dt) => {
    if (k < PUSHED && k + dt >= PUSHED) t.on.sound("slide");
    k += dt;
    const now = serve(k);
    const go = Math.abs(now.x - her.x);
    her.step = (her.step || 0) + go;
    her.moving = go > 4 * dt;
    Object.assign(her, { x: now.x, y: now.y, act: { kind: "pose", walk: true, ...now.act } });
    Object.assign(dish, { at: now.plate.x, down: now.plate.y - TABLE.y, speed: now.speed, sway: swayOf(k) });
    return now.done;
  };
  Object.assign(dish, { at: TABLE.plate[1], down: 0, speed: 0, sway: 0 });
  Object.assign(her, { x: TABLE.near, y: TABLE.back, moving: false });
  free(her);
  yield 0.3;
  her.face = "down";
}
// By now it's simply there when he comes in, on his side, and still hot.
function* supper(t) {
  dishOf(t).at = TABLE.plate[1];
  if (on(t, "pro-plate")) return;
  const her = t.people().find((p) => p.id === "theresa");
  Object.assign(her, { x: TABLE.far, y: TABLE.back, face: "left", led: true, moving: false });
  yield 0.5;
  yield all(t.goes(t.me, STOOL.x - 22, STOOL.y + 14, 84), t.goes(her, TABLE.near, TABLE.back, 40));
  t.me.face = "right";
  her.face = "down";
  yield 0.6;
  her.led = false;
  t.on.flag("pro-plate");
  yield 0.1;
  const she = t.people().find((p) => p.id === "theresa");
  yield t.says(she, "There you are. Eleven nights running. The stool’s still out.", "warm");
  // He had no idea. He'd have said two.
  yield 0.5;
  yield t.says(t.me, "... Eleven?");
}
function* seated(t) {
  const { me } = t;
  yield t.goes(me, STOOL.x, STOOL.y + 16, 70);
  t.sit(STOOL.x, STOOL.y + 1, "right");
  t.on.flag("pro-sit");
  yield 1.5;
  yield t.hears("theresa");
  yield () => !t.held;
  if (!on(t, "pro-eat")) return;
  yield 0.4;
  t.stand();
  yield t.says(me, "My cat’s in there. Leave it on the table. Please. I’ll be back for it.");
  t.visit("home");
}
export const supperSeat = {
  id: "pro-seat",
  x: 480,
  y: 292,
  reach: 34,
  first: true,
  mark: [STOOL.x, 232],
  gone: (s, t) => !on(t, "pro-plate") || on(t, "pro-eat") || on(t, "pro") || Boolean(t.me.sit),
  verb: "Sit down",
  act: (s, t) => (t.direct(seated), ["cloth", ""]),
};
function* runaway(t) {
  // She's nearly gone by the time he's back in his own room.
  const c = (t.loose = { ...kitten(), x: 254, y: 318, dir: 1, view: "down" });
  Object.assign(t.me, { x: 176, y: 306, face: "right" });
  t.snap();
  t.on.sound("creak");
  const out = trots(t, c, { x: 256, y: 328 }, 34);
  yield (dt) => out(dt);
  t.loose = null;
  t.on.sound("chime");
  yield 0.7;
  yield t.says(t.me, "Hello? ... Is somebody there?");
  yield 0.5;
  yield t.goes(t.me, 236, 300, 70);
  t.me.face = "down";
  yield t.says(t.me, "Nobody. And the door’s open.");
  // The rug, the bed, the desk. It's a small room.
  for (const way of ["up", "right", "left"]) (t.me.face = way), yield 0.5;
  yield t.says(t.me, "Lyusha?");
  yield 0.9;
  t.me.face = "down";
  yield 0.4;
  yield t.says(t.me, "No. No, no. You’re an inside cat. WE’RE inside CATS.");
  t.on.flag("pro-out");
}
const WINDOW = [
  "... It’s the window. The window’s got legs.",
  "Somebody LIVES there?",
  "He’s younger than I thought.",
  "I thought that light was on a timer.",
];
function* faces(t) {
  yield 0.5;
  const all = () => t.people().filter((p) => !p.frames && t.onScreen(p));
  for (const p of all()) Object.assign(p, { wait: 14, way: null, moving: false, face: t.toward(p) });
  t.on.sound("clang");
  const look = (dt) => {
    look.t = (look.t || 0) + dt;
    for (const p of all()) if (!p.sit) p.face = toward(p, t.me);
    return look.t > 1.8;
  };
  yield look;
  const near = all().filter((p) => friends[p.id]).sort((a, b) => far(a, t.me) - far(b, t.me)).slice(0, 3);
  for (const [i, p] of near.entries()) yield t.says(p, WINDOW[i], "surprised");
  yield t.says(t.me, "... Good evening.");
  yield t.says(t.me, "Right. Just ask somebody. It’s only asking.");
  t.on.flag("pro-seen");
}
function* mailbox(t) {
  const c = t.loose;
  yield t.goes(t.me, BOX.x - 24, BOX.y + 2, 80);
  t.me.face = "right";
  yield 0.4;
  yield t.says(t.me, "There you are. Of all the places.");
  if (c) c.dir = -1;
  yield 1.2;
  t.me.face = "up";
  t.reach(BOX.x, 380, null, "touch");
  yield 1.4;
  yield t.says(t.me, "... It’s warm.");
  const him = t.speaker("fisher");
  if (him) {
    // Wherever he's sitting, he's the one who has seen it.
    if (!t.onScreen(him)) {
      t.look = { x: (him.x + t.me.x) / 2, y: (him.y + t.me.y) / 2 };
      yield 1;
    }
    t.on.flag("pro-fisher");
    yield t.says(him, "That’s where he stands. The man with the hood.", "calm");
    t.me.face = toward(t.me, him);
    yield 1.2;
    t.look = null;
  }
  // He doesn't answer, and he doesn't say what's in the pocket. The hand goes
  // in, and that's all anybody gets until somebody starts asking.
  t.me.face = "down";
  yield pose(t.me, { ...HELD, front: [-6, -22], squash: 0.6 }, 0.5);
  yield 1.6;
  free(t.me);
  t.on.sound("chime");
  yield 1.4;
  t.on.sound("clock");
  yield 1;
  yield t.says(t.me, "Come on, Lyusha. Home.");
  if (c) Object.assign(t.stray, { x: c.x, y: c.y, way: null, v: 0, sit: 1 });
  t.loose = null;
  t.on.flag("s-cat");
  t.on.flag("pro");
  t.dare(1);
  t.set("lost", 1);
  yield 0.6;
}
// If he takes her home, she stays there. She was out for ten minutes and he
// aged a year. After that nobody wants anything from him.
function* indoors(t) {
  t.set("lost", null);
  yield 0.9;
  t.set("cat", "home");
  mine(t);
  yield* walks(t, 296, 236, 62);
  lets(t);
  yield 0.4;
  yield t.says(t.me, "There. Inside cat.");
  // The calendar's behind him, and it hasn't changed its mind.
  t.me.face = "up";
  yield 1.4;
  t.me.face = "down";
  yield t.says(t.me, "I’ll work out what day it is tomorrow.");
}

const TRUTH = {
  courier: (name) => `That’s ${name}. ... It’s a parcel. He’s running with somebody else’s parcel.`,
  nenek: (name) => `So that’s ${name}. ... It was wool, in that bag. It was only ever wool.`,
  guard: (name) => `And that’s ${name}. He’s got his torch on. Under a street lamp.`,
};

// The first night goes one way: her table, his own front door, the street, and
// then the cat. Everything later on takes it for granted that it went like that.
const NEXT = [
  ["pro-eat", ["home", "gallery", "bathroom", "inside", "mill"], "Not yet. I told Theresa I’d look in. It’s only through the television."],
  ["pro-out", ["home", "mill"], "Somebody just opened my front door."],
  ["pro-seen", ["home", "street"], "The cat’s out there. On her own."],
  ["pro", ["street", "warung", "archive"], "Not without Lyusha."],
];
export const kept = (t, to) => {
  if (!on(t, "pro-on") || on(t, "pro") || t.mode !== "play") return null;
  const [, rooms, why] = NEXT.find(([f]) => !on(t, f));
  return rooms.includes(to) ? null : why;
};
// Where somebody who comes back to it halfway should wake up.
export const wakes = (t) => (on(t, "pro-out") ? "street" : "home");

export function open(scenes) {
  const { home, street, mill } = scenes;
  const also = (scene, when, play) => {
    const { begin } = scene;
    scene.begin = function (t, s) {
      if (on(t, "pro-on") && !on(t, "pro") && when(t)) return t.direct(play);
      return begin?.call(scene, t, s);
    };
  };
  also(mill, (t) => !on(t, "pro-eat"), supper);
  also(home, (t) => on(t, "pro-eat") && !on(t, "pro-out"), runaway);
  also(street, (t) => on(t, "pro-out") && !on(t, "pro-seen"), faces);
  const { begin: comes } = home;
  home.begin = function (t, s) {
    if (t.vars.lost && on(t, "pro") && !t.trip) return t.catHome ? void t.set("lost", null) : t.direct(indoors);
    return comes?.call(home, t, s);
  };
  // He answers first. Then the spoon, while they go on talking.
  const { actors: yard } = mill;
  mill.actors = (s, time, t) => {
    if (t.me.sit && on(t, "pro-spoon") && !on(t, "pro") && !t.me.eat) Object.assign(t.me, { eat: "lentils", eaten: 0, bite: 1.1 });
    return yard?.call(mill, s, time, t) || [];
  };
  const cat = (t) => {
    const c = t.loose;
    // Once she belongs to the evening, the town draws her itself.
    return c && c !== t.stray ? [{ img: kittenFrame(c, t.reduced), x: c.x, y: c.y + PAWS, z: c.y + 0.3, shade: 12 }] : [];
  };
  for (const scene of [home, street]) {
    const { actors } = scene;
    scene.actors = (s, time, t) => [...(actors?.call(scene, s, time, t) || []), ...cat(t)];
  }
  // At home it’s the usual cat, until it’s out.
  const own = home.people.find((p) => p.id === "cat");
  own.when = (t) => !(on(t, "pro-eat") && !on(t, "pro"));
  const { tick } = street;
  street.tick = function (t, s, dt) {
    tick?.call(street, t, s, dt);
    // On Tuesday he gave three of them a name, from behind his curtain.
    if (on(t, "pro-seen") && !on(t, "pro") && !t.cut && !t.held) {
      const { names = {}, met = [] } = t.vars.tue || {};
      const p = t.people().find((q) => TRUTH[q.id] && names[q.id] && !met.includes(q.id) && far(q, t.me) < 74);
      if (p) {
        t.set("tue", { ...t.vars.tue, met: [...met, p.id] });
        t.think(names[p.id] === "Nobody" ? "I’ve seen that shape from my window. I called it “Nobody”. ... That’s very much somebody." : TRUTH[p.id](names[p.id]));
      }
    }
    if (on(t, "pro-seen") && !on(t, "pro")) {
      t.loose ||= { ...kitten(), ...BOX, dir: -1, still: 4 };
      if (!t.cut) live(t.loose, dt, 0);
    }
  };
  (street.props ||= []).push({
    id: "pro-cat",
    ...BOX,
    reach: 40,
    first: true,
    mark: [BOX.x, BOX.y - 30],
    gone: (s, t) => !on(t, "pro-seen") || on(t, "pro"),
    verb: (s, t) => (asked(t.flags) ? "Crouch down next to Lyusha" : "That’s Lyusha. Go to her"),
    act: (s, t) => {
      t.direct(mailbox);
      return [null, null];
    },
  });
}
