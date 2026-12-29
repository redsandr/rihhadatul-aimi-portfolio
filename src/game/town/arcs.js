// The longer arcs, out in the world: a watch by the fire, a motorbike that
// gives up, a shovel, an evening off, and a door nobody answers.
import { roadside } from "./road.js";
import { EVENING, MET, contextAt, knockAt } from "../arcs.js";
import { sprite } from "./brush.js";
import { knight } from "./foes.js";
import { company } from "./guests.js";
import { partOf } from "./friday.js";
import { moves } from "./antre.js";
import { ramai } from "./ramai.js";
import { rusun } from "./rantang.js";
import { firstTime } from "./bukit.js";
import { dropped } from "./surat.js";
import { camping } from "./kemah.js";
import { riding } from "./boncengan.js";
import { chair } from "./supper.js";
import { falls } from "./fall.js";
import { unpark } from "./along.js";
import { ajar, asks } from "./hutan.js";
import { free, pose } from "./selasa/gerak.js";

const on = (t, f) => t.flags.has(f);
const between = (t, a, z) => on(t, a) && !on(t, z);
const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
const find = (t, id) => t.people().find((p) => p.id === id);
const enough = (t) => MET.filter((id) => on(t, id)).length >= EVENING;
const shovel = sprite(12, 46, (b) => b.r(5, 0, 3, 32, "#6b4a2c").r(5, 0, 1, 32, "#8a6238").r(3, 0, 7, 3, "#6b4a2c").r(2, 31, 9, 11, "#5f6679").r(2, 31, 3, 11, "#8b91a0").r(4, 42, 5, 2, "#5f6679"));

// By the door at his place: the other coat, the one with the hood.
const pole = (b) => b.r(11, 0, 2, 54, "#4a2f22").r(11, 0, 1, 54, "#6e4730").r(6, 3, 12, 2, "#6e4730").r(6, 54, 12, 2, "#4a2f22").r(4, 56, 16, 2, "#33201a");
// While he has it on.
export const bareStand = sprite(24, 58, pole);
const stand = sprite(24, 58, (b) => {
  pole(b);
  b.r(6, 6, 12, 32, "#15131b").r(5, 11, 14, 25, "#15131b").r(7, 7, 10, 30, "#23262f").r(6, 12, 12, 23, "#23262f");
  // the hood, hanging open
  b.r(8, 7, 8, 7, "#2f343f").r(9, 9, 6, 5, "#111016");
  b.r(7, 14, 1, 20, "#343a46").r(12, 15, 1, 21, "#15131b").r(15, 16, 2, 18, "#1b1d25").r(8, 28, 3, 1, "#343a46").r(14, 28, 3, 1, "#0f0e13");
});

