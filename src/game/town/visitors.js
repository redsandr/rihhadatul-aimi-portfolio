// The other direction. Up to here he went to them; from here on somebody now and
// then comes to him, and nobody has asked them to. A knock, a voice, and then
// it's his decision: he can open, he can go out, he can let it be quiet. Who
// comes, and when, is a rule about the two of them and never a place in the
// story. Anybody can be added to CALLERS.
import { friends, isHurt, isMet, trusts } from "../bonds.js";
import { alone, dark, knocked, nightOf, open } from "../malam.js";
import { image, parcels } from "../bag.js";
import { OWN, ago, doors, rushing } from "../pace.js";
import { ATHOME, FAVOURS } from "./datang.js";
import { gives } from "./duet.js";
import { smear, wipe } from "./looks.js";
import { low } from "./nights.js";
import { EDGE, dish, habit, holding } from "./piring.js";
import { HELD, free, pose } from "./selasa/gerak.js";
import { watchRain } from "../neighbours.js";
import { winter } from "./sky.js";
import { talks } from "./way.js";
import { box, knocks, potatoes, types } from "./malam/pintu.js";

const on = (t, f) => t.flags.has(f);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mark = (t, key, id) => t.set(key, { ...t.vars[key], [id]: doors(t.vars) });
const raining = (t) => t.skies.town.level === 1;
// Ciri's supper has moved to that bench.
const porch = (t) => (on(t, "r1-on") && !on(t, "r2-on")) || (on(t, "r6-home") && !on(t, "r6-ask"));

// Nobody knocks in the middle of something.
export const calm = (t) =>
  t.mode === "play" && on(t, "pro") && !on(t, "posted") && !Number(t.vars.fri) && !t.vars.lost && !low(t) && !t.trip && !t.night && !t.company() && !t.feast && !alone(t) && !dark(t.flags) && !rushing(t.flags);
const free4 = (t) => !t.cut && !t.held && !t.pending && !t.fade && !t.lens;

// ------------------------------------------------------- Bang Zul, at the door
// He has never left the coals. That's all there is to say about it, so nobody
// says it.
const NOTICED = {
  sit: `[calm] You haven’t been by.
    > I’ve been working.
    [calm] I know. Your light’s on. ... I kept the stool free.`,
  wrap: `[calm] You haven’t been by.
    > I’ve been working.
    [shy] I know. Your light’s on. I’d wrapped yours before I noticed you weren’t there.`,
};
const LEFT = `> Who’s at the grill?
  [calm] The fisherman. He only has to turn them.
  > You never leave the grill.
  [shy] No.`;
const IN = "? Come in for a minute. => [warm] One minute. @ans-in";
const BYE = {
  sit: "? Thank you, Bang Zul. => [warm] Eat it while it’s hot. Bring the plate back when you can. @ans-bye",
  wrap: "? Thank you, Bang Zul. => [warm] Sauce is in its own bag. @ans-bye",
};
const SEA = `[shy] The boy starts on Tuesday.
  > I know. You’ll be by the sea, with your back turned.
  [shy] I don’t want to stand there by myself.
  ? I’ll stand there with you. => [happy] Good. ... We don’t have to talk.
  ? What would we do there? => [calm] Nothing. That’s the hard part.
  + brave-cook`;
