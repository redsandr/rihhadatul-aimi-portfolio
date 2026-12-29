// node cek/antar.mjs : Theresa diajak keluar lewat pintunya, lalu dikenalkan ke orang pertama yang disapa.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 54000);
const b = await open(9762, { w: 1152, h: 648 }); const U = "http://127.0.0.1:5190/game/"; await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev("const m=await import('/src/game/uji/langkah.js');localStorage.setItem('audit-progress-v1',JSON.stringify(m.stateAt('t6',1).state))"); await b.go(U);
await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(300); await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'"); await nap(700);
if (await b.ev("return __town.sceneId!=='mill'")) { await b.ev("__town.visit('mill')"); await b.until("__town.sceneId==='mill'"); await nap(1200); }
console.log("pintu:", await b.ev("const T=__town,d=T.scene.props.find(p=>p.id==='door'&&p.act&&p.verb);const v=d.verb(T.scene.state||T.scene,T);d.act(T.scene.state||T.scene,T);return v+' | keluar='+T.flags.has('th-out')+' ikut='+T.vars.with")); await nap(2500);
await b.ev("__town.visit('street')"); await b.until("__town.sceneId==='street'"); await nap(1500);
console.log("dia ikut di jalan:", await b.ev("return !!__town.people().find(p=>p.id==='theresa')"));
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ["cook", "nenek"]) {
  await b.ev(`const T=__town,p=T.people().find(p=>p.id==='${id}');if(p){T.me.x=p.x+26;T.me.y=p.y+10;T.on.arrive('npc:${id}')}`); await nap(900); const said = [];
  for (let i = 0; i < 26; i++) { const l = await b.ev("const d=document.querySelector('.dialogue');const t=d?.innerText.replace(/\\s+/g,' ').slice(0,150)||'';const k=[...(d?.querySelectorAll('button')||[])];(k.find(x=>/Next|Close|See you/.test(x.textContent))||k[0])?.click();return t"); if (l && l !== said.at(-1)) said.push(l); if (!l && said.length) break; await nap(260); }
  console.log(id, said.slice(0, 5), "tanda:", await b.ev(`return [...__town.flags].filter(f=>f.startsWith('th-')).join(' ')`));
}
console.log(b.errors.slice(0, 2)); process.exit(0);
