// Five visits before the eleventh night. The first is the only one where she
// doesn't know who he is. She knows Henry; he knows her from a menu. After that
// each one is shorter, and he stands closer to the table in every one of them.
import { FRIEND } from "../../prologue.js";
import { sprite } from "../brush.js";
import { smear } from "../looks.js";
import { serving } from "../opening.js";
import { STOOL, TABLE } from "../setting.js";
import { HELD, all, free, pose } from "../selasa/gerak.js";
import { visitOf, visiting } from "./jam.js";
import { fade, holding, mumble, pocket } from "./gerak.js";

const GATE = { x: 320, y: 390 };
const PEG = { x: 341, y: 190 };
const CART = { x: 108, y: 252 };
const STONE = { x: 438, y: 238 };
const cloak = sprite(18, 26, (b) => b.r(5, 1, 8, 3, "#7d5a3a").r(3, 3, 12, 20, "#6b4a32").r(3, 3, 3, 20, "#8a6242").r(12, 3, 3, 20, "#573b28").r(8, 5, 1, 17, "#573b28").r(4, 22, 4, 2, "#6b4a32").r(9, 22, 5, 2, "#573b28"), "#1d1724");
const bundle = sprite(18, 13, (b) => b.r(2, 3, 14, 8, "#6b4a32").r(2, 3, 14, 2, "#8a6242").r(4, 7, 11, 1, "#573b28").r(3, 9, 12, 1, "#573b28"), "#1d1724");

// Side by side before either of them says anything. If nobody takes that step
// here, he does, and then he's standing somewhere the scene didn't put him.
function* joins(t, p) {
  const { me } = t;
  const [dx, dy] = [p.x - me.x, p.y - me.y];
  if (me.sit || (Math.abs(dx) > 24 && Math.abs(dx) < 36 && Math.abs(dy) < 10)) return;
  const side = dx < 0 ? -1 : 1;
  const spot = [side, -side].map((n) => t.free(me.x + n * 29, me.y)).find((q) => Math.abs(q.y - me.y) < 8 && Math.abs(q.x - me.x) > 24);
  if (spot) yield t.goes(p, spot.x, spot.y, 62);
  p.moving = false;
  me.face = p.x > me.x ? "right" : "left";
}
function* talks(t, p, text) {
  yield* joins(t, p);
  yield t.offers(p, text);
  yield () => !t.held;
}
const faces = (p, face) => Object.assign(p, { face, moving: false });
// A cloth, along the wood, there and back.
function* wipes(t, p, n = 2) {
  for (let i = 0; i < n; i++) {
    yield pose(p, { ...HELD, hand: [15, -18], lean: 7, squash: 2 }, 0.4);
    t.on.sound("cloth");
    yield pose(p, { hand: [8, -18], lean: 4 }, 0.4);
  }
  yield pose(p, HELD, 0.3);
  free(p);
}
// The peg by her door. The cloak is hers; he only has it while he's here.
function* wraps(t, s, who, bring) {
  yield t.goes(who, PEG.x, PEG.y, 66);
  faces(who, "up");
  yield pose(who, { ...HELD, back: [8, -36] }, 0.35);
  s.hung = false;
  t.on.sound("cloth");
  if (!bring) {
    s.own = false;
    yield 0.5;
    return void free(who);
  }
  who.act.paint = holding(bundle);
  yield pose(who, { ...HELD, back: [4, -28] }, 0.3);
}
function* leaves(t, flag) {
  const { me } = t;
  yield t.goes(me, GATE.x, GATE.y, 70);
  faces(me, "down");
  yield 0.4;
  t.on.sound("water");
  yield fade(t, 1, 0.8);
  t.on.flag(flag);
  yield 0.3;
  t.swap("thursday");
}

// ------------------------------------------------------------- the first night
const LOST = `[curious] Do I know you?
  ? No. I don’t think you do. => [calm] No. I’d have remembered.
  ? I’m lost, I think. => [curious] Lost. On the way to where?
  > I can’t explain it yet. I was at home. I put my hand out, and then I was at your gate.
  [worried] You’re soaked through. Is it raining, at home?
  > Quite a lot.
  [calm] Then stay there a moment. I’ve got flour out, and you’re dripping.`;
const WAY = `[surprised] ... There’s a room in there.
  > That’s mine.
  [curious] And something white, on the floor. It’s looking at me.
  > That’s Lyusha.
  [curious] And how does one get a room into my gate?
  > I don’t know. I really don’t.
  [calm] No. Well. Nor do I.`;
const HUNGRY = `[warm] Are you hungry?
  > I’ve eaten, thank you. Just before. ... Could I have some water?
  [happy] Water I’ve got.`;
