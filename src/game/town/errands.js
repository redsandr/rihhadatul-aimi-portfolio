// Parts of missions that are played out in the street, on his own two feet:
// keeping up, standing in the way, not being seen, and waiting for nothing.
import { sprite } from "./brush.js";
import { arrives, crew, lesson, lessonDue } from "./kentong.js";
import { drawGoat } from "./wilds.js";
import { dist, near, on, partOf, press, put, say, still } from "./way.js";

const find = (t, id) => t.people().find((p) => p.id === id);
const between = (t, a, z) => [].concat(a).every((f) => on(t, f)) && ![].concat(z).some((f) => on(t, f)) && !partOf(t);

// ----------------------------- the courier: he only hears you if you keep up
const JOG = [
  ["There’s a doctor who’d like to look at your knee.", "Can’t hear you! I’m going downhill!", "excited"],
  ["It isn’t downhill! And you’re limping!", "That’s not a limp! It’s a RHYTHM!", "laughing"],
  ["Step, step, clack! It’s the clack he’s worried about!", "The clack’s how people know it’s ME!", "shy"],
  ["What happens if you stop?", "... Nobody’s ever asked me that at this speed.", "surprised"],
];
function* jog(t, w) {
  const p = t.actor("courier");
  t.think("He won’t stop. So I’ll have to talk at his speed.");
  let dir = p.x > 560 ? -1 : 1;
  let late = 0;
  const run = (dt) => {
    if (dist(p, t.me) > 104) {
      p.moving = false;
      p.face = t.toward(p);
      if ((late += dt) > 1.6) {
        late = -4;
        t.cry(p, ["You’re LATE! I like it! Nobody’s ever later than me!", "Come ON! I’m running on the spot here! Look at me!"]);
      }
      return;
    }
    if (p.x > 1000) dir = -1;
    if (p.x < 330) dir = 1;
    t.walk(p, { x: p.x + dir * 60, y: 292 }, dt, 104);
    if ((w.clack = (w.clack || 0) + dt) > 0.66) {
      w.clack = 0;
      t.on.sound("tap");
    }
  };
  w.aim = () => [p.x, p.y - 62];
  for (const [mine, his, mood] of JOG) {
    let k = 0;
    // Only the seconds he's really next to him count.
    yield (dt) => (run(dt), (k += dist(p, t.me) < 74 ? dt : 0) > 1.5);
    t.think(mine);
    k = 0;
    yield (dt) => (run(dt), (k += dt) > 1.7);
    t.speak(p, his, mood);
    k = 0;
    yield (dt) => (run(dt), (k += dt) > 1.2);
  }
  p.moving = false;
  p.step = 0;
  p.face = t.toward(p);
  t.on.sound("land");
  yield 1;
  t.on.flag("tk-run");
  t.on.arrive("npc:courier");
  yield 0.3;
  yield () => !t.held;
}

// ------------------------------- the doctor: always about to catch something
const OFF = [
  ["Goodness, is that the time?", -1, "Oh. Hello again. I was only going to... check on the sea."],
  ["You’ll excuse me. I’ve left a patient.", 1, "... No. You’re right. He was discharged in 1986."],
  ["I believe that’s my train.", -1, "There’s no train here, is there?"],
];
function* caught(t, w) {
  const p = t.actor("tenma");
  t.think("If I say “thank you”, he’ll remember a train. I’ll just have to be wherever he’s going.");
  yield 1.4;
  for (const [going, dir, stopped] of OFF) {
    yield say(t, p, going, "shy");
    const from = p.x;
    let back = false;
    yield (dt) => {
      // Standing in front of him is enough. Behind him isn't.
      const ahead = (t.me.x - p.x) * dir;
      if (ahead > 8 && ahead < 46 && Math.abs(t.me.y - p.y) < 26) return true;
      if (Math.abs(p.x - from) > 250) back = true;
      if (back && Math.abs(p.x - from) < 20) {
        back = false;
        t.cry(p, ["I seem to have forgotten my bag. I’m holding it. ... Well. Goodbye again."]);
      }
      t.walk(p, { x: p.x + (back ? -dir : dir) * 60, y: 300 }, dt, back ? 96 : 58);
      return false;
    };
    p.moving = false;
    p.step = 0;
    p.face = t.toward(p);
    t.on.sound("step");
    yield say(t, p, stopped, "surprised");
    yield 0.4;
  }
  yield say(t, p, "I’ve run out of directions.", "warm");
  t.on.flag("tp-caught");
  t.on.arrive("npc:tenma");
  yield 0.3;
  yield () => !t.held;
}

