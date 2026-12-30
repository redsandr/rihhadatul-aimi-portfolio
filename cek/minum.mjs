// node cek/minum.mjs port : memotret tiap pasangan yang membawakan minuman, dan dua orang yang saling mengangguk.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 57000);
const b = await open(+process.argv[2], { w: 960, h: 540 }), U = "http://127.0.0.1:5190/game/";
await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev("const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('t6',0).state;s.vars={...s.vars,benangAt:9999,wt:0};s.flags=[...new Set([...s.flags,'pro','met-nurse','met-guard','met-fisher'])];localStorage.setItem('audit-progress-v1',JSON.stringify(s))");
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(200); await b.ev("document.querySelector('.btn-big:not(:disabled)').click()"); await b.until("__town.mode==='play'"); await nap(400);
await b.ev("const T=__town;T.endCut();T.endTrip();for(const k in T.skies)T.skies[k]={...T.skies[k],rain:0,snow:0,soak:0,kind:'clear',level:0,left:900,asked:false}");
for (const [id, q, at] of [["barista", "student", "warung"], ["driver", "guard", "street"], ["nurse", "fisher", "street"]]) {
  await b.ev(`const T=__town;if(T.sceneId==='${at}')T.swap('home');T.swap('${at}')`); await nap(300);
  let ok = false;
  for (let i = 0; i < 70 && !ok; i++) ok = await b.ev(`const T=__town,p=T.people().find(o=>o.id==='${id}'),q=T.people().find(o=>o.id==='${q}');if(!p||!q)return false;(T.did_||={})['${id}']=['round','shoo','book','pour','polish'].filter(x=>x!=='serve');if(p.job&&p.job.j.id!=='serve')p.job=null;if(!p.job)p.rested=0;
    if(i_=${i},Math.abs(T.me.x-q.x)>90){Object.assign(T.me,T.free(q.x-60,q.y+30));T.snap()}for(let k=0;k<20;k++)T.update(1/30);return !!p.job?.cup`);
  if (!ok) { console.log(id, "TIDAK TERJADI"); continue; }
  for (let n = 0; n < 3; n++) { await b.ev("for(let k=0;k<40;k++)__town.update(1/30)"); await b.shot(`hasil/minum-${id}-${n}.png`); }
  console.log(id, await b.ev(`const T=__town;for(let k=0;k<500;k++)T.update(1/30);const q=T.people().find(o=>o.id==='${q}');return ['sesudahnya',q?.eat??null]`));
}
console.log(b.errors.slice(0, 4)); process.exit(0);
