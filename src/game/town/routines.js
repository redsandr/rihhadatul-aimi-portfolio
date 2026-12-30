// What people get up to when nobody needs them. Nobody has a timetable: each
// of them looks at what is around (a plant, a bench, a tree, a friend), at the
// weather and at how they feel, and picks something. Then they go back.
import { low } from "./nights.js";
import { voiced } from "../talk.js";
import { besides } from "./things.js";
import { airOf } from "./habits.js";

import { greets, speaks, suited } from "./manner.js";

const near = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3);
const any = (list) => list[Math.floor(Math.random() * list.length)];
const between = (a, b) => a + Math.random() * (b - a);

// Something on the map that can be used that way, close enough to bother.
const thing = (re, reach = 260) => (t, p, home) =>
  any(
    (t.scene.props || [])
      .filter((q) => re.test(typeof q.verb === "string" ? q.verb : "") && near(q, home) < reach && !taken(t, p, q))
      .sort((a, b) => near(a, home) - near(b, home))
      .slice(0, 3),
  );
const taken = (t, p, q) => t.people().some((o) => o !== p && (near(o, q) < 26 || (o.job?.at && near(o.job.at, q) < 26)));
const beside = (q, home, gap = 17) => ({ x: q.x + (home.x > q.x ? gap : -gap), y: q.y + 8, face: home.x > q.x ? "left" : "right" });
const facing = (q) => ({ x: q.x, y: q.y + 12, face: "up" });
// Next to somebody, on the side they come from, looking at them.
const person = (reach, who) => (t, p, home) =>
  any(t.people().filter((o) => o !== p && !o.frames && !o.trek && !o.pal && !o.led && !o.lying && !o.job?.at && (!who || who(o, t)) && near(o, home) < reach && near(o, t.me) > 50));

