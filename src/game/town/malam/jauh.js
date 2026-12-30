// The seventh night: a row of people on the sea wall, and none of them live
// here. He has a borrowed rod and one question. Every time the float goes under
// somebody stops talking, and he is the only one nobody asks.
import { isMet } from "../../bonds.js";
import { nightOf, open } from "../../malam.js";
import { sprite } from "../brush.js";
import { gives } from "../duet.js";
import { HELD, free, pose } from "../selasa/gerak.js";
import { talks } from "./pintu.js";

const on = (t, f) => t.flags.has(f);
const WALL = 430;
const MINE = 418;
// Whoever he has got to know, in the order they sat down.
const ROW = [
  ["sebastian", 466, () => true],
  ["guts", 502, (t) => on(t, "guts-fed")],
  ["tenma", 534, (t) => on(t, "tenma-met")],
  ["fran", 558, (t) => on(t, "fr")],
  ["andrew", 588, (t) => on(t, "case-flat")],
  ["ashley", 610, (t) => on(t, "case-flat")],
  ["cahara", 640, (t) => isMet("cahara", t.flags)],
];
// True before he has pressed Go on as well: they’ve been sitting here a while.
const out = (t) => !Number(t.vars.fri) && !on(t, "fh") && nightOf(t.flags) === 7 && open(7, t.flags);
const sits = (t, id) => out(t) && ROW.some(([who, , met]) => who === id && met(t));
// They can't be sitting here and standing in the archive.
export const awake = (t, id) => t.sceneId !== "street" && sits(t, id);

export const rod = sprite(8, 46, (b) => b.line(2, 45, 6, 0, "#1d1724", 3).line(2, 45, 6, 0, "#8a5f3a", 1).r(1, 34, 4, 5, "#1d1724").r(2, 35, 2, 3, "#8b91a0"));
// Over the wall and into the water, with the float up, and with it gone.
const cast = [0, 1].map((under) =>
  sprite(32, 78, (b) => {
    b.line(3, 36, 21, 3, "#1d1724", 3).line(3, 36, 21, 3, "#b07a48", 1);
    b.line(21, 3, under ? 21 : 23, 66, "#aeb9cc", 1);
    if (under) b.r(17, 69, 9, 1, "#9fb2d4").r(13, 72, 17, 1, "#6d80a8");
    else b.r(21, 65, 4, 4, "#e8543f").r(21, 69, 4, 2, "#f2eee2").r(17, 73, 12, 1, "#6d80a8");
  }));
const fish = sprite(15, 9, (b) => b.r(2, 1, 9, 7, "#1d1724").r(10, 0, 5, 9, "#1d1724").r(3, 2, 8, 5, "#8fa4b8").r(3, 2, 8, 1, "#c9d8e4").r(3, 6, 7, 1, "#5f738c").r(11, 1, 3, 2, "#6f869e").r(11, 6, 3, 2, "#6f869e").r(4, 3, 1, 1, "#1d1724"));
const weed = sprite(13, 12, (b) => b.r(2, 0, 3, 10, "#24462f").r(6, 1, 3, 11, "#2f5c3c").r(9, 0, 3, 8, "#24462f").r(3, 1, 1, 8, "#4d8557").r(7, 2, 1, 9, "#4d8557"));

// ---------------------------------------------------------------- the rod
function* lends(t) {
  const { me } = t;
  const p = t.actor("fisher", 308, 413, { face: "right" });
  yield t.goes(me, 334, 416, 70);
  me.face = "left";
  yield* talks(t, p, `[calm] Hm. You as well.
    > What are they all doing?
    [calm] Sitting. They came one at a time. Nobody said anything to me. Best night I’ve had in years.
    > Can’t they sleep?
    [calm] Anybody can sleep in a chair. It’s hard to sleep in the wrong place.
    ? Are they catching anything? => [calm] Nobody’s got a line in. That’s what bothers me.
    ? Should I leave them alone? => [calm] They could’ve been alone at home. They came and sat in a row.
    [calm] Here. My girl’s rod. Somebody ought to have a line in the water, or it’s only people being sad next to the sea.`);
  yield* gives(t, p, me, rod);
  t.on.flag("fh-on");
  yield 0.3;
  yield t.says(p, "Float goes under, you pull. That’s the whole thing.", "calm");
}
export const lendsRod = (t, id) => (id === "fisher" && out(t) && !on(t, "fh-on") ? lends : null);
export const holdsRod = (t) => out(t) && on(t, "fh-on") && !t.scene.state.line;

