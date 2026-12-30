// What there is to do tonight, in order. A step is finished when `done` says
// so; `at` tells the town where to lead the player.
import { open, tonight } from "./malam.js";
import { millQuests } from "./arcs.js";
import { SHOTS } from "./town/rooms.js";
import { RECEIPTS } from "./town/scenes.js";
import { GOOD_HERBS, TEARS, TRAPS } from "./town/worlds.js";
import { chapters, last } from "./after.js";
import { THINKING, canPost, early, held, unfinished, whyHeld } from "./order.js";
import { opening } from "./prologue.js";
import { favours, journey, seat } from "./roads.js";

const f = (id) => (p) => p.flags.has(id);
const claim = (id, text) => ({
  text,
  at: { stop: id },
  done: (p) => p.done.has(id),
});
export const CUPS = ["guard", "nurse", "fisher"];

// The evening is over, and he has said what he had to say.
const ready = (p) => canPost(p) && !p.flags.has("posted");
export const main = {
  id: "main",
  kind: "main",
  title: "The night shift",
  // Whoever came for the six claims gets the six claims. In the story it is
  // only the work that is always there, a piece at a time.
  brief: (p) =>
    p.flags.has("cv-on")
      ? "My CV makes six claims. Check them one by one, in whatever order you like."
      : p.flags.has("posted")
        ? p.done.size < 6
          ? "The letter’s gone, and the CV that was in it says six things about me. I’d like to hear somebody check the rest."
          : "Six things about me, and every one of them checked by somebody who isn’t me."
        : p.done.size < 6 && !ready(p)
        ? "The work that’s always there. None of it’s urgent. I only ever mean to look at one."
        : "There’s nothing in front of it any more. There’s only the letter.",
  open: (p) => !p.flags.has(THINKING) && (p.done.size > 0 || ["cv-on", "case-ciri", "posted"].some((id) => p.flags.has(id))),
  steps: [
    claim("ledger", "Go to my place and balance the books"),
    claim("fskill", "Judge the corrections at the fskill bench"),
    claim("gallery", "Open the 3D file on my other desk"),
    claim("rag", "Read the filing in the archive"),
    claim("cognifi", "Listen to the investors in the warung kopi"),
    claim("sate", "Help the satay cook put his menu online"),
    {
      text: "Post the letter in the red mailbox",
      // Once he has told them, nobody leads him there. He knows where it is.
      at: (p) => (canPost(p) ? { say: "It’s across the road from my door. I know where it is. ... When I’m ready." } : { stop: "mail" }),
      done: f("posted"),
    },
  ],
};

// Not a job. Something he has heard, and could ask about if he wanted to.
export const lead = {
  id: "warm",
  title: "The red mailbox",
  brief: (p) =>
    p.flags.has("pro-fisher")
      ? "The old fisherman says somebody stands at the mailbox."
      : "The red mailbox was warm. I don’t know who’d been there.",
  open: f("w1"),
  steps: [
    {
      text: "Ask the old fisherman about it",
      at: { scene: "street", npc: "fisher" },
      done: (p) => ["warm-asked", "sk-on", "w2"].some((id) => p.flags.has(id)),
    },
  ],
};

