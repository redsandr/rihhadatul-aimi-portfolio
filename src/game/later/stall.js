// The satay cook and the coffee man, afterwards. One of them can't bear a
// quiet customer, and the other one has had a lot of practice at them.
import { and, cat, close, dreamt, evening, fed, first, has, hungry, morning, nights, wet } from "./when.js";

export const cook = {
  hail: [
    ["Bang! ... You walked past me. You walked PAST me!", "Hey. Hey, you. Eat something."],
    ["Bang Sebas. Usual? ... One portion?", "Sit. I won't talk. I'll talk a bit."],
    ["There he is. ... Come here where it's warm.", "Sebas. I burnt one. On purpose. Come on."],
    ["I kept you the stool. Nobody wanted it. I said somebody did.", "I saw your light on at four, Bang. I was up too."],
  ],
  chat: [
    [and(first), `[happy] Bang Sebas! It's FRIDAY! There's a Friday! Look at it!
      > It's very bright.
      [excited] Isn't it! I can see my own prices!
      > ... Yeah.
      [worried] You're looking at it like it's a bill.
      ? I thought it'd be different. => [calm] Different how? ... No. Don't tell me. I was thinking about the stool too.
      ? I'm only tired. => [calm] Everybody's tired. You're something else. Sit.`],
    [hungry, `[curious] What did you have for breakfast?
      > I'm having it now.
      [angry] You're having AIR now! You're standing in smoke with your mouth shut!
      > It's got a lot of protein in it.
      [worried] That's a joke. Your mouth made a joke and your face didn't come with it.`],
    [hungry, `[calm] Two sticks. Before you say anything.
      > I'm not hungry, Bang.
      [calm] I didn't ask your stomach. Your stomach's an idiot. I'm asking your hand.
      ~ bite
      > ...
      [warm] There. Now it's had a meeting with your stomach. They'll sort it out.`],
    [wet, `[calm] Nobody comes when it rains.
      > I came.
      [sad] You came because you didn't notice it was raining.
      > ... Is it?
      [worried] Bang. Get under the cover. Get UNDER the cover.`],
    [and(cat, nights(1)), `[curious] Your cat's been fed. In case you were wondering.
      > I wasn't. ... I should have been.
      [warm] She came by herself. She sat down and looked at the tenth stick.
      > Did you give it to her?
      [sad] I gave her the ninth.`],
    [null, `[calm] Can I ask you something? You don't have to answer.
      > That's what people say when you do.
      [sad] Do you still smell it? The bread?
      > In the mornings. For about a second.
      [calm] Me too. I think it's in the awning.
      ? Don't wash the awning. => [warm] Nineteen years I haven't washed it. I've finally got a reason.
      ? It'll go. => [sad] ... Yes. Don't say it so quickly, though.`],
    [has("r6"), `[calm] I still count to ten.
      > It's a good number.
      [sad] I put ten on, and my hand's already reaching for the next ten, and there's nobody with their mouth open.
      > You could sell them.
      [angry] I SELL them! People buy them! They say, "Thank you, very nice"! She used to say, "Who made this, and can I fight him?"
      > ...
      [laughing] ... Sorry. Ha. ... Oh, dear.`],
    [null, `[worried] You've stopped complaining about the smoke.
      > Have I?
      [worried] Every night. "It's following me, Bang." "It's got my jacket, Bang." Now you just stand there and it goes round you.
      > Maybe it's got what it wanted.
      [sad] Don't say things like that near my grill. They get into the meat.`],
    [nights(1), `[curious] What did you do last night?
      > I lay down.
      [calm] And then?
      > And then it was today.
      [sad] ... That's the worst story anybody's ever told me, and I know the driver.`],
    [has("brave-cook"), `[happy] He did forty on his own! FORTY! The boy! I stood by the sea the whole time!
      > That's good, Bang.
      [shy] You were going to stand there with me. With your back turned.
      > ... I forgot.
      [calm] I know. I saved your bit of the wall. It's not going anywhere, it's a wall.
      ? I'm sorry. => [warm] Don't be sorry. Be there Tuesday.
      ? I'd only have been quiet. => [warm] So was I! For an hour! It was HORRIBLE! I needed somebody to be quiet WITH!`],
    [nights(1), `[calm] My wife asked after you.
      > What did she ask?
      [shy] She said, "Is that boy still ordering for two?"
      > What did you say?
      [sad] I said it was a big appetite. She looked at me. She's known me a long time.`],
    [null, `[curious] Teach me something. You used to teach me something every time you sat down. VAT. The other VAT.
      > I can't think of anything.
      [worried] Anything. How much is a stick?
      > You know how much a stick is.
      [sad] I know I know. I wanted to hear you be annoying about it.`],
    [nights(2), `[calm] There was a man here at lunch. Black jacket. Same hair, from behind.
      > And?
      [shy] I shouted "Bang Sebas" at him. He sat down and ate twelve.
      > So it worked out.
      [sad] He was very cheerful. I didn't like it.`],
    [has("t5"), `[calm] She told me I use too much sugar.
      > She told everybody they use too much sugar.
      [sad] I've cut it by half. Nobody's noticed. I keep looking up to see whether she has.
      > She'd have noticed.
      [warm] She'd have said "hm". And then she'd have had another one.`],
    [nights(2), `[worried] You paid me twice yesterday.
      > Did I?
      [worried] YOU. Paid the WRONG AMOUNT.
      > It isn't the end of the world.
      [scared] It's how it STARTS, Bang! ... Here. Take it. Count it. Please count it.
      ~ paper
      > ... It's right.
      [sad] You didn't count it.`],
    [close(2), `[tired] I'll tell you a thing. After my father's funeral I opened the stall at five. Same as always.
      > Why?
      [calm] Because the coals don't know. That's the good thing about coals. You light them, and they go, and they don't ask how you are.
      > I haven't got any coals.
      [warm] You've got mine. Stand here. Fan that.`],
    [nights(3), `[calm] It's quieter without them. I thought I'd like it.
      > You hate quiet.
      [sad] I thought I'd like it for ONE day. I was going to have a day.
      > What did you do with it?
      [shy] I sang. The goat woman heard me from the crossroad. She thought something had got stuck in a fence.`],
    [evening, `[calm] Closing soon. There's six left.
      > I've got nowhere to put six.
      [warm] Then take three, and I'll take three, and we'll both lie about it.
      ~ bite
      > They're good.
      [sad] You say that like you're reading it off a form.`],
    [morning, `[surprised] You're up! It's eight! In the MORNING!
      > I didn't go to bed. It's not the same thing.
      [worried] No. ... No, it isn't. Did you want an egg? I've got one egg. It's mine, but I've gone off it.
      ? Thanks, Bang. => [warm] Eat it here. So I can see it go in.
      ? Keep it. => [angry] I've got nineteen years of eggs, Bang! TAKE THE EGG!`],
    [dreamt("breakfast"), `[curious] You're looking at my big table.
      > Did we ever all have breakfast here?
      [sad] All of us? No. There wasn't a morning yet. ... Why?
      > No reason. Somebody lost a shoe.
      [calm] ... Was I in it?
      > You found the shoe.
      [warm] Of course I did. ... Good. I'm glad I was some use.`],
    [nights(3), `[calm] I had an idea. Friday nights. Everybody. One long table.
      > We did that.
      [calm] Again, I mean.
      > It won't be the same, Bang.
      [sad] I KNOW it won't be the same! I'm not asking for the same! I'm asking for PLATES!
      > ...
      [calm] ... Think about it. You don't have to be good company. I've got a cousin who's worse.`],
    [nights(4), `[shy] The nephew asked me if you're angry with him.
      > With him? Why?
      [sad] He said good morning and you said, "Is it?"
      > I meant it as a question.
      [calm] I told him that. I told him, "He means everything as a question. It's his job." He's put extra on your stick, though. Say something nice about it.
      ? Tell him it's good. => [angry] YOU tell him! He's THERE! He's got an ear on each side!
      ? I'll tell him. => [warm] Use your face when you do it. Any part of it.`],
    [nights(5), `[calm] I'm not going to ask how you are any more.
      > Thank you.
      [calm] I'm going to say how I am. And then you'll know what it sounds like when somebody answers.
      > How are you, Bang Zul?
      [sad] My back hurts, my nephew's better than me, and I miss a girl with a sword who called my sauce "suspicious".
      > ... That's a good answer.
      [warm] It took me all morning. Go on. No hurry. I'm here till ten.`],
    [nights(7), `[calm] I laid the table last night. By myself, after closing.
      > For how many?
      [sad] I stopped at fourteen. My hand had the next plate in it already.
      > What did you do with it?
      [warm] I ate off it, Bang. It's a plate.`],
  ],
  asks: [
    ["Does it get easier?", `[calm] What, the grill?\n> No.\n[sad] ... Oh. That.\n[calm] No. You get stronger arms. It weighs the same.`],
    ["Do you think they're eating?", `[warm] SHE is. Wherever she is, somebody's cooking and somebody's losing.\n> And the others?\n[calm] I gave them all a bag. You know that. You carried it.`],
    ["Why do you still put out the stool?", `[shy] It's a stool. It lives there.\n> You wipe it.\n[sad] ... It's a clean stool. Leave my stool alone.`],
    ["Do I look that bad?", `[calm] You look like the last one in the tray.\n> Overdone?\n[warm] No. Just the one nobody picked up yet. Those are the best ones. I eat them myself.`, close(1)],
    ["Can I just stand here?", `[warm] It's free. Standing's always been free.\n> I don't have anything to say.\n[calm] I know. I've got plenty. We'll average out.`],
    ["What do you do when nobody comes?", `[calm] I light it anyway.\n> And if nobody comes the next day?\n[calm] I've already bought the charcoal, Bang. What am I going to do, eat it?`, nights(2)],
  ],
  rest: [
    [hungry, "Have you eaten? That's all I'm going to say. Have you?"],
    [wet, "Come under. You're making me cold."],
    [evening, "Go home while it's still early. Tomorrow I'm doing the crispy ones."],
    [null, "I'm here. That's all. I'm always here. It's a stall."],
    [null, "One portion. I've stopped asking. ... I'll put an extra stick in."],
  ],
  do: [
    ["Fan the coals. Don't talk", `~ smoke
      ...
      > ...
      [calm] You're doing it right.
      > I'm not thinking about it.
      [sad] That's how you do it right. I just never wanted you to be good at it.`],
    ["Taste one, because he's looking", `~ bite
      > It's good.
      [sad] ... You kept talking.
      > What?
      [sad] You're supposed to go quiet at the first bite. You were quiet before, and then you said "it's good". You did it backwards.`],
  ],
};

