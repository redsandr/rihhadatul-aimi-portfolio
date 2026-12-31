// The first long evening after the cat: supper for the mill, the cook's book, a
// woman who fell out of the air, one crowded table, a map, a coffee, and the
// last quiet hour before the road. Same small language as talk.js. The plays
// that go with it are in town/awal.js, and both read their lines from here.
import { askedCook, knowsSafe } from "./townMemory.js";

const has = (...ids) => (k) => ids.every((id) => k.flags.has(id));
const but = (yes, no) => (k) => [yes].flat().every((id) => k.flags.has(id)) && !k.flags.has(no);
const and = (...fs) => (k) => fs.every((f) => f(k));
const no = (...ids) => (k) => ids.every((id) => !k.flags.has(id));
const TEARS = ["tear-0", "tear-1", "tear-2"];
export const closed = (flags) => TEARS.filter((f) => flags.has(f)).length;

// Two people he doesn't know yet. Until they have really talked there is
// nothing to chat about, and he has no name for them.
const UNKNOWN = {
  ciri: [["pro-ciri", "ciri-met"], "The woman with the sword"],
  sebastian: [["seb-met"], "The man in the long coat"],
};
export const nameless = (id, flags) => (UNKNOWN[id] && !UNKNOWN[id][0].some((f) => flags.has(f)) ? UNKNOWN[id][1] : null);
export const stranger = (id, flags) => (id === "ciri" && !flags.has("ciri-met")) || (id === "sebastian" && !flags.has("seb-met"));

// ------------------------------------------------------- two portions to go
export const wantsTwo = and(has("pro"), no("t1-sate", "t1", "posted"));
const TWO = {
  first: `[happy] Evening! What can I get you?
    > Two portions, please. Extra sauce.
    [curious] Two portions, extra sauce. ...
    (He looks at my sleeve, and then at me.)
    [excited] It’s YOU! You’re the hand behind the door!
    > That’s me. I’m Sebas.
    [happy] Bang Sebas! I’ve never seen the rest of you!
    + met-cook`,
  usual: `[curious] Two portions, extra sauce?
    > Please.
    [warm] I know that one with my eyes shut.`,
  together: `[happy] There she is! I’ll move these sticks.
    + cook-saw-cat`,
  home: `[curious] Any luck?
    > She’s home. I found her by the mailbox.
    + cook-told-cat
    [warm] Good. She’s home.`,
  found: `[curious] Any luck?
    > I found her by the mailbox. She’s fine.
    + cook-told-cat
    [happy] I’ll keep the next stick for you, then.`,
  wait: `[curious] Who’s the other one for?
    ? A friend. I left in the middle of supper. => [scared] In the MIDDLE? Then I’ll be quick.
    ? Somebody who thinks I don’t eat. => [calm] She’s right. I’ve seen you order rice and forget it.
    [curious] So what do you do, Bang? When you’re not buying satay?
    > I check people’s books. The numbers. Whether they agree with each other.
    [worried] ... Mine don’t agree. I always say it’s the wind.
    ? I could have a look some time. => [surprised] Would you? ... Not now. This has to get there warm.
    ? What kind of wind? => [shy] A small one. It only blows on the total.
    > Another night, then.
    [happy] It’s waited since the fasting month. It can wait for a supper.`,
  go: `[happy] Here. Two portions, and the broth’s in its own bag. If it’s too hot, tell your friend it’s MY fault.`,
};
export function two(flags, visible = false, home = false) {
  const order = flags.has("met-cook") ? TWO.usual : TWO.first;
  const news = !askedCook(flags) || knowsSafe(flags) ? "" : visible ? TWO.together : home ? TWO.home : TWO.found;
  return { hello: news ? news + "\n" + order : order, wait: TWO.wait, go: TWO.go };
}
// The same thing without anybody sitting down, should the play not be possible.
export const TWO_KEY = [wantsTwo, `[curious] Two portions, extra sauce?
  > Please. One’s for a friend.
  + met-cook
  + t1-sate
  [happy] Here. If it’s too hot, tell your friend it’s MY fault.`];

