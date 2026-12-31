// Whoever he has given the one right thing to. From then on it isn't up to him:
// some doors later they come by themselves, each in their own way, and after
// that they have something they do for him now and then. The two who live by
// their own clock, the cook and the nurse, are in visitors.js. Nothing here has
// to be answered. Whoever finds him busy, or gone, tries again another time.
//   HERE   out in the town: they are already there when he walks in
//   ATHOME at his own door; visitors.js does the knocking
import { image } from "../bag.js";
import { isMet } from "../bonds.js";
import { ago, beat, doors } from "../pace.js";
import { addresses, replyFor, replyRoute, atRod, canLift, canReturnPlate, coffeeFree, mayDeliver, nextSky, paperQuestion, sameReceipt, sew } from "../neighbours.js";
import { parts } from "../benang.js";
import { nextVisitor } from "../townMemory.js";
import { along, show, takes } from "./benang.js";
import { flip, sprite } from "./brush.js";
import { gives } from "./duet.js";
import * as make from "./props.js";
import { HELD, LOW, free, pose } from "./selasa/gerak.js";
import { near, press, put, talks } from "./way.js";
import { calm } from "./visitors.js";
import { drawGoat } from "./wilds.js";

const on = (t, f) => t.flags.has(f);
const mark = (t, key, id) => t.set(key, { ...t.vars[key], [id]: doors(t.vars) });
const flat = (w, h, f) => sprite(w, h, f, null);
const close = (t, p, r) => () => near(t, p, r);
// Time that only passes while he is there for it.
const beside = (t, p, r, sec) => (dt) => (near(t, p, r) ? (sec -= dt) : 0) < 0;

// ---------------------------------------------------------------- their things
const ladder = sprite(18, 74, (b) => {
  b.r(2, 1, 2, 72, "#8a6a48").r(13, 1, 2, 72, "#8a6a48").r(2, 1, 1, 72, "#c4a273");
  for (let y = 7; y < 70; y += 9) b.r(4, y, 9, 2, "#a5845c");
});
const portrait = sprite(26, 20, (b) => b.r(1, 1, 24, 18, "#f6efdc").r(3, 3, 20, 14, "#23263c").r(3, 13, 20, 4, "#3d4258").ell(17, 6, 3, 3, "#ffd894").r(9, 9, 6, 8, "#2b2733").r(10, 5, 4, 5, "#d9a07c").r(9, 3, 6, 3, "#1d1724").r(14, 7, 3, 1, "#2b2733").r(16, 4, 2, 4, "#f3ecdc"));
const cup = sprite(9, 9, (b) => b.r(1, 1, 6, 7, "#c9694c").r(1, 1, 6, 1, "#4a2f26").r(7, 3, 1, 3, "#c9694c").r(2, 4, 4, 1, "#f6efdc"));
const paper = flat(15, 9, (b) => b.r(1, 1, 13, 7, "#f3ecdc").r(3, 3, 8, 1, "#6d675e").r(3, 5, 5, 1, "#6d675e"));
const envelope = flat(15, 10, (b) => b.r(0, 0, 15, 10, "#e9dfc6").line(0, 0, 7, 6, "#b3a27c").line(14, 0, 7, 6, "#b3a27c").r(11, 6, 3, 3, "#4a6f8f"));
const book = sprite(13, 15, (b) => b.r(1, 1, 11, 13, "#3f5c4a").r(1, 1, 2, 13, "#2c4235").r(4, 4, 6, 2, "#dcc48e").r(11, 2, 1, 11, "#e9dfc6"));
const tag = sprite(7, 7, (b) => b.r(1, 1, 5, 5, "#f3ecdc").r(2, 3, 3, 1, "#6d675e"));
const rod = make.rod();
const ojek = flip(make.bike("side", [0, 0, "#3f7a5b", "#6aa27c"]));

// ------------------------------------------------------------------- in the town
const ROD = { x: 274, y: 440 };
const usman = function* (t, w) {
  const old = takes(t, "fisher");
  const there = { x: 280, y: 413 };
  let shift = 0;
  w.extras = () => [put(rod, { ...ROD, x: ROD.x + 8 - shift })];
  yield* press(t, w, there.x, there.y, "Stand next to him", 44);
  old.face = "left";
  t.wag(old, "offer");
  yield dt => (shift = Math.min(8, shift + (t.reduced ? 8 : dt * 20))) >= 8;
  old.face = "down";
  yield t.goes(t.me, there.x, there.y, 60);
  Object.assign(t.me, { face: "down", step: 0, moving: false });
  old.face = "down";
  yield beside(t, there, 60, 5);
  t.hear(old, "water");
  yield t.says(old, "Hm.");
  yield beside(t, there, 60, 3);
  yield t.says(t.me, "Hm.");
  yield beside(t, there, 60, 7);
  came(t, "fisher");
  yield t.says(old, "That one’s yours.", "warm");
  yield t.says(t.me, "I didn’t ask for one.");
  yield t.says(old, "No.");
  yield 2;
};

