// node cek/bekal.mjs : roti dari Theresa harus benar-benar masuk tas, sekali saja.
import { open, nap } from "./chrome.mjs"; setTimeout(() => process.exit(1), 50000);
const b = await open(9747, { w: 1152, h: 648 }); const U = "http://127.0.0.1:5190/game/"; await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev("const m=await import('/src/game/uji/langkah.js');localStorage.setItem('audit-progress-v1',JSON.stringify(m.stateAt('r3',1).state))"); await b.go(U);
await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(300); await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'"); await nap(800);
const a = await b.ev("return __town.vars.bread||0"); await b.ev("__town.on.flag('prep-th')"); await nap(900); console.log("roti sebelum", a, "sesudah", await b.ev("return __town.vars.bread||0"));
await b.ev("[...document.querySelectorAll('button')].find(x=>/^Bag/.test(x.textContent))?.click()"); await nap(700); console.log("di tas:", await b.ev("return /Theresa’s bread/.test(document.querySelector('.bag')?.innerText||'')")); await nap(400); await b.shot("hasil/bekal.png"); console.log(b.errors.slice(0, 3)); process.exit(0);
