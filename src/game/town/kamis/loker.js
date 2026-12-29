// The advert he has kept for weeks. It asks for paper, by post, which is the
// only reason there's an envelope in this story at all. What the firm is called
// and what the desk is for, he doesn't say.
import { H, W } from "../bench.js";
import { LINE, TONE, inside, monitor, own } from "../rabu/layar.js";

const LINES = [
  { id: "room", text: "Six of us, in one room.", more: "One desk is free.", say: "Six people, in one room. ... I’d have somebody to say good morning to." },
  { id: "post", text: "By post only, please:", more: "your CV, and a letter.", say: "By post. I had to go out and buy an envelope." },
  { id: "to", text: "Box 36", more: "Central Post Office", say: "Box 36. The mailbox is just down the street." },
];
const [X, Y, GAP] = [24, 40, 34];

export function advert(t) {
  const s = { on: null, c: 0, seen: [] };
  const it = {
    from: { x: 110, y: 146 },
    bare: false,
    peek: s,
    say: "I saved this three weeks ago. The letter’s been ready for days.",
    hint: "Tap a line to read it again.",
    options: () => (s.seen.length > 1 || s.c > 9 ? [["ok", "Write the address down"]] : []),
    pick: () => (it.over = "done"),
    tick(dt, hand) {
      s.c += dt;
      if (!hand.down || hand.was) return;
      LINES.forEach((l, i) => {
        if (!inside(hand, X - 4, Y + i * GAP - 2, W - X * 2 + 8, GAP - 2) || s.on === i) return;
        s.on = i;
        if (!s.seen.includes(l.id)) s.seen.push(l.id);
        t.on.sound("mouse");
        it.say = l.say;
        it.hint = "";
      });
    },
    draw(g) {
      const b = own(it, g);
      monitor(b, "00:34");
      b.r(X - 8, 18, W - X * 2 + 16, H - 32, LINE).r(X - 7, 19, W - X * 2 + 14, H - 34, "#f4efe2").r(X - 7, 19, W - X * 2 + 14, 14, "#8a6aa8");
      b.text("Saved: a job", X - 3, 19, 13, "#fff6e0", "left");
      // The little ribbon that says he has kept it.
      b.r(W - X - 8, 19, 9, 12, "#f0c96a").r(W - X - 8, 29, 2, 3, "#f0c96a").r(W - X - 1, 29, 2, 3, "#f0c96a");
      LINES.forEach((l, i) => {
        const y = Y + i * GAP;
        if (s.on === i) b.r(X - 6, y - 2, W - X * 2 + 12, GAP - 3, "#f0dfb0");
        if (i) b.r(X - 3, y - 4, W - X * 2 + 6, 1, "#d8d0c0");
        b.r(X - 2, y + 5, 5, 5, s.seen.includes(l.id) ? "#8a6aa8" : "#c9b894");
        b.text(l.text, X + 8, y, 13, TONE.ink, "left").text(l.more, X + 8, y + 13, 13, "#8f765f", "left");
      });
    },
  };
  return it;
}
