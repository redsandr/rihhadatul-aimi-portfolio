// Whoever is walking with him never just stops being there. When he goes where
// they can't follow, or starts something that isn't for them, they say so, they
// say where they'll be, and that is where he finds them.
import { nameOf } from "../talk.js";
import { hands } from "./duet.js";
import { besides } from "./things.js";

// When this visit to the game began.
const OPENED = Date.now();
const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// What kind of company somebody is. Whoever isn't in here gets the plain
// manners, and every rule below works for them as well.
//   fights    goes where it's dangerous, and stays out of rooms instead
//   patience  minutes before they've walked themselves home (none: they wait)
//   home      where home is, and `keeps` is what remembers they're along
const PLAIN = {
  patience: 25,
  keeps: "with",
  go: { default: "[calm] You go on. I’ll be right here." },
  danger: "[worried] In there? ... That’s not for me. I’d only be somebody to look after.",
  stays: "[calm] No. If I’m in there you’ll be watching me, and not it.",
  hands: ["Come back the way you went in. In one piece.", "worried"],
  aside: ["Go on, you two. I’ll be here.", "calm"],
  excuse: ["You’ve got something to do, and I’d be in the way of it. Go on.", "calm"],
  back: ["There you are.", "warm"],
  again: ["There you are.", "Which way now?"],
};
const MANNERS = {
  theresa: {
    home: "mill",
    go: {
      bathroom: "[laughing] That one you can do on your own. I’ll look at your books.",
      gallery: "[curious] Go on. I’ll be out here.",
      default: "[calm] That’s not a door for me. Go on. I’ll be right here when you come out.",
    },
    stays: "[calm] No, love. If I’m in there you’ll be watching me, and not it.",
    hands: ["Show me both hands when you’re back. Both of them.", "worried"],
    aside: ["You two go on. I’ll stand here and enjoy the lamps.", "warm"],
    excuse: ["That’s the look of a man who’s promised somebody something. Go on. I’ll keep a chair warm.", "warm"],
    back: ["There you are. Which way now?", "warm"],
    again: ["There you are.", "I said good evening to a lamp post. It’s catching.", "Which way now?"],
  },
  ciri: {
    fights: true,
    patience: Infinity,
    keeps: null,
    go: {
      home: "[calm] I’ll watch the road. Somebody should.",
      warung: "[smug] If I go in there I’ll sit down, and if I sit down I’ll eat. I’ll be out here.",
      archive: "[calm] Paper. No. I’ll be out here, with things that move.",
      mill: "[calm] That’s your quiet place. I’ll keep an eye on the gate.",
      default: "[calm] I’ll keep watch. Don’t be long.",
    },
    aside: ["Go on. I’ll be here. I’m not the jealous kind. Mostly.", "smug"],
    back: ["Nothing moved. I’m a little disappointed.", "smug"],
    again: ["Ready.", "One moth. We came to an understanding.", "That was quick. Or I’m getting patient."],
  },
};
// She is on her way to somebody who is hurt, and that is all she is doing.
MANNERS.nurse = {
  fights: true,
  patience: Infinity,
  keeps: null,
  go: {
    home: "[calm] I’ll wait by the door. Be quick, and don’t run on wet stone.",
    default: "[calm] I’ll be out here. Get what we need.",
  },
  back: ["Got it? Good. Which way?", "calm"],
  again: ["Got it?", "Which way?"],
};
export const manner = (id) => ({ ...PLAIN, ...MANNERS[id], go: { ...PLAIN.go, ...MANNERS[id]?.go } });
const said = (line) => line.match(/^\[(\w+)\] (.*)$/s).slice(1);
// What people call a place when they say they'll be in it, and where to sit.
const CALLED = {
  warung: ["the warung", 214, 262],
  lane: ["the lane", 96, 270],
  crossroad: ["the goats", 270, 386],
  hill: ["the hill", 420, 268],
  home: ["your place"],
  archive: ["the archive"],
};
// Somewhere to sit and wait, from where he leaves them: a warm room with
// chairs behind one of these doors, or a spot out here, or simply this one.
const warmth = (t, p) => {
  const here = t.sceneId;
  const near = (t.scene.doors || []).some((d) => d.to === "warung") || here === "archive" ? "warung" : here;
  const [name = "right here", x = p.x, y = p.y] = CALLED[near] || [];
  return { scene: near, x, y, name };
};
// More than one person can be waiting for him, in more than one place.
const parse = (one) => {
  const [id, scene, x, y, since, why, count] = one.split("|");
  return { id, scene, x: +x, y: +y, since: +since, why, count };
};
export const seats = (t) => (t.vars.waits ? String(t.vars.waits).split(";").map(parse) : []);
const seated = (t, list) => t.set("waits", list.length ? list.map((w) => [w.id, w.scene, w.x, w.y, w.since, w.why, w.count].join("|")).join(";") : null);
export const waiting = (t, id) => seats(t).find((w) => w.id === id) || null;
const nights = (t) => ["pk-won", "r6-won", "gv", "r4-down"].filter((f) => on(t, f)).length;
// It stays the same person all the way through, wherever they have got to. A
// copy would leave their last words hanging over an empty piece of road.
export const park = (t, p, spot, why) => {
  seated(t, [...seats(t).filter((w) => w.id !== p.id), { id: p.id, scene: spot.scene || t.sceneId, x: Math.round(spot.x), y: Math.round(spot.y), since: Date.now(), why, count: nights(t) }]);
  (t.sitting ||= {})[p.id] = Object.assign(p, { stay: t.hop, hailed: true, pal: false, reach: 30, way: null, step: 0, base: { x: p.x, y: p.y } });
  t.pal = null;
};
const joins = (t, p) => {
  free(t, p.id);
  t.pal = Object.assign(p, { pal: true, reach: 27, way: null, side: null, spot: null, stay: null });
};
const free = (t, id) => {
  seated(t, seats(t).filter((w) => w.id !== id));
  if (t.sitting) delete t.sitting[id];
};
// The story needs them somewhere else: they have got up and come along.
export const unpark = (t, id) => waiting(t, id) && free(t, id);
// He is about to leave from here with them, and they've been waiting in sight.
export const collect = (t, id) => {
  const w = waiting(t, id);
  const p = w && sitter(t, w);
  if (p) joins(t, p);
};
// Everybody who is waiting, if this is where.
export const sitters = (t) => (t.mode === "play" && t.vars.waits ? seats(t).map((w) => sitter(t, w)).filter(Boolean) : []);
const sitter = (t, w) => {
  if (w.scene !== t.sceneId) return null;
  const old = t.sitting?.[w.id];
  if (old?.stay === t.hop) return old;
  const spot = t.free(w.x, w.y);
  const p = ((t.sitting ||= {})[w.id] = {
    id: w.id, sheet: t.guest(w.id), ...spot, homeX: 7, face: "down", step: 0, wait: 0, stay: t.hop, hailed: true, reach: 30,
    base: { ...spot },
  });
  const seat = w.why === "danger" && besides(t, w.id, 150, spot);
  if (seat) Object.assign(p, { x: seat.x, y: seat.y, above: seat.z, sit: seat.pose, ...(w.scene === "warung" && { eat: "cup" }) });
  return p;
};

