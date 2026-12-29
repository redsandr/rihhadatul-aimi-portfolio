// What people say in the longer missions (see roads.js), in the same small
// language as talk.js. All of it is fiction and all of it is written for this
// game; the guests stay in character but nothing is quoted from their games.
import { BROUGHT, LAMPS, MAPPED, SUPPER } from "./awal.js";
import { late } from "./pace.js";

// A talk that isn't in the story any more. What somebody has heard is kept by
// number, so its place stays taken.
const GONE = [() => false, "..."];
const has =
  (...ids) =>
  (k) =>
    ids.every((id) => k.flags.has(id));
const but = (yes, no) => (k) =>
  [yes].flat().every((id) => k.flags.has(id)) && !k.flags.has(no);
const several = late;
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
  nurse: {
    key: [
      [
        but("r4", "r5-nurse"),
        `[tired] If it’s a headache, the pharmacy’s open. If it’s ...
        > It’s ribs. It’s not me. She can’t stand up.
        [worried] Right. Is she breathing all right? Talking?
        > She’s making jokes.
        [calm] Good. That’s breathing AND talking. Where?
        > In the forest. In a tent. I couldn’t carry her any further.
        [surprised] ... In the forest.
        ? I can explain. => [calm] Afterwards. Ribs first.
        ? Please. => [calm] You don’t have to say please. You’ve got it all over your face.
        [calm] I’ve got honey, tape and a torch in here. I need something for the swelling. Fresh turmeric, a lot. And one long clean cloth, not a bandage, those stretch. Do you know anybody?
        > I know a man. And a miller.
        + r5-nurse
        [warm] Of course you do. I’m coming with you. Walk, I’ll keep up. I walk eleven kilometres a night.`,
      ],
    ],
    rest: [
      [but("r5-nurse", "r5"), "Turmeric and a clean cloth. Then show me the way."],
    ],
  },
  // ------------------------------------------------------------------- Ciri
  ciri: {
    key: [
      [
        but("case-ciri", "r1-on"),
        `[curious] You’re walking over here like a man with a question.
        > Have you eaten?
        [surprised] ... People usually start with the sword.
        > I’ll get to the sword. You’ve been on your feet all night.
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
        + r1
        [curious] Your cook’s waving at you. ... He’s trying not to look as if he’s waving at you.`,
      ],
      LAMPS,
      MAPPED,
      [
        (k) => k.flags.has("r3-sign") && k.flags.has("sp2") && !k.flags.has("r3"),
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
        [warm] Stay on the path. If you hear a horn, get behind a tree. If I tell you to run, you RUN, Sebas. Say it.
        > If you tell me to run, I’ll argue first.
        [laughing] ... Gods. You’re exactly like the others.`,
      ],
      [
        but("r3", "r4-met"),
        `[scared] Behind me. Now.
        > He’s got antlers. That’s... a lot of antlers.
        [calm] He’s from where I’m from. He’s been behind me for years. I thought I’d lost him.
        > What does he want?
        [angry] Me. Not you. If I keep him busy, you can get past.
        ? And leave you here? => [surprised] Sebas...
        ? No. => [warm] ... Idiot. Lovely idiot.
        > We leave together or we don’t leave.
        [worried] Then don’t try to WIN. Nobody wins this. Just don’t be where it lands.
        + r4-met
        [angry] When he lifts it over his head, you can’t stop that. Not with a stick. You MOVE. Ready?`,
      ],
      [
        but("r4-down", "r4"),
        `[tired] Don’t. Don’t lift me. Ribs.
        > You hit him six times. I counted. It didn’t even scratch him.
        [angry] Silver. It’s made for other things. On that armour it’s a spoon. I needed plain iron, and mine’s hanging on a wall a world away.
        > You packed the wrong sword.
        [laughing] Ow. Don’t. Yes. I packed the wrong sword.
        > Is he gone?
        [tired] I threw him back through, and it shut. He’ll find another one. He always finds another one. Not tonight, I hope.
        > You can’t walk to town like this.
        [calm] No. You had an old camp on that map. North-east.
        > Up the path. It isn’t far.
        ? Tell me what you need. => [calm] ... Thank you. Nobody ever skips the arguing.
        ? I’m not leaving you on your own up there. => [tired] Yes you are. I can’t sew my own back, Sebas.
        [tired] Somebody who knows about ribs. And iron, if anybody on your street has any with an edge.
        > There’s a nurse on my street. She’s always up.
        [warm] Of course there is. Of course she is.
        + r4
        [calm] Then get me to that camp, and go and get her. I’ll be there when you’re back. I promise. I can’t do anything else.`,
      ],
      [
        and(has("r5-nurse", "r5-kunyit", "r5-iron"), and(no("r5"), no("r5-tend"))),
        `[surprised] ... You came back.
        > I said I would.
        [tired] People do say that. Then they come back with an army, or they don’t come back.
        > I came back with a nurse.
        nurse: [calm] Evening. Don’t get up. Where does it hurt most, and where are you pretending it doesn’t?
        [surprised] ... Left side. And the arm. It’s nothing.
        nurse: [calm] There it is. Sebas, you’ve got steady hands. You do the arm, and I’ll tell you how.
        + r5-tend
        [tired] I like her. She’s terrifying.
        nurse: [calm] Water first, and boiled. There’s a pot by the tent.`,
      ],
      [
        and(has("r5-tended"), no("r5")),
        `[sad] I lay here and I thought, he’s home by now. He’s got a lamp and a kettle. And I was glad. I was honestly glad. And I hated it.
        > I was at the mill, asking for a sword.
        ~ land
        > Theresa says it belonged to a soldier who paid for flour with it and never came back for the flour.
        [surprised] It’s plain. It’s a bit rusty. The balance is... oh. Oh, it’s GOOD. Someone cared about this.
        nurse: [worried] Nobody’s swinging anything. Those ribs need weeks.
        [calm] It’s only for the way home. Here, Sebas. You carry the silver one, then. I can’t manage two.
        > I’ve never... I model swords. On a screen.
        [laughing] Then you know which end’s which! That’s half of it! It’s a loan. Mind the edge.
        nurse: [calm] She can sleep here, a little. Then a real bed, in town. Slowly, on somebody’s arm.
        > I’ll bring her.
        + r5
        nurse: [warm] I’ve got to get back. There’s a man in the flats who only takes his pills if I stand there. ... You did that well. The arm.`,
      ],
      [
        but(["r5", "wt-up", "r6-parry"], "r6-on"),
        `[tired] A tent’s no place to be when he comes looking. I can walk. If it’s slowly.
        > The nurse said a bed.
        [calm] Then town. Give me your arm. ... No, the other one. You take the outside.
        + r6-on`,
      ],
      [
        and(has("r6-home", "sp3", "al"), and(no("r6-ask"), no("r6"))),
        `[calm] I want to go back up there. To the camp.
        > Now? You’ve only just sat down.
        [calm] I know. It’s a very good chair.
        [curious] It felt thin there. The air. If there’s a way home anywhere round here, that’s where I’d look. I only want to look.
        ? I’ll come with you. => [warm] I was hoping you’d say that before I had to ask.
        ? What if there isn’t one? => [calm] Then we’ve had a walk, and I’ll be back for whatever’s left on that grill.
        (I knew what had been up there. I’d known since the fire.)
        cook: [shy] You’ll be back, though. For the grill.
        [warm] I’d never leave your grill on purpose.
        + r6-ask
        [calm] Whenever you like. I’ll walk where you walk. I’m not in a hurry, for once.`,
      ],
      [
        but("r6-ask", "r6-told"),
        `[excited] I didn’t do anything! I only stood here! It’s just THERE!
        > Ciri. Wait. Before you go any nearer.
        [curious] What?
        > I’ve seen it before. The stone. It opened while you were asleep.
        [calm] ... While I was asleep.
        > I counted the notches. I got as far as your shoulder. Then I put a log on the fire, and it went out. You asked me if anything had happened, and I said it was quiet.
        [sad] I asked you to wake me.
        > I know.
        [angry] I drew it for you. On the GROUND. So that you’d know.
        ? I was afraid you’d go. I’m sorry. => [sad] I might have. I could hardly stand up. I might have looked at it and lain down again.
        ? I haven’t got a good reason. I’m sorry. => [sad] No. You haven’t. ... I might not even have gone. I could hardly stand up.
        [angry] But I’d have LOOKED, Sebas. It was mine to look at.
        > Yes.
        [sad] Do you know how many people have decided things for me? Kindly? I’d got so used to you not being one of them.
        (She didn’t shout it. I’d have liked it better if she had.)
        + r6-told
        [calm] Don’t say anything for a minute. Just stay there.`,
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
        `[calm] It’s soft. It’s made for things without a coat of iron on. I kept hitting him with it anyway. You do, when it’s what you’ve got.`,
        has("r4"),
      ],
    ],
    rest: [
      [
        but("r1-on", "r1-sit"),
        "I’m sitting. I’m being very normal about it. You said something about satay.",
      ],
      [
        but("r1-sit", "r1"),
        "I’m waiting for the broth. I’m being very good about it.",
      ],
      [
        but("r2-on", "has-map"),
        "The archive, the coffee man, the one who says “hm”. Three pieces. I’ll guard the table.",
      ],
      [
        (k) => but("r2", "r3")(k) && !k.flags.has("sp2"),
        "Supper first. All of them. I’m not walking into a wood on a promise and one stick of satay.",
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
        "Your nurse. And iron, if there is any. I’m not going anywhere, for once.",
      ],
      [but("r6-on", "r6-won"), "Slowly. You take the outside."],
      [(k) => but("r6-home", "r6-ask")(k) && !k.flags.has("sp3"), "I’m sitting down. Doctor’s orders. Nurse’s. She’s worse."],
      [but("r6-ask", "r6-told"), "Up past the oak. I’m right beside you."],
      [but("r6-told", "r6"), "Give me a minute."],
    ],
  },

  // -------------------------------------------------------------- Sebastian
  sebastian: {
    key: [
      [
        but("w1-sit", "w1"),
        `[calm] Two exits. Window behind the bar. One guy who shouts about stocks. ... Okay. I can sit here.
        > I live across the road. I’ve never once sat down in here.
        [smug] And you’re still alive. Maybe that’s the trick.
        barista: [curious] Black, for you. I’m guessing. And for the gentleman with the face?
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
        [curious] Those four at the next table. You hear them? “Everybody.” That’s six times now.
        > They’re talking about a share.
        [calm] They’re talking about being scared. You do that for a living, right? Go on. Tell me who’s got a reason.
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
        `[surprised] So let me get this straight. Something in iron, with antlers, came out of a hole in the air.
        > And went back in. And it shut.
        [curious] And the postman?
        > He was sitting next to the path. He had nothing to do with any of it.
        [tired] They never do. ... You know what, I’ve closed weirder.`,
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
        but("w1-go", "w1-in"),
        "Walk with me. I’m going to do something reckless. I’m going to sit down.",
      ],
      [but("w1-in", "w1"), "Seat’s free, kid. It’s the one with the view of both doors."],
    ],
  },

  // ---------------------------------------------------------------- Theresa
  theresa: {
    key: [
      BROUGHT,
      SUPPER,
      [
        but("r4", "r5-iron"),
        `[worried] You’ve got leaves in your hair and blood on your sleeve. Whose is it?
        > Ciri’s. She’s alive. There’s a nurse going up to her with me. We need something clean to bind her with, and I need... Theresa, do you have a sword?
        [surprised] Do I have a... Sit. Breathe. Then say it again.
        > Something came after her. In armour. Her own sword slides off it. She says plain iron.
        [calm] ... I had a night like that once. I ran for help as well. Nobody was left to give me any.
        ? I shouldn’t have asked you. => [angry] You SHOULD have. Who else would you ask? That’s what I’m HERE for.
        ? Did you find somebody, in the end? => [sad] I found one. Half dead, in the mud. I put him in a barrow. So I know about carrying people, Sebas.
        ~ land
        [calm] Here. It’s hung over the mill door for years. A soldier paid for his flour with it and never came for the flour. I kept the edge on. I don’t know why. I suppose I was keeping it for tonight.
        > It’s heavy.
        [warm] It’s meant to be. You shouldn’t be able to lift one without noticing.
        + r5-iron
        [worried] There’s a clean cloth round the handle, a long one, for her ribs. There’s yarrow folded into it. It stops the blood. Which wood is it?
        > North of the crossroad. There’s one path, up to a big oak.
        [worried] One path. A big oak. I’ve just lit a new candle, Sebas. I’ll expect you both before it’s down.`,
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
      GONE,
      GONE,
      [
        but("r4", "r5-kunyit"),
        `[worried] Bang, you’re grey. You look like yesterday’s charcoal. Sit.
        > I can’t. Ciri’s hurt. The nurse needs turmeric, fresh. A lot.
        [scared] ... Hurt how? No. Don’t tell me. Here. HERE. Take the root, not the powder. The powder’s for people who aren’t in a hurry.
        > How much do I owe...
        [angry] Finish that sentence and I’ll cry in front of customers. She asks for TEN, Bang. And then she asks if there’s more! You know how quiet it is tonight?
        ? She’ll be back for more. => [warm] Ten for the lady, then. I’ll have them ready before she sits down.
        ? The nurse knows what to do. => [calm] She does. She did my hand last Ramadan. Everything you own is going to be yellow, though. Tell the lady I’m sorry about the shirt.
        + r5-kunyit
        [worried] Run. And eat this while you run. Don’t look at me like that, it’s ONE stick.`,
      ],
      [
        and(several(1), has("sa"), no("gr-on")),
        `[worried] Bang Sebas. BANG SEBAS. Twenty on the grill, a queue to the mailbox, and my nephew’s at home with a fever and a cartoon.
        > What do you need?
        [scared] A second pair of hands. With the hands I’ve got, I can turn OR I can shout. I can’t do both. I’ve tried. I shouted at the beef.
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
        [happy] Take it. A map in a drawer is only a rectangle. Bring me the story back, though. In ink. NOT green.
        [curious] And you read filings, don’t you? Three typed answers came in with the post. They all say “according to the filing”. Nobody’s looked.
        > I’ll look.
        [warm] They’re on the reading desk. Stamp nothing.`,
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
        [warm] “Good.” With a full stop. She doesn’t give those out.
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
    name: "The postman",
    key: [
      [
        but("r6-won", "r6-rider"),
        `[scared] The... with the horns. Has he gone?
        > He’s gone. It’s shut behind him.
        [worried] I only stepped off the path. It went white, and when I could see again there was no path. So I sat down, and I said the street names. In order. All of them.
        ciri: [calm] That’s a good trick. Can you stand?
        [calm] I believe so. If I hold on to something. ... My bag. I had a bag.
        ? We’ll look for it later. You first. => [surprised] ... Me first. Yes. Nobody ever says it in that order.
        ? What’s in it? => [calm] Post. Only post. ... I have never once in my life said “only” about it.
        > You’re the postman.
        [calm] I was on the last stretch, to the goats. I have walked it a thousand times. It takes eleven minutes.
        [tired] Would you go with me as far as the lamps? I know the way. I would like not to know it by myself.
        > Of course.
        ciri: [warm] I’m slow tonight as well. We’ll be slow together.
        + r6-rider
        ~ heart
        [warm] Then nobody has to apologise.`,
      ],
      [
        but("r6", "pk-on"),
        `[warm] Look. I have got as far as the goats. Eleven minutes. Today it was forty.
        > How are the hands?
        [calm] Warm. The keeper makes me hold a cup until I stop thanking her.
        [worried] I wanted to ask you something. I hear them, from here. When the wind is north. Dogs, but not anybody’s dogs.
        > The rider’s. They’re still in there?
        [sad] I counted the howls. Twelve. There are four houses on the other side of that wood, and I have post for all four.
        ? I have the silver sword. => [surprised] You have a... Yes. Of course. I saw you. I had my eyes shut, but I saw you.
        ? You don’t have to go in there. => [warm] ... Thank you. I would go. But my feet have asked me not to.
        + pk-on
        [calm] They sing round the big oak. First three, then four, then the rest.`,
      ],
      [
        but("pk-won", "pk"),
        `[calm] It is quiet.
        > All twelve.
        [sad] ... They only ever ran because he ran. I heard that in it. I am glad it has stopped. For them as well.
        > Your bag turned up.
        [surprised] Eleven had it. The goat. She has eaten the strap, and one electricity bill.
        ? I hope it wasn’t mine. => [laughing] It was the guard’s. He has thanked her.
        ? Is the rest all right? => [happy] Wet, and in order. I checked it three times.
        [calm] There was a card right at the bottom, from before my time. For a birthday. The address is gone. The depot said, throw it away.
        > And you kept it.
        [shy] I thought I would give it to somebody who looked as if they needed one. If you do not mind that it is not yours.
        + pk
        > It isn’t my birthday.
        [warm] It is years late. It is bound to be somebody’s.`,
      ],
    ],
    chat: [
      [
        has("r6"),
        `[curious] That smell, from the street. It gets here when the wind is west.
        > Satay.
        [happy] I sat in that wood and I smelled it the whole time. That is how I knew which way was south.`,
      ],
      [
        has("r6"),
        `[calm] I keep waiting to be cold.
        > And?
        [warm] There is a goat on my foot. There is always a goat on my foot.`,
      ],
      [
        has("pk"),
        `[happy] There was a second card! Stuck to the first one! I gave it to the woman on the hill!
        > Was it her birthday?
        [laughing] NO! In JUNE! She cried anyway!`,
      ],
    ],
    asks: [
      [
        "Do you remember much of it?",
        `[calm] White. And the street names. I got as far as yours, each time, and then I began again.`,
      ],
      [
        "Did you see him? The rider?",
        `[sad] He went past me as if I were a tree. I have never been so glad to be nobody.`,
      ],
      [
        "What’s your name?",
        `[shy] You know, in all these years, people have only ever asked if there is anything for them. ... Ask me again some time. I would like to get used to the question.`,
      ],
    ],
    rest: [
      [but("pk-on", "pk-won"), "The big oak. Three, then four, then the rest. Please be careful."],
      [but("r6-won", "r6-home"), "Slowly is quite all right."],
      [null, "I am holding the gate. I LIKE holding the gate."],
    ],
  },
};

// ---------------------------------------------------- overheard along the road
export const overheard = {
  street: [
    [
      but("r2", "r4-met"),
      `cook: [worried] Where are you taking my best customer?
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
      but("w1-go", "w1-in"),
      `photographer: [surprised] Is he... going INSIDE somewhere?
      sebastian: [tired] Don’t make it weird.`,
    ],
    [
      but("w1-go", "w1-in"),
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
