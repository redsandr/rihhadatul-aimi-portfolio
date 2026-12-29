// The forest, from the first cold to the last look back. The rider follows her
// here through a tear of his own, on the far side of the oak. Somebody else is
// in the wood as well, and has nothing to do with either of them. Her own way
// home is somewhere else again: by the tent, and only when it wants to be.
import { sprite } from "./brush.js";
import { unpark } from "./along.js";
import { regroup } from "./band.js";
import { falls, lifts, rises } from "./fall.js";
import { iron, lairs, slides, walks } from "./rider.js";

const OAK = { x: 430, y: 400 };
const CAMP = { x: 664, y: 214 };
export const RIFT = { x: OAK.x + 236, y: OAK.y - 27 };
export const KARIM = { x: 262, y: 470 };
export const DOOR = { x: CAMP.x - 78, y: CAMP.y - 18 };
// Where the path narrows, on the way back to the crossroad.
const TURN = 536;
const on = (t, f) => t.flags.has(f);
const step = (t, a, z) => on(t, a) && !on(t, z);
const find = (t, id) => t.people().find((p) => p.id === id);
const both = (...fs) => (dt) => fs.map((f) => f(dt)).every(Boolean);
// He's taller than a speech bubble expects anybody to be.
const mouth = (r) => ({ id: "knight", get x() { return r.x; }, get y() { return r.y - 50; } });
const blinks = (t, p, to) => {
  t.on.sound("blink");
  t.burst(p.x, p.y - 24, "#8ff0b0");
  Object.assign(p, to, { way: null });
  t.burst(p.x, p.y - 24, "#8ff0b0");
};

// ------------------------------------------------------------------ the tear
// Fog in it, and nothing you could call a place. Hers has a place in it.
const TEAR = Array.from({ length: 4 }, (_, f) =>
  sprite(46, 96, (b) => {
    for (let y = 0; y < 92; y++) {
      const w = Math.sin((y / 92) * Math.PI) * 14 + (y % 7 < 2 ? 2 : 0) + Math.sin(y * 1.9 + f) * 0.9;
      if (w < 1) continue;
      const x = 23 + Math.sin(y * 0.09) * 2;
      const [l, wide] = [Math.round(x - w), Math.round(w * 2)];
      b.r(l - 1, 2 + y, wide + 2, 1, "#cfe8f8").r(l + 1, 2 + y, Math.max(1, wide - 2), 1, "#17203a");
      const fog = Math.sin(y * 0.21 + f * 1.57);
      if (w > 4 && fog > 0) b.r(Math.round(x - w * 0.6 + fog * 4), 2 + y, Math.round(w * (0.5 + fog * 0.5)), 1, fog > 0.6 ? "#5b6f96" : "#33436a");
    }
  }));
export const tear = (s, time, still) => {
  const k = s.rift || 0;
  if (k <= 0) return [];
  const img = TEAR[still ? 0 : Math.floor(time * 5) % 4];
  return [{
    z: RIFT.y - 6,
    draw(g, ox, oy) {
      // It opens along its length, like something being unpicked.
      const h = Math.max(2, Math.round(96 * k));
      const w = Math.max(3, Math.round(46 * Math.min(1, 0.25 + k * 0.75)));
      g.drawImage(img, Math.round(RIFT.x - ox - w / 2), Math.round(RIFT.y - oy - 52 - h / 2), w, h);
    },
  }];
};