function* zul(t) {
  const { me } = t;
  const usual = habit(t);
  const how = usual ?? "wrap";
  const greeting = usual ? NOTICED[usual] : "[warm] I brought it wrapped. You can always put it on a plate.";
  yield t.goes(me, 224, 306, 84);
  me.face = "right";
  yield 0.3;
  t.on.sound("door");
  const cook = t.actor("cook", 256, 328, { face: "up", mood: "shy" });
  cook.act = { ...HELD, kind: "pose", hand: [10, -28] };
  cook.act.paint = holding(how === "sit" ? dish[5] : image({ id: "wrapped", art: "sate" }));
  yield t.goes(cook, 256, 306, 46);
  Object.assign(cook, { face: "left", step: 0, moving: false });
  yield 0.4;
  const a = yield* talks(t, cook, `${greeting}\n${on(t, "kn") ? "" : LEFT}\n${IN}\n${BYE[how]}`);
  if (a === "in") yield* inside(t, cook, how);
  else {
    yield* hands(t, cook, how);
    if (!on(t, "brave-cook")) yield* talks(t, cook, SEA);
  }
  t.on.flag("zul-came");
  mark(t, "visited", "cook");
  yield t.goes(cook, 256, 328, 54);
  t.on.sound("door");
  cook.vanish = true;
}
// Whatever he always takes: a plate for the one who sits, paper for the other.
function* hands(t, cook, how) {
  const { me } = t;
  const img = how === "sit" ? dish[5] : image({ id: "wrapped", art: "sate" });
  free(cook);
  yield* gives(t, cook, me, img);
  if (how === "wrap") return void t.on.flag(`zul-w${parcels(t.flags) + 1}`);
  t.on.flag("zul-plate");
  Object.assign(me, { eat: "sate", eaten: 0, bite: 1.1 });
}
function* inside(t, cook, how) {
  const { me } = t;
  yield* hands(t, cook, "sit");
  me.eat = null;
  yield t.goes(me, 424, 262, 74);
  t.sit(EDGE.x, EDGE.y, "left", "sate", 293);
  Object.assign(me, { eaten: 0, bite: 1.2 });
  // He doesn't sit down while somebody else is eating. He never has.
  yield t.goes(cook, 362, 268, 58);
  Object.assign(cook, { face: "right", step: 0, moving: false });
  yield 1.4;
  yield t.says(cook, "Is it hot?", "calm");
  yield 0.4;
  yield t.says(me, "It’s hot.");
  yield 1.6;
  if (!on(t, "brave-cook")) yield* talks(t, cook, SEA);
  yield 0.6;
  yield t.says(cook, how === "sit" ? "Stay there. Bring the plate back when you can." : "Stay there. I’ll want that plate back.", "warm");
}

// ------------------------------------------------- Kak Mutia, at the window
const GLASS = `[warm] I said I’d knock.
  > What’s happened?
  [calm] Nothing. It’s raining.
  ? I’ll get my jacket. => [happy] No hurry. @ans-out
  ? Come in, you’ll get wet. => [calm] I’ve been inside for twelve hours. You come out. @ans-out
  ? Not tonight. => [warm] All right. Good night, Sebas. @ans-no`;
const GLASSES = `[warm] It’s raining.
  ? I heard. Two minutes. => [happy] No hurry. @ans-out
  ? Not tonight. => [warm] All right. Good night, Sebas. @ans-no`;
function* mutia(t, w) {
  const { me } = t;
  yield t.goes(me, 310, 318, 84);
  me.face = "down";
  t.reach(310, 332, null, "touch");
  t.on.sound("creak");
  yield 0.6;
  t.sharing = t.hop;
  const again = t.vars.mutiaLater;
  const a = yield* talks(t, w.p, again ? "[warm] Another shower. Room for two on the bench?\n" + GLASSES.slice(GLASSES.indexOf("?")) : on(t, "mut-rain") ? GLASSES : GLASS);
  if (a === "no") {
    t.set("mutiaWait", true);
    t.set("mutiaLater", true);
  } else if (a === "out" && again) t.set("mutiaLater", false);
  t.on.flag("brave-nurse");
  mark(t, "visited", "nurse");
  if (a !== "out") return;
  yield 0.2;
  yield t.goes(me, 256, 314, 78);
  t.visit("street", () => t.direct(bench));
}
// The bench under his own awning. There is nothing to win here, and it lasts as
// long as he wants it to.
const HERS = { x: 446, y: 219 };
const HIS = { x: 470, y: 219 };
const STAY = `? Stay a bit longer. => [calm] All right. @ans-stay
  ? I should go back in. => [warm] Go on, then. @ans-go`;
