// node cek/samping.mjs [misi,misi,...] : memainkan semua misi sampingan dari awal sampai akhir, tiga sekaligus.
// Catatan tiap misi ada di hasil/smp-<misi>.txt, ringkasannya dicetak di sini.
import { spawn } from "node:child_process"; import { open } from "./chrome.mjs"; import { readFileSync } from "node:fs";
const b = await open(9790, { w: 400, h: 300 }); await b.go("http://127.0.0.1:5190/game/"); await b.until("document.readyState==='complete'", 60000);
const all = await b.ev("const m=await import('/src/game/uji/langkah.js');return m.all.map(q=>[q.id,q.steps.length])"); await b.close?.();
const only = process.argv[2]?.split(","), SIDE = "receipts cups umbrella stall warm inside night box grave name flat fran dungeon wk sk pt fm cc fr gr so pg xp fs sg gt lt st rd owl ph ft pl ch pk gf gs gl gm gu tk tn tp tz fp fg fd wa".split(" ");
const jobs = all.filter(([id]) => (only || SIDE).includes(id));
const run = (port, [id, n]) => new Promise((ok) => {
  const c = spawn("node", ["cek/main.mjs", port, `smp-${id}`, `${id}:0-${n - 1}`], { cwd: import.meta.dirname + "/..", env: { ...process.env, STEP: process.env.STEP || "18" } });
  let o = ""; c.stdout.on("data", (d) => (o += d)); c.stderr.on("data", (d) => (o += d)); const stop = setTimeout(() => c.kill(), 400000);
  c.on("exit", () => { clearTimeout(stop); const s = o.trim().split("\n"); const gagal = s.filter((l) => / false /.test(l)).map((l) => l.split(" ")[2]); console.log(id, `${n} langkah`, gagal.length ? `BELUM: ${gagal}` : "semua selesai", s.at(-1).slice(0, 300)); ok(); });
});
let port = 9810; // setiap Chrome dapat pintu sendiri, supaya yang lama sempat menutup
await Promise.all([1, 2, 3].map(async () => { while (jobs.length) await run(port++, jobs.shift()); }));
process.exit(0);
