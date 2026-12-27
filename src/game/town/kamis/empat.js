// All four games at once, to keep him company, and one button that stops them.
// What's on the glass is the real thing: the same yard, road, dungeon and ward
// he'll walk through later, at the same size, with the same people in them.
import { canvas } from "../brush.js";
import { METAL, puppet } from "../puppet.js";
import { H, W } from "../bench.js";
import { STOOL, TABLE, baskets, hot } from "../setting.js";
import { GLASS, set } from "../selasa/kincir.js";
import { LINE, clamp, inside, own } from "../rabu/layar.js";

const [GX, GY, GW, GH] = GLASS;
const [CW, CH] = [81, 61];
// Which piece of each place fits in a quarter of the screen, and in all of it.
const GAMES = [
  { id: "mill", x: 0, y: 0, small: [479, 197] },
  { id: "crossroad", x: CW + 2, y: 0, small: [452, 282], big: [416, 236] },
  { id: "dungeon", x: 0, y: CH + 2, small: [326, 74], big: [284, 38] },
  { id: "ward", x: CW + 2, y: CH + 2, small: [210, 142], big: [0, 40] },
];
const CIRI = { x: 494, y: 338 };
const COIN = { x: 366, y: 128 };
const FRAN = 156;
// The ward from wall to wall, without the wall: its tiles meet up again here.
const [WARD, LAP] = [8, 504];

const LINES = {
  coin: [
    "“Call it.” ... Heads, I go. Tails, I go anyway.",
    "Heads. All right.",
    "Heads again.",
    "It’s always heads in this one. I don’t know why.",
  ],
  sword: [
    "She’s practising on the scarecrow again.",
    "I wish I was that sure of anything.",
    "And round.",
  ],
  walk: [
    "I just hold the button, and she walks.",
    "That’s the same wardrobe.",
    "And the same clock. It just goes round.",
    "She doesn’t seem to mind.",
  ],
};