// ------------------------------------------------------------ the first time
// The cold gets there first. Nobody waits for the rest of it.
export function* chill(t) {
  const s = t.scene.state;
  const { me } = t;
  const her = t.actor("ciri");
  Object.assign(s, { hush: 0, frost: 0, rift: 0 });
  t.musing = [];
  yield () => !t.bubbles.length;
  t.on.sound("wind");
  yield slides(s, "hush", 1, 2.2);
  her.face = "right";
  t.show(her, "wow");
  yield t.says(her, "Stop. The frogs have stopped.", "worried");
  yield t.says(me, "I can’t hear any frogs.");
  yield t.says(her, "... No.", "scared");
  me.face = "right";
  t.look = { x: RIFT.x - 60, y: RIFT.y - 20 };
  t.on.sound("low");
  yield slides(s, "rift", 1, 1.6);
  t.on.sound("horn");
  t.quake(2);
  yield both(slides(s, "frost", 0.6, 1.8), slides(iron(s, RIFT.x, RIFT.y), "ghost", 1, 0.1));
  s.iron.rise = 0;
  // Antlers, where there weren’t any branches.
  yield slides(s.iron, "rise", 0.36, 1.5);
  yield 0.8;
  t.look = null;
  yield t.says(her, "He’s found me. He came in the same way I did.", "scared");
  yield t.says(me, "Who has?");
  yield t.says(her, "Later. Walk. Back the way we came. Don’t run, he likes it when they run.", "calm");
  s.iron = null;
  s.turned = true;
  t.on.flag("r4-turn");
}
// They do the sensible thing, and he has thought of it.
function* cutOff(t) {
  const s = t.scene.state;
  const { me } = t;
  const her = t.actor("ciri");
  t.on.sound("twig");
  yield 0.4;
  const r = iron(s, me.x + 74, me.y + 104);
  r.rise = 0;
  t.look = { x: me.x + 20, y: me.y - 6 };
  her.face = me.face = "down";
  t.on.sound("low");
  yield slides(r, "rise", 1, 0.9);
  yield walks(t, r, me.x + 4, me.y + 102, 70);
  r.dir = her.x < r.x ? -1 : 1;
  t.quake(3);
  yield t.says(mouth(r), "LITTLE DOOR.", "calm");
  yield 0.5;
  yield t.says(her, "He’s gone round. He’s standing on the only path.", "scared");
  yield t.says(me, "Then where?");
  yield t.says(her, "Up there, by the oak! There’s room to move! GO!", "angry");
  t.look = null;
  s.cutoff = true;
  t.on.flag("r4-cut");
}
// Behind them all the way, and never in a hurry. Nobody gets round him either.
function follows(t, s, dt) {
  const r = s.iron;
  const { me } = t;
  const d = Math.hypot(me.x - r.x, me.y - r.y);
  const her = t.company();
  if (d > 104 && !(her && Math.hypot(her.x - r.x, her.y - r.y) < 74)) {
    s.stride = s.stride?.r === r ? s.stride : { r, next: 0 };
    r.x += ((me.x - r.x) / d) * 46 * dt;
    r.y += ((me.y - r.y) / d) * 46 * dt;
    if ((s.stride.next -= dt) < 0) {
      s.stride.next = 0.62;
      t.on.sound("land");
      t.quake(1.2);
      t.burst(r.x, r.y - 4, "#dff1ff");
    }
  }
  if (Math.abs(me.x - r.x) > 6) r.dir = me.x < r.x ? -1 : 1;
  if (me.y > r.y - 46) {
    me.y = r.y - 46;
    if (!s.barred) {
      s.barred = true;
      if (her) t.speak(her, "Not past him! The OAK!", "scared");
    }
  }
}
// At the oak, with nowhere better to go. Also when he comes back to it later.
function* faces(t) {
  const s = t.scene.state;
  const { me } = t;
  const her = t.actor("ciri");
  if (!s.iron) {
    s.hush = 1;
    me.face = her.face = "right";
    t.look = { x: OAK.x + 130, y: OAK.y - 10 };
    t.on.sound("horn");
    yield slides(s, "rift", 1, 0.7);
    iron(s, RIFT.x, RIFT.y).rise = 1;
  }
  const r = s.iron;
  t.on.sound("wind");
  // Out in the open, all three of them.
  yield both(slides(s, "frost", 1, 1.4), t.goes(me, OAK.x - 22, OAK.y + 40, 104), walks(t, r, OAK.x + 78, OAK.y + 22, 104));
  me.face = "right";
  Object.assign(r, { rise: 1, lean: 0, dir: -1 });
  t.on.sound("horn");
  t.quake(5);
  yield 0.6;
  // She doesn’t walk round him. She is simply in front of him.
  blinks(t, her, { x: me.x + 30, y: me.y + 2, face: "right" });
  me.face = "right";
  yield 0.6;
  t.look = null;
  if (on(t, "r4-met")) return void (yield t.says(her, "Up. Watch his arms, not his face.", "worried"));
  yield t.hears("ciri");
  yield () => !t.held;
  if (!on(t, "r4-met")) s.wait = 2.5;
}
// There’s a way out, and it's covered in ice. She buys them the time to use it.
export function* escapes(t, f) {
  const s = t.scene.state;
  const { me } = t;
  const down = f.hp <= 0;
  const r = iron(s, f.boss.x, f.boss.y);
  const her = t.actor("ciri", f.ciri.x, f.ciri.y);
  s.fight = null;
  s.rift = 1;
  t.vitals(null);
  if (!down) {
    const run = t.goes(me, OAK.x + 158, OAK.y - 112, 128);
    const after = walks(t, r, OAK.x + 108, OAK.y - 74, 96);
    let k = 0;
    yield (dt) => (after(dt), run(dt) || (k += dt) > 1.7);
    // The path is ice by now, and he looked round to see how far away he was.
    t.on.sound("twig");
    yield both(falls(t, me, "slip", -1), (dt) => (after(dt), true));
  } else {
    Object.assign(me, { down: f.down, lying: Boolean(f.down) });
    yield falls(t, me, "struck");
  }
  // Which side his feet are on is the side it comes from.
  const west = me.down.dir;
  yield 0.25;
  t.look = { x: me.x, y: me.y - 4 };
  yield both(lifts(t, me), walks(t, r, me.x + west * 66, me.y + 6, 120));
  Object.assign(r, { frame: 2, lean: 5, dir: -west });
  t.on.sound("low");
  yield 0.8;
  yield t.says(her, "NOT HIM!", "scared");
  blinks(t, her, { x: me.x + west * 40, y: me.y + 4, face: west < 0 ? "left" : "right" });
  yield 0.18;
  t.on.sound("clang");
  t.quake(7);
  for (let i = 0; i < 3; i++) t.burst(her.x + west * 8, her.y - 14 - i * 12, "#dff1ff");
  Object.assign(r, { frame: 0, lean: -10 });
  t.show(her, "wow");
  yield 0.6;
  yield t.says(her, "Go HOME!", "angry");
  // Everything she has left, all at once, at arm's length: back to where he
  // came in, and it shuts behind him.
  t.on.sound("light");
  for (let i = 0; i < 6; i++) t.burst(r.x, r.y - 8 - i * 13, "#8ff0b0");
  t.look = { x: (me.x + RIFT.x) / 2, y: (me.y + RIFT.y) / 2 };
  yield flung(r, 0.55);
  yield* shuts(t, s);
  // She turns round to see if he’s all right. That’s the last of it.
  her.face = west < 0 ? "right" : "left";
  t.look = { x: her.x, y: her.y - 6 };
  yield 0.7;
  yield falls(t, her, "sink");
  yield 0.3;
  t.look = null;
  t.says(me, "Ciri? ... Ciri!");
  yield 0.35;
  yield rises(t, me);
  yield t.goes(me, her.x - west * 27, her.y + 3, 96);
  me.face = west < 0 ? "left" : "right";
  yield 0.4;
  yield both(lifts(t, her, "sat"), slides(s, "frost", 0.35, 0.8));
  t.on.flag("r4-down");
  yield t.hears("ciri");
  yield () => !t.held;
  t.hand("ciri", her.x, her.y, { stays: true });
}
const flung = (r, sec) => {
  const from = { x: r.x, y: r.y };
  let k = 0;
  return (dt) => {
    k = Math.min(1, k + dt / sec);
    r.x = from.x + (RIFT.x - from.x) * k;
    r.y = from.y + (RIFT.y - from.y) * k;
    r.ghost = 1 - Math.max(0, k - 0.7) / 0.3;
    return k >= 1;
  };
};
function* shuts(t, s) {
  s.iron = null;
  t.on.sound("breaks");
  t.quake(5);
  for (let i = 0; i < 6; i++) t.burst(RIFT.x + (i % 2 ? 8 : -8), RIFT.y - 8 - i * 15, "#dff1ff");
  yield slides(s, "rift", 0, 0.7);
  s.hush = 0;
}

