// The longer arcs of the guests, acted out where they happen: a walk to the
// stall, a knee, a needle, two feet, a door, and a very slow six o'clock.
import { FEET } from "../guests.js";
import { sprite } from "./brush.js";

const partOf = (t) => Number(t.vars.fri) || 0;
const on = (t, f) => t.flags.has(f);
const between = (t, a, z) => on(t, a) && !on(t, z) && !partOf(t);
const find = (t, id) => t.people().find((p) => p.id === id);
const near = (t, id, r) => {
  const p = find(t, id);
  return p && Math.hypot(p.x - t.me.x, p.y - t.me.y) < r;
};
// Off the stage; the town walks them back to where they live.
const off = (t, ...ids) => (t.stage = t.stage.filter((p) => !ids.includes(p.id)));
// Everybody arrives before the next line.
const both = (...walks) => {
  const left = new Set(walks);
  return (dt) => {
    for (const w of [...left]) if (w(dt)) left.delete(w);
    return !left.size;
  };
};
function* talk(t, id) {
  yield t.hears(id);
  yield () => !t.held;
}
const down = (p, more) => Object.assign(p, { sit: "front", step: 0, way: null, ...more });

// ------------------------------------------------------- day one, on the kerb
function* dayOne(t) {
  const ash = t.actor("ashley");
  const andy = t.actor("andrew");
  const lead = (x) => both(t.goes(t.me, x, 330, 84), t.goes(ash, x + 32, 334, 84), t.goes(andy, x + 58, 330, 84));
  yield lead(1240);
  yield t.says(ash, "That’s a lamp. That’s a lamp OUTSIDE.", "surprised");
  yield t.says(andy, "They have those, Ash.", "calm");
  yield lead(1040);
  ash.face = "up";
  yield 0.5;
  yield t.says(ash, "Somebody’s WAVING. Why’s she waving? Do we know her?", "scared");
  yield t.says(t.me, "That’s the nurse. She does it to everybody.");
  yield t.says(andy, "Wave back.", "tired");
  yield t.says(ash, "YOU wave back.", "angry");
  yield lead(800);
  yield t.says(andy, "... You’ve let go of my sleeve.", "surprised");
  yield t.says(ash, "I HAVEN’T!", "scared");
  yield 0.4;
  t.on.sound("cloth");
  yield both(t.goes(t.me, 690, 420, 84), t.goes(ash, 732, 420, 84), t.goes(andy, 764, 418, 84));
  ash.face = "up";
  andy.face = "up";
  Object.assign(ash, { eat: "sate" });
  Object.assign(andy, { eat: "sate" });
  t.on.flag("fd-here");
  yield 0.2;
  yield* talk(t, "ashley");
  if (!on(t, "fd")) return off(t, "ashley", "andrew");
  ash.eat = andy.eat = null;
  yield t.says(ash, "Can we do it again? Not now. Can we do it AGAIN, is what I’m asking.", "shy");
  yield t.says(andy, "It’s a street, Ash. It’s here all the time.", "warm");
  off(t, "ashley", "andrew");
}

// ------------------------------------------------- four minutes, on the kerb
function* knee(t) {
  const boy = t.actor("courier");
  const x = boy.x;
  yield t.goes(boy, x, 262, 60);
  down(boy);
  yield t.goes(t.me, x - 46, 280, 80);
  t.me.face = "right";
  t.on.sound("sit");
  yield 0.7;
  const doc = t.actor("tenma", Math.min(x + 210, 1010), 250, { face: "left" });
  yield t.goes(doc, x + 30, 266, 92);
  doc.face = "left";
  yield t.says(doc, "Please don’t get up.", "warm");
  down(doc);
  t.on.flag("tk-kerb");
  yield 0.4;
  yield* talk(t, "courier");
  doc.sit = null;
  if (!on(t, "tk-sat")) return off(t, "courier", "tenma");
  t.on.sound("cloth");
  // He never waits for this part.
  off(t, "tenma");
  yield 1.6;
  boy.sit = null;
  t.show(boy, "wow");
  yield 0.8;
  yield t.says(boy, "I wanted to say thank you! I had it READY!", "sad");
  off(t, "courier");
}

// ----------------------------------------------------------- a needle's length
function* hem(t) {
  const nek = t.actor("nenek", 392, 426, { face: "left", sit: null });
  yield 0.4;
  yield t.goes(nek, 296, 428, 52);
  nek.face = "left";
  t.on.sound("cloth");
  t.on.flag("gm-near");
  yield 0.4;
  yield* talk(t, "guts");
  if (on(t, "gm")) yield t.says(nek, "And eat something. You’re all edge.", "calm");
  off(t, "nenek");
}

