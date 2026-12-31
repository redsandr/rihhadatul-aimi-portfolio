// Two people find out that they like each other. Now and then one of them is
// over at the other's place, instead of at their own. Either they got there by
// themselves (../benang.js), or because they both trust the same man.
import { close } from "../benang.js";
import { trusts } from "../bonds.js";

// key: [who visits, who is visited, where, the visitor's spot, the host's spot]
export const PAIRS = {
  album: ["photographer", "nenek", "street", { x: 430, y: 420, face: "left" }],
  break: ["courier", "cook", "street", { x: 802, y: 420, face: "left" }],
  cups: ["student", "barista", "warung", { x: 146, y: 168, face: "up" }],
  round: ["nurse", "guard", "street", { x: 284, y: 242, face: "left" }, { x: 250, y: 242, face: "right" }],
  water: ["driver", "fisher", "street", { x: 266, y: 414, face: "down" }],
  post: ["rider", "archivist", "archive", { x: 262, y: 138, face: "left" }, { x: 226, y: 136, face: "right" }],
  sea: ["fisher", "nenek", "street", { x: 366, y: 412, sit: "bench", above: 3 }],
  goats: ["keeper", "stars", "hill", { x: 500, y: 264, face: "left" }],
};
const bound = (key, flags, vars) => close(key, vars) || (key !== "sea" && trusts(PAIRS[key][0], flags) && trusts(PAIRS[key][1], flags));
export const friendsOf = (id, { flags, vars }) =>
  Object.keys(PAIRS).filter((key) => PAIRS[key].slice(0, 2).includes(id) && bound(key, flags, vars)).map((key) => (PAIRS[key][0] === id ? PAIRS[key][1] : PAIRS[key][0]));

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
  const seen = t.vars.duos || [];
  const occupied = new Set();
  const pending = [];
  for (const [key, [a, b, scene]] of Object.entries(PAIRS)) {
    const old = t.duos[key];
    if (!bound(key, t.flags, t.vars) || t.mode === "title") {
      delete t.duos[key];
      continue;
    }
    const involved = scene === t.sceneId || t.scene.people.some(p => p.id === a || p.id === b);
    // Release expired reservations together, before choosing any replacements.
    if (!old || (!involved && old.until < t.time)) {
      pending.push({ key, a, b, unseen: !seen.includes(key), wait: old?.wait || 0 });
    } else if (old.on) {
      occupied.add(a);
      occupied.add(b);
    }
  }

  pending.sort((a, b) => b.wait - a.wait || Number(b.unseen) - Number(a.unseen));
  for (const { key, a, b, unseen, wait } of pending) {
    const wants = unseen || wait > 0 || Math.random() < 0.5;
    const on = wants && !occupied.has(a) && !occupied.has(b);
    t.duos[key] = { on, until: t.time + 120, wait: wants && !on ? wait + 1 : 0 };
    if (on) {
      occupied.add(a);
      occupied.add(b);
    }
  }
  const visits = Object.keys(PAIRS).filter(key =>
    t.duos[key]?.on && PAIRS[key][2] === t.sceneId && !seen.includes(key));
  if (visits.length) t.set("duos", [...seen, ...visits]);
}
