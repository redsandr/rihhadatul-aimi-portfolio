// What there is to do at the camp. Water has to be carried and boiled before
// anybody touches her arm, and most of what is said up there is said meanwhile.
import { potEmpty, potFull, strip } from "./bawaan.js";
import { gives } from "./duet.js";
import { free, LOW, pose, steam } from "./selasa/gerak.js";

const on = (t, f) => t.flags.has(f);
const between = (t, a, z) => on(t, a) && !on(t, z);
const CAMP = { x: 664, y: 214 };
const POND = { x: 252, y: 541 };
const POT = { x: 744, y: 238 };
const past = (t) => ["r5", "r5-tended", "r6-on", "wt-1"].some((f) => on(t, f));
// From when the nurse asks for water until it has boiled.
export const fetching = (t) => between(t, "r5-tend", "r5-water") && !past(t);

// ------------------------------------------------------------------ the water
function* fills(t) {
  const { me } = t;
  yield t.goes(me, POND.x, POND.y, 66);
  me.face = "left";
  yield pose(me, { ...LOW, img: potEmpty }, 0.6);
  yield pose(me, { ...LOW, hand: [20, -10], lean: 14, img: potEmpty }, 0.5);
  t.on.sound("water");
  for (let i = 0; i < 4; i++) t.burst(me.x - 22, me.y - 4, "#8fb7d8");
  yield 1.6;
  yield t.says(me, "My hands are shaking. I hadn’t noticed.");
  yield 1.2;
  yield pose(me, { ...LOW, img: potFull }, 0.6);
  yield pose(me, { hand: [8, -24], lean: 0, squash: 0, legs: { sink: 0, front: 4, back: -4 }, img: potFull, walk: true }, 0.5);
  t.on.flag("kem-fill");
  free(me);
}
function* boils(t) {
  const { me } = t;
  const s = t.scene.state;
  const nurse = t.actor("nurse");
  const comes = t.goes(nurse, 584, 252, 60);
  const her = t.people().find((p) => p.id === "ciri");
  const go = t.goes(me, CAMP.x + 27, CAMP.y + 18, 60);
  yield (dt) => [go(dt), comes(dt)].every(Boolean);
  nurse.face = "right";
  me.face = "left";
  yield pose(me, { hand: [18, -22], lean: 5, img: potFull }, 0.5);
  s.pot = 1;
  t.on.sound("clang");
  yield pose(me, { hand: [4, -20], lean: 0, img: null, walk: true }, 0.35);
  free(me);
  t.look = { x: CAMP.x, y: t.h * t.css < 460 ? CAMP.y + 34 : CAMP.y + 6 };
  yield 0.7;
  yield t.says(nurse, "How long has she been on your street?", "curious");
  yield t.says(me, "Since tonight.");
  yield t.says(nurse, "Hm. It’s been a long one.", "tired");
  yield 1.6;
  yield t.says(me, "Is she going to be all right?");
  yield t.says(nurse, "Two ribs, I think, and one arm. She’s young and she’s cross. That helps.", "calm");
  if (her) yield t.says(her, "I can HEAR you.", "tired");
  yield t.says(nurse, "See?", "laughing");
  s.pot = 2;
  t.on.sound("sizzle");
  yield 1.6;
  yield t.says(nurse, "That’s boiling. Take it off, and let it stand a minute.", "calm");
  yield pose(me, { hand: [18, -22], lean: 5 }, 0.4);
  s.pot = 0;
  yield pose(me, { hand: [10, -20], lean: 1, img: potFull, walk: true }, 0.4);
  yield 0.5;
  free(me);
  t.on.flag("r5-water");
  t.hand("nurse", nurse.x, nurse.y);
}

