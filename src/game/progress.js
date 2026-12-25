import { useEffect, useState } from "react";
import { claims, receipts } from "./content.js";

const KEY = "audit-progress-v1";
const claimIds = new Set(claims.map((c) => c.id));
const receiptIds = new Set(receipts.map((r) => r.id));
const empty = { done: [], solved: [], receipts: [], flags: [], track: "main", vars: {} };

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    const keep = (list, ids) =>
      Array.isArray(list) ? list.filter((id) => ids.has(id)) : [];
    return {
      done: keep(saved.done, claimIds),
      solved: keep(saved.solved, claimIds),
      receipts: keep(saved.receipts, receiptIds),
      flags: Array.isArray(saved.flags)
        ? saved.flags.filter((f) => typeof f === "string")
        : [],
      track: typeof saved.track === "string" ? saved.track : "main",
      vars: saved.vars && typeof saved.vars === "object" ? saved.vars : {},
    };
  } catch {
    return empty;
  }
}

export function useProgress() {
  const [state, setState] = useState(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state]);
  const add = (key, id) =>
    setState((s) =>
      s[key].includes(id) ? s : { ...s, [key]: [...s[key], id] },
    );
  const follow = (track) => setState((s) => ({ ...s, track }));
  const keep = (vars) => setState((s) => ({ ...s, vars }));
  return { ...state, add, follow, keep, reset: () => setState(empty) };
}
