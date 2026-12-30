// node cek/main.mjs port nama misi:dari-sampai[,...] : memainkan satu bagian cerita dan mencatat semuanya
// kata keempat (boleh kosong): tanda yang dianggap sudah terjadi, dipisah koma
// TERUS=1 di depannya: satu simpanan dibawa terus dari misi ke misi, tanpa dimuat ulang (tulis misi:* untuk semua langkahnya)
// FOTO=1500 di depannya: memotret layar tiap sekian milidetik ke hasil/foto-nama-00.png
import { open, nap } from "./chrome.mjs"; import { writeFileSync } from "node:fs";
const [port, name, list, kasih = ""] = process.argv.slice(2); const STEP = +(process.env.STEP || 40) * 1000; const out = [];
const save = () => writeFileSync(`${import.meta.dirname}/hasil/${name}.txt`, out.join("\n")); process.on("exit", save);
const [LW, LH] = (process.env.UKURAN || "1152x648").split("x").map(Number); const b = await open(+port, { w: LW, h: LH }); const U = "http://127.0.0.1:5190/game/"; await b.go(U); await b.until("document.readyState==='complete'", 60000);
const load = async (q, i) => {
  await b.ev(`const m=await import('/src/game/uji/langkah.js');const s=m.stateAt('${q}',${i});s.state.flags.push(...'${kasih}'.split(',').filter(Boolean));localStorage.setItem('audit-progress-v1',JSON.stringify(s.state))`);
  await b.go(U); await b.until("window.__town&&__town.w&&document.querySelector('.btn-big:not(:disabled)')", 60000); await nap(250);
  await b.ev("document.querySelector('.btn-big:not(:disabled)')?.click()"); await b.until("__town.mode==='play'"); await nap(400);
  await b.ev(`const T=__town;window.log=[];window.M={};window.mulai=()=>{window.M={jam:T.time,jarak:0,kata:0,pilihan:0,tempat:0,film:0,main:'',x:T.me.x,y:T.me.y,sc:T.sceneId}};mulai();const hitung=(k,s)=>{if(/ >$|:$/.test(k)&&!/pilihan/.test(k))M.kata+=s.split(' ').length;if(/pilihan/.test(k))M.pilihan++;if(k==='=== FILM')M.film++};const add=(k,s)=>{s=String(s).replace(/\\s+/g,' ').trim();const l=k+' '+s;if(s&&log.at(-1)!==l&&!log.slice(-6).includes(l)){log.push(l);hitung(k,s)}};window.add=add;
  const fl=T.on.flag;T.on.flag=(f)=>{if(!f.startsWith('~'))add('   +',f);return fl(f)};
  const sp=T.speak;T.speak=function(p,x,m){add((p?.id||'?')+(T.cut?'':' (sambil lewat)')+':',x);return sp.apply(this,arguments)};
  const th=T.think;T.think=function(x){add('SEBAS (pikir):',x);return th.apply(this,arguments)};
  const sh=T.shows;T.shows=function(id){add('=== FILM',id);return sh.apply(this,arguments)};
  const seen=new Set();let sc='';
  window.poll=setInterval(()=>{if(T.sceneId!==sc){sc=T.sceneId;add('### TEMPAT',sc)}
   for(const p of T.people())if(!seen.has(p.id)&&T.onScreen(p)&&!p.frames){seen.add(p.id);add('  [terlihat]',p.id+' di '+sc)}
   const d=document.querySelector('.dialogue');if(d){const who=d.querySelector('strong')?.textContent,p=d.querySelector('p .sr-only')?.textContent;if(p)add(who+' >',p)}
   const f=document.querySelector('.film p');if(f){const w=f.querySelector('b')?.textContent||'';add('FILM '+(w||'(narasi)')+' >',f.textContent.slice(w.length))}
   const h=document.querySelector('[role=dialog] h2,.panel h2')?.textContent;if(h)add('  [layar]',h);
   const c=document.querySelector('.tracker')?.innerText;if(c&&c!==window.kartu){window.kartu=c;add('  [kartu misi]',c)}},50);
  // Panel yang jawabannya bisa dipilih: tarian, sketsa, dan isi botol.
  window.panel=(k,add)=>{const cari=(w)=>[...k.querySelectorAll('button:not(:disabled)')].find(e=>w.test(e.textContent));
   const arah={Left:'ArrowLeft',Right:'ArrowRight',Forward:'ArrowUp',Back:'ArrowDown'}[k.querySelector('.next-step b')?.textContent];
   if(arah){for(const e of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(e,{code:arah,key:arah,bubbles:true}));return true}
   const sudah=cari(/Take her hand|Stay a moment|It could be anybody|Wash the spoons|Give her the spoon/);
   const isi=[...k.querySelectorAll('.choice')].find(e=>/Burnt sugar|Tamarind|Candlenut/.test(e.textContent)&&!e.matches('.is-on'));
   const tanya=/A man in a hood/.test(k.textContent)&&k.querySelector('.choice');
   const t=sudah||isi||tanya;if(t){add('  panel:',t.textContent);t.click();return true}
   const masuk=T.vars.fri===7&&/console, saved/.test(k.textContent)&&cari(/^Go in/);if(masuk){add('  panel:','Go in');masuk.click();return true}
   // Panel klaim: buka buktinya, baca, tutup.
   const kaki=k.querySelector('.panel-task')&&k.querySelector('.panel-foot button');if(kaki&&(k.sejak??=Date.now())<Date.now()-900){add('  panel:',kaki.textContent.trim());kaki.click();return true}
   // Permainan yang tidak dikenal dilewati, tapi dicatat: tiap permainan punya ujinya sendiri.
   if((k.sejak??=Date.now())>Date.now()-1500)return false;const kunci=Object.keys(k).find(x=>x.startsWith('__reactFiber'));const cari2=(f)=>{if(!f)return;const p=f.memoizedProps;if(p&&typeof p.onSolve==='function'&&!f.uji)return p;return cari2(f.child)||cari2(f.sibling)};const s=cari2(k[kunci]?.child);
   if(s&&!k.lewat){k.lewat=1;add('  [permainan dilewati]',k.querySelector('h2')?.textContent);s.onSolve(9);setTimeout(()=>{(s.onEnter||s.onClose||(()=>{}))();[...document.querySelectorAll('[role=dialog] button')].find(e=>/^Close/.test(e.textContent))?.click()},500);return true}
   // Yang hanya untuk dibaca ditutup sesudah dibaca.
   if(!s&&k.sejak<Date.now()-5000){const x=cari(/^Close/);if(x){add('  (ditutup)',k.querySelector('h2')?.textContent);x.click();return true}}return false};
  window.xx=setInterval(()=>{for(let i=0;i<3;i++)T.update(1/30);const d=Math.hypot(T.me.x-M.x,T.me.y-M.y);if(T.sceneId!==M.sc){M.tempat++;M.sc=T.sceneId}else if(d<40)M.jarak+=d;M.x=T.me.x;M.y=T.me.y;const g=document.querySelector('[data-game],.game-panel,.film-tap,.film-hold')?.className;if(g)M.main=g},33);
  window.cl=setInterval(()=>{const q=document.querySelector('.dialogue .dialogue-options:not(.is-waiting)')?.querySelectorAll('button');if(q?.length){if(q.length>1)add('  pilihan:',[...q].map(x=>x.textContent.trim()).join(' | '));q[0].click();return}
   document.querySelector('.dialogue p')?.click();
   const b=T.bench?.b;if(b&&b.over===undefined){b.sejak??=T.time;let hasil=T.bench.b.auto;
    // Tiga hari pertama tidak punya jawaban otomatis: pilih tombolnya dulu, lalu ambil hasil terbaik dari adegannya sendiri.
    if(!hasil){const o=b.options?.();if(o?.length&&T.time-(b.pilih||b.sejak)>3){b.pilih=T.time;add('  pilihan tangan:',o.map(x=>x[1]).join(' | '));[...document.querySelectorAll('.bench .prompt:not(.is-leave)')][0]?.click();return}
     if(T.time-b.sejak>25){const c=Object.values(b).filter(f=>typeof f==='function').map(String).join(' ');hasil=[...c.matchAll(/over\\s*=\\s*"(\\w+)"/g)].map(m=>m[1]).filter(x=>!/^(left|wait|later|pull|rest)$/.test(x)).at(-1)||'done'}}
    if(hasil&&T.time-b.sejak>5){add('  [adegan tangan]',(b.say||'')+' -> '+hasil);b.over=hasil}return}
   const kotak=[...document.querySelectorAll('[role=dialog]')].at(-1);if(kotak&&panel(kotak,add))return;
   const di=T.way?.act||T.night?.act||(T.tripAct&&T.trip.act);if(di&&(di.r===Infinity||Math.hypot(di.x-T.me.x,di.y-T.me.y)<di.r)){add("  tombol:",di.verb);di.run?.();}
   if(T.asked){add('  tombol:',T.asked.label);T.press();return}
   if(${!!process.env.LEWATI}){const x=[...document.querySelectorAll('.film button')].find(e=>/^(Skip|Keep)/.test(e.textContent));if(x){x.click();return}}const pick=document.querySelector('.film-pick');if(pick){pick.click();return}const hold=document.querySelector('.film-hold');if(hold){if(/Lift your finger/.test(hold.textContent)){window.dispatchEvent(new PointerEvent('pointerup'));return}hold.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return}
   },190)`);
};
// Yang bertarung dan menangkis dikerjakan pemain otomatis dari ruang uji.
const juara = () => b.ev("const p=await import('/src/game/uji/petarung.js');window.A||=p.petarung(__town)");
const FOTO = +process.env.FOTO || 0; let nth = 0, last = 0, saved = 0;
const photo = async () => { if (FOTO && Date.now() - last > FOTO && nth < 99) { last = Date.now(); await b.shot(`hasil/foto-${name}-${String(nth++).padStart(2, "0")}.png`); } };
const pull = async () => { const l = await b.ev("const l=window.log||[];window.log=[l.at(-1)].filter(Boolean);return l"); for (const x of l) if (out.at(-1) !== x) out.push(x); };
const TERUS = !!process.env.TERUS; let jalan = false;
for (const part of list.split(",")) {
  const [q, r = "0"] = part.split(":"); let [from, to] = r === "*" ? [0, (await b.ev(`const m=await import('/src/game/uji/langkah.js');return m.all.find(x=>x.id==='${q}').steps.length`)) - 1] : r.split("-").map(Number); to ??= from; if (!TERUS || !jalan) await load(q, from), await juara(); jalan = true;
  for (let i = from; i <= to; i++) {
    const info = await b.ev(`const m=await import('/src/game/uji/langkah.js');const q=m.all.find(x=>x.id==='${q}'),s=q.steps[${i}];window.QS=[q,s];window.P=()=>{const T=__town;return {flags:T.flags,done:T.done,receipts:T.receipts||new Set(),vars:T.vars}};const v=(f)=>typeof f==='function'?f(P()):f;return [v(q.title),v(q.brief),v(s.text)]`);
    out.push("", `@@@ ${q}.${i} | ${info[0]} | ${info[2]}`); if (i === from) out.push(`    (brief) ${info[1]}`);
    await b.ev('mulai()'); if (process.env.AWAL && i === from) await b.ev(process.env.AWAL); const t0 = Date.now(); let used = 0, ok = false, size = '', moved = Date.now();
    while (Date.now() - t0 < 400000 && Date.now() - moved < STEP) {
      await photo(); const z = await b.ev("return String(window.log?.length)+(document.querySelector('.film p,.dialogue p')?.textContent||'')"); if (z !== size) { size = z; moved = Date.now(); }
      ok = await b.ev(`const T=__town;let y=false;try{y=!!QS[1].done(P())}catch{}return y&&!T.cut&&!T.held&&!document.querySelector('.film,.dialogue')`); if (ok) break;
      if (Date.now() - used > 1500) { used = Date.now();
        await b.ev(`const T=__town;if(T.cut||T.held||T.pending||document.querySelector('.film,.dialogue,[role=dialog]'))return;const ch=T.feast&&T.scene.props.find(p=>p.id==='his-chair');if(ch){if(!T.gone(ch))T.use('prop:his-chair');return}
        // Satu malam sudah selesai, atau langkahnya memang tidur: pulang dan berbaring.
        const {tonight}=await import('/src/game/malam.js');const kode=QS[0].id+'.'+${i};if(tonight(T.flags)==='eve'&&!(T.vars.fri>0)||['kn.1','fri.5','fri.8'].includes(kode)){if(T.night)return;if(T.sceneId!=='home'){T.visit('home');return}
         if(kode==='fri.5'&&!T.flags.has('sv-tv')){Object.assign(T.me,T.free(172,310));T.use('prop:saved');return}if(kode==='fri.5'&&T.vars.fri===5&&!T.flags.has('sv-books')){Object.assign(T.me,T.free(44,130));T.use('prop:books');return}
         const ev=T.scene.props.find(p=>p.id==='eve'&&!T.gone(p));if(ev){if(Math.hypot(T.me.x-ev.x,T.me.y-ev.y)>30)Object.assign(T.me,T.free(ev.x,ev.y+10));T.use('prop:eve');return}if(T.vars.fri!==7&&kode!=='fri.5')return;if(T.me.sit?.edge)T.use(T.vars.fri===6?'prop:sleep':'prop:lie');else if(!T.me.sit?.bed){const p=T.scene.props.find(p=>/bed/.test(p.id)&&!T.gone(p));if(p){Object.assign(T.me,T.free(p.x,p.y+10));T.use('prop:'+p.id)}}return}
        if(kode==='fri.6'&&T.sceneId==='mill'){if(!T.me.sit){Object.assign(T.me,T.free(480,290));T.use('prop:hertable')}return}
        if(kode==='t3.1'){const m=await import('/src/game/town/worlds.js');const h=T.scene.props.find(p=>p.id.startsWith('herb-')&&!T.gone(p)&&m.GOOD_HERBS.includes('t3-'+p.id.slice(5)));if(T.sceneId!=='mill')T.visit('mill');else if(h){Object.assign(T.me,T.free(h.x,h.y+8));T.use('prop:'+h.id)}return}
        if(QS[1].at?.bike){if(T.sceneId!=='street'){T.visit('street');return}if(!T.bike.on){Object.assign(T.me,T.free(T.bike.x-20,T.bike.y+12));T.use('bike')}else T.walkTo(Math.max(QS[1].at.to[0],1430),QS[1].at.to[1]);return}let a=QS[1].at;a=typeof a==='function'?a(P(),T.sceneId):a;
        // Dua langkah tidak menunjuk ke mana-mana: kotak pos, dan pagi di jalan.
        if(window.DIAM)return;if(a?.say&&QS[0].id==='main'){const m=await import('/src/game/town/friday.js');T.direct(m.post);return}
        if(a?.say&&T.vars.fri===4){const s=['guts','fran','cahara','tenma','andrew','sebastian'].find(x=>!T.flags.has('bye-'+x));if(s)a={npc:s,scene:s==='sebastian'?'warung':'street'}}const g=[a?.npc&&'npc:'+a.npc,a?.prop&&'prop:'+a.prop].filter(Boolean)[0];
        if(a?.scene&&a.scene!==T.sceneId){T.visit(a.scene);return}
        const pp=g?.startsWith('npc:')?T.people().find(p=>p.id===a.npc):null;const at=pp||(a?.x?a:null);window.tries=(window.tries||0)+1;
        if(a?.stop){const s=(await import('/src/game/town/scenes.js')).STOPS[a.stop];if(s.scene!==T.sceneId)T.visit(s.scene);else if(Math.hypot(T.me.x-s.spot[0],T.me.y-s.spot[1])>30&&window.tries++%5!==4)T.walkTo(...s.spot);else T.on.arrive(a.stop);return}if(a?.open){T.on.arrive(a.open);return}if(at&&Math.hypot(T.me.x-at.x,T.me.y-at.y)>60){if(window.tries%5===4)Object.assign(T.me,T.free(at.x+30,at.y+26));else T.walkTo(at.x+(pp?34:0),at.y+(pp?14:10));return}
        if(g)return g.startsWith('npc:')?T.on.arrive(g):T.use(g);
        const pr=T.scene.props.filter(p=>!T.gone(p)&&(!p.quiet||a?.x&&Math.hypot(p.x-a.x,p.y-a.y)<14)&&(!a?.x||Math.hypot(p.x-a.x,p.y-a.y)<70||T.scene.state?.carry&&/^stone$/.test(p.id)||kode==='t2.1'&&p.id==='stone')).sort((p,q)=>(q.first?1:0)-(p.first?1:0)||(q.mark?1:0)-(p.mark?1:0)).filter((_,i,l)=>i===Math.floor(window.tries/2)%l.length)[0];if(pr){if(a?.hint||window.tries>6)Object.assign(T.me,T.free(pr.x,pr.y+12));T.use('prop:'+pr.id)}else{const k=T.scene.props.filter(p=>p.seat&&!T.gone(p)&&Math.hypot(p.x-T.me.x,p.y-T.me.y)<80)[0];if(k)T.use('prop:'+k.id);else if(at)T.walkTo(at.x,at.y)}`);
      }
      if (Date.now() - saved > 4000) { saved = Date.now(); await pull(); save(); }
      await nap(120);
    }
    await nap(700); await pull(); const u = await b.ev("return {detik:Math.round(__town.time-M.jam),jarak:Math.round(M.jarak),kata:M.kata,pilihan:M.pilihan,tempat:M.tempat,film:M.film,main:M.main}"); out.push(`    [ukuran] ${JSON.stringify({ langkah: `${q}.${i}`, ok, ...u })}`); out.push(ok ? "    [langkah selesai]" : "    [TIDAK SELESAI oleh pencatat, dilanjutkan dari simpanan berikutnya]"); save();
    console.log(name, q, i, ok, ((Date.now() - t0) / 1000) | 0);
    if (!ok && TERUS) { const p = await b.ev("const T=__town,a=QS[1].at;return [T.sceneId,T.me.x|0,T.me.y|0,!!T.cut,!!T.held,T.mode,document.querySelector('.film,.dialogue,[role=dialog]')?.innerText?.slice(0,90),JSON.stringify(typeof a==='function'?a(P(),T.sceneId):a),[...T.flags].slice(-8)]"); console.log("PUTUS", q, i, JSON.stringify(p)); await b.shot(`hasil/putus-${name}-${q}-${i}.png`); }
    if (!ok && i < to) await load(q, i + 1), await juara(); else if (!ok) jalan = false;
  }
  await nap(2500); await pull();
}
console.log(name, "galat", b.errors.slice(0, 4)); process.exit(0);
