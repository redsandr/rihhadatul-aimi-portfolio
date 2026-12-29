// The mill, while it's still only a game on a television. It is the real mill:
// the same yard, table and stone, and the same Theresa, behind glass. She has
// things to do before he does. The one he steers there is Henry, who the game is
// about; Sebas is on the rug in front of the set. Henry pours one sack, because
// there is hardly any flour left, she gets a table ready, and then she asks him
// something. How she moves the plate comes back in opening.js.
import { Brush, canvas, sprite } from "../brush.js";
import { puppet } from "../puppet.js";
import { tilt } from "./gerak.js";
import { BASKET, PUSHED, STOOL, TABLE, baskets, hot, loaf, plates, serve, swayOf } from "../setting.js";
import { H, W } from "../bench.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LINE = "#1d1724";
// What the glass shows, and which piece of her yard that is.
const [GX, GY, GW, GH] = [16, 10, 164, 124];
const VY = 172;
// Her table first, then the stone, then her table again.
const [AT_STONE, AT_TABLE] = [394, 430];
// The hole in the stone, where the flour comes out, and where everything stands.
const HOLE = [452, 200];
const LIP = [472, 219];
const START = { x: 583, y: 291 };
const HIM = { x: 429, y: 238 };
const SACK = { x: 478, y: 242 };
const FEED = { x: 440, y: 249 };
const LOAVES = [[497, 251], [507, 249], [517, 252]];
// Where the one he steers can't walk: the table with its stool, and the stone.
const SOLID = [[466, 240, 580, 277], [424, 208, 486, 232], [430, 243, 450, 250]];
const sackOf = (full) => {
  const h = 6 + Math.round(full * 9);
  return sprite(17, 19, (b) => {
    b.ell(8, 18 - Math.round(h / 2), 6, Math.ceil(h / 2), "#c9b48c").r(3, 17 - h, 11, h, "#c9b48c").r(3, 17 - h, 2, h, "#e2d2ae").r(12, 17 - h, 2, h, "#9c8762");
    if (full < 1) b.r(3, 15 - h, 11, 3, "#e2d2ae").r(4, 16 - h, 9, 2, full > 0.05 ? "#f6f0e0" : "#5a4a38");
    else b.r(6, 14 - h, 5, 4, "#c9b48c").r(5, 17 - h, 7, 1, "#8a3f34").r(5, 13 - h, 7, 1, "#e2d2ae");
  });
};
const feedImg = () => sprite(21, 20, (b) => b.r(2, 6, 17, 13, "#a88a5a").r(2, 6, 3, 13, "#c9ab74").r(16, 6, 3, 13, "#7d6540").r(1, 4, 19, 4, "#d3b57a").r(3, 5, 15, 3, "#f0c96a").r(6, 4, 8, 1, "#ffe09a").r(3, 18, 15, 1, "#7d6540"));
const scoop = [0, 1].map((full) => sprite(16, 9, (b) => {
  b.r(1, 4, 5, 2, "#a5704a").r(6, 2, 9, 5, "#7a4a2a").r(6, 2, 9, 1, "#c08a5c").r(7, 6, 7, 1, "#5b3520");
  if (full) b.r(7, 1, 7, 2, "#f0c96a").r(9, 0, 4, 1, "#ffe09a");
}));
const POUR = { hand: [16, -47], lean: 5, squash: 0, legs: null };
const HOVER = { hand: [14, -43], lean: 3, squash: 0, legs: null };
const DIP = { hand: [13, -23], lean: 9, squash: 3, legs: null };
// Her hands: dusting herself off, and reaching over the table.
const PAT = { hand: [9, -19], lean: 3, squash: 1, both: true };
const OVER = { hand: [14, -18], lean: 8, squash: 2 };
const LOW = 0.4;
const HIGH = 0.74;

