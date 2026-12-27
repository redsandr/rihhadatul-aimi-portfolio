// What has to have happened first. One table, so the order of the story can be
// read in one place, and nobody can reach the last page from the middle.
import { claims } from "./content.js";

const total = claims.length;
// Starting something on the left needs everything on the right.
const FIRST = {
  "case-ciri": ["t1"],
  "ciri-met": ["t1"],
  "r1-on": ["t1"],
  "r2-on": ["t2"],
  "r6-on": ["t3", "sp3"],
  // Nor does she tell him everything in one sitting. Something else has to
  // happen between her herbs, her candles and her dance.
  "t3-on": ["r1"],
  "t4-on": ["r3"],
  "t5-on": ["r6"],
};
const WHY = {
  t1: ["t1", "Eat something warm with Theresa first"],
  t2: ["t2", "Theresa needs a hand at the mill first"],
  sp3: ["sp3", "One more supper at the satay stall first"],
  t3: ["t3", "Learn from Theresa which herbs heal first"],
  r1: ["r1", "Share a plate with Ciri first"],
  r3: ["r3", "Walk a bit of the road with Ciri first"],
  r5: ["r5", "Get Ciri her medicine first"],
  r6: ["r6", "See Ciri home first"],
};
// While Ciri is lying in the forest, nobody starts on anything else.
const hurt = (flags) => flags.has("r4") && !flags.has("r5");
export const held = (flag, flags) =>
  !flags.has(flag) &&
  ((/^t[3-7]-on$/.test(flag) && hurt(flags) && "r5") || FIRST[flag]?.find((f) => !flags.has(f)));
// Said before anything else, by whoever it is said to.
export const MUST = ["r4-met", "r4", "r5-iron", "r6-rider"];
// No small talk with these people right now: there's something in front of them.
export const urgent = (id, flags) =>
  (id === "ciri" && flags.has("r4-met") && !flags.has("r4")) ||
  (id === "theresa" && flags.has("r5-iron") && hurt(flags));
export const whyHeld = (flag, flags) => {
  const f = held(flag, flags);
  return f ? { quest: WHY[f][0], text: WHY[f][1] } : null;
};
// The night in five parts, so that nobody hands him twenty-four jobs at once.
// Someone who has already begun, in an older save as well, keeps going.
export const AFTER = {
  so: "t1", box: "t1", flat: "t1",
  gr: "case-ciri", name: "case-ciri", night: "case-seb",
  fran: "t2", xp: "t2", fs: "r1", pg: "w1", sg: "w1",
  ft: "t3", pl: "t3", dungeon: "r3", ph: "r3", rd: "r3", st: "r4", owl: "r5",
  cc: "r5", pt: "r3", tp: "r3",
};
const BEGUN = { fran: "in-ward", dungeon: "in-dungeon" };
const whose = (flag) => flag.match(/^(\w+)-on$/)?.[1] || flag.match(/^go-(\w+)$/)?.[1];
export const early = (flag, flags) => {
  const id = whose(flag);
  const need = AFTER[id];
  return Boolean(need) && ![need, flag, `go-${id}`, BEGUN[id]].some((f) => flags.has(f));
};
// A letter like this one can’t be posted by somebody who skipped the reasons.
const REASONS = [
  ["t5", "Stay until the end of Theresa’s evening"],
  ["t7", "Show Theresa the street she’s been hearing about"],
  ["r6", "See Ciri home"],
  ["sp5", "Sit down with everybody at the stall"],
  ["w2", "Sit with Sebastian until the phone rings"],
  ["cf", "Tell Theresa what’s in the pocket"],
];
export const unfinished = (p) => [
  ...(p.done.size < total ? [{ quest: "main", text: `Check the last ${total - p.done.size} of ${total} claims` }] : []),
  // Saves from before the evening off have already been to the café.
  ...REASONS.filter(([id]) => !p.flags.has(id) && !(/^(t7|sp5)$/.test(id) && p.flags.has("cf"))).map(([quest, text]) => ({ quest, text })),
];
export const canPost = (p) => unfinished(p).length === 0;
