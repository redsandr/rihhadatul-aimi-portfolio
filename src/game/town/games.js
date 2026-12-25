// The small games that belong to one person. The first time, it starts by
// itself as soon as they've finished talking; after that he can ask again.
const partOf = (t) => Number(t.vars.fri) || 0;
export const GAMES = [
  { open: "hum", at: "street", who: "fisher", from: ["so-1"], flag: "so-hum", next: ["so-2", "so"] },
  { open: "straight", at: "street", who: "andrew", from: ["pt-two"], flag: "pt-face", next: ["fm-on"] },
  { open: "shells", at: "dungeon", who: "cahara", from: ["cc-1", "cc-2", "cc-3", "cc-home"], flag: "cc-cups", next: ["cc"] },
  { open: "sketch", at: "street", who: "sebastian", from: ["sk-1", "sk-2", "sk-3"], flag: "sk-draw", next: ["sk", "w2"] },
  { open: "jar", at: "mill", who: "theresa", from: ["t7-jar"], flag: "t7-taste", next: ["t7"] },
];
const due = (g, t) => !partOf(t) && g.from.every((f) => t.flags.has(f)) && ![g.flag, ...g.next].some((f) => t.flags.has(f));
const near = (t, id) => t.people().some((p) => p.id === id && Math.hypot(p.x - t.me.x, p.y - t.me.y) < 90);
const opens = (g) =>
  function* (t) {
    (t.dealt ||= new Set()).add(g.open);
    t.on.arrive(g.open);
  };
export const gameWith = (t, id) => {
  const g = GAMES.find((q) => q.who === id && q.at === t.sceneId && due(q, t));
  return g ? opens(g) : null;
};
export const gameCues = GAMES.map((g) => ({
  at: g.at,
  when: (t) => due(g, t) && !t.dealt?.has(g.open) && !t.bike.on && near(t, g.who),
  play: opens(g),
}));
