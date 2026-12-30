// How a neighbour becomes a friend. Three stamps: they know his name, they
// trust him with theirs, and he gives them the one thing they needed. Talking
// only tells him what that is. Helping, and turning up, is what counts.
// With somebody who has `comes`, the third one isn’t his to earn: it is there
// once they have come to him, without being asked (town/visitors.js).
//   comes  what the notebook says about that stamp until then
//   does   what they do for him by themselves, once it has happened: [flag, text]
//
// The names are fiction. Lines use the same marks as talk.js, plus
//   ?! only when he's brave tonight     ?~ only when he's shy
import { late, rested, settle } from "./pace.js";
import { STAGES, bond } from "./lyusha.js";

const has = (...ids) => (k) => ids.every((id) => k.flags.has(id));

export const friends = {
  cook: {
    name: "Bang Zul",
    favour: ["gr"],
    helped: has("gr"),
    hello: `[happy] Two portions, extra sauce, rice on the side, and you forget the rice!
      > You know my order.
      [laughing] I know EVERYBODY’S order! I don’t know anybody’s name. It’s a terrible system.
      > I’m Sebas.
      [excited] Sebas! Bang Sebas! See, now I can shout it.
      ?~ Please don’t shout it. => [warm] I’ll shout it quietly.
      ? You can shout it. => [laughing] BANG SEBAS! TWO, EXTRA SAUCE! ... Oh, that’s good. That carries.`,
    ask: "Grill with you while it’s busy",
    go: `[excited] Eight orders, no notes. They shout, you grill, I stand here with my hands in my pockets. It’s killing me already.
      > You could sit down.
      [scared] SIT DOWN?`,
    set: "Tie the apron",
    trust: `[tired] Whew. ... You know what I did while you were grilling?
      > You breathed on my neck.
      [laughing] For ONE minute! Then I went round the back. I had a drawer open.
      [shy] My nephew painted me a sign. Look at the back of it. No, the small letters.
      > “For Uncle Zul. So people know it’s yours.”
      [sad] I told him the flame was crooked. That’s what I said. To a boy with paint in his hair.
      ? Then hang it crooked. => [warm] ... Crooked. Yes. That’s how a flame goes, isn’t it.
      ?! I never told anybody I was proud of them either. => [warm] No. We feed them and hope they can taste it.
      [calm] Zul. That’s me. Bang Zul. Nobody’s used it since my mother.
      + name-cook
      > Your fan’s falling apart, Bang Zul.
      [laughing] That fan is older than you! They don’t weave them like that any more. Only out past the crossroad, and I can’t leave the coals.`,
    gift: {
      id: "fan", name: "A new bamboo fan", scene: "crossroad", x: 172, y: 274, mark: [172, 236],
      verb: "Take a bamboo fan", sound: "leaves",
      text: "Woven tight, still green at the edge. I left money on the step, and a note with the VAT.",
      note: "For somebody whose old one is mostly tape.",
      looks: ["One wave of it moves the whole room’s paper. I’ve apologised to the paper."],
    },
    give: `> I was at the crossroad. This was on a step, looking for work.
      [surprised] ... That’s a proper one. That’s a PROPER one, look at the edge!
      ~ smoke
      [excited] FEEL that! The coals sat up! They sat up like a class when the teacher walks in!
      [warm] The old one I’m giving to my nephew. He starts on Tuesday. I’ll be standing over there. By the sea. With my back turned.
      ?! I’m proud of you, Bang Zul. => [sad] ... It’s the smoke. It’s the SMOKE, Bang Sebas.
      ? What if he burns it? => [laughing] Then he burns it! I burned it for six years!`,
    comes: () => "That one isn’t up to me.",
    does: [
      ["zul-came", "He leaves the grill if he hasn’t seen me for a while. He never leaves the grill."],
      ["zul-road", "After a few days away, he’s got something wrapped for my pocket. It helps when a fight goes badly."],
    ],
    page: {
      quiet: "He’s got his fan, and he doesn’t need anything from me. I’ll see him when I see him.",
      before: "Knows my order by heart, and has never once asked who’s eating it.",
      need: "He’s one pair of hands short tonight.",
      time: "He doesn’t need more help. He needs somebody to stand next to him when it’s busy.",
      talk: "He’s got something in a drawer. I think he wants me to ask.",
      seek: "His fan is held together with tape. Good ones are woven out by the crossroad, near the hut.",
      have: "The fan’s in my bag. It keeps moving my receipts.",
      end: "His nephew starts on Tuesday. He’s going to stand by the sea with his back turned. I’ll stand there too.",
      wait: "He’s fine for now. Loud, but fine.",
    },
    again: ["[laughing] {n} out of eight! The queue asked if you’re married!", "[excited] {n}! My eyebrows are taking the rest of the night off!"],
  },

  barista: {
    name: "Hamdan",
    favour: ["sg", "cups"],
    helped: has("sg"),
    hello: `[calm] Black, no sugar, by the window, back to the wall.
      > Is that a coffee or a diagnosis?
      [happy] It’s a guess. I’m right nine times out of ten. I’ll start you a tab. What do I write on it?
      > Sebas.
      [warm] Sebas. ... That’s quicker than “black jacket”.
      ? I might not come back. => [calm] Then it’s a short tab.
      ?~ I was going to pay. => [warm] I know. You look like somebody who’d walk back to say so.`,
    ask: "Build him a beat only he can hear",
    go: `[curious] One pair of headphones. They were his. I wear them, you press.
      > I won’t hear it.
      [happy] No. You’ll have to look at me. People don’t, usually. They look at the cup.`,
    set: "Hand him the headphones",
    trust: `[warm] ... Don’t say anything for a second.
      ...
      [sad] That was his tempo. I didn’t tell you that. You got it off my foot.
      > Whose?
      [calm] A friend. He made tapes here, after closing. Then one night he said “see you tomorrow”. Nine years. I keep his cup on the top shelf.
      > And yours?
      [shy] Mine’s next to it. He painted both. “HAMDAN”. I’ve never drunk out of it. It felt like starting without him.
      + name-barista
      ? Hamdan’s a good name for a cup. => [laughing] It’s a terrible name for a cup. It has to be a big cup.
      ?! Maybe he’d like it if you started. => [sad] ... Maybe he would. Maybe he’s been waiting for me to.
      [calm] The radio plays one song and the news. If there were a tape in this town with something new on it, I’d know where to put it.`,
    gift: {
      id: "mixtape", name: "A tape for Hamdan", scene: "home", x: 214, y: 316, mark: [172, 272],
      verb: "Record a tape for Hamdan", sound: "tape",
      text: "Side A, a beat. Side B, the street at quarter past two, with the window open. I wrote his name on it, not mine.",
      note: "Side B is just the street, with the window open.",
      looks: ["If you hold it to your ear you can’t hear anything. I did it anyway."],
    },
    give: `> It isn’t him. It’s only me, and the street outside.
      [surprised] You wrote “Hamdan” on it. In capitals. Like the cup.
      ~ tap
      [calm] ... That’s the kettle. That’s MY kettle. You recorded my kettle?
      > You can hear it from my window. Every night. I thought you should know somebody does.
      [sad] ... I’m going to wash two cups. Don’t look at me while I do it.
      ?! I’ll look. You told me to. => [warm] ... Yes. All right. Look, then.
      ? I’ll look at the cup. => [laughing] That’s my line.`,
    page: {
      before: "Answers every question with coffee. Pours like a man with all night.",
      need: "The regulars, the radio, the silence after closing. He always needs one small thing done.",
      time: "He wants to hear what I make. Only him, on one pair of headphones.",
      talk: "He went quiet with the headphones on. That wasn’t the coffee kind of quiet.",
      seek: "He’d like one tape with something new on it. I’ve got a recorder at home, by the console.",
      have: "His tape’s in my bag. Side B is only the street.",
      end: "He washed two cups. One of them says HAMDAN. It’s wet inside.",
      wait: "He’s polishing a glass that’s already clean. He’ll ask when he’s ready.",
    },
    again: ["[happy] That one’s got rain in it. Leave it on.", "[warm] My foot liked it. I’m still deciding."],
  },

  courier: {
    name: "Fikri",
    favour: ["xp", "box"],
    helped: has("xp"),
    hello: `[scared] Name name name! Sorry! I need a name! Not for you, for the form! For receiving! In general!
      > Sebas.
      [surprised] ... You just SAID it. Nobody just says it. They say “leave it by the door”.
      > You can still leave it by the door.
      [happy] I’ll leave it by the door, for SEBAS. That’s so much better! That’s a person!
      ? What’s the hurry? => [worried] I don’t know! Nobody’s ever told me! It just says TODAY on everything!
      ?~ I’m usually in. => [curious] I know. Your light’s always on. I thought the lamp was broken.`,
    ask: "Do a delivery round together",
    go: `[scared] On the bike? BOTH of us? Then who’s running?
      > Nobody. You sit. You point.
      [surprised] ... I’ve never seen the street go past. It’s always me going past the street.`,
    set: "Get the parcels",
    trust: `[laughing] We passed MYSELF! There’s a corner where I always trip, and we just WENT PAST IT!
      > You were laughing the whole way.
      [shy] Was I? ... I had a parcel for my father once. Same town. I ran so fast I’d left before he got to the door.
      [sad] I saw him in the mirror of a car. He was holding it and looking at the wrong end of the street.
      ? So ring twice. => [worried] And then stand there? And then he... opens it? With his whole face?
      ?! I post things and run, too. It’s one letter. => [curious] ... Is it heavy? The ones you don’t send are always heavy.
      [warm] Give me your receipt. No, I’M signing. I never sign. There. F, I, K...
      > Fikri.
      + name-courier
      [happy] Fikri! It fits in the box! I always thought it would be too long for the box!
      > Your hands are freezing, Fikri.
      [laughing] They’re not freezing, they’re FAST. ... They’re freezing. Anybody with a motorbike has better gloves than me.`,
    gift: {
      id: "ridegloves", name: "Motorbike gloves", scene: "gallery", x: 1010, y: 236, mark: [1010, 190],
      verb: "Take my old riding gloves", sound: "cloth",
      text: "I bought these for a winter that never comes here. They still smell like the shop.",
      note: "Mine, from before I learned to fall off slowly. Hardly worn.",
      looks: ["Two sizes too brave for me. They’ll fit somebody who runs."],
    },
    give: `> These need delivering.
      [excited] I’m on it! Where to? What’s the... there’s no address. Sebas, there’s no ADDRESS!
      > It says Fikri. On the tag.
      [surprised] ... It’s for me?
      ~ hop
      [sad] Nobody’s ever... I bring ALL the... hold on. I don’t know how you do this part. Do I sign?
      ? You just open it. => [warm] I just open it. ... So that’s what they’re all doing, on the other side of the door.
      ?! Now go and ring your father’s bell. Twice. => [scared] Twice. ... With gloves on. So he can’t see them shake.`,
    page: {
      before: "Runs everywhere. I’ve only ever seen him from behind.",
      need: "Too many parcels, two knees, one of them resigned.",
      time: "He’s never once been a passenger. I’ve got a bike with room on it.",
      talk: "He got off the bike and forgot to run. He’s got something to say.",
      seek: "His hands are frozen. I’ve still got riding gloves, by my desk in the gallery.",
      have: "The gloves are in my bag, tag on. The tag says Fikri.",
      end: "He’s practising ringing a bell and then not running. He’s up to four seconds.",
      wait: "He’s ahead of himself tonight. Give it a while.",
    },
    again: ["[excited] {n} seconds! I didn’t trip ONCE!", "[laughing] {n} seconds, and I waved at a dog!"],
  },

  nurse: {
    name: "Kak Mutia",
    favour: ["umbrella"],
    helped: has("umbrella-back"),
    hello: `[tired] If you’re bleeding, sit. If you’re not bleeding, also sit.
      > I’m fine. I’m Sebas. I live over there.
      [curious] The window that’s always on. Third night this week I’ve used it to find my keys.
      ? You’re welcome? => [laughing] I’ll send the lamp a card.
      ?~ I can turn it off. => [warm] Don’t you dare. It’s the only thing in this street that’s still up when I am.
      [tired] I’d tell you my name but it’s on the badge, and the badge is in the other coat. Everything’s in the other coat.`,
    // The one person he let down. It happens whatever the player does.
    late: `[calm] Sit down, Sebas. No, I’ll stand.
      I opened my umbrella. There’s a bent rib. It wasn’t bent in March.
      > ...
      [calm] So I asked at the warung who’s had it. And he said the man in the black jacket borrowed it, one wet night in April. He saw my name on the tag. He said, “I’ll take it to her tomorrow.”
      ? I forgot. => [sad] No. You didn’t. You put it back in the stand, where you wouldn’t have to look at it.
      ? It was me. => [sad] Yes. ... Thank you for not making me say it.
      ?! I was ashamed it was late. So I made it later. => [sad] ... That’s the most honest thing anybody’s said to me this week. I’m still angry.
      [tired] It rained that whole month. I walked home in it. After twelve hours. I had a fever for three days, and bed four kept asking where I was.
      [sad] It isn’t the umbrella. It’s that you KNEW whose it was.
      + nurse-hurt
      > Let me take it. I’ll mend the rib.
      [tired] ... Take it. Don’t say tomorrow.`,
    hurt: ["[tired] I’m walking. By myself, for a bit.", "[calm] Is it mended? ... Then we’re not finished yet, you and me."],
    ask: "Walk her home, under the umbrella",
    go: `[warm] It’s four hundred metres. I’ve done it asleep.
      > Then do it awake once.
      [happy] ... Slowly, then. If you walk ahead, you get wet. Those are the rules.`,
    set: "Hold the umbrella",
    gift: {
      id: "mended", art: "umbrella", name: "The grey umbrella, mended", scene: "home", x: 118, y: 262, mark: [86, 210],
      verb: "Mend the umbrella", sound: "stamp",
      text: "One rib, two splints and fishing line. I opened and closed it forty times. Then I stopped, because she said don’t say tomorrow.",
      note: "The third rib is stronger than the others now.",
      looks: ["Her name’s on the tag. It was always on the tag."],
    },
    give: `> It’s today.
      [surprised] ... You did it already?
      > Third rib. It’ll outlive the other seven.
      ~ tap
      [calm] It opens. ... It didn’t even squeak. You oiled it.
      ? I’m sorry you walked home wet. => [sad] ... That’s it. That’s the one I was waiting for. Not “sorry about the umbrella”.
      ?! I’m sorry. I knew, and I did nothing. => [warm] Yes. ... You know how rarely people get to the end of that sentence?
      [tired] I’m still a little angry. It’ll be gone by Friday. I’m told there’s a Friday.
      > What does the badge say?
      [warm] Here. Look. I went and got the other coat. “Mutia.” The drawing’s from bed four. That’s me. I’m the one with the arms.
      + name-nurse`,
    trust: `[calm] This is my door. We’re dry. Both sides.
      > I matched your steps.
      [warm] I noticed at the second lamp. I walk slowly because the ward’s fast. If I get home too quickly, I bring them all in with me.
      ? Tell me one of them. => [sad] ... Bed four. He draws. He’s eight. He asked if the rain can get lost.
      ?! You can bring them in. I’ll carry half. => [sad] ... Nobody’s ever offered to take half. They always say “leave it at work”.
      [happy] Next time it rains, I’m knocking on your window. Not for help. For company.
      + nurse-word`,
    comes: (flags) => (flags.has("nurse-word") ? "She said it. Now it’s up to the weather, and to her." : "That one isn’t up to me."),
    does: [
      ["mut-rain", "When it rains and I’m at home, she knocks. She doesn’t need anything."],
      ["mut-patch", "She doesn’t let me walk past with a cut on my face. After a plaster I last a bit longer in the next fight."],
    ],
    page: {
      quiet: "She said next time it rains she’ll knock on my window. I’ve been hoping for clouds.",
      before: "Off shift, walking slowly on purpose.",
      need: "She lost a grey umbrella in March, and she’s let it go. She hasn’t let it go.",
      soon: "She’s got it back. She keeps opening it and looking at one rib. I know which one. I’ll know what to say when it rains.",
      late: "She wants a word about the umbrella. I know what it’s about. I’ve known since April.",
      seek: "I promised to mend her umbrella. It’s on the bench at home, under the press. She said don’t say tomorrow.",
      have: "It’s mended. Now the hard half.",
      time: "She’d let me walk her home. Slowly. That’s the whole point of it.",
      talk: "We’re at her door. She hasn’t gone in yet.",
      end: "It rained, and she knocked. She didn’t need anything. I keep thinking about that.",
      wait: "She’s asleep on her feet. Later.",
    },
    again: [],
  },

  guard: {
    name: "Pak Ramli",
    favour: ["owl", "night"],
    helped: (k) => k.flags.has("owl") || k.flags.has("case-night"),
    hello: `[calm] Halt. State your name and purpose.
      > Sebas. I live here.
      [surprised] ... You gave me the name. Do you know how long I’ve been asking? They just say “Pak” and walk past.
      > And the purpose?
      [curious] You don’t have to have one. I only ask because it’s on the form.
      ? I’m checking something. => [happy] A colleague!
      ?~ I’m just going to the... never mind. => [calm] The mailbox. Hm. I’ll put “never mind”.`,
    ask: "Do the round with him, one torch",
    go: `[surprised] With me? The round? The WHOLE round?
      > Four doors. I’ll take the handles.
      [happy] I’ll take the torch. If anything moves, stand behind me. If it’s an owl, I’ll stand behind you.`,
    set: "Stay close to the torch",
    trust: `[calm] Four doors, four locks. I’ve written “all quiet” two thousand times, and tonight I had a witness.
      > What else is in the log?
      [shy] That’s... nothing. That’s the margin.
      > That’s the street. That’s the lamp, and the cat on the wall. You drew this?
      [sad] I used to paint. With water, mostly. Then there was a uniform, and the uniform had pockets for a whistle and a torch and nothing else.
      ? It’s good. The lamp’s leaning. => [surprised] It DOES lean! You’re the first one who’s noticed! I’ve reported it twice!
      ?! I count things so I don’t have to look at them. => [warm] ... And I guard them. Same reason, perhaps.
      [warm] Here. Under “visitors”. I’ve never filled in this line. “Ramli. On foot. No purpose.”
      + name-guard
      [calm] If I still had paints I’d do that lamp properly. But who keeps paints. They end up in a box of lost property somewhere, under a scarf.`,
    gift: {
      id: "paints", name: "A box of watercolours", scene: "archive", x: 190, y: 236, mark: [190, 176],
      verb: "Look in the lost property", sound: "tap",
      text: "Eight little squares of colour under a scarf. Unclaimed since before the archivist started. I signed for them.",
      note: "Eight colours. The blue’s nearly finished. Somebody painted a lot of night.",
      looks: ["The lid has a mixing tray. Somebody’s old sunset is still in it."],
    },
    give: `> Lost property. I signed it out. In your name.
      [surprised] That’s... what’s the offence?
      > Open it.
      ~ light
      [sad] ... The blue’s nearly gone. Whoever had this painted nights.
      > You’ve got a lot of those.
      [happy] I have two THOUSAND of those! I have them numbered!
      ? Start with the lamp. => [warm] Leaning. I’ll do it leaning. And nobody can file a report about it.
      ?! Leave somebody in it, this time. => [shy] ... In the street? A person? ... Stand there, then. No, there. By the mailbox. You always stand there.`,
    page: {
      before: "Questions everybody who passes. Nobody’s ever answered.",
      need: "Something on a roof, or something on a monitor, is ruining his shift.",
      time: "He’s done that round alone for years. One torch lights two people.",
      talk: "He let me see the log. The margins are full.",
      seek: "He used to paint. There’s a lost property box in the archive, on the floor by the shelves.",
      have: "Eight colours, signed out in his name.",
      end: "There’s a new painting in the log. The lamp leans. Somebody’s standing by the mailbox.",
      wait: "All quiet, he says. He says it like a question.",
    },
    again: ["[happy] {n} rounds with a witness. I’m asking for a second torch.", "[calm] All quiet. {n} times now. It’s quieter with two."],
  },

  fisher: {
    name: "Pak Usman",
    favour: ["fs", "so"],
    helped: has("fs"),
    hello: `Hm.
      > Evening.
      Hm.
      > I’m Sebas.
      ... 
      ? You don’t have to say anything. => [warm] Good.
      ?~ ... => [happy] Hm. You’ll do.
      ? Is that a yes? => Hm.`,
    ask: "Fish beside him for a while",
    go: `[calm] Three. Then we stop.
      > Why three?
      Four’s greedy.`,
    set: "Pick up the rod",
    trust: `[calm] You didn’t fill it.
      > Fill what?
      The quiet. Most people fill it.
      ...
      [sad] Look at my hook.
      > ... There isn’t one. There’s no hook on your line.
      [calm] Forty years I caught things. Then she went. Then I only wanted to sit where the boat went out.
      ? And if something bites? => [happy] Then we’ve both had a surprise, and nobody’s hurt.
      ?! I go to the mailbox every night and don’t post anything. => [warm] ... Aye. I know. I’ve got a good view of it. No hook on yours either.
      ...
      [calm] Usman.
      + name-fisher
      > Pak Usman.
      Once is enough.
      ...
      [calm] My daughter found a boat. Small one. Rope’s rotten. Good rope’s hemp, not that blue rubbish. You’d need to know somebody at a mill.`,
    gift: {
      id: "rope", name: "Ten metres of good rope", scene: "mill", x: 610, y: 300, mark: [610, 262],
      verb: "Take a coil of hemp rope", sound: "cloth",
      text: "Theresa saw me looking at it and said take it. She didn’t ask what for. She asked who for.",
      note: "Hemp. Theresa says it holds longer than people do, and then she said sorry.",
      looks: ["It smells like a barn that’s been to sea."],
    },
    give: `> It’s hemp.
      Hm.
      ...
      ~ water
      [surprised] That’s a mill rope. That’s been twisted by hand. Who’s got hands like that?
      > A friend. She asked who it was for. I said a man with a boat.
      [sad] ... I haven’t been a man with a boat for a while.
      ? The boat’s called something? => [warm] Aminah. After her mother. My daughter’s stubborn about names.
      ?! Then come back and untie it with me watching. => [warm] ... Aye. That’s a job for two. One to pull, and one to let go.`,
    page: {
      before: "He’s looking at the water. The water’s looking at him. I didn’t want to interrupt.",
      need: "He thinks I should learn to wait. He may have a point.",
      time: "He doesn’t want help. He’d like somebody to be quiet next to.",
      talk: "He looked at me and then at his line. For him that’s a speech.",
      seek: "His daughter’s boat needs hemp rope, not the blue kind. Theresa has a mill.",
      have: "Ten metres of rope, over my shoulder, like I know what I’m doing.",
      end: "He’s going to need somebody to let go of the other end. I said I’d be there.",
      wait: "Hm.",
    },
    again: ["Hm. {n} kinds now.", "[happy] {n} kinds. You’re getting quiet."],
  },

  nenek: {
    name: "Nenek Salmah",
    favour: ["so", "flat"],
    helped: (k) => k.flags.has("so") || k.flags.has("case-flat"),
    hello: `[smug] You. Black jacket. Have you eaten, are you married, and why not?
      > Yes. No. I’m Sebas.
      [laughing] He answers in ORDER! Sit down, Sebas. Third one again, with details.
      ? I work late. => [smug] So does the lighthouse. It still has a keeper.
      ?~ It’s complicated. => [warm] It’s never complicated, nak. It’s only frightening.
      [happy] You may call me Nenek. Everybody does. I’ve stopped checking who’s related.`,
    ask: "One slow dance, under the lamp",
    go: `[surprised] ... Here? In my house shoes?
      > There’s a lamp. There’s a radio in somebody’s window.
      [smug] One. Slow. And if you count out loud I’m sitting down.`,
    set: "Give her your arm",
    trust: `[laughing] You counted! Your LIPS were moving!
      > Only the first eight bars.
      [warm] ... I was asked once before. Nineteen seventy-four. The hall by the harbour. He asked, and then a wave came, and he went to look at his boat.
      > And you?
      [smug] I kept the invitation. I’m not sentimental. It’s good card.
      ~ heart
      [shy] See, he wrote it out properly. “Miss Salmah.” He’d spelled it with two Ls first and scratched one out.
      + name-nenek
      ? He was nervous. => [warm] He was TERRIFIED. I’ve been cross for fifty years, and I never once thought of that.
      ?! You could ask him. He’s right there. => [laughing] In the middle of the night? With these knees? ... Is my hair all right?
      [calm] I’d need something red to wear. I’m knitting it, but I’ve run out. It has to be THAT red. The sort a miller keeps and doesn’t use.`,
    gift: {
      id: "thread", name: "Red thread", scene: "mill", x: 612, y: 330, mark: [612, 296],
      verb: "Ask for a reel of red thread", sound: "cloth",
      text: "Theresa has nine colours, and she gave me the red. “Is it for her or for him?” I said I didn’t know yet. She said good.",
      note: "Theresa’s. The same red as my pocket.",
      looks: ["I matched it against the stitches in my coat. It’s the same reel."],
    },
    give: `> Is it that red?
      [surprised] ... Hold it to the lamp. ... It IS that red. Where did you find that red?
      > A miller’s daughter had it. She wanted to know if it’s for you or for him.
      [laughing] HA! Clever girl. Is she married?
      ~ tap
      [warm] It’s for my collar. If a man’s going to look at me after fifty years, he’s going to start at the collar.
      ? He’ll say “Hm.” => [laughing] And I’ll know EXACTLY which one!
      ?! I hope somebody waits for me like that. => [sad] Don’t hope for that, nak. Hope they come and knock. And if they don’t, you go.`,
    page: {
      before: "She’s been watching me from that bench. She’s already decided something.",
      need: "She always has one errand. It’s always about somebody else.",
      time: "She taps her foot when a radio plays. In house shoes. Under a perfectly good lamp.",
      talk: "She’s laughing at me. Then she stopped, and looked at the water.",
      seek: "She needs a particular red. The kind a miller keeps and doesn’t use.",
      have: "One reel of red. I checked it against my pocket.",
      end: "New collar. She keeps touching it. He looked over twice, and said “Hm” once.",
      wait: "She’s counting stitches. I know better than to interrupt a count.",
    },
    again: [],
  },

  driver: {
    name: "Yusri",
    favour: ["rd"],
    helped: has("rd"),
    hello: `[excited] Ojek, Bang? Anywhere! Harbour, hill, the moon!
      > I live four doors away.
      [laughing] Four doors! I do four doors! Two thousand!
      > I’m Sebas. I’ve got my own bike.
      [sad] ... Everybody’s got their own bike.
      [happy] But not everybody’s got ME, Sebas!`,
    ask: "Take him for a ride, for once",
    go: `[surprised] Me? On the BACK?
      > You sit. I drive. To the last lamp and round again.
      [worried] I don’t know how to sit on the back! Where do people put their hands?`,
    set: "Give him the helmet",
    trust: `[laughing] It’s LOUD back there! Nobody told me it’s loud! And you see everything SIDEWAYS!
      > You said “left” eleven times. It’s a straight road.
      [happy] It’s a reflex! ...
      [calm] You went past the last lamp. A bit. Two metres.
      [sad] I always turn before it. I tell people it’s the petrol.
      ? What is it, then? => [shy] If I go past it, I’m a man who left. If I don’t, I’m a man who could.
      ?! I’ve got one of those. It’s made of paper. => [warm] ... Ha. Yours is lighter, Bang. Mine needs an oil change.
      [warm] Look in the helmet. The pink one. Up in the lining, behind the rabbit.
      > “If found, return to Yusri.”
      + name-driver
      [laughing] My daughter wrote that! Not the HELMET. Me! She said I get lost standing still!
      [calm] I wouldn’t even know where the road goes, after the lamp. There used to be a box of road maps at the crossroad. Free ones. Nobody ever took one.`,
    gift: {
      id: "roadmap", art: "map", name: "A free road map", scene: "crossroad", x: 456, y: 292, mark: [430, 176],
      verb: "Take one of the free maps", sound: "page",
      text: "“PLEASE TAKE ONE.” The box is full. I think I’m the first person who’s ever been polite enough.",
      note: "Everything past the last lamp, in four colours.",
      looks: ["There’s a town on it called Further. I’m sure it’s a printing error. I’m not completely sure."],
    },
    give: `> They really were free.
      [surprised] Somebody took one! YOU took one!
      ~ paper
      [excited] Look at it, it goes on! There’s a petrol station! There’s a town called FURTHER!
      > I thought that was a printing error.
      [calm] ... No. I think that’s just where it is.
      ? You could be back by morning. => [laughing] There’s no morning, Bang! That’s the beauty of it! I can’t be late!
      ?! Send us a postcard. You don’t have to come back to write it. => [sad] ... You’d want one? ... I’ll buy two. In case the first one’s got a bad picture.`,
    page: {
      before: "Offers to take everybody anywhere. He’s been parked there since I moved in.",
      need: "He tells tourists about a view he’s never seen.",
      time: "He’s never been a passenger. I’ve got a bike.",
      talk: "He got off the bike and looked back up the road. Then he looked at the helmet.",
      seek: "There’s a box of free road maps at the crossroad signpost. Nobody’s ever taken one.",
      have: "One road map, free. It doesn’t stop at the last lamp.",
      end: "He filled the tank. All the way. He’s polishing the mirror, the one that looks backwards.",
      wait: "He’s telling somebody about the hill. He needs a map to exist first, and so do I.",
    },
    again: [],
  },

  photographer: {
    name: "Laila",
    favour: ["ph"],
    helped: has("ph"),
    hello: `[excited] Don’t MOVE! ... No. You moved. It’s gone. It was a masterpiece and now you’re just a man.
      > I’m Sebas.
      [curious] Sebas. Good cheekbones, no sleep, one hand in the pocket. What’s in the pocket?
      ? Receipts. => [smug] It isn’t receipts. But all right.
      ?~ Nothing. => [curious] That’s the best face you’ve made all evening. Remind me to steal it.
      [happy] When I say “don’t move” again, please try.`,
    ask: "Go out and shoot her orders",
    go: `[excited] Three pictures. I’ll tell you what, you find out where, and the light decides whether you’re any good.
      > You’re not coming?
      [smug] I’m the one who’s impossible to please. It’s a full-time job.`,
    set: "Take the spare camera",
    trust: `[calm] ... This one.
      > That one’s crooked.
      [warm] That one’s CROOKED! Everybody brings me straight ones! Straight is what you do when you’re afraid somebody will laugh.
      [shy] I’ve nine hundred portraits in that window, and I’m not in one. I say it’s because I’m holding the camera.
      ? Who’d hold it, then? => [surprised] ... Nobody’s ever asked for the job.
      ?! I only know how I look in a passport. => [laughing] Oh, that’s tragic. That’s two of us, then.
      [warm] Here, the crooked one’s yours. Wait, I sign those. On the back. Nobody ever looks at the back.
      > “Laila.” With a very straight line under it.
      + name-photographer
      [laughing] I know! I KNOW!
      [calm] If I did sit for one, it’d be on film. Real film. You get one go. But they stopped making the rolls, and the last ones are lying in some archive.`,
    gift: {
      id: "film", name: "One roll of film", scene: "archive", x: 388, y: 124, mark: [386, 66],
      verb: "Look behind the photo drawer", sound: "tap",
      text: "One roll, sealed. “Best before 1999.” The archivist whispered that film doesn’t read labels.",
      note: "Thirty-six pictures. Best before a year I barely remember.",
      looks: ["Thirty-six goes. She says you only need one, and thirty-five to be brave with."],
    },
    give: `> One roll. It expired before I could tie my shoes.
      [surprised] ... It’s still sealed. Do you know what light does to this? It makes everybody look like they’re being remembered.
      ~ flash
      [excited] One for the street! One for the cat! One for that dreadful man with the whistle!
      > And one for you.
      [scared] ... And one for me. Yes. Hm. I’ll need to do something about my face.
      ? No, you won’t. => [shy] ... Say that again when I’m sitting down.
      ?! I’ll press the button. Don’t move. => [laughing] THIEF! That’s MY line!`,
    page: {
      before: "Shouts “don’t move” at strangers. I moved.",
      need: "She’d like to see places when nobody’s posing in them.",
      time: "She takes orders, and she’ll take help. She won’t say thank you, she’ll say “hm, again”.",
      talk: "She’s stopped on one picture. It’s the crooked one.",
      seek: "She’d sit for a portrait, but only on real film. If there’s a roll left, it’s in the archive.",
      have: "One roll, sealed, expired. Like most good things.",
      end: "Thirty-five pictures of the street. One left on the roll. She says she’s saving it. She means she’s scared.",
      wait: "She’s waiting for the right light. It’s been 2:14 for a while.",
    },
    again: ["[happy] {n} stars. Hm. Again.", "[excited] {n} stars! Who taught you to see? Was it me? It was me."],
  },

  student: {
    name: "Naufal",
    favour: ["pg"],
    helped: has("pg"),
    hello: `...
      > Is this seat taken?
      [scared] Don’t touch the pile! Sorry. Sit. Not there. ... Sorry. Hi.
      > Sebas. I check numbers for a living.
      [surprised] For a LIVING? On PURPOSE? ... Would you look at one? Just one. It’s only seventy-four pages.
      ? Which page is worst? => [laughing] That’s the kindest thing anyone’s asked me this year.
      ?~ I can look at one page. => [warm] One page is so many pages. Thank you.`,
    ask: "Be his examiner, just for practice",
    go: `[scared] Okay. You’re the committee. You’ve had no lunch and you hate my topic.
      > I had lunch.
      [worried] Then ACT.`,
    set: "Sit up straight and frown",
    trust: `[excited] I answered! You asked the horrible one, and I ANSWERED it!
      > You stopped apologising after the second question.
      [happy] Did I? I did! ...
      [sad] My father used to do this. He’d put on a tie. For the kitchen. He never understood a word, and he always asked the right thing.
      ? What did he ask? => [sad] “And who does it help?” Every time. I’ve been trying to write that answer for seventy-four pages.
      ?! I don’t send things either, when nobody’s left to show. => [warm] ... Then show me. Whatever it is. I’m very easy to impress.
      [shy] You’ve never seen the front page, have you? It’s been under the coffee. There.
      > “By Naufal.” And under it, “for the man with the tie”.
      + name-student
      [warm] That’s the only page my supervisor didn’t write “interesting” on.
      > When did you last eat, Naufal?
      [curious] What day is it? ... Don’t answer that. There’s soup on the warung’s list, down there. I keep looking at it like it’s a reference I can’t afford.`,
    gift: {
      id: "noodles", name: "Hot noodle soup", scene: "warung", x: 172, y: 178, mark: [150, 128],
      verb: "Order noodle soup, extra egg", sound: "spoon",
      text: "“Two eggs,” he said, and wrote nothing on my tab. He’s seen the student look at the menu too.",
      note: "Two eggs. It’s very hot, and it’s for right now.",
      looks: ["It’s fogging up everything else in the bag. The receipts are getting soft."],
    },
    give: `> Page seventy-five.
      [curious] There’s no page sev... is that SOUP?
      ~ cup
      [surprised] It’s got two eggs. Who puts TWO eggs?
      > A committee.
      [sad] ... I can’t type and eat this.
      > No.
      [warm] No. ... Oh. It’s good. It’s so good. I’d forgotten things could be hot.
      ? And who does it help? => [laughing] ME! It helps ME! Put that in the conclusion!
      ?! He’d have asked you that, and then put his tie away. => [sad] ... Yes. He would. ... I think I know the last sentence now.`,
    page: {
      before: "Hasn’t looked up from the laptop. The laptop looks tired too.",
      need: "His window was open and his thesis wasn’t stapled.",
      time: "He needs somebody to be horrible to him, kindly, for practice.",
      talk: "He’s stopped apologising. He keeps moving the coffee off one page.",
      seek: "He hasn’t eaten since a day he can’t name. The warung does soup, at the end of the counter.",
      have: "Soup. Two eggs. This one can’t wait.",
      end: "He closed the laptop. For eleven minutes. He’s written the last sentence, and he won’t tell me what it is yet.",
      wait: "He’s in the middle of a paragraph. It’s holding him there.",
    },
    again: [],
  },

  archivist: {
    name: "Wening",
    favour: ["name"],
    helped: has("case-name"),
    hello: `[calm] Shh.
      > I haven’t said anything.
      [calm] You were about to.
      > ... I’m Sebas.
      [curious] One name, no date. I’ll file you under S, provisionally.
      ? I could give you a date. => [happy] A volunteer! It’s Thursday. It’s always Thursday. I’ve run out of tabs for it.
      ?~ Provisionally is fine. => [warm] Most of the interesting things are.`,
    ask: "Tidy a shelf with them, in a whisper",
    go: `[happy] The seventies are in the eighties. They’ve been there for months. I can hear them.
      > I’ll lift. You frown.
      [calm] Oldest on the left. And quietly. The paper’s asleep.`,
    set: "Take off your shoes",
    trust: `[warm] ... Listen.
      > I can’t hear anything.
      [happy] EXACTLY. ... Sorry. Exactly.
      [calm] That’s the first shelf that’s been right since I started. I usually do one end while the other end drifts.
      ? It’s a big building for one person. => [sad] It’s a very good building for one person. That’s what’s the matter with it.
      ?! I filed something wrong on purpose once. So I’d have to come back. => [surprised] ... The green ink. You understood that at once, didn’t you. I wondered.
      [shy] I’d like to show you a page. The visitors’ book, tonight’s line. I was going to put “A. Visitor”.
      > It says “Wening. Works here.”
      + name-archivist
      [warm] It looked strange. I left it to dry.
      > You’ve folded the corner to mark it.
      [scared] I KNOW! I’m ASHAMED! I have no bookmark. I give them all away. One thin, flat thing with some life in it, that’s all I’d need.`,
    gift: {
      id: "bookmark", art: "leaf", name: "A leaf, for keeping a place", scene: "hill", x: 566, y: 282, mark: [586, 200],
      verb: "Pick up a flat red leaf", sound: "leaves",
      text: "From the tree on the hill. Perfectly flat, as if it had been waiting under something heavy.",
      note: "Red, flat, and in no particular order.",
      looks: ["It has eleven veins. I wasn’t counting. They were just there."],
    },
    give: `> So you don’t have to fold corners.
      [surprised] ... Acer. No. Ketapang. October. Hill side, by the salt on it. You brought me something with a PROVENANCE.
      > I found it on the ground.
      [laughing] That IS a provenance!
      ~ paper
      [warm] I’ll put it at tonight. So I can find my way back to it.
      ? What if somebody else opens the book? => [shy] Then they’ll find a leaf, and two names. That’s more than they’d have found before.
      ?! I’ll sign tomorrow, too. And the day after. => [sad] ... Don’t say it if it’s only kind. ... It isn’t, is it. All right. I’ll leave you a line.`,
    page: {
      before: "Shushed me before I’d opened my mouth. Fair.",
      need: "Somebody’s been signing the visitors’ book who can’t have visited.",
      time: "There’s a shelf out of order. It’s keeping them awake.",
      talk: "The shelf’s right, and they’re still standing next to it.",
      seek: "They fold corners, and hate themselves for it. Something flat, with some life in it. There’s a tree on the hill.",
      have: "One leaf, pressed by nobody.",
      end: "There’s a leaf in the visitors’ book, and under it, a line left empty for me.",
      wait: "They’re listening to a folder. I’ll come back.",
    },
    again: [],
  },

  keeper: {
    name: "Rosna",
    favour: ["gt"],
    helped: has("gt"),
    hello: `[calm] ... Eight, nine, ten, and a man.
      > I’m not one of them.
      [smug] That’s what the last one said. Then he ate a hat.
      > I’m Sebas. From the street.
      [curious] You’ve got lamps down there. I see them from here. I use them to count when the goats won’t stand still.
      ? How many lamps? => [calm] Nine. One of them’s you, isn’t it. The yellow one.
      ?~ I should let you count. => [warm] It’s all right. You stand stiller than they do.`,
    ask: "Bring the goats in with her",
    go: `[laughing] You? In those shoes?
      > They’re my only shoes.
      [happy] Walk behind them, not at them. And don’t chase Eleven. Eleven comes to people who aren’t trying.`,
    set: "Open the gate",
    trust: `[surprised] ... You stood still.
      > You said not to chase her.
      [warm] Everybody says “yes, yes” and then they chase her. My sister did. My husband did. He’s chasing something in the city now.
      ? And you? => [calm] I count. If I count, I know who’s missing.
      ?! I count too. It’s so I notice before they’ve gone. => [sad] ... Does it work? ... No. Me neither.
      [calm] That bell she used to wear. Turn it over. There’s letters, under the dent.
      > “Rosna.”
      + name-keeper
      [laughing] My grandmother put MY name on the goat’s bell. She said, “One of you’ll come when it’s called.”
      [calm] She won’t lick my hand, Eleven. Only the salt. And I’m out of salt. You’d have to ask somebody who seasons meat.`,
    gift: {
      id: "salt", name: "A bag of good salt", scene: "street", x: 806, y: 398, mark: [780, 340],
      verb: "Ask at the stall for coarse salt", sound: "sizzle",
      text: "“For a GOAT?” he shouted. Then he went and got the good one, and tied it with a ribbon.",
      note: "Coarse, from the satay stall. It has a ribbon on it.",
      looks: ["A goat’s name is written on the bag. He asked me to spell it. It’s a number."],
    },
    give: `> It’s for Eleven. There’s a ribbon.
      [surprised] Who puts a RIBBON on salt?
      > A man who’s never met a goat.
      ~ goat
      [laughing] Look at her! She’s walking like she wasn’t going to come anyway!
      [warm] ... She’s in my hand. She’s never... shh. Don’t move. Don’t count.
      ? How does it feel? => [laughing] Wet! It’s DISGUSTING! ... Don’t make her stop.
      ?! Somebody came because you called. => [sad] ... Yes. ... That’s going to take me a while, that one.`,
    page: {
      before: "Counting under her breath, somewhere past the crossroad.",
      need: "Eleven goats. She keeps getting to ten.",
      time: "She brings them in alone every night. It’s a job for two and a half people.",
      talk: "I stood still, and something came. She’s looking at me oddly.",
      seek: "Eleven only trusts salt. The satay stall has the good kind.",
      have: "Goat salt. With a ribbon. I don’t want to talk about it.",
      end: "She doesn’t count under her breath any more. She says the names.",
      wait: "Eight, nine... I’ll let her finish.",
    },
    again: [],
  },

  stars: {
    name: "Dian",
    favour: ["st"],
    helped: has("st"),
    hello: `[excited] Shh! Quick! Look UP! ... You missed it. There’s another one in about nine hundred years.
      > I’m Sebas. I can wait.
      [happy] Sebas! That’s got a hiss in it, like a meteor! Sssebasss. ... Sorry. I don’t get a lot of people up here.
      ? What are you drawing? => [shy] The sky the farmers used. Before anybody reads it wrong for the last time.
      ?~ I’ll be quiet. => [warm] You can be loud. It’s very far away.`,
    ask: "Draw a new constellation with her",
    go: `[excited] A NEW one? You’re not allowed to do that! ... Who’d stop us?
      > I do a line, you do a line.
      [happy] And nobody says what it is until the end!`,
    set: "Share the blanket",
    trust: `[laughing] It’s official! It’s on paper! There’s a satellite in it, and I don’t CARE!
      > You press very hard with the pencil.
      [shy] So it can’t be rubbed out. My mother rubbed things out. She said I’d be happier with a smaller sky.
      ? Were you? => [calm] I was tidier.
      ?! I’d have rubbed mine out. You make it look easy to leave it in. => [warm] It isn’t. I hold the rubber the whole time. Look, it’s in my other hand.
      [shy] There’s one on here I never showed anybody. That one. It’s nothing, it’s magnitude six. You can only see it if you look next to it.
      > It’s got a name. “Dian.”
      + name-stars
      [warm] It means “a small lamp”. It’s MINE. I looked, and nobody had it.
      [sad] The trouble with a torch is, it’s white. One look at the chart and you’re blind to the sky for ten minutes. Astronomers use red ones. Red glass, like on the back of a motorbike.`,
    gift: {
      id: "redlight", name: "A little red torch", scene: "home", x: 420, y: 208, mark: [400, 100],
      verb: "Make a red torch", sound: "tap",
      text: "A pocket torch, and the spare tail light from my motorbike. It makes my whole desk look like a secret.",
      note: "White light blinds you to the sky. Red doesn’t.",
      looks: ["I switched it on under the blanket. For testing. For some time."],
    },
    give: `> Point it at the chart.
      [curious] It’s going to be too bri... OH.
      ~ light
      [excited] I can see BOTH! I can see the paper AND the sky! At the same TIME!
      > It’s off my motorbike.
      [laughing] So if I walk backwards, people will know I’m stopping!
      ? Can you see yours? => [warm] Next to the crooked hut. Look beside it. ... There. That’s me. Hello.
      ?! Everything looks less far away in red. => [sad] ... It does. I think that’s why I’d like somebody to sit here. Not to look. Only to be not far away.`,
    page: {
      before: "Lying in the grass on the hill, whispering at something.",
      need: "She’s drawing the old sky before everybody forgets it.",
      time: "She’d like to draw one that isn’t old. With somebody.",
      talk: "She’s got one more star on that chart than she’s told me about.",
      seek: "A white torch blinds her. She needs a red one. I’ve got a spare tail light on my desk at home.",
      have: "One red torch. It’s been tested, under a blanket.",
      end: "She found her own star with it. She says there’s room on the bench beside the telescope.",
      wait: "She’s waiting for a cloud to leave. She’s being very polite to it.",
    },
    again: [],
  },

  rider: {
    name: "Karim",
    favour: ["pk"],
    helped: has("pk"),
    hello: `[calm] You are the one from the wood. I did not say it properly then. My teeth were in the way.
      > I’m Sebas.
      [warm] I know. The window that is always on. I have never had anything for you, and I always look.
      ? You had a cold night. => [laughing] ... Yes. That is one way to put it in the book.
      ?~ I nearly walked past you. => [calm] But you did not. I have thought about that a good deal.`,
    ask: "Sort the late letters with him",
    go: `[calm] Six are left in this bag. The rain has eaten the addresses.
      > What’s left of them?
      [warm] What people wrote first. It is usually enough. People write to somebody, not to a number.`,
    set: "Empty the bag",
    trust: `[calm] Six letters, six doors. You did not guess once.
      > They’re all late.
      [sad] Yes. ... Do you know what I thought, when I sat in that wood? Not “I am cold”. I thought, “They will think nobody wrote.”
      ? They’ll know now. => [warm] Now. Yes. It is a very small word, and I missed it so much.
      ?! What if a letter’s only late because the postman was afraid? => [calm] ... Then somebody is still waiting at the other end, Sebas. Afraid also. Two people, one letter.
      [warm] There is a seventh, which I did not put on the table. It is my own. To my mother, for her birthday. Look at the corner, for the sender.
      > “Karim. On the round.”
      + name-rider
      [surprised] ... You read it correctly. People say “the post is here”. They do not say that.
      [calm] I would like to send it properly. But my own stamps are from my first year. The price on them would not carry it to the corner. I would need a new one. Ask at a mailbox. They sometimes keep a sheet inside the door.`,
    gift: {
      id: "stamps", name: "A sheet of new stamps", scene: "street", x: 498, y: 410, mark: [470, 340],
      verb: "Buy stamps at the mailbox", sound: "stamp",
      text: "One sheet, with a small ship on it. I bought twelve. I only need one. Two. He needs one, I meant.",
      note: "A small ship, very sure of itself.",
      looks: ["I bought two more than he needs. I’ve told myself it’s in case one tears."],
    },
    give: `> There’s a ship on it.
      [surprised] ... I have stuck ten thousand of these on for other people. I have never bought one.
      > It’s a sticker now. You don’t have to lick it.
      [laughing] I know! I still do! Every time!
      ~ stamp
      [warm] There. It looks like something that will arrive.
      ? Where will you send it? => [calm] To the house. Somebody lives there. They will wonder, and then they will put it on a shelf. That is also arriving.
      ?! I’ve got one of these left over. For mine. => [warm] ... I know that you do. I have carried post all my life. I can tell from how somebody stands. I will not ask. But I walk past that box each night.`,
    page: {
      before: "The postman. I’ve never had anything to post. I haven’t really met him.",
      need: "He got as far as the goats. He won’t go past the wood, and I don’t blame him.",
      time: "He’s got a bag of late post, and half the addresses are gone.",
      talk: "Six letters sorted. He kept a seventh back.",
      seek: "His stamps are from his first year. The red mailbox keeps a sheet of new ones.",
      have: "Twelve stamps with a ship on. He needs one.",
      end: "He walks past the mailbox every night now. He nods at it. He nods at me as well.",
      wait: "He’s warming his hands. Let him.",
    },
    again: [],
  },
};

