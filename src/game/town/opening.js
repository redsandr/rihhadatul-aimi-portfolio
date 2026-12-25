// The played half of the prologue: a plate, a door, a street full of faces,
// and a cat beside a mailbox.
import { friends } from "../bonds.js";
import { asked } from "../prologue.js";
import { PAWS, kitten, kittenFrame, live } from "./kitten.js";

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

function* supper(t) {
  const her = t.people().find((p) => p.id === "theresa");
  yield 0.6;
  yield t.goes(t.me, her.x + 6, her.y + 34, 84);
  t.me.face = "up";
  her.face = "down";
  yield 0.5;
  yield t.hears("theresa");
  yield () => !t.held;
  if (!on(t, "pro-eat")) return;
  yield 0.4;
  yield t.says(t.me, "Leave it on the table. Please. I’ll be back for it.");
  t.visit("home");
}
function* runaway(t) {
  const c = (t.loose = { ...kitten(), x: 226, y: 262, dir: 1 });
  Object.assign(t.me, { x: 176, y: 306, face: "right" });
  t.snap();
  t.on.sound("creak");
  yield 1;
  yield t.says(t.me, "Lyusha. You can’t open doors.");
  t.me.face = "right";
  c.dir = -1;
  t.on.sound("purr");
  yield 1.1;
  yield t.says(t.me, "You’ve been able to open doors this WHOLE time?");
  t.on.sound("jump");
  yield trots(t, c, { x: 256, y: 326 }, 150);
  t.loose = null;
  t.on.sound("door");
  yield 0.7;
  yield t.says(t.me, "No. No, no. You’re an inside cat. WE’RE inside CATS.");
  t.on.flag("pro-out");
}
const WINDOW = [
  "... It’s the window. The window’s got legs.",
  "Somebody LIVES there?",
  "He’s younger than his curtains.",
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
  yield t.says(t.me, "Eleven nights, and I’ve never been out while there were people. It’s fine. It’s only asking.");
  t.on.flag("pro-seen");
}
function* mailbox(t) {
  const c = t.loose;
  yield t.goes(t.me, BOX.x - 24, BOX.y + 2, 80);
  t.me.face = "right";
  yield 0.4;
  yield t.says(t.me, "There you are. Of all the places.");
  t.on.sound("purr");
  if (c) c.dir = -1;
  yield 1.2;
  t.me.face = "up";
  t.reach(470, 380, null, "touch");
  yield 0.8;
  yield t.says(t.me, "The box is warm. It’s empty, and it’s warm. Nobody has posted anything for eleven nights.");
  const him = t.speaker("fisher");
  if (him && t.onScreen(him)) {
    yield t.says(him, "That’s where he stands. The man with the hood.", "calm");
    yield t.says(t.me, "Could be anybody, Pak. It’s a popular mailbox.");
  } else yield t.says(t.me, "I should know. I’m here every night, when the street’s empty.");
  // He doesn’t take it out. He only checks that it’s still there.
  yield t.says(t.me, "It’s still in my pocket.");
  t.on.sound("chime");
  yield 1;
  yield t.says(t.me, "2:15.");
  t.on.sound("clock");
  yield 0.9;
  yield t.says(t.me, "... 2:14.");
  yield 0.5;
  yield t.says(t.me, "Well. Not tonight, then. Come on, cat. We’ve met people. You can tell everyone at home.");
  if (c) Object.assign(t.stray, { x: c.x, y: c.y, way: null, v: 0, sit: 1 });
  t.loose = null;
  t.on.flag("s-cat");
  t.on.flag("pro");
  t.dare(1);
  yield 0.6;
  t.on.arrive("sebas");
}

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
  const cat = (t) => {
    const c = t.loose;
    return c ? [{ img: kittenFrame(c, t.reduced), x: c.x, y: c.y + PAWS, z: c.y + 0.3, shade: 12 }] : [];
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
    verb: (s, t) => (asked(t.flags) ? "Crouch down next to Lyusha" : "That’s Lyusha. Go to it"),
    act: (s, t) => {
      t.direct(mailbox);
      return [null, null];
    },
  });
}
