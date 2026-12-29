// The longer missions: Ciri's way home, a seat at the warung, and what the
// neighbours ask for once they know Sebas says yes.
import { PAID, served } from "./antre.js";
import { late } from "./pace.js";
import { more, watchQuest } from "./arcs.js";
import { guestQuests } from "./guests.js";
import { DROPS, PAGES_LOST } from "./town/jobs.js";
import { FINDS } from "./town/wilds.js";

const f = (id) => (p) => p.flags.has(id);
const all = (ids) => (p) => ids.every((id) => p.flags.has(id));
const either = (...ids) => (p) => ids.some((id) => p.flags.has(id));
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
const claims = late;
const mapped = f("has-map");
// What there is to do before leaving, for somebody who hasn't left yet.
const gone = (flag) => either(flag, "in-crossroad", "r3");

// ------------------------------------------------------------- walking along
// Who walks with Sebas, when, and in which places they can follow him.
const between = (a, z) => (flags) => flags.has(a) && !flags.has(z);
const toOak = between("prep-go", "r4-met");
// Out of the wood together, and once more to look.
const again = (flags) => between("r6-on", "r6-home")(flags) || between("r6-ask", "r6")(flags);
const evening = (flags, vars) => vars?.with === "theresa" && !Number(vars.fri) && !toOak(flags) && !again(flags);
export const PAL = [
  // He knows the doors, she knows what to do with a hole in the air.
  {
    id: "ciri",
    scenes: ["street", "lane", "archive", "gallery"],
    when: between("ciri-met", "case-ciri"),
  },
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
  { id: "ciri", scenes: ["hill"], when: toOak },
  {
    id: "theresa",
    scenes: ["street", "lane", "home", "archive", "warung", "gallery", "crossroad", "hill"],
    when: evening,
  },
  // The way out and the way back in: she wants to see the patient herself.
  {
    id: "nurse",
    scenes: ["street", "lane", "crossroad", "forest"],
    // She stays with the patient while he's at the pond, and leaves by herself.
    when: (flags) => between("r5-nurse", "r5-plaster")(flags) && !["wt-1", "r6-on"].some((id) => flags.has(id)) && !(flags.has("r5-tend") && !flags.has("r5-water") && !flags.has("r5")),
  },
];

