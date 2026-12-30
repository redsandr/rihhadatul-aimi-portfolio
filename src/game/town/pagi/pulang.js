// Home, with the light on the other side of the window for once. Four games on
// one set, two windows on the computer, two books on the bookcase. All of them
// were paused. He goes round, and then the last one of them comes out to him.
import { sprite } from "../brush.js";
import { bench } from "../bench.js";
import { four } from "../kamis/empat.js";
import { HELD, free } from "../selasa/gerak.js";
import { on, partOf } from "../way.js";
import { closing } from "./penanda.js";

const SET = { x: 172, y: 304 };
const SHELF = { x: 44, y: 126 };
export const open = (t) => (on(t, "wed-end") ? ["guts", "tenma"] : []);
const back = (t) => partOf(t) === 5 && t.mode === "play";
const reads = (t) => on(t, "sv-tv") && !on(t, "sv-books") && open(t).length > 0;
export const ready = (t) => back(t) && on(t, "sv-tv") && (on(t, "sv-books") || !open(t).length);

function* looks(t) {
  const { me } = t;
  yield t.goes(me, SET.x, SET.y, 70);
  me.face = "down";
  yield 0.4;
  yield* bench(t, four(t, { saved: true }));
  t.on.flag("sv-tv");
  yield 0.4;
  yield t.says(me, "Three of them say SAVED.");
  yield 0.8;
  if (!open(t).length) return;
  me.face = "up";
  yield t.says(me, "And there are two books on that bookcase that I never closed.");
}
function* shuts(t) {
  const { me } = t;
  yield t.goes(me, SHELF.x, SHELF.y, 70);
  me.face = "up";
  yield 0.3;
  yield* bench(t, closing(t, open(t)));
  t.on.flag("sv-books");
  yield 0.6;
}
const flat = sprite(18, 10, (b) => b.ell(9, 6, 8, 3, "#4a2a1c").ell(9, 5, 7, 3, "#b06a34").r(5, 3, 6, 1, "#e0a860"));
export function* comes(t) {
  const { me } = t;
  yield 1.6;
  me.face = t.toward(me, SET);
  t.on.sound("light");
  t.look = { x: 190, y: 260 };
  yield 1.2;
  const her = t.actor("theresa", SET.x + 26, SET.y + 4, { face: "right", mood: "calm" });
  her.act = { ...HELD, kind: "pose", hand: [11, -26], both: true, paint: (g, x, y) => g.drawImage(flat, Math.round(x - 9), Math.round(y - 7)) };
  t.on.sound("cloth");
  yield 0.8;
  yield t.goes(her, 236, 286, 50);
  her.face = "left";
  yield t.goes(me, 196, 286, 74);
  me.face = "right";
  yield 0.6;
  yield t.says(her, "I baked two. This one’s the flat one.", "warm");
  yield 1;
  const r = t.shows("iknow");
  yield r.done;
  free(her);
  t.stage = t.stage.filter((p) => p !== her);
  t.look = null;
  t.set("fri", 6);
  Object.assign(me, t.free(200, 290), { face: "down" });
  t.hum();
}
// Coming home while there’s still somebody outside. It isn’t locked, and it
// isn’t finished either.
function early(t, s) {
  if (partOf(t) !== 4 || s.early || t.held || t.cut) return;
  s.early = 1;
  t.think("The door’s open, and the street’s still full of them. Not yet.");
}
export function pulang({ home }) {
  home.props.push(
    {
      id: "saved", x: SET.x, y: 306, reach: 30, first: true, mark: [172, 272], verb: "Look at the television",
      gone: (s, t) => !back(t) || on(t, "sv-tv"),
      act: (s, t) => (t.direct(looks), [null, null]),
    },
    // Nobody has to be asked into town any more, so there's no list of worlds to
    // go into. It opens again on the Friday afternoon, with one in it.
    {
      id: "shut", x: SET.x, y: 306, reach: 30, first: true, quiet: true, verb: "Look at the television",
      gone: (s, t) => t.mode !== "play" || !(partOf(t) === 4 || (partOf(t) === 5 && on(t, "sv-tv"))),
      act: (s, t) => ["tap", partOf(t) === 4 ? "Not yet. They’re all still outside." : "Three of them say SAVED. The mill hasn’t said anything yet."],
    },
    {
      id: "books", x: SHELF.x, y: SHELF.y, reach: 30, first: true, mark: [40, 26], verb: "Close the books",
      gone: (s, t) => !back(t) || !reads(t),
      act: (s, t) => (t.direct(shuts), [null, null]),
    },
    {
      id: "windows", x: 400, y: 138, reach: 26, first: true, quiet: true, verb: "Look at the two windows",
      gone: (s, t) => !back(t),
      act: (s) => {
        const lines = ["Two windows. A hospital in one, a flat in the other. Both of them say SAVED.", "I’ve got the mouse on the little cross. ... They can stay open. They aren’t in the way."];
        s.windows = (s.windows || 0) + 1;
        return ["click", lines[(s.windows - 1) % 2]];
      },
    },
  );
  // The first daylight this room has had since the lightning.
  const { tick, mood } = home;
  home.mood = (s, time) => [...(mood?.call(home, s, time) || []), ...(s.day ? [{ x: 240, y: 70, r: 96, color: "255,226,176", power: s.day, flicker: 0 }, { x: 250, y: 190, r: 170, color: "255,214,160", power: s.day * 0.75, flicker: 0 }] : [])];
  home.tick = function (t, s, dt) {
    tick?.call(home, t, s, dt);
    const h = t.hour() % 24;
    s.day = partOf(t) > 3 && h > 5.5 && h < 17.5 ? 0.9 : 0;
    early(t, s);
  };
}
