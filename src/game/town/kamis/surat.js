// The CV and the letter that goes with it. One sentence in it is a little too
// big for him, so it gets smaller. Then both go into the same fold, and that
// goes into an envelope with somebody else's address on it.
import { claims } from "../../content.js";
import { H, W } from "../bench.js";
import { LINE, clamp, ease, inside, own, wide } from "../rabu/layar.js";
import { behind } from "./cakar.js";

const INK = "#4a3b3a";
const RED = "#a8352a";
const wood = (b) => {
  b.r(0, 0, W, H, "#8a5c48");
  for (let y = 9; y < H; y += 23) b.r(0, y, W, 1, "#76493a").r(0, y + 1, W, 1, "#9a6a52");
};
const pencil = (b, x, y) =>
  b.line(x, y, x + 24, y - 30, LINE, 6).line(x + 4, y - 3, x + 24, y - 28, "#d9a441", 4).line(x + 4, y - 3, x + 22, y - 26, "#f0c96a", 1).line(x + 3, y - 4, x + 6, y - 8, "#f2d9b0", 4).r(x, y - 1, 3, 3, LINE).line(x + 22, y - 28, x + 25, y - 32, "#c97886", 5);

// ------------------------------------------------------------ one correction
// What it says now, and what will be left of it. `cut` is for the pencil.
const FIRST = [
  { text: "I can make ", row: 0 },
  { text: "any of ", row: 0, cut: "any", say: "“Any” books? I haven’t seen them all." },
  { text: "the books agree", row: 0, keep: "No. That bit’s true. It’s the bit I’m surest of." },
  { text: ", ", row: 0, with: "every" },
  { text: "every ", row: 1, cut: "every", say: "“Every.” No. That comes out." },
  { text: "time", row: 1, cut: "time", say: "“Time.” That goes with it." },
  { text: ".", row: 1 },
];
const [LEFT, TOP, STEP, SIZE] = [37, 30, 17, 14];

