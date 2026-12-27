// Lyusha, and whether he has time for her. She was never in doubt about him:
// what grows here is him, after eleven nights at one desk. It only ever grows.
// It has no score anywhere in the game. What the player sees is what she does.
//
// vars.paw = { doors, n, ate, play, pet, storm, at: {what: doors}, calm, gift, tab }
// Time is counted in doors he has gone through, so that waiting next to the
// bowl is no use, and an evening out is.
const paw = (vars) => vars?.paw || {};
const EVERY = { ate: 7, play: 5, pet: 3, storm: 1 };
const WORTH = { ate: 2, play: 2, pet: 1, storm: 2 };
// How much of it, and of what. One long evening of only petting isn't enough.
export const NEEDS = [{ n: 3 }, { n: 10, ate: 2, play: 1 }, { n: 20, ate: 3, play: 3 }];
const GIFT = 6;
export const POCKET = 2;
export const TAB = 3;

export const due = (vars, what) => {
  const { at, doors = 0 } = paw(vars);
  return at?.[what] === undefined || doors - at[what] >= EVERY[what];
};
export const bond = (vars) => {
  const p = paw(vars);
  const k = NEEDS.findIndex((need) => Object.entries(need).some(([id, n]) => (p[id] || 0) < n));
  return k < 0 ? NEEDS.length : k;
};
// Something they did together. Too soon after the last time, it's still nice.
export function cared(vars, what) {
  const p = paw(vars);
  if (!due(vars, what)) return p;
  return { ...p, n: (p.n || 0) + WORTH[what], [what]: (p[what] || 0) + 1, at: { ...p.at, [what]: p.doors || 0 } };
}
export const passed = (vars) => ({ ...paw(vars), doors: (paw(vars).doors || 0) + 1 });
// Empty pockets, and long enough since the last one.
export const fetches = (vars) => bond(vars) >= 1 && (paw(vars).doors || 0) - (paw(vars).gift ?? -GIFT) >= GIFT;
export const pockets = (vars) => Number(vars?.whiskas) || 0;
export const tab = (vars) => paw(vars).tab || 0;

export const STAGES = [
  {
    name: "shares my flat",
    note: "Eleven nights at one desk, and she’s walked round it every time without a word. She’s been very decent about it.",
  },
  {
    name: "follows my feet",
    note: "She waits for me at doors now. I’ve started holding them open longer.",
    good: "When I’ve nothing to eat on me, she brings something. It’s always still warm. I don’t ask.",
  },
  {
    name: "watches my back",
    note: "She sits so that she can see me and the way in. Both. I’ve checked the angles.",
    good: "She hears what’s behind me before I do. And after ten minutes with her my hands don’t shake: the first blow that lands doesn’t count.",
  },
  {
    name: "picked me",
    note: "Thunder, last time. She didn’t go behind my legs. She went in front of them.",
    good: "If I go down out there, she’s loud about it. Once. Everything in the wood turns round to look.",
  },
];
// What would be a good idea now. A place to go only when there is one.
const HOME = { scene: "home", x: 296, y: 316 };
const SHELF = { scene: "warung", x: 134, y: 172 };
export function wants({ vars, flags }) {
  const home = vars.cat === "home" || (flags.has("cat-home") && !flags.has("wk"));
  if (due(vars, "ate"))
    return pockets(vars) ? { text: "She’s hungry, and there’s Whiskas in my coat. The red bowl’s hers.", at: HOME } : { text: "She’s hungry. There’s Whiskas on the counter at the warung.", at: SHELF };
  if (due(vars, "play")) return { text: "The string’s been in my pocket for a while. She knows which pocket.", at: home ? HOME : null };
  if (due(vars, "pet")) return { text: "She wouldn’t say no to a hand.", at: home ? HOME : null };
  return { text: "Fed, played out, and warm. She’d like to be left alone now, near me." };
}
