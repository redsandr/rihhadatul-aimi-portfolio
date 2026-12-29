// Wednesday. Two in the afternoon until about ten. He is asked to a
// party, and he means to say yes. All day there is something else first, and
// every single time it's a good reason. Until the last time.
// The same room as on Tuesday, only it starts with the sun in it.
import { sprite } from "../brush.js";
import { bench } from "../bench.js";
import { PAWS, deed, kitten, kittenFrame, live } from "../kitten.js";
import { snores } from "../doze.js";
import { handset } from "../left.js";
import { nature } from "../nature.js";
import { HELD, all, art, comes, free, hops, petting, pose, spell, steam, walks, wander } from "../selasa/gerak.js";
import { card, say } from "../selasa/index.js";
import { FRIEND } from "../../prologue.js";
import { GAP, inbox, invite, reply } from "./pesan.js";
import { trains } from "./jadwal.js";
import { door } from "./pintu.js";
import { phone } from "./telepon.js";

const on = (t, f) => t.flags.has(f);
const wed = (t) => t.vars.wed || {};
const note = (t, more) => t.set("wed", { ...wed(t), ...more });
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = (a, b, k) => a + (b - a) * k;
const three = (a, b, k) => a.map((v, i) => Math.round(mix(v, b[i], k)));

// In front of the keyboard, which is under the big screen, and near enough to
// reach it.
const PC = { x: 380, y: 137 };
// And at the other end of the same desk, where the papers go.
const SHELF = { x: 426, y: 138 };
const DESK = { x: 150, y: 148 };
const DOOR = { x: 256, y: 325 };
const EDGE = { x: 438, y: 262 };
const BED = { x: 460, y: 292 };
const TABLE = { x: 356, y: 279 };
// Where the light lies on the floor, and so where she does.
const SUN = { x: 306, y: 236 };
const cat = (t) => t.loose;
const mumble = (t, text) => t.says(t.me, text);
const holding = (img) => (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 8 - img.height));

// ------------------------------------------------------------------ his things
const papers = [1, 2, 3].map((n) => sprite(24, 6 + n * 4, (b) => {
  for (let i = 0; i < n * 2; i++) b.r(2 + (i % 2), 4 + n * 4 - i * 2, 20, 2, i % 2 ? "#c9b894" : "#eedfbd");
  b.r(2, 5, 20, 1, "#fbf4e0").r(5, 7, 9, 1, "#a8937a");
}, "#1d1724"));
const sack = sprite(19, 24, (b) => {
  b.r(5, 3, 1, 6, "#1d1724").r(13, 3, 1, 6, "#1d1724").r(6, 1, 7, 2, "#1d1724");
  b.r(2, 8, 15, 15, "#c98a4b").r(2, 8, 15, 1, "#e6b06c").r(13, 9, 4, 14, "#a06a38").r(2, 21, 15, 2, "#8a5a2e").r(5, 13, 8, 5, "#eedcc0").r(6, 15, 6, 1, "#a8352a");
  for (const x of [5, 8, 11]) b.r(x, 4 + (x % 2), 1, 5, "#e7d8b8");
});
const plate = sprite(20, 8, (b) => b.r(2, 4, 16, 3, "#dfe6ee").r(3, 6, 14, 1, "#9aa4b8").r(4, 3, 9, 1, "#e7d8b8").r(6, 2, 9, 1, "#e7d8b8"));
// The small light on his screen that means somebody has written.
const blink = sprite(12, 9, (b) => b.r(0, 0, 12, 8, "#f4efe2").r(1, 2, 5, 1, "#e29a4a").r(1, 4, 9, 1, "#8f7f68").r(3, 8, 3, 1, "#f4efe2"), null);
const pane = ["#a9cbe0", "#e0a878", "#6a6f92"].map((sky, i) => sprite(44, 16, (b) => {
  b.r(0, 0, 44, 16, ["#6f8296", "#8a6a62", "#2c3355"][i]).r(0, 0, 44, 6, sky).r(13, 2, 18, 3, ["#8c8a86", "#7a5a52", "#5a4a50"][i]).r(4, 11, 9, 1, "#ffffff30").r(30, 10, 11, 1, "#ffffff30");
  b.r(20, 0, 3, 16, "#573b37").r(20, 0, 1, 16, "#a87556").r(0, 8, 44, 1, ["#cfe0ea", "#e8c8a8", "#56607e"][i]);
}, null));
const [phoneDark, phoneLit] = [handset(false), handset(true)];

