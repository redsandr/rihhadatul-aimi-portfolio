// node cek/peta.mjs : tanpa bermain. Di setiap misi utama: misi samping apa yang terbuka,
// macam langkahnya, dan tempat mana yang dipakai pertama kali. Lalu isi setiap tempat.
import { open } from "./chrome.mjs"; import { writeFileSync, mkdirSync } from "node:fs";
setTimeout(() => { console.log("terlalu lama"); process.exit(1); }, 55000);
const b = await open(9790, { w: 1000, h: 620 }); await b.go("http://127.0.0.1:5190/game/"); await b.until("window.__town&&__town.scenes", 40000);
const r = await b.ev(`
const L=await import('/src/game/uji/langkah.js'), Q=await import('/src/game/quests.js');
const MAIN=['tue','wed','thu','pro','t1','buku','ciri','r1','r2','w1','seb','t2','sp2','tins','r3','t3','r4','r5','t4','wt','sp3','r6','kn','sp4','t6','sk','t7','w2','t5','fh','sp5','cf','bl','fri'];
const T=__town, val=(f,p)=>{try{return typeof f==='function'?f(p):f}catch{return null}};
const set=(s)=>({flags:new Set(s.flags),done:new Set(s.done),receipts:new Set(s.receipts||[]),vars:s.vars||{}});
const known=new Set(), first={}, rows=[];
for(const id of MAIN){const q=L.all.find(x=>x.id===id); if(!q){rows.push(id+' ?');continue}
  const steps=[]; let p;
  q.steps.forEach((s,i)=>{let st;try{st=L.stateAt(id,i)}catch(e){steps.push('!'+e.message);return}
    p=set(st.state); if(i===0){const now=Q.quests.filter(x=>!MAIN.includes(x.id)&&x.id!=='main'&&!Q.isDone(x,p)&&Q.isOpen(x,p)).map(x=>x.id);const baru=now.filter(x=>!known.has(x));baru.forEach(x=>known.add(x));rows.push('\\n'+id+' | '+val(q.title,p)+' | klaim '+p.done.size+' | samping terbuka '+now.length+(baru.length?' | BARU '+baru.join(' '):''))}
    const a=val(s.at,p); const jenis=a?.open?'PANEL:'+a.open:a?.npc?'bicara '+a.npc:a?.prop?'pakai '+a.prop:a?.x?'pergi':'-'; const sc=a?.scene||''; if(sc&&!first[sc])first[sc]=id;
    steps.push('   '+i+' ['+jenis+(sc?' @'+sc:'')+'] '+val(s.text,p))});
  rows.push(...steps)}
const never=Q.quests.filter(x=>!MAIN.includes(x.id)&&x.id!=='main'&&!known.has(x.id)).map(x=>x.id);
rows.push('\\nTIDAK PERNAH TERBUKA di jalur utama: '+never.join(' '));
rows.push('\\nTEMPAT');
for(const [id,s] of Object.entries(T.scenes)){const ps=s.props||[];rows.push(id+' '+s.w+'x'+s.h+' | utama pertama: '+(first[id]||'TIDAK PERNAH')+' | orang '+s.people.map(p=>p.id).join(',')+' | benda '+ps.length+' | pintu ke '+(s.doors||[]).map(d=>d.to).join(','))}
rows.push('\\nBENDA contoh '+JSON.stringify((T.scenes.street.props||[]).slice(0,3)));
return rows`);
mkdirSync(import.meta.dirname + "/hasil", { recursive: true }); writeFileSync(import.meta.dirname + "/hasil/peta.txt", r.join("\n")); console.log(r.join("\n")); process.exit(0);