// ------------------------------------------------------------------- two feet
const TRY = [
  function* (t, him) {
    yield t.says(him, "Knees. They bend.", "calm");
    yield 1.6;
    yield t.says(t.me, "Is this right?");
    yield t.says(him, "No.", "calm");
    yield 1.2;
    yield t.says(him, "... Now it is.", "calm");
  },
  function* (t, him) {
    yield 1.4;
    t.on.sound("wind");
    t.quake(2);
    yield t.says(t.me, "That’s only the wind.");
    yield t.says(him, "It’s always only something.", "tired");
    yield 1;
    yield t.says(him, "You didn’t move.", "calm");
  },
  function* (t, him) {
    yield 1;
    him.face = "right";
    // One finger is plenty.
    yield t.says(him, "Hm.", "calm");
    t.on.sound("land");
    t.quake(5);
    t.burst(t.me.x, t.me.y - 4, "#cfc6b8");
    yield 0.8;
    yield t.says(t.me, "OW. Was that one FINGER?");
    yield t.says(him, "You’re still up.", "surprised");
    yield 0.6;
    yield t.says(t.me, "... I’m still up.");
  },
];
const stance = (i) =>
  function* (t) {
    const him = find(t, "guts");
    if (!him) return;
    yield t.goes(t.me, ...FEET[i], 70);
    t.me.face = t.toward(t.me, him);
    yield 0.4;
    yield* TRY[i](t, him);
    t.on.flag(`gl-${i + 1}`);
  };
const feet = sprite(18, 9, (b) => {
  for (const x of [2, 11]) b.r(x, 2, 5, 6, "#e7dcc6").r(x + 1, 1, 3, 1, "#e7dcc6").r(x + 1, 3, 3, 4, "#8d8478");
});

// ------------------------------------------------------------------ as far as
function* asFarAs(t) {
  const girl = t.actor("fran");
  yield t.goes(t.me, 290, 300, 60);
  t.me.face = "left";
  t.on.sound("door");
  yield 0.6;
  yield t.says(girl, "Is it still open?", "scared");
  yield t.says(t.me, "I’ve got my foot in it.");
  yield t.goes(girl, 254, 236, 34);
  yield t.says(girl, "Four hundred and fifty-eight. Four hundred and fifty-nine.", "calm");
  yield t.goes(girl, 254, 264, 26);
  yield 0.8;
  yield t.says(girl, "Sebas. There aren’t any tiles after this.", "scared");
  yield t.says(t.me, "No. It’s just ground.");
  yield t.says(girl, "How do you know where you ARE?", "curious");
  yield 0.6;
  yield t.says(t.me, "Mostly I don’t. Then somebody says hello.");
  yield 1;
  girl.face = "down";
  yield t.says(girl, "Hello.", "shy");
  yield t.says(t.me, "Hello, Fran.");
  yield 0.8;
  yield t.goes(girl, 254, 290, 20);
  t.on.sound("wind");
  yield 1.6;
  yield t.says(girl, "It smells of fish. And bread. And something that’s been RAINED on.", "surprised");
  yield 1.2;
  yield t.says(girl, "I’m on the other side of it.", "calm");
  yield 0.9;
  yield t.says(girl, "All right! That’s enough! I’m coming in again!", "excited");
  yield t.goes(girl, 254, 214, 92);
  yield t.says(girl, "You can move your foot now. It stays open by itself. I CHECKED.", "happy");
  t.on.flag("fg");
  off(t, "fran");
}

