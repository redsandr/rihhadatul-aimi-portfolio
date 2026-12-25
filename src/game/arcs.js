// The longer arcs: what happens between the big evenings. Same small language
// as talk.js, and everything here is written for this game.
const has = (...ids) => (k) => ids.every((id) => k.flags.has(id));
const but = (yes, no) => (k) => [yes].flat().every((id) => k.flags.has(id)) && !k.flags.has(no);
const part = (k) => Number(k.vars?.fri) || 0;
const and = (...fs) => (k) => fs.every((f) => f(k));
const no = (id) => (k) => !k.flags.has(id);
// She is standing next to him right now, or she was here and isn't tonight.
const beside = (k) => k.pal === "theresa";
const lately = (k) => k.flags.has("th-town") && k.pal !== "theresa" && k.vars?.with !== "theresa" && !part(k);
const meets = (text, flag) => [and(beside, no(flag)), `${text}\n+ ${flag}\n+ th-town`, true];

export const arcs = {
  // ------------------------------------------------------------------- Ciri
  ciri: {
    key: [
      [
        but("sa-on", "sa-1"),
        `[happy] He gave me more bread. I didn’t ask. I think I’m a regular.
        > Ciri. How long have you been sitting here?
        [curious] Since supper. You said I could sit.
        > You can. It’s only... look behind you. Slowly.
        (Four people were standing by the lamp post, holding money, and looking at the sword.)
        [surprised] What are they doing?
        ? They’d like to eat. They’re scared of you. => [sad] ... Oh.
        ? It’s the only table he has. => [surprised] The ONLY one? Why didn’t he say?
        > He’d never say. He’s nice, and you’ve got a metre of steel on your back.
        [shy] I thought he was slow tonight. I thought, how restful, nobody’s in a hurry.
        [sad] I’ve been in people’s way before, you know. Usually there’s fire.
        ? You’re not in the way. The sword is. => [calm] It doesn’t come off. I don’t take it off.
        ? You could sit on the wall with me. => [calm] ... You’d give up a chair for a wall?
        + sa-1`,
      ],
      [
        but(["sa-1", "sa-here"], "sa"),
        `sebastian: [angry] Ma’am. Hands where I can see them.
        [calm] They’re round a cup.
        sebastian: [calm] There’s a sword on your back, in the middle of a street, next to a lit grill and a queue.
        [smug] There’s something under your left arm, and you’ve touched it twice since you crossed the road.
        sebastian: [surprised] ... That’s different. I’m a detective.
        [calm] And I’m a witcher. Now we’ve both said a word.
        cook: [scared] Bang. BANG. Do something. The broth’s going to split.
        ? He’s with me. => [curious] Is he? He’s got your name, and he looks as if he’s carrying it for somebody.
        ? She’s with me. => sebastian: [curious] Kid, is there anybody on this street who ISN’T with you?
        sebastian: [tired] I’ve seen what happens when somebody scared stands next to something sharp. That’s all. It isn’t about you.
        [calm] No. It never is.
        (Nobody moved. A stick fell into the coals.)
        ? Put both of them under the table. => [surprised] BOTH?
        ? Nobody eats until somebody sits. => cook: [excited] THANK you!
        sebastian: [tired] ... I’m off shift. I’ve been off shift for nine years.
        [calm] You first.
        sebastian: [smug] On three.
        ~ land
        (They did it on three. They both cheated and went on four.)
        cook: [happy] There! Look at that! NOW it’s a restaurant!
        [curious] You sleep badly as well.
        sebastian: [surprised] How did you...
        [calm] You sat down facing the road. So did I.
        + sa
        [warm] Sebas. I’ll take the wall. Let that boy with the coins have the chair. He’s been brave for ten minutes.`,
        true,
      ],
      [
        but("wt", "wt-up"),
        `[tired] ... How long was I out?
        > A while. You snore.
        [surprised] I do NOT.
        > Like a cart.
        [curious] Did anything happen?
        ? No. It was quiet. => [calm] ... Quiet. Good. I like quiet.
        ? The fire nearly went out. => [warm] Nearly. That means somebody was watching it.
        (There was a green line by the tent, thin as a thread. She was looking straight at it. Then she looked at me.)
        [calm] Did you sleep?
        > I had the fire.
        [warm] Right. The fire.
        (She didn’t ask again. I noticed that she didn’t ask again.)
        + wt-up`,
        true,
      ],
    ],
    rest: [
      [but("sa-on", "sa"), "I’m getting up. I’m getting up! One more stick, and then I’m getting up."],
      [but("wt-1", "wt"), "(She’s asleep. Both hands open. I’ve never seen them open.)"],
      [but("r5", "wt"), "Ten minutes, you said. Let the honey work. Sit down, you’re making the fire nervous."],
    ],
  },
  // -------------------------------------------------------------- Sebastian
  sebastian: {
    key: [
      [
        and(has("w1-out"), no("sk-on"), no("w2"), (k) => k.done.size >= 2),
        `[calm] Kid. You notice things for a living. Walk me through something.
        > Go on.
        [curious] Coffee place, I hear it. Archive, I hear it again. Eleven nights in a row, some guy in a hood stands at that mailbox. Doesn’t post anything. Goes away.
        > People do all kinds of things at night.
        [smug] That’s what people say when they’ve got a theory.
        ? Maybe he likes mailboxes. => [calm] Nobody likes mailboxes.
        ? Maybe he’s shy. => [curious] ... Shy. Huh. Of a slot.
        [calm] He isn’t a threat. I know what a threat stands like. This one stands like a guy outside a hospital room.
        > And you want me to find him.
        [calm] I want you to look at three things and tell me what you see. The box itself. The book in the archive. And whatever’s hanging by your own front door.
        > My front door? Why?
        + sk-on
        [calm] Because it’s got a good view of the mailbox. That’s all. That’s the only reason.`,
      ],
      [
        and(has("sk-1", "sk-2", "sk-3", "sk-draw"), no("sk")),
        `[calm] Okay. We’ve got a face. Put it in your pocket. What else have you got?
        > Fingermarks on the slot. On the outside. None of them go in.
        [calm] Somebody who gets that far. Okay.
        > The book in the archive’s got the same hand eleven times. Blue ink.
        [curious] What colour’s your pen, kid?
        > ... Lots of people have blue.
        [calm] Sure. And by the door?
        > My other coat. The one with the hood. It’s wet.
        [calm] It hasn’t rained on your side of the street.
        ? It’s an old coat. It holds water. => [tired] That’s the worst alibi I ever heard, and I’ve heard “I was with my twin”.
        ? I water the plants in it. => [laughing] In the DARK?
        ? Say nothing. => [calm] ... Yeah. That’s what I’d have said.
        [calm] You know how I close a thing like this? I don’t. I go to the guy’s house and I say, I’m not here about the thing. I’m here because I was passing.
        > And what does he say?
        [warm] He says, “I water the plants in it.” And I say okay. And I pass by again tomorrow.
        + sk
        [warm] I was passing, kid.`,
      ],
    ],
    rest: [[but("sk-on", "sk"), "The box, the book, the coat stand. Take your time. The guy isn’t going anywhere. That’s his whole problem."]],
  },
  // ---------------------------------------------------------------- Theresa
  theresa: {
    key: [
      [
        and(has("t5"), no("t6-on"), (k) => !part(k)),
        `[shy] I’ve been thinking about something, and I’d like to say it while my hands are busy.
        > Say it.
        [calm] You come here every night, and you tell me about them. The cook who shouts. The old woman with the needles. The man who only says “hm”. I know that street better than I know my own fence.
        [shy] And I’ve never seen it.
        ? You could come with me. => [surprised] Could I? Just like that? What would I wear?
        ? Would you want to? => [curious] I’ve wanted to since the second night. You were describing a lamp post.
        > It isn’t much. It’s one street and it’s always the same time.
        [warm] Sebas. I live on a hill with a wheel.
        [calm] You’d have to leave that box of yours switched on, wouldn’t you. The way you did for the girl with the white hair.
        > ... You worked that out.
        [warm] I live in it, love. I’ve heard you put the kettle on.
        + t6-on
        [happy] Ask me when you’re ready to go. I’ll do my hair. No, I won’t. Yes, I will.`,
      ],
      [
        and(has("t6-home"), no("t6")),
        `[happy] My feet hurt. I’m not used to a road that somebody’s ironed.
        > Was it all right?
        [warm] It was LOUD! There was a man selling meat by yelling at it! A woman I’d never met told me I had good wrists!
        [calm] And nobody asked me for anything. I kept waiting. I had my sleeves rolled up the whole evening.
        ? They liked you. => [shy] They liked who I came with.
        ? You can come again. => [warm] I know I can. That’s the part I’m going to lie awake over.
        [calm] Can I tell you what I saw? You’ll say it isn’t true.
        > Tell me.
        [calm] Every one of them looked up when you came past. And you looked at your shoes. Every time. As if you’d broken in.
        > ... I didn’t notice.
        [warm] No. You notice pennies.
        + t6
        [warm] That’s all. I only wanted you to have it in your books. “They looked up.” Put a number next to it if it helps.
        > Theresa, I...
        [curious] Yes?
        > ... I’ll wash up.
        [warm] Mm. You’ll break something. Go on, then.
        > (There was one plate to wash. It was mine. I’d noticed that before. I meant to say something about it.)`,
      ],
      [
        but("t6", "t7-on"),
        `[curious] That cook of yours. What does he put in the sauce?
        > He won’t tell anybody. His own nephew doesn’t know.
        [smug] Mm. And he had four slices of my rye, and he said, “What’s in it,” and I said, “Flour.”
        > You didn’t tell him?
        [laughing] I did! It’s flour, water, salt and four days! He thought I was being CRUEL!
        [calm] Take him this one. It’s the good one, from the back. And say: a loaf for a jar. He’ll understand. We’re the same kind of difficult.
        + t7-on
        ~ paper`,
      ],
      [
        and(has("t7-jar", "t7-taste"), no("t7")),
        `[excited] Candlenut! He never TOLD you?
        > He made me turn round while he filled it.
        ~ bite
        [surprised] ... And the sugar. He’s let it go too far on purpose, and then stopped.
        > He says that’s the whole secret. When to stop.
        [calm] It’s the same with bread. My mother used to say, anybody can start a loaf.
        [warm] Come here. Wash your hands. You’re making the next one.
        > I’ve never made...
        [calm] I know. Push. Fold. Turn it. No, love, you’re not apologising to it. PUSH.
        ? It’s sticking to me. => [laughing] It does that when it isn’t sure of you. Keep going.
        ? How do I know it’s done? => [calm] You don’t. You stop, and you wait, and you find out in the morning. That’s why nobody likes baking.
        (We stood there. She did one half and I did the other. Hers was a loaf. Mine was a kind of event.)
        [curious] What are you putting off, Sebas?
        > Sorry?
        [calm] You knead like somebody who’s putting something off. I’ve got four days in every loaf. I know what it looks like.
        ? Nothing. Work. => [calm] Mm. Work.
        ? I’ll tell you. Not tonight. => [warm] Then I’ll ask you not tonight.
        + t7
        [warm] I’ll bake yours next to mine. Don’t look at me like that. They all come out bread.
        > (She cut me the first slice, and had the crust herself, standing up, with one eye on the oven. I thought: somebody ought to ask her. Then it was in my mouth, and it was still hot.)
        > Theresa, I...
        [calm] Mm?
        > ... need a spoon.
        [warm] It’s in your hand, love.`,
      ],
      [
        but("th-save", "th-saved"),
        `[angry] Hold still. Look at me. How many of me are there?
        > One. One’s plenty.
        ciri: [surprised] You came out of the TREES. With a SHOVEL.
        [angry] It was next to the door!
        [worried] He said “the forest”. He said “with Ciri”. He said it the way he says “I’ve eaten”. So I sat at my table for as long as I could stand it, which was about one candle.
        > How did you find us?
        [calm] You left the box on, love. And then I asked for a girl with white hair. You said that once. White hair, and she stands as if there’s a wind. There’s only one of those.
        ciri: [shy] ... Do I stand like that?
        [calm] You do. Turn round, there’s a leaf in the cut.
        ? You could have been hurt. => [angry] So could YOU! You’d never held a sword before Thursday!
        ? You hit him with a shovel. => [shy] He had his back to me. I know. I’m not proud. I’m a BIT proud.
        ciri: [laughing] He’s four hundred years old, and he went “oof”!
        (She laughed. Then her hands started to shake, and she put them under her apron.)
        [sad] The last time I was too late, Sebas. I had a barrow and I was too late for all but one. So don’t you tell me I shouldn’t have come.
        > I wasn’t going to. I was going to say thank you.
        [warm] ... Well. Then say it, and eat this.
        ~ bite
        + th-saved
        [calm] Finish it, the two of you. He’s limping now. And then you come home and let me see that arm in the light.`,
        true,
      ],
    ],
    chat: [
      [and(has("th-saved"), no("r6")), `[calm] I cleaned the shovel. There was frost on it, and it wouldn’t melt.
        > Are you all right?
        [warm] I’ve hit a knight. Nobody at the well would believe me. I keep smiling at the hens.`],
      [and(has("th-sea"), (k) => !part(k)), `[calm] I dreamt about it. The sea. It was only breathing.
        > Was it a good dream?
        [warm] I woke up and listened for it. And there was the wheel. So, nearly.`],
      [and(has("t6"), no("cf")), `[curious] How’s the old woman’s knee? And did the thin boy ever stand still?
        > You remembered all of them.
        [surprised] Of course I did. They told me things.`],
      [and(has("t7"), (k) => !part(k)), `[happy] Your loaf. I kept it. It’s holding the door open.
        > It’s that bad?
        [laughing] It’s the best doorstop I’ve ever had!`],
    ],
    rest: [
      [but("t6-on", "t6-home"), "I’ve got my good apron on under this one. I’m only saying."],
      [but("t7-on", "t7-jar"), "A loaf for a jar. Don’t let him bargain. He’ll cry, but don’t let him bargain."],
    ],
  },
  // ------------------------------------------------- what the town makes of it
  cook: {
    key: [
      [
        and(but("r1", "sa-on"), no("r2-on"), (k) => !k.vars?.fri),
        `[shy] Bang. Come here. Closer. Don’t look at her.
        > At who?
        [scared] Your GUEST. Lovely girl. Eats like a dream. She’s been sitting there for three hours.
        > You said the table had been waiting two years for somebody to sit.
        [worried] One! I meant one, and then ANOTHER one! See the lamp post? That’s eleven portions, standing by a lamp post. They won’t come nearer. She’s got a SWORD, Bang!
        ? Tell her. => [surprised] ME? Tell HER? What if she says “no” in the sword way?
        ? She’d move if she knew. => [sad] I know she would. That’s why I can’t say it. She said the soup was sweet.
        [shy] You do it. You say things so quietly that people think they had the idea.
        + sa-on
        [calm] And take her another stick, while you’re at it. So she doesn’t think it’s about the money.`,
      ],
      [
        but("t7-on", "t7-jar"),
        `[excited] Is that RYE? Is that the rye? Give it. Give it here. Don’t breathe on it.
        > She says: a loaf for a jar.
        [angry] A jar? Of the SAUCE? She wants THE SAUCE?
        > She said you’d understand.
        [sad] My grandmother’s sauce. My uncle asked me for it on his DEATHBED. He got better, and I still didn’t tell him.
        ~ bite
        [surprised] ... Four days. She said four days. I thought she was joking. You can taste all four.
        ? She thinks you’re both difficult. => [happy] We ARE! Finally! Somebody who’s difficult about the right things!
        ? You don’t have to. => [calm] No. I do. She sent the good one. This is the one from the back.
        [calm] Turn round, Bang. No, all the way. Look at the sea.
        ~ smoke
        [shy] Tell her the secret isn’t in the jar. It’s when to stop. I burn it on purpose, and then I get scared, and THAT’s when it’s done.
        + t7-jar
        [warm] And tell her the lid’s to come back. With something in it.`,
      ],
      meets(`[surprised] Bang. Bang! There’s a LADY with you!
        > This is Theresa.
        theresa: [warm] You’re the one who’s on my side.
        [surprised] ... The BREAD? You’re the BREAD?
        theresa: [laughing] I’m the bread!
        [excited] Sit! Nobody else sit! LADIES AND GENTLEMEN, we’re closed, we’re OPEN, but only for her!
        theresa: [curious] Is he always like this?
        > This is him whispering.
        ~ bite
        theresa: [warm] It’s better here. It’s louder. I think it’s meant to be eaten loud.
        [shy] ... She said it’s better here. Did you hear that? Write it down. Put it on the CART.`, "th-cook"),
    ],
    chat: [
      [lately, `[curious] Where’s your lady, Bang? The bread one?
        > She’s at home. She’s got a mill to run.
        [sad] I kept the good stool wiped. Three nights now. I’m not saying anything. I’m just saying it’s very clean.`],
    ],
  },
  nenek: {
    key: [
      meets(`[curious] Hm. Turn round, girl. Let me look at you.
        theresa: [surprised] ... Like this?
        [happy] Good wrists. Good wrists, Sebas! You can’t teach wrists!
        theresa: [curious] What are you knitting?
        [calm] It was a sock. Now it’s a longer sock. Do you spin?
        theresa: [warm] My mother did. I only ever get lumps.
        [warm] Lumps are where you were thinking about something. Sit. Hold this.
        (They talked about wool for a quarter of an hour. I was not needed. It was wonderful.)
        [smug] And how long have you known our Sebas?
        theresa: [calm] Eleven nights. And a good while before that.
        [warm] Mm. She counts too. Keep her, nak.`, "th-nenek"),
    ],
    chat: [
      [lately, `[smug] That girl with the wrists. You came past twice without her.
        > She lives a bit far away, Nek.
        [calm] My husband lived across a river. He had a boat. That’s all I’m going to say. A BOAT.`],
    ],
  },
  fisher: {
    key: [
      meets(`Hm.
        theresa: [calm] Hm.
        [surprised] ...
        (He moved his bucket over. In all the years, I’ve never seen him move the bucket.)
        theresa: [surprised] So that’s it. That’s the sea.
        > That’s it.
        theresa: [calm] It doesn’t stop.
        [calm] No.
        theresa: [sad] I’ve only ever seen water that’s going somewhere. A stream’s got work to do. That one’s just... staying. And breathing.
        ? Do you want to go closer? => theresa: [warm] No. This is close enough to be brave.
        ? What do you think of it? => theresa: [calm] I think it’s very big to be so gentle about it.
        [warm] ... That’s right.
        (Two words. She got two words out of him.)
        + th-sea`, "th-fisher"),
    ],
    chat: [[lately, `[calm] The miller.
        > Theresa? She’s at home.
        [calm] Hm. ... She can come and be quiet here. Tell her.`]],
  },
  nurse: {
    key: [
      meets(`[tired] Evening, Sebas. And... sorry, have we met? I’ve met four hundred people today.
        theresa: [worried] When did you last sit down?
        [surprised] Me? I’m fine. I’m always...
        theresa: [calm] No. Here. Sit. Give me the bag.
        [shy] ... Nobody ever tells ME to sit.
        theresa: [warm] I had a full house of hurt people once, and nobody told me either. So I’m telling you.
        (She sat. For about as long as it takes to drink one glass of water. Theresa held the bag the whole time, as if it were a baby.)
        [warm] Is she a doctor?
        > She’s a miller.
        [warm] Same thing.`, "th-nurse"),
    ],
    chat: [[lately, `[curious] That woman who took my bag. Is she all right? I never got to ask HER.
        > I’ll ask her for you.
        [warm] Do. We always forget to ask the ones who ask.`]],
  },
  courier: {
    key: [
      meets(`[excited] Hi hi hi can’t stop! ... Who’s this? I’ve got four minutes!
        theresa: [curious] What happens after four minutes?
        [surprised] It’s... late. It’s late, after that.
        theresa: [curious] And then what happens?
        [surprised] ... I run faster?
        theresa: [calm] Do you want some bread?
        [shy] I haven’t got... it’s only that nobody’s... yes. Yes please.
        (He ate it running on the spot. She watched his knees with real concern.)
        [happy] TELL HER SHE’S VERY NICE!
        theresa: [laughing] I’m right here!`, "th-courier"),
    ],
    chat: [[lately, `[curious] Where’s the bread lady? I’ve got a parcel for her! Well. I’ve got a BOX for her. I drew a loaf on it.
        > I’ll take it to her.
        [shy] Say it’s from the knees.`]],
  },
  guard: {
    key: [
      meets(`[calm] Halt. Two persons. I only have one of you in the book.
        > This is Theresa. She’s with me.
        [curious] Address?
        theresa: [calm] The mill. Past the well, left at the three crosses.
        [worried] There’s no well on my map.
        theresa: [warm] There’s a very good one. I’ll show you if you’re passing.
        [shy] Nobody’s ever invited me past the edge of the map.
        theresa: [curious] What do you guard, all night?
        [calm] Doors. ... People. The dark, mostly. I look at it so it knows somebody is.
        theresa: [warm] Then I’ll sleep better. I’ve been doing the west side.
        (He wrote it down. “West side: covered.” He underlined it.)`, "th-guard"),
    ],
    chat: [[lately, `[calm] The west side has not reported in.
        > Theresa? She’s home, sir.
        [worried] Tell her all quiet here. Regulations. ... And ask if she’s all quiet there.`]],
  },
  photographer: {
    key: [
      meets(`[calm] Don’t move. Not you. Her.
        theresa: [scared] What is it? What’s it going to do?
        [calm] It’s going to look at you for one hundredth of a second. Then it’s over.
        theresa: [shy] I’ve got flour on me.
        [calm] Yes. That’s why.
        ? Look at the sea. => theresa: [warm] ... Oh. All right. Like that?
        ? Think about dipping bread. => theresa: [laughing] In the BROTH! 
        ~ flash
        [warm] Got it.
        theresa: [surprised] Is that ALL? Is that me? In there?
        [calm] Come back when it’s dry. You laughed. People never laugh, they show me their teeth.
        + th-photo`, "th-photographer"),
    ],
    chat: [[lately, `[calm] The woman with the flour. She’s dry. The picture, I mean.
        > How did it come out?
        [warm] I’ve put it in the window. People stop. They don’t know who she is, and they slow down.`]],
  },
  driver: {
    key: [
      meets(`[excited] Bang! Lift? Two people, one bike, no problem, hold my helmet!
        theresa: [curious] Is it an animal?
        [laughing] She’s a HONDA!
        theresa: [calm] What does she eat?
        [sad] Money.
        theresa: [warm] Mine’s got a wheel as well. It doesn’t go anywhere. It’s very good at it.
        [surprised] A wheel that doesn’t go anywhere? What’s it FOR?
        theresa: [smug] Lunch.
        [laughing] Bang, she’s FUNNY! Why didn’t you say she’s FUNNY?`, "th-driver"),
      [
        but("bk-dead", "wk-gas"),
        `[laughing] Bang! I HEARD it! The whole street heard it! “Brrrp. Brp. Pp.” And then a lady’s voice!
        > It ran out of petrol. And oil. It’s a two stroke. You have to mix it.
        [curious] And did you mix it?
        > I meant to.
        [laughing] He MEANT to! With a passenger! With a passenger with a SWORD!
        ? Please. How much for a litre? => [warm] For you? Free. For the story? Also free. I’m going to tell it until I die.
        ? She said horses don’t do this. => [laughing] She’s RIGHT! They DON’T!
        [calm] Here. One litre, and a little tin of oil. Twenty-five to one. YOU mix it, so you remember. And Bang, there’s a little window on the tank. You look in it. BEFORE.
        + wk-gas
        ~ water`,
      ],
    ],
    chat: [[lately, `[curious] The funny lady! With the wheel! Is she coming back?
        > When she’s got an evening.
        [happy] Tell her I asked my bike what it’s for. It didn’t know either!`]],
  },
  barista: {
    key: [
      meets(`[calm] One coffee. And for the lady?
        theresa: [curious] What is it?
        [surprised] What’s... COFFEE?
        > She’s never had it.
        [calm] ... Sit down. Both of you. Nobody talk.
        (He used the good beans. He warmed the cup. He put it in front of her like a letter.)
        ~ cup
        theresa: [scared] It’s burnt!
        [calm] Yes.
        ~ cup
        theresa: [surprised] ... It’s burnt ON PURPOSE. There’s chocolate in the burn. No. There’s a WOOD in it.
        [warm] Robusta. From up in the hills. Forty years, and nobody’s said “a wood”.
        theresa: [excited] Why’s my heart doing that?
        > That’s normal.
        theresa: [excited] I could bake for NINE DAYS!
        [laughing] That’s also normal.`, "th-barista"),
      [
        but("bk-dead", "wk-bag"),
        `[calm] You look like a man who’s promised something to a cat.
        > ... How did you know?
        [calm] She came past. Tail up. She looked at the shelf, and she looked at me, and she went on.
        > One packet of Whiskas. The one with the fish on it.
        [curious] Ocean fish, or the other one?
        ? She’d want the ocean one. => [calm] She’d want what I’ve got. I’ve got ocean fish.
        ? What’s the other one? => [calm] Also fish. But he looks sadder on the packet.
        + wk-bag
        [warm] On the house. A promise to a cat isn’t a sale.`,
      ],
    ],
    chat: [[lately, `[calm] I’ve been saying it. “A wood.” It’s on the board now. “Kopi hitam. There’s a wood in it.”
        > Did anybody order it?
        [warm] Everybody. ... Bring her by. The nine days must be nearly over.`]],
  },
  student: {
    key: [
      meets(`[tired] Bang, what’s another word for... oh. Hello.
        theresa: [curious] Is that a window? Who’s in it?
        [shy] It’s my thesis. Nobody’s in it. That’s the problem with it.
        theresa: [calm] What’s it about?
        [surprised] It’s about whether... whether people who help each other do better than people who don’t. With numbers.
        theresa: [surprised] And do they?
        [shy] p less than nought point nought five.
        theresa: [curious] Is that yes?
        [happy] ... It’s YES. It’s the smallest yes there is.
        theresa: [warm] Then write that down. I’d read that.
        (He typed it. I saw. “It is the smallest yes there is.” He deleted it. Then he put it back.)`, "th-student"),
    ],
    chat: [[lately, `[happy] My supervisor liked the sentence! The small yes!
        > Theresa’ll be glad.
        [shy] I put her in the thanks. I didn’t know her surname, so I wrote “the miller”.`]],
  },
  archivist: {
    key: [
      meets(`[calm] Shh. Two of you? Twice as shh.
        theresa: [calm] What is all this?
        [curious] Everything that happened, madam. In boxes.
        theresa: [sad] ... All of it? Do you have the ones who weren’t important?
        [surprised] Those are the only ones I have. The important ones are in books.
        theresa: [shy] There’s three names I’d like to give you. Nobody’s got them but me.
        (He took a new card. He sharpened the pencil. She said them, slowly, and he wrote them, and asked how to spell the second one.)
        [warm] There. Now it’s two of us.
        theresa: [sad] ... I’ve been so worried about forgetting how it’s spelled.
        + th-names`, "th-archivist"),
    ],
    chat: [[lately, `[calm] Your friend’s three. I’ve put them in the fireproof drawer.
        > Thank you.
        [shy] I read them out, at closing. Aloud. It seemed rude not to.`]],
  },
  keeper: {
    key: [
      meets(`[curious] New one. Yours?
        > This is Theresa.
        theresa: [happy] Goats!
        [surprised] ... Most people say “ew”.
        theresa: [calm] That one’s limping. Front left. There’s a stone in it.
        [surprised] ELEVEN? She lets NOBODY near that foot!
        (Theresa had already picked it up. The foot. The goat looked at me as if I’d arranged this.)
        [warm] Do you want a job?
        theresa: [laughing] I’ve got one! It never stops!
        [warm] No. They don’t, the good ones.`, "th-keeper"),
    ],
    chat: [[lately, `[calm] Eleven walks up to strangers now and shows them her foot. That’s your friend’s doing.`]],
  },
  stars: {
    key: [
      meets(`[calm] Careful, there’s a step. Do you two want to see something old?
        theresa: [surprised] Those are the SAME ones.
        [curious] The same as what?
        theresa: [calm] As mine. That’s the cart. My father showed me the cart. I thought everything would be different here.
        [warm] They don’t move for anybody. That’s the nice thing about them.
        theresa: [warm] So when I’m at home, and he’s here...
        [calm] Same cart.
        ? I’ll look at eight. => theresa: [warm] I’ll look at eight as well. Whenever eight is.
        ? Say nothing. => (She’d taken hold of my sleeve. I don’t think she knew.)
        + th-hill`, "th-stars"),
    ],
    chat: [[lately, `[shy] Your friend waved at the plough before she left. I’ve started doing it too.`]],
  },
  // ------------------------------------------------------- two in flat 302
  ashley: {
    key: [
      [
        and(has("pl"), no("pt-on"), (k) => !part(k)),
        `[calm] Sebby. Can you keep a secret from ONE person?
        > Which one?
        [smug] Guess. There’s a tin. Behind the bath, in the flat. Peaches. It’s the last one. I hid it on day three.
        > From Andrew.
        [sad] He’d have given it to me. He’d have said he wasn’t hungry. He says it so WELL. So I hid it, for when he’d stopped being able to say it.
        ? That’s kind, Ashley. => [angry] It is NOT. It’s STRATEGY.
        ? You’re out now. You could eat it. => [shy] ... Then there isn’t one. You know? If we eat it, there isn’t a last one any more.
        + pt-on
        [calm] So. You don’t know anything. Go and not know it somewhere else.`,
      ],
      [
        and(has("fm-found"), no("fm")),
        `[scared] ... Where did you get that.
        > It was under the tyre of the driver’s bike. Folded very small.
        [angry] It BLEW there.
        > It’s got tape on it, Ashley.
        (She looked at the form. “Archive assistant. Tuesdays to Saturdays.” Andrew’s handwriting, all in capitals, as if somebody might shout at it.)
        [sad] Tuesdays to SATURDAYS, Sebby. That’s nearly all the days.
        ? He’s coming home every evening. => [sad] That’s what “every evening” is FOR. It’s so there can be one when he doesn’t.
        ? Tell him you’re scared. => [angry] He KNOWS I’m scared! That’s why he hasn’t ASKED about it!
        andrew: [tired] ... I can hear you. It’s one street.
        (Nobody said anything. The mint moved a bit.)
        andrew: [calm] I put my name on it, and then I put yours. Look at the bottom. “Can be reached at.” That’s you. I haven’t got anybody else to put there. I don’t WANT anybody else there.
        [shy] ... It’s spelled wrong.
        andrew: [laughing] It’s spelled LEYLEY.
        ? Give it back to him. => [calm] Here. It’s creased. You’ll look like a person who gets creased.
        ? Leave it on the table between them. => (It lay there for a bit. Then she pushed it over with one finger.)
        [angry] And if you’re late, I’m eating the peaches!
        andrew: [surprised] ... What peaches.
        [scared] ...
        andrew: [calm] Behind the bath?
        + fm
        [laughing] YOU KNEW?`,
      ],
    ],
    chat: [
      [and(has("fm"), (k) => !part(k)), `[smug] He came home at six minutes past. I had the tin opener in my HAND.
        > Did you open it?
        [warm] Half each. He got the one with the stone in it. There’s not supposed to BE a stone in it.`],
      [and(beside, no("th-ash")), `[curious] Who’s THAT? Why’s she looking at my sleeves?
        theresa: [calm] They’re coming apart. Have you got a needle?
        [surprised] ... Andy has.
        theresa: [warm] Come here, then.
        (She let her. Ashley let a stranger hold her arm for eleven stitches. Andrew didn’t breathe once.)
        [shy] It’s... fine. It’s GREEN, but it’s fine.`],
    ],
    rest: [[but("fm-on", "fm-found"), "I haven’t seen ANY form. What form. Why would there be a form. Look somewhere FAR."]],
  },
  andrew: {
    key: [
      [
        but("pt-on", "pt-two"),
        `[tired] Hey. Can you keep something from my sister?
        > ... I’m getting good at it.
        [calm] There’s a tin of peaches behind the bath. She thinks I don’t know. I found it on day four. I put it back exactly the same way.
        > Why didn’t you say anything?
        [warm] Because she looked at the bathroom door every time she got scared. And then she wasn’t. I wasn’t going to take that off her for a peach.
        ? You two should talk. => [tired] We talk all day. That’s different.
        ? She did it for you. => [surprised] ... She said that? ... No. Don’t tell me. I’d have to do something with my face.
        + pt-two
        [calm] It’s just a tin. It’s only the last one if somebody opens it.`,
      ],
      [
        and(has("pt-two", "pt-face"), no("fm-on")),
        `[worried] Sebas. Have you seen a piece of paper? Folded? It’s an application. For the archive. He needs somebody who’s quiet and can lift.
        > That’s you.
        [shy] That’s what I thought. I filled it in last night. I got up early. It was on the windowsill. Now it isn’t.
        > Was the window open?
        [tired] No.
        ? Maybe it fell. => [tired] Upwards? Into somebody’s pocket?
        ? Do you think Ashley... => [calm] I don’t think anything. If I think it, I have to be angry. I’d like to just find it.
        + fm-on
        [calm] She went out for “air”. Ten minutes. Towards the bikes. She hates air.`,
      ],
    ],
    chat: [
      [and(has("wa"), (k) => !part(k)), `[warm] First shift. I shelved eleven years of water bills. Nobody screamed. I had a SANDWICH, Sebas.
        > How’s she taking it?
        [laughing] She brings me lunch. At ten. And at eleven. And at two.`],
    ],
  },
  // --------------------------------------------------------- the coin, again
  cahara: {
    key: [
      [
        and(has("cc-cups"), no("cc")),
        `[happy] You WATCHED me! Sit! Mind the... no, not there. That’s the good spoon.
        (There was a cloth on the floor of the cell. On it: a thimble, a whistle, a sugar spoon. In a row. Straight.)
        > Cahara.
        [shy] Before you say it: I know what it looks like.
        > It looks like Nenek’s thimble.
        [calm] It’s a lovely thimble. It’s got a dent just where her thumb goes. I wasn’t going to SELL it.
        ? Then why take it? => [shy] ... Have you ever had a shelf?
        ? Why are they in a row? => [shy] That’s how people have them. Isn’t it? In a row.
        [sad] I’ve carried everything I own since I was eleven. It’s always been one bag, and the bag’s always been ready. And I got to the top of those stairs, and she opened the door, and I looked past her, and she’s got a SHELF, Sebas. With a cup on it. Just standing there. Not packed.
        > So you wanted to practise.
        [laughing] When you say it like that, I sound sweet. Don’t spread it about.
        [sad] I couldn’t go in. I said I’d forgotten something. I’ve been down here trying to have things.
        ? Give them back yourself. => [scared] In PERSON? With my FACE?
        ? Start with one that’s yours. => [surprised] ... I haven’t got one that’s mine.
        (I had the coin in my pocket. The one that always lands on heads.)
        > You gave me this. It’s yours, if you want it for a shelf.
        [surprised] ... That’s no good for anything. It’s got two heads.
        > I know. I’ve thrown it about forty times.
        [laughing] You KNEW! You knew and you didn’t say!
        [warm] ... Then I suppose it’s not for deciding things. It’s just for looking at.
        + cc
        [warm] I’ll take the spoon back first. He seems like he’d only sigh. Work up to the grandmother.`,
      ],
    ],
    chat: [
      [and(has("cc"), (k) => !part(k)), `[happy] She made me ROPE. The old woman. I said sorry, and she said, “You’ve got idle hands,” and now I’m holding wool on Thursdays.
        > It’s always Thursday.
        [laughing] That’s what I said!`],
      [and(has("cc"), (k) => !part(k)), `[warm] It’s on the shelf. The coin. Next to the cup.
        > Heads up?
        [smug] What do YOU think?`],
    ],
  },
  // -------------------------------------------------------- counting the floor
  fran: {
    key: [
      [
        and(has("ft", "tenma-met"), no("fr-on")),
        `[calm] Four hundred and eleven. You’re standing on four hundred and twelve.
        > Sorry. What are we counting?
        [happy] The floor! If I count the floor I don’t have to count the days. The floor’s always the same. It’s very polite.
        ? How many days is it? => [calm] Lots. But I don’t count those. I just said.
        ? Can I count with you? => [happy] You can hold my place. Put your foot there. Don’t think about anything loud.
        > Fran, the door’s open. Did you know? The big one.
        [calm] I know. Mister Midnight and I looked at it. He’s waiting for me to be ready. I’m waiting for HIM to be ready. We’re both very patient.
        > There’s somebody I’d like you to meet. He’s a doctor.
        [scared] ...
        > He’s not that kind.
        + fr-on
        [calm] They all say that. You can bring him. But he has to take his shoes off, and he’s not allowed a clipboard.`,
      ],
      [
        but("fr-doc", "fr"),
        `(Doctor Tenma had taken his shoes off. There was a hole in one sock. He didn’t hide it.)
        tenma: [calm] Good evening. May I sit on the floor?
        [curious] Which number?
        tenma: [calm] I’m not sure. Which ones are free?
        [calm] ... Two hundred and six.
        (He sat down on two hundred and six. He didn’t say anything else. After a while he started to count, very quietly, and Fran listened with her whole face.)
        tenma: [calm] ... Two hundred and seventeen. Two hundred and eighteen. Two hundred and nineteen. Two hundred and twenty. Two hundred and twenty-two. Two hundred and twenty-three.
        [surprised] Wait. WAIT. There’s one missing! Sebas, did you hear it? Which one did he step over?
        ?x Two hundred and nineteen. => [calm] No. He said that one very nicely. Listen with your whole face.
        ?x Two hundred and twenty-three. => [curious] That’s the last one he said. You weren’t listening, you were WATCHING.
        ? Two hundred and twenty-one. => [excited] YES! You DO check things!
        tenma: [surprised] Did I miss one?
        [happy] Twenty-ONE! It’s that one, with the crack! Everybody misses it! It’s shaped like a duck!
        tenma: [warm] So it is. I’d have walked straight past it. Would you show me the rest?
        (She showed him the rest. It took an hour. He got four more wrong, and she put every one of them right.)
        [calm] You’re not very good at it.
        tenma: [warm] No. I think I need somebody to check.
        [curious] ... Sebas? Is it very quiet, where you live?
        (I had something funny ready. I always have something funny ready.)
        > ... Yes. Sometimes it is.
        [calm] I thought so. You’ve got a quiet coat.
        ~ purr
        [warm] Here. It’s Mister Midnight’s second-best bell. You hang it up where the wind is. Then there’s one sound.
        + fr
        + has-bell
        [happy] It’s not a present. It’s a PRESCRIPTION.`,
      ],
    ],
    chat: [
      [and(has("fg"), (k) => !part(k)), `[happy] We went out AGAIN! As far as the gate! It was four hundred and sixty steps and Mister Midnight walked all of them himself!
        > What was it like?
        [calm] Big. There wasn’t a floor. I had to count the birds, and they don’t hold still.`],
      [and(has("fr"), (k) => !part(k)), `[curious] Did you hang it up?
        > By the window.
        [happy] And? Is it one sound?
        > It’s one sound.`],
    ],
    rest: [[but("fr-on", "fr-doc"), "No shoes and no clipboard. I’ll be on four hundred and twelve."]],
  },
  tenma: {
    key: [
      [
        but("fr-on", "fr-doc"),
        `[calm] You’ve got the face of somebody with a question about somebody else.
        > There’s a girl. In a ward. The door’s open, and she won’t go out.
        [calm] Is she ill?
        > I don’t think so. I think she’s careful.
        [sad] ... People told her it was for her own good, I suppose.
        ? She doesn’t like doctors. => [warm] That’s a sensible child. I don’t like most of them.
        ? You’re not allowed a clipboard. => [surprised] ... I haven’t got one. ... No shoes, either? Good. That’s how you can tell somebody’s not about to leave.
        [calm] I won’t get her out of there, you know. I want to say that first. I’ll only sit where she’s sitting. The door’s her business.
        + fr-doc
        [calm] I’ll go ahead. You’d better bring the box with the light on. I still don’t understand how one gets in.`,
      ],
    ],
    chat: [[and(has("fr"), (k) => !part(k)), `[warm] She sent me a list. “Things that are real.” I’m number six. I’m after the duck.
        > That’s high.
        [shy] It’s the best reference I’ve ever had.`]],
  },
};
// The three who are missing something, each in their own way.
const lost = (id, flag, text) => [(k) => k.flags.has("cc-on") && !k.flags.has(flag) && !k.flags.has("cc"), `${text}\n+ ${flag}`];
arcs.nenek.key.push(lost("nenek", "cc-1", `[worried] Nak, have you seen my thimble? Silver. It’s got a dent where I bit it in 1961.
        > When did you have it last?
        [calm] A thin man admired it. Lovely manners. He told me I had a queen’s hands. Then he had to go very suddenly.
        ? Did he smell of damp? => [surprised] He smelled like a CELLAR!
        ? I’ll look for it. => [warm] Don’t be cross with him, if it’s him. He looked at my kettle as if it were a church.`));
