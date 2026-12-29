// Wednesday's screen. One message with no hurry in it, and five that have
// nothing else. Nobody stops him from answering the first one. The work is only
// always on top, and it's always a good reason.
import { FRIEND } from "../../prologue.js";
import { H, W } from "../bench.js";
import { bigCat } from "../selasa/lyusha.js";
import { hand } from "../../tangan.js";
import { LINE, SENT, TONE, clamp, composer, ease, face, inside, lerp, monitor, own, says, thread, wide } from "./layar.js";

const toast = (b, x, y, who, text, w = 132) => {
  b.r(x - 1, y - 1, w + 2, 32, LINE).r(x, y, w, 30, "#f4efe2").r(x, y, w, 1, "#ffffff");
  face(b, who, x + 6, y + 10);
  b.text(who, x + 22, y, 13, "#33605a", "left").text(text, x + 22, y + 13, 13, TONE.ink, "left");
};

// A narrow phone shows the sheet from 13 to 207. Nothing that matters is outside.
// ------------------------------------------------------------- the invitation
const HEAD = 18;
export function invite(t) {
  const s = { stage: "desk", c: 0, n: 0, load: 0, up: 0, text: "", cut: 0, slide: 1, seen: "" };
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  const type = () => {
    if (s.stage !== "draft" || s.cut) return;
    s.text = "Yes".slice(0, s.text.length + 1);
    t.on.sound("key");
    if (s.text === "Yes") s.cut = 0.01;
  };
  const it = {
    from: { x: 120, y: 96 },
    bare: false,
    say: "That’s not a work sound.",
    hint: "Open it.",
    peek: s,
    press: null,
    options: () => (s.stage === "desk" && s.c > 1.2 ? [["open", "Open the message"]] : s.stage === "read" ? [["reply", "Write a reply"], ["later", "Later"]] : []),
    pick(id) {
      if (id === "open") open();
      if (id === "reply") {
        go("draft");
        it.say = "Yes. I want to. I only have to look up the train.";
        it.hint = "Tap, or press any letter, to type.";
        it.press = type;
      }
      if (id === "later") {
        go("shut");
        it.say = "After this one. I’ll look up the train first, and write it properly.";
        it.hint = "";
      }
    },
    tick(dt, hand) {
      s.c += dt;
      const edge = hand.down && !hand.was;
      if (s.stage === "desk") {
        s.slide = Math.max(0, s.slide - dt * 2.6);
        if (edge && s.slide < 0.2 && inside(hand, 76, 104, 134, 34)) open();
      } else if (s.stage === "thread") {
        // They write the way they talk: in pieces.
        const due = [0.3, 1.1, 3.6, 5.2, 7][s.n];
        if (s.n < SENT.length && s.c > due) {
          s.n++;
          t.on.sound(s.n === 1 ? "hello" : "line");
          if (s.n === 2) t.on.sound("rows");
          if (s.n === 2) it.say = `${FRIEND}! We used to play until it got light. Then they moved two cities over.`;
          if (s.n === 4) it.say = "They saved me the wobbly chair. They remembered.";
          if (s.n === 5) it.say = "“Stay over.” Like we used to.";
        }
        if (s.n > 1) s.load = Math.min(1, s.load + dt / 1.8);
        if (s.c > 8.2 && !s.seen) (s.seen = "Seen 14:06"), t.on.sound("seen");
        if (s.c > 9) (it.say = "Saturday. I’m free on Saturday. I’m free on all of them."), go("read");
      } else if (s.stage === "draft") {
        s.up = Math.min(1, s.up + dt * 3);
        if (edge) type();
        if (s.cut) {
          const was = s.cut;
          s.cut += dt;
          if (was < 0.5 && s.cut >= 0.5) {
            t.on.sound("nag");
            it.press = null;
            it.say = "That’s the job. One second.";
            it.hint = "";
          }
          if (s.cut > 3) it.over = "reply";
        }
      } else if (s.stage === "shut" && s.c > 1.9) it.over = "later";
    },
    draw(g) {
      const b = own(it, g);
      monitor(b, s.stage === "desk" ? "14:05" : "14:06");
      if (s.stage === "desk") {
        // Rows and rows of somebody else's tyres.
        b.r(12, 16, 150, 120, LINE).r(13, 17, 148, 118, "#f4efe2").r(13, 17, 148, 14, "#33605a").text("Tyre shop, year to date", 18, 18, 13, "#fff6e0", "left");
        ["Tubes", "Tyres 80/90", "Tyres 90/90", "Patches", "Air"].forEach((x, i) => b.r(13, 48 + i * 17, 148, 1, "#d8d0c0").text(x, 18, 33 + i * 17, 13, "#4a3b3a", "left").text(["88", "640", "512", "41", "0"][i], 138, 33 + i * 17, 13, "#4a3b3a"));
        toast(b, 72 + Math.round(ease(s.slide) * 160), 106, FRIEND, "Saturday. My place.");
        return;
      }
      const up = Math.round(ease(s.up) * 34);
      g.save();
      g.beginPath();
      g.rect(5, 4 + HEAD, W - 10, H - 14 - HEAD);
      g.clip();
      thread(b, 15, HEAD + 6 - up, { n: s.n, load: s.load, typing: s.stage === "thread" && s.n > 1 && s.n < 5, seen: s.seen, time: t.time, still: t.reduced });
      g.restore();
      b.r(5, 4, W - 10, HEAD - 2, TONE.bar);
      face(b, FRIEND, 15, 6);
      b.text(FRIEND, 30, 4, 13, "#f3e9cf", "left").text("14:06", W - 28, 5, 13, TONE.dim);
      if (s.stage === "draft") {
        composer(b, 13, H - 28 + Math.round((1 - s.up) * 20), W - 26, s.text, { cursor: t.reduced || t.time % 1 < 0.6, ready: false });
        if (s.cut > 0.5) toast(b, 66, Math.round(lerp(-34, 26, ease(Math.min(1, (s.cut - 0.5) * 4)))), "Tyre shop", "Are you there? URGENT", 138);
      }
    },
  };
  function open() {
    if (s.stage !== "desk") return;
    go("thread");
    t.on.sound("mouse");
    it.hint = "";
    it.say = "";
  }
  return it;
}