// ---------------------------------------------------------------- his movements
// His back to us and both elbows going.
const types = (t, sec, sound = 0.9) => {
  const { me } = t;
  me.face = "up";
  let [k, beat] = [0, 0];
  me.act = { ...HELD, kind: "pose", back: [10, -36], left: [-10, -36] };
  return (dt) => {
    k += dt;
    if ((beat -= dt) < 0) (beat = sound + Math.random() * 0.8), t.on.sound("typing");
    // Bursts, and then a look at what came out of it.
    const busy = Math.sin(k * 1.9) > -0.45 && !t.reduced;
    // The hands take turns. Between bursts they rest on the edge of the desk.
    const at = (side, by) => (busy ? [side * (10 + Math.sin(k * 5 + by) * 0.8), -36 - Math.max(0, Math.sin(k * 19 + by)) * 2.2] : [side * 10, -34]);
    me.act = { ...me.act, kind: "pose", back: at(1, 0), left: at(-1, Math.PI), squash: busy ? Math.abs(Math.sin(k * 9.5)) * 0.4 : 0 };
    if (k < sec) return false;
    me.act = { ...me.act, back: [9, -25], left: null };
    return true;
  };
};
// A second play next to the first: she has her own things to do.
const beside = (gen) => {
  let step = null;
  return (dt) => {
    for (let n = 0; n < 4; n++) {
      if (step === null) {
        const { value, done } = gen.next();
        if (done) return true;
        let wait = value;
        step = typeof value === "function" ? value : (d) => (wait -= d) <= 0;
      }
      if (!step(n ? 0 : dt)) return false;
      step = null;
    }
    return false;
  };
};

