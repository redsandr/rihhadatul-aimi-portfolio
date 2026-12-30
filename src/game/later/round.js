// The courier, the nurse and the night guard: three people who are used to
// noticing when somebody doesn't answer the door.
import { and, cat, close, dreamt, evening, fed, first, has, hungry, morning, nights, wet } from "./when.js";

export const courier = {
  hail: [
    ["Hey! ... Hey. I can slow down.", "Sorry! Sorry. Nothing for you today."],
    ["Sebas. I checked twice. There's no post.", "Walk with me? You can be slow. I'll be slow."],
    ["I had a minute. I kept it for you.", "I've got no parcel. I just turned round."],
    ["Two minutes. I'm late. I don't care.", "Here he is. Out of the house. That's delivered, then."],
  ],
  chat: [
    [first, `[excited] There's DAYS now! I've got a schedule! It's got a TUESDAY in it!
      > That's good.
      [happy] I've been early all morning! I was so early a woman shouted at me!
      > ...
      [worried] You usually say something there. Something about my knees.
      > How are your knees?
      [sad] ... They're fine, Sebas. They're both here.`],
    [null, `[shy] I've got to ask you something, and it's not about work.
      > Go on.
      [worried] You're at your window when I go past. At six. And at nine. And then at the four o'clock.
      > I like the view.
      [sad] It's a WALL. I've been behind you, Bang, I know what you can see from there. You can see me, and a wall.`],
    [hungry, `[worried] I left a box on your step.
      > I didn't order anything.
      [shy] It's rice. My mother's. There's no sender on it. That's so you wouldn't have to say thank you.
      > You've just told me.
      [scared] Oh no.`],
    [hungry, `[calm] My father says you can tell everything about a person from their bin.
      > What does mine say?
      [worried] It says "coffee". It just says "coffee", all the way down.`],
    [wet, `[calm] You know you're allowed to run, in the rain. I'd understand it.
      > There's no hurry.
      [sad] You're getting soaked at walking speed, Sebas.
      > It's the same amount of rain.
      [worried] It is NOT the same amount of rain! I've done the numbers on this!`],
    [has("tk"), `[calm] The doctor said, "Come back in two weeks, and I'll look at it."
      > Your knee.
      [sad] I've got it in my book. The appointment. It's got a time.
      > You know he won't...
      [shy] I know. I'm still going to go. I'm going to stand where he stood, and bend it.
      ? I'll come with you. => [warm] ... Would you? You could say "hm". He always said "hm".
      ? What for? => [sad] Because I said I would. It's in the book.`],
    [null, `[curious] Is it all right if I ask what was in the letter? The one you posted?
      > A job application.
      [surprised] That's ALL? I've been so careful around that mailbox!
      > That's all it was.
      [calm] It didn't look like that's all it was. You held it like it was asleep.`],
    [nights(1), `[worried] There's nothing for you. I'm saying it now, so you don't have to look at my bag.
      > I wasn't looking.
      [sad] You looked at it from over there. You looked at it from the lamp.
      > It's only been a day.
      [calm] Two. ... It's fine. Letters are slow. I know letters. They stop and look at things.`],
    [has("brave-courier"), `[happy] I went again! To my father's! I rang TWICE, and then I stood there!
      > How long?
      [excited] Nine seconds! He said, "You're letting the cold in"! That's the longest thing he's ever said on that step!
      > I'm glad, Fikri.
      [calm] ... You are, aren't you? You really are. It just doesn't get as far as your face.`],
    [nights(2), `[calm] I had one for 302 today.
      > What was it?
      [sad] A catalogue. For curtains. They never opened a curtain in their lives.
      > What did you do with it?
      [shy] I couldn't write "moved away". I put it under the door. There's quite a pile. It sounds like somebody's in there, when it lands.`],
    [nights(2), `[curious] What do you do, when you've got nothing left to deliver?
      > I don't know. I think I'm there now.
      [worried] I go home and take my shoes off and look at them.
      > And then?
      [calm] And then I put them by the door. For tomorrow. ... It isn't much. But it's pointing the right way.`],
    [nights(1), `[shy] Can I tell you the truth about something? I ring your bell sometimes.
      > That's you?
      [scared] Not at NIGHT! In the morning! I ring it and I run!
      > Why?
      [shy] So you'll come to the door. You always come to the door. And then you're UP.`],
    [close(2), `[calm] You asked me once what they're all doing, on the other side of the door. When they open a box.
      > You asked me that.
      [sad] Did I? ... Well, I know now. They stand there with the paper in their hand, and they look at the door.
      > Why?
      [sad] In case whoever sent it's still there.`],
    [nights(3), `[excited] I've got a joke. I got it off a customer.
      > Go on.
      [excited] Why did the parcel cross the road?
      > Why?
      [shy] ... I don't know. She shut the door.
      > ...
      [worried] That was nearly a smile. I'm writing it down as attempted.`],
    [morning, `[surprised] Sebas! It's half past six! Are you getting up or going to bed?
      > I haven't decided.
      [calm] Decide "getting up". Look, there's a sun. It's right there, it's doing all the work.
      > It does it every day.
      [warm] YES! Isn't that amazing? With no signature!`],
    [dreamt("box"), `[worried] Why are you patting your pocket?
      > I dreamt it was still in there.
      [calm] The letter? No. No, I saw it go. I was on the corner. It went in, and you stood there for eleven minutes.
      > Eleven?
      [sad] I was late for three doors. I didn't want to walk past you.`],
    [has("r6"), `[calm] She raced me once. The one with the ash hair. To the lamp and back.
      > Who won?
      [laughing] She stopped to pet the cat, and she STILL won!
      > ...
      [sad] I go fast along that bit now, and there's nobody next to me. It's a strange feeling, winning.`],
    [nights(4), `[worried] I asked the depot what happens to a parcel nobody comes for.
      > What happens?
      [sad] They keep it thirty days, and then somebody gives it to me. I've got four at home. I don't open them.
      > Why do you keep them?
      [warm] Somebody chose the box, Sebas. Somebody went, "that one, that's the right size". You can't throw that out.`],
    [nights(5), `[calm] I've put you on the round.
      > I'm not expecting anything.
      [calm] I know. It says, "Sebas. Nothing. Knock anyway." Ten past nine. Every day but Sunday.
      > You'll be late for the others.
      [warm] I've asked them. They all said, "Go there first."`],
    [nights(10), `[worried] You opened before I knocked, yesterday.
      > I heard you running.
      [sad] I'd got my hand up. I'd got the whole knock ready.
      > Do you want to do it now?
      [happy] ... Yes please.
      ~ knock`],
  ],
  asks: [
    ["Do letters ever just get lost?", `[calm] No. They get late. "Lost" is what people call it when they stop looking.\n> That's kind of you.\n[worried] It isn't kind! It's section four!`],
    ["Can you carry something for me?", `[excited] Always! What is it?\n> I don't know. It's heavy, and it's got no address.\n[sad] ... Oh. ... I can walk next to you while you carry it. I'm allowed to do that.`],
    ["Do you still run past their doors?", `[shy] I slow down. I didn't decide to. My feet do it.\n> Mine too.\n[calm] I know. I've seen you do it. You do it at the stairs.`],
    ["What's the furthest place you deliver to?", `[calm] The last lamp. After that it's somebody else's round.\n> Whose?\n[calm] I don't know. I hope they check that the boxes are dry.`, nights(2)],
  ],
  rest: [
    [hungry, "There's rice on your step. I didn't put it there. It's from me."],
    [wet, "Get IN! You're not a parcel! You're not even wrapped!"],
    [null, "Nothing today. I looked properly. I'll look tomorrow."],
    [null, "Ten past nine. I'll knock. You don't have to say anything. Just make a noise."],
  ],
  do: [
    ["Walk one door with him", `~ step
      [calm] You're not in the way. I just want to say that. You're not slowing me down.
      > I'm slowing you down a lot.
      [warm] Yes. I said it because you're nice.`],
    ["Hold the box while he ties his shoe", `~ land
      > It's light.
      [calm] It's a scarf. For somebody's sister.
      > ...
      [worried] You can give it back now. ... Sebas? You can give it back.`],
  ],
};