// -------------------------------------------------------------- when is six?
function* six(t) {
  const ash = t.actor("ashley", 1400, 236);
  yield both(t.goes(ash, 1392, 238, 70), t.goes(t.me, 1428, 238, 70));
  down(ash, { x: 1392, y: 230 });
  t.sit(1426, 230, "front");
  yield 1;
  yield t.says(ash, "Two thousand and eleven. Two thousand and twelve.", "calm");
  yield t.says(t.me, "What are we counting?");
  yield t.says(ash, "Seconds. If there’s no six, I’ll have to MAKE one.", "angry");
  yield 1.4;
  yield t.says(ash, "He used to go out, you know. Before. He’d say “ten minutes”.", "sad");
  yield t.says(ash, "I never said I minded. I just used to be standing there when he came in.", "calm");
  yield 1;
  yield t.says(t.me, "Did you ever tell him?");
  yield t.says(ash, "He’d have stopped going. That’s WORSE, Sebby. Then it’d be me that’s the tape.", "sad");
  yield 2;
  yield t.says(t.me, "Two thousand and sixty.");
  yield t.says(ash, "... Sixty-one.", "shy");
  yield 1;
  const andy = t.actor("andrew", 1190, 300, { face: "right" });
  yield t.goes(andy, 1352, 256, 74);
  andy.face = "right";
  t.on.sound("bell");
  yield 0.5;
  yield t.says(andy, "It’s six.", "calm");
  yield t.says(ash, "It is NOT! It’s 2:14! It’s ALWAYS 2:14!", "angry");
  yield t.says(andy, "I took the alarm clock. I wound it up when I left. I’ve carried it round all day like an idiot.", "shy");
  t.on.sound("bell");
  yield 1;
  yield t.says(andy, "I said six. So it’s six.", "warm");
  yield 1.6;
  yield t.says(ash, "... You’re four minutes late.", "sad");
  yield t.says(andy, "I know. I ran.", "warm");
  yield 0.8;
  t.me.face = "down";
  yield t.says(t.me, "(It’s the only clock on this street that goes. He winds it up himself.)");
  t.on.flag("wa");
  ash.sit = null;
  t.stand();
  yield 0.4;
  yield t.says(ash, "Tell me about the archive. Did anybody SPEAK to you? Were they HORRIBLE?", "excited");
  off(t, "ashley", "andrew");
}

// Things that begin once he is standing in the right place.
export const guestCues = [
  { at: "street", when: (t) => between(t, "fd-on", "fd") && near(t, "ashley", 160), play: dayOne },
  { at: "street", when: (t) => between(t, "tk-ask", "tk-sat") && near(t, "courier", 90), play: knee },
  { at: "street", when: (t) => between(t, "gm-ask", "gm") && near(t, "guts", 110), play: hem },
];
// On his first day at work he can't also be on the pavement.
export const working = (t) => between(t, "wa-on", "wa");

// A cloth, four cups, and nobody counting.
const tea = sprite(74, 30, (b) => {
  b.r(2, 6, 70, 20, "#cdbfa4").r(4, 7, 66, 18, "#efe6d2").r(6, 9, 62, 1, "#b8564a").r(6, 22, 62, 1, "#b8564a").r(6, 9, 1, 14, "#b8564a").r(67, 9, 1, 14, "#b8564a");
  for (const x of [13, 28, 43, 58]) b.r(x, 13, 6, 6, "#f7f3ea").r(x, 13, 6, 1, "#5f86b8").r(x + 6, 14, 2, 3, "#dcd5c6").r(x + 1, 14, 4, 1, "#a9c3d6").r(x, 18, 6, 1, "#c9c1b2");
  b.r(36, 17, 3, 2, "#b5793c").r(39, 18, 2, 2, "#93602c").r(37, 19, 2, 1, "#c98c4c");
});

export function company(scenes) {
  const { street, ward } = scenes;
  FEET.forEach(([x, y], i) => {
    const gone = (t) => !between(t, "gl-on", "gl") || on(t, `gl-${i + 1}`) || (i > 0 && !on(t, `gl-${i}`));
    street.items.push({ img: (s, _, t) => (gone(t) ? null : feet), x, y: y + 4, solid: null });
    street.props.push({
      id: `feet-${i}`, x, y, reach: 30, first: true, mark: [x, y - 40], verb: "Stand where he pointed",
      gone: (s, t) => gone(t),
      act: (s, t) => {
        t.direct(stance(i));
        return ["step", ""];
      },
    });
  });
  street.props.push({
    id: "six", x: 1420, y: 236, reach: 46, first: true, mark: [1420, 176], verb: "Sit on the steps with Ashley",
    gone: (s, t) => !between(t, "wa-on", "wa"),
    act: (s, t) => {
      t.direct(six);
      return ["sit", ""];
    },
  });
  ward.props.push({
    id: "hold", x: 260, y: 290, reach: 40, first: true, mark: [260, 250], verb: "Hold the door with your foot",
    gone: (s, t) => !between(t, "fg-on", "fg"),
    act: (s, t) => {
      t.direct(asFarAs);
      return ["step", ""];
    },
  });
  ward.items.push({
    img: (s, _, t) => (!s.other && ["fp-cup", "fp-cloth", "fp-sweet"].every((f) => on(t, f)) && partOf(t) < 5 ? tea : null),
    x: 258, y: 236, solid: null,
  });
}