// The rest of them come too, each in their own way (town/datang.js).
const DOES = {
  barista: [["came-barista", "He leaves a second cup on the counter. After that I don’t mind the dark so much."]],
  courier: [["came-courier", "He takes things back for me. He’s got nothing to carry on the way home."], ["fik-back", "Bang Zul’s plate went back on the run."]],
  guard: [["came-guard", "He puts where everybody is on my map, for the record."]],
  fisher: [["came-fisher", "There’s a second rod next to his. I can go and stand there whenever I want."]],
  nenek: [["came-nenek", "She walks in without knocking. She counted my pans."], ["nek-mend", "She sews up my coat after a fight. The next one hurts less."]],
  driver: [["came-driver", "He waits at the crossroad with the engine running, and takes me back to town."]],
  photographer: [["came-photographer", "She’s got a picture of me I didn’t know about. Sometimes there’s something in the background."]],
  student: [["came-student", "When I’m stuck, there’s a question under my door. Never the answer."]],
  archivist: [["came-archivist", "They write down what happens in town. If I’ve missed something, it’s on their desk."]],
  keeper: [["came-keeper", "Eleven walks into town by herself now, and stands next to things I’ve lost."]],
  stars: [["came-stars", "She can see the weather coming from up there. She tells me before I ask."]],
  rider: [["came-rider", "People in this street have started writing to me."]],
};
for (const [id, does] of Object.entries(DOES)) {
  Object.assign(friends[id], { comes: () => "That one isn’t up to me.", does });
  friends[id].page.quiet ||= "There’s nothing left for me to do there. The rest is up to them.";
}

