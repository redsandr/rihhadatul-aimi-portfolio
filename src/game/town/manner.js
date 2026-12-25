// Who moves how. Every movement in town belongs to somebody, and this is the
// only place that says to whom: nothing is handed out to “anybody” any more.
//   hi    how they greet          talk  what goes with their words
//   rest  what they do when nothing is happening (front view, on their own)
//   jobs  which of the shared pastimes in routines.js suit them
//   air   what they do about the weather with their hands
//   feel  what joy, fear, anger and sadness do to their hands (null: they go still)
// The people themselves are described in KARAKTER.md, and everything here follows
// from that; the list of movements is in ANIMASI.md.
import { pick } from "./gesture.js";

const HOT = "mop"; // a hand over the forehead, for whoever owns no fan
export const MANNER = {
  sebas: {
    hi: ["nod", "wave", "open"], talk: ["open", "neck", "think", "nod", "point", "chest"],
    rest: ["yawn", "stretch", "hair", "phone", "watch", "foot"], feel: ["open", "neck", null, null], jobs: [], air: {},
  },
  // ------------------------------------------------------------ the street
  cook: { hi: ["wave"], talk: ["belly", "offer", "open", "belly"], rest: ["brow"], feel: ["belly", "hurry", null, "droop"], jobs: [], air: { hot: "fan" } },
  barista: { hi: ["nod"], talk: ["open", "nod", "drum"], rest: ["drum", "cap"], feel: ["drum", "dust", null, "droop"], jobs: [], air: {} },
  courier: { hi: ["salute", "wave"], talk: ["count", "hurry", "point"], rest: ["foot", "watch"], feel: ["cheer", "hug", "stamp", "droop"], jobs: ["supper", "phone", "visit"], air: { fog: "torch", wind: "cover", cold: "blow", hot: HOT } },
  nurse: { hi: ["wave", "nod"], talk: ["chest", "count", "open"], rest: ["watch", "eyes", "yawn"], feel: ["breathe", "count", "chest", "chest"], jobs: ["sit", "visit", "supper", "phone", "read"], air: { wind: "cover", cold: "blow", hot: HOT } },
  guard: { hi: ["salute"], talk: ["point", "belt", "nod"], rest: ["cap", "belt"], feel: ["neck", "point", "belt", "cap"], jobs: ["sit", "read", "supper", "visit", "bush"], air: { fog: "torch", mud: "broom", wind: "cover", cold: "blow", hot: HOT } },
  fisher: { hi: ["nod"], talk: ["nod", "beard"], rest: ["beard"], feel: ["beard", null, null, "droop"], jobs: ["sit", "lean"], air: { wind: "cover" } },
  nenek: { hi: ["beckon"], talk: ["finger", "pat", "chest", "finger"], rest: ["knee", "back"], feel: ["giggle", "hug", "finger", "droop"], jobs: ["sit", "visit", "supper"], air: { hot: "fan", dust: "can", cold: "blow" } },
  driver: { hi: ["two", "wave"], talk: ["thumb", "open", "offer"], rest: ["stretch", "helmet"], feel: ["cheer", "helmet", "open", "droop"], jobs: ["sit", "phone", "supper", "visit", "bush"], air: { cold: "blow", mud: "broom", hot: HOT } },
  photographer: { hi: ["wave"], talk: ["frame", "open", "point"], rest: ["ear", "crouch"], feel: ["crouch", "frame", null, "droop"], jobs: ["sit", "lean", "visit", "supper", "phone"], air: { wind: "cover", cold: "blow", hot: HOT } },
  student: { hi: ["small"], talk: ["neck", "think", "open"], rest: ["eyes", "yawn", "hair"], feel: ["small", "hug", "sigh", "droop"], jobs: ["sit", "phone", "supper", "read"], air: { cold: "blow", hot: HOT } },
  archivist: { hi: ["bow"], talk: ["finger", "glasses", "open"], rest: ["glasses"], feel: ["glasses", "hug", "finger", "droop"], jobs: ["sit", "read"], air: { cold: "blow" } },
  keeper: { hi: ["nod", "raise"], talk: ["count", "belly", "nod"], rest: ["brow", "back"], feel: ["belly", "raise", "stamp", "droop"], jobs: ["sit", "lean"], air: { fog: "torch", wind: "cover", hot: HOT } },
  stars: { hi: ["up", "small"], talk: ["draw", "up", "chest"], rest: ["gaze", "ear"], feel: ["up", "hug", "draw", "gaze"], jobs: ["sit"], air: { dust: "can", cold: "blow" } },
  // ------------------------------------------------------------ the guests
  ciri: { hi: ["nod"], talk: ["hips", "thumb", "open"], rest: ["shoulder", "ear"], feel: ["belly", "shoulder", "hips", "droop"], jobs: ["sit"], air: {} },
  guts: { hi: ["nod"], talk: ["nod"], rest: ["iron", "shoulder"], feel: [null, null, "iron", "droop"], jobs: [], air: {} },
  theresa: { hi: ["beckon", "wave"], talk: ["hips", "dust", "open"], rest: ["brow", "dust"], feel: ["dust", "hurry", "point", "droop"], jobs: ["sit"], air: { cold: "blow", hot: HOT, wind: "cover" } },
  sebastian: { hi: ["nod"], talk: ["jaw", "point", "nod"], rest: ["collar", "jaw"], feel: ["breathe", "belt", null, "sigh"], jobs: ["sit", "lean"], air: { cold: "blow", hot: HOT } },
  tenma: { hi: ["bow"], talk: ["chest", "open", "nod"], rest: ["ear", "eyes"], feel: ["neck", "chest", "chest", "palm"], jobs: ["sit"], air: { cold: "blow" } },
  cahara: { hi: ["flourish"], talk: ["open", "thumb", "offer"], rest: ["pockets", "shoulder"], feel: ["open", "flourish", null, "droop"], jobs: [], air: {} },
  andrew: { hi: ["nod"], talk: ["sigh", "open", "neck"], rest: ["cross", "sigh"], feel: ["neck", "cross", "sigh", "droop"], jobs: ["sit", "lean", "supper"], air: { cold: "blow", hot: HOT } },
  ashley: { hi: ["wave"], talk: ["hips", "point", "twirl"], rest: ["twirl", "foot"], feel: ["cheer", "hug", "stamp", "droop"], jobs: ["sit", "bush", "supper"], air: { cold: "blow", hot: HOT } },
  fran: { hi: [], talk: [], rest: [], jobs: ["sit", "bush"], air: {} },
  // ------------------------------------------------------- the four investors
  fomo: { hi: ["wave"], talk: ["hurry", "point"], rest: ["foot"], feel: ["cheer", "hurry", "stamp", "droop"], jobs: [], air: { cold: "blow" } },
  loss: { hi: ["nod"], talk: ["sigh", "open"], rest: ["sigh"], feel: ["breathe", "sigh", "sigh", "droop"], jobs: [], air: { cold: "blow" } },
  calm: { hi: ["nod"], talk: ["chest", "nod"], rest: [], feel: ["breathe", "breathe", "breathe", "chest"], jobs: ["sit"], air: { cold: "blow" } },
  sure: { hi: ["nod"], talk: ["finger", "point"], rest: ["collar"], feel: ["finger", "collar", "point", "droop"], jobs: [], air: { cold: "blow" } },
  // ------------------------------------------------------------------ others
  dad: { hi: ["nod"], talk: ["nod", "chest"], rest: ["back"], feel: ["nod", null, null, "droop"], jobs: ["sit"], air: {} },
  rider: { hi: ["bow"], talk: ["chest", "nod"], rest: [], feel: ["bow", "chest", null, "droop"], jobs: [], air: {} },
  "way-puller": { hi: ["nod"], talk: ["back", "nod"], rest: ["brow", "back"], jobs: [], air: {} },
  "way-reader": { hi: ["nod"], talk: ["finger", "glasses"], rest: ["glasses"], jobs: [], air: {} },
  "way-waiter": { hi: ["small"], talk: ["chest", "open"], rest: ["watch"], jobs: [], air: {} },
  "way-singer": { hi: ["wave"], talk: ["chest", "open"], rest: ["ear"], jobs: [], air: {} },
};
// Somebody nobody has thought about yet nods, and that's all.
const PLAIN = { hi: ["nod"], talk: ["nod"], rest: [], jobs: ["sit"], air: {} };
export const mannerOf = (id) => MANNER[id] || PLAIN;
export const greets = (id) => pick(mannerOf(id).hi);
export const speaks = (id) => pick(mannerOf(id).talk);
export const rests = (id) => pick(mannerOf(id).rest);
// Joy, fear, anger, sadness: which of the four this is, if any.
const KIND = { happy: 0, laughing: 0, excited: 0, scared: 1, worried: 1, surprised: 1, angry: 2, sad: 3, tired: 3 };
// Undefined: this mood has nothing to do with their hands. Null: they go still.
export const moved = (id, mood) => mannerOf(id).feel?.[KIND[mood]];
// Is this shared pastime one of theirs?
export const suited = (id, job) => mannerOf(id).jobs.includes(job);

