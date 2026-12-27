// Small things that happen in Gang Belakang while he's on his way through it.
// Each of them once, at most one a visit, chosen by road.js like everything
// else that happens on the way to something. None of them needs him.
import { isMet } from "../bonds.js";
import { canvas, sprite } from "./brush.js";
import { lane as cut } from "./kota.js";
import { strikes } from "./kentong.js";
import { HELD, all, free, pose } from "./selasa/gerak.js";
import { holding } from "./piring.js";
import { onLine } from "./washing.js";
import { ask, near, press, put, say } from "./way.js";

const find = (t, id) => t.people().find((p) => p.id === id);
// Not while the sky is about to do something to the washing.
const quiet = (t) => {
  const s = t.scene.state;
  return !t.wetness && !s.plan?.told && !s.race && !s.fly && !s.peg;
};

// ------------------------------------------- the sheet comes down on somebody
let shroud = null;
const covered = () => {
  if (shroud) return shroud;
  const img = cut("sheet");
  const [w, h] = [36, 63];
  const c = (shroud = canvas(w, h));
  const g = c.getContext("2d");
  // A cap, a head, two shoulders, and cloth that hangs from them.
  const half = (y) => (y < 9 ? 12 * Math.sqrt(1 - ((9 - y) / 9) ** 2) : y < 22 ? 12 - Math.sin(((y - 9) / 13) * Math.PI) : y < 28 ? 12 + (y - 22) * 0.4 : 14 + Math.min(3, (y - 28) / 9));
  for (let y = 0; y < h; y++) {
    const r = Math.round(half(y));
    const hem = y > h - 3 ? 1 : 0;
    for (let x = 18 - r; x < 18 + r; x++) if (!hem || (x >> 1) % 3) g.drawImage(img, (x + 6) % img.width, 4 + (y % (img.height - 9)), 1, 1, x, y, 1, 1);
  }
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(38,34,66,.3)";
  // Folds, from the shoulders down, and the brim of the cap underneath.
  for (const [x, y, n] of [[6, 28, 33], [7, 33, 28], [13, 30, 31], [14, 38, 23], [22, 32, 29], [28, 28, 33], [29, 34, 27]]) g.fillRect(x, y, 1, n);
  g.fillRect(0, 0, 5, h);
  g.fillRect(8, 22, 20, 2);
  g.fillRect(9, 12, 18, 1);
  return c;
};
function* sheet(t, w) {
  const { state: s } = t.scene;
  const was = find(t, "guard");
  const home = { x: was.x, y: was.y };
  const p = t.actor("guard", was.x, was.y, { mute: true });
  yield t.goes(p, 222, 536, 62);
  p.face = "right";
  yield 0.5;
  if (!onLine(s, "sheet")) return t.hand("guard", home.x, home.y);
  s.taken.add("sheet");
  t.on.sound("cloth");
  w.extras = () => [{ img: covered(), x: p.x, y: p.y + 2, z: p.y + 1 }];
  yield 1.4;
  yield say(t, p, "It’s gone dark.", "calm");
  yield 1.2;
  yield say(t, p, "Is anybody there? This is the watch.", "worried");
  let wait = 0;
  let n = 0;
  const lift = press(t, w, 222, 548, "Take the sheet off him", 46);
  let cue = lift.next();
  // He'd rather stand still than walk into something.
  while (!cue.done) {
    yield (dt) => (wait += dt) > 9 || cue.value();
    if (cue.value()) cue = lift.next();
    else if (n < 2) t.speak(p, ["I’ll stay where I am until it’s light.", "It smells of flowers, in here."][n++], "calm");
    wait = 0;
  }
  w.extras = null;
  t.on.sound("cloth");
  p.face = t.toward(p);
  yield 0.6;
  yield say(t, p, "Sebas. ... You didn’t see that.", "surprised");
  yield say(t, t.me, "See what?");
  yield say(t, p, "Good.", "warm");
  p.face = "up";
  yield pose(p, { ...HELD, hand: [7, -46], back: [2, -44] }, 0.4);
  t.on.sound("stick");
  s.taken.delete("sheet");
  yield 0.4;
  free(p);
  const nenek = find(t, "nenek");
  if (nenek) yield say(t, nenek, "I saw it! I saw all of it!", "laughing");
  t.hand("guard", home.x, home.y);
}

