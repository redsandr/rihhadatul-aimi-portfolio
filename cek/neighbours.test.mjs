import { pairTalk, nextPairTalk } from "../src/game/pairTalk.js";
import { PAIRS } from "../src/game/town/pairs.js";
import { DONE } from "../src/game/benang.js";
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

test("only read letters with a real address can be answered, including on older saves", () => {
  const t = town("pk", "came-rider", "name-barista", "name-archivist", "name-cook");
  assert.equal(n.replyFor(t, "unwritten"), undefined);
  t.vars.letters = ["cook", "barista", "archivist"];
  assert.equal(n.replyFor(t, "unwritten"), "barista");
  t.vars.replies = { barista: "waiting", archivist: "waiting" };
  t.vars = JSON.parse(JSON.stringify(t.vars));
  assert.equal(n.replyFor(t, "waiting"), "barista");
  t.vars.replies.barista = "delivered";
  assert.equal(n.replyFor(t, "waiting"), "archivist");
  t.flags.add("posted");
  assert.equal(n.replyFor(t, "waiting"), undefined);
});

test("Karim must have both doors and a clear trip", () => {
  const t = town("pk", "came-rider", "name-barista");
  t.vars.letters = ["barista"];
  t.vars.replies = { barista: "waiting" };
  t.sceneId = "street";
  t.scene.doors = [{ to: "home" }];
  const route = () => n.replyRoute(t, "barista");
  assert.ok(!route());
  const door = { to: "warung", lock: () => true };
  t.scene.doors.push(door);
  assert.ok(!route());
  door.lock = () => false;
  assert.equal(route().to, door);
  for (const key of ["wetness", "danger", "trip", "night"]) {
    t[key] = true;
    assert.ok(!route());
    t[key] = false;
  }
  t.flags.delete("pk");
  assert.ok(!route());
});

test("waterfront talk follows the row, mediation and reconciliation without spoilers", () => {
  const t = town();
  Object.assign(t, {
    mode: "play",
    sceneId: "street",
    duos: { water: { on: true } },
    me: { x: 270, y: 410 },
    speaker: (id) => ({ id, x: id === "driver" ? 266 : 308, y: 414 }),
    onScreen: () => true,
  });
  assert.equal(nextPairTalk(t), null);
  for (const n of [1, 2, 3]) {
    t.vars.benang = { ride: { n, saw: [] } };
    assert.equal(nextPairTalk(t).phase, n);
    assert.ok(nextPairTalk(t).lines.every(([id]) => ["driver", "fisher"].includes(id)));
    t.vars.waterfrontHeard = n;
    assert.equal(nextPairTalk(t), null);
  }
});

test("a relationship alone cannot start a conversation through rain, danger or an absent friend", () => {
  const t = town();
  Object.assign(t, {
    mode: "play",
    sceneId: "street",
    duos: { water: { on: true } },
    me: { x: 270, y: 410 },
    speaker: (id) => ({ id, x: 270, y: 414 }),
    onScreen: () => true,
  });
  t.vars.benang = { ride: { n: 1 } };
  for (const key of ["wetness", "trip", "way", "danger", "night", "held", "cut"]) {
    assert.equal(nextPairTalk({ ...t, [key]: true }), null);
  }
  assert.equal(nextPairTalk({ ...t, duos: {} }), null);
  assert.equal(nextPairTalk({ ...t, speaker: () => null }), null);
  assert.equal(nextPairTalk({ ...t, onScreen: () => false }), null);
});

test("all eight visits follow their own story and remember only completed conversations", () => {
  let count = 0;
  for (const [key, [guest, host, sceneId]] of Object.entries(PAIRS)) {
    const t = town();
    Object.assign(t, {
      mode: "play",
      sceneId,
      hop: 1,
      duos: { [key]: { on: true } },
      me: { x: 0, y: 0 },
      speaker: (id) => ({ id, x: 0, y: 0 }),
      onScreen: () => true,
    });
    for (let n = 0; n <= 3; n++) {
      t.vars.benang = { [DONE[key][0]]: { n, saw: [] } };
      if (!n || (key === "sea" && n < 3)) {
        assert.equal(nextPairTalk(t), null);
        continue;
      }
      if (key === "break" && n === 3) {
        assert.equal(nextPairTalk(t), null);
        t.vars.breakPlate = true;
      }
      const talk = nextPairTalk(t);
      assert.equal(talk.phase, n, key);
      assert.deepEqual(new Set(talk.lines.map(([id]) => id)), new Set([guest, host]));
      t.pairHops = { [key]: t.hop };
      assert.equal(nextPairTalk(t), null);
      assert.ok(pairTalk(t, key));
      t.hop++;
      assert.ok(nextPairTalk(t));
      t.vars.pairHeard = { [key]: n };
      assert.equal(nextPairTalk(t), null);
      count++;
    }
  }
  assert.equal(count, 22);
});
