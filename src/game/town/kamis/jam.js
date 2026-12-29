// Which of his visits to the mill this one is. He goes there five times before
// the eleventh night, and it's a different hour over there every time, while
// his own clock says the same thing. Everybody who has to know asks here.
import { dayOf } from "../../prologue.js";

// Each visit is over when its flag is there. The number is the hour over there.
const VISITS = [["thu-met", 18.5], ["thu-grain", 6.9], ["thu-told", 17.4], ["thu-f1", 12.4], ["thu-f2", 19]];
export const visiting = (t) => dayOf(t.flags)?.id === "thu";
const now = (t) => VISITS.find(([f]) => !t.flags.has(f));
export const visitOf = (t) => now(t)?.[0] ?? null;
export const hourOf = (t) => now(t)?.[1] ?? 19;
