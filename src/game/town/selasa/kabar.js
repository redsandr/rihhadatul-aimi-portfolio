// Tuesday's messages. The first one says whose envelope that is and what is
// wrong with it, the second is an answer that means he is finished, and the
// third could have waited until the morning. He opens it anyway.
import { W } from "../bench.js";
import { LINE, TONE, clamp, dots, face, inside, monitor, own, says } from "../rabu/layar.js";
import { SHOP, booked, money, total, twice } from "./kertas.js";

export const CLIENT = "Corner shop";
const PRINT = "Print shop";
const head = (b, who, clock) => {
  monitor(b);
  b.r(5, 4, W - 10, 17, TONE.bar);
  face(b, who, 23, 7);
  b.text(who, 38, 5, 13, "#f3e9cf", "left").text(clock, W - 38, 5, 13, TONE.dim);
};
// What has been said so far, one under the other. His own are on the right.
const talk = (b, list, n, time, still) => {
  list.slice(0, n).forEach(([mine, text], i) => says(b, text, 23, 28 + i * 18, mine ? { mine: true, right: W - 23 } : {}));
  if (n < list.length && !list[n][0]) dots(b, 23, 28 + n * 18, time, still);
};

// ------------------------------------------------------- somebody is waiting
const ASKED = [[0, "The envelope’s with you now?"], [0, `My book says ${money(booked)}.`], [0, "I never spent that much!"], [0, "Can you find what’s wrong?"], [1, "I’ll look tonight."]];
export function asks(t) {
  const s = { n: 0, c: 0, gone: 0 };
  const it = {
    bare: false,
    say: "The corner shop. That’s their envelope on my desk.",
    hint: "",
    options: () => (s.n === 4 && s.c > 0.8 ? [["yes", "“I’ll look tonight.”"]] : []),
    pick() {
      Object.assign(s, { n: 5, c: 0 });
      t.on.sound("sent");
      it.say = "The receipts are in there. One of the two is wrong, the paper or the book.";
    },
    tick(dt) {
      s.c += dt;
      if (s.n < 4 && s.c > [0.7, 1.5, 1.7, 1.5][s.n]) (s.n += 1), (s.c = 0), t.on.sound("line");
      if (s.n === 5 && s.c > 2.6) it.over = "read";
    },
    draw(g) {
      const b = own(it, g);
      head(b, CLIENT, "18:41");
      talk(b, ASKED, s.n, t.time, t.reduced);
    },
  };
  return it;
}

// ------------------------------------------------------------------- finished
const DONE = [[1, `${money(total)}. No. ${twice.no} was in twice.`], [0, "TWICE."], [0, "I’ve been looking since Sunday!"], [0, "Got it. All good now. Thank you."]];
export function report(t) {
  const s = { stage: "page", n: 0, c: 0 };
  const it = {
    bare: false,
    say: "Their book, with the one line taken out. The receipts stay as they are.",
    hint: "",
    options: () => (s.stage === "page" && s.c > 0.9 ? [["send", "Send it"]] : s.stage === "talk" && s.n === 4 && s.c > 1 ? [["shut", "Close it"]] : []),
    pick(id) {
      if (id === "shut") return void (it.over = "sent");
      Object.assign(s, { stage: "talk", n: 1, c: 0 });
      t.on.sound("sent");
      it.say = "";
    },
    tick(dt) {
      s.c += dt;
      if (s.stage !== "talk" || s.n >= 4 || s.c < [0, 2.4, 1.3, 1.9][s.n]) return;
      Object.assign(s, { n: s.n + 1, c: 0 });
      t.on.sound("line");
      if (s.n === 4) it.say = "“All good.” I like it when they write that.";
    },
    draw(g) {
      const b = own(it, g);
      if (s.stage === "talk") {
        head(b, CLIENT, "19:24");
        return void talk(b, DONE, s.n, t.time, t.reduced);
      }
      monitor(b, "19:22");
      b.r(23, 21, 174, 106, LINE).r(24, 22, 172, 104, "#f4efe2").r(24, 22, 172, 15, "#33605a").text(`${SHOP}, stock`, 30, 23, 13, "#fff6e0", "left");
      [["In the book", booked], [`No. ${twice.no}, again`, -twice.price]].forEach(([a, n], i) => b.text(a, 32, 44 + i * 20, 13, i ? "#a8352a" : "#4a3b3a", "left").text(n < 0 ? `- ${money(-n)}` : money(n), 164, 44 + i * 20, 13, i ? "#a8352a" : "#4a3b3a").r(30, 59 + i * 20, 160, 1, "#d8d0c0"));
      b.text("Paid out", 32, 92, 16, "#33605a", "left").text(money(total), 162, 92, 16, "#33605a");
    },
  };
  return it;
}