// ------------------------------------------------------------------ the inbox
// Five questions. Every answer is on the desk, and takes him seconds.
const DESK = 82;
const MONTHS = [["JUL", "385"], ["SEP", "298"], ["AUG", "512"], ["JUN", "410"]];
const TASKS = [
  { who: "Tyre shop", ask: ["How much was", "August?"], kind: "month", want: ["AUG"], reply: "512.", hint: "The answer’s on the desk. Tap it.", nope: "That’s not August." },
  { who: "Corner shop", ask: ["Which of these hasn’t", "paid me yet?"], kind: "paid", want: [1], reply: "Number 7.", hint: "Tap the one without a stamp.", nope: "That one’s paid. It says so, in red." },
  { who: "Print shop", ask: ["Three boxes, or", "eight? Can’t read it"], kind: "coffee", reply: "3. That’s coffee.", hint: "Rub the stain off.", nope: "" },
  { who: "Tyre shop Jr", ask: ["Dad says July AND", "August. Together!"], kind: "month", want: ["JUL", "AUG"], reply: "897.", hint: "Two of them, this time.", nope: "Not that one. July and August." },
  { who: "Landlord", ask: ["Sign for the water", "bill please. Today!"], kind: "stamp", reply: "Signed.", hint: "Drag the stamp onto the line.", nope: "" },
];
const FAST = ["seconds. I’m quick at this.", "seconds. They’ll think I never leave.", "seconds. Next.", "seconds. He’s nine, and he’s already in sales.", "seconds. Done. That’s everybody."];
const NAG = ["One second. Paying ones first.", "That’s a Y. It’s a start.", "Just “yes” looks rude. I’ll write something.", "It’s in drafts. It won’t get lost."];

