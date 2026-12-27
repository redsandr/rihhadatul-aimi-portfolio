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
    > She’s a cat. She’s mine. Well. I’m hers.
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
    > She does that.
    [happy] So do most of my customers!`,
  photographer: `[smug] I’ve got it on film. One white line, very low, entirely sure of itself.
    > Can I see where it was going?
    [calm] Out of the left of the frame. I was changing the film.`,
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
    > She’s never been out on her own.
    [tired] ... Neither have you, by the look of it. Red mailbox, on the sea side. She’s been staring at it for ten minutes.
    + pro-sebastian`,
  theresa: `[warm] Have you eaten?
    ? Not yet. => [happy] There. That’s all I wanted to know.
    ? Later. => [warm] It is later, Sebas. Look at the time.
    (I pick up the spoon. It’s hot. She must have started before I came in.)
    + pro-spoon
    > What is it?
    [happy] Lentils. Eat, before it’s cold.
    > I can only stay a minute. I’m busy.
    [curious] You said that last night. Then you stood by the stone for two hours and looked at the bread.
    (Last night. I try to think of last night, and all I get is Thursday.)
    (My stomach makes a noise. Outside, a goose answers it.)
    [laughing] Well, one of you is honest!
    [curious] And that hand’s in that pocket again.
    > It’s cold.
    [calm] You’ve a hot supper right in front of you.
    > ... It’s a cold pocket.
    [warm] All right. It’s a cold pocket.
    (A bell rings, a long way off. It’s my own front door.)
    > Mm. That’s my door. Nobody else lives there.
    [surprised] Then who’s opening it?
    + pro-eat`,
};
// She has a question, but not for somebody who’s standing up.
export const standing = {
  kind: "sit",
  when: (k) => k.flags.has("pro-on") && !k.flags.has("pro-sit") && !k.flags.has("pro-eat") && !k.flags.has("pro"),
  text: "[warm] Sit first. It’s a stool, Sebas. It doesn’t want anything from you.",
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
          ? (k) => k.flags.has("pro-sit") && !k.flags.has("pro-eat") && !k.flags.has("pro")
          : (k) => asking(k) && !k.flags.has(`pro-${id}`),
        text: LOST[id],
      }
    : null;

// What the bar in the corner says while it lasts.
const past = (id) => (p) => p.flags.has(id) || p.flags.has("pro");
export const opening = {
  id: "pro",
  kind: "main",
  // He hasn't counted. Theresa has, and it's news to him.
  title: "Thursday, I think",
  // Nothing in the notes before it has happened.
  brief: (p) => (p.flags.has("pro-out") ? "Never mind what day it is. The cat’s out." : "Yesterday was Thursday as well. I’m nearly sure of it."),
  open: (p) => p.flags.has("pro-on"),
  steps: [
    { text: "Go into the mill, through the console", at: { scene: "home", x: 172, y: 302 }, done: (p) => p.flags.has("pro-plate") || past("pro-eat")(p) },
    { text: "Sit down at Theresa’s table", at: { scene: "mill", x: 468, y: 292 }, done: past("pro-eat") },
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

// The friend out of town: four messages in two years, the last one on that
// Wednesday. Made up, like everybody here, and named in this one place.
export const FRIEND = "Ilham";

// Two evenings before any of that. What the corner says on a normal Tuesday.
const did = (id) => (p) => p.flags.has(id);
const at = (x, y) => ({ scene: "tuesday", x, y });
export const tuesday = {
  id: "tue",
  kind: "main",
  title: "Tuesday",
  brief: "Work, a cat, and noodles.",
  open: (p) => p.flags.has("tue") && !p.flags.has("tue-end"),
  steps: [
    { text: "Feed Lyusha", at: at(280, 312), done: did("tue-bowl") },
    { text: "Make yourself something as well", at: at(398, 330), done: (p) => p.flags.has("tue-cup") || p.flags.has("tue-box") },
    { text: "Go through the shoebox on the desk", at: at(150, 148), done: did("tue-box") },
    { text: "Get the sixth receipt back", at: at(252, 244), done: did("tue-last") },
    { text: "The evening’s yours. Lyusha’s waiting", at: at(286, 246), done: (p) => p.flags.has("tue-string") || p.flags.has("tue-tv") },
    { text: "Look out of the window", at: at(314, 331), done: (p) => p.flags.has("tue-window") || p.flags.has("tue-tv") },
    { text: "Play something", at: at(172, 302), done: did("tue-tv") },
    { text: "Go to bed. Or check it again", at: at(424, 262), done: did("tue-end") },
  ],
};
const on3 = (x, y) => ({ scene: "wednesday", x, y });
export const wednesday = {
  id: "wed",
  kind: "main",
  title: "Wednesday",
  brief: "Tyre bills, and a message from a friend.",
  open: (p) => p.flags.has("tue-end") && !p.flags.has("wed-end"),
  steps: [
    { text: "Something’s come in on the computer", at: on3(380, 138), done: did("wed-invite") },
    { text: "Get the tyre papers from the other desk", at: on3(150, 148), done: did("wed-papers") },
    { text: "Answer the ones who pay", at: on3(380, 138), done: did("wed-inbox") },
    { text: `Write back to ${FRIEND}`, at: on3(380, 138), done: did("wed-reply") },
    { text: "Order something to eat", at: on3(380, 138), done: did("wed-order") },
    { text: "There’s somebody at the door", at: on3(256, 326), done: did("wed-sate") },
    { text: "Eat it while it’s hot", at: on3(424, 262), done: did("wed-ate") },
    { text: "The phone’s still lit", at: on3(354, 278), done: did("wed-phone") },
    { text: "Go to bed", at: on3(424, 262), done: did("wed-end") },
  ],
};
const on4 = (x, y) => ({ scene: "thursday", x, y });
export const thursday = {
  id: "thu",
  kind: "main",
  title: "Thursday",
  brief: "One page, one letter, and a mailbox.",
  open: (p) => p.flags.has("wed-end") && !p.flags.has("thu-end"),
  steps: [
    { text: "Read the CV once more", at: on4(150, 148), done: did("thu-cv") },
    { text: "Fold it up with the letter", at: on4(150, 148), done: did("thu-fold") },
    { text: "Pause the games", at: on4(172, 302), done: did("thu-pause") },
    { text: "Go out and post it", at: on4(240, 325), done: did("thu-out") },
    { text: "Wait for him", at: on4(300, 328), done: did("thu-storm") },
    { text: "He’s back", done: did("thu-home") },
    { text: "Cross off Thursday", done: did("thu-g1") },
    { text: "Lift the papers", done: did("thu-g2") },
    { text: "Wait for him", at: on4(268, 316), done: did("thu-end") },
  ],
};
// Which of the days before the eleventh night it is, if it still is one.
export const dayOf = (flags) => {
  if (flags.has("pro") || flags.has("pro-on")) return null;
  if (flags.has("tue") && !flags.has("tue-end")) return tuesday;
  if (!flags.has("tue-end")) return null;
  return flags.has("wed-end") ? thursday : wednesday;
};