// ------------------------------------------------------------- back at the mill
// He came to say she's found. That is all he brought.
export const FOUND = [
  (k) => (k.flags.has("pro") || !k.flags.has("pro-on")) && no("t1-on", "t1-sate", "t1-told", "t1")(k),
  `[worried] You ran off with my spoon. Did you find her?
  > She was sitting by the mailbox. She was fine.
  [warm] Good. ... And you?
  ? I’m all right. => [calm] Mm. That was half a plate, Sebas.
  ? I’m hungry, actually. => [surprised] He SAYS it! Out loud!
  > I’ll bring something this time. There’s a stall on my street. Two portions.
  [happy] Two? Then I’ll put the bread in.
  + t1-told`,
];
export const BROUGHT = [
  and(has("t1-sate", "t1-told"), no("t1-on", "t1")),
  `[surprised] I can smell you from the gate. What IS that?
  > Satay. Two portions. I said I would.
  [warm] You did say. I’d put the bread in, and I still didn’t quite believe it.
  + t1-on
  [happy] Sit down before it stops steaming.`,
];
const STRAIGHT = [
  and(has("t1-sate"), no("t1-on", "t1", "t1-told")),
  `[worried] You ran off with my spoon. Did you find her?
  > By the mailbox. She was fine.
  [warm] Good. ... And what have you got there? It smells like a fire somebody’s proud of.
  > Satay. Two portions. I left in the middle of your supper.
  [shy] And you came back to finish it.
  > I brought my own half this time.
  + t1-on
  [happy] The bread’s in the oven. Sit down before that stops steaming.`,
];
export const SUPPER = [
  but("t1-sit", "t1"),
  `[happy] There. Bread’s cut, sauce is warm, and you’re sitting on something that isn’t a computer.
  > You’re sitting as well.
  [shy] Well. I was going to eat by the oven. I always do. Standing, with one eye on the crust.
  > Theresa. Eat. That one’s yours.
  ~ bite
  [surprised] Oh, that’s... it’s hot, and it’s sweet, and then it’s hot again!
  > Dip the bread in the broth.
  ~ bite
  [excited] Sebas. SEBAS. Why has nobody told me about dipping it?
  > You’ve got sauce on your chin.
  [laughing] Leave it. It’s earned.
  [curious] So. You went out of that door with a spoon, and you came back with supper. What happened in the middle?
  ?+pro-ciri There’s a woman with a sword on my street. => [surprised] A sword? And you asked her about a CAT?
  ?+met-fisher I asked an old man by the water. He said “hm”. => [calm] That’s a whole conversation, from some men.
  ?+met-nenek Somebody’s grandmother told me where to look. => [warm] They always know. They pretend they were only looking out of the window.
  ? I looked everywhere, and she was in the last place. => [warm] It always is the last one.
  > And I met the man who makes this. He’s been handing it to me through a gap in the door.
  [curious] And now he knows what your face looks like?
  ? He knows my order better. => [laughing] That’s how it starts, with cooks.
  ? Both, now. => [warm] Good. Both’s better.
  ~ bite
  [calm] It’s nice, this. I feed everyone who comes through that gate, and I always hear about it from the other side of the door.
  ? Then I’ll scrub the pan. => [surprised] You’ll do no such... You mean it. You’d do it badly, but you mean it.
  ? What’s it like from this side? => [warm] Warmer. It’s warmer from this side.
  > I told him I’d look at his books. The cook.
  [happy] Then go while he’s still awake. I’ve got a stone to see to, and it won’t turn itself.
  > Do you want a hand with...
  [calm] No. You sat down, and you stayed till the end of the plate. That’s all I wanted done today.
  + t1
  [warm] Take the last stick. Go on. ... No, halves. We’ll do halves.`,
];