const TOP = [{ x: 124, y: 131 }, { x: 139, y: 131 }];
const cups = (t,n) => TOP.slice(0,n).map((p,i) =>
  put(cup, parts(t.vars,"tab") >= 3 && i === 1 ? { ...p, x: 107 } : p, { z:160 }));
const COUNTER = { x: 131, y: 172 };
const hamdan = function* (t, w) {
  const him = takes(t, "barista");
  w.extras = () => cups(t,2);
  yield close(t, COUNTER, 96);
  yield t.goes(him, 112, 130, 44);
  yield t.says(him, "You’re late.", "calm");
  yield t.says(t.me, "For what?");
  yield t.says(him, "Nothing. I’d poured two.", "shy");
  if (parts(t.vars,"tab") >= 3) yield t.says(him, "Yours is on the left. I’m keeping his next page dry.", "warm");
  yield* press(t, w, COUNTER.x, COUNTER.y, "Take a cup", 40);
  t.me.face = "up";
  t.hear(t.me, "cup");
  w.extras = () => cups(t,1);
  yield 0.6;
  yield t.says(t.me, "Whose is this one?");
  yield t.says(him, "It was his.", "calm");
  yield t.says(t.me, "Are you sure?");
  yield t.says(him, "I washed it.", "warm");
  w.extras = null;
  him.eat = t.me.eat = "cup";
  yield beside(t, COUNTER, 60, 6);
  yield t.says(him, "It’s the same coffee.", "surprised");
  yield beside(t, COUNTER, 60, 4);
  him.eat = null;
  if (!t.me.sit) t.me.eat = null;
  t.dare(2);
  came(t, "barista");
  yield t.says(him, "Go home when you like. There’ll be one here.", "warm");
};
const cupLeft = function* (t, w) {
  w.extras = () => cups(t,1);
  yield* press(t, w, COUNTER.x, COUNTER.y, "Take the cup he’s left out", 40);
  w.extras = null;
  t.me.face = "up";
  t.me.eat = "cup";
  t.hear(t.me, "cup");
  t.dare(1);
  yield beside(t, COUNTER, 60, 4);
  if (!t.me.sit) t.me.eat = null;
  yield t.says(t.me, "It’s less dark out there with this in me.");
};

const LAMP = { x: 340, y: 262 };
const ramli = function* (t, w) {
  const him = takes(t, "guard");
  w.extras = () => [put(ladder, { x: LAMP.x + 9, y: LAMP.y - 1 })];
  yield t.goes(him, LAMP.x - 24, LAMP.y + 2, 80);
  him.face = "right";
  yield close(t, LAMP, 92);
  yield t.says(him, "I was only passing.", "calm");
  yield t.says(t.me, "With a ladder?");
  yield t.says(him, "The ladder was also passing.", "shy");
  yield 0.6;
  yield t.says(him, "That lamp’s been flickering since March.", "calm");
  yield t.says(him, "You walk under it every night. You never reported it.", "calm");
  yield t.says(t.me, "I didn’t want to bother anybody.");
  yield 1;
  yield t.says(him, "I know. I kept a form ready, for when you’d ask.", "calm");
  yield t.says(t.me, "And?");
  yield t.says(him, "I got tired of waiting.", "warm");
  came(t, "guard");
  w.extras = null;
  show(him, ladder, [4, -14]);
  yield t.goes(him, LAMP.x - 200, 240, 44);
};

const PRINT = { x: 1240, y: 174 };
const GLASS = { x: 1240, y: 224 };
const laila = function* (t, w) {
  const her = takes(t, "photographer");
  w.extras = () => [put(portrait, PRINT, { z: 176 })];
  yield close(t, GLASS, 104);
  yield t.says(her, "Don’t look at the window.", "shy");
  yield* press(t, w, GLASS.x, GLASS.y, "Look at the window", 40);
  t.me.face = "up";
  yield 1;
  yield t.says(t.me, "That’s me.");
  yield t.says(her, "By the sea wall. You were holding a receipt up to the lamp.", "calm");
  yield 1.2;
  yield t.says(t.me, "I look all right.");
  yield t.says(her, "You look like you. It’s the only one where you didn’t know I was there.", "warm");
  const a = yield* talks(t, her, `[curious] So? Up, or down?
    ? Leave it up. => [happy] Good. I’d already done the frame. @ans-up
    ? I’d rather not be in a window. => [calm] Then it comes out. It’s yours anyway. @ans-down`);
  if (a === "down") {
    w.extras = null;
    t.on.flag("own-photo");
    t.reach(PRINT.x, PRINT.y, portrait, "pick");
    yield 1;
  }
  came(t, "photographer");
};

