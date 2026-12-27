// His own evening: a piece of string, the window, two games behind the work,
// and the total he already knows. The people out there and the people on the
// screens are the same figures as in the rest of the game, never other ones.
import { Brush, canvas, random } from "../brush.js";
import { H, W } from "../bench.js";
import { SLIPS, money, total } from "./kertas.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const LINE = "#1d1724";
const own = (it, g) => {
  const b = it.b || (it.b = Object.assign(new Brush(1, 1), { w: W, h: H }));
  b.g = g;
  return b;
};

// ---------------------------------------------------------------- the window
// Who goes by, when they go by, and what he decides they're called. He has
// never met any of them. He'll be wrong about all three.
export const PASSERS = [
  { id: "courier", pace: 74, way: 1, see: "Somebody’s running again.", names: ["the Runner", "the Late One", "the Thief"] },
  { id: "nenek", pace: 19, way: -1, see: "She’s taking her time. She always does.", names: ["the Landlady", "the General", "the Lady Who Knows"] },
  { id: "guard", pace: 31, way: 1, see: "He stops at every lamp and looks at it. Look.", names: ["the Inspector", "the Lamp Counter", "the Insomniac"] },
];
const dark = new Map();
const shadowOf = (img, id) => {
  if (dark.has(id)) return dark.get(id);
  const c = canvas(img.width, img.height);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "#131525";
  g.globalAlpha = 0.9;
  g.fillRect(0, 0, c.width, c.height);
  dark.set(id, c);
  return c;
};
// What's out there: the same evening as in the pane over his shelf.
const [L, R, T, B] = [22, W - 22, 12, 128];
let bg;
export const seaside = () =>
  (bg ??= (() => {
    const b = new Brush(W, H);
    // The same evening as in the pane over his shelf: sky, sea, the far side.
    const sky = ["#1c2240", "#232a4b", "#2c3355", "#39405f", "#4a4b68", "#5c586f"];
    sky.forEach((c, i) => b.r(L, T + i * 9, R - L, 9, c));
    const r = random(3);
    for (let i = 0; i < 26; i++) b.r(L + r() * (R - L), T + r() * 34, 1, 1, i % 4 ? "#8b91b0" : "#e9e6ee");
    b.spans(166, 21, [5, 9, 11, 13, 13, 15, 15, 15, 13, 13, 11, 9, 5], "#e9e2c8").spans(165, 22, [5, 8, 10, 11, 12, 12, 11, 10, 8, 5], "#fbf4da").r(161, 26, 3, 2, "#ddd3b4").r(167, 30, 2, 2, "#ddd3b4");
    b.r(L, 66, R - L, 32, "#1f2c48").r(L, 66, R - L, 1, "#4a5f80");
    for (let i = 0; i < 24; i++) b.r(L + r() * (R - L - 14), 69 + r() * 26, 5 + r() * 12, 1, i % 3 ? "#2f4468" : "#4a6890");
    for (let i = 0; i < 7; i++) b.r(160 - i + r() * 6, 68 + i * 4, 6 + r() * 8, 1, "#b9b79f");
    b.r(L, 96, R - L, 4, "#6a7088").r(L, 96, R - L, 1, "#8b91a8").r(L, 100, R - L, B - 100, "#33384e");
    for (let i = 0; i < 30; i++) b.r(L + r() * (R - L - 8), 102 + r() * 24, 3 + r() * 7, 1, i % 2 ? "#3d435b" : "#2a2e42");
    return b.c;
  })());
