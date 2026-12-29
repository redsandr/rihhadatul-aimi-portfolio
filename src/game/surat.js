// The third supper, and what falls out of his pocket halfway through it.
// How it looks is in town/surat.js.

// Whose chairs these are depends on whether he has ever been up to 302.
export const DOWN = {
  // He had been: they asked for two chairs the last time.
  known: [
    ["cook", "302! I kept you TWO! Don’t say I don’t listen!", "happy"],
    ["ashley", "He COUNTED! Andy, he counted!", "excited"],
    ["andrew", "Thank you. Sorry. Thank you.", "shy"],
  ],
  // He hadn't: they were still behind their tape an hour ago.
  tape: [
    ["cook", "302! SIT! Nobody eats my satay through a DOOR!", "happy"],
    ["ashley", "He came up and PULLED it, Andy! With one hand! Eleven DAYS!", "excited"],
    ["andrew", "It looked sealed.", "tired"],
  ],
};
export const BASKET = ["You’re the BASKET! You’ve got a FACE!", "excited"];
export const NOISE = ["Hi! Third floor. We’re the noise.", "smug"];

export const BILL = [
  ["cook", "Before anybody sings. Bang Sebas. Forty sticks.", "smug"],
  ["me", "Forty?"],
  ["ciri", "... Some of them may have been me.", "shy"],
  "pays",
  ["cook", "This one’s for BATTERIES!", "surprised"],
  ["me", "Not that one. That one’s mine."],
  ["cook", "They’re ALL yours! It’s all PAPER! Where’s the MONEY?", "laughing"],
  "coins",
  ["cook", "Thirty-eight. I’ll sing, and we’ll call it forty.", "happy"],
];

export const FOUND = `[curious] Whose is this? It’s got a STAMP on it.
  ? It’s mine. => [excited] It isn’t even stuck DOWN any more! @ans-mine
  ? Say nothing. => [excited] Nobody? It isn’t even stuck DOWN any more! @ans-hush`;
export const VOICE = [
  ["andrew", "Leyley. There’s an address on it. It isn’t yours.", "tired"],
  ["ashley", "“Dear Sir or MADAM!” Oh, it’s a GOOD one!", "laughing"],
  "laugh",
  ["cook", "Louder! I can’t hear over the coals!", "laughing"],
  ["ashley", "“I am writing to APPLY!” He’s APPLYING! He’s got a TIE in here somewhere!", "laughing"],
  ["ashley", "“I would be able to start on...”", "excited"],
];
export const ONLY = ["I was only doing the voice.", "shy"];
export const BACK = "Put it back in my pocket";
export const EAT = ["Eat, nak. It’s getting cold.", "calm"];
export const HOME = {
  courier: ["I’ve got a... yeah. Good night.", "shy"],
  student: ["Good night, Bang.", "calm"],
  andrew: ["Come on, Ash.", "calm"],
  ashley: ["... Night, Sebas.", "shy"],
  sebastian: ["Kid.", "calm"],
  nurse: ["Four weeks. No swords. I’ll know.", "calm"],
  cook: ["Tomorrow’s on me. The sauce, I mean. ... No. All of it.", "shy"],
  ciri: ["I’ll be here. When you’ve finished.", "calm"],
};
