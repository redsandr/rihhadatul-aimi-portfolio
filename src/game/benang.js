// What goes on between the neighbours, whether or not Sebas is there. Each of
// these is a small story in three parts. It moves on with the doors he goes
// through, not with who trusts him. What he was near enough to see he has seen,
// and the rest somebody tells him, once. The plays are in town/benang.js.
//   who    the people in it      at     where it happens
//   from   how many doors into the night it can begin
//   when   what has to be true besides that
//   note   what he writes down   word   who tells him if he missed it, and how
import { doors } from "./pace.js";

export const THREADS = {
  tile: {
    who: ["courier", "guard"], at: "street", from: 3,
    parts: [
      {
        note: "The courier fell over the same tile as yesterday. The guard picked up the parcel.",
        word: ["nurse", "[tired] The courier’s been on the ground again. Same tile. The guard says it’s the third time."],
      },
      {
        note: "The guard painted a white line round the loose tile.",
        word: ["driver", "[curious] The guard painted a line round that loose tile. Down on one knee, in uniform."],
      },
      {
        note: "The courier stops running for one step now. Then he runs again.",
        word: ["nenek", "[warm] At the white line by the post, the courier slowed down. Just one step."],
      },
    ],
  },
  ride: {
    who: ["cook", "driver", "fisher"], at: "street", from: 5,
    parts: [
      {
        note: "The cook and the driver had a row. It was about a man who left in the middle of his order.",
        word: ["nenek", "[calm] The cook and the driver had words. Loud ones. Ten sticks went cold over it."],
      },
      {
        note: "They weren’t speaking. The fisherman had to stand in the middle and pass it on.",
        word: ["nurse", "[curious] They’re talking through the fisherman now, those two. He uses about one word in ten."],
      },
      {
        note: "The driver brought a sack of charcoal. He ate ten sticks, and nobody said sorry.",
        word: ["guard", "[calm] The driver’s eating at the stall again. There was a sack of charcoal involved. I didn’t ask."],
      },
    ],
  },
  tab: {
    who: ["barista", "student"], at: "warung", from: 6,
    parts: [
      {
        note: "The student fell asleep at his table. The barista put a glass of water by him and turned the radio down.",
        word: ["barista", "[calm] He slept for eleven minutes. The student. I’ve turned the radio down since then."],
      },
      {
        note: "The student washed glasses to pay for his coffee. Nobody had asked him to.",
        word: ["student", "[shy] I washed the glasses. All of them. He didn’t say anything, he just gave me a towel."],
      },
      {
        note: "The barista read a whole page of the thesis, standing up. He asked for the next one.",
        word: ["student", "[surprised] He read a page. Standing up. He asked if there’s another one."],
      },
    ],
  },
  bench: {
    who: ["nenek", "fisher"], at: "street", from: 8,
    parts: [
      {
        note: "Nenek’s bench wobbles. She put a folded newspaper under it.",
        word: ["cook", "[happy] Nenek’s bench is rocking again! I offered her a stool. She looked at the stool."],
      },
      {
        note: "The fisherman tied up the leg of the bench. She looked at the sea until he’d finished.",
        word: ["cook", "[curious] The fisherman was under that bench with a rope. On his knees! And she looked the other way."],
      },
      {
        note: "He sat down at the other end of the bench. It doesn’t wobble with two.",
        word: ["guard", "[warm] They were both on the bench. At opposite ends. For quite some time."],
      },
    ],
  },
  goat: {
    who: ["keeper", "stars"], at: "hill", from: 10,
    parts: [
      {
        note: "One of the goats ate a corner of the star chart.",
        word: ["keeper", "[worried] Eleven’s eaten a map. Not my map. The one from the hill."],
      },
      {
        note: "The goat lady carried a blanket all the way up the hill, for the one with the stars.",
        word: ["keeper", "[calm] It’s cold up there, and she never brings anything. I’ve left her a blanket."],
      },
      {
        note: "There’s a star called Eleven. It’s on the chart, next to the bite.",
        word: ["stars", "[happy] I’ve put a goat in the sky. Officially. It’s next to the bite."],
      },
    ],
  },
  sit: {
    who: ["nurse", "guard"], at: "street", from: 11,
    parts: [
      {
        note: "The nurse told the guard to sit. He said a guard doesn’t.",
        word: ["driver", "[happy] The nurse told the guard to sit down! He said there’s no form for that."],
      },
      {
        note: "She wrote it down for him. Five minutes, every hour. He signed for it.",
        word: ["photographer", "[happy] The guard’s got a stool! He says it’s an order. He showed me the signature."],
      },
      {
        note: "She was asleep on her feet. He gave her the stool, and stood guard.",
        word: ["driver", "[warm] The nurse was on the guard’s stool, fast asleep. He was standing next to her with his torch off."],
      },
    ],
  },
  thumb: {
    who: ["photographer", "nenek"], at: "street", from: 13,
    parts: [
      {
        note: "Nenek didn’t want her face in a picture. She let her photograph the hands.",
        word: ["fisher", "[calm] The one with the camera. She took a picture of Nenek’s hands."],
      },
      {
        note: "Nenek looked at the picture for a long time. She said they’re her mother’s hands.",
        word: ["cook", "[curious] Nenek’s been showing me a photograph of her own hands. Twice!"],
      },
      {
        note: "Nenek took a picture of the photographer. Her thumb’s in it. It’s in the window.",
        word: ["driver", "[laughing] Have you seen the photo window? There’s a thumb in it!"],
      },
    ],
  },
  late: {
    who: ["rider", "archivist"], at: "archive", from: 0, when: (flags) => flags.has("pk"),
    parts: [
      {
        note: "The postman brought the archive a letter. It was forty years late.",
        word: ["archivist", "[surprised] The archive has had a letter. It’s from before there was an archivist."],
      },
      {
        note: "There’s an empty drawer. It’s for letters that haven’t got a door any more.",
        word: ["archivist", "[calm] The postman uses the bottom drawer now. For the ones without a door."],
      },
      {
        note: "Somebody came for one of the letters in the drawer. They wrote “delivered”.",
        word: ["archivist", "[warm] One of them went out today. From the drawer. We wrote “delivered”. He let me hold the stamp."],
      },
    ],
  },
};
// How many doors lie between two parts, and how long one waits for him to be
// there before it happens without him.
export const GAP = 4;
export const PATIENCE = 9;

