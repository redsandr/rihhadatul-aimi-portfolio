// Who has left something on one of her six chairs: whoever trusts Sebas, in the
// order they live along the street. One chair is always hers.
import { trusts } from "../bonds.js";

const GUESTS = ["cook", "nurse", "guard", "fisher", "courier", "barista", "student", "photographer", "driver", "archivist", "keeper", "stars", "rider"];
export const seated = (flags) => GUESTS.filter((id) => trusts(id, flags)).slice(0, 5);
