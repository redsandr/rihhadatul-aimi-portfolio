// The same evening, twice more, and nobody says so. A calendar that forgets
// what he told it, and an invitation that never gets any closer.
import { hand as fingers } from "../../tangan.js";
import { claims } from "../../content.js";
import { FRIEND } from "../../prologue.js";
import { canvas } from "../brush.js";
import { H, W } from "../bench.js";
import { LINE, PH, PW, TONE, clamp, ease, face, inside, own, photo, says } from "../rabu/layar.js";

const RED = "#a8352a";
const LOOK = { skin: "night", cloth: "night", bare: true };

// ------------------------------------------------------------ the wall calendar
// The one between the curtain and the bathroom: red on top, cream underneath,
// and one square that is always today.
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const DATES = [28, 29, 30, 31, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const TODAY = 17;
const [CX, CY, CW, CH] = [26, 62, 24, 25];
const cell = (i) => [CX + (i % 7) * CW, CY + Math.floor(i / 7) * CH];

export function calendar(t, { again = false } = {}) {
  const s = { stage: "look", c: 0, tip: { x: 150, y: 146 }, line: [], done: false };
  const [tx, ty] = cell(TODAY);
  const it = {
    from: { x: 150, y: 146 },
    bare: true,
    peek: s,
    say: again ? "" : "Today was Thursday. That much I know.",
    hint: again ? "" : "Hold, and cross today off.",
    options: () => (s.stage === "done" && s.c > 1.4 ? [["ok", again ? "Leave it" : "Good night"]] : []),
    pick: () => (it.over = "done"),
    tick(dt, hand) {
      s.c += dt;
      const edge = hand.down && !hand.was;
      const k = Math.min(1, dt * 22);
      s.tip.x += (hand.x - s.tip.x) * k;
      s.tip.y += (hand.y - s.tip.y) * k;
      if (again) {
        // The square is as clean as it was the first time.
        if (s.stage === "look" && s.c > 1.8) (s.stage = "asks"), (s.c = 0), (it.say = "I crossed that off.");
        else if (s.stage === "asks" && s.c > 3) (s.stage = "done"), (s.c = 0), (it.say = "I stood here, and I crossed it off.");
        return;
      }
      if (s.stage !== "look") return;
      // The line starts where the finger does, not where the pencil was lying.
      if (edge) (s.line = []), Object.assign(s.tip, { x: hand.x, y: hand.y });
      if (hand.down) {
        const { x, y } = s.tip;
        const last = s.line.at(-1);
        if (!last || Math.hypot(last[0] - x, last[1] - y) > 1) {
          s.line.push([x, y]);
          if (s.line.length % 9 === 2) t.on.sound("line");
        }
      } else if (s.line.length) {
        const [a, z] = [s.line[0], s.line.at(-1)];
        const through = s.line.filter(([x, y]) => inside({ x, y }, tx - 1, ty - 1, CW + 2, CH + 2)).length;
        const long = Math.hypot(a[0] - z[0], a[1] - z[1]);
        if (long > 10 && through > 4) {
          Object.assign(s, { stage: "done", c: 0, done: true });
          t.on.sound("stamp");
          it.hint = "";
          it.say = "So tomorrow’s Friday. It has to be.";
        } else {
          s.line = [];
          it.hint = "The orange one. Right through it.";
        }
      }
    },
    draw(g) {
      const b = own(it, g);
      b.r(0, 0, W, H, "#8c7a63");
      for (const [x, y, w] of [[4, 20, 13], [201, 34, 15], [6, 92, 9], [203, 118, 12], [0, 140, 14]]) b.r(x, y, w, 4, "#736956");
      // The nail, and what it holds.
      b.r(106, 0, 8, 9, LINE).r(107, 0, 6, 8, "#d3c39c");
      b.r(17, 7, 186, H, LINE).r(18, 8, 184, H, "#e8cb90").r(18, 8, 184, 32, "#a34c3a").r(18, 8, 184, 2, "#c4654c").r(18, 38, 184, 2, "#7c3329");
      b.r(18, 40, 184, 1, "#f6e2b4");
      DAYS.forEach((d, i) => b.text(d, CX + i * CW + CW / 2, 44, 13, i > 4 ? "#a34c3a" : "#5b4636"));
      DATES.forEach((n, i) => {
        const [x, y] = cell(i);
        if (i === TODAY) b.r(x + 1, y + 1, CW - 2, CH - 2, "#dd8a4e").r(x + 1, y + 1, CW - 2, 1, "#f0b27c");
        b.text(String(n), x + CW / 2, y + 5, 13, i < 4 ? "#b89a68" : "#2a2a30");
        // Everything up to yesterday, crossed off in one go of the wrist each.
        if (i > 3 && i < TODAY) stroke(b, x + 5 + (i % 3), y + CH - 6 - (i % 2), x + CW - 5, y + 5 + ((i * 3) % 4));
      });
      if (s.done) stroke(b, ...ends(s.line));
      else for (let i = 1; i < s.line.length; i++) stroke(b, ...s.line[i - 1], ...s.line[i]);
      if (again) return;
      const [x, y] = [Math.round(s.tip.x), Math.round(s.tip.y)];
      if (!s.done) b.line(x, y, x + 24, y + 30, LINE, 6).line(x + 4, y + 5, x + 24, y + 30, "#c0453a", 4).line(x + 4, y + 4, x + 22, y + 27, "#e07a60", 1).line(x + 2, y + 3, x + 4, y + 6, "#f2d9b0", 3).r(x, y, 2, 2, RED);
    },
  };
  return it;
}
const ends = (l) => [...l[0], ...l.at(-1)];
const stroke = (b, x, y, x2, y2) => b.line(x, y, x2, y2, RED, 2);

// ----------------------------------------------------------- under all that paper
// Another evening's worth of CVs lies on the phone. The phone has been waiting
// underneath, and what it says about Saturday hasn't changed.
const [FW, FH, FX, FY] = [116, 148, 90, 6];

export function pile(t) {
  const s = { stage: "lift", c: 0, x: 0, held: null, turn: 0, back: 0 };
  const go = (stage) => Object.assign(s, { stage, c: 0, held: null });
  const it = {
    from: { x: 120, y: 110 },
    peek: s,
    say: "",
    hint: "Drag the papers aside.",
    options: () => (s.stage === "read" && s.c > 4.6 ? [["ok", "Put them back"]] : []),
    pick() {
      if (s.stage === "read") go("shut"), (it.say = ""), t.on.sound("slip");
    },
    tick(dt, hand) {
      s.c += dt;
      const edge = hand.down && !hand.was;
      if (!hand.down) s.held = null;
      if (s.stage === "lift") {
        if (edge && inside(hand, 0, 0, 206 + s.x, H)) (s.held = hand.x - s.x), t.on.sound("sheet");
        // It's a good deal heavier than it was.
        const want = s.held !== null ? clamp(hand.x - s.held, -130, 0) * 1.5 : s.x < -90 ? -196 : 0;
        s.x += clamp(want - s.x, -dt * 210, dt * 210);
        if (s.x < -186) (s.x = -196), go("turn"), t.on.sound("stack"), (it.hint = "Turn it over.");
      } else if (s.stage === "turn") {
        if (edge && inside(hand, FX - 6, FY, FW + 12, FH)) (s.flip = true), (it.hint = ""), t.on.sound("slip");
        if (s.flip) s.turn = Math.min(1, s.turn + dt * 1.5);
        if (s.turn >= 1) go("read");
      } else if (s.stage === "read") {
        if (s.c > 1.6 && !s.one) (s.one = true), (it.say = "In two days.");
        if (s.c > 4.4 && !s.two) (s.two = true), (it.say = "... It was in two days yesterday.");
      } else if (s.stage === "shut") {
        s.turn = Math.max(0, s.turn - dt * 1.5);
        if (s.turn <= 0) {
          if (!s.back) t.on.sound("put");
          s.back = 1;
          s.x = Math.min(0, s.x + dt * 170);
          if (s.x >= 0) (s.end = (s.end || 0) + dt) > 0.7 && (it.over = "done"), s.end - dt <= 0 && t.on.sound("stack");
        }
      }
    },
    draw(g) {
      const b = own(it, g);
      b.r(0, 0, W, H, "#5f3f34");
      for (let y = 14; y < H; y += 31) b.r(0, y, W, 1, "#4d322b").r(0, y + 1, W, 1, "#6f4c3f");
      // The phone.
      const k = Math.cos(ease(s.turn) * Math.PI);
      const w = Math.max(3, Math.round(Math.abs(k) * FW));
      const x = Math.round(FX + FW / 2 - w / 2);
      g.globalAlpha = 0.32;
      b.r(x + 3, FY + 5, w, FH, "#1d1724");
      if (k < 0) for (const [r, a] of [[96, 0.05], [80, 0.07]]) (g.globalAlpha = a), b.ell(FX + FW / 2, 80, r, r, "#8fb0d8");
      g.globalAlpha = 1;
      b.r(x - 2, FY - 2, w + 4, FH + 4, LINE).r(x - 1, FY - 1, w + 2, FH + 2, "#3a3546").r(x - 1, FY - 1, w + 2, 1, "#5f5a6a");
      if (k > 0) {
        const u = w / FW;
        b.r(x, FY, w, FH, "#1d1a26").r(x, FY, w, 1, "#3a3546").r(x + 10 * u, FY + 8, 20 * u, 24, "#120f19").r(x + 14 * u, FY + 12, 8 * u, 7, "#2b3a52").r(x + 14 * u, FY + 21, 8 * u, 7, "#2b3a52");
      } else g.drawImage(screen(), 0, 0, FW, FH, x, FY, w, FH);
      if (s.stage === "turn" && s.flip) fingers(b, "tips", x + w + 5, 92, LOOK);
      papers(b, Math.round(s.x));
    },
  };
  // How many there are is something you see at the edges.
  function papers(b, dx) {
    for (let i = 6; i >= 0; i--) {
      const [x, y] = [6 + dx + ((i * 5) % 4) + i, 5 + ((i * 3) % 4) + i * 2];
      b.r(x - 1, y - 1, 198, H, LINE).r(x, y, 196, H, i ? ["#e0d0ab", "#d3c39c", "#e9dcc0"][i % 3] : "#f1e7cf");
    }
    const x = 6 + dx;
    b.r(x, 5, 196, 1, "#fffaf0").text("CV", x + 98, 8, 20, "#4a3b3a").r(x + 16, 27, 164, 1, "#c9b894");
    claims.forEach((c, i) => {
      const y = 32 + i * 17;
      b.r(x + 14, y + 5, 6, 6, LINE).r(x + 15, y + 6, 4, 4, RED).text(c.claim, x + 28, y, 14, "#4a3b3a", "left");
    });
    b.r(x + 14, 139, 6, 6, LINE).r(x + 15, 140, 4, 4, "#f1e7cf");
  }
  let sheet;
  function screen() {
    if (sheet) return sheet;
    sheet = canvas(FW, FH);
    const b = own({}, sheet.getContext("2d"));
    b.r(0, 0, FW, FH, TONE.back).r(0, 0, FW, 17, TONE.bar);
    face(b, FRIEND, 5, 3);
    b.text(FRIEND, 19, 1, 13, "#f3e9cf", "left").text("02:14", FW - 18, 1, 13, "#fff6e0");
    b.r(11, 21, PW + 2, PH + 2, TONE.theirs).img(photo(), 12, 22);
    says(b, "It’s yours. You coming?", 4, 83);
    // The phone's own idea of being helpful.
    b.r(3, 107, FW - 6, 35, LINE).r(4, 108, FW - 8, 33, "#f4efe2").r(4, 108, 4, 33, "#e29a4a");
    b.text("Saturday", 13, 109, 13, TONE.ink, "left").text("in two days", 13, 123, 13, "#8f7f68", "left");
    return sheet;
  }
  return it;
}
