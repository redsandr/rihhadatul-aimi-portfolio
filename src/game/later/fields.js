// Past the last lamp: the goat keeper, the stargazer, and the postman who
// used to be something else.
import { and, cat, close, dreamt, evening, fed, first, has, hungry, morning, nights, wet } from "./when.js";

export const keeper = {
  hail: [
    ["You. Mind the goats. ... They're minding you.", "Nine, ten, eleven. And one more, on two legs."],
    ["Long walk for somebody with no reason.", "Lean on that. It's what it's for."],
    ["Eleven saw you first. She's been making a noise about it.", "You're late. I hadn't said a time. You're still late."],
    ["Come in the field. The grass doesn't care.", "I counted twelve this morning. I'd put you in."],
  ],
  chat: [
    [first, `[calm] So that's what they look like by day.
      > The goats?
      [calm] They're DIRTY. I've been telling everybody they're white.
      > ...
      [curious] No? Nothing? I thought that one was quite good.`],
    [hungry, `[calm] There's goat's milk.
      > I'll have some.
      [surprised] ... Nobody's ever said that. Are you ill?
      > It's food.
      [worried] It really isn't. Sit down. I'll get you some bread to hide it in.`],
    [wet, `[calm] Get in the shed.
      > I don't mind it.
      [calm] The goats don't mind it either, and look at the state of them. In.`],
    [null, `[calm] They do it too, you know. When one's sold.
      > Do what?
      [calm] Stand at the gate. They don't make a noise. They just all face the same way for a bit.
      > How long's a bit?
      [calm] Till one of them gets hungry. Then it's a goat again.`],
    [nights(1), `[calm] You've got the look of a goat that's been left behind.
      > Is that an insult?
      [calm] It's an observation. A left-behind goat's got two ideas. One, stand very still. Two, eat a fence.
      > I haven't tried the fence.
      [warm] There's a loose one by the hut. You'd be doing me a favour.`],
    [has("lt"), `[calm] I lit the five last night, and I did one more.
      > There are only five.
      [shy] I put a jar on the end. With a candle in it. It's not in the order. The wind didn't blow it out.
      > Who's it for?
      [calm] Whoever's up at three looking out of a window. I don't know anybody like that. Do you?`],
    [has("r6"), `[calm] She'd stand just there. Your ash-haired one. She said it was the only place on the road that didn't smell like something following her.
      > What did it smell of?
      [laughing] GOAT! She said, "Nothing would dare."
      > ...
      [sad] It still smells of goat. I thought you might like to know that part's the same.`],
    [nights(2), `[tired] My husband went off for four months once. A ship. I wasn't sad. I was furious. I painted the hut.
      > Did it help?
      [calm] I painted it green, and he hates green. So, yes.
      > I haven't got anybody to be furious with.
      [calm] Paint something anyway. Paint it a colour they'd have had something to say about.`],
    [close(2), `[calm] When I started saying their names instead of numbers, I lost one, the same week. Six. Old Bintang.
      > I'm sorry.
      [sad] When she was Six, there'd have been a gap. When she was Bintang there was a HOLE.
      > Would you go back to numbers?
      [calm] I thought about it for a whole evening. ... No. She came when I said it. Numbers don't come.`],
    [morning, `[calm] You walked all this way before breakfast?
      > I woke up and I was already standing.
      [calm] Hold this one. She needs her foot looked at.
      ~ goat
      > What do I do?
      [warm] That. You're doing it. She's leaning on you. She only leans on people who aren't going to run off.`],
    [evening, `[calm] Eight's gone in. Nine's gone in.
      > Eleven's outside.
      [calm] She's waiting to be fetched. I've told you about that.
      > You said you'd look up at six.
      [sad] I did look up at six. She was looking at the hill road. She wasn't waiting for me.`],
    [nights(3), `[calm] People keep asking me, "Is he all right?" About you.
      > What do you say?
      [calm] I say, he's standing up, he's got all his legs, and he comes when there's salt.
      > ... That's a goat.
      [warm] It's the best I ever say about anybody.`],
    [nights(4), `[calm] You can have a job. If you want.
      > I'm waiting to hear about one.
      [calm] Not that sort. Six o'clock, stand at that gate and be a landmark. It's not paid. You get leaned on.
      > What's the point of it?
      [warm] They go past you and they know where they are. That's a big thing to be, for a post.`],
    [fed, `[surprised] That's the third time you've scratched that goat's ear.
      > Is it?
      [warm] You didn't notice. Good. Keep not noticing.`],
  ],
  asks: [
    ["Do goats miss people?", `[calm] Eleven won't eat the salt I bought her. She'll only eat the end of the old bag.\n> That's just taste.\n[sad] Yes. That's what I tell her.`],
    ["How do you stand the quiet, out here?", `[laughing] QUIET? There's eleven of them! One's got a cough!`],
    ["What if I hang up the bell?", `[calm] Then somebody'll come and look for you.\n> Who?\n[calm] Me. I'm the one who can hear it. I'd be cross, and I'd be there in ten minutes.`, has("gt")],
  ],
  rest: [
    [evening, "Go home before the dew. Or don't, and I'll find you a blanket. It's got a goat in it."],
    [null, "Lean on that. Go on. It's held up worse."],
    [null, "... ten, eleven. ... Twelve. Shut up, I'm counting you."],
  ],
  do: [
    ["Scratch a goat's ear", `~ goat
      > She's warm.
      [calm] They run hot. Stay there. She'll tell you when she's done.`],
  ],
};