// ------------------------------------------------------------- going without
// Places where somebody could get hurt, and what the ones who aren't used to
// that say about them. Anything as dark as that counts, written down or not.
const DANGER = {
  forest: {
    theresa: "[worried] Is that the wood? The one with the... no. I’ve got a mill, a cough, and one good apron.",
    mine: "There’s something in there I said I’d finish.",
    home: "Then I’ll take you home first. The wood isn’t going anywhere.",
  },
  grave: {
    theresa: "[worried] You’ve got that look. The one where you’re about to say it’s only a parcel.",
    mine: "There’s something down there I said I’d look at.",
    home: "Then I’ll take you home first. It’s only a parcel.",
  },
};
const OTHER = { mine: "It’s something I said I’d do.", home: "Then I’ll take you home first. It can wait." };
const risky = (t, to) => Boolean(DANGER[to] || t.scenes[to]?.dread >= 0.7);
function* parts(t, p, to, go) {
  const last = { x: p.x, y: p.y };
  t.on.flag(`aw-${p.id}-${to}`);
  const { go: lines } = manner(p.id);
  const [mood, text] = said(lines[to] || lines.default);
  yield t.says(p, text, mood);
  park(t, p, last, "door");
  go();
}
// Out through the right door, at a walk, and that's where they are from now on.
function* settles(t, p, warm) {
  const out = warm.scene === t.sceneId ? warm : (t.scene.doors || []).find((d) => d.to === warm.scene) || t.door(p);
  let left = 6;
  const walk = t.goes(p, out.x, out.y + (out === warm ? 0 : 8), 96);
  yield (dt) => (left -= dt) < 0 || walk(dt) || (left < 4 && !t.onScreen(p));
  // What was said goes out through the door as well.
  if (warm.scene !== t.sceneId) for (const b of t.bubbles) if (b.p === p) b.life = 0;
  park(t, p, warm, "danger");
}
function* asks(t, p, to, go) {
  const warm = warmth(t, p);
  const { me } = t;
  const how = manner(p.id);
  const what = { ...OTHER, ...DANGER[to] };
  p.face = t.toward(p);
  // They have had this talk. She only needs to hear that he's going.
  if (on(t, `aw-${p.id}-${to}`)) {
    yield t.says(me, "I’ve got to go in there again.");
    yield t.says(p, `I know. ${warm.name[0].toUpperCase()}${warm.name.slice(1)}. ${how.hands[0].split(".")[0]}.`, how.hands[1]);
    yield* settles(t, p, warm);
    return go();
  }
  t.show(p, "drop");
  yield 0.5;
  // He takes them along as far as they go, and what happens next is his call.
  yield t.offers(p, `${what[p.id] || how.danger}
    > ${what.mine}
    [calm] I believe you. That’s what worries me.
    ? Wait for me at ${warm.name}? It’s warm there. => [warm] I can do that. I’m very good at waiting. I’ve got references. @ans-wait
    ? ${what.home} => [shy] ... You’d put it off, for me? All right. Slowly, then. I’m not done looking. @ans-home
    ? Come with me. => ${how.stays} @ans-no`);
  yield () => !t.held;
  t.words = null;
  const answer = t.answer;
  t.answer = null;
  if (answer === "home" || !answer) return void (me.path = null);
  t.on.flag(`aw-${p.id}-${to}`);
  if (answer === "no") yield t.says(p, `I’ll be at ${warm.name}. Go on.`, "calm");
  yield t.says(p, ...how.hands);
  // They go first, so that he's the one who sees where to.
  yield* settles(t, p, warm);
  go();
}
// True when somebody has something to say about it first.
export function parting(t, to, go) {
  if (t.cut || t.trip || t.night?.dream) return false;
  const p = t.company();
  const pal = p && t.pals(p.id);
  const how = p && manner(p.id);
  if (!pal || pal.some((c) => c.scenes.includes(to)) || how.home === to) return false;
  const talk = risky(t, to) && !how.fights;
  // The second time at the same door nobody needs it explained.
  if (!talk && on(t, `aw-${p.id}-${to}`)) {
    park(t, p, { x: p.x, y: p.y }, "door");
    return false;
  }
  t.stop();
  if (t.bike.on) t.dismount();
  t.direct((q) => (talk ? asks : parts)(q, p, to, go));
  return true;
}
// He is about to do something with somebody else. That's theirs.
export function* aside(t, line, mood) {
  const p = t.company();
  if (!p) return;
  yield t.says(p, ...(line ? [line, mood || "warm"] : manner(p.id).aside));
  park(t, p, { x: p.x, y: p.y }, "trip");
}
// The story has just turned to somebody else, and this one was still walking
// next to him. Nobody evaporates over that: they say so, and go and sit down.
function* excused(t, id, at) {
  // They may have taken a step or two since he last looked.
  const now = t.leaving.find((q) => q.id === id) || at;
  t.leaving = t.leaving.filter((q) => q.id !== id);
  const p = t.actor(id, now.x, now.y, { face: now.face });
  p.face = t.toward(p);
  yield 0.2;
  yield t.says(p, ...manner(id).excuse);
  yield* settles(t, p, warmth(t, p));
  t.stage = t.stage.filter((q) => q !== p);
}