// ----------------------------------------------------------------------- plays
function* noon(t, s) {
  const c = cat(t);
  Object.assign(t.me, { x: PC.x, y: PC.y, face: "up" });
  Object.assign(c, { ...SUN, dir: -1, still: 40, curl: 1 });
  t.dim = 1;
  s.card = { text: "Wednesday", at: t.time };
  t.look = { x: 350, y: 156 };
  t.snap();
  yield 2.4;
  yield (dt) => ((t.dim = Math.max(0, t.dim - dt / 1.6)), t.dim <= 0);
  yield types(t, 3.2);
  s.card = null;
  t.on.sound("mail", 0);
  yield mumble(t, "“You found it! My brother-in-law’s got a book like that, too. Tyres.” Of course he has.");
  yield types(t, 2.4);
  free(t.me);
  // Not that one. The other sound.
  t.on.sound("hello");
  s.blink = true;
  yield 0.9;
  deed(c, "yawn");
  t.on.sound("yawn");
  t.me.face = "right";
  yield 0.5;
  yield mumble(t, "... That one’s not a client.");
  t.look = null;
  t.on.flag("wed-on");
}
const toPC = (t, pace = 84) => t.goes(t.me, PC.x, PC.y, pace);
function* asked(t, s) {
  yield toPC(t);
  t.me.face = "up";
  yield 0.2;
  s.blink = false;
  // The first time anybody hears this tune, it’s hardly there.
  s.play = "friend0";
  const how = yield* bench(t, invite(t));
  s.play = null;
  note(t, { first: how, ...(how === "reply" && { text: "Yes" }) });
  yield 0.3;
  t.me.face = "down";
  yield mumble(t, how === "reply" ? "It’s one line. I can do that after the tyres." : "It’s only Wednesday. Saturday’s ages away.");
  t.on.flag("wed-invite");
}
function* fetch(t, s) {
  const { me } = t;
  yield t.goes(me, DESK.x + 14, 138, 90);
  me.face = "up";
  yield pose(me, { ...HELD, back: [13, -40] }, 0.35);
  t.on.sound("sheet");
  s.stack = 0;
  me.act.paint = holding(papers[1]);
  yield 0.2;
  yield pose(me, { back: [6, -29], ...HELD }, 0.35);
  yield mumble(t, "A year of tyres. It smells of tyres.");
  // Straight across the sunny bit, and round whoever is lying in it.
  const c = cat(t);
  yield all(t.goes(me, SHELF.x, SHELF.y, 80), beside((function* () {
    yield 1.1;
    c.still = 0.3;
    c.quiet = true;
    deed(c, "stretch");
    yield spell("stretch");
    c.quiet = false;
  })()));
  me.face = "up";
  yield pose(me, { back: [13, -40] }, 0.35);
  s.pile = 2;
  me.act.paint = null;
  t.on.sound("stack");
  yield pose(me, { back: [9, -22] }, 0.3);
  free(me);
  t.on.flag("wed-papers");
}
function* work(t, s) {
  yield toPC(t);
  t.me.face = "up";
  yield 0.2;
  let how;
  do {
    // Ten minutes in the middle, and he spends them on Saturday.
    if (wed(t).n === GAP && !wed(t).train) {
      s.play = "friend0";
      yield* bench(t, trains(t, (more) => note(t, more)));
    }
    const letters = Math.min(3, (wed(t).text || "").length);
    s.play = "busy";
    how = yield* bench(t, inbox(t, wed(t).n || 0, letters, (more) => note(t, more), !wed(t).train));
  } while (how === "rest");
  s.play = null;
  if (how !== "done") return void t.think("Somebody’s going to write “??”. I can feel it.");
  t.on.flag("wed-inbox");
  yield 0.4;
  t.me.face = "down";
  // Shoulders. He's been standing like a question mark.
  yield pose(t.me, { ...HELD, front: [-12, -44], squash: -1.4 }, 0.5);
  t.on.sound("joints");
  yield 0.7;
  yield pose(t.me, { front: [-9, -20], squash: 0 }, 0.4);
  free(t.me);
  yield mumble(t, "Five o’clock. Right. Now I’ve got two hands free.");
  if (far(cat(t), PC) > 90) yield* walks(t, 366, 172, 72);
  Object.assign(cat(t), { dir: 1, still: 3 });
}
function* answering(t, s) {
  const c = cat(t);
  yield toPC(t);
  t.me.face = "up";
  yield 0.2;
  const text = wed(t).text || "";
  // Half-way through a sentence, somebody small has other plans.
  s.play = () => (/cat|off/.test(t.bench?.b.peek?.stage) ? "cat" : "friend1");
  const how = yield* bench(t, reply(t, Math.min(3, text.length), (more) => note(t, more), wed(t).train));
  s.play = null;
  note(t, { reply: how });
  t.on.flag("wed-reply");
  if (how === "later") yield mumble(t, "I’ll do it properly tonight. When it’s quiet.");
  else {
    // She was on the desk a moment ago, and she'd like that noted.
    Object.assign(c, { x: 366, y: 166, dir: 1, quiet: true, deed: null });
    deed(c, "shake");
    t.me.face = "left";
    yield mumble(t, wed(t).cat === "caught" ? "She nearly sent it." : "You’d have sent it, wouldn’t you. Just like that.");
    c.quiet = false;
  }
  yield* evening(t, s);
}
// Three hours and a bit, from across the room. The light goes, and nobody turns round.
function* evening(t, s) {
  const { me } = t;
  const c = cat(t);
  const from = s.sun;
  t.look = { x: 330, y: 150 };
  s.hour = 17.5;
  s.play = "dusk";
  yield t.goes(me, PC.x, PC.y, 60);
  yield 0.5;
  const long = t.reduced ? 5 : 10;
  let [k, lit] = [0, false];
  const day = (dt) => {
    k = Math.min(1, k + dt / long);
    s.hour = 17.5 + k * 3.4;
    s.sun = Math.max(0, from * (1 - k * 2.1));
    s.pile = 2 + (k > 0.3) + (k > 0.7) - 1;
    if (k > 0.36 && !lit) (lit = s.on = true), t.on.sound("switch");
    return k >= 1;
  };
  const hers = beside((function* () {
    // Dinner time, as far as she's concerned. Then half past dinner time.
    yield 0.6;
    yield* walks(t, 380, 172, 90);
    deed(c, "beg");
    t.on.sound("beg");
    yield 1.5;
    yield* walks(t, 286, 318, 120);
    deed(c, "eat");
    t.on.sound("lap");
    yield 1.6;
    yield* walks(t, 346, 176, 110);
    Object.assign(c, { dir: 1, still: 30 });
    yield 60;
  })());
  const his = types(t, 60, 1.3);
  yield (dt) => (his(dt), hers(dt), day(dt));
  c.quiet = false;
  s.sun = 0;
  s.play = null;
  free(me);
  t.on.flag("wed-dark");
  yield 0.7;
  me.face = "down";
  yield mumble(t, "Done. All of it. ... When did it get dark?");
  s.hour = null;
  yield mumble(t, "When did I last eat? ... Noodles. Yesterday.");
  t.look = null;
}
function* order(t, s) {
  yield toPC(t);
  t.me.face = "up";
  yield 0.3;
  t.on.sound("typing");
  yield 0.8;
  t.on.sound("sent");
  yield mumble(t, "“Two portions, extra sauce.” Sent. I didn’t even read it back.");
  yield 1.2;
  t.me.face = "down";
  const c = cat(t);
  if (far(c, DOOR) < 60) yield* walks(t, 330, 300, 80);
  yield 0.6;
  // One door, one knock, and she's there before it's finished.
  s.knock = t.time;
  t.on.sound("rap");
  c.peer = [2, -1, 1];
  yield 0.7;
  t.on.flag("wed-order");
  yield* walks(t, 290, 316, 150);
  Object.assign(c, { dir: -1, still: 20 });
  deed(c, "chirp");
  t.on.sound("chirrup");
}
function* collect(t, s) {
  const { me } = t;
  const c = cat(t);
  yield t.goes(me, DOOR.x, DOOR.y, 72);
  me.face = "down";
  yield pose(me, { ...HELD, front: [-6, -36], squash: 0.6 }, 0.4);
  yield 0.2;
  // Through the wood first. It gets a lot louder when the wood goes away.
  s.play = () => (t.bench?.b.peek?.stage === "eye" ? "cook1|" : "cook1");
  const how = yield* bench(t, door(t, (more) => note(t, more)));
  s.play = null;
  if (how !== "fed") {
    free(me);
    return void t.think("The food’s getting cold out there.");
  }
  yield pose(me, { ...HELD, front: [-3, -27], squash: 0 }, 0.3);
  me.act.paint = (g, x, y) => (holding(sack)(g, x, y + 6), t.reduced || steam(g, x, y - 10, t.time, 3, 12));
  me.face = "up";
  yield 0.2;
  yield mumble(t, "He’s nice. I should open the door properly one day.");
  // Somebody is walking backwards in front of it, all the way.
  yield all(t.goes(me, 392, 281, 66), beside((function* () {
    yield* walks(t, 330, 292, 84);
    yield* walks(t, 408, 272, 84);
  })()));
  me.face = "up";
  yield pose(me, { back: [4, -36] }, 0.35);
  s.food = 1;
  me.act.paint = null;
  t.on.sound("bag");
  yield pose(me, { back: [9, -22] }, 0.25);
  free(me);
  t.on.flag("wed-sate");
  yield* supper(t, s);
}
function* supper(t, s) {
  const { me } = t;
  const c = cat(t);
  s.food = 1;
  yield t.goes(me, 424, 262, 70);
  t.sit(EDGE.x, EDGE.y, "left", "sate", 293);
  Object.assign(me, { bite: 1.2, eaten: 0 });
  s.buzz = true;
  yield* walks(t, 406, 271, 70);
  Object.assign(c, { dir: 1, quiet: true });
  deed(c, "beg");
  t.on.sound("beg");
  yield 4.4;
  yield mumble(t, "No sauce for you. Hang on, I’ll wash one off.");
  yield 4;
  // Off the stick, and down to her.
  me.eat = null;
  yield 0.3;
  t.on.sound("stick");
  s.bit = 1;
  yield 0.4;
  deed(c, "eat");
  t.on.sound("lap");
  yield 2.6;
  s.bit = 0;
  deed(c, "lips");
  Object.assign(me, { eat: "sate", bite: 1.6, eaten: 2 });
  yield 3.6;
  // It has been lit the whole time, a metre and a half from his knee.
  yield mumble(t, "That’s still on.");
  me.eat = null;
  yield 0.9;
  t.stand();
  s.food = 2;
  c.quiet = false;
  t.on.sound("plate");
  t.on.flag("wed-ate");
}
function* alone(t, s) {
  const { me } = t;
  yield t.goes(me, TABLE.x, TABLE.y, 60);
  me.face = "up";
  yield 0.4;
  yield pose(me, { ...HELD, back: [7, -36] }, 0.4);
  s.phone = "hand";
  t.on.sound("slip");
  me.act.paint = (g, x, y) => (g.drawImage(phoneLit, Math.round(x - 6), Math.round(y - 5)));
  yield pose(me, { back: [6, -34] }, 0.3);
  yield 0.5;
  // Nothing else makes a sound in here now. That's rather the point.
  s.play = "friend~";
  yield* bench(t, phone(t, wed(t).text || "", (more) => note(t, more)));
  me.act.paint = (g, x, y) => (g.drawImage(phoneDark, Math.round(x - 6), Math.round(y - 5)));
  yield 0.3;
  yield pose(me, { back: [7, -36] }, 0.35);
  s.phone = "down";
  s.play = null;
  me.act.paint = null;
  t.on.sound("put");
  yield pose(me, { back: [9, -22] }, 0.35);
  free(me);
  t.on.flag("wed-phone");
  yield 0.8;
  me.face = "right";
  yield* hogs(t);
}
// The bed has been taken. All of it.
function* hogs(t) {
  const c = cat(t);
  yield* comes(t, 443, 315);
  yield* hops(t, 458, 282, { high: 17, over: 30 });
  t.on.sound("springs");
  deed(c, "circle");
  c.quiet = true;
  yield spell("circle");
  Object.assign(c, { deed: null, dir: -1, still: 60, curl: 1 });
}
function* sleep(t, s) {
  const c = cat(t);
  const { me } = t;
  yield t.goes(me, 424, 262, 64);
  t.sit(EDGE.x, EDGE.y, "left", null, 293);
  yield 1;
  if (far(c, BED) > 40) yield* hogs(t);
  yield mumble(t, "You’re right in the middle of the bed.");
  yield 0.4;
  yield mumble(t, "Fine. I’ll go round you.");
  t.on.sound("switch");
  // The tune goes out with the lamp. After that it’s only the house.
  s.play = "silence";
  s.on = false;
  s.dusk = 0;
  yield (dt) => (s.dusk = Math.min(1, s.dusk + dt * 1.2)) >= 1;
  yield 0.5;
  t.stand();
  t.sit(BED.x, BED.y, "front");
  const bed = { shut: false, mood: "calm", pull: 0, grip: true };
  Object.assign(me.sit, { back: t.free(424, 306), bed });
  t.on.sound("springs");
  t.look = { x: 420, y: 258 };
  Object.assign(c, { quiet: true, still: 60 });
  yield 0.8;
  t.on.sound("blanket");
  let k = 0;
  yield (dt) => ((k = Math.min(1, k + dt / 1.2)), (bed.pull = k * k * (3 - 2 * k)), k >= 1);
  bed.grip = false;
  yield 1;
  yield t.think("Saturday. That’s three days. That’s plenty.");
  yield 3.4;
  for (const [shut, sec] of [[true, 0.5], [false, 1.6], [true, 0.5], [false, 1.2], [true, 0.4]]) (bed.shut = shut), yield sec;
  bed.shut = true;
  yield 1;
  // Across the room, for a second, there's a thin line of light round a phone.
  if (!t.reduced) t.look = { x: 392, y: 254 };
  s.leak = 1;
  t.on.sound("line");
  yield 2.2;
  yield (dt) => ((s.leak = Math.max(0, s.leak - dt / 1.4)), s.leak <= 0);
  s.zz = true;
  yield 2.4;
  t.on.sound("clock");
  yield (dt) => ((t.dim = Math.min(1, (t.dim || 0) + dt / 2.4)), t.dim >= 1);
  yield 0.8;
  t.on.flag("wed-end");
  t.dim = 0;
  t.loose = null;
  s.zz = false;
  c.quiet = false;
  t.swap("thursday");
}

