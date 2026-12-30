// node cek/lama.mjs port folder : simpanan yang dibuat kode versi lama dibuka di kode sekarang.
// Folder berisi src versi lama (git archive), disajikan server yang sama. Dari setiap langkah lama
// dicari apakah jalur utama masih bisa diteruskan sampai suratnya terkirim.
import { open } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 57000);
const [port, lama] = process.argv.slice(2); const b = await open(+port, { w: 900, h: 600 }); await b.go("http://127.0.0.1:5190/game/"); await b.until("document.readyState==='complete'", 40000);
console.log(await b.ev(`await import('/${lama}/src/game/Game.jsx');const old=await import('/${lama}/src/game/uji/langkah.js'),oldP=await import('/${lama}/src/game/progress.js');
 const now=await import('/src/game/uji/langkah.js'),P=await import('/src/game/progress.js'),Q=await import('/src/game/quests.js');
 const PATH="tue wed thu pro t1 buku ciri r1 r2 w1 seb t2 sp2 tins r3 t3 r4 r5 t4 wt sp3 r6 kn sp4 t6 sk t7 w2 t5 fh sp5 cf bl main".split(" ");
 const SEMUA=[...now.stateAt('main',6).state.flags,'sa','posted'];
 const K='audit-progress-v1',macet={};let n=0;
 for(const q of old.all)for(let i=0;i<q.steps.length;i++){n++;const st=old.stateAt(q.id,i).state;localStorage.setItem(K,JSON.stringify({v:oldP.VERSION,...st}));
  let s;try{s=P.saved()}catch(e){(macet['rusak: '+e.message]||=[]).push(q.id+'.'+i);continue}
  const p={flags:new Set(s.flags),done:new Set(s.done),receipts:new Set(s.receipts||[]),vars:{...s.vars}};
  for(let g=0;g<60;g++){const sisa=PATH.map(id=>Q.questById[id]).filter(x=>x&&!Q.isDone(x,p));if(!sisa.length||p.flags.has('posted'))break;
   const x=sisa.find(x=>Q.isOpen(x,p));if(!x){(macet['buntu sebelum '+sisa.slice(0,3).map(x=>x.id).join(',')]||=[]).push(q.id+'.'+i);break}
   const e=now.stateAt(x.id,x.steps.length).state;const had=now.stateAt(x.id,0).state;for(const f of e.flags)if(!had.flags.includes(f))p.flags.add(f);p.flags.add(x.id);for(const d of e.done)p.done.add(d);
   // Langkah yang ditandai di tempat lain: cari tandanya.
   for(const l of x.steps)if(!l.done(p)){const f=SEMUA.find(f=>!p.flags.has(f)&&l.done({...p,flags:new Set([...p.flags,f])}));if(f)p.flags.add(f)}
   if(!Q.isDone(x,p)){(macet['tidak bisa selesai '+x.id+' langkah '+x.steps.map((s,k)=>s.done(p)?'':k).filter(k=>k!=='')+' | '+x.steps.filter(s=>!s.done(p)).map(s=>String(s.done)).join(' ; ').slice(0,200)]||=[]).push(q.id+'.'+i);break}}}
 localStorage.removeItem(K);return n+' keadaan lama\\n'+(Object.entries(macet).map(([k,v])=>k+': '+v.length+' ('+v.slice(0,6).join(' ')+')').join('\\n')||'semua bisa diteruskan')`), b.errors.slice(0, 3)); process.exit(0);