export const barista = {
  hail: [
    ["Evening. Black. ... Yes, I can see that.", "Sit where you like. I won't ask."],
    ["Bang Sebas. I've put the small lamp on.", "Your corner. It's quiet over there today."],
    ["I heard your door. I put the kettle on.", "You're on the wrong side of the table. That's all right."],
    ["No question today. Unless you want one.", "Come in. Shut the door. Let it be outside."],
  ],
  chat: [
    [first, `[calm] So. It rang four times this morning. The bell on the door, I mean.
      > That's good for business.
      [calm] I looked up four times.
      > ... Me too. I was outside. I looked up when they went in.
      [sad] Then we're both idiots. Milk?
      > I don't take milk.
      [warm] I know. I wanted to hear you say something you were sure of.`],
    [hungry, `[calm] I'm not giving you coffee.
      > It's a coffee shop.
      [calm] It's a coffee shop with a soup in it. You'll have the soup, and then we'll see about the coffee.
      > You're auditing me.
      [smug] I learned it somewhere.`],
    [hungry, `[curious] When you drink that on nothing, does it hurt?
      > A bit. Here.
      [calm] That's not sadness, Bang. That's acid. They feel the same from the outside.
      > And from the inside?
      [warm] One of them goes away if you eat a biscuit. Here's a biscuit. Let's find out how much of each you've got.`],
    [and(nights(1), morning), `[calm] You're early.
      > I'm late. I'm still on yesterday.
      [calm] What time did yesterday stop?
      > About ten past three. I watched it.
      [sad] I had the light on then. Next time, watch it from here. It's the same time, but there are chairs.`],
    [wet, `[calm] It's nice, rain on that window.
      > Someone I know used to run out in it.
      [calm] And stand there with her mouth open. I remember. I mopped up after her for an hour.
      > Were you cross?
      [sad] Furious. ... I looked at the floor this morning. It's very dry.`],
    [null, `[calm] You didn't ask what tonight's gossip is.
      > What's tonight's gossip?
      [calm] There isn't any. Everybody's behaving. The sure one said "possibly". It's like working in a waiting room.
      > What are they waiting for?
      [sad] Same thing you are, I think. For the door to be somebody.`],
    [has("w1"), `[curious] Do you know what he left as a tip? The other Sebas?
      > What?
      [calm] A match. One. He put it on the saucer and said, "In case it gets dark."
      > It isn't even dark.
      [sad] No. I've got it by the till. I keep thinking, not yet.`],
    [null, `[calm] There's a thing people do. They come in, they order, and they put their bag on the other chair.
      > So nobody sits there.
      [calm] So it doesn't look empty. You did it just now. With your jacket.
      > I was warm.
      [warm] You're always cold, Bang. Leave it there. It's a good place for a jacket.`],
    [nights(1), `[calm] I've got a customer I'm worried about.
      > Who?
      [calm] Tall. Good hair. Comes in, looks at the cup, says "thank you", and leaves it full.
      > Maybe he isn't thirsty.
      [sad] Maybe. He says "thank you" very politely. That's the bit that worries me.`],
    [has("brave-barista"), `[calm] I put your tape on last night. Side B.
      > The street.
      [sad] You recorded it before, didn't you? It's from back then. There's somebody laughing in it, at about four minutes.
      > ... I didn't know that was on there.
      [calm] It's far away. You have to know who it is.
      ? Who is it? => [sad] You know who it is. She's laughing at the cook.
      ? Don't tell me. => [warm] All right. ... It's a good laugh, though. I'll leave the tape by the till.`],
    [nights(2), `[curious] What did you do before, on a night like this?
      > Before what?
      [calm] Before all of them.
      > I sat at home and worked, and I thought I was fine.
      [calm] Were you?
      > I didn't have anything to compare it with.
      [sad] ... No. That's the trouble with a comparison. You can't give it back.`],
    [null, `[calm] Say the first thing you think of. Hot.
      > Bread.
      [calm] Cold.
      > Two fourteen.
      [calm] Door.
      > ... Can we stop?
      [sad] Yes. Sorry. I thought it'd be a game.`],
    [nights(2), `[calm] I nearly rang your bell this morning.
      > Why didn't you?
      [shy] I got to the step, and I thought, he'll think it's somebody else. And then he'll open it, and it'll be me.
      > I wouldn't have minded.
      [sad] No. But I'd have seen your face change. I'm nosy, Bang. I'm not brave.`],
    [has("w1-out"), `[calm] Dust on the phone. I noticed it today.
      > It used to ring at three.
      [sad] And I'd say, "Warung", and there'd be somebody breathing, and I'd know it was for him.
      > Do you want me to ring it?
      [calm] ... No. Then I'd know it was you. ... That's kind, though. Drink that.`],
    [nights(3), `[calm] He was gone nine years before I drank out of his cup. My friend. You know that.
      > I know.
      [calm] I'm not telling you so you'll think it takes nine years.
      > How long does it take?
      [warm] It took one afternoon. I just didn't start until the ninth year.
      ? I don't know how to start. => [calm] No. I sat here with the cup in my hand for two hours. That turned out to be starting.
      ? I don't want to start. => [sad] ... That's honest. That's allowed. I'll keep the lamp on in the meantime.`],
    [evening, `[calm] I'm closing. You can stay while I do the chairs.
      > I can help.
      [warm] You can do that one.
      ~ tap
      > This was Theresa's chair. That time she came in.
      [sad] I know. That's why I gave you that one. I've been stacking the others round it.`],
    [nights(3), `[calm] Do you remember what you said the first time I asked you a real question?
      > "I'm just here for coffee."
      [laughing] You said it four times! I hadn't asked the other three!
      > I'd say it better now.
      [curious] How?
      > ... I'm just here.
      [sad] ... Yes. That is better. I don't like it, but it's better.`],
    [and(cat, nights(2)), `[calm] The cat waits outside when you're in here. She never used to.
      > She's guarding the door.
      [calm] From what?
      > In case I go somewhere, I think.
      [sad] ... Clever cat. Finish that, and then go out and tell her you didn't.`],
    [nights(4), `[calm] I'm going to say something, and you can pretend I said it to the glass.
      > All right.
      [sad] You looked after this whole street. You fixed the signs, you carried the bags. You asked everybody what they needed. And when they'd all got it, you stood up, and you'd got nothing in your hands.
      > ... I didn't mind.
      [sad] I know you didn't. That's the bit I'm telling the glass.`],
    [nights(5), `[calm] You laughed yesterday.
      > Did I?
      [calm] Half. Through the nose. The student dropped his spoon in his shoe.
      > I felt bad about it afterwards.
      [curious] About the spoon?
      > About laughing. It was a bit like leaving somebody behind.
      [sad] ... They'd have laughed, Bang. All of them. The loud one would've made him do it again.`],
    [fed, `[calm] You've got colour today.
      > I had an egg.
      [warm] An egg! I'll put it on the board!
      > Please don't.
      [calm] I won't. ... I've written it down at the back, though. In the book where I keep things that happened.`],
    [nights(12), `[calm] Somebody asked who the chairs at the back are for.
      > What did you say?
      [calm] I said, "Whoever's late."
      > They're not late, Bang.
      [warm] No. But it's a good thing to say about a chair.`],
  ],
  asks: [
    ["How long did you listen for him?", `[calm] For the bell? Oh, years. Then one day I noticed I hadn't looked up.\n> Was that good?\n[sad] I went into the back and had a word with myself. It felt like bad manners.`],
    ["Was I always this quiet?", `[calm] No. You used to be quiet like somebody working something out.\n> And now?\n[sad] Like somebody who got the answer.`],
    ["Do you want me to go?", `[surprised] Go? Where?\n> I'm bad for the mood in here.\n[warm] Bang. The mood in here is four men and a graph. You're holding it UP.`],
    ["Ask me a question. A normal one", `[curious] Milk?\n> No.\n[warm] There. We did it. That was a whole normal conversation.`, nights(1)],
    ["Did they like it here, do you think?", `[calm] The doctor folded his napkin. The swordswoman carved something under table two. I've not told anyone what.\n> What did she carve?\n[sad] "Good soup." And a little sword. I'm never replacing that table.`, close(2)],
    ["What do you do between two and four now?", `[calm] The same as always. I talk to the kettle.\n> Does it help?\n[warm] It boils. It's the only one in here that finishes what it's saying.`],
  ],
  rest: [
    [hungry, "Soup first. I'm not discussing it."],
    [evening, "Lamp's on till late. You don't have to have a reason."],
    [nights(3), "Same chair? ... Same chair."],
    [null, "Leave the cup if you don't want it. I'll know you were here."],
  ],
  do: [
    ["Hold a cup, just to hold it", `~ cup
      [calm] Is it too hot?
      > A bit.
      [warm] Good. Keep hold of it, then.`],
    ["Sit with him. Really no talking", `~ cup
      ...
      > ...
      ...
      [sad] You used to fidget.`],
  ],
};
