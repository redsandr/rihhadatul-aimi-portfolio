// What is under the saddle: two raincoats, folded. Nobody drives off in the
// rain before they are on, and nobody walks off in one that isn't theirs.
import { canvas, sprite, INK } from "./brush.js";
import { COATS, coatOf } from "./dress.js";

const RAIN = 0.25;
// These people already came out in one of their own.
const OWN = new Set(["courier", "fisher", "keeper"]);
const wet = (t) => Boolean(t.open && t.scene.outdoor && t.wx.rain >= RAIN);
const lent = (pal) => (pal && !OWN.has(pal.id) ? pal.id : null);
// Somebody can get on behind him when he has had his on for a while already.
const owed = (t) => {
  const id = lent(t.pillion);
  return id && t.jas?.pal !== id ? id : null;
};
export const needsJas = (t) => wet(t) && !t.cut && !t.trip?.clock && (!t.jas || Boolean(owed(t)));

const folded = new Map();
export function square(coat) {
  if (!folded.has(coat)) {
    const [dark, base, light, edge] = COATS[coat];
    folded.set(coat, sprite(13, 11, (b) => b.r(1, 2, 11, 8, base).r(1, 2, 11, 2, light).r(1, 5, 11, 1, dark).r(1, 9, 11, 1, dark).r(9, 2, 1, 8, dark).r(2, 3, 3, 1, edge), INK));
  }
  return folded.get(coat);
}
// The saddle, up on its hinge, with the dark box under it.
const lids = new Map();
export function lifted(img, face) {
  if (/up|down/.test(face)) return img;
  if (!lids.has(face)) {
    const c = canvas(img.width, img.height + 10);
    const g = c.getContext("2d");
    if (face === "left") g.translate(c.width, 0), g.scale(-1, 1);
    const put = (x, y, w, h, color) => ((g.fillStyle = color), g.fillRect(x, y, w, h));
    g.save();
    if (face === "left") g.translate(c.width, 0), g.scale(-1, 1);
    g.drawImage(img, 0, 10);
    g.restore();
    // Where the seat was: an open box. The seat stands up from its front end.
    g.clearRect(5, 16, 19, 4);
    put(5, 19, 19, 5, INK);
    put(6, 20, 17, 2, "#0f0c16");
    put(6, 22, 17, 1, "#4b4757");
    for (let i = 0; i < 15; i++) {
      const [x, y] = [23 - Math.round(i * 0.62), 18 - i];
      put(x - 2, y, 6, 1, INK);
      put(x - 1, y, 4, 1, "#2b2835");
      put(x + 2, y, 1, 1, "#4b4757");
    }
    put(12, 3, 7, 1, INK);
    lids.set(face, c);
  }
  return lids.get(face);
}