const BACK = `> If I come back... will you still be here?
  [curious] There’s wheat to grind tomorrow. Where else would I be?
  ? Then I’ll come back. => [warm] Then I’ll know you, next time.
  ? I only wondered. => [calm] You wonder with your whole face. Go on, see to her.`;
function* meets(t, s) {
  const { me } = t;
  Object.assign(s, { own: true, wet: 1, hung: true, stool: STOOL.tucked });
  const her = t.actor("theresa", 226, 236, { face: "right" });
  t.look = { x: 326, y: 330 };
  t.snap();
  yield all(fade(t, 0, 1), t.goes(me, 320, 382, 14));
  yield all(t.goes(me, 320, 368, 46), t.goes(her, 306, 262, 44));
  faces(me, "up");
  yield 0.4;
  yield mumble(t, "Theresa?");
  yield 0.5;
  her.face = "down";
  yield 0.9;
  yield t.says(her, "... Yes. Who are you?", "worried");
  yield mumble(t, "Sebas. Sorry. I thought...");
  yield 0.3;
  yield* talks(t, her, LOST);
  yield* wraps(t, s, her, true);
  yield* joins(t, her);
  faces(her, t.toward(her));
  yield 0.2;
  free(her);
  s.own = false;
  t.on.sound("cloth");
  yield t.says(her, "Wool. It’ll dry you, and it goes back on the peg by the door.", "calm");
  yield mumble(t, "Thank you.");
  // She sees that there is something. Not what, and neither do we.
  yield 0.3;
  yield t.says(her, "That pocket’s soaked as well. Is there anything in it that minds?", "curious");
  yield* pocket(me, 0.9);
  yield mumble(t, "It’s fine.");
  free(me);
  yield 0.8;
  t.look = { x: 322, y: 366 };
  me.face = her.face = "down";
  yield mumble(t, "That’s how I came in. It’s still open.");
  yield* talks(t, her, WAY);
  yield 0.4;
  t.look = null;
  // He's looking past her, at a table he knows by heart.
  me.face = "right";
  yield 1.1;
  her.face = "right";
  yield 0.7;
  yield all(t.goes(her, 456, 276, 62), t.goes(me, 412, 300, 54));
  faces(her, "right");
  yield pose(her, { ...HELD, hand: [13, -17], lean: 8, squash: 4 }, 0.35);
  t.on.sound("step", "wood");
  yield (dt) => ((s.stool = Math.max(STOOL.x, s.stool - dt * 20)), (her.x = s.stool - 16), s.stool <= STOOL.x);
  free(her);
  yield t.goes(her, 456, TABLE.back, 58);
  yield t.goes(her, TABLE.far, TABLE.back, 64);
  s.plate = "hot";
  yield* serving(t, her);
  yield 1;
  yield t.goes(me, STOOL.x, STOOL.y + 16, 60);
  t.sit(STOOL.x, STOOL.y + 1, "right");
  yield 0.9;
  yield* talks(t, her, HUNGRY);
  yield t.goes(her, TABLE.far, TABLE.back, 56);
  yield 0.6;
  yield t.goes(her, 498, TABLE.back, 56);
  faces(her, "left");
  yield pose(her, { ...HELD, hand: [14, -20], lean: 6 }, 0.35);
  t.on.sound("cup");
  Object.assign(me, { eat: "cup", eaten: 0, bite: 1.4 });
  yield 0.2;
  free(her);
  s.spin = 1;
  // Nobody says anything for a while. It's what he came for.
  yield t.goes(her, 536, TABLE.back, 44);
  faces(her, "left");
  yield* wipes(t, her, 3);
  yield mumble(t, "That’s the wheel. I’ve only ever heard it through the speakers.");
  yield 2.2;
  faces(her, "right");
  yield* wipes(t, her, 2);
  yield 2.4;
  me.eat = null;
  yield mumble(t, "I should go back. There’s a cat on her own over there.");
  t.stand();
  yield all(t.goes(me, 408, 294, 60), t.goes(her, 437, 294, 66));
  faces(her, "left");
  me.face = "right";
  yield 0.4;
  yield* talks(t, her, BACK);
  yield all(t.goes(me, 338, 300, 66), t.goes(her, 392, 290, 60));
  s.own = true;
  s.wet = 0;
  t.on.sound("cloth");
  yield 0.5;
  her.face = "down";
  yield* leaves(t, "thu-met");
}

// ------------------------------------------------ still night there, morning here
const SLEPT = `> I slept. I woke up, and it was still the middle of the night.
  [curious] Then you didn’t sleep for long.
  > The clock says the same as when I lay down. All of them do.
  [curious] Show me.`;