arcs.barista.key.push(lost("barista", "cc-2", `[calm] I’m one spoon short. The little one, from the sugar.
        > Did somebody take it?
        [calm] A gentleman in leather stirred his coffee for nine minutes. He hadn’t put anything in it. He was just stirring.
        ? What did he say? => [calm] He said, “It’s nice, having one of these.” I said there’s a drawer full. He went very quiet.
        ? I’ll get it back. => [warm] No hurry. I only noticed because the jar looked lonely.`));
arcs.guard.key.push([(k) => k.flags.has("case-dungeon") && k.flags.has("ch") && !k.flags.has("cc-on") && !part(k), `[worried] Sebas. I have to report a crime, and I’m the one I’d report it to.
        > What happened?
        [shy] My whistle. It’s gone. I had it at two. Then a man asked me the way to the dungeon. I said we haven’t got one. He said, “You have now.”
        > ... Was he wearing a lot of leather?
        [surprised] You KNOW him?
        ? I think I know where it is. => [calm] Discreetly, please. If the owls find out I’ve got no whistle, I’m finished.
        ? Has anybody else lost something? => [calm] Ask the bench. Ask the coffee. I hear things. I can’t whistle about them, but I hear them.
        + cc-on
        + cc-3`]);

// She lets go of the mill for an evening. This is only what she says out there.
export const outside = {
  theresa: {
    chat: [
      [(k) => k.scene === "street" && !k.flags.has("th-first"), `[surprised] It’s all LIT. Who lights them all?
        > Nobody. They come on by themselves.
        [calm] That’s sad. ... No. That’s wonderful. That’s both.
        + th-first`],
      [(k) => k.scene === "street", `[curious] Which one’s your window?
        > That one. The orange one.
        [warm] I know it. I see it from the other side. It’s the same colour.`],
      [(k) => k.scene === "street", `[calm] Everything’s so CLOSE here. If you dropped a pan, four people would come.
        > They would. They’d have opinions about the pan.
        [warm] I’d drop one every day.`],
      [(k) => k.scene === "street", `[shy] That boy looked at us, and then he looked at you, and he winked.
        > That’s the driver. He winks at petrol.
        [laughing] Well, I winked back! I don’t know what I’ve agreed to!`],
      [(k) => k.scene === "street" && k.wet > 0, `[happy] It rains the same!
        > Did you think it wouldn’t?
        [warm] I thought you’d have done something about it by now.`],
      [(k) => k.scene === "home", `[calm] So this is where you sit.
        (She looked at the desk, and the bed, and the one cup. She didn’t say anything about the one cup.)
        [warm] It’s tidier than you said. ... It’s quieter than you said.`],
      [(k) => k.scene === "home", `[surprised] Is that MY MILL? In that little box?
        > ... Yes.
        [curious] It looks so small. The wheel’s stopped. ... Does it stop when I’m not there?
        > It waits for you.
        [calm] Nobody’s ever told me that. I always wondered.`],
      [(k) => k.scene === "archive", `[calm] It’s like the granary. Everything somebody was frightened of running out of.`],
      [(k) => k.scene === "warung", `[curious] Those four are shouting at a drawing of a mountain.
        > That’s the stock market.
        [calm] It’s going down on the right-hand side. Somebody should tell them to go round.`],
      [(k) => k.scene === "gallery", `[surprised] You made these? With your hands?
        > With a mouse.
        [surprised] ... A MOUSE?`],
      [(k) => k.scene === "crossroad", `[calm] It smells of home. Straw and somebody’s cow.
        > That’s Komala’s... no. That’s just the cow.
        [happy] Good evening, cow.`],
      [(k) => k.scene === "hill", `[calm] That’s everybody? All those little lights?
        > That’s everybody.
        [warm] You could cover it with one hand. ... I wouldn’t.`],
      [(k) => k.flags.has("th-sea"), `[calm] Can I ask you something, while we’re both looking the other way?
        > Yes.
        [calm] If I stayed in that mill for the rest of my life, would you come back to it?
        ? Every night. => [warm] You didn’t even add it up first.
        ? I’d get lost without it. => [warm] ... I’ll keep the lamp on, then. I’d have kept it on anyway.`],
    ],
    asks: [
      ["What do you like best so far?", `[happy] The noise! At home, if somebody laughs, it’s me!`],
      ["Are you cold?", `[calm] No. ... Are you asking because I’m cold, or because you’d like to do something about it?\n> ... The second one.\n[warm] Then I’m a bit cold.`],
      ["Shall we go home?", `[calm] Yes. Before I start liking it too much.\n~ go-home`],
    ],
    rest: [
      [(k) => k.scene === "street", "Go on, I’m right behind you. I’m reading the signs. There are so many SIGNS."],
      [null, "I’m with you. Don’t walk so fast, I’m looking."],
    ],
  },
};

