// node cek/simpanan.mjs : simpanan uji untuk setiap langkah tidak boleh sudah menyelesaikan langkah itu.
import { open } from "./chrome.mjs"; setTimeout(() => process.exit(1), 50000);
const b = await open(9745, { w: 900, h: 600 }); await b.go("http://127.0.0.1:5190/game/"); await b.until("document.readyState==='complete'", 40000);
console.log(await b.ev(`const m=await import('/src/game/uji/langkah.js');const out=[];for(const q of m.all)q.steps.forEach((s,i)=>{const st=m.stateAt(q.id,i),x=st.state;const p={flags:new Set(x.flags),done:new Set(x.done),receipts:new Set(x.receipts||[]),vars:x.vars||{}};let y;try{y=s.done(p)}catch(e){y=e.message}if(y)out.push(q.id+'.'+i+(y===true?'':' '+y))});return out.join(' ')||'semua benar'`)); process.exit(0);