// ------------------------------------------------------------- the way home
// They only wanted to walk back to town.
function* blocked(t) {
  const s = t.scene.state;
  const { me } = t;
  const her = t.actor("ciri");
  Object.assign(s, { hush: 0, frost: 0, rift: 0 });
  her.face = "right";
  // After a shovel and a sit down, nobody has to be told what this is.
  const again = on(t, "th-save");
  if (!again) {
    t.show(her, "wow");
    yield t.says(her, "Cold. Feel that? Same place.", "worried");
  }
  t.on.sound("horn");
  yield slides(s, "hush", 1, 0.9);
  t.look = { x: OAK.x + 150, y: OAK.y - 6 };
  t.on.sound("low");
  yield slides(s, "rift", 1, 0.9);
  const r = iron(s, RIFT.x, RIFT.y);
  r.rise = 0;
  yield both(slides(s, "frost", 1, 1.2), slides(r, "rise", 1, 1.1), walks(t, r, OAK.x + 90, OAK.y - 20, 88));
  Object.assign(r, { rise: 1, lean: 0 });
  t.on.sound("horn");
  t.quake(5);
  if (Math.hypot((me.x - OAK.x) / 1.4, me.y - OAK.y) > 60) yield t.goes(me, OAK.x - 14, OAK.y + 40, 104);
  yield t.goes(her, me.x + 30, me.y - 2, 104);
  her.face = me.face = "right";
  t.look = null;
  if (again) {
    s.eyes = lairs(OAK, 6, t);
    t.on.sound("howl");
    yield t.says(her, "Left leg. See it? She got him in the left leg.", "smug");
    return void (yield t.says(her, "Come ON!", "angry"));
  }
  yield t.says(me, "We’re only walking home.");
  yield t.says(her, "He doesn’t know what that is.", "tired");
  // He doesn't come alone. He lifts one finger, and the trees open their eyes.
  t.look = { x: OAK.x + 60, y: OAK.y - 10 };
  r.frame = 2;
  t.on.sound("low");
  yield 0.6;
  s.eyes = [];
  for (const [i, [x, y]] of [[212, -40], [196, 44], [250, 8], [-196, -34], [-204, 38], [30, -112]].entries()) {
    s.eyes.push({ x: OAK.x + x, y: OAK.y + y, at: t.time });
    t.on.sound(i % 2 ? "twig" : "low");
    if (i === 3) {
      her.face = me.face = "left";
      t.look = { x: OAK.x - 70, y: OAK.y };
      yield 0.5;
      yield t.says(her, "And behind us. Of course behind us.", "worried");
    } else yield 0.3;
  }
  t.on.sound("howl");
  her.face = "right";
  me.face = "left";
  t.look = null;
  yield t.says(her, "I can’t jump. Not with these ribs. You’ll have to do the moving.", "worried");
  yield t.says(me, "I can do the moving.");
  yield t.says(her, "Then come ON!", "angry");
}
// Half way through it there turns out to be somebody else here.
export function calls(t, f) {
  const s = t.scene.state;
  if (s.karim || t.cut) return;
  s.karim = true;
  t.direct(function* (q) {
    const man = find(q, "rider");
    // Low on a phone there are buttons, and he has to be read over them.
    q.look = { x: man.x + 20, y: man.y + Math.max(0, q.h / 2 - 150) };
    yield 0.9;
    yield q.says(man, "Is somebody there? Please! I cannot find the path!", "scared");
    q.look = null;
    yield 0.5;
    yield q.says(f.ciri, "There’s a MAN there! Behind the tree!", "surprised");
    yield q.says(q.me, "That’s the postman’s jacket.");
    yield q.says(f.ciri, "I’ll keep him looking at ME. Finish this!", "angry");
  });
}
// It ends where it came from, and everybody sees it shut.
export function* driven(t, f) {
  const s = t.scene.state;
  const { me } = t;
  const r = iron(s, f.boss.x, f.boss.y);
  const her = t.actor("ciri", f.ciri.x, f.ciri.y);
  s.fight = null;
  s.eyes = null;
  s.rift = 1;
  t.vitals(null);
  t.look = { x: (r.x + RIFT.x) / 2, y: r.y - 8 };
  r.lean = -7;
  t.on.sound("clang");
  t.quake(4);
  yield 0.5;
  yield t.says(her, "He’s giving ground! Both of us! PUSH!", "excited");
  yield both(walks(t, r, RIFT.x - 40, RIFT.y + 2, 66), t.goes(her, RIFT.x - 92, RIFT.y + 8, 84), t.goes(me, RIFT.x - 126, RIFT.y + 30, 84));
  her.face = me.face = "right";
  r.dir = -1;
  yield 0.4;
  yield t.says(mouth(r), "THE COLD WILL ASK AGAIN.", "calm");
  yield t.says(her, "Then it can ask somebody else.", "angry");
  her.swing = 1;
  t.on.sound("blade");
  yield 0.12;
  t.on.sound("clang");
  t.quake(7);
  for (let i = 0; i < 5; i++) t.burst(r.x, r.y - 10 - i * 14, "#dff1ff");
  r.lean = -10;
  yield flung(r, 0.4);
  yield* shuts(t, s);
  t.on.flag("r6-won");
  yield slides(s, "frost", 0.25, 1.2);
  yield t.says(me, "Is he gone?");
  yield t.says(her, "Back where he came from. And there’s no way in there any more. Look.", "tired");
  yield 0.8;
  // And the frogs, as if they'd only been waiting for somebody to say so.
  t.on.sound("frog");
  s.karim = true;
  const man = t.actor("rider", KARIM.x, KARIM.y, { sit: "front", looks: "tired" });
  yield t.says(man, "Hello? I can still hear you. Please do not go.", "worried");
  t.look = null;
  yield both(t.goes(me, man.x + 32, man.y + 8, 104), t.goes(her, man.x + 62, man.y + 2, 78));
  me.face = her.face = "left";
  if (!on(t, "th-save")) yield* tooLate(t, man);
  yield t.hears("rider");
  yield () => !t.held;
  regroup(t, { mates: [her] });
  t.hand("rider", man.x, man.y, { stays: true });
}
// She gave them one candle, and then she took the shovel.
function* tooLate(t, man) {
  unpark(t, "theresa");
  const { me } = t;
  const mill = t.actor("theresa", OAK.x - 6, 690, { face: "up" });
  yield t.goes(mill, man.x + 138, man.y + 34, 168);
  mill.face = "left";
  t.look = { x: man.x + 78, y: man.y + 4 };
  t.show(mill, "wow");
  yield t.says(mill, "The candle’s burned down. You said you’d be back before the candle.", "worried");
  yield t.says(me, "Is that a shovel?");
  yield t.says(mill, "It was next to the door. ... Who’s this? He’s blue.", "surprised");
  yield t.says(me, "We’re taking him home.");
  yield t.says(mill, "Good. Then I’ll go in front and shout if there’s anything. Somebody ought to use this shovel.", "calm");
  t.on.flag("th-late");
  t.look = null;
  yield t.goes(mill, OAK.x - 6, 690, 104);
  t.stage = t.stage.filter((p) => p !== mill);
  t.leaving = t.leaving.filter((p) => p.id !== "theresa");
}
// Three people and one path. He walks in the middle.
export function* walksHome(t) {
  const { me } = t;
  const her = t.actor("ciri");
  const old = find(t, "rider") || KARIM;
  const man = t.actor("rider", old.x, old.y, { sit: null });
  t.on.sound("cloth");
  yield 0.4;
  yield t.goes(me, man.x + 22, man.y + 3, 80);
  me.face = "left";
  yield t.says(me, "Lean on me. It’s not far.");
  yield t.says(man, "I know exactly how far it is. I walk it every day.", "calm");
  yield both(t.goes(man, 416, 566, 58), t.goes(me, 440, 562, 62), t.goes(her, 452, 536, 62));
  t.wipe(() => {
    t.swap("street");
    Object.assign(t.me, t.free(1190, 312), { face: "left" });
    t.snap();
    t.direct(handsOver);
  });
  yield 3;
}
function* handsOver(t) {
  const { me } = t;
  const man = t.actor("rider", 1162, 306, { face: "left" });
  const her = t.actor("ciri", 1222, 318, { face: "left" });
  const nurse = t.actor("nurse");
  yield both(t.goes(man, nurse.x + 36, 292, 60), t.goes(me, nurse.x + 66, 300, 62), t.goes(her, nurse.x + 98, 308, 60), t.goes(nurse, nurse.x, 286, 60));
  nurse.face = "right";
  for (const p of [man, me, her]) p.face = "left";
  t.show(nurse, "wow");
  yield t.says(nurse, "That’s one more than I sent you for.", "surprised");
  yield t.says(man, "Good evening. I am sorry to be a bother.", "shy");
  yield t.says(nurse, "You’re cold right through. Come on. Sit down first, be sorry afterwards.", "calm");
  yield t.says(nurse, "And you. Sit. Somewhere with food.", "worried");
  yield t.says(her, "I know a place.", "warm");
  yield t.says(man, "Thank you for walking on the outside.", "warm");
  t.on.flag("r6-home");
}

