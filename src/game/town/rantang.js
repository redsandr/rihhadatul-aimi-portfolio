// Nenek's plate goes back up the lane, and three tins come down again with him:
// one for a man who eats standing next to the door, one that goes up in a
// basket, and one for somebody who only stops when he does.
import { DOCTOR, FIRST, HERE, PACKED, REST, SAT, UPSTAIRS, all, back, choose, open, out, tastes } from "../rantang.js";
import { piringNenek, rantang } from "./bawaan.js";
import { sprite } from "./brush.js";
import { gives } from "./duet.js";
import { CHAIRS } from "./lane.js";

const on = (t, f) => t.flags.has(f);
const find = (t, id) => t.people().find((p) => p.id === id);
const still = (p, face) => Object.assign(p, { face, step: 0, moving: false });
const given = (t) => t.vars.tins || {};
const takes = (t, id, n) => {
  t.set("tins", { ...given(t), [id]: n });
  t.on.flag(`tin-${id}`);
};
function* asks(t, p, text) {
  yield t.offers(p, text);
  yield () => !t.held;
  t.words = null;
  const { answer } = t;
  t.answer = null;
  return answer;
}
// Somebody who closes the box in the middle of it hasn't given anything away.
function* picks(t, p, id, thanks) {
  const n = yield* asks(t, p, choose(id, given(t), thanks));
  return ["top", "mid", "big"].includes(n) ? n : null;
}

// ------------------------------------------------------------------- upstairs
function* returns(t) {
  const { me } = t;
  const nenek = find(t, "nenek");
  me.face = t.toward(me, nenek);
  yield* gives(t, me, nenek, piringNenek);
  yield* asks(t, nenek, PACKED);
  if (!on(t, "tr-back")) return;
  t.on.sound("tap");
}
// Asked for when he sits down: this file and the lane read each other.
const seat = () => CHAIRS[4];
function* finishes(t) {
  const { me } = t;
  const nenek = find(t, "nenek");
  me.face = t.toward(me, nenek);
  yield* gives(t, me, nenek, rantang);
  yield* asks(t, nenek, back(given(t)));
  yield t.goes(me, seat()[0], seat()[1] + 14, 62);
  t.sit(seat()[0], seat()[1] + 3, "front", "sate", seat()[1] + 4);
  Object.assign(me, { eaten: 0, bite: 1.8 });
  t.look = { x: 162, y: 200 };
  yield 3.4;
  yield t.says(nenek, ...SAT.saw);
  yield t.says(me, SAT.when);
  yield t.says(nenek, ...SAT.window);
  yield 3;
  yield t.says(me, SAT.muse);
  yield 2.4;
  yield t.says(nenek, ...SAT.go);
  t.on.flag("tins");
  me.eat = null;
  t.look = null;
}

// ------------------------------------------------------------- in the archive
function* doctor(t) {
  const { me } = t;
  const old = find(t, "tenma");
  me.face = t.toward(me, old);
  yield* asks(t, old, FIRST.tenma);
  const n = yield* picks(t, old, "tenma");
  if (!n) return;
  const he = t.actor("tenma", old.x, old.y);
  yield* gives(t, me, he, rantang);
  takes(t, "tenma", n);
  // As near to the way out as he can get, with his bag still on.
  if (t.sceneId === "archive") yield t.goes(he, 258, 284, 66);
  still(he, "left");
  Object.assign(he, { eat: "sate", eaten: 0, bite: 1.1 });
  yield 1.6;
  yield* asks(t, he, tastes("tenma", n));
  yield 0.6;
  yield t.says(me, DOCTOR.chair);
  yield t.says(he, ...DOCTOR.habit);
  yield t.says(me, DOCTOR.leaving);
  yield t.says(he, ...DOCTOR.night);
  yield 1.2;
  he.eat = null;
  t.on.sound("water");
  yield 1.4;
  yield t.says(he, ...DOCTOR.washed);
  yield* gives(t, he, me, rantang);
}

