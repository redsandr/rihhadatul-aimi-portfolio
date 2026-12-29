// The corner shop's envelope: what they paid for this month's stock. Every
// receipt in there wants something else: to be smoothed out, to be held against
// the light, to find its other half, to be peeled off its neighbour. The sixth
// one isn't in the envelope. Then they go beside the shop's own book, which has
// one of them in it twice.
import { Brush, random } from "../brush.js";
import { H, W } from "../bench.js";
import { letters } from "../rabu/huruf.js";

const PAPER = ["#8f7f68", "#c9b894", "#e4d6b4", "#f3e9cf"];
const INK = "#4a3b3a";
// What is on them. The page he checks it all against adds up the same six.
export const SHOP = "Toko Makmur";
export const SLIPS = [
  { no: 116, shop: "GROSIR", item: "Beras x4", price: 280 },
  { no: 118, shop: "AGEN", item: "Minyak x6", price: 108 },
  { no: 117, shop: "PASAR", item: "Gula x10", price: 150 },
  { no: 119, shop: "GROSIR", item: "Kopi x12", price: 24 },
  { no: 120, shop: "GROSIR", item: "Teh x6", price: 18 },
  { no: 121, shop: "PASAR", item: "Telur x2", price: 56 },
];
export const money = (n) => `${n}.000`;
export const total = SLIPS.reduce((sum, s) => sum + s.price, 0);
// The one that had faded is the one somebody wrote down again, to be sure.
export const twice = SLIPS[1];
export const booked = total + twice.price;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const [PW, PH] = [80, 88];
// One receipt, printed as hard as `ink` says: 0 is gone, 1 is new.
export function slip({ no, shop, item, price }, ink = 1, tint = PAPER) {
  const b = new Brush(PW, PH);
  b.r(0, 0, PW, PH - 3, tint[2]).r(0, 0, PW, 1, tint[3]).r(0, 0, 1, PH - 3, tint[3]).r(PW - 2, 0, 2, PH - 3, tint[1]);
  for (let x = 0; x < PW; x += 6) b.r(x, PH - 3, 4, 1, tint[2]).r(x + 1, PH - 2, 2, 1, tint[2]);
  const mix = (a, z) => {
    const at = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
    return `rgb(${[0, 1, 2].map((i) => Math.round(at(a, i) + (at(z, i) - at(a, i)) * ink)).join()})`;
  };
  const [dark, soft] = [mix(tint[2], INK), mix(tint[2], "#9a8772")];
  if (shop) b.text(shop, PW / 2, 8, 13, dark);
  b.r(8, 25, PW - 16, 1, soft);
  if (item) b.text(item, PW / 2, 32, 14, dark);
  b.text(money(price), PW / 2, 52, 16, dark);
  b.r(8, 70, PW - 16, 1, soft);
  if (no) b.text(`No. ${no}`, PW / 2, 70, 13, dark);
  else b.r(8, 76, 26, 1, soft).r(8, 79, 18, 1, soft);
  return b.c;
}
// The desk from above, with the lamp in one corner and the box in the other.
const LAMP = { x: 40, y: 34 };
const BOX = { x: 34, y: 128 };
const SPIKE = { x: 192, y: 120 };
let top;
const desk = () =>
  (top ??= (() => {
    const b = new Brush(W, H);
    const wood = ["#5b3a32", "#6d483c", "#785044", "#87604e"];
    b.r(0, 0, W, H, wood[1]);
    const r = random(12);
    for (let y = 0; y < H; y += 20) {
      b.r(0, y, W, 19, wood[y % 40 ? 1 : 2]).r(0, y, W, 1, wood[3]).r(0, y + 19, W, 1, wood[0]);
      for (let i = 0; i < 9; i++) b.r(r() * W, y + 4 + r() * 12, 8 + r() * 26, 1, r() > 0.5 ? wood[0] : wood[3]);
    }
    // The light falls in rings, and every ring is a flat colour.
    for (const [rad, a] of [[92, 0.1], [66, 0.12], [42, 0.16], [22, 0.2]]) {
      b.g.globalAlpha = a;
      b.ell(LAMP.x, LAMP.y, rad, rad, "#ffd58a");
    }
    b.g.globalAlpha = 0.22;
    for (let i = 0; i < 5; i++) b.r(W - 26 + i * 5, 0, 26 - i * 5, H, "#1d1430");
    b.g.globalAlpha = 1;
    return b.c;
  })());