export function four(t, { after = false } = {}) {
  const s = { stage: after ? "back" : "wall", c: 0, at: null, off: [], tosses: 0, coin: null, blow: null, blows: 0, bits: [], x: 60, step: 0, laps: 0, time: 0, hush: 0 };
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  const view = canvas(GW, GH);
  const v = own({}, view.getContext("2d"));
  const f = v.g;
  f.imageSmoothingEnabled = false;
  const who = Object.fromEntries(["theresa", "ciri", "cahara", "fran"].map((id) => [id, t.guest(id)]));
  const [ciri, cahara] = [{ ...CIRI }, { ...COIN }];
  const stoolImg = t.scenes.mill.items.find((i) => i.hers && i.x === STOOL.x)?.img;
  const stopped = (id) => after || s.off.includes(id);
  const still = (sheet, face, x, y) => ({ img: sheet[face][0], x, y, z: y });

  // One place, seen through a hole of w by h whose corner is at (vx, vy).
  function look(id, [vx, vy], x, y, w, h, extra) {
    const place = t.scenes[id];
    f.save();
    f.beginPath();
    f.rect(x, y, w, h);
    f.clip();
    f.translate(x - vx, y - vy);
    f.drawImage(typeof place.bg === "function" ? place.bg(place.state) : place.bg, 0, 0);
    const list = [...extra];
    for (const i of place.items) {
      if (i.x < vx - 80 || i.x > vx + w + 80 || i.y < vy - 4 || i.y > vy + h + 90) continue;
      if (id === "mill" && i.hers) continue;
      const img = typeof i.img === "function" ? i.img(place.state, s.time, t) : i.img;
      if (img) list.push({ img, x: i.x, y: i.y, z: i.y + (i.above || 0) });
    }
    list.sort((a, b) => a.z - b.z);
    for (const q of list) q.draw ? q.draw() : f.drawImage(q.img, Math.round(q.x - q.img.width / 2), Math.round(q.y - q.img.height));
    f.restore();
  }
  const draws = {
    mill(small, x, y, w, h) {
      // Before the lightning she's beside the plate. Afterwards she is only
      // somewhere else, with her back to us, as if she'd been called.
      const her = after ? still(who.theresa, "up", 547, TABLE.back) : still(who.theresa, "down", TABLE.near + 2, TABLE.back);
      look("mill", small, x, y, w, h, [
        her,
        { img: baskets[3], ...BASKETS },
        { img: hot(s.time, 0, 0), x: TABLE.plate[1], y: TABLE.y, z: TABLE.z + 1 },
        ...(stoolImg ? [{ img: stoolImg, x: STOOL.x, y: STOOL.y, z: STOOL.y - 10 }] : []),
      ]);
    },
    crossroad(at, x, y, w, h) {
      const b = s.blow;
      const act = b ? { kind: b.n % 3 === 2 ? "spin" : "cut", k: clamp(b.t / b.long, 0, 1), n: b.n % 3, style: "ciri" } : { kind: "ready", style: "ciri" };
      const her = puppet(ciri, act, { sheet: who.ciri, dir: 1, metal: METAL.silver, long: 30, time: s.time, still: t.reduced });
      look("crossroad", at, x, y, w, h, [
        her,
        { z: 999, draw: () => s.bits.forEach((p) => v.r(p.x, p.y, 2, 1, p.color)) },
      ]);
    },
    dungeon(at, x, y, w, h) {
      const c = s.coin;
      const up = c ? clamp(c.t / 0.95, 0, 1) : 0;
      const hold = c && c.t < 1.1 ? [10, -30 - Math.sin(Math.min(1, c.t * 5) * Math.PI) * 6] : [10, -28];
      const fig = puppet(cahara, { kind: "pose", hand: hold, lean: 0, squash: 0, time: s.time }, { sheet: who.cahara, dir: 1, time: s.time, still: false });
      look("dungeon", at, x, y, w, h, [
        fig,
        { z: 999, draw() {
          const [cx, cy] = [COIN.x + 13, COIN.y - 32 - Math.sin(up * Math.PI) * 38];
          const thin = c && up < 1 ? Math.abs(Math.cos(c.t * 17)) : 1;
          const wide = Math.max(1, Math.round(thin * 4));
          v.r(cx - wide / 2 - 1, cy - 1, wide + 2, 6, LINE).r(cx - wide / 2, cy, wide, 4, "#f0c96a").r(cx - wide / 2, cy, 1, 4, "#fff0b8");
        } },
      ]);
      // Which way up it came down. Old games show you, with a lot of pride.
      if (c && c.t > 1.15 && w > CW) heads(x + w - 30, y + 28);
    },
    ward(at, x, y, w, h) {
      const big = w > CW;
      const vx = big ? s.x - 70 : at[0];
      const walk = s.walking && !stopped("ward") && who.fran.right.fine;
      const n = walk?.length || 1;
      const img = walk ? walk[Math.floor(((s.step % 34) / 34) * n) % n] : who.fran[big ? "right" : "down"][0];
      const place = t.scenes.ward;
      if (!big) return look("ward", at, x, y, w, h, [{ img, x: 250, y: FRAN + 40, z: 196 }]);
      // The room again, and again, with no seam between.
      f.save();
      f.beginPath();
      f.rect(x, y, w, h);
      f.clip();
      const bg = typeof place.bg === "function" ? place.bg(place.state) : place.bg;
      const from = Math.floor((vx - WARD) / LAP);
      for (let k = from; k <= from + 1; k++) {
        const ox = Math.round(x - vx + k * LAP);
        f.drawImage(bg, WARD, at[1], LAP, h, ox + WARD, y, LAP, h);
        for (const i of [...place.items].sort((a, b) => a.y + (a.above || 0) - b.y - (b.above || 0))) {
          if (i.y > FRAN || i.y < at[1]) continue;
          const pic = typeof i.img === "function" ? i.img(place.state, s.time, t) : i.img;
          if (pic) f.drawImage(pic, Math.round(ox + i.x - pic.width / 2), Math.round(y - at[1] + i.y - pic.height));
        }
      }
      f.globalAlpha = 0.3;
      v.ell(x + 70, y + FRAN - at[1], 9, 2, "#1d1724");
      f.globalAlpha = 1;
      f.drawImage(img, x + 70 - Math.floor(img.width / 2), y + FRAN - at[1] - img.height + 1);
      f.restore();
    },
  };
  const BASKETS = { x: 551, y: 251, z: TABLE.z };
  function heads(x, y) {
    v.ell(x, y, 18, 18, LINE).ell(x, y, 17, 17, "#c4a05a").ell(x, y, 15, 15, "#f0c96a").ell(x, y, 14, 14, "#dcae52");
    // A profile, worn down by thumbs.
    v.ell(x - 1, y - 2, 6, 7, "#f7dc94").r(x + 5, y - 3, 2, 3, "#f7dc94").r(x + 4, y + 1, 2, 2, "#f7dc94").spans(x - 1, y + 6, [7, 9, 13, 15], "#f7dc94").r(x + 2, y - 4, 2, 1, "#8a6230").r(x - 7, y - 7, 9, 2, "#8a6230").r(x - 8, y - 5, 3, 6, "#8a6230");
  }
  const paused = (x, y, w, h) => {
    f.globalAlpha = 0.34;
    v.r(x, y, w, h, "#141020");
    f.globalAlpha = 1;
    const [cx, cy] = [x + w - 27, y + h - 16];
    v.r(cx - 24, cy, 48, 14, LINE).r(cx - 23, cy + 1, 46, 12, "#e9e6ee").r(cx - 22, cy + 2, 44, 10, "#141020").text("PAUSED", cx, cy, 13, "#e9e6ee");
  };
  const say = (list, n) => (it.say = list[Math.min(n, list.length - 1)]);
  const toss = () => {
    if (s.coin && s.coin.t < 1.3) return;
    s.coin = { t: 0 };
    s.tosses++;
    t.on.sound("note", 1175);
    it.hint = "";
  };
  const cut = () => {
    if (s.blow) return;
    s.blow = { t: 0, n: s.blows++, long: 0.62 };
    t.on.sound("swing");
    it.hint = "";
  };
  const enter = (id) => {
    if (id === "mill") return void (it.say = "She’s put the plate out again. Not tonight, Theresa.");
    s.at = id;
    go("in");
    t.on.sound("click");
    it.leave = "Back to all four";
    const first = { dungeon: ["coin", "Press to toss the coin."], crossroad: ["sword", "Press to swing."], ward: ["walk", "Hold to walk."] }[id];
    it.say = LINES[first[0]][0];
    it.hint = first[1];
  };
  const back = () => {
    go("wall");
    s.at = null;
    s.walking = false;
    it.leave = "Not yet";
    it.say = "";
    it.hint = "Press one to look closer.";
  };
  const it = {
    from: { x: GX + 82, y: 140 },
    peek: s,
    say: after ? "" : "All four are on. I’m not playing. I just like the noise.",
    hint: after ? "" : "Press one to look closer, or pause them.",
    leave: after ? "" : "Not yet",
    options: () => (s.stage === "wall" && s.c > 0.6 ? [["pause", "Pause all four"]] : s.stage === "look" && s.c > 3 ? [["leave", "Look away"]] : []),
    pick(id) {
      if (id === "pause") (it.leave = ""), (it.hint = ""), (it.say = ""), go("off");
      if (id === "leave") it.over = "seen";
    },
    tick(dt, hand) {
      s.c += dt;
      const edge = hand.down && !hand.was;
      if (!/off|done|back|look/.test(s.stage) && !t.reduced) s.time += dt;
      if (s.stage === "wall" && edge) {
        const q = GAMES.find((o) => inside(hand, GX + o.x, GY + o.y, CW, CH));
        if (q) enter(q.id);
      } else if (s.stage === "in") {
        if (edge && s.c > 0.2) s.at === "dungeon" ? toss() : s.at === "crossroad" ? cut() : 0;
        s.walking = s.at === "ward" && hand.down && s.c > 0.2;
        if (s.walking) {
          it.hint = "";
          const was = s.x;
          s.x += dt * 88;
          s.step += dt * 44;
          if (Math.floor(s.step / 17) !== Math.floor((s.step - dt * 44) / 17)) t.on.sound("step", { floor: "tile", who: "fran" });
          // Every time the wardrobe goes by.
          const lap = (x) => Math.floor((x - 452) / LAP);
          if (lap(s.x) !== lap(was) && ++s.laps > 1) say(LINES.walk, s.laps - 1);
        }
      }
      if (s.coin) {
        const was = s.coin.t;
        s.coin.t += dt;
        if (was < 0.95 && s.coin.t >= 0.95) t.on.sound("put");
        if (was < 1.2 && s.coin.t >= 1.2) say(LINES.coin, s.tosses);
      }
      if (s.blow) {
        const was = s.blow.t;
        s.blow.t += dt;
        const hit = s.blow.long * 0.54;
        if (was < hit && s.blow.t >= hit) {
          t.on.sound("leaf");
          for (let i = 0; i < 14; i++) s.bits.push({ x: 518 + (Math.random() - 0.5) * 12, y: 308 + Math.random() * 12, vx: (Math.random() - 0.3) * 60, vy: -30 - Math.random() * 50, floor: 334 + Math.random() * 8, color: ["#e2b862", "#c49a4a", "#f0d08a"][i % 3], t: 0 });
        }
        if (s.blow.t >= s.blow.long) (s.blow = null), s.blows > 1 && say(LINES.sword, s.blows - 1);
      }
      for (const p of s.bits) if (p.y < p.floor) (p.vy += dt * 190), (p.x += p.vx * dt), (p.y += p.vy * dt);
        else p.t += dt;
      s.bits = s.bits.filter((p) => p.t < 1.4);
      if (s.stage === "off") {
        // One click each. Hers is the last one.
        const order = ["crossroad", "dungeon", "ward", "mill"];
        const n = Math.min(4, Math.floor(s.c / 0.5) + 1);
        while (s.off.length < n) s.off.push(order[s.off.length]), t.on.sound("click");
        if (s.c > 2.6) go("done"), (it.say = "Stay there. I’ll be right back.");
      } else if (s.stage === "done" && s.c > 3) it.over = "paused";
      else if (s.stage === "back" && s.c > 1.9) go("look");
      else if (s.stage === "look") {
        const seen = edge && inside(hand, GX, GY, CW, CH);
        if (!s.told && ((seen && s.c > 1.5) || s.c > 9)) (s.told = s.c), (it.say = "... Did I leave it like that?");
        if (s.told && s.c > s.told + 5) it.over = "seen";
      }
    },
    draw(g) {
      const b = own(it, g);
      f.globalAlpha = 1;
      v.r(0, 0, GW, GH, "#0d0b13");
      if (s.stage === "back") {
        // An old tube warming up: a line, and then the picture opens out of it.
        const k = clamp((s.c - 0.5) / 0.7, 0, 1);
        if (k > 0) v.r(GW / 2 - (GW / 2) * Math.min(1, k * 2), GH / 2 - 1, GW * Math.min(1, k * 2), 2, "#a9d8c8");
        if (k > 0.5) (f.globalAlpha = 0.35 + k * 0.3), v.r(0, GH / 2 - (k - 0.5) * GH, GW, (k - 0.5) * 2 * GH, "#24383c"), (f.globalAlpha = 1);
      } else if (s.stage === "in") {
        const q = GAMES.find((o) => o.id === s.at);
        draws[s.at](q.big, 0, 0, GW, GH);
      } else
        for (const q of GAMES) {
          draws[q.id](q.small, q.x, q.y, CW, CH);
          if (stopped(q.id)) paused(q.x, q.y, CW, CH);
        }
      f.globalAlpha = 0.16;
      for (let y = 0; y < GH; y += 2) v.r(0, y, GW, 1, "#0d0b13");
      f.globalAlpha = 1;
      set(b, view);
    },
  };
  // Leaving one of them is not the same as leaving.
  it.stay = () => s.stage === "in" && (back(), true);
  return it;
}