const RAIN = [
  [
    `[calm] You can’t hear it on the ward. The windows don’t open.
    > It’s loud out here.
    [warm] Yes.`,
    `[curious] You keep looking at me as if I’m going to ask for something.
    > Are you?
    [warm] No.`,
    `[calm] My sister used to count between the drops. She never got past two.
    > Did you sit like this?
    [calm] On the back step. Until somebody shouted that we’d catch cold. ... Now I’m the one who shouts it.`,
  ],
  [
    `[tired] Somebody went home today. On his own feet.
    > Bed four?
    [warm] Bed four. He left me the pencils.`,
    `[curious] What were you doing, before I knocked?
    > Checking something I’d already checked.
    [calm] Then you haven’t missed anything.`,
  ],
];
function* bench(t) {
  const { me } = t;
  const n = Number(t.vars.rains) || 0;
  t.sharing = t.hop;
  const her = t.actor("nurse", 572, 238, { face: "left", mood: "warm" });
  Object.assign(me, t.free(544, 238), { face: "right" });
  t.snap();
  yield 0.8;
  yield t.says(her, "Not far. Just here.", "calm");
  const others = passersby(t);
  yield* seats(t, her, others);
  yield 2.6;
  for (const text of RAIN[n % RAIN.length]) {
    const a = yield* talks(t, her, `${text}\n${STAY}`);
    if (a !== "stay") break;
    // Nobody says anything for a while. That's what they came out for.
    yield 5;
  }
  t.set("rains", n + 1);
  t.on.flag("mut-rain");
  t.dare(1);
  her.sit = null;
  Object.assign(her, { ...t.free(HERS.x, 238), above: 0, face: "right" });
  yield t.says(her, n ? "Good night, Sebas." : "That’s all I wanted. Good night, Sebas.", "warm");
  let k = 0;
  const home = t.goes(her, HERS.x + 420, 262, 62);
  yield (dt) => home(dt) || (k += dt) > 9 || !t.onScreen(her);
  for (const p of others) p.wait = 0;
  her.vanish = true;
  t.nap("nurse", 120, [1400, 222]);
}
// Whoever is out for a walk goes on walking. It’s only a bench, and there are two
// people on it.
const passersby = (t) => t.scene.people.filter((p) => p.walk && !p.sit && !p.led && t.people().includes(p));
const ROOM = 150;
function* seats(t, her, others) {
  const { me } = t;
  const [a, b] = [t.goes(her, HERS.x, 238, 58), t.goes(me, HIS.x, 238, 52)];
  let [x, y] = [false, false];
  let sec = 0;
  const away = others.filter((p) => Math.abs(p.x - 458) < ROOM).map((p) => {
    // To the side he's going to anyway, if there's street left on it.
    const side = [Math.sign(p.x - 458) || 1, -Math.sign(p.x - 458) || -1].find((s) => (s > 0 ? p.walk[1] - 458 : 458 - p.walk[0]) > ROOM);
    p.wait = 99;
    return side ? { p, go: t.goes(p, 458 + side * (ROOM + 10), p.y, 74) } : null;
  });
  for (const p of others) p.wait = 99;
  yield (dt) => {
    sec += dt;
    x ||= a(dt);
    y ||= b(dt);
    const left = away.filter((w) => w && !(w.done ||= w.go(dt)));
    return x && y && (!left.length || sec > 6);
  };
  Object.assign(her, { ...HERS, sit: "front", above: 3, face: "down", step: 0, way: null, moving: false });
  // The awning is over them now.
  for (const id of ["nurse", "sebas"]) wipe(t, id, "wet");
  t.on.sound("cloth");
  yield 0.4;
  t.sit(HIS.x, HIS.y, "front", null, 222);
}

