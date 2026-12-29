// node cek/panel.mjs : panel kotak pos di tiga ukuran HP. Semua tombol harus terlihat dan bisa dicapai.
import { open, nap } from "./chrome.mjs"; import { mkdirSync } from "node:fs"; mkdirSync(import.meta.dirname + "/hasil", { recursive: true });
setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 56000); const U = "http://127.0.0.1:5190/game/";
const [w, h] = process.argv[2].split("x").map(Number); const b = await open(9750 + (w % 7), { w, h, mobile: true, dpr: 1 });
await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('cf',0).state;s.flags=[...new Set([...s.flags,'cf'])];localStorage.setItem('audit-progress-v1',JSON.stringify(s))`);
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(300);
await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'"); await nap(800); await b.ev("__town.on.arrive('mail')"); await nap(900);
console.log(w, h, await b.ev(`const d=document.querySelector('[role=dialog]');const o=[...d.querySelectorAll('button')].map(x=>{x.scrollIntoView({block:'nearest'});const r=x.getBoundingClientRect();return x.textContent.trim().slice(0,24)+(r.left<0||r.right>innerWidth+1||r.bottom>innerHeight+1?' KELUAR':' ok')});return {o,lebar:document.documentElement.scrollWidth<=innerWidth}`));
await b.shot(`hasil/panel-${w}.png`); console.log(b.errors.slice(0, 2)); process.exit(0);
