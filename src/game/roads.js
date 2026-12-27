// The longer missions: Ciri's way home, a seat at the warung, and what the
// neighbours ask for once they know Sebas says yes.
import { more, seatQuest, watchQuest } from "./arcs.js";
import { guestQuests } from "./guests.js";
import { DROPS, PAGES_LOST } from "./town/jobs.js";
import { FINDS } from "./town/wilds.js";

const f = (id) => (p) => p.flags.has(id);
const all = (ids) => (p) => ids.every((id) => p.flags.has(id));
const some = (ids) => (p) => [
  ids.filter((id) => p.flags.has(id)).length,
  ids.length,
];
const where = Object.fromEntries(
  FINDS.map((s) => [s.id, { scene: s.scene, x: s.x, y: s.y }]),
);
// The first thing on the list that is still missing.
const seek = (list) => (p) => list.find(([id]) => !p.flags.has(id))?.[1];
const gather = (text, ids, more = []) => {
  const list = [...ids.map((id) => [id, where[id]]), ...more];
  const names = list.map(([id]) => id);
  return { text, at: seek(list), count: some(names), done: all(names) };
};
const ask = (text, npc, flag, scene) => ({
  text,
  at: { npc, ...(scene && { scene }) },
  done: f(flag),
});
const claims = (n) => (p) => p.done.size >= n;
const mapped = f("has-map");

// ------------------------------------------------------------- walking along
// Who walks with Sebas, when, and in which places they can follow him.
const between = (a, z) => (flags) => flags.has(a) && !flags.has(z);
const toOak = between("r2", "r4-met");
const again = between("r6-on", "r6-won");
const evening = (flags, vars) => vars?.with === "theresa" && !Number(vars.fri) && !toOak(flags) && !again(flags);
export const PAL = [
  // Through the box she comes along, and in the fight she moves on her own.
  {
    id: "ciri",
    scenes: ["grave"],
    when: (flags) => flags.has("case-ciri") && !flags.has("r4-met"),
    off: (s) => Boolean(s.fight),
  },
  {
    id: "ciri",
    scenes: ["street", "lane", "crossroad", "forest"],
    when: (flags) => toOak(flags) || again(flags),
    // In a fight she moves on her own.
    off: (s) => Boolean(s.fight || s.saved),
  },
  {
    id: "theresa",
    scenes: ["street", "lane", "home", "archive", "warung", "gallery", "crossroad", "hill"],
    when: evening,
  },
];

