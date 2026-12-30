// node cek/alami.mjs port : berjalan-jalan biasa sesudah prolog, keluar masuk tempat, dan mencatat cerita antarwarga, kabar, kunjungan, dan kebiasaan yang muncul sendiri.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 58000);
const b = await open(+process.argv[2], { w: 960, h: 540 }), U = "http://127.0.0.1:5190/game/", mulai = process.argv[3] || "t6";
await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('${mulai}',0).state;const w=['cook','fisher','barista','guard','photographer','driver','keeper','stars','rider','courier','nenek','student','archivist','nurse'];
  s.flags=[...new Set([...s.flags,'pro','has-map','pk',...w.flatMap(i=>['met-'+i,'name-'+i]),'gift-fisher','gift-photographer'])];s.vars={...s.vars,paw:{...s.vars?.paw,doors:60},gave:{fisher:10,photographer:10},wt:0};localStorage.setItem('audit-progress-v1',JSON.stringify(s))`);
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(200); await b.ev("document.querySelector('.btn-big:not(:disabled)').click()"); await b.until("__town.mode==='play'"); await nap(400);
await b.ev(`const T=__town;T.endCut();T.endTrip();const B=await import('/src/game/town/benang.js'),D=await import('/src/game/benang.js');window.catat=[];window.hit={salam:0,serve:0};
  const W=T.wag.bind(T);T.wag=(p,w,x)=>{const s=new Error().stack;if(s.includes('passing'))hit.salam++;return W(p,w,x)};
  const S=T.speak.bind(T);T.speak=(p,x,o)=>{catat.push((T.way?.thread?'['+T.way.thread+(T.way.nth+1)+'] ':T.way?.come?'[datang] ':'')+(p.id||'sebas')+': '+x);return S(p,x,o)};
  window.titik=Object.entries(D.THREADS).flatMap(([k,q])=>[0,1,2].map(n=>({at:q.at,...B.spotOf(k,n)})));window.ke=(at)=>{for(const k in T.skies)T.skies[k]={...T.skies[k],rain:0,snow:0,soak:0,kind:'clear',level:0,left:900,asked:false};T.swap(at)}`);
const jalan = ["street", "warung", "street", "archive", "street", "home"]; const t0 = Date.now(); let d = 0; const main = [];
while (Date.now() - t0 < 44000) {
  const at = jalan[d++ % jalan.length];
  await b.ev(`ke('${at}')`);
  const n = await b.ev(`return new Set(titik.filter(q=>q.at==='${at}').map(q=>q.x+','+q.y)).size`);
  for (let i = 0; i < Math.min(n, 4) + 1; i++) {
    await b.ev(`const T=__town,l=titik.filter(q=>q.at==='${at}');const q=l[Math.floor(Math.random()*l.length)];if(q&&!T.held){Object.assign(T.me,T.free(q.x+50,q.y+26));T.snap()}`);
    for (let j = 0; j < 14; j++) {
      const s = await b.ev("const T=__town;if(T.held){(document.querySelector('.dialogue .dialogue-options:not(.is-waiting) button')||document.querySelector('.dialogue p'))?.click();return ''}for(let k=0;k<30;k++){T.update(1/30);if(T.scene.people.some(p=>p.job?.cup))hit.serve++}return T.way?.thread?T.way.thread+(T.way.nth+1):T.way?.come?'datang:'+T.way.come:''");
      if (s && main.at(-1) !== s) main.push(s);
      if (!s && j > 5) break;
    }
  }
}
console.log(`pintu: ${d}\ncerita: ${main.join(", ")}\nbenang: ${JSON.stringify(await b.ev("return Object.fromEntries(Object.entries(__town.vars.benang||{}).map(([k,q])=>[k,q.n+'/lihat '+q.saw.join('')+(q.owe!=null?' utang '+q.owe:'')]))"))}\n${JSON.stringify(await b.ev("return hit"))}`);
console.log((await b.ev("return catat")).slice(0, 60).join("\n")); console.log(b.errors.slice(0, 4)); process.exit(0);