const NEW = { n: 0, at: null, saw: [], owe: null };
export const thread = (vars, key) => ({ ...NEW, ...vars?.benang?.[key] });
export const parts = (vars, key) => thread(vars, key).n;
// Is there another part, and for how many doors has it been waiting?
export function ripe(key, flags, vars) {
  const q = THREADS[key];
  const s = thread(vars, key);
  if (s.n >= q.parts.length || (q.when && !q.when(flags))) return -1;
  return doors(vars) - (s.at === null ? q.from : s.at + GAP);
}
// These two get on, and they found that out by themselves.
// (The courier has time for the cook now that he stops for a tile.)
export const DONE = {
  cups: ["tab", 3], water: ["ride", 3], round: ["sit", 3], album: ["thumb", 3], goats: ["goat", 3], post: ["late", 3],
  break: ["tile", 3], sea: ["bench", 3],
};
export const close = (key, vars) => Boolean(DONE[key]) && parts(vars, DONE[key][0]) >= DONE[key][1];
// What he knows about somebody and the others, for that person's page.
export const titles = {
  tile: "The loose tile", ride: "Ten sticks", tab: "The coffee tab",
  bench: "The bench by the sea", goat: "The star chart", sit: "Five minutes",
  thumb: "A photograph", late: "The letter",
};

// n belongs to the town. saw is what Sebas knows, including old saves with no source.
export function learn(vars, key, n, source) {
  const s = thread(vars, key);
  if (!THREADS[key]?.parts[n] || !Number.isInteger(n) || n >= s.n || s.saw.includes(n)) return vars.benang;
  return {
    ...vars.benang,
    [key]: {
      ...s, saw: [...s.saw, n].sort((a, b) => a - b),
      sources: { ...s.sources, [n]: source },
      owe: s.owe === n ? null : s.owe,
    },
  };
}

export function daybook(vars) {
  return Object.entries(THREADS).flatMap(([key, story]) => {
    const s = thread(vars, key);
    const pages = story.parts.slice(0, s.n).map(({ note }, n) => ({
      key, n, note, known: s.saw.includes(n),
    }));
    return pages.length ? [{ key, title: titles[key], pages, unread: pages.filter(p => !p.known).length }] : [];
  });
}

export const between = (id, { vars }) =>
  Object.entries(THREADS)
    .filter(([, q]) => q.who.includes(id))
    .flatMap(([key, q]) => thread(vars, key).saw.map((n) => ({ key, n, source: thread(vars, key).sources?.[n], text: q.parts[n].note })));
