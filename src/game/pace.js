// How far the night has come, counted in things that really happened. People
// don't become friends inside one conversation: something has to go by first.
export const BEATS = ["t1", "case-seb", "case-ciri", "r1", "sa", "t2", "w1", "sp1", "r2", "r3", "t3", "r4", "sp2", "r5", "t4", "wt", "sp3", "r6", "kn", "t5", "sp4", "t6", "sk", "t7", "sp5", "w2", "cf"];
export const beat = (flags) => BEATS.filter((f) => flags.has(f)).length;
// Has enough of the night passed since the last thing between the two of them?
// A save from before anybody kept count has waited long enough.
export const rested = (id, { flags, vars }, n) => {
  const at = vars?.since?.[id];
  return at === undefined || flags.has("posted") || beat(flags) >= at + n;
};
// Met, then helped, then an evening together, then the one right thing.
export const WAIT = { evening: 3, gift: 4 };
const SETTLE = [
  "That’s enough for one visit. I’ll come back when some more of the night’s gone by.",
  "We said a lot. I’d like to let it sit. There’s other things to do.",
  "I don’t want to be the man who’s always here. I’ll look in again later tonight.",
  "Something’s started there. If I poke it, it’ll stop. Later.",
];
export const settle = (id) => SETTLE[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % SETTLE.length];
