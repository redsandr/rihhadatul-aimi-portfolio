// The sea wall and the corner: the fisherman, Nenek, the driver, and the
// photographer behind her window.
import { and, cat, close, dreamt, evening, fed, first, has, hungry, morning, nights, wet } from "./when.js";

export const fisher = {
  hail: [
    ["Hm.", "Hm. You're heavy today."],
    ["Bench is dry.", "Hm. Sit or don't."],
    ["Tide's out. So are you.", "Saw you from the wall. Thought, him."],
    ["Saved you the dry bit.", "Hm. That's a hello."],
  ],
  chat: [
    [first, `[calm] There's a sun.
      > Yes.
      [calm] Fish don't like it.
      > Do you?
      [calm] ... It's bright. You can see how much bench there is.`],
    [hungry, `[calm] There's bread in the tin.
      > Isn't that for the fish?
      [calm] Fish had theirs.
      ~ bite
      > It's stale.
      [warm] So's the fish's.`],
    [wet, `[calm] Rain on the sea.
      > It looks like it's boiling.
      [calm] It isn't doing anything. It's water going home.
      > ...
      [sad] Hm. That came out sadder than I had it.`],
    [null, `...
      > ...
      ...
      > You're not going to ask?
      [calm] No.
      > Thank you.
      [warm] Hm.`],
    [has("gu"), `[calm] I still sit on the left.
      > You've got the whole bench.
      [sad] Left's mine. Middle was the sword. Right was him.
      > Nobody's in the middle.
      [calm] No. Put your bag there. ... Lower. That's about it.`],
    [nights(1), `[curious] You sleeping?
      > A bit.
      [calm] First year after the wife, I slept in the boat.
      > Was it better?
      [calm] It moved. That was all. It's hard to lie still in a bed that's lying still.`],
    [has("brave-fisher"), `[calm] Boat's been out. My girl took her past the point.
      > The Aminah.
      [warm] She made the noise. The pleased one.
      > Did you cry?
      [calm] Salt water. There's a lot of it about.
      > ...
      [calm] You let go of that rope very well, Sebas. I noticed. Too well. Like somebody who'd had practice.`],
    [null, `[calm] Want to know what I'm looking at?
      > What?
      [calm] There's a bit out there where it goes flat. See it?
      > No.
      [calm] No. Takes a while. ... Whatever's bothering you is the rest of it. I'm not telling you to look away. I'm saying there's a flat bit.`],
    [nights(2), `[calm] Manager's gone.
      > The fish?
      [sad] Turned up late, ate first. Hasn't come since Friday.
      > Maybe he's found somewhere better.
      [calm] Hm. ... I still throw his bit in.`],
    [nights(2), `[calm] You talk less than me now.
      > Is that bad?
      [worried] It's my job. There's only room for one.
      > I'll try.
      [warm] Say something about VAT. Go on. I'll pretend to mind.`],
    [close(2), `[calm] Usman, my wife used to say. You're not fishing. You're hiding with a stick.
      > Was she right?
      [calm] Always. Irritating.
      > What am I doing, then?
      [calm] You? You've not even got a stick.`],
    [evening, `[calm] Lights are coming on.
      > They come on at six every day now.
      [sad] Hm. Used to be, you never knew. They'd flicker. Somebody'd shout.
      > You didn't like the shouting.
      [calm] I didn't say I liked it. I said it isn't there.`],
    [morning, `[surprised] Hm. You. At this hour.
      > I saw it get light.
      [calm] All of it?
      > From the ceiling, mostly.
      [calm] Come here tomorrow. It's got a ceiling here as well. It's higher up.`],
    [nights(3), `[calm] He said a thing, the big fellow. His last night, on the bench.
      > What did he say?
      [calm] "It's not so bad."
      > What wasn't?
      [sad] Didn't ask. I thought, he'll finish that tomorrow.`],
    [has("t5"), `[calm] That rope. The mill rope.
      > It was hers.
      [calm] Hands like that. You can feel where she stopped to talk to somebody. It goes loose, and then it's tight again.
      > ... Where?
      [warm] Here. Put your thumb on it. ... That was you, I should think.`],
    [nights(4), `[calm] I'll tell you when it turns.
      > When what turns?
      [calm] Tide. You can't see it. Everybody looks for a wave. It isn't a wave. It's just that one time the stick stops floating out.
      > And then?
      [calm] Then nothing. Then it's a bit nearer. ... I'm not talking about sticks.
      > I know, Pak.
      [warm] Good. I hate explaining.`],
    [nights(5), `...
      > I didn't want to come today.
      [calm] Hm.
      > I came anyway.
      [warm] Hm.
      > That was a different one.
      [warm] It was. I had it left over.`],
    [and(cat, nights(1)), `[calm] Cat's been here since five.
      > Without me?
      [calm] Sat where you sit. Looked at the water. Looked at me.
      > What did she want?
      [warm] Same as you, I expect. Not to be the only one.`],
    [fed, `[calm] You've had something hot.
      > How do you know?
      [warm] You sat down slower.`],
    [nights(14), `Hm.
      > Hm.
      [warm] ... Nearly. It goes down at the end.`],
  ],
  asks: [
    ["Does the sea help?", `[calm] No.\n> Then why do you come?\n[calm] It doesn't make it worse. There's not many places you can say that about.`],
    ["How do you live with it?", `[calm] With what?\n> The quiet.\n[calm] You feed it. Bread, mostly. After a while it comes when it knows you.`],
    ["Would you go back, if you could?", `[sad] To her? ... Tomorrow. I'd miss the bus for it.\n...\n[calm] There isn't one. So I sit where I can see the road.`, close(1)],
    ["Do you want me to say something?", `[warm] No. You're doing it.`],
    ["Is it wrong to be sad on a nice day?", `[calm] Day doesn't know.\n> No.\n[calm] You're not being rude to it.`, nights(1)],
  ],
  rest: [
    [hungry, "Bread's in the tin."],
    [evening, "Stay till the lamp. Then go in."],
    [null, "Hm."],
    [null, "... Hm."],
  ],
  do: [
    ["Sit and look at the water", `~ water
      ...
      > ...
      ...
      [calm] You used to look at me, to see if you were doing it right.
      > And now?
      [sad] Now you're better at it than I am.`],
    ["Feed the fish", `~ splash
      > There's one.
      [calm] That's the shy one. She never got any while Manager was here.
      > ... So it's good for her.
      [calm] Hm. I didn't say it wasn't sad. I said she's eating.`],
  ],
};