// -------------------------------------------------- a step she won't come off
const STEP = { x: 296, y: 372 };
function* warmStep(t, w) {
  yield () => near(t, STEP, 56);
  w.nest = STEP;
  yield () => Math.hypot(t.stray.x - STEP.x, t.stray.y - STEP.y) < 8;
  yield () => !near(t, STEP, 74);
  t.think("She’s not coming. She’s sat down on the stairs.");
  yield* press(t, w, STEP.x, STEP.y, "See what she’s found", 44);
  t.reach(STEP.x, STEP.y);
  yield 0.7;
  yield say(t, t.me, "It’s warm. This one step.");
  yield 0.6;
  yield say(t, t.me, "Bang Zul’s kitchen is on the other side of the wall.");
  yield* press(t, w, STEP.x, STEP.y, "Sit down for a minute", 44);
  t.sit(STEP.x - 20, STEP.y + 2, "front");
  // For as long as he likes. It isn't going anywhere, and nor is she.
  yield 7;
  if (t.me.sit) t.think("Somebody ought to put a sign on it. No. Nobody ought to.");
  yield () => !t.me.sit;
  yield 0.8;
}

// -------------------------------------- the kentongan, and nobody standing there
const fruit = sprite(11, 10, (b) => b.ell(5, 5, 4, 3, "#c98a34").ell(4, 4, 3, 2, "#e2ae4c").r(3, 3, 2, 1, "#f2d182").r(8, 6, 1, 1, "#a8602c").r(6, 1, 2, 1, "#5f7a3a"));
const FALLS = { x: 303, y: 216 };
function* mango(t, w) {
  const { state: s } = t.scene;
  yield () => t.me.y > 300;
  const at = { ...FALLS };
  for (const gap of [0.7, 2.6]) {
    strikes(t, s);
    yield gap;
  }
  t.think("That wasn’t a word. And there’s nobody up there.");
  // The last one rolled a bit before it lay still.
  w.extras = () => [put(fruit, at)];
  yield () => near(t, FALLS, 70);
  const roll = (dt) => (at.x += dt * 9) > FALLS.x + 12;
  t.on.sound("tap");
  yield roll;
  yield* press(t, w, FALLS.x + 6, FALLS.y, "Pick it up", 34);
  t.reach(at.x, at.y, fruit);
  w.extras = null;
  yield 0.8;
  const who = yield* ask(t, w, {
    place: "Under the kentongan",
    title: "It’s a mango.",
    text: ["There’s a dent in it where it hit the roof, and another one where it hit the kentongan.", "The tree’s next door. The branch isn’t."],
    options: [["guard", "Put it on Pak Ramli’s step"], ["nenek", "Leave it on Nenek’s cushion"], ["me", "Eat it here, over the wall"]],
  });
  if (!who || who === "me") {
    yield say(t, t.me, who ? "It’s good. There’s juice down my sleeve. Nobody saw." : "I’ll leave it on the wall. Somebody’ll want it.");
    return;
  }
  const to = who === "guard" ? { x: 421, y: 206 } : { x: 150, y: 218 };
  t.think(who === "guard" ? "Blue door." : "Green door. The chair with the cushion.");
  yield () => near(t, to, 34);
  t.reach(to.x, to.y - 16);
  t.on.sound("put");
  t.set("mango", { who, told: false });
  yield 0.6;
}