// ------------------------------------------------------------- the cook's book
const GIVES = [
  but("t1", "buku-on"),
  `(He hands somebody their change, waves them off, and wipes his hands twice.)
  [curious] Did she eat? Your friend?
  > All of it. She dipped the bread in the broth.
  [surprised] In the BROTH? ... Who IS she? Nobody DOES that! That’s GENIUS!
  > You said your books don’t agree.
  [shy] ... I did say that.
  (He takes a school notebook out from under the rice, and a bank slip out of the notebook.)
  [worried] It’s two weeks. The bank says one number and I say another, and I’ve added it up until the pencil gave in.
  ? Is it a lot? => [worried] It’s enough to lie awake for. It isn’t enough to tell anybody.
  ? Can I take it home? => [surprised] Take it! Take it, it doesn’t like me!
  > I’ll do it at my desk. It’s quieter.
  + buku-on
  [warm] There’s sauce on the second page. It’s clean sauce.`,
  true,
];
const RETURNS = [
  (k) => k.flags.has("buku-on") && !k.flags.has("buku") && k.done.has("ledger"),
  `[scared] Well? No. Wait. ... All right. Say it.
  > Three things. The charcoal’s in there twice. In the second week you swapped two digits. And the bank took a fee, and didn’t tell you.
  [worried] ... And then?
  > And then it comes out even.
  [surprised] So nobody was stealing?
  > Nobody was stealing.
  [sad] My nephew minds the tin on Sundays. I’ve been looking at him, Bang. All month.
  ? You can stop looking. => [warm] He’s getting the big fish tonight. He won’t know why.
  ? Write it down the same evening. Then you don’t have to. => [shy] On what? I’ve been writing it on the RICE!
  + buku
  [warm] What do I owe you?
  > Nothing. It was a quiet half hour.
  [happy] Then you eat here for a quiet half hour. One day. I’ll remember it.`,
  true,
];

// --------------------------------------------------- the woman out of the air
const KNOWN = `[happy] There you are. I saw her go past, with her tail up.
  > She was by the mailbox. She was fine.
  [smug] I could have told you that. She wasn’t the one who looked lost.`;
const UNMET = `[curious] You’re the one with the cat. I heard you calling, up the street and down again.
  > I found her. She was by the mailbox.
  [happy] Good. She looked as if she’d planned it.
  > Sorry. You look like somebody I... What’s your name?
  [calm] Ciri.
  > ... Ciri.
  [curious] You say it as if you’d read it somewhere.`;
const WHERE = `> Can I ask you something? Where did you come from?
  [calm] ... From up there. More or less.
  (She’s looking at the air next to the lamp post.)
  + ciri-met`;
export const KNOWS_HER = [and(has("pro-ciri"), no("ciri-met")), `${KNOWN}\n${WHERE}`];
const MEETS_HER = [no("ciri-met", "pro-ciri"), `${UNMET}\n${WHERE}`];
export const HOME = `> Can you get home?
  [calm] I’m still looking for how. I can jump. I can’t aim. And when I land that hard, I tear things.
  > Tear what?
  [shy] The air, mostly. There are three. One’s out here, and two are behind doors. I can feel the cold coming in.
  ? Can they be closed? => [calm] I can close them. But I don’t know your doors.
  ? Is it dangerous? => [calm] Not tonight. It’s like leaving a window open in winter.
  > I know the doors.
  [surprised] ... You’re not going to ask about the sword?
  > I’m working up to it.
  [happy] Then show me your street. You find them, I’ll shut them.`;