// ------------------------------------------------------------- the missions
const f = (id) => (p) => p.flags.has(id);
const either = (...ids) => (p) => ids.some((id) => p.flags.has(id));
const ask = (text, npc, flag, scene) => ({ text, at: { npc, ...(scene && { scene }) }, done: f(flag) });
const some = (ids) => (p) => [ids.filter((id) => p.flags.has(id)).length, ids.length];
const all = (ids) => (p) => ids.every((id) => p.flags.has(id));
// Twelve people to introduce her to. Five make an evening.
export const MET = ["cook", "nenek", "fisher", "nurse", "courier", "guard", "photographer", "driver", "barista", "student", "archivist", "keeper", "stars"].map((id) => `th-${id}`);
export const EVENING = 5;
const met = (p) => MET.filter((id) => p.flags.has(id)).length;

// Older saves went past some of these before they existed.
export const seatQuest = {
  id: "sa", title: "One table", from: "The satay cook", needs: "r1",
  brief: "She likes the chair. The chair likes her. Everybody else is standing by the lamp post with their money out.",
  steps: [
    { ...ask("Ask the cook what’s wrong", "cook", "sa-on", "street"), done: either("sa-on", "r2-on") },
    { ...ask("Tell Ciri about the queue", "ciri", "sa-1", "street"), done: either("sa-1", "r2-on") },
    { ...ask("Somebody has seen the sword. Stand between them", "ciri", "sa", "street"), done: either("sa", "r2-on") },
  ],
};
export const watchQuest = {
  id: "wt", title: "Ten minutes", from: "Ciri", needs: "r5",
  brief: "The honey needs ten minutes, and she needs about ten years. I’ve got the fire.",
  steps: [
    { text: "Sit down by the fire", at: { scene: "forest", x: 710, y: 256 }, done: either("wt-1", "r6-on") },
    { text: "Keep the fire going while she sleeps", at: { scene: "forest", x: 664, y: 250 }, count: some(["wt-2", "wt-door"]), done: either("wt-door", "r6-on") },
    { text: "There’s a light by the tent", at: { scene: "forest", x: 588, y: 236 }, done: either("wt-seen", "r6-on") },
    { text: "Put another log on the fire", at: { scene: "forest", x: 664, y: 250 }, done: either("wt", "r6-on") },
    { ...ask("She’s waking up", "ciri", "wt-up", "forest"), done: either("wt-up", "r6-on") },
  ],
};
export const millQuests = [
  {
    id: "t6", title: "An evening off", from: "Theresa", needs: "t5",
    brief: "She knows everybody on my street by name, and she’s never stood on it.",
    steps: [
      { ...ask("Talk to Theresa", "theresa", "t6-on", "mill") },
      { text: "Knock on her door and ask her to come out", at: { scene: "mill", x: 285, y: 206 }, done: f("th-out") },
      {
        text: "Introduce her to people. There’s no hurry",
        at: (p) => {
          const id = MET.find((q) => !p.flags.has(q))?.slice(3);
          return id && { npc: id, scene: { barista: "warung", student: "warung", archivist: "archive", keeper: "crossroad", stars: "hill" }[id] || "street" };
        },
        count: (p) => [Math.min(EVENING, met(p)), EVENING],
        done: (p) => met(p) >= EVENING,
      },
      { text: "Walk her home, through the console at my place", at: { scene: "mill" }, done: f("t6-home") },
      ask("Ask her how it was", "theresa", "t6", "mill"),
    ],
  },
  {
    id: "t7", title: "A loaf for a jar", from: "Theresa", needs: "t6",
    brief: "Two people with two secrets, and neither of them will say please.",
    steps: [
      ask("Talk to Theresa", "theresa", "t7-on", "mill"),
      ask("Take the good loaf to the cook", "cook", "t7-jar", "street"),
      { ...ask("Take the jar to Theresa, and taste it with her", "theresa", "t7-taste", "mill"), done: either("t7-taste", "t7") },
      ask("Stay and bake", "theresa", "t7", "mill"),
    ],
  },
];
export const more = [
  {
    id: "wk", title: "A promise about Whiskas", from: "Lyusha", kind: undefined,
    open: f("bk-dead"),
    brief: "She gave up her seat for a guest. I said I’d buy the good one. Also my motorbike is empty.",
    steps: [
      ask("Ask the driver for petrol and oil", "driver", "wk-gas", "street"),
      { text: "Mix the oil in, by the motorbike", at: { bike: true }, done: f("bk-fixed") },
      ask("Get a packet of Whiskas from the coffee man", "barista", "wk-bag", "warung"),
      { text: "Keep the promise", at: { scene: "home", x: 296, y: 250 }, done: f("wk") },
    ],
  },
  {
    id: "sk", title: "A man in a hood", from: "Sebastian",
    open: (p) => p.flags.has("w1-out") && p.done.size >= 2,
    brief: "Eleven nights, one mailbox, nothing posted. He’d like a second pair of eyes. He’s being very careful about whose.",
    steps: [
      { ...ask("Talk to Sebastian", "sebastian", "sk-on", "street"), done: either("sk-on", "w2") },
      {
        text: "Look at the mailbox, the archive’s book and the coat by my door",
        at: (p) => [["sk-1", { scene: "street", x: 516, y: 402 }], ["sk-2", { scene: "archive", x: 190, y: 220 }], ["sk-3", { scene: "home", x: 214, y: 326 }]].find(([id]) => !p.flags.has(id))?.[1],
        count: some(["sk-1", "sk-2", "sk-3"]),
        done: (p) => all(["sk-1", "sk-2", "sk-3"])(p) || p.flags.has("w2"),
      },
      { ...ask("Help Sebastian draw the man", "sebastian", "sk-draw", "street"), done: either("sk-draw", "sk", "w2") },
      { ...ask("Tell Sebastian what you saw", "sebastian", "sk", "street"), done: either("sk", "w2") },
    ],
  },
  {
    id: "pt", title: "The last tin", from: "Ashley, and then Andrew", needs: "pl",
    brief: "Two people have told me the same secret, and both of them made me promise.",
    steps: [
      ask("Talk to Ashley", "ashley", "pt-on", "street"),
      ask("Andrew’s looking at me", "andrew", "pt-two", "street"),
      { ...ask("Don’t let either of them see it on my face", "andrew", "pt-face", "street"), done: either("pt-face", "fm-on") },
    ],
  },
  {
    id: "fm", title: "Tuesdays to Saturdays", from: "Andrew", needs: "pt",
    brief: "He filled in a form. It was on the windowsill. The window was shut.",
    steps: [
      ask("Talk to Andrew", "andrew", "fm-on", "street"),
      { text: "Look by the bikes", at: { scene: "street", x: 812, y: 262 }, done: f("fm-found") },
      ask("Give it to the person who hid it", "ashley", "fm", "street"),
    ],
  },
  {
    id: "cc", title: "Things in a row", from: "The night guard", needs: "ch",
    brief: "A whistle, a thimble, a sugar spoon. Whoever’s taking them isn’t choosing for money.",
    steps: [
      ask("Talk to the guard", "guard", "cc-on", "street"),
      {
        text: "Ask who else has lost something",
        at: (p) => (!p.flags.has("cc-1") ? { npc: "nenek", scene: "street" } : { npc: "barista", scene: "warung" }),
        count: some(["cc-1", "cc-2", "cc-3"]),
        done: all(["cc-1", "cc-2", "cc-3"]),
      },
      { text: "Follow the man with the sack, and don’t be seen", at: { scene: "street", x: 980, y: 300 }, done: either("cc-home", "cc-cups", "cc") },
      { ...ask("Go down to Cahara, and find the whistle", "cahara", "cc-cups", "dungeon"), done: either("cc-cups", "cc") },
      ask("Hear him out", "cahara", "cc", "dungeon"),
    ],
  },
  {
    id: "fr", title: "Two hundred and twenty-one", from: "Fran", needs: "ft",
    open: f("tenma-met"),
    brief: "The door’s open. She’s counting the floor. I know somebody who’s good at sitting down.",
    steps: [
      ask("Talk to Fran", "fran", "fr-on", "ward"),
      { text: "Ask the doctor to come", at: (p) => ({ npc: "tenma", scene: p.flags.has("case-name") ? "street" : "archive" }), done: f("fr-doc") },
      ask("Sit down with them", "fran", "fr", "ward"),
    ],
  },
].map(({ kind, ...q }) => ({ ...q, chain: true }));

