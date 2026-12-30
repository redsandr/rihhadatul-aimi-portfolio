// The four at the warung table, who are kind in the wrong units, and Lyusha,
// who isn't confused by any of it.
import { and, close, evening, fed, first, has, hungry, morning, nights, wet } from "./when.js";

export const fomo = {
  hail: [
    ["Bang! Up or... down. Down. Got it.", "I'm not showing you the phone. Look, it's away."],
    ["Bang Sebas! Sit! It's boring here! It's lovely!", "You didn't miss anything! I promise! I checked!"],
    ["I kept your chair by sitting on it!", "Bang. Hi. Nothing's moving. Including you."],
    ["Phone's off. OFF off. For you.", "You want to see my chicken? People like seeing my chicken."],
  ],
  chat: [
    [first, `[worried] I had the feeling this morning. The BIG one. That something was happening and I wasn't there.
      > What was it?
      [sad] It was over, Bang. It was the first time I ever missed something that I was AT.`],
    [null, `[curious] Is that how it feels? For you? Like everybody's gone to the beach?
      > And nobody woke me up. Yes.
      [sad] ... That's mine. That's my thing. I didn't want you to get it.`],
    [hungry, `[excited] Bang! Limited offer! One egg! From MY chicken! Going FAST!
      > Is anybody else buying?
      [shy] No. It's just for you. I only know one way to say things.`],
    [nights(1), `[calm] I timed it. Yesterday I didn't look for four hours.
      > That's good.
      [worried] You always ask me what I noticed instead.
      > What did you notice?
      [sad] You. You turn that cup round. A quarter turn. All the time. Like it's got a combination.`],
    [nights(2), `[calm] If there was an app that told you when somebody was coming back, I'd delete it.
      > You?
      [scared] I'd NEVER stop looking at it, Bang! Never! I'd die of old age with my thumb out!
      > ... I look at the door.
      [sad] I know. Same app.`],
    [has("fomo-garden"), `[warm] Come and sit in the garden. It's behind the wall. There's a chicken. She doesn't know about any of it.
      > What do you do there?
      [happy] Nothing! She walks about! Sometimes she stops!
      > All right.
      [surprised] Really? ... Okay. Okay! Don't be excited, she doesn't like excited.`],
    [nights(3), `[shy] I said your name in the group chat. I said, "Sebas is having a bad week."
      > What did they say?
      [warm] Forty people sent a thumb. I don't know forty people. I just thought you should have them.`],
  ],
  asks: [
    ["What if the best bit's over?", `[scared] Don't ask ME that!\n> Who should I ask?\n[calm] ... The chicken. She laid an egg yesterday, and today she got up like it was nothing.`],
    ["Is anything going up?", `[calm] The sun. ... See? I can do it too.`],
  ],
  rest: [
    [null, "I've got nothing to tell you, Bang! I'm SO sorry! It's just a normal day!"],
    [null, "You sit. I'll do the being jumpy. I've got spare."],
  ],
  do: [["Look at his chicken", `~ hop
      > She's very calm.
      [warm] She's got no idea. Isn't it wonderful? ... Bang, you're allowed to pet her.`]],
};

