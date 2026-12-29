// Ten past two, and dinner is on the other side of a door. Nobody on this
// street has ever seen him. One of them knows his hand quite well.
import { canvas } from "../brush.js";
import { H, W } from "../bench.js";
import { SLEEVES } from "../../closeups.js";
import { hand } from "../../tangan.js";
import { seaside } from "../selasa/malam.js";
import { steam } from "../selasa/gerak.js";
import { LINE, clamp, ease, lerp, own } from "./layar.js";

const EYE = { x: 110, y: 80, r: 69 };
// The street as it is, before the glass gets hold of it.
const [SW, SH, SX, SY] = [240, 190, 120, 92];
const GROUND = 122;
// Who else is out at this hour. There's a gap, for whoever waits for it.
const WALKS = [{ id: "guard", from: 0.8, pace: 40, way: 1 }, { id: "courier", from: 11, pace: 92, way: -1 }];

// The bag, with the steam still in it.
export function bag(b, x, y, time, still, swing = 0) {
  x = Math.round(x + swing);
  y = Math.round(y);
  b.line(x - swing, y - 9, x - 8, y + 3, "#8a5a2e", 2).line(x - swing + 1, y - 9, x + 9, y + 3, "#8a5a2e", 2);
  b.r(x - 15, y + 2, 31, 33, LINE).r(x - 14, y + 3, 29, 31, "#c98a4b").r(x - 14, y + 3, 29, 2, "#e6b06c").r(x + 10, y + 5, 5, 29, "#a06a38").r(x - 14, y + 30, 29, 4, "#8a5a2e").r(x - 9, y + 13, 18, 11, "#eedcc0").tiny("SATE", x, y + 16, "#a8352a");
  for (const i of [-8, -3, 2, 6]) b.r(x + i, y - 5 - (i & 1), 1, 9, "#e7d8b8").r(x + i - 1, y - 1, 3, 4, "#7a3f24");
  if (!still) steam(b.g, x, y - 6, time, 4, 16);
}

const ASKS = [
  { ask: "“Satay! Ten past nine, on the dot! How many tonight?”", hint: "Tap for a finger. Then hold still.", kind: "count" },
  { ask: "“Extra sauce?”", hint: "Tap to turn your thumb over. Then hold still.", kind: "thumb" },
  { ask: "“You all right in there, boss? You never say anything.”", hint: "Thumb up, or thumb down.", kind: "thumb" },
];
const COUNT = ["", "“One! A light evening!”", "“Two! The usual. I knew it before I walked over.”", "“Three! Somebody’s hungry!”", "“Four! Is there somebody in there with you?”", "“FIVE! Is it a party? Nobody tells me about parties!”"];

