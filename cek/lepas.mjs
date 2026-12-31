// node cek/lepas.mjs port [lebar tinggi] : buku catatan, peta, surat di bawah pintu, buku harian Wening, joran sendiri, piring lewat Fikri, dan jahitan Nenek.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 57000);
const [, , port, w = 960, h = 540, hanya = ""] = process.argv; const b = await open(+port, { w: +w, h: +h }), U = "http://127.0.0.1:5190/game/";
await b.go(U); await b.until("document.readyState==='complete'", 30000);
await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('t6',0).state;const w=['cook','fisher','barista','guard','photographer','driver','keeper','stars','rider','courier','nenek','student','archivist','nurse'];
  s.vars={...s.vars,benangAt:9999,wt:0,torn:1,mended:0,paw:{...s.vars.paw,doors:60},benang:{tab:{n:3,at:20,saw:[0,1,2]},bench:{n:3,at:30,saw:[0,2]},thumb:{n:2,at:30,saw:[0,1]},tile:{n:2,at:20,saw:[]}}};
  s.flags=[...new Set([...s.flags,'pro','pk','zul-plate',...w.flatMap(i=>['met-'+i,'name-'+i,'came-'+i,'brave-'+i,'with-'+i,'has-'+i,'gift-'+i])])].filter(f=>!['zul-back','nek-mend'].includes(f));localStorage.setItem('audit-progress-v1',JSON.stringify(s))`);
await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 30000); await nap(200); await b.ev("document.querySelector('.btn-big:not(:disabled)').click()"); await b.until("__town.mode==='play'"); await nap(400);
await b.ev("const T=__town;T.endCut();T.endTrip();window.ucap=[];const S=T.speak.bind(T),M=T.think.bind(T);T.speak=(p,x,o)=>{ucap.push((p.id||'sebas')+': '+x);return S(p,x,o)};T.think=(x)=>{ucap.push('(sebas) '+x);return M(x)};window.cerah=()=>{for(const k in T.skies)T.skies[k]={...T.skies[k],rain:0,snow:0,soak:0,kind:'clear',level:0,left:900,asked:false}};cerah()");
const tekan = (kata) => b.ev(`const q=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.textContent.includes(${JSON.stringify(kata)}));q?.click();return !!q`);
const maju = (n) => b.ev(`for(let k=0;k<${n};k++)__town.update(1/30)`);
if (hanya !== "main") {
  await nap(1500);
  if (!(await tekan("Notebook"))) { await tekan("Menu"); await nap(300); console.log("buku", await tekan("Notebook")); } await nap(700);
  for (const nama of ["Nenek", "Hamdan"]) {
    console.log(nama, await tekan(nama)); await nap(500);
    await b.ev("const h=[...document.querySelectorAll('.page-head')].find(x=>x.textContent.includes('others'));h?.scrollIntoView({block:'start'})"); await nap(200);
    await b.shot(`hasil/buku-${nama}-${w}.png`);
    await b.ev("const q=[...document.querySelectorAll('button')].find(x=>/back|everybody|all/i.test(x.textContent)&&x.closest('[role=dialog],.panel,.sheet'));q?.click()"); await nap(300);
  }
  await b.ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))"); await nap(500);
  if (!(await tekan("Map"))) { await tekan("Menu"); await nap(300); console.log("peta", await tekan("Map")); } await nap(800); await b.shot(`hasil/buku-peta-${w}.png`);
}
if (hanya !== "buku") {
  const benda = async (at, id, set = "") => {
    await b.ev(`const T=__town;cerah();ucap.length=0;T.release?.();if(T.sceneId==='${at}')T.swap('hill');T.swap('${at}');${set}`); await maju(20);
    const r = await b.ev(`const T=__town;const p=T.scene.props.find(q=>q.id==='${id}');if(!p)return 'tak ada';if(p.gone?.(T.scene.state,T))return 'tersembunyi';Object.assign(T.me,T.free(p.mark?.[0]??p.x,p.mark?.[1]??p.y));T.snap();const v=T.verb(p);return [v,p.act(T.scene.state,T)]`);
    await nap(200); await maju(45); await b.shot(`hasil/lepas-${id}-${w}.png`); await maju(300);
    console.log(id, JSON.stringify(r), JSON.stringify(await b.ev("return [ucap,__town.vars.mail,__town.vars.letters,!!__town.trip,!!__town.cut]")));
  };
  await benda("home", "mail", "T.set('mail','cook')"); await benda("home", "mail", "T.set('mail','ask')");
  await benda("archive", "daybook");
  await b.ev("document.querySelector('.panel-close')?.click()");
  await nap(200);
  await benda("street", "own-photo"); await benda("street", "own-rod");
  await b.ev("const T=__town;T.endTrip();T.endCut()");
  for (const id of ["nenek", "courier"]) {
    await b.ev("const T=__town;T.endTrip();cerah();ucap.length=0;T.swap('home');T.swap('street')"); await maju(10);
    let r = "";
    for (let i = 0; i < 26 && !r; i++) { await b.ev(`const T=__town,p=T.people().find(q=>q.id==='${id}');if(T.held){(document.querySelector('.dialogue .dialogue-options:not(.is-waiting) button')||document.querySelector('.dialogue p'))?.click()}else if(!T.cut&&p&&Math.hypot(T.me.x-p.x,T.me.y-p.y)>60){Object.assign(T.me,T.free(p.x+40,p.y+16));T.snap()}for(let k=0;k<24;k++)T.update(1/30)`); await nap(60); r = await b.ev(`const T=__town;return T.pending?.id||T.hailedBy||(T.flags.has('${id === "nenek" ? "nek-mend" : "zul-back"}')?'selesai':'')`); }
    await b.shot(`hasil/lepas-${id}-${w}.png`);
    if (r !== "selesai") { await b.ev(`const T=__town,p=T.people().find(q=>q.id==='${id}');T.together?0:0;T.on.arrive('npc:${id}')`); for (let i = 0; i < 14; i++) { await b.ev("(document.querySelector('.dialogue .dialogue-options:not(.is-waiting) button')||document.querySelector('.dialogue p'))?.click();for(let k=0;k<30;k++)__town.update(1/30)"); await nap(90); if (i === 3) await b.shot(`hasil/lepas-${id}b-${w}.png`); } }
    console.log(id, r, JSON.stringify(await b.ev("const T=__town;return [ucap,T.flags.has('nek-mend'),T.vars.mended,T.vars.torn,T.flags.has('zul-back'),T.flags.has('fik-back')]")));
  }
}
console.log(b.errors.slice(0, 4)); process.exit(0);
