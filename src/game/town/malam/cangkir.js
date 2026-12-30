// The eighth night. First everybody: she has brought bread, and he's the one
// who breaks it. Then only the two of them, two cups, and an envelope.
import { open } from "../../malam.js";
import { bench, H, W } from "../bench.js";
import { Brush, sprite } from "../brush.js";
import { stall } from "./kursi.js";
import { his, theirs } from "./lengan.js";

const on = (t, f) => t.flags.has(f);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// --------------------------------------------------------------- the bread
const LEFT = 48;
const RIGHT = 172;
const MID = (LEFT + RIGHT) / 2;
const Y = 100;
const GIVE = 24;
const CRUST = ["#1d1724", "#e8b872", "#cf8f4a", "#a9692f", "#7a4722", "#1d1724"];
const deep = (x) => Math.round(19 * Math.sqrt(Math.max(0, 1 - Math.abs((x - MID) / (RIGHT - MID + 1)) ** 3.4)));
const rough = (x, y) => (Math.imul(x * 31 + y * 17, 2654435761) >>> 28) % 4;
// The part between two places in the loaf. Where it has been torn it's white.
function piece(b, from, to, dx, dy, open = "") {
  for (let x = Math.round(from); x <= to; x++) {
    const h = deep(x);
    if (h < 2) continue;
    const top = Y - h + dy;
    const X = x + Math.round(dx);
    const inside = (open.includes("r") && to - x < 5) || (open.includes("l") && x - from < 5);
    b.r(X, top - 1, 1, h * 2 + 1, CRUST[0]);
    const bands = [0.14, 0.34, 0.7, 1];
    let y = top;
    bands.forEach((k, i) => {
      const end = top + Math.round((h * 2 - 1) * k);
      b.r(X, y, 1, Math.max(0, end - y), CRUST[i + 1]);
      y = end;
    });
    // Three cuts across the top, and her flour in them.
    const cut = (x - LEFT - 18) % 32;
    if (cut >= 0 && cut < 9 && x < RIGHT - 14) b.r(X, top + 3 + cut, 1, 3, "#f0dcae").r(X, top + 6 + cut, 1, 1, "#a9692f");
    if (inside)
      for (let i = 0; i < h * 2 - 2; i++) {
        const edge = Math.min(to - x < 5 ? to - x : 9, open.includes("l") && x - from < 5 ? x - from : 9);
        if (edge > rough(Math.round(from) + 3, i >> 1)) b.r(X, top + i, 1, 1, (i + x) % 5 ? "#f6e9c8" : "#e3cf9f");
        else b.g.clearRect(X, top + i, 1, 1);
      }
  }
}
const FOR = [
  { id: "nenek", side: -1, say: "Nenek first. She won’t ask. She’s only moved her plate a bit." },
  { id: "courier", side: 1, say: "He’s holding out both hands, and looking the other way, to be polite." },
  { id: "sebastian", side: 1, say: "He’d have passed it on. I know that one. I do it as well." },
];
const spot = (side) => ({ x: side < 0 ? 36 : 184, y: 62 });
function breaking(t) {
  const s = { n: 0, stage: "tear", k: 0, time: 0, end: RIGHT, grab: null, pull: 0, cut: 0, x: 0, y: 0 };
  let ground = null;
  const it = { auto: "done", from: { x: 160, y: 104 }, say: FOR[0].say, hint: "Take hold of the end of the bread, and pull it off." };
  const set = (stage) => ((s.stage = stage), (s.k = 0));
  it.tick = (dt, hand) => {
    s.time += dt;
    s.k += dt;
    const left = FOR.length - s.n;
    if (s.stage === "tear") {
      if (!hand.down) {
        s.grab = null;
        s.pull = Math.max(0, s.pull - dt * 60);
        return;
      }
      if (s.grab === null) {
        if (hand.x < LEFT || hand.x > s.end + 8 || Math.abs(hand.y - Y) > 30) return;
        s.grab = hand.x;
        // There's always enough left for whoever comes after.
        s.cut = clamp(hand.x - 6, LEFT + 16 * left, s.end - 13);
      }
      s.pull = Math.max(0, Math.hypot(hand.x - s.grab, (hand.y - Y) * 0.4) * (hand.x < s.grab ? 0.35 : 1));
      if (s.pull < GIVE) return;
      t.on.sound("bite");
      s.size = s.end - s.cut;
      const share = s.size / (s.end - LEFT);
      it.say = s.size < 19 ? "“That’s a crumb, Sebas. She said she was hungry.”" : share > 0.55 ? "“And the others?”" : ["“There. That’s how you do it.”", "“You’re quite good at that.”", "“Look at you.”"][s.n];
      if (s.size < 19 && s.n) it.say = "“That’s a crumb, Sebas. That’s a person.”";
      it.hint = "Put it in the hand.";
      Object.assign(s, { from: s.cut, to: s.end, end: s.cut, pull: 0 });
      set("give");
    } else if (s.stage === "give") {
      s.x = hand.x;
      s.y = hand.y;
      const to = spot(FOR[s.n].side);
      if (Math.hypot(hand.x - to.x, hand.y - to.y) > 26) return;
      t.on.sound("tap");
      set("taken");
      it.hint = "";
    } else if (s.stage === "taken") {
      if (s.k < 1.3) return;
      if (++s.n < FOR.length) {
        it.say = FOR[s.n].say;
        it.hint = "And the next one.";
        s.grab = hand.down ? -1 : null;
        return set("tear");
      }
      it.say = "That’s everybody. There’s an end left over.";
      set("last");
    } else if (s.stage === "last") {
      if (s.k > 2.4 && !s.told) (s.told = true), (it.say = "“That one’s yours. You always forget there’s one of those.”"), t.on.sound("cloth");
      if (s.k > 6) it.over = "done";
    }
  };
  it.draw = (g, hand) => {
    ground ??= stall();
    const b = new Brush(W, H);
    b.g.drawImage(ground.c, 0, 0);
    // Her cloth, under the bread.
    b.r(30, Y - 6, 160, 38, "#1d1724").r(31, Y - 5, 158, 36, "#d8cdb6").r(31, Y - 5, 158, 2, "#efe7d4").r(31, Y + 25, 158, 2, "#b8a98c");
    for (const x of [38, 180]) b.r(x, Y - 5, 2, 36, "#96332f");
    const bread = new Brush(W, H);
    const who = FOR[Math.min(s.n, FOR.length - 1)];
    const to = spot(who.side);
    const push = s.stage === "last" ? clamp((s.k - 2.2) / 1.2, 0, 1) : 0;
    const torn = s.end < RIGHT ? "r" : "";
    if (s.stage === "tear" && s.pull > 0) {
      const k = s.pull / GIVE;
      piece(bread, LEFT, s.cut, 0, 0, "r");
      piece(bread, s.cut + 1, s.end, k * 13, -k * 2, `l${torn}`);
      // It holds on by a few threads until it doesn't.
      for (let i = 0; i < 6; i++) if (i / 6 > k * 0.9 - 0.1) bread.r(s.cut - 2, Y - 12 + i * 4, 4 + k * 13, 1, i % 2 ? "#f6e9c8" : "#e3cf9f");
    } else piece(bread, LEFT, s.end, 0, push * 14, torn);
    b.g.drawImage(bread.c, 0, 0);
    // Whoever is waiting for it.
    if (/give|taken/.test(s.stage)) {
      const inn = s.stage === "give" ? clamp(s.k * 3, 0, 1) : 1 - clamp((s.k - 0.35) * 1.6, 0, 1);
      const x = to.x + who.side * (1 - inn) * 70;
      theirs(b, who.id, "offer", x + who.side * 16, to.y + 8, { turn: -78, k: 0.58, flip: who.side < 0 });
      const part = new Brush(W, H);
      const mid = (s.from + s.to) / 2;
      piece(part, s.from, s.to, 0, 0, s.to < RIGHT ? "lr" : "l");
      const [px, py] = s.stage === "give" ? [s.x, s.y] : [x - who.side * 14, to.y];
      b.g.drawImage(part.c, Math.round(px - mid), Math.round(py - Y));
      if (s.stage === "give") his(b, "hold", s.x + 6, s.y + 40, { turn: 0, k: 0.58 });
    }
    // One hand keeps the loaf where it is, the other does the work.
    if (s.stage === "tear") {
      his(b, "flat", LEFT + 12, Y + 46, { turn: 8, k: 0.58, flip: true });
      const x = s.grab === null || s.grab < 0 ? hand.x : clamp((s.cut + s.end) / 2 + (s.pull / GIVE) * 13, 0, W);
      his(b, s.pull > 0 ? "hold" : "flat", x + 4, (s.pull > 0 ? Y : hand.y) + 40, { turn: 0, k: 0.58 });
    }
    if (push > 0) theirs(b, "theresa", "flat", 92, 50 + push * 18, { turn: 180, k: 0.58 });
    g.drawImage(b.c, 0, 0);
  };
  return it;
}
export function* breaks(t) {
  yield* bench(t, breaking(t));
}

