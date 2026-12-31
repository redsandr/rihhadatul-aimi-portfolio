// The satay stall, once he comes as somebody who can be seen. On Wednesday the
// food came through a door that was hardly open. Now there's a stool next to
// it. He can sit down, have it wrapped, or walk on, and the cook remembers
// which. Nobody becomes a friend by it, and nothing goes in the notes.
import { usualOrder } from "../neighbours.js";
import { isMet } from "../bonds.js";
import { image, parcels } from "../bag.js";
import { laid } from "../supper.js";
import { nextTalk } from "../talk.js";
import { sprite } from "./brush.js";
import { gives, into } from "./duet.js";
import { doors } from "../pace.js";
import { low } from "./nights.js";
import { HELD, free, pose } from "./selasa/gerak.js";

const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const STOOL = { x: 836, y: 414 };
const GRILL = { x: 716, y: 384 };
// Beside the stool, on the side of the pavement.
const BESIDE = { x: 868, y: 418 };

export const dish = [0, 1, 2, 3, 4, 5].map((n) =>
  sprite(22, 10, (b) => {
    b.r(2, 6, 18, 2, "#dfe6ee").r(4, 8, 14, 1, "#9aa4b8");
    for (let i = 0; i < n; i++) b.r(4 + i * 3, 3 + (i % 2), 2, 3, i % 2 ? "#8f4e2c" : "#a8653a").r(4 + i * 3, 1 + (i % 2), 1, 2, "#e7d8b8");
  }),
);
export const holding = (img) => (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 3 - img.height));

// ------------------------------------------------------------------ what is said
// He knows the order by heart. Whether he knows the face depends on who was
// asked about a cat.
const FACE = `[happy] Evening! What can I get you?
  > Two portions. Extra sauce.
  [curious] Two portions, extra sauce.
  (He looks at my sleeve, and then at me.)
  [excited] It’s YOU! You’re the hand behind the door!
  > That’s me. I’m Sebas.
  [happy] Bang Sebas! I’ve never seen the rest of you!
  + met-cook`;
const ASK = `[warm] I was going to wrap yours.
  > You can.
  [warm] I can also get you a plate.`;
const PLATE_TOO = `[warm] I can wrap it, same as always. Or I can get you a plate.`;
// After an order like that he can hardly say he isn't hungry.
const HOME = "? I should get home first. => [warm] Then it’s here when you come back. @ans-no";
const NO = "? Not tonight. => [warm] All right. You know where I am. @ans-no";
const CHOICE = `? I’ll sit down. => [happy] Good! Sit, sit. It’s nearly done. @ans-sit
  ? Wrap it, please. => [warm] One minute. @ans-wrap`;
const AGAIN = {
  sit: `(He’s already got a plate in his hand.)
  [happy] Same stool?
  ? Same stool. => [happy] It’s still warm from the last one. @ans-sit
  ? I’ll take it home tonight. => [warm] Paper it is. @ans-wrap
  ? I’m only passing. => [warm] All right. Another time. @ans-no`,
  wrap: `(He’s already reaching for the paper.)
  [happy] To take home?
  ? Yes, please. => [warm] One minute. @ans-wrap
  ? I’ll sit down tonight. => [surprised] ... Yes? Sit! I’ll find a plate! @ans-sit
  ? I’m only passing. => [warm] All right. Another time. @ans-no`,
};

// ------------------------------------------------------------------ when
const state = (t) => t.vars.piring || { n: 0 };
const calm = (t) =>
  t.sceneId === "street" && on(t, "pro") && !Number(t.vars.fri) && !on(t, "posted") && !t.wetness && !t.trip && !t.feast && !laid(t.know()) && !low(t);
// He has something else to talk about: an errand comes first.
const errand = (t) => Boolean(nextTalk("cook", t.know())?.key);
// Said out loud once, when somebody's close enough to hear it. Never again.
export function calls(t) {
  if (on(t, "zul-call") || (on(t, "t1-sate") && !on(t, "t1")) || t.held || t.cut || t.way?.thread || t.bike.on || !calm(t) || state(t).n) return;
  if (far(t.me, GRILL) > 175) return;
  const cook = t.people().find((p) => p.id === "cook");
  if (!cook || cook.trek || !t.onScreen(cook) || t.bubbles.length || errand(t)) return;
  t.on.flag("zul-call");
  cook.hailed = true;
  t.cry(cook, [isMet("cook", t.flags) ? "[happy] Bang Sebas! There’s a stool free!" : "[happy] Satay! Still hot! Last ones before I turn the coals!"]);
}
// Talking to him: the first time, and once more when he comes back.
export function offer(t, id) {
  if (id !== "cook" || !calm(t) || errand(t)) return null;
  const s = state(t);
  if (!isMet("cook", t.flags) || !s.at) return visit;
  return s.n === 1 && s.at !== t.hop && AGAIN[s.how] ? visit : null;
}

