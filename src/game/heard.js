// Four different things: whom he has seen, what he has been told, what he has
// said yes to, and what he'd like to be led to. Only the last one lights
// anything on the ground. What somebody wants is never written down before that
// person, or somebody else, has said it out loud.
// Nothing in here changes the story; it only says what the notes may show.
import { alone } from "./malam.js";
import { rushing } from "./pace.js";
import { cases, isDone, isOpen, questById, quests, starts } from "./quests.js";

// Which marks mean he has taken something on.
const begins = {};
for (const [flag, id] of Object.entries(starts)) (begins[id] ||= []).push(flag);
const notice = new Set(cases.map((q) => q.id));
const ALWAYS = new Set(["main", "pro", "fri"]);

export const taken = (q, p) =>
  ALWAYS.has(q.id) ||
  (begins[q.id] || []).some((f) => p.flags.has(f)) ||
  (!notice.has(q.id) && q.steps[0].done(p));

// What he knows of without anybody having asked him yet.
const KNOWS = {
  // He got up from her table in the middle of supper.
  t1: (p) => p.flags.has("pro"),
  warm: (p) => p.flags.has("pro"),
  buku: (p) => p.flags.has("t1"),
  // She has been standing by the notice board the whole time.
  ciri: (p) => p.flags.has("buku"),
  w1: (p) => p.flags.has("r2"),
  // One thing at a time: from the coffee on, everything leads out of town.
  sp2: (p) => p.flags.has("w1"),
  // From here on the nights come by themselves, and he knows where to go next:
  // everybody saw the chairs, she asked him, the guard is making a noise.
  eve: () => true,
  sp4: (p) => p.flags.has("kn"),
  sp5: (p) => p.flags.has("fh"),
  cf: (p) => p.flags.has("sp5"),
  bl: (p) => p.flags.has("cf"),
  receipts: (p) => p.receipts.size > 0,
  // His own promise, and his own motorbike.
  wk: () => true,
};
export const heard = (q, p) =>
  q.silent ? isDone(q, p) :
  taken(q, p) ||
  p.flags.has(`told-${q.id}`) ||
  Boolean(KNOWS[q.id]?.(p)) ||
  // The next thing on a road with nobody at the start of it but himself.
  Boolean(!notice.has(q.id) && !seen(q, p) && begun(q, p));
const begun = (q, p) => Boolean(q.needs && isDone(questById[q.needs], p));
// An errand somebody spoke about, whether he said yes or not.
export const told = (lines) => {
  const said = JSON.stringify(lines);
  return Object.entries(begins).filter(([, flags]) => flags.some((f) => said.includes(`"${f}"`))).map(([id]) => `told-${id}`);
};

// Everything in the notes that isn't finished yet.
export const noted = (p) => quests.filter((q) => !isDone(q, p) && isOpen(q, p) && heard(q, p));

// Who or what somebody has to come across before it gets a line of its own.
const meal = /^sp\d$/;
const seen = (q, p) => {
  if (meal.test(q.id)) return `table:${q.id}`;
  const at = q.steps[0].at;
  // Lost things have an owner, and that's who tells him.
  if (q.id === "umbrella") return "npc:nurse";
  const npc = (typeof at === "function" ? at(p, "street") : at)?.npc;
  return npc ? `npc:${npc}` : null;
};
// Somebody who's up, and hasn't been asked why. One line a person.
export function noticed(p) {
  const by = new Map();
  for (const q of quests) {
    const who = seen(q, p);
    if (!who || notice.has(q.id) || heard(q, p) || isDone(q, p) || !isOpen(q, p) || by.has(who)) continue;
    if (p.flags.has(`k-${q.id}`) || begun(q, p)) by.set(who, { q, who });
  }
  const busy = new Set(noted(p).map((q) => seen(q, p)));
  return [...by.values()].filter(({ who }) => !busy.has(who));
}
export const spots = (around, p) =>
  around.length
    ? quests.filter((q) => !notice.has(q.id) && isOpen(q, p) && !isDone(q, p) && !heard(q, p) && !p.flags.has(`k-${q.id}`) && around.includes(seen(q, p))).map((q) => `k-${q.id}`)
    : [];

// The thread everything hangs on, for an evening with nothing in the notes.
const THREAD = ["ciri", "w1", "sp2", "tins", "warm", "sp3", "eve", "sp4", "t6", "sk", "t7", "w2", "t5", "fh", "sp5", "cf", "bl"];
const STORY = new Set([...THREAD, "t1", "buku", "t3", "t4", "t5", "t6", "t7", "r1", "r2", "r3", "r4", "r5", "wt", "r6"]);
export function wander(p) {
  if (!p.flags.has("pro") || alone(p) || [...noted(p), ...noticed(p).map((n) => n.q)].some((q) => STORY.has(q.id))) return null;
  const id = THREAD.find((q) => isOpen(questById[q], p) && !isDone(questById[q], p));
  return id ? questById[id] : null;
}

// Somebody is hurt, or waiting with the stove on: for as long as that lasts the
// game says where to go, whatever else he was doing.
export const rush = (flags) => questById[rushing(flags)] || null;
// Whoever is waiting for him to come back with something.
export const awaited = (p) =>
  new Set(
    noted(p)
      .filter((q) => taken(q, p))
      .map((q) => q.steps.find((s) => !s.done(p))?.at)
      .map((at) => (typeof at === "function" ? at(p, "street") : at)?.npc)
      .filter(Boolean),
  );
// What an errand is called in his notes. Until it has begun, only what he could
// know about it.
const early = (q, p) => (q.before && !taken(q, p) ? q.before : null);
export const titleOf = (q, p) => early(q, p)?.title || q.titled?.(p) || q.title;
export const fromOf = (q, p) => (early(q, p) ? null : q.from);
// A step can read differently in the place it has led him to.
export const lineOf = (q, p, step, here) => early(q, p)?.step || step.there?.[here] || step.text;
export const briefOf = (q, p) => early(q, p)?.brief || (typeof q.brief === "function" ? q.brief(p) : q.brief);
