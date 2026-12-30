// After the dance. Her side is quiet, the coat is mended, and he has the
// envelope in his other pocket. It's as good a moment as there will ever be.
import { sprite } from "../brush.js";
import { gives } from "../duet.js";
import { talks } from "./pintu.js";

// Folded over once, the collar on top.
const jacket = sprite(20, 11, (b) => b.r(1, 1, 18, 9, "#1d1724").r(2, 2, 16, 7, "#33313f").r(2, 2, 16, 1, "#4b4859").r(2, 6, 16, 1, "#23212c").r(7, 1, 6, 3, "#1d1724").r(8, 2, 4, 2, "#5a5468").r(4, 8, 3, 1, "#4b4859"));

export function* nearly(t, her) {
  const { me } = t;
  if (!t.flags.has("t5")) return;
  me.face = "right";
  her.face = "left";
  yield 1.6;
  yield* talks(t, her, `[warm] Here. Your coat. It’s a small stitch, but it’ll outlast the rest of it.
    > When did you do that?
    [smug] While you were hanging my lanterns.`);
  yield* gives(t, her, me, jacket);
  yield 1.4;
  yield t.says(me, "Now. It’s quiet, and she isn’t holding anything.");
  yield t.prompts("Tell her about the letter");
  yield 1.2;
  yield* talks(t, her, `> Theresa.
    [calm] Yes?
    > There’s something I ought to have...
    (She waited. She’s good at it. She didn’t help me, and she didn’t look away.)
    > ... Your lantern’s going out. The one on the left.
    [calm] So it is.
    ? I’ll see to it. => [warm] It’ll keep. It’s been going out for a while now.
    ? I’m sorry. => [calm] What for? It’s only a lantern.
    [warm] Go home and sleep, Sebas. You danced very badly, and I’d like to think about it.`);
  yield 0.6;
}
