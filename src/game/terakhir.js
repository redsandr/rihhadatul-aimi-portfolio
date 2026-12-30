// Somebody opens the game again, a day or a week later. One line, about the
// last thing that happened, and then he's just standing there. The latest first.
import { THINKING } from "./order.js";

const LAST = [
  ["bl", "I’ve told them. There’s only the letter now."],
  ["cf", "“Tell them first,” she said. They’ll be at the satay stall."],
  ["sp5", "“Come and sit down afterwards,” she said. The mill, then."],
  ["fh", "I sat by the sea with a borrowed rod. Nobody caught anything. That was all right."],
  ["t5", "Twelve steps. My feet still know them."],
  ["w2", "The lamps are back on. I can still hear that telephone."],
  ["t7", "There’s still flour on my sleeves."],
  ["sk", "Sebastian’s got a drawing of a man in a hood. It’s a good drawing."],
  ["t6", "My shoes are still wet from the sea."],
  ["sp4", "There was a chair with nobody in it, and everybody sat next to it."],
  ["kn", "Somebody knocked. I’d forgotten what that sounds like."],
  ["r6", "She’s gone home. The sword’s still here."],
  ["sp3", "They’ve all heard it now. It’s back in my pocket."],
  ["r5", "She’s bandaged. Four weeks, the nurse said."],
  ["r4", "Ciri’s still lying in the forest."],
  ["r3", "We got as far as the crossroad, Ciri and me."],
  ["tins", "I carried Nenek’s tins all over town. I know who eats what now."],
  ["sp2", "It was loud at that table. I stayed till the end."],
  ["t2", "Three sacks. My back remembers all of them."],
  ["w1", "I had coffee with another Sebastian. He sat with his back to the wall."],
  ["r2", "I’ve got a map now. There’s a cow on it."],
  ["sa", "Ciri’s got a place at the satay stall now."],
  ["r1", "One plate, and two of us. It was enough."],
  ["case-ciri", "The three tears are closed. She’s still on my street."],
  ["buku", "The cook’s book adds up again."],
  ["t1", "I’ve eaten. Theresa saw to that."],
  ["pro", "I got up in the middle of her supper. She’ll have noticed."],
];
export const lastThing = (p) =>
  Number(p.vars?.fri) > 0 || p.flags.has(THINKING) || p.flags.has("fin") ? null : LAST.find(([f]) => p.flags.has(f))?.[1];