export const stars = {
  hail: [
    ["Shh. Oh. You already are.", "You can keep the torch on. It's all right."],
    ["You're looking up! ... No. You're just looking.", "Hello! It's all still up there! I checked!"],
    ["Third brightest. A bit of cloud today.", "I kept the blanket on your side. It's dewy. Sorry."],
    ["Come and lie down. You don't have to look at anything.", "Oh good. I'd started talking to the tripod again."],
  ],
  chat: [
    [first, `[sad] It's DAYTIME. I've been up all night waiting for it, and it's covered EVERYTHING!
      > They're still there.
      [surprised] ... That's what I say to people.
      > You said it to me. The second night.
      [calm] Did you believe it?
      > I did then.`],
    [evening, `[calm] There. First one out.
      > Panjer Sore.
      [happy] You remembered the name!
      > I remember all of it. That's more or less the problem.
      [sad] ... Oh. Come here. Lie down. Let it be somebody else's turn to remember.`],
    [hungry, `[worried] Your stomach just did a comet.
      > Sorry.
      [happy] I've got crackers! They're from a very old tin! They're practically from the same light as that one!`],
    [wet, `[calm] No stars. It's just weather, all the way up.
      > Why are you here, then?
      [shy] They might look down and wonder where I was.
      > ... It's very wet for a joke.
      [calm] It's only half a joke. Do you want half the cover?`],
    [null, `[calm] You know how I said the light's late?
      > It left before my street had a name.
      [calm] So sometimes the star's gone. And you're lying here, and it's still landing on you. Every night. On your actual face.
      > ...
      [worried] I meant that to be nice.
      ? It was. => [warm] Was it? You've gone all blurry. Or I have.
      ? It's only light. => [calm] It's never "only". It came the whole way.`],
    [has("r6"), `[calm] She showed me hers once. From where she's from. She drew them on the ground with that sword.
      > Were they the same?
      [excited] Not ONE! Not one the same! She'd got a cat, and a wolf, and a lady with a grudge!
      > Do you still have it?
      [sad] It was in the grass. I put stones where the points were. ... You're lying on the wolf.`],
    [nights(1), `[curious] What do you think about, when you look up?
      > Nothing. That's why I come.
      [calm] You never used to do nothing. You'd say, "Do those three connect?" You'd say it about everything.
      > They do connect. It didn't keep them there.
      [sad] ... No. That's true. The lines are only ours.`],
    [nights(2), `[calm] I've added one. To the farmers' sky.
      > What is it?
      [shy] It's by the skewer. It's a door. It's four dim ones, and one bright one where the handle'd be. It's a bit open.
      > What's it for?
      [warm] For when you want to look at it from the other side.`],
    [close(2), `[calm] Do you want to know something about being far away from people?
      > What?
      [calm] It isn't distance. I could see all your windows from here, for years, and I was further away than Saturn. And then you came up and got grass on your jacket.
      > And now?
      [sad] Now you're right here next to me, Sebas. And I can hardly find you. ... I'm patient, though. I've got a very good telescope.`],
    [nights(3), `[calm] There's going to be one tonight. A shooting star. Ten past three.
      > How do you know?
      [happy] There's always one at ten past three! Nobody ever sees it! It's the worst time there is!
      > ... I'm usually up.
      [warm] I know. I can see your light. Look left of your chimney. I'll be looking as well. That's two of us.`],
    [morning, `[calm] It's going. Look, that's the last one. Blink and it's sky.
      > It's a bit much, doing that every day.
      [warm] It comes back every day, too. People forget to complain about that half.`],
    [nights(4), `[shy] The rider brought me a letter. It had no name on it. It said, "Sorry about the weather."
      > What did you do with it?
      [calm] I read it out loud. To that bit of sky, where she drew the wolf.
      > ...
      [warm] It's as far as I can reach. But I've got a good voice for whispering, it goes quite a long way.`],
  ],
  asks: [
    ["Can you see where they went?", `[sad] I looked. I looked the whole of Friday. ... It's not a direction, Sebas.`],
    ["Which one's yours?", `[warm] Beside the crooked hut. Still there. Do you want one? There are a lot going.\n> What would I do with it?\n[calm] Nothing. That's what's good about them. You can't mend it, and it doesn't need you to.`],
    ["Is it all right if I fall asleep here?", `[warm] That's the best thing anybody can do with this hill. I'll wake you if anything explodes.`, nights(1)],
  ],
  rest: [
    [evening, "Left of your chimney. Ten past three. I'll be here."],
    [wet, "Come under. It's not a very good umbrella. It's a map."],
    [null, "Lie down. It's all going round by itself. You don't have to do anything."],
  ],
  do: [
    ["Lie down next to her", `~ dots
      ...
      > ...
      [calm] That one's moving.
      > It's an aeroplane.
      [warm] It's got people on it. Wave anyway.`],
  ],
};