export const cases = [
  {
    id: "stall",
    title: "The locked stall",
    from: "The school janitor",
    scare: 1,
    brief:
      "Fourth stall, boys’ bathroom. Locked since Thursday. Somebody inside knocks back. I’m not paid enough to knock again.",
    steps: [
      {
        text: "Step into the Bathroom picture in the gallery",
        at: { scene: "bathroom" },
        done: f("saw-bathroom"),
      },
      {
        text: "Find what was left in the last stall",
        at: { scene: "bathroom", x: 418, y: 142 },
        done: f("phone"),
      },
      {
        text: "Hold up the phone and photograph four things",
        at: (p) => {
          const next = SHOTS.find((s) => !p.flags.has(`shot-${s.id}`));
          return next && { scene: "bathroom", x: next.x, y: next.y };
        },
        count: (p) => [
          SHOTS.filter((s) => p.flags.has(`shot-${s.id}`)).length,
          4,
        ],
        done: (p) => SHOTS.every((s) => p.flags.has(`shot-${s.id}`)),
      },
      {
        text: "Look inside the locked stall",
        at: { scene: "bathroom", x: 376, y: 142 },
        done: f("case-stall"),
      },
    ],
  },
  {
    id: "inside",
    title: "Inside home",
    from: "No name. My handwriting",
    scare: 3,
    needs: "stall",
    brief:
      "There’s a hole in that stall where my hallway should be. The house behind it is mine, except it isn’t. It moves when you look away.",
    steps: [
      {
        text: "Climb through the open stall",
        at: { scene: "bathroom", x: 376, y: 142 },
        done: f("in-inside"),
      },
      {
        text: "Find four pages. Keep looking at it",
        at: { hint: "inside" },
        done: f("case-inside"),
      },
    ],
  },
  {
    id: "night",
    title: "Midnight to six",
    from: "The night guard",
    scare: 2,
    brief:
      "Cover my shift in the gallery. Watch the cameras, mind the doors, don’t waste the battery. The small ones walk first.",
    steps: [
      {
        text: "Sit down at the guard’s desk in the gallery",
        at: { scene: "gallery", x: 1090, y: 226 },
        done: f("in-night"),
      },
      {
        text: "Last until six in the morning",
        at: { scene: "gallery", x: 1090, y: 226 },
        done: f("case-night"),
      },
    ],
  },
  {
    id: "box",
    title: "The parcel nobody ordered",
    from: "The courier",
    scare: 1,
    brief:
      "Last parcel of the night. No name, no address, and it’s warm. Take it off my hands. Please.",
    steps: [
      {
        text: "Take the parcel from the courier",
        at: { npc: "courier", scene: "street" },
        done: f("parcel"),
      },
      { text: "Open the box", at: { open: "box" }, done: f("case-box") },
    ],
  },
  {
    id: "grave",
    title: "Digital grave",
    from: "Contract, nailed on twice",
    scare: 3,
    needs: "box",
    brief:
      "Something tall walks the field behind the box. It takes totals. Track it, then settle the account.",
    steps: [
      {
        text: "Go through the open box",
        at: { open: "box" },
        done: f("in-grave"),
      },
      {
        text: "Follow the tracks and settle it",
        at: { hint: "grave" },
        done: f("case-grave"),
      },
    ],
  },
  {
    id: "name",
    title: "The man without a name",
    from: "The archivist",
    scare: 2,
    brief:
      "Somebody signed our visitors’ book eleven nights in a row. Four witnesses, four descriptions. I need to know who was never there.",
    steps: [
      {
        text: "Open the visitors’ book in the archive",
        at: { scene: "archive", x: 190, y: 220 },
        done: f("in-name"),
      },
      {
        text: "Work out who is lying",
        at: { scene: "archive", x: 190, y: 220 },
        done: f("case-name"),
      },
    ],
  },
  {
    id: "flat",
    title: "Flat 302",
    from: "Nenek, third floor",
    scare: 2,
    brief: (p) =>
      p.flags.has("tape-off")
        ? "They came down for supper, the two from 302, and then they went back up to the dark. The power’s still out. I can hear them laughing."
        : "The brother and sister in 302 were taped in nine days ago. I bring food. Lately they say they’re not hungry. I can hear them laughing.",
    steps: [
      {
        text: "Go up to flat 302, at the end of the street",
        at: { scene: "flat" },
        done: f("in-flat"),
      },
      {
        text: "Talk to Andrew and Ashley",
        at: { scene: "flat", npc: "ashley" },
        done: f("flat-met"),
      },
      {
        text: "Find a fuse, salt and a tin opener",
        at: (p) =>
          [
            ["fuse", 404, 264],
            ["salt", 148, 264],
            ["opener", 66, 246],
          ]
            .filter(([id]) => !p.flags.has(`flat-${id}`))
            .map(([, x, y]) => ({ scene: "flat", x, y }))[0],
        count: (p) => [
          ["fuse", "salt", "opener"].filter((id) => p.flags.has(`flat-${id}`))
            .length,
          3,
        ],
        done: (p) =>
          ["fuse", "salt", "opener"].every((id) => p.flags.has(`flat-${id}`)),
      },
      {
        text: "Bring everything to Ashley",
        at: { scene: "flat", npc: "ashley" },
        done: f("case-flat"),
      },
    ],
  },
];