// ------------------------------------------------------------ who comes, and when
const DOOR = { x: 256, y: 312, mark: [256, 284] };
const visit = (n, id, says, play) => ({
  id, key: `vis-${id}`, at: DOOR, verb: "Open the door", sound: "knock", wait: 6, says, play,
  when: (t) => nightOf(t.flags) === n && open(n, t.flags) && isMet(id, t.flags) && !on(t, `vis-${id}`) && !t.skies.town.level,
  missed: (t) => t.on.flag(`vis-${id}`),
});
const WINDOW = { x: 310, y: 320, mark: [310, 292] };
export const CALLERS = [
  {
    // The first knock after she left. He doesn't give up, and he doesn't shout.
    id: "cook", key: "kn", at: DOOR, verb: "Open the door", sound: "knock", wait: 4, play: knocks,
    when: knocked,
    says: ["Bang Sebas? It’s me.", "You ARE in. I can hear you being quiet.", "I’ll wait a bit. I’ve got the time."],
  },
  visit(3, "nenek", ["Nak? It’s only me and my knees.", "I’m not visiting.", "Another time, then."], potatoes),
  visit(4, "courier", ["Delivery!", "It’s a light one!", "Okay! It’ll keep! There’s nothing in it!"], box),
  visit(5, "student", ["Bang? It’s me. From the warung. With the laptop.", "It’s loud over there.", "It’s okay. I’ll try the stairs."], types),
  {
    // Somebody who knows what he always has, and hasn't seen him for a while.
    id: "cook", at: DOOR, verb: "Open the door", sound: "knock", wait: 3.5, play: zul,
    when: (t) => on(t, "gift-cook") && !on(t, "zul-came") && ago(t.vars, "visited", "cook") >= 8 && ago(t.vars, "called", "cook") >= 6 && !t.skies.town.level,
    says: ["Bang Sebas? It’s me.", "It’s hot. That’s all it is.", "I’ll leave it on the handle, then."],
    // He came all this way with it, so it isn't going back.
    missed(t) {
      t.set("handle", 1);
    },
  },
  {
    id: "nurse", at: WINDOW, verb: "Open the window", sound: "tap", wait: 5, play: mutia,
    when: (t) => !t.vars.mutiaWait && (on(t, "nurse-word") || on(t, "brave-nurse")) && raining(t) && !porch(t) && !t.away("nurse") && ago(t.vars, "visited", "nurse") >= 2 && ago(t.vars, "called", "nurse") >= (on(t, "mut-rain") ? 12 : 5),
    says: ["Sebas? It’s only me.", "It’s raining.", "Another time, then. Sleep well."],
  },
];
// The rest of the street, once they've started coming too (datang.js).
const everybody = () => [...CALLERS, ...ATHOME];
// How long somebody stands there, and when they try again.
const TRIES = [0, 13, 27];
const LEAVES = 33;

// She said the next rain, so there will be one. It comes up slowly, while he's
// at home, and it goes over again if he goes out before she gets there.
const SOON = 16;
const owed = (t) => !t.vars.mutiaWait && !knocked(t) && on(t, "nurse-word") && !on(t, "mut-rain") && t.sceneId === "home" && calm(t) && !winter(t) && !porch(t) && ago(t.vars, "went", "nurse") >= 3 && ago(t.vars, "called", "nurse") >= 5;
export function brews(t) {
  // From her knock until she has gone home.
  if (t.expected === "nurse") return "rain";
  if (t.caller?.who.id === "nurse" || (t.cut && t.sharing === t.hop)) return "rain";
  const sec = t.indoors?.hop === t.hop ? t.indoors.sec : 0;
  return owed(t) && sec > 4 ? (sec < SOON ? "drizzle" : "rain") : null;
}

