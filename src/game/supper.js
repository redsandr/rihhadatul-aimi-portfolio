// The satay stall, six times. The same corner, the same song, and never the
// same number of chairs. This is where the street becomes somewhere to miss.
const has = (...ids) => (k) => ids.every((id) => k.flags.has(id));
const between = (a, z) => (k) => k.flags.has(a) && !k.flags.has(z);
const part = (k) => Number(k.vars?.fri) || 0;

export const SONG = {
  cook: ["One for the pot, and one for the door,", "and one for whoever’s late.", "Leave me the light a little bit more.", "The night can wait, can wait."],
  ciri: ["One for the road I haven’t tried,", "and one for the garden gate.", "If I’m not back by the morning tide,", "the night can wait, can wait."],
  theresa: ["One for the hands that set the bread,", "and one for the empty plate.", "Say what you meant to, love, instead.", "The night can’t wait, can’t wait."],
};
// When each one is laid, and until when somebody would still find it warm.
export const SUPPERS = [
  { id: "sp1", when: (k) => has("sa")(k) && !k.flags.has("r4-met") },
  { id: "sp2", when: (k) => has("r2", "w1")(k) && !k.flags.has("r4-met") },
  { id: "sp3", when: (k) => has("wt-up")(k) && !k.flags.has("r6-on") },
  { id: "sp4", when: (k) => has("r6", "kn")(k) && !k.flags.has("cf") },
  { id: "sp5", when: (k) => has("sp4", "t7", "sk")(k) && !k.flags.has("cf") && Number(k.vars?.fed ?? 9) >= 4 },
  { id: "sp6", when: (k) => part(k) === 7 && k.flags.has("knock") },
];
export const laid = (k) => (part(k) && part(k) !== 7 ? null : SUPPERS.find((s) => !k.flags.has(s.id) && s.when(k)));

