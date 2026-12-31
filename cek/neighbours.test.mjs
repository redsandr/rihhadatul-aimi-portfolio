import test from "node:test";
import assert from "node:assert/strict";
import * as n from "../src/game/neighbours.js";

function town(...flags) {
  const wx = { begun: true, rain: 0.7, level: 1, spell: [["storm", 8]] };
  return {
    vars: {},
    flags: new Set(flags),
    set(k, v) {
      this.vars[k] = v;
    },
    me: {},
    bike: { on: false },
    company: () => null,
    bubbles: [],
    scene: {},
    skies: { town: wx },
    wx,
  };
}

test("Zul handles old saves, ties and changing preferences", () => {
  assert.equal(n.usualOrder(), null);
  assert.equal(n.usualOrder({ how: "wrap", n: 1 }), "wrap");
  assert.equal(n.usualOrder({ sits: 2, packs: 2, how: "wrap" }), null);
  assert.equal(n.usualOrder({ sits: 3, packs: 2, how: "wrap" }), "sit");
});
test("Mutia waits for a dry interval after a refusal", () => {
  const t = town();
  t.vars.mutiaWait = t.vars.mutiaLater = true;
  n.watchRain(t);
  assert.ok(t.vars.mutiaWait);
  Object.assign(t.wx, { rain: 0, level: 0 });
  n.watchRain(t);
  assert.equal(t.vars.mutiaWait, false);
  assert.ok(t.vars.mutiaLater);
});
test("Hamdan leaves the booked table alone", () => {
  const t = town("w1-go");
  assert.equal(n.coffeeFree(t), false);
  t.flags.add("w1-out");
  assert.ok(n.coffeeFree(t));
});
test("Fikri cannot collect a plate twice", () => {
  for (const flag of ["fik-back", "zul-back"]) {
    const t = town("zul-plate");
    assert.ok(n.canReturnPlate(t.flags));
    t.flags.add(flag);
    assert.equal(n.canReturnPlate(t.flags), false);
  }
});
test("Usman needs to be there at the rod", () => {
  const t = town();
  const p = { id: "fisher", x: 308, y: 413 };
  t.people = () => [p];
  assert.ok(n.atRod(t));
  p.trek = true;
  assert.ok(!n.atRod(t));
  t.people = () => [];
  assert.ok(!n.atRod(t));
});
test("Salmah checks only after another door and while the seam holds", () => {
  const t = town("came-nenek");
  t.vars.torn = 1;
  n.sew(t);
  assert.ok(!n.canCheckStitch(t));
  t.vars.paw = { doors: 1 };
  assert.ok(n.canCheckStitch(t));
  t.vars.torn = 1;
  assert.ok(!n.canCheckStitch(t));
});
test("Yusri only offers an unoccupied ride back", () => {
  const t = town();
  assert.ok(!n.canLift(t, "street"));
  assert.ok(n.canLift(t, "hill"));
  t.bike.on = true;
  assert.ok(!n.canLift(t, "forest"));
});
test("Naufal requires an active investigation and respects a pause", () => {
  const t = town();
  t.vars.lastEvidence = "ledger";
  assert.equal(n.paperQuestion(t), null);
  t.goal = { npc: "cook" };
  assert.match(n.paperQuestion(t), /bank/);
  t.vars.paused = true;
  assert.equal(n.paperQuestion(t), null);
  t.vars.paused = false;
  t.me.sit = true;
  assert.equal(n.paperQuestion(t), null);
});
test("Wening resumes only a known page with a remaining entry", () => {
  const pages = [
    { known: true, n: 0 },
    { known: false, n: 1 },
  ];
  const story = { pages, key: "tile", unread: 1 };
  const mark = { key: "tile", n: 0 };
  assert.equal(n.bookmark([story], mark).next, pages[1]);
  assert.equal(n.bookmark([story], { ...mark, n: 1 }), null);
  story.unread = 0;
  assert.equal(n.bookmark([story], mark), null);
});
test("Eleven abandons a missing or moved receipt", () => {
  const r = { id: "a", scene: "street", x: 12, y: 7 };
  assert.ok(n.sameReceipt(r, { ...r }));
  for (const other of [null, { ...r, x: 11 }, { ...r, scene: "hill" }, { ...r, id: "b" }])
    assert.ok(!n.sameReceipt(r, other));
});
test("Dian only reads the same unrestricted sky", () => {
  const t = town();
  assert.equal(n.nextSky(t), "storm");
  t.wx.asked = true;
  assert.equal(n.nextSky(t), null);
  t.wx = { ...t.wx, asked: false };
  assert.equal(n.nextSky(t), null);
});
test("Karim checks access, relationship and previous delivery", () => {
  const t = town("came-rider", "name-cook");
  assert.ok(!n.mayDeliver(t, "cook"));
  t.flags.add("pk");
  assert.ok(n.mayDeliver(t, "cook"));
  assert.ok(!n.mayDeliver(t, "guard"));
  t.vars.letters = ["cook"];
  assert.ok(!n.mayDeliver(t, "cook"));
});