// Everybody with something to pull over their head does it at the same time,
// and nobody at quite the same speed.
function dressing(t, who, off) {
  for (const { p, coat, late } of who) p.don = { coat, late, k: off ? 1 : 0, off, sheet: coatOf(p, coat) };
  let clock = 0;
  const long = off ? 1.05 : 1.7;
  return (dt) => {
    clock += dt * (t.reduced ? 4 : 1);
    let done = true;
    for (const { p } of who) {
      if (!p.don) continue;
      const k = Math.max(0, Math.min(1, (clock - p.don.late) / long));
      p.don.k = off ? 1 - k : k;
      if (k < 1) done = false;
    }
    return done;
  };
}
const set = (t, who, jas) => {
  t.jas = jas;
  for (const { p } of who) {
    p.don = null;
    // Already on: nobody has to reach for it a second time.
    if (p.worn) Object.assign(p.worn, { hop: -1, next: 0, due: 0 });
  }
};
function* atSaddle(t) {
  const { bike, me } = t;
  const s = bike.face === "left" ? -1 : 1;
  yield t.goes(me, bike.x - s * 27, bike.y + 5, 96);
  me.face = s > 0 ? "right" : "left";
  yield 0.12;
  t.on.sound("creak");
  bike.lid = true;
  yield 0.22;
  return s;
}
const takes = (t, p, way, img, part) => {
  p.touch = { t: 0, long: 0.8, way, img, part };
  t.hear(p, "cloth");
};
const LINES = [
  ["There’s two. The pink one’s the spare.", { ciri: "It’s very pink.", theresa: "I’ve worn worse to a wedding.", driver: "Bang. My helmet’s orange.", fran: "Pink!" }],
  ["Head first. Then the arms.", { ciri: "I have put on armour, Sebas.", theresa: "I’m in. I think I’m in." }],
];
export function* suiting(t) {
  const { bike, me } = t;
  const pal = t.pillion;
  const n = t.suits || 0;
  t.suits = n + 1;
  const spare = owed(t);
  const mine = !t.jas;
  const s = yield* atSaddle(t);
  if (pal) {
    pal.way = null;
    // Nobody needs an umbrella and a raincoat.
    if (spare) pal.lent = true;
    if (spare) yield t.goes(pal, me.x - s * 23, me.y + 1, 120);
  }
  if (spare) {
    takes(t, me, "peek", square("spare"));
    yield 0.8;
    me.face = s > 0 ? "left" : "right";
    pal.face = s > 0 ? "right" : "left";
    takes(t, me, "give", square("spare"), "give");
    takes(t, pal, "give", square("spare"), "get");
    if (LINES[n] && !t.reduced) t.speak(me, LINES[n][0]);
    yield 0.85;
    me.face = s > 0 ? "right" : "left";
  }
  if (mine) {
    takes(t, me, "peek", square("poncho"));
    yield 0.8;
  }
  bike.lid = false;
  t.on.sound("tap");
  const who = [...(mine ? [{ p: me, coat: "poncho", late: 0 }] : []), ...(spare ? [{ p: pal, coat: "spare", late: 0.28 }] : [])];
  me.face = "down";
  if (spare) pal.face = "down";
  t.on.sound("cloth");
  yield dressing(t, who, false);
  set(t, who, { pal: spare || t.jas?.pal || null });
  if (spare && LINES[n]?.[1][spare]) t.speak(pal, LINES[n][1][spare]);
  yield 0.12;
  t.endCut();
  t.mount();
}
export function* folding(t) {
  const { bike, me, jas } = t;
  const pal = jas.pal && t.people().find((p) => p.id === jas.pal);
  const s = bike.face === "left" ? -1 : 1;
  const who = [{ p: me, coat: "poncho", late: 0 }];
  if (pal) {
    pal.way = null;
    who.push({ p: pal, coat: "spare", late: 0.2 });
  }
  yield* atSaddle(t);
  if (pal) yield t.goes(pal, me.x - s * 23, me.y + 1, 120);
  me.face = "down";
  if (pal) pal.face = "down";
  t.on.sound("cloth");
  yield dressing(t, who, true);
  set(t, who, null);
  if (pal) {
    me.face = s > 0 ? "left" : "right";
    pal.face = s > 0 ? "right" : "left";
    takes(t, pal, "give", square("spare"), "give");
    takes(t, me, "give", square("spare"), "get");
    yield 0.85;
  }
  me.face = s > 0 ? "right" : "left";
  if (pal) pal.lent = false;
  takes(t, me, "peek", square(pal ? "spare" : "poncho"), "put");
  yield 0.62;
  bike.lid = false;
  t.on.sound("tap");
  yield 0.2;
}
// Watched while nothing else is going on.
export function saddlebag(t, dt) {
  if (t.bike.on) {
    if (!needsJas(t)) return void (t.dry = 0);
    // The first drops are only drops.
    if ((t.dry = (t.dry || 0) + dt) < 1.1) return;
    t.dry = 0;
    t.think("Rain. Hang on, there’s something under the seat.");
    t.direct(suiting);
  } else if (t.jas) {
    if (t.sceneId !== "street" || Math.hypot(t.me.x - t.bike.x, t.me.y - t.bike.y) > 90) {
      const p = t.jas.pal && t.people().find((q) => q.id === t.jas.pal);
      if (p) p.lent = false;
      return void (t.jas = null);
    }
    if ((t.dry = (t.dry || 0) + dt) < 0.45) return;
    t.dry = 0;
    t.direct(folding);
  }
}