// What is said once everybody has sat down. The cook starts it, always.
export const table = {
  cook: {
    key: [
      [
        between("sp1-on", "sp1"),
        `[excited] Sit! SIT! There’s too much on the grill and nobody’s to blame!
        ciri: [curious] Is this a feast?
        [laughing] It’s a mistake! I counted the orders twice!
        courier: [shy] I can’t stay. I’ve got a parcel. ... Is that the crispy end?
        guard: [worried] I’m only sitting down so I can observe.
        > (There were four of us, and me. Nobody knew where to put their elbows.)
        ciri: [calm] Where I’m from, whoever cooks has to sing.
        [scared] WHAT? Who SAYS?
        ciri: [smug] It’s an old law. I’ve just made it.
        ? You do sing, Bang. I’ve heard you. => [shy] That’s to the CHARCOAL. That’s private.
        ? You don’t have to. => [shy] ... My mother had one. For the late customers. I only know the one verse.
        + sp1`,
        true,
      ],
      [
        between("sp2-on", "sp2"),
        `[excited] Move UP! Move up, move up, there’s a detective behind you!
        sebastian: [tired] I’m fine standing.
        nenek: [calm] Nobody’s fine standing. Sit.
        sebastian: [surprised] ... Yes, ma’am.
        ciri: [laughing] He was hit by a wall yesterday and he said “fine”! She says SIT, and he sits!
        student: [curious] Is this a thing now? Do we do this now?
        [shy] It’s only that I had some left.
        nurse: [warm] You had forty sticks left?
        [angry] It’s a BIG GRILL!
        > (Somebody had brought a chair from the café. Somebody else had brought a crate. I don’t know when I’d started knowing which cup was whose.)
        ? Pass things along. => nenek: [warm] That’s it. From the left, nak. We’re not animals.
        ? Just listen. => ciri: [calm] You’ve gone quiet. ... It’s the good kind. I can tell them apart now.
        + sp2`,
        true,
      ],
      [
        between("sp3-on", "sp3"),
        `[worried] I’ve run out of chairs.
        nenek: [happy] Then sit on the ground. You’ve got a ground.
        ciri: [warm] I walked back for this. I said to the fire, “I’ll be an hour. Somebody’s kept me a seat.” I’ve never said that before. To anybody. Or a fire.
        sebastian: [calm] So what’s the occasion?
        [shy] There isn’t one.
        ciri: [excited] Then I’ll do it! In my country you drink to somebody who isn’t here. To whoever’s late!
        fisher: [calm] Hm. To whoever’s late.
        > (Everybody said it. I said it too. I was looking at my plate.)
        > (There’s a door in the forest. It’s got a frame, and it’s been open since last night. She’s sitting next to me with sauce on her chin, and I’m the only one here who knows.)
        ciri: [curious] What? Have I got something on my face?
        ? Sauce. => ciri: [laughing] Good! I’m KEEPING it!
        ? Nothing. => ciri: [calm] You’d tell me, though. If there was something.
        > ... Of course.
        + sp3`,
        true,
      ],
      [
        between("sp4-on", "sp4"),
        `[calm] ... I didn’t call anybody. They just came.
        > (Nobody sat in her chair. Nobody said not to. The courier walked all the way round it.)
        courier: [sad] I had a joke for her. About a horse.
        guard: [shy] You could tell it to us.
        courier: [sad] It’s got a sword noise in it. She does the noise.
        nenek: [calm] Eat. It’s hot. She’d be cross.
        > (I kept starting to say something to my left.)
        [sad] I’ll do the song. ... I’ll do my bit of it.
        ? Do hers as well. => [sad] I can’t get that high, Bang. Nobody can.
        ? Leave a gap where hers goes. => [calm] ... Yeah. She’ll want it left where it was.
        + sp4`,
        true,
      ],
      [
        between("sp5-on", "sp5"),
        `[surprised] LADIES AND GENTLEMEN! Nobody even FETCHED her!
        theresa: [shy] I knocked on the glass, and nobody answered, so I climbed out by myself. I hope that’s all right. I’ve brought bread.
        ashley: [excited] She climbed out of a TELEVISION with BREAD!
        sebastian: [calm] Best reason I’ve heard for it.
        > (Four loaves. Two cloths. More people than chairs, and one chair with nobody on it that everybody kept warm by sitting close.)
        nenek: [warm] There she is. The one who feeds him.
        theresa: [warm] There she is. The one who sits outside his door.
        nenek: [smug] We should have started this years ago.
        sebastian: [calm] Hey, kid. You all right?
        > I’m counting.
        sebastian: [calm] Counting what?
        ? Everybody. => sebastian: [warm] Yeah. ... Count slow.
        ? Nothing. The bill. => sebastian: [calm] Sure. The bill.
        > (I tried to remember all of it. Who had the crispy ends. Whose laugh came first. I’ve kept eleven receipts in this pocket, and not one of them’s for this.)
        theresa: [curious] Will somebody teach me the song?
        + sp5`,
        true,
      ],
      [
        between("sp6-on", "sp6"),
        `[calm] Bang Sebas. ... You came.
        > You shouted.
        [shy] I didn’t shout.
        > No. I noticed.
        > (There’s a table with chairs all round it. He’s put every one of them out. The café’s, the crate, all of them.)
        nenek: [calm] He won’t take them in.
        [sad] It’s only that I’ve got used to the number.
        fisher: [calm] Hm.
        > (There are six of us. We’ve all sat where we always sit. It looks like a mouth with teeth missing.)
        courier: [shy] I know the horse joke now. I know how she’d do the noise. Shall I...
        ? Do the noise. => courier: [scared] ... “SHWING.” ... No. It goes up at the end.
        ? Another night. => courier: [warm] Yeah. There’s another night now. That’s... yeah.
        + sp6`,
        true,
      ],
    ],
    rest: [
      [(k) => laid(k) && part(k) !== 7, "Later, later! I’m laying the TABLE! ... Don’t go far."],
    ],
  },
};

const f = (id) => (p) => p.flags.has(id);
const at = { scene: "street", x: 880, y: 330 };
const meal = (id, title, brief, needs) => ({
  id, title, from: "The satay stall", brief,
  open: (p) => needs(p) && !p.flags.has("posted"),
  steps: [{ text: "Sit down at the satay stall. Somebody’s kept you a chair", at, done: f(id) }],
});
const [one, two, three, four, five] = SUPPERS.map((s) => (p) => p.flags.has(s.id) || s.when(p));
export const suppers = [
  meal("sp1", "Four chairs", "He’s grilled too much. He says it’s a mistake.", one),
  meal("sp2", "Move up", "There’s a crate, a chair from the café, and a detective.", two),
  meal("sp3", "Out of chairs", "Ciri says one more supper first. She says it like it’s nothing.", three),
  meal("sp4", "The chair on the left", "Nobody called anybody. They just came.", four),
  meal("sp5", "Everybody", "I’d like to remember this one properly.", five),
].map((q) => ({ ...q, chain: true }));
