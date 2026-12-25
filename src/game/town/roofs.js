// Roofs. `floor` is where somebody stands dry, `air` is where no drop falls.
export const ROOFS = {
  street: {
    floor: [[434, 214, 672, 236], [792, 214, 1060, 236], [696, 374, 836, 398]],
    air: [[430, 134, 676, 234], [786, 118, 1064, 234], [684, 306, 852, 398]],
  },
  crossroad: { floor: [[120, 250, 176, 276]], air: [[58, 176, 176, 268]] },
  hill: { floor: [[556, 262, 620, 284]], air: [] },
};
const inside = ([a, b, c, d], x, y) => x >= a && x <= c && y >= b && y <= d;
export const dry = (scene, x, y) => Boolean(ROOFS[scene]?.floor.some((r) => inside(r, x, y)));
export const sheltered = (scene, x, y) => Boolean(ROOFS[scene]?.air.some((r) => inside(r, x, y)));