export const ALL_SHUT = [
  (k) => closed(k.flags) === 3 && !k.flags.has("case-ciri"),
  `[calm] That’s all three. Can you feel it? It’s warmer already.
  > If you can shut them, can’t you open one? To go home?
  [sad] I can open one. I can’t choose where it goes. I’ve landed in a lake, and in the middle of somebody’s wedding.
  > Mine always goes to the same place.
  [curious] Yours?
  > The one in my television. It’s always the mill. It’s always her yard.
  [surprised] Always? Do you know how rare that is? A door that keeps its word?
  ? I never thought about it. => [laughing] Nobody does. That’s what a good door is.
  ? It’s only a game I left on. => [calm] Then leave it on.
  [calm] I’d need somewhere quieter, to do it properly. I haven’t found it yet.
  + case-ciri
  + tape-ciri
  [warm] You didn’t ask what it’s worth. So I’ll say it. If you ever have to go somewhere with a red sky and too many stones, I’ll be a step behind you.`,
  true,
];

// ----------------------------------------------------------- the map, together
export const LAMPS = [
  but("sa", "r2-on"),
  `[calm] Sebas. Is there a place far from these lamps?
  > Far how?
  [calm] They hum. All of them, all the time. I felt something when I landed, very thin, a long way off. I can’t hear it from here.
  > There’s a forest. Past the last lamp. I’ve never been in it.
  [curious] It’s at the end of your own street!
  ? I never had a reason. => [warm] I might be one. Would that do?
  ? There’s no bus. => [laughing] There’s never a BUS, Sebas!
  > I don’t know the way. I don’t think anybody goes.
  cook: [shy] I’m not listening. But there used to be a MAP.
  > Of the forest?
  cook: [excited] Of everything! It got torn in three! The archive’s got a bit, the coffee man’s got a bit under a table leg, and the old man by the water wraps things in his!
  + r2-on
  [happy] A map! I’ve been chased by people WITH maps. I’ve never had one on my side!`,
];
// Her plate, brought to the table by a man who has waited two years to do it.
export const TABLE = [
  ["cook", "Is she SITTING? At my TABLE?", "excited"],
  ["me", "Two portions, please. She hasn’t had it before."],
  ["cook", "First time? FIRST TIME? Nobody talk to me!", "surprised"],
];
export const ON_THE_HOUSE = ["On the house. Don’t argue, it’s the table’s opening night.", "shy"];
export const pieces = (flags) => ["m-1", "m-2", "m-3"].every((f) => flags.has(f)) && !flags.has("has-map");
export const PIECES = `[excited] Is that all three? Put them down. Here, on the ground, where the light is.
  > The wind’ll have them.
  [smug] The wind can try.
  (She puts the sword across the top edge. It’s a very good paperweight.)`;
export const MAPPED = [
  but("has-map", "r2"),
  `~ paper
  [excited] Look at it! It’s got a COW on it!
  > I think that’s a stain.
  [smug] It’s a cow, Sebas.
  > We’re here. There’s a signpost here. And north of that, trees.
  [calm] ... There. That’s where it’s thin. That’s the place.
  [curious] I’ve seen maps made to find me. Lines and dates and little crosses. This one’s just... for getting to the mill.
  ? Take it. It’s yours now. => [warm] No. You keep it. Then we’ll have to go together. That’s how maps should work.
  ? I’m coming with you, by the way. => [surprised] Into a dark forest? In THOSE shoes?
  + r2
  [calm] Not this minute, though. You look like a man with a few things left to do. I’ll be on the bench by the cart. I’m practising sitting.`,
];

