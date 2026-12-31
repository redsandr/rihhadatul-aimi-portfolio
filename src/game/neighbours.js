// Decisions shared by the street, home visits and the notebook. No scene imports.
import { doors, rushing } from "./pace.js";

export function usualOrder(s = {}) {
  const sit = s.sits ?? (s.how === "sit" ? s.n : 0);
  const wrap = s.packs ?? (s.how === "wrap" ? s.n : 0);
  return sit === wrap ? null : sit > wrap ? "sit" : "wrap";
}

export const coffeeFree = (t) => !(t.flags.has("w1-go") || t.flags.has("w1-in")) || t.flags.has("w1-out");
export const canReturnPlate = (flags) =>
  flags.has("zul-plate") && !flags.has("zul-back") && !flags.has("fik-back");
export const canLift = (t, from) =>
  ["hill", "forest"].includes(from) && !t.bike.on && !t.trip && !t.company() && !t.cut;
export const atRod = (t) =>
  !t.trip &&
  !t.company() &&
  !t.bike.on &&
  !t.cut &&
  !t.danger &&
  t
    .people()
    .find(
      (p) =>
        p.id === "fisher" && !p.trek && !p.led && !p.mute && !p.lying && Math.hypot(p.x - 280, p.y - 413) < 65,
    );

export function watchRain(t) {
  // Save only the refusal. A dry interval ends the shower, even inside the house.
  if (t.vars.mutiaWait && t.skies.town?.begun && t.skies.town.rain < 0.05 && !t.skies.town.level)
    t.set("mutiaWait", false);
}

export const canCheckStitch = (t) =>
  t.vars.mended &&
  !t.vars.torn &&
  t.vars.stitchAt != null &&
  doors(t.vars) > t.vars.stitchAt &&
  t.flags.has("came-nenek") &&
  !t.flags.has("posted") &&
  !rushing(t.flags) &&
  !Number(t.vars.fri) &&
  !t.way &&
  !t.trip &&
  !t.night &&
  !t.feast &&
  !t.danger &&
  !t.bike.on &&
  !t.bubbles.length &&
  !t.script;

export function sew(t) {
  t.set("mended", 1);
  t.set("torn", 0);
  t.set("stitchAt", doors(t.vars));
}

const prompts = {
  ledger: "Which entry did you check against the bank?",
  fskill: "Which correction had a receipt behind it?",
  rag: "Which sentence actually answers the question?",
  cognifi: "What words made you suspect a bias?",
  gallery: "What changed when the light moved?",
  sate: "How much time did the order leave you?",
};
export function paperQuestion(t) {
  if (!t.goal || t.vars.paused || t.me.sit || t.bike.on || t.trip || rushing(t.flags)) return null;
  const id = t.vars.lastEvidence;
  return (
    prompts[id] ||
    (t.goal.npc
      ? "Who did you say you’d go and see?"
      : t.goal.scene && t.goal.scene !== "home"
        ? "Where were you going before you came back here?"
        : null)
  );
}

export function bookmark(stories, mark) {
  const story = stories.find((s) => s.key === mark?.key);
  if (!story?.unread || !story.pages[mark.n]?.known) return null;
  const next = story.pages.find((p) => !p.known && p.n > mark.n) || story.pages.find((p) => !p.known);
  return { title: story.title, next };
}

export const mayDeliver = (t, id) =>
  t.flags.has("pk") &&
  t.flags.has("came-rider") &&
  t.flags.has("name-" + id) &&
  !(t.vars.letters || []).includes(id) &&
  !t.flags.has("posted") &&
  !Number(t.vars.fri) &&
  !rushing(t.flags) &&
  !t.night &&
  !t.trip;

export function nextSky(t) {
  const sky = t.skies.town;
  if (!sky || sky !== t.wx || sky.asked || t.trip || t.scene.forecast || !sky.spell?.length) return null;
  return sky.spell[0][0];
}

export const sameReceipt = (a, b) =>
  !!a && !!b && a.id === b.id && a.scene === b.scene && a.x === b.x && a.y === b.y;
