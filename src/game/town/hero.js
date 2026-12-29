// Sebas, as drawn in art/sebas. The drawings are kept as text, so they are
// there the moment the town opens; each is unpacked when it is first needed.
import { canvas } from "./brush.js";
import { figure } from "./figure.js";
import { small } from "../mood.js";
import { H, PAGES, PAL, W } from "./hero.data.js";

const inks = PAL.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
const ABC = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const made = new Map();
// A face goes on top of whichever body it is given, so it is made each time;
// figure.js remembers the two together.
function page(name, under, fresh) {
  if (!fresh && made.has(name)) return made.get(name);
  const c = canvas(W, H);
  const g = c.getContext("2d");
  if (under) g.drawImage(under, 0, 0);
  const img = g.getImageData(0, 0, W, H);
  let at = 0;
  for (const [, ch, n] of PAGES[name].matchAll(/([a-zA-Z.])(\d*)/g)) {
    const end = at + Number(n || 1);
    const ink = inks[ABC.indexOf(ch)];
    if (ink) for (let i = at; i < end; i++) img.data.set([...ink, 255], i * 4);
    at = end;
  }
  g.putImageData(img, 0, 0);
  if (!fresh) made.set(name, c);
  return c;
}
// His eye shut: the lid comes down to where the lower one is.
function asleep() {
  const c = canvas(W, H);
  const g = c.getContext("2d");
  g.drawImage(page("right"), 0, 0);
  g.fillStyle = "#d49474";
  g.fillRect(21, 18, 5, 1);
  g.fillRect(22, 19, 4, 1);
  g.fillStyle = "#0c0a10";
  g.fillRect(22, 20, 4, 1);
  made.set("sleep right", c);
  return c;
}
export const hero = () =>
  figure({
    page: (name) => (name === "sleep right" && !made.has(name) ? asleep() : page(name)),
    asleep: "sleep right",
    face(under, mood, blink, talk, sit) {
      const key = `face ${sit ? "sit" : "up"} ${small(mood)}${blink}${talk}`;
      return PAGES[key] ? page(key, under, true) : under;
    },
    hero: true,
    // How much lower his shoulders are than the ones the arms were made for.
    k: 0.9,
    low: 1,
    hip: 15,
    chin: 25,
    crown: [6, 0],
    small: false,
    arm: { upper: "#231e29", shade: "#17131c", cuff: "#463d4d", fore: "#231e29", under: "#17131c", hand: "#d49474", rolled: false },
    leg: { mid: "#282838", sole: "#2b1c1c", toe: "#4b3029" },
  });