export const rider = {
  hail: [
    ["Good evening. I will not say it is a nice one.", "Ah. Come by the fence. It is out of the wind."],
    ["Sebas. You walk like I did.", "I have no letter for you. I looked in the lining."],
    ["My friend. There is a fire. It is a small one.", "I nodded at the box. I nodded for you, also."],
    ["Sit. I know this kind of cold. It is not outside.", "There you are. Warm your hands first. Then the rest."],
  ],
  chat: [
    [first, `[calm] It is Friday. I asked three people. They were all quite sure.
      > How does it feel?
      [warm] It feels like a stair that I did not expect to be there. And you?
      > Like the other kind. When you thought there was one more.
      [sad] ... Ah. Yes. I know that stair.`],
    [hungry, `[calm] In the wood I forgot to be hungry. I do not recommend it.
      > For how long?
      [sad] I do not know. That is how I knew, afterwards, that it was a bad thing. Take this. It is a potato. It is very hot. Complain about it.`],
    [wet, `[calm] It is only rain. I still count the seconds until I am certain.
      > Until it's not snow.
      [warm] Yes. Then I am so happy that I stand in it like a cow.`],
    [null, `[calm] May I tell you what it was like? In the white?
      > If you want to.
      [calm] It was not pain. It was that nothing was for anything. You sit because you are sitting. Somebody shouts, and it is only a noise that a person makes.
      > ...
      [worried] You have gone very still, my friend. I do not say that you are there. I say that I know the road, and I would like to walk on this side of you.`],
    [has("r6"), `[sad] I never thanked her properly. Your friend. She could hardly walk, and she walked on my other side.
      > What did she say?
      [calm] She said, "Have you got gloves?" I had not. She gave me hers.
      > ... That sounds like her.
      [warm] They are too small. I wear them on two fingers.`],
    [nights(1), `[calm] I have begun with the letters. I say, "I am sorry, it is late." Do you know what they say?
      > What?
      [surprised] They say, "Oh! Come in!" Every one. I had prepared for shouting.
      > You did the hard part.
      [calm] I stood on eleven doorsteps before I could knock on the first. You would know something about that number.`],
    [nights(1), `[curious] Your letter. Has it been answered?
      > No.
      [calm] It has been two days. My longest was thirty-one years. It had been behind a cupboard, at the depot.
      > Did they write back?
      [warm] Her granddaughter did. She wrote, "Grandmother always said it would come." So do not talk to me about two days.`],
    [close(1), `[calm] What do you miss the most? Say a small thing. The large ones are too heavy to lift out.
      > Somebody asking if I'd eaten.
      [calm] Good. That is the right size.
      > Is it?
      [warm] Yes. You see, I can carry that one. Have you eaten, Sebas?`],
    [nights(2), `[calm] The goats sleep on me. I told you this?
      > All ten.
      [calm] Eleven now. She used to sleep by the road. She came in on Saturday, and she walked round three times, and she lay down on my feet.
      > She's given up waiting.
      [sad] No, no. She faces the door. She has only stopped being cold while she does it.`],
    [evening, `[calm] The lamps come on. One, and one, and one. I never used to look up.
      > And now?
      [warm] Now I say good evening to each one. It takes me a very long time to get anywhere.`],
    [morning, `[calm] I still do not trust it. The sun. I stand where I can get back to the shade.
      > What do you think it'll do?
      [calm] Stop. ... And every day it does not, and I am a little less clever.`],
    [nights(3), `[calm] A postman has a rule. You do not ask what is in it. You ask only, is it heavy, and how far.
      > It's heavy.
      [calm] And how far?
      > I don't know. It hasn't got an address.
      [warm] Then we will go door by door. That is how it is done. I have found worse.`],
    [nights(4), `[shy] I wrote you one. It is only short. Do not open it now.
      > What does it say?
      [laughing] That is NOT how it works! ... It says that a man with a stick stopped, once, in the snow, for somebody he did not know. And that the other man is having a potato.
      > ...
      [warm] It has the ship on it. I licked it from habit. It is a sticker. It was horrible.`],
  ],
  asks: [
    ["How did you come back from it?", `[calm] Somebody walked me home.\n> I mean after that.\n[warm] Ah. A goat fell asleep on my arm, and I could not get up. So I was somewhere until six o'clock. It began there.`],
    ["Do you still walk past the wood?", `[calm] Every day. I say the street names. Not because I need to. They have got used to it.`],
    ["What do you do with a letter nobody can read?", `[calm] You deliver it. They will know the hand.`, nights(1)],
  ],
  rest: [
    [hungry, "There is a potato. It is still too hot. That is the point of it."],
    [evening, "I will walk by your door. I will not knock. I know what that does. I will only cough."],
    [null, "Stand here a moment. You need not say what for."],
  ],
  do: [
    ["Warm your hands at his fire", `~ light
      > It's a small fire.
      [warm] It is the right size. A large one, and you stand back from it.`],
  ],
};
