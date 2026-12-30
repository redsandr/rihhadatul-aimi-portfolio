// Two people who live in paper: the student and the archivist.
import { and, cat, close, dreamt, evening, fed, first, has, hungry, morning, nights, wet } from "./when.js";

export const student = {
  hail: [
    ["Oh. Hi. You look like my chapter four.", "Sorry, is this seat... no, sit. Please."],
    ["Bang. I saved you the socket.", "You can have half the table. I've tidied half the table."],
    ["Hi. I'm not going to ask. I've got a list of what I'm not asking.", "You came in. I put it in my notes."],
    ["Sit. You don't have to help me with anything.", "I got you a spoon. In case."],
  ],
  chat: [
    [first, `[excited] It's DAY! I can see my SCREEN! I can see how DIRTY my screen is!
      > Is it going well?
      [happy] I've got a date for the defence! An actual date! Dates happen now!
      > That's what I wanted. For everybody.
      [curious] ... You say that like a man reading out somebody else's lottery ticket.`],
    [hungry, `[worried] Bang, that's your fourth coffee.
      > Third.
      [worried] I've got a table. Do you want to see the table?
      > No.
      [shy] It's got a trend line. ... Have my egg. I've got two. A committee told me you're supposed to have two.`],
    [hungry, `[curious] Can I ask a methodological question? How do you know when you're hungry?
      > Normally somebody told me.
      [sad] ... Oh.
      [shy] Bang? You're hungry.`],
    [wet, `[calm] I like it when it rains. Nobody's outside having a better time.
      > ...
      [worried] That was supposed to be funny.
      > It was. I heard it. It's on its way.`],
    [null, `[shy] I keep writing you into my acknowledgements, and then taking you out.
      > Why?
      [shy] It says, "To Sebas, who read it first and was never once impressed." And I thought, he won't laugh at that now.
      > Leave it in.
      [calm] You're sure?
      > It'll be true again. Probably. I can't give you a date.`],
    [nights(1), `[calm] I looked it up. What you've got.
      > What have I got?
      [worried] There's no word for it. There's one for when a person dies. There's one for homesick. There isn't one for when everybody's fine and you just don't get to see them.
      > ... No.
      [shy] I'm going to put it under "further research".`],
    [has("tn"), `[calm] The doctor helped me with a sentence once.
      > Which one?
      [calm] I'd written, "the subjects were lost to follow-up". He asked what it meant. I said, it's when people stop coming and you don't know what happened to them.
      > What did he say?
      [sad] He said, "That's a very small phrase for that." I've been looking at it for three days.`],
    [nights(1), `[curious] What are you working on?
      > Nothing.
      [worried] You're ALWAYS working on something. You had a spreadsheet for the satay queue.
      > It's finished. They're all finished.
      [calm] ... I hadn't thought about that. That you could finish, and then have to sit there.`],
    [has("brave-student"), `[calm] I went back there. To my dad's. I read him chapter two as well. I thought, he's got time.
      > What did he think?
      [warm] The wind turned two pages at once. I think he was skipping the literature review.
      > ...
      [calm] You held the paper, that day. So it wouldn't blow away. You didn't say anything. I'd just like you to know somebody could hold yours.`],
    [nights(2), `[tired] I finished. I handed it in. One hundred and twelve pages.
      > Congratulations, Naufal.
      [calm] I went home and sat on the bed. And I thought, now what? And then I thought, Bang Sebas would know. And then I thought...
      > Oh, dear.
      [laughing] Yes! "Oh, dear"! That's exactly what I thought!`],
    [null, `[curious] Did she ever finish that book? The swordswoman. She borrowed my statistics one.
      > What for?
      [calm] She thought it'd have fights in it. She gave it back with a note on page nine.
      > What does the note say?
      [sad] "Who is Bayes and why does nobody stop him?"`],
    [nights(2), `[calm] I made a graph of the street. How loud it is, per hour.
      > Why?
      [shy] I had the app. Look. That's all those nights. That's now.
      > It's flat.
      [calm] It isn't, though. Look closer. That bump's the cook. That one's the bell. There's a very small one at 2:14, every night. I don't know what it is.
      ? It's me. I put a cup down. => [sad] ... Oh. I'll label it.
      ? Leave it unlabelled. => [calm] All right. "Unexplained variance." It's my favourite kind.`],
    [morning, `[surprised] You're here at opening!
      > I didn't want to be at home when it got light.
      [calm] ... That's a normal reason. That's in the top five. Do you want to be "studying"? If you hold a pen, nobody talks to you.
      > I'd like a pen.
      [warm] Here. It's a good one. It's got no ink. It's purely for this.`],
    [evening, `[calm] I used to be the last one here.
      > And now?
      [calm] Now you are. I've been pretending to pack for half an hour. I didn't want to leave you with just chairs.
      > You can go, Naufal.
      [shy] I know. I've got a lot of cables.`],
    [close(2), `[calm] You were horrible to me once. For practice. You said, "And who does it help?"
      > I'm sorry.
      [surprised] No! It was the best question I ever got! ... I've got one for you. You don't have to answer.
      > Go on.
      [shy] When you helped all of them. All fourteen of us. Who did that help?
      > ...
      [calm] I think it was you, Bang. I think it worked, too. I think that's why it's so quiet now.`],
    [nights(3), `[calm] Somebody sat in the corner today. In the detective's place. With a LAPTOP.
      > It's a chair, Naufal.
      [angry] He put his FEET on it!
      > ...
      [shy] I asked him to move. Me! I said, "That's taken." He said, "By who?" And I didn't have a source.`],
    [dreamt("count"), `[curious] Are you doing sums on your hand?
      > One plate. One fork.
      [calm] That's not a sum. That's an inventory. ... My sample size was one, too, at the beginning. My supervisor said you can't conclude anything from one.
      > What did you do?
      [warm] I went outside and asked somebody.`],
    [nights(4), `[shy] Can I read you something? It's not for uni. It's a bit from my notes. "Day four. Subject bought bread. Subject looked at bread."
      > You're writing about me.
      [shy] "Subject did not eat bread. Subject gave bread to ducks. Ducks satisfied."
      > The ducks were satisfied.
      [warm] "Day five. Subject made a remark about ducks." I'm underlining that. Hold on. That's significant.`],
    [nights(5), `[calm] What are you going to do if you get it? The job?
      > Go to work. Come home.
      [curious] And if you don't?
      > Stay home. Come home.
      [sad] It's the same ending.
      > I noticed that.
      [calm] ... Then it's not the job that's the variable, Bang. Sorry. I can't turn it off.`],
    [and(cat, nights(1)), `[warm] She sat on my keyboard. She wrote seven lines of the letter G.
      > Is it any good?
      [calm] It's very consistent. I left it in the appendix.
      > ...
      [sad] She kept looking under the table, Bang. Where the sword used to be.`],
  ],
  asks: [
    ["Do you think I made a mistake? Posting it?", `[calm] No. But I think you can do the right thing and have it be horrible. There's a whole literature on it.\n> Is it long?\n[sad] It's called "literature", Bang.`],
    ["Can I just read your thesis?", `[surprised] For FUN?\n> For somewhere to put my eyes.\n[warm] ... Page thirty's quite restful. Nothing happens on it at all.`],
    ["What did you do when your father...", `[calm] I didn't, for a long time. I wrote page one. It took four months. It's just the title, and my name, and his.`, close(1)],
    ["Does it show?", `[calm] Only from the front.\n> ...\n[shy] And the side. And you sigh in italics.`, nights(1)],
  ],
  rest: [
    [hungry, "The spoon's there. I'm not looking. I'm looking a bit."],
    [evening, "I'm here till four. I'm not doing anything. I'm being furniture."],
    [null, "You can have the socket. I'm on battery. ... So are you, I think."],
    [null, "Hi. That's all. Just \"hi\", so there was one."],
  ],
  do: [
    ["Read one page aloud for him", `~ paper
      > "The results do not support a strong conclusion."
      [calm] You read it like bad news.
      > Isn't it?
      [warm] No. It means, "we don't know yet". It's the most hopeful sentence in the building.`],
    ["Sit across from him, working on nothing", `~ dots
      ...
      > ...
      [calm] This is the most productive I've been all year.`],
  ],
};

