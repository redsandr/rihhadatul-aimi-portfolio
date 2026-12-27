// The hollow log by the watch post. It has a voice, and three words. Nothing on
// the screen shows them: he hears one, and he has to have it in his head. The
// words are in the spaces, so it doesn't matter how fast he says them.
import { isMet } from "../bonds.js";
import { doors } from "../pace.js";
import { calledOver } from "./homes.js";
import { HELD, free, pose } from "./selasa/gerak.js";
import { helps, nextDry } from "./washing.js";
import { dist, near, partOf, say } from "./way.js";

// The gaps between the strokes, against each other.
const WORDS = [
  { id: "safe", gaps: [1, 1, 1], beat: 0.62 },
  { id: "come", gaps: [2.4, 1], beat: 0.4 },
  { id: "rain", gaps: [1, 1, 2.6, 1], beat: 0.34 },
];
const PAUSE = 1.5;
const NEAR = 0.11;
const POST = { x: 292, y: 214 };
const known = (t) => t.vars.kentong?.n || 0;
const share = (gaps) => {
  const all = gaps.reduce((a, b) => a + b, 0);
  return gaps.map((g) => g / all);
};
export function wordOf(times) {
  const gaps = share(times.slice(1).map((v, i) => v - times[i]));
  return WORDS.find((w) => w.gaps.length === gaps.length && share(w.gaps).every((g, i) => Math.abs(g - gaps[i]) < NEAR)) || null;
}

// ------------------------------------------------------------------- one stroke
export function strikes(t, s) {
  s.rung = t.time;
  t.on.sound("kentong");
}
export function taps(t, s) {
  t.me.face = "up";
  strikes(t, s);
  (s.said ||= []).push(t.time);
}
// He has stopped: that was a word, or it wasn't.
export function listens(t, s) {
  const { said } = s;
  if (!said?.length || t.time - said[said.length - 1] < PAUSE || t.held) return;
  s.said = [];
  const word = wordOf(said);
  if (s.pupil) return void s.pupil(word, said.length);
  if (word && WORDS.indexOf(word) < known(t)) return void MEANS[word.id](t, s);
  if (teacher(t) && ready(t)) return void (s.lesson = true);
  if (s.heard) return;
  s.heard = true;
  t.think(known(t) ? "That wasn’t one of the three." : said.length > 1 ? "Two windows went dark, and then on again. Sorry." : "Hollow, and much louder than I meant it.");
}

// ------------------------------------------------------------- Pak Ramli's words
const teacher = (t) => !partOf(t) && isMet("guard", t.flags) && t.people().find((p) => p.id === "guard" && dist(p, POST) < 240);
const ready = (t) => known(t) < WORDS.length && (!known(t) || doors(t.vars) - t.vars.kentong.at >= 3);
const LESSON = [
  {
    open: [["surprised", "Who’s th— Sebas. What was that meant to say?"], [null, "Nothing. I only touched it."], ["calm", "It only has three words, and that wasn’t one of them. The first is “all safe”. Four, and none of them in a hurry."]],
    hint: "The same space between all four. Like walking.",
    right: [["happy", "All safe. That’s it. They sleep better down there when they’ve heard it."]],
  },
  {
    open: [["calm", "You’re here. Good. The second one means “come”. One, and then two close together."], ["shy", "I’ve never used it."], [null, "Never?"], ["calm", "There was never anything I couldn’t write down myself."]],
    hint: "One. Then wait. Then two, quickly.",
    right: [["warm", "Somebody will come. It says so in the rules, at any rate."]],
  },
  {
    open: [["calm", "The last one’s rain. Three, a breath, and two. It’s mostly for the washing."]],
    hint: "Three in a row. Breathe in. Two more.",
    right: [["warm", "Then you’ve got all of them. There used to be four of us who did."]],
  },
];
function* plays(t, s, p, word) {
  const up = { ...HELD, hand: [16, -50] };
  yield pose(p, up, 0.3);
  for (const g of [0, ...word.gaps]) {
    if (g) yield Math.max(0.05, g * word.beat - 0.12);
    yield pose(p, { ...up, hand: [22, -46] }, 0.05);
    strikes(t, s);
    yield pose(p, up, 0.07);
  }
  yield 0.5;
  free(p);
}
export function* lesson(t) {
  const s = t.scene.state;
  const n = known(t);
  const { open, hint, right } = LESSON[n];
  const was = t.people().find((q) => q.id === "guard");
  const from = { x: was.x, y: was.y };
  const p = t.actor("guard", was.x, was.y, { face: was.face, mute: true });
  let done = false;
  s.lesson = false;
  const left = () => dist(t.me, POST) > 170;
  yield t.goes(p, POST.x + 25, POST.y + 4, 78);
  p.face = "left";
  for (const [mood, text] of open) yield mood ? say(t, p, text, mood) : say(t, t.me, text);
  for (let tries = 0; !done && !left(); tries++) {
    p.face = "left";
    if (!t.me.moving && near(t, POST, 60)) t.me.face = "up";
    yield* plays(t, s, p, WORDS[n]);
    yield say(t, p, tries === 1 ? hint : tries ? ["Again. Listen first.", "Nearly. Once more."][tries % 2] : "Now you.", "calm");
    let got;
    s.said = [];
    s.pupil = (word) => (got = word || false);
    yield () => got !== undefined || left();
    s.pupil = null;
    done = got === WORDS[n];
  }
  if (done) {
    t.set("kentong", { n: n + 1, at: doors(t.vars) });
    t.set("visited", { ...t.vars.visited, guard: doors(t.vars) });
    yield 0.4;
    for (const [mood, text] of right) yield say(t, p, text, mood);
  } else yield say(t, p, "Another night, then. It isn’t going anywhere.", "calm");
  t.hand("guard", from.x, from.y);
}
export const lessonDue = (t) => Boolean(t.scene.state.lesson && teacher(t));

