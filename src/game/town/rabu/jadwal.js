// Ten minutes to himself, half-way through the afternoon. He looks up a train.
// Nothing gets bought. It only has to be possible.
import { H, W } from "../bench.js";
import { LINE, TONE, inside, monitor, own } from "./layar.js";

const TRAINS = [
  ["05:10", "08:25", "Ten past five. In the morning. On a Saturday. No."],
  ["08:40", "11:55", "That one. I’d be there for lunch."],
  ["13:05", "16:20", "That works, too. I’d miss lunch."],
  ["17:30", "20:45", "They’d be doing the dishes by then."],
];
const [X, Y, GAP] = [22, 50, 19];

export function trains(t, keep) {
  const s = { on: null, c: 0, seen: 0 };
  const choose = (i) => {
    if (s.on === i) return;
    Object.assign(s, { on: i, c: 0, seen: s.seen + 1 });
    t.on.sound("mouse");
    it.say = TRAINS[i][2];
    it.hint = "";
    keep({ train: TRAINS[i][0] });
  };
  const it = {
    from: { x: 110, y: 130 },
    bare: false,
    peek: s,
    say: "Nobody’s writing. Ten minutes. There’s a train on Saturdays, isn’t there?",
    hint: "Tap a train.",
    options: () => (s.on === null ? [] : [["back", "Back to work"]]),
    pick: () => (it.over = "seen"),
    tick(dt, hand) {
      s.c += dt;
      if (hand.down && !hand.was) TRAINS.forEach((_, i) => inside(hand, X, Y + i * GAP, W - X * 2, GAP) && choose(i));
      // It gets a little more real, if nobody hurries him.
      if (s.on !== null && s.c > 3.4 && s.c - dt <= 3.4) it.say = "So I could. I really could.";
    },
    draw(g) {
      const b = own(it, g);
      monitor(b, "16:10");
      b.r(X - 4, 18, W - X * 2 + 8, H - 32, LINE).r(X - 3, 19, W - X * 2 + 6, H - 34, "#f4efe2").r(X - 3, 19, W - X * 2 + 6, 14, "#33605a");
      b.text("Trains, Saturday", X + 2, 19, 13, "#fff6e0", "left").text("leaves", X + 40, 34, 13, "#8f765f").text("arrives", X + 98, 34, 13, "#8f765f");
      TRAINS.forEach(([from, to], i) => {
        const y = Y + i * GAP;
        if (s.on === i) b.r(X - 3, y - 1, W - X * 2 + 6, GAP, "#f0c96a");
        b.r(X - 3, y - 2, W - X * 2 + 6, 1, "#d8d0c0");
        // A small train, going the right way.
        b.r(X + 2, y + 4, 14, 7, LINE).r(X + 3, y + 5, 12, 4, "#5f8f9a").r(X + 4, y + 6, 3, 2, "#fff6e0").r(X + 9, y + 6, 3, 2, "#fff6e0").r(X + 4, y + 11, 3, 1, LINE).r(X + 11, y + 11, 3, 1, LINE);
        b.text(from, X + 40, y + 1, 13, "#3a2b33").text(to, X + 98, y + 1, 13, "#3a2b33").r(X + 62, y + 8, 14, 1, "#a8937a").r(X + 73, y + 6, 1, 5, "#a8937a");
        b.text("3h15", W - X - 16, y + 1, 13, TONE.dim);
      });
    },
  };
  return it;
}
