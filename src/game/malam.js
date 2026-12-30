// The eight nights after Ciri has gone home. Each of them has one thing in it,
// each of them ends with sleep, and the next one isn't there until he has slept.
// Which night it is follows from what has happened, so an older save lands where
// it belongs by itself, and somebody who has already begun may go on.
const every = (flags, ids) => ids.every((id) => flags.has(id));

// done: what has to have happened. begun: any of these, and he's in the middle.
const NIGHTS = [
  { n: 1, done: ["kn"], begun: ["r6"] },
  { n: 2, done: ["sp4"], begun: ["kn", "sp4-on"] },
  { n: 3, done: ["t6"], begun: ["t6-on"] },
  { n: 4, done: ["sk", "t7"], begun: ["sk-on", "sk", "t7-on", "t7"] },
  { n: 5, done: ["w2", "lo-gate"], begun: ["lo-on", "w2"] },
  { n: 6, done: ["t5"], begun: ["t5-on"] },
  { n: 7, done: ["fh"], begun: ["fh-on"] },
  { n: 8, done: ["sp5", "cf"], begun: ["sp5-on", "sp5"] },
];
export const wakes = (n) => `eve-${n}`;
// Somebody who has already sat down with her over two cups has had his nights,
// in whichever order they came.
const over = (flags) => flags.has("cf") || flags.has("posted");
// Nobody stood at the gate with a lamp in a save from before there was one.
const finished = (night, flags) => every(flags, night.done) || (night.n === 5 && flags.has("w2") && !flags.has("lo-on"));

const due = (flags) => (flags.has("r6") && !over(flags) && NIGHTS.find((q) => !finished(q, flags))) || null;
// 1 to 8, or 0 on every other evening.
export const nightOf = (flags) => due(flags)?.n || 0;
const reached = (night, flags) => flags.has(wakes(night.n)) || night.begun.some((id) => flags.has(id));
// He may start on what belongs to night n.
export const open = (n, flags) => {
  if (over(flags)) return true;
  const now = due(flags);
  return Boolean(now) && (now.n > n || (now.n === n && reached(now, flags)));
};
// Everything that belongs to tonight has happened, and he hasn't slept on it.
export const tired = (flags) => {
  const now = due(flags);
  return Boolean(now) && now.n > 1 && !reached(now, flags);
};
// The first one: nobody says anything, and nothing on the screen does either.
// It's over as soon as he has slept, and only then does somebody knock.
export const alone = ({ flags, vars }) => flags.has("r6") && !flags.has("kn") && !flags.has(wakes(2)) && !over(flags) && !Number(vars?.fri);
// The night after it, until he has been to the door.
export const knocked = ({ flags, vars }) => flags.has(wakes(2)) && !flags.has("kn") && !over(flags) && !Number(vars?.fri);
// The whole street without a lamp, from the first knock on the kentongan until
// the phone has stopped.
export const dark = (flags) => flags.has("lo-on") && !flags.has("w2");
// What there is to do tonight, by the name it has in his notes.
const CHAPTERS = { 1: ["kn"], 2: ["sp4"], 3: ["t6"], 4: ["sk", "t7"], 5: ["w2"], 6: ["t5"], 7: ["fh"], 8: ["sp5", "cf"] };
export const tonight = (flags) => {
  const n = nightOf(flags);
  if (!n) return null;
  return tired(flags) ? "eve" : CHAPTERS[n].find((id) => !flags.has(id)) || CHAPTERS[n].at(-1);
};
// A step that used to be another one. An older save may already have the flag
// that comes later; `real` is what does it for anybody who plays it now.
export const unless = (real, ...later) => Object.assign((p) => real(p) || later.some((id) => p.flags.has(id)), { real });
// How often he has carried it to the box and home again. Eleven before the
// lightning, and one for every “one more night” since.
const NUMBERS = ["Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
export const nights = (vars) => {
  const n = Number(vars?.nights) || 11;
  return NUMBERS[n - 11] || String(n);
};
