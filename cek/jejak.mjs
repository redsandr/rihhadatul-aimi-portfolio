// node cek/jejak.mjs [port] misi:langkah … : tanda yang ada dan yang bolong di satu keadaan uji.
import { open } from "./chrome.mjs"; setTimeout(() => process.exit(1), 50000);
const [, , port, ...ids] = process.argv;
const b = await open(+port, { w: 900, h: 600 }); await b.go("http://127.0.0.1:5190/game/"); await b.until("document.readyState==='complete'", 40000);
for (const x of ids) { const [id, n] = x.split(":"); console.log(x, await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt(${JSON.stringify(id)},${+n});return JSON.stringify({bolong:s.holes,jejak:s.trace.slice(-14).map((x)=>x.slice(x.lastIndexOf(">")+1)),lo:s.state.flags.filter((f)=>f.startsWith("lo-"))})`)); }
process.exit(0);
