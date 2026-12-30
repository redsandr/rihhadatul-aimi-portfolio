// The first night without Ciri. Nobody says a word in it: he puts her sword by
// the door, he switches the lamp off, he sleeps. And because the other seven
// end the same way, lying down and getting up again are in here as well.
import { alone, nightOf, tired, wakes } from "../../malam.js";
import { image, parcels } from "../../bag.js";
import { atBed } from "../bed.js";
import { gives } from "../duet.js";
import { lies, rises } from "../kamis/gerak.js";
import { live } from "../kitten.js";
import { lets, mine } from "../lyusha.js";
import { HELD, free, pose } from "../selasa/gerak.js";
import { sprite } from "../brush.js";


const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const quiet = (t) => t.mode === "play" && alone(t);
// Who is still there that night: somebody with a grill, and somebody asleep.
export const away = (t, id) => quiet(t) && id !== "cook" && id !== "theresa" && id !== "cat";
// Everybody else's door is only a door.
const DOORS = new Set(["lane", "warung", "archive", "flat", "hill"]);
export function shut(t, to) {
  if (!quiet(t) || !DOORS.has(to)) return false;
  t.on.sound("handle");
  return true;
}

// ------------------------------------------------------------------ her sword

// In both hands, all the way home, until it stands where he will see it.
export const holdsSword = (t) => quiet(t) && !on(t, "kn-sword");
export const steel = sprite(46, 14, (b) => {
  b.r(14, 5, 31, 4, "#2a2a3c").r(15, 6, 29, 2, "#c9d6e2").r(15, 6, 29, 1, "#ffffff").r(12, 1, 3, 12, "#8b91a0").r(12, 1, 1, 12, "#e9e6ee").r(3, 5, 9, 4, "#49332f").r(0, 5, 3, 4, "#8b91a0");
});
const SPOT = { x: 292, y: 318 };
export const swordHere = (t) => on(t, "r6") && !(quiet(t) && !on(t, "kn-sword"));
function* puts(t) {
  const { me } = t;
  yield t.goes(me, SPOT.x - 20, SPOT.y - 2, 70);
  me.face = "right";
  yield pose(me, { ...HELD, hand: [13, -24], lean: 5 }, 0.5);
  t.on.flag("kn-sword");
  t.on.sound("blade");
  yield 0.5;
  free(me);
  // One step back, to see whether it stands.
  yield t.goes(me, SPOT.x - 44, SPOT.y - 6, 34);
  me.face = "right";
  yield 1.8;
}

// ------------------------------------------------------------- the street, once
export const lonely = (t, id) => (quiet(t) && id === "cook" && t.sceneId === "street" ? nods : null);
function* nods(t) {
  const { me } = t;
  const was = t.people().find((p) => p.id === "cook");
  const cook = t.actor("cook", was.x, was.y, { mood: "sad", face: t.toward(was) });
  me.face = t.toward(me, cook);
  const nod = function* () {
    yield pose(cook, { lean: 6, squash: 2, walk: true }, 0.35);
    yield 0.3;
    yield pose(cook, { lean: 0, squash: 0, walk: true }, 0.45);
  };
  yield 0.6;
  yield* nod();
  if (!on(t, "kn-food")) {
    yield 0.5;
    // He knows the order. He doesn't have to be told.
    cook.face = "down";
    yield pose(cook, { ...HELD, hand: [7, -24] }, 0.35);
    t.on.sound("bag");
    yield 1.1;
    free(cook);
    yield* gives(t, cook, me, image({ id: "wrapped", art: "sate" }));
    t.on.flag("kn-food");
    t.on.flag(`zul-w${parcels(t.flags) + 1}`);
    yield* nod();
  }
  free(cook);
  yield 0.4;
  t.hand("cook", cook.x, cook.y);
}

// ----------------------------------------------------------- the cat, at the door
const MAT = { x: 272, y: 312 };
export function vigil(t, c, dt) {
  c.facing = null;
  if (!quiet(t) || t.sceneId !== "home" || t.loose === c) return false;
  const there = far(c, MAT) < 3;
  live(c, dt, there ? 0 : 74);
  if (!there) {
    t.walk(c, MAT, dt, Math.max(20, c.v));
    if (c.face === "left") c.dir = -1;
    if (c.face === "right") c.dir = 1;
  } else {
    // She has her back to the room. She doesn't lie down.
    Object.assign(c, { moving: false, way: null, facing: "down", still: Math.min(c.still, 2) });
  }
  return true;
}

