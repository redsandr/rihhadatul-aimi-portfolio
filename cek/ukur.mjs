// node cek/ukur.mjs : dari hasil rekaman, berapa lama tiap langkah dan apa yang dilakukan pemain.
// Waktu baca dihitung 3 kata per detik, karena pencatat menekan tombol lebih cepat dari orang.
import { readdirSync, readFileSync } from "node:fs";
const DIR = import.meta.dirname + "/hasil/", rows = new Map(), kind = {};
try { let id = ""; for (const l of readFileSync(DIR + "peta.txt", "utf8").split("\n")) { const h = l.match(/^(\w+) \| /); if (h) id = h[1]; const s = l.match(/^ {3}(\d+) \[(\w+)/); if (s) kind[`${id}.${s[1]}`] = s[2]; } } catch {}
for (const f of readdirSync(DIR).filter((f) => /^\d\d-.*txt$/.test(f)).sort()) { let n = 0; for (const l of readFileSync(DIR + f, "utf8").split("\n")) { if (l.startsWith("@@@")) n = 0; else if (/(?: >|:) /.test(l) && !/^\s|^###|^===|sambil lewat/.test(l)) n += l.split(/ > |: /).slice(1).join(" ").split(" ").length; if (l.includes("[ukuran]")) { const u = JSON.parse(l.split("[ukuran]")[1]); u.kata = n; rows.set(u.langkah, u); } } }
const per = new Map();
for (const u of rows.values()) { const q = u.langkah.split(".")[0]; const m = per.get(q) || { jalan: 0, baca: 0, jarak: 0, pilihan: 0, tempat: 0, film: 0, gagal: 0, macam: [] }; m.jalan += u.jarak / 96; m.baca += u.kata / 3; m.jarak += u.jarak; m.pilihan += u.pilihan; m.tempat += u.tempat; m.film += u.film; m.gagal += u.ok ? 0 : 1; m.macam.push((kind[u.langkah] || "?") + (u.ok ? "" : "*")); per.set(q, m); }
console.log("misi      jalan  baca  pilihan  pindah  film  langkah (* = permainan yang tidak bisa dimainkan pencatat)");
let a = 0, c = 0; for (const [q, m] of per) { a += m.jalan; c += m.baca; console.log(q.padEnd(9), `${Math.round(m.jalan)}d`.padStart(5), `${Math.round(m.baca)}d`.padStart(6), String(m.pilihan).padStart(6), String(m.tempat).padStart(8), String(m.film).padStart(6), " ", m.macam.join(" ")); }
console.log(`jumlah: berjalan ${Math.round(a / 60)} menit, membaca ${Math.round(c / 60)} menit`);
