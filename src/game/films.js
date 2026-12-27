// The big moments that are drawn as pictures. The days before the eleventh
// night are played instead: see town/selasa, town/rabu and town/kamis.
import { H, W } from "./drawing.js";
import { endings } from "./endings.js";
import { middle } from "./middle.js";
import { tending } from "./tending.js";

export { H, W };
export const FILMS = {
  ...middle,
  ...tending,
  ...endings,
};
