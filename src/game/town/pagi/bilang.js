// Before the box. When Ciri’s door opened he said nothing. This time the door
// belongs to everybody, and he says it first: one table, whoever is at it, and
// nobody who tells him what to do.
import { HELD, free, pose } from "../selasa/gerak.js";
import { talks } from "../malam/pintu.js";

const LETTER = `> Can I say something?
  [surprised] You? Out loud? ... SHH! Everybody! He’s going to say something!
  > It’s about the letter.
  (Nobody looked at my pocket. That’s how I knew they’d all been looking at it.)
  > I think I can make it morning. I think I’ve been able to for a while.
  > Some of you’d go home.`;

// What each of them says to it. Only whoever is there gets a word in, so
// somebody he has never met isn’t suddenly sitting at the table.
const SAYS = [
  ["ashley", `[angry] You KNEW?
    > Yes.
    [angry] I was going to live HERE! I’d picked a CURTAIN!
    [shy] ... I’d have done the same. I’d have done it worse.
    andrew: [calm] She’d have eaten it.`],
  ["tenma", `[worried] Is anybody ill? At the moment, I mean.
    > I don’t think so.
    [shy] Good. Then ... good. It’s easier to go when nobody is.`],
  ["fran", `[curious] Will there be a bell?
    > I think there’ll be a light.
    [calm] That’s all right. I know what you do with a light. You walk at it.`],
  ["cahara", `[smug] I’ve been packed since Wednesday.
    > Packed with what?
    [shy] ... Spoons.`],
  ["guts", `[calm] Morning.
    > Yes.
    [calm] ... Never had one with breakfast in it.`],
  ["sebastian", `[calm] I was wondering when you’d get to it.
    > You knew.
    [calm] I knew it was heavier than paper. The rest was yours to say.`],
];
const LAST = `[sad] Can they come back? After?
  > I don’t know. ... I don’t think so.
  [calm] Then I’m having seconds. I’m having seconds NEXT to somebody.
  nenek: [calm] Who isn’t here tonight? I’ll tell them. They’ll know before I’ve sat down.
  ? I’m sorry I didn’t say it before. => nenek: [warm] You’ve said it now, nak. Eat.
  ? I haven’t decided when. => nenek: [warm] Nobody asked you when. You only had to say.`;

export function* tells(t, crowd) {
  const { me } = t;
  const { cook, courier } = crowd;
  yield 0.8;
  yield t.says(cook, "It’s only what’s left! But there’s a LOT left!", "happy");
  yield 1.6;
  yield t.says(me, "“Tell them first,” she said. “Before the box.” ... Everybody’s got their mouth full. That helps.");
  yield 1;
  yield t.prompts("Put your plate down");
  t.on.sound("put");
  me.eat = null;
  yield 1;
  yield* talks(t, cook, LETTER);
  for (const p of Object.values(crowd)) if (p !== cook) p.eat = null;
  // It’s the longest quiet there has ever been at this table.
  t.on.sound("fire");
  yield 3.2;
  cook.face = "down";
  yield pose(cook, { ...HELD, hand: [12, -22], lean: 5 }, 0.5);
  t.on.sound("stick");
  yield 0.9;
  yield pose(cook, { ...HELD, hand: [8, -26], lean: 0 }, 0.5);
  free(cook);
  yield 1.4;
  yield t.says(cook, "... Before or after they’ve eaten?", "shy");
  yield 1.2;
  yield t.says(me, "After.");
  yield 0.6;
  yield t.says(cook, "Then there’s no hurry.", "warm");
  yield 1.4;
  for (const [id, text] of SAYS) {
    const p = crowd[id];
    if (!p) continue;
    yield* talks(t, p, id === "ashley" && !crowd.andrew ? text.replace(/\n\s+andrew:.*/, "") : text);
    yield 0.7;
  }
  yield* talks(t, courier, LAST);
  t.on.flag("bl");
  for (const p of Object.values(crowd)) if (p !== cook && p.sit) p.eat = "sate";
  t.on.sound("cup");
  yield 4;
  yield t.says(cook, "He said it at MY table.", "warm");
  yield 1.6;
}