export const nenek = {
  hail: [
    ["Nak. Walk like you're going somewhere.", "Come here. Who's died? ... Nobody? Then come here."],
    ["Your collar's crooked. It's been crooked since Friday.", "Sit. You're making the lamp look cheerful."],
    ["There's my thin one. Thinner.", "I've got a sock here that's asking after you."],
    ["I kept your half warm. Don't argue with me.", "I dreamt about you. You were eating. It was a lovely dream."],
  ],
  chat: [
    [first, `[calm] So you came out.
      > It's Friday. I thought I should look at it.
      [curious] And?
      > It's nice.
      [smug] I buried a husband on a nice day. The birds were showing off. I've never forgiven them.
      > ...
      [warm] You don't have to like it, nak. You just have to be in it.`],
    [hungry, `[angry] Open your mouth.
      > Nek...
      [angry] OPEN.
      ~ bite
      [warm] That's a fishball. That's how we did it with my son, and he's a dentist now.`],
    [hungry, `[worried] What was in your kitchen this morning?
      > A lemon.
      [calm] And what were you going to do with it?
      > Look at it.
      [sad] ... Come to mine at six. I'm not asking you to supper. I'm asking you to carry the plates, and there happens to be food on them.`],
    [wet, `[angry] Out in THIS? Without a hat?
      > I like it.
      [calm] No, you don't. You just can't feel it. That's different. I've got a hat here. It's pink. That'll teach you.`],
    [null, `[calm] When I was twelve, our neighbour went to sea. Three years. My mother set a place for him on feast days.
      > Did he come back?
      [calm] He did. He sat down and said, "Who's moved my spoon?"
      > ... Mine won't.
      [sad] No, nak. I know they won't. I only wanted to tell you that nobody laughed at my mother.`],
    [has("t5"), `[calm] That bread woman of yours. We had words, you know.
      > About what?
      [smug] About you. She said you needed feeding. I said you needed marrying. We agreed on the feeding.
      > ... She said that?
      [warm] She said, "Will you see to him?" I said, "I've BEEN seeing to him." And she held my hand. She had flour on it. I didn't wash mine till supper.`],
    [nights(1), `[curious] What did you do yesterday, nak?
      > Nothing.
      [calm] Nothing's hard work. You'll be tired.
      > I am.
      [calm] When my Hasan died I did nothing for a month. People said, "Keep busy, Salmah." I said, "I AM busy. I'm doing this."`],
    [has("case-flat"), `[calm] I made too much soup again. Two bowls too many.
      > For 302.
      [sad] I got up the stairs with it. With MY hips. I got to the door before I remembered.
      > What did you do?
      [calm] I knocked. You have to knock. Then I sat on the step and had some.
      ? Next time, call me. => [warm] Next time's Thursday. I'll make too much at half past six.
      ? I do that too. I go up. => [sad] ... I know you do. You leave the light on, on the second floor.`],
    [has("brave-nenek"), `[happy] He said something! At the tea! He said a whole SENTENCE!
      > What did he say?
      [laughing] "You've put sugar in mine"! Fifty years I've waited for that!
      > I'm happy for you, Nek.
      [calm] ... Say that again.
      > I'm happy for you.
      [sad] You are. It's only very far down, isn't it. Like a coin in a well.`],
    [null, `[calm] Hold this wool.
      > All right.
      [calm] Wider. That's how he used to hold it. The grey one, from the cellar.
      > Did he complain?
      [sad] He said nobody'd ever asked him to hold something and then not hit him.
      > ...
      [calm] Keep your thumbs up, nak. You're letting it go slack.`],
    [nights(2), `[worried] You didn't say good morning to me yesterday.
      > I didn't see you.
      [sad] I was THERE. I was the only thing on the street. I was waving a sock.
      > I'm sorry, Nek.
      [warm] I'm not cross. I've been old for a long time, I'm used to it. I just didn't think it'd be you.`],
    [nights(2), `[smug] I've found you a girl.
      > No, Nek.
      [smug] She works in a bank.
      > Nek.
      [calm] You used to laugh when I did that. ... You used to say, "Does she know VAT?"
      > Does she know VAT?
      [sad] It's no good now, nak. You said it to be kind.`],
    [evening, `[calm] This is the worst bit. When the lamps come on and people go in.
      > I didn't know you thought that.
      [calm] Everybody over sixty thinks that. We just call it "getting chilly".
      > ... It's getting chilly.
      [warm] It is. Sit closer.`],
    [close(2), `[calm] You asked me once if I'd like somebody to wait for me. The way I waited.
      > You said, don't hope for that.
      [calm] I said, go and knock. I've been thinking. You can't knock on theirs.
      > No.
      [sad] Then it isn't the same thing at all, and I shouldn't have been so clever about it. ... I'm sorry, nak. Give me your hand.`],
    [nights(3), `[calm] Do you want to know how long it took me?
      > How long?
      [calm] Until what? That's the trick. People say "how long", and they never say until what.
      > Until it was all right.
      [warm] Oh, that. A Tuesday in October. I was peeling a potato and I noticed I was humming. And I was so ANGRY with that potato.`],
    [morning, `[happy] Up with the birds!
      > The birds got up. I was already there.
      [worried] ... Did you lie down at all?
      > For a while. The ceiling's got a goat on it.
      [calm] Then we'll say good morning to the goat as well. Good morning, goat. Now eat this.`],
    [and(cat, nights(1)), `[smug] That cat's getting fat.
      > Everybody feeds her.
      [calm] Everybody feeds HER. She knocks on doors. She cries. She lies on her back and shows people her tummy.
      > ... Are you saying I should cry?
      [smug] I'm saying she's getting FAT, nak.`],
    [nights(3), `[calm] I'm knitting you something.
      > What is it?
      [calm] I don't know yet. I started a sock, and then I started a scarf, and then I thought, he'll need sleeves.
      > When will it be ready?
      [warm] When you stop asking like you're only being polite.`],
    [dreamt("count"), `[calm] You're counting your fingers.
      > Sorry. The little one from the ward counts things. I dreamt it.
      [curious] What did she get to?
      > One of everything.
      [sad] ... Tch. I've got six chairs, nak. Come and count MY house.`],
    [nights(5), `[calm] I'm old. I'm going to say an old thing.
      > Go on.
      [calm] They won't come back. And you won't be who you were. And one day somebody'll sit down next to you on a bench with a face like yours, and you'll know exactly what to put in their hand.
      > What?
      [warm] A fishball, nak. It's always a fishball.`],
    [fed, `[surprised] You've washed a plate!
      > How on earth...
      [smug] You've got soap behind your ear. A man who's washed a plate has had something ON it. Come here. ... Good boy.`],
    [nights(9), `[calm] It's made up its mind. It's a scarf.
      > Is it finished?
      [calm] It's as far as your elbow. I'm not hurrying it.
      > I'm not in a hurry.
      [warm] No. I've noticed. That's why it's getting so long.`],
  ],
  asks: [
    ["Nek, was it worth it?", `[calm] Which?\n> Having somebody. If you end up on the bench anyway.\n[calm] ... You go home and ask your jacket where it learned to hang up properly.`],
    ["What do you do with their things?", `[calm] His slippers are by the door.\n> Still?\n[smug] They're good slippers. They're not in anybody's way. I say excuse me.`],
    ["Can I sit here all day?", `[warm] You can sit here till you grow moss.\n> And then?\n[smug] Then I'll charge the tourists.`],
    ["Why isn't anybody else sad?", `[surprised] Nobody else? Have you LOOKED at the cook? He's put sugar in the salt!\n> I didn't notice.\n[warm] No. You can't, from inside it. That's not a sin. Just look up now and then.`, nights(1)],
    ["Do you ever get angry with him?", `[laughing] Every day! He left me with the taxes!\n> ...\n[warm] You can be angry with them, nak. They won't hear, and it does your colour good.`, close(1)],
  ],
  rest: [
    [hungry, "Six o'clock. My door. Bring nothing. You ARE nothing, you're all sleeve."],
    [wet, "Hat! HAT!"],
    [evening, "Go in before it gets chilly. You know what I mean by chilly."],
    [null, "Stand up straight. ... No. All right. Lean, then. I'm here."],
  ],
  do: [
    ["Lean on her for a second", `~ heart
      ...
      [warm] You're heavier than you look.
      > Sorry.
      [warm] Don't you dare move.`],
    ["Let her fix your collar", `~ tap
      [calm] There.
      > Do I look like a criminal with a mother?
      [sad] You look like a boy on a platform. Stand still, there's a thread.`],
  ],
};