const PARKED = { x: 92, y: 336 };
const rides = function* (t, w, him) {
  yield* press(t, w, PARKED.x + 20, PARKED.y, "Ask about a lift", 46);
  if (t.bike.on || t.trip || t.company()) return;
  const choice = yield* talks(t, him, `[calm] Back to the street?
    ? I’ll ride with you. => [happy] Feet up. @ans-ride
    ? I’ll walk. => [warm] All right. I’ll see you there. @ans-walk`);
  if (choice !== "ride" || t.bike.on || t.trip || t.company()) return;
  t.on.engine(0.5);
  yield 0.4;
  t.visit("street");
  yield 9;
};
const bikes = (t, w) => {
  w.extras = () => [put(ojek, PARKED)];
  return t.actor("driver", PARKED.x + 34, PARKED.y + 6, { mute: true, face: "right", mood: "calm" });
};
const yusri = function* (t, w) {
  const him = bikes(t, w);
  yield close(t, PARKED, 130);
  yield t.says(him, "Town?", "calm");
  yield t.says(t.me, "Were you waiting for me?");
  yield t.says(him, "No! ... The engine was.", "shy");
  yield 0.6;
  yield t.says(him, "It’s a long way back, and you never ask anybody.", "warm");
  yield t.says(t.me, "How much is it?");
  yield t.says(him, "Put that away.", "calm");
  came(t, "driver");
  yield* rides(t, w, him);
};
const lift = function* (t, w) {
  const him = bikes(t, w);
  yield close(t, PARKED, 130);
  yield t.says(him, "Town?", "happy");
  yield* rides(t, w, him);
};

// The one who doesn't come when she's called.
const walks = (goat, to, pace) => (dt) => {
  const [dx, dy] = [to.x - goat.x, to.y - goat.y];
  const d = Math.hypot(dx, dy);
  goat.moving = d > 3;
  if (!goat.moving) return true;
  goat.dir = dx < 0 ? -1 : 1;
  const go = Math.min(d, pace * dt);
  Object.assign(goat, { x: goat.x + (dx / d) * go, y: goat.y + (dy / d) * go });
  return false;
};
const lostHere = (t, id) =>
  t.lost().filter((r) => r.scene === t.sceneId && (!id || r.id === id)).sort((a, b) => Math.hypot(a.x - t.me.x, a.y - t.me.y) - Math.hypot(b.x - t.me.x, b.y - t.me.y))[0];
const eleven = function* (t, w) {
  const goat = { x: t.me.x + 380, y: 326, dir: -1, moving: true };
  let note = true;
  w.extras = (time) => [drawGoat(goat, time), ...(note ? [put(tag, { x: goat.x + goat.dir * 9, y: goat.y - 9 }, { z: goat.y + 1 })] : [])];
  yield (dt) => walks(goat, { x: t.me.x + 34, y: Math.min(t.me.y + 2, 340) }, 78)(dt);
  goat.moving = false;
  t.hear(goat, "goat");
  yield 0.8;
  yield t.says(t.me, "... You’re a long way from the crossroad.");
  let read = false;
  w.act = { x: goat.x, y: goat.y, r: 54, verb: "Read the note on her bell", run: () => (read = true) };
  yield () => read;
  w.act = null;
  note = false;
  t.reach(goat.x, goat.y - 10, tag, "pick");
  yield 1;
  yield t.says(t.me, "“This is Eleven. She knows the way home. I wanted to see if she’d go to you.”");
  yield 0.8;
  yield t.says(t.me, "Hello, Eleven.");
  t.hear(goat, "goat");
  came(t, "keeper");
  yield 1.4;
  const r = lostHere(t);
  if (r) yield* stands(t, goat, r);
  else yield walks(goat, { x: goat.x + 520, y: 330 }, 70);
};
// She has found something of his, and she stays with it until he comes.
function* stands(t, goat, r) {
  const current = () => sameReceipt(r,lostHere(t,r.id));
  const approach = walks(goat, { x:r.x + 24, y:r.y + 2 },74);
  yield dt => !current() || approach(dt);
  Object.assign(goat,{moving:false,dir:-1});
  let sec = 80;
  yield dt => !current() || (sec -= dt) < 0;
  // She goes back to the verge instead of calling at an empty patch of pavement.
  if (current()) t.hear(goat,"goat");
  else {
    yield walks(goat,{x:goat.x+32,y:330},52);
    goat.moving=false;
    yield 1.4;
  }
  yield walks(goat,{x:goat.x+420,y:330},66);
}
const found = function* (t, w) {
  const r = lostHere(t);
  if (!r) return;
  const goat = { x: r.x + 24, y: r.y + 2, dir: -1, moving: false };
  w.extras = (time) => [drawGoat(goat, time)];
  yield* stands(t, goat, r);
};

