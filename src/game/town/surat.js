// The third supper: the fullest one, and then the quietest. His envelope falls
// out while he is paying, nobody says so, and she finds it when they are all
// still sitting there. What they say is in ../surat.js.
import { BACK, BASKET, BILL, DOWN, EAT, FOUND, HOME, NOISE, ONLY, VOICE } from "../surat.js";
import { sprite } from "./brush.js";
import { piringNenek } from "./bawaan.js";
import { LOW, free, pose } from "./selasa/gerak.js";

const on = (t, f) => t.flags.has(f);
const INK = "#1d1724";
const HIS = { x: 930, y: 388 };
// Where it lands: at the end of the table, between him and her.
const DROP = { x: 952, y: 412 };

const envelope = sprite(15, 9, (b) => b.r(0, 0, 15, 9, INK).r(1, 1, 13, 7, "#e6d2a6").r(1, 1, 13, 1, "#f3e4c0").r(1, 7, 13, 1, "#d8c08f").r(3, 4, 6, 1, "#33466e").r(3, 6, 5, 1, "#33466e").r(11, 2, 2, 3, "#a8352a"));
const page = sprite(11, 14, (b) => {
  b.r(0, 0, 11, 14, INK).r(1, 1, 9, 12, "#f6eeda").r(1, 1, 9, 1, "#fffaf0").r(6, 2, 3, 1, "#33466e").r(2, 4, 5, 1, "#4a3b3a");
  for (let y = 6; y < 11; y += 2) b.r(2, y, 7 - (y % 3), 1, "#8f765f");
});
const slips = sprite(13, 11, (b) => b.r(1, 2, 6, 9, INK).r(2, 3, 4, 7, "#e9e4d8").r(4, 0, 6, 9, INK).r(5, 1, 4, 7, "#fbf8f0").r(7, 2, 6, 9, INK).r(8, 3, 4, 7, "#efeae0").r(6, 3, 2, 1, "#8f8a80").r(9, 5, 2, 1, "#8f8a80").r(3, 6, 2, 1, "#8f8a80"));
// The one chair in the street with a back to it, and a cushion from the third floor.
const high = sprite(30, 40, (b) => {
  b.r(1, 2, 4, 38, "#7a4b38").r(25, 2, 4, 38, "#5b3a2a").r(1, 2, 1, 38, "#a8714f").r(3, 1, 24, 5, "#a8714f").r(3, 1, 24, 1, "#c9946a");
  b.r(5, 9, 20, 3, "#8a5c48").r(5, 15, 20, 3, "#8a5c48").r(5, 21, 20, 6, "#5f86b8").r(5, 21, 20, 1, "#8fb0d6");
});
const stick = sprite(12, 3, (b) => b.r(0, 1, 12, 1, "#c99a5b").r(1, 0, 6, 3, "#7a3b22").r(2, 0, 2, 1, "#b5643a"));

// Where everybody is that evening. They had run out of chairs before he came.
export const SPOTS = {
  ciri: [896, 388, 1], nenek: [836, 414, 1], sebastian: [800, 436, 1], fisher: [870, 440, 1], nurse: [908, 440, 1],
  ashley: [976, 412, 1], andrew: [1024, 416, 1], student: [1054, 420, 1], courier: [672, 424], barista: [1080, 412], guts: [762, 444, 1],
};

function* lines(t, cast, list, acts = {}) {
  for (const l of list) {
    if (typeof l === "string") yield* acts[l]();
    else {
      const [who, text, mood] = l;
      const p = who === "me" ? t.me : cast[who];
      if (p) yield t.says(p, text, mood);
    }
  }
}
function* asks(t, p, text) {
  yield t.offers(p, text);
  yield () => !t.held;
  t.words = null;
  const { answer } = t;
  t.answer = null;
  return answer;
}
const low = (t, x, y) => ({ x, y: t.h * t.css < 460 ? y + 26 : y });

// ------------------------------------------------------------- before the song
export function* sits(t, cast) {
  const known = on(t, "case-flat");
  yield* lines(t, cast, known ? DOWN.known : DOWN.tape);
  if (known) return;
  t.on.flag("tape-off");
  yield t.says(cast.ashley, ...(on(t, "tin-302") ? BASKET : NOISE));
  yield 0.6;
}
export function* pays(t, cast) {
  const { me } = t;
  const s = t.scene.state;
  yield 0.6;
  yield* lines(t, cast, BILL, {
    // A fistful, because there are always some. One of them isn't a receipt.
    *pays() {
      t.on.sound("cloth");
      yield 0.5;
      s.fist = slips;
      t.on.sound("stack");
      yield 0.5;
      s.drop = { k: t.reduced ? 1 : 0 };
      yield (dt) => (s.drop.k = Math.min(1, s.drop.k + dt / 0.55)) >= 1;
      yield 0.4;
    },
    *coins() {
      s.fist = null;
      t.on.sound("cloth");
      yield 0.5;
      t.on.sound("coin");
      yield 0.7;
    },
  });
  me.eat = "sate";
}