// ------------------------------------- Cahara: following somebody who follows
const DOOR = { x: 544, y: 236 };
const coins = sprite(5, 5, (b) => b.ell(2, 2, 2, 2, "#d9a03a").r(1, 1, 1, 1, "#ffe08a"));
function* tail(t, w) {
  // First the coin, then the man who lost it. He comes out from behind the last
  // house, where the street ends, and he takes his time about it.
  const coin = { x: 1290, y: 312 };
  t.stop();
  t.on.sound("jingle");
  t.think("... Something small, rolling. On cobbles.");
  t.look = { x: Math.max(t.me.x, 1000), y: 300 };
  w.extras = () => [{ img: coins, x: coin.x, y: coin.y, z: coin.y }];
  let next = 0;
  yield (dt) => {
    if ((next -= dt) < 0) (next = 0.22), t.on.sound("tap");
    return (coin.x -= 62 * dt) < 1188;
  };
  yield 0.7;
  const p = t.actor("cahara", 1330, 306, { face: "left", mute: true });
  yield t.goes(p, 1206, 306, 74);
  w.extras = null;
  t.on.sound("jingle");
  t.show(p, "note");
  yield 0.8;
  t.cry(p, ["♪ Only a man, only a sack, only a lovely evening. ♪"]);
  t.look = null;
  yield 1.4;
  t.think("Leather, a sack, and he’s walking on the sides of his feet. That’s him. Not too close.");
  let look = 2.6;
  let turned = 0;
  let from = p.x;
  yield (dt) => {
    if (turned > 0) {
      turned -= dt;
      p.face = "right";
      p.moving = false;
      p.step = 0;
      // Not moving is the same as not being there. So is being a long way off.
      if (turned < 0.9 && t.me.moving && dist(p, t.me) < 330) {
        t.cry(p, ["♪ La la, just a man, just a sack. ♪", "Lovely evening for walking backwards!"]);
        t.think("He saw me. He’s pretending to look at a wall.");
        turned = 2.6;
        from = Math.min(1210, p.x + 90);
        Object.assign(p, { x: from });
        look = 3;
      }
      return false;
    }
    if ((look -= dt) < 0) {
      look = 2.2 + Math.random() * 2.4;
      turned = 1.5;
      t.show(p, "wow", 1);
      return false;
    }
    if (dist(p, t.me) > 420) {
      p.moving = false;
      return false;
    }
    return t.walk(p, DOOR, dt, 62);
  };
  p.face = "up";
  t.on.sound("door");
  yield 0.5;
  t.stage = t.stage.filter((q) => q !== p);
  yield 0.8;
  t.think("... That’s my door.");
  t.on.flag("cc-home");
  yield 2.6;
  t.think("Of course it is. The dungeon’s in my console. He’s been walking home through my living room.");
  yield 1;
}