export function cv(t) {
  const s = { stage: "cut", c: 0, shut: 0, tip: { x: 176, y: 72 }, mark: null, wrong: null, next: [], since: 9 };
  const parts = FIRST.map((p) => ({ ...p, k: 0, w: wide(p.text, SIZE) + 1 }));
  // Where each piece stands. As the gaps close, the rest moves up to it.
  const place = () => {
    const at = [LEFT, LEFT];
    const one = ease(s.shut);
    for (const p of parts) {
      const gone = p.cut || p.with;
      p.now = gone ? p.w * (1 - one) : p.w;
      p.x = at[p.row];
      at[p.row] += p.now;
    }
    // The full stop has nothing in front of it any more, so it comes along.
    const stop = parts.at(-1);
    stop.x += (at[0] - stop.x) * one;
    stop.y = TOP + STEP * 0.8 * (1 - one);
    for (const p of parts) p.y = p === stop ? stop.y : TOP + p.row * STEP * 0.8;
    return STEP * 0.8 * (1 - one);
  };
  const left = () => parts.filter((p) => p.cut && !p.done);
  const it = {
    from: { x: 176, y: 78 },
    bare: true,
    peek: s,
    say: "One last look. Six lines. Five of them are fine.",
    hint: "Hold, and draw the pencil through the words that aren’t true.",
    leave: "In a minute",
    options: () => (s.stage === "done" && s.c > 1.6 ? [["ok", "Put the pencil down"]] : []),
    pick: () => (it.over = "done"),
    tick(dt, hand) {
      s.c += dt;
      const down = place();
      s.tip.x += (hand.x - s.tip.x) * Math.min(1, dt * 24);
      s.tip.y += (hand.y - s.tip.y) * Math.min(1, dt * 24);
      const edge = hand.down && !hand.was;
      // Two words in one go still get a remark each.
      s.since += dt;
      if (s.next.length && s.since > 2.6) (it.say = s.next.shift()), (s.since = 0);
      // There's one more dot under the sixth. There's nothing next to it.
      if (edge && inside(hand, 14, TOP + down + STEP * 6 - 6, 190, 18) && s.stage !== "shut") {
        s.asked = true;
        it.say = "That one isn’t ready.";
        t.on.sound("tap");
      }
      if (s.stage === "cut") {
        if (edge) s.mark = { from: s.tip.x, to: s.tip.x, y: s.tip.y };
        if (hand.down && s.mark) {
          s.mark.from = Math.min(s.mark.from, s.tip.x);
          s.mark.to = Math.max(s.mark.to, s.tip.x);
          for (const p of parts) {
            if ((!p.cut && !p.keep) || p.done || Math.abs(s.tip.y - p.y - 8) > 9) continue;
            const w = p.w - 4;
            const got = Math.min(s.mark.to, p.x + w) - Math.max(s.mark.from, p.x);
            if (got > 1) p.k = Math.max(p.k, clamp(got / w, 0, 1)), (p.lo = Math.max(0, Math.min(p.lo ?? 99, s.mark.from - p.x)));
            if (got > 1 && Math.abs((hand.dx || 0)) > 0.4 && (s.scratch = (s.scratch || 0) - dt) < 0) (s.scratch = 0.16), t.on.sound("line");
            if (p.keep && p.k > 0.5 && !s.wrong) (s.wrong = p), (it.say = p.keep);
            if (p.cut && p.k > 0.72) {
              p.done = p.k = 1;
              p.lo = 0;
              s.next.push(p.say);
              it.hint = left().length ? "Go on. There’s more of it." : "";
              t.on.sound("sheet");
            }
          }
        }
        if (!hand.down) s.mark = null;
        // What he didn't mean rubs out again.
        for (const p of parts) if (!p.done && !hand.down) p.k = Math.max(0, p.k - dt * 2.2);
        if (s.wrong && !hand.down && !s.wrong.k) s.wrong = null;
        if (!left().length && !hand.down) Object.assign(s, { stage: "shut", c: 0 }), (it.leave = "");
      } else if (s.stage === "shut" && !s.next.length && s.since > 2.4) {
        if (!s.shut) t.on.sound("paper");
        s.shut = Math.min(1, s.shut + dt / (t.reduced ? 0.2 : 1.3));
        if (s.shut >= 1) {
          Object.assign(s, { stage: "done", c: 0 });
          it.say = "“I can make the books agree.” ... Better. That one’s true.";
        }
      }
    },
    draw(g) {
      const b = own(it, g);
      const down = place();
      wood(b);
      b.r(11, 5, 198, H, LINE).r(12, 6, 196, H, "#f1e7cf").r(12, 6, 196, 1, "#fffaf0").r(206, 6, 2, H, "#d3c39c");
      b.text("CV", 110, 6, 20, INK).r(28, 25, 164, 1, "#c9b894");
      const dot = (y, c = INK) => b.r(24, y + 5, 6, 6, LINE).r(25, y + 6, 4, 4, c);
      dot(TOP, s.shut >= 1 ? RED : "#f1e7cf");
      for (const p of parts) {
        const fade = p.cut || p.with ? 1 - ease(s.shut) : 1;
        if (fade <= 0.05) continue;
        g.save();
        g.beginPath();
        g.rect(Math.round(p.x) - 1, 0, Math.ceil(p.now) + 2, H);
        g.clip();
        b.text(p.text.trimEnd(), Math.round(p.x), Math.round(p.y), SIZE, p.done ? "#a08f7a" : INK, "left");
        if (p.k > 0.02) {
          const w = p.w - 4;
          for (let i = 0; i <= w * p.k; i++) {
            const at = (p.lo || 0) + i;
            if (at <= w + 1) b.r(p.x + at, p.y + 8 + Math.round(Math.sin(at * 0.4 + p.w) * 0.7), 1, 2, RED);
          }
        }
        g.restore();
      }
      claims.slice(1).forEach((c, i) => {
        const y = Math.round(TOP + down + STEP * (i + 1));
        dot(y, RED);
        b.text(c.claim, LEFT, y, SIZE, INK, "left");
      });
      dot(Math.round(TOP + down + STEP * 6), "#f1e7cf");
      if (s.stage === "done") pencil(b, 182, 158);
      else pencil(b, Math.round(s.tip.x), Math.round(s.tip.y));
    },
  };
  return it;
}