const DARKEST = { x: 1128, y: 330 };
const dian = function* (t) {
  const her = t.actor("stars", DARKEST.x, DARKEST.y, { mute: true, face: "up", mood: "calm" });
  yield close(t, DARKEST, 84);
  yield t.says(her, "You’ve got too many lamps.", "calm");
  yield t.says(t.me, "You came down.");
  yield t.says(her, "Once. I wanted to see it from underneath.", "shy");
  yield 0.8;
  yield t.says(her, "This is the darkest bit. I tried all of them.", "calm");
  yield 1;
  yield t.says(her, "Which one’s your window?", "curious");
  t.me.face = "left";
  yield t.says(t.me, "Over there. The one that’s on.");
  yield 1.2;
  yield t.says(her, "I can see that from the hill. I’ve got it on the chart.", "surprised");
  yield t.says(t.me, "As what?");
  yield t.says(her, "I didn’t know it was a window.", "warm");
  came(t, "stars");
  yield 2.4;
  yield t.says(her, "I’m going back up. It’s nicer when I know who it is.", "warm");
};
// What the sky really is going to do next: she can see it coming from up there.
const AHEAD = [
  [/rain|storm|drizzle/, "There’s rain behind the hill. You’ll have it in town before me."],
  [/snow|flurry|frost|blizzard|chill/, "It’s getting colder up there. The stars have gone sharp."],
  [/fog|mist/, "It’ll be fog next. It’s already sitting on the water."],
  [/wind|breeze/, "There’s wind coming. Hold on to your papers."],
  [/overcast/, "Cloud next. I’ll have to do it from memory."],
  [/clear/, "It’s going to clear. Look up when you get to the bottom."],
  [/haze/, "There’s a haze coming. See how the lamps soften on the way down."],
  [/./, "Watch the sky on the way down. It’s changing."],
];
const forecast = function* (t) {
  const her = takes(t, "stars");
  yield close(t, her, 84);
  const next = nextSky(t);
  if (!next) return;
  yield t.says(her, AHEAD.find(([re]) => re.test(next))[1], "calm");
  yield 1.5;
};

// Only a completed hand-off changes the saved reply. Leaving the street
// or a story interruption leaves the envelope for next time.
const delivery = function* (t) {
  const id = replyFor(t, "waiting");
  const route = replyRoute(t, id);
  if (!route || !calm(t) || !isMet(id, t.flags)) return;
  const { from, to } = route;
  const start = t.free(from.x, from.y + 16);
  const him = t.actor("rider", start.x, start.y, { mute: true, face: "up", mood: "calm" });
  show(him, envelope);
  yield 0.5;
  const walk = t.goes(him, to.x, to.y + 14, 72);
  const eligible = () => calm(t) && isMet(id, t.flags) && replyRoute(t, id);
  let left = 15;
  yield dt => !eligible() || (left -= dt) <= 0 || walk(dt);
  if (!eligible() || left <= 0 || Math.hypot(him.x - to.x, him.y - to.y) > 32) return;
  Object.assign(him, { moving: false, face: "up", step: 0 });
  t.wag(him, "offer");
  yield 0.7;
  if (!eligible()) return;
  free(him);
  t.set("replies", { ...t.vars.replies, [id]: "delivered" });
  if (t.onScreen(him)) {
    t.on.sound("paper");
    yield t.says(him, "For " + addresses[id].name + ". From Sebas.", "warm");
  }
  yield t.goes(him, to.x, to.y, 48);
};

const writable = t => {
  if (!t || t.cut || t.caller || t.vars.mail || !calm(t)) return null;
  const id = replyFor(t, "unwritten");
  return id && isMet(id, t.flags) ? id : null;
};

const BOX = { x: 440, y: 402 };
const karim = function* (t) {
  const him = t.actor("rider", BOX.x, BOX.y, { mute: true, face: "down", mood: "calm" });
  yield close(t, BOX, 76);
  yield t.says(him, "Mr Sebas. There is one for you.", "calm");
  show(him, envelope);
  yield 0.5;
  yield t.says(him, "It has a sender on it. I checked it twice.", "calm");
  yield close(t, him, 40);
  yield* gives(t, him, t.me, envelope);
  yield 1.2;
  yield t.says(t.me, "“Dear Sebas. I have carried these for forty years and I never wrote one. It is harder than it looks. Karim.”");
  yield 1.6;
  yield t.says(him, "I wanted to see one being opened. They always shut the door first.", "shy");
  yield t.says(t.me, "I’ll write back.");
  yield t.says(him, "Then I will have to deliver it to myself.", "laughing");
  came(t, "rider");
  yield 1.4;
};

