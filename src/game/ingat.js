// The guests go home whether or not he ever got round to them. Afterwards the
// notebook lets him sit down and think how it would have gone: the last night
// before the letter, played for real, in a save of its own. The one the
// story is kept in is only read here, never written.
import { THINKING } from "./order.js";
import { cases, isDone, isOpen, questById } from "./quests.js";

export { THINKING };
// One line for each of them: never met, begun, and once it's all been thought through.
export const GUESTS = [
  {
    id: "guts", met: "guts-met", quests: ["box", "grave", "gf", "gs", "gl", "gm", "gu"],
    none: "The big one by the water. He went home before I’d asked him his name.",
    some: "He told me he was waiting for morning. I didn’t stay to hear the rest of it.",
    over: "He closed his eyes for one night. I sat next to him and kept quiet.",
  },
  {
    id: "tenma", met: "tenma-met", quests: ["name", "tk", "tn", "tp", "tz"],
    none: "The man in the long coat, who looked at the lamp as if it were ill. I never spoke to him.",
    some: "There was more he wanted to say. He was too polite to say so.",
    over: "I’m keeping his ginger for him. He knows what I’ve got in my pocket. So we’re even.",
  },
  {
    id: "fran", met: "fran-met", quests: ["fran", "ft", "name", "fr", "fp", "fg"],
    none: "The little girl who counted all the way home. I never found out what she was counting.",
    some: "She’d told me about the cat. There was more on her list than that.",
    over: "She got as far as the door, and I held it with my foot.",
  },
  {
    id: "cahara", met: "dun-met", quests: ["dungeon", "ch", "cc"],
    none: "The man with all the pockets. He saluted me, and I still don’t know why.",
    some: "Somebody was waiting for him at home. I never heard how that went.",
    over: "He took his coin back. It isn’t for deciding things any more. It’s only for looking at.",
  },
  {
    id: "andrew", with: "ashley", met: "flat-met", quests: ["flat", "fd", "pl", "pt", "fm", "wa"],
    none: "The two from 302. I only ever heard them through the wall.",
    some: "They’d got as far as the street. I never saw how they got on with it.",
    over: "I sat on the steps with her until six. He was four minutes late, and he’d run.",
  },
];

// Everything from the letter onwards. It hasn't happened yet, over there.
const SINCE = /^(posted|ways|ciri-back|fin|eaten|knock|cushion|sat-.*|sv-.*|bye-.*|fri-.*|bk-lent)$/;
const { fri, slept, ...none } = { fri: 0, slept: 0 };
export const before = (save) => {
  const { fri, slept, with: along, paused, ...vars } = save.vars || {};
  return { ...save, vars, track: null, flags: [...save.flags.filter((f) => !SINCE.test(f)), "cf", "bl", THINKING] };
};

const know = (save) => ({
  done: new Set(save.done), receipts: new Set(save.receipts), flags: new Set(save.flags), vars: save.vars || {},
});
const all = (g, p) => g.quests.every((id) => isDone(questById[id], p));
// What to go and do next for somebody.
export const nextFor = (g, p) => g.quests.map((id) => questById[id]).find((q) => !isDone(q, p) && isOpen(q, p));
// Having asked: the notice off the board, or the word of whoever it's about.
export const asked = (q) => (cases.includes(q) ? `go-${q.id}` : `told-${q.id}`);
export const guestOf = (id) => GUESTS.find((g) => g.id === id);

// Whoever still has something left, and how far it has been thought through.
export function unfinished(save, copy) {
  const real = know(save), thought = copy && know(copy);
  return GUESTS.filter((g) => !all(g, real)).map((g) => {
    const over = Boolean(thought) && all(g, thought);
    const some = [real, thought].some((p) => p?.flags.has(g.met));
    return { ...g, over, begun: some, text: over ? g.over : some ? g.some : g.none };
  });
}
