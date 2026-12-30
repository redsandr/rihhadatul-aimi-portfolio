// node cek/tidur.mjs port mulai banyak : tidur berturut-turut sesudah tamat, bangun, dan lanjut ke malam berikutnya.
import { open, nap } from "./chrome.mjs"; let log = [];
const [port, from, many] = process.argv.slice(2).map(Number); setTimeout(() => { console.log("TERLALU LAMA", log.join("\n")); process.exit(1); }, 57000);
const b = await open(port, { w: 480, h: 300 }), U = "http://127.0.0.1:5190/game/"; await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('fri',9).state;s.flags=[...new Set([...s.flags,'posted','fin','eaten','knock','s-cat'])];Object.assign(s.vars,{fri:7,slept:${from},ate:1});localStorage.setItem('audit-progress-v1',JSON.stringify(s))`); await b.go(U);
await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(250); await b.ev("document.querySelector('.btn-big:not(:disabled)').click()"); await b.until("__town.mode==='play'"); await nap(400);
await b.ev(`const T=__town;T.visit('home');window.kata=[];const th=T.think.bind(T);T.think=(s,...a)=>{kata.push(String(s));return th(s,...a)};const sp=T.speak.bind(T);T.speak=(p,s,...a)=>{kata.push((p.id||'?')+': '+s);return sp(p,s,...a)};
 setInterval(()=>{for(let k=0;k<40;k++)T.update(1/30);document.querySelector('.dialogue-options:not(.is-waiting) button')?.click();document.querySelector('.dialogue p')?.click();const d=T.night?.dream,a=T.night?.act;if(d){window.mimpi=d.id;if(d.id==='oven'&&!a&&T.stage[0]&&!window.dekat){window.dekat=1;Object.assign(T.me,T.free(T.stage[0].x,T.stage[0].y+40))}if(a&&(window.putar=(window.putar||0)+1)%6===0){if(Math.hypot(T.me.x-a.x,T.me.y-a.y)>a.r-15)Object.assign(T.me,T.free(a.x,a.y+14));else T.use('prop:dream-act')}}},45)`);
for (let i = 0; i < many; i++) {
  await b.ev("window.kata.length=0;window.dekat=0;window.mimpi='';const T=__town;if(T.sceneId!=='home')T.visit('home')"); const t0 = Date.now(); let ok = false, on = false;
  while (Date.now() - t0 < 13000 && !ok) {
    await nap(90); const s = await b.ev("const T=__town;if(!T.night&&!T.cut&&!T.pending&&T.sceneId==='home'){if(T.me.sit?.edge)T.use('prop:lie');else if(!T.me.sit?.bed){const p=T.scene.props.find(p=>/bed/.test(p.id)&&!T.gone(p));if(p){Object.assign(T.me,T.free(p.x,p.y+10));T.use('prop:'+p.id)}}}return [!!T.night,T.vars.slept]");
    if (s[0]) on = true; if (on && !s[0] && s[1] > from + i) ok = true;
  }
  const r = await b.ev("const T=__town;return [T.vars.slept,T.vars.dreamt,T.sceneId,T.dim||0,(T.clock%24).toFixed(1),kata.slice(0,14)]");
  log.push(`malam ${from + i + 1} ${ok ? "ok" : "BELUM"} ${((Date.now() - t0) / 1000) | 0}s ${JSON.stringify(r)}`); if (!ok) break;
  await b.ev("const T=__town;if(T.me.sit)T.free&&(T.stand?.(),T.me.sit=null)"); await nap(120);
}
console.log(log.join("\n"), b.errors.slice(0, 3)); process.exit(0);