const DARK = `[surprised] It’s black in there. There’s a lamp on, and the window’s black.
  > It’s been like that since I went to bed.
  [worried] And I’ve had two lots of bread out since.
  > So it isn’t only me.
  [calm] It isn’t only you. I don’t understand it any better, mind.
  [warm] The wheat won’t wait till we do. Are you any use with a sack?
  ? I’ve had some practice. => [curious] Have you, now. We’ll see.
  ? We’ll find out. => [laughing] That’s what I like to hear.`;
const REACH = `[curious] And there’s nobody over there you can ask?
  > There’s ${FRIEND}. They wrote to me. I can’t get anything back to them, it won’t go through.
  [curious] Does that frighten you?
  ? A bit. => [calm] Then it’s as well you’ve got something to carry.
  ? It’s quiet, at least. => [calm] Quiet’s all right. For an hour or so.`;
function* grinds(t, s) {
  const { me } = t;
  Object.assign(s, { own: true, hung: true });
  const her = t.actor("theresa", 300, 280, { face: "up" });
  t.look = { x: 322, y: 334 };
  t.snap();
  yield fade(t, 0, 0.9);
  yield t.goes(me, 320, 356, 52);
  her.face = "down";
  yield 0.4;
  yield t.says(her, "You found your way back.", "happy");
  yield mumble(t, "I think so. ... Has it been morning here?");
  yield t.says(her, "It is morning. Did you sleep?", "curious");
  yield* talks(t, her, SLEPT);
  yield all(t.goes(me, 334, 372, 50), t.goes(her, 306, 372, 60));
  me.face = her.face = "down";
  yield 1.6;
  yield* talks(t, her, DARK);
  t.look = null;
  const walk = t.goes(her, 146, 262, 66);
  yield* wraps(t, s, me);
  yield walk;
  faces(her, "left");
  yield t.goes(me, CART.x, CART.y, 78);
  me.face = "left";
  t.heave("lift", () => t.on.sound("land"));
  t.after(0.55, () => (s.carry = true));
  yield () => !t.straining;
  yield all(t.goes(me, 262, 262, 52), t.goes(her, 234, 262, 52));
  faces(her, "right");
  yield* talks(t, her, REACH);
  yield all(t.goes(me, STONE.x, STONE.y, 56), t.goes(her, 408, 262, 56));
  faces(her, "right");
  me.face = "right";
  t.after(0.8, () => t.on.sound("leaves"));
  t.heave("pour", () => (s.carry = false));
  yield () => !t.straining;
  smear(t, "sebas", "flour");
  s.spin = 1;
  t.on.sound("water");
  yield 1.2;
  me.face = "left";
  yield t.says(her, "There. That’s bread for the week.", "happy");
  yield 1.4;
  yield mumble(t, "It’s the first thing that’s gone forward all night.");
  yield 0.6;
  yield t.says(her, "Come again when it’s morning over there. Or when it isn’t.", "warm");
  yield t.goes(me, PEG.x, PEG.y, 84);
  me.face = "up";
  Object.assign(s, { own: true, hung: true });
  t.on.sound("cloth");
  yield 0.5;
  yield* leaves(t, "thu-grain");
}

// ------------------------------------------------------------- the third night
const FURTHER = `[calm] Sit down, Sebas. You’re standing like somebody with news.
  > The clock ran on, just now. Further than it does.
  [curious] What was different?
  (I start to say it. I’ve still got my hand in my pocket.)
  > ... I don’t know. Maybe I read it wrong.
  [calm] It went dim here as well. The light at the gate. Only for a moment.
  > When?
  [curious] Just before you came.
  > (So I didn’t read it wrong.)
  [warm] You don’t have to work it out tonight. Stay there. I’ve got dough to see to.`;
function* tells(t, s) {
  const { me } = t;
  Object.assign(s, { own: false, wet: 1, hung: false, stool: STOOL.x });
  const her = t.actor("theresa", 512, TABLE.back, { face: "right" });
  Object.assign(me, { ...t.free(380, 300), face: "right" });
  t.snap();
  yield fade(t, 0, 0.9);
  yield* wipes(t, her, 1);
  yield t.goes(me, 408, 294, 40);
  yield* pocket(me, 0.5);
  faces(her, "left");
  yield 1.2;
  yield* talks(t, her, FURTHER);
  free(me);
  const back = t.goes(her, 512, TABLE.back, 56);
  yield t.goes(me, STOOL.x, STOOL.y + 16, 48);
  yield back;
  t.sit(STOOL.x, STOOL.y + 1, "right");
  yield 0.6;
  yield t.goes(her, 534, TABLE.back, 44);
  faces(her, "right");
  yield* wipes(t, her, 4);
  yield 1.6;
  yield fade(t, 1, 1.4);
  t.stand();
  t.on.flag("thu-told");
  yield 0.3;
  yield* habit(t, s);
}

