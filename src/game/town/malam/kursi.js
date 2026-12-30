// The second night: plates go along the table, from the right to the left, and
// there is one place in the middle where nobody takes them.
import { bench, H, W } from "../bench.js";
import { Brush, sprite } from "../brush.js";
import { his, theirs } from "./lengan.js";

const plate = (n) =>
  sprite(58, 40, (b) => {
    b.ell(29, 23, 27, 15, "#1d1724").ell(29, 21, 26, 15, "#8f8a92").ell(29, 20, 26, 14, "#d9d3c8").ell(29, 20, 21, 11, "#efe9dc");
    // Rice cake, peanut, and four sticks that all lie the same way.
    b.r(12, 14, 9, 6, "#c9c08c").r(12, 14, 9, 4, "#f2ecc8").r(14, 21, 8, 5, "#c9c08c").r(14, 21, 8, 3, "#f2ecc8");
    b.ell(36, 21, 10, 6, "#8a4f2a").ell(35, 20, 8, 4, "#a8683a");
    for (let i = 0; i < 4; i++) {
      const y = 11 + i * 4;
      b.line(24 + (i % 2), y + 3, 50 + (i % 2) * 2, y - 1, "#d8c19a");
      for (let k = 0; k < 4; k++) b.r(27 + k * 4 + (i % 2), y + 1 - (k >> 1), 4, 3, (k + i + n) % 3 ? "#7a3f22" : "#5a2c1a").r(27 + k * 4 + (i % 2), y + 1 - (k >> 1), 3, 1, "#c07a44");
    }
  });
// The place she had: a red stool, seen from where he sits.
const SEAT = { x: 88, y: 58 };
const FROM = { x: 184, y: 92 };
const TO = { x: 30, y: 92 };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ease = (k) => k * k * (3 - 2 * k);
export const stall = () => {
  const b = new Brush(W, H);
  b.r(0, 0, W, 48, "#262432");
  for (let y = 0; y < 48; y += 12) for (let x = -((y / 12) % 2) * 17; x < W; x += 34) b.r(x, y, 33, 11, "#2c2a3a").r(x, y, 33, 1, "#363345");
  // Round and red, with nobody on it.
  b.ell(SEAT.x, 25, 27, 14, "#1d1724").ell(SEAT.x, 22, 26, 13, "#7a2a2c").ell(SEAT.x, 20, 26, 12, "#a83a34").ell(SEAT.x - 5, 17, 14, 5, "#c4504a");
  b.r(0, 46, W, 3, "#1d1724").r(0, 48, W, 96, "#7a4d33");
  for (let y = 48; y < 144; y += 24) b.r(0, y, W, 1, "#a06a44").r(0, y + 22, W, 2, "#5c3828");
  for (let i = 0; i < 46; i++) b.r((i * 53) % W, 52 + ((i * 29) % 88), 9 + ((i * 7) % 16), 1, i % 3 ? "#6d432d" : "#8a5a3a");
  b.r(0, 144, W, 3, "#a06a44").r(0, 147, W, 13, "#4a2c22").r(0, 158, W, 2, "#1d1724");
  // The bottle that is always there.
  b.ell(134, 70, 8, 4, "#4a2c22").r(127, 50, 13, 19, "#1d1724").r(128, 51, 11, 17, "#d9862b").r(129, 51, 3, 17, "#f0b04a").r(130, 42, 7, 9, "#1d1724").r(131, 43, 5, 8, "#e9d9a8");
  return b;
};