// The set itself, with whatever is on it: the same one as on his cabinet.
export const GLASS = [GX, GY, GW, GH];
export function set(b, view) {
  const { g } = b;
  b.r(0, 0, W, H, "#191420").r(3, 1, W - 6, H - 20, LINE).r(5, 3, W - 10, H - 24, "#2b2a33").r(5, 3, W - 10, 3, "#5f6679");
  b.r(GX - 4, GY - 3, GW + 8, GH + 7, LINE).r(GX - 2, GY - 1, GW + 4, GH + 3, "#0d0b13");
  g.drawImage(view, GX, GY);
  for (const [x, y, w, h] of [[GX, GY, 5, 1], [GX, GY, 1, 5], [GX + GW - 5, GY, 5, 1], [GX + GW - 1, GY, 1, 5], [GX, GY + GH - 1, 5, 1], [GX, GY + GH - 5, 1, 5], [GX + GW - 5, GY + GH - 1, 5, 1], [GX + GW - 1, GY + GH - 5, 1, 5]]) b.r(x, y, w, h, "#0d0b13");
  b.r(192, 18, 14, 14, LINE).r(193, 19, 12, 12, "#bd4a3c").r(193, 19, 12, 2, "#d97056").r(192, 42, 14, 8, LINE).r(193, 43, 12, 6, "#8b91a0").r(192, 58, 14, 8, LINE).r(193, 59, 12, 6, "#8b91a0");
  for (let y = 78; y < 124; y += 6) b.r(190, y, 18, 2, "#17161d");
  b.r(0, H - 18, W, 18, "#785044").r(0, H - 18, W, 1, "#c9946a").r(0, H - 4, W, 4, "#573b37").r(60, H - 14, 60, 8, LINE).r(61, H - 13, 58, 6, "#8fb0c8").r(66, H - 11, 20, 1, LINE);
  g.globalAlpha = 0.05;
  for (let i = 0; i < 4; i++) b.r(GX + 20 + i * 9, GY, 5, GH, "#fff");
  g.globalAlpha = 1;
}

const REST = { hand: [-1, -20], lean: 0, squash: 0 };
const stoolOf = (mill) => mill.items.find((i) => i.hers && i.x === STOOL.x).img;

