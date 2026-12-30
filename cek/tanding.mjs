// node cek/tanding.mjs port misi:langkah [lengah 0..1] [detik]  : pemain otomatis bertarung sampai langkahnya selesai
// Mencetak menang, jatuh, tangkisan, dan lamanya. Butuh server dev di 5190.
import { open, nap } from "./chrome.mjs";
const [port, qi, slip = "0", detik = "50", foto = ""] = process.argv.slice(2); const [q, i] = qi.split(":");
const b = await open(+port, { w: 960, h: 540 }); const U = "http://127.0.0.1:5190/game/";
await b.go(U); await b.until("document.readyState==='complete'", 60000);
await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('${q}',${i});localStorage.setItem('audit-progress-v1',JSON.stringify(s.state))`);
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 60000); await nap(250);
await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'"); await nap(400);
await b.ev(`const m=await import('/src/game/uji/langkah.js');const p=await import('/src/game/uji/petarung.js');const T=__town;window.A=p.petarung(T,{slip:${slip}});
 const Q=m.all.find(x=>x.id==='${q}').steps[${i}];const P=()=>({flags:T.flags,done:T.done,receipts:T.receipts||new Set(),vars:T.vars});window.OK=()=>{try{return !!Q.done(P())}catch{return false}};
 window.K=[];const sp=T.speak;T.speak=function(p,x){K.push((p?.id||'?')+': '+x);return sp.apply(this,arguments)};
 setInterval(()=>{for(let i=0;i<4;i++)T.update(1/30);document.querySelector('.dialogue-options:not(.is-waiting) button')?.click();document.querySelector('.dialogue p')?.click();document.querySelector('.film-skip')?.click()},50);
 setInterval(()=>{if(T.cut||T.held||T.pending||T.scene.state?.fight||T.drill)return;let a=Q.at;a=typeof a==='function'?a(P()):a;if(!a)return;if(a.scene&&a.scene!==T.sceneId)return T.visit(a.scene);
  const g=a.npc?T.people().find(p=>p.id===a.npc):a;if(!g?.x)return;if(Math.hypot(T.me.x-g.x,T.me.y-g.y)>40)T.walkTo(g.x,g.y+14);else if(a.npc)T.on.arrive('npc:'+a.npc);else{const pr=T.scene.props.find(p=>!T.gone(p)&&Math.hypot(p.x-g.x,p.y-g.y)<30);if(pr)T.use('prop:'+pr.id)}},900)`);
if (process.env.MULAI) await b.ev(process.env.MULAI); // misalnya __town.visit('grave')
const t0 = Date.now(); let ok = false, n = 0;
while (Date.now() - t0 < +detik * 1000 && !(ok = await b.ev("return OK()"))) { await nap(400); if (foto && n < 40) await b.shot(`hasil/${foto}-${String(n++).padStart(2, "0")}.png`); }
const r = await b.ev("return {log:A.log,kata:K.slice(-6),hp:__town.scene.state?.fight?.hp,main:[__town.sceneId,__town.me.x|0,__town.me.y|0]}");
console.log(qi, "lengah", slip, ok ? "SELESAI" : "BELUM", JSON.stringify(r.log), ok ? "" : JSON.stringify([r.hp, r.main, r.kata]), b.errors.length ? b.errors.slice(0, 2) : "");
process.exit(0);
