// The night shift, as plain rules. Two small ones walk to a door each and only
// want the chair. The tall one moves when nobody is watching him.
export const HOUR = 15;
export const CAMS = [
  ["Big hall", "tall"],
  ["West wing", "komala"],
  ["East wing", "brokoli"],
  ["Store room", null],
];
const walker = (door, first) => ({ door, at: 0, wait: first, knock: 0 });
export const newShift = () => ({
  time: 0,
  power: 100,
  left: false,
  right: false,
  cam: -1,
  komala: walker("left", 9),
  brokoli: walker("right", 17),
  tall: { at: 0, wait: 9, knock: 0 },
  over: null,
  heard: null,
});
export const hourOf = (s) => {
  const h = Math.min(6, Math.floor(s.time / HOUR));
  return h ? `${h} AM` : "12 AM";
};
export function tick(s, dt, rnd = Math.random) {
  if (s.over) return s;
  s.time += dt;
  s.heard = null;
  if (s.time >= HOUR * 6) {
    s.over = "won";
    return s;
  }
  const load =
    0.55 + (s.left ? 1.25 : 0) + (s.right ? 1.25 : 0) + (s.cam >= 0 ? 0.5 : 0);
  s.power = Math.max(0, s.power - load * dt);
  if (!s.power) {
    s.left = s.right = false;
    s.cam = -1;
  }
  // It gets busier, but never impossible.
  const pace = 1 - Math.min(0.42, (s.time / (HOUR * 6)) * 0.45);
  for (const id of ["komala", "brokoli"]) {
    const w = s[id];
    const shut = s[w.door];
    w.wait -= dt;
    if (w.at < 3) {
      if (w.wait <= 0) {
        w.at++;
        w.wait = w.at === 3 ? 6.5 : (5 + rnd() * 5) * pace;
        s.heard = w.at === 3 ? "knock" : "step";
      }
    } else if (shut) {
      w.knock += dt;
      if (w.knock > 2.2)
        Object.assign(w, { at: 0, knock: 0, wait: (8 + rnd() * 6) * pace });
    } else if (w.wait <= 0) s.over = id;
  }
  const t = s.tall;
  const watched = s.cam >= 0 && CAMS[s.cam][1] === "tall";
  if (t.at < 3) {
    if (watched) t.wait = Math.min(12, t.wait + dt * 1.6);
    else t.wait -= dt;
    if (t.wait <= 0) {
      t.at++;
      t.wait = t.at === 3 ? 5 : 8 * pace;
      s.heard = t.at === 3 ? "low" : "step";
    }
  } else if (s.left) {
    t.knock += dt;
    if (t.knock > 5) Object.assign(t, { at: 0, knock: 0, wait: 10 * pace });
  } else if ((t.wait -= dt) <= 0) s.over = "tall";
  return s;
}
