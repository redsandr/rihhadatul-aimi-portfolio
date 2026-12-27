// Sitting down at the table under the boarding house, and whoever is home comes
// and sits on the other side of it.
import { isMet } from "../bonds.js";
import { doors } from "../pace.js";
import { TABLE } from "../dominoes.js";

const BACK = { x: 430, y: 427 };
const FRONT = { x: 430, y: 464 };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ASK = ["Anybody for dominoes?", "I’m shuffling. Somebody stop me, or sit down."];
const COMES = {
  cook: "[happy] Dominoes! Move over! I’ve got until the pot boils!",
  barista: "[calm] One round.",
  guard: "[calm] I’m on duty. ... The table is part of the lane. I can guard the table.",
  student: "[shy] Is anybody ... okay. One. Then I’ll write.",
  nenek: "[smug] Is that a game, nak? Show an old woman.",
};
const BYE = {
  cook: ["[happy] Again tomorrow! There’s always tomorrow, and there’s always a pot!", "[laughing] My pot! MY POT!"],
  barista: ["[calm] Good game. I’ve got cups.", "[calm] Same time. Whenever that is."],
  guard: ["[calm] Back to my post. The table’s secure.", "[shy] That was nice. I mean orderly."],
  student: ["[warm] That was forty minutes. It felt like four. Why isn’t writing like that?", "[shy] Thanks. For the not asking how it’s going."],
  nenek: ["[warm] Off you go. You’ve got your mother’s way of losing.", "[smug] Next time I’ll try, nak."],
};
const next = (list, n) => list[n % list.length];

export function* sitsDown(t) {
  const { me } = t;
  const d = t.vars.domino || {};
  const home = t.people().filter((p) => TABLE[p.id] && isMet(p.id, t.flags) && !p.trek);
  // Whoever is sitting there already, then whoever he hasn't played last.
  const seat = (p) => (far(p, BACK) < 80 ? 0 : 1);
  const p0 = home.sort((a, b) => seat(a) - seat(b) || (a.id === d.last) - (b.id === d.last) || far(a, me) - far(b, me))[0];
  yield t.goes(me, FRONT.x + 16, FRONT.y + 12, 84);
  t.sit(FRONT.x, FRONT.y, "back");
  yield 0.7;
  if (!p0) {
    t.on.sound("put");
    yield t.says(me, next(["Nobody home. I’ll put them back in the box in order, then.", "Seven for me, seven for the chair. The chair’s good at this."], d.n || 0));
    yield 0.6;
    return void t.stand();
  }
  const base = { x: p0.x, y: p0.y };
  const near = seat(p0) === 0;
  const p = t.actor(p0.id, p0.x, p0.y, near ? { sit: p0.sit, face: "down" } : {});
  if (!near) {
    yield t.says(me, next(ASK, d.n || 0));
    yield t.says(p, ...split(COMES[p.id]));
    p.sit = null;
    yield t.goes(p, 468, 450, 70);
    yield t.goes(p, BACK.x + 20, BACK.y + 2, 60);
  } else yield t.says(p, ...split(COMES[p.id]));
  Object.assign(p, { x: BACK.x - (near ? 60 : 0), y: BACK.y, sit: "front", face: "down", step: 0, moving: false });
  if (near) p.x = p0.x;
  yield 0.5;
  t.across = p.id;
  t.tableDone = null;
  t.on.sound("stack");
  t.on.arrive("domino");
  yield 0.3;
  yield () => !t.held;
  const r = t.tableDone;
  if (r) {
    const n = (d.n || 0) + 1;
    t.set("domino", { n, won: (d.won || 0) + (r.won ? 1 : 0), last: p.id });
    // Time spent with somebody is time spent, whatever it was about.
    t.set("visited", { ...t.vars.visited, [p.id]: doors(t.vars) });
    yield t.says(p, ...split(next(BYE[p.id], n - 1)));
  } else yield t.says(p, "It’ll keep. Leave the tiles, somebody always finishes it.", "calm");
  yield 0.3;
  t.stand();
  if (near) return;
  p.sit = null;
  yield t.goes(p, 468, 450, 60);
  t.hand(p.id, p.x, p.y);
}
const split = (line) => {
  const [, mood, text] = line.match(/^\[(\w+)\] (.*)$/s);
  return [text, mood];
};
