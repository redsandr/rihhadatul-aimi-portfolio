import test from "node:test";
import assert from "node:assert/strict";
import { blockInput, blockCost, guardContact } from "../src/game/guard.js";

const guard = () => ({ kit: {}, time: 0, guardAt: 0, dir: 1, breath: 1.5 });

test("mixed input stays held until the last owner releases", () => {
  const actions = [];
  const b = blockInput((a) => actions.push(a));
  b.press(7);
  b.press(7);
  b.press(8);
  b.press("KeyC");
  b.release(8);
  b.release(7);
  b.release(7);
  assert.deepEqual(actions, ["block"]);
  b.release("KeyC");
  b.clear();
  assert.deepEqual(actions, ["block", "unblock"]);
});

test("focus loss and cancelled capture clear one hold only", () => {
  const actions = [];
  const b = blockInput((a) => actions.push(a));
  b.press(1);
  b.clear();
  b.clear();
  b.release(1);
  b.toggle();
  b.toggle();
  assert.deepEqual(actions, ["block", "unblock", "block", "unblock"]);
});

test("parry timing stays strict with retry and training bonuses", () => {
  for (const fails of [0, 1])
    for (const timely of [true, false]) {
      const f = { ...guard(), fails, kit: { timely } };
      const edge = 0.2 + (fails ? 0.05 : 0) + (timely ? 0.07 : 0);
      f.time = edge - 1e-6;
      assert.equal(guardContact(f, 20, false, false), "parry");
      f.time = edge;
      assert.equal(guardContact(f, 20, false, false), "held");
      f.time = edge + 1e-6;
      assert.equal(guardContact(f, 20, false, false), "held");
    }
});

test("rear and unblockable blows bypass the timing bonus", () => {
  const f = guard();
  assert.equal(guardContact(f, -10, true, false), "behind");
  assert.equal(guardContact(f, -9, true, false), "parry");
  assert.equal(guardContact(f, 10, true, true), "dodge");
  f.dir = -1;
  assert.equal(guardContact(f, 10, false, false), "behind");
});

test("one and a half breath holds a light hit or a braced heavy hit", () => {
  const f = guard();
  f.time = 1;
  assert.equal(guardContact(f, 20, false, false), "held");
  assert.equal(guardContact(f, 20, true, false), "broken");
  f.kit.brace = true;
  assert.equal(guardContact(f, 20, true, false), "held");
  for (const heavy of [false, true])
    for (const brace of [false, true]) {
      f.kit.brace = brace;
      const cost = (heavy ? 1.7 : 0.8) * (brace ? 0.65 : 1);
      assert.equal(blockCost(heavy, brace), cost);
      f.breath = cost;
      assert.equal(guardContact(f, 20, heavy, false), "held");
      f.breath -= 1e-6;
      assert.equal(guardContact(f, 20, heavy, false), "broken");
    }
});
