// The five who needed more room: Guts, Dr. Tenma, Fran, and the two from 302.
// What each of them keeps for the last morning is not used up in here.
const has = (...ids) => (k) => ids.every((id) => k.flags.has(id));
const but = (yes, no) => (k) => [yes].flat().every((id) => k.flags.has(id)) && !k.flags.has(no);
const part = (k) => Number(k.vars?.fri) || 0;
const calm = (yes, no) => (k) => but(yes, no)(k) && !part(k);
const still = (...ids) => (k) => has(...ids)(k) && !part(k);

export const longer = {
  // ------------------------------------------------------------------- Guts
  guts: {
    key: [
      [
        calm("gs-on", "gs-said"),
        `> The guard’s got a form.
        [tired] No.
        > It’s only three questions.
        [calm] ...
        > Name.
        [calm] Guts.
        > Is that the whole of it?
        [calm] It’s what was left.
        > Address.
        (He looked at the sea for a while.)
        [tired] There was a tent. It had some people in it.
        ? Are they all right? => [calm] They were, while I was in front of them.
        ? I’ll put “travelling”. => [calm] Put “late”.
        > And occupation.
        [calm] What did the old man put?
        fisher: [calm] Hm.
        [calm] Put that.
        + gs-said`,
      ],
      [
        calm("gs", "gl-on"),
        `[calm] You carry things on one leg.
        > Sorry?
        [calm] Soup. Parcels. That cat. All of you’s on the left. Somebody could knock you over with a hat.
        > Nobody’s going to knock me over. It’s Thursday.
        (He got up. It takes a while. There’s a lot of him, and he does it one piece at a time.)
        [calm] Feet.
        > What about them?
        [calm] You’ve got two.
        + gl-on
        [calm] There. There. And there. Stand on them till I say.`,
      ],
      [
        calm(["gl-1", "gl-2", "gl-3"], "gl"),
        `[calm] Again.
        > I’ve done all three.
        [calm] I’ve done it every morning since I was small. The sword was bigger than me then, too.
        > Who taught you?
        [tired] Somebody who wasn’t kind about it.
        ? You’re kind about it. => [surprised] ... No, I’m not.
        ? Did it get easier? => [calm] No. I got bigger.
        [calm] People think it’s the swinging. The swinging’s nothing. It’s only what you do so that you can go on standing there.
        > Standing in front of whom?
        [tired] ...
        + gl
        [calm] You’d be hard to knock over now. Not very hard.`,
      ],
      [
        calm("gm-on", "gm-ask"),
        `> Nenek wants your hem.
        [surprised] My what.
        > She says you can stay inside it.
        [tired] ... The last one who sewed this had small hands. She swore at it the whole time.
        ? Somebody from the tent? => [calm] Yeah.
        ? You don’t have to. => [calm] I know. That’s why I’m thinking about it.
        + gm-ask
        (He moved the sword to the other side. I think that was a yes.)`,
      ],
      [
        calm(["gm-ask", "gm-near"], "gm"),
        `nenek: [calm] Sit. No. Turn. Don’t breathe like that, child, I’ll sew you to yourself.
        (It took forty minutes. He sat like a wall with a bird on it.)
        nenek: [curious] And who are you walking home to?
        [tired] There’s somebody who doesn’t know me. Some days.
        nenek: [calm] And you go anyway.
        [calm] I walk in front. So she sees the back. She knows the back.
        (Nenek didn’t say anything for eleven stitches. That’s a long time for Nenek.)
        nenek: [warm] Then we’d better have the back looking decent.
        ~ knock
        (She bit the thread.)
        + gm
        [calm] ... It doesn’t let the wind in.
        > No.
        [calm] What’s she want for it?
        nenek: [smug] The needle back.`,
        true,
      ],
    ],
    chat: [
      [still("gm"), `[calm] A dog looked at me. By the wall.
        > And?
        [calm] It was only a dog.
        (He said it like somebody reading out a very good result.)`],
      [still("gu", "kn"), `[calm] You didn’t come out. A whole night.
        > No.
        [calm] I thought about knocking.
        > You should have.
        [calm] I’d have gone through it.`],
      [still("gl", "r6"), `[calm] The girl’s gone. The fast one.
        > Yes.
        [calm] You’re standing on both feet.
        > ... I hadn’t noticed.
        [warm] That’s how you can tell.`],
    ],
    rest: [
      [but("gl-on", "gl"), "[calm] Feet."],
      [but("gs-on", "gs-said"), "[tired] I can hear him sharpening the pencil."],
    ],
  },
  guard: {
    key: [
      [
        calm("guts-fed", "gs-on"),
        `[worried] Sebas. There’s a blade in my district that doesn’t fit on the form.
        > Which part of it doesn’t fit?
        [worried] The part after the handle.
        (He showed me. He’d drawn it. It went off the edge of the paper and on along the desk.)
        [shy] I need a name, an address and an occupation. I went over there to ask. He looked at me.
        > What did you do?
        [shy] I said, “Carry on.”
        ? I’ll ask him. => [happy] Would you? In a friendly voice? I’ve only got the one voice.
        ? What if you leave it empty? => [sad] Then he was never here. I don’t like writing that about anybody.
        + gs-on`,
      ],
      [
        calm("gs-said", "gs"),
        `> Guts. Late. “Hm.”
        [surprised] ... Say that again, slowly, I’m writing it down.
        [happy] That’s the best form I’ve ever had!
        > Is it?
        [calm] It’s got a person in it. Most of mine have only got a number.
        ~ stamp
        (He stamped it. VISITOR. He looked at it for a bit, crossed it out, and wrote GUEST.)
        + gs
        [shy] There’s no box for that. I’ve made one.`,
      ],
      [
        calm("tp-on", "tp-2"),
        `[shy] Is that doctor with you? No? Good.
        > You’re hiding from him?
        [shy] It’s only that he told me looking at the dark all night is hard on the eyes. He gave me drops. Nobody’s ever been worried about my EYES. They’re my whole job.
        [happy] So I’ve drawn him. He’s got very long hair in it. I couldn’t do hands, so he’s holding a bag. You give it to him.
        ~ paper
        + tp-2`,
      ],
    ],
  },
  nenek: {
    key: [
      [
        calm("gl", "gm-on"),
        `[angry] That big boy’s cloak is wet at the bottom and torn at the top. I can HEAR it from here.
        > He won’t take it off, Nek.
        [calm] Of course he won’t. It’s the only thing that’s ever been behind him.
        [warm] You tell him I don’t want the cloak. I want the hem. He can stay in it.
        ? He’s a bit frightening, Nek. => [laughing] I raised five of them in two rooms, nak. That one says “hm” and sits where he’s told.
        ? He might not say thank you. => [calm] They never do. They come back with the bowl washed.
        + gm-on`,
      ],
      [
        calm("fp-on", "fp-cloth"),
        `> I need a cloth, Nek. With a line round the edge. It’s for a tea party.
        [happy] A line round the edge! That’s a HEM, nak. Whoever it is, she knows what she’s talking about.
        > Her name’s Fran. She’s about ten.
        [calm] ... This was for somebody small. He’s got a beard now, and he lives in Medan.
        [warm] Take it. A cloth like this wants crumbs on it.
        + fp-cloth`,
      ],
    ],
  },
  // -------------------------------------------------------------- Dr. Tenma
  tenma: {
    key: [
      [
        calm(["tenma-met", "case-name"], "tk-on"),
        `[worried] May I ask you about the young man with the parcels?
        > The courier?
        [calm] He lands on the outside of his left foot. He’s gone past me forty times, and he’s done it forty times. Somebody ought to have a look at it.
        > You could ask him to stop.
        [sad] I did. He said “can’t stop”, and he was past the archive before he’d got to “stop”.
        ? I’ll get him to sit down. => [warm] Four minutes would be plenty.
        ? You could run after him. => [shy] I’ve run after people. It isn’t how you help them. It’s only how you find out where they went.
        + tk-on`,
      ],
      [
        calm("tk-sat", "tk"),
        `[warm] He went past me just now. Walking.
        > Is that good?
        [warm] It’s the best thing I’ve seen all night.
        > He wanted to thank you. You’d gone.
        [shy] Had I? ... There was a lady with a cough.
        ? You do that a lot. => [calm] There’s generally somebody with a cough.
        ? I’ll tell him you said so. => [surprised] Oh, there’s no need. He’ll have forgotten my name by the weekend. That’s how it ought to be.
        + tk`,
      ],
      [
        calm(["tp-1", "tp-2", "tp-3", "tp-caught"], "tp"),
        `> These are for you.
        [worried] What’s happened? Who’s hurt?
        > Nobody. It’s ginger, a drawing, and a card with a footnote.
        [surprised] ...
        (He stood there with his arms full. He looked like a man who’s been handed somebody’s baby.)
        [sad] I don’t think I can take them.
        > Why not?
        [calm] I helped somebody, once. A boy. It was the right thing to do, and other people have been paying for it ever since. So I’m looking for him. I don’t think I get to have ginger until I’ve finished.
        ? That isn’t how ginger works. => [surprised] ... No. I don’t suppose it is.
        ? Nobody ever finishes. => [sad] You say that as if you’d checked.
        [shy] Would you keep them for me? I have to travel light.
        > Until when?
        [calm] Until I know what to do with my hands.
        (He looked at my pocket. He didn’t look for long.)
        + tp
        [warm] We’re each keeping something, then. That’s all right. At least we know where it is.`,
      ],
      [
        calm(["tn", "tp", "r5"], "tz"),
        `[calm] May I say something, as a doctor?
        > Is it the arm?
        [calm] It’s the other hand.
        > ...
        [calm] It’s carried ginger, and satay, and half the errands on this street. I’ve watched it, and I’m sorry, it’s a habit. It’s the steadiest hand on this street. It only shakes in one place.
        ? It’s cold by the sea. => [warm] Yes. You said that last time.
        ? It’s only a letter. => [calm] I’ve known people more frightened of smaller envelopes.
        [calm] People think a hand’s brave or it isn’t. It’s neither. It’s only asking you what it’s holding.
        > And if you don’t know?
        [shy] Then you’re in good company. I’ve got a ticket here for a train that left nine years ago.
        ~ paper
        (He took it out, and looked at it, and put it back. It’s the same thing I do. It’s exactly the same thing I do.)
        + tz`,
      ],
    ],
    chat: [
      [still("fg"), `[warm] She got as far as the step, I heard.
        > She says you’d have been too tall for it.
        [laughing] She’s probably right. ... Did she look back?
        > No.
        [warm] No. They don’t, when it’s time.`],
    ],
    rest: [
      [but("tk-on", "tk-sat"), "[calm] The left one. He’ll tell you it’s fine. It’s a very cheerful sort of limp."],
    ],
  },
  courier: {
    key: [
      [
        calm("tk-run", "tk-ask"),
        `> So. Your knee.
        [scared] My knee’s FINE! It’s only LOUD!
        > He wants four minutes.
        [scared] Four! That’s ALL of them!
        ? I’ll hold the parcel. => [surprised] You’d hold it? The whole time? It doesn’t like being put down.
        ? And if the knee stops first? => [shy] ... Then everything’s late.
        [scared] Four. I’m COUNTING. Where do I even... how do you SIT?
        + tk-ask`,
      ],
      [
        calm(["tk-ask", "tk-kerb"], "tk-sat"),
        `(I’ve never seen the top of his head before.)
        tenma: [calm] Thank you. Does this hurt?
        [happy] No!
        tenma: [calm] This?
        [happy] No!
        tenma: [calm] And this?
        [sad] ...
        tenma: [calm] When did you start running on it?
        [sad] When a letter came back.
        (Nobody said anything. A leaf went past, quite slowly.)
        tenma: [calm] It’s only strained. It wants two evenings of you sitting down. That’s all it’s been asking for.
        [surprised] It’s been ASKING?
        tenma: [warm] Rather loudly.
        (He bound it up. Three minutes and fifty seconds. He’d been counting as well.)
        + tk-sat
        [happy] Listen! Listen to it! It’s QUIET! ... Where’d he go?`,
        true,
      ],
    ],
  },
  nurse: {
    key: [
      [
        calm("tk", "tp-on"),
        `[curious] Sebas. That doctor with the soft voice. Is he still about?
        > I think so. He never says.
        [warm] He did my last two hours. I sat down for one minute, and when I woke up the whole corridor had been done, and there was a blanket on me.
        [shy] I made him this. It’s only ginger. I’ve tried twice, and he sees me coming and he remembers a patient.
        ? I’ll take it to him. => [warm] Don’t let him be polite at you.
        ? He does that to everybody. => [tired] I know. So do I. It’s horrible from this side.
        + tp-on
        + tp-1
        [curious] Ask the guard as well. And that boy with the thesis. We were all in the same queue, and there was nobody at the end of it.`,
      ],
    ],
  },
  student: {
    key: [
      [
        calm("tp-on", "tp-3"),
        `[shy] Do you know that doctor? He read my method section. All of it. Standing UP.
        > What did he say?
        [happy] He said it was “careful”. Nobody’s ever said that. My supervisor says it’s “long”.
        [shy] I wrote him a card. It’s got a footnote. The footnote’s the part that says thank you.
        ~ paper
        + tp-3`,
      ],
    ],
  },
  // ------------------------------------------------------------------- Fran
  fran: {
    key: [
      [
        calm("ft", "fp-on"),
        `[happy] You’ve been promoted!
        > From what?
        [calm] You were my assistant. Now you’re a Guest. It’s much more work.
        > What does a Guest do?
        [happy] He comes to tea! It’ll be water. But it needs three things, or it KNOWS it’s water. A cup that isn’t plastic. A cloth with a line round the edge. And something sweet that nobody’s counted.
        ? Nobody’s counted? => [calm] They count them here. One in the morning, two at night. I’d like some that are just some.
        ? I know three people who’d help. => [surprised] Three? All at ONCE?
        + fp-on`,
      ],
      [
        calm(["fp-cup", "fp-cloth", "fp-sweet"], "fp"),
        `(She’d laid four places on the floor. Her, me, Mister Midnight, and one with nobody in it.)
        > Who’s that one for?
        [calm] Whoever’s late. There’s always somebody.
        ~ cup
        [happy] Mmm! What does yours taste of?
        ?x Water. => [calm] That’s only the outside of it. Shut your eyes and have another go.
        ?x Tea. => [curious] That’s what it’s CALLED. I asked what it tastes OF.
        ? Rain, and somebody’s kitchen. => [excited] You’re GOOD at this!
        [curious] And right at the bottom? There’s always something at the bottom.
        ?x Nothing. I’ve finished it. => [calm] You’ve finished the top. Tip it up.
        ? A biscuit somebody dropped in. => [laughing] That was ME!
        ? A Friday. => [surprised] ... Oh. I’ve never had one of those. Is it nice?
        [curious] Mister Midnight would like to know what you do all day.
        > I look at what other people have done, and I check that it’s right.
        [curious] And who checks YOU?
        > ...
        ~ purr
        [calm] He says you don’t have to answer. He says it’s only tea.
        (I had some sugar. I don’t know how much. Nobody knows.)
        + fp
        [warm] Come again. I’ll keep you a place. I’ll keep you the late one, in case you’re late.`,
      ],
      [
        calm("fr", "fg-on"),
        `[worried] Sebas. Today I’m going as far as the door.
        > Out?
        [scared] Not OUT. As far AS.
        > Do you want me to come with you?
        [calm] I want you to stand on the other side of it. Then it isn’t outside. It’s only where you are.
        ? I’ll hold it open. => [calm] With your foot. Doors forget.
        ? We can do it another day. => [calm] I know. That’s why I can do it today.
        + fg-on`,
      ],
    ],
    chat: [
      [still("fp"), `[calm] The late one came. For tea.
        > Who was it?
        [happy] I don’t know! But the water was gone in the morning!
        (I looked at the cat. The cat looked at the wall.)`],
      [still("fg"), `[happy] I’ve crossed off “steps”. It was on the list of things that are probably real.
        > What’s next on it?
        [curious] “Weather”.`],
    ],
    rest: [
      [but("fp-on", "fp"), "A cup, a cloth and some sweetness. I’ve already sent the invitations. There’s one. It’s you."],
      [but("fg-on", "fg"), "You stand there, and I’ll stand here, and then we’ll see. Hold it with your foot."],
    ],
  },
  barista: {
    key: [
      [
        calm("fp-on", "fp-cup"),
        `> I need a cup for a tea party. It’s for water.
        [calm] Whose party?
        > A girl called Fran. And a cat.
        [calm] How old?
        > The girl? About ten.
        [warm] ... Then not a brown one.
        (He went through the whole shelf. He came back with a small one with a blue rim, and he’d washed it, and it had been clean.)
        [calm] There’s a chip in it. Tell her that’s where you hold it.
        + fp-cup`,
      ],
    ],
  },
  // --------------------------------------------------------- the two from 302
  ashley: {
    key: [
      [
        // Unless they've been out already, on the evening the letter was read.
        (k) => calm("case-flat", "fd-on")(k) && !k.flags.has("sp3"),
        `[scared] It’s very BIG out here, Sebby. Who left it on?
        andrew: [tired] She means the sky.
        [angry] I’m only holding his sleeve because it’s LOOSE.
        andrew: [tired] It’s loose because you’re holding it.
        > Have you two eaten? Since the noodles?
        andrew: [shy] ... We’ve talked about it.
        [curious] What’s that smell? The one that’s like being hugged by a fire?
        > That’s the satay stall. It’s just down there.
        [scared] How far’s “just”?
        ? I’ll walk next to you. => [shy] On that side. No. THAT side. There. That’s better than nothing.
        ? You can come back whenever you like. => andrew: [calm] That’s sort of the point of a door, Ash.
        + fd-on`,
      ],
      [
        calm("fd-here", "fd"),
        `cook: [excited] NEW FACES! TWO of them! Sit! Stand! I don’t mind! EAT!
        [scared] Why’s he shouting?
        > That’s his quiet voice.
        andrew: [worried] Do we... is there a form?
        cook: [surprised] A FORM? It’s a STICK!
        ~ bite
        [surprised] ... It’s warm. All the way to the middle.
        ~ bite
        (They had eleven. They got to the last one, and they both stopped.)
        andrew: [calm] You have it.
        [calm] No, you have it.
        andrew: [calm] I’m not hungry.
        [angry] Don’t you DARE! You said that for a WEEK!
        (The cook forgot to turn a stick. I’ve never seen that happen.)
        andrew: [sad] ... I was a bit hungry.
        [sad] I KNOW. I’ve got EARS, Andy. Your stomach’s right next to them.
        ? Split it. => (He bit it in half, and gave her the bigger half, and thought she hadn’t seen.)
        ? Ten more, please. => cook: [excited] I have been WAITING for somebody to say that!
        [shy] Sebby. Don’t say anything. Look how he’s standing.
        > How’s he standing?
        [warm] He’s got his back to the street. He’s never had his back to ANYTHING.
        + fd
        [smug] Don’t tell him. He’ll turn round.`,
        true,
      ],
      [
        calm("fm", "wa-on"),
        `[scared] He’s at WORK, Sebby. He went IN there. With a sandwich.
        > That’s good, isn’t it?
        [angry] He said he’d be back at six!
        > ... It’s always 2:14, Ashley.
        [scared] I KNOW! So when’s SIX?
        (I didn’t have an answer. I’ve been going round that question for eleven nights, and I’d never once heard it said out loud.)
        ? I’ll wait with you. => [shy] I didn’t ASK. ... You can have his step. Only till he wants it.
        ? It’s one street away. => [angry] I KNOW how far it is! I’ve COUNTED it!
        + wa-on`,
      ],
    ],
    chat: [
      [still("fd"), `[smug] I let go of his sleeve today. On purpose. For a whole lamp post.
        > How was it?
        [calm] Long.`],
      [still("wa"), `[smug] I don’t count any more. I just listen for his shoes.
        > What do they sound like?
        [warm] Like somebody pretending he isn’t hurrying.`],
    ],
    rest: [[but("wa-on", "wa"), "Shh. I’m on two thousand and something. Sit down, you’re making it uneven."]],
  },
  andrew: {
    chat: [
      [still("fd"), `[calm] I slept with the door open last night.
        > And?
        [surprised] It’s draughty. That’s all it is. A door. It lets in a draught.`],
      [still("wa"), `[calm] She counted the whole shift. Did she tell you?
        > I was there.
        [tired] I heard her, you know. From the bottom of the road. I stood there till she got to a good number.`],
    ],
  },
  cook: {
    key: [
      [
        calm("fp-on", "fp-sweet"),
        `> I need something sweet that nobody’s counted.
        [curious] Who’s asking?
        > A little girl. Where she lives, somebody counts them.
        [angry] ... COUNTS them?
        ~ paper
        [excited] Hold out your hands! Palm sugar! DON’T LOOK! I’m not looking either! NOBODY LOOK!
        + fp-sweet
        [warm] And if anybody asks how many, Bang, you say “some”.`,
      ],
    ],
  },
};

