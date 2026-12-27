// Everything people say. The townspeople and their stories are fiction, and
// none of it may state a new fact about Sebas: facts belong in content.js.
// The guests are fan tributes; every line here is written for this game.
//
// A talk is played in order and remembered. One line per bubble:
//   plain text   the person speaks        > text       Sebas speaks
//   name: text   someone else joins in    ? a => b     Sebas picks a, they say b
//   + flag       something is now true     ~ fx         something moves
//   [mood] opens a line, and @flag after an answer is remembered.
//   ?! only when Sebas is brave tonight, ?~ only when he's shy
//   ?x a wrong answer: they say so, and the question stands. ?x-flag or ?-flag
//   leaves an answer out once that flag is set.
import { arcs, outside } from "./arcs.js";
import { exchanges } from "./chatter.js";
import { longer } from "./guests.js";
import { table } from "./supper.js";
import { parcels } from "./bag.js";
import { canPrep } from "./skewers.js";
import { lost, standing, strange } from "./prologue.js";
import { RAINY } from "./town/rain.js";
import { UNDERFOOT } from "./town/ground.js";
import { closeness, isHurt, isMet, friends, milestones, nameIn, nerveOf, offers } from "./bonds.js";
import { lives } from "./lives.js";
import { readers, without } from "./after.js";
import { missed } from "./missed.js";
import { athome, together, upstairs } from "./homes.js";
import { fallen, later as second, low, overheard as murmurs } from "./later/index.js";
import { MUST, early, held } from "./order.js";
import { newcomers, overheard, tales } from "./tales.js";

const has =
  (...ids) =>
  (k) =>
    ids.every((id) => k.flags.has(id));
const but = (yes, no) => (k) => (!yes || k.flags.has(yes)) && !k.flags.has(no);
const done = (id) => (k) => k.done.has(id);
const several = (n) => (k) => k.done.size >= n;
const any = () => true;
const tidy = (s) =>
  s
    .trim()
    .replace(/'/g, "’")
    .replace(/"([^"]*)"/g, "“$1”");
const NAMES = Object.keys(lives).join("|");
const OTHER = new RegExp(`^(${NAMES}): (.*)$`);
// "[happy] Eat! @cook-fed" is a mood, a line, and something to remember.
export function voiced(raw) {
  const [, mood, body, flag] = raw
    .trim()
    .match(/^(?:\[(\w+)\] ?)?(.*?)(?: @([\w-]+))?$/);
  return { text: tidy(body), ...(mood && { mood }), ...(flag && { flag }) };
}
export function parse(text) {
  const out = [];
  for (const raw of text.trim().split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line[0] === "+") out.push({ flag: line.slice(1).trim() });
    else if (line[0] === "~") out.push({ fx: line.slice(1).trim() });
    else if (line[0] === "?") {
      const [mark, how, unless] = line.match(/^\?([!~x])?(?:-([\w-]+))?/);
      const nerve = { "!": "brave", "~": "shy" }[how];
      const [a, b] = line.slice(mark.length).split("=>");
      const last = out.at(-1);
      // The answer may come from somebody else at the table.
      const m = b.trim().match(OTHER);
      const pick = [tidy(a), m ? { who: m[1], ...voiced(m[2]) } : voiced(b), nerve, how === "x", unless];
      if (last?.picks) last.picks.push(pick);
      else out.push({ picks: [pick] });
    } else if (line[0] === ">")
      out.push({ who: "sebas", ...voiced(line.slice(1)) });
    else {
      const m = line.match(OTHER);
      out.push(m ? { who: m[1], ...voiced(m[2]) } : voiced(line));
    }
  }
  return out;
}
const talks = (list) =>
  list.map(([when, text, now]) => ({ when: when || any, lines: parse(text), now }));
const person = (name, { key = [], chat = [], asks = [], rest = [] }) => ({
  do: [],
  name,
  key: talks(key),
  chat: talks(chat),
  asks: asks.map(([q, a, when]) => ({
    q: tidy(q),
    lines: parse(a),
    when: when || any,
  })),
  rest: rest.map(([when, text]) => ({ when: when || any, lines: parse(text) })),
});

// The detective's first words to him. If the old fisherman sent him, he has a
// question, and it gets the answer a man with three live wires would give.
const castellanos = (first) => `Stay where you are. Hands where I can... No, forget it. You're just a kid with a flashlight.
        ${first}
        > I live here.
        Sebastian. Castellanos. Krimson City Police.
        > ... Sebastian. Really?
        You say that like it's a clue.
        > I'll tell you later. It's been a long night for coincidences. What are you doing at the end of my street?
        Same as always. I woke up somewhere, and it wants me dead. Somebody wired this town. Tripwire charges, three of them. One of them is in your house.
        ? In my HOUSE? => Under the window. Nice wallpaper.
        ? Can I help? => I'd say no. But my hands shake, and yours don't.
        + seb-met
        There's a needle and a green mark. Stop the needle on the mark. Don't rush it. Rushing's how I got this face.`;
