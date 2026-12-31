import test from "node:test";
import assert from "node:assert/strict";
import { readThreats, threatensPlayer } from "../src/game/town/reads.js";

const me = { x: 0, y: 0 };
const friend = { x: -14, y: 0 };
const foe = (x, clock, changes = {}) => ({
  x,
  y: 0,
  clock,
  mode: "tell",
  up: 1,
  hp: 3,
  kind: "hound",
  prey: me,
  ...changes,
});
const refresh = (f) => readThreats(f, me, {});

test("two sides: earlier wind-up wins even when farther, with distance as tie breaker", () => {
  const left = foe(-45, 0.5),
    right = foe(85, 0.2, { kind: "screen" });
  const f = { foes: [left, right] };
  assert.equal(refresh(f), right);
  assert.deepEqual([left.sign, right.sign, f.due, f.priority], ["hold", "dodge", "roll", right]);
  left.clock = 0.2;
  assert.equal(refresh(f), left);
  assert.equal(f.due, "block");
  left.mode = "leap";
  assert.equal(refresh(f), right);
  assert.equal(left.sign, null);
  assert.equal(f.priority, null);
});

test("feints, rising foes and attacks on either companion cannot issue a command", () => {
  const f = {
    foes: [
      foe(20, 0.1, { fake: true }),
      foe(-30, 0.1, { prey: friend }),
      foe(40, 0.1, { prey: {} }),
      foe(30, 0, { up: 0.8 }),
    ],
  };
  assert.equal(refresh(f), null);
  assert.equal(f.due, null);
  assert.ok(f.foes.every((h) => !h.sign));
  f.foes[0].fake = false;
  assert.equal(refresh(f), f.foes[0]);
  assert.equal(f.due, "block");
});

test("ward never outranks defence, range is strict and idle frames clear stale prompts", () => {
  const ward = foe(-30, 0, { mode: "ward", dir: 1 }),
    attack = foe(149, 0.75);
  const f = { foes: [ward, attack] };
  assert.equal(refresh(f), attack);
  assert.equal(ward.sign, "break");
  attack.x = 150;
  assert.equal(refresh(f), ward);
  assert.equal(f.due, "strike");
  ward.dir = -1;
  assert.equal(refresh(f), null);
  assert.equal(attack.sign, "hold");
  assert.equal(f.due, null);
});

test("a committed charge uses its actual aim, while area attacks still reach the player", () => {
  const boss = foe(85, 0.3, { kind: undefined, mode: "wind", prey: "ciri" });
  const f = { foes: [], boss };
  assert.equal(refresh(f), null);
  boss.aimsAtPlayer = true;
  assert.equal(refresh(f), boss);
  f.bare = true;
  refresh(f);
  assert.equal(f.due, "roll");
  boss.pinning = true;
  assert.equal(refresh(f), null);
  boss.pinning = false;
  boss.aimsAtPlayer = false;
  for (const mode of ["raise", "frost"]) {
    boss.mode = mode;
    assert.equal(refresh(f), boss);
    assert.equal(f.due, "roll");
  }
  for (const mode of ["under", "sprout"]) assert.ok(threatensPlayer(foe(30, 1, { mode, prey: friend }), f, me));
});

test("help, team attacks and the end of a fight clear commands without changing targets", () => {
  for (const state of ["over", "save", "duo"]) {
    const f = { foes: [foe(45, 0.2), foe(-70, 0.5)] };
    refresh(f);
    f[state] = true;
    assert.equal(refresh(f), null);
    assert.ok(f.foes.every((h) => !h.sign && h.prey === me));
    assert.equal(f.due, null);
    assert.equal(f.priority, null);
  }
});
