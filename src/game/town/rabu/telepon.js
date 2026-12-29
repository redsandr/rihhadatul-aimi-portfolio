// Not ten o’clock yet. The work is finished, the room is quiet, and the only
// thing still lit is a question. There's nothing left in here to blame.
import { hand } from "../../tangan.js";
import { FRIEND } from "../../prologue.js";
import { canvas } from "../brush.js";
import { H, W } from "../bench.js";
import { PLAN } from "./pesan.js";
import { LINE, PH, PW, SENT, TONE, clamp, ease, face, inside, own, photo, says } from "./layar.js";

const [FW, FH] = [116, 148];
const HOME = { x: 110, y: 78 };
const LOOK = { skin: "night", cloth: "night" };
// The one Send in the whole game that he gets anywhere near before the end. It
// happens once, slowly enough to watch, and after that nobody offers it again.
const [THERE, WHY, BACK, WELL, DONE] = [1.7, 4.2, 6.8, 8, 10.4];

export function phone(t, text, keep) {
  const s = { stage: "look", c: 0, text, tries: 0, thumb: { x: 196, y: 170 }, near: 0, turn: 0, lift: 0, held: false, dark: 0 };
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  const press = () => {
    if (s.stage !== "look") return;
    if (!s.text) {
      go("write");
      it.hint = "";
      return;
    }
    go("near");
    it.hint = "";
  };
  const it = {
    from: { x: 160, y: 130 },
    bare: true,
    peek: s,
    say: "",
    hint: "",
    press: (code) => code === "Enter" && press(),
    options: () => (s.stage === "look" && s.c > 1.4 ? [["send", s.text ? "Send" : "Write it"], ["wait", "Tomorrow"]] : s.stage === "turn" && s.c > 1.6 && !s.auto ? [["over", "Put it face down"]] : []),
    pick(id) {
      if (id === "send") press();
      if (id === "wait") (it.say = "Not like this. Tomorrow. In the morning. Properly."), over();
      if (id === "over") s.auto = true;
    },
    tick(dt, hand) {
      s.c += dt;
      // The asking hand goes away by itself, and doesn't come back.
      const gone = /turn|down/.test(s.stage) ? 112 : s.stage === "near" && s.c > BACK ? 60 : 0;
      s.lift += (gone - s.lift) * (1 - Math.exp(-dt * 2.6));
      const edge = hand.down && !hand.was;
      const send = { x: HOME.x + 45, y: 126 };
      if (s.stage === "look") {
        if (s.c > 0.8 && !it.say) it.say = s.text ? "It’s all written. It doesn’t say anything I’m not sure of. I only have to press it." : "I never even started it.";
        if (s.c > 0.4 && edge && inside(hand, send.x - 12, send.y - 10, 26, 24)) press();
        follow(hand, dt);
      } else if (s.stage === "write") {
        if (s.c > 0.09) {
          s.c = 0;
          s.text = PLAN.slice(0, s.text.length + 1);
          if (s.text.length % 2) t.on.sound("glass");
          if (s.text === PLAN) keep({ text: PLAN }), go("look");
        }
      } else if (s.stage === "near") {
        // All the way there, except for the last bit. Then nothing happens, for
        // long enough to notice that nothing is happening.
        if (s.c <= dt * 1.5) (s.off = { ...s.thumb }), (it.say = ""), (s.tries = 1);
        const at = (sec) => s.c > sec && s.c - dt <= sec;
        const k = ease(clamp(s.c / THERE, 0, 1));
        const away = ease(clamp((s.c - BACK) / 1.6, 0, 1));
        const last = [send.x + 5, send.y + 7];
        // It goes down a hair twice, and comes up again. That's as near as it gets.
        const dare = t.reduced ? 0 : 2 * Math.sin(clamp((s.c - THERE - 0.5) / 2.2, 0, 1) * Math.PI * 2) ** 2;
        s.thumb.x = s.off.x + (last[0] - s.off.x) * k - dare * 0.6 + away * 26;
        s.thumb.y = s.off.y + (last[1] - s.off.y) * k - dare + away * 30;
        s.near = k * (1 - away);
        if (at(THERE + 0.1)) t.on.sound("glass");
        if (at(WHY)) it.say = "Don’t say yes if you’re only going to cancel again.";
        if (at(WELL)) it.say = "... Tomorrow. In the morning. Properly.";
        if (s.c > DONE) over();
      } else if (s.stage === "turn") {
        if (edge) (s.held = true), (s.grab = hand.x), t.on.sound("slip");
        if (!hand.down) s.held = false;
        const want = s.auto ? 1 : s.held ? clamp(Math.abs(hand.x - s.grab) / 90, 0, 1) : s.turn > 0.55 ? 1 : 0;
        // It weighs nothing, and it takes him this long. Slowest where he can still
        // see them. Let go early and it falls open again, chairs and all.
        const heavy = 0.34 + 0.75 * Math.max(0, s.turn - 0.4);
        s.turn += clamp(want - s.turn, -dt * 0.7, dt * heavy);
        if (s.turn > 0.02 && it.hint) it.hint = "";
        if (s.turn > 0.5 && !s.edge) (s.edge = true), t.on.sound("line");
        if (s.turn < 0.4) s.edge = false;
        if (s.turn >= 0.99) {
          go("down");
          s.turn = 1;
          it.hint = "";
          t.on.sound("put");
          keep({ tries: s.tries });
        }
      } else if (s.stage === "down") {
        s.dark = s.c < 0.9 ? 0 : Math.min(1, s.dark + dt / 2.8);
        if (s.c > 4.6) it.over = "down";
      }
    },
    draw(g) {
      const b = own(it, g);
      b.r(0, 0, W, H, "#0d0b13");
      const lit = (1 - s.dark) * (s.turn > 0.5 ? 0.35 : 1);
      // His own knees, and the only light there is, in flat rings.
      for (const [r, a] of [[104, 0.05], [82, 0.07], [62, 0.09]]) (g.globalAlpha = a * lit), b.ell(HOME.x, HOME.y, r, r, "#8fb0d8");
      g.globalAlpha = 1;
      const k = Math.cos(s.turn * Math.PI);
      const w = Math.max(3, Math.round(Math.abs(k) * FW));
      const x = Math.round(HOME.x - w / 2);
      const y = HOME.y - FH / 2 + (s.stage === "down" ? Math.round(ease(Math.min(1, s.c * 2)) * 4) : 0);
      const hold = s.stage === "down" ? Math.round(ease(Math.min(1, s.c)) * 120) : 0;
      // Fingers behind it.
      // The hand goes where the edge goes, and so do the fingertips.
      const near = x - (HOME.x - FW / 2);
      hand(b, "palm", x, 126 + hold, { ...LOOK, bare: true });
      const front = k > 0;
      b.r(x - 2, y - 2, w + 4, FH + 4, LINE).r(x - 1, y - 1, w + 2, FH + 2, "#3a3546").r(x - 1, y - 1, w + 2, 1, "#5f5a6a");
      if (front) g.drawImage(screen(), 0, 0, FW, FH, x, y, w, FH);
      else {
        b.r(x, y, w, FH, "#1d1a26").r(x, y, w, 1, "#3a3546");
        const q = w / FW;
        b.r(x + 10 * q, y + 8, 20 * q, 24, "#120f19").r(x + 14 * q, y + 12, 8 * q, 7, "#2b3a52").r(x + 14 * q, y + 21, 8 * q, 7, "#2b3a52");
        // What gets out round the edge.
        const edge = lit * 2.6 * (s.stage === "down" ? 1 : 0.6);
        if (edge > 0.05) (g.globalAlpha = Math.min(1, edge)), b.r(x - 3, y - 3, w + 6, 1, "#8fb0d8").r(x - 3, y + FH + 2, w + 6, 1, "#8fb0d8").r(x - 3, y - 3, 1, FH + 6, "#8fb0d8").r(x + w + 2, y - 3, 1, FH + 6, "#8fb0d8"), (g.globalAlpha = 1);
      }
      hand(b, "tips", x + w + 5, 104 + hold, { ...LOOK, bare: true });
      hand(b, "thumb", x - 1, 112 + hold, { ...LOOK, bare: true });
      // The other thumb does the asking.
      const lift = Math.round(s.lift);
      if (lift < 110) hand(b, "thumb", s.thumb.x + lift * 0.6, s.thumb.y + lift, { ...LOOK, bare: true, tip: true, flip: true, turn: 42, k: 0.9 });
    },
  };
  // It hangs about below the button, and never drifts there by accident.
  function follow(hand, dt) {
    const to = hand.down || hand.x > 120 ? { x: clamp(hand.x, 178, 194), y: clamp(hand.y, 138, 152) } : { x: 184, y: 146 };
    s.thumb.x += (to.x - s.thumb.x) * Math.min(1, dt * 7);
    s.thumb.y += (to.y - s.thumb.y) * Math.min(1, dt * 7);
    s.near = 0;
  }
  function over() {
    go("turn");
    it.hint = "Drag it sideways to turn it over.";
  }
  let sheet;
  function screen() {
    sheet ||= canvas(FW, FH);
    const g = sheet.getContext("2d");
    const b = (it.s ||= own({}, g));
    b.g = g;
    b.r(0, 0, FW, FH, TONE.back).r(0, 0, FW, 17, TONE.bar);
    face(b, FRIEND, 5, 3);
    b.text(FRIEND, 19, 1, 13, "#f3e9cf", "left").text(s.late ? "21:53" : "21:52", FW - 18, 1, 13, "#fff6e0");
    b.r(11, 21, PW + 2, PH + 2, TONE.theirs).img(photo(), 12, 22);
    says(b, SENT[4], 4, 83);
    b.text("Seen 14:06", 6, 97, 13, TONE.dim, "left");
    b.r(3, 113, FW - 6, 32, LINE).r(4, 114, FW - 8, 30, "#f4efe2");
    const cut = (s.text.length > 4 ? s.text : PLAN).indexOf(". ") + 1 || 99;
    b.text(s.text.slice(0, cut).trim(), 8, 114, 13, TONE.ink, "left");
    if (s.text.length > cut) b.text(s.text.slice(cut).trim(), 8, 127, 13, TONE.ink, "left");
    const glow = s.near > 0.5;
    b.r(FW - 21, 115, 16, 13, s.text ? (glow ? "#4f9a7c" : "#33605a") : "#b9b2a4").r(FW - 17, 121, 7, 2, "#fff6e0").r(FW - 13, 118, 2, 8, "#fff6e0").r(FW - 11, 120, 2, 4, "#fff6e0");
    return sheet;
  }
  const { tick } = it;
  it.tick = (dt, hand) => {
    s.all = (s.all || 0) + dt;
    // Nobody says anything about it. It just gets later.
    if (!s.late && s.all > 9) (s.late = true), t.on.sound("seen");
    tick(dt, hand);
  };
  return it;
}
