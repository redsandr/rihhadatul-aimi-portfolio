// Everybody but Sebas, as drawn in art/warga. One lossless picture a person;
// orang.data.js knows where in it everything is.
import { canvas } from "./brush.js";
import { copy, figure } from "./figure.js";
import { small } from "../mood.js";
import { COLS, PAGES, WHO } from "./orang.data.js";

const files = import.meta.glob("../art/orang/*.webp", { eager: true, query: "?url", import: "default" });
const url = (id) => files[`../art/orang/${id}.webp`];
const MOODS = ["calm", "happy", "warm", "laughing", "excited", "shy", "sad", "worried", "scared", "angry", "smug", "surprised", "curious", "tired"];
const at = new Map(PAGES.map((name, i) => [name, i]));
const sheets = {};
// A picture that doesn't come the first time is asked for twice more.
const load = (id, tries = 3) =>
  new Promise((done) => {
    const img = new Image();
    img.onload = () => done((sheets[id] = img));
    img.onerror = () => (tries > 1 ? setTimeout(() => load(id, tries - 1).then(done), 600) : done(null));
    img.src = url(id);
  });
let ready = null;
export const people = () => (ready ||= Promise.all(Object.keys(WHO).map((id) => load(id))));

export function orang(id) {
  const o = WHO[id];
  const [fx, fy, fw, fh, per, from] = o.face;
  const kept = new Map();
  const page = (name) => {
    if (kept.has(name)) return kept.get(name);
    const c = canvas(o.w, o.h);
    const i = at.get(name);
    if (!sheets[id]) return c;
    c.getContext("2d").drawImage(sheets[id], (i % COLS) * o.w, Math.floor(i / COLS) * o.h, o.w, o.h, 0, 0, o.w, o.h);
    kept.set(name, c);
    return c;
  };
  return figure({
    page,
    ready: () => Boolean(sheets[id]),
    face(under, mood, blink, talk, sit) {
      const m = Math.max(0, MOODS.indexOf(small(mood)));
      const i = m * 4 + blink * 2 + talk;
      if (!i || !sheets[id]) return under;
      const c = copy(under);
      c.getContext("2d").drawImage(sheets[id], (i % per) * fw, from + Math.floor(i / per) * fh, fw, fh, fx, fy + (sit ? o.dy : 0), fw, fh);
      return c;
    },
    bare: "bare right",
    asleep: "sleep right",
    drawn: o.drawn,
    // Shoulders, standing and sitting, against the ones the arms were made for.
    k: o.k,
    low: o.sit,
    hip: o.hip,
    chin: o.face[1] + o.face[3] - 1,
    // The top left corner of a square of 28 with the head in the middle.
    crown: [o.w / 2 - 14, o.crown],
    // Too short for these arms.
    small: o.child,
    arm: o.arm,
    leg: o.leg,
  });
}
