// The queue that isn't moving: who is standing by the lamp post, what each of
// them says when he brings them what they paid for, and the end of a supper on
// the sea wall. How it looks is in town/antre.js.
export const PAID = ["nenek", "student", "nurse"];
// Where the two of them sit once she has given her chair away.
export const HERS = [952, 441];
export const MINE = [986, 441];
export const onWall = (flags) => flags.has("sa") && !flags.has("r2-on");
export const served = (flags) => PAID.every((id) => flags.has(`q-${id}`));

export const BROTH = {
  forgot: ["The BROTH! Bang! It’s still HERE!", "scared"],
  hers: ["Is it all right if I wait for that?", "shy"],
  mine: "I’ll get it.",
  hot: ["Both hands! It’s hot! BOTH hands!", "worried"],
};
export const WORD = ["Bang. ... BANG. A word.", "shy"];
export const NORMAL = ["Carry them as if it’s normal.", "scared"];

// While he gives them theirs.
export const OVER = {
  nenek: `[calm] Ah. There’s mine.
    > It’s been ready a while. He didn’t like to shout.
    [smug] He didn’t like to shout. HIM.
    > You could have gone past her. She wouldn’t have done anything.
    [calm] I know that. Look at her. She eats like somebody who’s about to be called away.
    ? So you waited. => [warm] I’ve got a chair at home, nak. I’ve got a few.
    ? It’s getting cold. => [calm] Then it gets cold. I’ve eaten cold before.`,
  student: `[scared] Is that for me? You went PAST her?
    > She’s only having supper.
    [worried] I’ve got the exact money. I’ve counted it four times. I’ve been trying to look like somebody who isn’t looking.
    ? How’s that going? => [shy] She waved. I waved back. Then I moved behind the nurse.
    ? You can look. She doesn’t mind. => [curious] ... It’s got writing on it. The sword. What does it SAY?
    > Ask her.
    [scared] No.`,
  nurse: `[tired] ... Next, please.
    > You’re in the queue.
    [surprised] So I am. ... I shut my eyes for a second. How far have we got?
    > Nowhere. This one’s yours.
    [warm] It’s still warm. ... I came off shift at ten. I thought, I’ll stand somewhere that smells of food.
    ? You could sit down. => [calm] If I sit down, somebody has to carry me home.
    ? Is she the reason you’re over here? => [calm] The sword? No. I’ve had worse in the waiting room.`,
};
// Said once their own business is done, or when they never had any.
export const ASIDE = {
  nenek: ["Go and tell her, nak. Gently. She’ll be sorry, and she doesn’t have to be.", "calm"],
  student: ["It’s very good. It’s very good standing up as well.", "shy"],
  nurse: ["... Next. ... No. Sorry. Good night.", "tired"],
  courier: ["Is it moving? It’s not moving. I’ve had four minutes for TWENTY minutes.", "worried"],
  guard: ["I’m managing the queue. ... It hasn’t done anything yet.", "calm"],
  ashley: ["Is it real? Is it heavy? Can I hold it? Andy, ask her if I can hold it.", "excited"],
  andrew: ["No. ... No to whatever she just asked you.", "tired"],
};
export const EARLY = {
  nenek: ["We’re waiting, nak. It’s nice out.", "calm"],
  student: ["Are you in the queue? I think this is the queue.", "shy"],
  nurse: ["... Mm? I’m awake.", "tired"],
};
export const KEEP = [["guard", "Keep to the left, please! ... The other left.", "calm"], ["ashley", "Andy. ANDY. She’s got a SWORD.", "excited"]];
export const GO = ["Now tell her, nak. Gently.", "warm"];

export const MOVING = {
  courier: ["It’s MOVING! We’re MOVING! One to go! To GO!", "excited"],
  seat: ["Is this... can I just sit here?", "shy"],
  seb: ["Sit, kid. It’s a chair.", "tired"],
  under: ["There’s a sword under my feet. ... There are TWO things under my feet.", "scared"],
};
// On the wall, with the plate on her knees.
export const WALL = `[calm] When I was small, everyone who fed me was about to move me. Eat up, we ride at dawn. I got fast at eating.
  > There’s no dawn in this one.
  (She takes one stick, and looks at it, and puts it down again.)
  ~ bite
  [warm] ... It’s sweet. Under the smoke. I missed that the first time.
  ? That’s the palm sugar. => [laughing] Palm. Sugar. I’m writing that on my arm.
  ? What else did you miss? => [sad] Birthdays. Names of horses. ... Ask me another day.
  (Behind us somebody laughed. It was the student.)
  ~ heart
  [calm] Sebas. Look. Both hands. ... Don’t say anything, or it’ll go back.`;