// ---------------------------------------------------------- the fire, and a light
// What to look for, from the only person who would know it.
export function* asks(t) {
  const { me } = t;
  const her = t.actor("ciri", undefined, undefined, { sit: "front" });
  t.sit(CAMP.x + 46, CAMP.y + 26, "front");
  t.on.sound("sit");
  yield 0.8;
  yield t.says(her, "If anything happens, wake me. Anything.", "tired");
  yield t.says(me, "Like what?");
  yield t.says(her, "The air’s thin here. I felt it when I came up the path. Sometimes that opens.", "calm");
  yield t.says(me, "How would I know it’s yours?");
  t.on.sound("twig");
  t.burst(her.x + 12, her.y + 4, "#8a6a4a");
  yield t.says(her, "Look. A stone. Split down the middle, three notches. It’s on the road I used to take home.", "calm");
  yield t.says(me, "Split. Three notches. I’ll wake you.");
  yield t.says(her, "You’re a good... ten minutes. Then you sleep.", "tired");
  t.on.flag("wt-1");
  t.scene.state.clock = 0;
}
// It has a stone in it. He counts, because he always counts. Then he doesn't.
export function* ajar(t) {
  const s = t.scene.state;
  const { me } = t;
  const her = find(t, "ciri");
  // He says the first thing from the fire, and the rest from close up. What he
  // says must never be in front of what he's looking at.
  t.on.sound("wind");
  yield t.goes(me, CAMP.x + 12, CAMP.y + 38, 60);
  me.face = "left";
  t.look = { x: DOOR.x + 40, y: DOOR.y - 6 };
  yield 0.8;
  yield t.says(me, "There’s a stone in it. Split down the middle.");
  yield t.goes(me, DOOR.x + 20, DOOR.y + 26, 46);
  me.face = "left";
  t.on.flag("wt-seen");
  yield 1.8;
  yield t.says(me, "... Three.");
  yield 1;
  t.look = { x: her.x + 10, y: her.y - 10 };
  yield t.goes(me, her.x + 30, her.y + 2, 46);
  me.face = "left";
  yield 0.9;
  yield t.says(me, "Ci...");
  yield 2.2;
  t.show(me, "drop");
  yield t.goes(me, CAMP.x + 4, CAMP.y + 36, 44);
  me.face = "up";
  yield 0.7;
  t.on.sound("match");
  for (let i = 0; i < 3; i++) t.burst(CAMP.x, CAMP.y - 4 - i * 6, "#ffb24a");
  yield 0.5;
  yield t.says(me, "I put a log on.");
  yield 3;
  // Nothing he did, and nothing he didn't.
  me.face = "left";
  t.look = { x: DOOR.x + 40, y: DOOR.y };
  t.on.sound("wind");
  yield slides(s, "door", 0, 3.4);
  yield 1;
  yield t.says(me, "It went out by itself.");
  yield 1.4;
  t.look = null;
  yield t.says(me, "She asked me for one thing.");
  t.on.flag("wt");
}
// The second time she sees it for herself, and he gets there first with the rest.
function* opens(t) {
  const s = t.scene.state;
  const { me } = t;
  const her = t.actor("ciri");
  yield both(t.goes(her, CAMP.x + 14, CAMP.y + 42, 62), t.goes(me, CAMP.x + 46, CAMP.y + 48, 66));
  her.face = "left";
  me.face = "left";
  yield t.says(her, "Same log. Same awful tent.", "warm");
  yield 0.9;
  yield t.says(her, "I felt it just about...", "curious");
  t.look = { x: DOOR.x + 46, y: DOOR.y + 8 };
  t.on.sound("neon");
  yield slides(s, "door", 1, 2.6);
  t.show(her, "wow");
  yield 1;
  yield t.says(her, "That’s the stone. At the bend. I know the way from there.", "surprised");
  yield 0.8;
  t.look = null;
  her.face = "left";
  yield t.hears("ciri");
  yield () => !t.held;
}
export function* leaves(t) {
  const film = t.shows("leave");
  yield film.done;
  const s = t.scene.state;
  // Where the film left him: a step from where it was.
  Object.assign(t.me, t.free(634, 214), { face: "left", sit: null });
  // She has gone through it. Nobody walks her to the edge of the wood.
  for (const p of [t.pal, t.roll?.was.get("ciri"), find(t, "ciri")]) if (p?.id === "ciri") p.vanish = true;
  t.stage = t.stage.filter((p) => p.id !== "ciri");
  t.on.flag("r6");
  s.door = 0;
}

