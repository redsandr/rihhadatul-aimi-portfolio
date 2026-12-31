import test from "node:test";
import assert from "node:assert/strict";
import { assistPhase, beginAssist, glanceTarget, resolveAssist } from "../src/game/town/combatCues.js";
import { lesson } from "../src/game/town/lesson.js";

for (const retry of [0, 1]) {
  test("strict timing and a single result, retry=" + retry, () => {
    const s = beginAssist({}, [], retry);
    for (const [at, result] of [
      [0.239, "inactive"],
      [0.24, "early"],
      [s.opens, "early"],
      [s.opens + 1e-6, "ready"],
      [s.closes - 1e-6, "ready"],
      [s.closes, "late"],
      [s.closes + 1e-6, "late"],
    ]) {
      const attempt = { ...s, at };
      assert.equal(assistPhase(attempt), result);
      assert.equal(resolveAssist(attempt), result !== "inactive");
      assert.equal(resolveAssist(attempt), false);
      assert.equal(attempt.done === "good", result === "ready");
    }
    s.at = s.closes + 0.01;
    assert.ok(resolveAssist(s, true));
    assert.equal(s.reason, "missed");
    assert.equal(s.done, "late");
  });
  test("the visible phase follows the old input rule at 30 and 60 fps, retry=" + retry, () => {
    const s = beginAssist({}, [], retry);
    for (const fps of [30, 60])
      for (let frame = 0; frame < fps * 1.5; frame++) {
        s.at = frame / fps;
        const expected = s.at > 1.05 - (retry ? 0.2 : 0.15) && s.at < 1.05 + (retry ? 0.22 : 0.18);
        assert.equal(assistPhase(s) === "ready", expected);
      }
  });
}

test("the escape glance follows the actual lesson change, including the fallback", () => {
  for (const hits of [0, 3]) {
    const t = { me: { x: 0, y: 0 }, speak() {}, on: { sound() {} } };
    const m = {},
      l = lesson({ cx: 0, cy: 0 });
    const f = { lesson: l, ciri: m, boss: { mode: "raise" }, hp: 6, said: 0 };
    assert.equal(glanceTarget(f, m), null);
    for (let i = 0; i < Math.max(hits, 1); i++) {
      f.boss.mode = "raise";
      l.tick(f, t, 0.1);
      if (hits) f.hp--;
      f.boss.mode = "rest";
      l.tick(f, t, 0.1);
    }
    assert.equal(l.part, 1);
    for (let i = 0; i < 221; i++) l.tick(f, t, 0.1);
    assert.equal(glanceTarget(f, m), l.gap);
    l.tick(f, t, 1.21);
    assert.equal(glanceTarget(f, m), null);
    t.me = l.gap;
    assert.equal(l.tick(f, t, 0.1), true);
  }
});

test("oak hint yields to an attack, rescue, or incapacitated partner", () => {
  const m = {},
    trunk = { x: 10, y: 20 };
  const f = { kind: "last", ciri: m, time: 8, foes: [], boss: { mode: "stalk" } };
  const look = () => glanceTarget(f, m, trunk);
  assert.equal(look(), null);
  f.oakAt = f.time;
  assert.equal(look(), trunk);
  assert.equal(glanceTarget(f, {}, trunk), null);
  for (const field of ["swing", "brace", "parry", "down", "pin", "flick", "whole", "away"]) {
    m[field] = 1;
    assert.equal(look(), null);
    m[field] = 0;
  }
  for (const field of ["duo", "save", "held", "won", "over", "trunks"]) {
    f[field] = 1;
    assert.equal(look(), null);
    f[field] = 0;
  }
  f.boss.mode = "wind";
  assert.equal(look(), null);
  f.boss.mode = "stalk";
  f.foes.push({});
  assert.equal(look(), null);
  f.foes = [];
  f.time += 1.3;
  assert.equal(look(), null);
});