// ------------------------------------------------------------------ one fold
// A4 in thirds. The CV first, then the bottom up, then the top down.
const [PX, PY, PW, THIRD] = [58, 13, 104, 44];
const PH = THIRD * 3;
// The envelope, and where the folded letter waits above it.
const [EW, EH, EX] = [120, 60, 50];
const [REST, OPEN, IN] = [16, 88, 95];
const PAPERY = ["#b79f72", "#d8c08f", "#e6d2a6", "#f3e4c0"];
const PAPER = ["#d3c39c", "#e9dcc0", "#f6eeda", "#fffaf0"];

export function fold(t) {
  const s = { stage: "lay", c: 0, cv: { x: 116, y: 24 }, up: 0, top: 0, held: null, paw: 0, stroke: 0, press: 0, away: 0, env: 0, y: PY + THIRD, seal: 0, turn: 0, ink: 0, stamp: null };
  const go = (stage) => Object.assign(s, { stage, c: 0, held: null });
  const follow = (k, want, dt) => k + clamp(want - k, -dt * 2.4, dt * 2.4);
  const it = {
    from: { x: 176, y: 100 },
    peek: s,
    say: "The CV, and the letter.",
    hint: "Drag the CV on top of the letter.",
    tick(dt, hand) {
      s.c += dt;
      const edge = hand.down && !hand.was;
      if (!hand.down) s.held = null;
      if (s.stage === "lay") {
        if (edge && inside(hand, s.cv.x, s.cv.y, PW, PH)) (s.held = [s.cv.x - hand.x, s.cv.y - hand.y]), t.on.sound("sheet");
        if (s.held) Object.assign(s.cv, { x: clamp(hand.x + s.held[0], 20, 150), y: clamp(hand.y + s.held[1], 2, 60) });
        const d = Math.hypot(s.cv.x - PX, s.cv.y - PY);
        if (d < 15 && !hand.down) {
          s.cv.x += (PX - s.cv.x) * Math.min(1, dt * 14);
          s.cv.y += (PY - s.cv.y) * Math.min(1, dt * 14);
          if (d < 0.7) {
            Object.assign(s.cv, { x: PX, y: PY });
            t.on.sound("stack");
            it.say = "";
            it.hint = "Bring the bottom edge up.";
            go("up");
          }
        }
      } else if (s.stage === "up") {
        if (edge && inside(hand, PX - 10, PY + PH - 34, PW + 20, 50)) s.held = hand.y;
        const want = s.held ? clamp((s.held - hand.y) / 74, 0, 1) : s.up > 0.55 ? 1 : 0;
        const was = s.up;
        s.up = follow(s.up, want, dt);
        if (was < 0.5 && s.up >= 0.5) t.on.sound("paper");
        if (s.up >= 0.995 && !hand.down) (s.up = 1), go("top"), (it.hint = "And the top edge down.");
      } else if (s.stage === "top") {
        if (edge && inside(hand, PX - 10, PY - 12, PW + 20, 46)) s.held = hand.y;
        // Something white is lying on it, and it weighs four kilos.
        if (s.top > 0.3 && !s.paw && !s.freed) (s.paw = 0.01), t.on.sound("land"), (it.say = "Lyusha. That’s my letter."), (it.hint = "");
        const most = s.freed ? 1 : 0.36;
        const want = Math.min(most, s.held ? clamp((hand.y - s.held) / 74, 0, 1) : s.top > 0.55 ? 1 : s.freed ? 0 : Math.min(s.top, 0.3));
        const was = s.top;
        s.top = follow(s.top, want, dt);
        if (was < 0.5 && s.top >= 0.5) t.on.sound("paper");
        if (s.paw && !s.freed) {
          s.paw = Math.min(1, s.paw + dt * 4);
          if (s.c > 1.4 && s.paw >= 1 && !s.asked) (s.asked = true), (it.hint = "Let go of the paper and stroke her.");
          if (inside(hand, 0, 34, 104, 66)) s.stroke += Math.hypot(hand.dx, hand.dy);
          if (s.stroke > 90) {
            s.freed = true;
            s.held = null;
            t.on.sound("chirrup");
            it.say = "Thank you. Very helpful.";
            it.hint = "Now the top edge.";
          }
        }
        if (s.freed) s.paw = Math.max(0, s.paw - dt * 2.2);
        if (s.top >= 0.995 && !hand.down) (s.top = 1), go("press"), (it.say = ""), (it.hint = "Run a finger along the fold.");
      } else if (s.stage === "press") {
        if (hand.down && Math.abs(hand.y - (PY + THIRD * 2)) < 15) {
          const at = clamp((hand.x - PX) / PW, 0, 1);
          if (at > s.press && at - s.press < 0.3) {
            s.press = at;
            if ((s.rub = (s.rub || 0) - dt) < 0) (s.rub = 0.2), t.on.sound("line");
          }
        }
        if (s.press > 0.93) go("in"), t.on.sound("put"), (it.hint = "");
      } else if (s.stage === "in") {
        // First it moves up out of the way, and the envelope comes in below.
        s.env = Math.min(1, s.env + dt * 1.8);
        if (s.env < 1) s.y += (REST - s.y) * Math.min(1, dt * 9);
        else {
          it.hint = "Slide the letter into the envelope.";
          if (edge && inside(hand, PX - 6, s.y - 6, PW + 12, THIRD + 12)) (s.held = hand.y - s.y), t.on.sound("sheet");
          if (s.held !== null) s.y = clamp(hand.y - s.held, REST, IN);
          else if (s.y > 74) s.y = Math.min(IN, s.y + dt * 120);
          if (s.y >= IN - 0.5) (s.y = IN), go("seal"), t.on.sound("slip"), (it.hint = "Close the flap.");
        }
      } else if (s.stage === "seal") {
        if (edge && inside(hand, EX - 6, 44, EW + 12, 62)) s.held = hand.y;
        const want = s.held !== null ? clamp((hand.y - s.held) / 46, 0, 1) : s.seal > 0.5 ? 1 : 0;
        s.seal = follow(s.seal, want, dt);
        if (s.seal >= 0.995 && !hand.down) (s.seal = 1), go("turn"), t.on.sound("paper"), (it.hint = "");
      } else if (s.stage === "turn") {
        if (s.c > 0.4) s.turn = Math.min(1, s.turn + dt * (t.reduced ? 5 : 1.6));
        if (s.turn >= 1) go("write"), (it.hint = "Hold, and write the address.");
      } else if (s.stage === "write") {
        if (hand.down) {
          s.ink = Math.min(1, s.ink + dt / 3.4);
          if ((s.rub = (s.rub || 0) - dt) < 0) (s.rub = 0.3), t.on.sound("line");
        }
        if (s.ink >= 1) go("stamp"), (it.hint = "And the stamp, top right.");
      } else if (s.stage === "stamp") {
        if (edge && inside(hand, 128, 46, 54, 48)) (s.stamp = 0), t.on.sound("stamp"), go("done"), (it.hint = ""), (it.say = "Done. That’s the hard part, everybody says.");
      } else if (s.stage === "done") {
        if (s.c > 3.4) s.away = Math.min(1, s.away + dt * 1.3);
        if (s.away >= 1) it.over = "done";
      }
    },
    draw(g) {
      const b = own(it, g);
      wood(b);
      if (/^(turn|write|stamp|done)$/.test(s.stage)) return face(b, s);
      if (/^(in|seal)$/.test(s.stage)) return pack(b, s);
      const drop = 0;
      const low = s.up >= 1 ? THIRD * 2 : PH;
      const from = s.top >= 1 ? THIRD : 0;
      const [x, y] = [PX, PY + drop];
      g.globalAlpha = 0.3;
      const over = s.top > 0 && s.top < 1 ? THIRD - Math.round(Math.max(0, Math.cos(ease(s.top) * Math.PI)) * THIRD) : 0;
      b.r(x + 3, y + from + over + 4, PW, low - from - over + (s.up > 0 && s.up < 1 ? -THIRD : 0), "#1d1724");
      g.globalAlpha = 1;
      const part = (draw, top, h) => {
        g.save();
        g.beginPath();
        g.rect(x - 1, y + top, PW + 2, h);
        g.clip();
        draw();
        g.restore();
      };
      const sheet = () => (s.stage === "lay" ? letter(b, x, y) : page(b, x, y));
      // What hasn't been folded yet lies flat.
      const [a, z] = [s.top > 0 ? THIRD : 0, s.up > 0 ? THIRD * 2 : PH];
      if (s.top < 1) part(sheet, a, z - a), b.r(x - 1, y + a - (a ? 0 : 1), 1, z - a + 1, LINE).r(x + PW, y + a - (a ? 0 : 1), 1, z - a + 1, LINE);
      if (!a) b.r(x - 1, y - 1, PW + 2, 1, LINE);
      if (z === PH) b.r(x - 1, y + PH, PW + 2, 1, LINE);
      // A third on its way over: first its own side, foreshortened, then its back.
      const flap = (k, crease, way) => {
        const c = Math.cos(ease(k) * Math.PI);
        const h = Math.max(1, Math.round(Math.abs(c) * THIRD));
        // Coming towards us it's a little wider at the free edge.
        const lift = Math.round(Math.sin(ease(k) * Math.PI) * 5);
        const out = c > 0 ? way : -way;
        const back = c <= 0;
        for (let i = 0; i < h; i++) {
          const u = i / Math.max(1, h);
          const wx = Math.round(lift * u);
          const yy = y + crease + (out > 0 ? i : -i - 1);
          b.r(x - 1 - wx, yy, PW + 2 + wx * 2, 1, LINE).r(x - wx, yy, PW + wx * 2, 1, back ? (k > 0.98 ? PAPER[2] : PAPER[1]) : PAPER[2]);
          if (!back) {
            // Its own printing goes with it.
            const row = Math.floor(u * THIRD);
            const src = way > 0 ? THIRD * 2 + row : THIRD - 1 - row;
            g.drawImage(print(), 0, src, PW, 1, x - wx, yy, PW + wx * 2, 1);
          }
        }
        const end = y + crease + (out > 0 ? h : -h - 1);
        b.r(x - 1 - lift, end, PW + 2 + lift * 2, 1, LINE);
        if (back) b.r(x, y + crease + (out > 0 ? 0 : -1), PW, 1, PAPER[0]);
      };
      if (s.up > 0) flap(s.up, THIRD * 2, 1);
      if (s.paw && s.top < 0.5) mine(b, s);
      if (s.top > 0) flap(s.top, THIRD, -1);
      if (s.top >= 1) {
        b.r(x - 1, y + THIRD - 1, PW + 2, 1, LINE).r(x, y + THIRD, PW, 2, PAPER[3]).r(x, y + THIRD * 2 - 3, Math.round(PW * (s.press || 0)), 2, PAPER[3]);
        b.r(x, y + THIRD * 2 - 1, PW, 1, PAPER[0]);
      }
      if (s.stage === "lay") b.r(Math.round(s.cv.x) - 1, Math.round(s.cv.y) - 1, PW + 2, PH + 2, LINE), page(b, Math.round(s.cv.x), Math.round(s.cv.y));
    },
  };
  let done;
  const print = () => {
    if (done) return done;
    const c = document.createElement("canvas");
    c.width = PW;
    c.height = PH;
    const q = own({}, c.getContext("2d"));
    page(q, 0, 0);
    return (done = c);
  };
  return it;
}
// The back of it: the letter goes in behind the front of it, under the flap.
function pack(b, s) {
  const { g } = b;
  const y0 = Math.round(OPEN + (1 - ease(s.env)) * 80);
  const flap = (k, front) => {
    const c = Math.cos(ease(k) * Math.PI);
    if (c > 0 === front) return;
    const h = Math.max(1, Math.round(Math.abs(c) * 34));
    for (let i = 0; i <= h; i++) {
      const w = Math.round((EW / 2) * (1 - (i / (h + 6)) ** 1.6));
      const y = c > 0 ? y0 - i : y0 + i;
      b.r(EX + EW / 2 - w - 1, y, w * 2 + 2, 1, LINE).r(EX + EW / 2 - w, y, w * 2, 1, i > h - 2 ? PAPERY[0] : c > 0 ? PAPERY[1] : PAPERY[3]);
    }
  };
  b.r(EX - 1, y0 - 1, EW + 2, EH + 2, LINE).r(EX, y0, EW, EH, PAPERY[0]);
  flap(s.seal, false);
  // Folded, with the smooth side up.
  g.save();
  g.beginPath();
  g.rect(0, 0, W, y0 + EH - 1);
  g.clip();
  const y = Math.round(s.y);
  b.r(PX - 1, y - 1, PW + 2, THIRD + 2, LINE).r(PX, y, PW, THIRD, PAPER[2]).r(PX, y, PW, 2, PAPER[3]).r(PX, y + THIRD - 2, PW, 1, PAPER[1]);
  g.restore();
  // The front half of the pocket: lower in the middle, as they are.
  for (let x = 0; x < EW; x++) {
    const dip = Math.round(11 * Math.sin((x / (EW - 1)) * Math.PI) ** 0.7);
    b.r(EX + x, y0 + dip, 1, EH - dip, PAPERY[2]).r(EX + x, y0 + dip, 1, 1, PAPERY[0]);
  }
  b.line(EX, y0 + EH - 1, EX + 46, y0 + 28, PAPERY[1]).line(EX + EW - 1, y0 + EH - 1, EX + EW - 47, y0 + 28, PAPERY[1]);
  flap(s.seal, true);
}
// And the front of it.
const TO = [["Box 36", 92], ["Central Post Office", 106]];
function face(b, s) {
  const { g } = b;
  const k = Math.cos(ease(s.turn) * Math.PI);
  const [w, h] = [Math.max(2, Math.round((EW + 14) * Math.abs(k))), 76];
  const [x, y] = [Math.round(W / 2 - w / 2), 50 + Math.round(ease(s.away) * 130)];
  g.globalAlpha = 0.3;
  b.r(x + 3, y + 4, w, h, "#1d1724");
  g.globalAlpha = 1;
  b.r(x - 1, y - 1, w + 2, h + 2, LINE).r(x, y, w, h, PAPERY[k > 0 ? 2 : 3]).r(x, y, w, 1, "#fff6dc").r(x, y + h - 1, w, 1, PAPERY[1]);
  if (k > 0) return void b.line(x, y, x + w / 2, y + 40, PAPERY[0]).line(x + w - 1, y, x + w / 2, y + 40, PAPERY[0]);
  if (s.turn < 1) return;
  // One line after the other, at the speed of somebody being careful.
  TO.forEach(([text, at], i) => {
    const part = clamp(s.ink * 2 - i, 0, 1);
    if (!part) return;
    const long = wide(text, 13);
    g.save();
    g.beginPath();
    g.rect(x, 0, 12 + Math.ceil(long * part), H * 2);
    g.clip();
    b.text(text, x + 11, y + at - 50, 13, "#33466e", "left");
    g.restore();
  });
  const [sx, sy] = [x + w - 25, y + 7];
  if (s.stage === "done") {
    b.r(sx - 1, sy - 1, 20, 24, "#fffaf0").r(sx + 1, sy + 1, 16, 20, "#a8352a").r(sx + 1, sy + 1, 16, 2, "#c4654c");
    for (let i = 0; i < 5; i++) b.r(sx + 1 + i * 4, sy - 1, 1, 1, PAPERY[2]).r(sx + 1 + i * 4, sy + 22, 1, 1, PAPERY[2]);
    // A small white ship on it, going somewhere.
    b.r(sx + 5, sy + 13, 9, 2, "#fffaf0").r(sx + 6, sy + 15, 7, 1, "#fffaf0").r(sx + 9, sy + 5, 1, 8, "#fffaf0").r(sx + 10, sy + 6, 3, 5, "#f3e4c0");
  } else if (s.stage === "stamp") for (let i = 0; i < 18; i += 3) b.r(sx + i, sy, 2, 1, PAPERY[0]).r(sx + i, sy + 21, 2, 1, PAPERY[0]).r(sx - 1, sy + i + 1, 1, 2, PAPERY[0]).r(sx + 18, sy + i + 1, 1, 2, PAPERY[0]);
  if (s.stage === "write") {
    const i = s.ink < 0.5 ? 0 : 1;
    const long = wide(TO[i][0], 13) * clamp(s.ink * 2 - i, 0, 1);
    pencil(b, Math.round(x + 11 + long), y + TO[i][1] - 40);
  }
}
// She comes over the left edge of the desk, puts a paw on it, and stays.
function mine(b, s) {
  const { g } = b;
  g.save();
  g.translate(0, 77);
  g.rotate(Math.PI / 2);
  const in_ = Math.round(96 * ease(s.paw));
  behind(b, -12, 58 - in_, { x: 8, y: -in_ });
  g.restore();
}
// The CV, too small to read here: seven dots, and six of them have a line.
function page(b, x, y) {
  b.r(x, y, PW, PH, PAPER[2]).r(x, y, PW, 1, PAPER[3]).r(x + PW - 1, y, 1, PH, PAPER[1]);
  b.text("CV", x + PW / 2, y + 4, 16, INK);
  for (let i = 0; i < 7; i++) {
    const yy = y + 27 + i * 14;
    b.r(x + 10, yy, 5, 5, LINE).r(x + 11, yy + 1, 3, 3, i < 6 ? RED : PAPER[2]);
    if (i < 6) b.r(x + 20, yy + 1, [54, 62, 57, 63, 60, 58][i], 2, "#8f765f");
  }
}
// The letter. The date is in blue, and nobody has crossed anything out yet.
function letter(b, x, y) {
  b.r(x, y, PW, PH, PAPER[2]).r(x, y, PW, 1, PAPER[3]).r(x + PW - 1, y, 1, PH, PAPER[1]);
  b.text("Thursday", x + PW - 8 - wide("Thursday"), y + 5, 13, "#33466e", "left");
  b.text("Dear Sir or", x + 9, y + 24, 13, INK, "left").text("Madam,", x + 9, y + 36, 13, INK, "left");
  for (let i = 0; i < 6; i++) b.r(x + 9, y + 56 + i * 9, i === 5 ? 34 : 82 - ((i * 11) % 15), 1, "#8f765f");
  b.r(x + 9, y + 118, 30, 1, "#33466e").r(x + 14, y + 114, 2, 5, "#33466e").r(x + 21, y + 115, 9, 2, "#33466e");
}
// The same sheet again, eleven nights later. It is this one, and not another.
let sheet = null;
export function paper() {
  if (sheet) return sheet;
  sheet = document.createElement("canvas");
  Object.assign(sheet, { width: PW, height: PH });
  letter(own({}, sheet.getContext("2d")), 0, 0);
  return sheet;
}