export const errands = [
  {
    id: "receipts",
    title: "Eleven receipts",
    from: "My coat pocket has a hole",
    brief:
      "Each receipt is a job, a degree or a project. I dropped them all over town.",
    steps: [
      {
        text: "Pick up my receipts",
        at: (p, here) => {
          const left = Object.entries(RECEIPTS).filter(
            ([id]) => !p.receipts.has(id),
          );
          const [, spot] = left.find(([, r]) => r[0] === here) || left[0] || [];
          return spot && { scene: spot[0], x: spot[1], y: spot[2] };
        },
        count: (p) => [p.receipts.size, 11],
        done: (p) => p.receipts.size === 11,
      },
    ],
  },
  {
    id: "cups",
    title: "Three cups, still hot",
    from: "The coffee man",
    brief:
      "Three regulars can’t leave their posts. The motorbike outside my place is quickest.",
    steps: [
      {
        text: "Pick up three coffees from the coffee man",
        at: { scene: "warung", npc: "barista" },
        done: f("cups"),
      },
      {
        text: "Deliver them to the guard, the nurse and the fisherman",
        at: (p) => {
          const next = CUPS.find((id) => !p.flags.has(`cup-${id}`));
          return next && { scene: "street", npc: next };
        },
        count: (p) => [CUPS.filter((id) => p.flags.has(`cup-${id}`)).length, 3],
        done: (p) => CUPS.every((id) => p.flags.has(`cup-${id}`)),
      },
    ],
  },
  {
    id: "umbrella",
    title: "Lost since March",
    from: "The nurse",
    brief: "A grey umbrella. Somebody in this town has been calling it theirs.",
    steps: [
      {
        text: "Find the umbrella",
        at: { scene: "warung", x: 440, y: 150 },
        done: f("umbrella"),
      },
      {
        text: "Bring it back to the nurse",
        at: { scene: "street", npc: "nurse" },
        done: f("umbrella-back"),
      },
    ],
  },
];
// ----------------------------------------------- people from the console
const all = (ids) => (p) => ids.every((id) => p.flags.has(id));
const some = (ids) => (p) => [
  ids.filter((id) => p.flags.has(id)).length,
  ids.length,
];
const her = { scene: "mill", npc: "theresa" };
const sacks = ["t2-1", "t2-2", "t2-3"];
const candles = ["t4-1", "t4-2", "t4-3"];
const lamps = ["t5-1", "t5-2", "t5-3"];
const next = (ids, spots) => (p) => {
  const i = ids.findIndex((id) => !p.flags.has(id));
  return i < 0 ? null : { scene: "mill", x: spots[i][0], y: spots[i][1] };
};
const tears = TEARS.map((_, i) => `tear-${i}`);
const traps = TRAPS.map((_, i) => `trap-${i}`);
const spots = (ids, list) => (p) => {
  const i = ids.findIndex((id) => !p.flags.has(id));
  return i < 0 ? null : { scene: list[i][0], x: list[i][1], y: list[i][2] };
};
export const theresa = [
  {
    id: "t1",
    title: "Have you eaten?",
    from: "Theresa, 1 of 5",
    brief:
      "I got up from her table in the middle of supper. Theresa runs the mill, in a game I go back to when it gets loud, and she notices when I don’t eat.",
    steps: [
      {
        text: "Get something warm from the satay cook, for two",
        at: { scene: "street", npc: "cook" },
        done: (p) => p.flags.has("t1-sate") || p.flags.has("t1"),
      },
      {
        text: "Take it to Theresa, through the console at my place",
        at: her,
        done: (p) => p.flags.has("t1-on") || p.flags.has("t1"),
      },
      {
        text: "Sit down and eat with her",
        at: { scene: "mill", x: 494, y: 294 },
        done: (p) => p.flags.has("t1-sit") || p.flags.has("t1"),
      },
      { text: "Talk over supper", at: her, done: f("t1") },
    ],
  },
  {
    id: "t2",
    title: "Three sacks",
    from: "Theresa, 2 of 5",
    needs: "t1",
    brief:
      "She carries the grain herself when nobody’s here. Tonight I’m here.",
    steps: [
      { text: "Talk to Theresa", at: her, done: f("t2-on") },
      {
        text: "Carry the sacks from the cart to the millstone",
        at: { scene: "mill", x: 76, y: 252 },
        count: some(sacks),
        done: all(sacks),
      },
      {
        text: "Open the sluice and start the wheel",
        at: { scene: "mill", x: 452, y: 238 },
        done: f("t2"),
      },
    ],
  },
  {
    id: "t3",
    title: "Something for your head",
    from: "Theresa, 3 of 5",
    needs: "t1",
    brief:
      "White petals with a yellow button. Toothed leaves on a square stem. Crinkled leaves that smell of lemon. No berries.",
    steps: [
      { text: "Talk to Theresa", at: her, done: f("t3-on") },
      {
        text: "Pick the three right herbs. Remember what she said",
        at: { scene: "mill", x: 386, y: 352 },
        count: some(GOOD_HERBS),
        done: all(GOOD_HERBS),
      },
      { text: "Bring her the herbs", at: her, done: f("t3") },
    ],
  },
  {
    id: "t4",
    title: "Three candles",
    from: "Theresa, 4 of 5",
    needs: "t3",
    brief: "Three crosses by the fence. She says their names at night.",
    steps: [
      { text: "Talk to Theresa", at: her, done: f("t4-on") },
      {
        text: "Light the three candles",
        at: next(candles, [
          [84, 342],
          [118, 336],
          [152, 342],
        ]),
        count: some(candles),
        done: all(candles),
      },
      { text: "Stand with her for a while", at: her, done: f("t4") },
    ],
  },
  {
    id: "t5",
    title: "The dance she never got",
    from: "Theresa, 5 of 5",
    needs: "t4",
    open: (p) => open(6, p.flags),
    brief:
      "There was going to be a dance the evening everything ended. She still knows the steps. I don’t.",
    steps: [
      { text: "Talk to Theresa", at: her, done: f("t5-on") },
      {
        text: "Hang three lanterns around the yard",
        at: next(lamps, [
          [250, 270],
          [330, 304],
          [410, 270],
        ]),
        count: some(lamps),
        done: all(lamps),
      },
      {
        text: "Ask Theresa to dance",
        at: { scene: "mill", x: 330, y: 262 },
        done: f("t5"),
      },
    ],
  },
];
// A favour he offered with his mouth full. It only takes a quiet half hour.
export const book = {
  id: "buku",
  title: "The cook’s book",
  from: "The satay cook",
  needs: "t1",
  brief: "His numbers and the bank’s don’t agree, and he says it’s the wind. I said I’d look.",
  steps: [
    { text: "Ask the cook for his book", at: { scene: "street", npc: "cook" }, done: f("buku-on") },
    { text: "Go through it at my own desk", at: { stop: "ledger" }, done: (p) => p.done.has("ledger") || p.flags.has("buku") },
    { text: "Bring it back to him", at: { scene: "street", npc: "cook" }, done: f("buku") },
  ],
};
export const guests = [
  {
    id: "ciri",
    title: "Three green tears",
    from: "Ciri",
    before: {
      title: "The woman by the notice board",
      brief: "She’s got white hair and a sword, and she was standing there before I’d lost the cat. She isn’t waiting for a bus.",
      step: "Ask her where she came from",
    },
    brief:
      "She fell out of the air above my street. When she lands that hard, she tears things. I know the doors, and she knows how to shut them.",
    steps: [
      {
        text: "Talk to the woman by the notice board",
        at: { scene: "street", npc: "ciri" },
        done: f("ciri-met"),
      },
      {
        text: "Find three tears, with Ciri",
        at: spots(tears, TEARS),
        count: some(tears),
        done: all(tears),
      },
      {
        text: "Talk to Ciri",
        at: { npc: "ciri" },
        done: f("case-ciri"),
      },
    ],
  },
  {
    id: "seb",
    title: "Same name, different file",
    from: "Sebastian Castellanos",
    brief:
      "Old wiring in three places, nearly dead. He’d do it himself, but his hands shake. He says it isn’t urgent.",
    open: f("w1"),
    steps: [
      {
        text: "Ask Sebastian what he’s found",
        at: { scene: "street", npc: "sebastian" },
        done: f("trap-ask"),
      },
      {
        text: "Disarm three traps. Stop the needle on green",
        at: spots(traps, TRAPS),
        count: some(traps),
        done: all(traps),
      },
      {
        text: "Tell Sebastian",
        at: { scene: "street", npc: "sebastian" },
        done: f("case-seb"),
      },
    ],
  },
  {
    id: "fran",
    title: "Mister Midnight is late",
    from: "Fran",
    scare: 1,
    brief:
      "A girl in a children’s ward has lost her cat. There are two versions of the room, and he’s only in one of them.",
    steps: [
      {
        text: "Go into the ward, through the console at my place",
        at: { scene: "ward" },
        done: f("in-ward"),
      },
      {
        text: "Talk to Fran",
        at: { scene: "ward", npc: "fran" },
        done: f("fran-met"),
      },
      {
        text: "Find a ribbon, a bell and a key. Shake the bottle to switch rooms",
        at: { scene: "ward" },
        count: some(["fran-ribbon", "fran-bell", "fran-key"]),
        done: all(["fran-ribbon", "fran-bell", "fran-key"]),
      },
      {
        text: "Open the wardrobe in the other version",
        at: { scene: "ward" },
        done: f("fran-cat"),
      },
      {
        text: "Bring Mister Midnight to Fran",
        at: { scene: "ward", npc: "fran" },
        done: f("case-fran"),
      },
    ],
  },
  {
    id: "dungeon",
    title: "Heads or tails",
    from: "Cahara",
    scare: 3,
    brief:
      "A mercenary in a cell, a torch that burns down, and a warder who follows light. Everything in there is a coin toss.",
    steps: [
      {
        text: "Go into the dungeon, through the console at my place",
        at: { scene: "dungeon" },
        done: f("in-dungeon"),
      },
      {
        text: "Find the man in the cell",
        at: { scene: "dungeon" },
        done: f("dun-met"),
      },
      {
        text: "Take the key from the far corner. Stay out of his sight",
        at: { scene: "dungeon" },
        done: f("dun-key"),
      },
      {
        text: "Unlock the cell",
        at: { scene: "dungeon" },
        done: f("dun-free"),
      },
      {
        text: "Climb the stairs",
        at: { scene: "dungeon" },
        done: f("case-dungeon"),
      },
    ],
  },
];
// The dance is the last thing she asks of him, so it comes after the sea and the bread.
theresa.push(...millQuests, theresa.pop());
theresa.forEach((q, i) => Object.assign(q, { chain: true, from: `Theresa, ${i + 1} of ${theresa.length}` }));
export { favours, journey, seat };
export const quests = [
  last,
  opening,
  main,
  lead,
  ...chapters,
  ...theresa,
  book,
  ...guests,
  ...journey,
  seat,
  ...cases,
  ...errands,
  ...favours,
];
// Accepting something also starts following it.
export const starts = {
  ...Object.fromEntries(cases.map((q) => [`go-${q.id}`, q.id])),
  ...Object.fromEntries(
    [...theresa, ...journey, ...favours].map((q) => [`${q.id}-on`, q.id]),
  ),
  "guts-met": "gf",
  "tenma-met": "tk",
  "lo-on": "w2",
  "t1-sate": "t1",
  "t1-told": "t1",
  "buku-on": "buku",
  "ciri-met": "ciri",
  "w1-go": "w1",
  "trap-ask": "seb",
  "in-ward": "fran",
  "in-dungeon": "dungeon",
  cups: "cups",
  umbrella: "umbrella",
};
export const questById = Object.fromEntries(quests.map((q) => [q.id, q]));
export const isDone = (q, p) => q.steps.every((s) => s.done(p));
// The mailbox won't take the letter while there are people he still owes an
// evening. The tracker says who, and leads there, instead of to a shut slot.
const lastFirst = (p) => {
  const now = tonight(p.flags);
  const soon = now && now !== "kn" ? stepOf(questById[now], p) : null;
  if (now) return soon && { ...soon, text: `Before the letter: ${soon.text}` };
  const why = unfinished(p);
  let q = why && questById[why.quest];
  for (;;) {
    const wait = q && whyHeld(`${q.id}-on`, p.flags)?.quest;
    const need = q?.needs && !isDone(questById[q.needs], p) ? q.needs : wait;
    if (!need) break;
    q = questById[need];
  }
  const next = q?.steps.find((s) => !s.done(p));
  return next && { ...next, text: `Before the letter: ${next.text}` };
};
export const stepOf = (q, p) => {
  const next = q === main && ready(p) ? main.steps.at(-1) : q.steps.find((s) => !s.done(p));
  return (q === main && next === main.steps.at(-1) && lastFirst(p)) || next;
};
export const isOpen = (q, p) =>
  !held(q.id === "ciri" ? "ciri-met" : `${q.id}-on`, p.flags) &&
  !early(`${q.id}-on`, p.flags) &&
  (!q.needs || isDone(questById[q.needs], p)) && (!q.open || q.open(p));

