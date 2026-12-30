// node cek/kabur.mjs port kubur|anjing|raja|duel [lengah] : mulai bertarung, lari ke tepi, pergi ke jalan, kembali, lalu selesaikan
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log(kind, "TERLALU LAMA"); process.exit(1); }, 56000);
const [port, kind, slip = "0"] = process.argv.slice(2); const [q, i, scene, done, x, y] = { kubur: ["grave", 1, "grave", "case-grave"], anjing: ["pk", 1, "forest", "pk-won", 640, 200], raja: ["r6", 2, "forest", "r6-won"], duel: ["r4", 4, "forest", "r4-down"] }[kind];
const b = await open(+port, { w: 960, h: 540 }), U = "http://127.0.0.1:5190/game/"; await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev(`const m=await import('/src/game/uji/langkah.js');localStorage.setItem('audit-progress-v1',JSON.stringify(m.stateAt('${q}',${i}).state))`); await b.go(U);
await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(250); await b.ev("document.querySelector('.btn-big:not(:disabled)').click()"); await b.until("__town.mode==='play'"); await nap(500);
await b.ev(`const m=await import('/src/game/uji/langkah.js');const T=__town;window.S=m.all.find(z=>z.id==='${q}').steps[${i}];window.P=()=>({flags:T.flags,done:T.done,receipts:new Set(),vars:T.vars});
 setInterval(()=>{for(let k=0;k<3;k++)T.update(1/30);document.querySelector('.dialogue-options:not(.is-waiting) button')?.click();document.querySelector('.dialogue p')?.click();document.querySelector('.film-skip')?.click()},45);
 window.cari=()=>{if(T.cut||T.held||T.pending||T.scene.state?.fight)return;if(T.sceneId!=='${scene}')return T.visit('${scene}');
  if('${kind}'==='kubur'){const p=T.scene.props.find(p=>/^track|slab/.test(p.id)&&!T.gone(p));if(p){Object.assign(T.me,T.free(p.x,p.y+12));T.use('prop:'+p.id)}return}
  let a=S.at;a=typeof a==='function'?a(P()):a;const g=a?.npc?T.people().find(p=>p.id===a.npc):a;if(g?.x){if(Math.hypot(T.me.x-g.x,T.me.y-g.y)>40)T.walkTo(g.x,g.y+14);else if(a.npc)T.on.arrive('npc:'+a.npc)}else T.walkTo(628,215)};setInterval(()=>window.berhenti||cari(),700)`);
const fight = "__town.scene.state?.fight&&!__town.cut&&!__town.scene.state.fight.over";
try { await b.until(fight, 20000); } catch { console.log('tidak mulai', await b.ev("const T=__town;return [T.sceneId,T.me.x|0,T.me.y|0,!!T.cut,!!T.held,!!T.pending,T.mode,document.querySelector('[role=dialog],.dialogue')?.innerText.slice(0,80),T.scene.state?.phase,!!T.scene.state?.fight,T.scene.state?.at]"), b.errors.slice(0,3)); await b.shot('hasil/kabur-'+kind+'.png'); process.exit(1); } console.log(kind, "mulai:", await b.ev("const f=__town.scene.state.fight;return [f.kind,f.hp,f.full,f.foes.length]"));
await b.ev("window.berhenti=1;const T=__town;T.keys.add('KeyA');T.keys.add('KeyS')"); await nap(2600); await b.ev("__town.keys.clear()");
console.log(" lari ke tepi:", await b.ev("const T=__town,f=T.scene.state?.fight;return [T.sceneId,T.me.x|0,T.me.y|0,'nyawa '+f?.hp,'cut '+!!T.cut]"));
const map = await b.ev("const x=[...document.querySelectorAll('.hud .chip')].find(e=>e.textContent==='Map');x?.click();return x&&!x.disabled"); await nap(400); console.log(" peta terbuka:", map, await b.ev("return document.querySelector('[role=dialog]')?.innerText.slice(0,60).replace(/\\n/g,' / ')")); await b.ev("[...document.querySelectorAll('[role=dialog] button')].find(e=>e.textContent==='Close')?.click()");
await b.ev("__town.visit('street')"); await nap(1800); await b.shot(`hasil/kabur-${kind}.png`);
console.log(" di jalan:", await b.ev("const T=__town;return [T.sceneId,'hati '+!!document.querySelector('.hud .hearts, .hud [class*=heart]'),'tahan '+!!T.held,'jalan '+(T.pace?.()??''),T.me.sword?'pedang':'']"));
await b.ev(`const p=await import('/src/game/uji/petarung.js');window.A=p.petarung(__town,{slip:${slip}});window.berhenti=0`);
let ok = false; try { await b.until(`__town.flags.has('${done}')`, 24000); ok = true; } catch {}
console.log(" kembali lalu", ok ? "SELESAI" : "BELUM", JSON.stringify(await b.ev("const f=__town.scene.state?.fight;return [A.log,__town.sceneId,f&&[f.kind,f.hp,f.foes.length]]")), b.errors.slice(0, 2)); process.exit(0);