// ---------------------------------------------------------- two of that name
const COAT = (first) => `[calm] Evening. ... You’re the one who told us both to sit down.
  > You never finished your broth.
  [tired] I gave it to the kid with the coins. He looked at it harder than I did.
  ${first}
  [calm] Castellanos. Sebastian. Krimson City Police. I’ve got a badge somewhere.
  > ... Sebastian. Really?
  [curious] You say that like it’s a clue.
  > Rihhadatul Aimi Sebastian. Everybody says Sebas.
  [surprised] ... Say the last part again.
  > Sebastian.
  [laughing] Huh. All these years, and I never met another one.
  [warm] That’s a good name. The long one. You could shout that down a very long corridor.
  > What are you doing, at the end of my street?
  [calm] Standing. I’m not used to a street where nothing’s wrong. I keep waiting for it.
  ? And is anything wrong? => [calm] Not so far. That’s what bothers me.
  ? You could wait sitting down. => [tired] In a chair. With a cup. I haven’t done that in about ten years.
  > The warung’s that way. There’s coffee. There’s no monster in it, I looked.
  [warm] It’s been a while since anyone said that and it was true. Come on, then. Walk with me. I’m buying.
  + seb-met
  + w1-go`;
export const COFFEE = [and(has("r2"), no("seb-met", "warm-asked")), COAT("")];
export const COFFEE_ASKED = [
  and(has("r2", "warm-asked"), no("seb-met")),
  COAT(`> The old fisherman says you watch people for a living.
  [tired] I used to get paid for it. Who are we watching?
  > Somebody stands by the red mailbox. Most nights.
  [curious] Does he. ... Ask me that again some time. You from around here?`),
];
// For whoever knew him before he was somebody to have a coffee with.
const COFFEE_LATE = [
  and(has("r2", "seb-met"), no("w1-go", "w1")),
  `[tired] You know what I haven’t done in about ten years? Sat down. In a chair. With a cup.
  > The warung’s that way. There’s coffee. There’s no monster in it, I looked.
  [warm] It’s been a while since anyone said that and it was true. Come on, then. Walk with me. I’m buying.
  + w1-go`,
];
const WIRES = [
  and(has("w1-out"), no("trap-ask", "case-seb")),
  `[calm] One thing. It isn’t urgent. I’d tell you if it was.
  > Go on.
  [calm] I walked the street, out of habit. There’s old wiring in three places. Your house, the archive, the coffee place. Somebody put it up years ago and forgot about it. It’s nearly dead.
  ? In my HOUSE? => [calm] Under the window. Nice wallpaper.
  ? Can’t you do it? => [tired] My hands shake. Yours don’t. I watched you with the cup.
  + trap-ask
  [calm] There’s a needle and a green mark. Stop the needle on the mark. Any evening you like. If you never get round to it, I’ll put a chair in front of it.`,
];
export const WIRES_OUT = [
  (k) => [0, 1, 2].every((n) => k.flags.has(`trap-${n}`)) && !k.flags.has("case-seb"),
  `[warm] Three out of three. You’ve got steady hands, kid.
  > I do reconciliations. It’s the same, with less wire.
  [curious] You’re not going to ask who did it?
  ? Do you know? => [calm] I always know. It never helps.
  ? You’d have told me. => [warm] ... Yeah. I would. Good read.
  ~ match
  [calm] Here. Last pack. I don’t share these. I’m sharing these.
  ? Take one. => [smug] Don’t breathe all the way in. ... You breathed all the way in. @seb-smoke
  ? I’ll just hold it. Thanks. => [calm] Smartest thing I’ve heard all year. Keep it behind your ear. It’s lucky there.
  ~ smoke
  + case-seb
  + tape-seb
  [calm] A tip, one Sebastian to another. If something ever follows you through a house that isn’t yours, look at it. It hates being looked at. And when you can’t look, run.`,
];

