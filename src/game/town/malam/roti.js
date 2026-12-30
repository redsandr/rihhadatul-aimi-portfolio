// The fourth night, second half. Push. Fold. Turn it. Three times, and it can’t
// go wrong: it can only be held on to for too long.
import { bench, H, W } from "../bench.js";
import { Brush } from "../brush.js";
import { free } from "../selasa/gerak.js";
import { his, theirs } from "./lengan.js";
import { talks } from "./pintu.js";

const on = (t, f) => t.flags.has(f);
const BOARD = { x: 110, y: 90 };
const SAYS = {
  push: ["“Push. With the heel of your hand. No, love, you’re not apologising to it. PUSH.”", "“Push.”", "“Push. You’ve got it now.”"],
  fold: ["“Fold. The far side, over to you.”", "“Fold.”", "“Fold. There.”"],
  turn: ["“And turn it. A quarter, so it doesn’t get used to you.”", "“Turn it.”", "“Turn it. Last one.”"],
};
const HINT = {
  push: "Press down on it, and let go again.",
  fold: "Take the far edge, and pull it towards you.",
  turn: "Take hold of the side, and turn it round.",
};
const NEXT = { push: "fold", fold: "turn", turn: "push" };
const ease = (k) => k * k * (3 - 2 * k);
function kneading(t) {
  const s = { stage: "show", n: 0, k: 0, time: 0, flat: 0, fold: 0, turn: 0, spun: 0, held: 0, smooth: 0, grab: null };
  let board = null;
  const it = { auto: "done", from: { x: 128, y: 74 }, say: "“Like this. Push. Fold. Turn it.”", hint: "" };
  const begin = (stage) => {
    Object.assign(s, { stage, k: 0, held: 0, grab: null, tight: false });
    it.say = SAYS[stage][s.n];
    it.hint = s.n ? "" : HINT[stage];
  };
  const next = () => {
    t.on.sound("cloth");
    s.smooth += 1 / 9;
    if (s.stage === "turn" && ++s.n === 3) {
      s.stage = "rest";
      s.k = 0;
      it.hint = "";
      it.say = "Hers is a loaf. Mine’s a kind of event.";
      return;
    }
    begin(NEXT[s.stage]);
  };
  const back = (key, dt, by = 3) => (s[key] = Math.max(0, s[key] - dt * by));
  it.tick = (dt, hand) => {
    s.time += dt;
    s.k += dt;
    const near = Math.hypot((hand.x - BOARD.x) / 72, (hand.y - BOARD.y) / 48) < 1;
    if (s.stage === "show") {
      // She does the first one, so he has seen it.
      s.flat = Math.sin(Math.min(1, s.k / 1.1) * Math.PI);
      s.fold = s.k > 1.1 ? Math.sin(Math.min(1, (s.k - 1.1) / 1.1) * Math.PI) : 0;
      s.turn = s.k > 2.2 ? ease(Math.min(1, (s.k - 2.2) / 0.8)) : 0;
      if (s.k > 3.3) (s.turn = 0), s.spun++, begin("push");
    } else if (s.stage === "push") {
      if (hand.down && near) {
        s.held += dt;
        s.flat = Math.min(1, s.flat + dt * 1.9);
        if (s.held > 1.7 && !s.tight) (s.tight = true), (it.say = "“You’re strangling it. Let it go sooner.”");
      } else if (s.held > 0.3 && s.flat > 0.55) next();
      else (s.held = 0), back("flat", dt);
    } else if (s.stage === "fold") {
      back("flat", dt, 0.8);
      if (hand.down) {
        s.grab ??= hand.y;
        s.fold = Math.max(s.fold, Math.min(1, (hand.y - s.grab) / 34));
      } else {
        s.grab = null;
        if (s.fold > 0.85) return next();
        back("fold", dt);
      }
      if (s.fold >= 1) next();
    } else if (s.stage === "turn") {
      back("fold", dt, 2);
      if (hand.down) {
        s.grab ??= hand.x;
        s.turn = Math.max(s.turn, Math.min(1, Math.abs(hand.x - s.grab) / 46));
      } else (s.grab = null), s.turn < 0.85 && back("turn", dt);
      if (s.turn >= 0.98) (s.turn = 0), s.spun++, next();
    } else if (s.stage === "rest") {
      back("flat", dt), back("fold", dt);
      if (s.k > 3.6) it.over = "done";
    }
  };
  it.draw = (g, hand) => {
    board ??= (() => {
      const b = new Brush(W, H);
      b.r(0, 0, W, H, "#5c3a28");
      for (let y = 0; y < H; y += 27) {
        b.r(0, y, W, 1, "#8a5a3a").r(0, y + 25, W, 2, "#3f261c");
        for (let i = 0; i < 9; i++) b.r((i * 71 + y * 3) % W, y + 5 + ((i * 11) % 17), 12 + ((i * 7) % 18), 1, i % 2 ? "#6b442e" : "#50311f");
      }
      // Her cloth, with the red edge, pushed to one side. And flour everywhere.
      b.r(0, 0, W, 16, "#d8cdb6").r(0, 0, W, 13, "#efe6d2");
      for (let x = 2; x < W; x += 8) b.r(x, 13, 4, 4, "#b8493c");
      for (let i = 0; i < 260; i++) {
        const [a, r] = [i * 2.4, Math.sqrt(i / 260)];
        b.r(BOARD.x + Math.cos(a) * r * 92, BOARD.y + 6 + Math.sin(a) * r * 56, 1 + (i % 3), 1, i % 4 ? "#cbb79a" : "#f1e8d6");
      }
      return b;
    })();
    const b = new Brush(W, H);
    b.g.drawImage(board.c, 0, 0);
    const [f, o] = [ease(s.flat), ease(s.fold)];
    const squeeze = s.tight && s.stage === "push" ? Math.sin(s.time * 30) * (t.reduced ? 0 : 1) : 0;
    const [rx, ry] = [Math.round(42 + f * 14 + squeeze), Math.round(35 - f * 7 - o * 8)];
    const y = BOARD.y + Math.round(o * 5);
    const x = BOARD.x;
    b.g.globalAlpha = 0.4;
    b.ell(x + 2, y + 8, rx + 4, ry + 2, "#1d1724");
    b.g.globalAlpha = 1;
    const up = Math.round(9 - f * 6);
    b.ell(x, y, rx + 1, ry + 1, "#6e4c38").ell(x, y, rx, ry, "#b48c66").ell(x, y - up * 0.6, rx, ry - up * 0.6, "#cfab82").ell(x, y - up, rx - 2, ry - up, "#e6cba4").ell(x - 7, y - up - 5, Math.round(rx * 0.6), Math.round(ry * 0.42), "#f3e0c0");
    // What it looks like tells you how far it is: first it’s all creases.
    const a = (s.spun + ease(s.turn)) * (Math.PI / 2);
    for (let i = 0; i < 7; i++) {
      if (i / 7 < s.smooth) continue;
      const w = a + i * 0.9;
      const [c, d] = [Math.cos(w), Math.sin(w)];
      for (let q = 0; q < 12; q++) b.r(x + c * rx * (0.3 + q * 0.035) - d * (i % 3) * 3, y - 2 + d * ry * (0.3 + q * 0.035) + c * Math.sin(q / 2 + i), 1, 1, "#a87e5c");
    }
    if (f > 0.05) for (const dx of [-15, 21]) b.ell(x + dx, y - 3, Math.round(11 * f), Math.round(8 * f), "#cfab82").ell(x + dx, y - 1, Math.round(10 * f), Math.round(6 * f), "#dcbf98");
    if (o > 0.05) {
      // The far side, on its way over.
      const h = Math.round(ry * 0.9 * o);
      b.ell(x, y - ry + h, Math.round(rx * 0.82), Math.max(3, Math.round(9 + o * 5)), "#a87e5c").ell(x, y - ry + h - 2, Math.round(rx * 0.8), Math.max(3, Math.round(8 + o * 5)), "#f0dbb8");
    }
    if (s.stage === "show") {
      const [hx, hy] = [x + 4 + ease(s.turn) * 34, y - 48 + f * 14 + o * 20];
      theirs(b, "theresa", "flat", hx + 14, hy, { turn: 186, k: 0.72 });
      theirs(b, "theresa", "flat", hx - 26, hy + 2, { turn: 174, k: 0.72, flip: true });
    } else {
      // Two hands, one next to the other. Hers wait on the other side.
      theirs(b, "theresa", "flat", 196, 14, { turn: 204, k: 0.6 });
      const rest = s.stage === "rest" ? 1 : 0;
      const [hx, hy] = rest ? [150, 158] : [hand.x + 10, hand.y + 46 - f * 4];
      his(b, s.stage === "fold" && hand.down ? "hold" : "flat", hx + 14, hy, { t, turn: 6, k: 0.72, flip: true });
      his(b, s.stage === "fold" && hand.down ? "hold" : "flat", rest ? 70 : hx - 26, hy + 3, { t, turn: -6, k: 0.72 });
    }
    g.drawImage(b.c, 0, 0);
  };
  return it;
}