// ------------------------------------------------------- small things to look at
const LOOK = [
  [40, 122, "Look along the shelf", "paper", ["The two bookmarks are where I left them.", "Berserk, page sixty. I know exactly where I stopped. I just haven’t picked it up."]],
  [286, 118, "Check the plant", "leaves", ["It’s leaning towards the window again. I should turn it round."]],
  [28, 326, "Check the plant", "leaves", ["Still alive. Good."]],
  [350, 328, "Look in the crate", "tap", ["Tomatoes, green chili, turmeric. For the weekend. ... Not this weekend, maybe."]],
  [116, 332, "Look along the shelf", "paper", ["Volume nine’s upside down. That’s been bothering me since Monday."]],
  [86, 262, "Look at the press", "tap", ["It’s running the tyre numbers."]],
  [206, 332, "Look at the coat stand", "cloth", ["I’ll need something decent to wear on Saturday."]],
  [192, 146, "Look at the noodle cup", "cup", ["Last night’s. I’ll wash it later.", "Still there. I know."]],
];
const clock = (t) =>
  on(t, "wed-dark") ? on(t, "wed-ate") ? "Ten to ten." : "Ten to nine. In the evening." : on(t, "wed-inbox") ? "Five already. I haven’t done anything of my own yet." : "Ten past two. The sun’s out.";

