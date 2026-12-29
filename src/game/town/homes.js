// Where people are when they aren't at work. The town's clock doesn't move, so
// nobody goes by the hour: it goes by the doors Sebas has been through. A is
// where everybody knows them from, B is somewhere on the way, C is home. It's
// only ever decided at a door, and never about anybody he can still see.
import { isMet } from "../bonds.js";
import { doors, rushing } from "../pace.js";
import { open } from "../rantang.js";
import { nextTalk } from "../talk.js";
import { PAIRS } from "./pairs.js";
import { sprite } from "./brush.js";
import { low } from "./nights.js";
import { owed } from "./washing.js";
import { partOf } from "./way.js";

const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// b, c: where, and how. Without a c, somebody only passes through.
// `from`: the scene they are missed in. `when`: the first time it can happen.
export const HOMES = {
  // He doesn't leave the coals for anybody. Then one night he knocks on Sebas'
  // door, and after that he knows that it can be done.
  cook: { from: "street", stays: [6, 10], when: (t) => on(t, "zul-came"), b: ["lane", { x: 296, y: 666, face: "up" }], c: ["lane", { x: 66, y: 450, face: "down" }], away: "He’s fetching water. He says don’t touch the sauce.", home: "Gone home for a minute. The fisherman’s listening to the coals." },
  barista: { from: "warung", b: ["lane", { x: 494, y: 738, sit: "front", face: "down" }], c: ["lane", { x: 452, y: 676, face: "down" }], away: "He’s out the back, on a crate. Two minutes. He counts them.", home: "He’s gone up. The cups are washed, so he’ll be a while." },
  guard: { from: "street", b: ["lane", { x: 370, y: 214, face: "left" }], c: ["lane", { x: 478, y: 206, face: "up" }], away: "He’s up the stairs, at his post. Somebody has to guard the guard post.", home: "He went home. He said it was a patrol." },
  nenek: { from: "street", b: ["street", { x: 1190, y: 232, face: "up" }], c: ["lane", { x: 150, y: 204, sit: "front", face: "down" }], away: "She’s across from the photo place. She just stands there sometimes.", home: "Home. She said her knee’s had enough of that bench." },
  student: { from: "warung", b: ["lane", { x: 370, y: 427, sit: "front", face: "down" }], c: ["lane", { x: 548, y: 452, face: "left" }], away: "He took his papers up to the long table.", home: "He went to his room. He said “to sleep”. He’s had four coffees." },
  courier: { from: "street", b: ["lane", { x: 190, y: 640, face: "up" }], away: "He ran up the stairs. Then down. Then up again. He’s got one envelope." },
};
const STAY = { a: [3, 6], b: [1, 2], c: [2, 3] };
const span = ([a, z]) => a + Math.floor(Math.random() * (z - a + 1));
const state = (t) => t.vars.homes || {};
// She has gone up without her plate, and she's waiting to see who brings it.
export const homeOf = (t, id) => (id === "nenek" && open(t.flags) ? "c" : state(t)[id]?.at || "a");
export const isAway = (t, id) => homeOf(t, id) !== "a";

// Nothing of this while the story needs the street the way it is.
const quiet = (t) =>
  t.mode === "play" && on(t, "pro") && !on(t, "posted") && !Number(t.vars.fri) && !partOf(t) && !low(t) && !t.trip && !t.night && !t.feast && !(on(t, "r1-on") && !on(t, "r2-on")) && !rushing(t.flags) && t.skies.town.level < 2;
// Whoever has something to say, or is on somebody's list, is where he expects.
const needed = (t, id) => {
  if (t.held_ === id) return false;
  if (!isMet(id, t.flags)) return true;
  if (HOMES[id].when && !HOMES[id].when(t)) return true;
  if (t.goal?.npc === id || t.awaited?.has(id) || t.naps[id] > t.time) return true;
  if (Object.entries(PAIRS).some(([key, [x, y]]) => t.duos?.[key]?.on && (x === id || y === id))) return true;
  return Boolean(nextTalk(id, { ...t.know(), scene: HOMES[id].from, pal: null })?.key);
};
const after = (id, at, dry) => (at === "a" ? (dry || !HOMES[id].c ? "b" : "c") : at === "b" && HOMES[id].c ? "c" : "a");
const placeAt = (id, at) => (at === "a" ? HOMES[id].from : HOMES[id][at][0]);

export function homing(t) {
  const now = state(t);
  if (!quiet(t)) {
    if (Object.keys(now).length) t.set("homes", null);
    return;
  }
  const n = doors(t.vars);
  const next = { ...now };
  // Whom he has just been standing next to, one door ago.
  const seen = new Set(t.roll?.was?.keys?.() || []);
  const dry = !t.skies.town.level;
  const put = (id, at) => (next[id] = { at, till: n + span((at === "a" && HOMES[id].stays) || STAY[at]) });
  const gone = () => Object.entries(next).filter(([, h]) => h.at !== "a").map(([id]) => id);
  const room = (id) => {
    const list = gone().filter((q) => q !== id);
    // Never the whole street, and never an empty coffee shop.
    return list.filter((q) => HOMES[q].from === HOMES[id].from).length < (HOMES[id].from === "warung" ? 1 : 2);
  };
  for (const id of Object.keys(HOMES)) {
    const h = next[id];
    const must = needed(t, id);
    if (must) {
      if (!h || h.at !== "a") put(id, "a");
      continue;
    }
    if (!h) {
      next[id] = { at: "a", till: n + 1 + Math.floor(Math.random() * 5) };
      continue;
    }
    if (n < h.till) continue;
    const to = after(id, h.at, dry);
    // Not from one room into the next with him in between.
    if (seen.has(id) && [placeAt(id, h.at), placeAt(id, to)].includes(t.sceneId)) continue;
    if (to !== "a" && !room(id)) continue;
    put(id, to);
  }
  // It's where they live. There is always somebody.
  if (t.sceneId === "lane") {
    const here = () => Object.entries(next).filter(([id, h]) => h.at !== "a" && placeAt(id, h.at) === "lane").length;
    for (const id of ["student", "guard", "barista", "nenek", "cook"].sort(() => Math.random() - 0.5)) {
      if (here() >= 2) break;
      if (next[id]?.at === "a" && !needed(t, id) && !seen.has(id) && room(id)) put(id, dry && Math.random() < 0.4 && HOMES[id].b[0] === "lane" ? "b" : "c");
    }
  }
  t.set("homes", next);
}