// ------------------------------------------------- the last hour before the road
const PAUSE = [
  and(has("r2", "w1"), no("jeda", "sp2", "r4-met")),
  `[warm] There you are. How’s the street?
  ? Still there. => [happy] Good. I’d got used to it.
  ? Quiet. => [calm] I know. I’ve been listening to it. There’s a moth, and there’s a radio, and there’s him.
  (Behind her the cook is carrying a crate from one side of the stall to the other.)
  [curious] He’s been doing that since you left. Nobody’s asked him to.
  > I think he’s making room.
  + jeda
  [curious] For who?`,
  true,
];
const ROUTE = [
  and(has("sp2", "tins"), no("prep-on", "prep-go", "in-crossroad", "r4-met")),
  `[calm] I had another look at your map, while you were up and down those stairs. The first thing on it is a signpost. Four arms.
  > And after that?
  [calm] After that somebody’s only drawn trees.
  [calm] You don’t have to come. I mean it. I’ve walked into worse on my own.
  ? I know the way to the end of the road. After that it’s new for both of us. => [warm] ... All right. Then we’ll be bad at it together.
  ? You’d be lost by the second lamp. => [laughing] I would NOT! ... By the third.
  [calm] Then tell somebody where you’re going. People who walk into a wood without telling anybody end up in songs.
  > There’s somebody I’d want to tell.
  + prep-on
  [warm] Then go. I won’t leave without you.`,
  true,
];
const TOLD = [
  and(has("prep-on"), no("prep-th", "in-crossroad", "r4-met")),
  `[curious] You’ve got your outdoor face on.
  > I’m going to a forest. A real one, past the end of my street. With the woman I met on my street.
  [curious] What’s she like?
  > She’s got white hair and a sword, and she eats too fast. She’s trying to get home.
  [warm] Does she eat enough?
  ? She does now. => [happy] Good. Then you’ve been listening to me.
  ? I’m working on it. => [warm] Take her something from me, then.
  [worried] Is it far, this wood?
  > We’ve got a map. There’s a cow on it.
  [laughing] Well, if there’s a COW on it!
  > I’ll leave the console on. I always do.
  [calm] Then I’ll leave the gate open. I always do.
  > I tried that gate once. I went straight on, and I came back in by it.
  [curious] Did you? It’s only ever taken me to market.
  + prep-th
  [warm] Here. The heel of the loaf. It’s no good for selling, and it’s very good in a pocket.`,
  true,
];
export const leavable = and(has("prep-on", "prep-th"), no("prep-go", "in-crossroad", "r4-met"));
export const SMALL_ONE = `[curious] And the small one? Is she coming?
  ? She does what she likes. => [happy] Then she’ll fit in. @ans-along
  ? She stays home. It’s warm there. => [warm] Sensible. One of you should be. @ans-home`;
export const READY = `[calm] Ready?
  ? Ready. => [happy] Then up I get. I’ll walk behind you. I’m practising that as well. @ans-go
  ? Not yet. => [calm] Then not yet. The wood isn’t going anywhere. @ans-wait`;

export const awal = {
  cook: {
    key: [GIVES, RETURNS],
    rest: [
      [but("buku-on", "buku"), "[shy] Don’t tell me the number. Tell me when it’s a GOOD number."],
    ],
  },
  ciri: {
    key: [MEETS_HER, PAUSE, ROUTE],
    rest: [
      [no("ciri-met"), "[calm] Don’t mind me. I’m working out which way north is."],
      [but("sp2", "prep-on"), "[calm] It’s a good bench, this."],
      [but("prep-on", "prep-go"), "[warm] Go and tell whoever you want to tell. I’m not going without you."],
      [but("r2", "sp2"), "[happy] I’m sitting. Nobody’s chasing me and I’m sitting. Go on, see to your street."],
    ],
  },
  sebastian: {
    key: [COFFEE_ASKED, COFFEE_LATE, WIRES],
    rest: [
      [(k) => !k.flags.has("sa") && !k.flags.has("seb-met"), "[calm] Keep walking, kid. There’s nothing to see here. I checked."],
      [no("seb-met"), "[tired] Good broth, that."],
      [but("trap-ask", "case-seb"), "[calm] Your place, the archive, the coffee house. Watch the needle, not the wire. No hurry."],
    ],
  },
  theresa: {
    key: [STRAIGHT, TOLD],
    rest: [
      [and(has("t1-told"), no("t1-on", "t1")), "[happy] Two portions, you said. The bread’s nearly there."],
    ],
  },
};
