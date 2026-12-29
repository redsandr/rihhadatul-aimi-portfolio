// What can be done about a blow. One place decides it, and the sign over their
// head, the button that lights up and the sword itself all ask here.
//   hold    the sword stops it, and at the right moment it turns it
//   dodge   too much of it, or nothing to stop: don't be there
//   break   it's behind something. Only a strong blow opens that
export const answerTo = (h, f) => {
  if (h.falls || h.r || /ghost|hands/.test(h.kind)) return "dodge";
  // Bare arms don't stop a man made of iron.
  if (f && h === f.boss) return f.bare || /raise|frost/.test(h.mode) ? "dodge" : "hold";
  if (h.kind === "screen") return "dodge";
  if (h.kind === "alpha") return /inhale|exhale/.test(h.mode) ? "dodge" : "hold";
  if (h.kind === "difference") return /sink|under|emerge|rain|scream/.test(h.mode) ? "dodge" : "hold";
  return "hold";
};
const COMING = /^(tell|inhale|wind|raise|frost|cast|sprout|under)$/;
// Hiding behind something, on the side somebody is standing on.
const covered = (h, me, solid) => (h.mode === "ward" || (solid && /stalk/.test(h.mode))) && (me.x - h.x) * h.dir > 0;
// What to show for one of them right now. A feint shows nothing: that is what
// gives it away, to somebody who looks.
export const signOf = (h, f, me, solid) => {
  if (h.up < 1) return null;
  if (COMING.test(h.mode)) return h.fake ? null : answerTo(h, f);
  return covered(h, me, solid) && Math.hypot(h.x - me.x, h.y - me.y) < 84 ? "break" : null;
};

// Three shapes nobody can take for each other, also without the colours: a
// shield, two arrows out of the way, and a plate with a crack in it.
export const SIGNS = {
  hold: { color: "#ffe3a6", rows: ["#######", "#.....#", "#.....#", "#.....#", ".#...#.", "..#.#..", "...#..."] },
  dodge: { color: "#ff9a6b", rows: ["#..#...", ".#..#..", "..#..#.", "...#..#", "..#..#.", ".#..#..", "#..#..."] },
  break: { color: "#dff1ff", rows: ["###.###", "#..#..#", "#.#...#", "#..#..#", ".#..##.", "..##...", "...#..."] },
};
export function drawSign(g, id, x, y) {
  const { color, rows } = SIGNS[id];
  const [ox, oy] = [Math.round(x) - 7, Math.round(y) - 7];
  for (const [fill, grow] of [["#120c12", 1], [color, 0]]) {
    g.fillStyle = fill;
    rows.forEach((row, j) => [...row].forEach((c, i) => c === "#" && g.fillRect(ox + i * 2 - grow, oy + j * 2 - grow, 2 + grow * 2, 2 + grow * 2)));
  }
}
// And which button that is.
export const BUTTON = { hold: "block", dodge: "roll", break: "strike" };
const TOP = { clerk: 98, difference: 134, screen: 92, ghost: 94, alpha: 58, hands: 40 };
export const headOver = (h, f) => (h === f.boss ? 118 : TOP[h.kind] || 44);
