// node cek/ujiwarga.mjs port [lompat] : menekan semua tombol "Datang sendiri" dan "Surat di bawah pintu" di ruang uji, lalu mencetak apa yang terjadi.
// Angka kedua membagi daftar: 0/3 berarti sepertiga pertama.
import { open, nap } from "./chrome.mjs"; setTimeout(() => { console.log("TERLALU LAMA"); process.exit(1); }, 57000);
const [a, n] = (process.argv[3] || "0/1").split("/").map(Number);
const b = await open(+process.argv[2], { w: 1280, h: 720 }); await b.go("http://127.0.0.1:5190/game/?uji");
// Profil kosong diisi sekali oleh ruang uji, lalu halamannya dimuat ulang sendiri.
await nap(6500);
await b.until("window.__town&&__town.w&&document.querySelector('.uji-list')", 40000); await nap(800);
await b.ev("window.ucap=[];const T=__town,S=T.speak.bind(T),M=T.think.bind(T);T.speak=(p,x,o)=>{ucap.push((p.id||'sebas')+': '+x);return S(p,x,o)};T.think=(x)=>{ucap.push('(sebas) '+x);return M(x)};for(const k in T.skies)T.skies[k]={...T.skies[k],rain:0,snow:0,soak:0,kind:'clear',level:0,left:900,asked:false}");
const cari = (kata) => b.ev(`const i=document.querySelector('input[type=search]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,${JSON.stringify(kata)});i.dispatchEvent(new Event('input',{bubbles:true}))`);
const daftar = [];
for (const kata of ["Datang sendiri", "Surat di bawah"]) {
  await cari(kata); await nap(400);
  daftar.push(...(await b.ev("return [...document.querySelectorAll('.uji-list li')].map(l=>{const q=[...l.querySelectorAll('button')].filter(x=>!x.querySelector('b'));return [l.innerText.split('\\n')[0],q.map(x=>x.textContent)]})")).flatMap(([nama, pilih]) => (pilih.length ? pilih : [""]).map((p) => [nama, p])));
}
console.log(daftar.length, "tombol");
for (const [nama, pilih] of daftar.filter((_, i) => i % n === a)) {
  await cari(nama); await nap(350);
  await b.ev(`ucap.length=0;const T=__town;T.endCut?.();const l=[...document.querySelectorAll('.uji-list li')].find(x=>x.innerText.split('\\n')[0]===${JSON.stringify(nama)});if(l){const q=[...l.querySelectorAll('button')];(q.find(x=>x.textContent===${JSON.stringify(pilih)})||q[0]).click()}`);
  await nap(2700);
  for (let i = 0; i < 12; i++) await b.ev("if(!__town.held)for(let k=0;k<14;k++)__town.update(1/30)");
  console.log(`${nama} | ${pilih} -> ${await b.ev("const T=__town;return [T.sceneId,T.way?.come||T.caller?.who?.id||T.caller?.who?.key||'-',T.vars.mail||''].join(' ')")} :: ${(await b.ev("return ucap")).slice(0, 2).join(" / ")}`);
  await b.ev("document.querySelector('.dialogue button')?.click()");
}
console.log(b.errors.slice(0, 4)); process.exit(0);
