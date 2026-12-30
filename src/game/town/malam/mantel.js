// The fourth night, first half: a man in a hood. One place where he stands, one
// person who has seen him, one drawing, and one coat it could belong to.
import { bench, H, W } from "../bench.js";
import { Brush } from "../brush.js";
import { his } from "./lengan.js";
import { talks } from "./pintu.js";

const on = (t, f) => t.flags.has(f);
const looking = (t) => on(t, "sk-on") && !on(t, "sk") && !on(t, "w2");

// ----------------------------------------------------------- somebody who saw him
const SEEN = {
  nenek: `> Nek. The man who stands at the mailbox. Did you ever see him?
    [calm] The one with the hood. Some nights. Not every night.
    > What does he look like?
    [calm] Like somebody waiting for a bus, where there isn’t a bus.
    ? Did you see his face? => [calm] A coat. A hood on it. I’ve got old eyes, nak, I see coats.
    ? What does he do? => [calm] He stands there. Then he goes home. I look at my knitting.
    (She looked at my sleeve for a bit, and counted her stitches again.)
    [warm] It wants drying, that coat. Tell your detective that.
    + sk-2`,
  fisher: `> The one at the red box. You said most nights.
    [calm] Hm.
    > Somebody’s asked me to ask. What did you see?
    [calm] Coat. Hood.
    ? Anything else? => [calm] Wet. He’d been standing a while.
    ? Tall? Short? => [calm] Middling. They’re all middling, from behind.
    [calm] I’d know the coat. I wouldn’t know the man.
    + sk-2`,
};
export const witness = (t, id) =>
  looking(t) && !on(t, "sk-2") && SEEN[id] && t.sceneId === "street"
    ? function* (t) {
        const p = t.people().find((q) => q.id === id);
        t.me.face = t.toward(t.me, p);
        yield* talks(t, p, SEEN[id]);
      }
    : null;