// ---------------------------------------------------------------- two cups
const cup = sprite(9, 9, (b) => b.r(0, 1, 7, 8, "#1d1724").r(1, 2, 5, 6, "#e9e0c8").r(1, 2, 5, 1, "#5f86b8").r(4, 3, 2, 5, "#c9bd9f").r(7, 3, 2, 4, "#1d1724"));
const letter = sprite(15, 8, (b) => b.r(0, 0, 15, 8, "#1d1724").r(1, 1, 13, 6, "#e6d2a6").r(1, 1, 13, 1, "#f3e4c0").line(1, 1, 7, 4, "#b99d6c").line(13, 1, 7, 4, "#b99d6c"));
export const pours = (t) => on(t, "sp5") && !on(t, "cf") && open(8, t.flags) && !Number(t.vars.fri);
export function* two(t) {
  const { me } = t;
  const s = t.scene.state;
  const her = t.actor("theresa", undefined, undefined, { sit: null });
  yield t.goes(me, 486, 292, 80);
  t.sit(468, 275, "right");
  t.look = { x: 520, y: 244 };
  her.load = cup;
  yield t.goes(her, 594, 290, 66);
  Object.assign(her, { x: 572, y: 275, sit: "left", face: "left", moving: false, load: null });
  s.cups = true;
  t.on.sound("cup");
  yield 1.4;
  yield t.says(her, "Mint. It’s too late for anything else.", "warm");
  yield 2.6;
  yield t.says(me, "She hasn’t asked me anything. She’s put two cups down, and she’s watching the wheel.");
  yield 1.2;
  yield t.prompts("Put the envelope on the table");
  s.letter = true;
  t.on.sound("paper");
  yield 2.4;
  const film = t.shows("quiet");
  yield film.done;
  yield 2.6;
  yield t.says(her, "Tell them first. Before the box.", "calm");
  yield 0.8;
  yield t.says(me, "Tell them what?");
  yield t.says(her, "That it ends. It’s their supper as well.", "calm");
  yield 1.8;
  yield t.says(me, "Ciri told me first. When she went. ... I had something to hold on to, afterwards.");
  yield 1.2;
  yield t.says(her, "There you are, then. And have a sleep, before or after. It’ll still be tonight.", "warm");
  yield 1;
  s.letter = false;
  t.on.sound("paper");
  t.on.flag("cf");
  yield 0.8;
  t.look = null;
  t.stand();
  t.hand("theresa", her.x, her.y, { stays: true });
}
export function cangkir({ mill }) {
  const lies = (img, x, key) => mill.items.push({ img: (s) => (s[key] ? img : null), x, y: 252, solid: null, above: 21 });
  lies(cup, 500, "cups");
  lies(cup, 542, "cups");
  lies(letter, 520, "letter");
  mill.props.push({
    id: "two-cups", x: 494, y: 292, reach: 32, first: true, mark: [520, 226], verb: "Sit down at her table",
    gone: (s, t) => !pours(t) || Boolean(t.me.sit),
    act: (s, t) => (t.direct(two), [null, null]),
  });
}
