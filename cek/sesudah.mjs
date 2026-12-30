// node cek/sesudah.mjs [teman=0..3] [semua|jalur] : empat belas hari sesudah tamat. Setiap orang disapa
// tiga kali sehari. Yang dicari: kalimat yang terulang, hari tanpa kalimat baru, dan orang yang lupa ceritanya sudah selesai.
import { open } from "./chrome.mjs"; import { writeFileSync } from "node:fs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 56000);
const bond = +(process.argv[2] || 0), all = process.argv[3] === "semua";
const b = await open(9762 + bond, { w: 400, h: 300 }); await b.go("http://127.0.0.1:5190/game/"); await b.until("document.readyState==='complete'", 30000);
const out = await b.ev(`const T=await import('/src/game/talk.js'),L=await import('/src/game/uji/langkah.js');
 const base=L.stateAt('fri',9).state;const flags=new Set([...base.flags,'fin','eaten','knock','posted','ciri-back','s-cat','cat-name']);
 const ORANG='cook barista courier nurse guard fisher nenek driver photographer student archivist keeper stars rider fomo loss calm sure cat theresa'.split(' ');
 for(const id of ORANG){flags.add('met-'+id);if(${bond}>0){flags.add('name-'+id);flags.add('b1-'+id)}}
 ${all ? "for(const q of L.all)if(!['fri'].includes(q.id))for(const f of L.finish(q.id,q.steps.length,{flags,done:new Set(base.done),receipts:new Set(),vars:{}}).flags)flags.add(f);" : ""}
 const vars={fri:7,slept:0,ate:0};const cuaca=['clear','rain','clear','fog','clear','drizzle','clear'];const out=[];
 const teks=(ls)=>ls.map(l=>(l.who?l.who+': ':'')+(l.say||l.text||'')).filter(Boolean).join(' / ');
 for(let d=0;d<=14;d++){vars.slept=d;vars.ate=0;for(const hour of [8,18])for(const id of ORANG){for(let k=0;k<2;k++){
   const know={flags,done:new Set(base.done),receipts:new Set(),vars:{...vars,ate:hour>12?1:0},day:d,hour,weather:cuaca[d%7],scene:id==='archivist'?'archive':/barista|student|fomo|loss|calm|sure/.test(id)?'warung':'street',bond:${bond}};
   let n=null;try{n=T.nextTalk(id,know)}catch(e){out.push([d,hour,id,'GALAT',String(e)]);continue}
   if(n){flags.add(n.seen);for(const l of n.lines)if(l.flag)flags.add(l.flag);out.push([d,hour,id,n.seen,teks(n.lines)])}else out.push([d,hour,id,'rest',teks(T.restOf(id,know))])}}}
 return out`);
writeFileSync(import.meta.dirname + `/hasil/sesudah-${bond}${all ? "s" : ""}.txt`, out.map((r) => r.join(" | ")).join("\n"));
const people = [...new Set(out.map((r) => r[2]))];
for (const id of people) {
  const mine = out.filter((r) => r[2] === id), fresh = mine.filter((r) => r[3] !== "rest"), last = Math.max(-1, ...fresh.map((r) => r[0])), rest = new Set(mine.filter((r) => r[3] === "rest").map((r) => r[4]));
  console.log(id.padEnd(13), `baru ${fresh.length}, terakhir hari ${last}, kalimat diam ${rest.size}`, mine.some((r) => r[3] === "GALAT") ? "GALAT" : "", fresh.filter((r) => !/-low-/.test(r[3])).map((r) => r[3]).slice(0, 6).join(" "));
}
console.log(b.errors.slice(0, 2)); process.exit(0);
