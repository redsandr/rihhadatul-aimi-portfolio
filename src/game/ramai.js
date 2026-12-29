// The first evening the satay stall is full. People come for reasons of their
// own, and he has carried one of the chairs. How it looks: town/ramai.js.
export const FOR_WHO = ["For who?", "curious"];
export const BORROWED = [
  ["seb", "He said we could borrow it.", "calm"],
  ["me", "Did he say until when?"],
  ["seb", "He said “back”.", "calm"],
  ["seb", "You take it, kid. My knee’s off shift.", "tired"],
];
// Three places it can go. x, y: where it stands. at: where he stands to put it down.
export const PLACES = {
  table: { x: 968, y: 406, at: [968, 416], verb: "Put it at the end of the table", said: ["ciri", "That’s close. ... No. Leave it. It’s good.", "warm"] },
  grill: { x: 800, y: 438, at: [800, 416], verb: "Put it by the grill, where it’s warm", said: ["cook", "Next to the SMOKE? ... No, you’re right. Somebody’ll come in cold.", "surprised"] },
  lamp: { x: 1032, y: 420, at: [1032, 416], verb: "Put it under the lamp", said: ["seb", "Good light, and you can see both ways. You’re learning.", "smug"] },
};
export const FOUR = ["That’s four. I’ve never had FOUR.", "shy"];

export const NURSE = [
  ["nurse", "... I’ll come back later.", "tired"],
  ["ciri", "There’s room.", "calm"],
  "sword",
  ["ciri", "It’s under the bench. I’ve put it there myself.", "shy"],
  "sit",
  ["nurse", "It’s got a BACK. Nobody’s given me a chair with a back since Monday.", "warm"],
];
export const STUDENT = ["It’s too quiet in there. I could hear myself footnoting.", "shy"];
export const COIN = `[worried] Five, ten, fourteen... fourteen and a half. It’s fifteen. I HAD fifteen.
  ? Here. There’s your half. => [shy] I’ll pay you back. I’m writing it down. I’m writing it in the ACKNOWLEDGEMENTS. @ans-pay
  ? Say nothing. => cook: [happy] Fifteen! Exactly fifteen! Well counted! @ans-hush`;
export const SAW = "There were fourteen and a half in his hand. He counted them twice. I saw him.";
export const NENEK = [
  ["nenek", "I can hear you all from the third floor. I might as well sit.", "calm"],
  ["cook", "You brought your own PLATE, Nek?", "surprised"],
  ["nenek", "I’ve seen yours.", "smug"],
];
export const COURIER = [
  ["courier", "I can’t stop. I’ve got four minutes.", "worried"],
  ["cook", "Then eat ONE! Standing up! It’s ONE!", "excited"],
  ["courier", "... One.", "shy"],
];
export const SIBLINGS = [
  ["ashley", "Seven, eight... You’re two chairs short!", "excited"],
  ["andrew", "Because we’re taking ours home. Come on.", "tired"],
  ["ashley", "Next time, then! Leave us two! I COUNTED!", "excited"],
];
// He looks round, and stops fanning.
export const FULL = ["What?", "calm"];
export const AFTER = {
  time: ["What time is it? ... WHAT time is it?", "scared"],
  student: ["Good night. That was... good night.", "shy"],
  nurse: ["If I’d known, I’d have come off shift sooner.", "warm"],
  nenek: ["My knee says it’s late. It’s never wrong. Good night, children.", "calm"],
  chair: ["I’ll take it. I told him I would.", "calm"],
  plate: ["Bang. This one isn’t mine.", "curious"],
};
