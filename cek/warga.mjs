// node cek/warga.mjs port tile [ride ...] : memainkan ketiga bagian tiap cerita antarwarga, mencatat ucapannya, dan memotretnya.
// FOTO=jeda-ms memotret beberapa kali; UKURAN=390x844 untuk HP.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 57000);
const [w, h] = (process.env.UKURAN || "960x540").split("x").map(Number);
const b = await open(+process.argv[2], { w, h }), U = "http://127.0.0.1:5190/game/";
await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev("const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('r1',0).state;s.flags=[...new Set([...s.flags,'pro','pk','met-nurse','met-cook'])];localStorage.setItem('audit-progress-v1',JSON.stringify(s))");
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(250); await b.ev("document.querySelector('.btn-big:not(:disabled)').click()"); await b.until("__town.mode==='play'"); await nap(500);
for (const arg of process.argv.slice(3)) for (const n of arg.includes(":") ? [+arg.split(":")[1]] : [0, 1, 2]) {
  const key = arg.split(":")[0];
  await b.ev(`const T=__town;const B=await import('/src/game/benang.js');T.swap(B.THREADS['${key}'].at)`); await nap(700);
  await b.ev(`const T=__town;const m=await import('/src/game/town/benang.js');const s=m.spotOf('${key}',${n});Object.assign(T.me,T.free(s.x+44,s.y+30));T.gather();T.snap();window.ucap=[];window.asli??=T.speak.bind(T);T.speak=(p,x,o)=>{ucap.push((p.id||'sebas')+': '+x);return asli(p,x,o)};T.nextBubble=999;m.stage(T,'${key}',${n});window.awal=T.time`);
  let i = 0; const t0 = Date.now(); let left = true;
  while (left && Date.now() - t0 < 24000) {
    await b.ev("for(let k=0;k<26;k++)__town.update(1/30)");
    if (process.env.FOTO && i % +process.env.FOTO === 0) await b.shot(`hasil/warga-${key}-${n + 1}-${i}.png`);
    i++; left = await b.ev(`return __town.way?.thread==='${key}'`);
  }
  console.log(`\n== ${key} ${n + 1}: ${left ? "MACET" : "selesai"}, ${await b.ev("return Math.round(__town.time-awal)")} detik`); console.log((await b.ev("return ucap")).join("\n"));
  await b.ev("for(let k=0;k<200;k++)__town.update(1/30)"); if (n === 2 && process.env.FOTO) await b.shot(`hasil/warga-${key}-bekas.png`);
}
console.log(b.errors.slice(0, 4)); process.exit(0);
