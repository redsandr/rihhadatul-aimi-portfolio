// The third night. She has only ever seen water that was on its way to a mill,
// and she would like to touch this. He holds her other hand while she does.
import { bench, H, W } from "../bench.js";
import { Brush } from "../brush.js";
import { free, pose } from "../selasa/gerak.js";
import { his, theirs } from "./lengan.js";

const on = (t, f) => t.flags.has(f);
export const EDGE = { x: 1164, y: 418 };
const TOLD = [
  [0.02, "“Don’t let go. I’m not going to fall in. Just don’t let go.”"],
  [0.3, "“Oh, it’s COLD.”"],
  [0.55, "“It’s moving. Nobody’s pushing it, and it’s moving.”"],
  [0.8, "“It pulls. ... No. It’s only going home again.”"],
];
function reaching(t) {
  const s = { k: 0, time: 0, held: 0, slip: 0, wave: 0 };
  let quay = null;
  const it = {
    auto: "wave",
    say: "She’s holding out one hand to me, and she’s looking at the other one.",
    hint: "Hold her hand. Press, and don’t let go.",
    from: { x: 96, y: 40 },
    tick(dt, hand) {
      s.time += dt;
      s.held += ((hand.down ? 1 : 0) - s.held) * Math.min(1, dt * 7);
      if (hand.down) {
        s.k = Math.min(1, s.k + dt / 11);
        s.slip = 0;
        const now = TOLD.filter(([at]) => s.k >= at).at(-1);
        if (now) it.say = now[1];
        it.hint = "";
      } else {
        // She doesn't fall. She only comes back up.
        s.k = Math.max(0, s.k - dt / 3);
        s.slip += dt;
        if (s.slip > 0.5 && hand.was === false && s.k > 0.01) it.hint = "“Not yet. Hold on to me.”";
        if (s.k <= 0.01 && s.slip > 1) it.hint = "Hold her hand. Press, and don’t let go.";
      }
      if (s.k >= 0.3 && !s.wet) (s.wet = true), t.on.sound("splash");
      if (s.k < 0.28) s.wet = false;
      if (s.k >= 1) (s.wave += dt), s.wave > 1.3 && (it.over = "wave");
    },
    draw(g) {
      quay ??= (() => {
        const b = new Brush(W, H);
        b.r(0, 0, W, 60, "#4a4a5c");
        for (let y = 0; y < 56; y += 28) for (let x = -((y / 28) % 2) * 30; x < W; x += 60) b.r(x, y, 58, 26, "#55566a").r(x, y, 58, 2, "#6c6d82").r(x, y + 25, 58, 1, "#3c3c4e");
        b.r(0, 56, W, 5, "#8d8e9c").r(0, 61, W, 14, "#2f2f40").r(0, 74, W, 3, "#1d1724");
        for (let i = 0; i < 20; i++) b.r((i * 47) % W, 63 + ((i * 5) % 10), 7, 1, "#3c4a46");
        return b;
      })();
      const b = new Brush(W, H);
      const time = t.reduced ? 0 : s.time;
      const swell = Math.sin(time * 1.1) * 3 - s.wave * 34;
      const top = Math.round(92 + swell);
      b.r(0, 76, W, H, "#141a2e");
      b.g.drawImage(quay.c, 0, 0, W, 77, 0, 0, W, 77);
      b.r(0, top, W, H - top, "#212b46");
      for (let r = 0; r < 14; r++)
        for (let x = -40; x < W; x += 52 + (r % 4) * 13) b.r(x + Math.sin(time * 0.6 + r) * 8 + ((r * 31) % 50), top + 4 + r * 6, 14 + ((r * 7) % 16), 1, r % 3 ? "#33415f" : "#5f7396");
      // The lamp behind them lies on it in pieces.
      for (let i = 0; i < 9; i++) b.r(168 + Math.sin(time * 2 + i * 1.7) * 5 - (i % 3), top + 5 + i * 7, 14 - (i % 3) * 3, 2, i % 2 ? "#b9853f" : "#e5a94f");
      for (let x = 0; x < W; x += 22) b.r(x + 2, top + Math.round(Math.sin(time * 1.6 + x * 0.09) * 1.5), 15, 1, "#c7cfd2");
      // Her hand, down to the water. Under it, it's only a colour.
      const e = s.k * s.k * (3 - 2 * s.k);
      const [x, y] = [138, 6 + e * 62 + Math.sin(time * 1.5) * 1.2 * (1 - e * 0.5)];
      theirs(b, "theresa", "flat", x, y, { turn: 171, k: 0.74 });
      const deep = y + 47 - top;
      if (deep > 0) {
        b.g.globalAlpha = 0.72;
        b.r(100, top + 2, 76, deep + 12, "#212b46");
        b.g.globalAlpha = 1;
        for (let i = 0; i < 2; i++) {
          const r = ((time * 0.6 + i / 2) % 1) * 30 + 10;
          b.g.globalAlpha = 1 - (r - 10) / 30;
          for (const side of [-1, 1]) b.r(x + side * r - 5, top + 3 + r / 7, 10, 1, "#dfe8ee");
          b.g.globalAlpha = 1;
        }
      }
      // And the other one, that he has hold of.
      const grip = s.held;
      theirs(b, "theresa", "offer", 88 - grip * 4, 14, { turn: -114, k: 0.62, shut: Math.round(grip * 7) / 10, flip: true });
      his(b, "hold", 12 + grip * 20, 58 - grip * 12, { turn: 60, k: 0.68 });
      g.drawImage(b.c, 0, 0);
      if (s.wave > 0.5) {
        g.fillStyle = "#e6f0f4";
        for (let i = 0; i < 40; i++) g.fillRect(Math.round(((i * 47) % W) + Math.sin(i) * 6), Math.round(top - 4 - ((i * 13) % 30) * (s.wave - 0.5)), 2, 2);
      }
    },
  };
  return it;
}
export function* touches(t) {
  const { me } = t;
  const p = t.company();
  yield t.goes(me, EDGE.x - 16, EDGE.y - 4, 70);
  me.face = "down";
  yield t.goes(p, EDGE.x + 14, EDGE.y - 4, 62);
  p.face = "down";
  t.look = { x: EDGE.x, y: EDGE.y + 6 };
  yield 1.6;
  yield t.says(p, "... Where does it stop?", "surprised");
  yield t.says(me, "It doesn’t. It just gets too far away.");
  yield 1.8;
  yield t.says(p, "And nobody’s built anything on it.", "calm");
  yield 1.2;
  yield t.says(p, "I’d like to touch it. Is that allowed?", "shy");
  yield t.says(me, "Give me your other hand.");
  yield pose(p, { squash: 9, lean: 5, walk: true }, 0.6);
  yield* bench(t, reaching(t));
  t.on.flag("th-sea");
  // It came up to meet her, and over the edge, and into two pairs of shoes.
  t.on.sound("splash");
  for (let i = 0; i < 5; i++) t.burst(EDGE.x - 30 + i * 14, EDGE.y + 8, "#cfe0ea");
  yield pose(p, { squash: 0, lean: -5, walk: true }, 0.14);
  t.cry(p, ["[surprised] My SHOES!"]);
  yield 1.4;
  yield t.says(me, "Mine as well.");
  yield 0.7;
  yield t.says(p, "It did that on PURPOSE!", "laughing");
  free(p);
  yield 2.2;
  yield t.says(p, "I’m going to stand here for one more minute. You needn’t say anything.", "calm");
  yield 4.5;
  yield t.says(p, "... There. Now I’ve got it. You can take me home.", "warm");
  t.look = null;
  p.face = "down";
}
export const sees = (t) => on(t, "t6-on") && !on(t, "th-sea") && t.vars.with === "theresa" && t.company()?.id === "theresa";
export const sea = {
  id: "the-sea", x: EDGE.x, y: EDGE.y - 4, reach: 46, first: true, mark: [EDGE.x, EDGE.y - 60], verb: "Stand by the water with her",
  gone: (s, t) => !sees(t),
  act: (s, t) => (t.direct(touches), ["step", null]),
};