export function visitors(t, dt) {
  watchRain(t);
  // Whom he has been to see, counted from the last time they talked.
  const l = t.lastTalk;
  if (l && OWN[l.id] && l.at !== t.sawAt) {
    t.sawAt = l.at;
    mark(t, "visited", l.id);
  }
  const c = t.caller;
  if (c && c.hop !== t.hop) return gone(t);
  if (t.sceneId !== "home" || !free4(t) || !(t.expected || calm(t))) return;
  const here = t.indoors?.hop === t.hop ? t.indoors : (t.indoors = { hop: t.hop, sec: 0 });
  here.sec += dt;
  if (!c) {
    // One of them an evening. Whoever is second comes back another time.
    if (t.vars.handle || t.me.sit?.edge || (t.calledHop === t.hop && !t.expected)) return;
    const who = everybody().find((q) => here.sec > q.wait && (q.key === "kn" || !knocked(t)) && (t.expected ? t.expected === (q.key?.startsWith("come-") ? q.key : q.id) : q.when(t)));
    if (who) t.expected = null;
    if (who && who.key !== "kn") t.calledHop = t.hop;
    // Not everybody waits to be let in.
    if (who?.enters) {
      mark(t, "called", who.id);
      return t.direct(who.play);
    }
    if (who) t.caller = { who, hop: t.hop, sec: 0, n: 0, p: { id: who.id, x: who.at.x, y: 346, face: "up", outside: true } };
    return;
  }
  c.sec += dt;
  if (c.n < TRIES.length && c.sec >= TRIES[c.n]) {
    const quietTap = c.who.id === "nurse" && t.vars.mutiaLater;
    const text = quietTap ? (c.n === 0 ? "It’s Mutia. Take your time." : null) : c.who.says?.[c.n];
    if (!c.n++ || text) t.on.sound(c.who.sound);
    if (text) t.after(0.9, () => t.caller === c && !t.cut && t.speak(c.p, text, "warm"));
    if (c.n === 1) t.after(0.2, () => t.caller === c && !t.me.moving && (t.me.face = "down"));
  }
  if (c.sec > LEAVES) gone(t);
}
function gone(t) {
  const { who } = t.caller;
  t.caller = null;
  if (who.key === "kn") return void (t.indoors = null);
  mark(t, "called", who.id);
  who.missed?.(t);
}
function* answers(t) {
  const { who, p } = t.caller;
  t.caller = null;
  if (who.key !== "kn") mark(t, "called", who.id);
  yield* who.play(t, { p });
}
// Going out is answering the door.
const OUT = new Set(["street", "lane", "warung", "archive", "crossroad", "forest", "hill"]);
export function opens(t, to) {
  if (t.sceneId !== "home" || t.cut || !OUT.has(to)) return false;
  if (t.caller) return t.direct(answers), true;
  if (t.vars.handle) return t.direct(handle), true;
  return false;
}
function* handle(t) {
  yield t.goes(t.me, 256, 314, 78);
  t.on.sound("door");
  t.set("handle", 0);
  t.reach(268, 324, image({ id: "wrapped", art: "sate" }), "pick");
  yield 0.9;
  t.on.sound("bag");
  t.on.flag(`zul-w${parcels(t.flags) + 1}`);
  yield t.says(t.me, "It’s on the handle. ... He left the grill for this.");
}
export function threshold({ home }) {
  for (const who of everybody())
    home.props.push({
      id: `open-${who.key || who.id}`, x: who.at.x, y: who.at.y, reach: 40, first: true, mark: who.at.mark, verb: who.verb,
      gone: (s, t) => t.caller?.who !== who || Boolean(t.cut),
      act: (s, t) => (t.direct(answers), [null, null]),
    });
  home.props.push({
    id: "handle", x: DOOR.x, y: DOOR.y, reach: 34, first: true, mark: DOOR.mark, verb: "Open the door",
    gone: (s, t) => !t.vars.handle || Boolean(t.cut || t.caller),
    act: (s, t) => (t.direct(handle), [null, null]),
  });
}