export const nurse = {
  hail: [
    ["Evening. Look up a second. ... Hm.", "You're walking like a ward corridor."],
    ["Hi, dek. When did you last drink water?", "Slow down. ... No, you're already slow. Sorry."],
    ["Come here. I'm not examining you. I'm looking.", "Did you sleep? You can lie. I'll know."],
    ["I'm off shift. I'm asking as a person.", "There you are. I came round this way on purpose."],
  ],
  chat: [
    [first, `[happy] Morning shift. Me! I start on Monday! I'm going to see what a lunch looks like!
      > You earned it.
      [warm] So did you. You got the whole street here.
      > ...
      [calm] That's an interesting face for somebody who won.
      ? It's just my face. => [calm] No. I know your face. That one's wearing it.
      ? I don't think I won. => [sad] ... No. I suppose it does depend what you were playing for.`],
    [hungry, `[calm] Hands out. Flat.
      > Why?
      [worried] They're shaking. When did you eat?
      > What counts?
      [calm] If you have to ask what counts, it was yesterday. Sit. I've got a banana. It's been in this pocket since Wednesday. It's still better than what you've got.`],
    [hungry, `[tired] I'm going to tell you what I tell the interns. Eat before you decide anything. Sleep before you believe anything.
      > What if I can't do either?
      [warm] Then eat BADLY. Sleep BADLY. I'm not marking it.`],
    [and(wet, has("brave-nurse")), `[warm] It's raining.
      > I noticed.
      [warm] I said I'd knock on your window. I did knock. At six.
      > ... I thought it was the rain.
      [sad] It was me and the rain. I stood there with it open. All eight ribs. ... Come on. It's still going. Come and hold half.`],
    [wet, `[calm] You haven't got a coat on.
      > It's only water.
      [sad] That's what they all say, and then I meet them.`],
    [nights(1), `[curious] What's it like? When you wake up.
      > For a second it's all right.
      [calm] And then?
      > And then I remember which day it is.
      [sad] Yes. ... That second's real, too, you know. Everybody thinks it's a trick. It's just you, before you've picked everything up.`],
    [has("tn"), `[calm] He'd have handled you better than I do.
      > The doctor?
      [calm] He'd have sat down. He never stood over anybody. He'd have said something about the soup, and you'd have been crying by the second sentence.
      > I don't cry much.
      [warm] No. He told me. He said, "That one apologises instead."`],
    [null, `[calm] There's a thing that happens after a bad week. Everybody holds it together, and then it's over, and THEN they get a cold.
      > I haven't got a cold.
      [calm] I'm not talking about a cold.
      > ... How long does it last?
      [calm] It isn't that kind of thing. You don't get over it like a cold. You get used to carrying it. Then one day you go to pick something else up, and you find you've got a hand free.`],
    [nights(1), `[worried] I'm going to ask you properly now. Are you safe, at home? On your own?
      > I'm safe. I'm only sad.
      [calm] All right. ... Good. Thank you for answering that one straight.
      > Do you ask everybody?
      [warm] Everybody I'd like to see on Monday. If that answer ever changes, you knock on my door. Not at a good time. At ANY time.`],
    [has("case-fran"), `[calm] There's a drawing at the end of my corridor. A girl in a yellow dress. She's holding hands with everybody.
      > How many?
      [sad] I counted. She drew you twice.
      > Why twice?
      [warm] I thought it was a mistake. Then I looked. One's helping, and the other one's just standing there. She's got hold of that one tighter.`],
    [nights(2), `[tired] I had a patient today. Eighty-one. He's got nobody. He'd put a clean shirt on for visiting time.
      > Did anybody come?
      [calm] I took my badge off and went and sat there.
      > ... That's what the other coat's for.
      [warm] That's exactly what it's for. ... I thought about you while I was doing it. I don't know why. You've got a clean shirt on.`],
    [morning, `[surprised] You're up before me!
      > I don't think I stopped.
      [calm] Go home. Shut the curtain. Put one foot on the floor if your head won't stop.
      > Does that work?
      [calm] No idea. But it gives you something to do with a foot.`],
    [nights(2), `[curious] Do you talk to anybody? In the evenings?
      > The cat.
      [calm] And what does the cat say?
      > It says I'm late with supper.
      [warm] I like that cat. That cat's got clinical experience.`],
    [close(2), `[calm] Can I tell you what I do when I lose one?
      > If you want to.
      [sad] I say the name. Out loud, once, at my own front door. Then I go in and I put the kettle on. I don't say "at least".
      > And it helps?
      [calm] It isn't meant to help. It's meant to be polite.
      ? Theresa. => [sad] ... Yes. Good. That was very nicely said.
      ? I can't. Not yet. => [warm] No. Then we'll just stand at the door.`],
    [dreamt("oven"), `[calm] You've got your hand on your throat.
      > I dreamt I couldn't say something.
      [curious] Can you say it now?
      > There's nobody to say it to.
      [sad] ... That's not a throat problem. I wish it was. I'm good at throats.`],
    [nights(3), `[calm] You're thinner.
      > It's the jacket.
      [worried] It's a jacket with less in it. I'm coming round on Sunday with a pot. You don't have to talk. You have to own a spoon.
      > I've got one spoon.
      [calm] ... I'll bring a spoon.`],
    [nights(3), `[curious] What would you say to somebody who came to you like this? A client?
      > I'd ask to see the records.
      [calm] And?
      > And I'd say nothing's missing. It's all been signed for. It only looks like a loss because it was so much.
      [surprised] ... Dek. Did you hear that?
      > It's different when it's a client.
      [sad] It always is.`],
    [and(cat, nights(1)), `[warm] She's sitting on your foot.
      > She does that now.
      [calm] They do that. There's one at the hospital that isn't allowed in. It gets in. It always knows which bed.
      > ... Which bed does it pick?
      [warm] The one with somebody in it who says they're fine.`],
    [nights(4), `[calm] I'm not worried today. I want you to know that.
      > Why not?
      [warm] You've got odd socks on. Last week you'd got no socks on.
      > Is that a medical opinion?
      [warm] It's called "progress, slight". I've written it about people who went on to do all sorts of things.`],
    [fed, `[surprised] You've eaten!
      > How can you tell?
      [warm] There's egg on your sleeve. ... Don't wipe it. Let me look at it. That's the nicest thing I've seen all shift.`],
    [nights(11), `[calm] Nobody rang last night. I ate my lunch at lunchtime.
      > What was it like?
      [laughing] Warm! It was WARM, Dek!
      > I had lunch as well.
      [curious] At lunchtime?
      > Near it.`],
  ],
  asks: [
    ["Is it normal, being this tired?", `[calm] You were awake for all those nights and then everybody left. What would you call it?\n> Friday.\n[sad] ... Go home, dek.`],
    ["What did you do, the day after March?", `[sad] I went to work. It was the wrong thing.\n> What was the right thing?\n[calm] There wasn't one. But there was a softer chair.`, close(1)],
    ["Do you think they'll remember us?", `[calm] I've held a lot of hands. People forget my name before the lift comes.\n> That's bleak.\n[warm] They don't forget the hand.`],
    ["Will you tell me if I get worse?", `[calm] Yes.\n> Just like that?\n[warm] Just like that. Now you don't have to check. That's one job off your list.`, nights(1)],
  ],
  rest: [
    [hungry, "Banana. Pocket. I'm not joking."],
    [evening, "Go to bed. You don't have to sleep. Just go and be in it."],
    [null, "Water. Then whatever you like. But water."],
    [null, "My door's the green one. Any time. I mean the bad ones."],
  ],
  do: [
    ["Walk home with her, slowly", `~ step
      [calm] I don't have to slow down for you any more.
      > No.
      [sad] I liked it better when you had to.`],
    ["Let her check your pulse", `~ heart
      [calm] Hm.
      > Is it still open late?
      [sad] No. It's very regular. It sounds like somebody pacing.`],
  ],
};