// What there is to ask her, with supper on the table. She answers either way.
const ASK = {
  day: ["Ask how her day was", "“I baked. I swept. Somebody came for flour and stayed to complain. So, a good one.”"],
  alone: ["Ask what she does when nobody comes", "“Then I put out one plate less. It’s not a sad thing, Henry. It’s only counting.”"],
};
// `back`: he comes back to it later the same evening, and the plate is still there.
export function telly(t, back = false) {
  const { mill } = t.scenes;
  const her = t.guest("theresa");
  const fig = (id, sheet, at, face) => ({ id, sheet, x: at.x, y: at.y, face, step: 0, homeX: at.x });
  const he = fig("him", t.guest("henry"), back ? { x: 446, y: 286 } : START, back ? "right" : "left");
  const she = fig("theresa", her, { x: back ? TABLE.near : 530, y: TABLE.back }, back ? "down" : "right");
  const stool = stoolOf(mill);
  const arms = { hand: [13, -23], lean: 9, squash: 3 };
  const [full, feed] = [[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => sackOf(i / 8)), feedImg()];
  // Her errands, one after the other. Each says when it's done.
  const jobs = [];
  const s = { level: 0.22, fill: 0, clock: 0, turn: 0, stage: "menu", sack: { ...SACK }, bites: 0, said: [], wait: 0, grain: [], dust: [], load: 1, tip: 0, rest: 0, vx: AT_TABLE, loaves: LOAVES.map(([x, y]) => ({ x, y })), stool: STOOL.tucked, plate: TABLE.plate[0], low: TABLE.y - 4, speed: 0, talk: 0, flour: [] };
  if (back) Object.assign(s, { fill: 1, level: 0, load: 0, idle: true, vx: AT_TABLE, stool: STOOL.x, plate: TABLE.plate[1], low: TABLE.y, serve: 99, sack: { x: 458, y: 291 }, loaves: s.loaves.map((l) => ({ ...l, in: true })) });
  const view = canvas(GW, GH);
  const v = new Brush(1, 1);
  v.g = view.getContext("2d");
  v.g.imageSmoothingEnabled = false;
  const goes = (p, x, y, pace) => (dt) => {
    const [dx, dy] = [x - p.x, y - p.y];
    const d = Math.hypot(dx, dy);
    const go = Math.min(d, pace * dt);
    if (d < 0.5) return (p.step = 0), (p.on = false), true;
    Object.assign(p, { x: p.x + (dx / d) * go, y: p.y + (dy / d) * go, step: p.step + go, on: true });
    p.face = Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    return false;
  };
  const now = (f) => () => (f(), true);
  const waits = (sec) => (dt) => (sec -= dt) <= 0;
  // From how her arms are to how they should be. No jumps in between.
  const holds = (to, sec) => {
    let k = 0;
    let from = null;
    return (dt) => {
      from ||= { ...REST, ...she.act };
      k = Math.min(1, k + dt / sec);
      const e = k * k * (3 - 2 * k);
      const aim = to || REST;
      she.act = { hand: from.hand.map((v, i) => v + (aim.hand[i] - v) * e), lean: from.lean + (aim.lean - from.lean) * e, squash: from.squash + (aim.squash - from.squash) * e, both: (to || from).both };
      if (k >= 1 && !to) she.act = null;
      return k >= 1;
    };
  };
  const puff = (x, y, n) => {
    for (let i = 0; i < n; i++) s.flour.push({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 26, vy: 4 + Math.random() * 12, t: 0.5 + Math.random() * 0.5 });
  };
  const side = () => (she.face === "left" ? -1 : 1);
  // Flour off her apron. It never helps for long.
  const dusts = (n = 3) => [
    ...Array.from({ length: n }, (_, i) => [
      holds({ ...PAT, hand: [9, -25] }, 0.16),
      holds({ ...PAT, hand: [6, -17 + (i % 2) * 3] }, 0.12),
      now(() => (puff(she.x + side() * 7, she.y - 17, 5), t.on.sound("cloth"))),
    ]).flat(),
    holds(null, 0.25),
  ];
  // One loaf from the cloth into the basket.
  const stows = (l) => [
    goes(she, l.x + 15, TABLE.back, 52), now(() => (she.face = "left")),
    holds(OVER, 0.32), now(() => ((l.held = true), t.on.sound("step", "dirt"))), holds({ hand: [11, -26], lean: 0, squash: 0 }, 0.26),
    goes(she, BASKET.x - 15, TABLE.back, 46), now(() => (she.face = "right")),
    holds(OVER, 0.3), now(() => ((l.held = false), (l.in = true), t.on.sound("cloth"))), holds(null, 0.24),
  ];
  const smooths = () => [
    goes(she, 536, TABLE.back, 52), now(() => (she.face = "left")),
    ...[0, 1, 2].flatMap((i) => [holds({ ...OVER, hand: [15, -18 - (i % 2)] }, 0.28), holds({ ...OVER, hand: [8, -18], lean: 5 }, 0.28)]),
    holds(null, 0.24),
  ];
  // She looks up at whoever is at the stone, says it, and has her hands free
  // again. What she was doing waits exactly where it was.
  const looks = (line, sec = 1.7) => {
    let was;
    let left = sec;
    jobs.unshift((dt) => {
      was ??= (t.on.sound("tap"), (it.say = line), (s.talk = sec), she.face);
      Object.assign(she, { face: "left", on: false });
      if ((left -= dt) > 0) return false;
      she.face = was;
      return true;
    });
  };
  // The stool out, the plate over to his side. Then she only stands there.
  const laid = () => {
    const back = (p, x, pace) => (dt) => {
      const go = Math.min(p.x - x, pace * dt);
      p.x -= go;
      p.step += go;
      p.on = p.x - x > 0.4;
      s.stool = Math.min(s.stool, p.x + 16);
      return !p.on;
    };
    jobs.push(
      goes(she, 474, TABLE.back, 58), goes(she, 461, 268, 58), goes(she, STOOL.tucked - 16, 278, 58), now(() => (she.face = "right")),
      holds({ hand: [13, -17], lean: 8, squash: 4, both: true }, 0.35), now(() => t.on.sound("step", "wood")),
      back(she, STOOL.x - 16, 17), now(() => ((s.stool = STOOL.x), t.on.sound("land"))), holds(null, 0.3), waits(0.35),
      goes(she, 461, 266, 58), goes(she, 474, TABLE.back, 58),
      now(() => (s.clear = true)),
      goes(she, TABLE.far, TABLE.back, 62), now(() => (she.face = "left")),
      (dt) => {
        const k = s.serve || 0;
        if (k < PUSHED && k + dt >= PUSHED) t.on.sound("slide");
        const n = serve((s.serve = k + dt));
        const go = Math.abs(n.x - she.x);
        Object.assign(she, { x: n.x, y: n.y, act: n.act, on: go > 4 * dt, step: she.step + go });
        Object.assign(s, { plate: n.plate.x, low: n.plate.y, speed: n.speed });
        if (n.done) Object.assign(she, { x: TABLE.near, y: TABLE.back, act: null, on: false, step: 0 }), Object.assign(s, { plate: TABLE.plate[1], low: TABLE.y, speed: 0 });
        return n.done;
      },
      waits(0.3), now(() => ((she.face = "down"), (s.laid = 0.001))),
    );
  };
  const solid = (x, y) => x < 420 || x > 588 || y < 236 || y > 293 || SOLID.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
  // His own two feet, on somebody else's grass: towards the hand, or the way
  // the keys say. Nothing asks him to hurry, and she has her own evening.
  function comes(dt, hand) {
    s.wait += dt;
    const now = t.bench;
    if (s.near) return void (s.near(dt) && Object.assign(s, { stage: "pour", rest: 0 }) && Object.assign(he, { face: "right" }) && (it.hint = "Hold to pour. Let go before the stone chokes. Keep it in the light part."));
    if (s.wait > 4.5 && !it.hint) it.hint = "The grain’s by the stone. Walk him over whenever you like.";
    const keys = now?.byKey && (hand.dx || hand.dy);
    if (keys) s.to = { x: he.x + hand.dx * 30, y: he.y + hand.dy * 30 };
    else if (now?.byKey) s.to = null;
    else if (hand.down) s.to = now?.id === undefined ? { x: 444, y: 252 } : { x: hand.x - GX + s.vx, y: hand.y - GY + VY };
    if (now?.byKey) Object.assign(hand, { x: clamp(he.x - s.vx + GX, 20, W - 20), y: clamp(he.y - VY + GY, 20, H - 20) });
    he.on = false;
    if (s.to) {
      const [dx, dy] = [s.to.x - he.x, s.to.y - he.y];
      const d = Math.hypot(dx, dy);
      if (d < 2) s.to = null;
      else {
        const go = Math.min(d, 62 * dt);
        const was = [he.x, he.y];
        if (!solid(he.x + (dx / d) * go, he.y)) he.x += (dx / d) * go;
        // Along the table and round its corner, wherever he was sent behind it.
        else if (Math.abs(dy) < 6 || solid(he.x, he.y + Math.sign(dy) * go)) he.y += Math.min(go, Math.max(0, 279 - he.y));
        if (!solid(he.x, he.y + (dy / d) * go)) he.y += (dy / d) * go;
        else if (he.y >= 277 && he.x > 463 && s.to.y < 262 && s.to.x < 470 && !solid(he.x - go, he.y)) he.x -= go;
        const moved = Math.hypot(he.x - was[0], he.y - was[1]);
        he.on = moved > 0.05;
        he.step = he.on ? he.step + moved : 0;
        if (Math.abs(he.x - was[0]) > Math.abs(he.y - was[1]) * 0.9 && he.on) he.face = he.x > was[0] ? "right" : "left";
        else if (he.on) he.face = he.y > was[1] ? "down" : "up";
      }
    }
    if (!he.on) he.step = 0;
    s.vx += (clamp(AT_TABLE - (500 - he.x) * 0.6, AT_STONE, AT_TABLE) - s.vx) * (1 - Math.exp(-dt * 3));
    const d = Math.hypot(he.x - FEED.x, he.y - FEED.y);
    if (d < 46 && !s.hail && !s.talk) (s.hail = true), looks("“A little at a time. You’ve got all evening.”", 2.4);
    if (d < 21) s.near = goes(he, HIM.x, HIM.y, 50);
  }
  // Where the scoop ends, in the yard: that is where the grain comes from.
  const lip = () => {
    const a = s.tip;
    const low = [he.x + arms.hand[0] + arms.lean * 0.5, he.y + arms.hand[1] + arms.squash * 0.5];
    return [low[0] + Math.cos(a) * 11, low[1] + Math.sin(a) * 11 - 2];
  };
  const body = (p, time, nod) => {
    const n = p.sheet[p.face].fine?.length || 24;
    const k = p.on ? Math.floor(((p.step % 38) / 38) * n) % n : 0;
    if (p.sit) return { img: p.sheet.sitRight, x: p.x, y: p.y, z: p.y };
    if (p.act && (p.face === "left" || p.face === "right")) {
      const q = puppet(p, { kind: "pose", ...p.act, time }, { sheet: p.sheet, dir: p.face === "left" ? -1 : 1, time, fine: p.on ? k + 1 : null });
      return { ...q, y: q.y + 1 };
    }
    return { img: p.on ? p.sheet[p.face].fine[k] : p.sheet[p.face][0], x: p.x, y: p.y + nod, z: p.y };
  };
  if (!back) jobs.push(...dusts(4), ...stows(s.loaves[2]), ...dusts(2), ...stows(s.loaves[1]), ...smooths(), ...stows(s.loaves[0]));
  const it = {
    from: { x: START.x - AT_TABLE + GX, y: START.y - VY + GY },
    say: "Forty hours in this game, and I’ve hardly touched the story. I just help at the mill.",
    hint: "",
    leave: "Switch it off",
    left: "off",
    options() {
      if (s.stage === "menu") return [["go", "Continue"]];
      if (s.stage === "mail") return [["pause", "Pause"]];
      if (s.stage === "ask") return [["yet", "Not yet"], ["sit", "Sit down"]];
      if (s.stage === "back") return s.wait > 1.6 ? [["sit", "Sit down and eat"]] : [];
      if (s.stage === "eat" && s.wait > 2.4 && !s.talk) return [...Object.keys(ASK).filter((k) => !s.said.includes(k)).map((k) => [k, ASK[k][0]]), ...(s.said.length ? [["bye", "Finish the plate"]] : [])];
      return s.stage === "bye" && s.wait > 2.6 ? [["off", "Switch it off"]] : [];
    },
    pick(id) {
      if (id === "go") {
        t.on.sound("click");
        s.wait = 0;
        s.stage = back ? "back" : "come";
        if (back) return void looks("“There you are. It’s still warm.”", 2.2);
        // Hers first, then what she wants, then he is let go.
        looks("“One sack of wheat, by the stone. Would you? I’ll see to the table.”", 3.6);
        looks("“Henry! Good. Look at that. It’s all the flour I’ve got left.”", 3.4);
      } else if (back && id === "sit") {
        s.stage = "sits";
        s.off = [goes(he, STOOL.x - 12, STOOL.y + 4, 44), now(() => (Object.assign(he, { x: STOOL.x, y: STOOL.y + 1, face: "right", sit: "right", on: false }), t.on.sound("step", "wood")))];
      } else if (ASK[id]) {
        s.said.push(id);
        s.wait = 0;
        s.bites += 1;
        t.on.sound("spoon");
        looks(ASK[id][1], 4);
      } else if (id === "bye") {
        Object.assign(s, { stage: "bye", wait: 0, bites: 3 });
        t.on.sound("spoon");
        looks("“Same time tomorrow?”", 2.4);
      } else if (id === "off") {
        t.on.sound("click");
        it.over = "ate";
      } else if (id === "pause") {
        s.stage = "paused";
        s.wait = 0;
        it.say = "One second. I’ll be right back.";
        it.hint = "";
        t.on.sound("click");
      } else {
        // He gets as far as opening his mouth.
        s.answer = id;
        s.wait = 9;
      }
    },
    tick(dt, hand) {
      if (s.stage !== "paused") s.clock += dt;
      if (s.stage === "back") s.wait += dt;
      else if (s.stage === "sits") {
        if (s.off[0]?.(dt)) s.off.shift();
        if (!s.off.length) Object.assign(s, { stage: "eat", wait: 0 }), (it.say = "Henry gets to eat, anyway.");
      } else if (/eat|bye/.test(s.stage)) {
        const was = s.wait;
        s.wait += dt;
        if (s.stage === "bye" && was < 2.5 && s.wait >= 2.5) it.say = "She asks that every time. I know what comes after it, too. I still like it.";
      }
      if (s.stage === "come") comes(dt, hand);
      else if (s.stage === "pour") {
        // In goes what is in the scoop, and not a grain more. Then back to the sack.
        s.rest = hand.down ? 0 : s.rest + dt;
        if (s.load <= 0) s.dips = true;
        if (s.load >= 1) s.dips = false;
        const want = s.dips || (s.rest > 0.35 && s.load < 0.9) ? DIP : hand.down ? POUR : HOVER;
        const ease = 1 - Math.exp(-dt * 13);
        arms.hand = arms.hand.map((n, i) => n + (want.hand[i] - n) * ease);
        for (const k of ["lean", "squash"]) arms[k] += (want[k] - arms[k]) * ease;
        const there = Math.abs(arms.hand[1] - want.hand[1]) < 5;
        s.tip += ((want === POUR && there ? 0.95 : want === DIP ? 0.5 : 0) - s.tip) * (1 - Math.exp(-dt * 16));
        if (want === DIP && there) {
          if (s.load < 0.2 && !s.dug) (s.dug = true), t.on.sound("step", "dirt");
          s.load = Math.min(1, s.load + dt * 5);
        } else s.dug = false;
        const pour = want === POUR && s.tip > 0.6 && s.load > 0;
        if (pour) s.load -= dt / 1.25;
        s.level = clamp(s.level + (pour ? 0.52 : -0.27) * dt, 0, 1);
        const right = s.level > LOW && s.level < HIGH;
        s.turn += dt * (right ? 7 : s.level >= HIGH ? 1.4 : 3);
        if (pour) for (s.drip = (s.drip || 0) + dt * 70; s.drip > 1; s.drip--) {
          const [x, y] = lip();
          s.grain.push({ x: x + Math.random() * 2, y, vx: (HOLE[0] - x) * 5 + (Math.random() - 0.5) * 14, vy: 10, floor: HOLE[1] - 2 + Math.random() * 3 });
        }
        if (right) for (s.puff = (s.puff || 0) + dt * 44; s.puff > 1; s.puff--) s.dust.push({ x: LIP[0] + Math.random() * 2, y: LIP[1], vx: 12 + Math.random() * 12, vy: 20, floor: SACK.y - 10 });
        if (right) {
          s.fill += dt / 6;
          if (Math.floor(s.clock * 2.4) !== Math.floor((s.clock - dt) * 2.4)) t.on.sound("step", "dirt");
        } else if (s.level >= HIGH && Math.floor(s.clock * 1.4) !== Math.floor((s.clock - dt) * 1.4)) t.on.sound("knock");
        if (s.level >= HIGH && !s.talk && !s.easy && (s.over = (s.over || 0) + dt) > 0.35) (s.easy = true), looks("“Easy. We’re making flour, not weather.”", 2);
        if (s.fill >= 1) {
          s.fill = 1;
          t.on.sound("good");
          Object.assign(s, { stage: "table", wait: 0 });
          Object.assign(it, { hint: "", leave: "" });
          looks("“There. That’s bread until Friday. Thank you, Henry.”", 2.6);
          // What isn't in the basket yet goes in first. She finishes things.
          jobs.push(...dusts(2));
          laid();
        }
      } else if (s.stage === "table") {
        s.level = Math.max(0, s.level - dt * 0.5);
        s.wait += dt;
        // The scoop goes back into the grain, and he has his hands to himself.
        if (!s.idle) {
          const ease = 1 - Math.exp(-dt * 9);
          const to = s.wait < 0.7 ? DIP : REST;
          arms.hand = arms.hand.map((n, i) => n + (to.hand[i] - n) * ease);
          for (const k of ["lean", "squash"]) arms[k] += (to[k] - arms[k]) * ease;
          s.tip += ((s.wait < 0.7 ? 0.5 : 0) - s.tip) * ease;
          if (s.wait > 1.25) s.idle = true;
        }
        if (s.wait > 2.4) {
          s.vx = Math.min(s.clear ? AT_TABLE : 408, s.vx + dt * 24);
          if (!s.talk) it.say = "";
        }
        // He leaves the stone when she's done at the stool, and stands by it.
        if (s.clear && !s.off) s.off = [
          goes(he, 432, 256, 44), goes(he, 460, 254, 44), now(() => ((he.face = "right"), (s.carry = true), t.on.sound("cloth"))), waits(0.3),
          goes(he, 446, 286, 38), now(() => (he.face = "right")), waits(0.2), now(() => ((s.carry = false), Object.assign(s.sack, { x: 458, y: 291 }), t.on.sound("land"))),
        ];
        if (s.off?.length && s.off[0](dt)) s.off.shift();
        // First the plate, and long enough to see whose side it's on. Then this.
        if (s.laid && !s.off?.length && (s.laid += dt) > 1.7) {
          s.stage = "ask";
          s.wait = 0;
          s.talk = 2.4;
          t.on.sound("tap");
          it.say = "“Have you eaten?”";
        }
      } else if (s.stage === "ask") {
        // It never waits for the answer.
        s.wait += dt;
        if (s.wait > 3.2) {
          s.stage = "mail";
          t.on.sound("chime");
          it.say = "That’s work. “For tomorrow.” ... Only a quick look. Then tomorrow’s lighter.";
          it.hint = "";
        }
      } else if (s.stage === "paused" && (s.wait += dt) > 3.4) it.over = "paused";
      const still = s.stage === "menu" || s.stage === "paused";
      const job = still ? null : jobs[0];
      if (job?.(dt)) jobs.splice(jobs.indexOf(job), 1);
      // Nothing left to do, and he's still not done: the cloth, and then herself.
      if (!jobs.length && /come|pour/.test(s.stage)) jobs.push(...smooths(), ...dusts(2), waits(1.2));
      if (!jobs.length && s.stage === "eat") jobs.push(waits(2), ...dusts(2), goes(she, 536, TABLE.back, 40), goes(she, TABLE.near, TABLE.back, 40), now(() => (she.face = "down")));
      if (s.stage !== "paused") s.talk = Math.max(0, s.talk - dt);
      for (const p of s.flour) (p.x += p.vx * dt), (p.y += p.vy * dt), (p.vx *= 1 - dt * 2), (p.t -= dt);
      s.flour = s.flour.filter((p) => p.t > 0);
      for (const p of s.grain) {
        (p.vy += dt * 320), (p.x += p.vx * dt), (p.y += p.vy * dt);
        // With the stone full, the rest of it hops off.
        if (p.y < p.floor) continue;
        if (s.level >= HIGH && !p.hops) Object.assign(p, { hops: 1, vy: -50 - Math.random() * 40, vx: (Math.random() - 0.4) * 90, y: p.floor, floor: 224 + Math.random() * 6 });
        else p.gone = true;
      }
      for (const p of s.dust) (p.vy += dt * 220), (p.x += p.vx * dt), (p.y += p.vy * dt), (p.gone = p.y > p.floor);
      s.grain = s.grain.filter((p) => !p.gone);
      s.dust = s.dust.filter((p) => !p.gone);
    },
    draw(g) {
      const b = it.b || (it.b = Object.assign(new Brush(1, 1), { w: W, h: H }));
      b.g = g;
      const f = v.g;
      const time = s.clock;
      const VX = Math.round(s.vx);
      f.globalAlpha = 1;
      const bg = typeof mill.bg === "function" ? mill.bg(mill.state) : mill.bg;
      f.drawImage(bg, -VX, -VY);
      const things = [];
      for (const i of mill.items) {
        // The stool and the basket are hers to move, for as long as this lasts.
        if (i.hers || i.x < VX - 70 || i.x > VX + GW + 70 || i.y < VY || i.y > VY + GH + 60) continue;
        const img = typeof i.img === "function" ? i.img(mill.state, time, t) : i.img;
        if (img) things.push({ img, x: i.x, y: i.y, z: i.y + (i.above || 0) });
      }
      const pouring = s.stage === "pour" || (s.stage === "table" && !s.idle);
      const held = s.loaves.find((l) => l.held);
      if (pouring) he.act = { ...arms, paint: s.stage === "table" && s.wait > 0.7 ? null : (c, x, y, dir) => tilt(c, scoop[+(s.load > 0.15)], x, y, s.tip, 3, 5, dir) };
      else he.act = s.carry && he.face !== "up" && he.face !== "down" ? { hand: [11, -20], lean: -2, squash: 0, both: true } : null;
      if (she.act) she.act.paint = held ? (c, x, y) => c.drawImage(loaf, Math.round(x - 5), Math.round(y - 5)) : null;
      const her = body(she, time, 0);
      things.push(her);
      if (she.act?.over) things.push({ ...her, img: she.over, z: TABLE.z - 0.5 });
      things.push(body(he, time, 0));
      things.push({ img: feed, x: FEED.x, y: FEED.y, z: FEED.y }, { img: full[Math.min(8, Math.floor(s.fill * 8))], ...(s.carry ? { x: he.x + (he.face === "left" ? -9 : he.face === "right" ? 9 : 0), y: he.y - 13, z: he.y + 1 } : { ...s.sack, z: s.sack.y }) });
      things.push({ img: stool, x: Math.round(s.stool), y: STOOL.y, z: STOOL.y - 10 }, { img: baskets[s.loaves.filter((l) => l.in).length], ...BASKET, z: TABLE.z });
      for (const l of s.loaves) if (!l.held && !l.in) things.push({ img: loaf, x: l.x, y: l.y, z: TABLE.z });
      things.push({ img: s.bites ? (s.bites > 2 ? plates.done : plates.half) : hot(time, t.reduced ? 0 : s.speed, swayOf(s.serve || 0)), x: Math.round(s.plate), y: Math.round(s.low), z: TABLE.z + 1 });
      // What the stone does: three marks going round, and the heap round its hole.
      things.push({ z: 226.5, draw() {
        const [x, y] = [HOLE[0] - VX, HOLE[1] - VY];
        for (let i = 0; i < 3; i++) {
          const a = s.turn + (i * 6.283) / 3;
          v.r(x + Math.cos(a) * 15, y + Math.sin(a) * 4, 2, 2, Math.sin(a) > 0 ? "#e9dfc6" : "#7f7b72");
        }
        const heap = Math.round(clamp((s.level - 0.2) / 0.8, 0, 1) * 6);
        if (heap) v.ell(x, y, 3 + heap, 1 + (heap > 3), "#c99a48").r(x - heap, y - 1 - (heap > 3), heap * 2, 1, "#f0c96a");
        if (heap > 4) v.r(x - 2, y - 4, 5, 2, "#f0c96a");
      } });
      things.push({ z: 248, draw() {
        for (const p of s.grain) v.r(p.x - VX, p.y - VY, 1, 2, p.hops ? "#d8a850" : "#f0c96a");
        for (const p of s.flour) v.r(p.x - VX, p.y - VY, 1, 1, "#fbf6ea");
        for (const p of s.dust) v.r(p.x - VX, p.y - VY, 1, 2, "#fbf6ea");
      } });
      things.sort((p, q) => p.z - q.z);
      for (const q of things) {
        if (q.draw) q.draw();
        else f.drawImage(q.img, Math.round(q.x - q.img.width / 2 - VX), Math.round(q.y - q.img.height - VY) + (q.down || 0));
      }
      // The sort of drawing old games do on top of everything.
      if (s.stage === "pour") {
        const [x, y, h] = [GW - 20, 14, 70];
        v.r(x - 1, y - 1, 10, h + 2, LINE).r(x, y, 8, h, "#3a322c").r(x, y + Math.round(h * (1 - HIGH)), 8, Math.round(h * (HIGH - LOW)), "#d9b25a");
        v.r(x, y + Math.round(h * (1 - HIGH)), 8, 1, "#fff0b8").r(x, y + Math.round(h * (1 - LOW)), 8, 1, "#fff0b8");
        const top = y + Math.round(h * (1 - s.level));
        v.r(x + 2, top, 4, y + h - top, "#7a4a2a").r(x - 3, top - 1, 14, 3, LINE).r(x - 2, top, 12, 1, "#fffdfa");
      }
      // Whose voice that was: old games do it with a balloon.
      if (s.talk > 0) {
        const [x, y] = [Math.round(she.x - VX) + (she.face === "left" ? -14 : 13), Math.round(she.y - VY) - 64];
        v.r(x - 9, y, 19, 11, LINE).r(x - 8, y + 1, 17, 9, "#f3e6c8").r(x - 3 + (she.face === "left" ? 5 : -2), y + 10, 4, 3, LINE).r(x - 2 + (she.face === "left" ? 5 : -2), y + 9, 2, 3, "#f3e6c8");
        for (let i = 0; i < 3; i++) v.r(x - 5 + i * 5, y + 5 - (Math.floor(time * 6) % 3 === i ? 1 : 0), 2, 2, LINE);
      }
      // Where to go, for somebody who has only been looking. Which is fine.
      if (s.stage === "come" && s.wait > 5) {
        const [x, y] = [FEED.x - VX, FEED.y - 28 - VY + (Math.floor(time * 3) % 2)];
        v.r(x - 4, y, 9, 4, LINE).r(x - 3, y + 1, 7, 2, "#ffcf6b").r(x - 2, y + 4, 5, 2, LINE).r(x - 1, y + 3, 3, 2, "#ffcf6b").r(x, y + 6, 1, 1, LINE);
      }
      if (s.stage === "menu") {
        f.globalAlpha = 0.62;
        v.r(0, 0, GW, GH, "#141020");
        f.globalAlpha = 1;
        const [x, y] = [GW / 2 - 56, 38];
        v.r(x - 1, y - 1, 114, 44, "#8f765f").r(x, y, 112, 42, "#1f1a26").r(x, y + 21, 112, 20, "#4a3426").r(x + 5, y + 28, 4, 5, "#ffcf6b").r(x + 9, y + 30, 2, 1, "#ffcf6b");
        v.text("Henry, the mill", GW / 2, y + 3, 14, "#e9e6ee").text("Continue", GW / 2, y + 22, 16, "#fff0b8");
      }
      if (s.stage === "paused") {
        // Under the table, so that she and the plate are what's left on the screen.
        f.globalAlpha = 0.3;
        v.r(0, 0, GW, GH, "#141020");
        f.globalAlpha = 1;
        v.r(GW / 2 - 33, 103, 66, 19, LINE).r(GW / 2 - 32, 104, 64, 17, "#e9e6ee").r(GW / 2 - 31, 105, 62, 15, "#141020").text("PAUSED", GW / 2, 104, 16, "#e9e6ee");
      }
      f.globalAlpha = 0.16;
      for (let y = 0; y < GH; y += 2) v.r(0, y, GW, 1, "#0d0b13");
      f.globalAlpha = 1;
      set(b, view);
    },
  };
  it.peek = s;
  return it;
}
