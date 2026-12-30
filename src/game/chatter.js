// What the town says to itself. Scripts are played whole and in order, only
// when everybody in them is there. Several of them follow what Sebas did.
import { close } from "./benang.js";
import { closeness } from "./bonds.js";

const has = (id) => (k) => k.flags.has(id);
const and =
  (...fs) =>
  (k) =>
    fs.every((f) => f(k));
const knows = (id, n) => (k) => closeness(id, k) >= n;
const over = (k) => k.finished;
// Said only when two people who get on are standing together: they found each
// other by themselves, or through him.
const PAIR = { photographer: "album", courier: "break", nurse: "round", driver: "water", student: "cups", rider: "post", keeper: "goats" };
const duo = (a, b) =>
  Object.assign((k) => close(PAIR[a], k.vars) || (closeness(a, k) >= 2 && closeness(b, k) >= 2), { duo: true });

export const exchanges = {
  street: [
    [
      null,
      `cook: [happy] Nek! Hungry?
      nenek: [smug] I ate at five.
      cook: [excited] That was a different day of hunger!
      nenek: [laughing] ... Two sticks. No fat.`,
    ],
    [
      null,
      `driver: [smug] I could be at the airport in eleven minutes.
      cook: [laughing] So go!
      driver: [shy] ... I've just parked.`,
    ],
    [
      null,
      `nurse: [tired] Pak, sit down for one minute.
      guard: [calm] A guard doesn't sit, Bu.
      nurse: [smug] A guard's knee does. I can hear it from here.
      guard: [shy] ... Which knee?`,
    ],
    [
      null,
      `courier: [worried] Is number twelve before or after number fourteen?
      nurse: [curious] Is that a riddle?
      courier: [scared] It is tonight!`,
    ],
    [
      null,
      `fisher: [calm] Hm.
      nenek: [calm] Hm.
      fisher: [warm] Good talk.`,
    ],
    [
      null,
      `nenek: [smug] You've got odd socks on.
      fisher: [calm] One's for port. One's for starboard.
      nenek: [laughing] They're both brown!
      fisher: [warm] Calm sea.`,
    ],
    [
      null,
      `cook: [curious] Driver! What rhymes with "satay"?
      driver: [excited] "Partay"!
      cook: [angry] Get out of my light.`,
    ],
    [
      null,
      `nurse: [warm] Sebas, slower. You walk like you're late for yourself.
      sebas: I probably am.
      nurse: [happy] He'll wait.`,
    ],
    [
      null,
      `sebas: Pak, everything locked?
      guard: [happy] Twice, Bang.
      sebas: And the owl?
      guard: [scared] Don't say its name.`,
    ],
    [
      null,
      `sebas: Is it biting tonight?
      fisher: [calm] Nothing's biting.
      nenek: [smug] He hasn't got the point, that's why.
      fisher: [surprised] ... Quiet, you.`,
    ],
    [
      null,
      `courier: [excited] Bang! On your left!
      sebas: You're on my right.
      courier: [laughing] I've gone round!`,
    ],
    [
      null,
      `ciri: [curious] Why does everyone here sit down so much?
      nurse: [warm] It's free.
      ciri: [surprised] Is it?`,
    ],
    [
      null,
      `sebastian: [worried] You. With the camera. What's behind that red glass?
      photographer: [smug] Art.
      sebastian: [tired] That's what they all say.`,
    ],
    [
      null,
      `photographer: [excited] Detective, that face is a gift.
      sebastian: [tired] You can have it back.
      photographer: [laughing] Hold THAT!`,
    ],
    [
      null,
      `guard: [curious] Citizen, is that sword registered?
      ciri: [smug] With whom?
      guard: [worried] ... With me?
      ciri: [laughing] Then yes.`,
    ],
    [
      knows("cook", 2),
      `cook: [excited] Who wants to see how my nephew folds a napkin?
      driver: [curious] Is it a swan?
      cook: [warm] It's MEANT to be a swan.`,
    ],
    [
      knows("cook", 3),
      `nurse: [happy] I like the new sign. The little flame's got eyebrows.
      cook: [shy] Has it? I hadn't noticed. For nineteen hours.`,
    ],
    [
      knows("nurse", 2),
      `driver: [warm] Straight home tonight, Bu?
      nurse: [happy] No. My sister's ringing. I'm walking slowly on purpose.`,
    ],
    [
      knows("nurse", 3),
      `nurse: [excited] I handed it in. The form. Day shift.
      courier: [surprised] You'll be awake when I'M awake?
      nurse: [laughing] Somebody has to see how you drive!`,
    ],
    [
      knows("courier", 2),
      `courier: [shy] Pak, how do you talk to a dad?
      guard: [calm] Sideways. While fixing something.
      courier: [curious] What do I fix?
      guard: [warm] Doesn't matter. Bring a screwdriver.`,
    ],
    [
      knows("courier", 3),
      `nurse: [surprised] You're standing still.
      courier: [happy] I know! It's lovely! Is it always like this?
      nurse: [warm] Between emergencies.`,
    ],
    [
      knows("guard", 2),
      `photographer: [curious] There's paint on your cuff, officer.
      guard: [scared] That's... evidence.
      photographer: [warm] It's cobalt. It suits you.`,
    ],
    [
      knows("guard", 3),
      `driver: [curious] What are you painting next, Pak?
      guard: [shy] A corner. With a motorbike in it.
      driver: [excited] Which CORNER? Which MOTORBIKE?`,
    ],
    [
      knows("fisher", 2),
      `nenek: [warm] I've brought bread. I cooked too much.
      fisher: [curious] You don't cook bread, you bake it.
      nenek: [smug] I baked too much, then. Budge up.`,
    ],
    [
      knows("fisher", 3),
      `fisher: [happy] Found a boat.
      nenek: [curious] Does it float?
      fisher: [laughing] Not yet!
      nenek: [warm] Then I'll bring a chair.`,
    ],
    [
      knows("driver", 2),
      `cook: [curious] How far did you get this time?
      driver: [excited] Past the cow!
      cook: [surprised] There's a COW?`,
    ],
    [
      knows("driver", 3),
      `driver: [worried] Pak, if somebody asks for a ride on Sunday...
      guard: [happy] I say, "He's on the mountain."
      driver: [warm] Say it again.
      guard: [warm] He's on the mountain.`,
    ],
    [
      knows("photographer", 3),
      `photographer: [shy] Someone hung my picture in my own window.
      sebastian: [calm] You look like you were about to say something.
      photographer: [warm] That's what everyone says.`,
    ],
    [
      knows("nenek", 2),
      `nenek: [smug] Nak, that archive person washes a tin beautifully.
      fisher: [curious] Is that a compliment?
      nenek: [warm] It's the highest one I've got.`,
    ],
    [
      has("cups"),
      `nurse: [happy] He brought me coffee, you know.
      driver: [surprised] He brought the guard one too!
      nurse: [warm] Let me have it, please. For one evening.`,
    ],
    [
      has("umbrella-back"),
      `courier: [curious] New umbrella, Bu?
      nurse: [happy] Old one. It's been on holiday.`,
    ],
    [
      has("s-cat"),
      `driver: [curious] Bang, there's a cat following you.
      sebas: I know.
      driver: [worried] Does IT know?`,
    ],
    [
      has("s-ride"),
      `cook: [laughing] The CAT was on the BIKE!
      driver: [excited] It was LEANING! Better than me!`,
    ],
    [
      has("s-moon"),
      `guard: [curious] The moon moved.
      nurse: [calm] It does that.
      guard: [worried] Not sideways.`,
    ],
    [
      has("ciri-met"),
      `ciri: [excited] TWENTY FOR THE BIKE!
      cook: [warm] She's a natural.
      driver: [scared] I only ordered three!`,
    ],
    [
      has("case-ciri"),
      `cook: [warm] Lady! Same again?
      ciri: [happy] You know my order?
      cook: [laughing] It's "all of it"!`,
    ],
    [
      and(has("case-ciri"), has("seb-met")),
      `sebastian: [curious] Does that sword help you sleep?
      ciri: [calm] No. The soup did.
      sebastian: [tired] Everybody keeps telling me about the soup.`,
    ],
    [
      has("seb-met"),
      `courier: [happy] Detective! Parcel!
      sebastian: [worried] I didn't order anything.
      courier: [curious] It's from "Lily". It's mostly stickers.
      sebastian: [warm] ... Give it here.`,
    ],
    [
      has("case-seb"),
      `sebastian: [calm] Lamp's fine. It was the wiring.
      photographer: [smug] It was AMBIENCE.
      sebastian: [happy] Yeah. All right. It was ambience.`,
    ],
    [
      has("case-flat"),
      `ashley: [excited] Andy, the guard waved!
      andrew: [worried] At us or at somebody behind us?
      ashley: [scared] ... I didn't check.`,
    ],
    [
      has("case-flat"),
      `sebastian: [worried] You two old enough to be out this late?
      ashley: [smug] Are you?
      sebastian: [tired] Fair.`,
    ],
    [
      has("case-flat"),
      `ashley: [happy] Take our picture again!
      photographer: [scared] It took forty minutes!
      andrew: [smug] That was one of the quick ones.`,
    ],
    [
      and(has("case-flat"), knows("andrew", 2)),
      `andrew: [calm] I bought a coffee today.
      ashley: [excited] With MONEY?
      andrew: [happy] He asked my name for the cup.
      ashley: [curious] Which one did you give him?
      andrew: [warm] Mine.`,
    ],
    [
      and(has("case-flat"), knows("ashley", 2)),
      `ashley: [curious] If I count to nine hundred, does it go faster?
      sebastian: [warm] Slower. Do something with your hands.
      ashley: [excited] Can I have your LANTERN?
      sebastian: [scared] No.`,
    ],
    [
      and(has("case-flat"), has("ciri-met")),
      `ashley: [smug] Spoon.
      ciri: [laughing] You're not getting a rematch.`,
    ],
    [
      has("case-night"),
      `guard: [happy] Six years. And tonight it nodded.
      nurse: [curious] What nodded?
      guard: [scared] ... Never mind, Bu.`,
    ],
    [
      has("t1"),
      `nenek: [curious] Who's this Theresa, then?
      sebas: A friend. She makes me eat.
      nenek: [warm] Oh, I like her. Tell her salt, not sugar.`,
    ],
    [
      has("t3"),
      `nurse: [surprised] You've got colour in your face.
      sebas: I slept five hours.
      nurse: [laughing] FIVE! Somebody write it down!`,
    ],
    [
      has("t5"),
      `driver: [curious] Bang, why are you walking like that?
      sebas: Like what?
      driver: [excited] One-two-three! You're WALTZING!`,
    ],
    [
      has("case-inside"),
      `nenek: [worried] You've gone quiet, nak.
      sebas: I'm here, Nek.
      nenek: [warm] I know you are. I'm just saying it so you can hear it.`,
    ],
    [
      over,
      `cook: [excited] Free satay! Until I remember I've got rent!
      nurse: [laughing] I've been awake thirty hours. I'll have nine.
      guard: [happy] I'm off duty. I'll have ten.`,
    ],
    [
      over,
      `fisher: [warm] There she is. Sun.
      nenek: [smug] On time.
      fisher: [calm] ... Bit late.`,
    ],
    [
      over,
      `ciri: [happy] Is it always this colour?
      sebas: Only if you stay up for it.
      ciri: [warm] I'll remember that.`,
    ],
    [
      duo("photographer", "nenek"),
      `photographer: [curious] And this one? Who's this?
      nenek: [smug] That's me.
      photographer: [surprised] On a MOTORBIKE?
      nenek: [warm] It was parked. Don't tell anybody it was parked.`,
    ],
    [
      duo("photographer", "nenek"),
      `nenek: [worried] You've taken forty. Which one's me?
      photographer: [warm] Thirty-one. You'd just thought of something.
      nenek: [shy] ... I had, too.`,
    ],
    [
      duo("photographer", "nenek"),
      `photographer: [shy] Nobody ever asks to be in one with me.
      nenek: [warm] Then stand here. Who's going to press it?
      photographer: [surprised] ... I haven't got anybody to press it.
      nenek: [smug] We'll shout for Sebas.`,
    ],
    [
      duo("courier", "cook"),
      `cook: [excited] SIT! Eat! You've been standing on one leg since nine!
      courier: [happy] Both legs! I've got both down! Look!
      cook: [laughing] I'm so proud I could burn something!`,
    ],
    [
      duo("courier", "cook"),
      `courier: [curious] What do you do when nobody comes?
      cook: [calm] I turn the coals. So they don't feel ignored.
      courier: [warm] ... I do that with the bell on my bike.`,
    ],
    [
      duo("courier", "cook"),
      `courier: [excited] I can deliver those while they're HOT!
      cook: [curious] You'd eat two on the way.
      courier: [shy] One.
      cook: [laughing] Hired!`,
    ],
    [
      duo("nurse", "guard"),
      `nurse: [warm] Shoes off, Pak. Let me see that heel.
      guard: [scared] In front of the ARCHIVE?
      nurse: [smug] It's seen worse feet. It's got files on them.`,
    ],
    [
      duo("nurse", "guard"),
      `guard: [shy] I painted your umbrella, Bu. From memory.
      nurse: [surprised] ... You put the bent bit in.
      guard: [warm] That's how I know it's yours.`,
    ],
    [
      duo("nurse", "guard"),
      `guard: [curious] What's it like in there, at four in the morning?
      nurse: [calm] Quiet. Then very not. What's it like out here?
      guard: [warm] Quiet. Then an owl.`,
    ],
    [
      duo("driver", "fisher"),
      `driver: [excited] Eleven minutes to the airport, from here!
      fisher: [calm] Hm.
      driver: [curious] ... You don't want to go to the airport.
      fisher: [warm] No.`,
    ],
    [
      duo("driver", "fisher"),
      `driver: [surprised] I've been here for an hour. I haven't said a road name once.
      fisher: [calm] You have now.`,
    ],
    [
      duo("driver", "fisher"),
      `fisher: [calm] You brake with your foot. When it's biting.
      driver: [shy] It's a reflex.
      fisher: [warm] Works. The fish slowed down.`,
    ],
  ],
  warung: [
    [
      null,
      `student: [scared] What's another word for "very"?
      barista: [calm] Nothing. Just leave it out.
      student: [surprised] ... That's another word count GONE.`,
    ],
    [
      null,
      `loss: [sad] It's gone down since I sat here.
      calm: [smug] Then stand up.
      loss: [curious] ... It's gone up!
      calm: [laughing] Please don't write that down.`,
    ],
    [
      null,
      `fomo: [excited] What's everyone having?
      loss: [sad] Regret.
      sure: [smug] Tea. Obviously tea.
      calm: [happy] It's coffee, dear.`,
    ],
    [
      null,
      `barista: [curious] Who's playing music?
      student: [shy] That's my stomach.
      barista: [warm] Eat. It's on the house. It's yesterday's.`,
    ],
    [
      null,
      `sure: [smug] I've never lost an argument.
      loss: [curious] You're losing one now.
      sure: [smug] No, I'm not.
      calm: [laughing] He's got you there.`,
    ],
    [
      null,
      `sebas: Is this seat taken?
      student: [scared] By my references. Move the big one.
      sebas: It's heavy.
      student: [sad] It's only the introduction.`,
    ],
    [
      null,
      `fomo: [worried] Everybody's selling!
      calm: [calm] Who's buying, then?
      fomo: [surprised] ... Huh.`,
    ],
    [
      knows("barista", 3),
      `barista: [happy] Any cup's fine. Take any cup.
      student: [curious] Even the top shelf?
      barista: [warm] There's no top shelf. It's all just shelves.`,
    ],
    [
      knows("fomo", 2),
      `fomo: [happy] The chicken's called Dividend.
      calm: [laughing] Does it pay?
      fomo: [excited] Every morning!`,
    ],
    [
      knows("loss", 2),
      `loss: [happy] My wife says hello.
      fomo: [surprised] You've got a WIFE?
      loss: [warm] I've been re-introduced.`,
    ],
    [
      knows("calm", 3),
      `sure: [smug] As the teacher of Wednesday's class...
      calm: [smug] Student.
      sure: [shy] As the student of Wednesday's class, may I open the window?`,
    ],
    [
      knows("sure", 3),
      `sure: [curious] What do YOU think?
      fomo: [scared] Is this a trick?
      sure: [shy] No. I'd like to know.
      loss: [surprised] Somebody ring somebody.`,
    ],
    [
      knows("student", 2),
      `student: [excited] Page!
      barista: [happy] Ding!
      fomo: [scared] THE MARKET'S OPEN!`,
    ],
    [
      knows("student", 3),
      `barista: [curious] What are you typing? You've finished.
      student: [happy] A shopping list. It's got a thesis statement.`,
    ],
    [
      has("umbrella-back"),
      `student: [smug] You ironed your shirt.
      barista: [shy] It's Thursday.
      student: [laughing] It's TUESDAY.
      barista: [calm] I'm practising.`,
    ],
    [
      has("cups"),
      `barista: [warm] Three cups out, three smiles back. That's a good margin.
      sebas: You're not charging for them.
      barista: [smug] I didn't say it was money.`,
    ],
    [
      over,
      `sure: [excited] I KNEW he'd do it!
      calm: [curious] You said he'd get four.
      sure: [happy] I knew he'd do four AND THEN two more!`,
    ],
    [
      duo("student", "barista"),
      `student: [happy] I dried eleven cups and thought about NOTHING.
      barista: [warm] That's the job. The coffee's just how we pay for it.`,
    ],
    [
      duo("student", "barista"),
      `barista: [curious] What happens, when it's handed in?
      student: [scared] I don't know. I've only ever been about to.
      barista: [warm] Then come here the day after. I'll save you a towel.`,
    ],
    [
      duo("student", "barista"),
      `student: [excited] Your sugar jar's normally distributed!
      barista: [worried] Is that bad?
      student: [happy] It's BEAUTIFUL!`,
    ],
  ],
  archive: [
    [
      null,
      `archivist: [curious] Do you hear that?
      sebas: I don't hear anything.
      archivist: [happy] Isn't it well organised?`,
    ],
    [
      null,
      `archivist: [worried] This folder's got a coffee ring.
      sebas: ... Is it from tonight?
      archivist: [smug] 1968. You're safe. This time.`,
    ],
    [
      has("case-name"),
      `archivist: [happy] We had a visitor.
      sebas: Who?
      archivist: [warm] I don't know. I forgot to be suspicious.`,
    ],
    [
      knows("andrew", 3),
      `archivist: [happy] My new assistant is very careful.
      sebas: He's had practice.
      archivist: [curious] He labels the exits.`,
    ],
    [
      knows("nenek", 2),
      `archivist: [shy] I've been given a tin.
      sebas: Contents?
      archivist: [warm] Exceptional.`,
    ],
    [
      has("t4"),
      `sebas: Can you file a name? Three names?
      archivist: [calm] Of course. Under what?
      sebas: Somewhere warm.
      archivist: [warm] The shelf above the radiator, then.`,
    ],
    [
      over,
      `archivist: [happy] The light's coming in. Mind the paper.
      sebas: Shall I close the blind?
      archivist: [warm] No. Let them have some sun.`,
    ],
    [
      duo("rider", "archivist"),
      `rider: [calm] This one has no street. Only "the house with the loud dog".
      archivist: [smug] Tax roll, dog licences. Third drawer.
      rider: [surprised] ... You found it. I walked past that dog for years, and you found it in a drawer.`,
    ],
    [
      duo("rider", "archivist"),
      `archivist: [curious] Do they ever write back?
      rider: [calm] Nobody has had the time yet.
      archivist: [warm] Leave me the envelopes. I'll keep a drawer open.`,
    ],
    [
      duo("rider", "archivist"),
      `rider: [shy] It is warm in here.
      archivist: [warm] It's the paper. Sit down. Quietly.
      rider: [happy] I am very good at quietly.`,
    ],
  ],
  flat: [
    [
      null,
      `ashley: [curious] What day is it?
      andrew: [tired] Same one.
      ashley: [happy] Oh good, I liked that one.`,
    ],
    [
      null,
      `andrew: [angry] Did you take my pillow?
      ashley: [smug] I rescued it.
      andrew: [tired] From what?
      ashley: [laughing] Your FACE!`,
    ],
    [
      null,
      `sebas: Your clock's stopped.
      andrew: [calm] We know.
      ashley: [smug] It's right twice a day. That's better than Andy.`,
    ],
    [
      has("flat-met"),
      `ashley: [excited] When we get out, I want a dog.
      andrew: [worried] You can't look after a dog.
      ashley: [smug] I look after YOU.
      andrew: [tired] I rest my case.`,
    ],
    [
      has("flat-met"),
      `andrew: [curious] What does it smell like out there?
      sebas: Satay. Sea. Somebody's laundry.
      andrew: [sad] ... Laundry. Yeah. I'd forgotten that one.`,
    ],
    [
      has("flat-met"),
      `ashley: [shy] Andy. Are you awake?
      andrew: [calm] I'm standing up, Ashley.
      ashley: [warm] Just checking.
      andrew: [warm] ... I'm here.`,
    ],
  ],
  mill: [
    [
      null,
      `theresa: [curious] What's in your pockets?
      sebas: Receipts.
      theresa: [worried] And food?
      sebas: Receipts for food.`,
    ],
    [
      null,
      `sebas: What's that smell?
      theresa: [happy] Barley. Rain. You, a bit.
      sebas: What do I smell of?
      theresa: [laughing] Night!`,
    ],
    [
      has("t1"),
      `theresa: [warm] You left some crust.
      sebas: I was saving it.
      theresa: [smug] For whom? Eat your crust.`,
    ],
    [
      has("t2"),
      `sebas: Your shoulders are up.
      theresa: [surprised] Are they?
      sebas: That's my trick. Put them down.
      theresa: [laughing] ... Well, would you look at that.`,
    ],
    [
      has("t2"),
      `theresa: [happy] Uncle's singing to the donkey again.
      sebas: Does it like it?
      theresa: [laughing] It leaves the room!`,
    ],
    [
      has("t3"),
      `theresa: [calm] Did you drink water today?
      sebas: Coffee's mostly water.
      theresa: [angry] Sebas.
      sebas: I'll drink water.`,
    ],
    [
      has("t3"),
      `sebas: You always ask how I am.
      theresa: [warm] Aye.
      sebas: How are you?
      theresa: [shy] ... Give me a moment. I'm out of practice.`,
    ],
    [
      has("t4"),
      `theresa: [calm] It's a kind sort of quiet tonight.
      sebas: I was going to say that.
      theresa: [warm] You did. You just didn't use words.`,
    ],
    [
      has("t4"),
      `sebas: The flowers are still out.
      theresa: [warm] I told them you'd ask.`,
    ],
    [
      has("t5"),
      `theresa: [smug] You're counting. I can see your lips.
      sebas: One, two, three.
      theresa: [happy] Turn.
      sebas: ... I turned into the shelf.
      theresa: [laughing] Beautifully, though!`,
    ],
    [
      and(has("t5"), knows("theresa", 3)),
      `sebas: I made the tea.
      theresa: [surprised] On your own?
      sebas: I made two.
      theresa: [warm] Then sit. It's my turn to be told to.`,
    ],
  ],
  ward: [
    [
      null,
      `fran: [curious] Are you a doctor?
      sebas: No. I count things.
      fran: [happy] Oh, good. So do I.`,
    ],
    [
      has("fran-met"),
      `fran: [curious] What's your favourite beetle?
      sebas: I've never been asked that.
      fran: [warm] Take your time. It's important.`,
    ],
    [
      has("fran-met"),
      `sebas: It's quiet in here.
      fran: [calm] It's only holding its breath. If you hum, it lets go.`,
    ],
    [
      has("case-fran"),
      `fran: [laughing] Mister Midnight says you walk like a cupboard.
      sebas: Tell him he sits like a teapot.
      fran: [surprised] ... He's never been so flattered.`,
    ],
    [
      has("case-fran"),
      `fran: [happy] Four corners. One door. Open.
      sebas: Is that a poem?
      fran: [smug] It's an inventory.`,
    ],
  ],
  dungeon: [
    [
      has("dun-met"),
      `cahara: [smug] You breathe very loudly for a small man.
      sebas: I'm average.
      cahara: [laughing] Then breathe averagely!`,
    ],
    [
      has("dun-met"),
      `cahara: [curious] What's the first thing you'll do, up there?
      sebas: Coffee.
      cahara: [warm] ... Tell me about the coffee. Slowly.`,
    ],
    [
      has("dun-met"),
      `sebas: What's that noise?
      cahara: [worried] If it's dripping, it's water. If it stops dripping, walk faster.`,
    ],
  ],
  hill: [
    [
      duo("keeper", "stars"),
      `stars: [excited] That one's the Plough! It's ALSO a goat, if you're generous!
      keeper: [curious] Which way is it facing?
      stars: [surprised] ... Home. Huh.`,
    ],
    [
      duo("keeper", "stars"),
      `keeper: [calm] Eleven's down there. The white dot.
      stars: [happy] I found her in the telescope! She's looking at US!
      keeper: [warm] She does that.`,
    ],
    [
      duo("keeper", "stars"),
      `keeper: [curious] How do you count them all?
      stars: [shy] You don't. You learn some of the names and say good evening to the rest.
      keeper: [warm] ... That's goats.`,
    ],
  ],
};
