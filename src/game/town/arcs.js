// The longer arcs, out in the world: a watch by the fire, a motorbike that
// gives up, a shovel, an evening off, and a door nobody answers.
import { roadside } from "./road.js";
import { EVENING, MET, contextAt, knockAt } from "../arcs.js";
import { sprite } from "./brush.js";
import { knight } from "./foes.js";
import { company } from "./guests.js";
import { partOf } from "./friday.js";
import { chair } from "./supper.js";

const on = (t, f) => t.flags.has(f);
const between = (t, a, z) => on(t, a) && !on(t, z);
const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
const find = (t, id) => t.people().find((p) => p.id === id);
const enough = (t) => MET.filter((id) => on(t, id)).length >= EVENING;
const shovel = sprite(12, 46, (b) => b.r(5, 0, 3, 32, "#6b4a2c").r(5, 0, 1, 32, "#8a6238").r(3, 0, 7, 3, "#6b4a2c").r(2, 31, 9, 11, "#5f6679").r(2, 31, 3, 11, "#8b91a0").r(4, 42, 5, 2, "#5f6679"));

// By the door at his place: the other coat, the one with the hood.
const stand = sprite(24, 58, (b) => {
  b.r(11, 0, 2, 54, "#4a2f22").r(11, 0, 1, 54, "#6e4730").r(6, 3, 12, 2, "#6e4730").r(6, 54, 12, 2, "#4a2f22").r(4, 56, 16, 2, "#33201a");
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
    t.on.sound("purr");
    t.show(cat, "note");
    yield 0.7;
    yield t.says(p, "There’s somebody in my seat.", "calm");
    yield t.says(t.me, "That’s Lyusha. Lyusha, this is Ciri. She needs the back.");
    yield t.says(p, "She’s looking at me as if I owe her money.", "laughing");
    yield t.says(t.me, "Lyusha. Go home, and I’ll buy you Whiskas. The good one. I promise.");
    yield 0.6;
    t.on.sound("purr");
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
function* breakdown(t) {
  const p = t.company();
  Object.assign(p, { x: t.me.x - 26, y: t.me.y + 6, way: null, step: 0 });
  t.on.flag("bk-dead");
  t.on.sound("land");
  for (let i = 0; i < 4; i++) t.burst(t.bike.x - 14, t.bike.y - 10, "#8f8a92");
  yield 1.2;
  yield t.says(p, "Is it resting?", "curious");
  t.me.face = t.toward(t.me, t.bike);
  yield 0.5;
  yield t.says(t.me, "It’s a two stroke. You have to mix the oil in yourself.");
  yield t.says(p, "And did you?", "calm");
  yield t.says(t.me, "...");
  yield t.says(t.me, "There’s no petrol in it, either.");
  yield t.says(p, "You didn’t look before we left?", "surprised");
  yield t.says(t.me, "I look at OTHER people’s things.");
  yield 0.6;
  yield t.says(p, "I don’t think horses do this.", "calm");
  yield 0.8;
  yield t.says(t.me, "... Hehehe.");
  yield 0.7;
  yield t.says(p, "Come on. It’s only a road. I’ve got two of the old kind of legs.", "laughing");
  t.think("Petrol, oil, and one packet of Whiskas. I’ll put it on the list.");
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
  yield t.goes(p, x - 20, 402, 88);
  p.face = "left";
  t.show(p, "wow");
  yield 0.4;
  t.on.flag("sa-here");
  yield t.hears("ciri");
  yield () => !t.held;
  if (!on(t, "sa")) return;
  yield 0.4;
  yield t.says(p, "... Is there any of that broth left?", "shy");
  yield t.goes(p, x + 190, 336, 80);
}

// ----------------------------------------------- somebody comes out of the trees
export function* rescue(t, f, { oak, camp, clear }) {
  const s = t.scene.state;
  const rider = { x: f.boss.x, y: f.boss.y };
  const at = { x: t.me.x, y: t.me.y };
  const her = t.actor("ciri", f.ciri.x, f.ciri.y);
  clear();
  s.saved = { rider, hit: 0 };
  t.me.lying = true;
  t.on.sound("lose");
  yield 1;
  yield t.says(her, "SEBAS! Get up! Get UP!", "scared");
  yield 0.4;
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
    s.saved = null;
    t.me.lying = false;
    Object.assign(t.me, { x: camp.x + 46, y: camp.y + 40 });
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
  yield t.says(mill, "I’ll walk back the way I came. There’s bread in your pocket. Don’t ask when.", "warm");
  yield t.goes(mill, camp.x - 90, camp.y + 200, 92);
  t.stage = t.stage.filter((p) => p !== mill);
  her.sit = null;
  t.stand();
  t.think("The oak. Again. He’s limping, and I’ve eaten.");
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
  wrap(street, "tick", (t, s) => {
    if (t.bike.on && !t.cut && t.company()?.id === "ciri" && on(t, "bk-on") && !on(t, "bk-dead") && t.me.x > 1180) {
      t.dismount();
      t.direct(breakdown);
    }
    if (between(t, "sa-1", "sa") && !s.argued && !t.cut && !t.held && !on(t, "r2-on")) {
      s.argued = true;
      t.direct(argument);
    }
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
  look(home, "whiskas", 296, 252, "Put down the Whiskas", "purr", (t) => {
    t.set("cat", "with");
    t.after(0.1, () => (t.stray.inside = null));
    return "Ocean fish. As promised. She’s smelling it. She’s... yes. I’m forgiven until Tuesday.";
  }, "wk", (t) => on(t, "wk-bag"), [296, 206]);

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
        t.sit(CAMP.x + 46, CAMP.y + 24, "front");
        t.on.flag("wt-1");
        s.clock = 0;
        const her = find(t, "ciri");
        t.after(0.8, () => her && t.speak(her, "Ten minutes. Wake me if anything’s got antlers.", "tired"));
        return ["step", ""];
      },
    }),
    step({
      id: "log", x: CAMP.x, y: CAMP.y + 34, mark: [CAMP.x, CAMP.y - 34],
      gone: (s, t) => !watching(t) || !on(t, "wt-1") || Boolean(t.me.sit) || (on(t, "wt-door") ? !on(t, "wt-seen") : !s.low),
      verb: (s, t) => (on(t, "wt-seen") ? "Put a log on, and say nothing" : "Put a log on the fire"),
      act: (s, t) => {
        s.low = false;
        s.clock = 0;
        if (on(t, "wt-seen")) {
          t.on.flag("wt");
          return ["match", "One more log. ... One more night. She’s tired. That’s the reason. That’s a good reason."];
        }
        if (!on(t, "wt-2")) {
          t.on.flag("wt-2");
          return ["match", "She snores. Quite loudly. I’m going to take that to my grave."];
        }
        t.on.flag("wt-door");
        s.door = true;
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
        t.on.flag("wt-seen");
        t.muse(["She could go home. Right now. She only has to wake up."]);
        return ["wind", "It’s got a frame. The tears never had a frame. This is a door, and it’s open."];
      },
    }),
    step({
      id: "name", x: CAMP.x - 46, y: CAMP.y + 40, first: false, mark: [CAMP.x - 46, CAMP.y - 44],
      gone: (s, t) => !watching(t) || !on(t, "wt-seen") || Boolean(t.me.sit),
      verb: "Say her name",
      act: () => [null, "“Ciri.” I said it the way you say something you’re hoping nobody hears."],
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
    if (on(t, "wt-door") || s.low) return;
    s.clock = (s.clock || 0) + dt;
    if (s.clock > (on(t, "wt-2") ? 5 : 6.5)) {
      s.low = true;
      t.think(on(t, "wt-2") ? "It’s going down again. The wood’s by the fire." : "She’s asleep. Both hands open. ... The fire’s going down.");
    }
  });
  wrap(forest, "begin", (t, s) => Object.assign(s, { saved: null, clock: 0, low: false }));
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
    gone: (s, t) => between(t, "t1-late", "t1") || between(t, "t2-on", "t2") || Boolean(t.me.sit),
    verb: (s, t) => {
      if (asking(t)) return "Ask her to come into town";
      const [i, list] = knockAt(t.know());
      return list[Math.min(s.knock?.[i] || 0, list.length - 1)][0];
    },
    act: (s, t) => {
      if (asking(t)) {
        if (t.flags.has("r6-on") && !t.flags.has("r6-won")) return ["knock", "Ciri’s waiting at the oak. One world at a time."];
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
