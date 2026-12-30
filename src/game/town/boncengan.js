// The nurse on the back of the motorbike, with turmeric in her lap. She could
// walk it with him as well. She'd only rather not, with somebody lying there.
import { collect } from "./along.js";
import { gives } from "./duet.js";
import { kunyit } from "./bawaan.js";

const on = (t, f) => t.flags.has(f);
const END = 1392;
// Everything is packed, and Ciri is still up there waiting for it.
export const packed = (t) => on(t, "r5-iron") && !["r5-ride", "r5-tend", "r5"].some((f) => on(t, f));
const her = (t) => (t.company()?.id === "nurse" ? t.company() : null);

// The bike may still be empty from the evening with Ciri. On a night like this
// the driver doesn't make him mix it himself.
export function* favour(t) {
  const { me, bike } = t;
  const nurse = her(t);
  const him = t.actor("driver");
  yield t.goes(him, bike.x + 30, bike.y + 10, 96);
  him.face = "left";
  yield t.says(him, "Bang! She’s still EMPTY! And is that the nurse? With THAT bag?", "surprised");
  if (nurse) yield t.says(nurse, "Somebody’s hurt. We’d like to go now, please.", "calm");
  yield t.says(him, "Then no jokes. Hold this.", "calm");
  yield 0.2;
  t.on.sound("water");
  yield 1.5;
  yield t.says(him, "It’s mixed. You can tell me the funny part tomorrow. GO!", "worried");
  for (const f of ["wk-gas", "bk-fixed"]) t.on.flag(f);
  t.hand("driver", 776, 244);
  if (nurse) yield t.goes(nurse, bike.x - 14, bike.y + 8, 120);
  me.face = "right";
}

// Said over his shoulder on the way, each when they are that far along.
const SAID = [
  [0.02, (t) => (t.wetness ? ["nurse", "Round the puddles, please. This is my last clean uniform.", "worried"] : ["nurse", "Is there a strap?", "curious"])],
  [0.3, (t) => (t.wetness ? ["me", "I’m going round them. They’re moving."] : ["me", "There’s me."])],
];
function* arrives(t) {
  const nurse = her(t);
  yield 0.4;
  if (nurse) {
    yield t.says(nurse, "What did you say to her, when you left?", "curious");
    yield t.says(t.me, "That I’d come back.");
    yield t.says(nurse, "Good. Then you’re not late yet.", "warm");
    yield t.says(nurse, "Nobody’s lit the next one. We walk from here.", "calm");
    yield t.says(t.me, "Have you got the turmeric?");
    yield* gives(t, nurse, t.me, kunyit);
    yield t.says(nurse, "It’s warm. I’ve been sitting on it.", "laughing");
  }
  t.on.flag("r5-ride");
}

export function riding({ street, crossroad }) {
  const { tick, saddle } = street;
  street.saddle = function (t) {
    // She was waiting by his door, and it's her this ride is for.
    if (!t.cut && packed(t)) collect(t, "nurse");
    if (!t.cut && packed(t) && her(t) && on(t, "bk-dead") && !on(t, "bk-fixed")) {
      t.direct(function* () {
        yield* favour(t);
        t.endCut();
        t.mount();
      });
      return true;
    }
    return saddle?.call(this, t);
  };
  street.tick = function (t, s, dt) {
    const out = tick?.call(this, t, s, dt);
    if (!t.bike.on || t.cut || !packed(t) || !her(t)) return out;
    // Measured from wherever the bike was when they got on.
    s.from ??= Math.min(t.me.x, END - 200);
    s.told ??= 0;
    const far = (t.me.x - s.from) / (END - s.from);
    if (s.told < SAID.length && far > SAID[s.told][0] && !t.words && !(t.time < s.hush)) {
      const [who, text, mood] = SAID[s.told++][1](t);
      s.hush = t.time + 1.3;
      if (who === "me") t.think(text);
      else t.speak(her(t), text, mood);
    }
    if (t.me.x > END) {
      t.dismount();
      t.direct(arrives);
    }
    return out;
  };
  // On foot is all right too.
  const { tick: walks } = crossroad;
  crossroad.tick = function (t, s, dt) {
    if (packed(t) && !t.cut) t.on.flag("r5-ride");
    return walks?.call(this, t, s, dt);
  };
}