// ------------------------------------------------------- what they do in passing
const cut = (t) => (t.smears?.sebas?.hurt || 0) > t.time;
const near = (t, id, r) => {
  const p = t.people().find((q) => q.id === id);
  return p && !p.trek && !p.lying && !p.act && t.onScreen(p) && far(p, t.me) < r ? p : null;
};
const PASSING = [
  {
    // She has seen it before he has said good evening.
    id: "nurse", r: 150, play: patch,
    when: (t) => trusts("nurse", t.flags) && !isHurt("nurse", t.flags) && cut(t),
    says: ["[worried] Sebas. Your face. Come here a second."],
  },
  {
    id: "cook", r: 170, play: road,
    when: (t) => on(t, "zul-came") && !Number(t.vars.sate) && ago(t.vars, "visited", "cook") >= 6,
    says: ["[happy] Bang Sebas! One second! For your pocket!"],
  },
];
const passing = () => [...PASSING, ...FAVOURS];
const passes = (t, q) => t.sceneId === "street" && calm(t) && q.when(t);
// Called out once for every time there is a reason.
export function hails(t) {
  if (!free4(t) || t.way?.thread || t.bike.on || t.sceneId !== "street" || t.bubbles.length) return;
  for (const q of passing()) {
    if (!passes(t, q)) {
      if (t.hailedBy?.[q.id]) t.hailedBy[q.id] = null;
      continue;
    }
    if (t.hailedBy?.[q.id] === t.hop) continue;
    const p = near(t, q.id, q.r);
    if (!p) continue;
    (t.hailedBy ||= {})[q.id] = t.hop;
    p.hailed = true;
    return t.cry(p, q.says);
  }
}
export function inPassing(t, id) {
  const q = passing().find((r) => r.id === id);
  return q && passes(t, q) && near(t, id, 90) ? q.play : null;
}
const PLASTER = [
  [["worried", "Stand still."], ["me", "It’s only a scratch."], ["calm", "Then it won’t take long."], ["warm", "There. Star on it. The ward’s only got the children’s ones left."]],
  [["worried", "Again?"], ["me", "It looks worse than it is."], ["calm", "They all say that. Chin up."], ["warm", "Done. Keep it dry."]],
  [["calm", "Chin up."], ["me", "You haven’t asked what happened."], ["calm", "I will when it’s stopped bleeding."], ["warm", "... There. Now I don’t need to."]],
];
function* patch(t) {
  const { me } = t;
  const old = t.people().find((p) => p.id === "nurse");
  const her = t.actor("nurse", old.x, old.y, { mood: "worried" });
  const n = Number(t.vars.plasters) || 0;
  const [a, b, c, d] = PLASTER[n % PLASTER.length];
  const side = t.free(her.x + (me.x < her.x ? -25 : 25), her.y + 1);
  yield t.goes(me, side.x, side.y, 66);
  const west = me.x < her.x;
  Object.assign(me, { face: west ? "right" : "left", step: 0, moving: false });
  her.face = west ? "left" : "right";
  yield t.says(her, a[1], a[0]);
  // At arm’s length. She’s working.
  yield pose(her, { hand: [18, -40], lean: 3, squash: 0, walk: true }, 0.5);
  yield t.says(me, b[1]);
  yield t.says(her, c[1], c[0]);
  t.on.sound("paper");
  yield pose(her, { hand: [21, -42], lean: 4 }, 0.3);
  yield 0.5;
  wipe(t, "sebas", "hurt");
  smear(t, "sebas", "plaster");
  yield pose(her, { hand: [4, -22], lean: 0 }, 0.45);
  free(her);
  yield t.says(her, d[1], d[0]);
  t.set("plasters", n + 1);
  t.set("patched", 1);
  t.on.flag("mut-patch");
  mark(t, "visited", "nurse");
  t.hand("nurse", her.x, her.y);
}
const ROAD = ["Two sticks. For when it goes badly, not before.", "Two sticks. I rolled the paper tighter."];
function* road(t) {
  const { me } = t;
  const old = t.people().find((p) => p.id === "cook");
  const cook = t.actor("cook", old.x, old.y, { mood: "happy" });
  const n = Number(t.vars.roads) || 0;
  me.face = t.toward(me, cook);
  Object.assign(cook, { face: "down", step: 0, moving: false });
  yield pose(cook, { ...HELD, hand: [7, -24] }, 0.35);
  t.on.sound("bag");
  yield 0.6;
  free(cook);
  yield* gives(t, cook, me, image({ id: "wrapped", art: "sate" }));
  t.give("sate", 1);
  t.on.flag("zul-road");
  t.set("roads", n + 1);
  mark(t, "visited", "cook");
  yield t.says(cook, ROAD[n % 2], "warm");
  t.hand("cook", cook.x, cook.y);
}
