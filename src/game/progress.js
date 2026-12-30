import { PAID } from "./antre.js";
import { useEffect, useState } from "react";
import { claims, receipts } from "./content.js";

// The test room (only on my own computer) has a save of its own.
export const LAB = import.meta.env.DEV && new URLSearchParams(location.search).has("uji");
const REAL = LAB ? "audit-lab-v1" : "audit-progress-v1";
// After the credits he can sit down and think how it would have gone with the
// guests he never got round to. That happens in a copy. It lasts as long as
// this tab, and whoever comes back another day is in the real one.
const COPY = `${REAL}-thinking`;
const inCopy = () => {
  try {
    return sessionStorage.getItem(COPY) === "1";
  } catch {
    return false;
  }
};
export const thinking = inCopy() && Boolean(localStorage.getItem(COPY));
const KEY = thinking ? COPY : REAL;
const SPARE = `${REAL}-spare`;
// What the save looks like by now. When that changes: one step from the old
// one to the new one goes in here, under the old number.
export const VERSION = 3;
const UPGRADES = {
  // The evening after the prologue got a new order: the cook's book, Ciri, one
  // long supper, the map, a coffee, and a pause before the road. Whoever was
  // past any of that has done it.
  1: (s) => {
    const flags = new Set(Array.isArray(s.flags) ? s.flags : []);
    const has = (...ids) => ids.some((id) => flags.has(id));
    const books = Array.isArray(s.done) && s.done.includes("ledger");
    const add = (...ids) => ids.forEach((id) => flags.add(id));
    if (has("t1")) add("t1-sate");
    if (has("t1") && (books || has("ciri-met", "case-ciri", "t2-on", "seb-met"))) add("buku-ask", "buku-on", "buku");
    if (has("seb-met")) add("trap-ask");
    if (has("case-seb", "w1-in", "w1")) add("w1-go");
    if (has("sa", "r2-on")) add("r1", "sa-on", "sa-1", "sa");
    if (has("sp2", "in-crossroad", "r3")) add("jeda", "prep-on", "prep-th", "prep-go");
    return { ...s, flags: [...flags] };
  },
  // Three tins came in between the loud supper and the road.
  2: (s) => {
    const flags = new Set(Array.isArray(s.flags) ? s.flags : []);
    if (flags.has("sa-1")) for (const id of PAID) flags.add(`q-${id}`);
    if (["prep-on", "in-crossroad", "r3", "r4-met"].some((f) => flags.has(f))) for (const f of ["tr-back", "tin-tenma", "tin-302", "tin-courier", "tins"]) flags.add(f);
    return { ...s, flags: [...flags] };
  },
};
const claimIds = new Set(claims.map((c) => c.id));
const receiptIds = new Set(receipts.map((r) => r.id));
const empty = { done: [], solved: [], receipts: [], flags: [], track: null, vars: {} };

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
// Whatever comes in, from here or from a file, only what the game knows stays.
function clean(saved) {
  let s = saved && typeof saved === "object" ? saved : {};
  for (let v = Number(s.v) || 1; UPGRADES[v]; v++) s = UPGRADES[v](s);
  const keep = (list, ids) => (Array.isArray(list) ? list.filter((id) => ids.has(id)) : []);
  return {
    done: keep(s.done, claimIds),
    solved: keep(s.solved, claimIds),
    receipts: keep(s.receipts, receiptIds),
    flags: Array.isArray(s.flags) ? s.flags.filter((f) => typeof f === "string") : [],
    // Null is somebody who isn't being led anywhere, and that's fine.
    track: typeof s.track === "string" ? s.track : null,
    vars: s.vars && typeof s.vars === "object" && !Array.isArray(s.vars) ? s.vars : {},
  };
}

// Once another save has been put in place, this page doesn't write any more.
let sealed = false;
// Also held here, for a browser that won’t keep anything.
let latest = null;
function write(state, key = KEY) {
  if (sealed) return true;
  if (key === KEY) latest = state;
  try {
    localStorage.setItem(key, JSON.stringify({ v: VERSION, ...state }));
    return true;
  } catch {
    return false;
  }
}
// Another save instead of this one: the page starts again with it.
export function replace(state) {
  if (!write(clean(state))) return false;
  forget();
  sealed = true;
  location.reload();
  return true;
}
// The save the story is in, and the copy, if there is one.
export const saved = () => clean(read(thinking ? COPY : REAL));
export const copyOf = () => {
  const copy = read(COPY);
  return copy && clean(copy);
};
export function think(state) {
  if (!write(clean(state), COPY)) return false;
  try {
    sessionStorage.setItem(COPY, "1");
  } catch {
    return false;
  }
  sealed = true;
  location.reload();
  return true;
}
export function putAway() {
  try {
    sessionStorage.removeItem(COPY);
  } catch {}
  sealed = true;
  location.reload();
}
const forget = () => {
  try {
    localStorage.removeItem(COPY);
  } catch {}
};
const spare = () => {
  const now = read(KEY);
  if (now?.flags?.length) write(clean(now), SPARE);
};
export const hasSpare = () => Boolean(read(SPARE)?.flags?.length);
export function putBack() {
  const before = read(SPARE);
  if (!before) return;
  spare();
  replace(before);
}
export const saveFile = () => JSON.stringify({ game: "sebas-works-late", ...(latest ? { v: VERSION, ...latest } : read(KEY)) });
export function readFile(text) {
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    return false;
  }
  if (file?.game !== "sebas-works-late" || !Array.isArray(file.flags)) return false;
  spare();
  return replace(file);
}

export function useProgress() {
  const [state, setState] = useState(() => clean(read(KEY)));
  const [kept, setKept] = useState(true);
  useEffect(() => setKept(write(state)), [state]);
  const add = (key, id) =>
    setState((s) =>
      s[key].includes(id) ? s : { ...s, [key]: [...s[key], id] },
    );
  const follow = (track) => setState((s) => ({ ...s, track }));
  const keep = (vars) => setState((s) => ({ ...s, vars }));
  const reset = () => {
    spare();
    forget();
    setState(empty);
  };
  return { ...state, kept, add, follow, keep, change: setState, reset };
}