const HEAD = ["#23413f", "#33605a", "#4f8a7c", "#7fb3a0"];
const lamp = (b) => b.line(0, 6, 22, 18, "#1d1724", 5).line(0, 7, 22, 19, "#5f6679", 3).ell(30, 22, 17, 13, "#1d1724").ell(30, 21, 16, 12, HEAD[1]).ell(27, 18, 11, 7, HEAD[2]).ell(24, 15, 5, 3, HEAD[3]).r(38, 32, 8, 2, "#ffe9ae");
const box = (b, left) => {
  const [x, y] = [BOX.x - 28, BOX.y - 18];
  for (let i = 0; i < left; i++) b.r(x + 6 + i * 10, y - 8 + (i % 2) * 4, 19, 20, "#1d1724").r(x + 7 + i * 10, y - 7 + (i % 2) * 4, 17, 18, PAPER[1 + (i % 3)]).r(x + 9 + i * 10, y - 4 + (i % 2) * 4, 10, 1, "#a8937a");
  b.r(x - 1, y - 1, 60, 42, "#1d1724").r(x, y, 58, 40, "#c79a5c").r(x, y, 58, 2, "#e0b878").r(x, y + 34, 58, 6, "#a87c44");
  b.line(x, y + 2, x + 29, y + 17, "#a87c44", 1).line(x + 57, y + 2, x + 29, y + 17, "#a87c44", 1).text("MAKMUR", x + 29, y + 20, 13, "#5b3a32");
};
const spike = (b, n) => {
  const { x, y } = SPIKE;
  b.ell(x, y + 26, 17, 6, "#1d1724").ell(x, y + 25, 16, 5, "#49332f").ell(x, y + 24, 12, 3, "#785044");
  for (let i = 0; i < n; i++) {
    const s = [-2, 3, -4, 2, 0, -1][i];
    b.r(x - 14 + s, y + 20 - i * 4, 28, 4, "#1d1724").r(x - 13 + s, y + 20 - i * 4, 26, 3, PAPER[2 + (i % 2)]).r(x - 13 + s, y + 22 - i * 4, 26, 1, PAPER[1]);
  }
  b.r(x - 1, y - 14, 3, 34 - n * 4, "#1d1724").r(x, y - 15, 1, 35 - n * 4, "#b4b9bc");
};

