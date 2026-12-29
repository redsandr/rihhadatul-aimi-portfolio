// The first time, nobody is going to win. It has three parts, and each of them
// ends because of something he does: he gets out from under one blow, he stays
// up while she finds out that her sword is no use, and he reaches the way out.
const floor = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.5);
const TRIES = 3;
export function lesson({ cx, cy }) {
  const gap = { x: cx + 100, y: cy - 58 };
  const L = { part: 0, aim: "Stay on your feet", tries: 0, met: 0, gap, at: 0 };
  const next = (part, aim) => Object.assign(L, { part, aim, at: 0 });
  // Only what's worth hearing in the middle of it, and only once.
  const says = (f, t, key, text, mood) => {
    if (!f.ciri || (L.said ||= {})[key]) return;
    L.said[key] = true;
    t.speak(f.ciri, text, mood);
  };
  L.hers = () => L.part > 0;
  // The first blow is slow, always the same one, and nothing else is going on.
  L.rides = (f, t, dt) => {
    const r = f.boss;
    if (L.part) return false;
    if (r.mode !== "stalk") return false;
    const { me } = t;
    const d = Math.hypot(me.x - r.x, me.y - r.y) || 1;
    r.shake = Math.max(0, (r.shake || 0) - dt);
    r.face = me.x > r.x ? 1 : -1;
    if (floor(r, me) > 48) {
      r.x += ((me.x - r.x) / d) * 58 * dt;
      r.y += ((me.y - r.y) / d) * 58 * dt;
      return true;
    }
    Object.assign(r, { mode: "raise", clock: 1.25 });
    t.on.sound("low");
    says(f, t, "up", "He’s lifting it! Get OUT from under it!", "scared");
    return true;
  };
  L.tick = (f, t, dt) => {
    const r = f.boss;
    const { me } = t;
    L.at += dt;
    // One of his blows is over. Did it land?
    const landed = L.was && L.was !== r.mode && /raise|dash/.test(L.was) && !/raise|dash/.test(r.mode);
    if (L.was !== r.mode && /raise|wind/.test(r.mode)) L.hp = f.hp;
    L.was = r.mode;
    if (L.part === 0 && landed) {
      L.tries++;
      if (f.hp >= L.hp || L.tries >= TRIES) {
        next(1, "Keep away from him");
        t.speak(f.ciri, L.tries < TRIES ? "Like THAT! Every time he lifts it! Now let me at him!" : "Stay further off! Let me at him!", "excited");
      } else t.speak(f.ciri, "Not a step back. OUT. To the side!", "worried");
    } else if (L.part === 1) {
      if (r.mode === "wind") says(f, t, "line", f.stick ? "He’s coming straight on! That one you can take on the stick!" : "He’s coming straight on! Out of the line!", "worried");
      if (landed) L.met++;
      if ((f.said >= 3 && L.met >= 2) || L.at > 22) {
        next(2, "Get to the gap by the path");
        t.on.sound("light");
        t.speak(f.ciri, "I can’t hurt him! There’s a GAP, by the path! GO!", "scared");
      }
    } else if (L.part === 2 && Math.hypot(me.x - gap.x, (me.y - gap.y) * 1.3) < 24) return true;
    return false;
  };
  L.paint = (f, t, loop) => {
    if (L.part < 2) return;
    loop(gap.x, gap.y, 24, "#8fd6a0", 0.95);
    loop(gap.x, gap.y, t.reduced ? 15 : 24 * ((t.time * 0.8) % 1), "#8fd6a0", 0.5);
  };
  // An arrow over it, and at the edge of the picture when it's further than that.
  L.over = (g, t, f) => {
    if (L.part < 2 || f.over) return;
    const [ox, oy] = t.origin;
    const [gx, gy] = [gap.x - ox, gap.y - oy - 34];
    const x = Math.round(Math.max(18, Math.min(t.w - 18, gx)));
    const y = Math.round(Math.max(30, Math.min(t.h - 40, gy)) + (t.reduced ? 0 : Math.sin(t.time * 6) * 3));
    const side = gx > t.w - 18 ? 1 : gx < 18 ? -1 : 0;
    for (const [fill, grow] of [["#120c12", 2], ["#a6e8b6", 0]]) {
      g.fillStyle = fill;
      for (let i = 0; i < 7; i++) {
        if (side) g.fillRect(x + side * i - grow, y - 7 + i - grow, 2 + grow * 2, 14 - i * 2 + grow * 2);
        else g.fillRect(x - 7 + i - grow, y + i - grow, 14 - i * 2 + grow * 2, 2 + grow * 2);
      }
    }
  };
  return L;
}