const day = (q) => !on(q, "wed-dark");
// How much of the afternoon is left.
const sunAt = (q) => (on(q, "wed-dark") ? 0 : on(q, "wed-inbox") ? 0.52 : 1 - Math.min(5, wed(q).n || 0) * 0.08);

export function wednesday(scenes, t) {
  const { home: room } = scenes;
  const messy = (i) => [[214, 158], [184, 188], [428, 328], [150, 158], [350, 178]].some(([x, y]) => i.x === x && i.y === y);
  const same = (i, x, y) => i.x === x && i.y === y;
  const outside = room.items.find((i) => same(i, 240, 67));
  // Every lamp is off until he notices. The light comes in from the window.
  const cold = /^(120,150,210|128,162,232)/;
  const dusk = room.lights.filter((l) => cold.test(l.color)).map((l) => ({ ...l, full: l.power }));
  const rays = [
    { x: 240, y: 96, r: 128, color: "255,240,212", power: 0, full: 0.75, flicker: 0 },
    { x: 306, y: 236, r: 96, color: "255,226,170", power: 0, full: 0.6, flicker: 0 },
    { x: 310, y: 330, r: 70, color: "255,232,196", power: 0, full: 0.6, flicker: 0 },
  ];
  const screen = { x: 358, y: 240, r: 34, color: "150,190,230", power: 0, flicker: 0 };
  const lights = [...room.lights.filter((l) => !cold.test(l.color)).map((l) => ({ ...l, ...(/^140,220,200/.test(l.color) ? {} : { key: "on" }) })), ...dusk, ...rays, screen];
  const [moon, ...lamps] = room.film.beams.map((b) => ({ ...b, full: b.a }));
  const sunny = { ...moon, color: "255,226,176", full: 0.5, a: 0, w: moon.w + 6, spread: moon.spread + 14 };
  const film = { ...room.film, mirror: null, beams: [sunny, moon, ...lamps], grade: [...room.film.grade] };
  const nearly = room.film.near;
  const free2 = (q) => !on(q, "wed-end");
  const thing = (id, x, y, mark, when, verb, play, reach = 32) => ({
    id, x, y, reach, mark, verb,
    gone: (s, q) => !when(q, s),
    act: (s, q) => (q.direct((r) => play(r, s)), [null, null]),
  });
  const step = (a, b) => (q) => on(q, a) && !on(q, b);
  const scene = {
    ...room,
    name: "wednesday",
    film,
    people: [],
    lights,
    lamps: room.lamps,
    doors: [],
    door: "wednesday",
    exitOpen: () => false,
    shut: "There’s people out there. I’ll go another time.",
    state: { on: false, dusk: 0, sun: 1 },
    // What's playing is whoever he's busy with; otherwise it's the hour.
    tune: (s, q) => (typeof s.play === "function" ? s.play() : s.play) ?? (on(q, "wed-dark") ? "late" : "noon"),
    // The computer never stops. The street does, when it gets dark.
    get bed() {
      return on(t, "wed-dark") ? { sea: 0.35, crickets: 0.5, fan: 0.5 } : { outside: 0.9, cicada: 0.6, fan: 0.6 };
    },
    mood: null, paint: null, action: null, puppet: null, leave: null, hour: null, forecast: null, tick: null,
    items: [
      ...room.items.filter((i) => !messy(i) && i !== outside && !same(i, 360, 245)),
      // The same view, only somebody has switched the day on behind it.
      { ...outside, img: (s, time, q) => outside.img(s, time, { skies: q.skies, reduced: q.reduced, dawn: 0.5 + s.sun * 0.5 }) },
      { img: (s) => (s.sun > 0.12 ? pane[s.sun > 0.6 ? 0 : s.sun > 0.3 ? 1 : 2] : null), x: 310, y: 351.2, above: 1 },
      { img: () => art.empty, x: 177, y: 104, above: 28 },
      { img: (s) => papers[s.stack - 1] || null, x: 166, y: 98, above: 34 },
      { img: (s) => papers[s.pile - 1] || null, x: 436, y: 100, above: 32 },
      { img: (s, time) => (s.blink && (t.reduced || time % 1.2 < 0.8) ? blink : null), x: 390, y: 72, above: 60 },
      { img: (s) => (s.phone === "hand" ? null : s.phone === "lit" ? phoneLit : phoneDark), x: 360, y: 245, above: 19 },
      { img: (s) => (s.food === 1 ? sack : s.food === 2 ? plate : null), x: 384, y: 247, above: 17 },
      { img: (s) => (s.bit ? morsel : null), x: 416, y: 274, above: 1 },
    ],
    props: [
      thing("wed-invite", PC.x, PC.y, [380, 60], step("wed-on", "wed-invite"), "Look at the computer", asked),
      thing("wed-papers", DESK.x, DESK.y, [164, 74], step("wed-invite", "wed-papers"), "Take the tyre papers", fetch),
      thing("wed-inbox", PC.x, PC.y, [380, 62], step("wed-papers", "wed-inbox"), (s, q) => (wed(q).n ? "Go on answering" : "Answer the work messages"), work),
      thing("wed-reply", PC.x, PC.y, [380, 62], step("wed-inbox", "wed-reply"), `Write back to ${FRIEND}`, answering),
      thing("wed-late", PC.x, PC.y, [380, 62], step("wed-reply", "wed-dark"), "Finish the work", evening),
      thing("wed-order", PC.x, PC.y, [380, 62], step("wed-dark", "wed-order"), "Order satay", order),
      thing("wed-sate", DOOR.x, DOOR.y, [256, 300], step("wed-order", "wed-sate"), "Go to the door", collect),
      thing("wed-ate", 424, 262, [384, 222], step("wed-sate", "wed-ate"), "Sit down and eat", supper),
      thing("wed-phone", TABLE.x, TABLE.y, [360, 218], step("wed-ate", "wed-phone"), "Pick up the phone", alone),
      thing("wed-bed", 426, 262, [460, 206], step("wed-phone", "wed-end"), "Go to bed", sleep),
      {
        id: "wed-pet", get x() { return t.loose?.x ?? -99; }, get y() { return (t.loose?.y ?? -99) + 4; }, reach: 26, quiet: true, after: 30,
        gone: (s, q) => !on(q, "wed-on") || (q.loose?.over || 0) > 0,
        verb: "Pet Lyusha",
        act: (s, q) => (q.direct((r) => petting(r, day(q) ? { line: "She’s hot from the sun. She’s been lying there for two hours." } : {})), [null, null]),
      },
      { id: "wed-pane", x: 314, y: 331, reach: 22, quiet: true, verb: "Look out of the window", act: (s, q) => ["cloth", out[day(q) ? 0 : 1]()] },
      { id: "wed-clock", x: 98, y: 118, reach: 20, quiet: true, verb: "Look at the clock", act: (s, q) => ["clock", clock(q)] },
      { id: "wed-wall", x: 206, y: 116, reach: 16, quiet: true, verb: "Read the wall", act: () => ["tap", wall()] },
      { id: "wed-saves", x: 172, y: 304, reach: 28, quiet: true, verb: "Look at the console", act: () => ["tap", saves()] },
      ...LOOK.map(([x, y, verb, sound, lines], i) => {
        const next = say(lines);
        return { id: `wed-look-${i}`, x, y, reach: 24, quiet: true, after: 40, verb, act: () => [sound, next()] };
      }),
    ],
    begin(q, s) {
      const late = on(q, "wed-dark");
      Object.assign(s, {
        on: late, dusk: 0, sun: sunAt(q), card: null, play: null, hour: null, zz: false, leak: 0, bit: 0, buzz: false,
        blink: on(q, "wed-on") && !on(q, "wed-invite"),
        stack: on(q, "wed-papers") ? 0 : 2, pile: !on(q, "wed-papers") ? 0 : late ? 3 : 2,
        food: on(q, "wed-ate") ? 2 : on(q, "wed-sate") ? 1 : 0,
        phone: on(q, "wed-phone") ? "down" : late ? "lit" : "down",
      });
      q.dim = on(q, "wed-on") ? 0 : 1;
      q.me.act = null;
      scene.shed(s);
      q.loose = { ...kitten(), ...(on(q, "wed-phone") ? { x: 330, y: 268 } : late ? { x: 330, y: 250 } : SUN), dir: -1, still: 12 };
      if (!on(q, "wed-on")) return q.direct((r) => noon(r, s));
      Object.assign(q.me, q.free(344, 200), { face: "down" });
      q.snap();
    },
    // Where the light comes from, for this much of the afternoon.
    shed(s) {
      const { sun } = s;
      const [night, gold, noonday] = [room.ambient, [180, 128, 106], [214, 204, 196]];
      const base = sun > 0.5 ? three(gold, noonday, (sun - 0.5) * 2) : three(night, gold, sun * 2);
      scene.ambient = three(base, [44, 46, 78], s.dusk);
      for (const l of rays) l.power = l.full * Math.min(1, sun * 1.6);
      for (const l of dusk) l.power = l.full * (1 - Math.min(1, sun * 1.6));
      screen.power = s.phone === "lit" ? 0.85 : s.leak * 0.5;
      sunny.a = sunny.full * Math.min(1, sun * 1.5) * (sun > 0.5 ? 0.8 : 1);
      moon.a = moon.full * (1 - Math.min(1, sun * 2));
      for (const b of lamps) b.a = s.on || /^120,230/.test(b.color) ? b.full : 0;
      film.grade[2] = room.film.grade[2] * (1 - sun * 0.7);
      // Nobody has fairy lights on at two in the afternoon.
      film.near = s.on ? nearly : nearly.filter(([kind]) => kind !== "bulbs");
    },
    pulse(q, s) {
      const c = q.loose;
      const dt = Math.max(0, Math.min(0.1, q.time - (s.beat ?? q.time)));
      s.beat = q.time;
      if (s.hour === null && !on(q, "wed-dark")) s.sun += Math.max(-dt * 0.12, Math.min(dt * 0.12, sunAt(q) - s.sun));
      if (on(q, "wed-dark") && s.phone === "down" && !on(q, "wed-phone") && s.hour === null) s.phone = "lit";
      scene.shed(s);
      if (!c) return;
      if (c.quiet) {
        if (c.seen === c.clock) live(c, dt, 0);
        return void (c.seen = c.clock);
      }
      if (q.cut || !on(q, "wed-on")) return (c.peer = null), (c.plan = null), live(c, dt, 0), !q.cut && nature(q, c, dt);
      // In the bed, and not coming out of it.
      if (c.over) return (c.still = Math.max(c.still, 40)), live(c, dt, 0);
      if (!wander(q, c, dt)) nature(q, c, dt);
    },
    layers: () => [],
    actors(s, time, q) {
      scene.pulse(q, s);
      const c = q.loose;
      if (!c || !free2(q) || q.me.sit?.bed?.cat) return [];
      return [{ img: kittenFrame(c, q.reduced), x: Math.round(c.x), y: Math.round(c.y - (c.up || 0)) + PAWS, z: c.y + 0.3 + (c.over || 0), shade: c.over ? 0 : 12, shadeY: c.y }];
    },
    over(g, q) {
      const [ox, oy] = q.origin;
      const { state: s } = scene;
      if (s.zz) snores({ x: 466, y: 270, sit: true }, q).draw(g, ox, oy);
      if (s.food === 1 && !q.reduced) steam(g, 384 - ox, 216 - oy, q.time);
      // Face down, and still not off.
      if (s.leak > 0.02) {
        g.globalAlpha = Math.round(s.leak * 4) / 4;
        g.fillStyle = "#bfe0f4";
        for (const [x, y, w, h] of [[354, 240, 12, 1], [354, 246, 12, 1], [353, 241, 1, 5], [366, 241, 1, 5]]) g.fillRect(x - ox, y - oy, w, h);
        g.globalAlpha = 1;
      }
    },
    title(g, q) {
      const { state: s } = this;
      if (s.hour !== null && s.hour !== undefined) {
        const m = Math.floor((s.hour % 24) * 6) * 10;
        const text = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
        const c = card(text);
        return void g.drawImage(c, Math.round(q.w / 2 - c.width / 2), Math.round(q.h * 0.14));
      }
      if (!s.card) return;
      const age = q.time - s.card.at;
      const k = Math.min(1, age / 0.7) * Math.min(1, Math.max(0, (4.6 - age) / 0.7));
      const c = card(s.card.text);
      g.globalAlpha = Math.round(k * 5) / 5;
      g.drawImage(c, Math.round(q.w / 2 - c.width / 2), Math.round(q.h * 0.4));
      g.globalAlpha = 1;
    },
  };
  const out = [
    say(["It’s busy out there.", "Somebody’s carrying a cake box."]),
    say(["It’s gone quiet. I can still smell the charcoal.", "The stall’s lit. Somebody’s eating on their own, and they look all right."]),
  ];
  const wall = say(["“Cek lagi.” I did, this morning. It was right."]);
  const saves = say(["Paused. All four of them. There’s still light on at the mill.", "“Continue?” Not tonight."]);
  scenes.wednesday = scene;
}
const morsel = sprite(6, 4, (b) => b.r(1, 1, 4, 2, "#8f4e2c").r(1, 1, 2, 1, "#d08a4a"));
