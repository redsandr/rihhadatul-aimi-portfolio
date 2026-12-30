// When things may be said, once the last knock has been answered.
const num = (k, key) => Number(k.vars?.[key]) || 0;
export const low = (k) => num(k, "fri") === 7 && k.flags.has("knock");
// The first days after the last knock. Nobody asks him for anything yet.
export const spared = (k) => low(k) && num(k, "slept") < 3;
export const has = (...ids) => (k) => ids.every((id) => k.flags.has(id));
export const and = (...fs) => (k) => fs.every((f) => f(k));
export const nights = (n) => (k) => num(k, "slept") >= n;
export const first = (k) => num(k, "slept") === 0;
export const hungry = (k) => num(k, "slept") > 0 && !num(k, "ate");
export const fed = (k) => num(k, "ate") > 0;
export const wet = (k) => /rain|drizzle|storm/.test(k.weather || "");
export const morning = (k) => k.hour >= 5 && k.hour < 11;
export const evening = (k) => k.hour >= 17 || k.hour < 5;
export const close = (n) => (k) => (k.bond || 0) >= n;
export const dreamt = (id) => (k) => k.vars?.dreamt === id;
export const cat = (k) => k.flags.has("s-cat") && k.vars?.cat !== "home";
