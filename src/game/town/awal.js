// The first long evening after the cat, played out: two portions on their way
// to a mill, how a woman got into the air above a lamp post, three holes that
// take two people to shut, a plate brought to a table, and a map on the ground.
// What is said in here is written in ../awal.js.
import { HOME, ON_THE_HOUSE, PIECES, READY, SMALL_ONE, TABLE, closed, leavable, pieces, two, wantsTwo } from "../awal.js";
import { canSeeCat } from "../townMemory.js";
import { BROTH } from "../antre.js";
import { queued, whispers } from "./antre.js";
import { into } from "./duet.js";
import { HELD, free, pose } from "./selasa/gerak.js";
import { dish, holding } from "./piring.js";

const on = (t, f) => t.flags.has(f);
const find = (t, id) => t.people().find((p) => p.id === id);
const still = (p, face) => Object.assign(p, { face, step: 0, moving: false });
// The same spots the plate at the stall uses.
const STOOL = { x: 836, y: 414 };
const GRILL = { x: 716, y: 384 };
// Something they say, and the answer he gave to it.
function* asks(t, p, text) {
  yield t.offers(p, text);
  yield () => !t.held;
  t.words = null;
  const { answer } = t;
  t.answer = null;
  return answer;
}

// ------------------------------------------------------- two portions, wrapped
// He sits on the stool for as long as it takes. That's all: he sits, somebody
// cooks, and they talk about something that isn't the food.
function* packs(t) {
  const { me } = t;
  const old = find(t, "cook");
  const cook = t.actor("cook", old.x, old.y, { mood: "happy" });
  const say = two(t.flags, canSeeCat(t, cook), t.catHome);
  me.face = t.toward(me, cook);
  yield* asks(t, cook, say.hello);
  t.on.flag("met-cook");
  t.look = { x: 780, y: 396 };
  yield t.goes(me, STOOL.x, STOOL.y + 14, 72);
  if (!t.wetness) t.sit(STOOL.x, STOOL.y, "front");
  still(cook, "down");
  yield pose(cook, { ...HELD, front: [-6, -25] }, 0.35);
  t.on.sound("sizzle");
  for (const n of [1, 2]) {
    cook.act.paint = holding(dish[n]);
    yield 0.4;
  }
  yield* asks(t, cook, say.wait);
  for (const n of [3, 5]) {
    cook.act && (cook.act.paint = holding(dish[n]));
    t.on.sound("stick");
    yield 0.35;
  }
  free(cook);
  yield into(cook, { hand: [7, -24], both: true, squash: 0.6 }, 0.35);
  t.on.sound("bag");
  yield 0.8;
  t.on.sound("cloth");
  yield 0.4;
  cook.act = null;
  t.stand();
  yield t.goes(me, 756, 408, 72);
  me.face = t.toward(me, cook);
  yield* asks(t, cook, say.go);
  // The bag goes from hand to hand, like everything else he's ever given.
  t.on.flag("t1-sate");
  t.look = null;
}

// ------------------------------------------------------------ out of the air
function* tells(t) {
  const her = t.actor("ciri");
  yield t.hears("ciri");
  yield () => !t.held;
  if (!on(t, "ciri-met")) return;
  const film = t.shows("fell");
  yield film.done;
  yield 0.4;
  yield* asks(t, her, HOME);
}

// ------------------------------------------------------ one finds, one shuts
const FIRST = [
  [["ciri", "That’s one. Stand there. Flat hand, against the edge. Don’t push, just be there.", "calm"], ["me", "It’s cold."], ["ciri", "It’s somebody’s winter.", "calm"]],
  [["ciri", "Same as before. You that side.", "calm"]],
  [["ciri", "Last one.", "calm"], ["me", "I’ve got it."]],
];
const AFTER = [
  [["ciri", "One. ... You didn’t ask what was on the other side.", "curious"], ["me", "Would I want to know?"], ["ciri", "No.", "smug"]],
  [["ciri", "Two. Shutting them I can do. It’s the other way round I’m bad at.", "warm"]],
  [],
];
// Both of them take hold of it, and it doesn't want to: it pulls at his sleeve,
// and at whatever is lying about.
export function* mends(t, i, [scene, x, y, text]) {
  const { me } = t;
  const pal = t.company();
  const her = pal?.id === "ciri" ? t.actor("ciri", pal.x, pal.y) : null;
  const says = function* (list) {
    if (her) for (const [who, line, mood] of list) yield t.says(who === "me" ? me : her, line, mood);
  };
  const n = closed(t.flags);
  const there = t.goes(me, x - 18, y + 1, 74);
  const hers = her && t.goes(her, x + 20, y + 2, 92);
  let wait = 6;
  let [a, b] = [false, !her];
  yield (dt) => ((a ||= there(dt)), (b ||= hers?.(dt)), (a && b) || (wait -= dt) < 0);
  still(me, "right");
  if (her) still(her, "left");
  yield* says(FIRST[n] || []);
  still(me, "right");
  if (her) still(her, "left");
  yield 0.2;
  t.on.sound("static");
  t.reach(x, y - 14, null, "mend");
  me.face = "right";
  if (her) yield into(her, { hand: [13, -36], both: true, lean: 2 }, 0.4);
  const m = (t.mending = { i, shut: 0.001, gone: 0 });
  const long = me.touch?.long || 2.3;
  let [clock, spark] = [0, 0];
  yield (dt) => {
    clock += dt;
    const k = Math.min(1, clock / long);
    const u = Math.max(0, Math.min(1, (k - 0.2) / 0.56));
    m.shut = Math.max(0.001, u * u * (3 - 2 * u));
    // Her hands come down with it.
    if (her?.act) her.act.hand = [13, -36 + m.shut * 18];
    if ((spark -= dt) < 0 && k > 0.12 && u < 1) {
      spark = 0.12;
      t.shed(x, y - 52 + m.shut * 44, u < 0.5 ? "#8ff0b0" : "#c8ffd8", 2);
    }
    return u >= 1;
  };
  t.on.sound("chime");
  let out = 0;
  yield (dt) => (m.gone = Math.min(1, (out += dt) / 0.45)) >= 1;
  t.mending = null;
  if (her) free(her);
  t.on.flag(`tear-${i}`);
  // What came through with it is still in the air.
  t.shed(x, y - 26, { street: "#f4f7ff", archive: "#f2e4c4", gallery: "#ecd08a" }[scene], 9);
  t.dare(0.5);
  yield 0.5;
  yield t.says(me, text);
  yield* says(AFTER[n] || []);
  if (!her || n < 2) return;
  yield 0.4;
  yield t.hears("ciri");
  yield () => !t.held;
}

