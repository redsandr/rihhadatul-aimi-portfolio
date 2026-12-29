// A hole in the air: a tall thin one, green at the edges. `shut` is how far down
// it has been drawn together, and `gone` how much of the seam that leaves has
// gone out, from both ends to the middle.
import { sprite } from "./brush.js";

export const tear = (f, shut = 0, gone = 0) =>
  sprite(
    26,
    60,
    (b) => {
      for (let y = 0; y < 52; y++) {
        const x = 13 + Math.round(Math.sin(y / 7 + f) * 2 * (1 - shut * 0.7));
        const below = y - shut * 52;
        if (shut && below < 0) {
          if (Math.abs(y - 30) < 30 * (1 - gone)) b.r(x, 4 + y, 1, 1, below > -5 || gone ? "#ffffff" : "#8ff0b0");
          continue;
        }
        const w = Math.round(
          (Math.sin((y / 52) * Math.PI) * 6 + Math.sin(y * 0.9 + f * 2) * 1.6) * (shut ? Math.min(1, below / 13) : 1),
        );
        if (w > 0)
          b.r(x - w, 4 + y, w * 2, 1, "#4fbf86").r(
            x - Math.max(0, w - 2),
            4 + y,
            Math.max(0, w - 2) * 2,
            1,
            "#c8ffd8",
          );
      }
    },
    "#1f5a44",
  );
