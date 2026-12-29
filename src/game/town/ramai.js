// The first full evening at the stall, played from his own chair: he puts one
// down, and then they come, one at a time, each because of something else.
// What they say is in ../ramai.js.
import { AFTER, BORROWED, COIN, COURIER, FOR_WHO, FOUR, FULL, NENEK, NURSE, PLACES, SAW, SIBLINGS, STUDENT } from "../ramai.js";
import { gives } from "./duet.js";
import { kursi, piringNenek, stack } from "./bawaan.js";
import { sword } from "./props.js";
import { LOW, free, pose } from "./selasa/gerak.js";
import { SINGS_SP2 } from "./supper.js";

const on = (t, f) => t.flags.has(f);
const find = (t, id) => t.people().find((p) => p.id === id);
const still = (p, face) => Object.assign(p, { face, step: 0, moving: false });
const HIS = { x: 930, y: 388 };
const CAFE = [928, 236];
const LANE = [765, 236];
// It's laid from the moment she asks who for, until they've all gone home.
const evening = (t) => on(t, "jeda") && !on(t, "sp2") && !on(t, "r4-met") && !Number(t.vars.fri) && t.sceneId === "street" && t.mode === "play";
const spot = (t) => PLACES[t.vars.kursi] || PLACES.table;

function* lines(t, cast, list, acts = {}) {
  for (const l of list) {
    if (typeof l === "string") {
      yield* acts[l]();
      continue;
    }
    const [who, text, mood] = l;
    const p = who === "me" ? t.me : cast[who];
    if (p) yield t.says(p, text, mood);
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
// The last bit is between other people's knees: straight to the chair.
function* takes(t, p, [nx, ny], [x, y], eat = "sate", pace = 88) {
  yield t.goes(p, nx, ny, pace);
  p.load = null;
  if (!t.reduced)
    yield (dt) => {
      const [dx, dy] = [x - p.x, y - p.y];
      const d = Math.hypot(dx, dy);
      const go = Math.min(d, 58 * dt);
      if (d > 1.5) Object.assign(p, { x: p.x + (dx / d) * go, y: p.y + (dy / d) * go, step: (p.step || 0) + go, moving: true });
      return d <= 1.5;
    };
  Object.assign(p, { x, y, sit: "front", face: "down", step: 0, moving: false, way: null, eat });
  t.on.sound("sit");
}
function* rises(t, p) {
  t.on.sound("cloth");
  Object.assign(p, t.free(p.x, Math.min(p.y + 14, 416)), { sit: null, eat: null, above: 0 });
  yield 0.2;
}
// Off the stage and on their own feet: the street takes them home from here.
const lets = (t, p) => {
  t.stage = t.stage.filter((q) => q !== p);
  t.settle(0);
};
const enters = (t, id, [x, y]) => {
  const old = find(t, id);
  if (!old) t.on.sound("door");
  const at = old ? t.free(old.x, old.y + (old.sit ? 14 : 0)) : { x, y };
  return t.actor(id, at.x, at.y, { sit: null });
};

// ------------------------------------------------------------ a borrowed chair
export function* borrows(t) {
  const { me } = t;
  const ciri = find(t, "ciri");
  const seb = enters(t, "sebastian", CAFE);
  seb.load = kursi;
  t.look = { x: 890, y: 330 };
  yield t.goes(seb, 912, 330, 76);
  yield* lines(t, { seb }, BORROWED);
  if (ciri) ciri.face = "down";
  yield* gives(t, seb, me, kursi);
  seb.load = null;
  t.look = null;
  t.on.flag("sp2-chair");
  t.hand("sebastian", seb.x, seb.y);
}
function* puts(t, id) {
  const { me } = t;
  const p = PLACES[id];
  yield t.goes(me, ...p.at, 78);
  me.face = "down";
  yield pose(me, LOW, 0.4);
  t.set("kursi", id);
  t.on.flag("sp2-put");
  t.on.sound("land");
  yield pose(me, { hand: [-1, -20], lean: 0, legs: { sink: 0, front: 4, back: -4 } }, 0.35);
  me.act = null;
  yield* fills(t, true);
}

// --------------------------------------------------------------- the evening
export function* fills(t, fresh) {
  const { me } = t;
  const s = t.scene.state;
  const cook = t.actor("cook", 716, 384, { face: "down" });
  const ciri = t.actor("ciri", 896, 388, { sit: "front" });
  const seb = enters(t, "sebastian", CAFE);
  const cast = { cook, ciri, seb };
  // If he's hanging round the cart already, he has somewhere else to be first.
  const early = find(t, "courier");
  if (early && Math.abs(early.x - 760) < 170) {
    t.hand("courier", 420, 250);
  }
  if (fresh) yield* lines(t, cast, [spot(t).said]);
  yield t.goes(me, HIS.x, HIS.y + 18, 78);
  t.sit(HIS.x, HIS.y, "front");
  t.look = { x: 900, y: 392 };
  yield* takes(t, seb, [872, 416], [872, 440], null);
  yield t.says(cook, ...FOUR);
  yield 0.8;

  // Coming off work. She sees the sword before she sees the chair.
  const nurse = (cast.nurse = enters(t, "nurse", [1460, 306]));
  yield t.goes(nurse, 1010, 372, 78);
  still(nurse, "left");
  yield 0.5;
  const { x, y } = spot(t);
  yield* lines(t, cast, NURSE, {
    // Nobody has asked her to. The last time it took a queue and a detective.
    *sword() {
      t.on.sound("cloth");
      yield 0.5;
      s.blade = true;
      t.on.sound("tap");
      yield 0.6;
    },
    *sit() {
      yield* takes(t, nurse, [x, 416], [x, y + 1]);
      yield 0.3;
    },
  });
  yield 1;

  const student = (cast.student = enters(t, "student", CAFE));
  yield t.goes(student, 820, 420, 92);
  still(student, "left");
  yield t.says(student, ...STUDENT);
  if ((yield* asks(t, student, COIN)) === "pay") t.on.flag("coin");
  else yield t.says(me, SAW);
  yield* takes(t, student, [908, 416], [908, 440]);
  yield 0.8;

  const nenek = (cast.nenek = enters(t, "nenek", LANE));
  nenek.load = piringNenek;
  yield t.goes(nenek, 846, 420, 62);
  still(nenek, "left");
  yield* lines(t, cast, NENEK.slice(0, 1));
  yield* takes(t, nenek, [846, 418], [836, 414]);
  s.plate = true;
  t.on.sound("plate");
  yield* lines(t, cast, NENEK.slice(1));
  yield 0.6;

  const courier = (cast.courier = enters(t, "courier", [1460, 306]));
  yield t.goes(courier, 662, 410, 150);
  still(courier, "right");
  yield* lines(t, cast, COURIER);
  t.on.sound("stick");
  // At the end of the cart, where he can see the road. He keeps standing there.
  courier.eat = "sate";
  yield 0.6;

  if (on(t, "case-flat")) {
    const ashley = (cast.ashley = enters(t, "ashley", [1400, 240]));
    const andrew = (cast.andrew = enters(t, "andrew", [1400, 240]));
    const [a, b] = [t.goes(ashley, 1066, 404, 96), t.goes(andrew, 1094, 402, 88)];
    let [da, db] = [false, false];
    yield (dt) => ((da ||= a(dt)), (db ||= b(dt)), da && db);
    still(ashley, "left");
    still(andrew, "left");
    andrew.load = stack[1];
    yield* lines(t, cast, SIBLINGS);
    lets(t, andrew);
    lets(t, ashley);
    yield 0.6;
  }

  // Every seat he owns, and one he doesn't.
  still(cook, "down");
  t.look = { x: 830, y: 392 };
  yield 2.6;
  yield t.says(nenek, ...FULL);
  t.on.flag("sp2-on");
  yield t.hears("cook");
  yield () => !t.held;
  if (on(t, "sp2")) {
    t.set("fed", 0);
    t.look = { x: 890, y: 392 };
    yield 0.6;
    yield* SINGS_SP2(t, cook, cast);
    yield 1;
    yield* empties(t, cast);
  }
  s.blade = false;
  t.look = null;
}

// They get up one at a time, and each of them has a way of doing it.
function* empties(t, { cook, ciri, seb, nurse, student, nenek, courier }) {
  const { me } = t;
  const s = t.scene.state;
  courier.eat = null;
  yield t.says(courier, ...AFTER.time);
  lets(t, courier);
  yield* rises(t, student);
  yield t.says(student, ...AFTER.student);
  lets(t, student);
  yield 0.7;
  yield* rises(t, nenek);
  yield t.says(nenek, ...AFTER.nenek);
  lets(t, nenek);
  yield 0.5;
  yield* rises(t, nurse);
  yield t.says(nurse, ...AFTER.nurse);
  lets(t, nurse);
  yield 0.8;
  yield* rises(t, seb);
  const { x, at } = spot(t);
  yield t.goes(seb, x + 14, at[1], 70);
  still(seb, "left");
  yield pose(seb, LOW, 0.35);
  t.on.sound("cloth");
  t.on.flag("sp2-back");
  seb.act = null;
  seb.load = kursi;
  yield t.says(seb, ...AFTER.chair);
  yield t.goes(seb, ...CAFE, 84);
  t.on.sound("door");
  lets(t, seb);
  yield 0.6;
  // One plate is left, and he knows all of his own.
  t.stand();
  yield t.goes(cook, 800, 424, 66);
  still(cook, "right");
  yield t.says(cook, ...AFTER.plate);
  s.plate = false;
  me.face = t.toward(me, cook);
  free(cook);
  yield* gives(t, cook, me, piringNenek);
  t.on.flag("tr-plate");
  void ciri;
}

// ------------------------------------------------------------- in the street
export function ramai(street) {
  const chairs = Object.values(PLACES).map((p) => ({ img: (s, _, t) => (t && on(t, "sp2-put") && !on(t, "sp2-back") && !on(t, "r4-met") && spot(t) === p ? kursi : null), x: p.x, y: p.y, solid: null }));
  street.items.push(
    ...chairs,
    // Under the table, flat on the stones.
    { img: (s) => (s.blade ? lying() : null), x: 900, y: 414, solid: null },
    { img: (s) => (s.plate ? piringNenek : null), x: 820, y: 415, solid: null, above: 15 },
  );
  for (const [id, p] of Object.entries(PLACES))
    street.props.push({
      id: `kursi-${id}`, x: p.at[0], y: p.at[1], reach: 34, first: true, mark: [p.x, p.y - 44], verb: p.verb,
      gone: (s, t) => !evening(t) || !on(t, "sp2-chair") || on(t, "sp2-put") || Boolean(t.cut),
      act: (s, t) => (t.direct((q) => puts(q, id)), [null, null]),
    });
  street.props.push({
    id: "sp2-seat", x: HIS.x, y: 412, reach: 40, first: true, mark: [HIS.x, 350], verb: "Sit down with them",
    gone: (s, t) => !evening(t) || !on(t, "sp2-put") || Boolean(t.cut || t.me.sit),
    act: (s, t) => (t.direct(fills), [null, null]),
  });
  const { tick } = street;
  street.tick = (t, s, dt) => {
    tick?.(t, s, dt);
    if (!t.cut) s.blade = s.plate = false;
    if (evening(t) && !on(t, "sp2-chair") && !on(t, "sp2-put") && !t.cut && !t.held && !t.pending && !t.trip && !t.bike.on && !t.bubbles.length && Math.abs(t.me.x - 890) < 420) t.direct(opens);
  };
}
function* opens(t) {
  const ciri = find(t, "ciri");
  yield 0.6;
  if (ciri) yield t.says(ciri, ...FOR_WHO);
  yield* borrows(t);
}
let flat = null;
function lying() {
  if (flat) return flat;
  const img = sword();
  flat = document.createElement("canvas");
  Object.assign(flat, { width: img.height, height: img.width });
  const g = flat.getContext("2d");
  g.translate(img.height / 2, img.width / 2);
  g.rotate(Math.PI / 2);
  g.drawImage(img, -img.width / 2, -img.height / 2);
  return flat;
}
