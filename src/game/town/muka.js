// Everybody's face, near, as drawn in art/wajah. One lossless book a person: a
// row a feeling; rest, half shut, shut, between two sounds, open. The last two
// rows are what can be on a face, each on its own, so sauce can laugh.
import { canvas } from "./brush.js";
import { drape } from "./dress.js";

const files = import.meta.glob("../art/muka/*.webp", { eager: true, query: "?url", import: "default" });
// In the order of the rows, with how far the head moves in each.
const TILT = {
  calm: [0, 0], happy: [0, -1], warm: [0, 0], laughing: [0, -2], excited: [1, -2], shy: [-1, 1], sad: [0, 2], worried: [0, 1], scared: [-1, 1], angry: [1, 1],
  smug: [0, -1], surprised: [0, -1], curious: [1, 0], tired: [0, 1], hurt: [-1, 2], crying: [0, 2], cold: [0, 1], sleepy: [-1, 2], eating: [0, 0],
};
const ROWS = Object.keys(TILT);
const ON = ["hurt", "sauce", "sweat", "wet", "flour", "plaster", "mud", "flush", "snow"];
const N = 100;
const books = {};
const coming = {};
const url = (id) => files[`../art/muka/${id}.webp`];
export const drawn = (id) => Boolean(url(id));
export const open = (id) => Boolean(books[id]);
// A book that doesn't come the first time is asked for twice more.
export function fetchFace(id, tries = 3) {
  if (!url(id)) return Promise.resolve(null);
  return (coming[id] ||= new Promise((done) => {
    const img = new Image();
    img.onload = () => done((books[id] = img));
    img.onerror = () => {
      coming[id] = null;
      if (tries > 1) setTimeout(() => fetchFace(id, tries - 1).then(done), 600);
      else done(null);
    };
    img.src = url(id);
  }));
}
// The rest of them one after another, once the town itself has arrived.
export async function fetchFaces() {
  for (const path of Object.keys(files)) await fetchFace(path.match(/([\w-]+)\.webp$/)[1]);
}
// blink: 1 half, 2 shut. talk: 1 between two sounds, 2 open. on: what is on it.
export function near(id, mood = "calm", blink = 0, talk = 0, on = [], tight = false, worn = null) {
  const book = books[id];
  if (!book) return null;
  const m = mood in TILT ? mood : "calm";
  const col = talk ? 2 + Number(talk) : Number(blink);
  const out = canvas(N, N);
  const g = out.getContext("2d");
  g.drawImage(book, col * N, ROWS.indexOf(m) * N, N, N, 0, 0, N, N);
  for (const what of on) {
    const i = ON.indexOf(what);
    if (i >= 0) g.drawImage(book, (i % 5) * N, (ROWS.length + Math.floor(i / 5)) * N, N, N, ...TILT[m], N, N);
  }
  if (worn) drape(out, worn, TILT[m]);
  if (!tight) return out;
  const small = canvas(52, 52);
  small.getContext("2d").drawImage(out, -33, -27);
  return small;
}