const walkHome = [
  {
    id: "r1",
    title: "Supper for two",
    from: "Ciri, 1 of 6",
    needs: "ciri",
    brief:
      "She said nobody ever asks if she’s eaten. The cook has a table now. I’m asking.",
    steps: [
      ask("Invite Ciri to eat satay", "ciri", "r1-on", "street"),
      ask("Order for two from the satay cook", "cook", "r1-plates", "street"),
      {
        text: "Sit down next to her",
        at: { scene: "street", prop: "supper" },
        done: f("r1-sit"),
      },
      ask("Eat, and talk", "ciri", "r1", "street"),
    ],
  },
  {
    id: "r2",
    title: "Three pieces of the way home",
    from: "Ciri, 2 of 6",
    needs: "r1",
    brief:
      "There’s a forest past the last lamp, and her way home is in it. There used to be a map. The town has been using it for other things.",
    steps: [
      ask("Ask Ciri where she needs to go", "ciri", "r2-on", "street"),
      {
        text: "Find three pieces of the old map: the archive, the warung, the fisherman",
        at: seek([
          ["m-1", { scene: "archive", npc: "archivist" }],
          ["m-2", where["m-2"]],
          ["m-3", { scene: "street", npc: "fisher" }],
        ]),
        count: some(["m-1", "m-2", "m-3"]),
        done: all(["m-1", "m-2", "m-3"]),
      },
      {
        text: "Put the map back together",
        at: { open: "mapfix" },
        done: mapped,
      },
      ask("Show Ciri the map", "ciri", "r2", "street"),
    ],
  },
  {
    id: "r3",
    title: "Four ways",
    from: "Ciri, 3 of 6",
    needs: "r2",
    brief:
      "Past the last lamp post, together. The map says there’s a crossroad. It says nothing about who’s been playing with the signs.",
    steps: [
      {
        text: "Walk out of town, past the flats, with Ciri",
        at: { scene: "crossroad" },
        done: f("in-crossroad"),
      },
      {
        text: "Turn the arms of the signpost the right way",
        at: { scene: "crossroad", x: 430, y: 286 },
        done: f("r3-sign"),
      },
      ask("Ask Ciri who would do that", "ciri", "r3"),
    ],
  },
  {
    id: "r4",
    title: "The wrong sword",
    from: "Ciri, 4 of 6",
    needs: "r3",
    scare: 1,
    brief:
      "North, into the trees. She has gone quiet, and she’s walking on the outside of the path.",
    steps: [
      {
        text: "Go north into the forest",
        at: { scene: "forest" },
        done: f("in-forest"),
      },
      {
        text: "Follow the path to the old oak",
        at: { scene: "forest", x: 430, y: 412 },
        done: f("r4-met"),
      },
      {
        text: "Stand with her against the rider",
        at: { scene: "forest", x: 430, y: 412 },
        done: f("r4-down"),
      },
      ask("Get to Ciri", "ciri", "r4", "forest"),
    ],
  },
  {
    id: "r5",
    title: "What silver won’t do",
    from: "Ciri, 5 of 6",
    needs: "r4",
    brief:
      "Silver is for monsters. There’s a man inside that armour, and iron is for men. She needs medicine, and she needs the other sword.",
    steps: [
      {
        ...gather(
          "Gather yarrow, birch resin, honey and turmeric",
          ["r5-yarrow", "r5-resin", "r5-honey"],
          [["r5-kunyit", { scene: "street", npc: "cook" }]],
        ),
      },
      ask("Ask Theresa about an iron sword", "theresa", "r5-iron", "mill"),
      ask("Bring it all to Ciri’s camp", "ciri", "r5", "forest"),
    ],
  },
  {
    id: "r6",
    title: "Iron",
    from: "Ciri, 6 of 6",
    needs: "r5",
    scare: 1,
    brief:
      "Same oak, same rider. This time she has the right sword, and I have hers.",
    steps: [
      ask("Tell Ciri you’re ready", "ciri", "r6-on", "forest"),
      {
        text: "Go back to the oak and finish it together",
        at: { scene: "forest", x: 430, y: 412 },
        done: f("r6-won"),
      },
      ask("Talk to the man in the armour", "rider", "r6-rider", "forest"),
      {
        text: "Sit by the fire with Ciri",
        at: { scene: "forest", x: 710, y: 256 },
        done: f("r6"),
      },
    ],
  },
];
// In the order they happen, counted here so nobody has to count by hand.
const road = Object.fromEntries(walkHome.map((q) => [q.id, q]));
road.r2.needs = "sa";
// The map, then a loud evening with everybody, and only then the wood.
road.r3.needs = "sp2";
road.r6.needs = "wt";
export const journey = [road.r1, seatQuest, road.r2, road.r3, road.r4, road.r5, watchQuest, road.r6]
  .map((q, i, all) => ({ ...q, from: `Ciri, ${i + 1} of ${all.length}`, chain: true }));

export const seat = {
  id: "w1",
  title: "A seat at the warung",
  from: "Sebastian",
  needs: "seb",
  chain: true,
  brief:
    "Two Sebastians, one street, and he’s walking towards the coffee as if somebody ordered him to rest.",
  steps: [
    {
      text: "Walk with Sebastian to the warung kopi",
      at: { scene: "warung" },
      done: f("w1-in"),
    },
    {
      text: "Sit down next to him",
      at: { scene: "warung", x: 530, y: 218 },
      done: f("w1-sit"),
    },
    ask("Talk, for once about nothing", "sebastian", "w1", "warung"),
  ],
};