// ------------------------------- the photographer: a place without anybody in
const hen = [0, 1].map((f) => sprite(20, 18, (b) => b.ell(9, 9, 6, 5, "#a8623a").r(13, 3, 4, 6, "#a8623a").r(17, 5, 2, 2, "#d9a03a").r(14, 1, 3, 2, "#c4402f").r(15, 4, 1, 1, "#1d1724").r(1, 5, 4, 5, "#7a4028").r(f ? 6 : 8, 14, 1, 3, "#d9a03a").r(f ? 11 : 9, 14, 1, 3, "#d9a03a")));
const empty = (scene, x, y, more) =>
  function* (t, w) {
    let k = 0;
    const beast = { x: x - 90, y: y + 14, dir: 1 };
    let calm = 0;
    if (more.beast)
      w.extras = (time) => [more.beast === "goat" ? drawGoat({ ...beast, moving: true }, time) : put(hen[Math.floor(time * 6) % 2], beast, { shade: 12 })];
    let done = false;
    w.act = { x, y, r: 34, verb: "Take the photograph", run: () => (done = true) };
    let told = false;
    for (;;) {
      done = false;
      yield (dt) => {
        k += dt;
        beast.dir = Math.cos(k * 0.75) > 0 ? 1 : -1;
        beast.x = x + Math.sin(k * 0.75) * 118;
        calm = t.me.moving ? 0 : calm + dt;
        if (!told && near(t, { x, y }, 30)) {
          told = true;
          t.think(more.hint);
        }
        return done;
      };
      const ok = more.beast ? Math.abs(beast.x - x) > 72 : calm > 3;
      t.on.sound("shutter");
      t.flash = 1;
      if (ok) break;
      yield 0.5;
      t.think(more.no);
    }
    w.act = null;
    t.on.flag(`ph-${scene}`);
    t.think(more.yes);
    yield 1;
  };

// ------------------------------------------------ Fran: three real things
const leaf = sprite(12, 10, (b) => b.r(2, 3, 7, 4, "#c4402f").r(4, 1, 4, 7, "#c4402f").r(5, 2, 1, 6, "#8a2a20").r(9, 6, 2, 1, "#8a5f42"));
function* falling(t, w) {
  const tree = { x: 300, y: 560 };
  yield () => near(t, tree, 120);
  t.think("There’s one red leaf left up there. It’s making up its mind.");
  yield 1.6;
  for (let tries = 0; ; tries++) {
    const l = { x: tree.x + (Math.random() * 60 - 30), h: 92 };
    const start = l.x;
    const lean = Math.random() * 6;
    let k = 0;
    w.extras = () => [{ img: leaf, x: l.x, y: tree.y - l.h, z: tree.y + 40 }, { img: leaf, x: l.x, y: tree.y + 2, z: tree.y - 30, ghost: 0.2 }];
    t.on.sound("leaf");
    let got = false;
    yield (dt) => {
      k += dt;
      l.h -= 17 * dt;
      l.x = start + Math.sin(k * 1.3 + lean) * 46;
      if (l.h < 44 && l.h > 6 && Math.abs(t.me.x - l.x) < 12 && Math.abs(t.me.y - tree.y) < 20) got = true;
      return got || l.h < 0;
    };
    if (got) break;
    t.think(tries ? "Not yet. It goes where the wind was a second ago." : "It touched the ground. That’s all right, but she said “falling”. ... There’s wind coming. It’s going up again.");
    yield 1.4;
  }
  w.extras = null;
  t.on.flag("ft-leaf");
  t.think("Got it. The only red one in a green forest. She’d say it was showing off.");
  yield 1;
}
const pebble = sprite(16, 11, (b) => b.ell(8, 6, 6, 4, "#8b8590").ell(7, 5, 3, 1, "#b3b0c2"));
const PEBBLES = [[96, 262], [128, 274], [160, 258], [190, 272], [150, 292]];
function* asleep(t, w) {
  const which = 1 + Math.floor(Math.random() * 4);
  const felt = new Set();
  w.extras = () => PEBBLES.map(([x, y]) => put(pebble, { x, y }, { shade: 10 }));
  yield () => PEBBLES.some(([x, y]) => near(t, { x, y }, 46));
  t.think("“It’s warm on one side, like a pillow.” ... So I’ve got to feel them.");
  for (;;) {
    let i = -1;
    yield () => {
      i = PEBBLES.findIndex(([x, y], n) => !felt.has(n) && near(t, { x, y: y + 4 }, 20));
      return i >= 0;
    };
    let done = false;
    const [x, y] = PEBBLES[i];
    w.act = { x, y, r: 26, verb: "Feel this one", run: () => (done = true) };
    yield () => done || !near(t, { x, y: y + 4 }, 28);
    w.act = null;
    if (!done) continue;
    felt.add(i);
    t.on.sound("tap");
    if (i === which) break;
    t.think(["Cold all the way round. Awake.", "Warm on both sides. That’s only been sat on.", "Cold, and a bit cross.", "Wet. This one’s a frog. Sorry."][(felt.size - 1) % 4]);
    yield 0.8;
  }
  t.on.flag("ft-stone");
  t.think("Warm on one side. ... I picked it up very slowly.");
  yield 1;
}
const shell = sprite(14, 12, (b) => b.ell(7, 6, 5, 4, "#e9c9b0").r(4, 4, 1, 5, "#c99a80").r(7, 3, 1, 6, "#c99a80").r(10, 4, 1, 5, "#c99a80").r(5, 9, 4, 1, "#a87a62"));
function* alone(t, w) {
  const s = { x: 1180, y: 412 };
  yield () => near(t, s, 90);
  t.think("The noise the sea makes when it thinks it’s alone. ... It knows I’m here. I’ll have to stand very still.");
  yield still(t, 4.5, () => near(t, s, 110));
  t.on.sound("splash");
  t.think("... There. That one. That was it.");
  w.extras = () => [put(shell, s, { shade: 8 })];
  yield* press(t, w, s.x, s.y, "Pick up what it left", 60);
  t.on.flag("ft-shell");
  t.think("You can hear the sea in it. You can also hear the sea without it. Still.");
  yield 1;
}

