// What the road and the errands have in common. In both of them Sebas keeps
// his own feet, and somebody else has a plan.
export const on = (t, ...f) => f.every((x) => t.flags.has(x));
export const partOf = (t) => Number(t.vars.fri) || 0;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const near = (t, p, r) => dist(t.me, p) < r;
export const say = (t, p, text, mood) => t.says(p, text, mood);
export const put = (img, p, more) => ({ img, x: p.x, y: p.y, z: p.y, ...more });
export function* press(t, w, x, y, verb, r = 40) {
  let done = false;
  w.act = { x, y, r, verb, run: () => (done = true) };
  yield () => done;
  w.act = null;
}
// How long he's stood still, for things that only happen to people who do.
export const still = (t, sec, ok = () => true) => {
  let n = 0;
  return (dt) => (n = !t.me.moving && ok() ? n + dt : 0) > sec;
};
// A whole conversation in the middle of a play. Returns what he answered.
export function* talks(t, p, text) {
  t.answer = null;
  yield t.offers(p, text);
  yield () => !t.held;
  t.words = null;
  const a = t.answer;
  t.answer = null;
  return a;
}
// Three answers in a panel. Closing it is an answer too.
export function* ask(t, w, more) {
  w.ask = { ...more, picked: null };
  t.on.arrive("way");
  yield 0.3;
  yield () => !t.held;
  return w.ask.picked;
}
