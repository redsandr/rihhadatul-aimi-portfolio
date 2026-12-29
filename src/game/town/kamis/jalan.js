// He eats, and he plays on for a bit. She has an errand for Henry, a few days
// long and not at all mysterious, so Henry leaves the yard by the gate; and then
// there's a road, and the next hill, and the one after that. The small clock
// under the set is the only thing in the room that keeps count.
import { canvas } from "../brush.js";
import { H, W } from "../bench.js";
import { tree } from "../kota.js";
import { GLASS, set } from "../selasa/kincir.js";
import { LINE, clamp, own } from "../rabu/layar.js";
import { led, through } from "./kaca.js";

const [GX, GY, GW, GH] = GLASS;
const START = { x: 352, y: 262 };
const HER = { x: 306, y: 252 };
// The way out of the yard: wide by the house, and as wide as the gate at the end.
const lane = (y) => (y > 372 ? [306, 336] : [278, 388]);
const GATE = 392;
const EARTH = ["#79634c", "#947b5b", "#b0966d", "#c2a87c"];
const bump = (i) => ((i * 7919) % 5) - 2;

// A road without an end. The hills are the ones behind her house; the grass is
// her grass. `way` is how far he has come, in pixels.
export function road(v, t, box, way, step, time) {
  const f = v.g;
  const [x, y, w, h] = box;
  const { bg } = t.scenes.mill;
  const from = typeof bg === "function" ? bg(t.scenes.mill.state) : bg;
  const horizon = y + Math.round(h * 0.52);
  const foot = y + h - Math.round(h * 0.1);
  f.save();
  f.beginPath();
  f.rect(x, y, w, h);
  f.clip();
  // The hills, there and back again, so that they join.
  const LONG = 176;
  const off = Math.floor(way * 0.12) % (LONG * 2);
  for (let k = -1; k < 3; k++) {
    const at = x - off + k * LONG;
    if (at > x + w || at + LONG < x) continue;
    f.save();
    if (k & 1) f.translate(at + LONG, 0), f.scale(-1, 1);
    else f.translate(at, 0);
    f.drawImage(from, 0, 36, LONG, 92, 0, horizon - 92, LONG, 92);
    f.restore();
  }
  for (let k = 0; k * 160 < w + 160; k++) f.drawImage(from, 8, 186, 160, 100, x + k * 160 - (Math.floor(way) % 160), horizon, 160, 100);
  // Trees a field away, and nearer ones.
  const row = (img, gap, speed, base, shift) => {
    const go = way * speed + shift;
    for (let k = Math.floor(go / gap); k * gap < go + w + 120; k++) {
      const px = Math.round(x + k * gap - go + bump(k + 9) * 9);
      if (img) f.drawImage(img, px - (img.width >> 1), base + bump(k) - img.height);
    }
  };
  row(tree("semak3"), 118, 0.55, horizon + 9, 40);
  row(tree("birch"), 190, 0.8, horizon + 16, 150);
  for (let i = 0; i < w; i++) {
    const at = Math.floor((Math.floor(way) + i) / 3);
    const top = foot - 8 + (bump(at) >> 1);
    v.r(x + i, top, 1, 14, EARTH[0]).r(x + i, top + 1, 1, 12, EARTH[1]).r(x + i, top + 3, 1, 8 + (bump(at + 4) >> 1), EARTH[2]);
    if (at % 11 === 0) v.r(x + i, top + 5, 2, 1, EARTH[3]);
  }
  const he = t.guest("henry");
  const n = he.right.fine?.length || 1;
  const img = step === null ? he.right[0] : he.right.fine[Math.floor(((step % 38) / 38) * n) % n];
  f.globalAlpha = 0.3;
  v.ell(x + Math.round(w * 0.4), foot, 9, 2, "#1d1724");
  f.globalAlpha = 1;
  f.drawImage(img, x + Math.round(w * 0.4) - (img.width >> 1), foot - img.height + 1);
  // Evening comes to that road, too.
  f.globalAlpha = clamp(way / 2600, 0, 0.4);
  v.r(x, y, w, h, "#1a1f48");
  f.globalAlpha = 1;
  f.restore();
}
const clockOf = (m) => `0${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
const PAST = [
  [0.2, "Just to the end of this field."],
  [0.36, "Just past those trees."],
  [0.6, "One more hill. Then I’ll go."],
  [0.86, "... One more."],
];
// How far there is to go before he looks up by himself.
const FAR = 760;

export function leaving(t) {
  const s = { stage: "menu", c: 0, talk: 0, way: 0, step: 0, told: 0, clock: 0, k: 0 };
  const he = { ...START, face: "left", step: 0 };
  const she = { ...HER, face: "right" };
  const sheet = t.guest("henry");
  const her = t.guest("theresa");
  const view = canvas(GW, GH);
  const v = own({}, view.getContext("2d"));
  v.g.imageSmoothingEnabled = false;
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  const tells = (line, sec) => (t.on.sound("tap"), (it.say = line), (s.talk = sec));
  const minutes = () => 66 + clamp(s.way / FAR, 0, 1) * 62;
  const it = {
    from: { x: 110, y: 90 },
    peek: s,
    say: "Only while I’m eating.",
    hint: "",
    options() {
      if (s.stage === "menu") return [["go", "Continue"]];
      return s.stage === "road" && s.way > FAR * 0.3 ? [["stop", "Stop here"]] : [];
    },
    pick(id) {
      t.on.sound("click");
      if (id === "go") go("yard"), tells("“The cooper has two of my barrels, Henry. A day’s ride off. Would you?”", 3.6);
      else go("stop"), (it.say = ""), (it.hint = "");
    },
    tick(dt, hand) {
      s.c += dt;
      s.clock += dt;
      s.talk = Math.max(0, s.talk - dt);
      if (s.stage === "yard") {
        if (s.c > 4 && !s.bread) (s.bread = true), tells("“There’s bread in the bag. And don’t hurry on my account.”", 3.4);
        if (s.c > 7.6 && !it.hint) (it.say = ""), (it.hint = "The gate’s at the bottom. Walk him out.");
        const now = t.bench;
        const keys = now?.byKey && (hand.dx || hand.dy);
        let to = null;
        if (keys) to = { x: he.x + hand.dx * 30, y: he.y + hand.dy * 30 };
        else if (hand.down) to = now?.byKey ? { x: 320, y: 420 } : { x: hand.x - GX + s.vx, y: hand.y - GY + s.vy };
        if (now?.byKey) Object.assign(hand, { x: clamp(he.x - s.vx + GX, 20, W - 20), y: clamp(he.y - s.vy + GY, 20, H - 20) });
        he.on = false;
        // She's still talking to him.
        if (to && s.c > 4) {
          const [dx, dy] = [to.x - he.x, to.y - he.y];
          const d = Math.hypot(dx, dy);
          if (d > 3) {
            const far = Math.min(d, 62 * dt);
            const was = [he.x, he.y];
            he.y = clamp(he.y + (dy / d) * far, 236, GATE + 6);
            const [a, z] = lane(he.y);
            // The gate pulls him in: nobody has to aim for it.
            he.x = he.y > 350 ? he.x + (clamp(he.x, a, z) - he.x) * Math.min(1, dt * 6) : clamp(he.x + (dx / d) * far, a, z);
            const moved = Math.hypot(he.x - was[0], he.y - was[1]);
            he.on = moved > 0.05;
            he.step += moved;
            he.face = Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
          }
        }
        if (!he.on) he.step = 0;
        if (!s.talk) she.face = he.y > 300 ? "down" : "right";
        if (he.y >= GATE) go("out"), (it.say = ""), (it.hint = "");
      } else if (s.stage === "out") {
        if (s.c > 0.6) go("road"), (it.hint = "Hold, and he walks.");
      } else if (s.stage === "road") {
        s.on = hand.down || Boolean(t.bench?.byKey && hand.dx > 0);
        if (s.on) {
          it.hint = "";
          const was = s.step;
          s.way += dt * 74;
          s.step += dt * 50;
          if (Math.floor(s.step / 19) !== Math.floor(was / 19)) t.on.sound("step", "dirt");
          const k = s.way / FAR;
          if (s.told < PAST.length && k > PAST[s.told][0]) it.say = PAST[s.told++][1];
          if (k >= 1.05) go("stop"), (it.say = "");
        }
      } else if (s.stage === "stop") {
        if (s.c > 0.5 && !s.up) (s.up = true), (it.say = "... What time is it?");
        if (s.c > 3) it.over = "road";
      }
    },
    draw(g) {
      const b = own(it, g);
      s.vx = Math.round(clamp(he.x - GW / 2, 200, 476));
      s.vy = Math.round(clamp(he.y - 66, 180, 420 - GH));
      if (/menu|yard|out/.test(s.stage)) {
        const n = sheet[he.face].fine?.length || 1;
        const img = he.on ? sheet[he.face].fine[Math.floor(((he.step % 38) / 38) * n) % n] : sheet[he.face][0];
        through(v.g, t, "mill", [s.vx, s.vy], [0, 0, GW, GH], s.clock, [
          { img: her[she.face][0], x: she.x, y: she.y, z: she.y },
          { img, x: he.x, y: he.y, z: he.y },
        ]);
        if (s.talk > 0) {
          const [x, y] = [she.x - s.vx + 13, she.y - s.vy - 64];
          v.r(x - 9, y, 19, 11, LINE).r(x - 8, y + 1, 17, 9, "#f3e6c8").r(x - 5, y + 10, 4, 3, LINE).r(x - 4, y + 9, 2, 3, "#f3e6c8");
          for (let i = 0; i < 3; i++) v.r(x - 5 + i * 5, y + 5 - (Math.floor(s.clock * 6) % 3 === i ? 1 : 0), 2, 2, LINE);
        }
      } else road(v, t, [0, 0, GW, GH], s.way, s.stage === "road" && s.on ? s.step : null, s.clock);
      // Out by the gate, in on the road: a breath of dark between the two.
      const dark = s.stage === "out" ? s.c / 0.6 : s.stage === "road" ? 1 - s.c / 0.7 : 0;
      if (dark > 0) (v.g.globalAlpha = Math.round(clamp(dark, 0, 1) * 6) / 6), v.r(0, 0, GW, GH, "#0d0b13"), (v.g.globalAlpha = 1);
      if (s.stage === "menu") {
        v.g.globalAlpha = 0.62;
        v.r(0, 0, GW, GH, "#141020");
        v.g.globalAlpha = 1;
        const [x, y] = [GW / 2 - 56, 38];
        v.r(x - 1, y - 1, 114, 44, "#8f765f").r(x, y, 112, 42, "#1f1a26").r(x, y + 21, 112, 20, "#4a3426").r(x + 5, y + 28, 4, 5, "#ffcf6b").r(x + 9, y + 30, 2, 1, "#ffcf6b");
        v.text("Henry, the mill", GW / 2, y + 3, 13, "#e9e6ee").text("Continue", GW / 2, y + 23, 13, "#fff0b8");
      }
      if (s.stage === "stop") {
        v.g.globalAlpha = 0.3;
        v.r(0, 0, GW, GH, "#141020");
        v.g.globalAlpha = 1;
        v.r(GW / 2 - 25, 8, 50, 16, LINE).r(GW / 2 - 24, 9, 48, 14, "#e9e6ee").r(GW / 2 - 23, 10, 46, 12, "#141020").text("PAUSED", GW / 2, 9, 13, "#e9e6ee");
      }
      v.g.globalAlpha = 0.16;
      for (let y = 0; y < GH; y += 2) v.r(0, y, GW, 1, "#0d0b13");
      v.g.globalAlpha = 1;
      set(b, view);
      led(b, H, clockOf(s.stage === "stop" ? 134 : minutes()));
    },
  };
  return it;
}