// ------------------------------------------------------------ the motorbike
function* firstRide(t) {
  const p = t.company();
  const { bike, stray: cat } = t;
  yield t.goes(p, bike.x + 30, bike.y + 12, 96);
  t.me.face = t.toward(t.me, bike);
  yield t.says(p, "What is THAT?", "surprised");
  yield t.says(t.me, "That’s a motorbike. It’s like a horse. But iron.");
  yield t.says(p, "It hasn’t got a face.", "curious");
  yield t.says(t.me, "It’s got a headlight. It’s doing its best.");
  yield t.says(p, "Oh, I LIKE it. Where do I...", "excited");
  if (on(t, "s-cat") && !t.catHome) {
    t.show(cat, "note");
    yield 0.7;
    yield t.says(p, "There’s somebody in my seat.", "calm");
    yield t.says(t.me, "That’s Lyusha. Lyusha, this is Ciri. She needs the back.");
    yield t.says(p, "She’s looking at me as if I owe her money.", "laughing");
    yield t.says(t.me, "Lyusha. Go home, and I’ll buy you Whiskas. The good one. I promise.");
    yield 0.6;
    t.on.flag("cat-home");
    yield 1.6;
    yield t.says(p, "You bargain with her.", "surprised");
    yield t.says(t.me, "I lose to her. It only looks like bargaining.");
  }
  yield t.goes(p, bike.x - 14, bike.y + 8, 96);
  t.on.flag("bk-on");
  t.endCut();
  t.mount();
  t.after(1.2, () => t.speak(p, "It GROWLS! Sebas! It GROWLS!", "excited"));
}
// It has been trying to say so since the corner.
function coughs(t) {
  t.on.sound("land");
  for (let i = 0; i < 2; i++) t.burst(t.bike.x - 14, t.bike.y - 10, "#8f8a92");
  const p = t.company();
  if (p) t.after(0.5, () => t.speak(p, "It sneezed!", "curious"));
}
function* breakdown(t) {
  const p = t.company();
  const { me, bike } = t;
  Object.assign(p, { x: me.x - 26, y: me.y + 6, way: null, step: 0 });
  t.on.flag("bk-dead");
  t.on.sound("land");
  for (let i = 0; i < 4; i++) t.burst(bike.x - 14, bike.y - 10, "#8f8a92");
  yield 1.2;
  yield t.says(p, "Is it resting?", "curious");
  me.face = t.toward(me, bike);
  yield t.says(me, "One second.");
  // One kick. It's the kind of thing you have to have tried.
  yield pose(me, { hand: [12, -26], lean: 5, squash: 3 }, 0.3);
  t.on.sound("tap");
  t.burst(bike.x - 14, bike.y - 10, "#8f8a92");
  yield pose(me, { hand: [10, -24], lean: 1, squash: 0 }, 0.25);
  free(me);
  yield 0.9;
  yield t.says(p, "Your horse gives up?", "curious");
  yield t.says(me, "It’s considering its options.");
  yield 0.7;
  yield t.says(me, "... There’s no petrol in it.");
  yield t.says(p, "You didn’t look before we left?", "surprised");
  yield t.says(me, "I look at OTHER people’s things.");
  yield 0.8;
  yield t.says(me, "... Hehehe.");
  yield 0.5;
  yield t.says(me, "It can’t stay in the middle of the road.");
  yield* pushes(t, p, Math.min(1400, bike.x + 116));
  yield 0.4;
  yield t.says(p, "Goodnight, iron horse.", "warm");
  yield t.says(me, "First thing on the map’s a signpost. It isn’t far.");
  yield t.says(p, "Then we walk. I’ve got two of the old kind of legs.", "laughing");
  t.think("Petrol, oil, and one packet of Whiskas. I’ll put it on the list.");
}
// One hand on the bar, one on the seat, and she walks next to it, being polite.
function* pushes(t, p, to) {
  const { me, bike } = t;
  bike.face = "right";
  yield t.goes(me, bike.x - 24, bike.y + 3, 70);
  me.face = "right";
  yield pose(me, { hand: [15, -25], lean: 7, walk: true }, 0.4);
  const by = t.goes(p, to - 66, bike.y + 22, 46);
  yield (dt) => {
    const go = Math.min(38 * dt, Math.max(0, to - bike.x));
    bike.x += go;
    Object.assign(me, { x: bike.x - 24, y: bike.y + 3, face: "right", moving: go > 0, step: (me.step || 0) + go });
    by(dt);
    return go <= 0;
  };
  me.moving = false;
  free(me);
  t.on.sound("tap");
}
// Before he gets on. True means: not like this.
export function saddle(t) {
  if (t.cut) return false;
  const broken = between(t, "bk-dead", "bk-fixed") && !partOf(t);
  if (broken) {
    if (on(t, "wk-gas")) t.on.arrive("mix");
    else t.think("Empty, and no oil. The driver’s got both. He’ll enjoy this.");
    return true;
  }
  if (t.company()?.id === "ciri" && !on(t, "bk-on") && !on(t, "in-crossroad")) {
    t.direct(firstRide);
    return true;
  }
  return false;
}