// ------------------------------------------------------------------ lookups
const REPEAT = new Set(["cook", "barista", "courier", "guard", "fisher", "photographer"]);
export const comesBack = (id) => REPEAT.has(id);
// An old save has already said hello.
export const isMet = (id, flags) => {
  if (flags.has(`met-${id}`) || ROAD[id]?.some((f) => flags.has(f))) return true;
  for (const f of flags) if (f.startsWith(`~${id}-`) && !f.startsWith(`~${id}-hello`)) return true;
  return false;
};
export const trusts = (id, flags) => flags.has(`name-${id}`);
export const isBrave = (id, flags) => flags.has(`brave-${id}`);
export const isHurt = (id, flags) => id === "nurse" && flags.has("nurse-hurt") && !flags.has("gift-nurse");

// Guests stamp nothing. What they have been through together says it.
const ROAD = {
  theresa: ["t1", "t3", "t5"],
  ciri: ["ciri-met", "r1", "r5"],
  sebastian: ["seb-met", "case-seb", "w1"],
  andrew: ["flat-met", "case-flat", "pl"],
  ashley: ["flat-met", "case-flat", "pl"],
  fran: ["fran-met", "case-fran", "ft"],
  cahara: ["dun-met", "case-dungeon", "ch"],
  guts: ["guts-met", "guts-fed", "gu"],
  tenma: ["tenma-met", "r5", "tn"],
  cat: ["s-cat", "s-ride", "posted"],
};
// Being trusted by a guest takes about half the night, and the rest of it.
const DEEP = {
  theresa: ["t3", "t7"], ciri: ["r3", "wt"], sebastian: ["w1", "sk"], andrew: ["pl", "wa"], ashley: ["pl", "fm"],
  fran: ["ft", "fg"], cahara: ["ch", "cc"], guts: ["gl", "gu"], tenma: ["tp", "tz"],
};
// Whose page a flag belongs on, if it moved something between two people.
export const whose = (flag) => {
  const m = flag.match(/^(?:met|with|name)-(\w+)$/);
  if (m) return friends[m[1]] ? m[1] : null;
  return Object.keys(friends).find((id) => friends[id].favour[0] === flag) || null;
};
const TABLE = new Set(["fomo", "loss", "calm", "sure"]);
// Who has sat round the grill with him before they ever spoke. They don't meet
// him like a stranger any more: the first lines are different, the rest isn't.
const ATE = { nenek: "sp2", student: "sp2", nurse: "sp2", courier: "tin-courier", guard: "sp4" };
const KNOWN = {
  nenek: [3, `[smug] The one who eats standing up. I’ve been watching your plate, nak.
    > I’m Sebas.
    [laughing] I know. The whole stall knows. Bang Zul only has the one volume.`],
  student: [3, `...
    > We’ve eaten at the same stall.
    [shy] You noticed? I didn’t say much. Sit. Not there, that’s the pile. ... Hi.`],
  nurse: [1, `[tired] You’re standing again. Every time I see you, you’re standing.`],
  courier: [2, `[scared] Name name name! Sorry! ... I know you! You’re the one who SITS DOWN! I still need a name. It’s for the form!
    > Sebas.`],
  guard: [1, `[calm] Halt. ... Oh. The gentleman from the stall. State your name and purpose. It’s only for the form.`],
};
// And she has sat him down on one of her own chairs since then.
const SEATED = [3, `[warm] There he is. You know where the chairs are now.
    > I never said. I’m Sebas.
    [laughing] I know. The whole stall knows. Bang Zul only has the one volume.`];
