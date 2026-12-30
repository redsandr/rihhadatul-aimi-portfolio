// What the sky does and why. The story comes first: some moments have a weather
// of their own. The rest of the time a deck is dealt, so it is mostly dry, every
// kind turns up, and it never rains twice in a row.
import { nightOf, open } from "../malam.js";
import { canPost } from "../order.js";
import { brews } from "./visitors.js";

// One turn of the deck is about half an hour. Each entry is a small story with
// a way in and a way out, and its length in seconds.
const SPELLS = {
  clear: [["clear", 110]],
  breeze: [["breeze", 80], ["clear", 40]],
  windy: [["breeze", 25], ["wind", 60], ["breeze", 30]],
  haze: [["haze", 110]],
  mist: [["mist", 35], ["fog", 60], ["mist", 35]],
  cloudy: [["overcast", 90]],
  shower: [["overcast", 30], ["drizzle", 55], ["overcast", 25]],
  sunrain: [["breeze", 20], ["sunrain", 50], ["clear", 40]],
  rain: [["breeze", 15], ["overcast", 35], ["drizzle", 25], ["rain", 65], ["drizzle", 30], ["mist", 35]],
  // Only afterwards, and only now and then.
  snow: [["overcast", 30], ["chill", 35], ["flurry", 100], ["frost", 60], ["flurry", 40], ["thaw", 45]],
  storm: [["wind", 25], ["overcast", 25], ["rain", 25], ["storm", 55], ["rain", 25], ["drizzle", 25], ["mist", 35]],
};
const WET = /shower|rain|storm/;
const DECKS = {
  usual: ["clear", "clear", "clear", "clear", "breeze", "breeze", "windy", "haze", "mist", "cloudy", "cloudy", "shower", "sunrain", "big"],
  // Afterwards there is more grey in it, and no more rain than before.
  after: ["clear", "clear", "breeze", "breeze", "mist", "mist", "cloudy", "cloudy", "cloudy", "haze", "windy", "snow", "shower", "big"],
};
export function deal(w, deck) {
  if (!w.deck?.length || w.from !== deck) {
    const cards = DECKS[deck].map((c) => (c === "big" ? ((w.big = !w.big) ? "rain" : "storm") : c));
    for (let i = cards.length; --i > 0; ) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    // Something dry between any two wet ones, also across two decks.
    const wet = cards.filter((c) => WET.test(c));
    const dry = cards.filter((c) => !WET.test(c));
    const gap = Math.floor(dry.length / wet.length);
    w.deck = wet.flatMap((c, i) => [...dry.slice(i * gap, i === wet.length - 1 ? dry.length : (i + 1) * gap), c]);
    w.from = deck;
  }
  return SPELLS[w.deck.shift()].map(([kind, sec]) => [kind, sec * (0.8 + Math.random() * 0.4)]);
}

const on = (t, f) => t.flags.has(f);
const step = (t, a, z) => on(t, a) && !on(t, z);
const part = (t) => Number(t.vars.fri) || 0;
const OAK = { x: 430, y: 356 };
// How close the cold has come. It starts on the road, before anybody sees a
// flake, and it follows whoever brought it.
const hunted = (t) => step(t, "r3", "r4-met") || step(t, "r6-on", "r6-won") || step(t, "pk-on", "pk-won");
// Once he has come it is winter, everywhere under this sky, and it stays winter
// until the way he came in has shut. No spell in between, and no thaw before.
export const winter = (t) => t.mode === "play" && !part(t) && step(t, "r4-met", "r6-won");
const cold = (t) => {
  if (t.sceneId !== "forest") {
    if (!winter(t)) return /crossroad|hill/.test(t.sceneId) && step(t, "r3", "r4-met") ? "chill" : null;
    // It snows for a while, and then it is only cold for a while.
    return step(t, "r6-on", "r6-won") || ((t.wx.clock || 0) / 75) % 2 < 1 ? "flurry" : "chill";
  }
  const s = t.scene.state;
  if (s.fight) {
    const { boss, foes = [] } = s.fight;
    const left = boss ? boss.hp / (boss.full || boss.most || 12) : foes.length ? 0.8 : 1;
    return left < 0.5 || t.wx.blizzard ? "blizzard" : "frost";
  }
  if (s.iron || s.eyes || s.frost > 0.3) return "frost";
  if (winter(t)) return "flurry";
  if (!hunted(t)) return null;
  return Math.hypot(t.me.x - OAK.x, (t.me.y - OAK.y) * 1.3) < 240 ? "flurry" : "chill";
};
// First match wins.
const STORY = [
  [cold, null],
  // Nobody gets rained on in his first ten minutes.
  [(t) => !on(t, "t1"), "clear"],
  // A table in the street is laid because the evening allows it.
  [(t) => Boolean(t.feast) || step(t, "r1-on", "r2-on") || step(t, "jeda", "sp2"), "breeze"],
  // Kak Mutia said the next time it rains.
  [(t) => brews(t), null],
  // She has gone. It isn't raining. It would be easier if it were.
  [(t) => step(t, "r6", "kn"), "overcast"],
  // Nobody sits on the pavement in the dark, or on the sea wall, in the rain.
  [(t) => nightOf(t.flags) === 5 && open(5, t.flags), "overcast"],
  [(t) => nightOf(t.flags) === 7 && open(7, t.flags), "clear"],
  [(t) => step(t, "sp5", "cf"), "mist"],
  // The last walk to the red box.
  [(t) => !on(t, "posted") && canPost({ done: t.done || new Set(), flags: t.flags, vars: t.vars }), "clear"],
  [(t) => part(t) === 1 || part(t) === 2, "mist"],
  [(t) => part(t) === 3, "clear"],
  [(t) => part(t) === 4, "breeze"],
  [(t) => part(t) === 5 || part(t) === 6, "overcast"],
  [(t) => part(t) === 7 && !on(t, "knock"), "clear"],
];
export function story(t) {
  if (t.mode !== "play") return "clear";
  if (t.sceneId === "mill") return null;
  for (const [when, kind] of STORY) {
    const hit = when(t);
    if (hit) return kind || hit;
  }
  return null;
}
export const deckOf = (t) => (part(t) === 7 ? "after" : "usual");