// ------------------------------------------------- the same thing, later on
// Every one of these used to say the same words all night. [when, ...lines],
// the first that fits wins. Keys are the place and where it stands.
const friday = (n) => (k) => part(k) >= n;
const gone = (k) => k.flags.has("r6") && (!part(k) || part(k) > 3);
const back = (k) => part(k) === 2 || part(k) === 3;
const knew = (k) => k.flags.has("t5");
export const CONTEXT = {
  "mill 572,274": [
    [and(friday(7), has("t6")), "Her side of the table. The road’s empty. I kept looking at the gate, and then I understood that she used to do that.", "She’d sit here and watch for me. Every night. I never once saw how long the road is.", "I took her to see the sea. I did do that. I did do that one thing."],
    [friday(7), "Her side of the table. You can see the whole road from here. She always knew when I was coming.", "I never took her to see the street. I said “one evening”. I said it a lot."],
    [and(knew, no("cf")), "Her chair. She’s left the cushion on my side. She hasn’t got one."],
    [but("t1", "t5"), "Her side. From here you can see the road, the gate, and exactly how thin I am when I walk in."],
  ],
  "mill 468,274": [
    [friday(7), "My side. The cushion’s still here."],
    [and(knew, (k) => !part(k)), "My stool. I never asked for it to be mine. One evening it just was."],
  ],
  "mill 450,208": [[friday(7), "Still warm. It holds the day long after the day is gone.", "It’s turning. Nobody’s there, and it’s turning."]],
  "mill 28,384": [[friday(7), "The hen’s still here. She looks at me as if I might know something."]],
  "mill 196,398": [[friday(7), "Blackberries. I left the good ones for her. ... Nobody’s picked them."]],
  "street 896,386": [
    [back, "Her chair. She’s having it back for the morning."],
    [gone, "Ciri’s chair. The cook still wipes it first.", "There’s a scratch on the leg, from the sword. He won’t let anybody sand it out."],
    [has("r1"), "This is where she took her hand off the sword. I’m going to sit very carefully."],
  ],
  "street 930,386": [
    [gone, "My chair. The one next to it is free. It’s been free for a while."],
    [has("r1"), "My half of a table for two. Look at me. I’ve got a half."],
  ],
  "street 836,412": [[has("gr"), "Red plastic. I’ve seen this chair from the other side of the grill now. It’s braver than it looks."]],
  "street 456,220": [
    [friday(5), "My bench. Everybody I know has sat on it this week. The dent’s a different shape."],
    [friday(4), "From here I can see all of them. I don’t know how I ever thought this street was empty."],
    [has("kn"), "Nenek calls this “your side of my bench”. I didn’t know benches had treaties."],
  ],
  "street 380,414": [
    [has("gu"), "He slept here. Four hours. The wood remembers. There’s a new creak in it."],
    [has("so"), "There are two cushions on it now. One’s knitted. One smells of fish. I’m sitting in between."],
  ],
  "street 1210,414": [
    [and(has("th-sea"), friday(5)), "Theresa stood here, and said it was very big to be so gentle about it."],
    [has("th-sea"), "Theresa’s spot. She didn’t even sit. She just held on to the back of it and looked."],
  ],
  "street 812,262": [
    [has("wk-gas"), "Two helmets, clean chain. He’s written “CHECK THE LITTLE WINDOW” on the tank. That’s for me."],
  ],
  "street 340,414": [[friday(4), "The crab’s gone. The bucket’s clean. He must have let it go this morning."]],
  "street 262,262": [[and(has("owl"), no("posted")), "There’s a small feather in the windscreen. He says it’s evidence."]],
  "home 460,300": [
    [friday(7), "Made. By me. I slept in it."],
    [but("kn", "posted"), "I sat here for a whole night, and four people knocked. I can still hear which knock is whose."],
    [but("r6", "kn"), "I’m only going to sit down for a minute."],
  ],
  "home 286,114": [
    [and(friday(7), has("has-bell")), "New leaf. The bell’s hanging over it. One sound."],
    [has("has-bell"), "Fran’s bell is on this branch. When the window’s open it does its one sound."],
  ],
  "home 350,324": [[has("t7"), "Tomatoes, chili, turmeric, and a loaf-shaped object I made myself. There’s a plan. The plan is supper."]],
  "home 40,118": [[has("gu"), "There’s a gap where the big black book was. No. It’s there. It’s just face down."]],
  "warung 496,188": [
    [and(has("w1-out"), friday(5)), "Sebastian’s stool. The cup’s still behind the bar. “Seb 2”. Nobody’s moved it."],
    [has("w1-out"), "He sat here and looked at his coffee for two whole minutes. I had the door."],
  ],
  "warung 530,188": [[has("w1-out"), "The one that wobbles. That’s why I sat next to him. That’s the only reason."]],
  "warung 84,256": [
    [friday(4), "One tab. It says “Accepted”. He’s left it open so that people will see it."],
    [has("pg"), "The document’s called final_FINAL_4_stapled. I’m so proud."],
  ],
  "warung 336,236": [[friday(4), "Four coffees, no chart. They’re just talking. It’s unsettling."]],
  "warung 60,164": [[has("cc"), "The little spoon’s back in the sugar. It’s been polished. By a professional."]],
  "archive 170,112": [[has("kn"), "Complaints about noise. The newest one says: “It’s been very quiet over there. Is he all right?”"]],
  "archive 368,112": [[has("has-map"), "Maps. They used to end at the same tree. Somebody’s glued a strip on, with a cow."]],
  "archive 102,112": [[has("th-names"), "A new card, in fireproof plastic. Three names. The second one’s spelled right."]],
  "forest 618,250": [
    [gone, "Her log. There’s still a dent where the sword leaned."],
    [has("r5"), "Flat on top. She slept here with both hands open."],
  ],
  "forest 726,200": [[gone, "Empty. Folded once, very badly, by somebody in a hurry not to cry."]],
  "forest 436,366": [[has("r6"), "There’s frost in one crack that never melts. It’s quite pretty, now that nobody’s wearing it."]],
  "flat 44,136": [[friday(5), "It’s switched off. I’ve never heard this room switched off."], [has("fm"), "Unplugged. There’s a calendar taped over it. Tuesdays to Saturdays are circled. So is every other day."]],
  "flat 66,236": [[has("case-flat"), "One mattress. The line of tape’s gone. There’s only a line where it was."]],
  "flat 288,222": [[friday(5), "Andrew’s chair. It’s facing away from the door."]],
  "flat 374,222": [[friday(5), "Ashley’s chair. She’s written “RESERVED” under it, where you’d only see it if you fell over."]],
  "ward 116,236": [[friday(5), "Unmade. Somebody got up in a hurry. Good."]],
  "ward 116,308": [[has("fr"), "The drawing under the pillow’s got a new person in it. He’s sitting on the floor. His sock has a hole."]],
  "ward 420,236": [[friday(5), "The bear’s gone. The boat too. She packed."]],
  "dungeon 226,266": [[has("cc"), "Tally marks. Next to the last one, somebody’s scratched a shelf."]],
  "hill 250,214": [
    [friday(5), "From here my window’s one yellow pixel. It’s the only one nobody’s waving from."],
    [has("th-hill"), "Same cart. She’s right. I looked at eight. I don’t know when eight is, but I looked."],
  ],
  "hill 120,214": [[friday(4), "The lights are going off, one by one. They’re not leaving. It’s only morning."]],
  "crossroad 270,428": [[has("r3-sign"), "One new post in it. I didn’t see who put it there. It’s the colour of a satay stick."]],
};
export const contextAt = (scene, x, y, know) => {
  const list = CONTEXT[`${scene} ${x},${y}`];
  const i = list ? list.findIndex(([when]) => when(know)) : -1;
  return i < 0 ? null : { key: i, lines: list[i].slice(1) };
};