// `every`: so many doors between one time and the next, once it's a habit.
const HERE = {
  fisher: { at: "street", play: usman },
  barista: { at: "warung", when: coffeeFree, play: hamdan, again: cupLeft, every: 6 },
  guard: { at: "street", play: ramli },
  photographer: { at: "street", play: laila },
  driver: { at: "crossroad", play: yusri, when: canLift, again: lift, every: 4 },
  keeper: { at: "street", play: eleven, again: found, every: 4, still: (t) => lostHere(t) },
  stars: { at: "street", play: dian, again: forecast, up: "hill", every: 3, still: t => Boolean(nextSky(t)) },
  rider: {
    at: "street", play: karim, when: (t) => on(t, "pk"), again: delivery, every: 1,
    still: t => Boolean(replyRoute(t, replyFor(t, "waiting"))),
  },
};
const LODGERS = new Set(["fisher", "barista", "guard", "photographer"]);

// --------------------------------------------------------------- at his own door
const DOOR = { x: 256, y: 312, mark: [256, 284] };
function* opening(t, id, more) {
  yield t.goes(t.me, 224, 306, 84);
  t.me.face = "right";
  yield 0.3;
  t.on.sound("door");
  const p = t.actor(id, 256, 328, { face: "up", mood: "shy", ...more });
  yield t.goes(p, 256, 306, 46);
  Object.assign(p, { face: "left", step: 0, moving: false });
  yield 0.4;
  return p;
}
function* leaves(t, p) {
  yield t.goes(p, 256, 328, 54);
  t.on.sound("door");
  p.vanish = true;
}
const fikri = function* (t) {
  const boy = yield* opening(t, "courier", { mood: "excited" });
  t.wag(boy,"foot");
  yield 0.55;
  Object.assign(boy,{moving:false,step:0});
  yield t.says(boy, "I rang twice! And I stood here!", "excited");
  yield t.says(t.me, "I heard.");
  yield t.says(boy, "I didn’t bring anything. I wanted to see what happens after the bell.", "shy");
  const a = yield* talks(t, boy, `[curious] What happens?
    ? Somebody says come in. => [surprised] ... In? @ans-in
    ? This. Somebody opens it. => [warm] That’s all? ... That’s nice, though. @ans-door`);
  if (a === "in") {
    yield t.goes(boy, 280, 262, 40);
    boy.face = "up";
    yield 1.6;
    yield t.says(boy, "It’s so quiet. I only know the doors.", "surprised");
    yield 1.4;
    yield t.says(t.me, "You can sit down.");
    yield t.says(boy, "I’m standing still! That’s already a lot!", "laughing");
    yield 1;
  }
  yield t.says(boy, "If you’ve ever got something that has to go BACK, I’ll take it. I always go back empty.", "happy");
  came(t, "courier");
  yield* leaves(t, boy);
};
const salmah = function* (t) {
  const { me } = t;
  t.on.sound("door");
  const her = t.actor("nenek", 256, 328, { face: "up", mood: "smug" });
  yield t.goes(her, 372, 296, 46);
  Object.assign(her, { face: "right", step: 0, moving: false });
  me.face = t.toward(me, her);
  yield t.says(me, "Nek? You didn’t knock.");
  yield t.says(her, "I’d have had to wait, then.", "smug");
  yield pose(her, { hand: [16, -20], lean: 5 }, 0.4);
  t.on.sound("tap");
  yield 0.7;
  yield t.says(her, "One pan. ONE. And it’s clean, so that’s worse.", "worried");
  free(her);
  const a = yield* talks(t, her, `[calm] I’m not staying.
    ? You can stay. => [warm] I know I can. That’s why I needn’t. @ans-stay
    ? It’s late, Nek. => [calm] Then I’ll be quick. @ans-late`);
  yield t.goes(me, 330, 268, 70);
  yield t.goes(her, 352, 270, 46);
  her.face = "left";
  me.face = "right";
  yield t.says(her, "Arm.", "calm");
  yield pose(her, { hand: [16, -28], lean: 3 }, 0.4);
  t.on.sound("cloth");
  yield a === "stay" ? 3.4 : 1.8;
  yield t.says(her, "That sleeve’s hanging on one thread. What do you do in this coat?", "worried");
  yield t.says(me, "I work late.");
  yield 0.8;
  yield t.says(her, "... Hm. Hold still, then.", "calm");
  yield 2;
  free(her);
  sew(t);
  came(t, "nenek");
  yield t.says(her, "When it’s torn again, you come to the bench. Don’t say you fell.", "warm");
  yield* leaves(t, her);
};
const naufal = function* (t) {
  yield* picksUp(t, paper);
  const prompt = paperQuestion(t);
  yield t.says(t.me, prompt ? "“" + prompt + "”" : "“Which number didn’t you want to check?”");
  yield 1.2;
  t.on.sound("door");
  yield 0.8;
  yield t.says(t.me, "There’s nobody on the stairs. ... He’s put a page number on it.");
  yield 0.6;
  yield t.says(t.me, prompt ? "I’ll keep this beside the evidence." : "The February one. I didn’t want to check the February one.");
  came(t, "student");
};
function* picksUp(t, img) {
  yield t.goes(t.me, 256, 310, 78);
  t.me.face = "down";
  t.reach(256, 326, img, "pick");
  yield 0.9;
  t.on.sound("paper");
  yield 0.5;
}
const wening = function* (t) {
  const them = yield* opening(t, "archivist");
  show(them, book, [8, -26]);
  yield t.says(them, "It’s only me. From the archive.", "shy");
  yield t.says(t.me, "You’re outside.");
  yield t.says(them, "I put the sign on the desk. “Back soon.” I’d never used it.", "shy");
  yield 0.6;
  yield t.says(them, "This isn’t about money. I thought you might like one that isn’t.", "warm");
  yield* gives(t, them, t.me, book);
  const a = yield* talks(t, them, `[curious] Is that your shelf?
    ? Have a look. => [surprised] May I? @ans-in
    ? It isn’t in any order. => [warm] I wasn’t going to say anything. @ans-door`);
  if (a === "in") {
    yield t.goes(them, 74, 146, 58);
    them.face = "up";
    yield 1.8;
    yield t.says(them, "What’s the order?", "curious");
    yield t.says(t.me, "When I read them.");
    yield 1.4;
    yield t.says(them, "... I’d never have thought of that.", "warm");
    yield 1.6;
    yield t.goes(them, 256, 306, 58);
    Object.assign(them, { face: "left", step: 0, moving: false });
  }
  yield t.says(them, "I write the town down, in the evenings. What happens in it. It’s on the desk, if you’ve missed something.", "calm");
  came(t, "archivist");
  yield* leaves(t, them);
};
const home = (id, says, play, more) => ({ id, key: `come-${id}`, at: DOOR, verb: "Open the door", sound: "knock", wait: 5, says, play, when: (t) => ready(t, id), ...more });
export const ATHOME = [
  home("courier", ["It’s me! It’s Fikri! I’m still here!", "I’m NOT running! I’m standing!", "Okay! I stood for ages! Good night!"], fikri, { sound: "bell" }),
  // She has never waited for a door in her life.
  home("nenek", [], salmah, { enters: true, wait: 7 }),
  home("student", null, naufal, { sound: "paper", verb: "Pick up the sheet of paper", under: paper }),
  home("archivist", ["... Hello?", "It’s all right if it’s not a good time.", "I’ll go back, then. It’s fine. Shh."], wening, { sound: "tap" }),
];