// ------------------------------------------------------------- the missions
const f = (id) => (p) => p.flags.has(id);
const either = (...ids) => (p) => ids.some((id) => p.flags.has(id));
const ask = (text, npc, flag, scene, late) => ({ text, at: { npc, ...(scene && { scene }) }, done: late ? either(flag, late) : f(flag) });
const some = (ids) => (p) => [ids.filter((id) => p.flags.has(id)).length, ids.length];
const all = (ids, late) => (p) => ids.every((id) => p.flags.has(id)) || Boolean(late && p.flags.has(late));
const people = (list) => (p) => {
  const next = list.find(([id]) => !p.flags.has(id));
  return next && { npc: next[1], scene: next[2] };
};
const MARKS = ["gl-1", "gl-2", "gl-3"];
const TEA = [["fp-cup", "barista", "warung"], ["fp-cloth", "nenek", "street"], ["fp-sweet", "cook", "street"]];
const THANKS = [["tp-1", "nurse", "street"], ["tp-2", "guard", "street"], ["tp-3", "student", "warung"]];
export const FEET = [[134, 392], [158, 404], [142, 380]];
const doctor = (p) => ({ npc: "tenma", scene: p.flags.has("case-name") ? "street" : "archive" });

export const guestQuests = [
  {
    id: "gf", title: "Ten for nobody", from: "The man with the big sword", open: f("guts-met"),
    brief: "He’s waiting for morning. He says it like somebody who’s only heard of it. He hasn’t eaten.",
    steps: [
      ask("Get ten sticks off the grill", "cook", "guts-sate", "street"),
      ask("Take them to the man in the field", "guts", "guts-fed", "grave"),
    ],
  },
  {
    id: "gs", title: "It doesn’t fit on the form", from: "The night guard", needs: "gf",
    brief: "Name, address, occupation. The guard would like to ask. The guard would like me to ask.",
    steps: [
      ask("Talk to the guard", "guard", "gs-on", "street", "gu"),
      ask("Ask the man by the sea three questions", "guts", "gs-said", "street", "gu"),
      ask("Take the answers to the guard", "guard", "gs", "street", "gu"),
    ],
  },
  {
    id: "gl", title: "Feet", from: "Guts", needs: "gs",
    brief: "Apparently I’ve got two.",
    steps: [
      ask("Talk to Guts by the sea", "guts", "gl-on", "street", "gu"),
      {
        text: "Stand where he pointed, until he says",
        at: (p) => { const i = MARKS.findIndex((id) => !p.flags.has(id)); return i < 0 ? null : { scene: "street", x: FEET[i][0], y: FEET[i][1] }; },
        count: some(MARKS), done: all(MARKS, "gu"),
      },
      ask("Ask him if that was right", "guts", "gl", "street", "gu"),
    ],
  },
  {
    id: "gm", title: "The hem", from: "Nenek", needs: "gl",
    brief: "She can hear that cloak from her bench. She doesn’t want it off him. She wants it dry.",
    steps: [
      ask("Talk to Nenek", "nenek", "gm-on", "street", "gu"),
      ask("Tell Guts what she wants", "guts", "gm", "street", "gu"),
    ],
  },
  {
    id: "gu", title: "Until morning", from: "Guts", needs: "gm",
    brief: "He’s never seen a night finish. I think he’d like to close his eyes for one.",
    steps: [ask("Sit with him by the sea", "guts", "gu", "street")],
  },
  {
    id: "tk", title: "A cheerful sort of limp", from: "The doctor", open: (p) => p.flags.has("tenma-met") && p.flags.has("case-name"),
    brief: "There’s a knee going past at speed, and only one person has noticed it.",
    steps: [
      { text: "Talk to the doctor", at: doctor, done: f("tk-on") },
      { text: "Keep up with the courier until he can hear you", at: { npc: "courier", scene: "street" }, done: (p) => ["tk-run", "tk-ask", "tk-sat"].some((id) => p.flags.has(id)) },
      ask("Get the courier to sit down for four minutes", "courier", "tk-sat", "street"),
      { text: "Tell the doctor how it went", at: doctor, done: f("tk") },
    ],
  },
  {
    id: "tn", title: "A steady light", from: "The doctor", needs: "tk",
    open: f("case-name"),
    brief: "Polite, tired, and always about to catch a train.",
    steps: [ask("Find the doctor before he leaves", "tenma", "tn", "street")],
  },
  {
    id: "tp", title: "Ginger", from: "The nurse", needs: "tk",
    brief: "Three people have been trying to thank the same man. He remembers a patient every time.",
    steps: [
      ask("Talk to the nurse", "nurse", "tp-on", "street"),
      { text: "Collect what they’ve got for him", at: people(THANKS), count: some(THANKS.map(([id]) => id)), done: all(THANKS.map(([id]) => id)) },
      { text: "Be wherever the doctor is trying to go", at: doctor, done: (p) => p.flags.has("tp-caught") || p.flags.has("tp") },
      { text: "Give it to the doctor", at: doctor, done: f("tp") },
    ],
  },
  {
    id: "tz", title: "The other hand", from: "The doctor", needs: "tp",
    open: (p) => p.flags.has("tn") && p.flags.has("r5"),
    brief: "He’d like to say something. As a doctor. He’s been putting it off, very politely.",
    steps: [ask("Hear the doctor out", "tenma", "tz", "street")],
  },
  {
    id: "fp", title: "It’ll be water", from: "Fran", needs: "ft",
    brief: "I’ve been promoted to Guest. There’s a dress code, and it’s mostly sugar.",
    steps: [
      ask("Talk to Fran", "fran", "fp-on", "ward"),
      { text: "Get a cup, a cloth, and some sweetness", at: people(TEA), count: some(TEA.map(([id]) => id)), done: all(TEA.map(([id]) => id)) },
      ask("Go to tea", "fran", "fp", "ward"),
    ],
  },
  {
    id: "fg", title: "As far as", from: "Fran", needs: "fr",
    brief: "Not out. As far as. It’s a completely different thing.",
    steps: [
      ask("Talk to Fran", "fran", "fg-on", "ward"),
      { text: "Hold the door open for her", at: { scene: "ward", x: 260, y: 290 }, done: f("fg") },
    ],
  },
  {
    id: "fd", title: "Day one", from: "Ashley and Andrew", needs: "flat",
    brief: "The tape’s off. They’ve got as far as the kerb.",
    steps: [
      ask("Talk to Ashley", "ashley", "fd-on", "street", "sp3"),
      ask("Go with them to the satay stall", "ashley", "fd", "street", "sp3"),
    ],
  },
  {
    id: "wa", title: "Six o’clock", from: "Ashley", needs: "fm",
    brief: "He said he’d be back at six. Nobody’s told her when that is.",
    steps: [
      ask("Talk to Ashley", "ashley", "wa-on", "street"),
      { text: "Sit on the steps with her", at: { scene: "street", x: 1420, y: 236 }, done: f("wa") },
    ],
  },
].map((q) => ({ ...q, chain: true }));
