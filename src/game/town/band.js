// More than one person can walk along. Town.company() is the first of them, the
// one he is really out with. Whoever else has a reason to come is in here.
const met = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const fellows = (t, first = t.company()) => {
  if (t.mode !== "play") return [];
  const ids = new Set(t.extra?.() || t.comers().filter((c) => !c.off?.(t.scene.state)).map((c) => c.id));
  const all = (t.band ||= {});
  return [...ids].filter((id) => id !== first?.id && !t.stage.some((p) => p.id === id)).map((id) => {
    const was = t.roll?.hop === t.hop && t.roll.was.get(id);
    if (!all[id] || all[id].hop !== t.hop) {
      // A new place: they come in behind him, like the first one does.
      const from = was || (all[id] ? { x: t.me.x - 4, y: t.me.y + 1 } : t.door(t.me));
      all[id] = { id, sheet: t.guest(id), x: from.x, y: from.y, homeX: 7, face: "down", step: 0, wait: 0, pal: true, second: true, hailed: true, reach: 27, hop: t.hop };
    } else if (was && was !== all[id] && !t.cut) Object.assign(all[id], { x: was.x, y: was.y, face: was.face, sit: null, above: 0, way: null, spot: null });
    return all[id];
  });
};
// After a fight they go on from where it left them.
export const regroup = (t, f) => {
  for (const m of f.mates) for (const p of [t.pal, t.band?.[m.id]]) if (p?.id === m.id && met(p, m) > 1) Object.assign(p, { x: m.x, y: m.y, way: null, step: 0 });
};