// ------------------------------------------------------------- and back again
const BACK = {
  fought: [
    ["You smell of frost. Hands. Both. ... Right. Now the rest of you. Turn round.", "worried"],
    "It’s done. They’re quiet.",
    ["I counted the cups on that shelf. Eleven. I counted them a good few times.", "calm"],
  ],
  quiet: [
    ["Both hands. Good. That was quicker than I’d planned to worry.", "warm"],
    "I went and looked. It’ll keep.",
    ["Then come and sit where I can see you.", "calm"],
  ],
};
function* returns(t, p, w) {
  const { me } = t;
  t.on.flag(`aw-${p.id}-back`);
  if (p.sit) {
    yield 0.4;
    Object.assign(p, t.free(p.x, p.y + 12), { sit: null, eat: null, above: 0 });
    t.on.sound("cloth");
  }
  if (w.why !== "danger" || p.id !== "theresa") yield t.says(p, ...manner(p.id).back);
  else {
    t.show(p, "wow");
    yield t.goes(p, me.x + (p.x < me.x ? -24 : 24), me.y + 2, 104);
    me.face = t.toward(me, p);
    const [a, mine, b] = BACK[nights(t) > +w.count ? "fought" : "quiet"];
    t.says(p, ...a);
    if (me.sit) yield 2.5;
    else yield* hands(t, p, me);
    yield t.says(me, mine);
    yield t.says(p, ...b);
  }
  joins(t, p);
}
export function along(t) {
  if (t.mode !== "play" || t.cut || t.pending || t.held || t.night?.dream) return;
  // Who was next to him a moment ago, and isn't now, without a word?
  const now = t.company();
  const was = t.beside;
  t.beside = now && { id: now.id, x: now.x, y: now.y, face: now.face, hop: t.hop };
  if (was && was.hop === t.hop && was.id !== now?.id && !t.trip && !t.scene.state.fight) {
    const { keeps } = manner(was.id);
    if (keeps && t.vars[keeps] === was.id && !Number(t.vars.fri) && !waiting(t, was.id) && !t.stage.some((p) => p.id === was.id))
      return t.direct((q) => excused(q, was.id, was));
  }
  for (const w of seats(t)) if (minds(t, w)) return;
}
// One of the people who are waiting. True when that was all there is time for.
function minds(t, w) {
  // The story has gone somewhere they aren't in.
  if (Number(t.vars.fri)) return void free(t, w.id);
  const how = manner(w.id);
  const name = nameOf(w.id, t.flags);
  // Nobody waits through the hours the game was switched off.
  if (Date.now() - Math.max(w.since, OPENED) > how.patience * 60000 && (t.sceneId === w.scene || t.sceneId === how.home)) {
    free(t, w.id);
    if (how.keeps && t.vars[how.keeps] === w.id) t.set(how.keeps, null);
    t.think(t.sceneId === how.home ? `The light’s on. ${name} walked home without me. I said I’d be back.` : `There’s a cup here, washed and upside down. ${name} must have walked home. ... I said I’d be back.`);
    return true;
  }
  // They might have been told to go somewhere he hasn't been since.
  if (w.scene !== t.sceneId) {
    if (w.why === "danger" && t.sceneId === "street" && t.toldWait !== t.hop && t.time - (t.toldAt || 0) > 90) {
      Object.assign(t, { toldWait: t.hop, toldAt: t.time });
      t.after(3, () => waiting(t, w.id) && !t.cut && t.think(`${name}’s still at ${CALLED[w.scene]?.[0] || "that place"}. I said I’d come back.`));
    }
    return false;
  }
  const p = sitter(t, w);
  if (!p || t.trip || t.bike.on || far(p, t.me) > 170 || !t.onScreen(p)) return false;
  // Not now: he's with somebody else, and it's their turn.
  const other = t.company();
  if ((other && other.id !== p.id) || !t.pals(p.id).some((c) => c.scenes.includes(t.sceneId))) return false;
  if (w.why === "danger" || !on(t, `aw-${p.id}-back`)) return t.direct((q) => returns(q, p, w)), true;
  joins(t, p);
  if (Math.random() < 0.4) t.speak(t.pal, how.again[Math.floor(Math.random() * how.again.length)], "warm");
  return true;
}
