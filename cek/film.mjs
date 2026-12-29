// node cek/film.mjs id : memutar satu film sampai habis dengan tombolnya sendiri, dan mencatat waktu tiap kalimat.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 54000);
const id = process.argv[2], next = process.argv[3] !== "diam"; const b = await open(9748 + (next ? 0 : 1), { w: 1152, h: 648 }); const U = "http://127.0.0.1:5190/game/"; await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev("const m=await import('/src/game/uji/langkah.js');localStorage.setItem('audit-progress-v1',JSON.stringify(m.stateAt('cf',0).state))"); await b.go(U);
await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(300); await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'"); await nap(700);
await b.ev(`__town.shows('${id}')`); let last = "", t0 = Date.now(), seen = false;
for (;;) { const r = await b.ev(`const f=document.querySelector('.film');if(!f)return null;const k=f.querySelector('.film-pick');if(k)k.click();else if(${next})f.querySelector('.btn:not(.film-hold)')?.click();return f.querySelector('p')?.textContent||'(tanpa kalimat)'`);
  if (r === null) { if (seen) break; } else { seen = true; if (r !== last) { console.log(((Date.now() - t0) / 1000).toFixed(1), r); last = r; } } await nap(next ? 420 : 200); }
console.log("SELESAI", b.errors.slice(0, 3)); process.exit(0);