export const folk = {
  // ----------------------------------------------------------- the neighbours
  cook: person("The satay cook", {
    key: [
      [
        (k) => but("t1-on", "t1-sate")(k) && !k.flags.has("t1-late"),
        `Two portions? At this hour? Who is the other one for?
        > A friend. She thinks I don't eat.
        She's right. I've seen you order rice and forget it.
        + t1-sate
        Take these. Extra sauce. Tell her the cook is on her side.`,
      ],
    ],
    chat: [
      [
        null,
        `Bang Sebas. Sit down before the smoke picks a side.
        > It always picks mine.
        Because you stand still. Smoke likes people who think too much.
        ? How's business? => Twenty sticks an hour and one complaint. The complaint was my nephew.
        ? Smells good tonight. => It smells the same every night. You're just hungrier.`,
      ],
      [
        done("sate"),
        `You put my menu on the phone! Three people ordered without shouting at me.
        > That's the idea. The menu does the talking.
        I miss the shouting a little.
        > I can add a button for that.`,
      ],
      [
        has("s-brokoli"),
        `Somebody left a broccoli in my crate. It looked at me.
        > He does that. He's one of mine.
        I don't grill things that look at me, Bang. Take him home.`,
      ],
      [
        null,
        `The secret is patience. The other secret is more charcoal.
        > In my job the secret is receipts.
        And if there's no receipt?
        > Then the secret is patience and more coffee.`,
      ],
      [
        null,
        `People say they'll share a plate. In all my years nobody has shared a plate.
        > I shared one once.
        And?
        > I had one stick. It was a long evening.`,
      ],
      [
        several(4),
        `You look like a man who has nearly finished something.
        > Two more to check, and then I sleep.
        You said that yesterday.
        > Yesterday I was estimating.`,
      ],
      [
        has("case-flat"),
        `Two new customers tonight. Very pale. The girl asked if the satay was "from around here".
        > It's chicken. Tell her it's chicken.
        I told her. She looked disappointed. The boy apologised for four minutes.`,
      ],
      [
        null,
        `My nephew says I need a logo.
        > You have one. It's the smoke.
        That's what I said! He's in design school. He cried.`,
      ],
    ],
    rest: [
      [
        several(6),
        "Six out of six, I hear. Eat something, then sleep. In that order.",
      ],
      [
        has("t1"),
        "How is your friend? The one who makes you eat. Keep that one, Bang.",
      ],
      [null, "Ten sticks or twenty? Don't say none. I'll be offended."],
    ],
  }),
  barista: person("The coffee man", {
    key: [
      [
        (k) => !k.flags.has("cups"),
        `Bang Sebas, good timing. Three regulars can't leave their posts and my legs have closed.
        The guard, the nurse, the old man by the water. Hot, please. Not warm. Hot.
        ? I'll take them. => You're a good man with a fast motorbike.
        ? What do I get? => Coffee. What else do I have?
        > Which one's whose?
        [surprised] ... Ah. I had a list. I've poured coffee on the list.
        [calm] One's got three sugars, it'd wake a statue. One's nearly all milk, for somebody who still means to sleep tonight. And one's got a pinch of salt in it. Don't make that face, somebody asks for it.
        [smug] You look at people for a living. Look at them.
        + cups
        > Three cups. If I spill one I'm writing it off.`,
      ],
      [
        (k) =>
          ["guard", "nurse", "fisher"].every((id) => k.flags.has(`cup-${id}`)),
        `All three delivered? None in your sleeve?
        > One small depreciation on the corner by the mailbox.
        I'll allow it. Next one's on the house.`,
      ],
      [
        but("umbrella", "umbrella-back"),
        `Where's my umbrella?
        > It has a hospital name tag on it.
        I was looking after it. Since March. Emotionally.
        > It's going back to its owner.
        Fine. Tell it I said goodbye.`,
      ],
    ],
    chat: [
      [
        null,
        `The usual?
        > Black, no sugar, no questions.
        One question. Is that your third or your fifth?
        > That's a question.`,
      ],
      [
        done("cognifi"),
        `You listened to all four of them? All the way?
        > Somebody has to. One of them had a source.
        Only one! I've been hearing about that "insider" since Ramadan.`,
      ],
      [
        null,
        `I pull the coffee from up here so it cools on the way down.
        > And because it looks good.
        And because it looks good. You understand branding, Bang.`,
      ],
      [
        has("s-coffee"),
        `Five cups. I should call somebody.
        > I can see the grain in the table. Individually.
        Sit. Drink water. Water is also a drink, people forget.`,
      ],
      [
        null,
        `A man asked for decaf once. We still talk about him.
        > What happened to him?
        He sleeps eight hours. Terrible thing.`,
      ],
      [
        null,
        `I count the till twice. Once for the money, once for the feeling.
        > What does the feeling say tonight?
        Short by one coffee. I think it's yours.
        > It is mine. I'll write you a receipt.`,
      ],
      [
        has("ciri-met"),
        `A woman with a sword ordered something stronger than coffee.
        > What did you give her?
        Kopi, no sugar. She said a word I don't know and asked for another.`,
      ],
    ],
    rest: [
      [
        but("cups", "cup-guard"),
        "The guard's cup is getting cold. He won't say anything. He'll just look at it.",
      ],
      [
        several(6),
        "Sun's nearly up. That's not a reason to stop, but it's a reason.",
      ],
      [null, "Sit still and look bored. You can learn anything in here."],
    ],
  }),
  archivist: person("The archivist", {
    key: [
      [
        has("go-name"),
        `You took the notice. Good. Close the door, it's a draughty subject.
        Eleven nights, one signature. Four people say they know something about him. They describe four different men.
        > Did you see him?
        I was at my desk. I am always at my desk.
        The book is on the crate. Read it like you'd read a ledger, please.`,
      ],
      [
        has("case-name"),
        `So. You know.
        > Green ink. Only one bottle in the building.
        An empty night in a visitors' book looks like a grave with no name on it. I didn't care for it.
        ? You could have signed your own name. => Then I'd have been the only visitor. This way there were two of us.
        ? I won't write it down. => Write it down. You of all people. Just write it kindly.`,
      ],
    ],
    chat: [
      [
        null,
        `Good evening, Sebas. If you take a folder out, leave a slip.
        > And if I lose the slip?
        Then leave town.`,
      ],
      [
        done("rag"),
        `You sent one of the answers back. With no quotation.
        > It wasn't in the filing.
        I could kiss you. I won't. I'll stamp something loudly instead.`,
      ],
      [
        null,
        `Everyone wants the summary. The trouble always lives in the footnotes.
        > Note 14. Always note 14.
        You have suffered. I can tell.`,
      ],
      [
        has("tear-1"),
        `There was a hole in the air next to Q. A green one.
        > I closed it.
        It took nothing. It put something back, though. Page six, volume nine. Missing since before my time.
        > I'll tell her. She'll pretend it was on purpose.`,
      ],
      [
        null,
        `Somebody filed a love letter under Fixed Assets.
        > Did you move it?
        I depreciate it once a year. It's holding its value.`,
      ],
      [
        null,
        `If the paper doesn't say it, you may not say that it does.
        > I built a whole app around that sentence.
        Did you cite me?
        > I'll add a footnote.`,
      ],
    ],
    rest: [
      [
        but("go-name", "case-name"),
        "The book is on the crate. It won't read itself. I've asked.",
      ],
      [
        null,
        "The green lamp stays on. It was on when I started, and I'm not going to be the one.",
      ],
    ],
  }),
  nurse: person("A nurse, off shift", {
    key: [
      [
        but("cups", "cup-nurse"),
        `Is that for me? Is that hot? Don't lie to a tired woman.
        > From the coffee man. Still hot, I took the corner carefully.
        [tired] Eleven hours. I'm going home, and I'm going to lie down, and nothing's going to beep. Which one's mine?
        ?x-cup-guard The one with three sugars => [worried] Dek, I'd be awake till Sunday. I want to SLEEP. Try again.
        ?x-cup-fisher The one with salt in it => [surprised] ... Is that a treatment? Who did that to a coffee? No.
        ? The one that's nearly all milk => [warm] ... Oh, that's kind. That's not even a coffee, that's a blanket.
        + cup-nurse
        I'd marry this cup.`,
      ],
      [
        but("umbrella", "umbrella-back"),
        `Wait. That's grey. That's mine! I lost it in March!
        > The coffee man has been raising it.
        Here. Take my pen. It's the only one in the hospital that works. Eleven people have tried to steal it. I'm giving it to you so they stop.
        + umbrella-back
        I blamed my whole ward for that umbrella. I made a speech.
        ? Will you tell them? => Absolutely not. They've been so polite since.
        ? You could've bought another one. => And then this one would've come back. That's how umbrellas work.`,
      ],
    ],
    chat: [
      [
        null,
        `Oh, hi. Don't mind me, I'm walking slowly on purpose.
        > Same. I'm calling it a site visit.
        It's called having no beeper. It's wonderful.`,
      ],
      [
        null,
        `On the ward we write everything down. If it isn't written, it didn't happen.
        > We say the same in audit.
        But yours stay still when you check them.
        > You haven't met my clients.`,
      ],
      [
        has("fran-met"),
        `You look upset. Not a coffee kind of upset.
        > I was in a children's ward. A game one. It wasn't kind.
        Ours is kind. We have a fish called Doctor. Come and see it when the game gets heavy.`,
      ],
      [
        null,
        `You're up late as well. The good kind of late or the other kind?
        ? The good kind. => Then I won't prescribe anything.
        ? Ask me at sunrise. => I'll be asleep at sunrise. So should you, dek.`,
      ],
      [
        null,
        `Someone thanked me with a whole papaya today.
        > That's a high honour.
        I've been carrying it in my head all evening. Also in my bag. It's heavy.`,
      ],
    ],
    rest: [
      [
        (k) => !k.flags.has("umbrella"),
        "If you ever see a grey umbrella, it's mine. I've let it go. I have not let it go.",
      ],
      [null, "Go home, Sebas. That's medical advice, and it's free."],
    ],
  }),
  courier: person("The courier", {
    key: [
      [
        but("go-box", "parcel"),
        `You read the notice? You're the one? Please be the one.
        It's got no name. No address. The tracking number is just the number four.
        > Did you shake it?
        It shook me.
        ? Give it here. => I love you. Sign nothing. I don't want it linked to me.
        ? Why is it warm? => I asked the depot. The depot hung up.
        + parcel
        > Brass corners, three rings. It's a puzzle. Somebody posted a puzzle.`,
      ],
      [
        has("case-box"),
        `You opened it. You're still here. So it was fine?
        > It has a field inside.
        A field. Like, a form field?
        > I wish.`,
      ],
    ],
    chat: [
      [
        null,
        `Can't stop, Bang! Well. I can stop a little.
        > What's in the box?
        Forty-one phone cases for one address. I don't ask.`,
      ],
      [
        null,
        `The app says "turn left into the sea".
        > And did you?
        Once.`,
      ],
      [
        null,
        `Your motorbike's a two-stroke, right? I can hear it from the bridge.
        > I hear people talk about me before I arrive.
        That's a feature, Bang.`,
      ],
      [
        several(3),
        `You walk like you're delivering something too.
        > Evidence. Six stops, no parking.
        Do they tip?
        > They stamp.`,
      ],
    ],
    rest: [
      [
        but("parcel", "case-box"),
        "Have you opened it? No, don't tell me. Tell me tomorrow. Tell me never.",
      ],
      [
        null,
        "One more drop and I'm home. I've been saying that since Tuesday.",
      ],
    ],
  }),
  guard: person("The night guard", {
    key: [
      [
        but("cups", "cup-guard"),
        `Halt. Oh, coffee. Continue.
        > From the warung. Careful, it's hot.
        [tired] I've four hours left, and I shut my eyes at that lamp post just now. Standing up. Which is for me?
        ?x-cup-nurse The one that's nearly all milk => [scared] MILK? On duty? I'd be asleep before the lid was off! Next!
        ?x-cup-fisher The one with salt in it => [worried] Salt. In coffee. ... Is this a test? I'm reporting it as a test.
        ? The one with three sugars => [surprised] THREE? ... Oh. OH. I can see the END of the STREET!
        + cup-guard
        In the log I'll write "one suspicious cup, neutralised".`,
      ],
      [
        has("case-night"),
        `Six in the morning and the building is still standing. How many blinked?
        > All of them. One waved.
        The koala. She likes you. She never waves at me.`,
      ],
      [
        but("go-night", "case-night"),
        `You'll do my shift? Listen, then.
        Two small ones and a tall one. The small ones just want your chair. The tall one doesn't like being watched, so watch him.
        > They're my own renders. I made them.
        Then you know where they're weak.
        > The koala has eleven thousand polygons and no fear.
        Desk is at the far end of the gallery. Mind the battery.`,
      ],
    ],
    chat: [
      [
        null,
        `Evening. Papers?
        > You see me every night.
        And every night you have papers. It's tradition.`,
      ],
      [
        null,
        `I check every door twice.
        > I check every number three times.
        We should form a club.
        > We'd never finish the first meeting.`,
      ],
      [
        has("seb-met"),
        `There's another Sebastian in town. Tall. Looks like he fell down a flight of stairs and then the stairs fell on him.
        > He's a detective.
        He looked at my torch and said "that won't help". Then he bought batteries for it.`,
      ],
      [
        null,
        `Quiet night. I shouldn't say that.
        > You said it.
        Then it's on both of us.`,
      ],
      [
        has("s-talion"),
        `I saw a man in full armour at the end of the road. I asked for his papers.
        > What did he do?
        He was very polite. He had papers.`,
      ],
    ],
    rest: [
      [
        null,
        "All doors locked. Except the ones that aren't. I'm aware of those.",
      ],
    ],
  }),
  fisher: person("The fisherman", {
    key: [
      [
        but("cups", "cup-fisher"),
        `Hm. Is that kopi?
        > From the warung. He says hot, not warm.
        ...
        > You're not going to tell me which one, are you.
        [calm] Forty years on a boat. You drink it how it comes up over the side.
        ?x-cup-guard The one with three sugars => [calm] Hm. No.
        ?x-cup-nurse The one that's nearly all milk => [calm] ... Do I look like a calf?
        ? The one with salt in it => [warm] Hm. ... That's it. That's her exactly.
        + cup-fisher
        Good lad. Sit. The fish aren't going anywhere. Neither am I.`,
      ],
      [
        has("s-bottle"),
        `You found the bottle, then.
        > "If found, please check again." Who wrote it?
        Sea wrote it. Sea's got nice handwriting.
        > It's my handwriting.
        Aye. Funny, that.`,
      ],
      // What he has seen from there, and not what he makes of it.
      ...[false, true].map((later) => [
        (k) => k.flags.has("pro") && !["warm-asked", "sk-on", "w2"].some((id) => k.flags.has(id)) && k.flags.has("case-seb") === later,
        `> About the red box. Somebody stands there?
        [calm] Most nights.
        > What does he do?
        [calm] Walks up to it. Stops. Goes home.
        > He doesn’t post anything?
        [calm] Not that I’ve seen.
        > ... Maybe he’s tired.
        [calm] Maybe.
        ? Do you know who it is? => [calm] He’s got a hood on. I’m looking at the water.
        ? Did you ever ask him? => [calm] No. He didn’t look like he wanted asking.
        ${later
          ? "[calm] That detective in the long coat was asking as well. You know him. Ask him."
          : "[calm] There’s a man at the far end of the road. Long coat. He watches people for a living. Ask him, if you want to know.\n> Is he still up?\n[calm] He’s busy with some wires."}
        + warm-asked`,
      ]),
    ],
    chat: [
      [
        null,
        `You're loud, for a man who says nothing.
        > I'm thinking.
        I know. So do the fish.`,
      ],
      [
        null,
        `Forty years on this wall. You know what I've caught?
        > What?
        Forty years.`,
      ],
      [
        null,
        `In your work, how do you know when you've got it all?
        > When both sides agree and nothing is left over.
        Out here something's always left over. We call it tomorrow.`,
      ],
      [
        (k) => !k.flags.has("s-bottle"),
        `Something washes up by my bucket most nights. I leave it for whoever reads.
        > I read.
        Then look down, not at me.`,
      ],
    ],
    rest: [[null, "Tide's turning. It does that. Nobody claps."]],
  }),
  nenek: person("Nenek", {
    key: [
      [
        but("go-flat", "case-flat"),
        `You're going up to 302? Good. Take your shoes off, even if they don't.
        The boy opens the door this much. The girl laughs before I've said anything.
        > Are they dangerous, Nek?
        They're thin. Thin comes first. Then we'll see about dangerous.`,
      ],
      [
        (k) => k.flags.has("case-flat") && !low(k),
        `They came down! They're sitting at the end of the road, both of them, arguing about a spoon.
        > They cut the tape themselves.
        The girl said thank you. Then she asked if I live alone. I said I have eleven grandchildren.
        > Do you?
        I do now.`,
      ],
    ],
    chat: [
      [
        null,
        `Sit, nak. You walk around like a bill nobody wants to pay.
        > It's been a long day, Nek.
        It's been a long day since you were in school. Sit.`,
      ],
      [
        null,
        `Have you eaten?
        ? Yes, Nek. => Liar. But a polite one.
        ? Not yet. => There's always a "not yet" with you children. Go to the satay man.`,
      ],
      [
        has("t1"),
        `I hear a girl from the mill made you eat bread.
        > How do you hear these things?
        I'm old. It all comes to me eventually. Is she kind?
        > Very.
        Then mend something for her. Kind people never ask.`,
      ],
      [
        null,
        `My grandson makes games. All day, clicking. Is that a job?
        > It can be. I made one, back in 2014. A scary one.
        About what?
        > My school toilets.
        Ya Allah.`,
      ],
      [
        null,
        `The sea was further away when I was a girl.
        > Everything was, Nek.
        That one's good. Did you write that down?`,
      ],
    ],
    rest: [
      [
        several(6),
        "Go to bed, nak. The town will still be here. I'll watch it.",
      ],
      [null, "Old knees, good bench. Don't rush me."],
    ],
  }),
  driver: person("The ojek driver", {
    chat: [
      [
        null,
        `Ojek, Bang? Oh, it's you. You've got your own bike now.
        > Two-stroke. Outside my place. You can look, no touching.
        I'll touch it a little.`,
      ],
      [
        null,
        `I know every shortcut in this town.
        > It's one street.
        And I know every shortcut in it.`,
      ],
      [
        has("s-ride"),
        `Was that a cat on the back of your bike?
        > It has a seat preference.
        No helmet! I'm telling the guard. I'm not. That was beautiful.`,
      ],
      [
        null,
        `Lost? You've got the face.
        > I'm following the gold dots on the ground.
        What gold dots?
        > Never mind.`,
      ],
      [
        several(2),
        `If I rated you as a passenger: five stars. You never talk.
        > I'm talking now.
        Four stars.`,
      ],
    ],
    rest: [
      [
        null,
        "If you need the far end of the road, take the bike. Your legs will write to thank you.",
      ],
    ],
  }),
  photographer: person("The photographer", {
    chat: [
      [
        null,
        `Don't move! The red light's perfect on you.
        > I'm just standing here.
        That's what makes it art. That and the price.`,
      ],
      [
        null,
        `You do 3D, no? So you make photos of things that aren't there.
        > And then I spend a week adding dust to them.
        Ha! I spend a week removing it.`,
      ],
      [
        has("phone"),
        `Is that an old phone? The camera on those was terrible. Beautiful, but terrible.
        > This one sees things that aren't there.
        They all did, before autofocus.`,
      ],
      [
        has("case-stall"),
        `You've got four photos of a toilet. Is it a series?
        > It was a school. It's a long story.
        The one with the shoes. Don't show me that one again.`,
      ],
      [
        null,
        `My "passport photo" customers never smile. I tell them, you're allowed, a little.
        > Mine came out like a man about to sign a loan.
        I took it. I remember. You asked for the invoice first.`,
      ],
    ],
    rest: [
      [
        null,
        "Your file's in the window, if you want to see how serious you look.",
      ],
    ],
  }),
  student: person("A student with a thesis", {
    chat: [
      [
        null,
        `Shh. If I stop typing I'll remember the deadline.
        > When is it?
        Don't. When were you a student?
        > Long enough ago to be useful, recently enough to feel sick right now.`,
      ],
      [
        null,
        `My supervisor wrote "interesting" in the margin. Is that good?
        ? It's good. => You hesitated.
        ? It means "prove it". => That's worse. That's so much worse. Thank you.`,
      ],
      [
        null,
        `How do you check a reference that doesn't exist?
        > You don't. You delete it, and then you apologise to the reader.
        I have eleven of those.
        > Then it's going to be a long night. I'll get you a coffee.`,
      ],
      [
        has("case-name"),
        `The archivist asked me what I saw. I just heard the pen.
        > You were the only one who said so.
        I thought I was being unhelpful.
        > You were being accurate. It looks the same from the inside.`,
      ],
    ],
    rest: [[null, "Two hundred words an hour. Deleting counts, right?"]],
  }),
  fomo: person("The one who's afraid to miss it", {
    chat: [
      [
        null,
        `Bang! You know numbers. Is it too late to buy?
        > I check books. I don't pick winners.
        So... yes?
        > So I don't know, and neither does whoever told you.`,
      ],
      [
        done("cognifi"),
        `You wrote down what I said?
        > I underlined the word that did the damage. "Everyone."
        Everyone's saying that.`,
      ],
      [
        null,
        `If it goes up tomorrow I'm going to scream. If it goes down I'm also going to scream.\n> So the price isn't the problem.`,
      ],
    ],
    rest: [
      [null, "I'm not checking it. I checked it. I'm not checking it again."],
    ],
  }),
  loss: person("The one who's holding on", {
    chat: [
      [
        null,
        `It's not a loss until I sell.
        > It's a loss. It's just shy.
        That's cruel, Bang.
        > It's bookkeeping.`,
      ],
      [
        null,
        `My wife thinks we're even.\n> Are you?\nEmotionally we're minus forty percent.`,
      ],
      [
        has("s-coffee"),
        `You're vibrating.\n> Five coffees.\nAt least something in here is going up.`,
      ],
    ],
    rest: [[null, "I bought it at the top. It was a nice view."]],
  }),
  calm: person("The one with a source", {
    chat: [
      [
        null,
        `I read the filing. The whole thing. It took two evenings.\n> I think you're my favourite person in here.\nI know. The coffee man told me.`,
      ],
      [
        done("cognifi"),
        `So you noticed. I was the only one who said where I got it.\n> "Page twelve." Best sentence of the night.`,
      ],
      [
        null,
        `They ask me what to buy. I ask them what they read. Then it gets quiet.\n> I should frame that.`,
      ],
    ],
    rest: [[null, "They'll calm down. They always do, around closing time."]],
  }),
  sure: person("The one who's never wrong", {
    chat: [
      [
        null,
        `I told them. I told all of them. Ask them if I told them.\n> When did you tell them?\nAfterwards, mostly.`,
      ],
      [
        null,
        `I've got a feeling about this one.\n> Is the feeling audited?\nThe feeling is extremely confident.`,
      ],
      [
        has("case-inside"),
        `You look like you've seen a ghost.\n> A remainder.\nIs that a stock?`,
      ],
    ],
    rest: [[null, "I'm never wrong. Sometimes the market is early."]],
  }),
  cat: person("Lyusha", {
    key: [
      [
        (k) => k.flags.has("pro") && !k.flags.has("s-cat"),
        `Mrrp.\n> Lyusha. You've been asleep since lunch.\nMrrrrrp.\n> Fine. Come and supervise.\n+ s-cat\n(She has decided to come along. Say so if you'd rather she stayed in.)`,
      ],
    ],
    chat: [
      [
        null,
        `(She puts one paw on the trial balance.)\n> Don't. That took me all evening.\n(She puts down the other paw.)`,
      ],
      [
        has("s-ride"),
        `(She looks at the motorbike key. Then at you.)\n> One lap. Then I work.`,
      ],
    ],
    rest: [
      [(k) => k.vars.cat === "home", "(She opens one eye. The bed is warm. There is room for one, and that one is her.)"],
      [null, "Prrrrrrrr."],
    ],
  }),

  // --------------------------------------------------------------- flat 302
  andrew: person("Andrew", {
    key: [
      [
        (k) => !k.flags.has("flat-met"),
        `That's far enough. Who sent you? The building? The water company?
        > Your neighbour. She thinks you stopped eating.
        ashley: Ooh, a visitor! He's got both his arms and everything!
        andrew: Ignore her. I've been trying to for twenty years.
        ashley: You love me.
        andrew: I'm legally adjacent to you.
        > The door's taped from outside. Nine days, she said.
        andrew: Eleven. Power's out, the tins won't open, and she keeps talking to the pot.
        ashley: The pot listens, Andy.
        andrew: Don't call me that.
        ? What do you need? => A fuse. Something to open a tin. Salt, if you want to be fancy about it.
        ? What's in the pot? => Nothing. ... Don't look at me like that. Nothing you'd like to hear about.
        + flat-met
        ashley: It's all in this room somewhere. We looked. Well, he looked. I supervised.`,
      ],
      [
        (k) =>
          ["fuse", "salt", "opener"].every((id) => k.flags.has(`flat-${id}`)) &&
          !k.flags.has("case-flat"),
        `You found all of it. In our flat. In four minutes.
        > The opener was under a pillow.
        andrew: ...Leyley.
        ashley: What? It's sharp! I sleep better!
        + flat-fed
        > Let there be light. And noodles.
        ashley: He cooks, he fixes things, he isn't crying. Andy, can we keep him?
        andrew: No. We're not keeping people. We've talked about keeping people.
        > I'll let you two eat. The tape comes off from this side too, you know. It's just tape.
        andrew: ...Huh.
        ashley: Eleven days, Andy.
        andrew: Not one word.
        + case-flat
        + tape-flat
        ashley: Take my tape! It's a good one. It's about us. Well, it isn't, but I've decided.`,
      ],
    ],
    chat: [
      [
        has("case-flat"),
        `Outside is loud. I'd forgotten.
        > You'll get used to it. There's coffee.
        andrew: Is there somewhere she can't follow me?
        ashley: No!
        andrew: Thought so.`,
      ],
      [
        has("case-flat"),
        `You check things for a living. So you'd notice if somebody's story didn't add up.
        > Usually.
        andrew: Hypothetically, how long before you'd say something?
        ? Depends who it hurts. => Good answer. Annoying, but good.
        ? I'd ask you first. => That's worse. That's a much better threat than you think it is.`,
      ],
      [
        has("case-flat"),
        `She was a horrible kid, you know. I did her homework. I did her apologies.
        > And now?
        andrew: Now she does her own homework.
        ashley: I do NOT.`,
      ],
    ],
    asks: [
      [
        "Why do you hate being called Andy?",
        `Andy did what he was told.\n> And Andrew?\nAndrew complains first.`,
      ],
      [
        "Are you two all right?",
        `Define "all right".\n> Fed, awake, not taped in.\nThen, for the first time in a while, technically, yes.`,
        has("case-flat"),
      ],
      [
        "What did you do before this?",
        `Looked after her. It's not a job, it just has the hours of one.`,
      ],
      [
        "Do you ever sleep?",
        `Do you?\n> Fair.\nThere's a circle of people who look like us. We should get a discount somewhere.`,
      ],
    ],
    rest: [
      [has("case-flat"), "If she asks, I went that way. Any way. Pick one."],
      [
        null,
        "A fuse, a tin opener, salt. It's one room. How far can they have gone.",
      ],
    ],
  }),
  ashley: person("Ashley", {
    key: [
      [
        (k) => !k.flags.has("flat-met"),
        `Andy! Andy, there's a man! He came through the DOOR!
        andrew: I can see him. Stop pointing.
        > Your neighbour sent me. She's worried about you.
        ashley: Aww. Is she the one who smells of soup?
        andrew: Ashley.
        ashley: It's a compliment! I'd give anything to smell of soup.
        > What do you two need?
        andrew: Light. Food. A new sister.
        ashley: A fuse, a tin opener and salt! See, I listen.
        + flat-met
        ashley: It's all in here somewhere. If you find anything weird under the pillow, that's his.
        andrew: It is not mine.`,
      ],
      [
        (k) =>
          ["fuse", "salt", "opener"].every((id) => k.flags.has(`flat-${id}`)) &&
          !k.flags.has("case-flat"),
        `You FOUND them! All three! I'm going to remember your face forever.
        > That sounds like a threat.
        ashley: It can be both!
        + flat-fed
        andrew: Light's on. God. I'd forgotten what the carpet looks like.
        ashley: Don't look at the carpet.
        > Eat. Then try pulling the tape from your side.
        andrew: ...It just comes off?
        ashley: Eleven days, Andy. You said it was "sealed".
        andrew: It LOOKED sealed.
        + case-flat
        + tape-flat
        ashley: Here, take my tape. It's soft, until it isn't. Like me!`,
      ],
    ],
    chat: [
      [
        has("case-flat"),
        `Sebas! Sebas, tell Andy he's wrong.
        > About what?
        ashley: Doesn't matter!
        andrew: See what I live with.`,
      ],
      [
        has("case-flat"),
        `Do you have a sibling?
        ? Is this a trick? => Everything's a trick. Answer anyway!
        ? Why do you ask? => I'm collecting data. Andy says I should have a hobby.
        ashley: Because if you leave, they have to follow you. That's how it works.
        > I don't think that's how it works.
        ashley: It is if you do it properly.`,
      ],
      [
        has("case-flat"),
        `I like your face. It says "I'm tired" but politely.
        > I'm working late.
        ashley: On what?
        > Making sure the numbers are telling the truth.
        ashley: And if they're lying?
        > I ask them again.
        ashley: Ooh. You're scarier than us.`,
      ],
    ],
    asks: [
      [
        "What were you laughing about?",
        `When? Before you came, or when you came?\n> Either.\nI was imagining the landlord's face. All of it.`,
      ],
      [
        "Doesn't your brother ever rest?",
        `He rests when I'm asleep. So I don't sleep much. I'm generous like that.`,
      ],
      [
        "Is it true about the pot?",
        `It was noodles! It was ALWAYS noodles. You all have such dark little minds.\n> You named the pot.\nGerald has feelings.`,
        has("flat-met"),
      ],
      [
        "What do you want, really?",
        `For nobody to leave.\n> That's a lot to ask.\nI know. That's why I don't ask.`,
        has("case-flat"),
      ],
    ],
    rest: [
      [
        has("case-flat"),
        "Come back later! Or don't! I'll be here! So will Andy! He doesn't get a choice!",
      ],
      [null, "Any luck? Hurry up, Andy's doing the face."],
    ],
  }),

  // ---------------------------------------------------------------- Theresa
  theresa: person("Theresa", {
    key: [
      [
        (k) => !k.flags.has("t1-on") && (k.flags.has("pro") || !k.flags.has("pro-on")),
        `Mind the step, it bites. Oh, it's you. You ran off with my spoon.
        > My cat was outside.
        I know. You said “my cat” with your mouth full, and then there was only a door swinging. Did you find her?
        > She was sitting by the mailbox. She was fine.
        And you? That was half a plate of lentils, and I'll wager it's all you've had since yesterday.
        ? I had coffee. => Coffee isn't supper. Coffee's what you have instead of admitting you've missed it.
        ? Half a plate's a lot. => For a hen.
        I've bread in the oven. Fetch something warm to go with it, from that smoky fellow in your town, and we'll do it again. To the END of the plate, this time.
        > You don't have to look after me, you know.
        I know. That's why it's called kindness and not work.
        + t1-on`,
      ],
      [
        but("t1", "t2-on"),
        `There. You've got a colour again. I was beginning to think you were a drawing.
        > Technically...
        Hush. Will you do something for me, now you can stand?
        > Anything that isn't dancing.
        Three sacks of grain, from the cart to the stone. Uncle's back has given up and mine is considering it.
        ? Sit down. I'll do it. => Nobody's said that to me in this yard before. All right. I'll sit.
        ? What do you do when I'm not here? => I carry them. But you asked, and that's lighter already.
        + t2-on
        The sluice is the lever by the stone. Don't put your fingers anywhere you like them.`,
      ],
      [
        but("t2", "t3-on"),
        `Listen to it turn. That's tomorrow's bread, that sound.
        > I like that it only does one job.
        You've got that crease again, here. Does your head hurt?
        ? A little. => "A little." You'd say "a little" with an arrow in you.
        ? It's just the screens. => I don't know what those are, but I know they're not good for you.
        My mother made a tea for that. Three things, no berries. White petals with a yellow button. Toothed leaves on a square stem. And crinkled leaves that smell of lemon.
        > And if I pick the wrong one?
        Then don't drink it. I'd like to keep you.
        + t3-on`,
      ],
      [
        (k) =>
          ["daisy", "mint", "balm"].every((h) => k.flags.has(`t3-${h}`)) &&
          !k.flags.has("t3") && k.flags.has("t3-nettle"),
        `Let me see. Chamomile, mint, balm. And all your fingers.
        > The nettle and I have come to an agreement.
        Give me your hand. ... There. Dock leaf. Better?
        > Better. Thank you.
        + t3
        Drink it slowly. I won't talk. You don't have to either.`,
      ],
      [
        (k) =>
          ["daisy", "mint", "balm"].every((h) => k.flags.has(`t3-${h}`)) &&
          !k.flags.has("t3"),
        `Let me see. Chamomile, mint, balm. ... And not a mark on you.
        > You said no berries, and square stems. I checked the stems.
        [surprised] You LISTENED. Do you know how long it's been since I said a thing once?
        > I check things. It's most of what I do.
        [warm] Then check this. Is it too hot?
        > ... No. It's just right.
        + t3
        [warm] Drink it slowly. I won't talk. You don't have to either.`,
      ],
      [
        but("t3", "t4-on"),
        `[worried] Can I tell you something, and you don't fix it?
        > I can do that. It's hard for me, but I can do that.
        [sad] Those three crosses by the fence. My family. Skalitz. I say their names at night so they're not only written down somewhere.
        > Do you want company, or do you want quiet?
        ... Company. The wind blows the candles out before I get to the third. Would you light them for me?
        ? Of course. => Take your time. They've got plenty.
        ? Would you tell me their names? => When they're lit. I'll tell you all three.
        + t4-on`,
      ],
      [
        (k) =>
          [1, 2, 3].every((n) => k.flags.has(`t4-${n}`)) && !k.flags.has("t4"),
        `All three. They've not been lit together since spring.
        > I'll stand here as long as you like.
        My father hummed when he counted sacks. My brothers cheated at everything and were bad at it.
        ? They sound loud. => They were so loud. It's the quiet I never got used to.
        ? What would he say about me? => "Skinny. Honest. Give him a sack." He'd have liked you.
        > You kept somebody alive after that. I know the story. You still do it, every time someone walks in tired.
        ... Now look what you've done. It's the smoke. It's the candles.
        + t4
        Thank you, Sebas. For not saying it'll pass.`,
      ],
      [
        but("t4", "t5-on"),
        `I've been thinking about that coat of yours. You've a hole in the pocket. That's how you lose those little papers all over town.
        > I thought I was just careless.
        You're the least careless man I've met. You've a hole. It's different. Give it here, I'll mend it.
        And there's a price.
        > Name it.
        There was going to be a dance, once. The evening everything ended. I'd a dress for it and all.
        ? I can't dance. => Good. Neither could anyone in Skalitz.
        ? I'd be honoured. Terrified, but honoured. => You say the nicest things, and then you ruin them. Don't stop.
        + t5-on
        Hang the three lanterns, then. If I'm to have my toes stepped on, I want to see it coming.`,
      ],
    ],
    chat: [
      [
        has("t5"),
        `The pocket's holding?
        > I checked it twice.
        Only twice? You're getting better.
        > You're good at mending things.
        I had practice. So do you, I think. You just do it with numbers.`,
      ],
      [
        has("t5"),
        `Will you be back tomorrow?
        ? Tomorrow, with sate. => Then I'll bake. Don't be late, bread doesn't wait.
        ? Whenever it gets loud. => The gate's never locked. I took the lock off after I met you.`,
      ],
      [
        but("t2", "r1"),
        `[happy] You're still here. Have you nobody else to bother?
        > I've got a street full of them.
        [smug] Then go and be bothered by them. Bread's in, floor's swept, and I've a thing to think about that I only think about on my own.
        ? Is it a bad thing? => [calm] It's an old thing. Go on.
        ? I can be quiet. => [warm] I know you can. That's not what worries me.
        [warm] Come back when somebody's made you laugh. You can tell me what it was.`,
      ],
      [
        but("t3", "r3"),
        `[calm] There's something I might ask you. Not today.
        > You can ask today.
        [worried] No. I've got as far as the fence with it, and I'd like to leave it there for the night.
        > All right. I won't go near the fence.
        [warm] You may go near it. Just don't read it.`,
      ],
      [
        but("t4", "r6"),
        `[warm] I slept, after the candles. All the way to morning. I haven't done that since I was a girl.
        > What did you dream?
        [surprised] Nothing! It was WONDERFUL!
        [curious] How's your friend? The one with the sword.
        > She's getting ready to leave. She hasn't said so.
        [sad] No. They don't.
        [calm] Go and be with her, then. I'm a mill. I'll be here.`,
      ],
    ],
    asks: [
      [
        "How are you, Theresa? Really.",
        `... You know, people ask me for flour all day. I'm tired. But it's the good tired, where something got done.\n> Then sit a minute. I'll watch the wheel.\nYou're a comfort, Sebas. A strange one, in very dark clothes.`,
      ],
      [
        "What do you do when you can't sleep?",
        `I bake. You?\n> I check things.\nThen we're the same, only mine smells better.`,
      ],
      [
        "Weren't you afraid, back then?",
        `The whole time. I just had something to carry, so I carried it.\n> I'm going to remember that.\nPut your hands on something real. That's all I know about being brave.`,
        has("t4"),
      ],
      [
        "Is there anything you wish someone would do for you?",
        `Ask me that.\n> I just did.\nYes. That was it.`,
        has("t2"),
      ],
      [
        "What's your uncle like?",
        `Gruff. Counts everything twice, and pretends he's not listening.\n> I like him already.\nHe'd hire you and never say why.`,
      ],
      [
        "Do I really look that tired?",
        `You look like a candle somebody forgot to put out. Lovely light. Not much candle.\n> That's the nicest warning I've ever had.`,
      ],
      [
        "What do you like to do? Not for anyone. For you.",
        `... Nobody's asked. I like the hour before the oven, when it's all still possible.\n> I have that hour. Mine's at three in the morning.\nYours needs moving, love.`,
        has("t3"),
      ],
      [
        "Thank you for looking after me.",
        `Someone has to. You'd walk around with a hole in your pocket for ten years and call it a system.`,
        has("t1"),
      ],
    ],
    rest: [
      [
        has("t5"),
        "Go on, go and finish your night. And eat. And I can see you not nodding.",
      ],
      [
        but("t5-on", "t5"),
        "Three lanterns, then ask me properly. Not with your eyebrows. With words.",
      ],
      [but("t4-on", "t4"), "Take the candles slowly. I'm right here."],
      [
        but("t3-on", "t3"),
        "White petals, a square stem, and lemon. No berries, Sebas. I mean it.",
      ],
      [but("t2-on", "t2"), "Bend your knees, not your back. There's a boy."],
      [
        but("t1-on", "t1"),
        "Bread's here, sate's in your town, and there's a stool with your name on it.",
      ],
    ],
  }),

  // ------------------------------------------------------------------- Ciri
  ciri: person("Ciri", {
    key: [
      [
        (k) => !k.flags.has("ciri-met"),
        `Before you ask: yes, it's real, and no, you can't hold it.
        > I was going to ask if you're lost.
        ... That's better manners than I'm used to. A bit lost, yes. I jumped, and I landed in a street with no horses and a man selling meat on sticks.
        > You came out of my console. I left it on.
        I don't know what that is. But when I land hard, I tear things. There are three tears in your town now, and they'll grow.
        ? Then let's close them. => Let's? Most people say "you should". I like you.
        ? What happens if they grow? => Something comes through that's hungrier than I am. And I'm very hungry.
        + ciri-met
        They look like green candle flames standing on nothing. Touch them and mean it. One's on this street. Two are indoors.`,
      ],
      [
        (k) =>
          [0, 1, 2].every((n) => k.flags.has(`tear-${n}`)) &&
          !k.flags.has("case-ciri"),
        `I felt all three go. Like someone shutting windows.
        > The archivist says you returned a missing page.
        I'll say I meant to.
        > What do I owe you?
        You close holes in the world for a stranger, and you ask what you owe. People told me my whole life what I was meant for. Nobody asked if I'd eaten.
        ? Have you eaten? => ... No. The meat on sticks smells wonderful.
        ? What do you want to be, then? => Someone who gets to stop for supper.
        + case-ciri
        + tape-ciri
        Here's my price, then. If you ever go somewhere with tombstones and a red sky, I'll be a step behind you. I'm good at that.`,
      ],
    ],
    chat: [
      [
        has("case-ciri"),
        `Your cook refused my coin. He said "on the house". Which house?
        > It's an expression. It means he likes you.
        In my world it means there's a contract.`,
      ],
      [
        has("case-grave"),
        `Told you I'd be a step behind.
        > You were three steps ahead.
        I blink. It's hard to stay behind.`,
      ],
      [
        has("case-ciri"),
        `Is it always this quiet here?
        > Between two and four. Then the birds start.
        I could get used to birds.`,
      ],
    ],
    asks: [
      [
        "Does it hurt, jumping like that?",
        `Only the landing. The leaving's easy. I got too good at leaving.`,
      ],
      [
        "How did you get the scar?",
        `Someone who thought I was a thing to be collected.\n> And?\nI'm here. He isn't.`,
      ],
      [
        "Who taught you to fight?",
        `An old wolf with a bad temper and a good heart. He'd hate this town. He'd stay for a week.`,
      ],
      [
        "Do you play cards?",
        `I know someone who'd lose his horse over a card. So, no. ... What are the stakes?`,
        has("ciri-met"),
      ],
    ],
    rest: [
      [has("case-ciri"), "Red sky, tombstones, step behind. I don't forget."],
      [
        null,
        "Green flames, standing on nothing. Three of them. You can't miss them. Please don't miss them.",
      ],
    ],
  }),

  // -------------------------------------------------------------- Sebastian
  sebastian: person("Sebastian", {
    key: [
      [
        (k) => !k.flags.has("seb-met") && !k.flags.has("warm-asked"),
        castellanos(""),
      ],
      [
        (k) =>
          [0, 1, 2].every((n) => k.flags.has(`trap-${n}`)) &&
          !k.flags.has("case-seb"),
        `Three out of three. You've got steady hands, kid.
        > I do reconciliations. It's the same, with less wire.
        You're not going to ask who did it?
        ? Do you know? => I always know. It never helps.
        ? You'd have told me. => ... Yeah. I would. Good read.
        [curious] I just realised. You went into three rooms for me and I never asked. What's your name?
        > Rihhadatul Aimi Sebastian.
        [surprised] ... Say the last part again.
        > Sebastian. Everybody says Sebas.
        [laughing] You let me introduce myself like an idiot, and you just STOOD there!
        > I said I'd tell you later.
        [warm] Rihhadatul Aimi Sebastian. That's a good name. You could shout that down a very long corridor.
        ~ match
        [calm] Here. Last pack. I don't share these. I'm sharing these.
        ? Take one. => [smug] Don't breathe all the way in. ... You breathed all the way in. @seb-smoke
        ? I'll just hold it. Thanks. => [calm] Smartest thing I've heard all year. Keep it behind your ear. It's lucky there.
        ~ smoke
        [tired] You know what I haven't done in about ten years? Sat down. In a chair. With a cup.
        > The warung's thirty steps that way. There's coffee. There's no monster in it, I looked.
        [warm] It's been a while since anyone said that and it was true. Come on, then. Walk with me. I'm buying.
        + case-seb
        + tape-seb
        A tip on the way, one Sebastian to another. If something follows you through a house that isn't yours, look at it. It hates being looked at. And when you can't look, run.`,
      ],
    ],
    chat: [
      [
        has("case-inside"),
        `You went in there. The house. I can tell, you're checking the corners.
        > You were right. It hates being looked at.
        They all do. Doesn't mean you have to stop looking.`,
      ],
      [
        has("case-seb"),
        `That coffee man. He asked if I wanted it strong. I laughed so hard he brought two.
        > Did you drink both?
        Detective work.`,
      ],
      [
        has("case-seb"),
        `I have a little girl. She draws. Puts a sun in every corner, even indoors.
        > Keep those.
        I keep all of them. It's what I check first, when I'm not sure it's really me.`,
      ],
    ],
    asks: [
      [
        "How do you keep going?",
        `One door at a time. People think it's courage. It's mostly not sitting down.`,
      ],
      ["Do you ever get used to it?", `No. You just get better at the stairs.`],
      [
        "What's the first thing you check in a room?",
        `The way out. You?\n> The total.\nHuh. We'd make a decent team.`,
      ],
      [
        "Are you allowed to smoke here?",
        `I quit. I quit a lot.`,
        has("seb-met"),
      ],
    ],
    rest: [
      [
        has("case-seb"),
        "Street's clear. I checked it. Then I checked it again. You're rubbing off on me.",
      ],
      [
        null,
        "Three charges. Your place, the archive, the coffee house. Watch the needle, not the wire.",
      ],
    ],
  }),

  // -------------------------------------------------------------------- Fran
  fran: person("Fran", {
    key: [
      [
        (k) => !k.flags.has("fran-met"),
        `Good evening. Are you a doctor?
        > No. I check numbers.
        Oh, good. Doctors write things down and then they don't read them.
        My name is Fran Bow Dagenhart, and I have lost a cat. He is black, he is my best friend, and he can talk, but only when it matters.
        > What's his name?
        Mister Midnight. The nurses say he isn't real. I think the nurses are not very observant.
        ? I believe you. => Then you are already more help than the whole second floor.
        ? Where did you see him last? => In the other room. It's this same room, but honest.
        Take this. You don't swallow it! You only shake the bottle, and then you can see. Don't mind the tall ones. They're just sad.
        + fran-met
        > I'll find him. You stay by the light.`,
      ],
      [
        but("fran-cat", "case-fran"),
        `MISTER MIDNIGHT! You are very late and very dusty.
        > He was in the wardrobe. The other one.
        He says you have kind hands and an untidy mind.
        > He's right about both.
        ? You were brave to wait here. => I wasn't brave. I was busy hoping. It looks the same.
        ? Will you be all right now? => Yes. When you're two, a room is a different size.
        + case-fran
        + tape-fran
        He says you may have his bell. And I say you may come and visit. We'll have tea. It will be water, but we'll call it tea.`,
      ],
    ],
    chat: [
      [
        has("case-fran"),
        `Do you have a cat?
        > There's one that sleeps on my rug. I wouldn't say I have it.
        That's the correct answer. Mister Midnight was testing you.`,
      ],
      [
        has("case-fran"),
        `I drew you. I gave you a bigger smile than you have, so you can grow into it.
        > That's very practical.
        I'm ten and three quarters.`,
      ],
    ],
    asks: [
      [
        "Are you frightened here?",
        `Sometimes. Then I count the tiles. There are four hundred and fifty-nine, and one of them’s a duck.`,
      ],
      [
        "What does Mister Midnight say about me?",
        `He says you smell of coffee, and of somebody who forgot to go home.\n> He's a good judge.`,
        has("case-fran"),
      ],
      ["What's your favourite thing?", `Beetles. And being asked.`],
      [
        "Can I bring you anything?",
        `A story where nobody gets lost.\n> I'll write one.\nWrite the cat in first.`,
        has("fran-met"),
      ],
    ],
    rest: [
      [
        has("case-fran"),
        "We're having water. I mean tea. Would you like some?",
      ],
      [
        null,
        "A ribbon, a bell and a key. If the room is being too polite, shake the bottle.",
      ],
    ],
  }),

  // ------------------------------------------------------------------ Cahara
  cahara: person("Cahara", {
    key: [
      [
        (k) => !k.flags.has("dun-met"),
        `Psst. You. The one with a torch and no weapon. You're either very brave or very new.
        > I pressed "new game".
        New it is. I'm Cahara. I'm in this cell for a misunderstanding.
        > What kind?
        I thought the silver was mine. They misunderstood.
        ? How do I get you out? => Straight to it. I'd hire you, if I could pay you. I can't pay you.
        ? Why should I let you out? => Because I know where the stairs are, and because someone's waiting at home, and I'd like to be boring for the rest of my life.
        The key hangs on a hook in the far corner, south-east. The warder walks in a square. He sees light. No torch, no you.
        > So in the dark I'm safe?
        In the dark you're only lost. Down here that's an upgrade.
        + dun-met
        The crates are a coin toss. Everything down here is a coin toss. Good luck.`,
      ],
      [
        but("dun-free", "case-dungeon"),
        `You came back. You actually came back. Do you know how rare that is?
        > I said I would.
        So did I, to a lot of people. ... I'm going to fix that. Up the stairs, go. I'll be right behind you, and this time that's not a trick.`,
      ],
    ],
    asks: [
      [
        "Who's waiting for you?",
        `Celeste. She thinks I've got one more job in me. I told her this was the last one.\n> Is it?\nIt is now.`,
      ],
      [
        "Any advice for down here?",
        `Eat before you're hungry. Leave before you're brave.`,
      ],
      [
        "Heads or tails?",
        `Heads. Always. Tails has never done a thing for me.`,
      ],
    ],
    rest: [
      [has("dun-free"), "Stairs. Now. We can be charming upstairs."],
      [
        null,
        "South-east corner, on a hook. Let the torch go out if he turns your way.",
      ],
    ],
  }),
};