export const driver = {
  hail: [
    ["Ojek? ... No. You haven't got a where, have you.", "Hey. The engine's warm. Just saying."],
    ["Bang Sebas! Still walking? ... Still walking.", "You just passed me. I waved. I did the horn."],
    ["Co-pilot. Seat's free.", "My man. Get on. We don't have to go anywhere."],
    ["I didn't take any customers this morning. Look, your helmet's here.", "I went past yours. Slowly. For a motorbike."],
  ],
  chat: [
    [first, `[excited] People want to GO places now! It's daytime! They've got places! I've had three fares!
      > Where did they go?
      [happy] The market! The market! And a dentist!
      > ...
      [calm] You'd have said something about the dentist, last week.
      > Did he have to pay?
      [sad] ... That isn't a joke, Bang. That's just what happens at a dentist.`],
    [null, `[calm] I'm going to say a place, and you're going to say yes or no.
      > All right.
      [curious] The hill.
      > No.
      [curious] The crossroad.
      > No.
      [curious] Round the block, very slowly, and back to the same spot.
      ? No. => [calm] Okay. That's okay. I'll ask tomorrow. It's a different block tomorrow.
      ? ... Yes. => [warm] Get on. Best route in town. I know a place exactly like this one.`],
    [hungry, `[worried] Your tank's empty.
      > I walked.
      [worried] I'm not talking about a bike, Bang. I can hear it from here. It's knocking.`],
    [wet, `[calm] I've got a poncho. It fits two.
      > I'm wet already.
      [calm] Then it won't be able to tell. Come under. It smells like a dog, but it's an honest dog.`],
    [has("r6"), `[sad] Somebody said "the horse girl" today. At the lamp. I turned round so fast I hurt my neck.
      > Who was it?
      [calm] It was just a girl. On a horse. On a T-SHIRT.
      > ...
      [shy] I gave her a free ride. She must've thought I was mad.`],
    [has("brave-driver"), `[calm] I wrote you the postcard. From past the last lamp. Did it come?
      > Not yet.
      [surprised] I posted it on Friday! ... I got back before it.
      > What's on it?
      [warm] A petrol station. It's got a bench. I wrote, "There's more of it, Bang. It keeps going."
      > The road?
      [calm] ... Yeah. The road.`],
    [nights(1), `[calm] My brother's bike, right? Melati.
      > You told me.
      [calm] I didn't tell you this bit. After, I put a sheet over her. Two years. I used to go and sit next to the sheet.
      > What made you take it off?
      [shy] It rained in the shed. I had to move her. And you can't push a bike like that without saying "come on, then". So I'd said it. And then I had to go somewhere.`],
    [nights(1), `[worried] That thing of yours hasn't moved since Friday.
      > The bike?
      [worried] It's got a leaf on the seat. A leaf, Bang. It's been there two days. I've been watching it like a film.
      > I don't know where I'd ride it.
      [calm] You don't ride it anywhere. You ride it so the battery doesn't die. Ten minutes. That's not a journey, that's maintenance.`],
    [nights(2), `[calm] You know what I miss? The swearing. The big detective, when I took that corner.
      > He held on to your jacket.
      [laughing] He held on to my EAR! He said he'd been chased by things with chainsaws, and this was worse!
      > ...
      [sad] Nobody's been scared on my bike since. They just look at their phones.`],
    [close(1), `[curious] Tell me the truth. If I said, "Get on, I'll take you to them." If there was a road.
      > I'd get on.
      [calm] You wouldn't ask how much?
      > No.
      [sad] ... I've looked, you know. I went all the way along it on Saturday. I thought, somebody ought to check.`],
    [nights(2), `[calm] There's a trick to long roads. You don't look at the end.
      > What do you look at?
      [calm] The next lamp. And then you're at it, and there's another one.
      > And when there aren't any more lamps?
      [calm] Then you're the lamp, Bang. You've got one on the front. That's what it's FOR.`],
    [morning, `[surprised] Bang! You're out! Are you a morning person?
      > I'm a no-longer-night person.
      [calm] What's the difference?
      > About four hours.
      [worried] Get on the back. You can sleep on my shoulder. I've had bankers do it.`],
    [evening, `[calm] I used to stay till late for the show. Lights, monsters, that lad with the trumpet noise.
      > The horn.
      [sad] Now I'm home by eight. My daughter said, "Papa, are you ill?"
      > What did you say?
      [warm] I said it's peacetime. She said, "Is that good?" She's nine. She's going to be terrifying.`],
    [nights(3), `[calm] Somebody asked me for a tour. "The street where it all happened."
      > What did you tell them?
      [calm] I said nothing happened. I said, people had supper.
      > ... That's right.
      [sad] They wanted their money back. So I gave it to them. It's not for tourists.`],
    [dreamt("road"), `[curious] You're limping.
      > I walked a long way in my sleep.
      [calm] After somebody?
      > She said it wasn't far.
      [sad] ... It never is. My brother used to say that. "Just round there." I've still got the map where he drew it. It goes off the paper.`],
    [nights(4), `[shy] I put your helmet on this morning. The pink one. Just to keep the dust out.
      > It's yours if you want it.
      [angry] It is NOT mine! It's YOURS! It was hers and I gave it to you and you don't give a thing like that BACK, Bang!
      > ... I'm sorry.
      [shy] No. Me too. Sorry. I just thought you were giving us back as well.
      > I'm not, Yusri. I'm only bad at presents.
      [warm] ... Good. Then put it on. It's crooked. Good.`],
    [nights(5), `[calm] Ten minutes. Round the block. For the battery.
      > ... All right.
      [surprised] What?
      > For the battery.
      [excited] For the BATTERY! Yes! Purely TECHNICAL! Hold this! Hold it! Don't look so happy about it, you'll spoil it!
      > I don't look happy.
      [warm] No. But you're holding the helmet.`],
    [and(cat, nights(1)), `[laughing] Your cat got on by herself! She sat on the seat and looked at me!
      > What did you do?
      [happy] I drove her to the lamp and back! She didn't pay!
      > ... Did she look for anybody?
      [sad] She looked at the hill road the whole way. How did you know?`],
  ],
  asks: [
    ["Where do people go, after the last lamp?", `[calm] Further. That's the name of the place. It's on the map.\n> And after that?\n[warm] I ran out of petrol, Bang. I'll let you know.`],
    ["Do you ever turn round and look back?", `[calm] That's what the mirror's for. Little one. Same size as a biscuit.\n> It's very small.\n[calm] It's meant to be. If it was bigger you'd hit a tree.`],
    ["What if I never want to go anywhere?", `[calm] Then I've got a very good parking spot. There's room for two.`],
    ["Would you take me somewhere if I didn't know where?", `[warm] That's my favourite kind. The meter doesn't know either.`, close(1)],
  ],
  rest: [
    [wet, "Poncho! Honest dog!"],
    [evening, "I'll do one more lap. If your light's on I'll do the horn. Quietly. It's got a quiet one."],
    [nights(2), "Ten minutes. For the battery. ... Tomorrow, then."],
    [null, "I'm just here. Same corner. You always know where I am."],
  ],
  do: [
    ["Honk his horn, once", `~ honk
      > ...
      [worried] That's it? One?
      > It sounded sad.
      [surprised] It's a B flat! ... Oh. It does, a bit. I never noticed.`],
    ["Sit on the back. Go nowhere", `~ hop
      [calm] Where to?
      > Here.
      [warm] ... We've arrived. That's three thousand. I'm kidding. Stay on.`],
  ],
};