const MID = { x: 112, y: 78 };
// Crumpled up: every little square of it is somewhere else, and comes home.
function crumple(t) {
  const flat = slip(SLIPS[0]);
  const cell = 8;
  const r = random(7);
  const bits = [];
  for (let y = 0; y < PH; y += cell) for (let x = 0; x < PW; x += cell) bits.push({ x, y, a: r() * 6.28, d: 0.4 + r() * 0.6, s: r(), z: r() });
  bits.sort((a, b) => a.z - b.z);
  let [p, soft, scrub] = [0, 0, 0];
  return {
    hint: "Smooth it out. Rub back and forth.",
    tick(dt, hand) {
      if (hand.down && hand.was && dist(hand, MID) < 58) {
        const go = Math.min(14, Math.hypot(hand.dx, hand.dy));
        p = Math.min(1, p + go / 520);
        scrub += go;
        if (scrub > 34) (scrub = 0), t.on.sound("paper");
      }
      soft += (p - soft) * Math.min(1, dt * 9);
      return p >= 1 && soft > 0.985;
    },
    draw(b) {
      const k = 1 - ease(soft);
      for (const q of bits) {
        const [cx, cy] = [q.x + cell / 2 - PW / 2, q.y + cell / 2 - PH / 2];
        const len = Math.hypot(cx, cy) || 1;
        // The further out, the harder it was pulled in.
        const pull = 1 - 0.72 * k * Math.min(1, len / 26);
        const dx = cx * pull + Math.cos(q.a) * q.d * 6 * k;
        const dy = cy * pull * (1 - 0.12 * k) + Math.sin(q.a) * q.d * 6 * k;
        const [x, y] = [Math.round(MID.x + dx - cell / 2), Math.round(MID.y + dy - cell / 2)];
        if (k > 0.05) b.r(x + 1, y + 1, cell + 1, cell + 1, "#6f5f4c");
        b.g.drawImage(flat, q.x, q.y, cell, cell, x, y, cell + (k > 0.1 ? 1 : 0), cell + (k > 0.1 ? 1 : 0));
        if (k > 0.04) {
          b.g.globalAlpha = k * 0.6;
          b.r(x, y, cell, q.s > 0.5 ? 1 : 2, q.s > 0.5 ? PAPER[0] : PAPER[3]);
          if (q.s > 0.66) b.r(x, y, cell, cell, PAPER[0]);
          b.g.globalAlpha = 1;
        }
      }
      // It will never be quite flat again.
      b.g.globalAlpha = 0.5;
      if (k <= 0.1) b.line(MID.x - 30, MID.y - 20, MID.x + 12, MID.y - 6, PAPER[1]).line(MID.x - 6, MID.y + 30, MID.x + 28, MID.y + 2, PAPER[1]);
      b.g.globalAlpha = 1;
    },
  };
}
// Paper that has been in the sun. The print is still in there.
function faded(t) {
  const shades = [0, 0.15, 0.3, 0.5, 0.75, 1].map((ink) => slip(SLIPS[1], ink, ["#a49a88", "#d6cbb0", "#eee4ca", "#faf3df"]));
  const at = { ...MID };
  let [held, seen, off] = [false, 0, null];
  return {
    hint: "Blank. Carry it over to the lamp and hold it there.",
    tick(dt, hand) {
      if (hand.down && !hand.was && Math.abs(hand.x - at.x) < 36 && Math.abs(hand.y - at.y) < 46) (held = true), (off = [at.x - hand.x, at.y - hand.y]), t.on.sound("paper");
      if (!hand.down) held = false;
      if (held) Object.assign(at, { x: clamp(hand.x + off[0], 34, W - 34), y: clamp(hand.y + off[1], 40, H - 40) });
      const close = clamp(1 - (dist(at, { x: LAMP.x + 14, y: LAMP.y + 14 }) - 14) / 70, 0, 1);
      seen += clamp((close > 0.72 ? 1 : close * 0.55) - seen, -dt, dt * 0.7);
      return seen > 0.97;
    },
    draw(b) {
      const x = Math.round(at.x - PW / 2);
      const y = Math.round(at.y - PH / 2) - (held ? 3 : 0);
      b.g.globalAlpha = 0.35;
      b.r(x + 4, y + (held ? 9 : 4), PW, PH - 3, "#1d1430");
      b.g.globalAlpha = 1;
      b.img(shades[Math.round(seen * 5)], x, y);
      if (seen > 0.3) {
        b.g.globalAlpha = 0.16;
        b.r(x, y, PW, PH - 3, "#ffd58a");
        b.g.globalAlpha = 1;
      }
    },
  };
}
// In two halves. Three of the bottoms are from something else.
function torn(t) {
  const edge = (seed) => {
    const r = random(seed);
    const pts = Array.from({ length: 6 }, () => Math.round((r() - 0.5) * 18));
    return Array.from({ length: PW }, (_, x) => {
      const i = (x / (PW - 1)) * 5;
      const a = Math.floor(Math.min(4, i));
      return Math.round(pts[a] + (pts[a + 1] - pts[a]) * (i - a)) + (x % 3 === 0 ? 1 : 0);
    });
  };
  const cut = (img, line, up) => {
    const b = new Brush(PW, PH);
    for (let x = 0; x < PW; x++) {
      const y = 46 + line[x];
      if (up) b.g.drawImage(img, x, 0, 1, y, x, 0, 1, y), b.r(x, y - 1, 1, 1, "#fffaf0");
      else b.g.drawImage(img, x, y, 1, PH - y, x, y, 1, PH - y), b.r(x, y, 1, 1, "#fffaf0");
    }
    return b.c;
  };
  const [real, a, z] = [edge(31), edge(5), edge(18)];
  const whole = slip(SLIPS[2]);
  const upper = cut(whole, real, true);
  const wrong = (price, line) => cut(slip({ shop: "", item: "", price }), line, false);
  const parts = [
    { img: wrong(75, a), x: 44, y: 96 },
    { img: cut(whole, real, false), x: 178, y: 96, right: true },
    { img: wrong(12, z), x: 112, y: 138 },
  ].map((p) => ({ ...p, hx: p.x, hy: p.y }));
  const slot = { x: MID.x, y: MID.y - 18 };
  // Pieces are held by the middle of the bit that is left of them.
  const DOWN = 24;
  let [held, off, done, said] = [null, null, 0, 0];
  const it = {
    hint: "Torn in half. Find the bottom that fits the top.",
    tick(dt, hand) {
      if (done) return (done += dt) > 1.1;
      if (hand.down && !hand.was) {
        held = [...parts].reverse().find((p) => Math.abs(hand.x - p.x) < 36 && Math.abs(hand.y - p.y) < 24) || null;
        if (held) (off = [held.x - hand.x, held.y - hand.y]), parts.push(...parts.splice(parts.indexOf(held), 1)), t.on.sound("paper");
      }
      if (held) Object.assign(held, { x: clamp(hand.x + off[0], 20, W - 20), y: clamp(hand.y + off[1], 20, H - 8) });
      if (held && !hand.down) {
        const near = dist(held, { x: slot.x, y: slot.y + DOWN }) < 17;
        if (near && held.right) {
          Object.assign(held, { x: slot.x, y: slot.y + DOWN });
          t.on.sound("good");
          done = 0.01;
        } else if (near) {
          held.back = true;
          t.on.sound("paper");
          it.say = ["Close. Not this one’s other half, though.", "No. The tear doesn’t match."][said++ % 2];
        }
        held = null;
      }
      for (const p of parts)
        if (p.back) {
          p.x += (p.hx - p.x) * Math.min(1, dt * 8);
          p.y += (p.hy - p.y) * Math.min(1, dt * 8);
          if (dist(p, { x: p.hx, y: p.hy }) < 1) p.back = false;
        }
    },
    draw(b) {
      b.img(upper, slot.x - PW / 2, slot.y - PH / 2);
      for (const p of parts) {
        if (done && !p.right) b.g.globalAlpha = Math.max(0, 1 - done * 3);
        b.img(p.img, Math.round(p.x - PW / 2), Math.round(p.y - DOWN - PH / 2) - (p === held ? 3 : 0));
        b.g.globalAlpha = 1;
      }
      if (done > 0.25) b.r(slot.x - 9, slot.y - 6, 18, 12, "#1d1724").r(slot.x - 8, slot.y - 5, 16, 10, "#e8d9a0").r(slot.x - 8, slot.y - 5, 16, 1, "#fff6d0");
    },
  };
  return it;
}
// Two, and a cup of coffee between them. This one can't be hurried.
function stuck(t) {
  const under = slip(SLIPS[4]);
  const over = slip(SLIPS[3]);
  const ring = (g, y0) => {
    for (let a = 0; a < 6.28; a += 0.05) {
      const [x, y] = [MID.x + 12 + Math.cos(a) * 17, MID.y + 12 + Math.sin(a) * 15];
      if (y < y0) g.r(x, y, 2, 2, "#8a5f42");
    }
  };
  let [p, held, strain, grab, tears] = [0, false, 0, 0, 0];
  const it = {
    hint: "Two, stuck together. Take the bottom edge and peel upwards. Slowly.",
    tick(dt, hand) {
      const line = MID.y + PH / 2 - p * PH;
      if (hand.down && !hand.was && Math.abs(hand.x - MID.x) < 44 && hand.y > line - 26) (held = true), (grab = hand.y + p * PH * 1.15);
      if (!hand.down) held = false;
      if (held) {
        const want = clamp((grab - hand.y) / (PH * 1.15), 0, 1);
        const rush = (want - p) / Math.max(dt, 0.001);
        if (want > p) {
          const go = Math.min(want - p, dt * 0.62);
          p += go;
          if (Math.floor(p * 7) !== Math.floor((p - go) * 7)) t.on.sound("paper");
        }
        strain = clamp(strain + (rush > 1.5 ? dt * 3.2 : -dt * 1.6), 0, 1);
        if (strain >= 1) {
          Object.assign(this, { say: tears ? "Careful. It’s tearing." : "Slower. It’s only thin paper." });
          (strain = 0), (tears += 1), (held = false), (p = Math.max(0, p - 0.22));
          t.on.sound("bad");
        }
      } else strain = Math.max(0, strain - dt * 2);
      return p > 0.985;
    },
    draw(b) {
      const [x, y] = [MID.x - PW / 2, MID.y - PH / 2];
      b.img(under, x, y);
      ring(b, 999);
      const keep = Math.round(PH * (1 - p));
      const shake = strain > 0.4 && !t.reduced ? Math.round(Math.sin(t.time * 60)) : 0;
      if (keep > 0) b.g.drawImage(over, 0, 0, PW, keep, x + shake, y, PW, keep);
      ring(b, y + keep);
      if (p > 0.01) {
        // The part that has come loose, seen from the back.
        const curl = Math.min(keep + 40, Math.round(PH * p * 0.82) + 3);
        const up = y + keep - curl;
        b.g.globalAlpha = 0.3;
        b.r(x + 3, y + keep, PW - 2, 5, "#1d1430");
        b.g.globalAlpha = 1;
        b.r(x + shake - 1, up - 1, PW + 2, curl + 1, "#1d1724").r(x + shake, up, PW, curl, "#d3c4a2").r(x + shake, up, PW, 2, "#f3e9cf").r(x + shake, y + keep - 3, PW, 3, "#a8937a");
        for (let i = 0; i < 3; i++) if (curl > 12 + i * 12) b.r(x + 8 + shake, up + 7 + i * 12, PW - 24 - i * 9, 1, "#bdab86");
      } else b.r(x + PW - 9, y + PH - 9, 9, 6, "#d3c4a2").r(x + PW - 9, y + PH - 10, 9, 1, "#1d1724").r(x + PW - 10, y + PH - 9, 1, 6, "#1d1724");
    },
  };
  return it;
}

