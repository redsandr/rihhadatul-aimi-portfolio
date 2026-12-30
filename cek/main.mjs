// node cek/main.mjs port nama misi:dari-sampai[,...] : memainkan satu bagian cerita dan mencatat semuanya
// kata keempat (boleh kosong): tanda yang dianggap sudah terjadi, dipisah koma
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
   const t=sudah||isi||tanya;if(t){add('  panel:',t.textContent);t.click()}return Boolean(t)};
  window.xx=setInterval(()=>{for(let i=0;i<3;i++)T.update(1/30);const d=Math.hypot(T.me.x-M.x,T.me.y-M.y);if(T.sceneId!==M.sc){M.tempat++;M.sc=T.sceneId}else if(d<40)M.jarak+=d;M.x=T.me.x;M.y=T.me.y;const g=document.querySelector('[data-game],.game-panel,.film-tap,.film-hold')?.className;if(g)M.main=g},33);
  window.cl=setInterval(()=>{const q=document.querySelector('.dialogue .dialogue-options:not(.is-waiting)')?.querySelectorAll('button');if(q?.length){if(q.length>1)add('  pilihan:',[...q].map(x=>x.textContent.trim()).join(' | '));q[0].click();return}
   document.querySelector('.dialogue p')?.click();
   const b=T.bench?.b;if(b&&b.over===undefined){b.sejak??=T.time;const hasil=T.bench.b.auto;if(hasil&&T.time-b.sejak>5){add('  [adegan tangan]',b.say);b.over=hasil}return}
   const kotak=[...document.querySelectorAll('[role=dialog]')].at(-1);if(kotak&&panel(kotak,add))return;
   if(T.asked){add('  tombol:',T.asked.label);T.press();return}
   if(${!!process.env.LEWATI}){const x=[...document.querySelectorAll('.film button')].find(e=>/^(Skip|Keep)/.test(e.textContent));if(x){x.click();return}}const pick=document.querySelector('.film-pick');if(pick){pick.click();return}const hold=document.querySelector('.film-hold');if(hold){if(/Lift your finger/.test(hold.textContent)){window.dispatchEvent(new PointerEvent('pointerup'));return}hold.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return}
   },190)`);
};
// Yang bertarung dan menangkis dikerjakan pemain otomatis dari ruang uji.
const juara = () => b.ev("const p=await import('/src/game/uji/petarung.js');window.A||=p.petarung(__town)");
const FOTO = +process.env.FOTO || 0; let nth = 0, last = 0, saved = 0;
const photo = async () => { if (FOTO && Date.now() - last > FOTO && nth < 99) { last = Date.now(); await b.shot(`hasil/foto-${name}-${String(nth++).padStart(2, "0")}.png`); } };
const pull = async () => { const l = await b.ev("const l=window.log||[];window.log=[l.at(-1)].filter(Boolean);return l"); for (const x of l) if (out.at(-1) !== x) out.push(x); };
for (const part of list.split(",")) {
  const [q, r = "0"] = part.split(":"); let [from, to] = r.split("-").map(Number); to ??= from; await load(q, from); await juara();
  for (let i = from; i <= to; i++) {
    const info = await b.ev(`const m=await import('/src/game/uji/langkah.js');const q=m.all.find(x=>x.id==='${q}'),s=q.steps[${i}];window.QS=[q,s];window.P=()=>{const T=__town;return {flags:T.flags,done:T.done,receipts:T.receipts||new Set(),vars:T.vars}};const v=(f)=>typeof f==='function'?f(P()):f;return [v(q.title),v(q.brief),v(s.text)]`);
    out.push("", `@@@ ${q}.${i} | ${info[0]} | ${info[2]}`); if (i === from) out.push(`    (brief) ${info[1]}`);
    await b.ev('mulai()'); if (process.env.AWAL && i === from) await b.ev(process.env.AWAL); const t0 = Date.now(); let used = 0, ok = false, size = '', moved = Date.now();
    while (Date.now() - t0 < 200000 && Date.now() - moved < STEP) {
      await photo(); const z = await b.ev("return String(window.log?.length)+(document.querySelector('.film p,.dialogue p')?.textContent||'')"); if (z !== size) { size = z; moved = Date.now(); }
      ok = await b.ev(`const T=__town;let y=false;try{y=!!QS[1].done(P())}catch{}return y&&!T.cut&&!T.held&&!document.querySelector('.film,.dialogue')`); if (ok) break;
      if (Date.now() - used > 1500) { used = Date.now();
        await b.ev(`const T=__town;if(T.cut||T.held||T.pending||document.querySelector('.film,.dialogue,[role=dialog]'))return;const ch=T.feast&&T.scene.props.find(p=>p.id==='his-chair');if(ch){if(!T.gone(ch))T.use('prop:his-chair');return}let a=QS[1].at;a=typeof a==='function'?a(P()):a;
        // Dua langkah tidak menunjuk ke mana-mana: kotak pos, dan pagi di jalan.
        if(window.DIAM)return;if(a?.say&&QS[0].id==='main'){const m=await import('/src/game/town/friday.js');T.direct(m.post);return}
        if(a?.say&&T.vars.fri===4){const s=['guts','fran','cahara','tenma','andrew','sebastian'].find(x=>!T.flags.has('bye-'+x));if(s)a={npc:s,scene:s==='sebastian'?'warung':'street'}}const g=[a?.npc&&'npc:'+a.npc,a?.prop&&'prop:'+a.prop].filter(Boolean)[0];
        if(a?.scene&&a.scene!==T.sceneId){T.visit(a.scene);return}
        const pp=g?.startsWith('npc:')?T.people().find(p=>p.id===a.npc):null;const at=pp||(a?.x?a:null);window.tries=(window.tries||0)+1;
        if(at&&Math.hypot(T.me.x-at.x,T.me.y-at.y)>60){if(window.tries%5===4)Object.assign(T.me,T.free(at.x+30,at.y+26));else T.walkTo(at.x+(pp?34:0),at.y+(pp?14:10));return}
        if(g)return g.startsWith('npc:')?T.on.arrive(g):T.use(g);
        const pr=T.scene.props.filter(p=>!T.gone(p)&&!p.quiet&&(!a?.x||Math.hypot(p.x-a.x,p.y-a.y)<70)).sort((p,q)=>(q.first?1:0)-(p.first?1:0)||(q.mark?1:0)-(p.mark?1:0))[0];if(pr)T.use('prop:'+pr.id);else{const k=T.scene.props.filter(p=>p.seat&&!T.gone(p)&&Math.hypot(p.x-T.me.x,p.y-T.me.y)<80)[0];if(k)T.use('prop:'+k.id);else if(at)T.walkTo(at.x,at.y)}`);
      }
      if (Date.now() - saved > 4000) { saved = Date.now(); await pull(); save(); }
      await nap(120);
    }
    await nap(700); await pull(); const u = await b.ev("return {detik:Math.round(__town.time-M.jam),jarak:Math.round(M.jarak),kata:M.kata,pilihan:M.pilihan,tempat:M.tempat,film:M.film,main:M.main}"); out.push(`    [ukuran] ${JSON.stringify({ langkah: `${q}.${i}`, ok, ...u })}`); out.push(ok ? "    [langkah selesai]" : "    [TIDAK SELESAI oleh pencatat, dilanjutkan dari simpanan berikutnya]"); save();
    console.log(name, q, i, ok, ((Date.now() - t0) / 1000) | 0);
    if (!ok && i < to) await load(q, i + 1), await juara();
  }
  await nap(2500); await pull();
}
console.log(name, "galat", b.errors.slice(0, 4)); process.exit(0);
