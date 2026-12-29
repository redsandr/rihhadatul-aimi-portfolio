// node cek/surat.mjs port nama lebar tinggi [pilihan] : adegan surat dari simpanan yang berhenti sesudah lagu
import { open, nap } from "./chrome.mjs";
const [port, name, w, h, pick = "0"] = process.argv.slice(2);
const b = await open(+port, { w: +w, h: +h }), U = "http://127.0.0.1:5190/game/";
const shot = (n) => b.shot(`hasil/${name}-${n}.png`);
await b.go(U); await b.until("document.readyState==='complete'", 60000);
await b.ev("const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('r6',6).state;s.flags=s.flags.filter(f=>f!=='al');localStorage.setItem('audit-progress-v1',JSON.stringify(s))");
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 60000); await nap(250);
await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'");
await b.ev(`const T=__town;Object.assign(T.me,T.free(700,330));window.sp=2;window.x=setInterval(()=>{for(let i=0;i<window.sp;i++)T.update(1/30)},33);window.c=setInterval(()=>{const q=document.querySelector('.dialogue .dialogue-options:not(.is-waiting)')?.querySelectorAll('button');if(q?.length){if(q.length>1&&!window.ask){window.ask=1;return}if(q.length>1&&window.ask===1)return;q[Math.min(${pick},q.length-1)].click();return}document.querySelector('.dialogue p')?.click()},160)`);
await b.until("window.ask===1", 25000); await shot("pilih"); await b.ev("window.ask=2");
await b.until("document.querySelector('.film')", 25000); await nap(3200); await shot("kertas");
await b.ev("window.f=setInterval(()=>document.querySelector('.film-pick,.film .btn, .film button')?.click(),900)");
await b.until("!document.querySelector('.film')", 15000);
await b.until("__town.asked", 25000); await b.ev("clearInterval(window.f);window.sp=0"); await nap(500); await shot("tombol");
console.log(name, await b.ev("const e=[...document.querySelectorAll('.hud-center button')].map(q=>[q.textContent,...Object.values(q.getBoundingClientRect().toJSON()).slice(0,4).map(Math.round)]);[...document.querySelectorAll('.hud-center button')].at(-1).click();return e"));
await b.ev("window.sp=1"); await b.until("__town.scene.state.push?.k>=1", 15000); await nap(500); await shot("piring");
await b.ev("window.sp=4"); await b.until("!__town.cut", 25000); await nap(300); await shot("sesudah");
console.log(name, await b.ev("return [__town.flags.has('al'),__town.stage.length,!!__town.me.sit]"), "galat", b.errors.slice(0, 3)); process.exit(0);
