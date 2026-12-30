// Two books he left open and face down, which is a pause as well. Turn it over,
// put something in it so the place stays, and shut it. He does it himself.
import { H, W } from "../bench.js";
import { Brush } from "../brush.js";
import { his } from "../malam/lengan.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k);
const INK = "#1d1724";
const [CX, CY] = [110, 70];
const [PW, PH] = [52, 74];
const MARK = { x: 34, y: 128 };
const BOOKS = {
  guts: {
    cover: ["#17141e", "#2b2735", "#a8352a"], paper: ["#efe2c2", "#cfbf9a"],
    // The last picture he had got to: a hill, a very big sword, and nobody near.
    art(b, x, y) {
      b.r(x + 6, y + 8, 40, 26, "#2b2735").ell(x + 34, y + 16, 5, 5, "#efe2c2");
      for (let i = 0; i < 12; i++) b.r(x + 6, y + 33 - i, 6 + (12 - i) * 3, 1, "#17141e");
      b.line(x + 20, y + 23, x + 26, y + 10, "#cfbf9a", 2).r(x + 18, y + 20, 4, 6, "#0d0b13");
      b.r(x + 6, y + 39, 18, 24, "#5a5262").r(x + 28, y + 39, 18, 24, "#2b2735").r(x + 12, y + 46, 6, 17, "#17141e");
    },
    mark: (b, x, y) => b.r(x - 2, y - 19, 4, 38, INK).r(x - 1, y - 18, 2, 36, "#d8c19a").r(x - 1, y - 18, 1, 36, "#f2e4c4"),
    said: ["He’d got to a hill, and I’d gone to make coffee.", "One of his sticks. It’s about the right size.", "There. He can stay on the hill as long as he likes."],
  },
  tenma: {
    cover: ["#c9bfa6", "#f2ead8", "#4b6a8a"], paper: ["#f3ead2", "#d3c6a6"],
    // A corridor, and somebody at the end of it who hasn’t turned round.
    art(b, x, y) {
      b.r(x + 6, y + 8, 40, 34, "#a99f8c").r(x + 16, y + 14, 20, 20, "#d8cfba");
      b.line(x + 6, y + 8, x + 16, y + 14, "#5a5262").line(x + 45, y + 8, x + 36, y + 14, "#5a5262").line(x + 6, y + 41, x + 16, y + 34, "#5a5262").line(x + 45, y + 41, x + 36, y + 34, "#5a5262");
      b.r(x + 23, y + 19, 6, 15, "#2b2735").r(x + 24, y + 16, 4, 4, "#17141e");
      b.r(x + 6, y + 47, 40, 16, "#5a5262").r(x + 10, y + 51, 14, 6, "#f3ead2");
    },
    mark: (b, x, y) => { b.r(x - 7, y - 17, 14, 34, INK).r(x - 6, y - 16, 12, 32, "#f3e9cf").r(x - 6, y - 16, 2, 32, "#fffaf0"); for (let i = 0; i < 6; i++) b.r(x - 3, y - 12 + i * 4, i % 2 ? 5 : 7, 1, "#8a7a62"); },
    said: ["And he was standing in a corridor. For a week. I’m sorry, doctor.", "A receipt. It’s one of mine. It balances.", "There. He’ll know where he was."],
  },
};
export function closing(t, ids) {
  const s = { n: 0, stage: "down", k: 0, time: 0, mark: { ...MARK }, held: false, grab: null, shut: 0 };
  const it = { auto: "done", from: { x: 150, y: 120 }, say: "Two books, open and face down. I’ve told people off for that.", hint: "Press the book to turn it over." };
  const book = () => BOOKS[ids[s.n]];
  const go = (stage, say, hint = "") => {
    Object.assign(s, { stage, k: 0, grab: null, held: false });
    if (say) it.say = say;
    it.hint = hint;
  };
  if (ids.length === 1) it.say = "I left that one open and face down. I’ve told people off for that.";
  it.tick = (dt, hand) => {
    s.time += dt;
    s.k += dt;
    const edge = hand.down && !hand.was;
    const on = Math.abs(hand.x - CX) < PW + 8 && Math.abs(hand.y - CY) < PH / 2 + 14;
    if (s.stage === "down" && edge && on) {
      t.on.sound("paper");
      go("turn", book().said[0]);
    } else if (s.stage === "turn" && s.k > 0.8) go("mark", "", "Put the bookmark in it.");
    else if (s.stage === "mark") {
      if (edge && Math.hypot(hand.x - s.mark.x, hand.y - s.mark.y) < 34) s.held = true;
      if (s.held) (s.mark.x = hand.x), (s.mark.y = hand.y - 6);
      if (s.held && !hand.down) {
        s.held = false;
        if (Math.abs(s.mark.x - CX) < PW && Math.abs(s.mark.y - CY) < PH / 2 + 8) {
          t.on.sound("paper");
          go("shut", book().said[1], "Take the right-hand cover, and close it.");
        }
      } else if (!s.held) (s.mark.x += (MARK.x - s.mark.x) * Math.min(1, dt * 6)), (s.mark.y += (MARK.y - s.mark.y) * Math.min(1, dt * 6));
    } else if (s.stage === "shut") {
      s.mark.x += (CX - 14 - s.mark.x) * Math.min(1, dt * 8);
      s.mark.y += (CY - PH / 2 + 8 - s.mark.y) * Math.min(1, dt * 8);
      if (edge && on && hand.x > CX) s.grab = hand.x;
      if (!hand.down) s.grab = null;
      if (s.grab !== null) s.shut = Math.max(s.shut, clamp((s.grab - hand.x) / 64));
      else if (s.shut < 1) s.shut = Math.max(0, s.shut - dt * 1.4);
      if (s.shut >= 0.98) {
        s.shut = 1;
        t.on.sound("put");
        go("done", book().said[2]);
      }
    } else if (s.stage === "done" && s.k > 2.8) {
      if (s.n + 1 >= ids.length) return void (it.over = "done");
      Object.assign(s, { n: s.n + 1, shut: 0, mark: { ...MARK } });
      go("down", "And the other one.", "Press the book to turn it over.");
    }
  };
  it.draw = (g, hand) => {
    const b = new Brush(W, H);
    // The top of the bookcase, which is where they have been all this time.
    b.r(0, 0, W, H, "#6a473d");
    for (let y = 0; y < H; y += 32) {
      b.r(0, y, W, 1, "#8a5f42").r(0, y + 30, W, 2, "#49332f");
      for (let i = 0; i < 7; i++) b.r((i * 83 + y * 5) % W, y + 6 + ((i * 13) % 20), 16 + ((i * 9) % 20), 1, i % 2 ? "#7a5344" : "#5b3a32");
    }
    const { cover, paper, art, mark } = book();
    const top = CY - PH / 2;
    b.g.globalAlpha = 0.35;
    b.r(CX - PW - 2, top + 6, PW + 6 + Math.round(PW * Math.max(0, s.stage === "turn" ? 1 : Math.cos(ease(s.shut) * Math.PI))), PH + 2, INK);
    b.g.globalAlpha = 1;
    const cloth = (x, w) => b.r(x - 1, top - 1, w + 2, PH + 2, INK).r(x, top, w, PH, cover[1]).r(x, top, w, 2, cover[0]).r(x, top + PH - 3, w, 3, cover[0]);
    // Face down: two covers and a spine. In the middle of turning it’s narrow.
    const open = s.stage === "down" ? 0 : s.stage === "turn" ? clamp(s.k / 0.7) : 1;
    const wide = open < 1 ? Math.max(4, Math.round(PW * Math.abs(Math.cos(open * Math.PI)))) : PW;
    if (open < 0.5) {
      cloth(CX - wide, wide * 2);
      b.r(CX - 4, top, 8, PH, cover[0]).r(CX - 1, top, 1, PH, cover[1]);
      if (wide > 40) b.r(CX + 12, top + 12, 28, 34, cover[0]).r(CX + 16, top + 16, 20, 4, cover[2]).r(CX + 20, top + 25, 12, 15, cover[2]);
    } else {
      const k = ease(s.shut);
      const fold = Math.cos(k * Math.PI);
      const page = (x, w, left) => {
        if (w < 2) return;
        b.r(x, top + 2, w, PH - 4, paper[0]).r(left ? x + w - 4 : x, top + 2, Math.min(4, w), PH - 4, paper[1]);
      };
      // The left half lies still, and the right one comes over it.
      cloth(CX - wide - 2, wide + 2);
      page(CX - wide, wide, true);
      if (open >= 1) for (let i = 0; i < 9; i++) b.r(CX - PW + 7, top + 12 + i * 6, i % 3 === 2 ? 22 : 36, 1, "#a8977a");
      const drawMark = () => mark(b, Math.round(s.mark.x), Math.round(s.mark.y));
      if (s.stage === "shut" || s.stage === "done") {
        b.g.save();
        b.g.beginPath();
        // Whatever sticks out at the top still shows once it’s closed.
        b.g.rect(0, 0, W, k > 0.5 ? top : H);
        b.g.clip();
        drawMark();
        b.g.restore();
      }
      const w = Math.round(wide * Math.abs(fold));
      if (fold > 0) {
        cloth(CX, w + 2);
        page(CX, w, false);
        if (w > PW - 6 && open >= 1) art(b, CX, top);
        if (s.stage === "shut") drawMark();
      } else {
        cloth(CX - w - 2, w + 2);
        if (w > 40) b.r(CX - w + 10, top + 12, 28, 34, cover[0]).r(CX - w + 14, top + 16, 20, 4, cover[2]).r(CX - w + 18, top + 25, 12, 15, cover[2]);
      }
      b.r(CX - 2, top - 1, 4, PH + 2, cover[0]);
    }
    if (s.stage === "mark" || s.stage === "turn" || s.stage === "down") mark(b, Math.round(s.mark.x), Math.round(s.mark.y));
    const grips = s.held || s.grab !== null;
    if (s.stage !== "done") his(b, grips ? "hold" : "flat", hand.x + 10, hand.y + 42, { t, turn: -4, k: 0.72 });
    g.drawImage(b.c, 0, 0);
  };
  return it;
}
