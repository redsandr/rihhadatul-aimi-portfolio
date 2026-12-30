// 2:15. The street does something it hasn’t done since the first night, and one
// of the lights has somebody standing behind it.
import { talks } from "../malam/pintu.js";
import { WAYS } from "./celah.js";

const BOX = { x: 484, y: 410 };
export function* returns(t, film) {
  const { me } = t;
  const { x, y } = WAYS.ciri;
  if (Math.hypot(me.x - BOX.x, me.y - BOX.y) > 90) Object.assign(me, t.free(BOX.x, BOX.y));
  t.cracks = new Set();
  t.snap();
  me.face = "up";
  yield 1.8;
  // The phone is where it always is: face down, on the low table, at home.
  t.on.sound("buzz");
  yield 1.2;
  yield t.says(me, "My window’s open. That was the phone, on the table. ... It can wait until it’s light.");
  yield 1.4;
  for (const [ids, look, face] of [[["guts", "fran"], { x: 220, y: 330 }, "left"], [["cahara"], { x: 640, y: 320 }, "right"], [["tenma", "andrew"], { x: 900, y: 320 }, "right"]]) {
    me.face = face;
    t.look = look;
    yield 0.7;
    for (const id of ids) t.cracks.add(id);
    t.on.sound("light");
    yield 1.5;
  }
  t.on.flag("ways");
  t.look = { x: 560, y: 350 };
  yield 1.1;
  t.cracks.add("ciri");
  t.on.sound("light");
  yield 1.4;
  const her = t.actor("ciri", x, y + 6, { face: "down", mood: "surprised" });
  t.on.sound("land");
  her.hop = 0.4;
  me.face = "right";
  yield 0.7;
  yield t.says(her, "FEET! I landed on my FEET!", "excited");
  // Clear of the lamp, on his side of it.
  yield t.goes(her, 536, 378, 96);
  t.cracks.delete("ciri");
  t.on.sound("chime");
  yield t.goes(me, 500, 390, 90);
  me.face = t.toward(me, her);
  yield* talks(t, her, `[surprised] It lit up by itself. I didn’t touch it. I was only looking.
    > It’s 2:15.
    [curious] Is that late?
    > It’s the latest it’s ever been.
    [surprised] ... The one with all the Thursdays on it. You posted it.
    > I told them first.
    [warm] Good. That’s the hard one.
    ? How long can you stay? => [calm] Until the sun gets to it. There’s one up on the hill, and the hill’s always first. ... That’s long enough to eat.
    ? You came back. => [smug] I said I would. You nodded, like somebody who’s being polite.
    [excited] Can you smell that? He’s still OPEN!`);
  t.look = null;
  t.cracks = null;
  yield t.goes(her, 700, 344, 130);
  yield t.goes(me, 640, 350, 120);
  yield* film(t);
}
