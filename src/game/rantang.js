// Three tins, stacked, and three people who wouldn't have asked. She says once
// which one is whose. If he mixes them up nothing breaks: they eat it anyway,
// and she can tell. How it looks: town/rantang.js.
export const WHO = ["tenma", "302", "courier"];
export const RIGHT = { tenma: "top", 302: "mid", courier: "big" };
const PICK = { top: "The top one.", mid: "The middle one.", big: "The big one at the bottom." };
const gone = ["prep-on", "in-crossroad", "r3", "r4-met"];
export const open = (flags) => flags.has("sp2") && !flags.has("tins") && !gone.some((f) => flags.has(f));
export const out = (flags) => open(flags) && flags.has("tr-back");
export const all = (flags) => WHO.every((id) => flags.has(`tin-${id}`));

export const PACKED = `[surprised] You carried that up all those stairs?
  > You left it on the stool.
  [smug] I know where I left it.
  > ... I can go down again.
  [calm] You’re up now. And I’ve cooked too much. I always cook too much.
  (Three tins, stacked, with the handle already shut. They’d been standing there a while.)
  [calm] Listen, because I say it once. The top one’s for the doctor in the archive. There’s no chilli in it. He looks like a man who’d apologise to a chilli.
  > And the middle one?
  [calm] Has two eggs in it. That’s for those two in 302. One egg, and they’d still be fighting over it.
  [calm] The big one’s for the courier. He thinks he’s eaten when he’s SEEN food. Don’t call him, he only runs faster. Sit down somewhere he can see you.
  ? Top, doctor. Middle, 302. Bottom, courier. => [warm] Good. Most people only nod.
  ? I’ll remember. => [smug] We’ll see.
  + tr-back`;

export const FIRST = {
  tenma: `[surprised] For me? I think that’s a mistake. I don’t really know anybody here.
    > She’s seen you go past.
    [shy] I only said good evening.
    > I think that’s all it takes.`,
  302: `[excited] Andy! ANDY! It’s KNOCKING! It never KNOCKS!
    andrew: [tired] Don’t say “it”. It’s the lady with the soup. She puts it down and goes.
    > It isn’t the lady. It’s only the soup.
    ashley: [laughing] The SOUP can TALK!
    andrew: [worried] The door’s taped up. We can’t come down. There’s a basket. Stand back, she just lets go of it.`,
  outside: `[excited] Is that from the soup lady? It IS! That’s her handle!
    andrew: [calm] When we were shut in, there was a tin outside every night. She never knocked.`,
  courier: `[scared] Are you all right? You’re SITTING. You never sit!
    > I’m having a rest.
    [worried] Is it serious?
    > Sit down for a minute.
    [scared] A MINUTE? ... How long’s a minute? When you’re not doing anything in it?`,
};
const TINS = {
  tenma: {
    top: "[surprised] ... There’s no chilli in it. How did she know?",
    mid: "[calm] Two eggs. That’s very generous. ... It’s very hot. I’m all right. Is there any water?",
    big: "[worried] This is for four people. ... I’ll do my best.",
  },
  302: {
    top: "[sad] It’s very polite, this one. It’s soup for somebody’s aunt.\nandrew: [calm] I like it.",
    mid: "[excited] EGGS! TWO! One each! ... Andy. That’s MINE. Your fork’s in MINE.",
    big: "[surprised] It’s ENORMOUS! Are we staying longer?\nandrew: [tired] Don’t say that.",
  },
  courier: {
    top: "[shy] It’s nice! It’s gone. Was that all of it? That’s fine! That’s quicker!",
    mid: "[excited] EGG! Two! I could deliver one of them. ... I’m joking. ... I’m not joking.",
    big: "[surprised] It’s all for ME? All the way to the BOTTOM?",
  },
};
const ASKED = { tenma: "[shy] Which one is it?", 302: "[curious] What’s in it? Is there egg? Say there’s egg.", courier: "[curious] Which one’s the quick one?" };
const THANKS = {
  tenma: "[shy] Thank you. ... Tell her thank you.",
  302: "[excited] Put it IN! Put it IN! Andy, PULL!",
  courier: "[surprised] For ME? I haven’t got a parcel for you!",
};
// Only the tins he still has. What's in it, they find out when it's open.
export const choose = (id, given = {}, thanks = THANKS[id]) =>
  [ASKED[id], ...Object.keys(PICK).filter((n) => !Object.values(given).includes(n)).map((n) => `? ${PICK[n]} => ${thanks} @ans-${n}`)].join("\n");
export const HERE = "[excited] Give it, give it, give it. Andy, get the lid. GET THE LID.";
export const tastes = (id, n) => TINS[id][n];