// ----------------------------------------------------------- what the words do
const SAFE = {
  guard: ["[happy] All safe! ... I’ll write down that it was you."],
  cook: ["[laughing] All safe here! The rice isn’t!"],
  barista: ["[calm] Heard."],
  nenek: ["[warm] Go to bed, guard! ... Oh. It’s you, nak."],
  student: ["[shy] Is it over? I didn’t know it had started."],
};
const COMES = {
  cook: ["[worried] What is it? Is it the coals?", "I wanted to see if anybody would come.", "[laughing] I ran! I left my lid off! ... Well. Here I am."],
  barista: ["[calm] I heard the wood.", "It’s nothing. I was trying it out.", "[calm] All right. I’ll stay a minute, since I’m up here."],
  guard: ["[scared] Who called? What’s happened?", "Nothing’s happened.", "[surprised] Nothing. ... It works, then. Nobody’s ever used it."],
  nenek: ["[calm] You called, nak.", "You didn’t have to come up all those stairs.", "[warm] Somebody has to come. Otherwise it’s only a noise."],
  student: ["[scared] Is there a fire? I’ve only got the one copy!", "There’s no fire.", "[shy] Oh. Good. ... I’ll sit down, then. I was stuck anyway."],
};
const here = (t) => t.people().filter((p) => SAFE[p.id] && isMet(p.id, t.flags)).sort((a, b) => dist(a, t.me) - dist(b, t.me));
const MEANS = {
  safe(t, s) {
    if (s.told) return;
    s.told = true;
    const p = here(t)[0];
    if (p) t.after(0.5, () => t.cry(p, SAFE[p.id]));
    else t.think("Nobody answered. That’s what it’s for, I suppose.");
  },
  // Whoever is nearest, and isn't up here already.
  come(t, s) {
    if (s.called || doors(t.vars) - (t.vars.kentong.called ?? -9) < 3) return t.think("Once is calling. Twice is a nuisance.");
    s.called = true;
    t.set("kentong", { ...t.vars.kentong, called: doors(t.vars) });
    const p = here(t)[0];
    s.comer = calledOver(t, Object.keys(COMES)) || (p && { id: p.id, x: p.x, y: p.y });
    if (!s.comer) t.think("I can hear the street. Nobody’s on the stairs.");
  },
  rain(t, s) {
    if (s.race) return void (s.crew = true);
    if (!s.fooled) t.think("It isn’t raining. Somebody’s shut a window anyway.");
    s.fooled = true;
  },
};
// Up the stairs, a bit out of breath, to a person who only wanted to know.
export function* arrives(t) {
  const { state: s } = t.scene;
  const { id, x, y } = s.comer;
  s.comer = null;
  yield 1.2;
  const p = t.actor(id, x, y, { mute: true });
  yield t.goes(p, POST.x + 30, POST.y + 8, id === "nenek" ? 62 : 104);
  yield () => near(t, p, 90);
  const [ask, mine, end] = COMES[id];
  const told = (line) => {
    const [, mood, text] = line.match(/^\[(\w+)\] (.*)$/s);
    return say(t, p, text, mood);
  };
  yield told(ask);
  yield say(t, t.me, mine);
  yield told(end);
  t.hand(id, p.x, p.y);
}
// Whoever is nearest comes out, and takes what he can't carry.
const OUT = { cook: "The washing! I’ve got this end!", barista: "I’ll take the shirts.", guard: "Laundry! On my way!", nenek: "Leave the sheet to me, nak.", student: "My SOCK!" };
export function* crew(t) {
  const { state: s } = t.scene;
  s.crew = false;
  const who = here(t)[0];
  if (!who) return void t.think("Nobody’s home to hear it. It’s only me.");
  const from = { x: who.x, y: who.y };
  const p = t.actor(who.id, who.x, who.y, { mute: true });
  yield say(t, p, OUT[p.id], p.id === "student" ? "scared" : "excited");
  for (let i = 0; i < 4 && s.race; i++) {
    const c = nextDry(s);
    if (!c) break;
    yield t.goes(p, c.x, 544, 104);
    helps(t, s, c);
    yield pose(p, { ...HELD, hand: [7, -46], back: [2, -44] }, 0.25);
    yield 0.2;
    free(p);
  }
  yield say(t, p, ["That’s my half.", "Go in, before you’re wetter than the shirts."][doors(t.vars) % 2], "warm");
  t.hand(p.id, from.x, from.y);
}
