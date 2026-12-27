// Before Bang Zul goes back to the coals, everything has to be on its stick. If
// he's found in his kitchen he can be helped with it, and it shows: the tray is
// on the stall afterwards, and the next busy evening there goes easier.
import { doors } from "../pace.js";
import { last, ready } from "../skewers.js";
import { sprite } from "./brush.js";
import { homeOf } from "./homes.js";
import { holding } from "./piring.js";
import { HELD, free, pose } from "./selasa/gerak.js";
import { say } from "./way.js";

const ME = { x: 82, y: 474 };
const meat = sprite(30, 12, (b) => {
  b.r(1, 6, 28, 4, "#8a5a3a").r(1, 6, 28, 1, "#b98455").r(1, 10, 28, 1, "#573b37");
  for (const [x, y, c] of [[4, 2, "#b8604e"], [9, 3, "#a34f44"], [14, 2, "#ecd9c0"], [18, 3, "#b8604e"], [23, 2, "#a34f44"]]) b.r(x, y, 4, 4, c).r(x, y, 4, 1, c === "#ecd9c0" ? "#fbf0de" : "#d78a72");
});
const tray = sprite(38, 13, (b) => {
  b.r(1, 8, 36, 3, "#8b91a0").r(1, 8, 36, 1, "#dfe6ee").r(2, 11, 34, 1, "#5f6679");
  for (let i = 0; i < 4; i++) {
    const [x, y] = [3 + (i % 2), 6 - i * 2];
    b.r(x, y, 31, 1, "#e7d8b8").r(x + 13, y - 0, 5, 2, "#b8604e").r(x + 18, y, 3, 2, "#ecd9c0").r(x + 21, y, 4, 2, "#a34f44").r(x + 25, y, 5, 2, "#c26e58");
  }
});

const BYE = [
  [["warm", "My wife does this with me on Sundays. She’s faster. Don’t tell her I said so."]],
  [["shy", "I take the best one home for my son. He eats it standing up, with the fridge open."], [null, "Does he say anything?"], ["laughing", "He says, “Is there another one?”"]],
  [["calm", "I did four hundred of these the week I opened. I sold thirty."], [null, "What happened to the rest?"], ["happy", "I met the whole street."]],
];
export function* preps(t) {
  const { me } = t;
  const was = t.people().find((p) => p.id === "cook");
  if (!was) return;
  const { x, y } = was;
  yield t.goes(me, ME.x, ME.y, 80);
  const p = t.actor("cook", x, y, { face: "down" });
  me.face = t.toward(me, p);
  const first = !last(t.vars).n;
  yield say(t, p, first ? "Help? With the sticks? ... Wash your hands!" : "Hands washed? Good!", first ? "surprised" : "happy");
  p.face = "up";
  t.on.sound("stick");
  yield 0.9;
  p.face = "down";
  yield pose(p, { ...HELD, hand: [13, -24], back: [6, -24], paint: holding(meat) }, 0.3);
  yield say(t, p, "Big one at the point, that’s where the fire is. Fat in the middle, never on an end. Never two the same side by side.", "calm");
  t.tableDone = null;
  t.on.arrive("skewers");
  yield 0.3;
  yield () => !t.held;
  const r = t.tableDone;
  if (r) {
    const { n } = last(t.vars);
    t.set("tray", { n: n + 1, at: doors(t.vars), ...r, gone: false });
    t.set("visited", { ...t.vars.visited, cook: doors(t.vars) });
    p.act.paint = holding(tray);
    for (const [mood, text] of BYE[n % BYE.length]) yield mood ? say(t, p, text, mood) : say(t, me, text);
  } else yield say(t, p, "Leave them, leave them. I’ll finish. You’ve got somewhere to be.", "warm");
  p.face = "up";
  t.on.sound("put");
  yield 0.8;
  free(p);
  p.face = "down";
  t.hand("cook", x, y);
}
// On top of the bottles, where he can reach it and the cat can't.
export function trayOnStall({ street }) {
  street.items.push({ img: (_, __, t) => (t && ready(t.vars) && homeOf(t, "cook") === "a" ? tray : null), x: 785, y: 335, solid: null, above: 90 });
}