const walkHome = [
  {
    id: "r1",
    title: "Supper for two",
    from: "Ciri, 1 of 6",
    needs: "ciri",
    brief:
      "Nobody ever asks her if she’s eaten. The cook has a table. I’m asking.",
    steps: [
      ask("Ask Ciri if she’s hungry", "ciri", "r1-on", "street"),
      {
        text: "Sit down next to her at the stall",
        at: { scene: "street", prop: "supper" },
        done: either("r1-sit", "r1"),
      },
      {
        text: "Fetch the broth from the stall",
        at: (p) => ({ scene: "street", prop: p.flags.has("r1-bowl") ? "supper" : "broth" }),
        done: either("r1-broth", "r1"),
      },
      ask("Eat, and talk", "ciri", "r1", "street"),
      ask("See what the cook wants", "cook", "sa-on", "street"),
      {
        text: "Take the three portions to the queue by the lamp post",
        at: (p) => ({ scene: "street", npc: PAID.find((id) => !p.flags.has(`q-${id}`)) }),
        count: some(PAID.map((id) => `q-${id}`)),
        done: (p) => served(p.flags),
      },
      ask("Tell Ciri about the queue", "ciri", "sa-1", "street"),
      ask("Somebody has seen the sword. Stand between them", "ciri", "sa", "street"),
    ],
  },
  {
    id: "r2",
    title: "Three pieces of the way home",
    from: "Ciri, 2 of 6",
    needs: "r1",
    brief:
      "She needs somewhere far from the lamps. There’s a forest past the last one, and there used to be a map. The town has been using it for other things.",
    steps: [
      ask("Talk to Ciri", "ciri", "r2-on", "street"),
      { ...ask("Ask the archivist about the old map", "archivist", "m-1", "archive"), done: either("m-1", "has-map") },
      {
        text: "Look at the three typed answers, for the archivist",
        at: { stop: "rag" },
        done: (p) => p.done.has("rag") || p.flags.has("has-map"),
      },
      {
        text: "Find the other two pieces: the warung, the fisherman",
        at: seek([
          ["m-1", { scene: "archive", npc: "archivist" }],
          ["m-2", where["m-2"]],
          ["m-3", { scene: "street", npc: "fisher" }],
        ]),
        count: some(["m-1", "m-2", "m-3"]),
        done: all(["m-1", "m-2", "m-3"]),
      },
      {
        text: "Put the pieces together with Ciri",
        at: { scene: "street", npc: "ciri" },
        done: mapped,
      },
      ask("Look at it with Ciri", "ciri", "r2", "street"),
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
      { ...ask("Look at the map with Ciri", "ciri", "prep-on", "street"), done: gone("prep-on") },
      { ...ask("Tell Theresa where I’m going", "theresa", "prep-th", "mill"), done: gone("prep-th") },
      { ...ask("Go to Ciri when you’re ready to leave", "ciri", "prep-go", "street"), done: gone("prep-go") },
      {
        text: "Walk out of town, past the flats, with Ciri",
        at: { scene: "crossroad" },
        done: f("in-crossroad"),
      },
      {
        text: "Read the signpost",
        at: { scene: "crossroad", x: 430, y: 286 },
        done: either("r3-lost", "r3-sign"),
      },
      {
        text: "Go up the hill with Ciri, and see which road is which",
        at: { scene: "hill", x: 320, y: 262 },
        done: either("r3-hill", "r3-sign"),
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
        done: either("r4-turn", "r4-met"),
      },
      {
        text: "Go back the way you came",
        at: { scene: "forest", x: 426, y: 640 },
        done: either("r4-cut", "r4-met"),
      },
      {
        text: "Get to the open ground by the oak",
        at: { scene: "forest", x: 430, y: 412 },
        done: f("r4-met"),
      },
      {
        text: "Stay on your feet, and get out of there",
        at: { scene: "forest", x: 430, y: 412 },
        done: f("r4-down"),
      },
      ask("Get to Ciri", "ciri", "r4", "forest"),
    ],
  },
  {
    id: "r5",
    title: "Somebody who knows how",
    from: "Ciri, 5 of 6",
    needs: "r4",
    brief:
      "I can carry her as far as a tent. I can’t mend ribs. There’s somebody on my street who does that every night.",
    steps: [
      ask("Ask the nurse to come", "nurse", "r5-nurse", "street"),
      ask("Get fresh turmeric from the satay cook", "cook", "r5-kunyit", "street"),
      ask("Ask Theresa for clean cloth, and for iron", "theresa", "r5-iron", "mill"),
      {
        text: "Get the nurse to the end of the road. It’s faster on the motorbike",
        at: { bike: true, to: [1400, 322] },
        done: either("r5-ride", "r5-tend", "r5"),
      },
      { ...ask("Take the nurse to Ciri’s camp", "ciri", "r5-tend", "forest"), done: either("r5-tend", "r5") },
      {
        text: "Fetch water from the pond, and boil it",
        at: (p) => ({ scene: "forest", ...(p.flags.has("kem-fill") ? { x: 688, y: 236 } : p.flags.has("kem-pot") ? { x: 256, y: 541 } : { x: 744, y: 244 }) }),
        done: either("r5-water", "r5-tended", "r5"),
      },
      ask("See to her arm, and sit with her", "ciri", "r5", "forest"),
    ],
  },
  {
    id: "r6",
    title: "The walk back",
    from: "Ciri, 6 of 6",
    needs: "r5",
    scare: 1,
    brief:
      "A tent isn’t a bed. We’re going back to town, slowly, and she’s holding on to my arm and pretending she isn’t.",
    steps: [
      { ...ask("Learn one thing from Ciri, sitting down", "ciri", "r6-parry", "forest"), done: either("r6-parry", "r6-on") },
      ask("Ask Ciri if she can walk", "ciri", "r6-on", "forest"),
      {
        text: "Walk back to town with Ciri",
        at: { scene: "forest", x: 430, y: 412 },
        done: f("r6-won"),
      },
      ask("See to the man by the path", "rider", "r6-rider", "forest"),
      {
        text: "Walk both of them home",
        at: { scene: "forest", x: 430, y: 500 },
        done: either("r6-home", "r6"),
      },
      {
        text: "Eat something at the stall, with everybody",
        at: { scene: "street", x: 940, y: 404 },
        done: either("sp3", "r6-ask", "r6"),
      },
      { ...ask("Talk to Ciri", "ciri", "r6-ask", "street"), done: either("r6-ask", "r6") },
      {
        text: "Walk back up to the camp with her",
        at: { scene: "forest", x: 670, y: 256 },
        done: either("r6-told", "r6"),
      },
      { text: "See her off", at: { scene: "forest", x: 600, y: 246 }, done: f("r6") },
    ],
  },
];
// In the order they happen, counted here so nobody has to count by hand.
const road = Object.fromEntries(walkHome.map((q) => [q.id, q]));
// The map, a coffee, a loud evening with everybody, and only then the wood.
road.r3.needs = "tins";
road.r6.needs = "wt";
export const journey = [road.r1, road.r2, road.r3, road.r4, road.r5, watchQuest, road.r6]
  .map((q, i, all) => ({ ...q, from: `Ciri, ${i + 1} of ${all.length}`, chain: true }));

export const seat = {
  id: "w1",
  title: "A seat at the warung",
  from: "Sebastian",
  needs: "r2",
  chain: true,
  // Until they have talked he is only somebody at the end of the road.
  before: {
    title: "The man in the long coat",
    brief: "He sat down when I asked him to. Then he gave his broth away and went back to the end of the road.",
    step: "See how he’s doing, at the far end of the road",
  },
  brief:
    "Two Sebastians, one street, and he’s walking towards the coffee as if somebody ordered him to rest.",
  steps: [
    { ...ask("Talk to the man at the end of the road", "sebastian", "w1-go", "street"), done: either("w1-go", "w1-in") },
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
    {
      text: "Listen to the four at the next table",
      at: { stop: "cognifi" },
      done: (p) => p.done.has("cognifi") || ["case-seb", "t2", "r3"].some((id) => p.flags.has(id)),
    },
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
    open: (p) => claims(1)(p) && p.flags.has("sa"),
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
    from: "The postman",
    needs: "r6",
    scare: 1,
    brief:
      "The rider’s gone, and his hounds aren’t. They’re between a postman and half of his round. Ciri left her silver with me.",
    steps: [
      ask("Talk to the postman at the crossroad", "rider", "pk-on", "crossroad"),
      {
        text: "Face the hounds at the old oak",
        at: { scene: "forest", x: 430, y: 412 },
        done: f("pk-won"),
      },
      ask("Tell him they’re quiet", "rider", "pk", "crossroad"),
    ],
  },
];