export const DOCTOR = {
  chair: "There’s a chair.",
  habit: ["I know. It’s a habit. You’re quicker away from here.", "calm"],
  leaving: "Are you leaving?",
  night: ["Not tonight. ... I say that every night.", "tired"],
  washed: ["I’ve washed it. I hope that’s all right.", "shy"],
};
export const UPSTAIRS = {
  fast: ["Forty seconds! I COUNTED!", "excited"],
  tell: `andrew: [calm] The lady. Does she think we don’t hear her?
    > I don’t know. She didn’t say.
    andrew: [tired] We didn’t know what to say through a door.
    ashley: [shy] Tell her we hear her. Every time. I always go and stand there.`,
  told: `andrew: [calm] We heard her put it down. Every time. We didn’t know what to say through a door.
    ashley: [shy] I used to go and stand there till she’d gone. Will you tell her?`,
};
export const REST = {
  hot: ["It’s HOT. I forget it’s meant to be hot. Mine’s usually been somewhere first.", "surprised"],
  rush: "What happens if you stop?",
  why: ["Then I start thinking about the ones I didn’t get to.", "tired"],
  // Two that nobody has taken off his hands yet.
  box: ["There’s one with no name on it. It’s WARM. I’ve been putting it at the bottom.", "scared"],
  dungeon: ["And one that only says “dungeon”. We haven’t GOT a dungeon.", "worried"],
  time: ["... That was FOUR MINUTES!", "scared"],
  sign: ["Wait! I’ve got to sign for it!", "worried"],
};
export const back = (given = {}) => `[calm] Let me see.
  (She took them apart and looked at each of them, the way you’d look at a letter.)
  [calm] This one’s been washed twice. That’s the doctor.${given.tenma && given.tenma !== "top" ? "\n  [smug] And that’s the one with the chilli in it.\n  > He said it was very generous.\n  [laughing] He would." : ""}
  > The courier’s signed the lid.
  [laughing] He’s SIGNED it! “Received, in good condition”!
  > And 302 say they hear you. Every time. She goes and stands by the door.
  (She turned the tin round. There was nothing on the other side of it.)
  [calm] ... Do they.
  ? You could knock. => [shy] I don’t like to. You don’t want people to feel they’ve got to open.
  ? I knocked. => [warm] I know you did. I’d never have thought of it.
  [calm] There’s a fourth one. There’s always one over. Sit down, nak. Not on the step. On a CHAIR.`;
export const SAT = {
  saw: ["The first time I saw you, you were eating standing up.", "calm"],
  when: "When was that?",
  window: ["I’ve got a window.", "smug"],
  muse: "Six chairs. I had the one next to hers. I didn’t ask about the others.",
  go: ["Go on. That girl’s waiting for you, and she won’t say so.", "warm"],
};

const f = (id) => (p) => p.flags.has(id);
export const tins = {
  id: "tins", title: "Three tins", from: "Nenek", needs: "sp2", chain: true,
  brief: "She left her plate behind. I’ve got a feeling she’s never left anything behind in her life.",
  open: (p) => p.flags.has("sp2"),
  steps: [
    { text: "Take Nenek’s plate back, up the lane next to the coffee shop", at: { scene: "lane", npc: "nenek" }, done: f("tr-back") },
    {
      text: "Bring each of the three tins to the right person",
      at: (p) =>
        !p.flags.has("tin-tenma") ? { scene: p.flags.has("tenma-met") && p.flags.has("case-name") ? "street" : "archive", npc: "tenma" }
        : !p.flags.has("tin-302") ? (p.flags.has("case-flat") ? { scene: "street", npc: "ashley" } : { scene: "street", prop: "rusun" })
        : { scene: "street", x: 1210, y: 404 },
      count: (p) => [WHO.filter((id) => p.flags.has(`tin-${id}`)).length, 3],
      done: (p) => all(p.flags),
    },
    { text: "Take the empty tins back to Nenek", at: { scene: "lane", npc: "nenek" }, done: f("tins") },
  ],
};

// What came of it, said some other evening.
const later = (...need) => (k) => k.flags.has("tins") && k.flags.has("r3") && need.every((n) => (n[0] === "!" ? !k.flags.has(n.slice(1)) : k.flags.has(n)));
export const since = {
  tenma: [[later(), `[shy] I went up to say thank you. She asked if I’d eaten. I said yes. She looked at me.
    > And?
    [warm] I’d eaten again before I got back down the stairs.`]],
  courier: [[later(), `[excited] I sat down again! On my own! Nobody told me to!
    > How long?
    [smug] Six minutes! ... I was looking at my watch for four of them.`]],
  nenek: [
    [later("!case-flat"), `[calm] I knocked. At the bottom, for those two.
      > And?
      [shy] The basket came down before I’d finished.`],
    [later("case-flat"), `[calm] I knocked at 302.
      > And?
      [shy] She had it open before I’d put my hand down. She’d been standing there.`],
  ],
  ashley: [[later("case-flat"), `[smug] The soup lady knocks now.
    > Does she?
    [excited] TWICE! Andy opened it with the spoon already in his hand!`]],
};