export const secrets = [
  ["s-cat", "Make friends with someone who doesn’t care."],
  ["s-ride", "Take that friend for a ride."],
  ["s-komala", "Somebody is asleep on a roof."],
  ["s-brokoli", "One thing at the satay stall isn’t on the menu."],
  ["s-talion", "Check three claims, then walk to the far end of the road."],
  ["s-coffee", "Drink five coffees. Any five."],
  [
    "s-tune",
    "A tune is scratched into the first stall. There’s a piano in the witch’s room.",
  ],
  ["s-clock", "Ask a tidy room for the time."],
  ["s-bottle", "Something washed up near the fisherman."],
  ["s-loop", "Walk the corridor until it notices you."],
  ["s-wall", "Read the words on my wall. Then do what they say."],
  ["s-moon", "Touch the moon."],
  ["s-cow", "Nobody tells you about the cow. Greet it properly."],
  ["s-hollow", "The old oak in the forest is hollow."],
  ["s-view", "See the whole town at once."],
];

const track = (slug) => `https://soundcloud.com/sebascast/${slug}`;
export const soundcloud = "https://soundcloud.com/sebascast";
export const tapes = [
  ["tape-prologue", "Prologue", track("prologue"), "The locked stall"],
  ["tape-inside", "Inside Home", track("inside-home-13"), "Inside home"],
  [
    "tape-night",
    "Spin To The End",
    track("spin-to-the-end-15"),
    "Midnight to six",
  ],
  [
    "tape-box",
    "Red Velvet",
    track("red-velvet-11"),
    "The parcel nobody ordered",
  ],
  ["tape-grave", "Digital Grave", track("digital-grave-10"), "Digital grave"],
  [
    "tape-name",
    "Take The Blame",
    track("take-the-blame-12"),
    "The man without a name",
  ],
  [
    "tape-flat",
    "The World Is Soft Until It Touches You",
    track("the-world-is-soft-until-it"),
    "Flat 302",
  ],
  ["tape-warmth", "Stray Warmth", track("stray-warmth-14"), "A stray"],
  [
    "tape-mill",
    "How Long It Takes",
    track("how-long-it-takes-2"),
    "Theresa, after the dance",
  ],
  ["tape-ciri", "Get Away", track("get-away"), "Ciri"],
  ["tape-seb", "Bet On Me", track("bet-on-me-3"), "Sebastian"],
  [
    "tape-fran",
    "Daisy On The Grave",
    track("daisy-on-the-grave-9"),
    "Fran and Mister Midnight",
  ],
  ["tape-dungeon", "Red River Line", track("red-river-line-16"), "Cahara"],
];
