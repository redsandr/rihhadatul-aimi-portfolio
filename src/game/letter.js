// One man, one box, eleven nights. The pictures are drawn in art/letter;
// this file only decides when they move.
import { reel } from "./place.js";
import back from "./art/letter/back.png";
import face from "./art/letter/face.png";
import front from "./art/letter/front.png";
import hand from "./art/letter/hand.png";
import paper from "./art/letter/paper.png";
import post from "./art/letter/post.png";
import slot from "./art/letter/slot.png";
import street from "./art/letter/street.png";
import walk from "./art/letter/walk.png";
import wet from "./art/letter/wet.png";

const pic = Object.fromEntries(
  Object.entries({ back, face, front, hand, paper, post, slot, street, walk, wet }).map(([k, src]) => [k, Object.assign(new Image(), { src })]),
);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const soft = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
const span = (t, a, b) => soft((t - a) / (b - a));
const frame = (b, name, w, i, x, y) => {
  const im = pic[name];
  if (im.naturalWidth) b.g.drawImage(im, i * w, 0, w, im.naturalHeight, Math.round(x), Math.round(y), w, im.naturalHeight);
};
// Everything is drawn walking right; tonight he comes from the crossing.
const mirrored = (b, name, w, i, x, y) => {
  b.g.save();
  b.g.translate(Math.round(x) + w, 0);
  b.g.scale(-1, 1);
  frame(b, name, w, i, 0, y);
  b.g.restore();
};
const noise = (n) => ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1;
// Rain in two depths. `much` lets it stop the way rain does: fewer, not slower.
const pour = (b, t, { much = 1, floor = 156, warm = 0, near = 1 } = {}) => {
  const g = b.g;
  for (let i = 0; i < 90; i++) {
    if (noise(i + 9) > much) continue;
    const front = i % 3 === 0;
    const speed = front ? 340 : 230;
    const len = front ? 9 : 5;
    const y = ((noise(i) * 220 + t * speed) % 220) - 20;
    const x = (noise(i + 40) * 380 - y * 0.16 + 380) % 380 - 20;
    if (!front && y > floor) continue;
    g.globalAlpha = (front ? 0.3 : 0.2) * near;
    b.line(x, y, x - len * 0.16, y + len, warm && Math.abs(x - warm) < 46 ? "#ffc76e" : "#7c93b6");
  }
  for (let i = 0; i < 16; i++) {
    if (noise(i + 70) > much) continue;
    const k = (t * 1.9 + noise(i + 5)) % 1;
    const x = noise(i + Math.floor(t * 1.9 + noise(i + 5)) * 17) * 320;
    g.globalAlpha = (1 - k) * 0.4;
    const y = floor + 3 + noise(i + 31) * 18;
    b.r(x - 1 - k * 3, y, 1, 1, "#7c93b6").r(x + 1 + k * 3, y, 1, 1, "#7c93b6");
    if (k < 0.4) b.r(x, y - 2, 1, 2, "#7c93b6");
  }
  g.globalAlpha = 1;
};
const DIGIT = { 1: "010110010010111", 2: "111001111100111", 4: "101101111001001", 5: "111100111001111", ":": "000010000010000" };
const digits = (b, text, x, y, color) =>
  [...text].forEach((ch, n) => [...DIGIT[ch]].forEach((on, i) => +on && b.r(x + (n * 4 + (i % 3)) * 2, y + Math.floor(i / 3) * 2, 2, 2, color)));