// ------------------------------------------------------- the argument, sitting
function* argument(t) {
  const her = find(t, "ciri");
  if (!her) return;
  const x = her.x + 74;
  // From wherever he was standing, if that’s on the street already.
  const was = find(t, "sebastian");
  const p = t.actor("sebastian", was?.x ?? Math.min(1420, x + 190), was?.y ?? 336, { face: "left" });
  const comes = t.goes(p, x + 8, 402, 88);
  // In between, and not in front of her face.
  yield t.goes(t.me, her.x + 36, 414, 66);
  t.me.face = "right";
  yield comes;
  p.face = "left";
  t.show(p, "wow");
  yield 0.4;
  t.on.flag("sa-here");
  yield t.hears("ciri");
  yield () => !t.held;
  if (!on(t, "sa")) return;
  yield 0.4;
  yield t.says(p, "... Is there any of that broth left?", "shy");
  yield* moves(t, p);
}

// ----------------------------------------------- somebody comes out of the trees
export function* rescue(t, f, { oak, camp, clear }) {
  const s = t.scene.state;
  const rider = { x: f.boss.x, y: f.boss.y };
  const at = { x: t.me.x, y: t.me.y };
  const her = t.actor("ciri", f.ciri.x, f.ciri.y);
  clear();
  s.saved = { rider, hit: 0 };
  // He is on his way down already. It only goes on from there.
  Object.assign(t.me, { down: f.down, lying: Boolean(f.down) });
  yield falls(t, t.me, "struck");
  yield 0.5;
  yield t.says(her, "SEBAS! Get up! Get UP!", "scared");
  yield 0.4;
  unpark(t, "theresa");
  const mill = t.actor("theresa", oak.x - 10, oak.y + 230, { face: "up" });
  s.saved.shovel = mill;
  t.on.sound("leaf");
  yield t.goes(mill, rider.x - 26, rider.y + 20, 168);
  mill.face = "right";
  yield t.says(mill, "Not. HIM.", "angry");
  s.saved.hit = 1;
  t.on.sound("clang");
  t.quake(5);
  for (let i = 0; i < 4; i++) t.burst(rider.x, rider.y - 20 - i * 14, "#dff1ff");
  yield 0.5;
  // He goes. Nobody has ever hit him with a shovel before.
  yield (dt) => (rider.x += 130 * dt) > oak.x + 330;
  s.saved.rider = null;
  yield t.says(her, "... Who ARE you?", "surprised");
  yield t.says(mill, "Take his feet.", "angry");
  yield t.goes(her, at.x + 24, at.y + 4, 120);
  t.wipe(() => {
    Object.assign(s, { saved: null, rift: 0, hush: 0, eyes: null });
    Object.assign(t.me, { lying: false, down: null, x: camp.x + 46, y: camp.y + 40 });
    t.sit(camp.x + 46, camp.y + 24, "front");
    Object.assign(her, { x: camp.x - 46, y: camp.y + 22, sit: "front", step: 0, way: null });
    Object.assign(mill, { x: camp.x + 14, y: camp.y + 52, face: "right", step: 0, way: null });
    t.snap();
  });
  yield () => !t.pending;
  yield 1.1;
  t.on.flag("th-save");
  yield t.hears("theresa");
  yield () => !t.held;
  yield 0.3;
  yield t.says(mill, "I’ll go in front and see that the road’s clear. There’s bread in your pocket. Don’t ask when.", "warm");
  t.give("bread");
  yield t.goes(mill, camp.x - 90, camp.y + 200, 92);
  t.stage = t.stage.filter((p) => p !== mill);
  her.sit = null;
  t.stand();
  t.muse(["There’s still only the one way home, and he’s still on it. He’s limping, and I’ve eaten.", ...(s.karim ? ["And the postman’s still sitting out there."] : [])]);
}