// ------------------------------------------------------------------ whose turn
const came = (t, id) => {
  t.on.flag(`came-${id}`);
  t.on.flag(`brave-${id}`);
  mark(t, "again", id);
  mark(t, "came", id);
  t.set("cameAt", doors(t.vars));
};
const quiet = (t) => t.vars.cameAt === undefined || t.vars.cameAt === null || doors(t.vars) - t.vars.cameAt >= 2;
// Not the same evening. Long enough that he has stopped thinking about it.
const LATER = 3;
export const ready = (t, id) => on(t, `gift-${id}`) && !on(t, `came-${id}`) && quiet(t) && ago(t.vars, "gave", id) >= LATER && ago(t.vars, "called", id) >= 7 && t.vars.gave?.[id] !== undefined;
const present = (t, id) => !LODGERS.has(id) || t.people().some((p) => p.id === id && !p.trek && !p.led && !p.lying);

// At every door: who is there already, before he sees the room.
export function arriving(t, from) {
  t.come = null;
  for (const id of [...Object.keys(HERE), ...ATHOME.map((q) => q.id)])
    if (on(t, `gift-${id}`) && t.vars.gave?.[id] === undefined) mark(t, "gave", id);
  if (!calm(t)) return;
  if (t.sceneId === "home") slides(t);
  if (t.wetness) return;
  const candidates = [];
  for (const [id, h] of Object.entries(HERE)) {
    const first = h.at === t.sceneId && ready(t, id) && (!h.when || h.when(t, from));
    const again = !first && h.again && on(t, `came-${id}`) && (h.up || h.at) === t.sceneId && ago(t.vars, "again", id) >= h.every && (!h.still || h.still(t)) && (h.up || !h.when || h.when(t, from));
    if ((first || again) && present(t, id)) candidates.push({ id, play: first ? h.play : h.again, first });
  }
  t.come = nextVisitor(candidates, t.vars.lastVisitor?.[t.sceneId]);
  if (t.come && candidates.length > 1)
    t.set("lastVisitor", { ...t.vars.lastVisitor, [t.sceneId]: t.come.id });
}
// The test room asks for one by name, and skips the waiting.
export function invite(t, id, repeat = false) {
  const h = HERE[id];
  if (h) t.come = { id, play: repeat ? h.again : h.play, first: !repeat };
  else t.expected = `come-${id}`;
}
export const visits = () => [...Object.entries(HERE).map(([id, h]) => ({ id, at: h.at, up: h.up || h.at, again: Boolean(h.again) })), ...ATHOME.map((q) => ({ id: q.id, at: "home" }))];
// road.js asks this as soon as it runs.
export function comes(t) {
  const c = t.come;
  if (!c) return null;
  t.come = null;
  const w = { e: { id: `come-${c.id}`, at: t.sceneId }, cue: 0, met: true, come: c.id };
  // If he walks on, they'll try some other time, and nobody queues up behind them.
  mark(t, c.first ? "called" : "again", c.id);
  if (c.first) t.set("cameAt", doors(t.vars));
  w.run = c.play(t, w);
  return w;
}