// ------------------------------------------------------ overheard, in order
const said = (text, when) => ({
  when: when || undefined,
  lines: text
    .trim()
    .split("\n")
    .map((l) => {
      const [, id, line] = l.trim().match(/^(\w+): (.*)$/);
      const { text: words, mood } = voiced(line);
      return [id, words, mood];
    }),
});
export const ambient = {
  street: [
    said(
      `cook: Ten for the lady, twenty for the bike!\ndriver: Extra sauce on mine!\ncook: Extra sauce is extra respect.`,
    ),
    said(
      `courier: Parcel for the archive?\nnurse: It's shut, try the window.\ncourier: I tried the window. It hissed.`,
    ),
    said(
      `fisher: Tide's late.\nnenek: You said that yesterday.\nfisher: It was late yesterday.`,
    ),
    said(
      `sebas: Evening, Nek.\nnenek: Straighten your collar, nak.\nsebas: It's meant to look like this.\nnenek: Then it's working.`,
    ),
    said(
      `guard: All quiet.\nsebas: You're not supposed to say that.\nguard: I said it quietly.`,
    ),
    said(
      `driver: Ojek, Bang? Ojek?\nsebas: I'm walking.\ndriver: Everyone's walking. That's the problem.`,
    ),
    said(
      `ciri: What does that sign say?\ncourier: "Notices." People ask for help.\nciri: Of course they do.`,
    ),
    said(
      `cook: You with the sword! Hungry?\nciri: Always.\ncook: Leave the sword on the drum.\nciri: No.\ncook: Fair enough.`,
    ),
    said(
      `sebastian: That lamp's flickering.\nphotographer: It's ambience.\nsebastian: It's never ambience.`,
    ),
    said(
      `sebas: You're still here, detective.\nsebastian: Making sure the street is.`,
      has("seb-met"),
    ),
    said(
      `ashley: Andy, look, a sky!\nandrew: I've seen a sky.\nashley: Not with me you haven't. Not lately.`,
    ),
    said(
      `ashley: What do you think he does all night?\nandrew: He's right there, Ashley. He can hear you.\nsebas: Accounting.\nashley: See, that's worse than what I guessed.`,
    ),
    said(
      `andrew: Don't wave at the guard.\nashley: I'm being normal!\nandrew: That's what worries me.`,
    ),
    said(`nurse: Is it still Thursday?\ncourier: It's been Thursday all week.`),
    said(
      `cook: Bang Sebas! Eat!\nsebas: Later, I'm checking something.\ncook: The chicken's checked. Eat!`,
    ),
    said(`photographer: Smile!\nsebas: I am smiling.\nphotographer: Oh.`),
    said(
      `driver: Is that bike really a two-stroke?\nsebas: You can smell it being one.\ndriver: Wah.`,
    ),
    said(
      `nenek: Those two from 302 are eating.\nfisher: Eating what?\nnenek: Don't start.`,
      has("case-flat"),
    ),
    said(
      `courier: No more boxes with rings on them, right?\nsebas: I'll write to the depot.\ncourier: The depot wrote back. It was just breathing.`,
      has("case-box"),
    ),
    said(
      `guard: Sun's coming up.\nsebas: Finally.\nguard: You did good, Bang.`,
      (k) => k.finished,
    ),
    said(
      `cook: He did it! All six!\ndriver: Six what?\ncook: I don't know! But all of them!`,
      (k) => k.finished,
    ),
    said(
      `nurse: That breeze. Lovely.\nsebas: It smells like satay.\nnurse: That's why it's lovely.`,
    ),
    said(`fisher: Got one.\nnenek: Is it a boot?\nfisher: It's a good boot.`),
    said(
      `ciri: Your moon's on its own.\nsebas: How many do you usually have?\nciri: Depends on the day.`,
    ),
  ],
  warung: [
    said(
      `fomo: It's flying! It's flying!\nloss: It flew over my house and kept going.\ncalm: Did anyone read the report?\nsure: Reports are for people with doubts.`,
    ),
    said(
      `barista: Kopi for table one.\nstudent: That's not mine.\nbarista: It is now. You look terrible.\nstudent: Thank you.`,
    ),
    said(
      `sure: I called this in January.\ncalm: You called the opposite in January.\nsure: I called it twice.`,
    ),
    said(
      `sebas: Evening, everyone.\nfomo: Bang! Up or down?\nsebas: I'm here for coffee.\nloss: That's a "down".`,
    ),
    said(
      `student: How do you spell "heteroscedasticity"?\nbarista: With sugar or without?\nstudent: Without.`,
    ),
    said(
      `loss: I'm not selling.\ncalm: Nobody asked.\nloss: I'm just telling the room.`,
    ),
    said(
      `fomo: My cousin's friend works there.\ncalm: Works there as what?\nfomo: ... Near there.`,
    ),
    said(
      `barista: Bang Sebas, that's cup number...\nsebas: Don't say the number.\nbarista: I'll write it down, then.\nsebas: Now it's evidence.`,
    ),
    said(
      `student: I deleted a page.\nsebas: Good.\nstudent: It was the good page.\nsebas: Ah.`,
    ),
    said(
      `sure: Trust me.\ncalm: Page?\nsure: What?\ncalm: What page is that on?`,
    ),
    said(
      `barista: Closing in ten minutes!\nfomo: You said that two hours ago.\nbarista: I believed it two hours ago.`,
    ),
  ],
  archive: [
    said(
      `archivist: Under Q, not K.\nsebas: What's under Q?\narchivist: Questions.`,
    ),
    said(
      `archivist: Who uses green ink?\nsebas: You do.\narchivist: Rhetorical, thank you.`,
    ),
    said(
      `archivist: Alphabetical. Not vibes.\nsebas: I didn't say anything.\narchivist: Your hand was near the vibes.`,
    ),
    said(
      `archivist: Dust again.\narchivist: Date first. Always.\narchivist: Ah. There you are.`,
    ),
    said(
      `sebas: It smells like old accounts in here.\narchivist: That's the nicest thing anyone's said about it.`,
    ),
  ],
  flat: [
    said(
      `ashley: He's nice. Can he stay?\nandrew: He has a home.\nashley: Homes are flexible.`,
    ),
    said(
      `andrew: Stop humming.\nashley: I'm not humming.\nandrew: Then who's humming?\nashley: ...\nandrew: Ashley, who's humming?`,
    ),
    said(`ashley: Truth or dare?\nandrew: No.\nashley: Dare it is!`),
    said(
      `sebas: Do you two always do this?\nandrew: Since she could talk.\nashley: Since he could listen!`,
    ),
  ],
  mill: [
    said(
      `theresa: Mind your head on the beam.\nsebas: Which be-\ntheresa: That one.`,
    ),
    said(
      `theresa: Have you slept?\nsebas: Define slept.\ntheresa: Sebas.\nsebas: No.`,
    ),
    said(
      `theresa: You're humming.\nsebas: Am I?\ntheresa: Don't stop.`,
      has("t3"),
    ),
    said(
      `sebas: Can I help with anything?\ntheresa: You can sit where I can see you.\nsebas: That's not a job.\ntheresa: It's the only one I've got left.`,
      has("t2"),
    ),
    said(`sebas: Are you warm enough?\ntheresa: I've an oven, love. Are you?`),
    said(
      `theresa: Listen. An owl.\nsebas: Is that lucky?\ntheresa: It is for the owl.`,
    ),
  ],
  ward: [
    said(
      `fran: Three hundred and nine. Three hundred and ten.\nsebas: What are you counting?\nfran: Hush. The last one's shy.`,
    ),
    said(
      `sebas: Are you warm enough?\nfran: Yes, thank you. Nobody asks that here.\nsebas: They should.`,
    ),
    said(
      `fran: He likes the window best.\nfran: Mister Midnight, I mean. Not the doctor.`,
    ),
  ],
  dungeon: [
    said(
      `cahara: Keep it down. He's got ears like a bat and a face like a dropped pie.`,
    ),
    said(
      `cahara: Did you eat? Eat.\nsebas: You sound like someone I know.\ncahara: They sound smart.`,
    ),
  ],
};