// Knocking at the mill. What answers depends on who he is to her by now.
export const KNOCKS = [
  // Nobody will ever answer this one. He keeps finding something else to try.
  [friday(6), [
    ["Knock", "(Nothing. The wheel’s turning.)"],
    ["Knock again", "Theresa? It’s me. ... It’s only me."],
    ["Knock quietly", "Two short, one long. That’s how I always do it. She used to say “it’s open” before the long one."],
    ["Say you’ve eaten", "I’ve eaten. ... I thought you’d want to know."],
    ["Wait", "(I waited. I’m not going to write down how long.)"],
    ["Put your hand on the door", "It’s warm. It’s only the sun. ... It’s warm."],
  ]],
  [(k) => !k.flags.has("t1-on"), [
    ["Knock", "(Somebody’s humming, out in the yard. Nobody comes to the door. Why would they? It’s open.)"],
    ["Knock again", "I’m knocking on the door of a computer game. I’m going to go and say hello like a normal person."],
  ]],
  [but("t1", "t3"), [
    ["Knock", "theresa: [laughing] It’s open! It’s always open! I’m out HERE!"],
    ["Knock again", "theresa: [curious] Are you knocking to come in, or to go out?"],
  ]],
  [but("r6", "kn"), [["Knock", "theresa: [worried] Sebas? You never knock. ... What’s happened?"]]],
  [(k) => k.flags.has("t5") && !part(k), [
    ["Knock", "theresa: [warm] Two short, one long. I’d know it anywhere."],
    ["Knock again", "theresa: [laughing] I heard you! I’m admiring it!"],
  ]],
  [() => true, [["Knock", "theresa: [happy] In the yard, Sebas!"]]],
];
export const knockAt = (know) => {
  const i = KNOCKS.findIndex(([when]) => when(know));
  return [i, KNOCKS[i][1]];
};
