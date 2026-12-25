// What happens once people start leaving: two who fell out of books, the nights
// nobody mentions Ciri and everybody nearly does, and the missions in between.
import { suppers } from "./supper.js";

const has = (...ids) => (k) => ids.every((id) => k.flags.has(id));
const but = (yes, no) => (k) => k.flags.has(yes) && !k.flags.has(no);
const part = (k) => Number(k.vars?.fri) || 0;
const missing = (k) => k.flags.has("r6") && !part(k);
const friday = (k) => part(k) === 7;

// ----------------------------------------------------- two people from books
export const readers = {
  guts: {
    name: "The man with the big sword",
    key: [
      [
        (k) => !k.flags.has("guts-met"),
        `[tired] ...
        > Sorry. I didn’t know there was anybody here.
        [calm] There isn’t.
        > You’re sitting on somebody’s total.
        (He’s got his back to the stone. The sword next to him is taller than I am. It’s less a sword than a door somebody sharpened.)
        ? Are you waiting for someone? => [calm] Morning.
        ? Are you all right? => [tired] ... It’s night. Ask me when it isn’t.
        > It’s been night for eleven days.
        [calm] Mine’s been longer.
        > When did you last eat?
        [surprised] ...
        + guts-met
        [calm] You’re an odd one.`,
      ],
      [
        but("guts-sate", "guts-fed"),
        `(I held out the plate. He looked at it the way other people look at a locked room.)
        > It’s satay. There’s a peanut in it somewhere.
        [calm] What do you want for it?
        > Nothing. The sticks back, maybe.
        ~ bite
        (He ate all ten standing. He didn’t say thank you. He put the sticks down in a row, and straightened the last one.)
        [calm] ... There was sugar in that.
        ? Come into town. => [tired] I bring things with me. Things follow.
        ? Stay as long as you like. => [tired] I usually do. Then something finds me.
        > There’s a bench by the sea. Nothing finds anybody there.
        [calm] Who else is on it?
        > A man who says “hm”.
        [calm] ... Hm.
        + guts-fed`,
      ],
    ],
    chat: [
      [
        has("guts-fed"),
        `> You came.
        [calm] Smelled it from the field.
        > How is he?
        [calm] We’ve talked. He said a thing yesterday. I said one today.`,
      ],
      [
        has("guts-fed"),
        `[tired] Your cat’s on my sword.
        > She does that. You can move her.
        [calm] ...
        > You’ve been sitting there for three hours, haven’t you.
        [calm] She’s asleep.`,
      ],
      [
        has("gu"),
        `[calm] You sat there the whole time.
        > You asked me to wake you if something came.
        [calm] And?
        > Nothing came.
        [warm] ... Huh.`,
      ],
    ],
    asks: [
      ["Is that heavy?", `[calm] Yes.\n> Why don’t you put it down?\n[tired] I’m working up to it.`],
      ["Can you teach me?", `[calm] Feet.\n> What about them?\n[calm] You’ve got two. Use the other one as well.`, but("guts-fed", "gl-on")],
    ],
    rest: [
      [but("guts-met", "guts-fed"), "[tired] You still here?"],
      [null, "..."],
    ],
  },
  tenma: {
    name: "The doctor",
    key: [
      [
        (k) => !k.flags.has("tenma-met"),
        `archivist: [worried] He asked for the visitors’ book. He said PLEASE. Nobody says please in here.
        [calm] I only wanted to see the handwriting. I’m a doctor. Tenma. I’m looking for somebody.
        > Did you find them?
        [calm] No. But I found this. Eleven lines, one hand, very steady. Whoever it was, they were lonely. Not dangerous.
        archivist: [shy] ... I’ll be in the back.
        [curious] And the twelfth is a different hand. It was shaking.
        (He looked at my hand. I had it in my pocket.)
        ? It was cold that night. => [calm] Yes. I expect it was.
        ? Say nothing. => [calm] You don’t have to say. I’ve only ever told people what I could see.
        [warm] It’s a good hand, for what it’s worth. It only needs to be believed.
        + tenma-met`,
      ],
    ],
    chat: [
      [
        (k) => k.flags.has("tenma-met") && k.flags.has("r5"),
        `[worried] Show me that arm. You were in a forest with it.
        > Theresa’s already looked.
        [warm] She’s very thorough. She asked me eleven questions about you, and then she asked them again in a different order.
        [calm] It’ll scar a little. You’ll be fond of it.`,
      ],
      [
        has("tenma-met"),
        `[calm] I spoke to your nurse. She walks home slowly. I asked her why.
        > What did she say?
        [warm] She said, “You know why.” ... I walked with her as far as the lamp.`,
      ],
      [
        has("tn"),
        `[calm] I ought to go. There’s always one more person to find.
        > Have you slept?
        [surprised] That’s usually my question.`,
      ],
    ],
    asks: [
      ["Who are you looking for?", `[sad] Somebody I helped. I’d do it again. That’s the difficult part.`],
      ["Do people thank you?", `[shy] I’m generally on a train by then.`, has("tenma-met")],
    ],
    rest: [[null, "[calm] Sleep, if you can. If you can’t, sit down. It’s nearly as good."]],
  },
};
const none = { hail: [["...", "Evening."], ["Hm.", "You again."], ["Sit, if you want.", "Quiet night."], ["You look better.", "Good."]] };
export const arrivals = {
  guts: {
    voice: 68,
    temper: "Quiet, tired, kinder than his sword",
    moods: [[has("gu"), "calm"], [null, "tired"]],
    notes: [
      [has("gu"), "He slept. Four hours, on Nenek’s bench. I sat there and nothing happened, and it was the most useful I’ve been all week."],
      [has("guts-fed"), "He sits by the fisherman. They’ve said nine words. I think they’re friends."],
      [has("guts-met"), "He’s never seen a night finish. He said so as if it were the weather."],
      [null, "There’s somebody sitting in the field behind the box."],
    ],
    ...none,
    chat: [],
    asks: [],
    do: [["Sit down next to him", `(We sat. He moved the sword over by about an inch, so I’d fit.)`]],
  },
  tenma: {
    voice: 118,
    temper: "Gentle, precise, always about to leave",
    moods: [[has("tn"), "warm"], [has("tenma-met"), "calm"], [null, "worried"]],
    notes: [
      [has("tn"), "He helped a stranger get up off the road, and he was gone before the man could say anything. I said it for him. He didn’t know where to look."],
      [has("tenma-met"), "He read our visitors’ book like a chart. Then he read my hand, and he didn’t say what it said."],
      [null, "Someone very polite is standing in the archive."],
    ],
    hail: [["Good evening.", "Are you sleeping?"], ["Let me see your hands.", "Good evening, Sebas."], ["You look tired.", "Have you had water?"], ["Good. You’re standing straighter.", "I was just leaving."]],
    chat: [],
    asks: [],
    do: [["Hold out your hand", `[calm] ... Steady. It’s steadier than on the twelfth line.`]],
  },
};

