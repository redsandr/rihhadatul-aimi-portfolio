// Everybody in town has a tune of their own, written for this game, in the
// notation of music.js. `lead` is what you'd whistle after they've gone.
//
// Nobody gets a whole song from somebody they've just met. With a stranger you
// hear the lead and one instrument; the rest of the players come in as the two
// of them get to know each other (`k` says from when: 0 stranger, 1 knows his
// name, 2 trusts him). When a talk gets close it's the same tune, slower, with
// the drums sent home.
//
// Nothing in here is sad on purpose. That's for later, and for the player.
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const HARMONIC = [0, 2, 3, 5, 7, 8, 11];
const SLENDRO = [0, 2, 5, 7, 9];

const lead = (i, v, p, more) => ({ i, v, p, free: true, lead: true, ...more });
const on = (i, v, p, more) => ({ i, v, p, ...more });

export const THEMES = {
  // Careful with everybody's sums, and vague about his own. It asks something
  // at the end of every line and then has to go and do the washing-up.
  sebas: {
    bpm: 74, root: 62, scale: MAJOR, chords: [0, 5, 3, 4, 0, 2, 3, 4], passes: 2,
    parts: [
      lead("piano", 0.5, "4___2_1_2_____.. 2___0_2_5_____.. 5___3_5_7___5_.. 4___________.... 4___2_1_2___4___ 6___4_2_4_____.. 5___4_3_0___3___ 1___________...."),
      on("guitar", 0.3, "0...2.4...2.4..."),
      on("upright", 0.5, "0_____0_2_______", { o: -1, k: 1 }),
      on("brush", 0.16, "x...o..ox...o...", { k: 2 }),
    ],
  },
  // Three steps, a stop, a look round, and off again.
  cat: {
    bpm: 108, root: 65, scale: MAJOR, chords: [0, 0, 3, 4, 0, 5, 3, 0], passes: 2,
    parts: [
      lead("kalimba", 0.5, "0.2.4...2.4..... ....7...4...2... 3.5.7...5.3..... 4............... 4.2.4...7...9... 7.5.7........... 5.3.5.7.5.3..... 0.......0......."),
      on("marimba", 0.22, "0.....2.....4..."),
      on("upright", 0.4, "0.......2.......", { o: -1, k: 1 }),
      on("triangle", 0.1, "........x.......", { k: 1 }),
    ],
  },
  // Three cities away, and still the first one to put a chair out.
  friend: {
    bpm: 94, root: 55, scale: MAJOR, chords: [0, 4, 5, 3, 0, 4, 3, 3], passes: 2,
    parts: [
      lead("guitar", 0.52, "4___2_4_7_____5_ 6___4___1_______ 5___4_5_7_____4_ 5___3___........ 4___2_4_7_____9_ 8___6___4_______ 5___7___5___3_4_ 5_______________", { o: 1 }),
      on("steel", 0.24, "*...0.2.*.2.4.2.", { strum: true }),
      on("upright", 0.5, "0_____0_4___2___", { o: -1, k: 1 }),
      on("cajon", 0.26, "x..o..x.o.x...o.", { k: 1 }),
      on("reed", 0.12, "*_______________", { k: 2 }),
    ],
  },

  // ----------------------------------------------------------------- the street
  // Everybody sits down. Everybody eats.
  cook: {
    bpm: 114, root: 55, scale: MAJOR, chords: [0, 3, 4, 0, 0, 5, 4, 0], swing: 0.12, passes: 2,
    parts: [
      lead("reed", 0.34, "0.2.4_4.5.4_2_.. 3.5.7_7.5.4_3_.. 4.6.8_8.6.4_6_.. 7_4_2_4_7___.... 4.4.4.2.4_5_4_.. 5.5.5.4.5_7_5_.. 6_5_4_6_8___6_.. 7_______7.7.7...", { o: 1 }),
      on("guitar", 0.32, "..*...*...*...*.", { strum: true }),
      on("upright", 0.6, "0___4___0___4_2_", { o: -1, k: 1 }),
      on("kendang", 0.42, "x..ox.o.x..ox.oo", { k: 1 }),
      on("shaker", 0.12, "o.x.o.x.o.x.o.x.", { k: 2 }),
    ],
  },
  // A tidy counter, a tidy night. There's one song he won't play.
  barista: {
    bpm: 86, root: 50, scale: DORIAN, chords: [0, 3, 0, 3, 6, 2, 3, 0], swing: 0.26, passes: 2,
    parts: [
      lead("clarinet", 0.34, "....4___5_4_2___ 3_______5_______ ....4___5_4_7___ 5_______3_______ 6_____5_3___1___ 2_______4_______ 3___5_4_3___0___ 0_______........", { o: 1 }),
      on("keys", 0.34, "..+_....+_..+_.. ....+_....+_....", { o: 1 }),
      on("upright", 0.6, "0___2___4___6___ 4___2___0___2___", { k: 1 }),
      on("brush", 0.26, "x..ox.o.x..ox.o.", { k: 1 }),
    ],
  },
  // Always on the way, and always cut off before the end of the
  courier: {
    bpm: 134, root: 62, scale: MAJOR, chords: [0, 4, 5, 3, 0, 4, 3, 4], passes: 2,
    parts: [
      lead("whistle", 0.3, "4.4.5.4.2.4.5.7. 8_6_4_.......... 7.7.5.7.9.7.5.4. 5_3_............ 4.4.5.4.2.4.5.7. 8_6_8_9_........ 7.5.3.5.7.5.3.2. 4_4_............", { o: 1 }),
      on("pluck", 0.32, "0.2.4.2.0.2.4.2."),
      on("upright", 0.5, "0.0...0.4.4...4.", { o: -1, k: 1 }),
      on("rim", 0.2, "x..x..x.x..x..xo", { k: 1 }),
      on("shaker", 0.12, "xoxoxoxoxoxoxoxo", { k: 2 }),
    ],
  },
  // The same letter, forty years slower.
  dad: {
    bpm: 66, root: 57, scale: MAJOR, chords: [0, 4, 5, 3, 0, 4, 3, 0], passes: 2,
    parts: [
      lead("guitar", 0.5, "4_4_5_4_2___4___ 6___4_______.... 7_7_5_7_9___7___ 5___3_______.... 4_4_5_4_2___4___ 6___8_______.... 7___5___3___1___ 0_______________"),
      on("reed", 0.16, "*_______________"),
      on("upright", 0.4, "0_______4_______", { o: -1, k: 1 }),
    ],
  },
  // Shoes off, in a minute.
  nurse: {
    bpm: 68, beats: 3, n: 12, root: 58, scale: MAJOR, chords: [0, 5, 3, 4, 0, 2, 3, 0], passes: 2,
    parts: [
      lead("piano", 0.42, "4_______2___ 5_______2___ 3_____4_5___ 4___________ 4_______7___ 6_______4___ 5___3___0___ 0___________", { o: 1 }),
      on("harp", 0.32, "0...2.4.2..."),
      on("choir", 0.16, "*___________", { k: 1 }),
      on("upright", 0.36, "0___________", { o: -1, k: 1 }),
    ],
  },
  // Very straight, very important. In the second half he thinks nobody's looking.
  guard: {
    bpm: 98, root: 53, scale: MAJOR, chords: [0, 4, 0, 4, 3, 0, 4, 0], passes: 2,
    parts: [
      lead("clarinet", 0.36, "0.0.4.0.2.2.4... 4.4.6.4.1.1.4... 0.0.4.0.2.4.7... 6.4.1.4.6....... 5.5.3.5.7.5.3... 4.4.2.4.7.4.2... 4.6.4.1.4.6.8... 7...0.0.0.......", { in: [0] }),
      lead("flute", 0.3, "4_______7_______ 6___4___8_______ 7_______4___2___ 4_______________ 5_______7___5___ 4___2___4_______ 6_______4___1___ 0_______________", { o: 1, in: [1], k: 1 }),
      on("upright", 0.55, "0...4...0...4...", { o: -1 }),
      on("rim", 0.18, "x...x.xxx...x...", { k: 1, in: [0] }),
      on("harp", 0.3, "0.2.4.2.0.2.4.2.", { k: 1, in: [1] }),
    ],
  },
  // Most of it is water.
  fisher: {
    bpm: 56, root: 50, scale: MINOR, chords: [0, 0, 5, 0, 3, 0, 4, 0], passes: 2,
    parts: [
      lead("suling", 0.32, "................ 4_______3___2___ ................ 4_______7_______ 5_______3_______ ................ 4_______1_______ 0_______________", { o: 1 }),
      on("guitar", 0.4, "0...4...7...4..."),
      on("reed", 0.12, "0_______________", { k: 1 }),
      on("cello", 0.18, "0_______4_______", { o: -1, k: 2 }),
    ],
  },
  // She'd like one more dance, if anybody's got the knees for it.
  nenek: {
    bpm: 104, beats: 3, n: 12, root: 57, scale: HARMONIC, chords: [0, 3, 4, 0, 5, 3, 4, 0], passes: 2,
    parts: [
      lead("reed", 0.32, "4___5_4_2___ 3___5_3_0___ 4___6_4_1___ 2_____1_0___ 7___5___2___ 5___3_5_7___ 6___4___1___ 0_________..", { o: 1 }),
      on("guitar", 0.32, "0...*...*...", { strum: true }),
      on("fiddle", 0.16, "2___________ 4___________", { o: 1, k: 1 }),
      on("upright", 0.5, "0___........", { o: -1, k: 1 }),
      on("kendang", 0.26, "x...o...o.o.", { k: 2 }),
    ],
  },
  // Two thousand, wherever you're going.
  driver: {
    bpm: 92, root: 60, scale: MAJOR, chords: [0, 3, 0, 4, 0, 3, 4, 0], swing: 0.2, passes: 2,
    parts: [
      lead("whistle", 0.3, "2_4_..4.5.4.2... 5_3_..3.5.7.5... 4_2_..4.7.5.4... 6_4_..4.6.4.1... 2_4_..4.5.4.2... 5_7_..8.7.5.3... 4.6.8_6_4.1..... 0_0_............", { o: 1 }),
      on("steel", 0.3, "..*...*...*...*.", { strum: true }),
      on("upright", 0.6, "0_..0.2_4_..2.0.", { o: -1, k: 1 }),
      on("rim", 0.2, "....x.......x..o", { k: 1 }),
      on("shaker", 0.12, "x.o.x.o.x.o.x.o.", { k: 2 }),
    ],
  },
  // Two steps, a stop, one step back. In five, because she's still looking.
  photographer: {
    bpm: 96, beats: 5, n: 20, root: 65, scale: LYDIAN, chords: [0, 1, 0, 4], passes: 3,
    parts: [
      lead("clarinet", 0.3, "0___4_______....2___ 3___5_______....1___ 4___7_______....4___ 6___4_______1_______"),
      on("harp", 0.36, "0.2.4.2.4...2.4.2..."),
      on("upright", 0.42, "0___________4_______", { o: -2, k: 1 }),
      on("triangle", 0.08, "............x.......", { k: 1 }),
      on("brush", 0.16, "x.o.x.o.x...x.o.x...", { k: 2 }),
    ],
  },
  // He starts, says sorry, starts again, and then it's rather good.
  student: {
    bpm: 80, root: 62, scale: DORIAN, chords: [0, 0, 3, 0, 3, 6, 3, 0], passes: 2,
    parts: [
      lead("piano", 0.44, "0_2_4_.......... 0_2_4_5_........ 3_5_7_5_3___5___ 4_______........ 5_3_............ 6_3_1_3_........ 5_3_5_7_5___3___ 2_______4_______"),
      on("pluck", 0.24, "0...4...2...4..."),
      on("cello", 0.18, "0_______________", { o: -1, k: 1 }),
      on("rim", 0.1, "x...o...x...o...", { k: 2 }),
    ],
  },
  // A place for everything. The guest book is not a subject.
  archivist: {
    bpm: 66, root: 57, scale: MINOR, chords: [0, 4, 5, 3, 0, 3, 4, 0], passes: 2,
    parts: [
      lead("harp", 0.5, "4___2_3_4___0___ 6___4_5_6___1___ 5___4_5_7___5___ 3_______5_______ 7___6_7_4___2___ 5___4_5_3___0___ 4___3_1_4___6___ 7_______________"),
      on("harp", 0.26, "0.2.4.2.0.2.4.2.", { o: -1 }),
      on("glass", 0.14, "4_______2_______", { o: 1, k: 1 }),
      on("cello", 0.18, "0_______________", { o: -1, k: 2 }),
    ],
  },
  // Twelve goats and a view.
  keeper: {
    bpm: 100, beats: 3, n: 12, root: 60, scale: MAJOR, chords: [0, 3, 0, 4, 0, 3, 4, 0], passes: 2,
    parts: [
      lead("suling", 0.34, "3_5_3_1_0___ 4_5_4_2_4___ 3_5_8_5_3___ 3___1___.... 5_5_3_5_8___ 7_5_4_2_4___ 3_4_3_1_3___ 0_______....", { free: SLENDRO, o: 1 }),
      on("steel", 0.28, "0..2..4..2.."),
      on("kendang", 0.3, "x..o.ox..o..", { k: 1 }),
      on("reed", 0.1, "0___________", { k: 2 }),
    ],
  },
  // Far apart, and all of them true.
  stars: {
    bpm: 54, root: 66, scale: LYDIAN, chords: [0, 0, 1, 1, 5, 4, 1, 0], passes: 2,
    parts: [
      lead("glass", 0.36, "0_______4_______ ........9_______ 8_______5_______ ........3_______ 7_______5_______ 8_______6_______ 5_______3_______ 4_______________"),
      on("pad", 0.2, "*_______________", { o: -1 }),
      on("harp", 0.26, "0.....4.....7...", { o: -1, k: 1 }),
      on("choir", 0.1, "2_______________", { k: 2 }),
    ],
  },
  // A satchel, and a very long round.
  rider: {
    bpm: 58, root: 45, scale: MINOR, chords: [0, 0, 5, 4, 0, 0, 3, 0], passes: 2,
    parts: [
      lead("horn", 0.36, "0_______4___3___ 2_______0_______ 0_______2_______ 1_______________ 0_______2___4___ 4_______________ 3_______5_______ 4_______2_______", { o: 1 }),
      on("drone", 0.3, "0_______________"),
      on("cello", 0.24, "4_______2_______ 0_______________", { o: 1, k: 1 }),
      on("harp", 0.24, "0...2...4...2...", { o: 1, k: 2 }),
    ],
  },
  // Four men, one table. The bars are the same. What they do with them isn't.
  fomo: {
    bpm: 148, root: 57, scale: MAJOR, chords: [0, 4, 3, 4], passes: 3,
    parts: [
      lead("marimba", 0.4, "0.2.4.2.0.2.4.7. 8.6.4.6.8....... 7.5.3.5.7.a..... 8.9.8.6........."),
      on("tick", 0.16, "x.x.x.x.x.x.x.x."),
      on("upright", 0.5, "0.0.0.0.0.0.0.0.", { o: -1, k: 1 }),
    ],
  },
  calm: {
    bpm: 58, root: 57, scale: MAJOR, chords: [0, 3, 0, 4], passes: 3,
    parts: [
      lead("keys", 0.44, "4_______2_______ 5_______3_______ 4___2___0_______ 1_______________"),
      on("pad", 0.22, "*_______________"),
      on("upright", 0.4, "0_______________", { o: -1, k: 1 }),
    ],
  },
  sure: {
    bpm: 102, root: 57, scale: MAJOR, chords: [0, 4, 3, 4, 0, 3, 4, 0], passes: 2,
    parts: [
      lead("horn", 0.36, "0_0.4___4_2.0___ 1_1.4___6_4.1___ 3_3.5___7_5.3___ 4_______________ 0_0.4___7_4.2___ 5_5.7___a_7.5___ 8_6.4___6_4.1___ 0_______0......."),
      on("upright", 0.55, "0...4...0...4...", { o: -1 }),
      on("rim", 0.18, "x..xx...x..xx...", { k: 1 }),
    ],
  },
  loss: {
    bpm: 60, root: 57, scale: MINOR, chords: [0, 6, 5, 4], passes: 3,
    parts: [
      lead("clarinet", 0.34, "7___6___4_______ 6___3___1_______ 5___2___0_______ 4___1_______...."),
      on("keys", 0.28, "0...2...4......."),
      on("upright", 0.4, "0_______________", { o: -1, k: 1 }),
    ],
  },

  // ---------------------------------------------------------------- the guests
  // Flour on everything, and supper's nearly done.
  theresa: {
    bpm: 86, beats: 3, n: 12, root: 62, scale: DORIAN, chords: [0, 6, 3, 0, 2, 6, 4, 0], passes: 2,
    parts: [
      lead("fiddle", 0.3, "4_____5_4_2_ 3_____1_3___ 5___7_5_3___ 4_________.. 9_____7_6_4_ 6___8___6___ 8___6___4___ 7_________.."),
      on("guitar", 0.38, "0...2.4.2..."),
      on("reed", 0.12, "*___________", { k: 1 }),
      on("upright", 0.46, "0_______4___", { o: -1, k: 1 }),
      on("kendang", 0.18, "x.....o.....", { k: 2 }),
    ],
  },
  // She looks at the roofs first, then at you.
  ciri: {
    bpm: 82, root: 57, scale: DORIAN, chords: [0, 6, 3, 0, 0, 6, 4, 0], passes: 2,
    parts: [
      lead("fiddle", 0.3, "0___4_______5_4_ 3_______1___3___ 5___7_______5_3_ 4___________2___ 7___9_______8_7_ 8_______6___3___ 6___4___8___6___ 7_______________", { o: 1 }),
      on("steel", 0.34, "0..4..2.0..4..2."),
      on("tom", 0.24, "x.....o.x...o...", { k: 1 }),
      on("cello", 0.18, "0_______4_______", { o: -1, k: 1 }),
      on("choir", 0.1, "*_______________", { k: 2 }),
    ],
  },
  // His back to the wall, and both ends of the road in sight.
  sebastian: {
    bpm: 64, root: 48, scale: MINOR, chords: [0, 3, 5, 4, 0, 3, 4, 0], swing: 0.3, passes: 2,
    parts: [
      lead("horn", 0.28, "....4___5_4_2___ 3_______5_______ ....7___5_4_2___ 4_______6_______ ....9___8_7_4___ 5_______3_______ ....6___4_3_1___ 0_______________", { o: 1 }),
      on("piano", 0.32, "....+___....+___", { o: 1 }),
      on("upright", 0.6, "0___2___4___2___ 0___4___2___1___", { k: 1 }),
      on("brush", 0.26, "x..ox..ox..ox..o", { k: 1 }),
    ],
  },
  // Every step of it touches the ground.
  guts: {
    bpm: 58, root: 43, scale: MINOR, chords: [0, 5, 3, 4, 0, 5, 6, 0], passes: 2,
    parts: [
      lead("cello", 0.42, "0_______2___4___ 5_______________ 3_______5___3___ 4_______________ 7_______4___2___ 5_______7_______ 6_______3_______ 0_______________", { o: 1 }),
      on("tom", 0.34, "x.....x........."),
      on("choir", 0.16, "*_______________", { o: 1, k: 1 }),
      on("harp", 0.24, "0...4...7...4...", { o: 1, k: 2 }),
    ],
  },
  // One foot already out of the door.
  tenma: {
    bpm: 78, root: 52, scale: MINOR, chords: [0, 3, 4, 0, 5, 3, 6, 4], passes: 2,
    parts: [
      lead("piano", 0.42, "4_2_0___2_4_7___ 5_3_0___3_5_7___ 6_4_1___4_6_8___ 7_______4_______ 9_7_5___7_9_7___ 7_5_3___5_7___.. 6_3_1___3_6___.. 4_______6_______", { o: 1 }),
      on("cello", 0.22, "0_______4_______"),
      on("tick", 0.08, "x...x...x...x...", { k: 1 }),
      on("fiddle", 0.12, "4_______________ 2_______________", { o: 1, k: 2 }),
    ],
  },
  // Heads. ... Heads.
  cahara: {
    bpm: 108, root: 52, scale: HARMONIC, chords: [0, 0, 4, 0, 3, 0, 4, 0], swing: 0.28, passes: 2,
    parts: [
      lead("marimba", 0.44, "0.0.2.4...4.3.2. 0...7...4...2... 4.4.6.8...6.4.1. 2...0........... 3.3.5.7...5.3.0. 4...2...0...2... 6.4.1.4.6.4.1... 0.......0.......", { o: 1 }),
      on("upright", 0.55, "0.....0.4...2..."),
      on("clarinet", 0.16, "....*_......*_..", { k: 1 }),
      on("tick", 0.14, "....x.......x..o", { k: 1 }),
    ],
  },
  // These two are one piece of music. He has the bottom of it.
  andrew: {
    bpm: 84, root: 52, scale: MINOR, chords: [0, 5, 3, 4, 0, 5, 3, 4], swing: 0.16, passes: 2,
    parts: [
      lead("keys", 0.46, "0___2___4_______ 5___4___2_______ 3___5___3_______ 4_______1_______ 0___2___4___7___ 5_______2_______ 3___2___0_______ 1_______........"),
      on("upright", 0.5, "0_____0_4_______", { o: -1 }),
      on("brush", 0.18, "x...o...x...o...", { k: 1 }),
      { i: "box", v: 0.12, free: true, o: 1, k: 2, p: "7.4.7.9...7.4... 7.5.9.7...5..... a.7.5.7...5.3... b.8.6.8......... 7.4.2.4.7.9.b... c.9.7.9...5..... a.a.7.a...5.7... 8.6.4..........." },
    ],
  },
  // And she has the top, and won't sit still.
  ashley: {
    bpm: 84, root: 52, scale: MINOR, chords: [0, 5, 3, 4, 0, 5, 3, 4], swing: 0.16, passes: 2,
    parts: [
      lead("box", 0.42, "7.4.7.9...7.4... 7.5.9.7...5..... a.7.5.7...5.3... b.8.6.8......... 7.4.2.4.7.9.b... c.9.7.9...5..... a.a.7.a...5.7... 8.6.4...........", { o: 1 }),
      on("marimba", 0.26, "0..2..4.0..2..4."),
      on("rim", 0.16, "..x...x...x...x.", { k: 1 }),
      { i: "keys", v: 0.2, free: true, k: 2, p: "0___2___4_______ 5___4___2_______ 3___5___3_______ 4_______1_______ 0___2___4___7___ 5_______2_______ 3___2___0_______ 1_______........" },
    ],
  },
  // One tile, one step. No lines.
  fran: {
    bpm: 96, beats: 3, n: 12, root: 67, scale: MAJOR, chords: [0, 3, 4, 0, 5, 1, 4, 0], passes: 2,
    parts: [
      lead("box", 0.42, "0_2_4___2___ 3_5_7___5___ 4_6_8___6___ 7___4___2___ 9_7_5___7___ 8_5_3___5___ 6_8_6_4_1___ 0___........"),
      on("harp", 0.28, "0...4...2...", { o: -1 }),
      on("clarinet", 0.12, "0___________", { o: -1, k: 1 }),
      on("triangle", 0.08, "x...........", { k: 2 }),
    ],
  },
};