const STEPS = [
  [crumple, [0], "Rice, four sacks. This one’s been in somebody’s back pocket."],
  [faded, [1], "Cooking oil, number 118. You can only read it against the light."],
  [torn, [2], "Sugar. Torn in half, and they kept both halves."],
  [stuck, [3, 4], "Coffee and tea. Stuck together with coffee."],
];
// `from`: how many of the four he had already been through.
export function receipts(t, from, on) {
  let at = Math.min(from, STEPS.length);
  let [now, fly, wait] = [null, null, 0.35];
  const count = () => STEPS.slice(0, at).reduce((n, [, ids]) => n + ids.length, 0);
  const it = {
    from: { x: MID.x, y: MID.y + 20 },
    say: from ? "Where was I." : "One month of stock. It smells of rice and soap.",
    hint: "",
    leave: "Leave it for a minute",
    tick(dt, hand) {
      if (fly) {
        if ((fly.t += dt) > 0.55) {
          fly = null;
          on(at);
          wait = 0.5;
        }
        return;
      }
      if (!now) {
        if ((wait -= dt) > 0) return;
        if (at >= STEPS.length) return void (it.over = "empty");
        now = { ...STEPS[at], made: STEPS[at][0](t), t: 0, held: 0 };
        t.on.sound("paper");
        it.hint = now.made.hint;
        return;
      }
      if ((now.t += dt) < 0.35 && !t.reduced) return;
      if (!now.read) {
        if (now.made.tick(dt, hand)) {
          now.read = true;
          now.held = 0;
          t.on.sound("good");
          it.say = STEPS[at][2];
          it.hint = "Press to file it.";
        } else if (now.made.say) it.say = now.made.say;
        return;
      }
      // Read it first. It goes when he lets it, or after a while on its own.
      now.held += dt;
      if ((now.held > 0.5 && hand.down && !hand.was) || now.held > 6) {
        fly = { t: 0, ids: STEPS[at][1] };
        at++;
        now = null;
        it.hint = "";
        t.on.sound("stamp");
      }
    },
    draw(g) {
      const b = it.b || (it.b = Object.assign(new Brush(1, 1), { g, w: W, h: H }));
      b.g = g;
      b.img(desk(), 0, 0);
      box(b, Math.max(0, 4 - at - (now ? 1 : 0)) );
      spike(b, count() - (fly ? fly.ids.length : 0));
      if (now) {
        const k = t.reduced ? 1 : ease(Math.min(1, now.t / 0.35));
        g.save();
        g.translate(Math.round((BOX.x - MID.x) * (1 - k)), Math.round((BOX.y - MID.y) * (1 - k)));
        now.made.draw(b);
        g.restore();
      }
      if (fly) {
        const k = ease(Math.min(1, fly.t / 0.5));
        fly.ids.forEach((id, i) => {
          const x = MID.x + (SPIKE.x - MID.x) * k + i * 6 * (1 - k);
          const y = MID.y + (SPIKE.y - MID.y) * k - Math.sin(k * Math.PI) * 26;
          const h = Math.round(PH * (1 - k * 0.92));
          const w = Math.round(PW * (1 - k * 0.6));
          b.r(x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2, "#1d1724").r(x - w / 2, y - h / 2, w, h, PAPER[2]);
        });
      }
      lamp(b);
    },
  };
  return it;
}

