import { test } from "node:test";
import assert from "node:assert/strict";
import { THREADS, between, daybook, learn } from "../src/game/benang.js";
import { acknowledgeCat, canSeeCat, nextVisitor, scheduleVisit, tileSpeed, takingABreak } from "../src/game/townMemory.js";
import { pairing } from "../src/game/town/pairs.js";
import { two } from "../src/game/awal.js";

function street(...flags) {
  const t = {
    flags: new Set(["pro", ...flags]),
    sceneId: "street",
    mode: "play",
    hop: 4,
    vars: { benang: { tile: { n: 3, saw: [], owe: 2 } } },
    bike: { on: false },
    me: { x: 690, y: 392 },
    catHere: true,
    bubbles: [],
    stray: { x: 691, y: 388 },
    onScreen: () => true,
    clear: () => true,
    on: { flag: (key) => t.flags.add(key) },
    toward: () => "left",
    wag() {},
    speak: (_, line) => (t.line = line),
    duos: { break: { on: true } },
  };
  return t;
}
const cook = () => ({ id: "cook", x: 716, y: 384 });

test("a sighting needs both bodies, no obstruction, no urgent scene", () => {
  for (const change of [
    { catHome: true },
    { catHere: false },
    { bike: { on: true } },
    { me: { x: 444, y: 214 } },
    { stray: { x: 900, y: 390 } },
    { clear: () => false },
    { onScreen: () => false },
    { trip: {} },
    { danger: true },
    { way: {} },
    { night: {} },
  ]) {
    const t = Object.assign(street("cook-search"), change);
    assert.equal(acknowledgeCat(t, cook()), false);
    assert.equal(t.flags.has("cook-saw-cat"), false);
  }
});

test("four combinations of prologue and visible cat, with no repeat or trust grant", () => {
  for (const asked of [false, true])
    for (const visible of [false, true]) {
      const t = street("met-cook", ...(asked ? ["~cook-hello-1"] : []));
      t.catHere = visible;
      t.catHome = !visible;
      assert.equal(canSeeCat(t, cook()), visible);
      assert.equal(acknowledgeCat(t, cook()), visible);
      assert.equal(acknowledgeCat(t, cook()), false);
      const order = two(t.flags, visible, !visible);
      assert.equal(order.hello.includes("Any luck?"), asked && !visible);
      assert.equal(order.hello.includes("She’s home"), asked && !visible);
      if (visible) assert.equal(t.line.includes("Found her"), asked);
      assert.ok(order.hello.includes("Two portions"));
      assert.ok(!t.flags.has("with-cook"));
    }
  assert.doesNotMatch(two(new Set(["cook-search", "cook-told-cat", "met-cook"])).hello, /Any luck/);
});

test("old notebook, index zero, pending gossip, save round trip", () => {
  let vars = { benang: { tile: { n: 3, saw: [1], owe: 0 } } };
  assert.equal(daybook(vars)[0].unread, 2);
  assert.equal(between("courier", { vars })[0].source, undefined);
  vars.benang = learn(vars, "tile", 2, "read");
  vars = JSON.parse(JSON.stringify(vars));
  assert.equal(vars.benang.tile.owe, 0);
  vars.benang = learn(vars, "tile", 0, "heard");
  assert.equal(vars.benang.tile.owe, null);
  assert.deepEqual(vars.benang.tile.saw, [0, 1, 2]);
  assert.equal(learn(vars, "tile", 0, "read"), vars.benang);
  assert.deepEqual(
    between("courier", { vars }).map((p) => p.source),
    ["heard", undefined, "read"],
  );
});

test("all eight stories reveal only completed parts", () => {
  for (const [key, story] of Object.entries(THREADS)) {
    for (let n = 0; n <= story.parts.length; n++) {
      const vars = { benang: { [key]: { n, saw: [], owe: n - 1 } } };
      const before = JSON.stringify(vars);
      assert.equal(daybook(vars)[0]?.pages.length ?? 0, n);
      assert.equal(learn(vars, key, n, "read"), vars.benang);
      assert.equal(JSON.stringify(vars), before);
      for (let i = 0; i < n; i++) vars.benang = learn(vars, key, i, "seen");
      assert.equal(daybook(vars)[0]?.unread ?? 0, 0);
    }
  }
});

test("the courier shortens his stride only approaching the line", () => {
  const t = street(),
    p = { id: "courier", x: 410, y: 236 };
  assert.ok(tileSpeed(t, p, -1) < 1);
  assert.ok(tileSpeed(t, { ...p, x: 340 }, 1) < 1);
  assert.equal(tileSpeed(t, p, 1), 1);
  assert.equal(tileSpeed(t, { ...p, y: 280 }, -1), 1);
  assert.equal(tileSpeed({ ...t, goal: { npc: "courier" } }, p, -1), 1);
  assert.equal(takingABreak(t), true);
  t.vars.benang.tile.n = 2;
  assert.equal(tileSpeed(t, p, -1), 1);
  assert.equal(takingABreak(t), false);
  t.vars.benang.tile.n = 3;
  t.duos.break.on = false;
  assert.equal(takingABreak(t), false);
});

test("first visits take priority and rotate among eligible neighbours", () => {
  const a = { id: "fisher", first: true },
    b = { id: "guard", first: true },
    c = { id: "barista" };
  assert.equal(nextVisitor([], null), null);
  assert.equal(nextVisitor([c, a, b]), a);
  assert.equal(nextVisitor([c, a, b], a.id), b);
  assert.equal(nextVisitor([c, a, b], b.id), a);
  assert.equal(nextVisitor([c], a.id), c);
});

test("only eligible doors count when visitors compete, even across reloads", () => {
  const t = { sceneId: "street", vars: {}, set(k,v) { this.vars[k] = v; } };
  const a = {id:"guard",first:true}, b = {id:"fisher",first:true}, c = {id:"keeper",first:true};
  assert.equal(scheduleVisit(t,[a,b]),a);
  assert.equal(scheduleVisit(t,[]),null);
  assert.equal(scheduleVisit(t,[a,c]),c);
  t.vars=JSON.parse(JSON.stringify(t.vars));
  assert.equal(t.vars.visitWait.street.fisher,1);
  assert.equal(scheduleVisit(t,[c,b]),b);
  assert.equal(t.vars.visitWait.street.fisher,undefined);
  t.sceneId="hill";
  assert.equal(scheduleVisit(t,[c,b]),c);
  assert.equal(t.vars.visitWait.street.keeper,1);
  assert.equal(nextVisitor([a,{...b,first:false}],null,{fisher:10}),a);
});

test("water and sea share Usman without changing seats in sight", () => {
  const t={ flags:new Set(),mode:"play",duos:{},sceneId:"street",scene:{people:[]},time:0,
    vars:{benang:{ride:{n:3},bench:{n:3}}},set(k,v){this.vars[k]=v;} };
  pairing(t);
  assert.ok(t.duos.water.on && !t.duos.sea.on);
  t.time=125;
  pairing(t);
  assert.ok(t.duos.water.on && !t.duos.sea.on);
  t.sceneId="home";
  pairing(t);
  assert.ok(!t.duos.water.on && t.duos.sea.on);
  t.sceneId="street";
  pairing(t);
  assert.deepEqual(t.vars.duos,["water","sea"]);
  assert.equal(t.duos.sea.wait,0);
});