const pages = PAGES_LOST.map((_, i) => `pg-${i}`);
const views = ["ph-crossroad", "ph-forest", "ph-hill", "ph-mill"];
export const favours = [
  ...more,
  ...guestQuests,
  {
    id: "gr",
    title: "Ten for the lady",
    from: "The satay cook",
    open: claims(1),
    brief:
      "Rush hour, one pair of hands, and a nephew with a fever. He’s handing me the tongs.",
    steps: [
      ask("Ask the cook what’s wrong", "cook", "gr-on", "street"),
      {
        text: "Work the grill for five orders",
        at: { open: "grill" },
        done: f("gr-done"),
      },
      ask("Give the tongs back", "cook", "gr", "street"),
    ],
  },
  {
    id: "so",
    title: "Soup, and an answer",
    from: "Nenek",
    open: claims(1),
    brief:
      "She made too much soup. She says this every week, and it’s always exactly one fisherman too much.",
    steps: [
      ask("Talk to Nenek", "nenek", "so-on", "street"),
      ask("Take the soup to the fisherman", "fisher", "so-1", "street"),
      { ...ask("Learn how he hums it", "fisher", "so-hum", "street"), done: (p) => ["so-hum", "so-2", "so"].some((id) => p.flags.has(id)) },
      ask("Bring back what he said, exactly", "nenek", "so-2", "street"),
      ask("Take him her answer", "fisher", "so", "street"),
    ],
  },
  {
    id: "pg",
    title: "Seven loose pages",
    from: "The student",
    open: claims(1),
    brief:
      "The window was open, the thesis was not stapled. The sea wind has been reading it ever since.",
    steps: [
      ask("Talk to the student in the warung", "student", "pg-on", "warung"),
      {
        text: "Catch seven pages on the street",
        at: seek(
          pages.map((id, i) => [
            id,
            { scene: "street", x: PAGES_LOST[i][0], y: PAGES_LOST[i][1] },
          ]),
        ),
        count: some(pages),
        done: all(pages),
      },
      ask("Give the pages back", "student", "pg", "warung"),
    ],
  },
  {
    id: "xp",
    title: "Express",
    from: "The courier",
    open: claims(2),
    brief:
      "Five parcels before the clock runs out, and his knees have resigned. My motorbike hasn’t.",
    steps: [
      ask("Talk to the courier", "courier", "xp-on", "street"),
      {
        text: `Get on the motorbike and deliver ${DROPS.length} parcels`,
        at: { bike: true },
        done: f("xp-done"),
      },
      ask("Tell the courier it’s done", "courier", "xp", "street"),
    ],
  },
  {
    id: "fs",
    title: "The patient end of the rod",
    from: "The fisherman",
    open: claims(2),
    brief: "He wants to teach me to wait. I’ve told him I’m busy.",
    steps: [
      ask("Talk to the fisherman", "fisher", "fs-on", "street"),
      {
        text: "Catch three things. Pull when the float goes under",
        at: { scene: "street", x: 230, y: 412 },
        count: some(["fs-1", "fs-2", "fs-3"]),
        done: f("fs-3"),
      },
      ask("Show the fisherman", "fisher", "fs", "street"),
    ],
  },
  {
    id: "sg",
    title: "Something for three in the morning",
    from: "The coffee man",
    open: claims(2),
    brief:
      "His radio plays one song and the news. He’s heard I make beats, and he’s asking very casually.",
    steps: [
      ask("Talk to the coffee man", "barista", "sg-on", "warung"),
      {
        text: "Build a loop on the old drum machine",
        at: { open: "beat" },
        done: f("sg-1"),
      },
      ask("Ask him what he thinks", "barista", "sg", "warung"),
    ],
  },
  {
    id: "gt",
    title: "One short",
    from: "The goat keeper",
    open: mapped,
    brief:
      "Eleven goats went into the forest and ten came out. The eleventh thinks it’s a game.",
    steps: [
      ask("Talk to the goat keeper", "keeper", "gt-on", "crossroad"),
      {
        text: "Follow the goat through the forest until it runs out of ideas",
        at: { scene: "forest", prop: "goat" },
        done: f("gt-caught"),
      },
      {
        text: "Walk it back to the crossroad",
        at: { scene: "crossroad", x: 236, y: 384 },
        done: f("gt-back"),
      },
      ask("Tell the goat keeper", "keeper", "gt", "crossroad"),
    ],
  },
  {
    id: "lt",
    title: "The shrine that went dark",
    from: "The goat keeper",
    needs: "gt",
    open: mapped,
    chain: true,
    brief:
      "Five stone lanterns in the west of the forest. Her grandmother lit them in an order. The bell still knows it.",
    steps: [
      ask("Ask about the shrine", "keeper", "lt-on", "crossroad"),
      {
        text: "Ring the bell, watch, and light the lanterns in the same order",
        at: { scene: "forest", x: 180, y: 252 },
        done: f("lt-lit"),
      },
      ask("Tell the goat keeper", "keeper", "lt", "crossroad"),
    ],
  },
  {
    id: "st",
    title: "Join the dots",
    from: "The stargazer",
    open: mapped,
    brief:
      "She’s drawing the old farmers’ sky, the one with a plough in it, before everyone forgets which star is which.",
    steps: [
      ask("Talk to the stargazer on the hill", "stars", "st-on", "hill"),
      {
        text: "Draw three constellations through the telescope",
        at: { scene: "hill", x: 410, y: 264 },
        count: some(["st-1", "st-2", "st-3"]),
        done: all(["st-1", "st-2", "st-3"]),
      },
      ask("Show her the drawing", "stars", "st", "hill"),
    ],
  },
  {
    id: "rd",
    title: "Past the last lamp",
    from: "The ojek driver",
    open: mapped,
    brief:
      "He’s told tourists about the view for years. He has never seen it. Tonight the tank says TONIGHT.",
    steps: [
      ask("Talk to the driver", "driver", "rd-on", "street"),
      ask("Meet him by the cow", "driver", "rd-up", "crossroad"),
      ask("Go up the hill after him", "driver", "rd", "hill"),
    ],
  },
  {
    id: "owl",
    title: "Papers, please",
    from: "The night guard",
    open: mapped,
    brief:
      "There’s an owl on the archive. It has no identification, and he hasn’t slept a full shift since.",
    steps: [
      ask("Talk to the guard", "guard", "owl-on", "street"),
      {
        text: "Look the owl in the eyes",
        at: where["owl-seen"],
        done: f("owl-seen"),
      },
      {
        text: "Find where it used to live, in the forest",
        at: where["owl-feather"],
        done: f("owl-feather"),
      },
      ask("Report to the guard", "guard", "owl", "street"),
    ],
  },
  {
    id: "ph",
    title: "Four places, nobody in them",
    from: "The photographer",
    open: mapped,
    brief:
      "Everybody in her window is looking at the camera. She’d like to know what the world does when it isn’t.",
    steps: [
      ask("Talk to the photographer", "photographer", "ph-on", "street"),
      gather("Photograph the crossroad, the forest, the hill and the mill, with nobody in them", views),
      ask("Bring the pictures back", "photographer", "ph", "street"),
    ],
  },
  {
    id: "ft",
    title: "Three things from outside",
    from: "Fran",
    needs: "fran",
    open: mapped,
    brief:
      "The window in the ward doesn’t open. She has made a list of what she thinks is out there.",
    steps: [
      ask("Talk to Fran", "fran", "ft-on", "ward"),
      gather("Find a leaf, a stone and a shell", [
        "ft-leaf",
        "ft-stone",
        "ft-shell",
      ]),
      ask("Bring them to Fran", "fran", "ft", "ward"),
    ],
  },
  {
    id: "pl",
    title: "Something alive",
    from: "Ashley and Andrew",
    needs: "flat",
    open: mapped,
    brief:
      "They want a plant. Ashley wants to name it. Andrew wants it to survive that.",
    steps: [
      ask("Talk to Ashley", "ashley", "pl-on", "street"),
      gather("Get a cutting, a pot and some soil", [
        "pl-cut",
        "pl-pot",
        "pl-soil",
      ]),
      ask("Give it to Andrew", "andrew", "pl", "street"),
    ],
  },
  {
    id: "ch",
    title: "One honest meal",
    from: "Cahara",
    needs: "dungeon",
    brief:
      "He’s out, and he has nothing to eat but opinions. He bet me a coin I wouldn’t come back.",
    steps: [
      ask("Talk to Cahara by the stairs", "cahara", "ch-on", "dungeon"),
      ask("Get something to carry down there", "cook", "ch-sate", "street"),
      ask("Prove him wrong", "cahara", "ch", "dungeon"),
    ],
  },
  {
    id: "pk",
    title: "The last of the hounds",
    from: "The man who was cold",
    needs: "r6",
    scare: 1,
    brief:
      "He’s awake, but what ran beside him is still running. Silver works on those. Ciri left hers with me.",
    steps: [
      ask("Talk to the man at the crossroad", "rider", "pk-on", "crossroad"),
      {
        text: "Face the hounds at the old oak",
        at: { scene: "forest", x: 430, y: 412 },
        done: f("pk-won"),
      },
      ask("Tell him they’re quiet", "rider", "pk", "crossroad"),
    ],
  },
];