// ------------------------------------------------------- a plate for a guest
// He has had a table out there for two years, and somebody is sitting at it.
export function* serves(t) {
  const { me } = t;
  const { porch } = t.scene.state;
  const seat = porch ? [470, 219, "front", null, 222] : [930, 388, "front"];
  yield t.goes(me, seat[0], seat[1] + 16, 72);
  t.sit(...seat);
  t.together("ciri");
  const old = find(t, "cook");
  const cook = t.actor("cook", old?.x ?? GRILL.x, old?.y ?? GRILL.y);
  t.look = porch ? null : { x: 850, y: 392 };
  yield 0.5;
  for (const [who, line, mood] of TABLE) yield t.says(who === "me" ? me : cook, line, mood);
  still(cook, "down");
  yield pose(cook, { ...HELD, front: [-6, -25] }, 0.35);
  t.on.sound("sizzle");
  for (const n of [2, 4, 5]) {
    cook.act.paint = holding(dish[n]);
    yield 0.4;
  }
  yield t.goes(cook, porch ? 458 : 912, porch ? 250 : 428, 58);
  still(cook, "up");
  t.on.sound("plate");
  free(cook);
  t.on.flag("r1-sit");
  yield 0.4;
  yield t.says(cook, ...ON_THE_HOUSE);
  yield t.goes(cook, GRILL.x, GRILL.y, 66);
  still(cook, "down");
  yield t.says(cook, ...BROTH.forgot);
  const her = find(t, "ciri");
  if (her) yield t.says(her, ...BROTH.hers);
  yield t.says(me, BROTH.mine);
  t.look = null;
  t.stand();
}
// Back at the table with it, and then they eat. It doesn't stay quiet for long.
export function* joins(t) {
  const { me } = t;
  const { porch } = t.scene.state;
  const seat = porch ? [470, 219, "front", null, 222] : [930, 388, "front"];
  yield t.goes(me, seat[0], seat[1] + 16, 66);
  t.on.flag("r1-broth");
  t.on.sound("plate");
  t.sit(...seat);
  t.together("ciri");
  Object.assign(me, { eat: "sate", eaten: 0, bite: 1.6 });
  yield 0.6;
  yield t.hears("ciri");
  yield () => !t.held;
  if (!on(t, "r1")) return;
  yield 0.4;
  yield* whispers(t);
}

// ------------------------------------------------------- the map, on the ground
function* lays(t) {
  const her = t.actor("ciri");
  yield* asks(t, her, PIECES);
  t.on.sound("paper");
  t.on.arrive("mapfix");
  yield 0.4;
  yield () => !t.held;
  if (!on(t, "has-map")) return;
  yield 0.3;
  yield t.hears("ciri");
  yield () => !t.held;
}

// ------------------------------------------------------------------- off they go
function* leaves(t) {
  const her = t.actor("ciri");
  if (on(t, "s-cat") && !t.catHome) {
    if ((yield* asks(t, her, SMALL_ONE)) === "home") {
      t.act("cat", "cat-home");
      yield 0.8;
    }
  }
  if ((yield* asks(t, her, READY)) !== "go") return;
  if (her.sit) {
    Object.assign(her, t.free(her.x, her.y + 14), { sit: null, eat: null, above: 0 });
    t.on.sound("cloth");
  }
  t.on.flag("prep-go");
  yield 0.4;
  const cook = find(t, "cook");
  if (cook) {
    yield t.says(cook, "Come back hungry! BOTH of you!", "happy");
    yield 0.5;
  }
}

// What talking to one of them turns into, on this evening.
export function begins(t, id) {
  if (t.sceneId !== "street" || Number(t.vars.fri)) return null;
  const k = t.know();
  const waiting = queued(t, id);
  if (waiting) return waiting;
  if (id === "cook") return wantsTwo(k) && find(t, "cook") && !find(t, "cook").trek ? packs : null;
  if (id !== "ciri") return null;
  if (on(t, "buku") && !on(t, "ciri-met")) return tells;
  if (on(t, "r2-on") && pieces(t.flags)) return lays;
  return leavable(k) ? leaves : null;
}
