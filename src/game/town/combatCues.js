// Seconds on the assist clock, which runs while the main fight clock pauses.
export const CLOSES = 1.05;

export function beginAssist(m, foes, fails) {
  return {
    m,
    foes,
    at: 0,
    done: null,
    opens: CLOSES - (fails ? 0.2 : 0.15),
    closes: CLOSES + (fails ? 0.22 : 0.18),
  };
}

export function assistPhase(s) {
  if (!s || s.done || s.at < 0.24) return "inactive";
  if (s.at <= s.opens) return "early";
  return s.at < s.closes ? "ready" : "late";
}

export function resolveAssist(s, timeout = false) {
  const phase = assistPhase(s);
  if (phase === "inactive") return false;
  s.reason = timeout ? "missed" : phase;
  s.done = !timeout && phase === "ready" ? "good" : "late";
  s.end = s.at;
  return true;
}

// Keep attack direction and collision state independent of the visual cue.
export function glanceTarget(f, m, trunk) {
  if (
    !m ||
    m !== f.ciri ||
    f.over ||
    f.won ||
    f.save ||
    f.duo ||
    f.held ||
    m.down > 0 ||
    m.pin > 0 ||
    m.swing > 0 ||
    m.brace > 0 ||
    m.parry > 0 ||
    m.away > 0 ||
    m.whole > 0 ||
    m.flick
  )
    return null;
  if (f.lesson?.part === 2 && f.lesson.at < 1.2) return f.lesson.gap;
  if (
    f.kind === "last" &&
    trunk &&
    f.oakAt != null &&
    f.time - f.oakAt < 1.2 &&
    !f.trunks &&
    !f.foes.length &&
    f.boss?.mode === "stalk"
  )
    return trunk;
  return null;
}
