// Guts teaches him to stand. Three places on the pavement, three ways to be
// knocked over, and a very large man who gets up one piece at a time.
import { FEET } from "../guests.js";

const legs = (sink, front, back) => ({ sink, front, back });
const hold = (p, act) => (p.act = act);
// From one stance to the next, at the speed of somebody that size.
const into = (p, to, sec) => {
  const from = { ...p.act.legs, lean: p.act.lean || 0 };
  let k = 0;
  return (dt) => {
    k = Math.min(1, k + dt / sec);
    const e = k * k * (3 - 2 * k);
    const mix = (id) => (from[id] || 0) + ((to[id] || 0) - (from[id] || 0)) * e;
    Object.assign(p.act, { legs: legs(mix("sink"), mix("front"), mix("back")), lean: mix("lean") });
    return k >= 1;
  };
};
const UP = { sink: 0, front: 3, back: -3, lean: 0 };
const SHOWN = [
  { sink: 7, front: 10, back: -10, lean: 1 },
  { sink: 8, front: 14, back: -14, lean: 4 },
  { sink: 9, front: 13, back: -17, lean: 7 },
];

// He gets up: knee, hand, back, sword, and then the rest of him arrives.
function* rises(t, him) {
  t.on.sound("cloth");
  him.sit = null;
  hold(him, { kind: "stance", legs: legs(12, 11, -9), lean: 7, blade: { ...plant } });
  yield 0.5;
  yield into(him, { sink: 8, front: 11, back: -9, lean: 9 }, 0.7);
  t.on.sound("land");
  t.quake(2);
  yield 0.2;
  yield into(him, UP, 0.9);
  him.act.blade = { ...rest };
  t.on.sound("clang");
  yield 0.5;
}
// The point on the ground, or the whole thing over the shoulder.
const plant = { hand: [15, -30], angle: 1.5, long: 44 };
const rest = { hand: [6, -32], angle: -2.55, long: 50 };
const level = { hand: [13, -30], angle: 0, long: 50 };

const SAID = [
  [["Knees. They bend.", "calm"], ["No. ... Now it is.", "calm"]],
  [["Now the wind.", "calm"], ["You didn’t move.", "calm"]],
  [["One finger.", "calm"], ["You’re still up.", "surprised"]],
];

export function* lesson(t, i) {
  const { me } = t;
  const seated = t.people().find((p) => p.id === "guts");
  if (!seated) return;
  const him = t.actor("guts", seated.x, seated.y, { sit: seated.sit });
  yield t.goes(me, ...FEET[i], 74);
  him.face = "left";
  me.face = "right";
  yield* rises(t, him);
  for (let n = i; n < FEET.length; n++) {
    const [x, y] = FEET[n];
    if (n > i) {
      // He only points. The big one steps round him.
      him.act = me.act = null;
      yield t.says(him, ["", "There.", "And there."][n], "calm");
      yield t.goes(me, x, y, 66);
    }
    him.act = null;
    yield t.goes(him, x + 52, y + 1, 58);
    him.face = "left";
    me.face = "right";
    hold(him, { kind: "stance", legs: legs(0, 3, -3), lean: 0, blade: { ...rest } });
    yield 0.3;
    yield t.says(him, ...SAID[n][0]);
    // One foot. The other foot. Then all that weight goes down between them.
    yield into(him, { ...UP, front: SHOWN[n].front }, 0.35);
    t.on.sound("land");
    t.quake(2);
    yield into(him, { ...UP, front: SHOWN[n].front, back: SHOWN[n].back }, 0.4);
    t.on.sound("land");
    t.quake(3);
    yield into(him, SHOWN[n], 0.6);
    if (n === 0) {
      him.act.blade = { ...level };
      t.on.sound("whoosh");
      yield 1.1;
      him.act.blade = { ...rest };
    }
    if (n === 2) him.act.blade = null;
    yield 0.3;
    hold(me, { kind: "stance", legs: legs(0, 3, -3), lean: 0 });
    yield t.says(me, ["Like that? With the sword?", "It’s a bit breezy.", "One finger. Fine. I’ve had worse meetings."][n]);
    if (n === 0) yield t.says(him, "Without.", "calm");
    yield into(me, { ...UP, front: SHOWN[n].front * 0.8, back: SHOWN[n].back * 0.8 }, 0.4);
    t.drill = { i: n, him, done: false };
    t.on.arrive("stance");
    yield 0.2;
    yield () => !t.held;
    const { done } = t.drill;
    t.drill = null;
    if (!done) {
      him.act = me.act = null;
      yield t.says(him, "Tomorrow, then.", "calm");
      break;
    }
    yield 0.3;
    yield t.says(him, ...SAID[n][1]);
    if (n === 2) yield t.says(me, "... I’m still up.");
    t.on.flag(`gl-${n + 1}`);
    yield into(me, UP, 0.5);
  }
  him.act = me.act = null;
  t.stage = t.stage.filter((p) => p !== him);
}