function passing(t) {
  const s = { n: 0, stage: "comes", k: 0, x: FROM.x + 70, y: FROM.y, held: false, slow: 0, late: 0 };
  const set = (stage, more) => Object.assign(s, { stage, k: 0 }, more);
  let ground = null;
  const plates = [plate(0), plate(1), plate(2)];
  const it = {
    auto: "stay",
    say: "They go along from the right. That’s how it’s done.",
    hint: "Take hold of the plate, and pass it to the left.",
    from: { x: 178, y: 104 },
    options: () => (s.stage === "hers" ? [["back", "Give it back"], ["stay", "Leave it there"]] : []),
    pick(id) {
      if (s.stage !== "hers") return;
      set(id);
      t.on.sound("tap");
      it.say = id === "back" ? "..." : "Nobody says anything about it. It steams for a while.";
    },
    tick(dt, hand) {
      s.k += dt;
      if (s.stage === "comes") {
        const goal = s.n === 2 ? SEAT.x : FROM.x;
        s.x = 256 + (goal - 256) * ease(Math.min(1, s.k / (s.n === 2 ? 1.7 : 0.7)));
        s.y = s.n === 2 ? 92 - 14 * Math.min(1, s.k / 1.7) : FROM.y;
        if (s.k < (s.n === 2 ? 1.8 : 0.75)) return;
        t.on.sound("tap");
        if (s.n < 2) return set("pass");
        set("hush");
        it.hint = "";
        it.say = "That one isn’t for passing on.";
      } else if (s.stage === "hush") {
        if (s.k < 2.2) return;
        set("hers");
        it.say = "He’s put one at her place. He’s done it every night for weeks. He hasn’t noticed yet.";
      } else if (s.stage === "pass") {
        if (hand.down && !s.held && far(hand, s) < 34) (s.held = true), (s.grab = [s.x - hand.x, s.y - hand.y]);
        if (!hand.down) s.held = false;
        if (s.held) {
          const [x, y] = [Math.max(26, Math.min(196, hand.x + s.grab[0])), Math.max(70, Math.min(122, hand.y + s.grab[1]))];
          // It gets heavier in the middle. It doesn't, of course.
          const over = Math.max(0, 1 - Math.abs(s.x - SEAT.x) / 34);
          const go = Math.min(1, dt * (14 - over * 11));
          s.x += (x - s.x) * go;
          s.y += (y - s.y) * go;
          if (over > 0.6 && !s.felt) {
            s.felt = true;
            it.say = s.n ? "I slow down there. I don’t mean to." : "There’s a bit in the middle where nobody takes it.";
          }
        }
        if (s.x < 52) {
          t.on.sound("cloth");
          set("taken", { held: false, felt: false });
        }
      } else if (s.stage === "taken") {
        s.x -= dt * 150 * Math.min(1, s.k * 2);
        if (s.x > -60) return;
        s.n++;
        it.hint = s.n === 1 ? "And the next one." : "";
        set("comes", { x: 256 });
      } else if (s.stage === "back") {
        s.x = SEAT.x + (256 - SEAT.x) * ease(Math.min(1, Math.max(0, s.k - 0.7) / 1.5));
        if (s.k > 0.8 && it.say === "...") it.say = "He looks at the plate, and at me. Then he takes it away again, with both hands.";
        if (s.k > 4.6) it.over = "back";
      } else if (s.stage === "stay" && s.k > 4.2) it.over = "stay";
    },
    draw(g, hand) {
      ground ??= stall();
      const b = new Brush(W, H);
      b.g.drawImage(ground.c, 0, 0);
      const p = plates[Math.min(2, s.n)];
      const [x, y] = [Math.round(s.x), Math.round(s.y)];
      const under = () => b.g.drawImage(p, x - 29, y - 20);
      // Whoever has hold of it, with a thumb over the edge.
      const arrives = s.stage === "comes" || (s.stage === "back" && s.k > 0.5);
      if (arrives || (s.stage === "hush" && s.k < 1.1)) {
        const off = s.stage === "hush" ? ease(Math.min(1, s.k / 1.1)) * 190 : 0;
        under();
        theirs(b, "cook", "hold", x + 44 + off, y + 10, { turn: -78, k: 0.62 });
      } else if (s.stage === "taken" || (s.stage === "pass" && s.x < 104)) {
        under();
        const q = s.stage === "taken" ? 1 : Math.min(1, (104 - s.x) / 44);
        theirs(b, "nenek", "hold", s.stage === "taken" ? x - 40 : -50 + q * 46, 104, { turn: -78, k: 0.56, flip: true });
      } else under();
      if (s.stage === "pass") his(b, s.held ? "hold" : "flat", s.held ? x + 14 : hand.x + 6, (s.held ? y : hand.y) - 34, { turn: 180, k: 0.6, flip: true });
      if (/hush|hers|stay/.test(s.stage) && !t.reduced)
        for (let i = 0; i < 3; i++) {
          const up = (s.k * 9 + i * 7) % 22;
          b.g.globalAlpha = 0.34 * (1 - up / 22);
          b.r(x - 8 + i * 7 + Math.sin(s.k * 2 + i) * 2, y - 12 - up, 2, 5, "#fff6e8");
          b.g.globalAlpha = 1;
        }
      g.drawImage(b.c, 0, 0);
    },
  };
  return it;
}
export function* passes(t) {
  const how = yield* bench(t, passing(t));
  t.set("seat", how);
}
