// The eleventh night. For ten of them nobody on this street has met him, and
// then a cat goes out through a door. Skipped with one button, played in four
// minutes.
import { isMet, friends } from "./bonds.js";

// Out on the street, asking strangers.
export const asking = (k) => k.flags.has("pro-seen") && !k.flags.has("pro");
export const asked = (flags) =>
  Object.keys(friends).filter((id) => isMet(id, flags)).length +
  ["ciri", "sebastian"].filter((id) => flags.has(`pro-${id}`)).length;

const ASK = `> Excuse me. Have you seen a cat? White. Small. Disappointed.`;
// What each of them says about the cat, before anybody has said a name.
const SEEN = {
  cook: `[excited] White? Fast? It took ONE STICK and it looked me in the EYE!
    > That’s the one. I’ll pay for the stick.
    [curious] Hang on. I know that order. Ten past two, extra sauce, hand out of a sleeve. That’s YOU?`,
  barista: `[calm] A cat came in, looked at the chairs, and left. I respected it.
    > Which way?
    [calm] Out. That’s all I’ve got. It didn’t have coffee.`,
  courier: `[excited] White one! Passed me! On the LEFT! Nobody passes me on the left!
    > Which way was it going?
    [happy] Down! To the water! It didn’t even signal!`,
  nurse: `[tired] I’ve seen a small white blur. I thought it was my eyes, honestly.
    > It’s a cat. It’s mine. Well. I’m its.
    [warm] It went over the road. It looked both ways. Better than most of my patients.`,
  guard: `[worried] Halt. A cat. Description?
    > White. About this big. Judging you.
    [scared] That was a CAT? I’ve written “small ghost” in the log. In PEN.`,
  fisher: `[calm] Hm. Cat.
    > You’ve seen it?
    [calm] By the red box. Same place as the other one.
    > The other cat?
    [calm] The man.`,
  nenek: `[warm] A little white one? It’s sitting by the letterbox, nak, straight as a schoolteacher.
    > Thank you. I’ve been up and down the whole street.
    [curious] That’s where that poor man stands, too. Every night. With his hood up.`,
  driver: `[excited] It asked me for a lift! It sat ON the bike! I said where to, and it got off again!
    > It does that.
    [happy] So do most of my customers!`,
  photographer: `[smug] I’ve got it on film. One white line, very low, entirely sure of itself.
    > Can I see where it was going?
    [calm] Left of frame. Everything good leaves on the left.`,
  student: `[scared] Is it a statistically significant cat?
    > It’s one cat.
    [sad] Then I can’t say anything about it. It went out when the door opened.`,
  archivist: `[calm] Lower your voice. ... A cat. In here? It would have had to sign.
    > It doesn’t sign things.
    [curious] Nobody does. Try the street.`,
};
// Two people who don’t live here either.
const LOST = {
  ciri: `${ASK}
    [curious] White, and walks as if it paid for the road?
    > That’s the one.
    [happy] It looked at my sword and it yawned. I’ve met kings with less nerve. It went down towards the water.
    + pro-ciri`,
  sebastian: `${ASK}
    [worried] Kid, it’s two in the morning and there’s a cat loose, and you’re the one who looks scared.
    > It’s never been out on its own.
    [tired] ... Neither have you, by the look of it. Red mailbox, on the sea side. It’s been staring at it for ten minutes.
    + pro-sebastian`,
  theresa: `[warm] There you are. Eleven nights running.
    > I can only stay a minute. I’m busy.
    [curious] You said that last night. Then you sat here for two hours and looked at the bread.
    (She puts a plate down. It’s hot. She must have started before I came in.)
    [warm] Have you eaten?
    > I’m busy.
    (My stomach answers for me. A goose outside looks up.)
    [laughing] Well, one of you is honest!
    ? I’ll eat later. => [calm] Later. It’s always later with you. The bread doesn’t know what that means.
    ? What is it? => [happy] Lentils. It isn’t a trap. It’s supper. People have it.
    [curious] And your hand’s in that pocket again.
    > It’s cold.
    [calm] You’re standing next to the oven, Sebas.
    > ... It’s a cold pocket.
    [warm] All right. It’s a cold pocket.
    (A bell rings, a long way off. It’s my own front door.)
    > That’s my door. Nobody else lives there.
    [surprised] Then who’s opening it?
    + pro-eat`,
};
// Read by talk.js, next to everybody’s stamps.
export const strange = (id, hello) =>
  SEEN[id]
    ? { when: (k) => asking(k) && !isMet(id, k.flags), text: `${ASK}\n${SEEN[id]}\n${hello}\n+ met-${id}` }
    : null;
export const lost = (id) =>
  LOST[id]
    ? {
        kind: "pro",
        when: id === "theresa"
          ? (k) => k.flags.has("pro-on") && !k.flags.has("pro-eat") && !k.flags.has("pro")
          : (k) => asking(k) && !k.flags.has(`pro-${id}`),
        text: LOST[id],
      }
    : null;

// What the bar in the corner says while it lasts.
const past = (id) => (p) => p.flags.has(id) || p.flags.has("pro");
export const opening = {
  id: "pro",
  kind: "main",
  title: "The eleventh night",
  brief: "It’s Thursday, 2:14, again. Then the cat went out.",
  open: (p) => p.flags.has("pro-on"),
  steps: [
    { text: "Go into the mill, through the console", at: { scene: "home", x: 172, y: 302 }, done: past("pro-eat") },
    { text: "See who opened my front door", at: { scene: "home", x: 256, y: 300 }, done: past("pro-out") },
    { text: "Go out after Lyusha", at: { scene: "street", x: 544, y: 240 }, done: past("pro-seen") },
    {
      text: "Ask two people if they’ve seen a cat",
      at: { hint: "pro" },
      count: (p) => [Math.min(2, asked(p.flags)), 2],
      done: (p) => p.flags.has("pro") || asked(p.flags) >= 2,
    },
    { text: "Look by the red mailbox", at: { scene: "street", x: 484, y: 408 }, done: past("pro") },
  ],
};
