// Two people who both trust Sebas find out that they like each other. Now and
// then one of them is over at the other's place, instead of at their own.
import { trusts } from "../bonds.js";
import { helm } from "./wilds.js";

// key: [who visits, who is visited, where, the visitor's spot, the host's spot]
export const PAIRS = {
  album: ["photographer", "nenek", "street", { x: 430, y: 420, face: "left" }],
  break: ["courier", "cook", "street", { x: 802, y: 420, face: "left" }],
  cups: ["student", "barista", "warung", { x: 146, y: 168, face: "up" }],
  round: ["nurse", "guard", "street", { x: 284, y: 242, face: "left" }, { x: 250, y: 242, face: "right" }],
  water: ["driver", "fisher", "street", { x: 266, y: 414, face: "down" }],
  post: ["rider", "archivist", "archive", { x: 262, y: 138, face: "left", mask: helm }, { x: 226, y: 136, face: "right" }],
  goats: ["keeper", "stars", "hill", { x: 500, y: 264, face: "left" }],
};
export const friendOf = (id, flags) => {
  const p = Object.values(PAIRS).find(([a, b]) => a === id || b === id);
  const other = p && (p[0] === id ? p[1] : p[0]);
  return other && trusts(id, flags) && trusts(other, flags) ? other : null;
};

// Puts the second place into the scenes, and keeps everybody to one at a time.
export function befriend(scenes, sheet) {
  for (const [key, [guest, host, scene, there, moved]] of Object.entries(PAIRS)) {
    const on = (t) => Boolean(t.duos[key]?.on);
    const usual = (id) => {
      for (const s of Object.values(scenes))
        for (const p of s.people)
          if (p.id === id) {
            const own = p.when;
            p.when = (t) => !on(t) && (!own || own(t));
          }
    };
    usual(guest);
    if (moved) usual(host);
    scenes[scene].people.push({ id: guest, sheet: sheet(guest), reach: 34, ...there, when: on });
    if (moved) scenes[scene].people.push({ id: host, sheet: sheet(host), reach: 34, ...moved, when: on });
  }
}
// Decided at a door, never while he is looking, and never so that somebody
// he has just left is standing in the next place as well.
export function pairing(t) {
  for (const [key, [a, b, scene]] of Object.entries(PAIRS)) {
    const old = t.duos[key];
    if (!trusts(a, t.flags) || !trusts(b, t.flags) || t.mode === "title") {
      delete t.duos[key];
      continue;
    }
    const involved =
      scene === t.sceneId || t.scene.people.some((p) => p.id === a || p.id === b);
    if (!old || (!involved && old.until < t.time)) {
      const seen = t.vars.duos || [];
      t.duos[key] = {
        on: !seen.includes(key) || Math.random() < 0.5,
        until: t.time + 120,
      };
    }
    if (t.duos[key].on && scene === t.sceneId && !(t.vars.duos || []).includes(key))
      t.set("duos", [...(t.vars.duos || []), key]);
  }
}