// --------------------------------------------------------- what's under the door
// Post, once the postman has started something. Short, and from people he knows.
const LETTERS = [
  ["cook", "“I tried writing it quietly. The boy did thirty tonight. Zul.”"],
  ["nenek", "“Eat something green. This is not a request. Salmah.”"],
  ["fisher", "“Two today. Small.” ... That’s all of it. He’s drawn the fish."],
  ["courier", "“I’M DELIVERING THIS ONE MYSELF BUT YOU’RE NOT IN. Fikri.”"],
  ["nurse", "“Slept six hours. Thought you’d want it in writing. Mutia.”"],
  ["barista", "“The big cup’s dry again. That’s a complaint. Hamdan.”"],
  ["guard", "“All quiet. One light on at quarter past two. No action needed. Ramli.”"],
  ["photographer", "“You blinked. I kept it. Laila.”"],
  ["driver", "It’s a postcard. The picture’s a petrol station. “I GOT THIS FAR. Yusri.”"],
  ["student", "“Page two hundred and one. I’m not telling you what’s on it. Naufal.”"],
  ["archivist", "“Your line in the book is still empty. There’s no hurry. Wening.”"],
  ["keeper", "“Eleven. All eleven. Rosna.”"],
  ["stars", "“Your light was off on Tuesday. I hope you were asleep. Dian.”"],
];
const POST = 5;
const STUCK = 12;
// One good question when nothing has moved for a while. Never the answer.
function slides(t) {
  const b = beat(t.flags);
  if (t.vars.moved?.b !== b) t.set("moved", { b, at: doors(t.vars) });
  if (t.vars.mail) return;
  if (on(t, "came-student") && paperQuestion(t) && doors(t.vars) - t.vars.moved.at >= STUCK) {
    t.set("moved", { b, at: doors(t.vars) });
    t.set("noteQuestion",paperQuestion(t));
    return t.set("mail", "ask");
  }
  if (!on(t, "came-rider") || ago(t.vars, "again", "rider") < POST) return;
  const next = LETTERS.find(([id]) => isMet(id,t.flags) && mayDeliver(t,id));
  if (!next) return;
  mark(t, "again", "rider");
  t.set("mail", next[0]);
}
function* reads(t) {
  const id = t.vars.mail;
  yield* picksUp(t, id === "ask" ? paper : envelope);
  t.set("mail", 0);
  if (id === "ask") {
    const text=t.vars.noteQuestion || paperQuestion(t) || "What would you like to check next?";
    t.set("noteQuestion",null);
    yield t.says(t.me,"It’s his handwriting. “" + text + "”");
    return;
  }
  if (!LETTERS.some(([key])=>key===id) || (t.vars.letters || []).includes(id)) return;
  t.set("letters", [...(t.vars.letters || []), id]);
  yield t.says(t.me, LETTERS.find(([k]) => k === id)[1]);
  if (Object.hasOwn(addresses, id)) yield t.says(t.me, "There’s paper by the kettle. I could write back.");
}

// ------------------------------------------------------------- in passing, later
// The plate goes back with somebody who always goes back empty.
const plate = function* (t) {
  const old = t.people().find((p) => p.id === "courier");
  if (!old || !canReturnPlate(t.flags)) return;
  const boy = t.actor("courier", old.x, old.y, { mood: "excited" });
  t.me.face = t.toward(t.me, boy);
  yield* gives(t, t.me, boy, image({ id: "zulplate", art: "zulplate" }));
  yield t.says(boy, "One plate, going BACK! I’ve never done this direction!", "excited");
  t.on.flag("zul-back");
  t.on.flag("fik-back");
  t.hand("courier", boy.x, boy.y);
};
// Which side of her there's room on. Somebody else may be sitting with her.
const spare = (t, her) => [32, -32].find((d) => !t.people().some((p) => p.id !== her.id && p.id !== "cat" && Math.hypot(p.x - her.x - d, p.y - her.y) < 26));
const roomBy = (t, id) => {
  const her = t.people().find((p) => p.id === id);
  return Boolean(her) && spare(t, her) !== undefined;
};
const sews = function* (t) {
  const old = t.people().find((p) => p.id === "nenek");
  const by = spare(t, old) ?? 32;
  const her = t.actor("nenek", old.x, old.y, { sit: old.sit, above: old.above, mood: "worried" });
  const side = t.free(her.x + by, her.y + 2);
  yield t.goes(t.me, side.x, side.y, 66);
  t.me.face = by > 0 ? "left" : "right";
  yield t.says(her, "What was it this time?", "worried");
  yield t.says(t.me, "I fell.");
  t.on.sound("cloth");
  yield 2;
  yield t.says(her, "On somebody, by the look of it. ... There. Double thread.", "calm");
  sew(t);
  t.on.flag("nek-mend");
  t.hand("nenek", her.x, her.y);
};
export const FAVOURS = [
  { id: "courier", r: 160, play: plate, when: (t) => on(t, "came-courier") && canReturnPlate(t.flags), says: ["[excited] Is that Bang Zul’s plate? I’m going that way! I’ll take it BACK!"] },
  { id: "nenek", r: 150, play: sews, when: (t) => on(t, "came-nenek") && Boolean(t.vars.torn) && !t.vars.mended && roomBy(t, "nenek"), says: ["[calm] That sleeve. Come here."] },
];