const BOX = 172; // where he stands, on the long picture of his street
const town = (b, t, { cam = 0, x = BOX, pose = null, step = 0, time = "2:14", much = 1, clear = 0 }) => {
  const c = Math.round(cam);
  b.focus = clamp(x - c + 44, 90, 230);
  b.g.drawImage(pic.street, -c, 0);
  // The sky opens a little, over the wall.
  for (let i = 0; i < 9; i++) {
    b.g.globalAlpha = clamp(clear * 9 - i);
    b.r(4 + noise(i + 3) * 74 - c, 6 + noise(i + 13) * 50, 1, 1, "#b4b9bc");
  }
  b.g.globalAlpha = 1;
  const im = pic.wet;
  if (im.naturalWidth) b.g.drawImage(im, 0, (Math.floor(t * 6) % 6) * 14, 400, 14, -c, 146, 400, 14);
  // His own clock, in his own window.
  digits(b, time, 275 - c, 102, time === "2:15" ? "#ffe3a4" : "#d24a35");
  b.g.drawImage(pic.front, -c, 0);
  b.g.globalAlpha = 0.35;
  b.r(x - 11 - c, 173, 23, 2, "#0f1019").r(x - 8 - c, 175, 17, 1, "#0f1019");
  b.g.globalAlpha = 1;
  if (pose === null) mirrored(b, "walk", 40, Math.floor(step) % 24, x - 20 - c, 113);
  else mirrored(b, "post", 40, pose, x - 20 - c, 113);
  pour(b, t, { much, warm: 231 - c, floor: 158 });
};
// Close up, one drawn pixel is two on the stage, for everything alike.
const near = (b, draw) => {
  const g = b.g;
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(320, 0);
  g.scale(-2, 2);
  draw(g);
  g.restore();
};
const portrait = (b, t, { eyes = 0, much = 1 }) => {
  b.focus = 148;
  const up = Math.sin(t * 1.5) > 0.3 ? 1 : 0;
  // Blinks, now and then, like everybody.
  const wink = t % 4.6;
  const lid = eyes < 3 && wink > 4.3 ? (wink > 4.36 && wink < 4.52 ? 3 : 2) : eyes;
  near(b, () => {
    b.g.drawImage(pic.back, 0, 0);
    b.g.save();
    b.g.translate(160, 0);
    b.g.scale(-1, 1);
    digits(b, "2:14", 99, 58, "#7d3330");
    b.g.restore();
    for (let i = 0; i < 26; i++) {
      if (noise(i + 9) > much) continue;
      const y = ((noise(i) * 110 + t * 150) % 110) - 10;
      b.g.globalAlpha = 0.35;
      b.r(Math.round((noise(i + 40) * 170 - y * 0.16 + 170) % 170), Math.round(y), 1, i % 3 ? 3 : 5, "#4b5c78");
    }
    b.g.globalAlpha = 1;
    frame(b, "face", 100, lid, 34, up);
    // Breath, in the cold, on the way out only.
    const k = (t % 3.8) / 3.8;
    if (k > 0.35 && k < 0.95) {
      const q = (k - 0.35) / 0.6;
      b.g.globalAlpha = 0.28 * (1 - q) * clamp(q * 3);
      for (let i = 0; i < 5; i++) b.r(Math.round(112 + q * 14 + i * 3 * q), Math.round(68 - q * 7 + Math.sin(i * 2 + t) * 2 * q), Math.round(2 + q * 4), Math.round(1 + q * 2), "#7e8791");
      b.g.globalAlpha = 1;
    }
    // Water finds the end of his hair.
    const d = (t % 2.7) / 2.7;
    if (much && d > 0.5) b.r(117, Math.round(60 + (d - 0.5) ** 2 * 250), 1, 2, "#b4b9bc");
  });
};
const hands = (b, t, { push = 0, grip = 0, gone = 0, shake = 0, much = 1 }) => {
  b.focus = 142;
  const jx = Math.round(Math.sin(t * 31) * shake * 0.7);
  const jy = Math.round(Math.sin(t * 23) * shake * 0.5);
  near(b, (g) => {
    g.drawImage(pic.slot, 0, 0);
    const x = Math.round(push * 47) - 16 + jx;
    const away = Math.round(gone * 26);
    layer(b, 0, grip, x - away, jy + Math.round(gone * 6));
    // Only as much of the letter as is still outside.
    g.save();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(93, 0);
    g.lineTo(93, 33);
    g.lineTo(104, 58);
    g.lineTo(104, 90);
    g.lineTo(0, 90);
    g.clip();
    g.drawImage(pic.paper, x + Math.round(gone * 90), jy);
    g.restore();
    layer(b, 1, grip, x - away, jy + Math.round(gone * 6));
    for (let i = 0; i < 22; i++) {
      if (noise(i + 9) > much) continue;
      const y = ((noise(i) * 110 + t * 170) % 110) - 10;
      g.globalAlpha = 0.4;
      b.r(Math.round((noise(i + 40) * 170 - y * 0.16 + 170) % 170), Math.round(y), 1, i % 3 ? 3 : 6, "#7e8791");
    }
    g.globalAlpha = 1;
  });
};
// The hand is two pictures: what goes under the paper, and what goes over it.
// Pushed forward, his sleeve goes on past the edge of its picture.
const layer = (b, over, grip, x, y) => {
  const im = pic.hand;
  if (x > 0 && im.naturalWidth) b.g.drawImage(im, (grip * 2 + over) * 160, 0, 1, 90, 0, y, x, 90);
  frame(b, "hand", 160, grip * 2 + over, x, y);
};