// Everybody's longer story runs in between their everyday talk.
const weave = (a, b) =>
  Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]])
    .flat()
    .filter(Boolean);
for (const [id, more] of Object.entries({ ...newcomers, ...readers }))
  folk[id] = person(more.name, more);
for (const [id, more] of [...Object.entries(tales), ...Object.entries(without)]) {
  // The mission reminders go first: they are the most specific thing to say.
  const { key, chat, asks, rest } = person("", more);
  // An errand for somebody else is quicker than anything new, so it’s first.
  if (more === without[id]) folk[id].key.unshift(...key);
  else folk[id].key.push(...key);
  folk[id].chat.push(...chat);
  folk[id].asks.push(...asks);
  folk[id].rest.unshift(...rest);
}
// Last, so that nothing anybody has already heard changes its number.
for (const [id, more] of Object.entries(arcs)) {
  const { key, rest } = person("", more);
  folk[id].key.push(...key);
  folk[id].rest.unshift(...rest);
}
for (const [id, more] of [...Object.entries(longer), ...Object.entries(table)]) {
  const { key, rest } = person("", more);
  folk[id].key.push(...key);
  folk[id].rest.unshift(...rest);
}
// Later than all of those, for the same reason.
folk.sebastian.key.push(
  ...person("", {
    key: [
      [
        (k) => !k.flags.has("seb-met") && k.flags.has("warm-asked"),
        castellanos(`> The old fisherman says you watch people for a living.
        [tired] I used to get paid for it. Who are we watching?
        > Somebody stands by the red mailbox. Most nights.
        [curious] Does he. ... Ask me again when nothing's about to blow up. You from around here?`),
      ],
    ],
  }).key,
);
const away = Object.fromEntries(Object.entries(outside).map(([id, more]) => [id, person("", { ...more, chat: [...(more.chat || []), ...(together[id] || [])] })]));
// Found at home, or on the way there. Errands still come first; after that it's
// about nothing in particular.
const indoors = Object.fromEntries(Object.entries(athome).map(([id, more]) => [id, person("", more)]));
const home = (id, know) => know.scene === "lane" && know.pal !== id && !isHurt(id, know.flags) && indoors[id];
const out = (id, know) => know.pal === id && away[id];
for (const [id, f] of Object.entries(folk)) {
  const life = lives[id];
  f.chat = weave(f.chat, talks(life.chat));
  const more = person("", { asks: life.asks });
  f.asks.push(...more.asks);
  f.chat.push(...talks(arcs[id]?.chat || []), ...talks(longer[id]?.chat || []), ...talks(missed[id] || []).map((t) => ({ ...t, late: true })));
  f.do = life.do.map(([q, text]) => ({ q: tidy(q), lines: parse(text) }));
}
for (const [id, list] of [
  ...Object.entries(exchanges),
  ...Object.entries(overheard),
  ...Object.entries(RAINY),
  ...Object.entries(upstairs),
  ...Object.entries(UNDERFOOT),
])
  ambient[id] = weave(
    ambient[id] || [],
    list.map(([when, text]) => said(text, when)),
  );