// ----------------------------------------------------- one tap, two containers
const TAP = [{ x: 292, y: 672 }, { x: 334, y: 674 }];
const NEEDS = {
  cook: ["My pot’s been waiting since eleven! It’s got nothing in it but HOPE!", "worried"],
  barista: ["The kettle’s on. There’s nothing in the kettle.", "calm"],
  student: ["I only want one cup. I’ve wanted it since ten.", "tired"],
};
const FIRST = { cook: ["HA! I’ll be quick! I’ll be so quick!", "laughing"], barista: ["Thank you. Forty seconds.", "calm"], student: ["Really? Me? ... Okay. Quickly.", "surprised"] };
const AFTER = { cook: ["All right! All right. The soup can stand. Soup’s patient.", "happy"], barista: ["That’s fine. I’ll turn the gas down.", "calm"], student: ["It’s fine. I’m used to being third.", "shy"] };
const LIST = ["cook", "barista", "student"];
const pail = [0, 1].map((full) => sprite(15, 14, (b) => b.r(2, 3, 11, 10, "#5f6f86").r(2, 3, 11, 1, "#93a5bd").r(3, 4, 9, 2, full ? "#a9d3e8" : "#2c3446").r(3, 12, 9, 1, "#3f4b5e")));
const pair = (t) => LIST.filter((id) => isMet(id, t.flags) && find(t, id)).slice(0, 2);
function* tap(t, w) {
  const two = pair(t).map((id, i) => {
    const q = find(t, id);
    return { id, home: { x: q.x, y: q.y }, p: t.actor(id, q.x, q.y, { mute: true }), at: TAP[i], full: 0 };
  });
  const carry = (q) => (q.p.act = { ...HELD, kind: "pose", hand: [9, -20], back: [4, -20], paint: holding(pail[q.full]) });
  two.forEach(carry);
  yield all(...two.map((q) => t.goes(q.p, q.at.x, q.at.y, 80)));
  two.forEach((q) => free(q.p));
  two[0].p.face = "right";
  two[1].p.face = "left";
  w.extras = () => two.map((q, i) => put(pail[q.full], { x: q.at.x + (i ? -13 : 13), y: q.at.y + 5 }));
  t.on.sound("put");
  for (const q of two) yield say(t, q.p, ...NEEDS[q.id]);
  for (const q of two) yield say(t, q.p, ["I was here first.", "We got here together."][two.indexOf(q)], "calm");
  yield* press(t, w, 312, 676, "“One tap?”", 62);
  const how = yield* ask(t, w, {
    place: "The tap",
    title: "They’re both holding the same handle.",
    text: ["There’s a list on the wall. They’re both standing in front of it, so neither of them has mentioned it."],
    options: [["list", "“What does the list say?”"], ["small", "“Whoever needs the least goes first.”"], ["off", "Turn the tap off, and wait"]],
  });
  const done = function* (q) {
    t.on.sound("water");
    yield 1.6;
    q.full = 1;
  };
  if (!how) {
    yield say(t, two[0].p, "He’s right not to get involved.", "calm");
    yield* done(two[0]);
    yield* done(two[1]);
  } else if (how === "off") {
    t.reach(312, 660);
    t.on.sound("tap");
    yield 1.8;
    yield say(t, two[1].p, "... After you.", "shy");
    yield say(t, two[0].p, "No, no. After you.", "shy");
    yield say(t, t.me, "Now it’s going to take longer.");
    yield* done(two[1]);
    yield* done(two[0]);
  } else {
    // By the list it's cook, coffee, whoever's up. By size it's the other way.
    const [a, b] = how === "list" ? two : [two[1], two[0]];
    yield say(t, a.p, ...FIRST[a.id]);
    yield* done(a);
    yield say(t, b.p, ...AFTER[b.id]);
    yield* done(b);
  }
  yield 0.6;
  w.extras = null;
  two.forEach(carry);
  yield all(...two.map((q) => t.goes(q.p, q.home.x, q.home.y, 66)));
  for (const q of two) t.hand(q.id, q.p.x, q.p.y);
}

const here = (t, id) => isMet(id, t.flags) && find(t, id);
export const UPSTAIRS = [
  { id: "sheet", play: sheet, when: (t) => quiet(t) && here(t, "guard") && onLine(t.scene.state, "sheet") },
  { id: "tap", play: tap, when: (t) => quiet(t) && pair(t).length === 2 },
  { id: "step", play: warmStep, when: (t) => quiet(t) && t.flags.has("s-cat") && !t.catHome && !t.company() && !t.wx.heat },
  { id: "tok", play: mango, when: (t) => quiet(t) && t.me.y > 300 && !find(t, "guard") },
];
