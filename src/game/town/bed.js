// His bed. He can sit down on it from wherever he can get to it, and lie down
// from there as well, on the nights when he's going to.
const BED = { left: 431, right: 489, top: 212, foot: 292 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The bit of the edge he's standing at, and how he'd sit there.
export function edge({ x, y }) {
  const side = { left: Math.abs(x - BED.left), right: Math.abs(BED.right - x) };
  if (y > BED.foot - 2 && x > BED.left - 4) return { x: clamp(x, BED.left + 11, BED.right - 11), y: BED.foot + 6, pose: "front" };
  const pose = side.left <= side.right ? "left" : "right";
  return { x: pose === "left" ? BED.left + 7 : BED.right - 7, y: clamp(y, BED.top + 26, BED.foot - 4), pose };
}
// Something to do at the bed, on whichever side of it he is.
export const atBed = (prop) => {
  const spot = { x: 0, y: 0 };
  const { gone } = prop;
  return {
    reach: 30,
    quiet: true,
    ...prop,
    get x() { return spot.x; },
    get y() { return spot.y; },
    mark: [460, 246],
    gone(s, t) {
      const { me } = t;
      Object.assign(spot, me.sit?.edge ? me : { x: clamp(me.x, BED.left, BED.right), y: clamp(me.y, BED.top, BED.foot) });
      return gone(s, t);
    },
  };
};
const LINES = ["Made. By nobody. This is the first dent in it all week.", "Just sitting. If I lie down I’ll wake up on Monday."];
let n = 0;
export const bedside = (dull) =>
  atBed({
    id: "bedside",
    after: 60,
    verb: "Sit on the bed",
    gone: (s, t) => Boolean(t.me.sit) || Boolean(t.night),
    act: (s, t) => {
      const at = edge(t.me);
      t.sit(at.x, at.y, at.pose, null, BED.foot + 1);
      t.me.sit.edge = true;
      return [null, dull(t, "Sit on the bed") || LINES[n++ % LINES.length]];
    },
  });