export function watching(t, from, on) {
  const street = t.scenes.street.items;
  const post = street.find((i) => i.x === 560 && i.y === 418)?.img;
  const box = street.find((i) => i.x === 470 && i.y === 394)?.img;
  const ROAD = 118;
  let at = Math.min(from, PASSERS.length);
  let [now, wait] = [null, 0.6];
  const start = (p) => {
    const sheet = t.guest(p.id);
    now = { ...p, sheet, x: p.way > 0 ? L - 24 : R + 24, step: 0, rest: 0, name: null };
    it.say = p.see;
    it.hint = "Who is it? Give them a name.";
  };
  const it = {
    say: "Same people, same time, every night. I like that.",
    hint: "",
    leave: "Close the curtain",
    eye: () => (now ? now.x : null),
    options: () => (now && !now.name ? now.names.map((n, i) => [String(i), n]) : []),
    pick(i) {
      now.name = now.names[Number(i)];
      on(now.id, now.name);
      t.on.sound("tap");
      it.say = {
        courier: "He’s always late for something.",
        nenek: "She looked up. ... She can’t see me from there. Can she?",
        guard: "He writes something down every time he walks past.",
      }[now.id];
      it.hint = `${now.name[0].toUpperCase()}${now.name.slice(1)}. That’s settled, then.`;
    },
    tick(dt) {
      if (!now) {
        if ((wait -= dt) > 0) return;
        if (at >= PASSERS.length) return void (it.over = "all");
        return start(PASSERS[at]);
      }
      // One of them looks at every lamp. The old lady looks at his window.
      const stop = now.id !== "courier" && !now.rested && Math.abs(now.x - (now.id === "guard" ? 66 : 112)) < 2;
      if (stop && !now.rest) now.rest = 0.01;
      if (now.rest) {
        now.rest += dt;
        if (now.rest > 2.6) (now.rested = true), (now.rest = 0);
      } else {
        // Nobody walks off without a name, unless he can't think of one.
        const slow = !now.name && Math.abs(now.x - W / 2) < 40 ? 0.42 : 1;
        now.x += now.way * now.pace * slow * dt;
        now.step += now.pace * slow * dt;
      }
      const gone = now.way > 0 ? now.x > R + 24 : now.x < L - 24;
      if (gone) {
        if (!now.name) (it.say = "Gone. ... “Nobody”, then."), on(now.id, "Nobody");
        now = null;
        at++;
        it.hint = "";
        wait = at >= PASSERS.length ? 1.6 : 2.2;
      }
    },
    draw(g) {
      const b = own(it, g);
      b.r(0, 0, W, H, "#3a2b33");
      b.img(seaside(), 0, 0);
      g.save();
      g.beginPath();
      g.rect(L, T, R - L, B - T);
      g.clip();
      if (box) b.img(box, 132, 100 - box.height + 6);
      if (post) {
        for (const [rad, a] of [[34, 0.09], [22, 0.12], [11, 0.2]]) (g.globalAlpha = a), b.ell(66, 6, rad, rad, "#ffce80");
        for (const [rx, a] of [[46, 0.1], [30, 0.14]]) (g.globalAlpha = a), b.ell(66, 112, rx, 7, "#ffce80");
        g.globalAlpha = 1;
        g.drawImage(post, 66 - Math.floor(post.width / 2), 112 - post.height);
      }
      if (now) {
        const { sheet, way } = now;
        const list = sheet[way > 0 ? "right" : "left"];
        const f = now.rest ? 0 : Math.floor(((now.step % 38) / 38) * list.fine.length) % list.fine.length;
        const look = now.rest && now.id === "nenek";
        const img = look ? sheet.up[0] : now.rest ? list[0] : list.fine[f];
        // She looks this way, and there's nothing to see but the shape of her.
        const s = shadowOf(look ? sheet.down[0] : img, `${now.id}${way}${look ? "l" : now.rest ? "s" : f}`);
        const [x, y] = [Math.round(now.x - s.width / 2), ROAD + 4 - s.height];
        const near = clamp(1 - Math.abs(now.x - 66) / 46, 0, 1);
        if (near > 0.1) {
          // The lamp only finds the edge of them.
          const rim = now.x > 66 ? -1 : 1;
          g.globalAlpha = Math.round(near * 4) / 4;
          g.drawImage(rimOf(s), x + rim, y);
          g.globalAlpha = 1;
        }
        g.drawImage(s, x, y);
      }
      g.restore();
      // Frame, bar across the middle, sill, and the curtain he keeps half shut.
      const wood = ["#2b2029", "#573b37", "#785044", "#a87556"];
      for (const [x, y, w, h] of [[L - 8, T - 8, R - L + 16, 8], [L - 8, T, 8, B - T], [R, T, 8, B - T], [L - 12, B, R - L + 24, 11]]) b.r(x - 1, y - 1, w + 2, h + 2, LINE), b.r(x, y, w, h, wood[2]), b.r(x, y, w, 1, wood[3]), b.r(x, y + h - 2, w, 2, wood[1]);
      b.r(W / 2 - 2, T, 5, B - T, LINE).r(W / 2 - 1, T, 3, B - T, wood[2]).r(W / 2 - 1, T, 1, B - T, wood[3]);
      for (const [x, w] of [[0, 34], [W - 26, 26]]) {
        b.r(x, 0, w, B + 6, "#5a2a34");
        for (let i = 2; i < w; i += 7) b.r(x + i, 0, 3, B + 6, "#7a3a40").r(x + i + 3, 0, 1, B + 6, "#3f1c26");
        b.r(x, B + 4, w, 2, "#3f1c26");
      }
      b.r(0, 0, W, 4, LINE).r(0, 1, W, 2, "#8f765f");
      b.r(0, B + 13, W, H - B - 13, "#33262f").r(0, B + 13, W, 1, "#4a3743");
      it.cat?.(g, 168, B + 3);
    },
  };
  return it;
}
const rims = new Map();
const rimOf = (s) => {
  if (rims.has(s)) return rims.get(s);
  const c = canvas(s.width, s.height);
  const g = c.getContext("2d");
  g.drawImage(s, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#ffcf86";
  g.fillRect(0, 0, c.width, c.height);
  rims.set(s, c);
  return c;
};

// ----------------------------------------------------- behind the work window
// Two games he has open on the computer. They've been open for a while.
export function computer(t) {
  const tab = (w, h, title, tone, paint) => {
    const b = new Brush(w, h);
    b.r(0, 0, w, h, LINE).r(1, 1, w - 2, h - 2, "#c9c3cf").r(1, 1, w - 2, 14, tone).r(1, 1, w - 2, 1, "#ffffff40");
    b.text(title, 5, 3, 13, "#fff6e0", "left");
    b.r(w - 11, 4, 8, 8, "#e9e6ee").r(w - 9, 6, 4, 4, LINE);
    b.g.save();
    b.g.beginPath();
    b.g.rect(3, 15, w - 6, h - 18);
    b.g.clip();
    paint(b, w, h);
    b.g.restore();
    return b.c;
  };
  const paused = (b, w, y) => b.r(w / 2 - 26, y, 52, 14, "#0d0b13").r(w / 2 - 26, y, 52, 1, "#e9e6ee").r(w / 2 - 26, y + 13, 52, 1, "#e9e6ee").text("PAUSED", w / 2, y + 1, 14, "#e9e6ee");
  // A field at night, a tower with a light that turns, and a man in a coat.
  const evil = tab(104, 86, "Within", "#5a2430", (b, w, h) => {
    b.r(0, 12, w, h, "#1a1c24").r(0, 12, w, 20, "#22252f").r(0, 60, w, 30, "#14151b");
    b.g.globalAlpha = 0.2;
    for (let i = 0; i < 60; i++) b.r(76 - i, 22 - i * 0.1, 1, 3 + i * 0.36, "#f4e7b0");
    b.g.globalAlpha = 1;
    b.r(74, 26, 7, 36, "#0d0e13").r(72, 21, 11, 6, "#0d0e13").r(75, 22, 5, 3, "#fff0b0").spans(77, 17, [3, 7, 11, 11], "#0d0e13");
    for (let x = 4; x < w; x += 5) b.r(x, 58 + (x % 3), 1, 6, "#2c2f39");
    const man = t.guest("sebastian").up[0];
    b.g.drawImage(man, 26, 84 - man.height);
  });
  // A flat with the curtains shut, and two people who don't open the door.
  const box = tab(108, 86, "Coffin", "#3d2a52", (b, w, h) => {
    b.r(0, 12, w, 44, "#2f2438").r(0, 54, w, 2, "#1c1522").r(0, 56, w, 34, "#231b2b");
    for (let x = 6; x < w; x += 12) b.r(x, 12, 1, 42, "#382b43");
    b.r(80, 20, 20, 36, "#17111d").r(82, 22, 16, 34, "#4a3548").r(94, 38, 2, 2, "#c4a05a");
    b.r(8, 22, 22, 16, "#17111d").r(10, 24, 18, 12, "#5f4a30").r(18, 24, 2, 12, "#17111d");
    const [a, s] = ["andrew", "ashley"].map((id) => t.guest(id).down[0]);
    b.g.drawImage(a, 24, 85 - a.height);
    b.g.drawImage(s, 46, 85 - s.height);
  });
  const work = tab(134, 108, "Shoebox, paint shop", "#33605a", (b, w, h) => {
    b.r(0, 12, w, h, "#f4efe2").r(3, 15, w, 6, "#d9e2d8");
    SLIPS.forEach((s, i) => {
      const y = 23 + i * 12;
      b.r(3, y + 11, w, 1, "#d8d0c0").text(s.item, 8, y - 1, 13, "#4a3b3a", "left").text(money(s.price), 106, y - 1, 13, "#4a3b3a");
    });
    b.r(74, 13, 1, h, "#d8d0c0").text(money(total), 106, 94, 13, "#33605a");
  });
  const wins = [
    { img: evil, x: 22, y: 30, w: 104, h: 86, id: "evil" },
    { img: box, x: 94, y: 48, w: 108, h: 86, id: "coffin" },
    { img: work, x: 46, y: 16, w: 134, h: 108, id: "work" },
  ];
  let [held, off, seen, clock] = [null, null, new Set(), 4];
  const lines = {
    evil: "The Evil Within. I stopped at the one with a safe on its head. I’ll go back when I feel brave.",
    coffin: "The Coffin of Andy and Leyley. They can’t leave their flat either.",
  };
  const it = {
    say: "Work’s on top.",
    hint: "Drag the windows. There’s something behind this one.",
    leave: "Later",
    tick(dt, hand) {
      clock += dt;
      if (hand.down && !hand.was) {
        held = [...wins].reverse().find((w) => hand.x > w.x && hand.x < w.x + w.w && hand.y > w.y && hand.y < w.y + w.h) || null;
        if (held) {
          off = [held.x - hand.x, held.y - hand.y];
          wins.push(...wins.splice(wins.indexOf(held), 1));
          t.on.sound("tap");
        }
      }
      if (!hand.down) held = null;
      if (held) Object.assign(held, { x: clamp(hand.x + off[0], 14 - held.w * 0.6, W - 14 - held.w * 0.4), y: clamp(hand.y + off[1], 12, 118) });
      for (const w of wins) {
        if (w.id === "work" || seen.has(w.id)) continue;
        // Free, as far as the one on top of it is concerned.
        const over = wins.slice(wins.indexOf(w) + 1).reduce((sum, q) => sum + Math.max(0, Math.min(w.x + w.w, q.x + q.w) - Math.max(w.x, q.x)) * Math.max(0, Math.min(w.y + w.h, q.y + q.h) - Math.max(w.y, q.y)), 0);
        if (over / (w.w * w.h) < 0.36 && clock > 4.5) {
          seen.add(w.id);
          it.say = lines[w.id];
          it.hint = seen.size > 1 ? "Both on pause. I’ll get back to them." : "There’s another one.";
          clock = 0;
          break;
        }
      }
    },
    draw(g) {
      const b = own(it, g);
      b.r(0, 0, W, H, "#17141d").r(8, 6, W - 16, H - 24, LINE).r(10, 8, W - 20, H - 28, "#34506a");
      b.r(10, 8, W - 20, 40, "#3c5c78").r(10, H - 32, W - 20, 12, "#23303f").r(14, H - 30, 14, 8, "#33605a").r(32, H - 30, 14, 8, "#5a2430").r(50, H - 30, 14, 8, "#3d2a52");
      g.save();
      g.beginPath();
      g.rect(10, 8, W - 20, H - 40);
      g.clip();
      for (const w of wins) {
        g.globalAlpha = 0.35;
        b.r(w.x + 3, w.y + 4, w.w, w.h, "#0d0b13");
        g.globalAlpha = 1;
        b.img(w.img, w.x, w.y);
        if (w.id !== "work" && (t.reduced || Math.sin(t.time * 2.4) > -0.5)) paused(b, w.x * 2 + w.w, w.y + 18);
      }
      g.restore();
      b.r(8, H - 18, W - 16, 8, "#4b4654").r(8, H - 18, W - 16, 1, "#6d6a78").r(W / 2 - 4, H - 15, 8, 2, "#8fe0b0").r(W / 2 - 22, H - 10, 44, 10, "#2b2835");
    },
  };
  return it;
}

// ---------------------------------------------------------------- cek lagi
// It was right. He looks again. It's still right, and nothing about that helps.
export function checking(t, times) {
  const rows = SLIPS.map((s, i) => ({ ...s, y: 30 + i * 14 }));
  let [at, wait, tip] = [0, 0, { x: 150, y: 26 }];
  const it = {
    from: { x: 150, y: 22 },
    say: ["I’ll just look at it once more.", "Once more, and then I’ll stop.", "Third time. Then I’m going to bed."][times],
    hint: "Run the pencil down the column.",
    leave: "Leave it",
    options: () => (it.done ? [...(times < 2 ? [["again", "Check it again"]] : []), ["bed", "Close the book"]] : []),
    pick: (id) => (it.over = id),
    tick(dt, hand) {
      // The pencil goes back to the margin once there is nothing left to tick.
      if (it.done) hand = { x: 200, y: 143 };
      tip.x += (hand.x - tip.x) * Math.min(1, dt * 22);
      tip.y += (hand.y - tip.y) * Math.min(1, dt * 22);
      if (it.done) return;
      if (at < rows.length) {
        const row = rows[at];
        if (hand.down && Math.abs(tip.y - row.y - 6) < 9 && tip.x > 92) {
          at++;
          t.on.sound("tap");
          if (at === rows.length) wait = 0.8;
        }
      } else if ((wait -= dt) < 0) {
        it.done = true;
        it.leave = "";
        t.on.sound(times ? "tap" : "stamp");
        it.say = [
          `${money(total)}. Same as before. It’s right.`,
          "Same. It’s exactly the same.",
          "Same. I knew that. I still had to look.",
        ][times];
        it.hint = "";
      }
    },
    draw(g) {
      const b = own(it, g);
      b.r(0, 0, W, H, "#6d483c");
      for (let y = 0; y < H; y += 20) b.r(0, y, W, 1, "#5b3a32").r(0, y + 1, W, 1, "#7d5648");
      b.r(17, 7, 186, 146, LINE).r(18, 8, 184, 144, "#6b2430").r(22, 11, 176, 138, "#b99a76").r(22, 11, 175, 136, "#e7d8b8").r(22, 11, 175, 1, "#f6ecd2");
      b.r(88, 11, 1, 136, "#d3b99a").r(44, 11, 1, 136, "#dba79a");
      b.text("Shoebox, paint shop", 50, 13, 13, "#8f765f", "left");
      rows.forEach((r, i) => {
        b.r(24, r.y + 11, 172, 1, "#d3c19c").text(r.item, 47, r.y - 1, 14, "#4a3b3a", "left").text(money(r.price), 150, r.y - 1, 14, "#4a3b3a");
        // Every time he checked, there's another mark. None of them say more.
        for (let k = 0; k <= times; k++) if (k < times || i < at) b.line(178 + k * 6, r.y + 5, 180 + k * 6, r.y + 8, "#a8352a").line(180 + k * 6, r.y + 8, 183 + k * 6, r.y + 2, "#a8352a");
      });
      b.r(118, 115, 58, 1, "#4a3b3a").r(118, 117, 58, 1, "#4a3b3a");
      if (at >= rows.length || times) b.text(money(total), 150, 120, 16, "#33605a");
      b.text("Total", 47, 120, 16, "#4a3b3a", "left");
      const [x, y] = [Math.round(tip.x), Math.round(tip.y)];
      b.line(x, y, x + 24, y - 30, LINE, 6).line(x + 4, y - 3, x + 24, y - 28, "#d9a441", 4).line(x + 4, y - 3, x + 22, y - 26, "#f0c96a", 1).r(x, y - 1, 3, 3, LINE).line(x + 22, y - 28, x + 25, y - 32, "#c97886", 5);
    },
  };
  return it;
}