// ----------------------------------------------------------------- and after that
// He knows where the cloak hangs, and she knows which stool is his.
function* habit(t, s) {
  const { me } = t;
  t.dim = 1;
  Object.assign(s, { own: true, wet: 0, hung: true, spin: 0, stool: STOOL.tucked });
  Object.assign(me, { ...t.free(330, 262), face: "up", act: null });
  const her = t.actor("theresa", 500, TABLE.back, { face: "right" });
  t.look = null;
  t.snap();
  yield 0.4;
  const in_ = fade(t, 0, 1);
  const go = wraps(t, s, me);
  yield all(in_, go.next().value);
  yield* go;
  yield t.goes(me, 430, 292, 84);
  me.face = "right";
  // Both her hands are in it, so it's done with a foot, and without looking.
  yield pose(her, { ...HELD, hand: [14, -18], lean: 6, squash: 2 }, 0.3);
  her.face = "left";
  yield pose(her, { hand: [12, -19], lean: 2, squash: 0, legs: { sink: 0, front: 13, back: -3, knee: 2 } }, 0.3);
  t.on.sound("step", "wood");
  yield (dt) => (s.stool = Math.max(STOOL.x, s.stool - dt * 34)) <= STOOL.x;
  yield pose(her, { ...HELD, hand: [14, -18], lean: 6, squash: 2, legs: { sink: 0, front: 4, back: -4, knee: 0 } }, 0.3);
  yield t.goes(me, STOOL.x, STOOL.y + 16, 70);
  t.sit(STOOL.x, STOOL.y + 1, "right");
  yield 1;
  yield t.says(her, "Has she forgiven you for the late supper?", "curious");
  yield mumble(t, "She slept on my feet.");
  yield t.says(her, "Then she has.", "happy");
  yield 2.6;
  yield fade(t, 1, 1.3);
  free(her);
  t.stand();
  t.on.flag("thu-f1");
  yield 0.3;
  yield* wonders(t, s);
}
function* wonders(t, s) {
  const { me } = t;
  t.dim = 1;
  Object.assign(s, { own: false, wet: 0, hung: false, spin: 1, stool: STOOL.x, carry: true });
  Object.assign(me, { ...t.free(396, 262), face: "right", act: null, haul: { way: "carry", t: 0 } });
  const her = t.actor("theresa", 520, TABLE.back, { face: "right" });
  t.look = null;
  t.snap();
  yield 0.4;
  // Nobody asked him to. It was on the cart, and he was going past it.
  yield all(fade(t, 0, 1), t.goes(me, STONE.x, STONE.y, 44));
  me.face = "right";
  t.after(0.8, () => t.on.sound("leaves"));
  t.heave("pour", () => (s.carry = false));
  yield () => !t.straining;
  yield* wipes(t, her, 1);
  yield t.says(her, "I was going to do that one.", "surprised");
  yield mumble(t, "I know.");
  yield t.goes(me, 446, 292, 60);
  me.face = "right";
  faces(her, "left");
  yield 1.6;
  yield mumble(t, "If it all goes back to how it was... could I still come here?");
  yield 1.8;
  yield t.says(her, "I don’t know.", "sad");
  yield 2;
  yield mumble(t, "No. How would you.");
  yield 1;
  yield mumble(t, "I should go home.");
  yield 1.8;
  // He sits down instead.
  yield t.goes(me, STOOL.x, STOOL.y + 16, 44);
  t.sit(STOOL.x, STOOL.y + 1, "right");
  yield 0.8;
  yield mumble(t, "In a minute.");
  yield 1.4;
  yield all(t.goes(her, 534, TABLE.back, 40), fade(t, 1, 3));
  t.stand();
  t.on.flag("thu-f2");
  yield 0.3;
  t.swap("thursday");
}

const PLAYS = { "thu-met": meets, "thu-grain": grinds, "thu-told": tells, "thu-f1": habit, "thu-f2": wonders };
export const peg = { img: (s) => (s.hung ? cloak : null), x: PEG.x, y: 172 };
export function visits(scenes) {
  const { mill } = scenes;
  const { begin } = mill;
  mill.items.push(peg);
  mill.begin = function (t, s) {
    Object.assign(s, { own: false, wet: 0, hung: false, stool: null, plate: null });
    if (!visiting(t)) return begin?.call(mill, t, s);
    Object.assign(s, { carry: false, spin: 0 });
    t.dim = 1;
    // Halfway through one of them somebody closed the page. From the top, then.
    t.direct(function* (r) {
      yield* (PLAYS[visitOf(r)] || back)(r, s);
    });
  };
}
function* back(t) {
  yield 0.1;
  t.swap("thursday");
}
