// Who fights beside him: whoever was walking with him, whatever it is they have
// walked into, and whoever the story has put there.
import { fellows } from "./band.js";
import { FIGHTERS, partner } from "./mates.js";

export function helpers(t, at, must, every) {
  const first = t.company();
  const near = [first, ...fellows(t, first)].filter((p) => p && FIGHTERS.has(p.id));
  return [...new Set([...must, ...near.map((p) => p.id)])].map((id, i) => {
    const p = near.find((q) => q.id === id) || { x: at.x + (i ? 62 : -60), y: at.y + 30 };
    // Whoever is still wearing a bandage doesn't jump about in it.
    return partner(p.x, p.y, id === "ciri" ? every : undefined, { id, sore: id === "ciri" && t.flags.has("r4") && !t.flags.has("r6") });
  });
}
