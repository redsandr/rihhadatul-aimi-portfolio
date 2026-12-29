// node cek/pos.mjs : satu klaim saja yang dicek, semua cerita selesai. Suratnya harus bisa masuk, dan Jumat harus datang.
import { open, nap } from "./chrome.mjs"; import { mkdirSync } from "node:fs"; mkdirSync(import.meta.dirname + "/hasil", { recursive: true });
const b = await open(9741, { w: 1152, h: 648 }); const U = "http://127.0.0.1:5190/game/"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 56000);
await b.go(U); await b.until("document.readyState==='complete'", 30000);
console.log("klaim", await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('cf',0).state;s.flags=[...new Set([...s.flags,'cf'])];localStorage.setItem('audit-progress-v1',JSON.stringify(s));return s.done.length`));
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(300);
await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'"); await nap(900);
if (await b.ev("return __town.sceneId!=='street'")) { await b.ev("__town.visit('street')"); await b.until("__town.sceneId==='street'"); await nap(1200); }
console.log("jurnal:", await b.ev(`const q=await import('/src/game/quests.js');const T=__town,p={flags:T.flags,done:T.done,receipts:new Set(),vars:T.vars};const s=q.stepOf(q.main,p);return s.text+' | '+q.main.brief(p)`));
await b.ev("__town.on.arrive('mail')"); await nap(900);
console.log("kotak pos:", await b.ev("return document.querySelector('[role=dialog]')?.innerText.replace(/\\s+/g,' ').slice(0,330)")); await b.shot("hasil/pos.png");
await b.ev("[...document.querySelectorAll('button')].find(x=>/Post the letter/.test(x.textContent))?.click()");
let last = "", held = false;
for (let i = 0; i < 230; i++) {
  const r = await b.ev("const h=document.querySelector('.film-hold');const k=document.querySelector('.film-pick');if(k)k.click();else if(!h)document.querySelector('.film .btn')?.click();return {l:document.querySelector('.film p')?.textContent||'',h:!!h,f:__town.vars.fri||0}");
  if (r.l !== last) { last = r.l; if (last) console.log("  ", last); }
  if (r.h && !held) { held = true; await b.ev("document.querySelector('.film-hold').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); } if (!r.h) held = false;
  if (Number(r.f) > 0 && !r.l) { console.log("JUMAT", r.f); break; }
  await b.ev("for(let n=0;n<6;n++)__town.update(1/30)"); await nap(110);
}
await nap(1500); console.log("tempat", await b.ev("return __town.sceneId+' '+(document.querySelector('.tracker')?.innerText||'').replace(/\\s+/g,' ')"), "galat", b.errors.slice(0, 3)); process.exit(0);
