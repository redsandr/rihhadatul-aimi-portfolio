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
export function drawSign(g, id, x, y, priority = false) {
  // Brackets mark the next response without obscuring the second warning.
  if (priority) {
    for (const [fill, pad] of [["#120c12", 1], ["#fff6dc", 0]]) {
      g.fillStyle = fill;
      for (const side of [-1, 1]) {
        const left = Math.round(x) + (side < 0 ? -13 : 11);
        const top = Math.round(y) - 6;
        g.fillRect(left - pad, top - pad, 2 + 2 * pad, 12 + 2 * pad);
        for (const offset of [0, 10])
          g.fillRect(left - (side > 0 ? 2 : 0) - pad, top + offset - pad, 4 + 2 * pad, 2 + 2 * pad);
      }
    }
  }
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

// A committed charge keeps its target until the next aim. Area attacks
// and attacks from underfoot threaten Sebas regardless of pursuit target.
export function threatensPlayer(h, f, me) {
  if (h.fake || h.up < 1 || h.hp <= 0) return false;
  if (h === f.boss) {
    if (h.mode === "raise" || h.mode === "frost") return true;
    if (h.pinning) return false;
    return h.aimsAtPlayer ?? (h.prey !== "ciri");
  }
  if (h.mode === "sprout" || h.mode === "under") return true;
  return !h.prey || h.prey === me;
}

// Compare remaining wind-up time, not enemy type or animation length.
// Breaking a guard is optional and never takes priority over defence.
export function readThreats(f, me, kinds) {
  let primary = null, count = 0, soonest = Infinity, nearest = Infinity;
  const paused = f.over || f.duo || f.save;
  for (const h of f.boss ? [...f.foes, f.boss] : f.foes) {
    h.sign = !paused && threatensPlayer(h, f, me) ? signOf(h, f, me, kinds[h.kind]?.guard) : null;
    if (!h.sign) continue;
    const distance = Math.hypot(h.x - me.x, h.y - me.y);
    if (distance >= 150) continue;
    count++;
    const delay = h.sign === "break" ? Infinity : Math.max(0, h.clock ?? 0);
    if (delay < soonest || (delay === soonest && distance < nearest)) {
      primary = h;
      soonest = delay;
      nearest = distance;
    }
  }
  f.due = BUTTON[primary?.sign] || null;
  f.priority = count > 1 ? primary : null;
  return primary;
}