const greets = (id, [cut, text], when) => ({
  when: (k) => when(k.flags) && !isMet(id, k.flags),
  text: [text, ...friends[id].hello.split("\n").slice(cut), `+ met-${id}`].join("\n"),
});
export const ateWith = (id) => {
  if (!KNOWN[id]) return null;
  const sat = (flags) => id === "nenek" && flags.has("tins");
  return [greets(id, SEATED, sat), greets(id, KNOWN[id], (flags) => flags.has(ATE[id]) && !sat(flags))];
};
// 0 a stranger, 1 knows his name, 2 trusts him, 3 closer than that.
export function closeness(id, { flags, done, finished, vars }) {
  if (id === "cat") return flags.has("s-cat") ? bond(vars) : 0;
  if (friends[id]) return +isMet(id, flags) && 1 + trusts(id, flags) + isBrave(id, flags);
  if (TABLE.has(id)) return !isMet(id, flags) ? 0 : finished ? 3 : done?.has("cognifi") ? 2 : 1;
  if (DEEP[id]) return +isMet(id, flags) && 1 + DEEP[id].filter((f) => flags.has(f)).length;
  const road = ROAD[id] || [];
  return road.filter((f) => flags.has(f)).length;
}
export const LEVELS = ["a stranger", "knows my name", "trusts me", "a real friend"];
export const levelOf = (id, n) => (id === "cat" ? STAGES[n].name : LEVELS[n]);