export function door(t, keep) {
  const s = { stage: "eye", c: 0, lean: t.reduced ? 1 : 0, tilt: 8, pull: 0, held: false, walk: WALKS.map((w) => ({ ...w, step: 0, x: w.way > 0 ? -30 : 240 })), q: -1, n: 0, thumb: 1, wait: 0, out: 0, cook: 0, talk: 0, bag: 0, back: 0, coins: 0, spooked: 0, said: 0 };
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  const next = () => {
    s.q++;
    if (!ASKS[s.q]) {
      go("bag");
      it.hint = "";
      it.say = "“Hold still. ... There. Careful, it’s hot!”";
      return;
    }
    Object.assign(s, { n: 0, thumb: 0, wait: 0, talk: 1.6 });
    go("ask");
    it.say = ASKS[s.q].ask;
    it.hint = ASKS[s.q].hint;
  };
  const tap = () => {
    if (s.stage !== "ask" || s.c < 0.3) return;
    s.wait = 0;
    if (ASKS[s.q].kind === "count") (s.n = (s.n % 5) + 1), t.on.sound("finger", s.n - 1);
    else (s.over = s.thumb ? 0.14 : 0), (s.thumb = s.thumb === 1 ? -1 : 1), t.on.sound("turn");
  };
  const answer = () => {
    go("heard");
    s.talk = 1.8;
    it.hint = "";
    if (s.q === 0) (it.say = COUNT[s.n]), keep({ sate: s.n });
    if (s.q === 1) it.say = s.thumb > 0 ? "“Extra sauce! A man of principle!”" : "“No sauce? ... No. I don’t believe you. I’m putting it on the side.”";
    if (s.q === 2) {
      it.say = s.thumb > 0 ? "“Good! That’s what it said last week, too.”" : "“... Down? Do I come IN?”";
      keep({ thumb: s.thumb });
    }
  };
  const seen = () => s.walk.some((w) => s.c > w.from && w.x > 14 && w.x < 194);
  const it = {
    from: { x: 190, y: 74 },
    peek: s,
    say: "The satay’s here. There are people out there, though.",
    hint: "Wait till there’s nobody else. Then drag down to press the handle.",
    leave: "In a minute",
    options: () => (s.stage === "eye" && s.c > 11 ? [["open", "Open it a little"]] : s.stage === "bag" && s.bag >= 1 && !s.auto && !s.closed ? [["in", "Take it in"]] : []),
    pick(id) {
      if (id === "open" && !seen()) open();
      else if (id === "open") shy();
      if (id === "in") s.auto = true;
    },
    tick(dt, hand2) {
      s.c += dt;
      s.talk = Math.max(0, s.talk - dt);
      s.spooked = Math.max(0, s.spooked - dt);
      // He's as loud as his shirt.
      if (s.talk > 0.2 && (s.word = (s.word || 0) - dt) < 0) (s.word = 0.085 + Math.random() * 0.05), t.on.sound("voice", 170);
      const edge = hand2.down && !hand2.was;
      if (s.stage === "eye") {
        s.lean = clamp(s.lean + dt * (s.spooked > 1 ? -0.9 : 1.1), 0.72 * Math.min(1, s.lean * 2), 1);
        for (const w of s.walk) {
          if (s.c < w.from) continue;
          if (w.x < -40 || w.x > 250) continue;
          if (!w.heard && w.x > -20 && w.x < 230) t.on.sound(w.id === "courier" ? "jog" : "boots"), (w.heard = w.id === "courier" ? 0.95 : 1.5);
          w.heard = Math.max(0, (w.heard || 0) - dt);
          w.x += w.way * w.pace * dt;
          w.step += w.pace * dt;
        }
        if (edge) (s.held = true), (s.grab = hand2.y - s.pull);
        if (!hand2.down) s.held = false;
        const want = s.held ? clamp(hand2.y - s.grab, 0, 34) : 0;
        s.pull += clamp(want - s.pull, -dt * 160, dt * 130);
        if (s.pull > 30) seen() ? shy() : open();
      } else if (s.stage === "out") {
        s.lean = Math.max(0, s.lean - dt * 3.2);
        if (s.lean > 0 && !t.reduced) return;
        s.out = Math.min(1, s.out + dt * 1.5);
        s.cook = Math.min(1, s.cook + dt * 1.2);
        if (s.out >= 1 && s.cook >= 1) next();
      } else if (s.stage === "ask") {
        if (edge) tap();
        const set = ASKS[s.q].kind === "count" ? s.n : s.thumb;
        if (set) s.wait += dt;
        if (s.wait > 1.5) answer();
      } else if (s.stage === "heard") {
        if (s.q === 2 && s.thumb < 0 && s.c > 1.3) (s.thumb = 1), (it.say = "“Up! All right! Up is good!”"), (s.talk = 1.4), t.on.sound("turn");
        if (s.q === 0 && s.n === 5 && s.c > 2.2 && s.c - dt <= 2.2) it.say = "... There is one, actually. Saturday.";
        if (s.c > (s.q === 0 && s.n === 5 ? 4.6 : 2.6)) next();
      } else if (s.stage === "bag") {
        s.bag = Math.min(1, s.bag + dt * 0.8);
        if (s.bag >= 1 && !s.hung) {
          s.hung = true;
          t.on.sound("bag");
          it.hint = "Pull it back inside.";
        }
        if (!s.hung) return;
        if (edge) (s.held = true), (s.grab = hand2.x + s.back);
        if (!hand2.down) s.held = false;
        const want = s.held ? clamp(s.grab - hand2.x, 0, 130) : s.auto ? 130 : s.back;
        s.back += clamp(want - s.back, -dt * 40, dt * 120);
        if (s.coins > 1.5) s.cook = Math.max(0, s.cook - dt * 0.8);
        if (s.back > 34 && !s.coins) {
          s.coins = 0.01;
          it.say = "“Exact change! Always exact! Same time tomorrow, hand!”";
          s.talk = 2;
        }
        if (s.back > 104 && !s.closed) {
          s.closed = s.c;
          it.hint = "";
          t.on.sound("shut");
        }
        if (s.closed) (s.back = 130), s.c > s.closed + 1.8 && (it.over = "fed");
      }
      if (s.coins) {
        s.coins += dt;
        for (const i of [0, 1, 2]) if (s.coins > 0.38 + i * 0.14 && s.coins - dt <= 0.38 + i * 0.14) t.on.sound("coin1");
      }
    },
    draw(g) {
      const b = own(it, g);
      if (s.stage === "eye" || (s.stage === "out" && s.lean > 0 && !t.reduced)) return lens(b, g);
      outside(b);
    },
  };
  t.on.sound("lens");
  function shy() {
    if (s.spooked) return;
    Object.assign(s, { pull: 0, held: false, spooked: 1.6 });
    t.on.sound("slip");
    it.say = ["There’s somebody. I’ll wait.", "Not yet. They’d say good evening, and I’d have to say it back.", "In a second. When they’re past."][s.said++ % 3];
  }
  function open() {
    go("out");
    it.leave = "";
    it.say = it.hint = "";
    t.on.sound("handle");
    t.on.sound("latch");
    t.on.sound("creak");
  }

  // Through the little glass in the door: his own bit of street, and dinner.
  // A peephole is a tube with a very round lens at the end. The middle comes
  // closer, the edges bend away, and round it there is nothing at all.
  function lens(b, g) {
    const near = t.reduced ? 1 : ease(clamp(s.lean, 0, 1));
    const { x, y } = EYE;
    const r = Math.max(4, Math.round(EYE.r * near));
    // From a step back it's a hole in a door. Then it's all there is.
    b.r(0, 0, W, H, "#4a3026");
    for (let i = 0; i < W; i += 44) b.r(i, 0, 42, H, "#5a3a2f").r(i, 0, 1, H, "#6b4536").r(i + 41, 0, 1, H, "#3a2620").r(i + 9 + (i % 13), 0, 1, H, "#4f3329").r(i + 27, 0, 1, H, "#4f3329");
    b.ell(x, y, r + 7, r + 7, LINE).ell(x, y, r + 6, r + 6, "#8a6a3a").ell(x - 1, y - 1, r + 4, r + 4, "#c4a05a").ell(x, y, r + 3, r + 3, "#5a4327");
    if (near > 0.35) {
      const k = clamp((near - 0.35) / 0.5, 0, 1);
      for (const [far, c] of [[1, "#15111a"], [0.72, "#0e0b12"], [0.5, "#08060b"]]) b.ell(x, y, Math.round(r + 7 + (1 - k) * 4 + 0), Math.round(r + 7), c), (g.globalAlpha = k), b.r(0, 0, W, Math.round(y - r - 40 * far), c).r(0, Math.round(y + r + 40 * far), W, H, c).r(0, 0, Math.round(x - r - 40 * far), H, c).r(Math.round(x + r + 40 * far), 0, W, H, c), (g.globalAlpha = 1);
      if (k >= 1) b.r(0, 0, W, H, "#08060b").ell(x, y, r + 13, r + 13, "#0c0910").ell(x, y, r + 8, r + 8, "#120e17").ell(x, y, r + 4, r + 4, "#1c1620");
    }
    street();
    glass(g, x, y, r);
    // The rim catches a little of the lamp outside.
    for (let i = 0; i < 64; i++) {
      const a = 3.5 + i * 0.022;
      b.r(Math.round(x + Math.cos(a) * (r + 2)), Math.round(y + Math.sin(a) * (r + 2)), 1, 1, i > 14 && i < 50 ? "#c4a05a" : "#6b5230");
      if (i < 34) b.r(Math.round(x + Math.cos(a - 2.9) * (r + 2)), Math.round(y + Math.sin(a - 2.9) * (r + 2)), 1, 1, "#4a3a28");
    }
    // Nobody can look through one of these for long without blinking.
    const blink = t.reduced ? 0 : Math.max(0, 1 - Math.abs(((s.c + 2.2) % 5.6) - 5.2) / 0.13);
    if (blink > 0 && near > 0.9) {
      const lid = Math.round(ease(blink) * (r + 6));
      b.r(0, 0, W, y - r - 6 + lid, "#08060b").r(0, y + r + 6 - lid, W, H, "#08060b");
    }
  }
  // Everything out there, flat, a little wider than the glass can show.
  function street() {
    const v = (s.v ||= canvas(SW, SH));
    const q = v.getContext("2d", { willReadFrequently: true });
    const b = (s.vb ||= own({}, q));
    b.g = q;
    q.globalAlpha = 1;
    const sea = seaside();
    const [ox, oy] = [SX - 104, SY - 78];
    // Its own edge, carried on to the sides, and the pavement down to the door.
    q.drawImage(sea, 22, 12, 1, 116, 0, 12 + oy, 22 + ox, 116);
    q.drawImage(sea, W - 23, 12, 1, 116, W - 22 + ox, 12 + oy, SW, 116);
    q.drawImage(sea, 22, 12, W - 44, 116, 22 + ox, 12 + oy, W - 44, 116);
    b.r(0, 0, SW, 12 + oy, "#1c2240").r(0, 126 + oy, SW, SH, "#2b2f43");
    for (let i = 0; i < 5; i++) b.r(0, 131 + oy + i * i * 2, SW, 1, "#353a50");
    for (let i = -3; i < 5; i++) b.line(104 + ox + i * 34, 127 + oy, 104 + ox + i * 62, SH, "#353a50");
    q.globalAlpha = 0.12;
    b.ell(104 + ox, 124 + oy, 78, 16, "#ffce80");
    q.globalAlpha = 0.16;
    b.ell(104 + ox, 122 + oy, 50, 10, "#ffce80");
    q.globalAlpha = 1;
    for (const w of s.walk) {
      if (s.c < w.from) continue;
      const f = t.guest(w.id)[w.way > 0 ? "right" : "left"].fine;
      const img = f[Math.floor(((w.step % 38) / 38) * f.length) % f.length];
      q.drawImage(img, Math.round(w.x - img.width / 2) + ox, 106 - img.height + oy);
    }
    const x = 104 + ox;
    const ground = GROUND + oy;
    q.globalAlpha = 0.35;
    b.ell(x, ground, 15, 4, LINE);
    q.globalAlpha = 1;
    const cook = t.guest("cook").down[0];
    const bob = t.reduced ? 0 : Math.round(Math.sin(s.c * 2.1) * 0.6);
    q.drawImage(cook, 0, 0, cook.width, 40, Math.round(x - cook.width / 2), ground - cook.height + bob, cook.width, 40);
    q.drawImage(cook, 0, 40, cook.width, cook.height - 40, Math.round(x - cook.width / 2), ground - cook.height + 40, cook.width, cook.height - 40);
    // He's brought it himself. He always does.
    const [bx, by] = [x + 15, ground - 24 + bob];
    b.r(bx - 5, by, 12, 13, LINE).r(bx - 4, by + 1, 10, 11, "#c98a4b").r(bx - 4, by + 1, 10, 1, "#e6b06c").r(bx - 2, by + 5, 6, 3, "#eedcc0").r(bx - 1, by - 3, 1, 4, LINE).r(bx + 3, by - 3, 1, 4, LINE);
    if (!t.reduced) steam(q, bx + 1, by - 4, s.c, 3, 12);
  }
  // The lens itself, one pixel at a time: where on the street does this one look?
  function glass(g, x, y, r) {
    const n = r * 2 + 1;
    const from = s.v.getContext("2d").getImageData(0, 0, SW, SH).data;
    if (s.gn !== n) (s.gn = n), (s.gc = canvas(n, n));
    const q = s.gc.getContext("2d");
    const img = q.createImageData(n, n);
    const sway = t.reduced ? 0 : 1;
    const cx = SX + Math.sin(s.c * 0.7) * 2.2 * sway;
    const cy = SY + 4 + Math.sin(s.c * 1.3) * 1.2 * sway + s.pull * 0.35;
    const bend = (p) => EYE.r * (0.62 * p + 0.88 * p ** 3.4);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const [dx, dy] = [i - r, j - r];
        const p = Math.hypot(dx, dy) / (r + 0.3);
        if (p > 1) continue;
        const at = (j * n + i) * 4;
        const look = (k) => {
          const d = p ? (bend(p) * k) / (p * (r + 0.3)) : 0;
          const [u, v] = [clamp(Math.round(cx + dx * d), 0, SW - 1), clamp(Math.round(cy + dy * d), 0, SH - 1)];
          return (v * SW + u) * 4;
        };
        // Cheap glass: the colours come apart a little near the rim.
        const apart = p > 0.74 ? 0.022 : 0;
        const dim = p > 0.965 ? 0.22 : p > 0.92 ? 0.46 : p > 0.85 ? 0.68 : p > 0.76 ? 0.86 : 1;
        // Two reflections of the lamp: one long, one short, opposite each other.
        const a = Math.atan2(dy, dx);
        const shine = (p > 0.79 && p < 0.86 && a > -2.72 && a < -1.86) || (p > 0.72 && p < 0.75 && a > -2.5 && a < -2.1) ? 0.24 : p > 0.84 && p < 0.88 && a > 0.55 && a < 0.95 ? 0.14 : 0;
        for (const [c, k] of [[0, 1 + apart], [1, 1], [2, 1 - apart]]) img.data[at + c] = from[look(k) + c] * dim * (1 - shine) + 255 * shine;
        img.data[at + 3] = 255;
      }
    q.putImageData(img, 0, 0);
    g.drawImage(s.gc, x - r, y - r);
    g.globalAlpha = 0.4;
    for (const [a, c] of [[-0.42, 0.3], [0.5, -0.24], [0.16, 0.58]]) g.fillStyle = "#aeb4c8", g.fillRect(Math.round(x + a * r), Math.round(y + c * r), 1, 1);
    g.globalAlpha = 1;
  }

  // And from the other side: the green door, a gap, and a sleeve.
  function outside(b) {
    b.r(0, 0, W, H, "#46565a");
    for (let y = 0; y < H; y += 18) b.r(0, y, W, 1, "#3d4b50").r((y * 5) % 120 + 90, y + 8, 16, 1, "#526468");
    b.r(0, 142, W, 18, "#2f3542").r(0, 142, W, 1, "#565f6e").r(0, 150, W, 1, "#262b36");
    // The light over the door, in rings.
    for (const [r, a] of [[104, 0.07], [76, 0.09], [48, 0.12]]) (b.g.globalAlpha = a), b.ell(92, 20, r, r, "#ffce80");
    b.g.globalAlpha = 1;
    b.r(0, 0, 88, H, LINE).r(0, 0, 85, H, "#6d5f58").r(82, 0, 3, H, "#867870");
    const gap = s.closed ? 0 : Math.round(ease(s.out) * 26);
    b.r(0, 0, 78, H, "#0d0b13");
    const w = 77 - gap;
    b.r(0, 0, w, H, "#4f7f58").r(w - 2, 0, 2, H, "#8fbd84").r(w, 0, 1, H, LINE);
    for (const [y, h] of [[-6, 74], [84, 90]]) b.r(4, y, w - 22, h, "#3a6246").r(4, y, w - 22, 1, "#2a4a38").r(4, y + h - 1, w - 22, 1, "#79a873").r(22, y, 5, h, "#4f7f58");
    b.r(w - 13, 74, 6, 16, LINE).r(w - 12, 75, 4, 14, "#c4783a").r(w - 12, 75, 4, 2, "#f0a860");
    const slow = t.reduced ? 0 : 1;
    const wave = Math.sin(s.c * 2.4) * 0.8 * slow;
    // The other man: only an arm, bare past the elbow, and a very loud voice.
    const [cloth, cuff] = SLEEVES.cook;
    const reach = ease(clamp(s.cook, 0, 1));
    const give = s.stage === "bag" ? ease(clamp(s.bag, 0, 1)) : 0;
    const loud = s.talk > 0 ? slow : 0;
    const cx = lerp(292, 214, reach) - give * 38 + (s.hung ? Math.min(30, s.back * 0.7) : 0);
    const cy = 82 + Math.round(Math.sin(s.c * 13) * 1.4) * loud - give * 6 + (s.coins ? 26 : 0);
    const mine = { x: 80 + ease(s.out) * 46 - s.back, y: 92 + wave };
    const his = { skin: "brown", cloth: [[LINE, cuff[1], cuff[0], "#fff6e0"], [LINE, ...cloth]], cuff: false, short: 52, k: 1.06, flip: true };
    if (s.coins) {
      // Palm up for the change.
      hand(b, "offer", cx + 2, cy, { ...his, turn: 84, bent: -22 });
      for (let i = 0; i < 3; i++) {
        const k = clamp((s.coins - i * 0.14) * 2.6, 0, 1);
        if (!k) continue;
        const [x, y] = [Math.round(lerp(mine.x + 30, cx - 20 - i * 5, k)), Math.round(lerp(cy - 34, cy - 7 - (i & 1) * 2, k * k))];
        b.r(x - 1, y - 1, 7, 4, LINE).r(x, y, 5, 2, "#ffe2a0").r(x, y + 1, 5, 1, "#c4a05a");
      }
    } else {
      if (!s.hung) bag(b, cx - 23, cy + 24, s.c, t.reduced, Math.sin(s.c * 6) * 2 * loud);
      hand(b, "count", cx, cy, { ...his, turn: 78, bent: -20 });
    }
    // His own arm. It stops at the elbow, as far as anybody knows.
    if (mine.x > 24) {
      b.g.save();
      b.g.beginPath();
      b.g.rect(w, 0, W, H);
      b.g.clip();
      const taking = s.stage === "bag";
      const aim = taking ? 82 : ASKS[s.q]?.kind === "thumb" ? 78 : 8;
      s.tilt = t.reduced ? aim : s.tilt + clamp(aim - s.tilt, -7, 7);
      const k = clamp((s.tilt - 8) / 70, 0, 1);
      const bent = lerp(44, 66, k) - s.tilt;
      // The thumb goes past on its way over: for a moment, only a fist.
      s.over = Math.max(0, (s.over || 0) - 1 / 60);
      const shows = s.over > 0 || k < 0.7 ? 0 : s.thumb;
      if (s.hung) bag(b, mine.x + 21, mine.y + 22, s.c, t.reduced, Math.sin(s.c * 4) * 2 * slow);
      const pose = taking ? (s.hung ? "count" : "offer") : shows > 0 ? "up" : shows < 0 ? "down" : "count";
      hand(b, pose, mine.x, mine.y, { turn: s.tilt, bent, n: pose === "count" && !taking && ASKS[s.q]?.kind === "count" ? s.n : 0 });
      b.g.restore();
      b.r(w, 0, 1, H, LINE);
    }
    // How long he's held it like that.
    if (s.stage === "ask" && s.wait > 0) for (let i = 0; i < 5; i++) b.r(mine.x - 4 + i * 8, mine.y + 42, 6, 3, LINE).r(mine.x - 3 + i * 8, mine.y + 43, 4, 1, s.wait > i * 0.3 ? "#ffd98a" : "#5f5a6a");
  }
  return it;
}