const FOR = { barista: "student", driver: "guard", nurse: "fisher" };
// id, who may do it, where, what the hands do, how long, what they mutter.
// Without `find` they do it where they are.
const JOBS = [
  // --------------------------------------- shared, by whoever they suit: see manner.js
  { shared: true, id: "sit", find: (t, p, home) => { const s = besides(t, p.id, 240, home); return s && { ...s, seat: true }; }, sec: [14, 30], say: ["[tired] Two minutes. My feet are filing a complaint.", "[calm] ... That’s better."] },
  { shared: true, id: "read", find: thing(/^Read/), stand: facing, way: ["think", "point"], sec: [6, 11], say: ["[curious] Huh. They’ve changed the prices.", "[calm] I’ve read this twice. It’s never about me."] },
  { shared: true, id: "lean", find: thing(/^Lean/), stand: beside, way: ["lean"], sec: [8, 15] },
  { shared: true, id: "bush", find: thing(/bush|crate|bucket/i), stand: beside, way: ["peek"], sec: [4, 7], say: ["[curious] ... Did something just move in there?", "[surprised] Oh! Hello. ... It’s gone."] },
  { shared: true, id: "visit", find: person(330), stand: (q, home) => beside(q, home, 27), sec: [12, 24], talk: true, turn: true },
  { shared: true, id: "supper", find: person(420, (o) => o.id === "cook"), stand: (q, home, t, p) => ({ x: q.x + (p.id.charCodeAt(0) % 2 ? 96 : -74), y: q.y + 34, face: p.id.charCodeAt(0) % 2 ? "left" : "right" }), eat: "sate", sec: [16, 26], when: (t) => t.flags.has("t1"), say: ["[happy] One more. That’s what I said last time.", "[warm] He never asks what you want. He’s never been wrong."] },
  { shared: true, id: "phone", idle: ["phone"], sec: [7, 12] },
  // ------------------------------------------------------- only some of them
  { id: "water", who: ["nenek", "nurse", "barista", "archivist", "stars", "fran"], find: thing(/plant|flowers/i, 520), stand: beside, hold: "can", sec: [7, 12], keen: (t) => t.wx.parch > 0.3, when: (t) => !t.wetness, say: ["[warm] Drink up. Don’t gulp.", "[calm] You’ve grown. Don’t let it go to your head.", "[smug] Everybody walks past. Everybody. I see who."] },
  { id: "knit", who: ["nenek"], hold: "knit", sec: [16, 30], when: (t) => t.wx.gust < 0.7, say: ["[calm] Knit one, purl one, mind your own business one.", "[laughing] It was a scarf. It’s got ambitions. It’s a blanket now.", "[warm] It’s for whoever’s cold first."] },
  { id: "bench-pat", who: ["nenek"], way: ["pat", "beckon"], sec: [3, 5], when: (t, p) => near(p, t.me) < 130 && !t.me.sit, say: ["[warm] There’s room, nak."] },
  { id: "note", who: ["guard", "sebastian", "student", "archivist", "tenma"], hold: "note", sec: [8, 15], say: { guard: ["[calm] “All quiet.” ... Underlined.", "[curious] Is there an E in “suspicious”?"], sebastian: ["[calm] Same as last night. That’s what I don’t like."], student: ["[worried] “In conclusion.” Good start."], archivist: ["[calm] One more for the pile."] } },
  { id: "rounds", who: ["guard"], find: thing(/door|pole|lamp|scooter|crate/i, 700), stand: beside, way: ["knock", "point"], sec: [4, 7], say: ["[calm] Solid. Good lamp.", "[smug] Checked. Checked. And checked."] },
  { id: "polish", who: ["driver"], find: thing(/bike|scooter/i, 420), stand: beside, hold: "cloth", sec: [9, 16], say: ["[happy] Look at that. You can see your own fare in it."] },
  { id: "wrench", who: ["courier"], hold: "spanner", way: ["peek"], sec: [8, 13], say: ["[worried] It’s got a noise. It’s only got it when I’m on it.", "[happy] Fixed! ... There’s a piece left over."] },
  { id: "count", who: ["courier", "keeper"], way: ["count"], sec: [6, 10], say: { courier: ["[worried] Seven, eight... I had nine. WHERE’S NINE.", "[happy] Nine! It was under my arm!"], keeper: ["[calm] Eight, nine... stand STILL... nine, ten.", "[tired] I counted eleven. I’m not going to look into it."] } },
  { id: "snap", who: ["photographer"], find: thing(/tree|pole|lamp|puddle|bench|flowers/i, 380), stand: (q, home) => beside(q, home, 44), hold: "camera", sec: [7, 12], sound: "tap", say: ["[excited] Hold it. HOLD it. ... It’s a tree, why am I telling it to hold it.", "[happy] That one. Out of forty, that one.", "[calm] I’m waiting for the light to make up its mind."] },
  { id: "portrait", who: ["photographer"], find: person(420), stand: (q, home) => beside(q, home, 52), hold: "camera", pose: true, sec: [7, 11], turn: true, say: ["[happy] Don’t smile. ... No, now you’re thinking about it."] },
  { id: "smoke", who: ["sebastian"], eat: "smoke", sec: [14, 24], when: (t) => !t.wetness },
  { id: "shadow", who: ["sebastian"], find: thing(/tree|pole/i, 420), stand: beside, way: ["lean", "jaw"], sec: [10, 18], say: ["[calm] You can see both ends of the street from here. That’s not why I’m standing here. That’s why I’m standing here."] },
  { id: "cast", who: ["fisher"], way: ["cast"], sec: [6, 12], say: ["Hm.", "Hm. No.", "That was a boot."] },
  { id: "net", who: ["fisher"], hold: "net", sec: [12, 20], say: ["Holes with string round them. That’s all a net is."] },
  { id: "fan", who: ["cook"], hold: "fan", sec: [8, 14], keen: () => true, say: ["[happy] Come on, come on, red, not black, RED.", "[excited] Smell that! That’s advertising!"] },
  { id: "glass", who: ["barista"], hold: "glass", sec: [7, 13], keen: () => true, say: ["[calm] Every glass gets looked at once against the light."] },
  { id: "turn", who: ["cook"], hold: "tongs", sec: [8, 14], keen: () => true, say: ["[happy] Left side, right side, left side. They like to be fair about it."] },
  { id: "chart", who: ["nurse"], hold: "note", sec: [7, 12] },
  { id: "knead", who: ["theresa"], hold: "dough", sec: [9, 16] },
  { id: "rattle", who: ["courier"], way: ["rattle"], sec: [4, 6], say: ["[curious] It doesn’t rattle. ... It’s not supposed to not rattle."] },
  { id: "round", who: ["nurse"], find: person(420), stand: (q, home) => beside(q, home, 24), way: ["touch", "count"], sec: [9, 14], turn: true, say: ["[calm] Tongue out. ... Fine. You can put it back.", "[worried] When did you last sleep? ... That’s not a number."] },
  { id: "sleeve", who: ["andrew"], find: person(300, (o) => o.id === "ashley"), stand: (q, home) => beside(q, home, 22), way: ["touch", "sigh"], sec: [6, 11], turn: true, say: ["[tired] Put it down. ... The other one too."] },
  { id: "hopscotch", who: ["ashley", "fran"], hop: true, sec: [6, 11], when: (t) => !t.wx.cover, say: { ashley: ["[laughing] If I step on a line Andy loses!", "[smug] I’ve won. Against everybody. You didn’t know you were playing."], fran: ["[happy] Only the blue ones count."] } },
  { id: "tease", who: ["ashley"], find: person(300, (o) => o.id === "andrew"), stand: (q, home) => beside(q, home, 20), way: ["pat"], sec: [5, 9], turn: true, say: ["[laughing] Andy. Andy. Andy. ... Nothing."] },
  { id: "book", who: ["student", "archivist", "tenma", "stars"], hold: "book", sec: [14, 26], say: { student: ["[tired] I’ve read this line four times. It’s getting worse."], stars: ["[calm] Page nine is a map of what we can’t see tonight."] } },
  { id: "whet", who: ["guts", "ciri"], hold: "whet", sec: [9, 16] },
  { id: "look-up", who: ["stars"], way: ["up", "draw"], sec: [5, 9], when: (t) => t.wx.cloud < 0.5, say: ["[happy] That one’s late. It’s always late.", "[calm] Count with me. One. ... That’s enough, really."] },
  // Something hot for somebody else. Nobody has asked for it.
  { id: "serve", who: Object.keys(FOR), find: (t, p, home) => t.people().find((o) => o.id === FOR[p.id] && !o.trek && !o.lying && !o.eat && !o.job && near(o, home) < 700), stand: (q, home) => beside(q, home, 29), serves: "cup", way: ["touch"], sec: [10, 14], turn: true, say: { barista: ["[calm] Drink it while it’s hot, this time."], driver: ["[happy] Hot tea, Pak! It fell off the thermos!"], nurse: ["[warm] It’s ginger. It’s not medicine. Drink it."] } },
  { id: "coin", who: ["cahara"], way: ["flip"], sec: [6, 11], say: ["[smug] Heads. ... Heads. ... I’ll stop when it’s interesting."] },
];
const mine = (job, id) => (Array.isArray(job.say) ? job.say : job.say?.[id]) || [];

