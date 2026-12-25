// What people say in the longer missions (see roads.js), in the same small
// language as talk.js. All of it is fiction and all of it is written for this
// game; the guests stay in character but nothing is quoted from their games.
const has =
  (...ids) =>
  (k) =>
    ids.every((id) => k.flags.has(id));
const but = (yes, no) => (k) =>
  [yes].flat().every((id) => k.flags.has(id)) && !k.flags.has(no);
const several = (n) => (k) => k.done.size >= n;
const and =
  (...fs) =>
  (k) =>
    fs.every((f) => f(k));
const no = (id) => (k) => !k.flags.has(id);
const tears = (n, id) => (k) =>
  Array.from({ length: n }, (_, i) => `${id}-${i}`).every((f) =>
    k.flags.has(f),
  );

export const tales = {
  // ------------------------------------------------------------------- Ciri
  ciri: {
    key: [
      [
        but("case-ciri", "r1-on"),
        `[curious] You’re walking over here like a man with a question.
        > Have you eaten?
        [surprised] ... You asked me that before.
        > And you said no. That was hours ago. So I’m asking again.
        [calm] I usually eat standing. With my back to something.
        ? There’s a table. You can still have the wall side. => [laughing] You’ve thought about this! You’ve thought about my BACK!
        ? I’ll watch the road, you watch the food. => [warm] That’s a better offer than most kings make.
        [shy] Is this... do I bring something? People bring something.
        > You bring yourself. I’ll bring satay.
        + r1-on
        [happy] Then I’ll go and sit. At a table. Like somebody who lives here.`,
      ],
      [
        but("r1-sit", "r1"),
        `[shy] I didn’t start. Is that right? I nearly started.
        > You could have started.
        ~ bite
        [surprised] Oh. OH. What IS that?
        > Sate Matang. Beef, a lot of turmeric, and the broth goes next to it, not on it.
        ~ bite
        [excited] I’ve eaten in a palace, Sebas. They had swans. This is BETTER THAN SWANS.
        > You ate a swan?
        [laughing] The swan was mostly decoration. So was I.
        > What are you doing with your left hand?
        [surprised] What? Nothing.
        > It’s on the sword.
        [calm] ... It’s always on the sword. I don’t even know when it goes there.
        ? Leave it. You eat fine with one. => [warm] ... You’re not going to tell me I’m safe?
        ? Want me to hold something else for you? => [laughing] You could hold my cup. It’s less sharp.
        > People say “you’re safe” like it’s a switch. I just thought you’d want both hands for the broth.
        [calm] When I was small, everyone who fed me was about to move me. Eat up, we ride at dawn. I got fast at eating.
        [sad] I still do it. Look. I’ve finished. I don’t remember the last two.
        > Then have mine. Slowly. There’s no dawn in this one.
        ~ bite
        [warm] ... It’s sweet. Under the smoke, there’s something sweet. I missed that the first time.
        ? What else did you miss, going fast? => [sad] Birthdays. Names of horses. A boy who made me a whistle.
        ? That’s the palm sugar. => [laughing] Palm. Sugar. I’m writing that down somewhere. On my arm, if I have to.
        [curious] Your turn. What do you eat fast?
        > Everything. I eat over the keyboard. I once found rice in a spreadsheet.
        [laughing] So this is your first table as well!
        > First one this week.
        [warm] Then we’re both bad at it. Good. I hate being the only one learning.
        ~ heart
        + r1
        [calm] Sebas. Look. Both hands. ... Don’t say anything, or it’ll go back.`,
      ],
      [
        but(["r1", "sa"], "r2-on"),
        `[calm] I’ve been putting off a thing, and the satay made me honest.
        > Go on.
        There’s a forest past your last lamp. I felt it when I landed. The air’s thin there. If I could stand in the right spot, I could open a proper door. Not a tear. A door.
        > Then you could go home.
        [curious] Home’s a big word. I could go BACK. And come here again, and go back. Like people with keys.
        ? I’d like that better than goodbye. => [warm] So would I. I’m terrible at goodbye. I usually just explode.
        ? Do you know the way? => [laughing] I know there’s a way. I’ve never known THE way. I jump first.
        > Nobody here goes past the last lamp. There used to be a map, though. My street is very old and very nosy.
        [happy] A map! I’ve been chased by people WITH maps. I’ve never had one on my side!
        + r2-on
        [calm] Ask whoever keeps things. Your archive person. The coffee man. That fisherman who says “hm”. Somebody’s using it to level a table.`,
      ],
      [
        but("has-map", "r2"),
        `~ paper
        [excited] Is that it? Is that really it? Look at it! It’s got a COW on it!
        > I think that’s a stain.
        [smug] It’s a cow, Sebas.
        > Town here. A crossroad here. North, the forest. That’s where you need to be.
        [calm] And this ring? Someone’s held a cup down on the north-east corner of the world.
        > We’re a coffee town.
        [curious] I’ve seen maps made to find me. Lines and dates and little crosses. This one’s just... for getting to the mill.
        ? Take it. It’s yours now. => [warm] No. You keep it. Then I’ve got to come with you. That’s how maps should work.
        ? I’m coming with you, by the way. => [surprised] Into a dark forest? In THOSE shoes?
        > It’s one road. I’ve audited longer.
        + r2
        [happy] Past the last lamp, then. Together. I’ll walk behind you. I’m practising.`,
      ],
      [
        (k) => k.flags.has("r3-sign") && !k.flags.has("r3"),
        `[calm] That was no prank. Every arm turned by exactly the same amount. That’s patience.
        > Who’d do that to a signpost?
        [worried] Somebody who wants travellers to walk in circles until they’re tired. You catch more that way.
        > You’ve seen it before.
        [calm] There’s a rider. Old iron, frost on it, antlers. He goes in front of something bigger, and he makes sure everyone’s lost by the time it arrives.
        ? Is he after you? => [sad] They’re always after me. I’d so hoped your road was too small to be interesting.
        ? We could go back. => [calm] We could. And he’d follow the lamps to the satay stall.
        > Then he doesn’t get to the satay stall.
        [surprised] ... You’re shaking.
        > I’m shaking and I’m walking. I can do two things.
        ~ heart
        + r3
        [warm] Stay on the path. If you hear hooves, get behind a tree. If I tell you to run, you RUN, Sebas. Say it.
        > If you tell me to run, I’ll argue first.
        [laughing] ... Gods. You’re exactly like the others.`,
      ],
      [
        but("r3", "r4-met"),
        `[scared] Sebas. Behind me. Now.
        rider: [calm] LITTLE DOOR.
        > He’s got antlers. That’s... a lot of antlers.
        rider: [calm] YOU HAVE STOPPED IN ONE PLACE. THAT IS NOT LIKE YOU. THE COLD HAS BEEN ASKING.
        [angry] The cold can keep asking.
        rider: [curious] AND THIS ONE. HE HAS A STICK.
        > It’s a good stick.
        rider: [calm] STEP ASIDE, WARM ONE. NOBODY IS HERE FOR YOU.
        ? I know. That’s why I’m staying. => [surprised] Sebas...
        ? Then you won’t mind if I stand here. => [warm] ... Idiot. Lovely idiot.
        + r4-met
        [angry] He charges in a straight line. See the pale dots on the ground? Don’t BE there. Ready?`,
      ],
      [
        but("r4-down", "r4"),
        `[tired] Don’t. Don’t lift me. Ribs.
        > What happened? You hit him six times. I counted.
        [angry] Silver. I brought the SILVER one.
        > Is that bad?
        [tired] Silver’s for monsters. It goes through a ghoul like butter. But that’s a man in there, Sebas. Under all that frost there’s iron, and under the iron there’s a man. For men you need plain iron. And mine’s hanging on a wall a world away.
        > You packed the wrong sword.
        [laughing] Ow. Don’t. Yes. I packed the wrong sword.
        [scared] I’ve thrown him, but he’ll be back before long, and he follows whoever’s bleeding. So you’re going. Now.
        ? I’m not leaving you here. => [angry] You are! You’re the only one of us who knows where anything IS!
        ? Tell me what you need. => [calm] ... Thank you. Nobody ever skips the arguing.
        [calm] There’s an old camp up the path, north-east. I can crawl that far. I need four things. Yarrow, for the blood. It grows by crossroads. Birch resin, to close it. Honey, so it stays clean. And something yellow and bitter for the swelling.
        > Turmeric. I know a man.
        [warm] Of course you know a man. And iron. Any iron with an edge. Ask someone who works with their hands.
        ? I’ll be quick. => [warm] Be careful. Quick’s how I got here.
        ? Don’t you dare jump away. => [sad] I couldn’t if I wanted to. ... I don’t want to.
        + r4
        [angry] GO, Sebas. First. For once in my life let somebody get out before me.`,
      ],
      [
        and(
          has("r5-yarrow", "r5-resin", "r5-honey", "r5-kunyit", "r5-iron"),
          no("r5"),
        ),
        `[surprised] ... You came back.
        > I said I would.
        [tired] People do say that. Then they come back with an army, or they don’t come back.
        > I came back with a jar. Hold still.
        ~ water
        [surprised] Ow! That’s turmeric? It’s on my SHIRT!
        > It’s on everybody’s shirt. That’s how you know somebody loves you.
        [laughing] Is that a saying?
        > It is now. Yarrow first. Then honey. Then the resin, and then don’t move for ten minutes.
        [warm] You’ve got careful hands. Most people patch me up like they’re closing a sack.
        ? Theresa taught me. => [warm] Then I owe her a sack.
        ? I do small things slowly. It’s my whole job. => [calm] It suits you. It’d suit me, I think.
        [sad] I lay here and I thought, he’s home by now. He’s got a lamp and a kettle. And I was glad. I was honestly glad. And I hated it.
        > I was at the mill, asking for a sword.
        ~ land
        > Theresa says it belonged to a soldier who paid for flour with it and never came back for the flour.
        [surprised] It’s plain. It’s a bit rusty. The balance is... oh. Oh, it’s GOOD. Someone cared about this.
        [calm] Iron for the man. So you’ll have to take this.
        > That’s your sword.
        [warm] It’s silver. He’s got hounds, and they’re NOT dogs. They’re yours. The one with the antlers is mine.
        > I’ve never... I model swords. On a screen.
        [laughing] Then you know which end’s which! That’s half of it!
        + r5
        [calm] Sit a minute. Let the honey do its work. Then we finish this, and then I want supper.`,
      ],
      [
        but(["r5", "wt-up"], "r6-on"),
        `[calm] Look. Both hands, both ribs. Ready when you are.
        ? What’s the plan? => [smug] You keep the hounds off. Then you make him turn his head. I’ll do the rest.
        ? What if I freeze up? => [calm] Then freeze behind me. Everybody does, once. I did it for a whole winter.
        > He charges, he stops, he needs a breath.
        [happy] You WATCHED him! You were terrified and you took NOTES!
        > It’s how I cope.
        [warm] When he’s catching that breath, or when you clip him and he looks at you, that’s my moment. Don’t stand on the pale dots. Swing wide.
        + r6-on
        [excited] And Sebas? This time I’m not telling you to run.`,
      ],
      [
        but("r6-sit", "r6"),
        `[tired] Listen to that. Nothing. When did you last hear nothing?
        > It’s never nothing. There’s a frog.
        [laughing] There’s a frog. Good. He can stay.
        [calm] I always thought winning would be louder.
        ? What did you think happens after? => [curious] A door opens and somebody says, “Now you may begin.” I’ve been waiting for him my whole life. He’s not coming, is he.
        ? You gave him his face back. => [calm] I’ve cut down so many of them. I never once looked to see who fell out.
        > You could have finished him.
        [calm] I’ve been a thing that gets hunted. It’s cold in there too, I think. Just from the other side.
        ? Rest. I’ll keep the fire going. => [warm] You’re bossy for somebody who holds a sword like an umbrella.
        ? What’s next? => [sad] ... That’s what I wanted to talk to you about.
        [calm] Sebas. Look behind you. By the tent.
        + r6-told`,
      ],
    ],
    chat: [
      [
        but("r2", "r3"),
        `[calm] You walk on the outside. Between me and the road.
        > Do I?
        [warm] I know what it means when people do that. I just never had anyone do it by accident.`,
      ],
      [
        but("r2", "r4-met"),
        `[curious] What do you think about, when you walk?
        > Whether I locked the door.
        [laughing] I’ve never once in my life had a door to lock!
        > You can worry about mine. I’ll lend it to you.`,
      ],
    ],
    asks: [
      [
        "Why is silver no good on him?",
        `[calm] Silver’s soft. It only frightens things that aren’t supposed to exist. He existed. He’d just forgotten.`,
        has("r4"),
      ],
    ],
    rest: [
      [
        but("r1-on", "r1-plates"),
        "I’m sitting. I’m being very normal about it. You said something about satay.",
      ],
      [
        but("r1-plates", "r1"),
        "Sit down before I eat the plate.",
      ],
      [
        but("r2-on", "has-map"),
        "The archive, the coffee man, the one who says “hm”. Three pieces. I’ll guard the table.",
      ],
      [
        but("r2", "r3"),
        "Past the flats, past the last lamp, and don’t stop. I’m right behind you.",
      ],
      [
        but("r3", "r4-met"),
        "North. Stay on the path. If the birds stop, so do we.",
      ],
      [
        but("r4", "r5"),
        "Yarrow by the crossroad. Resin off the birch. Honey on the hill. Your yellow root. And iron. Then come back. I’m not going anywhere, for once.",
      ],
      [but("r6-on", "r6-won"), "The oak. Together. Swing wide."],
    ],
  },

  // -------------------------------------------------------------- Sebastian
  sebastian: {
    key: [
      [
        but("w1-sit", "w1"),
        `[calm] Two exits. Window behind the bar. One guy who shouts about stocks. ... Okay. I can sit here.
        > I’ve been coming here for years. I never counted the exits.
        [smug] And you’re still alive. Maybe I’ve been doing it wrong.
        barista: [curious] The usual for Bang Sebas. And for the gentleman with the face?
        [surprised] ... What’s wrong with my face?
        barista: [calm] Nothing. It’s a strong-coffee face.
        ~ cup
        [surprised] Huh. That’s real coffee. Where I’ve been, the coffee looked back.
        > So. Two Sebastians walk into a warung.
        [laughing] And one of them pays. That’d be the one with a job.
        > We both have jobs. Mine has fewer basements.
        [curious] You got family that calls you by the whole thing? Rihhadatul Aimi?
        > When I’m in trouble. All three words, one breath.
        [warm] My girl does that. “Dad” is fine. “Daddy” means she broke something. “Sebastian Castellanos” means I did.
        ? What did you break? => [sad] Dinner, mostly. Being there for it. I was always one case away from being home.
        ? How is she? => [warm] Tall. She’s tall now. Nobody warned me about tall.
        [calm] I used to think if I solved enough of it, the bad stuff, there’d be a last one. File closed. Go home.
        > I do that with reconciliations. One more difference, then bed.
        [curious] And is there ever a last one?
        > There’s always another month.
        [laughing] ... Damn. We ARE the same guy.
        ? So we should set a closing time. => [calm] Closing time. For the whole thing. Never occurred to me.
        ? So when do you stop? => [calm] When somebody says “sit down”, I guess. You’re the first in a while.
        [tired] You know what I noticed tonight? I walked in here, and I took the seat facing the door. Same as always. And then you sat down next to me. Not across. Next to.
        > The other chair wobbles.
        [warm] Yeah. Sure. The chair.
        ~ dots
        [warm] So now there’s four eyes on the door. I can look at my coffee for a minute.
        > Take two minutes. I’ve got the door.
        + w1
        [calm] ... It’s good coffee, kid. It’s just good coffee.`,
      ],
    ],
    chat: [
      [
        has("w1"),
        `[calm] I went back to that place. The coffee guy had my cup ready. He’d written “Seb 2” on it.
        > I’m Seb 1?
        [smug] He says it’s alphabetical. It’s not alphabetical.`,
      ],
      [
        has("seb-smoke"),
        `[worried] That cigarette. I shouldn’t have handed you that.
        > I coughed for ten minutes.
        [laughing] I saw. It was the best thing I’ve seen all year. ... That was my last pack, by the way. I left it on the table. On purpose.`,
      ],
      [
        and(has("w1"), has("r6")),
        `[surprised] So let me get this straight. A man on a frozen horse, antlers, big sword.
        > No horse, in the end. And he was a postman.
        [tired] A postman. ... You know what, I’ve closed weirder.`,
      ],
    ],
    asks: [
      [
        "Are you really called Sebastian too?",
        `[smug] Forty-odd years. It’s a good name for shouting down a corridor.\n> Nobody’s shouted mine down a corridor.\n[calm] Keep it that way.`,
        has("case-seb"),
      ],
    ],
    rest: [
      [
        but("case-seb", "w1-in"),
        "Walk with me. I’m going to do something reckless. I’m going to sit down.",
      ],
      [but("w1-in", "w1"), "Seat’s free, kid. It’s the one with the view of both doors."],
    ],
  },

  // ---------------------------------------------------------------- Theresa
  theresa: {
    key: [
      [
        but("t1-empty", "t1-late"),
        `[curious] ... Is it under your coat?
        > Is what under my coat?
        [calm] Supper. You were going to bring something warm. You’ve brought a receipt, and conversation.
        > It’s a good receipt.
        [shy] I baked, Sebas. I took it out when I heard the door. I’ve put out two plates.
        ? I’m so sorry. => [warm] Don’t be sorry. Be quick.
        ? It’s ready. It’s just not here. => [curious] Ready. ... Is it. Then it’ll be no trouble to fetch.
        > One minute. It’s waiting for me at the stall. I only have to pick it up.
        [smug] Then I’ll only have to keep the bread warm.
        + t1-late
        + t1-bread`,
      ],
      [
        but("t1-sit", "t1"),
        `[happy] There. Bread’s cut, sauce is warm, and you’re sitting on something that isn’t a computer.
        > You’re sitting as well.
        [shy] Well. I was going to eat by the oven. I always do. Standing, with one eye on the crust.
        > Theresa. Sit. Eat. That one’s yours.
        [surprised] Two portions. You got TWO. You told him it was for somebody.
        ? I told him it was for a friend. => [warm] ... Pass me the bread before I say something soft.
        ? He says he’s on your side. => [laughing] Then he’s the first cook who’s ever been on mine!
        ~ bite
        [surprised] Oh, that’s... what’s in that? It’s hot, and it’s sweet, and then it’s hot again!
        > Dip the bread in the broth.
        ~ bite
        [excited] Sebas. SEBAS. Why has nobody told me about dipping it?
        > You’ve got sauce on your chin.
        [laughing] Leave it. It’s earned.
        [calm] It’s nice, this. I feed everyone who comes through that gate, and I always hear about it from the other side of the door. “Good bread, Theresa!” And I’m scrubbing the pan.
        ? Then I’ll scrub the pan. => [surprised] You’ll do no such... You mean it. You’d do it badly, but you mean it.
        ? What’s it like from this side? => [warm] Warmer. It’s warmer from this side.
        [curious] You were hungry. Look at that plate.
        > I didn’t notice until somebody asked.
        [warm] That’s how it goes with you. You’d notice a missing penny before a missing meal.
        ~ bite
        > Rye bread and sate Matang on one plate. Two countries.
        [happy] And no complaints from either!
        + t1
        [warm] Take the last stick. Go on. ... No, halves. We’ll do halves.`,
      ],
      [
        but("r4", "r5-iron"),
        `[worried] You’ve got leaves in your hair and blood on your sleeve. Whose is it?
        > Ciri’s. She’s alive. She’s at a camp in the forest and she needs medicine and I need... Theresa, do you have a sword?
        [surprised] Do I have a... Sit. Breathe. Then say it again.
        > There’s a man in frozen armour. Silver won’t touch him. She needs iron.
        [calm] ... I had a night like that once. I ran for help as well. Nobody was left to give me any.
        ? I shouldn’t have asked you. => [angry] You SHOULD have. Who else would you ask? That’s what I’m HERE for.
        ? Did you find somebody, in the end? => [sad] I found one. Half dead, in the mud. I put him in a barrow. So I know about carrying people, Sebas.
        ~ land
        [calm] Here. It’s hung over the mill door for years. A soldier paid for his flour with it and never came for the flour. I kept the edge on. I don’t know why. I suppose I was keeping it for tonight.
        > It’s heavy.
        [warm] It’s meant to be. You shouldn’t be able to lift one without noticing.
        + r5-iron
        [worried] And there’s a clean cloth round the handle, that’s for her ribs. Tell her to bind them from below. And tell her she’s to come and eat here, properly, or I’ll come and fetch her with the barrow.`,
      ],
    ],
    chat: [
      [
        has("r6"),
        `[surprised] The soldier’s sword’s back. It’s over the door, on its own nail. She’d sharpened it.
        > When was she here?
        [calm] I never heard the gate. There was a sack of flour under it, with a ribbon on. “For the soldier,” it said. “In case.”
        [warm] And one plate in the rack, washed. And one in the bin, in four pieces, wrapped up so nobody’d cut themselves.`,
      ],
      [
        has("ph"),
        `[shy] That picture. The mill, with the lamp in the window. You said that’s what it looks like from outside?
        > Every night.
        [warm] I’ve only ever seen it from in here. I didn’t know it looked like somewhere you’d want to get to.`,
      ],
    ],
    rest: [
      [
        but("t1-sit", "t1"),
        "Eat first, talk after. Or both. My mother’s not looking.",
      ],
    ],
  },

  // --------------------------------------------------------- the neighbours
  cook: {
    key: [
      [
        but("t1-late", "t1-sate"),
        `[surprised] Bang! Why are you running? Who died?
        > Nobody yet. I need two portions. The best you’ve ever made, and I need them three minutes ago.
        [curious] Did you order?
        > ... I told her it was ready.
        [laughing] You told her it was READY? You didn’t even order! There’s a woman at a table right now looking at a plate, isn’t there?
        ? She baked bread. => [surprised] She BAKED? Then why are you standing there talking? Fan! Take the fan!
        ? Please don’t tell anyone. => [smug] Me? I’m a grave. A loud grave. Fan the coals.
        ~ smoke
        [warm] Always the same with you. The head remembers every receipt in this town and forgets what time it is.
        > I had it written down.
        [laughing] Where?
        > On a receipt.
        [happy] Here. The good cut, extra broth, wrapped twice so it’s still shouting when it gets there. Go! And tell her the wait was MY fault!
        + t1-sate`,
      ],
      [
        but("r1-on", "r1-plates"),
        `[excited] Is she SITTING? At my TABLE? The table’s been out for two years, Bang! Nobody sits! They stand and drip!
        > Two portions of Sate Matang. She hasn’t had it before.
        [surprised] First time? FIRST TIME? Move. Everybody move. Nobody talk to me.
        > It’s only you here.
        [excited] Then nobody talk to ME! ... Broth on the side. The good bowls. Not the bowls. The GOOD bowls.
        ~ smoke
        [shy] What do I put with it? What do princesses eat?
        ? Rice. => [happy] Rice! Yes! Of course! They’re people!
        ? Don’t call her a princess. => [calm] ... No. Right. Guest. She’s a guest. That’s higher, anyway.
        + r1-plates
        [warm] On the house. No, don’t argue, it’s the opening night of the table.`,
      ],
      [
        but("r4", "r5-kunyit"),
        `[worried] Bang, you’re grey. You look like yesterday’s charcoal. Sit.
        > I can’t. Ciri’s hurt. I need turmeric, fresh. A lot.
        [scared] ... Hurt how? No. Don’t tell me. Here. HERE. Take the root, not the powder. The powder’s for people who aren’t in a hurry.
        > How much do I owe...
        [angry] Finish that sentence and I’ll cry in front of customers. She does my SHOUTING, Bang. You know how quiet it is tonight?
        ? She’ll be back shouting. => [warm] Ten for the lady. You tell her I said it badly. She has to come and fix it.
        ? How do I use it? => [calm] Crush it, warm water, on the skin. It’ll sting and everything you own will be yellow. My mother’s whole medicine cabinet was yellow.
        + r5-kunyit
        [worried] Run. And eat this while you run. Don’t look at me like that, it’s ONE stick.`,
      ],
      [
        and(several(1), no("gr-on")),
        `[worried] Bang Sebas. BANG SEBAS. Twenty on the grill, a queue to the mailbox, and my nephew’s at home with a fever and a cartoon.
        > What do you need?
        [scared] A second pair of hands. With the hands I’ve got, I can turn OR I can shout. I can’t do both. I’ve tried. I shouted at the chicken.
        ? I’ll take the tongs. => [surprised] ... You’d touch my tongs?
        ? I can shout. => [laughing] You? You say “excuse me” to doors!
        [calm] It’s easy. Meat goes pale, then gold, then regret. You pull it on gold. Not before. NOT AFTER.
        + gr-on
        [excited] Five orders! Go, go, go!`,
      ],
      [
        but("gr-done", "gr"),
        `[surprised] ... Five out of five. Nobody sent one back. The lady with the big bag took a PHOTO.
        > My eyebrows are gone.
        [laughing] They grow back! Mine are on their fourth set!
        [calm] You know, when my nephew does it, I stand behind him and I breathe on his neck. I can hear myself breathing. He burns it because I’m breathing.
        > You didn’t breathe on mine.
        [shy] No. I was serving. I looked round and it was just... done. The world didn’t end.
        ? Try that with him. => [worried] Not look? At all? ... For one order. One.
        ? Maybe he isn’t the problem. => [surprised] ... Eat something and stop being right on my pavement.
        + gr
        [warm] The apron’s yours if you want it. It says “BOSS”. Don’t get ideas, it came like that.`,
      ],
      [
        but("ch-on", "ch-sate"),
        `[curious] Another one? You’ve got a friend in a mill, a friend with a sword, and now?
        > This one’s in a dungeon. By the stairs. He hasn’t had a warm meal in a long time.
        [calm] ... A dungeon. Okay. So something that travels. No loose sauce. Wrapped twice.
        > You’re not going to ask?
        [warm] Bang, I sell food at three in the morning. If I asked, I’d be a journalist.
        + ch-sate
        Here. Ten sticks, rice, and I put a chilli in for morale.`,
      ],
    ],
    rest: [
      [
        but("gr-on", "gr-done"),
        "Pale, gold, regret. GOLD, Bang. The grill’s right there!",
      ],
    ],
  },
  archivist: {
    key: [
      [
        but("r2-on", "m-1"),
        `[curious] You have the look of somebody about to ask for something under M.
        > A map. Of the road past the last lamp.
        [surprised] Oh. Oh, THAT one. It was borrowed in 1961. In three parts. By three different people. I’ve sent letters.
        > Did anybody answer?
        [sad] One wrote back, “soon”.
        ? Do you have any of it? => [smug] I have the title corner. I’ve been guarding it for the other two. It’s been very lonely.
        ? Why three parts? => [calm] It was wartime manners. If one person has the whole road, one person can be asked about it.
        ~ paper
        + m-1
        [happy] Take it. A map in a drawer is only a rectangle. Bring me the story back, though. In ink. NOT green.`,
      ],
    ],
    chat: [
      [
        has("has-map"),
        `[excited] It’s WHOLE? You put it back TOGETHER?
        > There’s a coffee ring on it.
        [calm] ... I’ll file that under “provenance”.
        [happy] Nineteen sixty-one! And the letter did say “soon”!`,
      ],
    ],
  },
  fisher: {
    key: [
      [
        but("r2-on", "m-3"),
        `[calm] Hm. You want something.
        > An old map. The road past the last lamp.
        [curious] Got a bit of it. Wrapped my good knife in it. Forty years.
        > Could I have it?
        [calm] Depends. Is it for finding something, or for leaving?
        ? For helping someone get home. => [warm] Hm. That’s both. That’s allowed.
        ? For not getting lost. => [laughing] Ha. Never helped me.
        ~ paper
        + m-3
        [calm] Smells of mackerel. North’s the end that smells more.`,
      ],
      [
        but("so-on", "so-1"),
        `[curious] Hm. That’s her blue pot.
        > Nenek made too much soup.
        [warm] She always does. Funny thing. Always one bowl.
        ~ cup
        [surprised] ... There’s ginger in it.
        > Is that good?
        [calm] I said once ginger helps my hands. Once. 2009, that was.
        ? She remembered. => [shy] Hm. Hmmm.
        ? Do you want me to tell her something? => [worried] ... Give me a minute. I’ve only got the one kind of sentence.
        [shy] Tell her... it was hot.
        > “It was hot”?
        [angry] It’s a COMPLIMENT.
        + so-1
        [shy] ... And tell her the sea’s flat on Sunday. She’ll know.`,
      ],
      [
        but("so-2", "so"),
        `[worried] Well? What did she say?
        > She said, “Then I’ll bring the bread.”
        [surprised] ...
        ~ hop
        > Are you all right?
        [happy] Hm! HM! The bread. She’ll bring the bread. That’s the good bread, that.
        > You two have been sitting twenty metres apart for how long?
        [calm] Twenty years. Didn’t want to crowd her.
        + so
        [warm] There’s two dry bits on this wall, you know. I’ve been keeping the other one dry.`,
      ],
      [
        and(several(2), no("fs-on")),
        `[calm] You’re pacing. You’ll wear the wall out.
        > I’m thinking.
        [smug] No. You’re pacing. Thinking’s got less feet in it.
        > What would you suggest?
        [calm] Spare rod’s by the palm. My girl’s. That one’s got a hook on it. Mine hasn’t. Don’t tell mine.
        ? I don’t have time to fish. => [laughing] That’s who it’s FOR.
        ? What do I do? => [calm] Nothing. Then, for one second, something. Then nothing again.
        + fs-on
        [calm] Float goes under, you pull. Not before. That’s all I know, and it took me forty years.`,
      ],
      [
        but("fs-3", "fs"),
        `[curious] Well.
        > A left sandal, a tin of sewing thread, and one fish.
        [laughing] Good haul. That’s a better week than most.
        > I let the fish go. We’d already met.
        [warm] Hm. Good.
        [curious] And the pacing?
        > ... I forgot about it.
        [smug] For how long?
        > I don’t know. That’s new. I always know how long.
        [calm] Here. Take the float. I carved that one the year I got married. You don’t watch the water, you watch this. The water does what it likes.
        + fs
        [warm] There you go. That’s the catch. The rest’s just wet.`,
      ],
    ],
    rest: [
      [
        but("fs-on", "fs-3"),
        "By the palm. Float goes under, you pull. Not before.",
      ],
    ],
  },
  nenek: {
    key: [
      [
        and(several(1), no("so-on")),
        `[calm] Nak. You’ve got legs. Come here.
        > Yes, Nek.
        [smug] I made soup. I made too much. It happens.
        > It happened last week as well.
        [angry] It’s a big pot!
        [calm] That one over there, with the hat, who thinks the tide’s his. He doesn’t eat a warm thing from Monday to Friday. Not that I look.
        ? You could take it yourself. => [shy] And say what? “Here’s soup”? At my age?
        ? Of course, Nek. => [warm] Good boy. Straight there. Don’t swing it.
        + so-on
        [shy] If he says something, you bring me the words exactly. Don’t tidy them.`,
      ],
      [
        and(has("so-hum"), no("so-2")),
        `[calm] Well? Not that I’m waiting.
        > He said, “It was hot.”
        [surprised] ... He said that?
        > And that the sea’s flat on Sunday. He said you’d know.
        > And then he went... give me a second. I’ve practised. “Hm-HMM.”
        [surprised] ... Do the end again.
        > “HMM.”
        [shy] ...
        ~ hop
        [laughing] Listen to him! At seventy! He asked me that in 1974 and then a wave came and he went to look at his BOAT!
        ? What should I tell him? => [smug] You tell him, “Then I’ll bring the bread.”
        ? You’re smiling, Nek. => [angry] It’s the WIND, nak. ... You tell him, “Then I’ll bring the bread.”
        [shy] And give me your hands. No, the other way up. ... I made you gloves. I left the fingers out. I’ve seen what you do with yours all night.
        ~ heart
        + so-2
        [warm] Exactly those words. He’ll need to sit down. He’s already sitting, that’s good.`,
      ],
    ],
    chat: [
      [
        has("so"),
        `[happy] We’re going on Sunday.
        > There hasn’t been a Sunday for a while, Nek.
        [smug] Then I’ve got time to do my hair.
        [laughing] He’s already said nine words, nak! NINE! I counted!
        [warm] One of them was my name.`,
      ],
    ],
  },
  student: {
    key: [
      [
        and(several(1), no("pg-on")),
        `[scared] Don’t open the window. DON’T open the window. It’s too late, I opened the window.
        > What happened?
        [scared] Seven pages. My thesis. The wind took seven pages and it took them in ORDER, Bang, I think it was reading!
        > Don’t you have the file?
        [sad] The file has the words. The pages have my supervisor’s notes. In pencil. There’s one that says “good”. I need that one.
        ? I’ll get them. => [surprised] All seven? In the dark? ... Why are you like this?
        ? What do they look like? => [worried] Like paper, but frightened.
        + pg-on
        [worried] They’re out on the street somewhere. They dance. Just walk INTO them, don’t negotiate.`,
      ],
      [
        and(tears(7, "pg"), no("pg")),
        `[surprised] Is that... are those...
        > Seven. One has a tyre mark on it. I think it improves the argument.
        [excited] Twelve, forty, three, sixty-one... Where’s... HERE. Look. Look at it. In the margin.
        > “Good.”
        [warm] “Good.” With a full stop. He doesn’t give out full stops.
        ? Frame it. => [laughing] I’m going to frame it! I’m going to frame a MARGIN!
        ? You knew it was good before the wind did. => [shy] ... I kind of did. I just wanted it in somebody else’s handwriting.
        > Staple the rest.
        [happy] I’m buying a stapler. A big one. An industrial one.
        [shy] And you keep the first one. The one with the tyre mark. The new one’s in the thesis. This one’s the one that got away.
        + pg
        [warm] Bang, if there’s an acknowledgements page left, you’re on it. Right after the cat.`,
      ],
    ],
    rest: [
      [
        (k) => k.flags.has("pg-on") && !tears(7, "pg")(k),
        "Seven pages. On the street. If one of them says “good”, carry it like an egg.",
      ],
    ],
  },
  courier: {
    key: [
      [
        and(several(2), no("xp-on")),
        `[tired] Bang. Look at my knees. Do they look like knees to you?
        > They look like two people arguing.
        [worried] Five express parcels. Forty-six seconds’ worth of legs, and I’ve got about nine.
        > I have a motorbike.
        [surprised] ... You have a motorbike.
        ? Give me the parcels. => [scared] I’ve never given anyone the parcels. What if you’re FAST? What if they find out it could be fast?
        ? Just this once. => [tired] That’s what I told my knees in 2016.
        + xp-on
        [excited] Okay. OKAY. Get on it, follow the arrow, ride straight past the door, I’ll do the paperwork with my eyes shut!`,
      ],
      [
        but("xp-done", "xp"),
        `[surprised] All five? You’re not even sweating!
        > The bike did most of it.
        [sad] ... It took me an hour and ten, every night. I thought that was just how long it IS.
        ? Ask the depot for a bike. => [scared] Ask? Like, with my mouth?
        ? You did it on foot for years. That’s harder. => [shy] ... Nobody’s ever said that as if it was good.
        > You know every door on this street. The bike only knows the road.
        [calm] Third floor, knock twice, then wait, because he’s got a bad hip. Studio, leave it upright. ... Yeah. I do know them.
        [shy] Um. This is for you. It’s my last one. “HANDLE WITH CARE”. I ran out of boxes that needed it.
        ~ paper
        + xp
        [happy] I’m going to ask. I’m going to write it down first. Then I’m going to ask.`,
      ],
    ],
    rest: [
      [but("xp-on", "xp-done"), "It’s your bike, Bang. Get on! The clock starts when you do!"],
    ],
  },
  barista: {
    key: [
      [
        and(several(2), no("sg-on")),
        `[calm] No reason I’m asking. But you make music, don’t you?
        > Some. At night. Who told you?
        [smug] Everybody who can’t sleep, sooner or later, tells me what they do instead.
        [tired] The radio’s got one song left. And the news. At three in the morning people don’t need news, Bang.
        ? What do they need? => [calm] Something that goes round. So they can stop going round themselves.
        ? What did you play here before? => [sad] A friend’s tapes. He took them with him. ... It’s all right. It was nine years ago.
        > Is that a drum machine under the counter?
        [surprised] Is that what it is? I’ve been keeping receipts in it.
        + sg-on
        [calm] No hurry. Press some of the squares. If the student’s foot moves, leave it on.`,
      ],
      [
        but("sg-1", "sg"),
        `[calm] ...
        > Too loud?
        [calm] Shh. It’s coming round again.
        [warm] There. That bit. Hear that? The one who’s always losing money just stopped tapping his phone.
        > And the student?
        [happy] Asleep. On page sixty-one. First time in a month.
        ? I can change it if you get bored. => [laughing] Change it whenever you like. It’s your squares. I’ll take the receipts out.
        ? What was on your friend’s tapes? => [sad] Him, mostly. Talking between the songs. He’d say, “This one’s for whoever’s washing up.”
        ~ cup
        [warm] ... This one’s for whoever’s washing up, then.
        [calm] That glass you’re holding. It was his. It’s the only one without a chip. It’s yours when you come in, I’ve put it on the top shelf.
        + sg
        [calm] Tonight that’s me.`,
      ],
    ],
    rest: [
      [
        but("sg-on", "sg-1"),
        "Under the counter. The thing with the squares. Mind the receipts.",
      ],
    ],
  },
  guard: {
    key: [
      [
        but("has-map", "owl-on"),
        `[scared] Bang. Act normal. Don’t look up.
        > Why?
        [scared] It’s BACK. On the archive. It’s got no papers and it won’t state its business.
        > The owl.
        [angry] ALLEGED owl! I said, “Identification, please.” It turned its head ALL the way round, Bang, and then it did it AGAIN!
        ? It’s probably lost. => [surprised] Lost? ... I hadn’t considered lost. I’d only considered evil.
        ? What do you want me to do? => [worried] Find out where it’s from. You’ve got a map now. I’ve got a whistle.
        + owl-on
        [scared] Look it in the eyes. I couldn’t. It’s like being audited.`,
      ],
      [
        but("owl-feather", "owl"),
        `[worried] Report. Quietly. It can hear a mouse in a coat.
        > It had a nest, in the forest. The tree came down. It moved to the archive because it needed a roof.
        [surprised] ... It’s been evicted?
        > I suppose so.
        [sad] And I’ve been shining a torch at it. Every night. Asking for its PAPERS.
        ~ paper
        > I brought one of its feathers. For the file.
        [warm] That’s identification. That’s... that’s perfectly good identification.
        ? Give it a post. => [excited] A POST! Night watch, elevated position, excellent eyesight! It’s been doing the job already! UNPAID!
        ? You could apologise. => [shy] ... I’m going to salute it. I think that covers it.
        [excited] And a constable needs a deputy. Take the whistle! Only in an emergency. Or if you’re bored. Not after ten.
        + owl
        [happy] Constable Owl. Reports to me. Well. I report to it. We’re working it out.`,
      ],
    ],
    chat: [
      [
        has("owl"),
        `[happy] Constable Owl made an arrest!
        > Who?
        [excited] A rat! Didn’t read him his rights, but we’re all learning!`,
      ],
    ],
    rest: [
      [
        but("owl-on", "owl-feather"),
        "Eyes up, Bang. Mine, not yours. No, yours. I’m not looking.",
      ],
    ],
  },
  driver: {
    key: [
      [
        but("has-map", "rd-on"),
        `[scared] Bang. Read the tank.
        > It says... “TONIGHT”. In marker. Over a different date.
        [scared] I crossed it out! I crossed the date out and I wrote TONIGHT, and now it’s TONIGHT, and it’s PERMANENT MARKER!
        > The hill?
        [excited] The hill! The view! The one I’ve sold to nine hundred tourists! You’ve got the map, right? So it’s REAL? It’s an actual place?
        ? It’s real. Go south at the crossroad. => [scared] South. Okay. South’s a direction. I know south.
        ? You’re allowed to be scared. => [shy] I’m not scared. My BIKE’S scared. She’s never been past third gear.
        + rd-on
        [excited] I’m going. I’m going NOW, before I park again. Meet me at the crossroad! If I’m not there, I’m somewhere worse!`,
      ],
      [
        but("rd-on", "rd-up"),
        `[scared] I’ve stopped.
        > I can see that. You’re standing next to a cow.
        [shy] She was here. She seemed to know what she was doing.
        > The hill’s right there. Two more minutes.
        [sad] What if it’s ordinary, Bang? I’ve been telling people about it for eleven years. The colours. The wind. What if I get up there and it’s just... up?
        ? Then you’ll know. => [worried] That’s what I’m AFRAID of!
        ? Then we’ll sit down and look at “just up”. => [surprised] ... We? You’d come?
        > I walked here. I’m not going back without seeing it.
        [calm] The cow didn’t even look at me when I arrived. You know what that means? She thinks I’m from here.
        + rd-up
        [excited] Okay. OKAY! Third gear! See you at the TOP!`,
      ],
      [
        but("rd-up", "rd"),
        `[calm] ...
        > You’re quiet.
        [calm] Don’t talk for a second.
        ~ dots
        > ...
        [warm] It’s got the sea in it. I never told them about the sea. I didn’t KNOW about the sea.
        > Was it worth it?
        [laughing] I told nine hundred people it was “very nice, very beautiful”. NICE! Bang, I’ve been LYING. It’s so much bigger than nice!
        ? That little orange dot is your corner. => [surprised] That’s my... that’s IT? That’s where I’ve been standing?
        ? Take the picture. => [calm] In a minute. I want to have it first. Then I’ll have the picture.
        [sad] Eleven years. It was two minutes past the cow.
        > You were busy. Somebody might have needed a ride.
        [warm] Yeah. Turns out it was me.
        [shy] Bang. The pink helmet. It was never for customers. It was my daughter’s size, once. Now it’s yours. Don’t argue, it’s the law.
        + rd
        ~ honk
        [excited] I’m bringing everyone. The guard. Nenek. The COW. One at a time! Three thousand a head! Free for the cow!`,
      ],
    ],
    rest: [
      [but("rd-on", "rd-up"), "The crossroad! I’m going! Look at me going!"],
      [but("rd-up", "rd"), "It’s got the SEA in it, Bang."],
    ],
  },
  photographer: {
    key: [
      [
        but("has-map", "ph-on"),
        `[curious] You’ve got a map and tired eyes. That’s my favourite kind of customer.
        > I’m not here for a portrait.
        [calm] No. You always stand just outside the frame. I’ve noticed. So I’ve got a job for the other side of the camera.
        [sad] Look at my window. Weddings, babies, graduations. Everyone holding their breath. I’ve got thirty years of people waiting for me to finish.
        ? What do you want instead? => [curious] What it looks like when nobody’s waiting.
        ? They look happy. => [calm] They look happy for a sixtieth of a second. I was there for the rest.
        > So, places. With nobody in them.
        [happy] The crossroad. The forest. The hill. And that mill you keep smelling of. Take my old camera. It’s heavier than your phone and it can’t ring.
        + ph-on
        [smug] And don’t tidy the picture. I know you. Leave one thing crooked.`,
      ],
      [
        and(
          has("ph-crossroad", "ph-forest", "ph-hill", "ph-mill"),
          no("ph"),
        ),
        `[calm] Put them on the light table. Don’t talk me through them.
        ~ paper
        [surprised] ... You left the cow in.
        > She was there first.
        [warm] The forest’s upside down in the water. You could have turned it. You didn’t turn it.
        [curious] And this one. The mill. You stood further back for this one.
        > I wanted to get the whole window in.
        [calm] No. That’s where you stand when you’re about to go home and you don’t want to yet.
        ? You can see that? => [smug] It’s the only thing I’m any good at.
        ? Keep that one crooked. => [laughing] It’s the best one BECAUSE it’s crooked!
        [shy] I’m putting them in the window. In the middle. The weddings can move.
        [shy] I made two of the mill. One for the window, one for whoever took it. Here. Hold it by the edges.
        + ph
        [warm] Next time I’d like one of you. Not posing. Just walking out of the picture, the way you do.`,
      ],
    ],
    rest: [
      [
        but("ph-on", "ph"),
        "Crossroad, forest, hill, mill. Leave one thing crooked.",
      ],
    ],
  },
  fran: {
    key: [
      [
        and(has("case-fran", "has-map"), no("ft-on")),
        `[curious] The window here is painted on. Did you know? I scratched it and it was wall.
        > I didn’t know. I’m sorry.
        [calm] It’s all right. I’ve made a list of what I think is outside. Mister Midnight checked the spelling.
        > Can I hear it?
        [happy] One: leaves, but only green ones. Two: stones that are asleep. Three: the noise the sea makes when it thinks it’s alone.
        ? I could bring you one of each. => [excited] To KEEP? Not to look at and give back?
        ? How do you know a stone’s asleep? => [calm] It’s warm on one side, like a pillow.
        + ft-on
        [excited] We’ll wait. We’re good at it. Mister Midnight’s better, he does it with his eyes shut.`,
      ],
      [
        and(has("ft-leaf", "ft-stone", "ft-shell"), no("ft")),
        `[surprised] You came back with pockets!
        > One stone. It was asleep on the hill.
        [happy] It’s WARM! Mister Midnight, feel! It’s dreaming!
        > One shell. Hold it to your ear.
        [surprised] ... It does think it’s alone. Oh. That’s a bit sad. I’ll keep it company.
        > And one leaf.
        [curious] It’s RED. That’s not on my list.
        ? It was the only one. => [warm] So it’s allowed? You can be the only red one, and nobody puts you anywhere for it?
        ? Lists can be wrong. => [laughing] I’ve got a rubber! I’ll fix the LIST, not the leaf!
        > Nobody put it anywhere. It was just lying there, being red.
        [calm] ... I’m going to stick it on the painted window. Then there’ll be one real thing in it.
        ~ heart
        + ft
        [happy] When I get out I’m going to bring YOU something. From wherever I am. It’ll be better than a stone. It might be a goose.`,
      ],
    ],
    rest: [
      [
        but("ft-on", "ft"),
        "One green leaf, one sleeping stone, one bit of sea. Take your time. Outside’s big, isn’t it?",
      ],
    ],
  },
  ashley: {
    key: [
      [
        and(has("case-flat", "has-map"), no("pl-on")),
        `[excited] Sebby! We need something ALIVE!
        andrew: [tired] She means a plant.
        [smug] I mean a plant. I’m going to name it, and it’s going to love me, and it can’t leave because it has ROOTS.
        andrew: [worried] You see what I’m working with.
        > Have you two kept a plant before?
        andrew: [calm] We had a cactus. She told it secrets.
        [sad] It turned brown. It knew too much.
        ? I’ll find you a tough one. => [happy] Tough and LOYAL!
        ? What about something Andrew picks? => [surprised] ... Andy picks? I suppose. If he picks right.
        andrew: [calm] Something green. Something normal. Something I water at eight every morning because it’s a thing people do at eight in the morning.
        + pl-on
        [warm] He wants a routine. Isn’t that DISGUSTING? Get him one.`,
      ],
    ],
    chat: [
      [
        has("pl"),
        `[calm] The plant grew a leaf. It didn’t ask me first.
        > Are you angry?
        [shy] I was going to be. Then I thought... it’s still there, though. It grew AND it’s still there.
        > Those can both happen.
        [angry] Don’t say it like you’re talking about something ELSE, Sebby!`,
      ],
    ],
    rest: [
      [
        but("pl-on", "pl"),
        "A cutting, a pot, some dirt. Give it to Andy. I’ll be watching from right here. Lovingly.",
      ],
    ],
  },
  andrew: {
    key: [
      [
        and(has("pl-cut", "pl-pot", "pl-soil"), no("pl")),
        `[surprised] You actually got one.
        > Mint, from a friend’s mill. She says it’s impossible to kill.
        [smug] She hasn’t met my sister.
        ashley: [angry] I HEARD that!
        > The pot’s from the coffee man. The soil has a worm in it. I think he comes with the flat.
        [calm] It smells like... I don’t know. A kitchen. One where nobody’s hiding.
        ? Eight in the morning. => [warm] Eight in the morning. Half a cup. I’ve already set an alarm. I’ve never set an alarm for something good.
        ? What are you calling it? => [tired] She wants “Andy Two”.
        ashley: [excited] ANDY TWO!
        [calm] We’re calling it Basil.
        > It’s mint.
        [laughing] I know. She’s going to be furious every single day.
        [tired] I cut a bit off for you. If ours dies, I want to know one of them made it.
        + pl
        [warm] Thanks, man. It’s small. I like that it’s small.`,
      ],
    ],
    chat: [
      [
        has("pl"),
        `[warm] Eight o’clock, half a cup. It’s still alive.
        > How do you know when it’s eight?
        [calm] The alarm clock goes off. I wind it up, and it goes off. I don’t ask it questions.
        > So are you.
        [surprised] ... Huh. Yeah. Same schedule.`,
      ],
    ],
  },
  cahara: {
    key: [
      [
        but("case-dungeon", "ch-on"),
        `[surprised] You again! Most people who find the stairs keep going UP them.
        > I wanted to see if you’d got out.
        [smug] I’m out. This is out. It’s just that out has a draught and nothing to eat.
        > You haven’t left?
        [shy] ... I got to the top step. It’s bright up there. And I thought, what do I say? “Hello, darling, sorry I was a thief for nine years”? So I came back down for a sit.
        ? Say that. Exactly that. => [surprised] ... It’s got a rhythm to it, actually.
        ? When did you last eat? => [laughing] Ha! Define “eat”. Define “last”.
        > Stay there. I’ll bring you something.
        [smug] Sure you will. Tell you what. I’ve a coin here. The honest one, not the one with two heads. Heads, you come back. Tails, you’re like everybody I’ve ever worked with.
        + ch-on
        [calm] I’ll flip it when you’re gone. I don’t want you to see my face.`,
      ],
      [
        but("ch-sate", "ch"),
        `[surprised] That’s... that’s FOOD. That’s warm. Is that a real chicken?
        > It’s beef. What did the coin say?
        ~ bite
        [shy] ... I didn’t flip it.
        > Why not?
        ~ bite
        [sad] Because I wanted it to be heads. First time in years I wanted something, and I thought, if it’s tails I’ll believe it. So I just sat here holding it like an idiot.
        ? You could have trusted me. => [laughing] I’m a mercenary! I trust gravity, and only on Tuesdays!
        ? It’s heads. I’m here. => [warm] ... Yeah. It is, isn’t it.
        [warm] Take it. The coin. I’m serious. I don’t want to decide things with it any more.
        ~ tap
        > What’ll you do instead?
        [scared] Go up the stairs. Say the sentence. Bring her the last two sticks, so I’m not empty-handed.
        ? She’ll say you’re late. => [laughing] She’ll say I’m THIN!
        ? Go now. While it’s warm. => [warm] While it’s warm. Listen to him. That’s a philosophy, that is.
        + ch
        [happy] If I’m not here next time, that’s good news. If I am, I’m only here to brag.`,
      ],
    ],
    rest: [
      [
        but("ch-on", "ch"),
        "I’m not hungry. I’m just looking at your hands because I like hands.",
      ],
      [has("ch"), "Two sticks left. Top step. Any minute now. Don’t rush a man’s any minute."],
    ],
  },
};