// With `rest` there's a gap after the third one, and he may do something else.
export const GAP = 3;
export function inbox(t, at, letters, save, rest) {
  const s = { n: at, c: 0, stage: "in", held: null, sel: [], rub: 0, stamp: { x: 176, y: 132 }, down: 0, fly: 0, took: 0, slow: 0, letters, scroll: 0, nag: 0, wrong: 0, sum: [] };
  let rows = [FRIEND, ...TASKS.slice(0, at).map((x) => x.who)].reverse().map((who, i) => ({ who, y: i }));
  const task = () => TASKS[s.n];
  const arrive = () => {
    if (!task()) return;
    rows = [{ who: task().who, y: -1, fresh: true }, ...rows];
    Object.assign(s, { stage: "ask", c: 0, sel: [], rub: 0, down: 0, wrong: 0, stamp: { x: 176, y: 132 } });
    t.on.sound("mail", s.n);
    it.hint = task().hint;
    if (!s.n) it.say = "New ones go on top. That’s how it works.";
  };
  const answer = () => {
    Object.assign(s, { stage: "sent", fly: 0.01, took: Math.max(1, Math.round(s.c)) });
    s.sum.push(s.took);
    t.on.sound("sent");
    it.hint = "";
    it.say = `${s.took} ${s.took === 1 ? "second" : "seconds"}${FAST[s.n].slice(7)}`;
    save({ n: s.n + 1 });
  };
  const sheets = () => (task()?.kind === "month" ? MONTHS.map((m, i) => ({ id: m[0], x: 14 + i * 49, y: 98 + (i % 2) * 6, w: 44, h: 46 })) : task()?.kind === "paid" ? [0, 1, 2].map((i) => ({ id: i, x: 16 + i * 65, y: 94 + (i % 2) * 6, w: 58, h: 54 })) : []);
  const spare = () => Math.max(0, rows.length - 5);
  const it = {
    from: { x: 110, y: 120 },
    peek: s,
    say: "",
    hint: "",
    leave: "Back in a minute",
    options: () => (s.stage === "lost" && s.c > 5 ? [["scroll", "Scroll down"]] : []),
    pick: () => (s.auto = true),
    tick(dt, hand) {
      s.c += dt;
      s.nag = Math.max(0, s.nag - dt);
      s.wrong = Math.max(0, s.wrong - dt);
      for (const [i, r] of rows.entries()) r.y += (i - r.y) * Math.min(1, dt * 7);
      const edge = hand.down && !hand.was;
      if (s.stage === "in" && s.c > 0.7) return arrive();
      // It has been in the list the whole time. He may tap it whenever he likes.
      if (edge && hand.x < 92 && hand.y > 6 && hand.y < 78 && s.stage !== "found") {
        const row = rows[Math.floor((hand.y - 9 + s.scroll) / 14)];
        if (row?.who === FRIEND && s.stage !== "lost") {
          s.letters = Math.min(3, s.letters + 1);
          save({ text: "Yes".slice(0, s.letters) });
          t.on.sound("key");
          it.say = NAG[Math.min(3, s.letters - 1 + (s.nagged === 3 ? 1 : 0))];
          s.nagged = s.letters;
          s.nag = 1.6;
          if (s.stage === "ask") t.on.sound("nag");
        }
      }
      if (s.stage === "ask") work(dt, hand, edge);
      else if (s.stage === "sent") {
        s.fly = Math.min(1, s.fly + dt * 2.6);
        if ((s.wait = (s.wait || 0) + dt) > 2.4) {
          s.wait = 0;
          s.n++;
          if (rest && s.n === GAP) it.over = "rest";
          else if (task()) arrive();
          else {
            Object.assign(s, { stage: "lost", c: 0 });
            it.leave = "";
            const worst = Math.max(...s.sum);
            it.say = s.sum.length > 1 ? `Everybody’s answered. The slowest one took me ${worst} ${worst === 1 ? "second" : "seconds"}.` : "Everybody’s answered.";
            it.hint = "Somebody’s missing. Pull the list up.";
          }
        }
      } else if (s.stage === "lost") {
        if (hand.down && hand.was && hand.x < 110) s.scroll -= hand.dy;
        if (s.auto) s.scroll += dt * 26;
        const far = spare() * 14;
        s.scroll = clamp(s.scroll, 0, far);
        if (Math.floor(s.scroll / 7) !== s.notch) (s.notch = Math.floor(s.scroll / 7)), t.on.sound("wheel");
        if (s.scroll > far - 3) {
          Object.assign(s, { stage: "found", c: 0, scroll: far });
          t.on.sound("hello");
          it.say = "There. Under the water bill.";
          it.hint = "";
        }
      } else if (s.stage === "found" && s.c > 3.2) it.over = "done";
    },
    draw(g) {
      const b = own(it, g);
      table(b);
      b.r(0, 0, W, DESK - 2, "#17141d").r(2, 1, W - 4, DESK - 7, LINE).r(4, 3, W - 8, DESK - 11, TONE.back).r(4, 3, 88, DESK - 11, TONE.side).r(92, 3, 1, DESK - 11, TONE.rule);
      b.r(W / 2 - 3, DESK - 5, 6, 1, "#8fe0b0");
      g.save();
      g.beginPath();
      g.rect(4, 4, 88, DESK - 13);
      g.clip();
      for (const r of [...rows].reverse()) {
        const y = Math.round(6 + r.y * 14 - s.scroll);
        const him = r.who === FRIEND;
        const open = r === rows[0] && /ask|sent/.test(s.stage);
        b.r(4, y - 1, 88, 14, open ? "#3d4a5e" : him && s.stage === "found" ? "#4a4030" : TONE.side).r(4, y + 12, 88, 1, "#2b2f42");
        face(b, r.who, 15, y);
        b.text(r.who, 28, y - 1, 13, open ? "#fff6e0" : him ? "#f3e9cf" : TONE.dim, "left");
        if (him) {
          const state = s.letters ? `“${"Yes".slice(0, s.letters)}”` : "Seen";
          b.text(state, 89 - wide(state), y - 1, 13, "#e29a4a", "left");
        }
      }
      if (spare() && s.stage !== "found") b.r(4, DESK - 13, 88, 4, "#12101a").r(47, DESK - 12, 5, 1, "#e29a4a").r(48, DESK - 11, 3, 1, "#e29a4a").r(49, DESK - 10, 1, 1, "#e29a4a");
      g.restore();
      chat(b);
      papers(b);
      if (s.stage === "sent" && s.fly < 1) {
        // The answer, on its way up. It's already gone.
        const k = ease(s.fly);
        const w = wide(task().reply) + 9;
        says(b, task().reply, Math.round(lerp(W / 2 - w / 2, W - 14 - w, k)), Math.round(lerp(116, 52, k)), { mine: true });
      }
    },
  };
  function wrong() {
    s.wrong = 0.4;
    t.on.sound("bad");
    it.say = task().nope;
  }
  function work(dt, hand, edge) {
    const { kind, want } = task();
    if (kind === "month" || kind === "paid") {
      if (s.sel.length === want.length) return (s.down += dt) > 0.35 && answer();
      if (!edge || hand.y < DESK) return;
      const p = sheets().find((q) => inside(hand, q.x, q.y, q.w, q.h));
      if (!p || s.sel.includes(p.id)) return;
      if (!want.includes(p.id)) return wrong();
      s.sel.push(p.id);
      t.on.sound("sheet");
    } else if (kind === "coffee") {
      if (hand.down && hand.was && inside(hand, 66, 84, 88, 74)) {
        const go = Math.min(12, Math.hypot(hand.dx, hand.dy));
        s.rub = Math.min(1, s.rub + go / 260);
        if ((s.down += go) > 30) (s.down = 0), t.on.sound("rub");
      }
      if (s.rub >= 1 && !s.held) (s.held = true), (s.down = 0);
      if (s.held && (s.down += dt) > 0.5) (s.held = null), answer();
    } else {
      if (edge && inside(hand, s.stamp.x - 16, s.stamp.y - 24, 34, 40)) (s.held = [s.stamp.x - hand.x, s.stamp.y - hand.y]), t.on.sound("pick");
      if (s.held && hand.down) Object.assign(s.stamp, { x: clamp(hand.x + s.held[0], 14, W - 14), y: clamp(hand.y + s.held[1], DESK + 12, H - 6) });
      if (s.held && !hand.down) {
        s.held = null;
        if (inside(s.stamp, 70, 118, 58, 32)) (s.down = 0.01), t.on.sound("ink");
        else t.on.sound("put");
      }
      if (s.down && (s.down += dt) > 0.7) answer();
    }
  }
  function chat(b) {
    const x = 97;
    if (s.stage === "in") return;
    if (s.stage === "lost" || s.stage === "found") {
      b.text("Thank you!!", x + 55, 20, 13, TONE.dim).text("You’re so FAST!", x + 55, 34, 13, TONE.dim).text("17:02", W - 27, 4, 13, TONE.dim);
      return;
    }
    const { who, ask, reply } = task();
    face(b, who, x, 5);
    b.text(who, x + 14, 4, 13, "#f3e9cf", "left").text(["14:20", "15:02", "15:40", "16:25", "16:58"][s.n], W - 27, 4, 13, TONE.dim);
    const shake = s.nag > 1.1 && !t.reduced ? Math.round(Math.sin(t.time * 50)) : 0;
    ask.forEach((line, i) => (i === 0 || s.c > 0.5 || s.stage === "sent") && says(b, line, x + shake, 19 + i * 16));
    if (s.nag > 0) says(b, "??", x + shake, 51);
    if (s.stage === "sent" && s.fly >= 1) {
      const w = says(b, reply, 0, 52, { mine: true, right: W - 14 });
      b.text(`${s.took} s`, W - 18 - w - wide(`${s.took} s`), 52, 13, "#8fe0b0", "left");
    }
  }
  function papers(b) {
    const now = task();
    if (!now || s.stage === "in" || s.stage === "lost" || s.stage === "found") return pile(b);
    const nudge = s.wrong > 0 && !t.reduced ? Math.round(Math.sin(s.wrong * 60) * 2) : 0;
    const enter = s.stage === "ask" ? Math.round((1 - ease(Math.min(1, s.c * 3))) * 70) : 0;
    b.g.save();
    b.g.translate(nudge, enter);
    if (now.kind === "month")
      for (const [i, q] of sheets().entries()) {
        const on = s.sel.includes(q.id) || (s.stage === "sent" && now.want.includes(q.id));
        const y = q.y - (on ? 4 : 0);
        leaf(b, q.x, y, q.w, q.h, on);
        b.text(MONTHS[i][0], q.x + q.w / 2, y + 5, 14, "#8f765f").r(q.x + 8, y + 21, q.w - 16, 1, "#c9b894").text(MONTHS[i][1], q.x + q.w / 2, y + 24, 18, "#4a3b3a");
      }
    if (now.kind === "paid")
      for (const q of sheets()) {
        const on = s.sel.includes(q.id) || (s.stage === "sent" && now.want.includes(q.id));
        const y = q.y - (on ? 4 : 0);
        leaf(b, q.x, y, q.w, q.h, on);
        b.text(["No. 3", "No. 7", "No. 9"][q.id], q.x + 6, y + 3, 13, "#4a3b3a", "left").r(q.x + 6, y + 20, 34, 1, "#a8937a").r(q.x + 6, y + 25, 40, 1, "#a8937a").r(q.x + 6, y + 30, 26, 1, "#a8937a");
        if (q.id !== 1) b.r(q.x + 14, y + 34, 38, 14, "#a8352a").r(q.x + 15, y + 35, 36, 12, "#eedcc0").tiny("PAID", q.x + 33, y + 38, "#a8352a");
      }
    if (now.kind === "coffee") {
      leaf(b, 70, 86, 80, 68, false);
      b.text("Boxes", 110, 89, 14, "#8f765f").text("3", 110, 104, 40, "#4a3b3a");
      // Where the cup stood. It makes an 8 out of it, if you want one.
      const left = s.stage === "sent" ? 0 : 1 - s.rub;
      for (let i = 0; i < 90; i++) {
        const a = i * 2.399;
        if (i / 90 >= left) break;
        const r = 5 + ((i * 7) % 17);
        b.r(104 + Math.cos(a) * r * 0.9, 128 + Math.sin(a) * r * 0.9, 6, 5, i % 3 ? "#8a5f42" : "#6f4a33");
      }
      if (left > 0.2) for (let i = 0; i < 60; i++) b.r(107 + Math.cos(i / 9.5) * 20, 129 + Math.sin(i / 9.5) * 19, 3, 2, "#5b3a2a");
    }
    if (now.kind === "stamp") {
      leaf(b, 44, 86, 108, 68, false);
      b.text("WATER", 98, 88, 14, "#4a3b3a").r(54, 106, 88, 1, "#a8937a").r(54, 111, 70, 1, "#a8937a");
      if (!s.down && s.stage === "ask") b.r(70, 122, 58, 1, "#a8352a").r(70, 146, 58, 1, "#a8352a").r(70, 122, 1, 25, "#a8352a").r(127, 122, 1, 25, "#a8352a").text("Sign here", 99, 126, 13, "#c9a08c");
      else b.r(76, 126, 46, 17, "#33605a").r(78, 128, 42, 13, "#eedcc0").text("SEBAS", 99, 127, 13, "#33605a");
      // Down, and out of the way of the signature.
      const x = s.stamp.x + ease(clamp((s.stage === "sent" ? 1 : s.down) * 2 - 0.5, 0, 1)) * 62;
      const { y } = s.stamp;
      const lift = s.held ? 6 : 0;
      b.g.globalAlpha = 0.3;
      b.ell(x + 2, y + 4, 14, 4, LINE);
      b.g.globalAlpha = 1;
      b.r(x - 14, y - 7 - lift, 28, 9, LINE).r(x - 13, y - 6 - lift, 26, 6, "#785044").r(x - 13, y - 6 - lift, 26, 1, "#a87556").r(x - 13, y - lift, 26, 2, "#33605a").r(x - 5, y - 18 - lift, 10, 12, LINE).r(x - 4, y - 18 - lift, 8, 12, "#96433a").ell(x, y - 21 - lift, 7, 5, LINE).ell(x, y - 21 - lift, 6, 4, "#bd5a48").r(x - 3, y - 24 - lift, 4, 1, "#e08a6c");
    }
    b.g.restore();
  }
  function pile(b) {
    for (let i = 0; i < 4; i++) leaf(b, 66 + (i % 2) * 5, 104 - i * 3, 84, 44, false);
    b.text("DONE", 112, 107, 16, "#33605a");
  }
  return it;
}
const leaf = (b, x, y, w, h, on) => {
  b.r(x + 2, y + 3, w, h, "#33221e").r(x - 1, y - 1, w + 2, h + 2, on ? "#f0c96a" : LINE).r(x, y, w, h, "#e7dcc0").r(x, y, w, 1, "#fbf4e0").r(x + w - 1, y, 1, h, "#c9b894").r(x, y + h - 2, w, 2, "#d3c39c");
};
let top;
const table = (b) => {
  if (!top) {
    top = [];
    for (let y = DESK - 2; y < H; y += 20) top.push(y);
  }
  b.r(0, DESK - 2, W, H, "#4a3b4c");
  for (const y of top) b.r(0, y, W, 1, "#5f4c60").r(0, y + 19, W, 1, "#3a2d3e").r((y * 7) % 150, y + 7, 40, 1, "#554458").r((y * 13) % 180, y + 13, 24, 1, "#3f3142");
};

