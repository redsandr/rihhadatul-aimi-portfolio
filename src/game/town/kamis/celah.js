// The set after the lightning. He left Henry on a road, and there's the yard,
// and her in it. Pause doesn't do what pause does. The glass doesn't either.
// The second time he tries the only other thing he knows: off, and on again.
import { hand as fingers } from "../../tangan.js";
import { canvas } from "../brush.js";
import { puppet } from "../puppet.js";
import { H } from "../bench.js";
import { GLASS, set } from "../selasa/kincir.js";
import { BASKET, STOOL, TABLE, baskets } from "../setting.js";
import { clamp, ease, inside, own } from "../rabu/layar.js";
import { led, through } from "./kaca.js";

const [GX, GY, GW, GH] = GLASS;
const [VX, VY] = [430, 172];
const COLD = "#c9fff0";
// What she does with her evening: along the table with a cloth, and back.
const ROUND = [534, 508, 550];

export function edge(t, { again = false } = {}) {
  const s = { stage: again ? "on" : "look", c: 0, clock: 0, k: 0, at: null, flour: 0, minute: 14 };
  const she = { id: "theresa", x: 520, y: TABLE.back, face: "right", step: 0, n: 0, wipe: 0, stare: 0 };
  const sheet = t.guest("theresa");
  const stool = t.scenes.mill.items.find((i) => i.hers && i.x === STOOL.x)?.img;
  const view = canvas(GW, GH);
  const v = own({}, view.getContext("2d"));
  v.g.imageSmoothingEnabled = false;
  const go = (stage) => Object.assign(s, { stage, c: 0 });
  const lives = (dt) => {
    she.on = false;
    if ((she.stare = Math.max(0, she.stare - dt)) > 0) return void (she.face = "down");
    if (she.wipe > 0) return void (she.wipe -= dt);
    const to = ROUND[she.n];
    const d = to - she.x;
    if (Math.abs(d) < 1) return void ((she.n = (she.n + 1) % ROUND.length), (she.wipe = 2.6), (she.face = to > 540 ? "left" : "right"));
    she.x += Math.sign(d) * Math.min(Math.abs(d), dt * 40);
    Object.assign(she, { on: true, face: d > 0 ? "right" : "left", step: she.step + dt * 40 });
  };
  const it = {
    from: { x: 98, y: 130 },
    peek: s,
    say: again ? "The computer, the lamp and this. One of them must have started it." : "",
    hint: "",
    leave: "Not yet",
    options() {
      if (s.stage === "look" && s.c > 3.4) return [["pause", "Press pause"]];
      if (s.stage === "on" && s.c > 1.2) return [["off", "Switch it off"]];
      if (s.stage === "dark" && s.c > 8) return [["back", "Switch it on again"]];
      if ((s.stage === "flour" && s.c > 1.8) || (s.stage === "day" && s.c > 3.6)) return [["in", again ? "Go in" : "Step through"]];
      return [];
    },
    pick(id) {
      t.on.sound("click");
      it.say = it.hint = "";
      if (id === "pause") go("pause");
      else if (id === "off") go("dark"), (it.leave = "");
      else if (id === "back") go("day"), (it.leave = "Not yet");
      else it.over = "in";
    },
    tick(dt, hand) {
      s.c += dt;
      s.clock += dt;
      const past = (sec) => s.c >= sec && s.c - dt < sec;
      if (s.stage !== "dark") lives(dt);
      if (s.stage === "look" && past(1.4)) it.say = "I left Henry on the road.";
      if (s.stage === "pause") {
        // Nothing stops. But she has heard something.
        if (past(0.7)) she.stare = 2.6;
        if (past(1.6)) it.say = "It isn’t pausing.";
        if (past(3.6)) go("touch"), (it.hint = "Put your hand on the glass, and keep it there.");
      } else if (s.stage === "touch") {
        const on = hand.down && inside(hand, GX, GY, GW, GH);
        s.k = clamp(s.k + (on ? dt / 1.8 : -dt * 0.9), 0, 1);
        if (on) (s.at = { x: hand.x, y: hand.y }), (it.hint = "");
        if (on && s.k > 0.2 && !s.warm) (s.warm = true), t.on.sound("water"), (it.say = "It’s warm.");
        if (s.k >= 1) go("in"), t.on.sound("slip"), (it.say = "... There isn’t any glass.");
      } else if (s.stage === "in") {
        if (s.c > 2.6) go("flour"), t.on.sound("cloth"), (it.say = "That’s flour.");
      } else if (s.stage === "dark") {
        // The room is quieter. The clock isn't any better for it.
        const was = s.minute;
        s.minute = s.c > 2.6 && s.c < 4.8 ? 15 : 14;
        if (s.minute !== was) t.on.sound("clock");
        if (past(6)) it.say = "So it isn’t that, either.";
      } else if (s.stage === "day" && past(1.6)) it.say = "It’s morning in there. I’ve still got the middle of the night.";
    },
    draw(g) {
      const b = own(it, g);
      const day = s.stage === "day";
      v.g.globalAlpha = 1;
      if (s.stage === "dark") {
        v.r(0, 0, GW, GH, "#14161b").r(6, 5, 26, 1, "#23262f").r(6, 5, 1, 12, "#23262f");
      } else {
        const fine = sheet[she.face].fine;
        const wiping = she.wipe > 0 && !she.stare;
        const rub = Math.sin(s.clock * 5) * 3;
        const her = wiping
          ? puppet(she, { kind: "pose", hand: [15 + rub, -18], lean: 7, squash: 2, time: s.clock }, { sheet, dir: she.face === "left" ? -1 : 1, time: s.clock })
          : { img: she.on && fine ? fine[Math.floor(((she.step % 38) / 38) * fine.length) % fine.length] : sheet[she.face][0], x: she.x, y: she.y, z: she.y };
        through(v.g, t, "mill", [VX, VY], [0, 0, GW, GH], s.clock, [
          wiping ? { ...her, y: her.y + 1 } : her,
          { img: baskets[3], ...BASKET, z: TABLE.z },
          ...(stool ? [{ img: stool, x: STOOL.x, y: STOOL.y, z: STOOL.y - 10 }] : []),
        ]);
        // The hour over there, which is its own business.
        v.g.globalAlpha = day ? 0.16 : 0.12;
        v.r(0, 0, GW, GH, day ? "#fff0c0" : "#e08a4a");
        v.g.globalAlpha = 1;
        if (day && s.c < 0.5) (v.g.globalAlpha = 1 - s.c * 2), v.r(0, 0, GW, GH, "#24383c"), (v.g.globalAlpha = 1);
      }
      const open = s.stage === "touch" ? s.k : /in|flour/.test(s.stage) ? 1 : 0;
      if (s.at && open > 0) {
        const [x, y] = [s.at.x - GX, s.at.y - GY];
        // Rings on it, as on a pond. In steps, and slowly.
        for (let i = 0; i < 3; i++) {
          const r = Math.round((((t.reduced ? 0.4 : s.clock * 0.5) + i / 3) % 1) * 44);
          v.g.globalAlpha = Math.max(0, 1 - r / 46) * 0.7 * open;
          for (let a = 0; a < 48; a++) v.r(x + Math.cos((a / 48) * 6.283) * r, y + Math.sin((a / 48) * 6.283) * r * 0.7, 2, 1, COLD);
        }
        v.g.globalAlpha = 1;
      }
      v.g.globalAlpha = 0.16 * (1 - open);
      for (let y = 0; y < GH; y += 2) v.r(0, y, GW, 1, "#0d0b13");
      v.g.globalAlpha = 1;
      set(b, view);
      led(b, H, `02:${s.minute}`);
      // Light, from between the glass and the box it's supposed to be fixed to.
      const glow = again && s.stage !== "dark" ? 0.7 : open;
      if (glow > 0) {
        for (let i = 0; i < 4; i++) {
          g.globalAlpha = glow * (0.5 - i * 0.11);
          b.r(GX - 1 - i, GY - 1 - i, GW + 2 + i * 2, 1, COLD).r(GX - 1 - i, GY + GH + i, GW + 2 + i * 2, 1, COLD).r(GX - 1 - i, GY - i, 1, GH + i * 2, COLD).r(GX + GW + i, GY - i, 1, GH + i * 2, COLD);
        }
        g.globalAlpha = 1;
      }
      if (s.at && /touch|in|flour/.test(s.stage)) {
        const sunk = s.stage === "in" ? ease(clamp(s.c / 0.8, 0, 1)) : s.stage === "flour" ? 1 - ease(clamp(s.c / 0.7, 0, 1)) : 0;
        const back = s.stage === "flour" ? ease(clamp((s.c - 0.3) / 0.8, 0, 1)) * 16 : 0;
        const [x, y] = [s.at.x, s.at.y + back];
        fingers(b, "point", x, y - sunk * 12, { tip: true, turn: -18 });
        // As much of it as is over there is seen through whatever it is.
        if (sunk > 0) {
          const d = Math.round(sunk * 13);
          g.save();
          g.beginPath();
          g.ellipse(x, y - 6, 12, d, 0, 0, 7);
          g.clip();
          g.globalAlpha = 0.55;
          g.drawImage(view, GX, GY);
          g.restore();
          g.globalAlpha = 1;
        }
        if (s.stage === "flour" && s.c > 0.5) for (const [dx, dy, w] of [[-3, 0, 5], [-4, 2, 6], [-3, 5, 4], [0, 8, 3], [-4, 11, 2]]) b.r(x + dx, y + dy, w, 1, "#fffaf0");
      }
    },
  };
  return it;
}