// What is always in their right hand, and so moves along with it.
export const OWN = {
  cook: "fan", guard: "lamp", fisher: "rod", nenek: "basket", keeper: "crook", stars: "chart", dad: "cane",
  student: "pages", fomo: "phone", loss: "slip", calm: "cup", sure: "folder",
};

// How they stand and walk, in pixels of the shoulders against the feet.
//   stand [lean, stoop]  shift [how far, every how many seconds] weight from leg to leg
//   fwd   how far they lean into a walk   roll  side to side, seen from the front
//   dip   up and down a step              pace  how fast they stroll
const EVEN = { stand: [0, 0], shift: [0, 9], fwd: 0, roll: 0, dip: 0, pace: 34 };
const BEAR = {
  sebas: { shift: [1, 11] },
  cook: { stand: [-1, 0], shift: [2, 6], fwd: -1, roll: 2, dip: 1, pace: 26 },
  barista: { stand: [0, -1], shift: [0, 20], pace: 30 },
  courier: { stand: [2, 0], shift: [2, 1.8], fwd: 5, dip: 2, pace: 64 },
  nurse: { stand: [0, 1], shift: [2, 4.5], fwd: 1, pace: 22 },
  guard: { stand: [-1, -1], shift: [0, 20], fwd: -1, dip: 1, pace: 30 },
  fisher: { stand: [0, 2], shift: [1, 14], fwd: 1, roll: 2, dip: 1, pace: 22 },
  nenek: { stand: [1, 2], shift: [1, 8], fwd: 2, roll: 2, pace: 16 },
  driver: { stand: [1, 0], shift: [3, 5], roll: 2, dip: 1, pace: 38 },
  photographer: { stand: [2, 0], shift: [3, 3.6], fwd: 2, pace: 34 },
  student: { stand: [0, 2], shift: [1, 5], fwd: 2, pace: 26 },
  archivist: { stand: [0, -1], shift: [0, 20], pace: 24 },
  keeper: { stand: [2, 0], shift: [2, 10], fwd: 1, roll: 1, dip: 2, pace: 40 },
  stars: { stand: [-1, -1], shift: [1, 7], fwd: -2, dip: 1, pace: 24 },
  ciri: { stand: [1, 0], shift: [2, 6], fwd: 1, roll: 1, pace: 44 },
  guts: { stand: [1, 1], shift: [0, 20], fwd: 2, roll: 1, dip: 2, pace: 28 },
  theresa: { stand: [0, 0], shift: [1, 7], roll: 1, dip: 1, pace: 38 },
  sebastian: { stand: [1, 2], shift: [1, 12], fwd: 2, pace: 36 },
  tenma: { stand: [2, 1], shift: [1, 5], fwd: 3, pace: 42 },
  cahara: { stand: [-2, 0], shift: [3, 4], fwd: -1, roll: 2, dip: 1, pace: 38 },
  andrew: { stand: [1, 2], shift: [1, 9], fwd: 1, pace: 28 },
  ashley: { stand: [-1, -1], shift: [3, 2], roll: 2, dip: 3, pace: 42 },
  fomo: { stand: [3, 1], shift: [2, 1.8], fwd: 4, dip: 1, pace: 50 },
  loss: { stand: [2, 3], shift: [1, 12], fwd: 3, pace: 20 },
  calm: { stand: [0, 0], shift: [0, 20], pace: 26 },
  sure: { stand: [-2, -1], shift: [1, 8], fwd: -2, dip: 1, pace: 40 },
  dad: { stand: [2, 2], shift: [1, 13], fwd: 2, roll: 1, pace: 18 },
  rider: { stand: [2, 2], shift: [0, 20], fwd: 3, pace: 22 },
  "way-puller": { stand: [3, 2], shift: [1, 6], fwd: 5, dip: 1, pace: 24 },
  "way-reader": { stand: [2, 2], shift: [0, 20], fwd: 2, pace: 20 },
  "way-waiter": { stand: [0, 0], shift: [2, 3], pace: 28 },
  "way-singer": { stand: [0, -1], shift: [2, 2.4], roll: 2, dip: 1, pace: 28 },
};
for (const id in BEAR) BEAR[id] = { ...EVEN, ...BEAR[id] };
export const bearing = (id) => BEAR[id] || EVEN;
