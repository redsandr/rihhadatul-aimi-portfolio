// What they say when he finds them at home, or on the way there. Nobody here is
// at work, so nobody here is on. Told in order, like everything else, but kept
// apart from what they say at their posts.
import { trusts } from "./bonds.js";
import { seated } from "./town/seats.js";

const real = (id) => (k) => trusts(id, k.flags);
const gave = (id) => (k) => k.flags.has(`gift-${id}`);

export const athome = {
  cook: {
    chat: [
      [null, `[happy] You found the kitchen! Mind your head. My wife’s asleep, so I’m shouting quietly.
        > This is quietly?
        [warm] This is as low as it goes.`],
      [null, `> Is the stall all right without you?
        [worried] It’s only for a minute. The fisherman’s listening to the coals.
        [calm] That night I came to your door, I ran all the way back. I thought they’d be out.
        > Were they?
        [curious] No. They were just sitting there, being red. I looked at them for a while.`],
      [real("cook"), `> You’ve got six plates out. Who’s coming?
        [calm] Whoever comes.
        > You could sit down with one.
        [shy] When I sit, somebody gets up to help me. So I don’t sit.`],
    ],
    asks: [
      ["Where’s the kitchen door?", `[laughing] Gone! I took it off when my son was small. He kept shutting it with me outside.
        [warm] Now nobody has to knock.`],
      ["Do you cook at home too?", `[calm] Rice, mostly. My son ate four sticks last week, and he said “it’s all right”.
        [worried] All right. I’ve tasted everything twice since then.`],
    ],
    rest: [[null, "[happy] Sit, sit! Not there, that’s the marinade."]],
  },
  barista: {
    chat: [
      [null, `[calm] You came up the back way.
        > Is this where you go?
        [calm] Between the cups and the washing-up. The wall’s warm from the kitchen.`],
      [real("barista"), `> Is that your window? With the curtain?
        [calm] Yes. It sticks halfway.
        > I could have a look at it.
        [calm] It’s stuck there for nine years. I’d only stand there and wonder what was different.`],
      [gave("barista"), `[warm] I’ve got two cups up there now. I used to keep both of them downstairs.
        > Do you use yours?
        [shy] In the mornings. It’s a big cup. It takes a while.`],
    ],
    asks: [
      ["How many steps is it up there?", `[calm] Nineteen. I count them going up. I don’t know why I don’t count them coming down.`],
      ["Is it quiet, living over the shop?", `[calm] The tap runs. Somebody always has a pot on. I’d call it quiet.`],
    ],
    rest: [[null, "[calm] Two more minutes."]],
  },
  guard: {
    chat: [
      [null, `[surprised] Resident or visitor?
        > Visitor.
        [happy] Then I can write something down. The last visitor was a goat.`],
      [(k) => !trusts("guard", k.flags), `> What are those papers on the line?
        [worried] Reports. They got wet.
        > All of them?
        [shy] It was a wet month.`],
      [real("guard"), `> Those aren’t reports, on the line.
        [scared] They’re drying. Don’t look at the second one, I had trouble with the sea.
        > I like the second one.
        [shy] ... You may look at it for a minute.`],
      [gave("guard"), `[shy] The third one’s the lamp. The way you said. Leaning.
        > There’s somebody standing by the mailbox.
        [calm] There usually is.`],
    ],
    asks: [
      ["Who has the watch tomorrow?", `[calm] I do. And the day after. There used to be four of us. One moved away, one has a knee, and one bought a television.`],
      ["What do you do when nothing happens?", `[calm] I write that nothing happened. You have to be sure, though. It takes most of the night to be sure.`],
    ],
    rest: [[null, "[calm] All quiet, up here."]],
  },
  nenek: {
    chat: [
      [null, `[smug] I’ve been sitting here since you came up the stairs. You looked at everything else first.
        > I didn’t see you.
        [calm] No. People don’t, when you’re old. I’ve heard some very interesting things that way.`],
      [null, `> Six chairs?
        [warm] For whoever comes.
        > Do they?
        [calm] One at a time. I’ve never needed all six.`],
      [real("nenek"), `[calm] When the wind’s right you can hear the harbour from here. Ropes, mostly.
        > And when it isn’t?
        [warm] Then I hear Bang Zul.`],
    ],
    asks: [
      ["What are you knitting?", `[calm] I’ll know when it’s finished. That’s how I did my last three.`],
      ["Isn’t it a lot of stairs for you?", `[laughing] It’s forty-one, and I’ve never hurried on one of them. The stairs aren’t the trouble, nak. It’s everybody watching me do it.`],
    ],
    rest: [
      [(k) => seated(k.flags).length > 0, "[warm] Sit, nak. Not that one, somebody’s left their things on it."],
      [null, "[warm] Sit, nak. Any of them."],
    ],
  },
  student: {
    chat: [
      [null, `[scared] I’m not on a break! I’m letting it rest. Like dough.
        > Does that work?
        [tired] It hasn’t risen yet.`],
      [null, `> Is that your light up there?
        [shy] The desk one. If I turn it off, people think I’ve finished, and then they congratulate me.`],
      [real("student"), `> Why’s there only one shoe outside your door?
        [worried] The other one’s inside. I was on my way out, and then I thought of a sentence.
        > When was that?
        [shy] ... Is it still Thursday?`],
    ],
    asks: [
      ["How many pages is it now?", `[tired] Fewer than yesterday. They’re better, though. Both of those are true.`],
      ["Do you ever see the others up here?", `[warm] Somebody leaves rice on my step. I’ve never seen who. I wash the plate and put it back, and then there’s rice on it.`],
    ],
    rest: [[null, "[shy] Sorry. I’ve got a sentence open."]],
  },
  courier: {
    chat: [
      [null, `[worried] It says “up the stairs, behind”. Behind WHAT?
        > What’s the name on it?
        [scared] There isn’t one! There’s a drawing of a cup!
        > That’ll be the coffee shop. Back door, down there.
        [surprised] I’ve been up here four times. I ran past it four times.`],
    ],
    asks: [],
    rest: [[null, "[scared] Can’t stop! I’ve stopped! I’m going!"]],
  },
};
// On the stairs with somebody who's walking with him.
export const together = {
  ciri: [[(k) => k.scene === "lane", `[curious] Who lives up here?
    > Everybody I know, nearly.
    [calm] And all the doors are open. I keep looking for who’s guarding it.
    > That’s him, up there. With the torch.
    [warm] Then it’s in good hands.`]],
  theresa: [[(k) => k.scene === "lane", `[surprised] They hang everything out together? On one line?
    > It’s the only line.
    [calm] I’ve got a whole yard for mine, and it’s one apron.
    ...
    [happy] That sheet wants turning. No, leave it. It isn’t mine. ... It’s only that corner.`]],
};
// Heard in passing.
const any = () => true;
export const upstairs = {
  lane: [
    [any, `barista: [calm] You left the tap running.
      guard: [worried] I didn’t. I’ve got it written down that I didn’t.
      barista: [calm] What time?
      guard: [shy] ... Before it was running.`],
    [any, `cook: [happy] Who wants rice?
      student: [shy] I’ve had some, thank you.
      cook: [curious] When?
      student: [tired] That’s a good question.`],
    [any, `nenek: [smug] Your sock’s on the line again. The one sock.
      student: [worried] I know. I’m looking for the other one.
      nenek: [warm] Wear them odd, nak. Who’s checking?`],
    [any, `guard: [calm] Everything in order, Nenek?
      nenek: [laughing] I’m eighty-one, it’s dark, and I’m sitting outside in my slippers. Yes.`],
    [any, `cook: [excited] Coffee! Is there coffee?
      barista: [calm] Downstairs.
      cook: [sad] That’s a long way down.
      barista: [calm] It’s fourteen steps.`],
  ],
};