export const nameIn = (id, flags, other) => (friends[id] && trusts(id, flags) ? friends[id].name : other);

// How brave he is tonight. Company and supper help. Losing doesn't.
const WARMTH = ["t1", "r1", "w1", "t5"];
export const nerveOf = ({ flags, vars }) => {
  const n = (Number(vars?.nerve) || 0) + WARMTH.filter((f) => flags.has(f)).length;
  return n < 2 ? "shy" : n < 6 ? "steady" : "brave";
};

// What comes next with somebody: a sentence for the notebook, and a place.
export function nextStep(id, k, { open, done } = {}) {
  const f = friends[id];
  const { flags } = k;
  const { gift, page } = f;
  // Past the last lamp there is nothing without a map.
  const far = /crossroad|hill|forest/.test(gift.scene) && !flags.has("has-map");
  const here = { npc: id };
  const thing = { scene: gift.scene, x: gift.x, y: gift.y };
  const give = () => (flags.has(`has-${id}`) ? { text: page.have, at: here } : { text: far ? `${page.seek} That’s past the last lamp, and I haven’t got a map for that yet.` : page.seek, at: far ? null : thing });
  if (!isMet(id, flags)) return { text: page.before, at: here };
  if (isBrave(id, flags)) return { text: page.end, over: true };
  // Nothing left for him to do. The rest is up to them.
  if (f.comes && flags.has(id === "nurse" ? "nurse-word" : `gift-${id}`)) return { text: page.quiet };
  if (!f.helped(k)) {
    const quest = f.favour.find((q) => open?.(q) && !done?.(q));
    return quest ? { text: page.need, quest, at: here } : { text: page.wait };
  }
  if (id === "nurse") {
    if (!flags.has("nurse-hurt")) return lateNow(k) ? { text: page.late, at: here } : { text: page.soon };
    if (!flags.has("gift-nurse")) return give();
    if (flags.has("with-nurse")) return { text: page.talk, at: here };
    return rested(id, k, "evening") ? { text: page.time, at: here } : { text: settle(id) };
  }
  if (!flags.has(`with-${id}`)) return rested(id, k, "evening") ? { text: page.time, at: here } : { text: settle(id) };
  if (!trusts(id, flags)) return { text: page.talk, at: here };
  return flags.has(`has-${id}`) || rested(id, k, "gift") ? give() : { text: settle(id) };
}
// She finds out the next time it rains, or once some of the night has passed.
export const lateNow = (k) =>
  k.flags.has("umbrella-back") && !k.flags.has("nurse-hurt") && (k.wet > 0 || late(3)(k));