// ----------------------------------------------- the drawing, and what it fits on
// The middle of the hood on the stand: that’s where a face would be.
const HOOD = { x: 74, y: 52 };
const FACE = { w: 58, h: 60 };
function matching(t) {
  const s = { x: 160, y: 96, held: false, k: 0, on: 0, time: 0, drip: 0 };
  const img = new Image();
  img.src = t.headOf("sebas", "calm");
  let wall = null;
  let page = null;
  const it = {
    auto: "fits",
    say: "It’s only a coat on a stand. Everybody’s got a coat on a stand.",
    hint: "Hold the drawing up against it.",
    from: { x: 164, y: 118 },
    leave: "Not now",
    left: "left",
    options: () => (s.done > 1.6 ? [["fold", "Fold the drawing up"]] : []),
    pick: () => (it.over = "fits"),
    tick(dt, hand) {
      s.time += dt;
      if (s.done !== undefined) {
        s.done += dt;
        s.x += (HOOD.x - s.x) * Math.min(1, dt * 9);
        s.y += (HOOD.y - s.y) * Math.min(1, dt * 9);
        if (s.done > 1.6 && it.say.startsWith("...")) it.say = "It’s got my shoulders. A lot of people have got shoulders.";
        return;
      }
      if (hand.down && !s.held && Math.abs(hand.x - s.x) < 38 && Math.abs(hand.y - s.y) < 42) (s.held = true), (s.grab = [s.x - hand.x, s.y - hand.y]);
      if (!hand.down) s.held = false;
      if (s.held) {
        s.x += (hand.x + s.grab[0] - s.x) * Math.min(1, dt * 14);
        s.y += (hand.y + s.grab[1] - s.y) * Math.min(1, dt * 14);
      }
      const off = Math.hypot(s.x - HOOD.x, s.y - HOOD.y);
      s.on = off < 11 ? s.on + dt : 0;
      if (off < 40 && !s.near) (s.near = true), (it.say = "The hood’s the same. A hood’s a hood.");
      if (s.on > 0.55) {
        s.done = 0;
        s.held = false;
        t.on.sound("paper");
        Object.assign(it, { say: "...", hint: "", leave: "" });
      }
    },
    draw(g, hand) {
      wall ??= (() => {
        const b = new Brush(W, H);
        b.r(0, 0, W, H, "#3d3440");
        for (let x = 0; x < W; x += 22) b.r(x, 0, 1, H, "#352c38").r(x + 11, 0, 1, H, "#433a47");
        b.r(0, 138, W, 3, "#241d28").r(0, 141, W, 19, "#4a3228").r(0, 141, W, 1, "#6d4a38");
        // The stand. Its arm goes through both shoulders.
        b.r(70, 8, 9, 134, "#1d1724").r(71, 8, 7, 134, "#4a2f22").r(71, 8, 2, 134, "#6e4730").r(46, 136, 58, 6, "#1d1724").r(47, 137, 56, 4, "#6e4730");
        const coat = (x0, x1, y, c) => b.r(x0, y, x1 - x0, 1, c);
        for (let y = 62; y < 134; y++) {
          const w = y < 76 ? 20 + (y - 62) * 1.5 : 41 + (y - 76) * 0.06;
          coat(74 - w - 1, 74 + w + 1, y, "#0f0e13");
          coat(74 - w, 74 + w, y, "#23262f");
          coat(74 - w, 74 - w + 7, y, "#2f343f");
          coat(74 + w - 10, 74 + w, y, "#1b1d25");
        }
        // Sleeves, a zip, and the bottom edge that is still wet.
        b.r(44, 82, 1, 50, "#0f0e13").r(103, 82, 1, 50, "#0f0e13").r(73, 78, 2, 56, "#0f0e13").r(74, 78, 1, 56, "#4d5462");
        b.r(33, 133, 83, 2, "#0f0e13").r(34, 124, 81, 9, "#191b23");
        for (let i = 0; i < 9; i++) b.r(38 + i * 8.6, 119 + ((i * 5) % 6), 3, 8, "#191b23");
        b.r(52, 98, 14, 1, "#3a404d").r(84, 98, 14, 1, "#14151b");
        // The hood, up, and nobody in it.
        for (let y = 14; y < 78; y++) {
          const k = (y - 46) / 33;
          const w = 34 * Math.sqrt(Math.max(0, 1 - k * k)) * (y > 46 ? 1 - (y - 46) / 190 : 1);
          coat(74 - w - 1, 74 + w + 1, y, "#0f0e13");
          coat(74 - w, 74 + w, y, y < 24 ? "#343a46" : "#2a2e39");
          const v = 24 * Math.sqrt(Math.max(0, 1 - ((y - 50) / 26) ** 2));
          if (y > 25 && y < 76) coat(74 - v, 74 + v, y, "#0d0c11");
        }
        return b;
      })();
      if (!page && img.width) {
        page = new Brush(FACE.w, FACE.h);
        page.r(0, 0, FACE.w, FACE.h, "#1d1724").r(1, 1, FACE.w - 2, FACE.h - 2, "#e9dfc6");
        for (let y = 8; y < FACE.h; y += 8) page.r(4, y, FACE.w - 8, 1, "#d8c9a4");
        const q = page.g;
        q.save();
        q.filter = "grayscale(1) contrast(1.5)";
        q.globalCompositeOperation = "multiply";
        q.drawImage(img, 3, 6, 52, 52);
        q.restore();
        // It has been a menu, and it has been folded.
        page.r(29, 1, 1, FACE.h - 2, "#cfc09c");
      }
      g.drawImage(wall.c, 0, 0);
      const b = new Brush(W, H);
      if (!t.reduced) {
        const f = (s.time * 0.55) % 1;
        b.r(58, 135 + f * f * 9, 1, 2, "#8fa3b8");
        if (f > 0.9) b.r(55, 145, 7, 1, "#8fa3b8");
      }
      b.r(50, 145, 26, 2, "#38261f");
      const [x, y] = [Math.round(s.x), Math.round(s.y)];
      if (page) b.g.drawImage(page.c, x - FACE.w / 2, y - FACE.h / 2);
      const grip = s.held || s.done !== undefined;
      his(b, grip ? "hold" : "flat", grip ? x + 24 : hand.x + 8, grip ? y + 50 : hand.y + 36, { turn: grip ? -18 : -12, k: 0.6 });
      g.drawImage(b.c, 0, 0);
    },
  };
  return it;
}
export function* compares(t) {
  yield t.goes(t.me, 212, 338, 70);
  t.me.face = "up";
  yield 0.5;
  if ((yield* bench(t, matching(t))) !== "fits") return;
  t.on.flag("sk-3");
  yield 1;
  yield t.says(t.me, "It’s wet. There’s a very ordinary reason, and I’ll think of it on the way.");
}
export const clues = {
  street: {
    id: "clue-box", x: 492, y: 418, reach: 34, first: true, mark: [492, 346], verb: "See where he stands",
    gone: (s, t) => !looking(t) || on(t, "sk-1"),
    act: (s, t) => (t.on.flag("sk-1"), ["step", "Two worn places, right in front of the box, side by side. He stands with his feet together. ... My shoes fit. It’s a common size."]),
  },
  home: {
    id: "clue-hook", x: 212, y: 322, reach: 34, first: true, mark: [206, 262], verb: "Hold the drawing up against the coat",
    gone: (s, t) => !looking(t) || !on(t, "sk-draw") || on(t, "sk-3"),
    act: (s, t) => (t.direct(compares), [null, null]),
  },
};