export const loss = {
  hail: [
    ["Ah. One of mine.", "I know that walk. I invented that walk."],
    ["Sit. Down's fine at this table.", "Don't say anything. I've got it. It's the face of a man who's looked."],
    ["Evening. My roof's done. Come and not get rained on.", "Sebas. It'll... no. I'm not going to say it."],
    ["There's room on this side. The gloomy side. It's got the radiator.", "I kept you the biscuit with the corner gone."],
  ],
  chat: [
    [first, `[calm] You're doing it wrong.
      > Doing what?
      [calm] You're looking for the moment you could've sold. I did that for three years. You go back and back. "If I'd only said something on Tuesday."
      > ... It was Wednesday.
      [sad] It's always one day after the one you think.`],
    [hungry, `[calm] I didn't eat when I was down forty. I thought I'd save money.
      > Did you?
      [tired] Eleven thousand a day. And I fainted on a lady. Have the biscuit.`],
    [null, `[curious] Would you do it again? Knowing?
      > All of it?
      [calm] You'd buy at the top. You'd know it was the top.
      > ... Yes.
      [warm] Then it isn't a loss. I'm sorry. I looked it up. It's just what it cost.`],
    [wet, `[happy] Listen to that. That's rain on a roof I paid for.
      > It's a good sound.
      [warm] I could've had shares. I go up there at night and I pat it.`],
    [nights(1), `[calm] My wife wants to know if you play cards.
      > Badly.
      [happy] Perfect! She likes winning. Thursday. She'll feel sorry for you, and there'll be cake.
      > I'm not much company.
      [calm] I'm told I was unbearable for three years. She's got a very high tolerance. It's practically wasted on me now.`],
    [nights(2), `[sad] It'll come back, I used to say. Every day. And do you know what the worst part was?
      > That it didn't?
      [calm] That I didn't look at anything else while I waited. My daughter learned to swim. I've seen the certificate.
      > ...
      [warm] I'm not telling you off. I'm just saying, there's a pool.`],
    [nights(3), `[calm] I've stopped saying "how are you" to you.
      > Everybody has.
      [calm] I say "what's the number". You don't have to explain it. One to ten.
      > Three.
      [happy] THREE! You were a two on Saturday! ... I'm not drawing a line through it. I've learned about lines. But I did see it.`],
  ],
  asks: [
    ["When did it stop hurting?", `[calm] When I said how much it was. Out loud. To somebody who didn't gasp.\n> It was a lot.\n[warm] ... There. I didn't gasp.`],
    ["Does everything go down in the end?", `[calm] Roofs don't. Not if you keep an eye on the gutters.`],
  ],
  rest: [
    [null, "Same number? ... Same's not worse."],
    [null, "This is the gloomy side. You don't have to do anything here. It's all been done."],
  ],
  do: [["Sigh, both at once", `~ dots
      ...
      > ...
      [warm] Ahh. That was a good one. You've got the shoulders for it.`]],
};

export const calm = {
  hail: [
    ["Sit. I've closed the book.", "Good evening. I'll take the noisy ones to the other end."],
    ["There's a chapter on this. It's short, and it's wrong.", "Hello, Sebas. No footnote today."],
    ["Your chair. Your silence. I've defended both.", "Hello, friend. I've turned the graph to the wall."],
    ["Evening. We're doing nothing. Join in at any point.", "I moved the lamp so it isn't in your eyes."],
  ],
  chat: [
    [first, `[calm] Page ninety-one. I've been looking for it for you. "Of things that end well."
      > What does it say?
      [sad] It's about pensions.`],
    [null, `[calm] May I say something without a source?
      > You?
      [calm] I know. ... I miss the noise. I'd sit here and I'd think, "What a terrible lot of noise." And I was as happy as I've ever been, and I was reading.
      > Did you read any of it?
      [sad] Not one page. I turned them, for the look of it.`],
    [hungry, `[calm] There's a study.
      > Of course there is.
      [calm] People who've eaten are less certain that everything's pointless. It isn't philosophy. It's rice.`],
    [nights(1), `[calm] You asked me how to stay calm, once. I said I ask what it'd look like in ten years.
      > A llama.
      [calm] It's bad advice, for this. I'm withdrawing it. In ten years you'll still wish they'd stayed an hour longer. You'll just say it more easily.`],
    [nights(2), `[curious] Are you calm, or are you just not moving?
      > What's the difference?
      [calm] The pond's calm. The parked car isn't moving. I spent a year as a parked car. People kept telling me how serene I was.
      ? I'm the car. => [warm] Yes. I thought so. It's all right. Somebody came along and sat on my bonnet. That's usually how it goes.
      ? I don't know. => [warm] That's the first true thing anybody's said at this table since Tuesday.`],
    [nights(6), `[calm] Wednesday was the first class. "How to read page twelve." The three of them, a woman with a pram, and the pram.
      > How was it?
      [laughing] The baby asked the best question.
      > ...
      [calm] There was a chair for you. I didn't say anything about it. I only put it out. I'm told that's how it's done on this street. I had a good teacher.`],
  ],
  asks: [
    ["Is there a book that helps?", `[calm] Yes. Any long one. It isn't what's in it. It's that it weighs something, and it's on you.`],
    ["Do you ever stop checking?", `[calm] I checked whether you'd come in today. Twice.\n> And?\n[warm] And you had. It's in the book.`, nights(1)],
  ],
  rest: [
    [null, "We're not talking. It's going very well."],
    [null, "Page forty's still a scandal. It'll be a scandal tomorrow, too. No rush."],
  ],
  do: [["Read over his shoulder", `~ paper
      > "...and therefore nothing can be concluded."
      [calm] Restful, isn't it?`]],
};

