// The town as painted in art/kota. It has to be here before the scenes are
// built, because furniture casts its shadow on it and water reads it.
import { canvas } from "./brush.js";
import { THINGS_AT } from "./kota.data.js";
import { TREES_AT } from "./pohon.data.js";
import { WORLD_AT } from "./perabot.data.js";
import { ODD_AT } from "./ganjil.data.js";
import { LANE_AT } from "./gang.data.js";

const files = import.meta.glob("../art/kota/*.webp", { eager: true, query: "?url", import: "default" });
const pics = {};
// A picture that doesn't come the first time is asked for twice more.
const load = (id, url, tries = 3) =>
  new Promise((done) => {
    const img = new Image();
    img.onload = () => done((pics[id] = img));
    img.onerror = () => (tries > 1 ? setTimeout(() => load(id, url, tries - 1).then(done), 600) : done(null));
    img.src = url;
  });
let ready = null;
export const kota = () =>
  (ready ||= Promise.all(Object.entries(files).map(([path, url]) => load(path.match(/([^/]+)\.webp$/)[1], url))));

// A place, on a canvas of its own so the game may still draw on it.
export function place(id, w, h) {
  const c = canvas(w, h);
  if (pics[id]) c.getContext("2d").drawImage(pics[id], 0, 0);
  return c;
}
const cutOut = (sheet, [x, y, w, h], below = 0) => {
  const c = canvas(w, h + below);
  if (pics[sheet]) c.getContext("2d").drawImage(pics[sheet], x, y, w, h, 0, 0, w, h);
  return c;
};
// One thing out of the sheet, standing on the bottom edge.
export const thing = (id, below = 0) => cutOut("barang", THINGS_AT[id], below);
export const tree = (id) => cutOut("pohon", TREES_AT[id]);
export const gear = (id) => cutOut("perabot", WORLD_AT[id]);
export const odd = (id) => cutOut("ganjil", ODD_AT[id]);
export const lane = (id) => cutOut("gangbarang", LANE_AT[id]);

// What is on the other side of a window: the street's own hour and weather.
// "sea" looks out over the road from upstairs, "roofs" is the back of the town.
export function outlook(w, h, kind, off = 0) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const r = (x, y, a, b, color, alpha = 1) => {
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), a, b);
  };
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
  return (_, time, t) => {
    const sky = t.skies.town;
    const late = Math.max(0, Math.min(1, t.dawn * 2 - 1));
    const grey = sky.cloud * 0.5;
    const cold = sky.cover > 0.3;
    for (let i = 0; i < 6; i++) {
      const top = [28 + i * 5, 34 + i * 6, 58 + i * 7].map((v) => v + (66 - v) * grey * 0.4);
      r(0, (i * h) / 6, w, Math.ceil(h / 6) + 1, mix(top, [150 + i * 18, 160 + i * 9, 186 - i * 8], late));
    }
    if (sky.cloud < 0.4 && late < 0.5) for (let i = 0; i < 5; i++) r((i * 17 + off + 5) % w, (i * 7 + 3) % (h * 0.4), 1, 1, "#cfd3dc", 0.8 - sky.cloud);
    const dark = (night, day) => mix(night, day, late);
    if (kind === "sea") {
      const y = Math.round(h * 0.5);
      r(0, y, w, h - y, dark([26, 38, 60], [104, 128, 148]));
      for (let i = 0; i < 4; i++) r(((i * 13 + time * 1.6) % (w + 8)) - 8, y + 2 + i * 2, 7, 1, dark([74, 96, 124], [214, 206, 190]), 0.6);
      r(0, y + 9, w, 2, dark([92, 98, 110], [206, 196, 176]));
      r(0, y + 11, w, h, cold ? dark([112, 122, 142], [214, 220, 230]) : dark([38, 44, 58], [128, 124, 120]));
      // The lamp across the road, at the height it has from up here.
      r(30, y - 9, 1, 24, dark([20, 22, 32], [70, 72, 78]));
      r(28, y - 13, 5, 5, late > 0.6 ? "#a9a493" : "#ffd98a");
      if (late < 0.6) { r(24, y - 17, 13, 13, "#ffb860", 0.16); r(21, y + 14, 19, 3, "#ffb860", 0.2); }
      // Bang Zul's cloth, and the light under it.
      r(3, y + 7, 17, 3, dark([66, 100, 118], [122, 164, 176]));
      r(4, y + 10, 15, 4, "#e29a4a", 0.75);
    } else {
      for (let i = -1; i < 4; i++) {
        const x = i * 21 - (off % 21);
        const y = Math.round(h * (0.48 + ((i + off + 5) % 3) * 0.1));
        r(x, y, 20, h, dark([20, 24, 36], [98, 92, 92]));
        for (let j = 0; j < 5; j++) r(x - 1 + j, y - j, 22 - j * 2, 1, cold ? dark([124, 134, 154], [226, 230, 238]) : dark([44, 34, 42], [142, 96, 80]));
        if ((i + off) % 2) r(x + 7, y + 8, 5, 6, late > 0.6 ? "#7d8794" : "#e29a4a");
      }
    }
    const now = t.reduced ? 0 : time;
    for (let i = 0; i < Math.round(sky.rain * w * 0.5); i++) {
      const y = (i * 37.7 + now * 120) % (h + 6);
      r((i * 23.3 - y * 0.12 + w) % w, y - 4, 1, 4, "#a9bdd6", 0.6);
    }
    for (let i = 0; i < Math.round(sky.snow * w * 0.5); i++) r((i * 23.3 + Math.sin(now + i) * 3 + w) % w, (i * 37.7 + now * (9 + (i % 4) * 3)) % h, 1, 1, "#eef2f8", 0.8);
    // Drops on the glass find their own way down.
    if (sky.rain > 0.1)
      for (let i = 0; i < 5; i++) r((i * 11 + 4) % w, (now * (3 + i) + i * 9) % h, 1, 3, "#cddcec", 0.5);
    if (sky.fog > 0.2) r(0, 0, w, h, "#9aa4b8", sky.fog * 0.4);
    if (cold) { r(0, h - 3, w, 3, "#e8eef6", 0.7); r(0, h - 5, 7, 2, "#e8eef6", 0.5); r(w - 9, h - 4, 9, 2, "#e8eef6", 0.5); }
    r(w / 2 - 1, 0, 2, h, "#4a3630");
    r(0, h / 2 - 1, w, 2, "#4a3630");
    r(0, 0, w, 2, "#14101a", 0.5);
    g.globalAlpha = 1;
    return c;
  };
}