// ------------------------------------------------- the street without her in it
export const without = {
  cook: {
    key: [
      [
        (k) => but("guts-met", "guts-sate")(k) && part(k) < 5,
        `> Ten sticks. For somebody in the field behind the box.
        [surprised] There’s SOMEBODY in there?
        > He’s got a very big sword. He’s been waiting for morning.
        [worried] In THIS town? Tonight?
        [warm] ... Here. Ten. I put the peanut on the side, in case he’s suspicious. They’re always suspicious of the peanut.
        ? What do I owe you? => [happy] The sticks back! In a ROW, if he’s that kind!
        ? He won’t say thank you. => [calm] He doesn’t have to. I’ll see it on the sticks.
        + guts-sate`,
      ],
    ],
    chat: [
      [missing, `[excited] TEN FOR THE... 
        (He stopped. He had ten sticks in his hand.)
        [sad] I do it every night. My hands don’t know she’s gone.
        > I’ll take them.
        [warm] All ten? You hate ten.
        > Tonight I like ten.`],
      [missing, `[sad] A boy asked to sit there. I said it wobbles.
        > It doesn’t wobble.
        [shy] It wobbles if I say it wobbles.`],
      [friday, `[calm] Two sticks, for you. In my normal voice.
        > It’s a nice voice.
        [shy] It’s my dad’s.`],
    ],
  },
  nenek: {
    chat: [
      [missing, `[curious] Where’s your friend, nak? The one with the white hair, and that enormous kitchen knife?
        > She went home.
        [sad] Ah. And you’ve come out in the same shirt for two days.
        [warm] Sit. I’m not going to say anything. I’m only going to sit louder than usual.`],
      [friday, `[happy] They let me stand in the kitchen! It’s a cupboard now. It’s full of FRAMES!
        > Was it strange?
        [warm] It was small, nak. I’d been carrying it around so BIG.`],
    ],
  },
  courier: {
    chat: [
      [missing, `[curious] Your friend, the fast one! She raced me once! To the lamp! She WON!
        > Did she cheat?
        [laughing] She was at the lamp BEFORE WE STARTED!
        [sad] ... I’ve been running against nobody since.`],
      [friday, `[warm] I had breakfast with him. Sitting down! For an HOUR!
        > What did you talk about?
        [laughing] Tyres!`],
    ],
  },
  guard: {
    chat: [
      [missing, `[worried] The person with the sword. She’s in my log as “present”, eleven nights. Tonight I’ve written nothing. I don’t know what to write.
        > Write “expected”.
        [warm] ... “Expected.” Yes. That’s allowed.`],
    ],
  },
  fisher: {
    chat: [
      [missing, `Hm.
        > Yes. She’s gone.
        [calm] Mm. Tide does that, too.
        > Does it come back?
        [calm] Hm. Tide does.`],
      [friday, `[happy] Hm! Caught one.
        > With a HOOK?
        [laughing] Took me nineteen years to put it on.`],
    ],
  },
  student: {
    chat: [
      [missing, `[curious] That girl who fell asleep at my table. With the scar. Is she coming back?
        > She said so.
        [calm] What’s your confidence interval?
        > ... Wide.`],
    ],
  },
  barista: {
    chat: [
      [missing, `[calm] She used to stand where you’re standing and smell the coffee and not order any.
        > She thought it was a spell.
        [sad] I’ve put a cup out. It’s only a cup. It’s not a statement.`],
    ],
  },
  photographer: {
    chat: [
      [missing, `[calm] I’ve got one of her. Only the back. White hair, a satay stick, somebody in black next to her, laughing.
        > Who’s that?
        [warm] ... You, idiot.`],
    ],
  },
  theresa: {
    chat: [
      [missing, `[worried] Let me see that arm. ... It’s closing. Good. Are you sleeping?
        > On and off.
        [curious] And the forest? Would you be afraid to go in there now?
        ? A bit. => [warm] Then I’ll come with you. I’ve got a shovel, and I’ve got opinions.
        ? No. It’s only trees. => [calm] It was never the trees, love.
        [calm] Are you sad that she’s gone?
        > I keep going to tell her things.
        [warm] Tell me, then. I won’t do the jumping, but I’ll listen.`],
      [missing, `[calm] You’ve got her sword by the door.
        > She’s coming back for it.
        [warm] I know. I dusted it. I moved the umbrella, so they don’t scratch each other.`],
      [missing, `[curious] What did she eat? When she came. What did she like?
        > Everything. Fast. And then slowly.
        [warm] I’ll bake something slow, then. In case.`],
    ],
  },
  sebastian: {
    chat: [
      [missing, `[calm] She told you first, huh? Before she went.
        > Yes.
        [tired] That’s more than I ever did for anyone. Hang on to that, kid.`],
      [
        but("w2", "never"),
        `[calm] You read it yet? The page?
        > There’s nothing on it.
        [warm] That’s right. That’s your part.`,
      ],
    ],
  },
};

