import { open } from "./malam.js";

// What has to have happened first. One table, so the order of the story can be
// read in one place, and nobody can reach the last page from the middle.
// Starting something on the left needs everything on the right.
const FIRST = {
  "buku-on": ["t1"],
  "ciri-met": ["buku"],
  "t2-on": ["case-ciri"],
  "r2-on": ["sa"],
  // Nor does she tell him everything in one sitting. Something else has to
  // happen between her herbs, her candles and her dance.
  "t3-on": ["r1"],
  "t4-on": ["r3"],
  "t5-on": ["w2"],
};
// And after Ciri has gone every night has its own chapter.
const NIGHT = { "t6-on": 3, "sk-on": 4, "t7-on": 4, "t5-on": 6 };
const WHY = {
  t1: ["t1", "Eat something warm with Theresa first"],
  buku: ["buku", "See to the cook’s book first"],
  "case-ciri": ["ciri", "Close the three tears with Ciri first"],
  sa: ["r1", "Have supper with Ciri first"],
  r1: ["r1", "Share a plate with Ciri first"],
  r3: ["r3", "Walk a bit of the road with Ciri first"],
  r5: ["r5", "Get the nurse to Ciri first"],
  r6: ["r6", "See Ciri home first"],
  w2: ["w2", "Get through a night with Sebastian first"],
  sleep: ["eve", "Sleep on it first"],
};
// While Ciri is lying in the forest, nobody starts on anything else.
const hurt = (flags) => flags.has("r4") && !flags.has("r5");
export const held = (flag, flags) =>
  !flags.has(flag) &&
  ((/^t[3-7]-on$/.test(flag) && hurt(flags) && "r5") || FIRST[flag]?.find((f) => !flags.has(f)) ||
    (NIGHT[flag] && flags.has("r6") && !open(NIGHT[flag], flags) && "sleep"));
// Set in the copy of the save in which he only thinks how it would have gone.
export const THINKING = "only-thinking";
// Said before anything else, by whoever it is said to.
export const MUST = ["r4-met", "r4", "r5-nurse", "r5-iron", "r6-rider", "r6-told"];
// No small talk with these people right now: there's something in front of them.
export const urgent = (id, flags) =>
  (id === "ciri" && flags.has("r4-met") && !flags.has("r4")) ||
  (id === "ciri" && flags.has("r6-ask") && !flags.has("r6")) ||
  (id === "nurse" && flags.has("r5-nurse") && hurt(flags)) ||
  (id === "theresa" && flags.has("r5-iron") && hurt(flags));
export const whyHeld = (flag, flags) => {
  const f = held(flag, flags);
  return f ? { quest: WHY[f][0], text: WHY[f][1] } : null;
};
// Nobody hands him twenty-four jobs at once: three new ones at the most between
// two chapters, and whoever he has just got to know asks first. In the order of
// the story. Someone who has already begun, in an older save as well, keeps going.
export const AFTER = {
  box: "t1",
  so: "buku",
  gr: "sa",
  name: "r2", xp: "r2", fs: "r2",
  pg: "w1", sg: "w1",
  night: "t2",
  fran: "sp2",
  flat: "tins",
  gt: "r3", rd: "r3", st: "r3", pt: "r3", tp: "r3",
  ft: "t3", pl: "t3", dungeon: "t3",
  owl: "r5", cc: "r5",
  pk: "r6", ph: "kn",
};
const BEGUN = { fran: "in-ward", dungeon: "in-dungeon" };
const whose = (flag) => flag.match(/^(\w+)-on$/)?.[1] || flag.match(/^go-(\w+)$/)?.[1];
// Does this flag start something somebody is asking of him?
export const isOffer = (flag, flags) => (flag === "cups" || Boolean(whose(flag))) && !flags.has(flag);
export const early = (flag, flags) => {
  const id = whose(flag);
  const need = AFTER[id];
  return Boolean(need) && ![need, flag, `go-${id}`, BEGUN[id]].some((f) => flags.has(f));
};
// The letter has one condition, and it isn’t a list: he has told them. What lies
// before that is the story itself, and of that only the next thing is ever said.
const BEFORE = [
  ["r6", "See Ciri home"],
  ["t6", "Take Theresa to see the sea"],
  ["t7", "Bake something with Theresa"],
  ["w2", "Sit with Sebastian until the phone rings"],
  ["t5", "Stay until the end of Theresa’s evening"],
  ["fh", "Sit down by the sea with the ones who can’t sleep"],
  ["sp5", "Sit down with everybody at the stall"],
  ["cf", "Tell Theresa what’s in the pocket"],
  ["bl", "Tell them first. Before the box"],
];
export const canPost = (p) => p.flags.has("bl");
export const unfinished = (p) => {
  if (canPost(p)) return null;
  // Saves from before the evening off have already been to the café.
  const [quest, text] = BEFORE.find(([id]) => !p.flags.has(id) && !(p.flags.has("cf") && id !== "bl"));
  return { quest, text };
};