export const photographer = {
  hail: [
    ["Oh. No. I won't lift the camera.", "That isn't a pose, is it. I'm sorry."],
    ["The light's lovely, and you've got your back to it.", "I'd say chin up, but I've retired it."],
    ["Come in. It's dim in here. It's kinder.", "Hello, you. The one in the window's looking better than you are."],
    ["No camera. Two chairs. Sit.", "I kept one frame. I'm not using it on that face."],
  ],
  chat: [
    [first, `[excited] DAYLIGHT! Do you know what I can do with DAYLIGHT? I've thrown away eleven bulbs!
      > It's very clear.
      [calm] It is. It's merciless. Turn round a moment.
      > Why?
      [sad] ... Never mind. I was going to say something about your cheekbones. It isn't the cheekbones I'm seeing.`],
    [null, `[calm] You've come to look at the window again.
      > I was just passing.
      [calm] You pass it from left to right, and then you pass it from right to left. It's the mill you stop at.
      > You kept it crooked.
      [warm] I'm not an animal.`],
    [hungry, `[curious] When I photograph people who haven't eaten, do you know what I see?
      > What?
      [calm] They blink slower. There's a sandwich under the cloth there. It isn't a prop. The last one was a prop, somebody ate it, we don't discuss it.`],
    [wet, `[calm] Rain on glass. Every photographer's got a hundred of those.
      > Are they good?
      [smug] Dreadful. It's just rain, with somebody thinking they're sad behind it.
      > ...
      [shy] Not you. Yours would be the real one. That's why I wouldn't take it.`],
    [has("t5"), `[calm] I've got one of the miller.
      > Of Theresa?
      [calm] She wouldn't pose. She said, "What do I do with my hands?" I said, "What do they usually do?" She fed the cat. I took it then.
      > Can I see it?
      [sad] Not today. I've watched you look at an empty chair for five minutes. You're not ready for a full one.
      ? Tell me when. => [calm] You'll tell me. You'll walk in and you won't look at the window first.
      ? Keep it safe. => [warm] It's in the box with my mother.`],
    [nights(1), `[curious] Do you know what an after-image is?
      > When you've looked at something bright.
      [calm] And you shut your eyes, and it's still there, in the wrong colours. It isn't a fault. It's your eye being loyal.
      > How long does it last?
      [warm] The brighter it was, the longer. So. I'd say you've got a while.`],
    [nights(1), `[calm] I've thrown away everybody's bad ones. Blinks, elbows. All but yours.
      > What have you got of mine?
      [laughing] Nineteen! You're walking out of every single one! There's a shoe! There's half a jacket!
      > I don't like being in the picture.
      [sad] No. And now I've got thirty-six frames of everybody laughing at something just off the edge. I know what it is. Nobody else is going to.`],
    [has("brave-photographer"), `[shy] It's developed. The portrait. Mine.
      > The one I took.
      [shy] I look like somebody.
      > You look like you.
      [calm] You said something, just before you pressed it. What was it?
      > I said, "It only takes a second."
      [sad] ... That's what I say. To all of them. I never knew how it sounded from the chair.`],
    [nights(2), `[calm] Everybody asks me to make them look happy. Nobody's ever asked for the other thing.
      > Would you do it?
      [calm] I'd do it well. That's the trouble. And then it'd be on your wall.
      > ... Then don't.
      [warm] No. I'd rather have a blank wall and you next to it.`],
    [close(2), `[calm] Laila Rahma, wedding of the year, 1998. Do you know who's in that one, in the corner of my window?
      > You?
      [calm] My sister. She lives in Rotterdam. We talk at new year. That's the last picture where she's looking at me.
      > Do you miss her?
      [sad] Every time I clean the glass. I clean it a lot. It's very clean glass.`],
    [evening, `[calm] This is the good hour. Everybody's got a gold edge.
      > Have I?
      [calm] ... Come out from the doorway.
      > Here?
      [sad] Yes. Yes, you've got one. You can't see it. That's the irritating thing about it. You never can, on yourself.`],
    [morning, `[surprised] I've never seen you by morning.
      > What does it look like?
      [calm] Younger. More tired. There's a crease on your cheek from the pillow.
      > I slept on my hand.
      [warm] Then you slept. That's proof. I'm a great believer in proof.`],
    [nights(3), `[calm] A woman wanted to buy the mill.
      > The picture?
      [calm] For her hall. She said, "It looks so peaceful, there's nobody in it."
      > What did you say?
      [angry] I said it's FULL. I said it's the fullest picture in this shop, and it's not for sale, and the frame shop's next to the bank!`],
    [dreamt("window"), `[curious] You look like a double exposure.
      > I dreamt I was looking at myself.
      [calm] From outside?
      > He'd put two cups out.
      [sad] ... I've had to do it for a living, Sebas. Look at people through a pane of glass and not knock. I don't recommend it.`],
    [nights(4), `[calm] I'm still saving that frame. The last one on the roll.
      > You said you were scared.
      [calm] I was. It's not that now. I'm waiting for something.
      > What?
      [warm] I'll know it. It won't be a smile, I've got drawers of those. It'll be you looking at something because you want to see it.
      ? What if it doesn't come? => [warm] Then I've got a camera with one picture in it. There are worse things to have in a drawer.
      ? Don't wait up. => [laughing] I'm a photographer! It's the only thing I DO!`],
    [nights(5), `[calm] Do something for me. Tell me one thing that was funny today.
      > Nothing was.
      [calm] One thing.
      > ... The guard saluted a bin.
      [laughing] He did NOT!
      > It had a hat on.
      [warm] There. Don't move. I'm not taking it. I'm only looking.`],
    [has("w1"), `[calm] Your friend with the bad face. He asked me for a passport photo.
      > Sebastian? He hadn't got a passport.
      [sad] That's what I said. He said, "Then it's just a photo."
      > Did he keep it?
      [calm] He looked at it for a long time and said, "Who's that guy?" Then he left it here. He's in the second drawer. He's almost smiling. It's awful. It's my best work.`],
  ],
  asks: [
    ["Is there one with all of us in it?", `[calm] No.\n> Not one?\n[sad] Somebody was always fetching a chair. ... It was you. You were always fetching a chair.`],
    ["Do pictures help?", `[calm] For about a year they hurt. Then for about a year you forget them. Then one day you show one to somebody and say, "Look at that idiot's hat."`],
    ["What do I look like, from outside?", `[calm] Like a man waiting for a shutter that's already gone.`, nights(1)],
    ["Can I sit in the dark room?", `[warm] Mind the trays.\n> I won't touch anything.\n[calm] I know. Take as long as you like. Things come up slowly in there. That's the idea.`],
  ],
  rest: [
    [evening, "Stand there a second. ... Nothing. It was just nice light."],
    [has("ph"), "The mill's still in the window. It's still crooked. Go on."],
    [null, "I won't say \"don't move\". You've been doing too much of that."],
    [null, "Door's open. It's only dark because of the paper."],
  ],
  do: [
    ["Hold the lamp for her", `~ light
      [calm] Left. Bit more. ... Stop.
      > Is that right?
      [sad] It's perfect. It's shining on nobody. I only wanted to see where they'd have stood.`],
    ["Look through the camera", `~ flash
      > It's upside down.
      [calm] It always is, on the inside. The lens doesn't turn it back. You have to do that part yourself.`],
  ],
};