export function enrich(scenes) {
  company(scenes);
  roadside(scenes);
  const { street, home, archive, mill, forest, ward } = scenes;
  const wrap = (scene, name, extra) => {
    const was = scene[name];
    scene[name] = function (...a) {
      extra(...a);
      return was?.apply(this, a);
    };
  };

  // ---- the street
  const { saddle: old } = street;
  street.saddle = (t) => old?.(t) || saddle(t);
  street.props.push(chair);
  ramai(street);
  rusun(street);
  firstTime(scenes);
  dropped(street);
  camping(scenes);
  riding(scenes);
  wrap(street, "tick", (t, s) => {
    if (t.bike.on && !t.cut && t.company()?.id === "ciri" && on(t, "bk-on") && !on(t, "bk-dead")) {
      if (t.me.x > 1000 && !s.coughed) (s.coughed = true, coughs(t));
      if (t.me.x > 1180) {
        t.dismount();
        t.direct(breakdown);
      }
    }
    if (between(t, "sa-1", "sa") && !on(t, "sa-here") && !t.cut && !t.held && !on(t, "r2-on")) t.direct(argument);
  });
  const look = (scene, id, x, y, verb, sound, text, flag, when, mark) =>
    scene.props.push({
      id, x, y, reach: 34, first: true, mark: mark || [x, y - 44], verb,
      gone: (s, t) => on(t, flag) || !when(t),
      act: (s, t) => {
        t.on.flag(flag);
        return [sound, typeof text === "function" ? text(t) : text];
      },
    });
  const hood = (t) => between(t, "sk-on", "sk") && !on(t, "w2");
  look(street, "clue-box", 492, 418, "Look at the slot", "tap", "Fingermarks. Lots, all the same hand. They go right up to the edge. I’m not going to put mine next to them.", "sk-1", hood, [492, 346]);
  look(archive, "clue-book", 190, 224, "Compare the handwriting", "paper", "Eleven lines, blue ink, very neat. ... It’s a common sort of neat.", "sk-2", hood, [190, 160]);
  home.items.push(item(stand, 206, 328, [12, 6]));
  look(home, "clue-hook", 212, 322, "Look at the coat on the stand", "cloth", "My other coat. The one with the hood. It’s wet. There’s a very ordinary reason, and I’ll think of it on the way.", "sk-3", hood, [206, 262]);
  look(street, "form", 812, 268, "Look under the tyre", "paper", "A piece of paper, folded eight times, with tape on it. Nobody loses something this carefully.", "fm-found", (t) => between(t, "fm-on", "fm"), [812, 214]);
// The packet for the promise goes where every packet goes: see lyusha.js.

  // ---- ten minutes by the fire
  const CAMP = { x: 664, y: 216 };
  const watching = (t) => between(t, "r5", "wt") && !on(t, "r6-on");
  const step = (more) => ({ reach: 38, first: true, ...more });
  forest.props.push(
    step({
      id: "watch", x: CAMP.x + 46, y: CAMP.y + 40, mark: [CAMP.x + 48, CAMP.y - 6],
      gone: (s, t) => !watching(t) || on(t, "wt-1"),
      verb: "Sit down and keep watch",
      act: (s, t) => {
        t.direct(asks);
        return ["step", ""];
      },
    }),
    step({
      id: "log", x: CAMP.x, y: CAMP.y + 34, mark: [CAMP.x, CAMP.y - 34],
      gone: (s, t) => !watching(t) || !on(t, "wt-1") || Boolean(t.me.sit) || on(t, "wt-door") || !s.low,
      verb: "Put a log on the fire",
      act: (s, t) => {
        s.low = false;
        s.clock = 0;
        if (!on(t, "wt-2")) {
          t.on.flag("wt-2");
          return ["match", "She snores. Quite loudly. I’m going to take that to my grave."];
        }
        t.on.flag("wt-door");
        s.door = 1;
        t.after(0.9, () => {
          t.on.sound("neon");
          t.think("... What’s that. By the tent.");
        });
        return ["match", ""];
      },
    }),
    step({
      id: "ajar", x: CAMP.x - 78, y: CAMP.y + 14, mark: [CAMP.x - 78, CAMP.y - 82],
      gone: (s, t) => !watching(t) || !on(t, "wt-door") || on(t, "wt-seen"),
      verb: "Look at the light",
      act: (s, t) => {
        s.door = 1;
        t.direct(ajar);
        return ["wind", ""];
      },
    }),
  );
  wrap(forest, "tick", (t, s, dt) => {
    const her = watching(t) && on(t, "wt-1") ? find(t, "ciri") : null;
    for (const p of forest.people)
      if (p.id === "ciri" && p.base.x > 560) {
        const now = p === her;
        if (now === Boolean(p.asleep) && (!now || p.lying)) continue;
        // Off the log and onto the mat, and back up again in the morning.
        const spot = now ? { x: CAMP.x - 58, y: CAMP.y + 46, sit: null } : { x: CAMP.x - 46, y: CAMP.y + 22, sit: "front" };
        Object.assign(p, spot, { asleep: now, mute: now, lying: now, chair: null, trek: null, base: { ...p.base, ...spot } });
      }
    if (!her) return;
    her.hailed = true;
    her.bare = Boolean(s.cold) && !on(t, "wt-3");
    if (on(t, "wt-door") || s.low || her.bare) return;
    s.clock = (s.clock || 0) + dt;
    // First the blanket, then the fire, and then the fire again.
    if (!on(t, "wt-3") && !on(t, "wt-2")) {
      if (s.clock < 4.5) return;
      Object.assign(s, { cold: true, clock: 0 });
      return t.think("She’s asleep. Both hands open. ... She’s kicked the blanket off.");
    }
    if (s.clock > (on(t, "wt-2") ? 5 : 6.5)) {
      s.low = true;
      t.think(on(t, "wt-2") ? "It’s going down again. The wood’s by the fire." : "The fire’s going down.");
    }
  });
  wrap(forest, "begin", (t, s) => {
    Object.assign(s, { saved: null, clock: 0, low: false });
    // He walked away from it, and it hasn't gone out yet.
    if (between(t, "wt-door", "wt-seen") && watching(t)) t.after(0.1, () => (s.door = 1));
  });
  const { actors } = forest;
  forest.actors = function (s, time, t) {
    const list = actors.call(this, s, time, t);
    const r = s.saved;
    if (r?.rider) list.push(knight(r.rider, t, r.hit ? "reel" : "raise"));
    if (r?.shovel) list.push({ img: shovel, x: r.shovel.x + 13, y: r.shovel.y - (r.hit ? 2 : 14), z: r.shovel.y + 1 });
    return list;
  };

  // ---- an evening off, and the door
  wrap(mill, "begin", (t) => {
    if (t.vars.with !== "theresa" || t.vars.waits) return;
    t.set("with", null);
    if (enough(t)) t.on.flag("t6-home");
  });
  const asking = (t) => on(t, "t6-on") && !partOf(t) && t.vars.with !== "theresa" && on(t, "t5");
  mill.props.push({
    id: "door", x: 285, y: 196, reach: 30, quiet: true, mark: [285, 112],
    gone: (s, t) => between(t, "t1-on", "t1") || between(t, "t2-on", "t2") || Boolean(t.me.sit),
    verb: (s, t) => {
      if (asking(t)) return "Ask her to come into town";
      const [i, list] = knockAt(t.know());
      return list[Math.min(s.knock?.[i] || 0, list.length - 1)][0];
    },
    act: (s, t) => {
      if (asking(t)) {
        if (between(t, "r6-on", "r6-home") || between(t, "r6-ask", "r6")) return ["knock", "Ciri’s waiting for me. One world at a time."];
        t.set("with", "theresa");
        t.on.flag("th-out");
        const her = find(t, "theresa");
        if (her) t.after(0.5, () => t.cry(her, ["[happy] Give me one minute! ... I’ve had the minute. I’m ready.", "[excited] Is it lit? Is it always lit? Go on, you first."]));
        return ["knock", ""];
      }
      const [i, list] = knockAt(t.know());
      s.knock ||= {};
      const n = Math.min(s.knock[i] || 0, list.length - 1);
      s.knock[i] = n + 1;
      const [verb, text] = list[n];
      const said = text.match(/^theresa: \[(\w+)\] (.*)$/);
      const her = said && find(t, "theresa");
      if (her) t.after(0.7, () => t.speak(her, said[2], said[1]));
      return [/Knock/.test(verb) ? "knock" : verb === "Wait" ? "wind" : "cloth", said ? "" : text];
    },
  });
  // While she stays to listen to the girl, he sits on the floor. So does Fran.
  ward.people.push({ id: "tenma", x: 292, y: 206, face: "left", reach: 30, when: (t) => between(t, "fr-doc", "fr") });
}
// Something that is only standing there, but not the same as yesterday.
export const later = (scene, x, y, t) => contextAt(scene, x, y, t.know());