// ------------------------------------------------------------- after the song
// Everybody in their places without any walking: only for a game that was closed
// between the song and this.
function seats(t) {
  const cast = {};
  t.me.eat = null;
  for (const [id, [x, y, sit]] of Object.entries(SPOTS)) {
    if (/barista|guts/.test(id)) continue;
    cast[id] = t.actor(id, x, y, { sit: sit ? "front" : null, face: sit ? "down" : "right", eat: sit ? "sate" : null });
  }
  cast.cook = t.actor("cook", 716, 384, { face: "down" });
  Object.assign(t.me, t.free(HIS.x, HIS.y + 18));
  t.sit(HIS.x, HIS.y, "front", "sate");
  t.scene.state.drop = { k: 1 };
  return cast;
}
export const lettered = (t) => on(t, "sp3") && on(t, "r6-home") && !on(t, "al") && !on(t, "r6") && !t.feast;
export function* aloud(t) {
  let cast;
  t.wipe(() => {
    cast = seats(t);
    t.look = low(t, 930, 392);
    t.snap();
  });
  yield () => !t.pending;
  yield 1;
  yield* reads(t, cast);
}

export function* reads(t, cast) {
  const { me } = t;
  const s = t.scene.state;
  const { ashley, andrew, cook, ciri, nenek, sebastian, nurse } = cast;
  t.look = low(t, 930, 392);
  s.drop ||= { k: 1 };
  // A stick rolls off her plate, and she goes after it.
  ashley.eat = null;
  s.stick = true;
  t.on.sound("stick");
  yield 0.9;
  Object.assign(ashley, { sit: null, above: 0, x: DROP.x + 15, y: DROP.y + 6, face: "left" });
  t.on.sound("cloth");
  yield pose(ashley, { ...LOW, hand: [17, -8], lean: 14 }, 0.6);
  s.stick = false;
  yield 0.7;
  s.drop = null;
  t.on.sound("sheet");
  yield pose(ashley, { hand: [13, -26], lean: 1, squash: 0, legs: { sink: 0, front: 4, back: -4 }, img: envelope }, 0.6);
  yield* asks(t, ashley, FOUND);
  // Whatever he said, it was half a second late.
  t.on.sound("page");
  yield pose(ashley, { hand: [12, -31], lean: -3, img: page }, 0.4);
  yield* lines(t, cast, VOICE, {
    *laugh() {
      for (const p of [cook, cast.student, cast.courier, ciri]) if (p) (p.mood = "laughing"), t.show(p, "note");
      if (cast.student) t.speak(cast.student, "“MADAM!”", "laughing");
      yield 1.1;
    },
  });
  yield 0.7;
  const film = t.shows("aloud");
  yield film.done;

  // Nobody says anything. It goes round the table instead.
  s.hushed = true;
  t.hush();
  for (const p of Object.values(cast)) p.mood = "calm";
  me.eat = null;
  ashley.mood = "sad";
  yield pose(ashley, { hand: [9, -22], lean: 2 }, 0.9);
  yield 1;
  const turn = function* (p, sound, sec) {
    if (!p) return;
    t.look = low(t, p.x + (930 - p.x) * 0.35, 392);
    yield 0.7;
    p.eat = null;
    if (sound) t.on.sound(sound);
    yield sec;
  };
  cook.mood = "worried";
  yield* turn(cook, "tap", 0.9);
  if (sebastian) sebastian.mood = "worried";
  yield* turn(sebastian, "cup", 0.9);
  if (nurse) nurse.mood = "sad";
  yield* turn(nurse, "stick", 0.9);
  if (nenek) Object.assign(nenek, { mood: "calm", sit: "right", face: "right" });
  yield* turn(nenek, null, 1.2);
  // She isn't looking at the letter. She is looking at where it came from.
  Object.assign(ciri, { mood: "worried", sit: "right", face: "right" });
  yield* turn(ciri, null, 1.9);

  t.look = low(t, 950, 392);
  Object.assign(andrew, { sit: null, eat: null, above: 0, face: "left" });
  t.on.sound("cloth");
  yield t.goes(andrew, 991, 420, 52);
  andrew.face = "left";
  ashley.face = "right";
  yield pose(andrew, { hand: [14, -24], lean: 4 }, 0.6);
  yield 0.4;
  ashley.act.img = null;
  andrew.act.img = page;
  t.on.sound("sheet");
  yield pose(ashley, { hand: [-1, -20], lean: 0 }, 0.5);
  free(ashley);
  yield pose(andrew, { hand: [9, -26], lean: 1 }, 0.4);
  // On the old folds, and in.
  yield 0.5;
  t.on.sound("page");
  andrew.act.img = envelope;
  yield 0.9;
  yield t.says(ashley, ...ONLY);
  ashley.mood = "sad";
  yield 0.4;
  // She makes room for him, and he comes round to the end of the table.
  yield t.goes(ashley, 1028, 420, 48);
  ashley.face = "left";
  andrew.act.walk = true;
  yield t.goes(andrew, DROP.x + 10, DROP.y + 6, 46);
  andrew.face = "left";
  yield pose(andrew, { hand: [15, -27], lean: 5, walk: false, legs: { sink: 0, front: 6, back: -5 } }, 0.6);
  me.sit.pose = "right";
  me.face = "right";
  yield t.prompts(BACK);
  andrew.act.img = null;
  s.fist = envelope;
  t.on.sound("sheet");
  yield 0.8;
  s.fist = null;
  t.on.sound("cloth");
  yield pose(andrew, { hand: [-1, -20], lean: 0 }, 0.5);
  free(andrew);
  me.sit.pose = "front";
  me.face = "down";
  yield 1.6;

  // She pushes her own plate over, the one with the blue rim.
  s.push = { k: t.reduced ? 1 : 0 };
  t.on.sound("plate");
  yield (dt) => (s.push.k = Math.min(1, s.push.k + dt / 1.1)) >= 1;
  yield 0.4;
  if (nenek) yield t.says(nenek, ...EAT);
  me.eat = "sate";
  // And the street comes back, the coals first.
  t.on.sound("fire");
  yield 2;
  s.hushed = false;
  yield 1.2;
  t.on.flag("al");
  yield* parts(t, cast);
}