// ------------------------------------------------- their book and their papers
// One receipt at a time next to the page. It has a number, and so has every
// line. The line that is left over at the end has a number he has seen before.
const LINES = [116, 117, 118, 119, 118, 120, 121];
const PAGE = { x: 94, y: 12, w: 104, h: 136 };
const rowY = (i) => PAGE.y + 20 + i * 13;
export function matching(t) {
  const s = { n: 0, ticks: [], c: 0, stage: "match", cut: 0, sum: booked, wrong: 0, in: 0 };
  const papers = SLIPS.map((x) => slip(x));
  const left = () => LINES.findIndex((_, i) => !s.ticks.includes(i));
  const it = {
    from: { x: 60, y: 120 },
    say: "Every receipt has a number. So does every line in their book.",
    hint: "Find this one in the book, and tap its line.",
    leave: "Later",
    left: "later",
    options: () => (s.stage === "ask" && s.c > 0.5 ? [["cut", "Cross out the second line"], ...(s.wrong < 0 ? [] : [["slip", "Write a receipt for it"]])] : s.stage === "done" && s.c > 1.2 ? [["shut", "Close the book"]] : []),
    pick(id) {
      if (id === "shut") return void (it.over = "found");
      if (id === "slip") {
        // Once, and it isn't on offer again.
        s.wrong = -1;
        t.on.sound("tap");
        it.say = "No. Nobody bought it twice. The paper’s right, it’s the book that isn’t.";
        return;
      }
      Object.assign(s, { stage: "cut", c: 0 });
      it.say = "";
      t.on.sound("typing");
    },
    tick(dt, hand) {
      s.c += dt;
      s.in = Math.min(1, s.in + dt * 4);
      if (s.stage === "cut") {
        s.cut = Math.min(1, s.cut + dt * 1.8);
        if (s.cut >= 1) s.sum = Math.max(total, s.sum - dt * 90);
        if (s.sum > total) return;
        Object.assign(s, { stage: "done", c: 0 });
        t.on.sound("good");
        it.say = `${money(total)}. Now the book says what the papers say.`;
        return;
      }
      if (!/match|extra/.test(s.stage) || !hand.down || hand.was || s.in < 0.6) return;
      const i = LINES.findIndex((_, k) => hand.x > PAGE.x - 6 && hand.x < PAGE.x + PAGE.w + 6 && Math.abs(hand.y - rowY(k) - 6) < 7);
      if (i < 0) return;
      if (s.stage === "extra") {
        if (i !== left()) return void ((it.say = "That one’s got its receipt."), t.on.sound("tap"));
        Object.assign(s, { stage: "ask", c: 0 });
        it.say = `${twice.no} again. The same number, the same oil. It faded, so somebody wrote it down twice.`;
        it.hint = "";
        it.leave = "";
        return void t.on.sound("tap");
      }
      const want = SLIPS[s.n].no;
      if (s.ticks.includes(i)) return void (it.say = "That line’s already got one.");
      if (LINES[i] !== want) return void ((it.say = `That’s ${LINES[i]}. I’m holding ${want}.`), t.on.sound("tap"));
      s.ticks.push(i);
      s.n += 1;
      s.in = 0;
      t.on.sound("ink");
      it.say = "";
      it.hint = s.n < 2 ? "And the next one." : "";
      if (s.n < SLIPS.length) return;
      Object.assign(s, { stage: "extra", c: 0 });
      it.say = "That’s all six of them. The book has seven lines.";
      it.hint = "One line has no receipt. Tap it.";
    },
    draw(g, hand) {
      const b = it.b || (it.b = Object.assign(new Brush(1, 1), { g, w: W, h: H }));
      b.g = g;
      b.text = (...a) => letters(b, ...a);
      b.img(desk(), 0, 0);
      const { x, y, w, h } = PAGE;
      b.r(x - 4, y - 5, w + 9, h + 9, "#1d1724").r(x - 3, y - 4, w + 7, h + 7, "#2f5148").r(x, y - 1, w + 2, h + 2, "#b99a76").r(x, y - 1, w, h, "#f1e6cb").r(x + 22, y - 1, 1, h, "#dba79a");
      b.text(SHOP, x + w / 2 + 6, y + 2, 13, "#8f765f");
      LINES.forEach((no, i) => {
        const o = SLIPS.find((q) => q.no === no);
        const ly = rowY(i);
        if (/match|extra/.test(s.stage) && hand && Math.abs(hand.y - ly - 6) < 7 && hand.x > x - 6) b.r(x, ly, w, 13, "#e4d5ae");
        if (/ask|cut|done/.test(s.stage) && i === left()) b.r(x, ly, w, 13, "#f3cf9a");
        b.r(x, ly + 13, w, 1, "#d9c9a6").text(String(no), x + 11, ly - 1, 13, "#4a3b3a").text(o.item, x + 26, ly - 1, 13, "#4a3b3a", "left").text(String(o.price), x + w - 18, ly - 1, 13, "#4a3b3a");
        if (s.ticks.includes(i)) b.line(x + w - 6, ly + 6, x + w - 4, ly + 9, "#33605a").line(x + w - 4, ly + 9, x + w, ly + 3, "#33605a");
        if (s.cut && i === left()) b.r(x + 2, ly + 6, Math.round((w - 4) * s.cut), 2, "#a8352a");
      });
      b.r(x + 24, y + 116, w - 24, 1, "#4a3b3a").text("Total", x + 27, y + 117, 14, "#4a3b3a", "left").text(money(Math.round(s.sum)), x + w - 28, y + 117, 14, s.stage === "done" ? "#33605a" : "#4a3b3a");
      // What he has been through lies on the left, and this one on top of it.
      for (let i = 0; i < s.n; i++) b.r(7 + (i % 2) * 2, 124 - i * 2, 82, 22, "#1d1724").r(8 + (i % 2) * 2, 125 - i * 2, 80, 20, PAPER[1 + (i % 3)]);
      if (s.n < SLIPS.length) {
        const k = t.reduced ? 1 : ease(s.in);
        const [px, py] = [9, Math.round(30 + (1 - k) * 70)];
        b.r(px - 1, py - 1, PW + 1, PH - 1, "#1d1724").img(papers[s.n], px, py);
      }
    },
  };
  it.peek = s;
  return it;
}
