// Local browser checks, isolated from the player's save.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { open, nap } from "./chrome.mjs";
const server = await createServer({ server: { host: "127.0.0.1", port: 5383 } });
let b;
try {
  await server.listen();
  b = await open(Number(process.argv[2]) || 9444, { w: 844, h: 420, mobile: true, reduced: true });
  const url = server.resolvedUrls.local[0] + "game/";
  await b.go(url);
  await b.until("document.readyState==='complete'", 60000);
  await b.ev(`
    const m=await import('/src/game/uji/langkah.js');
    localStorage.setItem("audit-progress-v1", JSON.stringify(m.stateAt("r1",0).state));
  `);
  await b.go(url);
  await b.until("window.__town && __town.w && document.querySelector('.btn-big:not(:disabled)')", 60000);
  await b.ev("document.querySelector('.btn-big:not(:disabled)').click()");
  await b.until("__town.mode==='play'");
  await nap(400);
  const contacts = await b.ev(`
    const {bout}=await import("/src/game/town/fight.js");
    const fight=bout({at:[300,300]});
    const t=Object.create(__town);
    let hud;
    Object.assign(t,{
      me:{x:300,y:300,face:"right"},keys:new Set(),vars:{},scene:{state:{}},
      on:{sound(){}},reduced:true, set(k,v){this.vars[k]=v},stop(){},hush(){},think(){},speak(){},kick(){},company:()=>null,
      free:(x,y)=>({x,y}),vitals(v){hud=v},
    });
    const results=[];
    const panels=window.guardPanels={};
    for (const [elapsed,breath] of [[0.1,1.5],[0.5,1.5],[0.5,0.5]]) {
      const f=fight.start(t,"pack");
      Object.assign(f,{kit:{},mates:[],dir:1,time:1,breath,meter:0,puffed:10,hurt:0});
      f.foes.length=1;
      Object.assign(f.foes[0],{x:370,y:300,up:1,mode:"stalk",clock:1,come:null});
      fight.duck(t,f,"block");
      f.time+=elapsed;
      f.shots.push({x:305,y:300,vx:-40,vy:0,z:16,life:1});
      fight.tick(t,f,1/60);
      fight.show(t,f);
      panels[hud.guardResult]=hud;
      results.push([hud.guardResult,Math.round(f.breath*100),f.meter]);
    }
    const f=fight.start(t,"pack");
    Object.assign(f,{kit:{},mates:[],breath:1.5,dir:1});
    f.foes.length=0;
    const events=window.guardEvents=[];
    t.vitals=v=>__town.vitals(v);
    __town.duck=kind=>{
      events.push(kind);
      fight.duck(t,f,kind);
      fight.show(t,f);
    };
    window.guardState=()=>[f.hold,f.guard,f.roll>0||f.hop>0];
    window.restoreGuard=()=>fight.show(t,f);
    fight.show(t,f);
    return results;
  `);
  assert.deepEqual(contacts, [
    ["Parry", 250, 18],
    ["Held", 70, 5],
    ["Broken", 0, 0],
  ]);
  await b.until("document.querySelector('.moves .is-block')", 6000);
  const center = (selector) =>
    b.ev(
      "const r=document.querySelector(" +
        JSON.stringify(selector) +
        ").getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}",
    );
  const block = await center(".moves .is-block");
  const dodge = await center(".moves .is-roll");
  for (const label of ["Parry", "Held", "Broken"]) {
    await b.ev("__town.vitals(guardPanels." + label + ")");
    await b.until("document.querySelector('.guard-label').textContent==='" + label + "'", 3000);
    assert.deepEqual(await center(".moves .is-block"), block);
    assert.deepEqual(await center(".moves .is-roll"), dodge);
  }
  await b.ev("restoreGuard()");
  await b.until("document.querySelector('.guard-label').textContent==='Block'", 3000);
  const touch = (type, points) => b.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  const key = (type) =>
    b.send("Input.dispatchKeyEvent", { type, key: "c", code: "KeyC", windowsVirtualKeyCode: 67 });
  assert.equal(
    await b.ev("return document.querySelector('.breath i:nth-child(2)').style.getPropertyValue('--filled')"),
    "50%",
  );
  await key("keyDown");
  await touch("touchStart", [block]);
  await touch("touchMove", [{ x: block.x, y: block.y - 100 }]);
  await touch("touchCancel", []);
  await nap(100);
  assert.deepEqual(await b.ev("return guardState()"), [true, true, false]);
  await key("keyUp");
  await touch("touchStart", [block]);
  await touch("touchMove", [{ x: block.x, y: block.y - 100 }]);
  await touch("touchCancel", []);
  await nap(100);
  assert.deepEqual(await b.ev("return guardState()"), [false, false, false]);
  await b.tap(block.x, block.y);
  await key("keyDown");
  await b.ev("window.dispatchEvent(new Event('blur'))");
  await key("keyUp");
  await b.tap(dodge.x, dodge.y);
  await nap(100);
  const events = await b.ev("return guardEvents");
  assert.deepEqual(events, [...Array(4).fill(["block", "unblock"]).flat(), "roll"]);
  assert.deepEqual(await b.ev("return guardState()"), [false, false, true]);
  assert.deepEqual(b.errors, []);
  console.log("Parry, held, broken, half breath, keyboard + touch, cancellation, blur and dodge OK");
} finally {
  await b?.close();
  await server.close();
}