// --------------------------------------------------- people past the last lamp
export const newcomers = {
  keeper: {
    name: "The goat keeper",
    key: [
      [
        but("has-map", "gt-on"),
        `[calm] ... eight, nine, ten. Ten. One, two, three...
        > Evening. Did you lose one?
        [tired] I didn’t lose her. SHE lost ME. On purpose. She waits until I’ve counted to six and then she thinks about freedom.
        > Where did she go?
        [worried] The forest. My ten good ones won’t go near it since the cold came. Number eleven went straight in. She took her bell off first. I found it on the gate. Hung up. NEATLY.
        ? I’ll find her. => [surprised] In there? You don’t even have a stick.
        ? What’s her name? => [tired] On paper she’s Eleven. In the field I call her something else, and my mother’s told me to stop.
        + gt-on
        [calm] Don’t chase. Walk. She only runs from people who run. She’ll go from place to place, and then she’ll get to the pond, and she hates the pond. Here’s the bell.`,
      ],
      [
        but("gt-back", "gt"),
        `[surprised] ... eleven. ELEVEN!
        > She took me on a tour first.
        [angry] You! YOU! You stood on a rock and you LOOKED at me yesterday! I saw you THINKING!
        [warm] ... Come here. You’re wet. Stupid. Stupid clever thing.
        > Why does she do it?
        [calm] I used to think she wanted to leave. But she always hangs the bell up where I’ll find it. So I think she wants to be fetched.
        ? People do that too. => [laughing] My husband does it! He calls it “fishing”!
        ? Then fetch her a bit sooner. => [surprised] ... At six. I’ll look up at six.
        [calm] And take her old bell. If you ever want to be fetched, you hang it where somebody can find it.
        + gt
        [happy] There’s goat’s milk if you want it. You don’t want it. Nobody wants it. I’m still offering.`,
      ],
      [
        but("gt", "lt-on"),
        `[sad] You went past the shrine, in there. West side. Was there any light?
        > Five lanterns. All dark.
        [sad] My grandmother lit those every night for sixty years. You could see it from the field. I’d count goats by it.
        > What happened?
        [calm] She got old, and then she got very old, and then it was up to me. And I was tired, and I thought, “tomorrow”. That was in March.
        ? I can light them. => [surprised] It’s not only lighting. There’s an ORDER. She’d never tell anyone. She said, “Ask the bell.”
        ? You had goats to count. => [warm] ... That’s kind. It’s not an excuse, but it’s kind.
        + lt-on
        [calm] So, ask the bell. Ring it and the lanterns remember. Then do what they did. If you get it wrong the wind blows them all out. The wind’s a snob.`,
      ],
      [
        but("lt-lit", "lt"),
        `[surprised] I can see it. Bang, look. LOOK! Over the trees!
        > The bell knew.
        [sad] It’s the same colour. I thought I’d made that colour up.
        ? Do you want to know the order? => [calm] No. ... No, I’ll go and ask it myself. Tonight. I think that’s the point of it.
        ? She’d like that it’s lit. => [laughing] She’d say it was CROOKED!
        [warm] The goats are walking towards it. All of them. Even Eleven.
        > She’s got her bell on.
        + lt
        [happy] She’s got her bell on! One, two, three...`,
      ],
    ],
    chat: [
      [
        null,
        `[calm] People from town always ask about the cow.
        > What about the cow?
        [smug] See? She isn’t mine. She isn’t anyone’s. She was here before the signpost. We think she might be the reason for the crossroad.`,
      ],
      [
        null,
        `[curious] What do you do, down there?
        > I count things. Make sure they’re all still there.
        [surprised] That’s what I do!
        > Mine don’t run into the forest.
        [laughing] Mine don’t live in a DRAWER!`,
      ],
      [
        has("r6"),
        `[calm] That grey fellow by the fence. He turned up and asked if there was work.
        > Is he any good?
        [warm] He’s afraid of the dark and he’s kind to the small ones. I’ve had worse. I MARRIED worse.
        [laughing] The goats sleep on him. All ten. He says it’s the warmest he’s ever been.`,
      ],
      [
        has("lt"),
        `[warm] I go every night now. I ring it, I do the five.
        > Does it feel like a chore?
        [calm] It feels like somebody’s waiting up for me.`,
      ],
    ],
    asks: [
      [
        "Which way does each road go?",
        `[calm] West, your town. North, the forest. East, the mill, if you can call that a normal place. South, the hill. It’s on the post, now somebody’s put it right.`,
      ],
      [
        "How do you count goats in the dark?",
        `[smug] By smell. ... I’m joking. By bell. ... Mostly by smell.`,
      ],
      [
        "Is it cold out here?",
        `[calm] It was. There was a cold that came down that road on two legs. It’s better since you two went in there.`,
        has("r6"),
      ],
    ],
    rest: [
      [
        but("gt-on", "gt-back"),
        "Walk, don’t run. She hates the pond. She loves being looked for.",
      ],
      [but("lt-on", "lt-lit"), "Ring the bell. Watch. Then do as they did."],
      [null, "... eight, nine, ten. Don’t talk to me at nine."],
    ],
  },
  stars: {
    name: "The stargazer",
    key: [
      [
        but("has-map", "st-on"),
        `[excited] Get down! You’re in front of Scorpius!
        > ... Sorry. To you or to Scorpius?
        [laughing] Both! Come in, sit, don’t touch the left leg of the tripod, it’s sulking.
        > What are you drawing?
        [calm] The old sky. Not the one with Greek people in it. The farmers’ one. My grandfather could look up and tell you when to plough. He didn’t know Orion. He called it Waluku, the plough.
        > And now?
        [sad] Now everybody has an app. I’m the last person I know who points. And I’m getting the lines wrong. I’ve only got the stars. I’ve lost the picture.
        ? I’m good at things that should connect. => [surprised] ... Is that your job? That sounds like my job.
        ? How many are missing? => [calm] Three. The three he taught me first.
        + st-on
        [excited] Look through it. Each picture starts at the brightest star. Go from one to the next, and don’t lift the pencil. The sky hates it when you lift the pencil.`,
      ],
      [
        and(has("st-1", "st-2", "st-3"), no("st")),
        `[surprised] That’s it. That’s... he drew it with that same silly handle.
        > The plough, the crooked hut, the seven that stand close together.
        [warm] Waluku. Gubug Penceng. Wuluh. You say them out loud and they’re back.
        [sad] I haven’t heard anyone else say them in this hill’s air for twelve years.
        ? Say one more. => [happy] Panjer Sore! The evening torch! That’s only Venus, but doesn’t it sound like somebody’s UNCLE?
        ? What will you do with the drawing? => [calm] Put it on the crossroad. Next to the goats. Where a farmer would look.
        > There’s one that isn’t on your list. Over the town. It’s a skewer.
        [laughing] That’s a satellite and two aeroplanes! ... I’m putting it in.
        [calm] This copy’s yours. With the skewer left in. The sky can take a joke.
        + st
        [warm] Come up whenever you can’t sleep. I’m always here. It’s the one place where staying up late is the whole point.`,
      ],
    ],
    chat: [
      [
        null,
        `[calm] The light you’re looking at left before your street had a name.
        > So it’s late.
        [laughing] It’s SO late! It’s the latest thing there is! And nobody’s ever been cross with it!`,
      ],
      [
        null,
        `[curious] You look down a lot. Up here most people look up.
        > I can see my kitchen from here.
        [calm] That’s allowed. I look for mine too. It’s the dark one. Fourth from the left.
        ? Leave a light on for yourself. => [surprised] ... I never thought of being the one who’s waited for.
        ? Does it bother you? => [calm] Less, at this distance. That’s what the distance is for.`,
      ],
      [
        has("rd"),
        `[laughing] Your ojek friend came back with a guard, an old lady and a COW!
        > Did the cow like it?
        [smug] She’d seen it before.`,
      ],
      [
        has("st"),
        `[happy] A boy came up from the fields. Eight years old. He pointed at it and said, “That’s the plough.” I hadn’t told him!
        > Who did?
        [warm] He’d read it on the signpost.`,
      ],
    ],
    asks: [
      [
        "What’s the best thing you’ve seen?",
        `[calm] The rings, the first time. I said a word my mother still doesn’t know I know.`,
      ],
      [
        "Don’t you get lonely up here?",
        `[calm] I did. Then I learned the names. It’s hard to be lonely when you know everybody’s name.`,
      ],
      [
        "What’s that fuzzy one?",
        `[excited] A whole galaxy! With its own accountants, probably!\n> I hope they’re asleep.\n[laughing] They’re NOT!`,
      ],
    ],
    rest: [
      [but("st-on", "st"), "Brightest star first. Don’t lift the pencil."],
      [null, "Shh. Something’s about to rise. ... No. That was a moth."],
    ],
  },
  rider: {
    name: "The man who was cold",
    key: [
      [
        but("r6-won", "r6-rider"),
        `[surprised] ... It’s dark. Has it been dark long?
        > You’re speaking normally.
        [scared] My mouth’s warm. Whose hands are... these are mine. These are MY hands. They’re OLD.
        ciri: [calm] Easy. Don’t stand up yet.
        [curious] I know you. I’ve been behind you. For... I can only remember your back. Years of your back.
        ciri: [sad] ... I remember your horn.
        > Who are you?
        [worried] I had a round. Letters. It was snowing, and a rider came by and he said, “You’re late. Get on.” And I WAS late. So I got on.
        ? What was the last thing you delivered? => [sad] A birthday card. I had it in my coat. I never... It’ll be terribly overdue.
        ? Do you want to go home? => [sad] I think home’s stopped. I think it stopped a long while ago. But I’d like to sit somewhere with a fire. If that’s a thing one can ask.
        ciri: [warm] That’s a thing one can ask.
        ~ heart
        [warm] You didn’t finish it. You had the right sword, and you turned it flat at the end. I felt that. It’s the first thing I’ve felt in...
        ciri: [calm] I know who’s inside things like that. I’ve nearly been one.
        + r6-rider
        [calm] There’s a woman with goats at the crossroad. I always rode round her. Even when I was... that. I think I’ll go and ask if she needs a hand. I’ve got two again.`,
      ],
      [
        but("r6", "pk-on"),
        `[warm] Look. I’ve got a stick. It’s for POINTING at goats. Nobody’s afraid of it at all.
        > It suits you.
        [worried] I wanted to ask you something. I hear them, at night. The hounds. I let go of the lead, but nobody told them it was over.
        > They’re still out there?
        [sad] Twelve. They only ever ran because I ran. I can’t go in there, not yet. If I hear that horn I don’t know which way my feet would go.
        ? I have the silver sword. => [calm] Then they’ll be frost by morning. They won’t suffer. They’re only weather that got ideas.
        ? You don’t have to go in there again. => [warm] ... Thank you. I’ll hold the gate. I’m good with gates, it turns out.
        + pk-on
        [calm] They’ll come to the oak. They always come to the oak. They’ll be in threes, then fours, then the rest.`,
      ],
      [
        but("pk-won", "pk"),
        `[calm] It’s quiet.
        > All twelve.
        [sad] ... I named two of them. You’re not supposed to. I named them after the horses on my round.
        > What were the names?
        [warm] Butter and Tuesday.
        ? Those are good names. => [warm] They were good horses.
        ? Eleven’s looking at you. => [surprised] She’s been doing that all day. ... Oh. She’s got a letter. She’s EATING a letter.
        [calm] The courier came by. He says the depot’s got more round than legs. He says, do I know how to carry things.
        > And?
        [happy] I said I’m about a hundred years late, but I know all the doors.
        + pk
        [warm] I start with a birthday card. The address is gone. I thought I’d just give it to whoever looks like they need one. ... So. Here.
        > It isn’t my birthday.
        [warm] It’s a hundred years late. It’s bound to be somebody’s.`,
      ],
    ],
    chat: [
      [
        has("r6"),
        `[curious] What’s that smell, from your town? It gets here when the wind’s west.
        > Satay.
        [happy] I’ve smelled it every night for years. I thought it was a memory.`,
      ],
      [
        has("r6"),
        `[calm] I keep waiting to be cold.
        > And?
        [warm] There’s a goat on my foot. There’s always a goat on my foot.`,
      ],
      [
        has("pk"),
        `[happy] I gave the card away! To the woman on the hill!
        > Was it her birthday?
        [laughing] NO! In JUNE! She cried anyway!`,
      ],
    ],
    asks: [
      [
        "Do you remember any of it?",
        `[sad] Being cold, and being sure. The sure was worse.`,
      ],
      [
        "Are you angry with Ciri?",
        `[surprised] With her? She ran for her life, and I chased her because someone told me I was late. If she ever wants to shout at me, I’ve told her where I’ll be standing.`,
      ],
      [
        "What’s your name?",
        `[calm] I’m trying them on. I’ve been Tomas since Monday. It’s a bit tight in the shoulders.`,
      ],
    ],
    rest: [
      [but("pk-on", "pk-won"), "The oak. In threes, then fours. Swing wide."],
      [null, "I’m on gate duty. I LIKE gate duty."],
    ],
  },
};