// ------------------------------------------------------------------ the visit
function* visit(t) {
  const cook = t.people().find((p) => p.id === "cook");
  if (!cook) return;
  const s = state(t);
  t.me.face = t.toward(t.me, cook);
  const usual = habit(t);
  const text = s.n && usual ? AGAIN[usual] : isMet("cook", t.flags) ? `${ASK}\n${CHOICE}\n${NO}` : `${FACE}\n${PLATE_TOO}\n${CHOICE}\n${HOME}`;
  const prepare = usual && !cook.act && !cook.trek;
  const gesture = prepare && {
    ...HELD, kind: "pose",
    paint: holding(usual === "sit" ? dish[0] : image({ id: "wrapped", art: "sate" })),
  };
  if (gesture) cook.act = gesture;
  try {
    yield t.offers(cook, text);
    yield () => !t.held;
  } finally {
    if (gesture && cook.act === gesture) free(cook);
  }
  t.words = null;
  const how = t.answer;
  t.answer = null;
  // He walked off in the middle of it, or he said no: that's all the cook knows.
  t.set("piring", { ...s, at: t.hop });
  if (how === "sit") return yield* plate(t);
  if (how === "wrap") return yield* wraps(t);
}
const count = (t, how) => {
  const s = state(t);
  t.set("piring", { ...s, n: s.n + 1, how, at: t.hop, sits: sits(s) + (how === "sit"), packs: packs(s) + (how === "wrap") });
  t.set("visited", { ...t.vars.visited, cook: doors(t.vars) });
};
// What he usually has. A save from before anybody counted knows the last time.
const sits = (s) => s.sits ?? (s.how === "sit" ? s.n : 0);
const packs = (s) => s.packs ?? (s.how === "wrap" ? s.n : 0);
export const habit = (t) => usualOrder(state(t));
// The other thing than usual, and the cook sees it.
const unlike = (t, how) => {
  const s = state(t);
  const usual = habit(t);
  return s.n > 2 && usual !== null && usual !== how && Math.max(sits(s), packs(s)) >= 2;
};
// The cook of this play, standing where the real one stood.
const chef = (t) => {
  const old = t.people().find((p) => p.id === "cook");
  return t.actor("cook", old.x, old.y, { mood: "happy" });
};
function* back(t, cook) {
  yield t.goes(cook, GRILL.x, GRILL.y, 66);
  Object.assign(cook, { face: "down", step: 0, moving: false });
}
export function* plate(t) {
  const { me } = t;
  const first = state(t).n === 0;
  const odd = unlike(t, "sit");
  const cook = chef(t);
  count(t, "sit");
  t.look = { x: 800, y: 396 };
  yield t.goes(me, STOOL.x, STOOL.y + 14, 72);
  t.sit(STOOL.x, STOOL.y, "front");
  yield 0.5;
  // Off the coals and onto a plate, one after the other.
  Object.assign(cook, { face: "down", step: 0, moving: false });
  yield pose(cook, { ...HELD, front: [-6, -25] }, 0.35);
  t.on.sound("sizzle");
  for (const n of [1, 3, 5]) {
    cook.act.paint = holding(dish[n]);
    yield 0.35;
  }
  yield t.goes(cook, BESIDE.x, BESIDE.y, 58);
  Object.assign(cook, { face: "left", step: 0, moving: false });
  yield pose(cook, { hand: [17, -24], lean: 5 }, 0.4);
  t.on.sound("plate");
  Object.assign(me, { eat: "sate", eaten: 0, bite: 1.3 });
  cook.act.paint = null;
  yield pose(cook, { hand: [4, -20], lean: 0 }, 0.35);
  free(cook);
  if (first) yield* nephew(t, cook);
  else {
    yield t.says(cook, odd ? "Not to go tonight? Good. Sit." : sits(state(t)) > 3 && state(t).n % 3 === 0 ? "I don’t give that stool to anybody else any more." : next(t, SHORT), "happy");
    yield 1.2;
  }
  yield* back(t, cook);
  // The rest of it is his own business. He can sit as long as he likes.
  t.look = null;
  const { hop } = t;
  t.after(16, () => t.hop === hop && t.me.sit && !t.cut && (t.me.eat = null));
}
const SHORT = ["Extra sauce. I didn’t ask.", "Slow night. Good. Eat.", "Eat slowly. Nobody’s waiting."];
const next = (t, list) => list[(state(t).n - 1) % list.length];
function* nephew(t, cook) {
  const { me } = t;
  yield 1.6;
  yield t.says(cook, "My nephew did the skewers this afternoon.", "calm");
  yield pose(cook, { ...HELD, hand: [9, -30] }, 0.35);
  cook.act.paint = holding(dish[1]);
  yield t.says(cook, "Look at this one. It’s crooked.", "worried");
  yield 0.5;
  yield t.says(me, "It’s good.");
  yield 0.4;
  // Only to check.
  free(cook);
  Object.assign(cook, { eat: "sate", eaten: 0, bite: 0.6 });
  yield 3;
  cook.eat = null;
  yield t.says(cook, "... Hm. The marinade’s all right.", "calm");
  yield 0.9;
  // He's got the next one before he's finished saying it.
  yield pose(cook, { ...HELD, hand: [16, -23], lean: 5 }, 0.4);
  t.on.sound("stick");
  yield pose(cook, { hand: [7, -33], lean: 0 }, 0.35);
  free(cook);
  Object.assign(cook, { eat: "sate", eaten: 0, bite: 0.5 });
  yield 1.6;
  yield t.says(me, "That’s two.");
  yield 1;
  cook.eat = null;
  yield t.says(cook, "I’m making sure.", "shy");
  yield 0.6;
}
const PAPER = ["Sauce is in its own bag. Eat it while it’s hot.", "Two portions. I put an extra stick in. Don’t count.", "Straight home with that, before it goes soft."];
export function* wraps(t) {
  const { me } = t;
  if (carrying(t)) return void t.think("I’ve still got a warm one in my jacket.");
  const odd = unlike(t, "wrap");
  const cook = chef(t);
  count(t, "wrap");
  me.face = t.toward(me, cook);
  Object.assign(cook, { face: "down", step: 0, moving: false });
  yield into(cook, { hand: [7, -24], both: true, squash: 0.6 }, 0.35);
  t.on.sound("bag");
  yield 0.9;
  t.on.sound("cloth");
  yield 0.5;
  cook.act = null;
  yield t.says(cook, odd ? "Not staying? All right. I’ll put the stool back." : next(t, PAPER), "warm");
  me.face = t.toward(me, cook);
  // The bag itself goes from hand to hand like everything else he's given.
  t.on.flag(`zul-w${parcels(t.flags) + 1}`);
}