// ------------------------------------------------- his own two ordinary days
export const DAYS = {
  // The kettle's on. It's only Tuesday.
  kettle: {
    bpm: 72, root: 58, scale: MAJOR, chords: [0, 5, 1, 4, 0, 3, 1, 4], swing: 0.24, passes: 2,
    parts: [
      on("keys", 0.36, "+_____..+_......"),
      on("upright", 0.5, "0_____2_4_______", { o: -1 }),
      lead("guitar", 0.4, "................ 7_5_4___2_______ ................ 6_4_1___4_______ ....4_5_7___4___ 5___3_______.... 3_5_7___5_3_1___ 4_______........", { o: 1, in: [1] }),
      on("brush", 0.18, "x..o..x.x..o..x."),
    ],
  },
  // Two in the afternoon. There's a cat in the sun, so nobody hurries.
  noon: {
    bpm: 78, root: 58, scale: MAJOR, chords: [0, 3, 0, 3, 1, 4, 0, 0], swing: 0.14, passes: 3,
    parts: [
      on("guitar", 0.4, "0..4..2.4...2..."),
      on("upright", 0.42, "0_______4_______", { o: -1 }),
      lead("kalimba", 0.32, "4_2_4_____...... 5_3_5___7___.... 7___4_2_4___.... 3_______........ 5___3_1_3___.... 6___4_______.... 4_2_0___2___.... ................", { o: 1, in: [1, 2] }),
      on("shaker", 0.08, "x..ox..ox..ox.o.", { in: [1, 2] }),
      on("reed", 0.08, "*_______________", { in: [2] }),
    ],
  },
  // Five people, five answers, eleven seconds.
  busy: {
    bpm: 112, root: 55, scale: MAJOR, chords: [0, 0, 3, 4, 0, 5, 1, 4], swing: 0.1, passes: 2,
    parts: [
      on("marimba", 0.34, "0.2...4.2...0.2."),
      on("upright", 0.5, "0...0.4...2.0...", { o: -1 }),
      on("rim", 0.16, "..x...x.x.x...xo"),
      lead("clarinet", 0.26, "................ ....4.5.7.4..... ................ 6.4.6.8......... ....7.4.2.4..... 5.7.9........... 8_5_3.5......... 6...4...........", { o: 1, in: [1] }),
    ],
  },
  // Somebody has let the day run out.
  dusk: {
    bpm: 62, root: 58, scale: MAJOR, chords: [5, 3, 0, 4], passes: 3,
    parts: [
      on("piano", 0.36, "0...2...4...2... 0...2...4......."),
      on("pad", 0.16, "*_______________"),
      lead("cello", 0.2, "5_______7_______ 5_______3_______ 4_______2_______ 4_______________", { in: [1, 2] }),
    ],
  },
  // Ten past two, the other one.
  late: {
    bpm: 58, root: 58, scale: MAJOR, chords: [0, 3, 5, 3], passes: 3,
    parts: [
      on("piano", 0.34, "0.......4....... ....2.......4..."),
      on("pad", 0.14, "*_______________", { in: [1, 2] }),
      lead("guitar", 0.26, "4___2_______.... 5___3_______.... 7___5___2___.... 3_______________", { o: 1, in: [1] }),
    ],
  },
};