// ---------------------------------------------------- overheard along the road
export const overheard = {
  street: [
    [
      but("r2", "r4-met"),
      `cook: [worried] Where are you taking my shouter?
      ciri: [laughing] For a WALK!
      cook: [scared] With a SWORD?
      sebas: It’s a long walk.`,
    ],
    [
      but("r1", "r2-on"),
      `ciri: [happy] Cook! Is there more?
      cook: [excited] For my table? There’s ALWAYS more!`,
    ],
    [
      but("case-seb", "w1-in"),
      `photographer: [surprised] Is he... going INSIDE somewhere?
      sebastian: [tired] Don’t make it weird.`,
    ],
    [
      but("case-seb", "w1-in"),
      `sebastian: [calm] You walk on my left. Good. That’s my bad ear.
      sebas: I didn’t know that.
      sebastian: [smug] Nobody does. It’s how I know who’s sneaking.`,
    ],
    [
      has("so"),
      `fisher: [happy] Nek. Hm.
      nenek: [laughing] Hm YOURSELF.
      cook: [excited] They’re FLIRTING! Somebody write down the DATE!`,
    ],
    [
      has("owl"),
      `guard: [calm] Constable. Anything?
      sebas: It’s an owl.
      guard: [warm] It says “no”. It’s very professional.`,
    ],
    [
      has("rd"),
      `driver: [excited] Hill tour! REAL hill! I’ve BEEN there!
      courier: [surprised] You’ve been somewhere?
      driver: [laughing] TWICE!`,
    ],
    [
      has("gr"),
      `cook: [calm] I’m not looking. I’m not looking at the grill.
      nurse: [curious] Who’s on the grill?
      cook: [scared] My nephew. I’m NOT LOOKING.
      nurse: [laughing] It smells perfect.
      cook: [warm] ... I know.`,
    ],
    [
      has("xp"),
      `courier: [excited] I asked! The depot said they’d LOOK INTO IT!
      driver: [happy] That’s a yes in depot!`,
    ],
    [
      has("pl"),
      `andrew: [calm] It’s eight o’clock.
      ashley: [angry] It’s three in the morning.
      andrew: [happy] It’s eight o’clock somewhere. Half a cup.`,
    ],
    [
      has("ph"),
      `photographer: [warm] Somebody stopped at the window. For the cow.
      sebas: Did they come in?
      photographer: [happy] No. They just stood there and breathed out.`,
    ],
  ],
  warung: [
    [
      but("w1-in", "w1-out"),
      `barista: [curious] More?
      sebastian: [calm] ... Yeah. More.
      barista: [warm] You say it like nobody’s asked before.`,
    ],
    [
      but("w1-in", "w1-out"),
      `fomo: [excited] Detective! Up or down?
      sebastian: [tired] Down. It’s always down. There’s always a basement.
      loss: [surprised] ... FINALLY somebody understands the market.`,
    ],
    [
      has("sg-1"),
      `student: [curious] Who’s playing this?
      barista: [smug] A friend of the house.
      student: [warm] My foot’s moving. I didn’t tell it to.`,
    ],
    [
      has("sg-1"),
      `loss: [calm] This song goes down and then it comes back up.
      fomo: [surprised] You’re smiling.
      loss: [shy] I’m not. It’s the bass.`,
    ],
    [
      has("pg"),
      `student: [happy] Stapled! STAPLED!
      calm: [warm] Good.
      student: [surprised] ... With a full stop?`,
    ],
  ],
  crossroad: [
    [
      null,
      `keeper: [tired] ... four, five. Who’s that in black?
      sebas: Good evening.
      keeper: [calm] ... Six. Seven.`,
    ],
    [
      null,
      `keeper: [curious] Is it true you’ve got a street where nobody sleeps?
      sebas: We sleep. In shifts.
      keeper: [laughing] So do the goats!`,
    ],
    [
      but("r2", "r3"),
      `ciri: [curious] Which way smells of bread?
      sebas: East. That’s the mill.
      ciri: [happy] I like a world you can steer by nose.`,
    ],
    [
      but("rd-on", "rd-up"),
      `driver: [worried] Do you come here often?
      keeper: [laughing] Are you talking to me or the cow?
      driver: [shy] ... Whoever answers first.`,
    ],
    [
      has("gt"),
      `keeper: [happy] Eleven! Every night, eleven!
      sebas: She’s looking at the forest.
      keeper: [angry] ELEVEN. LOOK AT ME.`,
    ],
    [
      has("r6"),
      `rider: [curious] What do I do if one runs?
      keeper: [calm] Walk after it.
      rider: [surprised] Walk?
      keeper: [warm] It’s a goat, not a war.`,
    ],
    [
      has("r6"),
      `rider: [happy] It’s snowing!
      keeper: [laughing] That’s rice flour. From the mill.
      rider: [warm] ... It’s WARM snow.`,
    ],
    [
      has("lt"),
      `keeper: [calm] There. Five lights over the trees.
      sebas: Did you light them, or did she?
      keeper: [warm] Same thing, tonight.`,
    ],
  ],
  forest: [
    [
      but("r3", "r4-met"),
      `ciri: [worried] The birds have stopped.
      sebas: Maybe they’re asleep.
      ciri: [calm] Maybe. Walk a bit closer to me.`,
    ],
    [
      but("r3", "r4-met"),
      `sebas: Do all forests have a “big old oak where it happens”?
      ciri: [laughing] All of them! It’s practically a law!`,
    ],
    [
      but("r6-on", "r6-won"),
      `ciri: [calm] How’s the sword?
      sebas: Heavy. Shiny. I’m holding it like a laptop.
      ciri: [laughing] Other way up, and you’re perfect!`,
    ],
  ],
  hill: [
    [
      null,
      `stars: [calm] That’s Mars. That one’s a plane. That one’s your street.
      sebas: Which one’s brightest?
      stars: [warm] Tonight? The street.`,
    ],
    [
      null,
      `stars: [excited] Did you see that?
      sebas: See what?
      stars: [sad] It’s gone. It took four billion years to get here and you were looking at your SHOES.`,
    ],
    [
      null,
      `sebas: How far is that one?
      stars: [calm] You’d need a really good motorbike.`,
    ],
    [
      but("rd-up", "rd"),
      `driver: [calm] ...
      stars: [curious] Is he all right?
      sebas: He’s seeing it.
      stars: [warm] Oh. First time. Leave him be.`,
    ],
    [
      has("st"),
      `stars: [happy] Waluku’s up.
      sebas: Time to plough?
      stars: [laughing] Time for TEA! But it’s the same feeling!`,
    ],
  ],
  mill: [
    [
      but("t1", "t2-on"),
      `theresa: [happy] Is there any broth left?
      sebas: You drank it.
      theresa: [laughing] I did, didn’t I!`,
    ],
  ],
};