// ----------------------------------------------------------- one after another
function* dips(t, img) {
  const s = t.scene.state;
  s.line = 2;
  t.on.sound("plop");
  yield t.prompts("Pull");
  s.line = 0;
  t.on.sound("splash");
  t.burst(MINE + 28, WALL + 16, "#cfe0ea");
  if (img) {
    t.me.load = img;
    yield 1.4;
  } else yield 0.9;
}
function* casts(t) {
  t.me.load = null;
  t.scene.state.line = 1;
  t.on.sound("plop");
  yield 1.4;
}
// What they would be doing. Short, because it's true.
const HOME = {
  *guts(t, says) {
    yield says("guts", "Awake.", "calm");
    yield 1.4;
    yield says("guts", "There’s somebody who talks in her sleep. I listen for the boring bits.", "calm");
  },
  // The one the float interrupts.
  *tenma(t, says) {
    yield says("tenma", "I’d be on my last round. I stand outside each door. If I can’t hear anything, that’s", "calm");
    yield* dips(t, weed);
    yield t.says(t.me, "Seaweed.");
    yield says("tenma", "... that’s the good one.", "warm");
    yield* casts(t);
  },
  *fran(t, says) {
    yield says("fran", "I’d be pretending to be asleep.", "calm");
    yield 1;
    yield says("fran", "The dogs come up on the bed when it’s cold. I’m not supposed to know.", "shy");
  },
  *andrew(t, says) {
    yield says("andrew", "There’s a television next door. We listen to it through the wall.", "calm");
    yield says("ashley", "It’s always the same film. He’s asleep by the middle. He thinks I don’t know.", "warm");
    yield says("andrew", "... I’m resting my eyes.", "tired");
  },
  *cahara(t, says) {
    yield says("cahara", "Counting my money.", "smug");
    yield 1.6;
    yield says("cahara", "It doesn’t take long.", "shy");
  },
};
function* sitsDown(t) {
  const { me } = t;
  const s = t.scene.state;
  const row = {};
  for (const [id, x, met] of ROW) if (met(t)) row[id] = t.actor(id, x, WALL, { sit: "front" });
  const fisher = t.actor("fisher", 308, 413, { face: "right" });
  // The view goes along the wall with whoever is talking.
  const says = (id, text, mood) => {
    const p = row[id];
    t.look = { x: Math.min(p.x, 600), y: 404 };
    return t.says(p, text, mood);
  };
  yield t.goes(me, MINE, 420, 70);
  t.sit(MINE, WALL, "front");
  t.set("with", null);
  t.look = { x: 440, y: 404 };
  yield 0.6;
  yield* casts(t);
  yield 2;
  yield* talks(t, row.sebastian, `[calm] That’s better. Now it looks like we’re doing something.
    > What would you be doing now? If you were at home.
    [surprised] At this hour?
    [warm] Drying up. She washes, I dry. She leaves soap on everything. I’ve never said.`);
  yield 2;
  yield* dips(t, null);
  yield t.says(me, "Nothing. It took the bread and left me the hook.");
  yield t.says(fisher, "Hm.", "calm");
  yield* casts(t);
  // I had only asked the one of them.
  for (const id of ["guts", "tenma", "fran", "andrew", "cahara"]) {
    if (!row[id]) continue;
    yield 1.6;
    yield* HOME[id](t, says);
  }
  t.look = { x: 440, y: 404 };
  yield 4;
  yield t.says(me, "Nobody asked me.");
  yield 1.4;
  t.look = { x: 544, y: 190 };
  yield 2.2;
  yield t.says(me, "That’s my window, up there. I left the light on.");
  yield 1.6;
  yield t.says(me, "They’re all sitting a long way from home. I’m two minutes from mine.");
  yield 1.4;
  t.look = { x: 430, y: 404 };
  yield 1.6;
  yield* dips(t, fish);
  yield t.goes(fisher, 386, 426, 66);
  fisher.face = "right";
  me.load = null;
  fisher.load = fish;
  yield 1.6;
  yield t.says(fisher, "Hm. Not mine.", "calm");
  fisher.face = "down";
  yield pose(fisher, { ...HELD, squash: 6, lean: 4 }, 0.5);
  fisher.load = null;
  t.on.sound("splash");
  t.burst(388, WALL + 16, "#cfe0ea");
  yield pose(fisher, { squash: 0, lean: 0 }, 0.4);
  free(fisher);
  yield 1.2;
  yield* talks(t, fisher, `> Whose is it, then?
    [calm] It was on its way somewhere. You can tell. They pull in one direction.`);
  yield 1.8;
  yield* talks(t, row.sebastian, `[calm] If it ever got to be morning here, I think I’d still make the drying up.
    ? You’d want that? => [calm] ... Yeah, kid. I would. I like it here. It isn’t that.
    ? It will. => [warm] You say that as if you’ve got something to do with it.
    (I had my hand in my pocket. I don’t know how long it had been there.)`);
  yield 3.4;
  s.line = 0;
  t.look = null;
  t.stand();
  me.face = "left";
  yield* gives(t, me, fisher, rod);
  t.on.flag("fh");
  yield t.says(fisher, "Go home, Sebas. You’ve got one.", "calm");
  // Nobody else gets up yet.
  for (const p of Object.values(row)) t.hand(p.id, p.x, p.y, { stays: true });
}

export function jauh({ street }) {
  for (const [id, x, met] of ROW)
    street.people.push({ id, x, y: WALL, face: "down", sit: "front", mute: true, only: true, kept: true, when: (t) => out(t) && met(t) });
  street.items.push({ img: (s) => (s.line ? cast[s.line - 1] : null), x: MINE + 21, y: WALL + 26, solid: null, above: -22 });
  street.props.push({
    id: "fh-sit", x: MINE, y: 422, reach: 30, first: true, mark: [MINE, 366], verb: "Sit down with them",
    gone: (s, t) => !out(t) || !on(t, "fh-on"),
    act: (s, t) => (t.direct(sitsDown), [null, null]),
  });
}