// Since the last knock everybody has a second set, and only that one is used.
const wake = Object.fromEntries(
  Object.entries(second).map(([id, more]) => [id, { ...person("", more), do: more.do.map(([q, text]) => ({ q: tidy(q), lines: parse(text) })) }]),
);
const hush = Object.fromEntries(
  Object.entries(murmurs).map(([at, list]) => [at, list.map(([when, text]) => said(text, when))]),
);
const wakeOf = (id, know) => low(know) && wake[id];
export const ambientOf = (at, know) => (low(know) ? hush[at] : ambient[at]) || [];

// ----------------------------------------------------------------- lookups
// The talks that come with a stamp in the notebook.
const steps = Object.fromEntries(
  Object.keys(folk).map((id) => [
    id,
    [...milestones(id), ...(id === "theresa" ? [standing] : []), ...(lost(id) ? [lost(id)] : [])].map(({ kind, when, text }) => ({
      seen: `~${id}-${kind}-0`,
      when,
      lines: parse(text),
    })),
  ]),
);
// The same first meeting, on the night he was only looking for a cat.
const strangers = Object.fromEntries(
  Object.keys(friends)
    .map((id) => [id, strange(id, friends[id].hello)])
    .filter(([, s]) => s)
    .map(([id, { when, text }]) => [id, { seen: `~${id}-hello-1`, when, lines: parse(text) }]),
);
// The same facts, seen by one person: how well they know Sebas counts too.
const seenBy = (id, know) => ({ ...know, bond: closeness(id, know) });
const firstOf = (list, know) =>
  list?.find(([when]) => !when || when(know))?.[1];
