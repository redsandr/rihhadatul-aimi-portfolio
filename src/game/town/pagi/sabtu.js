// Saturday. If he has answered, there’s a chair with his name on it at the other
// end of a train. The game doesn’t go there. It only sees him leave, and it sees
// what the cat makes of his sleeve.
import { deed } from "../kitten.js";
import { lets, mine } from "../lyusha.js";
import { on, partOf } from "../way.js";

const slept = (t) => Number(t.vars.slept) || 0;
// Written before he slept on it: that’s tomorrow. Later than that, he has
// missed one, and there’s another after a few days.
const since = (t) => slept(t) - (Number(t.vars.wrote) || 0);
export const saturday = (t) => partOf(t) === 7 && on(t, "wrote") && !on(t, "sat-out") && !t.night && since(t) >= (Number(t.vars.wrote) ? 3 : 1);

const dims = (t, to, sec) => (dt) => {
  if (t.reduced) return (t.dim = to), true;
  t.dim = Math.max(0, Math.min(1, (t.dim || 0) + (Math.sign(to - (t.dim || 0)) * dt) / sec));
  return Math.abs(t.dim - to) < 0.02;
};
const DOOR = { x: 256, y: 318 };
function* goes(t) {
  const { me } = t;
  t.on.sound("cloth");
  yield 1;
  yield t.says(me, "Keys. Phone. ... Phone. It’s in my pocket. The right way up.");
  yield t.goes(me, DOOR.x, DOOR.y, 60);
  me.face = "down";
  yield 1.2;
  t.on.sound("door");
  yield dims(t, 1, 1.6);
  me.vanish = true;
  t.clock = 23.1;
  t.scene.state.day = 0;
  t.settled = false;
  yield 2.6;
  t.on.sound("bus-less");
  yield 2.2;
  t.on.sound("door");
  me.vanish = false;
  Object.assign(me, { x: DOOR.x, y: DOOR.y, face: "up" });
  yield dims(t, 0, 2);
  yield 0.8;
  yield t.goes(me, 236, 300, 40);
  const c = on(t, "s-cat") && !t.catHome ? mine(t) : null;
  if (c) {
    yield (dt) => t.walk(c, { x: me.x + 22, y: me.y + 2 }, dt, 70);
    Object.assign(c, { dir: -1, moving: false, face: "left" });
    me.face = "right";
    // The sleeve, and then the sleeve again. She doesn’t hurry.
    for (let i = 0; i < 3; i++) {
      deed(c, "sniff");
      yield 2.7;
    }
    yield 1.4;
    lets(t);
  } else yield 3;
  me.face = "left";
  t.on.sound("cloth");
  yield 1.6;
  t.on.flag("sat-out");
  // Nothing gets said about it for a while.
  t.lull = 90;
  me.face = "down";
}
export function sabtu({ home }) {
  home.props.push({
    id: "saturday", x: 212, y: 322, reach: 28, first: true, quiet: true, verb: "Take the coat",
    gone: (s, t) => !saturday(t),
    act: (s, t) => (t.direct(goes), [null, null]),
  });
  const { tick } = home;
  home.tick = function (t, s, dt) {
    tick?.call(home, t, s, dt);
    if (partOf(t) !== 7 || t.held || t.cut || t.pending || t.night || t.me.sit || t.bubbles.length || t.musing.length) return;
    if (saturday(t) && !on(t, "sat-day")) {
      t.on.flag("sat-day");
      return t.think("It’s Saturday.");
    }
    // It doesn’t go away. But a few days later there is this.
    if (slept(t) > 3 && !on(t, "cushion")) {
      t.on.flag("cushion");
      t.think("I put the second cushion out again. Nobody’s coming. It only looked wrong without it.");
    }
  };
}
