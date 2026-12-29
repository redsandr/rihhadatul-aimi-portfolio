// What the town says to itself when he's nearly out of earshot. They've been
// talking about him. They aren't very good at hiding it.
import { and, close, evening, has, hungry, morning, nights, wet } from "./when.js";

export const overheard = {
  street: [
    [null, `cook: [calm] Shh. He's coming. Look normal.\nnenek: [smug] You've never looked normal in your life.\ncook: [worried] Then look like ME.`],
    [null, `nurse: [calm] Has he eaten?\ncook: [sad] Two bites. I counted.\nnurse: [calm] That's two more than yesterday.`],
    [null, `courier: [calm] I say "good morning", and he says "is it?"\nguard: [calm] It's a fair question.\ncourier: [sad] It's eight o'clock, Pak.`],
    [null, `fisher: [calm] Hm.\nnenek: [sad] I know. I saw.\nfisher: [calm] ... Hm.\nnenek: [calm] No. Leave him. He'll sit when he wants to sit.`],
    [null, `driver: [calm] It's so quiet I can hear my own indicator.\ncook: [curious] You've got an indicator?\ndriver: [shy] I know. I'd never heard it.`],
    [null, `cook: [happy] TWENTY STICKS! ... \ncook: [sad] Ten sticks.\ncook: [calm] Anybody.`],
    [null, `nenek: [calm] Who used to sit there?\ncook: [sad] You know who used to sit there.\nnenek: [calm] I wanted to hear somebody say it.`],
    [null, `sebas: Good evening, Pak.\nguard: [surprised] Good... yes! Good evening! Evening! Very good!\nguard: [shy] ... He said it first.`],
    [nights(1), `courier: [worried] His curtains were still shut at ten.\nnurse: [calm] And at eleven?\ncourier: [happy] Open. Half.\nnurse: [warm] Half's good.`],
    [nights(1), `guard: [calm] 03:10. Light on.\nfisher: [calm] Mine too.\nguard: [surprised] And mine.\nfisher: [calm] Hm. Whole street, then.`],
    [nights(1), `sebas: I'm fine.\nnenek: [calm] I didn't ask, nak.\nsebas: ... No. Sorry.\nnenek: [warm] Have a fishball.`],
    [has("r6"), `driver: [sad] I keep leaving room for a horse.\ncook: [sad] I keep leaving room for ten sticks.\nnurse: [calm] I moved my chair back yesterday. For the sword.`],
    [hungry, `cook: [worried] He walked past the grill, and he didn't even turn his head.\ndriver: [scared] At the CRISPY ones?\ncook: [sad] At the crispy ones.`],
    [wet, `nurse: [worried] He's standing in it again.\nnenek: [calm] Give him a minute.\nnurse: [calm] I've given him ten.\nnenek: [calm] Then take him a hat.`],
    [wet, `sebas: She'd have been out in this by now.\ncat: Mrr.`],
    [nights(2), `cook: [calm] Should somebody say something?\nfisher: [calm] Like what?\ncook: [sad] ... I don't know. I was hoping it'd be you.\nfisher: [calm] Hm.`],
    [nights(2), `driver: [happy] He got on! He sat on the back!\nguard: [excited] Where did you go?\ndriver: [warm] Nowhere! It was BRILLIANT!`],
    [nights(2), `sebas: One coffee. One.\nsebas: It gets easier to say.\nsebas: ... No, it doesn't.`],
    [evening, `nenek: [calm] There go the lamps.\nfisher: [calm] On time.\nnenek: [sad] I never thought I'd miss them flickering.`],
    [evening, `guard: [calm] All present.\nguard: [calm] ...\nguard: [sad] All present.`],
    [morning, `courier: [happy] Morning! Morning! Morning!\nsebas: Three of them?\ncourier: [shy] One's for you. Two are in case.`],
    [nights(3), `cook: [happy] He asked for extra sauce!\nnurse: [happy] He did?\ncook: [laughing] He put it back! But he ASKED!`],
    [nights(3), `nenek: [calm] When my Hasan went, you brought me fish every day for a year.\nfisher: [shy] Had too many.\nnenek: [warm] You don't use a hook, you old liar.\nfisher: [calm] ... Bought them.`],
  ],
  warung: [
    [null, `fomo: [worried] Is he looking at the door?\ncalm: [calm] Don't look at him looking.\nloss: [calm] He's looking at the door.`],
    [null, `sure: [smug] I say we cheer him up!\ncalm: [calm] How?\nsure: [worried] ... I don't know.\nloss: [warm] That's the most sensible thing you've ever said.`],
    [null, `barista: [calm] One black.\nbarista: [calm] And one... no. One black.`],
    [null, `student: [worried] Is it rude to type when somebody's sad?\nbarista: [calm] Type softly.\nstudent: [shy] I'm using the soft letters.`],
    [nights(1), `fomo: [excited] It's up! It's up nine per...\nloss: [calm] Shh.\nfomo: [shy] It's up. Quietly.`],
    [nights(1), `calm: [calm] He used to laugh at us.\nsure: [calm] He did, didn't he? I used to mind.\nloss: [sad] I'd pay for it now.\nfomo: [sad] How much?`],
    [nights(1), `sebas: You can talk. I don't mind.\nfomo: [shy] We're being considerate, Bang.\nsebas: It's very loud, when you do it.`],
    [nights(2), `student: [happy] I passed the first round!\nbarista: [happy] On the house!\nstudent: [shy] Shh. ... No, wait. He's smiling. Is he? No. He's got something in his tooth.`],
    [has("w1"), `barista: [calm] Table five's free.\nstudent: [calm] Nobody ever sits at five.\nbarista: [sad] No. I say it's free. I don't say please.`],
  ],
  archive: [
    [null, `archivist: [calm] Under G. "Gone." No. "Guests."\narchivist: [sad] ... Under G, anyway.`],
    [null, `sebas: What's under T?\narchivist: [calm] Tax. Tides. Trains.\nsebas: ... All right.\narchivist: [sad] I looked as well, Sebas.`],
    [nights(1), `archivist: [curious] Who's moved the cushion?\narchivist: [warm] Oh. I did. For him.`],
  ],
  gallery: [
    [null, `sebas: I made this at three in the morning. I thought everything was going to be different.\nsebas: ... It was.`],
    [nights(1), `sebas: That one's crooked.\nsebas: She'd have said leave it.`],
  ],
  crossroad: [
    [null, `keeper: [calm] He's got no coat.\nrider: [calm] I have two.\nkeeper: [calm] Then why are you standing there?`],
    [null, `rider: [calm] Where I was a boy we would ring a bell for such a thing.\nkeeper: [calm] For what?\nrider: [sad] For a house with fewer people in it.`],
    [nights(1), `keeper: [calm] Eleven's asleep on your letter.\nrider: [warm] It is all right. It was to nobody.\nkeeper: [calm] Well. She's read it.`],
  ],
  hill: [
    [null, `stars: [calm] There's his window.\nstars: [sad] There's his light.\nstars: [calm] ... Go to sleep, third brightest.`],
    [nights(1), `sebas: It's only a sunrise.\nsebas: She said that wasn't a word you put in front of one.`],
  ],
  mill: [
    [null, `sebas: I wiped the table.\nsebas: It was already clean.`],
    [nights(1), `sebas: It's still turning.\nsebas: Nobody's told it.`],
    [nights(1), `sebas: Mind your head on the beam.\nsebas: ... Which beam.\nsebas: That one.`],
  ],
  home: [
    [nights(1), `sebas: I'm home.\ncat: Mrr.\nsebas: Yeah. Hello.`],
    [nights(1), `sebas: Four games on pause. I pressed continue on all of them.\nsebas: I should've read the box. It doesn't say you get to come, too.`],
    [hungry, `sebas: There's rice.\nsebas: There's a pan.\nsebas: It's all here. It's only me that isn't.`],
  ],
};
