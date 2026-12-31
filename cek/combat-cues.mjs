// Run with node cek/combat-cues.mjs. Chrome uses a disposable profile.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { open } from "./chrome.mjs";

const server = await createServer({ server: { host: "127.0.0.1", port: 5382 } });
let b;
try {
  await server.listen();
  b = await open(Number(process.argv[2]) || 9440, { w: 960, h: 540 });
  await b.go(server.resolvedUrls.local[0] + "game/");
  await b.until("document.readyState==='complete'", 60000);
  const result = await b.ev(`
    const {bout}=await import("/src/game/town/fight.js");
    const {beginAssist}=await import("/src/game/town/combatCues.js");
    const fight=bout({at:[100,100]});
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=200;
    const g=canvas.getContext("2d",{willReadFrequently:true});
    const t={me:{x:100,y:130},origin:[0,0],quake(){},speak(){},on:{sound(){}}};
    let count=0;
    for (const retry of [0,1]) for(const reduced of [true,false]){
      t.reduced=reduced;
      const a=1.05-(retry?0.2:0.15), z=1.05+(retry?0.22:0.18);
      for(const at of [0.86,0.89,0.91,1.05,1.225,1.25,a-1e-6,a,a+1e-6,z-1e-6,z,z+1e-6]){
        const m={id:"ciri",x:115,y:130};
        const f={time:8,hurt:0,stop:0,dir:1,fx:[],foes:[],meter:10,breath:1,lungs:4,save:beginAssist(m,[],retry)};
        f.save.at=at;
        g.clearRect(0,0,200,200);
        fight.sparks(g,t,f);
        const pixel=(x,y)=>g.getImageData(x,y,1,1).data[3]>0;
        const good=at>a && at<z;
        if(!pixel(100,73)||pixel(73,100)!==good||pixel(127,100)!==good) throw Error("ring "+at);
        fight.swing(t,f);
        fight.duck(t,f,"block");
        if(f.meter!==(good?35:10)||f.breath!==(good?3:1)||f.saveAt!==(good?20:25)) throw Error("input "+at);
        if(f.lastAssist.reason!==(good?"ready":at<=a?"early":"late")) throw Error("reason "+at);
        count++;
      }
    }
    return count;
  `);
  assert.equal(result, 48);
  await b.until("window.__town && __town.w", 60000);
  const directions = await b.ev(`
    const {partner,drawPartner}=await import("/src/game/town/mates.js");
    const {glanceTarget}=await import("/src/game/town/combatCues.js");
    const t=Object.create(__town);
    const m=partner(100,100,2);
    const foe={x:200,y:100,mode:"stalk"};
    const f={ciri:m,foes:[],boss:foe,kind:"last",time:8,oakAt:8};
    const render=glance=>{
      drawPartner(m,t,{foe,glance});
      if(m.way!==1 || m.x!==100 || m.y!==100) throw Error("Changed combat state");
      return m.canvas.toDataURL();
    };
    const counts=[];
    for (const reduced of [false,true]) {
      t.reduced=reduced;
      const ordinary=render(null);
      const turns=[{x:0,y:100},{x:100,y:0},{x:100,y:200}].map(trunk=>render(glanceTarget(f,m,trunk)));
      counts.push(new Set([ordinary,...turns]).size);
      if(render(null)!==ordinary) throw Error("Did not return to target");
    }
    return counts;
  `);
  assert.deepEqual(directions, [4, 4]);
  console.log("Four distinct visual directions, unchanged combat direction and position OK");
  assert.deepEqual(b.errors, []);
  console.log("48 canvas and input checks passed, including double input and reduced motion");
} finally {
  await b?.close();
  await server.close();
}
