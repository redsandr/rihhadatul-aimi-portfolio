// node cek/khusus.mjs port : langkah yang butuh alat sendiri. Kamera HP, botol di bangsal, dan orang di sel.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 58000);
const b = await open(+process.argv[2], { w: 640, h: 400 }), U = "http://127.0.0.1:5190/game/"; await b.go(U); await b.until("document.readyState==='complete'", 30000);
const load = async (q, i, scene) => {
  await b.ev(`const m=await import('/src/game/uji/langkah.js');localStorage.setItem('audit-progress-v1',JSON.stringify(m.stateAt('${q}',${i}).state))`); await b.go(U);
  await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(250); await b.ev("document.querySelector('.btn-big:not(:disabled)').click()"); await b.until("__town.mode==='play'"); await nap(400);
  await b.ev(`__town.visit('${scene}');setInterval(()=>{for(let k=0;k<3;k++)__town.update(1/30);document.querySelector('.dialogue-options:not(.is-waiting) button')?.click();document.querySelector('.dialogue p')?.click()},45)`); await nap(1500);
};
const drive = async (name, js, done, ms = 13000) => { const t0 = Date.now(); let ok = false; while (Date.now() - t0 < ms && !ok) { await b.ev(js); await nap(500); ok = await b.ev(`const f=__town.flags;return ${done}`); } console.log(name, ok ? "SELESAI" : "BELUM", await b.ev("const T=__town;return [T.sceneId,T.me.x|0,T.me.y|0,[...T.flags].slice(-6)]")); };
const near = "const go=(p)=>{Object.assign(T.me,T.free(p.x,p.y+12));T.use('prop:'+p.id)};";
const only = process.argv[3];
if (only === "struk") {
  await load("receipts", 0, "home");
  await drive("struk", `const T=__town;const x=[...document.querySelectorAll('[role=dialog] button')].find(e=>/^Close/.test(e.textContent));if(x)return x.click();if(T.held||T.cut||T.pending)return;const m=await import('/src/game/town/scenes.js');const R=Object.entries(m.RECEIPTS).filter(([id])=>!T.got.has(id)).sort(([,p],[,q])=>(q[0]===T.sceneId)-(p[0]===T.sceneId))[0];if(!R)return;const [,[sc,x0,y0]]=R;if(T.sceneId!==sc)return T.visit(sc);Object.assign(T.me,T.free(x0-24,y0+4));T.walkTo(x0,y0)`, "JSON.parse(localStorage.getItem('audit-progress-v1')).receipts.length===11", 40000);
  console.log(await b.ev("return JSON.parse(localStorage.getItem('audit-progress-v1')).receipts.length"), b.errors.slice(0, 3)); process.exit(0);
}
if (only === "payung") {
  await load("umbrella", 0, "warung");
  await drive("payung", "const T=__town;if(T.held||T.cut||T.pending)return;const p=T.scene.props.find(p=>p.id==='umbrella');Object.assign(T.me,T.free(p.x,p.y+14));await new Promise(r=>setTimeout(r,250));window.dekat=T.near?.id||T.near;T.use('prop:umbrella')", "f.has('umbrella')");
  console.log("yang ditawarkan saat berdiri di dekatnya:", await b.ev("return window.dekat"));
  await load("wk", 1, "street");
  await drive("campur", "const T=__town;const d=document.querySelector('[role=dialog]');if(!d){if(T.held||T.cut)return;Object.assign(T.me,T.free(T.bike.x-20,T.bike.y+12));window.dekat=JSON.stringify(T.near?.id||T.near);T.on.arrive('mix');return}const h=[...d.querySelectorAll('button')];const tuang=h.find(e=>/Hold to pour/.test(e.textContent));if(tuang){tuang.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));setTimeout(()=>tuang.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})),2550);await new Promise(r=>setTimeout(r,3400));return}const k=h.filter(e=>/^(Left|Right)/.test(e.textContent));for(let i=0;i<14;i++){k[i%2]?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await new Promise(r=>setTimeout(r,60))}", "f.has('bk-fixed')", 20000);
  console.log(await b.ev("return [window.dekat,document.querySelector('[role=dialog] .panel-task')?.textContent]"), b.errors.slice(0, 3)); process.exit(0);
}
if (only === "motor") {
  await load("wk", 1, "street"); const out = [];
  for (const [dx, dy] of [[-30, 12], [0, 14], [20, 14], [40, 12], [0, 26], [-10, 20]]) { await b.ev(`const T=__town;Object.assign(T.me,T.free(T.bike.x+${dx},T.bike.y+${dy}))`); await nap(350); out.push([dx, dy, await b.ev("const T=__town;return [T.near?.id||T.near,T.me.x|0,T.me.y|0,T.bike.x,T.bike.y,document.querySelector('.prompt')?.innerText]")]); }
  console.log(JSON.stringify(out)); process.exit(0);
}
if (only === "lentera") {
  // Lonceng memperlihatkan urutannya, lalu lentera dinyalakan menurut urutan itu.
  await load("lt", 1, "forest");
  await drive("lentera", "const T=__town;if(T.cut)return;const s=T.state||T.scene?.state;window.adaState=!!s;if(!s)return;if(s.playing)return;const id=s.order.length&&!window.ulang?'toro-'+s.order[s.litten.length]:'bell';const p=T.scene.props.find(p=>p.id===id);if(!p)return;if(Math.hypot(p.x-T.me.x,p.y-T.me.y)>(p.reach||30)-4)T.walkTo(p.x,p.y+8);else if((window.jeda||0)<Date.now()){window.jeda=Date.now()+1500;T.use('prop:'+id)}", "f.has('lt-lit')", 45000);
  console.log(await b.ev("return [window.adaState,Object.keys(__town).filter(k=>/state|scene/i.test(k))]"), b.errors.slice(0, 3)); process.exit(0);
}
if (only === "foto") {
  // Empat tempat tanpa siapa pun di dalam gambarnya; dipotret waktu hewannya sudah lewat.
  await load("ph", 1, "crossroad");
  await drive("foto", "const T=__town,f=T.flags;const s=['crossroad','forest','hill','mill'].find(s=>!f.has('ph-'+s));if(!s||T.cut)return;if(T.sceneId!==s){if((window.jeda||0)<Date.now()){window.jeda=Date.now()+3000;T.visit(s)}return}const a=T.way?.act;if(a){if(Math.hypot(a.x-T.me.x,a.y-T.me.y)<a.r){if((window.jeda||0)<Date.now()){window.jeda=Date.now()+1300;a.run()}}else T.walkTo(a.x,a.y);return}const p=s==='crossroad'?[380,330]:s==='mill'?[330,330]:{forest:[300,524],hill:[210,214]}[s];if(p)T.walkTo(p[0],p[1])", "['crossroad','forest','hill','mill'].every(s=>f.has('ph-'+s))", 50000);
  console.log(b.errors.slice(0, 3)); process.exit(0);
}
if (only === "bekal") {
  // Batu yang hangat di satu sisi, lalu kerang yang ditinggalkan laut.
  await load("ft", 1, "hill"); await b.ev("__town.on.flag('ft-leaf')");
  await drive("bekal", "const T=__town,f=T.flags;if(!f.has('ft-stone')){if(T.way?.act&&Math.hypot(T.way.act.x-T.me.x,T.way.act.y-T.me.y)<T.way.act.r)return T.way.act.run();const P=[[96,262],[128,274],[160,258],[190,272],[150,292]];if((window.jeda||0)<Date.now()){window.jeda=Date.now()+1800;const [x,y]=P[(window.k=(window.k??-1)+1)%5];T.walkTo(x,y+4)}return}if(T.sceneId!=='street'){if(!T.cut)T.visit('street');return}if(T.way?.act&&Math.hypot(T.way.act.x-T.me.x,T.way.act.y-T.me.y)<T.way.act.r)return T.way.act.run();if(Math.hypot(T.me.x-1180,T.me.y-412)>30){if(!T.me.path?.length||(window.jeda||0)<Date.now()){window.jeda=Date.now()+4000;T.walkTo(1180,420)}}else T.stop()", "f.has('ft-shell')", 45000);
  console.log(b.errors.slice(0, 3)); process.exit(0);
}
if (only === "buntut") {
  // Mengikuti dari jauh: jaga jarak, berhenti kalau ia menoleh.
  await load("cc", 2, "street"); await b.ev("__town.weather&&0;const T=__town;Object.assign(T.me,T.free(900,300))");
  await drive("buntut", "const T=__town;const p=[...T.stage,...T.people()].find(p=>p.id==='cahara');if(!p){if(!T.cut)T.walkTo(980+(Math.random()*60|0),300);return}(window.jejak||=[]).push([p.x|0,T.me.x|0]);const g=p.x-T.me.x;if(Math.abs(g)>150)T.walkTo(p.x-Math.sign(g)*125,T.me.y);else T.stop()", "f.has('cc-home')", 45000);
  console.log(JSON.stringify(await b.ev("return (window.jejak||[]).filter((_,i)=>i%4===0)")), b.errors.slice(0, 3)); process.exit(0);
}
await load("stall", 2, "bathroom");
await drive("kamera", `const T=__town;${near}if(!T.lens)T.aimLens(true);const p=T.scene.props.find(p=>/^shot-/.test(p.id)&&!T.gone(p));if(p)go(p)`, "['shot-'].every(k=>[...f].filter(x=>x.startsWith(k)).length>=4)");
await load("dungeon", 1, "dungeon");
await drive("sel", "const T=__town;if(document.querySelector('.dialogue'))return;const p=T.people().find(p=>p.id==='cahara');if(p){Object.assign(T.me,T.free(p.x,p.y+30));T.on.arrive('npc:cahara')}", "f.has('dun-met')");
await load("fran", 2, "ward");
await drive("botol", `const T=__town;${near}if(T.cut||T.held)return;const p=T.scene.props.find(p=>/ribbon|bell|key/.test(p.id)&&!T.gone(p));if(p)go(p);else T.scene.act?.(T,T.scene.state)`, "f.has('fran-ribbon')&&f.has('fran-bell')&&f.has('fran-key')");
console.log(b.errors.slice(0, 3)); process.exit(0);