// The talks that belong to a stamp, in the order they can happen.
export function milestones(id) {
  const f = friends[id];
  if (!f) return [];
  const told = (k) => f.helped(k) && k.flags.has(`with-${id}`);
  return [
    { kind: "hello", when: (k) => !isMet(id, k.flags), text: `${f.hello}\n+ met-${id}` },
    ...(f.late ? [{ kind: "late", when: lateNow, text: f.late }] : []),
    {
      kind: "trust",
      when: (k) => (id === "nurse" ? k.flags.has("with-nurse") && !k.flags.has("nurse-word") && !isBrave(id, k.flags) : told(k) && !trusts(id, k.flags)),
      text: f.trust,
    },
  ];
}
// What he can offer somebody right now, before any small talk.
export function offers(id, k) {
  const f = friends[id];
  if (!f || !isMet(id, k.flags)) return [];
  const { flags } = k;
  const out = [];
  if (flags.has(`has-${id}`) && !flags.has(`gift-${id}`))
    out.push({
      q: `Give: ${f.gift.name.replace(/^(A|The) /, (m) => m.toLowerCase())}`,
      seen: `~${id}-gift-0`,
      text: `${f.give}\n+ gift-${id}${f.comes ? "" : `\n+ brave-${id}`}`,
    });
  const ready = f.helped(k) && !isHurt(id, flags) && (id !== "nurse" || flags.has("gift-nurse"));
  const did = flags.has(`with-${id}`);
  if (ready && !k.pal && !k.trip && (did ? comesBack(id) && trusts(id, flags) : rested(id, k, "evening")))
    out.push({ q: f.ask, seen: `~${id}-with-0`, text: did ? "" : f.go, go: { id, label: f.set } });
  return out;
}