// One after the other, and not very loudly. She is the last.
function* parts(t, cast) {
  const goes = (p) => {
    if (p.sit) Object.assign(p, t.free(p.x, Math.min(p.y + 14, 418)), { sit: null, eat: null, above: 0 });
    t.on.sound("cloth");
    t.stage = t.stage.filter((q) => q !== p);
    t.settle(0);
  };
  const says = function* (id) {
    if (cast[id] && HOME[id]) yield t.says(cast[id], ...HOME[id]);
  };
  yield* says("courier");
  if (cast.courier) goes(cast.courier);
  yield* says("andrew");
  yield* says("ashley");
  // Up to their own door, if they aren't people who stand about in the street.
  for (const id of ["andrew", "ashley"]) if (cast[id]) on(t, "case-flat") ? goes(cast[id]) : (t.stage = t.stage.filter((q) => q !== cast[id]), t.hand(id, 1400, 240));
  yield 0.5;
  yield* says("student");
  if (cast.student) goes(cast.student);
  for (const [id, p] of Object.entries(cast)) if (!/ciri|cook|nurse|sebastian|nenek|andrew|ashley|student|courier/.test(id)) (goes(p), yield 0.4);
  yield* says("nurse");
  if (cast.nurse) goes(cast.nurse);
  yield 0.4;
  yield* says("sebastian");
  if (cast.sebastian) goes(cast.sebastian);
  yield 0.4;
  if (cast.nenek) goes(cast.nenek);
  yield 0.8;
  yield* says("cook");
  t.look = null;
  yield 1.4;
  cast.ciri.sit = "front";
  cast.ciri.face = "down";
  yield* says("ciri");
  t.stand();
  // Nobody shouts about sauce for a while.
  t.nextBubble = 26;
}

// ---------------------------------------------------------------- in the street
export function dropped(street) {
  const { actors, tick, tune } = street;
  street.tune = (s, t) => (s.hushed ? "silence" : typeof tune === "function" ? tune(s, t) : tune);
  // The one with a back. She keeps it for as long as she sits there.
  street.items.push({ img: (s, _, t) => (t && on(t, "sp3-on") && !on(t, "r6-ask") && !on(t, "r6") ? high : null), x: SPOTS.ciri[0], y: SPOTS.ciri[1] - 4, solid: null });
  street.actors = function (s, time, t) {
    const list = [...(actors?.call(this, s, time, t) || [])];
    if (s.drop) {
      const { k } = s.drop;
      // Off his knee, one turn in the air, and flat on the stones.
      const x = HIS.x + 9 + (DROP.x - HIS.x - 9) * k;
      const y = HIS.y - 18 * (1 - k * k) + (DROP.y - HIS.y) * k * k;
      list.push({ img: envelope, x, y, z: k < 1 ? HIS.y + 3 : DROP.y - 6 });
    }
    // Along the table, past everybody else’s sticks.
    if (s.push) list.push({ img: piringNenek, x: 884 + 43 * s.push.k * (2 - s.push.k), y: 385, z: 405 });
    if (s.stick) list.push({ img: stick, x: DROP.x + 9, y: DROP.y + 3, z: DROP.y - 4 });
    if (s.fist && t.me.sit) list.push({ img: s.fist, x: t.me.x + 5, y: t.me.y - 15, z: t.me.y + 3 });
    return list;
  };
  street.tick = function (t, s, dt) {
    const out = tick?.call(this, t, s, dt);
    if (!t.cut) s.hushed = s.drop = s.stick = s.fist = s.push = null;
    return out;
  };
}