export const sure = {
  hail: [
    ["Ah! You'll be FINE! ... Possibly.", "I know EXACTLY how you... no. No, I don't."],
    ["Sebas. How are you? I'm asking. I've been practising.", "Sit! I've got no opinion! It's very quiet in here!"],
    ["I told them you'd come. I wasn't sure. It was AWFUL.", "I don't know what to say! LISTEN to me! I don't KNOW!"],
    ["Here. I got you a tea. I don't know if you like tea.", "Hello. I've got one question and no answers."],
  ],
  chat: [
    [first, `[smug] It'll be better by Monday. Guaranteed.
      > How do you know?
      [smug] Because I'm... because it's...
      [worried] ... I don't. I don't know at all. I just couldn't stand looking at your face and not saying something.
      > Thank you.
      [surprised] For WHAT?`],
    [hungry, `[smug] You want rice.
      > I don't.
      [smug] You DO. I'm certain. I've only been certain once this week, and I've saved it for this.
      ~ bite
      > ... It's good.
      [happy] HA! ... I'm sorry. Ha. Quietly.`],
    [null, `[calm] I had an opinion about every one of them. The big one's a criminal. The bread woman's bossy. The girl's lost.
      > And?
      [sad] The big one gave me his seat. The bread woman WAS bossy, I had three rolls. And the girl looked at me and said, "You're very loud when you're frightened."
      > She was good at that.
      [shy] I've been quieter since. You may have noticed. Nobody's said.`],
    [nights(1), `[curious] My son asked about you. "How's your friend with the numbers?" I said, "He's sad." He said, "What does he need?"
      > What did you say?
      [shy] I said, "I don't know, what do people need?" ... We were on the phone for an hour. You've been very useful, being miserable.`],
    [nights(2), `[calm] I was wrong about something. Do you want to hear it? I've never told anybody. It's a big one.
      > Go on.
      [sad] I said they'd stay. I told the whole table. I said, "Nobody leaves a place where there's satay." I put money on it.
      > ... I thought so, too.
      [warm] Did you? ... Well. Then at least I was wrong with somebody.`],
    [nights(3), `[smug] I'm certain you'll laugh by the end of the month.
      > You can't know that.
      [calm] No. But I've bet the calm one five thousand, so if you could see your way to it.
      > What did he bet?
      [surprised] He bet the same. We both bet the same! It isn't even a BET!`],
  ],
  asks: [
    ["What are you sure of now?", `[calm] That it's Sat... that it's daytime. And that you like your coffee black. That's about it. It's very airy.`],
    ["Tell me it'll be all right", `[smug] It'll be ALL RIGHT!\n> ...\n[sad] How was that? I did it as well as I could.`],
  ],
  rest: [
    [null, "I don't know! And I'm staying right here while I don't!"],
    [null, "Drink that. I'm fairly confident it's tea."],
  ],
  do: [["Ask him to be certain about something", `> Say something you're sure of.
      [happy] Two and two's FOUR!
      > ... Yes.
      [warm] There you are. Whenever you need it. I've got loads of those.`]],
};

export const cat_ = {
  hail: [["Mrr.", "Mrp."], ["Mrr?", "Mrrp."], ["Prr.", "Mrr?"], ["Prrr.", "Mrrp?"]],
  chat: [
    [first, `Mrr?
      > They've gone, Lyusha.
      Mrr.
      (She looks at the door. Then she looks at me, as if I'd put them somewhere.)`],
    [hungry, `MRRP.
      > I know. You first.
      (She doesn't eat. She looks at my side of the table.)
      > ... All right. Both of us.`],
    [wet, `Mrr.
      > You hate rain.
      (She's come out anyway. She's sitting on my shoe, so that only three of her feet are wet.)`],
    [nights(1), `Prrr.
      > You were on my chest at three.
      Mrr.
      > I couldn't breathe.
      (She blinks, very slowly. I think that was the idea. She gave me something else to complain about.)`],
    [nights(1), `Mrr?
      > No. She isn't in the mill. I looked.
      (She goes and looks as well. She takes longer than I did.)`],
    [nights(2), `(She's brought me something. It's a satay stick. It's very old.)
      > Where did you get this?
      Mrrp.
      > ... Thank you. I'll put it with the others.`],
    [nights(3), `Prrrr.
      > You don't have to stay in every night, you know.
      Mrr.
      > You used to go out. You had a whole life.
      (She turns round once, and puts her back against me, and that's the end of the conversation.)`],
  ],
  asks: [],
  rest: [
    [null, `Prr.\n(She's here. She's been here the whole time.)`],
    [null, `Mrr.\n(She doesn't say it'll get better. I appreciate that.)`],
  ],
  do: [],
};