export const guard = {
  hail: [
    ["Halt. ... No. Carry on. At ease.", "Evening, citizen. You needn't answer."],
    ["Sebas. Nothing to report. I wish there was.", "Who goes there? ... You. Only you."],
    ["Your light was on. I logged it. As company.", "I've done the round. Do you want to do it again?"],
    ["Stand by me a minute. That's not an order.", "You may pass. You could also not."],
  ],
  chat: [
    [first, `[happy] First daylight report! Visibility: enormous! Suspicious persons: none!
      > None at all?
      [calm] ... None at all.
      > You sound disappointed.
      [sad] I had seven, last week. I had a man with a sword the size of a DOOR. I didn't sleep. I've never been so happy.`],
    [hungry, `[calm] Rations.
      > I'm all right, Pak.
      [calm] It's half a sandwich. It's regulation. A man on watch eats at the same time every night, or he starts seeing things.
      > I wouldn't mind seeing things.
      [sad] ... No. I know. Take the sandwich.`],
    [and(evening, nights(1)), `[worried] It's ten past two. Listen. The pipe.
      > It isn't creaking.
      [sad] It stopped when they left. I stand here at ten past two, and nothing frightens me.
      > That's good, isn't it?
      [calm] I've brought a chair out. I'm waiting to see if it comes back.`],
    [wet, `[calm] Rain. It'll wash the chalk off.
      > The hopscotch?
      [worried] I put my coat over it. Don't write that down.
      > You're getting wet.
      [warm] I've been wet before. That's only got nine squares, and nobody to draw the tenth.`],
    [null, `[curious] Permission to ask a personal question?
      > Granted.
      [calm] You stand by the mailbox. Still. It's empty, Sebas. They empty it at four.
      > It's a habit.
      [calm] I've got one of those. I say "evening, Miss" to the third-floor window.
      > ... Does anybody answer?
      [sad] The curtain's very disciplined.`],
    [has("w1"), `[calm] He gave me advice, the other one. The policeman.
      > Sebastian. What did he say?
      [calm] He said, "Check the corners. Then go home. The second part's harder."
      > He was right.
      [sad] He said it like a man who'd only ever done the first part.`],
    [has("brave-guard"), `[shy] I've painted it. The street, with everybody in it. From memory.
      > Can I see?
      ~ paper
      > ... You've put me at the edge.
      [calm] That's where you stood. You were holding the door.
      > You can only see my back.
      [warm] It's a good back. It's the only one that's facing them.
      ? Can I have it? => [sad] Not yet. The paint's dry. I'm just not finished looking.
      ? It hurts to look at. => [calm] Yes. That's how I knew I'd got the blue right.`],
    [nights(1), `[worried] 03:10. Light on. Subject at window. That's my log.
      > You're logging me?
      [shy] I log everything. I put, "Subject appears to be well."
      > Was that true?
      [sad] It was the only box there was. I've drawn another one next to it, by hand. I haven't thought of a word for it.`],
    [nights(2), `[calm] I've got a proposal. You come on the round with me. Twice a week.
      > I'm no use, Pak.
      [calm] You're not supposed to be any use. You're supposed to hold the torch and disagree about owls.
      > ... Which nights?
      [happy] Tonight! And tomorrow! And it's twice a week, so then we stop, and you'll have to come and ask me WHY.`],
    [close(1), `[calm] The painting I've got at home, with the house in it. I told you I'd like to be inside it.
      > When it rains.
      [sad] I sat and looked at it last night. And I thought, there's nobody in there. I painted all those windows and I never put anybody in.
      > You could add someone.
      [shy] I tried. It looks like you. It isn't meant to. It's only that he's carrying two cups.`],
    [has("owl"), `[calm] Constable Owl sends his regards.
      > Does he?
      [calm] He's been sitting on the wrong roof. The flats. He used to watch the two on the third floor.
      > What does he do now?
      [sad] Watches. That's the job, Sebas. He doesn't stop because there's nothing in it.`],
    [nights(2), `[tired] Do you know what the hardest part of the night is?
      > Four o'clock.
      [surprised] ... Yes. How did you know?
      > You can't call it late any more, and you can't call it early.
      [calm] I call it "the box with no name". I walk faster. You can't outwalk it, but it does like a moving target less.`],
    [has("case-dungeon"), `[calm] I found a coin. By the grate. I've had it dusted for prints.
      > Whose is it?
      [calm] It's got two heads.
      > ... Cahara.
      [sad] It isn't lost property if he left it on purpose. I've put it back. Every night it's still there. Every night I say, "Heads".`],
    [morning, `[surprised] Sebas! The sun's up! You're off duty!
      > So are you.
      [shy] I'm finishing. I've been finishing since five. There's nobody to hand over to.
      > What do you say when you hand over?
      [calm] "All present."
      > ... I'll take it from here, Pak.
      [warm] ... Thank you. That's... I've been carrying that about for two hours.`],
    [dreamt("window"), `[calm] You were outside your own window last night. In your socks.
      > ... I was asleep. I thought I was asleep.
      [worried] You knocked. On your own door. I nearly blew the whistle.
      > Did anybody answer?
      [sad] I stood there with you, in case. Then you went in. You held the door open behind you. For quite a time.`],
    [nights(3), `[worried] I have to correct a report. I wrote "quiet night" on eleven nights. In March. In April. All year.
      > Weren't they?
      [sad] No. They were empty. I didn't know there was a difference. I hadn't got anything to hold it up against.
      > What will you put now?
      [calm] "Quiet." And then, underneath, "used not to be." They'll ask me what it means.`],
    [nights(4), `[calm] Do you know what a night guard's for?
      > Keeping people out.
      [warm] That's what I thought. Thirty years. It's so that if somebody can't sleep, there's a light going round, and they know it's somebody.
      > I hear your boots.
      [shy] ... Do you? I've been walking past yours twice.
      > I know. I count them.
      [warm] Then I'll keep it to a steady number.`],
    [nights(5), `[calm] There's a line in the regulations. "In the absence of an incident, the watch continues."
      > That's a bit sad.
      [calm] I used to think so. Read it again. It doesn't say why. It just says you don't stop because nothing's happening.
      > Is that supposed to cheer me up?
      [warm] No. It's supposed to get you to Tuesday.`],
    [nights(8), `[calm] I went past yours at two. Your light was off.
      > I was asleep.
      [surprised] ... All of it?
      > Till six.
      [shy] I stood there a while. In case it was the bulb.`],
  ],
  asks: [
    ["Is everybody accounted for?", `[calm] Fourteen on the street. One cat. One owl.\n> That's all of us?\n[sad] That's all of us. I've counted it from both ends.`],
    ["What do you write about me?", `[shy] "Walks well." "Looks at sky." "Said good evening, second attempt."\n> That's not suspicious.\n[warm] It isn't that kind of log any more.`, nights(1)],
    ["Do you miss being scared?", `[sad] Terribly. It meant there was something there.`],
    ["Can I borrow the torch?", `[calm] What for?\n> I just want to point it at something and have it be there.\n[sad] ... Here. Try the sea. The sea's always there.`, close(1)],
  ],
  rest: [
    [evening, "I'll go past yours at two. And at three. You needn't wave."],
    [wet, "Take my cape. I've got a hut. It's more of a cupboard. I've got a cupboard."],
    [null, "All present. ... As far as it goes."],
    [null, "Move along. Or don't. There's a chair."],
  ],
  do: [
    ["Do the round with him", `~ light
      [calm] Door.
      > Locked.
      [calm] Door.
      > Locked.
      [calm] 302.
      > ...
      [sad] ... We'll leave that one.`],
    ["Salute him", `~ hop
      [calm] Elbow's low.
      > Sorry.
      [sad] No. Leave it. It's the right height for today.`],
  ],
};
