// node cek/datang.mjs port fisher [guard ...] : tiap warga datang sendiri. Yang di kota: berjalan ke arahnya, memencet yang ditawarkan, memilih jawaban pertama.
// FOTO=n memotret tiap n putaran. LAGI=1 memainkan kebiasaannya sesudah kunjungan pertama. DIAM=1 tidak pernah mendekat.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 57000);
const [w, h] = (process.env.UKURAN || "960x540").split("x").map(Number);
const b = await open(+process.argv[2], { w, h }), U = "http://127.0.0.1:5190/game/";
const AT = { fisher: "street", barista: "warung", guard: "street", photographer: "street", driver: "crossroad", keeper: "street", stars: "street", rider: "street", courier: "home", nenek: "home", student: "home", archivist: "home" };
const ids = process.argv.slice(3); const again = process.env.LAGI, quiet = process.env.DIAM;
await b.go(U); await b.until("document.readyState==='complete'", 30000);
for (const id of ids) {
  await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('t6',0).state;const id='${id}';
    s.flags=[...new Set([...s.flags,'pro','has-map','pk','met-'+id,'name-'+id,'with-'+id,'has-'+id,'gift-'+id${again ? ",'came-'+id,'brave-'+id" : ""},'met-cook','met-nurse'])];
    s.vars={...s.vars,paw:{...s.vars?.paw,doors:60},gave:{[id]:10},benangAt:60,wt:0,lost:null};localStorage.setItem('audit-progress-v1',JSON.stringify(s))`);
  await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(200); await b.ev("document.querySelector('.btn-big:not(:disabled)').click()"); await b.until("__town.mode==='play'"); await nap(400);
  const home = AT[id] === "home", at = again && id === "stars" ? "hill" : AT[id];
  await b.ev(`const T=__town;T.endCut();T.endTrip();window.ucap=[];const S=T.speak.bind(T),M=T.think.bind(T);T.speak=(p,x,o)=>{ucap.push((p.id||'sebas')+': '+x);return S(p,x,o)};T.think=(x)=>{ucap.push('(sebas) '+x);return M(x)};
    if(T.sceneId==='${at}'||T.sceneId==='street')T.swap('hill');for(const k in T.skies)T.skies[k]={...T.skies[k],rain:0,snow:0,soak:0,kind:'clear',level:0,left:900,asked:false};T.swap('${at}');if(${home})T.expected='come-${id}';window.awal=T.time;window.cek=${home}?0:(T.come?.id||('TIDAK DATANG basah='+T.wetness))`);
  if (!home) console.log(`\n== ${id}: ${await b.ev("return cek")}`);
  let i = 0, idle = 0; const t0 = Date.now(); const log = [];
  while (Date.now() - t0 < 26000 && idle < 7) {
    const st = await b.ev(`const T=__town;
      if(T.held){const q=document.querySelector('.dialogue .dialogue-options:not(.is-waiting)')?.querySelectorAll('button');if(q?.length){const c=q[${+process.env.PILIH||0}]||q[0];c.click();return 'panel '+[...q].map(x=>x.textContent.trim()).join(' / ')}document.querySelector('.dialogue p')?.click();return 'panel'}
      if(!${!!quiet}){
        if(${home}&&!T.cut&&T.caller){const p=T.scene.props.find(q=>q.id==='open-come-${id}');p.act(T.scene.state,T)}
        else if(!T.cut&&T.way?.act){const a=T.way.act;if(Math.hypot(T.me.x-a.x,T.me.y-a.y)>a.r-8)Object.assign(T.me,T.free(a.x+6,a.y+4));else a.run()}
        else if(!T.cut&&T.way?.come&&T.sceneId===T.way.e.at){const p=T.stage.find(q=>q.mute);if(p&&Math.hypot(T.me.x-p.x,T.me.y-p.y)>70){Object.assign(T.me,T.free(p.x+34,p.y+14));T.snap()}}
      }
      for(let k=0;k<${home ? 18 : 24};k++)T.update(1/30);return (T.cut?'cut':T.way?.come?'way':T.caller?'caller':'-')`);
    if (st.startsWith("panel")) { if (st !== "panel") log.push(st.slice(6)); await nap(180); }
    if (process.env.FOTO && i % +process.env.FOTO === 0) await b.shot(`hasil/datang-${id}${again ? "-lagi" : ""}-${i}.png`);
    i++; idle = st === "-" && (!home || i > 14) ? idle + 1 : 0;
  }
  if (home) console.log(`\n== ${id}`);
  console.log(`  datang=${await b.ev(`return __town.flags.has('came-${id}')`)} brave=${await b.ev(`return __town.flags.has('brave-${id}')`)} adegan=${await b.ev("return __town.sceneId")} ${await b.ev("return Math.round(__town.time-awal)")} dtk`); console.log((await b.ev("return ucap")).map((x) => "  " + x).join("\n")); if (log.length) console.log("  panel:", [...new Set(log)].join(" | "));
}
console.log(b.errors.slice(0, 4)); process.exit(0);
