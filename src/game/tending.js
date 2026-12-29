// The night he came back with a jar. The pictures are drawn in art/adegan; the
// camp and both faces are the ones from the game.
import { place, reel } from "./place.js";
import { fetchFace, near } from "./town/muka.js";
import { drift } from "./town/snow.js";
import malam from "./art/adegan/malam.png";
import lengan from "./art/adegan/lengan.png";
import obat from "./art/adegan/obat.png";
import tangan from "./art/adegan/tangan.png";

const pic = Object.fromEntries(Object.entries({ malam, lengan, obat, tangan }).map(([k, src]) => [k, Object.assign(new Image(), { src })]));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const soft = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
// Everything near is 160 by 90, shown twice as big.
const cell = (g, name, i, x, y, w = 160, h = 90) => {
  const im = pic[name];
  if (im.naturalWidth) g.drawImage(im, i * w, 0, w, h, Math.round(x) * 2, Math.round(y) * 2, w * 2, h * 2);
};
// His sleeve goes on to the edge of the picture, wherever his hand is.
const sleeve = (g, page, x, y) => {
  const im = pic.tangan;
  if (!im.naturalWidth) return;
  for (let i = 1; i <= x + 1; i++) g.drawImage(im, page * 160, 0, 1, 90, Math.round(x - i) * 2, Math.round(y + i * 0.32) * 2, 2, 180);
};
const grip = (g, what, x, y, open = false) => {
  if (!open) {
    cell(g, "tangan", 0, x, y);
    if (what !== null) cell(g, "obat", what, x, y);
  }
  cell(g, "tangan", open ? 3 : 1, x, y);
  sleeve(g, open ? 3 : 1, x, y);
};
const embers = (g, t, still) => {
  if (still) return;
  for (let i = 0; i < 9; i++) {
    const k = (t * (0.16 + (i % 4) * 0.03) + i * 0.37) % 1;
    g.globalAlpha = Math.sin(k * Math.PI) * 0.9;
    g.fillStyle = k < 0.3 ? "#ffe29a" : k < 0.65 ? "#ffaa4a" : "#ce5c30";
    g.fillRect(Math.round(8 + i * 11 + Math.sin(k * 7 + i) * 6) * 2, Math.round(92 - k * 86) * 2, 2, 2);
  }
  g.globalAlpha = 1;
};
// Step 0 wash, 1 leaves, 2 honey, 3 the bandage, 4 tied.
const arm = (b, k, t, art) => {
  const { g } = b;
  g.imageSmoothingEnabled = false;
  b.focus = 178;
  const f = art.force || 0;
  const step = art.step || 0;
  const breath = art.still ? 0 : Math.round(Math.sin(t * 1.5) * 0.6);
  // It hurts most at the beginning, and she doesn't pull away.
  const wince = art.still || step > 1 ? 0 : f > 0.04 && f < 0.6 ? Math.round(Math.sin(t * 21) * 0.7) : 0;
  cell(g, "malam", 0, 0, 0);
  drift(g, 0, 58, 320, 122, art.town.skies.town.cover, ["rgba(28,38,58,.86)", "rgba(74,72,88,.72)", "rgba(150,104,72,.62)"]);
  embers(g, t, art.still);
  const n = [Math.min(4, Math.round(f * 4)), f < 0.1 ? 4 : f < 0.6 ? 5 : 6, f < 0.08 ? 6 : 6 + Math.ceil(Math.min(1, f) * 3), 9 + Math.min(6, Math.round(f * 6)), 15][step];
  cell(g, "lengan", n, wince, breath);
  const come = soft(t / 0.9);
  // Shaking, at first. Nobody mentions it, and then it's gone.
  const shake = art.still || step ? 0 : Math.sin(t * 17) * 0.8 * (1 - f);
  const at = [
    [24 + Math.sin(t * 5) * 4 * (f > 0.02), -14 + f * 12 + Math.cos(t * 5) * 2 * (f > 0.02) + shake],
    [18 + f * 8, -16 + Math.sin(f * 9) * 4],
    [15 + Math.sin(f * 5) * 3, -28 + f * 10],
    [20 + Math.sin(f * 37.7) * 12, -20 + f * 16 - Math.cos(f * 37.7) * 5],
  ][step];
  if (at) grip(g, step, -60 + (60 + at[0]) * come, at[1] + (1 - come) * 14);
  else grip(g, null, 4 - soft((t - 1.4) / 1.6) * 90, 6, true);
};
// The two of them, with the camp behind, as near as they are when they talk.
const faces = (b, k, t, art) => {
  const { g } = b;
  place(b, art, { at: ["forest", 632, 196], zoom: 2, hour: "night", cast: [] }, t, null);
  g.fillStyle = "rgba(8,12,20,.5)";
  g.fillRect(0, 0, b.w, b.h);
  embers(g, t, art.still);
  g.imageSmoothingEnabled = false;
  const { voice = {} } = art;
  const all = [["ciri", 150, ["tired", "surprised", "warm"][art.step] || "calm", art.step ? [] : ["hurt"]], ["sebas", -26, "calm", []]];
  for (const [id, x, rest, on] of voice.id === "ciri" ? all.reverse() : all) {
    fetchFace(id);
    const says = voice.id === id;
    const lips = says && voice.t < voice.sec ? [0, 1, 2, 1][Math.floor(voice.t * 9) % 4] : 0;
    const shut = !art.still && (t + (id === "ciri" ? 1.7 : 0)) % 4.3 < 0.14 ? 2 : 0;
    const face = near(id, (says && voice.mood) || rest, lips ? 0 : shut, lips, on);
    if (!face) continue;
    const sway = art.still ? 0 : Math.round(Math.sin(t * 1.4 + x) * 0.6);
    g.save();
    if (id === "ciri") {
      g.translate(x + 200, 0);
      g.scale(-1, 1);
      g.translate(-x, 0);
    }
    // Whoever is listening stands a step further from the fire.
    if (voice.id && !says) g.filter = "brightness(.62)";
    g.drawImage(face, x, -12 + sway * 2, 200, 200);
    g.restore();
  }
  art.focus = voice.id === "ciri" ? 214 : voice.id ? 96 : 160;
};
const camp = (b, k, t, art) =>
  place(b, art, {
    at: ["forest", 640, 206], zoom: 2, hour: "night",
    cast: [
      { id: "ciri", x: 618, y: 236, sit: true, mood: art.step ? "calm" : "tired" },
      { id: "sebas", x: 592, y: 240, face: "right" },
      { id: "nurse", x: 650, y: 246, face: "left", mood: "calm" },
    ],
  }, t, art.voice);

