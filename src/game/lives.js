// Who everybody is: temper, moods that follow what has happened, how they grow
// closer to Sebas, how they greet him, and the longer talks that come with it.
// Fiction, like talk.js. Same notation, plus:
//   [mood] in front of a line    the face that goes with it
//   @flag after an answer        they will remember that one
//   ~ hop / heart / flash ...    something happens in the room
import { arrivals } from "./after.js";
import { late } from "./pace.js";

const has = (id) => (k) => k.flags.has(id);
const not = (id) => (k) => !k.flags.has(id);
const and =
  (...fs) =>
  (k) =>
    fs.every((f) => f(k));
const night = late;
const over = (k) => k.finished;

const at = (n) => (k) => k.bond >= n;
export const lives = {
  ...arrivals,
  sebas: {
    voice: 150,
    moods: [
      [over, "warm"],
      [night(4), "tired"],
      [null, "calm"],
    ],
  },

  // ------------------------------------------------------------ neighbours
  cook: {
    voice: 170,
    temper: "Loud, generous, allergic to silence",
    moods: [
      [over, "laughing"],
      [has("~cook-ask-1"), "warm"],
      [has("t1-sate"), "happy"],
      [night(3), "excited"],
      [null, "happy"],
    ],
    notes: [
      [
        at(3),
        "He told me he’s scared the stall ends with him. Then he said the boy can have Tuesdays. I’m not going to say I saw him cry. It was the smoke.",
      ],
      [
        at(2),
        "The nephew’s sign is in a drawer. He takes it out when he thinks nobody’s there.",
      ],
      [at(1), "He shouts so he doesn’t have to hear the quiet after closing."],
      [null, "He sells satay and opinions. The satay is better."],
    ],
    hail: [
      ["Hey! You! Hungry?", "Fresh ones! Still angry!"],
      ["Bang Sebas! Your usual nothing?", "You again! Good! Eat!"],
      [
        "There he is! I burnt one just for you.",
        "Sebas! Come, stand in the smoke with me.",
      ],
      [
        "My favourite customer who never orders!",
        "Sit, sit. I kept the good ones back.",
      ],
    ],
    bike: [
      "The sauce! Mind the SAUCE!",
      "Slower! That’s dinner, not a finish line!",
    ],
    chat: [
      [
        at(1),
        `[curious] Can I ask you something serious? Not about chicken.
        > Is it about sauce?
        [calm] My nephew made me a sign. Hand-drawn. Little flame on it, with a face.
        > That sounds good.
        [worried] It IS good. That’s the problem. I told him it was "fine".
        ? Tell him it’s good. => [worried] And if he gets proud and leaves for the city? @cook-honest
        ? Why "fine"? => [shy] Because if I say it’s good, he’ll know I looked at it eleven times. @cook-honest
        > He’ll leave or he won’t. But he’ll know.
        [sad] You sound like my wife. She also says true things while I’m holding something hot.`,
      ],
      [
        at(1),
        `[happy] You know what my father said about satay?
        > What?
        [laughing] Nothing! Thirty years! He just pointed at the grill and grunted!
        > And you learned from that?
        [warm] I learned what every grunt meant. The short one was "turn it". The long one was "well done, son". I heard the long one twice.`,
      ],
      [
        at(2),
        `[tired] Bang. When you close your books at night, is it quiet?
        > Very.
        [sad] Here too. Everybody goes. The coals tick. That’s when I count how many years I’ve got left of standing up.
        > And how many?
        [calm] Enough. Not enough. Depends on the knee.
        ? Let the nephew do Tuesdays. => [surprised] ... Tuesdays. Tuesdays are slow. He could only ruin a little. @cook-tuesday
        ? You could sit down for a while. => [laughing] If I sit, I’m a customer! @cook-sit`,
      ],
      [
        and(at(2), has("cook-tuesday")),
        `[excited] I DID IT. I told him Tuesday’s his.
        > And?
        [worried] He’s been practising. He put the skewers in a fan shape. A FAN, Bang. Like a restaurant.
        > Did anybody like it?
        [shy] ... My wife took a photograph. She said "aesthetic". I had to sit down.
        > So you did sit down.
        [laughing] For four seconds! Don’t tell anyone!`,
      ],
      [
        and(at(2), has("cook-sit")),
        `[calm] I tried it. The sitting.
        > How was it?
        [curious] Did you know there’s a whole sky from down there? I’ve stood here nineteen years. Nobody told me.
        > You were busy.
        [warm] The boy turned the skewers. He didn’t burn a single one. I said "hm". The long one.`,
      ],
      [
        at(3),
        `[warm] The sign’s up. Look. Look at the flame. It’s got my eyebrows.
        > It does have your eyebrows.
        [happy] He said, "Paman, now people will find you." I’ve been standing in the same place for nineteen years, and now people will find me.
        > They found you by the smoke.
        [laughing] That’s what I said! He said smoke isn’t a brand!
        [warm] ... It’s his too now. I told him so. My voice did a strange thing.
        > It was the smoke.
        [warm] Yes. Thank you, Bang. It was the smoke.`,
      ],
      [
        has("cup-guard"),
        `[curious] You delivered coffee to the guard. And to the nurse. And that old rock by the water.
        > I was passing.
        [smug] Nobody "passes" three people in three directions. You’re nice. It’s all over your face. Terrible for your black clothes.
        > Don’t spread it.
        [laughing] TOO LATE! SEBAS IS NICE, EVERYONE!`,
      ],
      [
        has("ciri-met"),
        `[excited] The sword lady ate fourteen sticks. FOURTEEN. She held the empty ones like tiny swords.
        > She’s had a long trip.
        [happy] She said, "I’ve eaten with kings and this is better." I said, "Which kings?" She started LISTING them, Bang.`,
      ],
      [
        has("case-grave"),
        `[worried] You smell like a field. And a fight. You all right?
        > I’m all right. Somebody owed me a total.
        [angry] Next time you take somebody. You take the tongs, at least.
        > I’ll take the tongs.
        [calm] They’re good tongs.`,
      ],
    ],
    asks: [
      [
        "What makes you happy?",
        `[warm] When somebody stops talking at the first bite. That second. I’ve been chasing that second for nineteen years.\n> I’ve seen it. You look at the sky and pretend you didn’t notice.\n[shy] You check TOO much, Bang.`,
      ],
      [
        "What are you afraid of?",
        `[worried] Rain. Health inspectors. My wife’s mother.\n> And really?\n[sad] ... An evening when I light the grill and nobody comes. It’s only happened once. I still set out thirty sticks every night because of it.`,
        at(1),
      ],
      [
        "Do you ever take a day off?",
        `[laughing] I took one in 2011! I came here anyway, to look at the stall!\n> How did it look?\n[calm] Lonely.`,
      ],
      [
        "What’s in the sauce?",
        `[smug] Peanuts, patience, and a third thing.\n> What’s the third thing?\n[smug] You audit people. You’d put it in a table. No.`,
      ],
      [
        "Are you proud of your nephew?",
        `[shy] He’s lazy, he’s late, he wears those trousers.\n> That’s not what I asked.\n[warm] ... So proud I could burn something.`,
        at(2),
      ],
    ],
    do: [
      [
        "Fan the coals for him",
        `~ smoke
        [excited] Faster! Wrist, not arm! WRIST!
        > This is a lot of wrist.
        [laughing] Now you know why my handshake is like that!`,
      ],
      [
        "Taste one, just one",
        `~ bite
        > ... That’s unreasonable.
        [warm] There it is! You stopped talking! Best second of the night!`,
      ],
    ],
  },
  barista: {
    voice: 130,
    temper: "Unhurried, nosy, remembers every order",
    moods: [
      [over, "warm"],
      [has("umbrella-back"), "happy"],
      [has("umbrella"), "sad"],
      [night(2), "smug"],
      [null, "calm"],
    ],
    notes: [
      [
        at(3),
        "He’s keeping the shop open for a man who said “see you tomorrow” nine years ago. He knows. He keeps the cup anyway.",
      ],
      [
        at(2),
        "There’s one cup on the top shelf nobody’s allowed to use. He changed the subject. He’s good at it.",
      ],
      [
        at(1),
        "He asks everyone a question. He’s never once asked himself one.",
      ],
      [
        null,
        "Pulls coffee from a metre up and hears everything from the same height.",
      ],
    ],
    hail: [
      [
        "Evening. Black, I think. You look like black.",
        "Sit anywhere the investors aren’t.",
      ],
      [
        "Ah. Number three, or have we lost count?",
        "Bang Sebas. The chair’s still warm.",
      ],
      [
        "I put yours on before you came round the corner.",
        "There he is. The room can relax.",
      ],
      [
        "Home already? I mean, here already?",
        "Your cup. Your corner. My gossip.",
      ],
    ],
    chat: [
      [
        at(1),
        `[smug] I can tell what a person does by how they stir.
        > I don’t stir.
        [happy] Exactly. You drink it as it is and complain afterwards. Auditor.
        ? And the investors? => [laughing] They stir and stir and there’s no sugar in it. @bar-stir
        ? And you? => [curious] ... Nobody’s watched me stir. Huh. @bar-stir`,
      ],
      [
        at(1),
        `[curious] That cup? Top shelf? It’s nothing. It’s a cup.
        > It’s the only one that’s dusted.
        [worried] You and your eyes.
        > You don’t have to tell me.
        [calm] Good. Then I might, one day. That’s how it works in here.`,
      ],
      [
        at(2),
        `[sad] The cup. All right. There was a man. Every night, that seat by the window. Kopi tubruk, two sugars, terrible jokes.
        > What happened?
        [calm] One night he said, "See you tomorrow." I said, "Bring money." That was the last thing I said. "Bring money."
        ? It sounds like you two. => [warm] ... It was exactly us. If I’d said something soft he’d have checked my temperature. @bar-soft
        ? Do you still wait? => [shy] I don’t wait. I just don’t close early. @bar-wait`,
      ],
      [
        at(3),
        `[calm] I used the cup today.
        > The one on the shelf?
        [warm] The student was crying over a chapter. All the others were in the sink. I stood there. And then I thought, what’s a cup for?
        > What did you say to her?
        [laughing] "Bring money."
        > ...
        [warm] She laughed. He’d have liked that. It’s back in with the others now. I don’t even know which one it is anymore. Well. I know. But I don’t look.`,
      ],
      [
        has("umbrella-back"),
        `[happy] She came by. The nurse. She said I’d kept it in good condition.
        > You oiled the hinges.
        [shy] She noticed that?
        > She’s a nurse. She notices everything.
        [smug] She’s having coffee here on Thursday. As a customer. A regular customer. Don’t look at me like that.`,
      ],
      [
        has("seb-met"),
        `[curious] Your detective takes his coffee like medicine. Shuts his eyes and swallows.
        > He’s had a bad decade.
        [calm] So I put a biscuit next to it. He looked at the biscuit for five minutes.
        > Did he eat it?
        [warm] He asked if it was a trick. Then he ate it. Then he asked if there was another one that wasn’t a trick.`,
      ],
      [
        has("case-flat"),
        `[worried] Those two came in. The girl ordered "something that’s bad for him". The boy ordered "whatever stops her talking".
        > What did you give them?
        [laughing] One hot chocolate, two spoons. Complete silence for six minutes. I could charge for that.`,
      ],
      [
        and(at(2), night(4)),
        `[curious] Real question, now that you’ve got one eye open. Do you like it? All this checking?
        ? I like when it’s finished. => [smug] That’s what people say about running, too. @bar-like
        ? I like when it’s true. => [warm] ... Hm. That one’s going on the wall. @bar-like
        > What about you? Do you like the coffee?
        [laughing] I hate coffee! Tastes like a burnt table! I like who comes for it.`,
      ],
    ],
    asks: [
      [
        "What’s the best thing you’ve overheard?",
        `[smug] A man proposed at table four. She said, "Let me finish my noodles."\n> And then?\n[happy] She finished them. Then she said yes. Order matters.`,
      ],
      [
        "Do you ever get lonely in here?",
        `[calm] In here? With this noise?\n> That’s not a no.\n[sad] ... Between two and four. That’s why I talk to the kettle. Don’t tell the student, he thinks I’m on the phone.`,
        at(1),
      ],
      [
        "Why do you ask everybody a question?",
        `[curious] Because people come in for coffee, but they stay for being asked.`,
      ],
      [
        "What was his best terrible joke?",
        `[laughing] "What’s the difference between this coffee and mud? You don’t charge for mud."\n> That’s awful.\n[warm] Every night for six years. Every. Night.`,
        at(2),
      ],
    ],
    do: [
      [
        "Try to pour it from up high",
        `~ splash
        > It’s a matter of angle.
        [laughing] It’s a matter of my FLOOR, Bang!
        > I got some in the cup.
        [smug] So did the ceiling.`,
      ],
      [
        "Drink with him, no talking",
        `~ cup
        ...
        ...
        [warm] That was a good chat.`,
      ],
    ],
  },
  archivist: {
    voice: 120,
    temper: "Precise, dry, tender about paper",
    moods: [
      [over, "happy"],
      [has("case-name"), "warm"],
      [has("in-name"), "worried"],
      [has("go-name"), "sad"],
      [null, "calm"],
    ],
    notes: [
      [
        at(3),
        "Signed the book again last night. This time with a real name. Their own.",
      ],
      [
        has("case-name"),
        "Eleven signatures, so an empty room would look visited. I’ve seen worse frauds. I’ve never seen a lonelier one.",
      ],
      [at(1), "Talks about folders the way other people talk about dogs."],
      [
        null,
        "Stamps things loudly. I think it’s the only noise in the building.",
      ],
    ],
    hail: [
      ["Shoes. Wipe them. Thank you.", "Visitors sign the book. In theory."],
      [
        "Ah. The one who puts things back.",
        "Sebas. Volume four was asking about you.",
      ],
      [
        "You’re late. The dust was worried.",
        "Good evening. I’ve kept a mystery warm for you.",
      ],
      [
        "Come in, come in. I’ve left the lamp on for somebody. It’s you.",
        "At last. A person who reads footnotes.",
      ],
    ],
    chat: [
      [
        at(1),
        `[curious] May I show you my favourite document?
        > Of course.
        [happy] A complaint, 1974, about a rooster. Nine pages. With a map.
        > What was the outcome?
        [laughing] The rooster’s defence is in the next folder! Eleven pages!`,
      ],
      [
        at(1),
        `[calm] Do you know how many people came in this year?
        > No.
        [sad] Neither did I, so I counted. Four. One of them wanted the toilet.
        ? I’m here. => [warm] Yes. You’re the reason it isn’t three. @arc-here
        ? Which one was me? => [smug] The one who alphabetised my pencils. @arc-here`,
      ],
      [
        has("case-name"),
        `[shy] I thought you’d write a report about me. The book.
        > I did. One line. "Difference explained."
        [surprised] That’s all?
        > That’s all a report needs, if you did the work.
        [warm] ... I shall file it under K.
        > What’s K?
        [warm] Kindness. It’s a very thin folder. I’ve just made it thicker.`,
      ],
      [
        and(at(2), has("case-name")),
        `[excited] I have done something reckless.
        > Should I sit down?
        [excited] I put a sign outside. "Open. Ask for the rooster."
        > And?
        [laughing] Two children came! They asked for the rooster! I did the VOICES, Sebas!`,
      ],
      [
        at(2),
        `[calm] People think an archive is where things go to be over.
        > And it isn’t?
        [warm] It’s where they wait. Somebody will need that rooster one day. I’m only holding the door.
        > That’s more or less what an audit trail is.
        [smug] I know, dear. We invented it.`,
      ],
      [
        at(3),
        `[calm] I signed the visitors’ book last night. Properly. My name, in green.
        > You work here. You’re not a visitor.
        [warm] After six I’m not working. I came back in, on purpose, with a sandwich, and I read for pleasure. I was a visitor.
        > What did you read?
        [shy] Your report. All one line of it.`,
      ],
      [
        has("fran-met"),
        `[curious] A child’s drawing has turned up in the B shelf. A very large black cat, wearing a tie.
        > I think I know the cat.
        [happy] I’ve catalogued him. "Midnight, Mister. Witness."`,
      ],
      [
        has("s-loop"),
        `[worried] You’ve been in that corridor again. The painted one.
        > It grew.
        [calm] Corridors do, if you walk them for company. Come and walk mine instead. It has a bench.`,
      ],
    ],
    asks: [
      [
        "Why green ink?",
        `[smug] Because black is for facts and blue is for signatures. Green is for "I was here, and I noticed".`,
      ],
      [
        "Do you mind the quiet?",
        `[calm] I used to love it. Then I started hearing how much of it there was.`,
        at(1),
      ],
      [
        "What’s the oldest thing here?",
        `[happy] A receipt for one buffalo, 1891. Paid in full.\n> That’s beautiful.\n[surprised] You’re the first person who has ever said that. I say it to the buffalo.`,
      ],
      [
        "What would you save in a fire?",
        `[worried] Don’t say that word in here.\n> Sorry.\n[shy] ... The rooster. Then the thin folder.`,
        at(2),
      ],
      [
        "Are you happier now?",
        `[warm] I bought a second chair. I think that’s the most hopeful thing I’ve ever put through petty cash.`,
        has("case-name"),
      ],
    ],
    do: [
      [
        "Ask to stamp something",
        `~ stamp
        [excited] Harder! From the shoulder! You’re not patting a cat!
        ~ stamp
        [laughing] THERE! Hear that? That’s a decision!`,
      ],
      [
        "Straighten a crooked folder",
        `~ paper
        [warm] ... You saw it too. All these years I thought it was only me.`,
      ],
    ],
  },
  nurse: {
    voice: 255,
    temper: "Kind, blunt, running on fumes",
    moods: [
      [over, "happy"],
      [has("umbrella-back"), "laughing"],
      [has("cup-nurse"), "warm"],
      [null, "tired"],
    ],
    notes: [
      [
        at(3),
        "She asked for the transfer to the day shift. She said the sentence out loud to me first, to see if it would hold.",
      ],
      [
        at(2),
        "Remembers every patient who left. Not the ones who thanked her. All of them.",
      ],
      [
        at(1),
        "Walks slowly after work because at home it gets quiet enough to hear the day.",
      ],
      [null, "Off shift, out of patience, still asks if you’ve slept."],
    ],
    hail: [
      [
        "Evening. You’re pale. Is that a style?",
        "You’re standing like your back hurts.",
      ],
      [
        "Did you sleep? Don’t answer, I can see it.",
        "Hi, dek. Water first, then coffee.",
      ],
      [
        "Sebas! Walk with me, I’m going nowhere.",
        "There’s my favourite insomniac.",
      ],
      [
        "Oh good, a face I don’t have to be brave for.",
        "Come here, let me look at you. Fine. Mostly fine.",
      ],
    ],
    bike: [
      "Helmet! I have SEEN things!",
      "I’m off duty, so don’t you dare fall!",
    ],
    chat: [
      [
        at(1),
        `[tired] Ask me how my day was. Nobody’s asked. They ask how the patients are.
        > How was your day?
        [sad] ... Long. A boy held my sleeve for four hours. I had to work with one hand.
        ? You stayed. => [warm] I did a whole round one-handed. I was magnificent. @nurse-stay
        ? Did he sleep? => [warm] Eventually. With my sleeve. I came home in half a uniform. @nurse-stay`,
      ],
      [
        at(1),
        `[smug] I can diagnose you from here.
        > Go on.
        [curious] Shoulders by your ears. Coffee for blood. You say "I’m fine" the way other people say "help".
        > ... I’m fine.
        [laughing] Textbook!`,
      ],
      [
        at(2),
        `[calm] There’s a form for day shift. It’s in my bag. It’s been there since the papaya before last.
        > What’s stopping you?
        [worried] The night ones are scared. In the dark everybody is six years old. If I go, who sits with them?
        ? Somebody you train. => [surprised] ... Like a relay. I never thought of it as handing over. @nurse-train
        ? Who sits with you? => [sad] Oh, that’s not fair. That’s a very good question and it’s not fair. @nurse-who`,
      ],
      [
        and(at(2), has("nurse-train")),
        `[happy] There’s a new girl. I showed her the sleeve trick.
        > What’s the sleeve trick?
        [warm] Wear a cardigan. They can keep it. She cried a bit. She’ll be better than me.
        > Does she know that?
        [laughing] She will now, I’m telling everybody!`,
      ],
      [
        and(at(2), has("nurse-who")),
        `[calm] I thought about what you asked. Who sits with me.
        > And?
        [shy] I called my sister. We didn’t say anything clever. She ate crisps into the phone for twenty minutes.
        > That sounds perfect.
        [warm] It was disgusting. It was perfect.`,
      ],
      [
        at(3),
        `[worried] Listen to a sentence for me. "I would like to move to days." Does it sound selfish?
        > It sounds like a sentence with eight words in it.
        [worried] Say it back to me.
        > "You would like to move to days."
        [surprised] ... It sounds fine when you say it.
        > It was fine when you said it.
        [happy] I’m handing it in tomorrow. If I don’t, you’re allowed to audit me.`,
      ],
      [
        has("t4"),
        `[curious] You look softer. Did something happen?
        > I lit some candles for a friend. She lost her family.
        [warm] And you stood there and didn’t fix it?
        > It was hard.
        [warm] It’s the hardest thing we do. Most doctors can’t. Well done, dek.`,
      ],
      [
        has("case-inside"),
        `[worried] Your hands are shaking.
        > I was in a house that wasn’t mine.
        [calm] Look at me. Name five things you can see.
        > Lamp. Kerb. Cat. Satay. You.
        [warm] Good. You’re here. The house isn’t. Works every time, on every age.`,
      ],
    ],
    asks: [
      [
        "Why did you become a nurse?",
        `[calm] Somebody was kind to my grandmother at three in the morning. Nobody was watching. I wanted to be that.`,
      ],
      [
        "What helps when it’s too much?",
        `[tired] Cold water on the wrists. A stupid song. Someone who doesn’t say "at least".`,
      ],
      [
        "Do you ever cry at work?",
        `[calm] Supply cupboard. Second shelf. There’s a chair in there, and everybody knocks first.\n> That’s a good system.\n[warm] It’s the best-run part of the hospital.`,
        at(1),
      ],
      [
        "What will you do with your mornings?",
        `[excited] Be ASLEEP before them! Then see one! From the other side!`,
        at(3),
      ],
    ],
    do: [
      [
        "Walk a little with her",
        `~ step
        [warm] You’re matching my steps.
        > Habit. I reconcile things.
        [happy] It’s nice. Nobody walks slowly on purpose.`,
      ],
      [
        "Let her check your pulse",
        `~ heart
        [curious] Hm. That’s not a pulse, that’s an espresso machine.
        > Is it regular?
        [laughing] It’s OPEN LATE, is what it is!`,
      ],
    ],
  },
  courier: {
    voice: 215,
    temper: "Rushed, superstitious, secretly thorough",
    moods: [
      [over, "excited"],
      [has("case-box"), "happy"],
      [has("parcel"), "surprised"],
      [has("go-box"), "scared"],
      [null, "worried"],
    ],
    notes: [
      [
        at(3),
        "Slowed down long enough to deliver something in person. It took four years and one letter.",
      ],
      [
        at(2),
        "There’s a letter in the side pocket with his own handwriting on it. Return to sender, unopened.",
      ],
      [at(1), "Runs because standing still gives a thought time to catch up."],
      [
        null,
        "Always late, always moving, never lost a parcel. Except the one that found him.",
      ],
    ],
    hail: [
      ["Sorry, sorry, coming through!", "Is this your parcel? No? Bless you."],
      ["Bang! No time! How are you!", "Sebas! Two minutes behind, as usual!"],
      [
        "I’m actually early! I’m frightened!",
        "Quick, walk with me, talk fast!",
      ],
      [
        "For you I’ve got a whole minute. Almost.",
        "Hey. See? Standing still. Growth.",
      ],
    ],
    bike: [
      "Respect! What’s the range on that?",
      "Race you! No, wait, I’m carrying eggs!",
    ],
    chat: [
      [
        at(1),
        `[curious] Do you know what the best parcels sound like?
        > What?
        [happy] Nothing. The quiet ones are books. Or biscuits. Loud ones are always exercise machines, and they always come back.`,
      ],
      [
        at(1),
        `[worried] Bang, are you superstitious?
        > I knock on totals.
        [happy] I never deliver to number four first. Never step on the drain. And I say goodnight to the scooter.
        ? Does it answer? => [scared] Once. @cour-scoot
        ? Has it worked? => [smug] Four years, zero ghosts. One box. The box doesn’t count. @cour-scoot`,
      ],
      [
        at(2),
        `[calm] You ever post something, and it comes back, and you’re relieved?
        > What was it?
        [sad] A letter. To my dad. I wrote it when I left home. It said a lot of things. Fast things.
        > And it came back unopened.
        [worried] Wrong house number. I deliver four hundred parcels a week, Bang, and I got my own father’s house number wrong.
        ? Maybe on purpose. => [surprised] ... Oh. Oh no. You’re good at this. @cour-letter
        ? Do you still have it? => [shy] Side pocket. It’s been to every street in the district. @cour-letter`,
      ],
      [
        and(at(2), has("cour-letter")),
        `[curious] If you rewrote an old letter, what would you change?
        > The date. And I’d take out the parts where I was winning.
        [calm] ... There’d be about two lines left.
        > Two lines fit on a card.
        [warm] "Hi, Yah. I’m eating properly." That’s it. That’s the whole thing, isn’t it.`,
      ],
      [
        at(3),
        `[excited] I DELIVERED IT! In person! Correct house number!
        > What did he say?
        [happy] He looked at it. He looked at me. He said, "You’re late."
        > And?
        [laughing] And then he signed for it! He actually signed! He put the time!
        [warm] ... Then he asked if I’d eaten. We were both terrible at it. It was the best delivery of my life.`,
      ],
      [
        has("case-grave"),
        `[scared] There was a FIELD in it? And you went IN?
        > There was a sword. It seemed rude not to.
        [worried] I carried that under my arm. I had LUNCH next to it.`,
      ],
      [
        has("cups"),
        `[smug] I heard you’re doing deliveries now.
        > Three cups.
        [excited] Tips from a professional: thumb on the lid, eyes on the kerb, never look at the nurse until it’s in her hand.`,
      ],
    ],
    asks: [
      [
        "Why are you always running?",
        `[laughing] Because I’m always late!\n> And why are you always late?\n[calm] ... Because I stop and check that the box is dry. Every door. Don’t tell the app.`,
      ],
      [
        "What’s the strangest thing you’ve delivered?",
        `[worried] Before tonight? A single shoe. With a note: "He’ll know."\n> Did he?\n[scared] He KNEW, Bang.`,
      ],
      [
        "Do you like this job?",
        `[calm] I like the second when the door opens. For one second everybody’s glad to see me.`,
        at(1),
      ],
      [
        "What do you do when you stop?",
        `[curious] I don’t know yet. I’ve booked a Sunday to find out.`,
        at(3),
      ],
    ],
    do: [
      [
        "Hold the parcels for a second",
        `~ land
        [surprised] Oh. OH. My arms. I forgot they went down.
        > Take your time.
        [warm] That’s the first time anyone’s ever said that to me.`,
      ],
      [
        "Shake his hand",
        `~ hop
        [happy] Firm! Dry! Five stars! Would be greeted again!`,
      ],
    ],
  },
  guard: {
    voice: 105,
    temper: "Formal, loyal, frightened of owls",
    moods: [
      [over, "happy"],
      [has("case-night"), "warm"],
      [has("go-night"), "worried"],
      [has("cup-guard"), "happy"],
      [null, "calm"],
    ],
    notes: [
      [
        at(3),
        "He used to paint. He guards the gallery because it’s the closest he let himself stand to it.",
      ],
      [
        at(2),
        "He knows every brushstroke in there. A guard doesn’t need to know that.",
      ],
      [at(1), "The uniform’s ironed. The hands have paint under one nail."],
      [null, "Checks every door twice. Salutes the koala."],
    ],
    hail: [
      ["Halt. State your business. Kidding. Mostly.", "Evening, citizen."],
      [
        "Ah, Bang Sebas. Papers? ... Approved.",
        "All quiet. I didn’t say that.",
      ],
      ["At ease. That’s for me. I’m at ease.", "Sebas. The koala says hello."],
      [
        "There’s my relief shift. In every sense.",
        "You may pass. You may also stay a while.",
      ],
    ],
    bike: [
      "SPEED LIMIT! ... There isn’t one! But STILL!",
      "Licence and registration! Later!",
    ],
    chat: [
      [
        at(1),
        `[calm] Do you know the fourth picture on the left? The corridor?
        > I made it.
        [curious] The light on the door’s a little warmer than the light on the floor.
        > ... Nobody’s ever noticed that.
        [shy] I stand there a lot. For security reasons.`,
      ],
      [
        at(1),
        `[worried] May I report something? Off the record.
        > Go ahead.
        [scared] There’s an owl. By the archive. It turns its head all the way round, Bang. ALL the way.
        ? Owls do that. => [scared] That’s what the owl WANTS you to think. @guard-owl
        ? Did you ask for its papers? => [laughing] It had none! Just a mouse! @guard-owl`,
      ],
      [
        at(2),
        `[calm] You’ve got an eye. Look at my hand. What do you see?
        > Blue. Under the nail. It’s been there a while.
        [sad] Cobalt. I wanted to be a painter. I was not bad. "Not bad" was the exact phrase they used.
        ? "Not bad" isn’t "no". => [surprised] ... I was twenty. It sounded like "no" at twenty. @guard-paint
        ? Do you still? => [shy] Sundays. I paint doors. I know a lot about doors. @guard-paint`,
      ],
      [
        and(at(2), has("guard-paint")),
        `[shy] I brought one. It’s small. It’s only the archive door. At four in the morning.
        > You put the lamp in.
        [worried] Is it bad? Tell me like an auditor.
        > The perspective’s off by two degrees, and I believe every part of it.
        [warm] ... Two degrees. That’s the kindest number anyone’s ever given me.`,
      ],
      [
        at(3),
        `[excited] There’s an empty nail in the gallery. Between the house and the koala. Did you know that?
        > I might have put it there.
        [surprised] For what?
        > There’s a door I’d like to hang.
        [sad] ... I’d have to guard my own painting.
        > You’d be very good at it.
        [laughing] I’d check it THREE times, Bang!`,
      ],
      [
        has("case-night"),
        `[curious] The tall one. Did he look at you?
        > He nodded.
        [surprised] He NODDED? Six years I’ve worked here. Six years! Not one nod!`,
      ],
      [
        has("case-flat"),
        `[worried] Those two at the end of the road. I asked if they had anything to declare.
        > And?
        [scared] The girl said, "Only my genius." The boy said, "She means the knife." There was no knife. I checked twice. I don’t feel better.`,
      ],
      [
        has("t5"),
        `[smug] You’re walking in time.
        > In time with what?
        [happy] No idea. But you went past me one-two-three, one-two-three. Somebody taught you something.`,
      ],
    ],
    asks: [
      [
        "Do you ever get scared?",
        `[calm] Every night at 2:10. There’s a creak.\n> What is it?\n[worried] It’s a pipe. I know it’s a pipe. It knows I know.`,
      ],
      [
        "Which picture is your favourite?",
        `[shy] The little house. In the pink trees. I’d like to be inside it when it rains.`,
      ],
      [
        "What do you do when nobody comes?",
        `[happy] I practise my salute on the reflections. Reflections are very disciplined.`,
      ],
      [
        "Why did you stop painting?",
        `[sad] Somebody said I had steady work and a steady wage, and wasn’t that better than a brush.\n> Was it?\n[calm] It was steadier.`,
        at(2),
      ],
    ],
    do: [
      [
        "Salute him properly",
        `~ hop
        [surprised] ... Heels together. Chin up. Elbow at forty-five!
        [warm] Nobody does the elbow. Thank you.`,
      ],
      [
        "Check a door together",
        `~ knock
        [calm] Locked.
        > Locked.
        [happy] It’s so much better with two.`,
      ],
    ],
  },
  fisher: {
    voice: 90,
    temper: "Few words, all of them heavy",
    moods: [
      [over, "warm"],
      [has("cup-fisher"), "happy"],
      [has("~fisher-ask-1"), "sad"],
      [null, "calm"],
    ],
    notes: [
      [
        at(3),
        "There’s no hook on the line. There hasn’t been for years. He comes to sit next to the sea, that’s all.",
      ],
      [
        at(2),
        "His boat’s name was a woman’s name. He says it the way you say a password.",
      ],
      [at(1), "He answers a question about a week after you ask it."],
      [null, "Forty years on one wall. Still says the tide’s late."],
    ],
    hail: [
      ["Hm.", "Mind the bucket."],
      ["Hm. You.", "Tide’s in a mood."],
      ["Sit. There’s wall for two.", "You walk quieter now. Good."],
      ["Was wondering when.", "Saved you the dry bit."],
    ],
    chat: [
      [
        at(1),
        `[calm] You asked me something last time. Or somebody did.
        > What did they ask?
        [curious] Whether I’m bored.
        > And are you?
        [warm] Took me three days. No.`,
      ],
      [
        at(1),
        `[calm] What’s that you do, with the numbers? If the two sides don’t meet?
        > I look for what’s missing.
        [calm] And if it’s not missing? If it’s just gone?
        ? Then I write it down as gone. => [sad] Hm. In ink? @fish-ink
        ? Then I sit with it a while. => [warm] ... That’s the right answer. Don’t get many. @fish-sit`,
      ],
      [
        at(2),
        `[sad] Had a boat once. "Aminah".
        > After someone?
        [calm] After everyone. My mother. My daughter. Same name. Saves paint.
        > Where is she? The boat.
        [sad] Out there. Big wave had her. Boat’s fine, I suppose. She’s just a different kind of boat now.`,
      ],
      [
        at(2),
        `[curious] Pull the line in. Go on. Look at the end.
        > ... There’s no hook.
        [smug] No.
        > How long?
        [calm] Six years. The fish know. They come and have a look at me.
        ? So why hold the rod? => [laughing] If a man sits by the sea with nothing in his hands, people ask if he’s all right. @fish-hook
        ? Does anyone else know? => [warm] Nenek. She brings bread for them. We’ve never discussed it. @fish-hook`,
      ],
      [
        at(3),
        `[warm] My daughter rang. Aminah. She’s found a little boat. Needs work.
        > Are you going to?
        [worried] Hands aren’t what they were.
        > I could hold the torch. I’m good at holding things steady.
        [happy] ... Sunday, then. Bring coffee. Don’t bring advice.
        > What will you call it?
        [laughing] What do you think? I’ve already got the stencil.`,
      ],
      [
        has("case-inside"),
        `[calm] You’ve been somewhere dark.
        > It shows?
        [calm] You’re looking at the water like it owes you. It doesn’t. It’s only wide.`,
      ],
      [
        has("s-moon"),
        `[curious] Somebody poked the moon.
        > ... That was me.
        [laughing] Thought so. Ripple came in at ten past.`,
      ],
    ],
    asks: [
      [
        "What do you think about, out here?",
        `[calm] Nothing.\n...\n[warm] It’s harder than it looks. Took me ten years.`,
      ],
      [
        "Do you miss the boat?",
        `[sad] I miss the noise she made when she was pleased.`,
        at(1),
      ],
      [
        "Any advice?",
        `[calm] Coil the rope before you’re tired.\n> Is that about ropes?\n[smug] It’s about ropes.`,
      ],
      [
        "Is Nenek a friend of yours?",
        `[shy] We’ve argued about the tide for thirty years.\n> So, yes.\n[warm] Hm.`,
      ],
    ],
    do: [
      [
        "Sit and watch the water with him",
        `~ water
        ...
        [calm] ...
        > ...
        [warm] You’re getting better at this.`,
      ],
      [
        "Feed the fish",
        `~ splash
        [happy] That big one’s called Manager.
        > Why?
        [laughing] Turns up late, eats first.`,
      ],
    ],
  },
  nenek: {
    voice: 235,
    temper: "Sharp as a needle, soft as the bread",
    moods: [
      [over, "laughing"],
      [has("case-flat"), "happy"],
      [has("go-flat"), "worried"],
      [has("t1"), "smug"],
      [null, "warm"],
    ],
    notes: [
      [
        at(3),
        "She isn’t waiting for a bus. The bench faces the house she was born in. It’s the photo studio now. She likes the red.",
      ],
      [
        at(2),
        "Feeds half the street and says she’s only cooked too much. Every day. For thirty years.",
      ],
      [at(1), "Asks if you’ve eaten the way a bank asks for a password."],
      [null, "Old knees, good bench, terrifying eyesight."],
    ],
    hail: [
      ["Whose child are you?", "Come here, I don’t shout. I can. I don’t."],
      ["Nak! Stand up straight.", "Black again. Did somebody die?"],
      ["There’s my skinny one.", "Sit before I get up and make you."],
      [
        "Ah, good. I was about to start worrying.",
        "Come, sit. I’ve kept your half warm.",
      ],
    ],
    bike: [
      "In MY day that thing had PEDALS!",
      "Nak! If you break your neck I’ll be very cross with it!",
    ],
    chat: [
      [
        at(1),
        `[smug] I’ve been watching you, nak. Up, down, up, down. What are you looking for?
        > Proof.
        [curious] Of what?
        ? That I did the work. => [warm] I can see your shoes from here. You did the work. @nek-shoes
        ? I’ll know when I find it. => [laughing] That’s what my husband said about his glasses. They were on his head for nine years. @nek-shoes`,
      ],
      [
        at(1),
        `[laughing] Let me tell you about the fisherman.
        > Is this gossip, Nek?
        [smug] It’s local history. In 1989 he told me the tide was late. I said the tide’s never late, YOU’RE early. He hasn’t forgiven me.
        > He speaks highly of you.
        [shy] ... What did he say? Exactly. Word for word.
        > "Hm."
        [warm] Oh, he does like me.`,
      ],
      [
        at(2),
        `[calm] Do you know why I sit here, and not on the other bench with the nice view?
        > No, Nek.
        [warm] You see the red window? The photographs? That was our kitchen. I was born about where the tripod is.
        > Does it make you sad?
        [curious] I thought it would. But people go in there scared and come out with their best face on. My mother’s kitchen did that too.`,
      ],
      [
        at(2),
        `[worried] Nak, the archive one. The one with the stamps. Do they eat?
        > Sandwiches, mostly.
        [angry] SANDWICHES.
        ? I’ll take something over. => [warm] Good boy. The blue tin. Don’t say it’s from me. @nek-tin
        ? You could invite them. => [shy] ... I could, couldn’t I. I’ll say I’ve cooked too much. @nek-invite`,
      ],
      [
        and(at(2), has("nek-tin")),
        `[smug] The tin came back washed. With a note in it. In green ink.
        > What did it say?
        [laughing] "Received in good order. One (1) tin. Contents: exceptional." I’m having it framed!`,
      ],
      [
        and(at(2), has("nek-invite")),
        `[happy] They came! The archive one! Two hours early, with a list of questions about my recipe!
        > Did you answer them?
        [smug] I said, "a handful". They said, "Whose hand?" Nak, we were up until midnight.`,
      ],
      [
        at(3),
        `[calm] I’m ninety in March. You know what I’ve learned?
        > Tell me.
        [warm] It’s mostly small. You think there’ll be a big day when it all adds up. There isn’t. It’s soup, and who you gave it to.
        > That does add up, though.
        [laughing] Ha! You would say that. Come here. You’ve a thread loose.
        [warm] ... There. Now you’re somebody’s.`,
      ],
      [
        has("t3"),
        `[curious] You smell of chamomile. Who gave you chamomile?
        > Theresa. For my head.
        [warm] Mint too? And lemon balm? ... I like her. That’s my mother’s tea.`,
      ],
      [
        has("ciri-met"),
        `[smug] That white-haired girl with the sword tried to give me her seat. On my own bench.
        > She’s polite.
        [worried] She sat down and fell asleep on my shoulder in two breaths. Nak, who’s been chasing that child?`,
      ],
    ],
    asks: [
      [
        "What were you like at my age?",
        `[smug] Louder. Faster. I jumped off that sea wall for a bet.\n> Did you win?\n[laughing] I won a goat!`,
      ],
      ["How do you stay so sharp?", `[smug] Spite and vegetables.`],
      [
        "Are you ever lonely, Nek?",
        `[calm] I was, one winter. Then I cooked too much, by accident, and knocked on a door. I’ve been having the same accident ever since.`,
        at(1),
      ],
      [
        "What was your husband like?",
        `[laughing] Impossible! He sang when he was angry! You can’t win against a man who SINGS!\n> Do you miss it?\n[warm] I sing it myself now. Badly. On purpose.`,
        at(2),
      ],
    ],
    do: [
      [
        "Sit beside her for a bit",
        `~ heart
        [warm] There. That’s better than all your walking.
        > Tell me when I should go.
        [smug] I’ll tell you when you may.`,
      ],
      [
        "Let her fix your collar",
        `~ tap
        [smug] There. Now you look like a criminal with a mother.`,
      ],
    ],
  },
  driver: {
    voice: 185,
    temper: "Breezy, boastful, never actually leaves",
    moods: [
      [over, "excited"],
      [has("s-ride"), "laughing"],
      [at(2), "warm"],
      [null, "smug"],
    ],
    notes: [
      [
        has("rd"),
        "He’s seen it. He went quiet for nearly a minute. Nobody on the corner believes that part.",
      ],
      [
        at(3),
        "He’s going to see the mountain. He’s told me the date. It’s the first date he’s ever given.",
      ],
      [
        at(2),
        "He’s driven everyone else to the airport. He’s never been past the gate.",
      ],
      [
        at(1),
        "Knows every road out of town. Always turns round at the last lamp.",
      ],
      [null, "Parked, engine off, telling stories about speed."],
    ],
    hail: [
      ["Ojek? Ojek? Ojek, Bang?", "Anywhere you like! Within reason!"],
      ["Hey, competition!", "Bang Sebas! Still walking? With THOSE jeans?"],
      [
        "My man! Ask me where I’ve been. Nowhere!",
        "Sebas! I saved you a parking spot. It’s all of it.",
      ],
      ["There’s my co-pilot!", "Hey. The tank’s full. Just in case."],
    ],
    bike: [
      "NICE LINE, BANG! Lean INTO it!",
      "You didn’t even honk! It’s FREE, honking!",
    ],
    chat: [
      [
        at(1),
        `[smug] I once did the airport run in eleven minutes.
        > It’s twenty-five minutes away.
        [smug] It WAS.
        > And the passenger?
        [laughing] He walked home! From the airport! Said he "needed the ground"!`,
      ],
      [
        at(1),
        `[curious] If your bike makes no noise, how do you know it’s on?
        > There’s a light.
        [surprised] A LIGHT. Mine tells me by shaking my teeth.
        ? You could try mine. => [excited] Really? REALLY? ... No. If I like it I’ll have to talk to my own bike about it. @drv-try
        ? Yours has character. => [warm] She does. Thirty percent character, seventy percent rust. @drv-try`,
      ],
      [
        and(at(2), not("rd-on")),
        `[calm] You know that mountain? The one you can see on clear mornings?
        > I’ve seen it.
        [shy] I tell the tourists I ride up there every weekend. "The view, Pak! The view!"
        > And?
        [sad] I’ve never been. I get to the last lamp post and I think, what if somebody needs a ride?
        ? Somebody will always need a ride. => [sad] ... Yeah. That’s the trouble with it, isn’t it. @drv-lamp
        ? What’s past the last lamp? => [scared] That’s just it, Bang. I don’t KNOW. @drv-lamp`,
      ],
      [
        and(at(2), has("drv-lamp"), not("rd-on")),
        `[excited] I went past it! The last lamp!
        > How far?
        [happy] Two hundred metres! There’s a cow there! Did you know there’s a cow?
        > I didn’t know about the cow.
        [laughing] NOBODY TELLS YOU ABOUT THE COW!`,
      ],
      [
        and(at(3), not("rd-on")),
        `[calm] I’ve picked a day. For the mountain. Wrote it on the tank with a marker so I can’t pretend.
        > Who’s covering the corner?
        [smug] The guard! He’s made himself a badge!
        [warm] I’ll take a picture at the top. A real one. Then I’ll have to stop lying about the view.
        > What if it’s better than you’ve been telling people?
        [excited] ... Then I’ve been UNDERSELLING it!`,
      ],
      [
        has("ciri-met"),
        `[excited] The lady with the sword asked if my bike "eats much".
        > What did you say?
        [happy] I said, "Only on weekends." She patted it. She gave it a carrot, Bang. There’s a carrot in my exhaust.`,
      ],
      [
        has("case-ciri"),
        `[surprised] She offered me a lift. Her. ME. She said, "Close your eyes." I was at the harbour. Then I was back. My tea was still hot.
        > How was it?
        [scared] I’ve got to rethink my entire business model.`,
      ],
    ],
    asks: [
      [
        "What’s the fastest you’ve gone?",
        `[smug] How fast is there?\n> Really.\n[shy] ... Fifty-two. Downhill. I screamed.`,
      ],
      [
        "Why don’t you ever leave the corner?",
        `[calm] People know I’m here. That’s worth something, isn’t it? Being where people think you are.`,
        at(1),
      ],
      [
        "Tell me about your bike.",
        `[warm] Her name’s Melati. She was my brother’s. He wanted to see everything. He saw a fair bit of it, too.\n> She’s in good hands.\n[shy] She’s in the same hands every day. I think she’s a bit bored.`,
        at(2),
      ],
      [
        "Are you nervous about the mountain?",
        `[laughing] TERRIFIED! Isn’t it great?`,
        at(3),
      ],
    ],
    do: [
      [
        "Honk his horn",
        `~ honk
        [laughing] AGAIN! Do it AGAIN!
        ~ honk
        > That’s the best sound in town.
        [warm] I tuned it myself. It’s a B flat.`,
      ],
      [
        "Admire the paintwork",
        `~ hop
        [smug] That scratch? Dog. That one? Different dog. That one? ... Also me.`,
      ],
    ],
  },
  photographer: {
    voice: 225,
    temper: "Theatrical, exacting, hides behind the lens",
    moods: [
      [over, "happy"],
      [at(3), "warm"],
      [has("case-stall"), "curious"],
      [null, "smug"],
    ],
    notes: [
      [at(3), "She let me take one of her. She blinked. She kept it."],
      [at(2), "Ten thousand faces on file, and not one of them is hers."],
      [at(1), "Tells everyone to relax. Has never relaxed."],
      [null, "Can make a passport photo feel like a film premiere."],
    ],
    hail: [
      [
        "Oh, that jawline. Hold that. Don’t speak.",
        "Four by six? Three by four? Existential?",
      ],
      [
        "My brooding one! Chin down a touch!",
        "Sebas! The lamp loves you. It told me.",
      ],
      [
        "Don’t move. ... All right, move. It’s gone.",
        "There you are. Bad light, good company.",
      ],
      [
        "No camera tonight. See? Hands. Empty.",
        "Hello, you. The real one, not the file.",
      ],
    ],
    bike: [
      "Motion blur! Do it AGAIN, but sadder!",
      "Gorgeous! Reckless! Come back!",
    ],
    chat: [
      [
        at(1),
        `[smug] Everybody has a "photo face". You put yours on about two metres before the door.
        > Do I?
        [curious] Mm. The one that says "I have read the terms and conditions".
        ? That’s just my face. => [laughing] No, darling. I’ve seen the other one. It was looking at a cat. @pho-face
        ? What’s yours? => [surprised] ... The camera, I suppose. It covers most of it. @pho-face`,
      ],
      [
        at(1),
        `[curious] In your 3D pictures, who’s holding the camera?
        > Nobody. It just hangs there.
        [worried] How awful. A picture nobody was standing in.
        > I was. For about three weeks.
        [warm] ... Oh. All right. That counts.`,
      ],
      [
        at(2),
        `[calm] Do you want to see something? The drawer. Ten thousand passport photos. I keep the spares.
        > All of them?
        [warm] They’re all a little frightened, and they’re all going somewhere. I’ve never been able to throw one away.
        > Where’s yours?
        [shy] ... The light’s never been right.`,
      ],
      [
        and(at(2), has("pho-face")),
        `[worried] You’re an honest person, professionally. If I stepped in front, what would you see?
        ? Somebody who looks at people properly. => [shy] That’s not a photo face, that’s an ambush. @pho-see
        ? I don’t know. Step in front. => [scared] Not today. Maybe. Not today. @pho-see`,
      ],
      [
        at(3),
        `[excited] Here. The timer’s broken, so you’ll have to press it. Quickly, before I become sensible.
        > Three, two...
        [worried] What do I do with my HANDS?
        ~ flash
        > ... You blinked.
        [laughing] I ALWAYS tell them not to blink!
        [warm] Give me that. ... Oh. She looks nice. She looks like she’s about to say something. I’m keeping it.`,
      ],
      [
        has("case-inside"),
        `[curious] You brought back something. It’s in your eyes. I could develop that.
        > Please don’t.
        [warm] Then sit there and look at my red wall until it goes. That’s free.`,
      ],
      [
        has("case-flat"),
        `[laughing] The brother and sister wanted one picture. ONE. It took forty minutes.
        > Why?
        [happy] She kept putting two fingers behind his head, and he kept KNOWING. The last frame, he does it to her. It’s the best thing in the window.`,
      ],
    ],
    asks: [
      [
        "What makes a good photo?",
        `[smug] The half second after they think it’s over.`,
      ],
      [
        "Why passport photos?",
        `[calm] It’s the only portrait most people ever sit for. Somebody ought to take it seriously.`,
      ],
      [
        "Which one’s your favourite?",
        `[warm] An old man, 2009. He’d never needed a passport before. He wore his wedding suit.\n> Where was he going?\n[warm] To meet a grandchild. He asked for two copies, "in case she wants one".`,
        at(1),
      ],
      [
        "Do you sleep?",
        `[laughing] In the darkroom. By accident. I’ve got a fixer-shaped dent in my cheek.`,
      ],
    ],
    do: [
      [
        "Pose for her",
        `~ flash
        > ...
        [smug] Now with a feeling.
        > That was the feeling.
        [laughing] It was MAGNIFICENT!`,
      ],
      [
        "Hold the reflector",
        `~ light
        [surprised] Higher! Left! THERE! You’re wasted on numbers!`,
      ],
    ],
  },
  student: {
    voice: 190,
    temper: "Panicking, clever, one page from the end",
    moods: [
      [over, "happy"],
      [at(3), "excited"],
      [at(2), "curious"],
      [null, "scared"],
    ],
    notes: [
      [
        at(3),
        "He finished. He closed the laptop and didn’t know what to do with his hands.",
      ],
      [
        at(2),
        "The thesis isn’t late because it’s bad. It’s late because it’s the last thing he promised his dad he’d show him.",
      ],
      [at(1), "Deletes good sentences because he’s tired of being wrong."],
      [null, "Types like he’s being chased. He is. It’s a deadline."],
    ],
    hail: [
      ["I’m not procrastinating!", "Do you know anything about commas?"],
      [
        "Oh thank god, it’s a person with footnotes.",
        "Quick, does this sound clever?",
      ],
      [
        "Sebas! I wrote a whole paragraph! It has a VERB!",
        "You’re back! Chapter four misses you.",
      ],
      [
        "Look at me. Look. I’m eating. With a fork.",
        "Hi! Ask me my page count. ASK me.",
      ],
    ],
    chat: [
      [
        at(1),
        `[scared] Can I read you a sentence? "The results indicate that further research is indicated."
        > ... You’ve indicated twice.
        [sad] I KNOW. I can’t see it anymore. It’s all soup.
        ? Say it like you’d say it to him. => [surprised] "It sort of worked and I’d like to know why." ... Oh! Oh, that’s so much better! @stu-plain
        ? Stop for ten minutes. => [scared] If I stop I’ll feel things! @stu-stop`,
      ],
      [
        at(1),
        `[curious] What’s it like, after? When it’s handed in?
        > Quiet. Then you find a typo on page one.
        [laughing] NO.
        > Everybody has one. It’s how you know it’s real.`,
      ],
      [
        at(2),
        `[sad] It’s not the writing. I can do the writing. My dad was meant to come to the ceremony.
        > Was?
        [sad] Last year. He used to ring and say, "How many pages?" That was his whole vocabulary. "How many pages."
        ? How many pages? => [surprised] ...
        ? I’m sorry. => [calm] Thank you. Most people say "he’d be proud". Which, fine. But he’d ask how many pages.
        [warm] ... Sixty-one. It’s sixty-one pages, Bang.
        > That’s a lot of pages.
        [warm] That’s EXACTLY what he’d have said.`,
      ],
      [
        at(2),
        `[happy] I’ve got a new system. Every page I finish, the barista rings the little bell.
        > The bell’s for orders.
        [laughing] Not anymore! The investors think it’s the market opening!`,
      ],
      [
        at(3),
        `[excited] SEVENTY-FOUR. It’s DONE. It’s in the envelope. I licked the envelope. It tastes of victory and glue.
        > How do you feel?
        [worried] Weird. My hands keep typing. Who am I if I’m not late?
        > Somebody with a free Tuesday.
        [happy] ... I put him in the acknowledgements. It just says "Seventy-four, Pak."
        [warm] Thank you for asking. Every time. You did it every time.`,
      ],
      [
        has("case-stall"),
        `[curious] Is it true you built a horror game about your school toilets?
        > In 2014. A classic year for toilets.
        [excited] Can I cite it?
        > Please don’t cite it.`,
      ],
      [
        has("s-tune"),
        `[surprised] Were you playing the piano? In the picture? I heard it through the WALL.
        > Three three four five.
        [happy] That’s going to be in my head at the defence now. If I hum at the examiner it’s your fault.`,
      ],
    ],
    asks: [
      [
        "What’s it about, your thesis?",
        `[scared] Don’t. ... It’s about why people trust a number more when it has a decimal point.\n> I’d read that.\n[surprised] You’d be the second person ever! My supervisor’s the first, and she’s PAID!`,
      ],
      [
        "When did you last go outside?",
        `[curious] What month is it?\n> December.\n[scared] Oh, that’s much later than I thought.`,
      ],
      [
        "What will you do after?",
        `[calm] Sleep until I’m bored. Then find out what I like. I used to like something. It had wheels.`,
        at(1),
      ],
      [
        "How many pages?",
        `[laughing] Seventy-four! Ask me again!\n> How many pages?\n[warm] Seventy-four.`,
        at(3),
      ],
    ],
    do: [
      [
        "Read a page for him",
        `~ paper
        > Second paragraph’s good. Cut the third.
        [surprised] The third was my FAVOURITE.
        > I know. You can tell.
        [sad] ... Ugh. You’re right. It was showing off.`,
      ],
      [
        "Push a glass of water over",
        `~ cup
        [surprised] What’s this? It’s see-through.
        > Water.
        [happy] It’s SO good. Who makes it?`,
      ],
    ],
  },
  fomo: {
    voice: 245,
    temper: "Hyper, hopeful, thumb on refresh",
    moods: [
      [at(3), "calm"],
      [over, "excited"],
      [null, "excited"],
    ],
    notes: [
      [
        at(2),
        "He doesn’t want to be rich. He wants to be in the room when it happens to somebody.",
      ],
      [null, "Has nine apps open and none of them are the calculator."],
    ],
    hail: [
      ["Bang! Quick! Up or down?", "It’s MOVING! It’s moving!"],
      [
        "Bang Sebas! I only checked it nine times!",
        "Good news! Or bad! It’s loading!",
      ],
      [
        "I left it on the table! Face down! Look!",
        "Bang! My battery died, and I LIVED!",
      ],
      [
        "Phone’s in my shoe. Best idea you never had.",
        "Sit! I’m describing a sunset! I SAW one!",
      ],
    ],
    chat: [
      [
        at(1),
        `[worried] Everybody I know got in early. EVERYBODY.
        > Name three.
        [curious] There’s Dedi. And Dedi’s friend. And... the man in the video.
        > So, Dedi.
        [sad] ... Dedi lives with his mum.`,
      ],
      [
        at(1),
        `[calm] You know what it is? When I was little, my cousins went to the beach and nobody woke me up.
        > And you’ve been awake ever since.
        [surprised] ... Bang. That’s... don’t just SAY that to a person.`,
      ],
      [
        at(2),
        `[curious] I tried it. I left my phone at home for an hour.
        > What happened?
        [surprised] Nothing! The whole hour! It was SO long! I noticed that wall has a door in it!
        ? What was behind it? => [excited] A garden, Bang! There’s a garden behind the warung! With a chicken! @fomo-garden
        ? How did you feel? => [warm] Like I was the one it was happening to. @fomo-garden`,
      ],
      [
        at(3),
        `[calm] There’s a thing going up right now. I can hear them.
        > You’re not looking.
        [warm] The chicken laid an egg. I was THERE. Nobody told me about it afterwards. I was actually there.`,
      ],
    ],
    asks: [
      [
        "What would you do if you won?",
        `[excited] Take everyone to the beach! At the same time! I’d WAKE them UP!`,
      ],
      [
        "Have you ever made money on it?",
        `[shy] Once. Forty thousand. I bought everyone satay.\n> That sounds like a good trade.\n[warm] It was, actually. It really was.`,
        at(1),
      ],
    ],
    do: [
      [
        "Hold his phone for one minute",
        `~ tap
      [scared] Is it buzzing? It’s buzzing. Is it?
      > No.
      [scared] ... How long was that?
      > Eleven seconds.
      [laughing] ELEVEN?`,
      ],
    ],
  },
  loss: {
    voice: 115,
    temper: "Stubborn, gloomy, loyal to a fault",
    moods: [
      [at(3), "happy"],
      [at(2), "calm"],
      [null, "sad"],
    ],
    notes: [
      [
        at(2),
        "It was never about the stock. He told his wife it was a sure thing, and he can’t find the end of that sentence.",
      ],
      [null, "Holding on. He’d like you to know that he’s holding on."],
    ],
    hail: [
      ["It’ll come back.", "Don’t ask. ... All right, ask."],
      ["Down three. But bravely.", "Ah, the man who called it a loss."],
      [
        "Slept last night. Don’t tell the market.",
        "Sebas. Sit. I’ve got news. It’s not terrible.",
      ],
      [
        "Lost a bit. Gained a Saturday.",
        "Evening! See this? It’s called a smile.",
      ],
    ],
    chat: [
      [
        at(1),
        `[sad] If I sell, it was a mistake. If I don’t sell, it’s a journey.
        > How long’s the journey so far?
        [sad] Three years.
        > What did it cost to say that out loud?
        [surprised] ... Less than I thought.`,
      ],
      [
        at(1),
        `[worried] Do your books ever have a number you just don’t want to look at?
        > Every time.
        [curious] What do you do?
        ? I look at it first. => [calm] First? Before the nice ones? ... Hm. @loss-first
        ? I make coffee, then I look. => [laughing] So that’s what the coffee’s for. @loss-first`,
      ],
      [
        at(2),
        `[calm] I told her. My wife. The actual number.
        > What did she say?
        [warm] She said, "Is that all?" She’d been imagining one twice as big. For two YEARS, Bang. She’d been carrying it around, twice as big.
        > So you both made a profit.
        [laughing] On the MISTAKE!`,
      ],
      [
        at(3),
        `[happy] Sold it. This morning. Closed my eyes and pressed the button.
        > And?
        [calm] The sky didn’t do anything. A man walked past with a duck.
        [warm] I’m going to take what’s left and mend the roof. You can’t lose money on a roof. It just stops the rain.`,
      ],
    ],
    asks: [
      [
        "Why did you buy it?",
        `[sad] A man in a very good suit.\n> What did he say?\n[sad] I don’t remember. I remember the suit.`,
      ],
      [
        "What does your wife like?",
        `[surprised] ... Gardenias. Old films. Being told the truth, it turns out.`,
        at(1),
      ],
    ],
    do: [
      [
        "Put a hand on his shoulder",
        `~ tap
      [surprised] ... Oh.
      [sad] Nobody does that for a percentage.
      > It’s not for the percentage.
      [warm] No. I see that.`,
      ],
    ],
  },
  calm: {
    voice: 200,
    temper: "Serene, sourced, quietly hilarious",
    moods: [
      [at(2), "warm"],
      [null, "calm"],
    ],
    notes: [
      [
        at(2),
        "She sits with the noisy ones on purpose. Somebody has to be the wall they bounce off.",
      ],
      [null, "The only person in here who has read page twelve."],
    ],
    hail: [
      [
        "There you are. The chair’s free. So is the advice, which is to read.",
        "Evening.",
      ],
      [
        "You again. Good. I’ve got a footnote for you.",
        "Hello, Sebas. They’re warming up.",
      ],
      ["I saved you the only quiet chair.", "Ah. Reinforcements."],
      [
        "Hello, friend. Page forty’s a scandal.",
        "Sit. Watch them. It’s like weather.",
      ],
    ],
    chat: [
      [
        at(1),
        `[calm] People think I’m calm because I’m clever.
        > Why, then?
        [smug] Because I was that one. The jumpy one. Ten years ago. I bought a llama farm.
        > An actual llama farm?
        [laughing] A SHARE of one! I’ve got a certificate with a llama on it!`,
      ],
      [
        at(1),
        `[curious] Do you ever wish you hadn’t checked something?
        ? Sometimes. => [warm] Me too. Then I remember I’d have found out anyway, only later, and wetter. @calm-check
        ? Never. => [smug] You’re young. @calm-check`,
      ],
      [
        at(2),
        `[warm] The jumpy one brought me an egg today. He was so proud.
        > You like them.
        [warm] Terribly. Don’t tell them. They’d want a chart of it.`,
      ],
      [
        at(3),
        `[calm] I’m thinking of teaching. Wednesday evenings, at that table. "How to read page twelve."
        > Who’d come?
        [laughing] All three of them have signed up. The sure one signed up as the TEACHER.`,
      ],
    ],
    asks: [
      [
        "How do you stay calm?",
        `[smug] I ask what it’d look like in ten years. Mostly it’d look like a llama.`,
      ],
      [
        "What should I read?",
        `[calm] The part they put in small type. It’s small because it’s embarrassed.`,
      ],
    ],
    do: [
      [
        "Share her newspaper",
        `~ paper
      [calm] ...
      > ...
      [warm] You read at the same speed as me. That’s practically a wedding.`,
      ],
    ],
  },
  sure: {
    voice: 95,
    temper: "Certain, booming, wrong at volume",
    moods: [
      [at(3), "shy"],
      [at(2), "curious"],
      [null, "smug"],
    ],
    notes: [
      [
        at(2),
        "He was wrong once, badly, in front of someone who mattered. He’s been certain ever since.",
      ],
      [null, "Told everyone. Ask him. He’ll tell you he told you."],
    ],
    hail: [
      ["I KNEW you’d walk in just now.", "Ask me anything. I’m right."],
      [
        "Told them you’d be back. TOLD them.",
        "Ah! A man who appreciates accuracy!",
      ],
      [
        "Sebas! I was nearly wrong today! Nearly!",
        "Sit. I’ve been thinking. Unusual feeling.",
      ],
      [
        "I’m not sure who that is. ... Ha! Practising!",
        "Hello. I don’t know how you are. How are you?",
      ],
    ],
    chat: [
      [
        at(1),
        `[smug] Go on, test me. Anything.
        > What’s the capital of Mongolia?
        [smug] Obviously it’s the big one.
        > ...
        [smug] You see? Never wrong.`,
      ],
      [
        at(1),
        `[curious] You say "I don’t know" a lot. In your job. Doesn’t that lose you customers?
        > It keeps the ones I want.
        [worried] ... Say it again? Slowly?
        > I don’t know.
        [surprised] And nothing HAPPENED to you.`,
      ],
      [
        at(2),
        `[sad] My son asked me something last year. Big thing. Should he take a job. I was sure. I said no.
        > And he listened.
        [sad] It was a good job, Bang. It was a really good job. He’s never mentioned it. That’s how I know.
        ? Tell him you were wrong. => [scared] Those three words in THAT order? @sure-son
        ? Ask him something instead. => [curious] ... Ask HIM? Hm. @sure-son`,
      ],
      [
        at(3),
        `[shy] I rang him. I said, "I don’t know what I’m doing with this phone, can you help?"
        > And?
        [warm] Two hours. He explained the whole phone. I already knew the phone. I didn’t say so.
        > That’s the smartest thing I’ve heard in here.
        [shy] I wasn’t sure about it at all.`,
      ],
    ],
    asks: [
      [
        "Have you ever been wrong?",
        `[smug] Once, I thought I was wrong.\n> And?\n[smug] I was mistaken.`,
      ],
      [
        "What do your friends here think of you?",
        `[laughing] That I’m loud!\n> And what do you think of them?\n[shy] ... That it’d be very quiet without them.`,
        at(1),
      ],
    ],
    do: [
      [
        "Bet a sugar cube on a coin",
        `~ tap
      [smug] Heads. Obviously heads.
      > Tails.
      [smug] ... I meant the OTHER side’s heads.`,
      ],
    ],
  },
  cat: {
    voice: 520,
    temper: "Owns the building",
    moods: [
      [has("s-cat"), "warm"],
      [null, "calm"],
    ],
    notes: [
      [
        has("s-ride"),
        "She likes corners. She leans into them. I didn’t teach her that.",
      ],
      [
        has("s-cat"),
        "She comes with me now. I’ve been audited and found acceptable.",
      ],
      [null, "She was here when I moved in. She hasn’t mentioned rent."],
    ],
    hail: [
      ["Mrrp.", "Mrp?"],
      ["Mrrrp!", "Prrr."],
      ["Prrrrrrp!", "Mrrow."],
      ["Prrrrrrrrr.", "Mrrp mrrp."],
    ],
    chat: [
      [
        at(1),
        `(She walks around you twice, checking for errors.)
        > Well?
        (One error found. You’ve stopped scratching.)`,
      ],
      [
        has("fran-met"),
        `(She sits very upright and stares.)
        > I met a cat who talks.
        (Slow blink. She knows him. They don’t get on.)`,
      ],
      [
        at(2),
        `(She brings you something in her mouth and puts it on your shoe.)
        > Is that a receipt?
        (It is a receipt. From a fish shop. Dated yesterday. You decide not to ask.)`,
      ],
    ],
    asks: [],
    do: [
      [
        "Scratch behind the ears",
        `~ purr
        ~ heart
        (The purring makes a glass move on the desk.)`,
      ],
      [
        "Offer the back of your hand",
        `~ purr
        (A long sniff. Coffee, paper, motorbike. Approved.)`,
      ],
    ],
  },

  // ----------------------------------------------------------- the visitors
  andrew: {
    voice: 125,
    temper: "Sardonic, worn out, always counting exits",
    moods: [
      [and(at(3), has("case-flat")), "calm"],
      [has("case-flat"), "tired"],
      [has("flat-met"), "worried"],
      [null, "angry"],
    ],
    notes: [
      [
        at(3),
        "He asked how you apply for a job when you’ve got an eleven-day gap and a sister. We started on a list.",
      ],
      [
        has("case-flat"),
        "He still looks at every door first. But he sat with his back to one today.",
      ],
      [
        has("flat-met"),
        "He says he’s tired of her. He gave her the plate with more on it.",
      ],
      [has("tape-off"), "Came down for supper once. Folded my letter on the old folds, and gave it back."],
      [null, "Behind the tape in 302. Doesn’t trust me. Good instincts."],
    ],
    hail: [
      ["What.", "We’re not buying anything."],
      ["Oh. It’s the noodle man.", "You again. That’s... fine, actually."],
      [
        "Hey. She’s behind you. She’s always behind you.",
        "Sebas. Say something normal. Please.",
      ],
      [
        "Hey. Good to see somebody I’m not related to.",
        "Took you long enough.",
      ],
    ],
    bike: ["Great. Noise. Wait, no noise. Creepy."],
    chat: [
      [
        and(at(1), has("case-flat")),
        `[tired] Somebody said good evening to me. I said "why".
        > It’s a greeting.
        [curious] There wasn’t a second part. I kept waiting for the second part.`,
      ],
      [
        and(at(1), has("case-flat")),
        `[calm] How do people do it? Decide what to do all day.
        ? Make a list. => [smug] I’ve got one. It says "don’t die" and "socks". @and-list
        ? Pick one small thing. => [curious] ... I could buy my own coffee. With money. Like a citizen. @and-list
        > That’s a start.
        [tired] She’ll want to come.
        ashley: [happy] I DO want to come!
        [tired] See.`,
      ],
      [
        and(at(2), has("case-flat")),
        `[sad] When we were kids I used to think, one day I’ll just walk. Turn the corner and keep going.
        > Why didn’t you?
        [calm] She’d have come round the corner two seconds later asking what we were doing.
        > Do you still think about it?
        [tired] Every day. But now I think about it the way you think about a holiday. Not a plan. Just somewhere warm.`,
      ],
      [
        and(at(2), has("case-flat")),
        `[angry] Everybody looks at me like I’m the reasonable one.
        > Aren’t you?
        [sad] I’m the QUIET one. It’s not the same. She says the bad idea out loud. I’m the one who already worked out how to do it.
        ? But you didn’t do it. => [surprised] ... No. Not this time. Nobody ever counts those. @and-count
        ? That sounds heavy. => [calm] It is. Thanks for not making a face. @and-count`,
      ],
      [
        and(at(3), has("case-flat")),
        `[shy] I went to the archive. They’re looking for somebody to carry boxes.
        > You asked?
        [calm] I stood outside for forty minutes. Then I asked. They said, "Can you be careful with old things?"
        > What did you say?
        [warm] I said I’ve got a lot of practice.
        ashley: [excited] He got a JOB! He’s going to be so BORING!
        [warm] ... Yeah. I really am.`,
      ],
      [
        and(has("t1"), has("case-flat")),
        `[curious] Some woman from a mill sent up bread. To us. She’s never met us.
        > That’s Theresa.
        [worried] What does she want?
        > For you to have bread.
        [surprised] ... And after that?
        > Butter, probably.`,
      ],
    ],
    asks: [
      [
        "What would you be, if you could pick?",
        `[calm] Left alone.\n> And after that?\n[shy] ... I used to be good at drawing. Maps, mostly. Ways out.`,
        has("case-flat"),
      ],
      [
        "Is she as bad as she says?",
        `[smug] Worse. She’s also the only person who ever remembered my birthday.\n> What did she give you?\n[tired] A list of everybody who forgot.`,
        has("flat-met"),
      ],
      [
        "Do you trust me?",
        `[calm] I’ve stopped checking where you put your hands.\n> I’ll take that.\n[calm] You should. It took my own mother longer.`,
        at(2),
      ],
    ],
    do: [
      [
        "Share a silence with him",
        `~ dots
        ...
        [calm] ...
        ashley: [curious] What are we doing?
        [tired] We WERE having a silence.`,
      ],
      [
        "Hand him the first cup",
        `~ cup
        [surprised] For me? Not for her?
        ashley: [angry] HEY.
        [warm] ... This is the best coffee I’ve ever had.`,
      ],
    ],
  },
  ashley: {
    voice: 285,
    temper: "Bright, possessive, thrilled by the wrong things",
    moods: [
      [and(at(3), has("case-flat")), "warm"],
      [has("case-flat"), "excited"],
      [has("flat-met"), "smug"],
      [null, "happy"],
    ],
    notes: [
      [
        at(3),
        "She let him go to the archive on his own. She told me she counted to nine hundred. Then she stopped counting.",
      ],
      [
        has("case-flat"),
        "Outside, she holds his sleeve. When he notices, she pretends she’s cleaning it.",
      ],
      [
        has("flat-met"),
        "She jokes loudest when she’s scared. She jokes all the time.",
      ],
      [has("tape-off"), "Did the voice. Stopped doing the voice."],
      [
        null,
        "Laughing behind a taped door. I should probably be more worried.",
      ],
    ],
    hail: [
      ["Ooh! Fresh one!", "Andy, it’s a PERSON!"],
      [
        "Sebas! Did you bring anything? Is it alive?",
        "You came BACK! They never come back!",
      ],
      [
        "My favourite witness!",
        "Sebas! Settle something! I’m right, he’s wrong!",
      ],
      [
        "There you are. I saved you a spot. He’s in it. Move, Andy.",
        "You’re late! I decided not to mind!",
      ],
    ],
    bike: ["Take ME! Take me and not HIM!", "FASTER! Hit something SOFT!"],
    chat: [
      [
        and(at(1), has("case-flat")),
        `[excited] I made a friend today!
        > Who?
        [happy] The owl! It doesn’t blink either!
        andrew: [tired] Ashley, that’s how you lose at staring, not how you make friends.`,
      ],
      [
        and(at(1), has("case-flat")),
        `[smug] Rate us. Me and Andy. As people. Out of ten.
        ? I don’t rate friends. => [surprised] ... Friends. You said friends. Andy, he SAID it. @ash-friend
        ? You’re an eight. He’s tired. => [laughing] He’s SUCH a tired! @ash-friend
        andrew: [smug] What’s the missing two for?
        ashley: [happy] Honesty, probably!`,
      ],
      [
        and(at(2), has("case-flat")),
        `[calm] Can I tell you a secret? It’s not a fun one.
        > Go ahead.
        [sad] If he gets a life, there’s no room in it. I’ve seen the size of lives. They’re TINY.
        > You could have one too. Next to his.
        [angry] That’s what people say when they’re about to leave.
        ? I’m still here. => [shy] ... You are. It’s weird. Keep doing it. @ash-stay
        ? He came back for the noodles. => [warm] He always comes back for the noodles. ... Huh. @ash-stay`,
      ],
      [
        and(at(2), has("case-flat")),
        `[curious] What do you do when you feel like biting something?
        > I reconcile a bank statement.
        [laughing] And that WORKS?
        > You’d be surprised what you can do to a column of numbers.
        [excited] Give me a column. Give me one RIGHT now.`,
      ],
      [
        and(at(3), has("case-flat")),
        `[calm] He went to work. By himself. I let him.
        > How was it?
        [shy] I counted. Then I got bored of counting. Then the coffee man let me ring the bell. Then it was five o’clock.
        > And he came back.
        [warm] He came back! With a STAPLER! He said he thought of me!
        andrew: [shy] It was on the floor.
        [warm] He thought of me, Sebas. When I wasn’t even there. I didn’t know you could DO that.`,
      ],
      [
        and(has("case-ciri"), has("case-flat")),
        `[excited] The sword one won’t let me hold the sword.
        > That seems wise.
        [happy] So I said, "What if I hold your HAND, and YOU hold the sword?" And she laughed so hard she teleported!`,
      ],
    ],
    asks: [
      [
        "Are you scared of anything?",
        `[smug] No.\n> Nothing?\n[sad] ... Doors closing when I’m on the wrong side of them. Next question!`,
        has("flat-met"),
      ],
      [
        "Why do you call him Andy?",
        `[warm] Because "Andrew" is who he is to everybody. Andy’s only mine.`,
      ],
      [
        "What’s your favourite food?",
        `[smug] Guess.\n> I’d rather not.\n[laughing] It’s PANCAKES, you ghoul!`,
        has("flat-met"),
      ],
      [
        "Would you help me with something boring?",
        `[curious] How boring?\n> Sorting receipts.\n[excited] Do I get to TEAR them?\n> No.\n[smug] ... Do I get to READ them?`,
        at(1),
      ],
    ],
    do: [
      [
        "Play rock, paper, scissors",
        `~ tap
        [excited] Rock, paper... KNIFE!
        > That’s not one of them.
        [laughing] It beats ALL of them!
        andrew: [tired] It’s been like this since 1998.`,
      ],
      [
        "Tell her a secret",
        `> ... I sometimes read the terms and conditions for fun.
        ~ wow
        [scared] That’s the darkest thing anyone has ever told me.`,
      ],
    ],
  },
  theresa: {
    voice: 240,
    temper: "Warm, stubborn, carries everyone but herself",
    moods: [
      [has("t5"), "warm"],
      [and(has("t4-on"), not("t4")), "sad"],
      [has("t4"), "warm"],
      [has("t1"), "happy"],
      [null, "worried"],
    ],
    notes: [
      [
        and(has("t5"), at(3)),
        "She sat down first tonight. She put out two cups, and the second one was hers.",
      ],
      [
        has("t5"),
        "We danced. She counted for me. Somewhere around the turn she stopped counting.",
      ],
      [
        has("t4"),
        "Three names. I know them now. She doesn’t have to be the only one who does.",
      ],
      [
        has("t2"),
        "Nobody’s told her to sit down in a very long time. She didn’t know what to do with her hands.",
      ],
      [
        has("t1"),
        "She asked if I’d eaten and then stood there until the answer was yes.",
      ],
      [
        null,
        "The miller’s niece. Looks at tired people like they’re a job she’s glad to have.",
      ],
    ],
    hail: [
      ["You there, mind the step.", "Come into the light, let me see you."],
      ["There you are. Eaten?", "You’ve got that crease again, Sebas."],
      [
        "I heard the gate and I hoped.",
        "Come in, come in. The kettle’s ahead of you.",
      ],
      [
        "There’s my dancing partner.",
        "You’re here. Good. Now I can stop listening for the gate.",
      ],
    ],
    chat: [
      [
        and(has("t1"), at(1)),
        `[curious] What is it that you do, exactly? Say it to me like I’ve a sack on my shoulder.
        > I make sure what people wrote down is what really happened.
        [surprised] And if it isn’t?
        > I find out why. Usually it’s not a thief. Usually it’s somebody tired.
        [warm] ... You go looking for tired people. That’s what you do. I knew I recognised it.`,
      ],
      [
        and(has("t1"), at(1)),
        `[happy] Uncle asked who’s been eating the good bread.
        > What did you tell him?
        [laughing] I said mice! He said, "Mice in black coats?" He’s been putting an extra loaf in ever since. He thinks I haven’t noticed.`,
      ],
      [
        has("t2"),
        `[calm] You asked me to sit down, the other night. I’ve been thinking about it.
        > Was it all right?
        [shy] I counted, once you’d gone. It was the first time since harvest. I sat there with my hands in my lap like two strangers.
        ? You can practise here. => [warm] Listen to you. "Practise." As though it were the lute. @the-sit
        ? What did your hands do? => [laughing] They looked for something to peel! @the-sit`,
      ],
      [
        and(has("t2"), has("the-sit")),
        `[happy] I practised.
        > Sitting?
        [smug] A whole candle’s worth. I didn’t mend anything. I didn’t shell anything. I looked at the water.
        > How was the water?
        [warm] Do you know, it’s been going past the whole time.`,
      ],
      [
        has("t3"),
        `[worried] Did it help? The tea? Truly, not politely.
        > It helped. I slept five hours in a row.
        [surprised] FIVE!
        > It’s a personal record this month.
        [worried] That’s not a record, that’s a cry for help. But I’m glad. I’m very glad.`,
      ],
      [
        has("t3"),
        `[curious] When you were small and poorly, what did you want?
        ? Somebody to stay in the room. => [warm] Aye. Not even talking. Just the sound of someone doing something ordinary. @the-room
        ? To be left alone. => [smug] No, you didn’t. You wanted to be left alone with the door open. @the-room
        > ... How do you do that?
        [warm] I had two brothers. Every trick you’ve got, I’ve seen it with mud on.`,
      ],
      [
        has("t4"),
        `[calm] I went out to the crosses this morning. In daylight. I usually only go in the dark.
        > What was different?
        [warm] There’s flowers. I never planted any. They just came up. I’ve been standing next to them at night for years and never knew.
        > They were waiting for you to come at a decent hour.
        [laughing] That’s what my mother would have said! With her hands on her hips!`,
      ],
      [
        has("t4"),
        `[sad] Do you think it’s wrong? To be happy for a whole evening?
        > No.
        [worried] You said that fast.
        > I checked it. You kept them. You keep them every day. An evening off doesn’t take anything out of the account.
        [warm] ... Say that again. The bit about the account.
        > It doesn’t take anything out.
        [warm] I’ll have that one by heart, if you don’t mind.`,
      ],
      [
        and(has("t5"), at(2)),
        `[shy] I’ve had a letter. From a miller’s wife two valleys over. She lost everyone too. She asks how I do it.
        > What will you write?
        [curious] I thought, "work". I nearly wrote "work". Then I thought of you with those lanterns, terrified.
        > And?
        [warm] I wrote, "Let somebody carry the third sack." That’s all. Do you think it’s enough?
        > I think it’s the whole thing.`,
      ],
      [
        and(has("t5"), at(3)),
        `[happy] Sit. No, there. That’s your one. This one’s mine.
        > You’ve got a chair.
        [smug] I made Uncle build it. I said, "One for me." He dropped his hammer.
        [warm] You came here because it got loud where you were. And you let me fuss. I think I needed someone who’d let me, and then ask how I was, after.
        > How are you, Theresa?
        [warm] ... Fed. Tired. A bit in love with the evening. And you?
        > The same. In that order.`,
      ],
      [
        and(has("case-inside"), has("t1")),
        `[worried] You’re cold. You’re cold right through. Where’ve you been?
        > A house. It looked like mine.
        [calm] Hands. Round this. Don’t drink it yet, just hold it.
        > ... It’s gone. It’s only that it felt true.
        [warm] I know. They do. Look at me. What’s true is you came here after. You could’ve gone anywhere cold.`,
      ],
      [
        and(has("case-ciri"), has("t1")),
        `[curious] A girl came through my yard. White hair, sword. She vanished in the middle of the chickens.
        > That’s Ciri. Is everything all right?
        [laughing] The hens have never laid so well! And she’d washed the cup she used. Whoever raised her did a proper job.`,
      ],
      [
        and(has("case-seb"), has("t1")),
        `[calm] That other Sebastian. You sent him to me?
        > He looked like he needed a table.
        [warm] He sat in the corner where he could see both doors. He ate three bowls. Then he fell asleep sitting up, and Uncle put a blanket on him and swore he hadn’t.`,
      ],
      [
        and(has("case-fran"), has("t1")),
        `[warm] You told me about a little girl. With the cat.
        > Fran. She waited on her own for a long time.
        [sad] They do that, the brave ones. They get so good at waiting that nobody comes to check.
        [happy] I’ve baked her something. It’s cat-shaped. It’s meant to be cat-shaped.`,
      ],
    ],
    asks: [
      [
        "What was your home like?",
        `[warm] Loud. Smoke and iron and somebody always singing the wrong words.\n> What’s here like?\n[calm] Quieter. But it’s started to have wrong words in it again. You hum, you know.`,
        has("t4"),
      ],
      [
        "What’s your favourite sound?",
        `[happy] The stone, when the grain first goes under. Like a big animal settling down.`,
        has("t2"),
      ],
      [
        "Do you ever get angry?",
        `[angry] When people waste bread. When men explain flour to me.\n[sad] ... And sometimes at the sky. But I say sorry to it after.`,
        has("t1"),
      ],
      [
        "Can I do something nice for you today?",
        `[shy] You’re doing it.\n> Something with my hands.\n[laughing] There’s a bucket needs carrying! You walked right into that!`,
        has("t2"),
      ],
      [
        "Do you worry about me?",
        `[calm] Every time the gate shuts.\n> You don’t need to.\n[warm] I know I don’t NEED to. You don’t need to check a sum three times either.`,
        has("t3"),
      ],
      [
        "What do you dream about?",
        `[shy] Lately? A field with nothing to do in it.\n> That sounds nice.\n[warm] You were in it once. You’d brought a chair and you were counting the crows.`,
        has("t5"),
      ],
      [
        "You did a lot of good, you know that?",
        `[shy] Get away with you.\n> I mean it. People are standing up today because you carried them.\n[sad] ... Nobody’s ever put it in one line like that.\n[warm] You’ve gone and done it now. Give me your sleeve.`,
        has("t4"),
      ],
    ],
    do: [
      [
        "Help her knead the dough",
        `~ flour
        [laughing] It’s dough, not a debtor! Gently!
        > It’s fighting back.
        [warm] Fold it over like you’re tucking it in. ... There. See? It trusts you.`,
      ],
      [
        "Bring her a cup, and sit",
        `~ heart
        [surprised] For me? You made it?
        > I followed your instructions. I wrote them down.
        [warm] It’s terrible. It’s the nicest cup I’ve had all year.`,
      ],
      [
        "Hug her",
        `~ heart
        [surprised] Oh.
        [warm] ... You hug like you’re filling in a form.
        > Is that bad?
        [warm] No. It means you’re making sure you get it right.`,
      ],
    ],
  },
  ciri: {
    voice: 230,
    temper: "Quick, wry, always half ready to leave",
    moods: [
      [and(has("r4-down"), (k) => !k.flags.has("r5")), "tired"],
      [and(has("r6-won"), (k) => !k.flags.has("r6")), "tired"],
      [and(has("case-ciri"), at(3)), "happy"],
      [has("case-ciri"), "warm"],
      [has("ciri-met"), "curious"],
      [null, "worried"],
    ],
    notes: [
      [
        has("r6"),
        "There was a door with a stone in it, and she walked through it. Her sword’s by the umbrella. She says it’s still a loan.",
      ],
      [
        has("r5"),
        "I came back with a jar and a sword, and she looked at me as if I’d done a trick.",
      ],
      [
        at(3),
        "She put the sword down to eat. All the way down, on the bench, out of reach. She noticed, and left it there.",
      ],
      [
        has("case-grave"),
        "She came. She said she’d be a step behind, and she was in front the whole time.",
      ],
      [
        has("case-ciri"),
        "Everybody who ever looked for her wanted something. She keeps waiting for my turn.",
      ],
      [
        has("ciri-met"),
        "Tears holes in the world and says sorry to the pavement.",
      ],
      [
        null,
        "White hair, big sword, no idea where she is. She’s handling it better than I would.",
      ],
    ],
    hail: [
      [
        "Is that a horse? ... It’s got no legs.",
        "You. Is it always this damp?",
      ],
      [
        "Sebas. Nothing’s chasing me. I checked.",
        "There you are. I was about to jump.",
      ],
      [
        "I smelled the coffee. You’re predictable.",
        "Sebas! I walked here! On foot! Like a person!",
      ],
      [
        "Sit. I’ve got food, and nobody’s dead.",
        "You took your time. I nearly learned to wait.",
      ],
    ],
    bike: ["Ha! Faster! It can’t bite you!", "I’ll race you! I cheat!"],
    chat: [
      [
        and(has("ciri-met"), at(1)),
        `[curious] What does everybody here want?
        > Satay, mostly.
        [laughing] No, I mean, from you. There’s always something.
        ? The cook wanted his book to add up. => [surprised] And you just... did it for him? No contract? @ciri-want
        ? Most of them want to be asked. => [calm] ... Huh. That’s cheaper than what they want where I’m from. @ciri-want`,
      ],
      [
        and(has("ciri-met"), at(1)),
        `[smug] I’ve been a princess, a thief, a rat, and a very bad swordswoman.
        > In that order?
        [laughing] At the same time, one winter!
        > What are you now?
        [calm] Between things. It’s my favourite job so far.`,
      ],
      [
        has("case-ciri"),
        `[calm] There was a man who taught me to hold a sword. He’d say, "Don’t fight the pendulum." I got hit in the face for a year.
        > And then?
        [warm] And then one day I didn’t. He made a sound. Like "hmm".
        > We’ve got a fisherman who does that.
        [laughing] I KNOW! I nearly hugged him!`,
      ],
      [
        and(has("case-ciri"), at(2)),
        `[worried] Can I say something ungrateful?
        > Please.
        [sad] I’m tired of being important. Everybody’s so careful with me. Like I’m a letter addressed to somebody else.
        ? You’re not important here. => [surprised] ...
        ? What would you rather be? => [calm] Late for something small.
        > You could help the cook. He needs somebody to shout "ten for the lady".
        [happy] ... I’d be SO good at that.`,
      ],
      [
        and(has("case-ciri"), at(2)),
        `[excited] TEN FOR THE LADY! TWENTY FOR THE BIKE!
        > You’ve started, then.
        [happy] He gave me an apron! He said I’ve got "the lungs for it"!
        [warm] Somebody asked what I do. I said, "I work here." Sebas, I’ve never said that sentence before in my life.`,
      ],
      [
        and(has("case-ciri"), at(3)),
        `[calm] I could go tonight. The air’s thin. One step and I’m a world away.
        > Are you going to?
        [curious] That’s the odd thing. I always left because something was coming. Nothing’s coming.
        > So it’d just be leaving.
        [warm] So it’d just be leaving. And I’ve got a shift tomorrow.
        > You can do both. You’re allowed to come back.
        [warm] ... People keep telling me I’m the one who opens doors. Nobody ever told me I could use the same one twice.`,
      ],
      [
        and(has("case-ciri"), has("t1")),
        `[warm] Your friend at the mill gave me a cup and didn’t ask me one single question.
        > She does that.
        [calm] I told her everything. I was halfway through my childhood before I noticed.`,
      ],
      [
        and(has("ciri-met"), has("case-flat")),
        `[laughing] That Ashley challenged me to a duel.
        > With what?
        [laughing] A spoon! I lost, Sebas! She doesn’t fight fair AT ALL!`,
      ],
    ],
    asks: [
      [
        "What do you miss?",
        `[warm] A courtyard. Snow. Three old men pretending they weren’t watching me train.`,
      ],
      [
        "Are you hungry?",
        `[laughing] Is that a real question? I’ve been hungry since I was eleven.`,
      ],
      [
        "What’s the best world you’ve seen?",
        `[curious] One had a sea in the sky. Very pretty. No chairs, though.\n> Chairs matter.\n[warm] They do, you know. You notice after a while.`,
        has("ciri-met"),
      ],
      [
        "Would you stay?",
        `[calm] Ask me again when the satay runs out.`,
        has("case-ciri"),
      ],
      [
        "Are you all right?",
        `[calm] You ask that like you’d wait for the answer.\n> I would.\n[warm] ... Then, yes. Newly.`,
        at(2),
      ],
    ],
    do: [
      [
        "Race her to the lamp post",
        `~ burst
        [smug] I won.
        > I hadn’t started.
        [laughing] That’s how I win!`,
      ],
      [
        "Try to lift the sword",
        `~ land
        > ... It’s stuck to the ground.
        [laughing] It’s called WEIGHT, Sebas!`,
      ],
    ],
  },
  sebastian: {
    voice: 85,
    temper: "Gruff, watchful, gentler than he looks",
    moods: [
      [and(has("case-seb"), at(3)), "warm"],
      [has("case-seb"), "calm"],
      [has("seb-met"), "worried"],
      [null, "tired"],
    ],
    notes: [
      [
        has("w1"),
        "Rihhadatul Aimi Sebastian and Sebastian Castellanos, one table, two coffees. He stopped looking at the door. I was looking at it for him.",
      ],
      [
        at(3),
        "He slept. On a bench, in the open, for two hours. The nurse stood guard and told nobody but me.",
      ],
      [
        has("case-seb"),
        "He checks a room, then he checks the people in it, then he checks himself last. Same as me, really.",
      ],
      [
        has("seb-met"),
        "His hands shake when it’s quiet. When something goes wrong they’re perfectly still.",
      ],
      [null, "A detective with my name and a face like a long corridor."],
    ],
    hail: [
      ["Stay in the light, kid.", "Anything behind you? ... No. Okay."],
      [
        "Hey. All limbs. Good.",
        "You walk loud. That’s good. Means you’re not sneaking.",
      ],
      ["Sebas. Quiet night. I hate it less.", "There’s the other one."],
      [
        "Pull up a kerb, partner.",
        "Hey, kid. I counted the exits. Then I stopped at two.",
      ],
    ],
    bike: ["Watch your corners, kid!", "Nice and quiet. I don’t trust it."],
    chat: [
      [
        and(has("seb-met"), at(1)),
        `[curious] What do you do when a thing doesn’t add up?
        > Go back to the last place it did.
        [calm] Huh. My old partner said that. Different words. More swearing.`,
      ],
      [
        and(has("seb-met"), at(1)),
        `[tired] I keep waiting for the lights to go.
        > They might flicker. It’s the wiring.
        [calm] You say that, and I believe you. That’s new.
        ? I’ll tell you if it’s not the wiring. => [warm] Yeah. I think you would. @seb-wire
        ? How long since you slept? => [smug] What’s today? @seb-wire`,
      ],
      [
        has("case-seb"),
        `[calm] Kid, how come you like this stuff? The dark houses. The things in the hall.
        > Because in there I know what I’m afraid of. It has a shape. You can close the door on it.
        [surprised] ... That’s the best answer I’ve heard, and I’ve been interviewed by doctors.`,
      ],
      [
        and(has("case-seb"), at(2)),
        `[sad] I lost some years. Bottles, mostly. I thought if I was looking the other way it couldn’t find me.
        > Did it work?
        [calm] It’s got a key. It always had a key.
        ? You’re not looking away now. => [calm] No. Now I look right at it and say, "Not today." Some days I even mean it. @seb-day
        ? What helped? => [warm] Somebody needed breakfast. Every morning. You can’t fall apart before breakfast. @seb-day`,
      ],
      [
        and(has("case-seb"), at(2)),
        `[happy] Look at this. My girl’s drawing. That’s me. That’s the sun. That’s a second sun, "in case".
        > She thought of a backup.
        [laughing] Kid’s smarter than my whole department!`,
      ],
      [
        and(has("case-seb"), at(3)),
        `[shy] I fell asleep. On that bench. Out in the open.
        > I heard.
        [worried] Did I... was there anything?
        > You snored. The cat sat on you.
        [surprised] That’s it?
        > That’s it.
        [warm] ... Eleven years, Sebas. And a cat sat on me.`,
      ],
      [
        and(has("case-grave"), has("seb-met")),
        `[smug] Heard you put down something with a sword.
        > It folded up like paper.
        [curious] Good grip, wide feet, don’t chase it?
        > Mostly I panicked in the right direction.
        [laughing] That’s the whole academy course, kid.`,
      ],
      [
        and(has("case-fran"), has("seb-met")),
        `[worried] There’s a kid in a hospital in that machine of yours?
        > She’s all right. Her cat’s back.
        [calm] Good. ... Good. You leave that thing plugged in, you hear? In case she wants to call someone.`,
      ],
    ],
    asks: [
      [
        "Do you think you’re brave?",
        `[calm] I think I’m slow. By the time I get scared I’m already through the door.`,
      ],
      [
        "What’s with the lantern jaw?",
        `[smug] Genetics and doors.\n> Doors?\n[tired] Closing on it.`,
      ],
      [
        "What do you want most?",
        `[warm] A boring Sunday. Pancakes. Somebody asking me where the scissors are.`,
        has("case-seb"),
      ],
      [
        "Are we alike, you and me?",
        `[curious] Same name. Same bags under the eyes. We both check the lock.\n> And the difference?\n[warm] You ask how people are before you ask what happened. Keep that.`,
        at(2),
      ],
    ],
    do: [
      [
        "Check behind him, so he can rest",
        `~ dots
        > Clear.
        [calm] ... Say it again.
        > It’s clear, Sebastian.
        [warm] Yeah. Okay. Yeah.`,
      ],
      [
        "Split a biscuit",
        `~ bite
        [curious] This one a trick?
        > It’s oats.
        [happy] Damn good oats.`,
      ],
    ],
  },
  fran: {
    voice: 330,
    temper: "Polite, curious, braver than the building",
    moods: [
      [and(has("case-fran"), at(2)), "laughing"],
      [has("case-fran"), "happy"],
      [has("fran-met"), "curious"],
      [null, "worried"],
    ],
    notes: [
      [
        at(3),
        "She made me a badge. It says ASSISTANT. I’ve never been prouder of a job title.",
      ],
      [
        has("case-fran"),
        "She drew the ward again, with the door open. She says it’s not a wish, it’s a plan.",
      ],
      [
        has("fran-met"),
        "She counts tiles so the room has edges. I know that trick.",
      ],
      [
        null,
        "A girl in a yellow dress, sitting very straight, waiting for someone on time.",
      ],
    ],
    hail: [
      [
        "Good evening. Do you have an appointment?",
        "Mind the third tile. It’s shy.",
      ],
      ["Oh, it’s you. I hoped it would be.", "I kept your place in the queue."],
      [
        "Mister Midnight said four minutes. You took five.",
        "Come in! We’re being a boat.",
      ],
      ["My assistant! There’s so much to do!", "I saved you the good crayon."],
    ],
    chat: [
      [
        has("fran-met"),
        `[curious] May I ask you a question about grown-ups?
        > You can try.
        [curious] Why do they say "nothing" when you ask what’s wrong?
        ? Because the real answer is long. => [calm] I have time. I’ve got ever so much time. @fran-long
        ? Because they’re scared too. => [surprised] All of them? ... That explains a lot of the shouting. @fran-long`,
      ],
      [
        has("case-fran"),
        `[happy] We’re playing hospital. Mister Midnight is the patient. He says it’s undignified.
        > What’s wrong with him?
        [laughing] He has "too much opinion". I’ve prescribed a bow.`,
      ],
      [
        has("case-fran"),
        `[calm] When I’m scared I tell the room its name. "You are a room. You have four corners. You’re only a room."
        > Does it listen?
        [warm] Most rooms are quite reasonable, if you’re introduced.
        > I should have known that earlier tonight.
        [warm] You can borrow it. It works on corridors, too.`,
      ],
      [
        and(has("case-fran"), at(2)),
        `[excited] I’ve written a story! It’s about a man who counts things.
        > What happens to him?
        [happy] He counts everything in the whole world, and it comes out one too many. And he looks and looks. And do you know what the extra one is?
        > What?
        [warm] It’s him! He forgot to count himself!
        > ... That’s a very good story, Fran.
        [curious] It’s not made up, you know.`,
      ],
      [
        and(has("case-fran"), at(2)),
        `[curious] Is there a sea where you live?
        > At the end of the street.
        [excited] With beetles?
        > With crabs. They’re like beetles who’ve joined the army.
        [laughing] I’m going to tell Mister Midnight that! He’ll be FURIOUS he didn’t say it!`,
      ],
      [
        and(has("case-fran"), at(3)),
        `[happy] I made you something. Close your eyes.
        > Closed.
        [excited] It’s a badge. It says ASSISTANT. The second S is a snake because I ran out of room.
        > I’ll wear it on the inside. So I don’t lose it.
        + fran-badge
        [warm] That’s where I keep the good ones, too.`,
      ],
      [
        and(has("case-fran"), has("t1")),
        `[surprised] A lady sent me a bread. It’s a cat! Or a cloud. It’s a cat-cloud!
        > That’s from Theresa.
        [warm] Tell her thank you. Tell her Mister Midnight ate the tail and says it’s "a fair likeness".`,
      ],
    ],
    asks: [
      [
        "What do you want to be?",
        `[excited] A beetle doctor. Or a lighthouse.\n> A lighthouse keeper?\n[smug] No. The lighthouse.`,
      ],
      [
        "What do you do when it’s dark?",
        `[calm] I put a sentence in it. "Somewhere there’s a kitchen with the light on." Then the dark’s got something to look at.`,
        has("fran-met"),
      ],
      [
        "What’s Mister Midnight’s favourite food?",
        `[laughing] He says sardines! But he LOOKS at the custard!`,
        has("case-fran"),
      ],
      [
        "Are you happy, Fran?",
        `[curious] In bits. Today’s got a lot of bits.`,
        has("case-fran"),
      ],
    ],
    do: [
      [
        "Draw something with her",
        `~ paper
        [curious] What’s yours?
        > It’s a chair.
        [laughing] It’s a very SERIOUS chair!
        [happy] I’ll give it a friend.`,
      ],
      [
        "Bow to Mister Midnight",
        `~ hop
        [happy] He says, "Finally. Manners."`,
      ],
    ],
  },
  cahara: {
    voice: 135,
    temper: "Charming, light-fingered, nearly honest",
    moods: [
      [has("dun-free"), "excited"],
      [has("dun-met"), "smug"],
      [null, "tired"],
    ],
    notes: [
      [
        has("case-dungeon"),
        "He gave me my wallet back at the top of the stairs. I hadn’t noticed it was gone.",
      ],
      [
        has("dun-met"),
        "Jokes like a man who’s counted how many he’s got left.",
      ],
      [null, "Someone’s whistling in a cell. Badly."],
    ],
    hail: [
      ["Psst.", "Got a light? You ARE the light."],
      ["Still alive! I had money on it!", "Any luck? Any bread?"],
      ["My favourite burglar!", "Keep your voice down. And your spirits up."],
      [
        "Look at you. Still here. Me too.",
        "Friend. That’s a rare word down here.",
      ],
    ],
    chat: [
      [
        and(has("dun-met"), not("dun-free")),
        `[smug] Want to know a secret about warders?
        > Always.
        [calm] They’re scared too. He walks that square because if he stopped, he’d have to listen.
        > To what?
        [worried] You ever hear a place be hungry?`,
      ],
      [
        and(has("dun-met"), not("dun-free")),
        `[curious] What do you do, up there?
        > Accounting.
        [laughing] And you came down HERE to relax?
        > It’s been a long quarter.`,
      ],
      [
        and(has("dun-met"), not("dun-free")),
        `[sad] I took a job from a man with too many rings. "Easy silver." You’d think I’d learn.
        ? Why did you take it? => [shy] Because there’s going to be a baby. And babies eat, I’m told. @cah-baby
        ? What will you do after? => [calm] Something with a door that opens from the inside. @cah-baby`,
      ],
      [
        and(has("dun-free"), at(1)),
        `[warm] You know what I’m going to do first? Knock.
        > Knock?
        [happy] On my own front door. I’ve never knocked on one I was allowed to open.`,
      ],
    ],
    asks: [
      [
        "Are you a good person?",
        `[smug] I’m a good THIEF.\n> That’s not what I asked.\n[calm] ... Ask me when I’ve been home a year.`,
        has("dun-met"),
      ],
      [
        "What’s she like, Celeste?",
        `[warm] She can throw a boot round a corner.\n> You sound happy about it.\n[laughing] She only throws them at people she likes!`,
        has("dun-met"),
      ],
    ],
    do: [
      [
        "Flip a coin with him",
        `~ tap
        [smug] Heads.
        > It’s heads.
        [laughing] It’s always heads. It’s got two! ... Don’t tell the warder.`,
      ],
    ],
  },

  // -------------------------------------------------- past the last lamp post
  keeper: {
    voice: 205,
    temper: "Dry, patient, counting under her breath",
    moods: [
      [has("lt"), "warm"],
      [has("gt"), "happy"],
      [null, "tired"],
    ],
    notes: [
      [
        has("lt"),
        "She rings the bell herself now. I can see the five lights from my window if I lean out too far.",
      ],
      [
        has("gt"),
        "Eleven out of eleven. She pretends it’s about the goats.",
      ],
      [null, "Counts goats the way I count receipts. Gets to ten. Starts again."],
    ],
    hail: [
      ["Mind the goats.", "... seven, eight. Evening."],
      ["You again. Good. Stand there, you’re a landmark.", "Nobody’s missing. For now."],
      ["Sebas! Eleven! ELEVEN!", "Sit. Not there. That’s a goat."],
      ["She heard you coming. She rang.", "I saved you a gate to lean on."],
    ],
    chat: [
      [
        at(2),
        `[calm] My husband says, sell them and get a shop.
        > Do you want a shop?
        [laughing] What would I count in a shop?
        > Everything. All day.
        [curious] ... And would any of it look pleased to see me?
        > No.
        [smug] There you are, then.`,
      ],
    ],
    asks: [
      [
        "Do they all have names?",
        `[smug] One to Eleven. I’m not sentimental.\n> And the small brown one?\n[shy] ... Princess Six.`,
      ],
    ],
    do: [
      [
        "Help her count",
        `~ tap
        > One, two, three...
        [calm] That’s a stone.
        > Sorry. One, two...
        [laughing] That one’s ME, Bang!`,
      ],
    ],
  },
  stars: {
    voice: 240,
    temper: "Whispers with exclamation marks",
    moods: [
      [has("st"), "happy"],
      [at(1), "excited"],
      [null, "curious"],
    ],
    notes: [
      [
        has("st"),
        "She put the plough on the signpost, where a farmer would look. A boy already has.",
      ],
      [
        at(1),
        "Knows the name of everything that’s too far away to visit. Took a while to ask me mine.",
      ],
      [null, "Lies on a cold hill on purpose and calls it a good night."],
    ],
    hail: [
      ["Shh! Torch off!", "Mind Scorpius!"],
      ["Oh good, you. Look, quick, LOOK!", "Clear sky! Clear SKY!"],
      ["Sebas! I saved you Saturn!", "You’re late. So is the light. It’s fine."],
      ["I left the good blanket on your side.", "There you are. Third brightest."],
    ],
    chat: [
      [
        at(2),
        `[calm] I used to be an engineer. I made lifts go up and down.
        > And then?
        [curious] And then one night one got stuck, and there was a window, and I had forty minutes. I looked up for all forty.
        > Did they fix the lift?
        [laughing] I don’t KNOW! I took the stairs and I never went back!`,
      ],
    ],
    asks: [
      [
        "Can I see my house from here?",
        `[calm] Orange window, left of the smoke. You leave the lamp on.\n> It’s for the cat.\n[smug] It’s always for the cat.`,
      ],
    ],
    do: [
      [
        "Lie down and look up",
        `~ dots
        > It’s cold.
        [calm] Give it a minute.
        > ... Oh.
        [warm] There’s the minute.`,
      ],
    ],
  },
  rider: {
    voice: 78,
    temper: "Courteous, punctual, easily moved",
    moods: [
      [has("pk"), "happy"],
      [has("r6"), "warm"],
      [null, "sad"],
    ],
    notes: [
      [
        has("pk"),
        "He carries letters again. He knocks, he waits, and he tells people their gate is beautiful.",
      ],
      [
        has("r6"),
        "He sat in the snow and said the street names, in order, so as not to lose them. There’s a goat on his foot. He hasn’t moved for an hour so as not to wake it.",
      ],
      [null, "The postman. He was two steps off the path, and nobody knew."],
    ],
    hail: [
      ["Good evening. It IS evening?", "Careful, there’s a warm bit just there."],
      ["Ah. The window that is always on.", "Sebas. I know the name. I know the door, too."],
      ["I heard something. It was goats!", "Come, stand by the fence. It is a good fence."],
      ["My friend. I have a word for it now.", "Nothing’s late. I checked twice."],
    ],
    chat: [
      [
        at(2),
        `[calm] There is a blue door at the end of my round. She used to have the kettle on. Now there is a young man, and he has the kettle on.
        > Did you tell him about her?
        [sad] No. I say, “Good morning, here is your post.”
        > You could tell him.
        [warm] ... Then I will knock on the blue one last.`,
      ],
    ],
    asks: [
      [
        "Is it strange, being back?",
        `[curious] People ask how I am, and then they wait for the answer. I have had to think of one.`,
      ],
    ],
    do: [
      [
        "Shake his hand",
        `~ heart
        [surprised] ... Warm.
        > It’s just a hand.
        [warm] Yes. That’s what’s so good about it.`,
      ],
    ],
  },
};