export const archivist = {
  hail: [
    ["You needn't whisper. ... Oh. You weren't.", "Good evening. You've come in without looking at the shelves."],
    ["Ah. You. I'd put the kettle on, by coincidence.", "The one who puts things back. Put yourself down there."],
    ["I left you a line in the book. It's still empty. It'll wait.", "Come in. Nothing in here will ask you anything."],
    ["The lamp's on. It was on yesterday, too, but you went past.", "Sebas. You're filed under \"here\". I checked."],
  ],
  chat: [
    [first, `[calm] I had a visitor this morning. A real one. She asked where the toilet was.
      > Did she sign?
      [happy] She DID! "Mrs Wahid. Toilet." It's the best entry in the book!
      > ...
      [calm] I thought that would get at least a corner of your mouth.
      > It was good. I'm just slow today.
      [warm] I'll put it aside for you. It'll keep. It's paper.`],
    [null, `[curious] You used to read the spines when you came in. Out loud, under your breath.
      > Did I?
      [calm] Every time. I never said so, but I'd arranged two of them so they'd rhyme.
      > ... Which two?
      [sad] It doesn't matter now. I've got to put them back in order. Unless you'd like to look.`],
    [hungry, `[calm] There's no eating in the archive.
      > I know.
      [calm] There's a biscuit under L. For "lapse". I'm going to go and look at a wall for five minutes.
      ~ bite
      > ... Thank you.
      [warm] I didn't hear anything. The wall was fascinating.`],
    [wet, `[worried] Damp's up four per cent. Paper hates it.
      > What do you do?
      [calm] You don't fight it. You put a sheet of something soft between the pages, so they don't stick to each other in the dark.
      > And then?
      [calm] You wait for a dry day. ... You can stay in here till then, if you like. You're quite like paper.`],
    [has("case-fran"), `[calm] I'm supposed to close the ward file. "Patient discharged." It needs a stamp.
      > Haven't you done it?
      [sad] I've inked the stamp nine times. It's dry again.
      > It's good news, though. She got out.
      [sad] It is. It's the best news in the building. I only wish good news didn't have such a big cabinet.`],
    [null, `[calm] Do you know what the saddest thing in here is?
      > The unpaid invoices?
      [calm] The diaries. They don't end. People think there'll be a last page, with a last line. There's just Tuesday, and "bought onions", and then it's white.
      > ...
      [warm] I'm telling you so you'll know it's the usual thing. Nobody gets the last line right. You're allowed to have only said, "Mind how you go."`],
    [nights(1), `[curious] What were the last things they said to you? If you don't mind. For the record.
      > One of them said, "Again tomorrow?"
      [calm] And you?
      > I said yes.
      [sad] ... I'm not going to write that one down. I'll just know it.`],
    [has("case-dungeon"), `[calm] I went down and had a look. The dungeon. It's a cellar.
      > It was always a cellar.
      [calm] There's straw. There's a spoon. Someone's scratched a tally on the wall, and then crossed it all out, and written, "never mind, got supper".
      > ... That's his writing.
      [warm] I've put a little rope round it. I've made a card. I'm not sure what to put. "Man, happy, briefly"?`],
    [nights(2), `[calm] I'm cataloguing the nights when everybody was here. I'd like to get them down before we all start remembering them nicely.
      > What have you got?
      [calm] Forty-one pages. And a satay stick.
      > Who's in it?
      [calm] Everyone. You're in the index more than anybody. "Sebas, carries chair." "Sebas, carries other chair." "Sebas, says it's no trouble." There are thirty-one of those.
      ? Take that one out. => [sad] I can't. It's a primary source.
      ? It wasn't any trouble. => [warm] Thirty-two.`],
    [has("brave-archivist"), `[shy] They're signing. People. There were four yesterday. I've had to rule more lines.
      > That's what you wanted, Wening.
      [calm] It is. ... Do you know, I got home and I missed the ones I'd made up. Dr. Pangestu. Miss Orr. I'd given them all such nice handwriting.
      > You can miss somebody who was never there.
      [sad] Oh, I'm relying on that. I thought you'd know.`],
    [nights(2), `[calm] There's a mark for it, in old manuscripts. When the scribe can't read what comes next.
      > What's the mark?
      [calm] A small cross. It means, "something was here. I couldn't save it. I'm not pretending otherwise."
      > That's all?
      [warm] That's all. And then he carries on with the next line. I've always thought that was the bravest punctuation there is.`],
    [morning, `[surprised] We're not open.
      > The door was.
      [shy] ... Yes. I've been leaving it. Since about Friday. I tell myself it's for the air.
      > Did somebody come in?
      [warm] Somebody has now. Sit there. That chair gets the sun. We've never known that before.`],
    [evening, `[calm] I'm supposed to ask everybody to leave at eight.
      > I'll go.
      [calm] I'm supposed to ask in a loud voice. I haven't got a loud voice. It might take me until ten.`],
    [close(2), `[shy] I signed my own book eleven times so it'd look like somebody came.
      > I remember.
      [calm] You didn't laugh. You just signed underneath. I've thought about why that worked.
      > Why?
      [sad] You didn't tell me I wasn't lonely. You wrote the date. ... I'd like to do the same. It's Friday, Sebas. Or it was. You were here. I've got it in ink.`],
    [nights(3), `[curious] Is there anything you'd like me to keep? For you? So that you don't have to carry it about?
      > What could you keep?
      [calm] Anything. I've got a shelf nobody's using. Eye level.
      ? The photograph. => [calm] No. Not that. You want to look at it. I meant something heavy.
      ? What time she said it. => [warm] ... Tell me. I'll write it small. Then you can stop checking whether you've still got it.`],
    [dreamt("oven"), `[calm] You've been mouthing something since you came in.
      > It's only a sentence I didn't finish.
      [calm] I've a drawer of those. Letters that stop. Do you know what they've got in common?
      > What?
      [warm] The person they were for always kept them. All of them. As if it was the whole letter.`],
    [nights(4), `[calm] A child came in. She asked if it was true there was a monster on the street.
      > What did you tell her?
      [calm] I said, there was a man who was cold, and somebody gave him goats.
      > ... That's about right.
      [warm] She said, "And who's THAT?" You were at the window. I said, "That's the man who held the door." She waved at you. You didn't see. I've been meaning to pass it on.`],
    [nights(5), `[calm] Your line's still empty. In the book.
      > I don't know what to put.
      [calm] People think it has to be something. Look. "Mrs Wahid. Toilet."
      ~ paper
      > "Sebas. Came in."
      [sad] ... It's perfect. ... No, I've only got something in my eye. It's dust. It's the good kind.`],
  ],
  asks: [
    ["Is there a book about this?", `[calm] There are nine thousand. They're most of them.\n> Do any of them end well?\n[calm] They all end. That's rather what they're about. ... The one with the dog's all right.`],
    ["What do you do with a file that won't close?", `[warm] You leave it on the desk. You'd be surprised. One day you put a cup down on it.`],
    ["Do you mind me sitting here?", `[calm] You're the quietest thing in the room, and I've got a room full of books.\n> That isn't an answer.\n[warm] No. I don't mind. I've moved the good cushion.`],
    ["How do you remember somebody properly?", `[calm] Badly. In the wrong order, with the wrong hat on. Then you tell somebody else, and they say, "No, it was a GREEN hat." And there they are.`, close(1)],
  ],
  rest: [
    [hungry, "There's something under L."],
    [evening, "It isn't eight. I've stopped that clock. It's an old skill."],
    [nights(2), "Shelf nine. The two spines. If you ever feel like it."],
    [null, "Nothing in here's in a hurry. Look at it all."],
  ],
  do: [
    ["Put one book back", `~ paper
      > It goes here.
      [calm] It does.
      > ...
      [sad] You used to look so pleased when one fitted.`],
    ["Listen to the shelves", `~ dots
      ...
      > What am I listening for?
      [calm] Nothing. There's a kind of quiet with people in it. It's all people, in here. Give it a minute.`],
  ],
};
