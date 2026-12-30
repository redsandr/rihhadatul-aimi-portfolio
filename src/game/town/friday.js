// Where the later chapters happen: who is still in town, what he can sit down
// on, and which film starts when somebody is spoken to.
import { isMet } from "../bonds.js";
import { aside, waiting } from "./along.js";
import { BIKE_START } from "./scenes.js";
import { guestCues, working } from "./guests.js";
import { gameCues, gameWith } from "./games.js";
import { leftovers } from "./left.js";
import { bedroom } from "./nights.js";
import { atBed } from "./bed.js";
import { hurtByOak, tends, toCamp } from "./rider.js";
import { leavesPlaster, plaster } from "./kemah.js";
import { learns, twig } from "./ranting.js";
import { leaves } from "./hutan.js";
import { aloud, lettered } from "./surat.js";
import { offer } from "./piring.js";
import { begins } from "./awal.js";
import { tinned } from "./rantang.js";
import { inPassing } from "./visitors.js";
import { away, lonely, sepi, swordHere } from "./malam/sepi.js";
import { cangkir, pours, two } from "./malam/cangkir.js";
import { awake, jauh, lendsRod } from "./malam/jauh.js";
import { darkCues, padam, upstairs } from "./malam/padam.js";
import { witness } from "./malam/mantel.js";
import { bakes } from "./malam/roti.js";
import { again } from "./pagi/semalam.js";
import { returns } from "./pagi/kembali.js";
import { celah } from "./pagi/celah.js";
import { due, elsewhere, farewell, jalan, nobodyLeft, risen } from "./pagi/jalan.js";
import { comes, pulang, ready } from "./pagi/pulang.js";
import { sabtu } from "./pagi/sabtu.js";

export { again };

const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
const on = (t, f) => t.flags.has(f);
export const partOf = (t) => Number(t.vars.fri) || 0;
// 2:15, and then it’s later. The seventh part has a clock of its own.
const HOURS = [2.2, 2.3, 4.9, 5.4, 7.2, 9, 10.5];
export const hourOf = (t) => (partOf(t) === 4 ? risen(t) : HOURS[partOf(t)]);
const GUESTS = new Set(["theresa", "ciri", "sebastian", "andrew", "ashley", "fran", "cahara", "guts", "tenma"]);
// The town after everybody’s gone home. She was already gone before that.
export const absent = (t, id) => {
  const part = partOf(t);
  if (t.night?.dream || away(t, id) || upstairs(t, id) || awake(t, id)) return true;
  // She had been standing there for a while when the cat got out, and before
  // that night nobody had seen her.
  if (id === "ciri" && !on(t, "ciri-met") && !on(t, "pro-on") && !on(t, "pro")) return true;
  if (id === "ciri" && (part ? part !== 2 && part !== 3 : on(t, "r6"))) return true;
  // He can’t be sitting on her floor and standing in the archive.
  if (id === "tenma" && on(t, "fr-doc") && !on(t, "fr")) return t.sceneId !== "ward";
  if (id === "andrew" && working(t)) return true;
  if (GUESTS.has(id) && part > 4) return true;
  if (elsewhere(t, id)) return true;
  // Whoever said they'd wait somewhere is there, and nowhere else.
  const w = waiting(t, id);
  return Boolean(w && w.scene !== t.sceneId);
};

function* shows(t, id, then) {
  const r = t.shows(id);
  yield r.done;
  if (r.memo.skipped && partOf(t) > 0 && partOf(t) < 5) return onward(t, 5, "home");
  then?.(r.memo);
}
const onward = (t, part, scene, spot) => {
  t.set("fri", part);
  t.visit(scene, () => {
    if (spot) Object.assign(t.me, t.free(...spot));
    t.snap();
  });
};
// Posting it. Everything after this is Friday.
export function* post(t) {
  if (t.company()) yield* aside(t, "That’s one you do on your own. I’ll be over here.", "calm");
  const r = t.shows("seventh");
  yield r.done;
  t.on.flag("posted");
  if (on(t, "r6")) t.on.flag("ciri-back");
  if (r.memo.skipped) return onward(t, 5, "home");
  if (!on(t, "r6")) {
    onward(t, 4, "street", [470, 402]);
    return;
  }
  t.set("fri", 1);
  yield* returns(t, supper);
}
const supper = (t) => shows(t, "ten", () => onward(t, 2, "street", [BIKE_START[0] + 70, BIKE_START[1] + 40]));
function* morning(t) {
  yield* shows(t, "iron", () => onward(t, 3, "hill", [250, 300]));
}
function* sunrise(t) {
  for (const id of ["sunrise", "tensec", "bye"]) {
    const r = t.shows(id);
    yield r.done;
    if (r.memo.skipped) return onward(t, 5, "home");
    if (id === "tensec") t.on.flag("has-photo");
  }
  onward(t, 4, "street", [470, 300]);
}
function* sleeps(t) {
  const night = t.shows("asleep");
  yield night.done;
  const names = t.shows("credits");
  yield names.done;
  t.clock = 16.4;
  t.on.flag("fin");
  onward(t, 7, "home", [420, 300]);
}
function* knock(t) {
  yield 1.4;
  const r = t.shows("knock");
  yield r.done;
  t.on.flag("knock");
}
// One film, one flag, and the story moves on.
const once = (id, flag, after) =>
  function* (t) {
    const r = t.shows(id);
    yield r.done;
    t.on.flag(flag);
    after?.(t);
  };