// Whoever he's out with stays with him. Somebody the notes point at has an
// evening of their own: the dots go to where they are, and not the other way.
const needed = (t, p) => t.trip?.ride === p || t.trip?.share === p;
const free = (t, p) =>
  p.base && !p.kept && !p.frames && !p.led && !p.pal && !p.hid && !p.trek && !p.mute && !p.lying && !p.dance && !p.still && !(p.when && !p.when(t)) && !(p.eat && !p.job);
const still = (t) => t.mode !== "play" || t.cut || t.feast || t.night || t.pending || t.scene.state.fight || t.scene.state.iron || t.wetness;

const AT_HOME = new Set(["knit", "note", "phone", "glass", "fan"]);
function choose(t, p) {
  const home = { ...(p.dryer?.base || p.base), home: p.home };
  const stay = needed(t, p) || home.sit || t.scene.people.filter((q) => q.job?.at).length > 3 || airOf(t) === "snow" || airOf(t) === "cold";
  const can = JOBS.filter((j) => {
    if (j.who ? !j.who.includes(p.id) : !suited(p.id, j.id)) return false;
    if (stay && j.find) return false;
    // Nobody grills at the tap.
    if (home.home && (j.find || !AT_HOME.has(j.id))) return false;
    if (home.sit && !(j.hold || (j.way && j.who))) return false;
    if ((j.hold || j.way || j.talk || j.idle || j.eat) && (!p.sheet?.arm || p.sheet.small)) return false;
    if ((t.did_?.[p.id] || []).includes(j.id)) return false;
    return !j.when || j.when(t, p);
  });
  // Their own things first, most of the time.
  const own = can.filter((j) => j.who);
  const keen = own.filter((j) => j.keen?.(t));
  const pool = keen.length && Math.random() < 0.5 ? keen : own.length && Math.random() < 0.7 ? own : can;
  for (const j of [any(pool), any(can)].filter(Boolean)) {
    if (!j.find) return { j };
    const q = j.find(t, p, home);
    if (!q) continue;
    if (q.seat) return { j, at: { x: q.x, y: q.y, sit: q.pose, above: q.z, face: "down", pace: 50 }, q };
    const want = j.stand.length > 3 ? j.stand(q, home, t, p) : j.stand(q, home);
    if (![want.x, want.y].every(Number.isFinite)) continue;
    const spot = t.free(want.x, want.y);
    if (near(spot, want) > 26 || near(spot, home) > 720) continue;
    return { j, at: { x: Math.round(spot.x), y: Math.round(spot.y), face: want.face, pace: 50 + (p.id.length % 3) * 6 }, q };
  }
  return null;
}
// Where the current errand takes them, for the same legs that run from rain.
export const errand = (p) => p.job?.at || null;
const there = (p) => !p.trek && !p.moving && (!p.job.at || (Math.abs(p.x - p.job.at.x) < 3 && Math.abs(p.y - p.job.at.y) < 3));
export function drop(p) {
  if (!p.job) return;
  if (p.job.j.eat && p.eat === p.job.j.eat) p.eat = p.ate ?? null;
  if (p.job.cup && p.job.cup.eat === p.job.j.serves) p.job.cup.eat = null;
  if (p.job.host?.job?.guest === p) p.job.host.job = null;
  p.job = null;
  p.rested = between(9, 26);
}
export function routines(t, dt) {
  if (t.reduced && !t.open) return;
  const stop = still(t);
  for (const p of t.scene.people) {
    if (p.frames || !p.base) continue;
    const job = p.job;
    if (!job) {
      if (stop || t.held || !free(t, p)) continue;
      p.rested = (p.rested ?? between(3, 20)) - dt;
      if (p.rested > 0 || (near(p, t.me) < 40 && Math.random() < 0.98)) continue;
      const next = choose(t, p);
      p.rested = between(6, 14);
      if (!next) continue;
      p.job = { ...next, clock: 0, sec: between(...next.j.sec), beat: 0.6, said: false, hop: t.hop };
      const did = ((t.did_ ||= {})[p.id] ||= []);
      did.push(next.j.id);
      if (did.length > 3) did.shift();
      continue;
    }
    // Rain, a scene, or Sebas needing them: whatever it was can wait.
    if (job.hop !== t.hop || stop || needed(t, p) && job.at || (p.when && !p.when(t))) {
      drop(p);
      continue;
    }
    if (t.held && t.with === p) continue;
    if (!there(p)) {
      if ((job.lost = (job.lost || 0) + dt) > 26) drop(p);
      continue;
    }
    job.clock += dt;
    const { j, q } = job;
    if (j.eat && !p.eat) (p.ate = p.eat ?? null), (p.eat = j.eat);
    if (j.serves && !job.cup && job.clock > 1.2 && q && !q.eat && !q.trek) {
      job.cup = q;
      q.eat = j.serves;
      t.hear(q, "cup");
      t.show(q, "heart");
    }
    // Two of them: the other one turns round for it.
    if (j.turn && q?.sheet) {
      p.stand = p.face = t.toward(p, q);
      if (!q.trek && !q.sit && !q.job?.at && !(t.held && t.with === q)) q.stand = q.face = t.toward(q, p);
    }
    if ((job.beat -= dt) < 0) {
      job.beat = between(2.2, 4.2);
      const idle = t.script || t.held || t.way?.thread || t.way?.come;
      if ((j.way || j.talk) && !p.touch) {
        t.wag(p, j.talk ? speaks(p.id) : any(j.way));
        if (j.turn && q?.sheet && !q.sit && !idle && Math.random() < 0.6) t.wag(q, speaks(q.id), 1);
      }
      if (j.idle && !p.touch && p.face === "down") p.next = 0;
      if (j.hop) p.hop = 0.4;
      if (j.sound && t.onScreen(p)) t.hear(p, j.sound);
      const lines = mine(j, p.id);
      if (!job.said && !idle && lines.length && job.clock > 2 && t.onScreen(p) && near(p, t.me) < 230 && !low(t) && !t.bubbles.some((b) => b.p !== t.me)) {
        job.said = true;
        const key = `${j.id}:${p.id}`;
        const n = ((t.murmur_ ||= {})[key] = (t.murmur_[key] ?? -1) + 1);
        // Said once each. After that they get on with it in silence.
        if (n < lines.length) {
          const { text, mood } = voiced(lines[n]);
          t.speak(p, text, mood);
          t.nextBubble = 2.6;
        }
      }
    }
    if (job.clock > job.sec) drop(p);
  }
}
// They know each other. Whoever comes past somebody lifts a hand, and gets one
// back. Once a visit for each two of them, or the street turns into a parade.
export function passing(t, dt) {
  if ((t.passBeat = (t.passBeat ?? 1) - dt) > 0 || still(t) || t.held) return;
  t.passBeat = 0.35;
  if (t.passHop !== t.hop) (t.passHop = t.hop), (t.passed = new Set());
  const list = t.scene.people.filter((p) => !p.frames && p.sheet?.arm && !p.act && !p.lying && !p.led && !(p.when && !p.when(t)) && t.onScreen(p));
  for (const p of list) {
    if (!p.moving && !p.trek) continue;
    const q = list.find((o) => o !== p && near(o, p) < 44);
    const key = q && [p.id, q.id].sort().join();
    if (!q || t.passed.has(key)) continue;
    t.passed.add(key);
    t.wag(p, "nod");
    if (!q.job && !q.moving) q.face = q.sit ? q.face : t.toward(q, p);
    return t.wag(q, greets(q.id), 0.3);
  }
}
export const holding = (p) => (p.job?.j.hold && there(p) ? p.job.j.hold : null);