const walkIn = (b, k, t, a) => {
  const go = a.still ? 1 : clamp(t / 9.4);
  const x = 414 - go * (414 - BOX);
  const cam = 80 * (1 - span(414 - x, 70, 220));
  if (go < 1) return town(b, t, { cam, x, step: (414 - x) / 1.58 });
  const s = t - 9.4;
  town(b, t, { pose: s < 0.7 ? 0 : s < 0.9 ? 1 : s < 1.1 ? 2 : s < 1.3 ? 3 : 4 + (Math.floor(s / 1.6) % 2) });
};
export const letter = {
  title: "The seventh claim",
  skip: "Skip",
  end: "2:15",
  music: "silence",
  shots: [
    ...reel(walkIn, `
      (Thursday. It has been Thursday for eleven nights.)
      > I know every crack between my door and this box.
      > Six claims in here. Somebody else checked every one of them.`),
    ...reel((b, k, t, a) => portrait(b, t, { eyes: a.step < 2 ? (t > 1.6 ? 1 : 0) : 3 }), `
      > There’s a seventh. I never wrote it down.
      = 2
      (I’m ready.)`),
    ...reel((b, k, t, a) => hands(b, t, { push: a.step ? 0.9 : a.force * 0.92, shake: a.step ? 1 : clamp(a.force * 1.6) }), `
      ~ paper
      (It weighs nothing.)
      @hold Hold to post it|3|0.98
      = 1
      (It stopped where it always stops. That isn’t the box. That’s my hand.)`),
    ...reel((b, k, t, a) => portrait(b, t, { eyes: a.step === 1 ? 3 : a.step === 2 ? 0 : 1 }), `
      > If it goes in, it’s Friday. And everybody goes home.
      = 1
      @quiet 2.2
      = 2
      > ... They should get to go home.`),
    ...reel((b, k, t, a) => {
      const q = a.step ? clamp((t - (a.memo.let ??= t)) / 1.5) : 0;
      hands(b, t, { push: 0.92, shake: a.step ? 0 : 1 - a.force, grip: a.step ? 2 : a.force > 0.55 ? 1 : 0, gone: q ** 2 });
    }, `
      (So I stopped pushing.)
      @hold Open your hand|2
      = 1
      ~ stamp
      @quiet 2`),
    ...reel((b, k, t, a) => town(b, t, {
      pose: t < 1.6 ? 6 : t < 1.8 ? 7 : t < 2 ? 8 : t < 5 ? 9 : t < 7 ? 10 : 9,
      time: t > 2.4 ? "2:15" : "2:14",
      much: a.still ? 0 : 1 - span(t, 3, 9),
      clear: span(t, 5, 11),
    }), `
      @quiet 4
      (2:15.)
      (The rain had been waiting for it, too.)
      @quiet 3.5`),
  ],
};
