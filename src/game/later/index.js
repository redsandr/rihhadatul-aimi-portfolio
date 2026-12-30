// Everybody's second book: what they say to him once they've seen his face
// since that Friday. Nothing in the first book is said again.
import { barista, cook } from "./stall.js";
import { courier, guard, nurse } from "./round.js";
import { driver, fisher, nenek, photographer } from "./sea.js";
import { archivist, student } from "./read.js";
import { keeper, rider, stars } from "./fields.js";
import { calm, cat_, fomo, loss, sure } from "./table.js";
export { low, spared } from "./when.js";
export { overheard } from "./street.js";

export const later = {
  cook, barista, courier, nurse, guard, fisher, nenek, driver, photographer, student,
  archivist, keeper, stars, rider, fomo, loss, calm, sure, cat: cat_,
};
// He hasn't got the other faces at the moment.
const FALLEN = { happy: "tired", warm: "sad", laughing: "tired", excited: "tired", smug: "tired", calm: "sad", curious: "worried", surprised: "worried", shy: "sad" };
export const fallen = (mood) => FALLEN[mood] || mood;
