// The big moments. The first one is here, the rest are in endings.js.
import { COAT, CRACK, H, PANES, PAPER, W, WIRE, antenna, bolt, clamp, clock, clockFace, drops, during, ease, glow, hooded, letterSheet, mailRow, pan, put, rain, shade, street, telly } from "./drawing.js";
import { endings } from "./endings.js";
import { reaching } from "./hands.js";
import { letter } from "./letter.js";
import { middle } from "./middle.js";
import { tending } from "./tending.js";

export { H, W };
// ------------------------------------------------------------- the pictures move
const faces = (art, id) => art.guest(id);

export const FILMS = {
  letter,
  thursday: {
    title: "Thursday",
    shots: [
      {
        sec: 7, sound: "drops", say: "Thursday. Everybody on this street was in bed, or about to be.",
        draw(b, k, t) {
          pan(b, street(), ease(k), [50, 0], [50, 40]);
          const y = 40 * ease(k);
          glow(b, 160, 114 - y, 92, "255,190,112", 0.42);
          rain(b, t);
          drops(b, t, 150, 178);
        },
      },
      {
        sec: 7, sound: "typing", say: "I’d just finished my CV. Six claims, and one letter to go with them.",
        draw(b, k, t) {
          b.img(letterSheet(), 0, 0);
          for (let i = 0; i < 6; i++) if (t > 0.8 + i * 0.5) b.line(86, 60 + i * 15, 88, 62 + i * 15, "#a8352a", 2).line(88, 62 + i * 15, 94, 54 + i * 15, "#a8352a", 2);
          glow(b, 170, 40, 190, "255,200,130", 0.2);
          shade(b, "20,14,40", 0.24);
        },
      },
      {
        sec: 8, sound: "neon", say: "Four games were on pause, to keep me company. Two books, face down, so I wouldn’t lose the page.",
        draw(b, k, t) {
          b.img(telly(), 0, 0);
          b.g.globalAlpha = 0.45;
          for (let y = 34; y < 142; y += 2) b.r(78, y, 164, 1, "#0d0b13");
          b.g.globalAlpha = 1;
          if (Math.sin(t * 2.4) > -0.5) b.r(124, 80, 72, 17, "#0d0b13").r(124, 80, 72, 1, "#e9e6ee").r(124, 96, 72, 1, "#e9e6ee").r(131, 84, 3, 9, "#e9e6ee").r(136, 84, 3, 9, "#e9e6ee").tiny("PAUSED", 166, 86, "#ffffff", 2);
          glow(b, 160, 88, 150, "120,170,220", 0.16);
        },
      },
      {
        sec: 7, sound: "paper", say: "So I folded the letter, and put it in my pocket.",
        draw(b, k, t) {
          b.r(0, 0, W, H, COAT[1]).r(0, 0, 40, H, COAT[0]).r(100, 0, 3, H, COAT[0]).r(103, 0, 2, H, COAT[3]).line(262, 0, 276, 180, COAT[0], 3);
          for (let y = 20; y < 180; y += 46) b.ell(90, y, 5, 5, COAT[0]).ell(90, y, 4, 4, COAT[3]).r(89, y - 1, 1, 1, COAT[0]).r(91, y + 1, 1, 1, COAT[0]);
          // The letter goes down with his fingers on it, and stays there.
          const down = during(t, 1, 3.4) * 58;
          const y = 32 + down;
          b.r(143, y - 1, 66, 46, "#6f5540").r(144, y, 64, 44, PAPER[3]).r(144, y + 40, 64, 4, PAPER[1]).line(144, y, 176, y + 22, PAPER[0]).line(207, y, 176, y + 22, PAPER[0]).ell(176, y + 21, 5, 5, "#7a2430").ell(175, y + 20, 4, 4, "#a8352a");
          const h = y - during(t, 4, 5.8) * 96;
          b.img(reaching([COAT[0], COAT[2], COAT[3]], [PAPER[2], PAPER[1]]), 148, h - 116);
          // The pocket is in front of all of it.
          b.r(126, 104, 100, 76, COAT[0]).r(128, 106, 96, 74, COAT[2]).r(128, 106, 96, 6, COAT[3]).r(128, 112, 96, 1, COAT[0]);
          for (let x = 132; x < 222; x += 7) b.r(x, 116, 4, 1, "#5a4f6b");
          for (let q = 120; q < 180; q += 7) b.r(131, q, 1, 4, "#5a4f6b").r(220, q, 1, 4, "#5a4f6b");
          glow(b, 60, 30, 170, "255,200,130", 0.16);
        },
      },
      {
        sec: 7, sound: "drops", say: "I left the games paused, put on my coat, and went out to post it.",
        draw(b, k, t) {
          b.img(mailRow(), 0, 0);
          const up = Math.round(Math.sin(t * 1.3) * 0.7);
          put(b, hooded(), 118 + ease(clamp(t / 4)) * 14, 174 + up);
          glow(b, 60, 24, 170, "255,200,130", 0.22);
          rain(b, t, 80);
          drops(b, t, 150, 178, 22);
        },
      },
      {
        sec: 7, sound: "thunder", say: "Lightning hit the antenna.",
        draw(b, k, t, art) {
          b.img(antenna(), 0, 0);
          // One slow bloom of light. Nothing blinks.
          const a = during(t, 0.2, 0.9) * (1 - during(t, 1.4, 4.2));
          b.g.globalAlpha = a;
          b.img(bolt(), 0, 0);
          b.g.globalAlpha = 1;
          if (!art.still) glow(b, 160, 50, 170, "190,214,255", a * 0.6);
          WIRE.slice(1).forEach((p, i) => b.line(...WIRE[i], ...p, "#17131e", 2));
          const run = during(t, 2.6, 6) * 3;
          WIRE.slice(1).forEach(([x, y], i) => {
            const [x0, y0] = WIRE[i];
            const q = clamp(run - i);
            if (q) b.line(x0, y0, x0 + (x - x0) * q, y0 + (y - y0) * q, "#7ef0be", 2);
            if (q && q < 1) glow(b, x0 + (x - x0) * q, y0 + (y - y0) * q, 26, CRACK, 0.8);
          });
          rain(b, t, 70);
        },
      },
      {
        sec: 8, sound: "static", say: "And something on the screen looked up.",
        draw(b, k, t, art) {
          b.img(telly(), 0, 0);
          const wake = during(t, 0.4, 1.8);
          const who = [["theresa", 0], ["ciri", 1], ["fran", 2], ["cahara", 3]];
          for (const [id, i] of who) {
            const [x, y, w, h] = PANES[i];
            const turn = t > 2.6 + i * 0.55;
            const s = faces(art, id);
            b.g.save();
            b.g.beginPath();
            b.g.rect(x, y, w, h);
            b.g.clip();
            put(b, turn ? s.down[0] : s[i % 2 ? "left" : "right"][0], x + (i % 2 ? 24 : 58), y + h + 8 + (id === "fran" ? 4 : 0), 1);
            b.g.restore();
          }
          shade(b, "8,6,14", 0.5 * (1 - wake));
          for (const [x, y, w, h] of PANES) {
            b.g.globalAlpha = wake * 0.9;
            b.r(x - 1, y - 1, w + 2, 1, "#7ef0be").r(x - 1, y + h, w + 2, 1, "#7ef0be").r(x - 1, y, 1, h, "#7ef0be").r(x + w, y, 1, h, "#7ef0be");
            b.g.globalAlpha = 1;
          }
          glow(b, 160, 88, 160, CRACK, 0.3 * wake);
        },
      },
      {
        sec: 9, sound: "clock", say: "When I got home, it was 2:14. Then it was 2:15.", then: [4.6, "Then it was 2:14."],
        draw(b, k, t) {
          b.img(clockFace(), 0, 0);
          const now = t < 2.2 ? "214" : t < 4.8 ? "215" : "214";
          clock(b, now);
          // It doesn't blink over. The last number slides back down.
          const slip = during(t, 4.4, 5.2);
          if (slip > 0 && slip < 1) b.r(191, 70, 34, 56 * slip, "#120b0d");
          glow(b, 160, 95, 110, "255,90,72", 0.16);
          shade(b, "10,8,24", 0.18);
        },
      },
      {
        sec: 8, sound: null, say: "That was eleven nights ago.",
        draw(b, k, t) {
          pan(b, street(), 1 - ease(k), [50, 0], [50, 40]);
          const y = 40 * (1 - ease(k));
          glow(b, 160, 114 - y, 92, "255,190,112", 0.42);
          // Somebody is standing at the window.
          b.r(155, 106 - y, 11, 22, "#3a2320").ell(160, 103 - y, 5, 5, "#3a2320");
          glow(b, 160, 40 - y, 40, CRACK, 0.3);
          shade(b, "6,5,14", during(t, 5.5, 7.8) * 0.95);
        },
      },
    ],
  },
  ...middle,
  ...tending,
  ...endings,
};
