// node cek/klaim.mjs port misi:langkah klaim lebar tinggi "jawaban|jawaban|..." : satu lembar CV, dari dibuka sampai tertutup
import { open, nap } from "./chrome.mjs";
const [port, step, claim, w, h, list] = process.argv.slice(2), [q, i] = step.split(":");
const b = await open(+port, { w: +w, h: +h }), U = "http://127.0.0.1:5190/game/";
await b.go(U); await b.until("document.readyState==='complete'", 60000);
await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('${q}',${i}).state;s.done=s.done.filter(x=>x!=='${claim}');s.solved=(s.solved||[]).filter(x=>x!=='${claim}');localStorage.setItem('audit-progress-v1',JSON.stringify(s))`);
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 60000); await nap(250);
await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'"); await nap(500);
await b.ev(`__town.on.arrive('${claim}')`); await nap(900); await b.shot(`hasil/klaim-${claim}-0.png`);
for (const a of list.split("|")) {
  const ok = await b.ev(`const x=[...document.querySelectorAll('[role=dialog] button')].find(e=>!e.disabled&&e.textContent.trim().startsWith(${JSON.stringify(a)}));if(!x)return false;x.scrollIntoView({block:'center'});x.click();return true`);
  if (!ok) console.log("tidak ada tombol", a, await b.ev("return [...document.querySelectorAll('[role=dialog] button')].map(e=>e.textContent.trim().slice(0,30))"));
  await nap(650);
}
await nap(1800); await b.shot(`hasil/klaim-${claim}-1.png`);
console.log(claim, await b.ev(`const s=JSON.parse(localStorage.getItem('audit-progress-v1'));return {solved:s.solved?.includes('${claim}'),done:s.done.includes('${claim}'),tombol:[...document.querySelectorAll('[role=dialog] button')].map(e=>e.textContent.trim().slice(0,30))}`), b.errors.slice(0, 2)); process.exit(0);