const photo = (scene, x, y, more) => ({ id: `ph-${scene}`, at: scene, when: (t) => between(t, "ph-on", [`ph-${scene}`, "ph"]), play: empty(scene, x, y, more) });
export const ERRANDS = [
  // The kentongan: he's being taught, somebody has come, or somebody helps.
  { id: "words", at: "lane", when: (t) => lessonDue(t), play: lesson },
  { id: "came", at: "lane", when: (t) => Boolean(t.scene.state.comer), play: arrives },
  { id: "crew", at: "lane", when: (t) => t.scene.state.crew, play: crew },
  { id: "jog", at: "street", when: (t) => between(t, "tk-on", ["tk-run", "tk-ask"]) && find(t, "courier") && near(t, find(t, "courier"), 120), play: jog },
  { id: "caught", at: "street", when: (t) => between(t, ["tp-1", "tp-2", "tp-3"], ["tp-caught", "tp"]) && find(t, "tenma") && near(t, find(t, "tenma"), 110), play: caught },
  { id: "tail", at: "street", when: (t) => between(t, ["cc-1", "cc-2", "cc-3"], ["cc-home", "cc-cups", "cc"]) && Math.abs(t.me.x - 980) < 200, play: tail },
  photo("crossroad", 380, 330, { beast: "goat", hint: "Four roads, and a goat with nowhere to be. I’ll wait till it’s out of the picture.", no: "There’s half a goat in that one.", yes: "Four roads and nobody on them. The goat was very professional about it." }),
  photo("mill", 330, 330, { beast: "hen", hint: "The hen thinks I’m here for her. When she’s gone past, then.", no: "That’s mostly hen.", yes: "The wheel, the lamp in the window, and no hen. This one I’m keeping a copy of." }),
  photo("forest", 300, 524, { hint: "There’s a second forest in the pond, upside down. It shakes when I walk. If I stand still, it’ll settle.", no: "All ripples. It needs longer. So do I.", yes: "The pond, with a second forest in it. Neither of them moved." }),
  photo("hill", 210, 214, { hint: "I’m out of breath, and the whole town’s shaking with me. Stand still first.", no: "Blurred. That’s not the town, that’s me.", yes: "Every light in town at once. I know who’s awake behind most of them." }),
  { id: "leaf", at: "forest", when: (t) => between(t, "ft-on", ["ft-leaf", "ft"]), play: falling },
  { id: "stone", at: "hill", when: (t) => between(t, "ft-on", ["ft-stone", "ft"]), play: asleep },
  { id: "shell", at: "street", when: (t) => between(t, "ft-on", ["ft-shell", "ft"]) && Math.abs(t.me.x - 1180) < 160, play: alone },
];
