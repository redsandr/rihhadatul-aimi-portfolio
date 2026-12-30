// What he has in his hands while he walks. It follows from what has happened, so
// it is still there after a door, or a night, or a reload.
import { PAID } from "../antre.js";
import { open } from "../rantang.js";
import { sprite } from "./brush.js";
import { chair } from "./props.js";
import { holdsRod, rod } from "./malam/jauh.js";
import { holdsSword, steel } from "./malam/sepi.js";

const on = (t, f) => t.flags.has(f);
const LINE = "#1d1724";
export const bowl = sprite(20, 14, (b) => {
  b.r(2, 5, 16, 1, LINE).r(1, 6, 18, 3, LINE).r(3, 9, 14, 3, LINE).r(5, 12, 10, 2, LINE);
  b.r(3, 6, 14, 1, "#e0a04c").r(5, 6, 5, 1, "#f4cf86").r(2, 7, 16, 2, "#e9e4d8").r(4, 9, 12, 2, "#cfc9bb").r(6, 12, 8, 1, "#a7a194").r(2, 8, 16, 1, "#4f6a8a");
  b.r(7, 1, 1, 3, "rgba(240,236,226,.6)").r(11, 0, 1, 3, "rgba(240,236,226,.45)");
});
const wrap = (b, y) => {
  b.r(1, y, 18, 8, LINE).r(2, y + 1, 16, 6, "#d9c39a").r(2, y + 1, 16, 1, "#efdfba").r(2, y + 6, 16, 1, "#a98f63");
  b.r(9, y + 1, 2, 6, "#a8352a").r(5, y + 3, 2, 2, "#b99d6c");
};
export const stack = [1, 2, 3].map((n) => sprite(20, 1 + n * 7, (b) => { for (let i = n - 1; i >= 0; i--) wrap(b, i * 7); }));
export const kursi = chair();
// Hers has a blue rim, and a crack somebody has glued.
export const piringNenek = sprite(20, 8, (b) => {
  b.r(1, 1, 18, 4, LINE).r(4, 5, 12, 2, LINE).r(2, 2, 16, 1, "#5f86b8").r(2, 3, 16, 1, "#f2eee2").r(5, 5, 10, 1, "#b9b3a4").r(12, 2, 1, 2, "#8b6a4a");
});
// White, green and blue enamel, and one handle over all three.
export const rantang = sprite(13, 19, (b) => {
  b.r(3, 0, 7, 1, LINE).r(1, 1, 11, 1, "#a7adb8").r(0, 1, 1, 17, LINE).r(12, 1, 1, 17, LINE);
  [["#efeae0", "#cfc9bb"], ["#6f9a78", "#4d7458"], ["#5f86b8", "#42618c"]].forEach(([a, d], i) => {
    const y = 3 + i * 5;
    const h = i === 2 ? 6 : 5;
    b.r(1, y, 11, h, LINE).r(2, y, 9, h - 1, a).r(2, y, 9, 1, "#fbf8f0").r(9, y + 1, 2, h - 2, d);
  });
});
rantang.hangs = true;
// The one from the camp: soot on the outside, and somebody's dent in it.
const pot = (full) => sprite(15, 17, (b) => {
  b.r(2, 1, 11, 1, LINE).r(1, 2, 1, 6, LINE).r(13, 2, 1, 6, LINE).r(3, 2, 9, 1, "#8b91a0");
  b.r(1, 7, 13, 9, LINE).r(3, 16, 9, 1, LINE).r(2, 8, 11, 7, "#4b4f5e").r(2, 8, 2, 7, "#6d7282").r(10, 10, 2, 3, "#3a3d49").r(3, 14, 9, 1, "#35333f");
  if (full) b.r(3, 8, 9, 1, "#8fc3e0");
  else b.r(3, 8, 9, 1, "#262431");
});
export const potEmpty = pot(false);
export const potFull = pot(true);
potEmpty.hangs = potFull.hangs = true;
// Turmeric in a sheet of newspaper, the ends sticking out.
export const kunyit = sprite(14, 10, (b) => b.r(1, 3, 11, 7, LINE).r(2, 4, 9, 5, "#d8d2c2").r(3, 5, 6, 1, "#8f8a80").r(3, 7, 7, 1, "#8f8a80").r(9, 1, 4, 5, LINE).r(10, 2, 2, 4, "#d9862b").r(11, 2, 1, 2, "#f2b04c"));
// One plaster in its paper, with a star.
export const strip = sprite(12, 7, (b) => b.r(0, 0, 12, 7, LINE).r(1, 1, 10, 5, "#f0e6d0").r(4, 1, 4, 5, "#e2c9a4").r(5, 2, 2, 3, "#e0a04c").r(4, 3, 4, 1, "#e0a04c"));
const left = (t) => PAID.filter((id) => !on(t, `q-${id}`)).length;
// In his hands for as long as it takes to get there, also after a reload.
export function load(t) {
  if (holdsSword(t)) return steel;
  if (holdsRod(t)) return rod;
  if (on(t, "r1-bowl") && !on(t, "r1-broth") && !on(t, "r1")) return bowl;
  if (on(t, "sa-on") && !on(t, "sa-1") && left(t)) return stack[left(t) - 1];
  // Not while it hangs over the fire.
  if (on(t, "kem-pot") && !t.scene.state?.pot && !["r5-water", "r5", "r5-tended"].some((id) => on(t, id))) return on(t, "kem-fill") ? potFull : potEmpty;
  if (open(t.flags)) return on(t, "tr-back") ? rantang : on(t, "tr-plate") || !t.cut ? piringNenek : null;
  if (on(t, "sp2-chair") && !on(t, "sp2-put") && !on(t, "sp2")) return kursi;
  return null;
}
