// Who comes to his door in the nights after she has gone. The cook is the
// first, and he only comes once somebody has been left in peace for a whole
// night. The other three have a night each. Whoever isn't let in goes home.
import { image, parcels } from "../../bag.js";
import { gives } from "../duet.js";
import { HELD, free } from "../selasa/gerak.js";
import { sprite } from "../brush.js";

const on = (t, f) => t.flags.has(f);
const holding = (img) => (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 3 - img.height));
export function* talks(t, p, text) {
  t.answer = null;
  yield t.offers(p, text);
  yield () => !t.held;
  t.words = null;
  const a = t.answer;
  t.answer = null;
  return a;
}
// He goes to the door, and there is somebody in it.
function* lets(t, id, mood, img) {
  const { me } = t;
  yield t.goes(me, 224, 306, 84);
  me.face = "right";
  yield 0.3;
  t.on.sound("door");
  const p = t.actor(id, 256, 328, { face: "up", mood });
  if (img) {
    p.act = { ...HELD, kind: "pose", hand: [10, -28] };
    p.act.paint = holding(img);
  }
  yield t.goes(p, 256, 306, 46);
  Object.assign(p, { face: "left", step: 0, moving: false });
  yield 0.4;
  return p;
}
function* goes(t, p) {
  if (p.sit) Object.assign(p, t.free(p.x, p.y + 14), { sit: null, above: 0 });
  yield t.goes(p, 256, 328, 58);
  t.on.sound("door");
  p.vanish = true;
}

// ------------------------------------------------------------- the first knock
const FED = `[worried] You’re in. ... I could hear you being quiet.
  > I wasn’t going to open.
  [shy] I know. I was going to stand here a bit longer.
  [calm] I gave you the paper, and I didn’t say anything. I burned four sticks looking at your window.`;
const PASSED = `[worried] You’re in. ... I could hear you being quiet.
  > I wasn’t going to open.
  [shy] I know. I was going to stand here a bit longer.
  [calm] I didn’t see you at the stall. I burned four sticks looking at your window.`;
const REST = `> Who’s at the grill?
  [calm] The fisherman. He only has to turn them.
  ? Thank you. => [warm] It’s two portions. You don’t have to eat both. @ans-take
  ? I’m not hungry. => [warm] I know. It’s not for hungry. @ans-take
  ? Can you leave it on the handle? => [warm] All right. It’s on the handle. @ans-handle`;
const TABLE = `[shy] I’ve put the chairs out. I didn’t call anybody. It’s only that they’re out.
  ? I’ll come. => [warm] There’s no time on it.
  ? I don’t know. => [calm] That’s fine. They’ll still be out.
  + kn`;
export function* knocks(t) {
  const img = image({ id: "wrapped", art: "sate" });
  const cook = yield* lets(t, "cook", "worried", img);
  const a = yield* talks(t, cook, `${on(t, "kn-food") ? FED : PASSED}\n${REST}`);
  free(cook);
  if (a === "handle") {
    t.on.sound("bag");
    t.set("handle", 1);
  } else {
    yield* gives(t, cook, t.me, img);
    t.on.flag(`zul-w${parcels(t.flags) + 1}`);
  }
  yield* talks(t, cook, TABLE);
  t.on.flag("kn");
  t.dare(1);
  yield* goes(t, cook);
}

// ------------------------------------------------------------------- Nenek
const SACK = sprite(16, 15, (b) => b.r(2, 2, 12, 13, "#1d1724").r(3, 3, 10, 11, "#b98a5a").r(3, 3, 3, 11, "#d1a878").r(5, 0, 6, 3, "#1d1724").r(6, 1, 4, 2, "#8a5f42").r(8, 7, 4, 1, "#8a5f42").r(5, 11, 5, 1, "#8a5f42"));
export function* potatoes(t) {
  t.on.flag("vis-nenek");
  const p = yield* lets(t, "nenek", "calm", SACK);
  const a = yield* talks(t, p, `[calm] I’m not visiting. I’m resting my knees, and your floor happens to be here.
    ? Come in, Nek. => [warm] Two minutes. @ans-in
    ? I’m on my way out, Nek. => [calm] Good. Then hold this. @ans-no`);
  if (a === "in") {
    yield t.goes(p, 350, 300, 40);
    Object.assign(p, { x: 350, y: 322, sit: "front", above: 5, face: "down", step: 0, moving: false });
    t.on.sound("sit");
    yield t.goes(t.me, 312, 302, 60);
    t.me.face = "right";
    yield 2;
    yield* talks(t, p, `[calm] When my husband died, everybody asked me how I was.
      > What did you say?
      [calm] “Fine.” They went home. One woman didn’t ask. She came in and peeled potatoes.
      (She looked at the stove for a while.)
      [warm] I can’t tell you what anybody said that week. I remember the potatoes.`);
    yield 1;
    Object.assign(p, t.free(334, 304), { sit: null, above: 0 });
  }
  free(p);
  yield* gives(t, p, t.me, SACK);
  yield t.says(p, "They keep. You don’t have to do anything with them tonight.", "warm");
  yield* goes(t, p);
}

// ------------------------------------------------------------------ the courier
const BOX = sprite(20, 15, (b) => b.r(0, 0, 20, 15, "#1d1724").r(1, 1, 18, 13, "#b98a5a").r(1, 1, 18, 4, "#d1a878").r(9, 1, 2, 13, "#e7d8b8").r(3, 8, 4, 3, "#f2e4c4"));
export function* box(t) {
  t.on.flag("vis-courier");
  const p = yield* lets(t, "courier", "shy", BOX);
  yield* talks(t, p, `[happy] Delivery!
    > I haven’t ordered anything.
    [shy] No. I know. There’s nothing in it.
    > ... Then what is it?
    [worried] I didn’t know how to knock without a box.
    ? It’s a good box. => [happy] It’s my best one! Look at the CORNERS!
    ? You can just knock. => [surprised] Just KNOCK? With what? With my HAND?`);
  free(p);
  yield* gives(t, p, t.me, BOX);
  yield t.says(p, "Sign here. ... No, don’t. It’s fine. I trust you.", "warm");
  yield* goes(t, p);
}

// ------------------------------------------------------------------ the student
export function* types(t) {
  t.on.flag("vis-student");
  const p = yield* lets(t, "student", "shy");
  const a = yield* talks(t, p, `[shy] The warung’s loud. Can I work here for a bit? I won’t talk.
    ? Come in. => [warm] I’ll take the floor. I think better on a floor. @ans-in
    ? Not tonight. => [calm] That’s fine. I’ll try the stairs. @ans-no`);
  if (a === "in") {
    yield t.goes(p, 330, 262, 60);
    Object.assign(p, { sit: "front", face: "down", step: 0, moving: false });
    t.on.sound("sit");
    yield t.goes(t.me, 268, 268, 60);
    t.me.face = "right";
    for (const n of [5, 3, 6]) {
      for (let i = 0; i < n; i++) {
        t.on.sound("tap");
        yield 0.13 + (i % 3) * 0.07;
      }
      yield 0.8;
    }
    t.think("Somebody’s typing in my house, and it isn’t me.");
    yield 3.2;
    yield* talks(t, p, `[calm] Bang. Is this the part where it gets better?
      ? I don’t know yet. => [warm] Okay. That’s an honest error bar.
      ? It’s louder, at least. => [laughing] It’s ONE person typing!`);
    yield 0.6;
  }
  yield* goes(t, p);
}