// ------------------------------------------------------------- the missions
const f = (id) => (p) => p.flags.has(id);
const ask = (text, npc, flag, scene) => ({ text, at: { npc, ...(scene && { scene }) }, done: f(flag) });
const step = (text, scene, x, y, flag) => ({ text, at: { scene, x, y }, done: f(flag) });
const phase = (n) => (p) => part(p) > n || part(p) === 0;
export const MOMENTS = ["cook", "nenek", "fisher", "courier", "nurse", "guard", "photographer", "driver", "student", "barista", "archivist", "keeper", "rider"];
const HERE = { barista: "warung", student: "warung", archivist: "archive", keeper: "hill", rider: "crossroad" };

export const chapters = [
  ...suppers,
  {
    id: "al", title: "Read it out loud", from: "Ashley",
    open: (p) => has("case-flat", "ciri-met")(p) && !p.flags.has("r6"),
    brief: "She says she’s found something in the street. She’s holding my jacket.",
    steps: [ask("Get my jacket back from Ashley", "ashley", "al", "street")],
  },
  {
    id: "kn", title: "Nobody home", from: "My own front door",
    needs: "r6",
    brief: "She’s gone. I’m going home, and I’m not coming out again. That’s the plan.",
    steps: [step("Go home and shut the door", "home", 256, 300, "kn")],
  },
  {
    id: "w2", title: "Eleven seconds", from: "Sebastian",
    open: (p) => has("w1", "w1-out", "sk")(p) && p.done.size >= 3,
    brief: "He’s standing outside the coffee place, looking at it as if it might ring.",
    steps: [ask("Ask Sebastian if he wants company", "sebastian", "w2", "street")],
  },
  {
    id: "cf", title: "Two cups", from: "Theresa",
    open: has("w2", "t7", "sp5"),
    brief: "“Somebody already knows,” he said. “She bakes.”",
    steps: [ask("Sit down with Theresa", "theresa", "cf", "mill")],
  },
].map((q) => ({ ...q, chain: true }));