// The kentongan says “come”. Whoever of `list` is nearest to one of the ways up,
// and not up here already, is on the stairs. Says who, and from which side.
export function calledOver(t, list) {
  const door = (id) => t.scene.edges.find((e) => e.to === HOMES[id].from);
  const who = list
    .filter((id) => homeOf(t, id) === "a" && !needed(t, id))
    .sort((a, b) => far({ x: door(a).in[0], y: door(a).in[1] }, t.me) - far({ x: door(b).in[0], y: door(b).in[1] }, t.me))[0];
  if (!who) return null;
  const at = HOMES[who].b[0] === "lane" ? "b" : "c";
  t.set("homes", { ...state(t), [who]: { at, till: doors(t.vars) + span(STAY[at]) } });
  const [x, y] = door(who).in;
  return { id: who, x, y };
}

// Puts the other places into the scenes, each of them only when it's its turn.
export function settleIn(scenes) {
  for (const [id, h] of Object.entries(HOMES)) {
    const own = scenes[h.from].people.find((p) => p.id === id);
    const was = own.when;
    own.when = (t) => !isAway(t, id) && (!was || was(t));
    for (const at of ["b", "c"])
      if (h[at]) scenes[h[at][0]].people.push({ id, reach: 36, home: at, ...h[at][1], when: (t) => homeOf(t, id) === at });
  }
  // What he leaves behind when he goes: a stove that's banked, and a note.
  const note = sprite(34, 21, (b) => {
    b.r(0, 1, 34, 20, "#6b4a30");
    b.r(1, 1, 32, 18, "#c39a63");
    b.r(1, 1, 32, 1, "#dcb67c");
    b.r(24, 1, 1, 18, "#ab8350");
    for (const [x, y, w] of [[4, 4, 9], [15, 4, 11], [4, 8, 6], [4, 13, 11], [17, 13, 5], [24, 13, 6]]) b.r(x, y, w, 2, "#2b2029");
  }, null);
  scenes.street.items.push({ img: (_, __, t) => (t && isAway(t, "cook") ? note : null), x: 724, y: 365, above: 49 });
  scenes.street.props.push({
    id: "gone-cook", x: 740, y: 412, reach: 40, mark: [724, 330],
    gone: (_, t) => !isAway(t, "cook"),
    verb: "Read the piece of cardboard",
    act: () => ["paper", "BACK SOON. SIT. DON’T TOUCH THE SAUCE."],
  });
}

// ------------------------------------------------- what's said about it, once
// Whoever stands nearby knows where they went. Said when he comes looking, and
// only once for each time they're gone.
const NEAR = { cook: { x: 716, y: 392 }, barista: { x: 104, y: 166 }, guard: { x: 184, y: 240 }, nenek: { x: 392, y: 412 }, student: { x: 84, y: 250 }, courier: { x: 560, y: 240 } };
const MOOD = { cook: "happy", nurse: "tired", student: "shy", guard: "calm", fisher: "calm", barista: "calm", nenek: "smug", driver: "happy", photographer: "happy", courier: "worried" };
// The mango he left at somebody's door (lanetales.js). Once, wherever they are.
const MANGO = {
  guard: "[curious] There was a mango on my step. I’ve entered it as “found property”. Then I ate it.",
  nenek: "[smug] Somebody left me a mango with two dents in it. I cut round them.",
};
function mangoFrom(t, id) {
  const m = t.vars.mango;
  if (m?.who !== id || m.told || t.sceneId === "lane") return null;
  t.set("mango", { ...m, told: true });
  return MANGO[id];
}
export function talkOfHomes(t, dt) {
  if (t.mode !== "play" || t.held || t.cut || t.night || t.trip || t.pending || t.bubbles.length || (t.homeWait = (t.homeWait ?? 2) - dt) > 0) return;
  t.homeWait = 0.6;
  const people = t.people().filter((p) => !p.frames && !p.trek && !p.mute && t.onScreen(p));
  // Their washing first: that's between the two of them.
  for (const p of people) {
    const line = far(p, t.me) < 78 && isMet(p.id, t.flags) && (owed(t, p.id) || mangoFrom(t, p.id));
    if (!line) continue;
    t.homeWait = 6;
    p.hailed = true;
    return t.cry(p, [line]);
  }
  for (const [id, h] of Object.entries(HOMES)) {
    const at = homeOf(t, id);
    if (at === "a" || h.from !== t.sceneId || far(NEAR[id], t.me) > 74) continue;
    const till = state(t)[id].till;
    if ((t.askedFor ??= {})[id] === till) continue;
    const p = people.filter((q) => q.id !== id && MOOD[q.id] && far(q, NEAR[id]) < 230).sort((a, b) => far(a, t.me) - far(b, t.me))[0];
    if (!p) continue;
    t.askedFor[id] = till;
    t.homeWait = 8;
    return t.cry(p, [`[${MOOD[p.id]}] ${at === "b" ? h.away : h.home}`]);
  }
}
