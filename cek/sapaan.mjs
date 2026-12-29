// node cek/sapaan.mjs : sapaan pertama setiap orang, sebelum dan sesudah pernah makan bersama.
import { open } from "./chrome.mjs"; setTimeout(() => process.exit(1), 40000);
const b = await open(9764, { w: 800, h: 500 }); await b.go("http://127.0.0.1:5190/game/"); await b.until("document.readyState==='complete'", 30000);
console.log(await b.ev(`const m=await import('/src/game/talk.js');const o={};for(const id of ['nenek','student','nurse','courier','guard','barista'])o[id]=[['pro'],['pro','sp2','sp4']].map(f=>{const n=m.nextTalk(id,{flags:new Set(f),done:new Set(),receipts:new Set(),vars:{},day:0,hour:2});return n?n.seen+' '+n.lines.slice(0,4).map(l=>l.say||l.text||'').join(' / ').slice(0,190):null});return o`)); process.exit(0);