// ------------------------------------------------------------ the way back in
// She has a ward to get back to. She doesn't go before she has seen to him too.
export const leavesPlaster = (t) => on(t, "r5") && !["r5-plaster", "wt-1", "r6-on"].some((f) => on(t, f)) && !t.scene.state.fight && Math.hypot(t.me.x - CAMP.x, t.me.y - CAMP.y) < 150;
export function* plaster(t) {
  const { me } = t;
  const nurse = t.actor("nurse", undefined, undefined, {});
  yield 0.4;
  yield t.says(nurse, "And one for you. Put it in your pocket.", "calm");
  yield* gives(t, nurse, me, strip);
  t.give("plaster");
  yield t.says(me, "I’m not hurt.");
  yield t.says(nurse, "Not yet. If you are, that goes on FIRST. Then you carry on.", "worried");
  yield t.says(me, "Will you find your way back?");
  yield t.says(nurse, "It’s one path. I’ve got longer corridors.", "laughing");
  // Somebody small has been looking, and not only in his television.
  if (!on(t, "in-ward")) {
    yield t.says(nurse, "There’s a notice up by our lift. “LOST. One cat. Very polite.” In crayon.", "curious");
    yield t.says(nurse, "We haven’t got a children’s ward.", "calm");
  }
  t.on.flag("r5-plaster");
  // Down the path and out, while he has the evening back.
  t.hand("nurse", 430, 690);
}

// --------------------------------------------------------------- the blanket
function* covers(t) {
  const { me } = t;
  const her = t.people().find((p) => p.id === "ciri");
  yield t.goes(me, her.x + 2, her.y + 15, 54);
  me.face = "left";
  yield pose(me, { ...LOW, hand: [10, -16], other: [16, -18] }, 0.6);
  yield 0.3;
  t.on.sound("cloth");
  yield pose(me, { ...LOW, hand: [22, -22], other: [16, -22], lean: 12 }, 0.7);
  t.on.flag("wt-3");
  yield 0.5;
  yield t.says(her, "... up. Again. Up.", "tired");
  yield pose(me, { hand: [-1, -20], other: null, lean: 0, squash: 0, legs: { sink: 0, front: 4, back: -4 }, walk: true }, 0.6);
  free(me);
  yield t.says(me, "She’s working. Even now she’s working.");
}

export function camping({ forest }) {
  const step = (id, x, y, mark, verb, gone, play, more) => ({
    id, x, y, mark, verb, gone: (s, t) => gone(t, s), reach: 36, first: true,
    act: (s, t) => {
      t.direct(play);
      return ["step", ""];
    },
    ...more,
  });
  forest.props.push(
    step("pot", POT.x, POT.y + 6, [POT.x, POT.y - 26], "Pick up the pot", (t) => !fetching(t) || on(t, "kem-pot"), null, {
      act: (s, t) => {
        t.on.flag("kem-pot");
        return ["clang", "The pond’s back down the path, past the oak."];
      },
    }),
    step("pond", POND.x + 4, POND.y, [POND.x - 40, POND.y - 30], "Fill the pot", (t) => !fetching(t) || !on(t, "kem-pot") || on(t, "kem-fill"), fills),
    step("boil", CAMP.x + 24, CAMP.y + 22, [CAMP.x, CAMP.y - 34], "Hang the pot over the fire", (t) => !fetching(t) || !on(t, "kem-fill"), boils),
    step("cover", 612, 278, [612, 236], "Pull the blanket up", (t, s) => !between(t, "wt-1", "wt-3") || on(t, "r6-on") || !s.cold || Boolean(t.me.sit), covers),
  );
  forest.people.push({ id: "nurse", x: 584, y: 252, face: "right", reach: 34, when: fetching });
  const { actors } = forest;
  forest.actors = function (s, time, t) {
    const list = actors.call(this, s, time, t);
    if (fetching(t) && !on(t, "kem-pot")) list.push({ img: potEmpty, x: POT.x, y: POT.y, z: POT.y, shade: 14 });
    if (s.pot)
      list.push({
        z: CAMP.y + 7,
        draw(g, ox, oy) {
          const [x, y] = [CAMP.x - ox, CAMP.y - oy];
          // Two sticks and one across, and the pot hanging from the middle.
          for (const [c, o] of [["#1d1724", 1], ["#6b4a2c", 0]]) {
            g.fillStyle = c;
            for (const d of [-17, 17]) g.fillRect(x + d - 1 - o, y - 32 - o, 2 + o * 2, 38 + o);
            g.fillRect(x - 20 - o, y - 32 - o, 40 + o * 2, 2 + o * 2);
          }
          g.drawImage(potFull, Math.round(x - potFull.width / 2), y - 30);
          steam(g, x, y - 22, time, s.pot > 1 ? 5 : 2, s.pot > 1 ? 22 : 12);
        },
      });
    return list;
  };
  const { begin } = forest;
  forest.begin = function (t, s) {
    Object.assign(s, { pot: 0, cold: false });
    return begin.call(this, t, s);
  };
}