// ------------------------------------------------------------------ the reply
// It says it's a draft from the first line on, and nothing in here claims to send
// it. What there is to see is how carefully he does it. The one button that does
// say Send is on his phone, at a quarter past two.
const DRAFTS = ["Yes! I’ll be there!", "Yes, if work’s quiet."];
// How sure he sounds in the end is up to whoever is typing. How much he wants to
// go isn't.
const TONES = { want: "I want to come. Let me check work.", try: "I’ll try. I’ll let you know." };
export const PLAN = TONES.want;
// What he finds wrong with it, and when he says so. Each draft is a bit more
// careful than the last one, and he remembers why.
const DOUBTS = [
  { mark: [5, 18], lines: [[0.9, "“I’ll be there.” I said that last time. Then work came up, and I cancelled."], [4.9, "They wrote, “Aw, and I had everything ready.” They weren’t even angry."]], done: 8.6 },
  { mark: [5, 20], lines: [[0.9, "“If work’s quiet.” Work’s never quiet. They know that."]], done: 4.2 },
];
const KEYS = ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const PITCH = 17;
const keyAt = (ch) => {
  const up = ch.toUpperCase();
  const row = KEYS.findIndex((r) => r.includes(up));
  if (row < 0) return { x: 66, y: 142, w: 86 };
  return { x: 14 + row * 5 + KEYS[row].indexOf(up) * PITCH, y: 44 + row * 24, w: 15 };
};
const ENTER = { x: 181, y: 100, w: 25, h: 38 };
const JUNK = "gggggggjjkgggggg";
export function reply(t, begun, save, train) {
  const s = { stage: "type", i: 0, plan: PLAN, n: begun, text: "Yes".slice(0, begun), c: 0, mark: null, cat: 1, pull: 0, paw: 0, junk: 0, beat: 0, keys: {}, hands: [{ x: 40, y: 104 }, { x: 128, y: 104 }], turn: 0, held: false };
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  const hit = (ch) => {
    const k = keyAt(ch);
    s.keys[ch.toUpperCase()] = 0.14;
    const side = k.x > 92 ? 1 : 0;
    s.turn = side;
    Object.assign(s.hands[side], { tx: k.x + k.w / 2, ty: k.y + 10, tap: 0.16 });
    t.on.sound(ch === " " ? "space" : "key");
  };
  const type = (code) => {
    if (code === "Enter" && s.stage === "last") return it.pick("save");
    if (code === "Enter" && s.stage === "tone") return it.pick("want");
    if (s.stage === "erase") return rub();
    if (s.stage !== "type") return;
    const want = DRAFTS[s.i] || s.plan;
    // Long ones go faster. He knows how the sentence ends.
    for (let i = 0; i < (s.i ? 3 : 1) && s.n < want.length; i++) s.n++;
    s.text = want.slice(0, s.n);
    hit(want[s.n - 1]);
    if (s.n >= want.length) (it.hint = ""), go("read");
  };
  const rub = () => {
    if (s.stage !== "erase" || s.text === s.plan) return;
    s.text = s.text.slice(0, -1);
    t.on.sound("key");
    if (s.text === s.plan) {
      go("last");
      it.say = "Clean. Exactly as it was.";
      it.hint = "";
    }
  };
  const off = (how) => {
    save({ cat: how });
    s.held = false;
    go("off");
    it.hint = "";
    t.on.sound("grump");
    it.say = how === "caught" ? "No no no no no. Paws. PAWS." : "Off. Up we go. You don’t even know them.";
  };
  const it = {
    from: { x: 110, y: 150 },
    bare: true,
    peek: s,
    say: train ? `There’s a train at ${train}. Right. A draft first.` : begun ? "I’d already started it. All right, a draft first." : "Right. Just a draft. I don’t have to send it.",
    hint: "Type. Tap anywhere, or use any letter.",
    leave: "Later",
    left: "later",
    press: type,
    options: () => (s.stage === "tone" ? [["want", "Say that you want to"], ["try", "Say that you’ll try"]] : s.stage === "last" ? [["save", "Save the draft"], ["again", "Read it once more"]] : s.stage === "cat" && s.c > 2.2 ? [["lift", "Pick her up"]] : []),
    pick(id) {
      if (id === "lift" && s.stage === "cat") off("lifted");
      if (TONES[id] && s.stage === "tone") {
        s.plan = TONES[id];
        it.say = "";
        it.hint = "Type.";
        go("type");
      }
      if (!/save|again/.test(id) || s.stage !== "last") return;
      it.leave = "";
      go(id === "save" ? "kept" : "promise");
      it.say = id === "save" ? "There. It keeps. I’ll send it when I know for sure about Saturday." : s.plan === PLAN ? "“I want to come.” ... Well, that part’s true." : "“I’ll try.” ... I know what I mean when I say that. So do they.";
      if (id === "save") t.on.sound("mouse"), save({ text: s.plan });
    },
    tick(dt, hand) {
      s.c += dt;
      s.beat += dt;
      for (const k of Object.keys(s.keys)) if ((s.keys[k] -= dt) <= 0) delete s.keys[k];
      for (const h of s.hands) {
        h.tap = Math.max(0, (h.tap || 0) - dt);
        if (h.tx === undefined) continue;
        h.x += (h.tx - h.x) * Math.min(1, dt * 26);
        h.y += (h.ty - h.y) * Math.min(1, dt * 26);
      }
      const edge = hand.down && !hand.was;
      if (s.stage === "type" && edge) type("tap");
      else if (s.stage === "read" && s.c > 0.8) {
        // Written is one thing. Then he reads it.
        go(s.i === 2 ? "good" : "doubt");
        if (s.i === 2) it.say = "... That’s good. That’s actually good.";
      } else if (s.stage === "kept" && s.c > 3.4) it.over = "draft";
      else if (s.stage === "doubt") doubt(dt);
      else if (s.stage === "good" && s.c > 1.7) {
        go("cat");
        it.say = "";
        t.on.sound("jump");
        t.on.sound("paws");
      } else if (s.stage === "cat") paws(dt, hand, edge);
      else if (s.stage === "off") {
        s.cat = Math.min(1.2, s.cat + dt * 1.6);
        if (s.c > 1.6) {
          go("erase");
          it.say = "“ggggggg.” No. Thank you, but no.";
          it.hint = "Hold to take it back out.";
        }
      } else if (s.stage === "erase" && hand.down && (s.junk -= dt) < 0) (s.junk = 0.085), rub();
      else if (s.stage === "promise") {
        s.mark = s.c > 0.5 ? [0, s.plan.indexOf(".") + 1] : null;
        if (s.c > 2.9 && s.c - dt <= 2.9) it.say = "But what if the tyres run late on Saturday? I’ll keep it till I know for sure.";
        if (s.c > 6.6 && s.c - dt <= 6.6) (s.mark = null), t.on.sound("mouse"), save({ text: s.plan });
        if (s.c > 6.6) s.mark = null;
        if (s.c > 8.8) it.over = "draft";
      }
    },
    draw(g) {
      const b = own(it, g);
      b.r(0, 0, W, 40, "#17141d").r(2, 0, W - 4, 37, TONE.back);
      face(b, FRIEND, 14, 3);
      says(b, SENT[4], 27, 1);
      b.text("Seen 14:06", W - 14 - wide("Seen 14:06"), 1, 13, TONE.dim, "left");
      const saved = s.stage === "kept" || (s.stage === "promise" && s.c > 6.6);
      composer(b, 13, 19, W - 26, s.text, { cursor: !saved && (t.reduced || s.beat % 1 < 0.6), draft: true, mark: s.mark });
      b.r(0, 39, W, H, "#3a2d3e").r(3, 41, W - 6, H - 43, LINE).r(4, 42, W - 8, H - 46, "#8b8794").r(4, 42, W - 8, 1, "#b4b0bc").r(4, H - 7, W - 8, 3, "#5f5a6a");
      KEYS.forEach((row) => [...row].forEach((ch) => cap(b, keyAt(ch).x, keyAt(ch).y, 15, 19, ch, s.keys[ch])));
      cap(b, 66, 140, 86, 14, "", s.keys[" "]);
      const near = s.stage === "cat" ? s.paw : 0;
      cap(b, ENTER.x, ENTER.y, ENTER.w, ENTER.h, "", near >= 1 ? 1 : 0, near > 0.3 && Math.sin(s.beat * 9) > 0 ? "#f0c96a" : "#c9c3cf");
      b.r(ENTER.x + 8, ENTER.y + 18, 12, 2, "#5f5a6a").r(ENTER.x + 18, ENTER.y + 11, 2, 8, "#5f5a6a").r(ENTER.x + 9, ENTER.y + 16, 3, 6, "#5f5a6a");
      if (saved) b.r(66, 80, 88, 22, LINE).r(67, 81, 86, 20, "#f4efe2").text("Draft saved", 110, 83, 15, "#33605a");
      if (s.stage === "cat" || s.stage === "off") cat(b);
      if (!/cat|off/.test(s.stage)) for (const side of [0, 1]) finger(b, side);
    },
  };
  // He reads it again. Something in it is always slightly wrong.
  function doubt(dt) {
    const { mark, lines, done } = DOUBTS[s.i];
    const at = (sec) => s.c > sec && s.c - dt <= sec;
    s.mark = s.c < 0.9 ? [0, Math.round((s.c / 0.9) * s.text.length)] : mark;
    for (const [sec, line] of lines) if (at(sec)) it.say = line;
    if (s.c > done) back();
  }
  function back() {
    s.mark = null;
    if ((s.junk -= 1 / 60) > 0) return;
    s.junk = 0.02;
    s.text = s.text.slice(0, -1);
    if (s.text.length % 3 === 0) t.on.sound("key");
    if (s.text) return;
    s.i++;
    s.n = 0;
    if (DRAFTS[s.i]) {
      go("type");
      it.say = "Again. From the top.";
      it.hint = "Type.";
    } else {
      go("tone");
      it.say = "What do I want to say, then?";
      it.hint = "";
    }
  }
  function paws(dt, hand, edge) {
    s.cat = Math.max(0, s.cat - dt * 1.5);
    if (s.cat > 0) return;
    if (s.c < 1.2 && s.c + dt >= 0.7 && !it.say) {
      it.say = "Lyusha.";
      t.on.sound("chirrup");
      it.hint = "She’s going for Enter. Pull her off, or see what she does.";
    }
    // Wherever she stands, something gets typed.
    if (s.junked === undefined) s.junked = 0;
    if ((s.tick = (s.tick || 0) - dt) < 0 && s.junked < JUNK.length) {
      s.tick = 0.16 + (s.junked % 4 === 3 ? 0.5 : 0);
      s.text = s.plan + JUNK.slice(0, ++s.junked);
      s.keys[JUNK[s.junked - 1].toUpperCase()] = 0.2;
      t.on.sound("key");
    }
    if (edge && inside(hand, 96, 34, 120, 110)) (s.held = true), (s.grab = hand.x - s.pull);
    if (!hand.down) s.held = false;
    const want = s.held ? clamp(hand.x - s.grab, -14, 80) : 0;
    // She's three kilos, and all of them are against it.
    s.pull += clamp(want - s.pull, -dt * 90, dt * 95);
    if (s.pull > 58) return off("lifted");
    if (s.held && s.pull > 8 && s.c > 1) it.say = "She’s still holding on to the G.";
    if (!s.held) s.paw = Math.min(1, s.paw + dt / 6.2);
    else s.paw = Math.max(0, s.paw - dt / 2);
    if (s.paw >= 1) t.on.sound("enter"), off("caught");
  }
  function cat(b) {
    const x = Math.round(42 + s.pull + s.cat * 150);
    b.g.save();
    b.g.translate(x, s.stage === "off" ? -Math.round(Math.sin(Math.min(1, s.cat) * 3) * 10) : 0);
    b.g.globalAlpha = 0.3;
    b.ell(104, 136, 56, 8, LINE);
    b.g.globalAlpha = 1;
    const want = s.paw > 0.35;
    bigCat(b, { mood: clamp(s.pull / 60, 0, 0.8), lid: 0, look: s.held ? [-0.6, -0.4] : want ? [1, 0.8] : [Math.sin(s.beat * 0.9) * 0.6, -0.3], tail: t.reduced ? 0 : (Math.sin(s.beat * 3) + 1) * 0.35, paw: clamp((s.paw - 0.35) / 0.65, 0, 1) * (s.paw >= 1 ? 1 : 0.85), breath: t.reduced ? 0 : Math.round((Math.sin(s.beat * 1.7) + 1) / 2) });
    b.g.restore();
    // His two hands under her arms, for as long as he's trying.
    if (s.held || s.stage === "off")
      for (const side of [-1, 1]) hand(b, "hold", x + 104 + side * 62, 130, { turn: side < 0 ? 30 : -30, bent: side < 0 ? 0 : 0, flip: side > 0 });
  }
  function finger(b, side) {
    const h = s.hands[side];
    const [x, y] = [Math.round(h.x), Math.round(h.y - (h.tap ? 0 : 4))];
    const away = s.stage === "kept" ? Math.round(ease(Math.min(1, s.c * 1.4)) * 60) : s.stage === "promise" && s.c > 1.4 ? Math.round(ease(Math.min(1, (s.c - 1.4) * 1.4)) * 60) : 0;
    // Two fingers do all the work. They come in from their own sides.
    const lean = (side ? -1 : 1) * 14 + (h.x - (side ? 150 : 60)) * 0.08;
    hand(b, "point", x, y + 7 + away, { tip: true, turn: side ? -lean : lean, bent: side ? 6 : 6, flip: Boolean(side), bend: h.tap ? 9 : 0, k: 0.92 });
  }
  return it;
}
function cap(b, x, y, w, h, ch, down, tone = "#c9c3cf") {
  const d = down ? 2 : 0;
  b.r(x - 1, y - 1, w + 2, h + 3, "#4b4654").r(x, y + d, w, h - 1, "#9a95a4").r(x, y + d, w, h - 4, down ? "#f3e9cf" : tone).r(x, y + d, w, 1, "#efeaf2");
  if (ch) b.text(ch, x + w / 2, y + d, 13, "#4b4654");
}