export const last = {
  id: "fri", kind: "main", title: "Friday",
  brief: "The letter’s in. It’s 2:15, and then it’ll be later.",
  open: (p) => part(p) > 0,
  steps: [
    { text: "Eat. She’s back.", at: { scene: "street", x: 896, y: 400 }, done: phase(1) },
    { text: "Give Ciri the key to the bike", at: { npc: "ciri", scene: "street" }, done: phase(2) },
    { text: "Sit down next to Ciri", at: { npc: "ciri", scene: "hill" }, done: phase(3) },
    {
      text: "Be there while they finish things. Then sit down outside my house",
      at: (p) => {
        const next = MOMENTS.find((id) => !p.flags.has(`fri-${id}`));
        return next ? { npc: next, scene: HERE[next] || "street" } : { scene: "street", x: 446, y: 226 };
      },
      count: (p) => [MOMENTS.filter((id) => p.flags.has(`fri-${id}`)).length, MOMENTS.length],
      done: phase(4),
    },
    { text: "Go home. She’s waiting", at: { scene: "home", x: 206, y: 290 }, done: phase(5) },
    // Nothing leads him to bed.
    { text: "It’s quiet", at: { say: "Nothing on the list. ... I could sit down on the bed for a minute." }, done: phase(6) },
    { text: "Switch the console on", at: { scene: "home", x: 172, y: 302 }, done: f("eaten") },
    { text: "Go home", at: { scene: "home", x: 256, y: 300 }, done: f("knock") },
    { text: "It’s Friday afternoon. Do whatever you like", at: {}, done: (p) => Number(p.vars?.slept) > 0 },
    { text: "Another day. Nothing on the list", at: {}, done: () => false },
  ],
};