// ------------------------------------------------------- what the forest does
// True when something has started.
export function forestStory(t, s, near) {
  const { me } = t;
  if (s.fight) return false;
  const go = (play) => (t.direct(play), true);
  if (step(t, "r3", "r4-met")) {
    if (near && !s.turned && !s.wait) return go(chill);
    if (s.turned && !s.cutoff && me.y > TURN) return go(cutOff);
    if (near && s.cutoff && !s.wait) return go(faces);
  }
  if (step(t, "r4-met", "r4-down") && near && !s.iron && !s.wait) return go(faces);
  // By the oak, or round it: there is only the one way back to town.
  if (step(t, "r6-on", "r6-won") && !s.iron && !s.wait && (near || me.y > OAK.y + 70)) return go(blocked);
  if (step(t, "r6-rider", "r6-home")) return go(walksHome);
  if (step(t, "r6-ask", "r6-told") && Math.hypot(me.x - CAMP.x, me.y - CAMP.y) < 104) return go(opens);
  return false;
}
export const forestTick = (t, s, dt) => {
  if (s.iron && s.cutoff && !s.fight && step(t, "r3", "r4-met")) follows(t, s, dt);
};
export function forestBegin(t, s) {
  // Nobody lights a fire in an empty camp.
  s.fire = on(t, "r4");
  // He has been out of the wood since: it starts at the oak, not all over again.
  const again = step(t, "r4-turn", "r4-met");
  Object.assign(s, { turned: again, cutoff: again, barred: false, rift: 0, karim: false, door: step(t, "r6-told", "r6") ? 1 : 0 });
  if (again) t.on.flag("r4-cut");
  if (step(t, "wt-seen", "wt")) t.on.flag("wt");
  // Whoever is needed at the camp has come along, wherever he last left them.
  if (step(t, "r5-nurse", "r5")) unpark(t, "nurse");
  if (step(t, "r6-on", "r6-home") || step(t, "r6-ask", "r6") || step(t, "r3", "r4-met")) unpark(t, "ciri");
}
