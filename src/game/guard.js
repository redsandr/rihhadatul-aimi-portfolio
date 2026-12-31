// A physical hold can have several owners. Losing capture after pointerup
// must not release another finger or a key that is still down.
export function blockInput(send) {
  const owners = new Set();
  return {
    press(source) {
      if (owners.has(source)) return;
      owners.add(source);
      if (owners.size === 1) send("block");
    },
    release(source) {
      if (owners.delete(source) && !owners.size) send("unblock");
    },
    clear() {
      if (!owners.size) return;
      owners.clear();
      send("unblock");
    },
    toggle() {
      if (owners.size) this.clear();
      else this.press("toggle");
    },
  };
}

export function guardContact(f, dx, heavy, unblockable) {
  if (unblockable) return "dodge";
  if (Math.abs(dx) > 9 && Math.sign(dx) !== f.dir) return "behind";
  const window = 0.2 + (f.fails ? 0.05 : 0) + (f.kit.timely ? 0.07 : 0);
  if (f.time - f.guardAt < window) return "parry";
  return f.breath < blockCost(heavy, f.kit.brace) ? "broken" : "held";
}

export const blockCost = (heavy, brace) => (heavy ? 1.7 : 0.8) * (brace ? 0.65 : 1);