const JAR = `[excited] Candlenut! He never TOLD you?
  > He made me turn round while he filled it.
  [surprised] ... And the sugar. He’s let it go too far on purpose, and then stopped.
  > He says that’s the whole secret. When to stop.
  [calm] It’s the same with bread. My mother used to say, anybody can start a loaf.
  [warm] Come here. Wash your hands. You’re making the next one.
  > I’ve never made...
  [calm] I know. Come and stand here.`;
const LOAF = `[curious] What are you putting off, Sebas?
  > Sorry?
  [calm] You knead like somebody who’s putting something off. I’ve got four days in every loaf. I know what it looks like.
  ? Nothing. Work. => [calm] Mm. Work.
  ? I’ll tell you. Not tonight. => [warm] Then I’ll ask you not tonight.
  > How do I know when it’s done?
  [calm] You don’t. You stop, and you wait, and you find out in the morning. That’s why nobody likes baking.
  [warm] I’ll bake yours next to mine. Don’t look at me like that. They all come out bread.
  > (She cut me a slice of the last one, and had the crust herself, standing up, with one eye on the oven. I thought: somebody ought to ask her. Then it was in my mouth.)
  > Theresa, I...
  [calm] Mm?
  > ... need a spoon.
  [warm] It’s in your hand, love.
  + t7`;
export const bakes = (t, id) => (id === "theresa" && t.sceneId === "mill" && on(t, "t7-taste") && !on(t, "t7") ? bread : null);
function* bread(t) {
  const { me } = t;
  const was = t.people().find((p) => p.id === "theresa");
  const p = t.actor("theresa", was.x, was.y, { face: t.toward(was) });
  me.face = t.toward(me, p);
  if (!on(t, "t7-pot")) {
    yield* talks(t, p, JAR);
    t.on.flag("t7-pot");
  }
  // To the table, one on each side of the corner.
  if (p.sit) Object.assign(p, t.free(p.x, p.y + 14), { sit: null, above: 0 });
  const comes = t.goes(p, 540, 292, 74);
  yield t.goes(me, 500, 294, 78);
  yield comes;
  me.face = "up";
  p.face = "up";
  t.look = { x: 520, y: 262 };
  yield 0.5;
  yield* bench(t, kneading(t));
  p.face = "left";
  me.face = "right";
  yield 0.7;
  yield* talks(t, p, LOAF);
  t.on.flag("t7");
  free(me);
  t.look = null;
  t.hand("theresa", p.x, p.y);
}
