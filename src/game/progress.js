import { useEffect, useState } from "react";
import { claims, receipts } from "./content.js";

// The test room (only on my own computer) has a save of its own.
export const LAB = import.meta.env.DEV && new URLSearchParams(location.search).has("uji");
const KEY = LAB ? "audit-lab-v1" : "audit-progress-v1";
const SPARE = `${KEY}-spare`;
// What the save looks like by now. When that changes: one step from the old
// one to the new one goes in here, under the old number.
const VERSION = 1;
const UPGRADES = {};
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
  sealed = true;
  location.reload();
  return true;
}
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
    setState(empty);
  };
  return { ...state, kept, add, follow, keep, change: setState, reset };
}