export const bondWith = closeness;
export const nameOf = (id, flags) =>
  // Until the helmet comes off, nobody knows there's a cold man in it.
  id === "rider" && !flags.has("r6-won") ? "The rider" : nameIn(id, flags, folk[id].name);
// "Talk to the satay cook", or to Bang Zul.
export const callOf = (id, flags) =>
  nameOf(id, flags).replace(/^The /, "the ").replace(/^A /, "a ").replace(/,.*$/, "");
// Have the two of them ever really talked?
export const knows = (id, flags) => {
  return isMet(id, flags);
};
export const moodOf = (id, know) =>
  isHurt(id, know.flags) ? "sad" : id === "sebas" && low(know) ? "sad" : firstOf(lives[id]?.moods, seenBy(id, know)) || "calm";
export const noteOn = (id, know) => firstOf(lives[id]?.notes, seenBy(id, know));
export const hailOf = (id, know, n) =>
  tidy(
    isHurt(id, know.flags)
      ? friends[id].hurt[n % 2].replace(/^\[\w+\] /, "")
      : (low(know) && second[id]?.hail || lives[id].hail)[closeness(id, know)][n % 2],
  );
// Things to do together. Lyusha is told where to be, as often as he likes.
const CAT = [
  { q: "Pet her", when: () => true, go: { id: "cat-pet" }, lines: [] },
  { q: "Get the string out", when: () => true, go: { id: "cat-string" }, lines: [] },
  {
    q: "Go home, Lyusha. Stay safe",
    when: (k) => k.flags.has("s-cat") && k.vars.cat !== "home",
    lines: parse(`> Go home, Lyusha. It's warm there, and nothing in it bites.\nMrr.\n~ cat-home\n(She goes, with her tail up, as if this had been her idea.)`),
  },
  {
    q: "Come with me",
    when: (k) => k.vars.cat === "home",
    lines: parse(`> Come on, then. Stay close.\nMrrp!\n~ cat-with\n(She stretches one leg at a time. She is ready.)`),
  },
];
// Once he has been to the stall, there's always a plate if he asks for one.
// The cook only calls out once. He himself can change his mind as often as he
// likes, whatever he said the first time.
const open = (k) => k.flags.has("pro") && Boolean(k.vars.piring) && !k.flags.has("posted") && !low(k);
const STALL = [
  { q: "Sit down for a plate", when: open, go: { id: "piring" }, lines: [] },
  { q: "Give the plate back", when: (k) => k.flags.has("zul-plate") && !k.flags.has("zul-back"), go: { id: "pulangkan" }, lines: [] },
  { q: "Two to take home", when: (k) => open(k) && parcels(k.flags) === parcels(k.flags, "e"), go: { id: "bungkus" }, lines: [] },
];
// Found at home, most of them only want to be found. These can use a hand.
const HANDS = {
  cook: [{ q: "Help with the sticks", when: canPrep, go: { id: "tusuk" }, lines: [] }],
};
const chores = (id, know) => {
  if (isHurt(id, know.flags) || out(id, know)) return [];
  if (home(id, know)) return (HANDS[id] || []).filter((d) => d.when(know));
  if (id === "cat") return CAT.filter((d) => d.when(know));
  if (id === "cook" && open(know)) return STALL.filter((d) => d.when(know));
  return (wakeOf(id, know) || folk[id]).do;
};
// What he can bring somebody, or do with them, comes before everything else.
export const doing = (id, know) => [
  ...offers(id, know).map((o) => ({ ...o, q: tidy(o.q), lines: parse(o.text), first: true })),
  ...chores(id, know).map((d, i) => ({
    ...d,
    seen: id === "cat" ? "~cat-do-asked" : `~${id}-${home(id, know) ? "hand" : low(know) ? "wake" : "do"}-${i}`,
  })),
];
// Which of the answers he has the nerve for.
export const daring = (picks, know) => {
  const nerve = nerveOf(know);
  return picks.filter(([, , need, , unless]) => (!need || need === nerve) && !(unless && know.flags.has(unless)));
};

