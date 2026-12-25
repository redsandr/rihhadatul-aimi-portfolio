// The moment something gets to him. It used to be a cut to black, as if he'd
// tripped over the end of the film. Now there's a second in which he knows.
const near = (o, me, k) => ({ x: o.x + (me.x - o.x) * k, y: o.y + (me.y - o.y) * k });

const COUNTS = [
  ["One.", "That’s my voice. Why has it got my VOICE?"],
  ["Two.", "It’s counting me. It’s only counting me."],
  ["Three.", "Go on, then. What comes after three?"],
];
// The figure at the end of the hall. It never grabs anybody.
export function* found(t, s, then) {
  const { me } = t;
  const [n, mine] = COUNTS[(s.caught - 1) % COUNTS.length];
  const quick = s.caught > 3;
  t.look = near({ x: s.wx, y: s.wy }, me, 0.6);
  me.face = s.wx < me.x ? "right" : "left";
  t.on.sound("low");
  // It is behind him. He can tell, and he doesn't turn round yet.
  yield quick ? 0.4 : 1.1;
  if (!quick) yield t.says(me, "... It’s right behind me.", "scared");
  t.on.sound("heart", 1);
  me.face = s.wx < me.x ? "left" : "right";
  yield 0.5;
  const it = { x: s.wx, y: s.wy };
  yield t.says(it, n);
  t.on.sound("static");
  if (!quick) yield t.says(me, mine, "worried");
  yield 0.3;
  t.look = null;
  then();
  yield 0.7;
}
// The one with the lantern. He has done this before, and he's tired of it.
const TOLL = [
  ["Pockets.", "It’s mostly receipts. You’re welcome to the receipts."],
  ["You again.", "I could say the same."],
  ["...", "He didn’t even ask this time. I just held them out."],
];
export function* seized(t, w, times, then) {
  const { me } = t;
  const [his, mine] = TOLL[Math.min(times, TOLL.length) - 1];
  me.face = w.x < me.x ? "left" : "right";
  t.look = near(w, me, 0.5);
  t.on.sound("clang");
  t.quake(3);
  yield 0.7;
  yield t.says(w, his);
  yield t.says(me, mine, times === 1 ? "scared" : "tired");
  t.on.sound("land");
  t.quake(5);
  yield 0.4;
  t.look = null;
  then();
  yield 0.7;
}