// Things that start by themselves once he is standing in the right place.
const CUES = [
  { at: "forest", when: hurtByOak, play: toCamp },
  { at: "forest", when: (t) => on(t, "r5-tend") && on(t, "r5-water") && !on(t, "r5-tended") && !on(t, "r5") && !t.scene.state.fight, play: tends },
  { at: "forest", when: leavesPlaster, play: plaster },
  { at: "forest", when: learns, play: twig },
  { at: "forest", when: (t) => on(t, "r6-told") && !on(t, "r6"), play: leaves },
  { at: "street", when: (t) => lettered(t) && !partOf(t), play: aloud },
  { at: "street", when: (t) => partOf(t) === 1, play: (t) => (on(t, "ways") ? supper(t) : returns(t, supper)) },
  { at: "home", when: ready, play: comes },
  { at: "home", when: (t) => partOf(t) === 7 && on(t, "eaten") && !on(t, "knock"), play: knock },
  ...darkCues,
  ...guestCues,
  ...gameCues,
];
export const cueFor = (t) => CUES.find((c) => c.at === t.sceneId && c.when(t));

// What talking to somebody opens instead of a talk.
export function occasion(t, id) {
  const part = partOf(t);
  if (part === 2 && id === "ciri") return morning;
  if (part === 3 && id === "ciri") return sunrise;
  const bye = farewell(t, id);
  if (bye) return bye;
  if (part === 4 || part === 5) {
    if (["fomo", "loss", "calm", "sure"].includes(id) && !on(t, "fri-investors")) return once("m-investors", "fri-investors");
    const who = id === "stars" ? "keeper" : id;
    if (due(t, who) && isMet(id, t.flags)) return once(`m-${who === "keeper" ? "hill" : who}`, `fri-${who}`);
  }
  if (part) return null;
  const alone = lonely(t, id);
  if (alone) return alone;
  const mine = witness(t, id) || bakes(t, id) || lendsRod(t, id);
  if (mine) return mine;
  const game = gameWith(t, id);
  if (game) return game;
  const start = tinned(t, id) || begins(t, id);
  if (start) return start;
  const care = inPassing(t, id);
  if (care) return care;
  const food = offer(t, id);
  if (food) return food;
  if (id === "theresa" && t.sceneId === "mill" && pours(t)) return two;
  if (id === "guts" && on(t, "gm") && t.sceneId === "street" && !on(t, "gu")) return once("vigil", "gu", (q) => q.dare(1));
  if (id === "tenma" && on(t, "tk") && t.sceneId === "street" && !on(t, "tn")) return once("torch", "tn", (q) => q.dare(1));
  return null;
}