// What Pak Ramli has in his log tonight: who is where. Only people he knows.
export const whereabouts = (t, scene) => [...new Set(t.scenes[scene].people.filter((p) => isMet(p.id, t.flags) && p.id !== "cat" && (!p.when || p.when(t))).map((p) => p.id))];

// ------------------------------------------------------------ what's there for good
export function belongings(scenes) {
  const { street, archive, home: room } = scenes;
  const has = (t, f) => Boolean(t) && on(t, f) && `came-${t.way?.come}` !== f;
  street.items.push(
    { img: (_, __, t) => (has(t, "came-fisher") ? rod : null), ...ROD },
    { img: (_, __, t) => (has(t, "came-photographer") && !on(t, "own-photo") ? portrait : null), ...PRINT },
  );
  street.props.push(
    {
      id: "own-rod", x: 280, y: 413, reach: 26, mark: [274, 380], verb: "Fish with your own rod",
      gone: (_, t) => !has(t, "came-fisher") || !atRod(t),
      act: (_, t) => { if (has(t,"came-fisher") && atRod(t)) t.outing("fisher"); return [null,null]; },
    },
    {
      id: "own-photo", x: GLASS.x, y: GLASS.y, reach: 22, quiet: true, mark: [PRINT.x, 148], verb: "Look at the photograph of you",
      gone: (_, t) => !has(t, "came-photographer") || on(t, "own-photo"),
      // She never looks at the background. He does.
      act: (_, t) => {
        const r = t.lost().find((q) => SEEN[q.scene]);
        if (!r && t.got.has(t.vars.photoHint)) return ["paper","I found the paper. Now I notice the light on my sleeve. She caught me smiling."];
        if (r && t.vars.photoHint !== r.id) t.set("photoHint", r.id);
        return ["paper", r ? `There’s something small and white behind me, out of focus. ${SEEN[r.scene]}` : "Just me, and a lamp, and the sea. Nothing in the background tonight."];
      },
    },
  );
  archive.props.push({
    id: "daybook", x: 252, y: 146, reach: 26, mark: [240, 108], verb: "Read what happened in town",
    gone: (_, t) => !has(t, "came-archivist"),
    act: (_, t) => { t.on.arrive("daybook"); return [null, null]; },
  });
  room.items.push({ img: (_, __, t) => writable(t) ? paper : null, x: 350, y: 306, above: 20 });
  room.props.push({
    id: "reply", x: 350, y: 304, reach: 24, mark: [350, 284],
    gone: (_, t) => !writable(t),
    verb: (_, t) => "Write back to " + (addresses[writable(t)]?.name || "a neighbour"),
    act: (_, t) => {
      const id = writable(t);
      if (!id) return [null, null];
      t.set("replies", { ...t.vars.replies, [id]: "waiting" });
      return ["paper", "“" + addresses[id].note + "” I’ll leave it for Pak Karim."];
    },
  });
  const lies = (t) => (t.vars.mail ? (t.vars.mail === "ask" ? paper : envelope) : t.caller?.who.under || null);
  room.items.push({ img: (_, __, t) => (t && !t.cut ? lies(t) : null), x: 256, y: 328, above: -20 });
  room.props.push({
    id: "mail", x: 256, y: 312, reach: 34, first: true, mark: [256, 300],
    verb: (_, t) => (t.vars.mail === "ask" ? "Pick up the sheet of paper" : "Pick up the letter"),
    gone: (_, t) => !t.vars.mail || Boolean(t.cut || t.caller),
    act: (_, t) => (t.direct(reads), [null, null]),
  });
}
const SEEN = {
  home: "That’s my own floor. She must have taken it through the window.",
  gallery: "That’s the wall with my pictures on it.",
  archive: "That’s one of the green lamps in the archive.",
  warung: "Those are the tiles in the warung.",
};
