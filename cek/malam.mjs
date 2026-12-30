// node cek/malam.mjs : malam ke berapa dan tanda apa yang ada di keadaan uji tiap misi malam.
import { open } from "./chrome.mjs"; setTimeout(() => process.exit(1), 50000);
const b = await open(+(process.argv[2] || 9746), { w: 900, h: 600 }); await b.go("http://127.0.0.1:5190/game/"); await b.until("document.readyState==='complete'", 40000);
for (const l of await b.ev(`const m=await import('/src/game/uji/langkah.js');const n=await import('/src/game/malam.js');
return ['r6','kn','eve','sp4','t6','sk','t7','w2','t5','fh','sp5','cf','main'].map((id)=>{const s=m.stateAt(id,0);const f=new Set(s.state.flags);return id+' malam '+n.nightOf(f)+' '+n.tonight(f)+' | '+['r6','kn','eve-2','sp4','eve-3','t6','eve-4','sk','t7','eve-5','lo-on','w2','lo-gate','eve-6','t5-on','t5','eve-7','fh','eve-8','sp5','cf'].filter(x=>f.has(x)).join(' ')+(s.holes.length?' LUBANG '+s.holes.join('; '):'')})`)) console.log(l);
process.exit(0);
