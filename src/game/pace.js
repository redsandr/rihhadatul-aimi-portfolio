// How far the night has come, counted in things that really happened. People
// don't become friends inside one conversation: something has to go by first.
export const BEATS = ["t1", "buku", "case-ciri", "r1", "sa", "r2", "w1", "case-seb", "t2", "sp2", "tins", "r3", "t3", "r4", "r5", "t4", "wt", "r6", "kn", "sp4", "t6", "sk", "t7", "w2", "t5", "fh", "sp5", "cf", "bl"];
export const beat = (flags) => BEATS.filter((f) => flags.has(f)).length;
// The same thing in six parts, for whatever used to wait until so many of the
// claims in his CV were checked. Either way of spending the night counts.
export const late = (n) => (k) => Math.max(k.done.size, Math.floor(beat(k.flags) / 4)) >= n;
// Doors he has gone through since the prologue. Standing about doesn’t count, and
// neither does somebody else’s story.
export const doors = (vars) => Number(vars?.paw?.doors) || 0;
export const ago = (vars, key, id) => (vars?.[key]?.[id] === undefined ? Infinity : doors(vars) - vars[key][id]);
// Neighbours who only ask that he goes away and comes back another time. The
// rest of the street still goes by the main story, until their turn comes.
//   evening  before the two of them spend one together
//   gift     before the one right thing can be found (0: he said “not tomorrow”)
export const OWN = { cook: { evening: 5, gift: 5 }, nurse: { evening: 4, gift: 0 } };
// Has enough of the night passed since the last thing between the two of them?
// A save from before anybody kept count has waited long enough.
export const rested = (id, { flags, vars }, what) => {
  if (OWN[id]) return flags.has("posted") || ago(vars, "went", id) >= OWN[id][what];
  const n = WAIT[what];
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
// The same, for whoever only wants to see him again some other time.
const AGAIN = "That was enough for one visit. I’ll look in again next time I’m passing.";
export const settle = (id) => (OWN[id] ? AGAIN : null) || SETTLE[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % SETTLE.length];
// The errand that can’t wait, if he’s on one.
const RUSH = [
  ["r4", "r4-met", "r4"],
  ["r5", "r4", "r5"],
  ["wt", "wt-1", "wt-up"],
  ["r6", "r6-on", "r6-home"],
  ["r6", "r6-ask", "r6"],
  ["w2", "lo-on", "w2"],
];
export const rushing = (flags) => {
  if (flags.has("posted")) return null;
  const now = RUSH.find(([id, from, to]) => flags.has(from) && !flags.has(to) && !flags.has(id) && !(id === "wt" && flags.has("r6-on")));
  return now ? now[0] : null;
};
