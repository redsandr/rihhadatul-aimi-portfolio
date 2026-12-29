// The first time up the hill. The post at the crossroad can't be trusted, so
// they go and look from somewhere high, and then neither of them gets up.
import { sprite } from "./brush.js";
import { farMill } from "./putar.js";

const on = (t, f) => t.flags.has(f);
const still = (p, face) => Object.assign(p, { face, step: 0, moving: false });
const withHer = (t) => (t.company()?.id === "ciri" ? t.company() : null);
function* asks(t, p, text) {
  yield t.offers(p, text);
  yield () => !t.held;
  t.words = null;
  const { answer } = t;
  t.answer = null;
  return answer;
}

// ------------------------------------------------------------- the signpost
const untrue = (t) => on(t, "in-crossroad") && !["r3-lost", "r3-sign", "r3"].some((f) => on(t, f));
function* lost(t) {
  const { me } = t;
  const her = withHer(t);
  yield t.goes(me, 430, 288, 66);
  me.face = "up";
  yield 0.5;
  yield t.says(me, "“Town,” it says. Straight ahead. We’ve just come from over there.");
  if (her) {
    yield t.goes(her, 462, 292, 66);
    still(her, "up");
    yield t.says(her, "And the others?", "curious");
    yield t.says(me, "All four. The map knows where north is. I don’t. It’s dark, and everything’s a tree.");
    yield t.says(her, "Then we don’t ask the post. Is there anywhere high?", "calm");
    me.face = "down";
    yield 0.5;
    yield t.says(me, "That one goes up. There’s a hill on the map.");
    yield t.says(her, "Good. Nobody can turn a hill round.", "smug");
  } else yield t.says(me, "The map knows where north is. I don’t. ... That road goes up, though. I’d see it all from there.");
  t.on.flag("r3-lost");
}

// ----------------------------------------------------------------- the bench
const HIS = 309;
const HERS = 334;
const looking = (t) => on(t, "r3-lost") && !["r3-hill", "r3-sign"].some((f) => on(t, f));
function* sees(t) {
  const { me } = t;
  const pal = withHer(t);
  yield t.goes(me, HIS, 264, 66);
  t.sit(HIS, 243, "back");
  t.look = { x: 330, y: t.h * t.css < 460 ? 250 : 196 };
  const her = pal && t.actor("ciri", pal.x, pal.y);
  if (her) {
    yield t.goes(her, HERS + 34, 262, 60);
    still(her, "up");
    yield 1;
    yield t.says(her, "Do people just sit here?", "curious");
    yield t.says(me, "I think that’s what it’s for.");
    yield t.goes(her, HERS, 264, 50);
    Object.assign(her, { x: HERS, y: 243, sit: "back", step: 0, moving: false });
    t.on.sound("sit");
    yield 1.6;
  } else yield 1.2;
  // What the post should have said, read off the dark.
  t.look = { x: 220, y: t.look.y };
  yield 1;
  yield t.says(me, "The lamps are my street. The big window’s my kitchen. I left the light on.");
  t.look = { x: 500, y: t.look.y };
  yield 1.2;
  if (her) yield t.says(her, "And there’s not one light over there. Those are our trees.", "calm");
  else yield t.says(me, "And not one light over there. That’s the forest.");
  yield t.says(me, "One small window, all the way on the right. That’s the mill.");
  t.look = { x: 330, y: t.look.y };
  if (her) {
    yield t.says(her, "And we’re sitting on the fourth.", "calm");
    yield t.says(me, "So now we know. We can go.");
    yield t.says(her, "We can.", "calm");
    // Nobody gets up. That is the whole of it.
    yield t.reduced ? 3 : 5.5;
    t.on.sound("gust");
    yield 1.4;
    yield t.says(me, "You’ve gone quiet.");
    yield t.says(her, "I was listening. There’s nothing behind us.", "curious");
    yield t.says(me, "Is that bad?");
    yield t.says(her, "No. I’m only not used to it.", "calm");
    const more = yield* asks(t, her, "[calm] It’s a good bench.\n? We’ve got a minute. => [warm] ... One, then. @ans-stay\n? It’ll be here on the way back. => [warm] Yes. I’d like that. @ans-go");
    if (more === "stay") {
      yield 4;
      yield t.says(me, "That was two.");
      yield t.says(her, "I know. I counted.", "smug");
    }
  } else yield 2.4;
  t.on.flag("r3-hill");
  t.stand();
  if (!her) return;
  Object.assign(her, { ...t.free(HERS + 6, 264), sit: null, face: "left" });
  me.face = "right";
  yield 0.5;
  yield t.says(her, "Come on. Before I get comfortable.", "smug");
  t.hand("ciri", her.x, her.y);
}

// --------------------------------------------------- what can be seen from it
// The wood is one long dark edge on the right, with the wheel behind it.
const PINES = sprite(150, 34, (s) => {
  const tall = [9, 14, 11, 18, 13, 21, 16, 24, 15, 20, 26, 17, 22, 14, 25, 19, 23, 13, 18, 21, 12, 16, 10, 7];
  tall.forEach((h, i) => {
    const x = 5 + i * 6;
    const tone = i % 3 ? "#172632" : "#1d2f3a";
    for (let k = 0; k < h; k++) s.r(x - Math.floor((k % 6) * 0.5 + k * 0.14), 33 - h + k, 2 * Math.floor((k % 6) * 0.5 + k * 0.14) + 1, 1, tone);
    s.r(x, 32, 1, 2, "#121d27");
  });
});
export function firstTime({ crossroad, hill }) {
  const post = crossroad.props.find((p) => p.id === "post");
  const { gone } = post;
  post.gone = (s, t) => untrue(t) || looking(t) || Boolean(gone?.(s, t));
  crossroad.props.push({
    id: "post-lost", x: post.x, y: post.y, reach: post.reach, mark: post.mark, verb: "Read the signpost",
    gone: (s, t) => !untrue(t),
    act: (s, t) => {
      t.direct(lost);
      return ["creak", ""];
    },
  });
  const bench = hill.props.find((p) => p.id === "bench");
  const { act } = bench;
  bench.act = (s, t) => {
    if (!looking(t)) return act(s, t);
    t.direct(sees);
    return ["step", ""];
  };
  const { layers } = crossroad;
  const wheel = farMill(706, 118);
  crossroad.layers = (s, t) => [...(layers?.(s, t) || []), wheel(t)];
  const far = farMill(612, 158);
  hill.layers = (s, t) => [
    { z: 1, draw: (g, ox, oy) => g.drawImage(PINES, 452 - ox, 142 - oy) },
    far(t),
  ];
}