// The plate he brought to the door, washed.
export function* returned(t) {
  const { me } = t;
  const cook = chef(t);
  yield* gives(t, me, cook, dish[0]);
  t.on.flag("zul-back");
  yield t.says(cook, "You washed it.", "surprised");
  yield 0.3;
  yield t.says(me, "It’s a plate.");
  yield t.says(cook, "Nobody’s ever washed it.", "warm");
  yield* back(t, cook);
}

// ------------------------------------------------------------------ at home
export const carrying = (t) => parcels(t.flags) > parcels(t.flags, "e");
export const EDGE = { x: 438, y: 262 };
export function* atHome(t) {
  const { me } = t;
  yield t.goes(me, 424, 262, 70);
  t.sit(EDGE.x, EDGE.y, "left", "sate", 293);
  Object.assign(me, { bite: 0.9, eaten: 0 });
  t.on.sound("bag");
  const nth = parcels(t.flags, "e") + 1;
  t.on.flag(`zul-e${nth}`);
  yield 2.6;
  yield t.says(me, ["Still warm.", "He did put an extra one in.", "Still warm. I walked quicker this time."][(nth - 1) % 3]);
  yield 4;
  me.eat = null;
  t.stand();
}
export function table({ home }) {
  home.props.push({
    id: "bungkus", x: 424, y: 268, reach: 34, first: true, mark: [440, 226], verb: "Eat the satay while it’s hot",
    gone: (s, t) => !carrying(t) || Boolean(t.cut || t.trip || t.night),
    act: (s, t) => {
      t.direct(atHome);
      return [null, null];
    },
  });
}