// The next thing this person has to say, given what has happened so far.
export function nextTalk(id, facts) {
  const f = folk[id];
  const know = seenBy(id, facts);
  // Out for the evening she talks about the evening, not about the mill.
  if (out(id, know)) {
    const i = away[id].chat.findIndex((t, n) => !know.flags.has(`~${id}-out-${n}`) && t.when(know));
    return i < 0 ? null : { seen: `~${id}-out-${i}`, lines: away[id].chat[i].lines, key: false };
  }
  const later = steps[id].filter((s) => !s.seen.includes("-hello-"));
  const hello = strangers[id]?.when(know)
    ? strangers[id]
    : steps[id].find((s) => s.seen.includes("-hello-"));
  // The mark over their head is for people who need something, not for hello.
  const must = f.key.findIndex((t) => t.lines.some((l) => MUST.includes(l.flag)) && t.when(know));
  if (must >= 0) return { seen: `~${id}-key-${must}`, lines: f.key[must].lines, key: true };
  if (hello?.when(know))
    return { ...hello, key: f.key.some((t) => t.when(know)) };
  // Something that can only be said right now: who is standing next to him,
  // or what happened a minute ago.
  const now = f.key.findIndex((t, i) => t.now && !know.flags.has(`~${id}-key-${i}`) && t.when(know));
  if (now >= 0) return { seen: `~${id}-key-${now}`, lines: f.key[now].lines, key: true };
  // What just happened between them comes before anybody's errand.
  const next = later.find((s) => s.when(know));
  if (next) return { ...next, key: true };
  // Somebody he has let down keeps to business.
  for (const kind of isHurt(id, know.flags) || home(id, know) ? ["key"] : ["key", "chat"])
    for (const [i, t] of f[kind].entries()) {
      if (kind === "chat" && wakeOf(id, know) && !t.late) continue;
      const seen = `~${id}-${kind}-${i}`;
      // Not yet: it would start something that belongs later.
      if (t.lines.some((l) => l.flag && (held(l.flag, know.flags) || early(l.flag, know.flags)))) continue;
      if (!know.flags.has(seen) && t.when(know))
        return { seen, lines: t.lines, key: kind === "key" };
    }
  if (home(id, know)) {
    const n = indoors[id].chat.findIndex((t, j) => !know.flags.has(`~${id}-home-${j}`) && t.when(know));
    return n < 0 ? null : { seen: `~${id}-home-${n}`, lines: indoors[id].chat[n].lines, key: false };
  }
  const i = isHurt(id, know.flags) ? -1 : (wakeOf(id, know)?.chat || []).findIndex((t, n) => !know.flags.has(`~${id}-low-${n}`) && t.when(know));
  if (i >= 0) return { seen: `~${id}-low-${i}`, lines: wake[id].chat[i].lines, key: false };
  return null;
}
export const restOf = (id, know) =>
  isHurt(id, know.flags)
    ? parse(friends[id].hurt[know.flags.has(`has-${id}`) ? 1 : 0])
    : (out(id, know) || home(id, know) || wakeOf(id, know) || folk[id]).rest.find((r) => r.when(seenBy(id, know)))?.lines || [{ text: "..." }];
export const asksOf = (id, know) =>
  isHurt(id, know.flags) ? [] : (out(id, know) || home(id, know) || wakeOf(id, know) || folk[id]).asks
    .map((a, i) => ({ ...a, seen: `~${id}-${out(id, know) ? "far" : home(id, know) ? "in" : wakeOf(id, know) ? "why" : "ask"}-${i}` }))
    .filter((a) => a.when(seenBy(id, know)));

export { fallen, low };