export const tending = {
  honey: {
    title: "Honey", end: "Sit with her", skip: "Skip",
    shots: [
      ...reel(camp, `
        nurse: [calm] Wash it first. All of it, not only the part you can look at.
        > It’s going to sting.
        ciri: [tired] Everything stings. Go on.`),
      ...reel(arm, `
        ~ water
        (She looked at the trees. People who’ve done this before don’t look at the arm.)
        @hold Wash it|2.6`),
      ...reel(faces, `
        ciri: [surprised] Ow! That’s turmeric? It’s on my SHIRT!
        > It’s on everybody’s shirt. That’s how you know somebody loves you.
        = 1
        ciri: [laughing] Is that a saying?
        > It is now. Hold still.`),
      ...reel(arm, `
        = 1
        ~ leaves
        (“The miller’s yarrow,” said the nurse. “Press. Harder than you want to.”)
        @hold Press the leaves down|2.2
        = 2
        (Then honey, out of her own bag. It takes its time, and you have to let it.)
        @hold Let it run|3
        = 3
        ~ cloth
        (“Not too tight. You should get one finger under it.”)
        @tap Once more round|6
        = 4
        (My hands had stopped shaking. I don’t know when.)`),
      ...reel(faces, `
        = 2
        ciri: [warm] You’ve got careful hands. Most people patch me up like they’re closing a sack.
        ? I had somebody telling me what to do. => ciri: [warm] So does everybody. They don’t all listen.
        ? I do small things slowly. It’s my whole job. => ciri: [calm] It suits you. It’d suit me, I think.`),
      ...reel(camp, `
        = 1
        @quiet 3.4`),
    ],
  },
};