// -------------------------------------------------------------- only a look
const EXTRA = [[0, "For tomorrow. No rush at all!"], [0, "Do our bills match the list?"]];
// Name, on the list, on the bill. One of a page is not like its neighbour,
// except on the last one.
const PAGES = [
  { from: "19:52", rows: [["Flyers", 40, 40], ["Cards", 75, 75], ["Banners", 120, 210], ["Stickers", 35, 35], ["Stamps", 60, 60]], found: "210. Somebody typed it the wrong way round. ... There’s a second page." },
  { from: "20:31", rows: [["Paper A4", 48, 48], ["Paper A3", 86, 68], ["Ink, black", 95, 95], ["Ink, blue", 59, 59], ["Glue", 12, 12]], found: "86 and 68. The same thing again. ... And there’s a third." },
  { from: "21:09", rows: [["Frames", 90, 90], ["Tape", 15, 15], ["Boxes", 66, 66], ["Labels", 28, 28], ["String", 9, 9]], found: "They all match. This could’ve waited until tomorrow. They said so." },
];
const minutes = (text) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3));
const clockOf = (n) => `${Math.floor(n / 60)}:${String(Math.round(n) % 60).padStart(2, "0")}`;
const LATE = "21:24";
export function tomorrow(t) {
  const s = { stage: "talk", n: 1, c: 0, page: 0, hit: -1, roll: null, tries: 0 };
  const page = () => PAGES[s.page];
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  // While he's at it, the clock isn't waiting.
  const roll = (from, to, then) => Object.assign(s, { stage: "roll", c: 0, roll: [minutes(from), minutes(to), then] });
  const found = (i) => {
    s.hit = i;
    go("found");
    t.on.sound("good");
    it.say = page().found;
    it.hint = "";
  };
  const it = {
    bare: false,
    say: "For tomorrow, then.",
    hint: "",
    options() {
      if (s.stage === "talk") return s.n > 1 && s.c > 1 ? [["look", "Only a quick look"]] : [];
      if (s.stage === "sheet") return s.page === 2 && s.c > 1.6 ? [["none", "They all match"]] : [];
      if (s.stage !== "found" || s.c < 0.9) return [];
      return [[["more", "The second page"]], [["more", "The third page"], ["shut", "The third one can wait"]], [["shut", "Close it"]]][s.page];
    },
    pick(id) {
      t.on.sound("mouse");
      if (id === "look") {
        it.say = "Only a look. Then tomorrow’s lighter.";
        roll("19:49", PAGES[0].from, () => (go("sheet"), (it.hint = "One bill isn’t what the list says. Tap that line.")));
      } else if (id === "none") found(-1);
      else if (id === "more") {
        it.say = s.page ? "Just the last one. Then it’s done." : "While I’m sitting here.";
        s.hit = -1;
        const to = PAGES[s.page + 1].from;
        roll(page().from, to, () => ((s.page += 1), (s.tries = 0), go("sheet"), (it.hint = s.page === 2 ? "Look for the one that’s different." : "Which line this time?")));
      } else {
        it.say = s.page === 2 ? "" : "It can. After I’ve written these two up for them.";
        roll(page().from, LATE, () => (it.over = "late"));
      }
    },
    tick(dt, hand) {
      s.c += dt;
      if (s.stage === "talk" && s.n < 2 && s.c > 1.5) Object.assign(s, { n: 2, c: 0 }), t.on.sound("line");
      if (s.stage === "roll") {
        if (s.c > 2.3) s.roll[2]();
        return;
      }
      if (s.stage !== "sheet" || !hand.down || hand.was || s.c < 0.3) return;
      const i = page().rows.findIndex((_, k) => inside(hand, 22, 42 + k * 17, 176, 17));
      if (i < 0) return;
      const [, a, z] = page().rows[i];
      if (a !== z) return found(i);
      t.on.sound("tap");
      s.tries += 1;
      it.say = s.page === 2 && s.tries > 1 ? "The same. ... They’re all the same, aren’t they." : "Those two are the same.";
    },
    draw(g, hand) {
      const b = own(it, g);
      const rolling = s.stage === "roll";
      const at = rolling ? clockOf(s.roll[0] + (s.roll[1] - s.roll[0]) * clamp((s.c - 0.3) / 1.6, 0, 1)) : null;
      if (s.stage === "talk") {
        head(b, PRINT, "19:49");
        return void talk(b, EXTRA, s.n, t.time, t.reduced);
      }
      monitor(b, at || page().from);
      b.r(19, 21, 182, 112, LINE).r(20, 22, 180, 110, "#f4efe2").r(20, 22, 180, 15, "#6a4f86").text(`${PRINT}, ${s.page + 1} of 3`, 26, 23, 13, "#fff6e0", "left").text("list", 134, 23, 13, "#d8c9e6").text("bill", 176, 23, 13, "#d8c9e6");
      if (rolling) {
        // The same chair, later.
        for (let i = 0; i < 5; i++) b.r(26, 48 + i * 17, 60 + ((i * 37) % 30), 3, "#d8d0c0").r(124, 48 + i * 17, 20, 3, "#d8d0c0").r(166, 48 + i * 17, 20, 3, "#d8d0c0");
        return void b.r(82, 64, 56, 24, LINE).r(83, 65, 54, 22, "#33384e").text(at, 110, 65, 20, "#f3e9cf");
      }
      page().rows.forEach(([name, a, z], i) => {
        const y = 42 + i * 17;
        if (i === s.hit) b.r(21, y, 178, 16, "#f0c96a");
        else if (s.stage === "sheet" && hand && inside(hand, 22, y, 176, 17)) b.r(21, y, 178, 16, "#e4dcc8");
        b.r(21, y + 16, 178, 1, "#d8d0c0").text(name, 27, y + 1, 13, "#4a3b3a", "left").text(String(a), 134, y + 1, 13, "#4a3b3a").text(String(z), 176, y + 1, 13, i === s.hit ? "#a8352a" : "#4a3b3a");
      });
    },
  };
  return it;
}
