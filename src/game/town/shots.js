// Things that fly in a fight, turned over as they go: a sheet with a stamp on it,
// eight ways round, drawn once.
import { canvas, INK } from "./brush.js";

let list = null;
export function sheets() {
  if (list) return list;
  list = Array.from({ length: 8 }, (_, i) => {
    const c = canvas(22, 22);
    const g = c.getContext("2d");
    const a = (i / 8) * Math.PI;
    const flat = 0.35 + 0.65 * Math.abs(Math.cos(a * 2));
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    for (const grow of [1, 0])
      for (let u = -7 - grow; u <= 7 + grow; u += 0.5)
        for (let v = -5 * flat - grow; v <= 5 * flat + grow; v += 0.5) {
          const line = !grow && Math.abs(u) < 5 && Math.round(v) % 3 === 0;
          g.fillStyle = grow ? INK : u > 3 && v > 0 ? "#b8443a" : line ? "#a79c8a" : "#ece2cc";
          g.fillRect(Math.round(11 + ux * u - uy * v), Math.round(11 + uy * u + ux * v), 1, 1);
        }
    return c;
  });
  return list;
}