// ----------------------------------------------------------------- Rusun C, 302
const ROPE = 250;
const basket = sprite(24, ROPE, (b) => {
  const y = ROPE - 16;
  b.r(11, 0, 2, y - 8, "#8a7350").r(11, 0, 1, y - 8, "#bfa878");
  b.line(12, y - 9, 3, y, "#a08a62").line(12, y - 9, 20, y, "#a08a62");
  b.r(1, y, 22, 14, "#1d1724").r(2, y + 1, 20, 2, "#d9b878").r(3, y + 3, 18, 9, "#a87a44").r(4, y + 12, 16, 1, "#6b4a2a");
  for (let x = 4; x < 20; x += 4) for (let i = 0; i < 3; i++) b.r(x + (i % 2) * 2, y + 4 + i * 3, 2, 1, "#d9b878");
});
const TOP = 46;
const DOWN = 212;
const AT = 1350;
const lowers = (t, to, speed) => (dt) => {
  const s = t.scene.state;
  s.basket ??= TOP;
  const way = Math.sign(to - s.basket);
  s.basket += way * Math.min(Math.abs(to - s.basket), (t.reduced ? 900 : speed) * dt);
  return s.basket === to;
};
function* knocks(t) {
  const { me } = t;
  const s = t.scene.state;
  yield t.goes(me, 1384, 228, 70);
  me.face = "up";
  t.on.sound("knock");
  yield 1.1;
  // A short screen loses its lower half to the box, so there the street moves up.
  t.look = { x: AT, y: t.h * t.css < 460 ? 278 : 176 };
  const voice = { id: "ashley", x: AT, y: 60 };
  yield* asks(t, voice, FIRST[302]);
  yield t.goes(me, AT + 28, 232, 60);
  still(me, "left");
  yield lowers(t, DOWN, 460);
  t.on.sound("land");
  t.quake?.(1.5);
  yield 0.4;
  const n = yield* picks(t, voice, "302");
  if (n) {
    t.reach(AT, DOWN - 8, null, "touch");
    yield 0.6;
    takes(t, "302", n);
    yield lowers(t, TOP, 74);
    s.basket = null;
    yield 1.6;
    yield* asks(t, voice, tastes("302", n));
    yield 2.6;
    yield* asks(t, voice, `[${UPSTAIRS.fast[1]}] ${UPSTAIRS.fast[0]}\n${UPSTAIRS.tell}`);
    yield lowers(t, DOWN, 460);
    t.on.sound("tap");
    yield 0.3;
    t.reach(AT, DOWN - 8, null, "touch");
    yield 0.6;
  }
  yield lowers(t, TOP, 90);
  s.basket = null;
  t.look = null;
}
function* outside(t, id) {
  const { me } = t;
  const p = find(t, "ashley") || find(t, id);
  me.face = t.toward(me, p);
  yield* asks(t, p, FIRST.outside);
  const n = yield* picks(t, p, "302", HERE);
  if (!n) return;
  yield* gives(t, me, p, rantang);
  takes(t, "302", n);
  yield 1.4;
  yield* asks(t, p, tastes("302", n));
  yield t.says(p, ...UPSTAIRS.fast);
  yield* asks(t, p, UPSTAIRS.told);
  yield* gives(t, p, me, rantang);
}

// ------------------------------------------------------- somebody who won't stop
function* rests(t) {
  const { me } = t;
  const [x, y, pose, z] = t.scene.state.spot;
  t.sit(x, y, pose, null, z);
  const old = find(t, "courier");
  const he = t.actor("courier", old?.x ?? 1460, old?.y ?? 306, { sit: null });
  const side = x > 1210 || t.scene.state.porch ? -1 : 1;
  yield t.goes(he, x + side * 30, Math.min(y + 12, 416), 150);
  still(he, side > 0 ? "left" : "right");
  yield* asks(t, he, FIRST.courier);
  const n = yield* picks(t, he, "courier");
  if (!n) return;
  t.on.sound("tap");
  takes(t, "courier", n);
  Object.assign(he, { x: x + side * 27, y, sit: "front", face: "down", above: z ? z - y : 0, eat: "sate", eaten: 0, bite: 0.8 });
  t.on.sound("sit");
  yield 1.4;
  yield* asks(t, he, tastes("courier", n));
  yield 1.2;
  yield t.says(he, ...REST.hot);
  yield t.says(me, REST.rush);
  yield 0.8;
  yield t.says(he, ...REST.why);
  if (!on(t, "parcel") && !on(t, "case-box")) yield t.says(he, ...REST.box);
  if (!on(t, "in-dungeon")) yield t.says(he, ...REST.dungeon);
  yield 3.2;
  Object.assign(he, t.free(he.x, Math.min(y + 14, 416)), { sit: null, eat: null, above: 0 });
  yield t.says(he, ...REST.time);
  yield t.goes(he, he.x + side * 60, he.y, 150);
  yield t.goes(he, x + side * 30, he.y, 150);
  yield t.says(he, ...REST.sign);
  t.on.sound("stamp");
  yield 0.5;
}

// Sitting down, he puts them on the ground in front of him.
const feet = (t) => (t.me.sit && out(t.flags) ? [{ img: rantang, x: t.me.x - 15, y: t.me.y + 9, z: (t.me.sit.z || t.me.y) + 2 }] : []);

// What talking to one of them turns into.
export function tinned(t, id) {
  if (!open(t.flags)) return null;
  if (id === "nenek" && t.sceneId === "lane") return !on(t, "tr-back") ? returns : all(t.flags) ? finishes : null;
  if (!out(t.flags)) return null;
  if (id === "tenma" && !on(t, "tin-tenma")) return doctor;
  if (/^(ashley|andrew)$/.test(id) && t.sceneId === "street" && !on(t, "tin-302")) return (q) => outside(q, id);
  return null;
}
export function rusun(street) {
  street.props.push({
    id: "rusun", x: 1370, y: 230, reach: 30, first: true, mark: [1400, 128], verb: "Knock for 302",
    gone: (s, t) => !out(t.flags) || on(t, "tin-302") || on(t, "case-flat") || Boolean(t.cut),
    act: (s, t) => void t.direct(knocks),
  });
  const { tick, actors } = street;
  street.actors = (s, time, t) => [...(actors?.(s, time, t) || []), ...(s.basket ? [{ img: basket, x: AT, y: s.basket, z: 216 }] : []), ...feet(t)];
  street.tick = (t, s, dt) => {
    tick?.(t, s, dt);
    if (!t.cut) s.basket = null;
    const { sit } = t.me;
    if (!out(t.flags) || on(t, "tin-courier") || t.cut || t.held || t.trip || t.pending || !sit || sit.bed) return void (s.rested = 0);
    // He has to have seen it from somewhere first.
    if ((s.rested = (s.rested || 0) + dt) < 1.4) return;
    s.spot = [t.me.x, t.me.y, sit.pose, sit.z];
    t.direct(rests);
  };
}
