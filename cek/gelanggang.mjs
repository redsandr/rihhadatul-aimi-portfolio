// node cek/gelanggang.mjs port lengah susunan[,susunan...]  : tiap musuh dilawan pemain otomatis di ruang uji
// susunan: crawler | hound+hound+runner | duel. Butuh server dev di 5190.
import { open, nap } from "./chrome.mjs";
const [port, slip, sets] = process.argv.slice(2);
const b = await open(+port, { w: 960, h: 540 }); const U = "http://127.0.0.1:5190/game/?uji";
await b.go(U); await b.until("document.readyState==='complete'", 60000);
await b.ev("const m=await import('/src/game/uji/langkah.js');localStorage.setItem('audit-progress-v1',JSON.stringify(m.stateAt('r6',1).state))");
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 60000); await nap(250);
await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'&&__town.box"); await nap(400);
await b.ev(`const T=__town;T.visit('hill');const p=await import('/src/game/uji/petarung.js');window.A=p.petarung(T,{slip:${slip}});setInterval(()=>{for(let i=0;i<5;i++)T.update(1/30)},45)`); await nap(1500);
for (const set of sets.split(",")) {
  await b.ev(`const T=__town;for(const k in A.log)A.log[k]=0;T.box.calmDown?.();T.endCut();Object.assign(T.me,T.free(320,260));${set === "duel" ? "T.box.fight([],'duel')" : `T.box.fight(${JSON.stringify(set.split("+"))})`}`);
  const t0 = Date.now(); let end = false;
  while (Date.now() - t0 < 14000 && !end) { await nap(150); end = await b.ev("const f=__town.scene.state.fight;return !f||!!f.over||!!f.won||A.log.menang+A.log.jatuh>0"); }
  const r = await b.ev("const f=__town.scene.state.fight;return [A.log,f&&{hp:f.hp,full:f.full,sisa:f.foes.length,boss:f.boss?.hp}]");
  console.log(set.padEnd(22), end ? (r[0].jatuh ? "KALAH" : "menang") : "MACET", JSON.stringify(r));
}
console.log("galat", b.errors.slice(0, 3)); process.exit(0);