export function lateness(scenes, make) {
  const { street, home, mill, hill, archive } = scenes;
  const at = (n) => (t) => partOf(t) === n;
  street.people.push(
    { id: "ciri", x: BIKE_START[0] + 34, y: BIKE_START[1] + 34, face: "down", reach: 40, when: at(2) },
    { id: "guts", x: 270, y: 412, sit: "front", reach: 40, when: (t) => on(t, "guts-fed") },
    { id: "tenma", x: 1010, y: 236, face: "down", reach: 34, when: (t) => on(t, "tenma-met") && on(t, "case-name") },
  );
  hill.people.push({ id: "ciri", x: 338, y: 262, face: "left", reach: 46, when: at(3) });
  archive.people.push({ id: "tenma", x: 262, y: 176, face: "down", reach: 34, when: (t) => !(on(t, "tenma-met") && on(t, "case-name")) });

  // Her sword, by the door, next to the umbrella. It stays for good.
  home.items.push(item((s, _, t) => (swordHere(t) && !(partOf(t) > 1 && partOf(t) < 4) ? make.sword() : null), 292, 318, null));
  // A photograph, on the desk, if there was ever one to take.
  const still = (id, x, y, verb, sound, lines, more) => ({
    id, x, y, reach: 26, verb, quiet: true,
    act: (s, t) => {
      s[id] = (s[id] || 0) + 1;
      return [sound, lines[(s[id] - 1) % lines.length]];
    },
    ...more,
  });
  home.props.push(
    still("hers", 292, 306, "Touch the silver sword", "blade", ["She said she’d be back for it.", "It hums a bit, if you’re very quiet. I’m often very quiet.", "I polished it once, and then I thought she’d want the smudge."], { gone: (s, t) => !swordHere(t) || partOf(t) === 2 || partOf(t) === 3, mark: [292, 270] }),
    still("twocups", 382, 280, "Look at the two cups", "cup", ["Two cups. Mine’s still warm.", "I could wash them. I’m not going to wash them.", "I made two. I stood here with the kettle and I made two."], { gone: (s, t) => partOf(t) !== 6, first: true }),
    still("coat", 212, 322, "Put your hand in the pocket", "cloth", ["There’s nothing in it.", "I keep checking. It’s only a pocket.", "She mended it so nothing would fall out. There’s nothing to fall out."], { gone: (s, t) => partOf(t) !== 6 }),
    atBed({
      id: "sleep", first: true,
      gone: (s, t) => partOf(t) !== 6 || !t.me.sit?.edge,
      verb: "Go to bed",
      act: (s, t) => {
        t.direct(sleeps);
        return ["cloth", ""];
      },
    }),
  );
  leftovers(scenes);
  sepi(scenes);
  padam(scenes);
  jauh(scenes);
  cangkir(scenes);
  bedroom(scenes);
  celah(scenes);
  jalan(scenes);
  pulang(scenes);
  sabtu(scenes);
  const { begin: enters } = home;
  home.begin = function (t, s) {
    enters?.call(home, t, s);
    // Everybody he could see off has gone, and nobody was left to tell him so.
    if (partOf(t) === 4 && nobodyLeft(t)) t.set("fri", 5);
  };
  const quietly = (scene, when, name) => {
    const { tune } = scene;
    scene.tune = (s, t) => (when(t) ? name : typeof tune === "function" ? tune(s, t) : tune);
  };
  quietly(home, (t) => partOf(t) === 6 || (partOf(t) === 7 && !on(t, "knock")), "silence");
  quietly(mill, (t) => partOf(t) === 7, "silence");
  quietly(street, (t) => partOf(t) > 3, "morning");

  // The mill after her. A table for two, one loaf, and a note.
  mill.items.push(
    item((s, _, t) => (partOf(t) === 7 ? make.supper(on(t, "eaten")) : null), 520, 259, null, { above: 14 }),
  );
  mill.props.push(
    {
      id: "note", x: 520, y: 290, reach: 34, mark: [520, 224],
      gone: (s, t) => partOf(t) !== 7 || Boolean(t.me.sit),
      verb: "Read the note",
      act: (s, t) => ["paper", on(t, "eaten") ? "“You’ll be hungry by now. Sit down first.” ... I know it by heart. I still read it." : "“You’ll be hungry by now. Sit down first.”"],
    },
    {
      id: "hertable", x: 480, y: 290, reach: 34, first: true, mark: [468, 236],
      gone: (s, t) => partOf(t) !== 7 || Boolean(t.me.sit),
      verb: "Sit down",
      act: (s, t) => {
        t.sit(468, 275, "right");
        s.supper = 0;
        return ["sit", on(t, "eaten") ? "It’s cold. I had some anyway." : ""];
      },
    },
  );
  const { tick, begin } = mill;
  mill.begin = function (t, s) {
    if (partOf(t) !== 7) return begin?.call(mill, t, s);
    // The first time it is as if she had only just gone out of the door.
    const been = on(t, "eaten");
    Object.assign(s, { spin: 1, wheel: 0, pace: been ? 0 : 7 });
    t.muse(been ? ["The wheel isn’t turning. ... No. It wouldn’t be."] : ["Theresa?", "The wheel’s still turning.", "The loaf’s warm. It’s still warm."]);
  };
  mill.tick = function (t, s, dt) {
    if (partOf(t) !== 7) return tick?.call(mill, t, s, dt);
    // Nobody’s holding it back. It only takes a long time to stop.
    if (on(t, "eaten") && s.pace > 0) {
      s.pace = Math.max(0, s.pace - dt * 0.75);
      if (!s.pace) t.think("It’s stopped.");
    }
    s.wheel = (s.wheel || 0) + dt * (s.pace || 0);
    if (!t.me.sit || on(t, "eaten")) return;
    // He only says it if he stays long enough.
    s.supper = (s.supper || 0) + dt;
    if (s.supper > 11) {
      t.think("I’ve eaten.");
      t.on.flag("eaten");
    }
  };
}