// ----------------------------------------------------------------- lying down
const WAKING = {
  3: "I dreamt somebody was moving a chair. ... It’s only the cook, putting his out.",
  4: "My shoes are still wet. It’s salt, when it dries. It’s left a line.",
  5: "There’s flour in the bed. How is there flour in the bed?",
  6: "It’s bright in here. I never noticed how many lamps I’ve got.",
  7: "My feet are still counting. One, two, three. One, two, three.",
  8: "I can smell the sea. ... It’s the jacket.",
};
const dims = (t, to, sec) => (dt) => {
  if (t.reduced) return (t.dim = to), true;
  t.dim = Math.max(0, Math.min(1, (t.dim || 0) + (Math.sign(to - (t.dim || 0)) * dt) / sec));
  return Math.abs(t.dim - to) < 0.02;
};
export function* sleeps(t) {
  const first = quiet(t);
  const n = first ? 2 : nightOf(t.flags);
  yield* nightIn(t, first);
  t.on.flag(wakes(n));
  yield 0.3;
  if (WAKING[n]) yield t.says(t.me, WAKING[n]);
}
// Down, dark, and up again.
export function* nightIn(t, first = false) {
  const s = t.scene.state;
  const c = on(t, "s-cat") ? mine(t) : null;
  // The first night she stays where she is.
  const bed = yield* lies(t, s, { alone: first || !c });
  yield first ? 3.2 : 1.4;
  bed.shut = true;
  yield 1.6;
  yield dims(t, 1, 1.8);
  t.naps = {};
  yield 1.4;
  yield dims(t, 0, 2);
  yield 0.8;
  bed.shut = false;
  yield 0.5;
  bed.shut = true;
  yield 0.3;
  bed.shut = false;
  yield 1;
  yield* rises(t, s, bed, { alone: first || !c });
  if (c) lets(t);
}
const late = (t) => !Number(t.vars.fri) && !t.company() && !t.trip && !t.night;

export function sepi({ home, mill }) {
  home.props.push(
    {
      id: "kn-sword", x: SPOT.x - 6, y: SPOT.y - 6, reach: 40, first: true, mark: [SPOT.x, 268], verb: "Put the sword down",
      gone: (s, t) => !holdsSword(t),
      act: (s, t) => (t.direct(puts), [null, null]),
    },
    atBed({
      id: "eve", first: true, verb: (s, t) => (quiet(t) && !s.off ? "Switch the lamp off" : quiet(t) ? "Lie down" : "Go to sleep"),
      gone: (s, t) => !late(t) || !(quiet(t) ? on(t, "kn-sword") : tired(t.flags)),
      act: (s, t) => {
        if (quiet(t) && !s.off) {
          s.off = true;
          t.after(0.1, () => t.relabel());
          return ["switch", null];
        }
        t.direct(sleeps);
        return [null, null];
      },
    }),
  );
  // Theresa, that night: she sat up for somebody, and she fell asleep doing it.
  mill.people.unshift({ id: "theresa", x: 572, y: 275, sit: "left", face: "left", asleep: true, mute: true, when: quiet });
  mill.items.push({ img: (s, time, t) => (quiet(t) ? lamp[on(t, "kn-mill") ? 2 : t.reduced ? 0 : Math.floor(time * 5) % 2] : null), x: 534, y: 270, above: 16 });
  mill.props.push({
    id: "kn-mill", x: 520, y: 290, reach: 40, first: true, mark: [534, 222], verb: "Turn the lamp down",
    gone: (s, t) => !quiet(t) || on(t, "kn-mill"),
    act: (s, t) => (t.on.flag("kn-mill"), ["click", null]),
  });
}
const lamp = [0, 1, 2].map((n) =>
  sprite(12, 20, (b) => {
    b.r(2, 15, 8, 4, "#1d1724").r(3, 15, 6, 3, "#8b6a4a").r(3, 15, 6, 1, "#c9a46a").r(3, 3, 6, 12, "#1d1724").r(4, 4, 4, 10, n === 2 ? "#6b5a4a" : "#d9b878").r(4, 1, 4, 2, "#1d1724");
    if (n === 2) b.r(5, 12, 2, 2, "#d9862b");
    else b.r(5, 7 + n, 2, 6 - n, "#fff0c4").r(4, 9, 4, 4, "#ffcf6b").r(5, 10, 2, 3, "#fff0c4");
  }),
);

