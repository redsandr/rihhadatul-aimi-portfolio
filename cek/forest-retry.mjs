// Local browser checks, isolated from the player's save.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { open, nap } from "./chrome.mjs";
const server = await createServer({ server: { host: "127.0.0.1", port: 5387 } });
let b;
try {
  await server.listen();
  b = await open(Number(process.argv[2]) || 9447, { w: 844, h: 420, mobile: true, reduced: true });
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
  const result = await b.ev(`
    const scene=__town.scenes.forest;
    const s={...scene.state,retries:{pack:3},fight:null};
    const pending=[], gifts=[], attempts=[];
    let cut, hud;
    const t=Object.create(__town);
    Object.assign(t,{
      scene:{...scene,state:s},sceneId:"forest",me:{face:"right"},vars:{plaster:2,bread:2},keys:new Set(),time:0,stage:[],
      flags:new Set(["r4-met"]),on:{sound(){},vars:__town.on.vars,flag(id){t.flags.add(id);__town.on.flag(id)},gift(id){gifts.push(id)}},
      company:()=>null,reduced:true,stop(){},hush(){},think(){},kick(){},quake(){},snap(){},dare(){},vitals(v){hud=v},speak(){},
      free:(x,y)=>({x,y}),after(_,fn){pending.push(fn)},wipe(fn){fn()},direct(play){cut=play(this)},
      actor(id,x,y,more){const p={id,x,y,...more};t.stage.push(p);return p},
      goes(p,x,y){return ()=>{Object.assign(p,{x,y});return true}},sit(x,y,sit){Object.assign(this.me,{x,y,sit})},
      stand(){this.me.sit=null},says(){},hears(){},muse(){},show(){},shed(){},burst(){},hand(){},
    });
    const tick=()=>scene.tick(t,s,1/60);
    function enter(){
      s.wait=0;s.iron={x:520,y:370}; Object.assign(t.me,{x:430,y:400});
      tick();
    }
    function lose(){
      const f=s.fight;
      attempts.push([f.kind,f.fails]);
      Object.assign(f,{hp:1,hurt:0,guard:false,paw:false,coin:false});
      f.shots.push({x:t.me.x+5,y:t.me.y,vx:-40,vy:0,z:16,life:1});
      tick();tick();
      if(!hud?.over || pending.length!==1) throw Error("Expected one defeat timer: "+[f.hp,f.over,pending.length]);
      scene.duck(t,s,"eat");
      const resolve=pending.shift();
      resolve();
      const replacement=s.fight;
      if(replacement){
        resolve();
        if(s.fight!==replacement) throw Error("Stale timer restarted a new fight");
      }
      if(cut){
        for(const step of cut){
          if(typeof step!=="function") continue;
          for(let i=0;!step(0.05);i++){
            t.time+=0.05;
            if(i>400) throw Error("Stuck: "+step);
          }
        }
        cut=null;
      }
    }
    enter();
    s.fight.hp=1;
    scene.duck(t,s,"eat");
    s.fight.hp=1;
    scene.duck(t,s,"eat");scene.duck(t,s,"patch");
    const food=[t.vars.bread,t.vars.plaster];
    tick();
    if(!hud.usingItem) throw Error("Missing item lock");
    for(let i=0;i<44;i++) tick();
    if(hud.usingItem) throw Error("Item lock did not expire");
    lose();
    const fresh=!hud.over && !hud.usingItem && hud.hp===hud.full;
    s.fight.hp=1;
    scene.duck(t,s,"patch");
    s.fight.hp=1;
    scene.duck(t,s,"patch");
    tick();
    if(!hud.usingItem) throw Error("Missing plaster lock");
    lose();lose();
    if(s.fight || !t.flags.has("r4-down")) throw Error("Missing escape");
    t.flags.add("r6-on");
    enter();lose();
    const camp=[s.fight===null,scene.pace(s),t.me.x,t.me.y,!!t.me.lying,!!t.me.down,!!t.me.sit,t.vars.bread];
    enter();lose();
    return {food,fresh,attempts,camp,gifts,won:t.flags.has("r6-won"),retry:s.fight.fails,plaster:t.vars.plaster};
  `);
  assert.deepEqual(result, {
    food: [1, 2],
    fresh: true,
    attempts: [
      ["duel", 0],
      ["duel", 1],
      ["duel", 2],
      ["last", 0],
      ["last", 0],
    ],
    camp: [true, 1, 710, 238, false, false, false, 2],
    gifts: ["bread"],
    won: false,
    retry: 1,
    plaster: 1,
  });
  await b.until("JSON.parse(localStorage.getItem('audit-progress-v1')).vars.plaster===1");
  await b.go(url);
  await b.until("window.__town && __town.w", 60000);
  const loaded = await b.ev(`
    const {saved}=await import("/src/game/progress.js");
    const {vars,flags}=saved();
    return [vars.bread,vars.plaster,flags.includes("th-save"),flags.includes("r4-down")];
  `);
  assert.deepEqual(loaded, [2, 1, true, true]);
  assert.deepEqual(b.errors, []);
  console.log("Forest retries, escape, one rescue, item locks and reload OK");
} finally {
  await b?.close();
  await server.close();
}
