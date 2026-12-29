// What people here have given him, and what it is good for. Nobody hands out
// points: a man teaches him where his feet go, and from then on he knows. Each
// of these works in the place it makes sense in, and nowhere else.
//   what   said once, when he gets it, and written on the thing in his bag
//   gives  what the rest of the game asks about
const LESSONS = [
  { id: "parry", flag: "r6-parry", from: "Ciri", title: "Just before it lands", what: "I’ve got a little longer to turn a blow aside, and then it goes past me.", gives: { timely: 1 } },
  { id: "feet", flag: "gl-1", from: "Guts", title: "Bend your knees", what: "I don’t get thrown as far, and I’m ready again sooner after a third blow.", gives: { feet: 1 } },
  { id: "wind", flag: "gl-2", from: "Guts", title: "Stay where you are", what: "One more breath for getting out of the way.", gives: { breath: 1 } },
  { id: "brace", flag: "gl-3", from: "Guts", title: "One finger", what: "If I stand still and don’t swing, I can take one blow and stay up. Then I need a moment.", gives: { brace: 1 } },
];
// Things in the bag, by their id over there.
const THINGS = {
  gloves: { what: "Cold air doesn’t slow my hands any more.", gives: { warm: 1 } },
  float: { what: "The fish find me sooner.", gives: { fish: 1.35 } },
  sticker: { what: "I walk a bit quicker. Fikri says it’s the sticker.", gives: { pace: 1.07 } },
  helmet: { what: "The bike minds puddles and snow less.", gives: { grip: 1 } },
  whistle: { what: "One long note, when there are too many of them. They hate it. Once per fight.", gives: { whistle: 1 } },
  pocket: { what: "Food stays warm in it. A bite in a fight does more.", gives: { meal: 1 } },
  pills: { what: "I can see the tall thin ones before they mean it.", gives: { sight: 1 } },
  midnight: { what: "It rings when something is about to jump at my back.", gives: { bell: 1 } },
  coin: { what: "Heads, I get up again. Only down there, among the graves, and only once a night.", gives: { coin: 1 } },
  cigarette: { what: "His lighter’s in the packet. A torch lasts longer.", gives: { torch: 1.35 } },
};
export const goodFor = (id) => THINGS[id]?.what;
export const lessons = (flags) => LESSONS.filter((l) => flags.has(l.flag));
export const learned = (flag) => LESSONS.find((l) => l.flag === flag);

// Everything he can count on right now, in one place: { feet: 1, breath: 1 }.
let last = {};
export function kitOf(flags, carried) {
  if (last.flags === flags) return last.kit;
  const kit = {};
  for (const { gives } of [...lessons(flags), ...carried(flags).flatMap((t) => THINGS[t.id] || [])])
    for (const [id, n] of Object.entries(gives)) kit[id] = (id in kit ? Math.max(kit[id], n) : n);
  last = { flags, kit };
  return kit;
}
