// node cek/rekam.mjs [nama bagian ...] : memainkan jalur utama, tiga bagian sekaligus
import { spawn } from "node:child_process"; import { mkdirSync } from "node:fs";
const BAGIAN = {
  "01-prolog": "pro:0-5",
  "02-buku": "t1:0-3,buku:0-2",
  "03-ciri": "ciri:0-2",
  "04-antre": "r1:0-7",
  "05-peta": "r2:0-5",
  "06-kopi": "w1:0-4,seb:0-2",
  "07-ramai": "sp2:0-2,tins:0-2,t2:0-2",
  "08-jalan": "r3:0-7",
  "09-hutan": "r4:0-5",
  "10-kemah": "r5:0-6,wt:0-3",
  "11-pulang": "r6:0-8",
  "12-ketuk": "kn:0,sp4:0",
  "13-theresa": "t3:0-2,t4:0-2,t5:0-2",
  "14-laut": "t6:0-4,sk:0-3",
  "15-telepon": "w2:0,t7:0-3",
  "16-cangkir": "sp5:0,cf:0",
  "17-pos": "main:6,fri:0-3",
  "18-pagi": "fri:4-9"
};
mkdirSync(import.meta.dirname + "/hasil", { recursive: true });
const only = process.argv.slice(2);
const queue = Object.entries(BAGIAN).map(([n, steps], i) => [9700 + i, n, steps]).filter(([, n]) => !only.length || only.some((o) => n.includes(o)));
const next = () => {
  const job = queue.shift();
  if (job) spawn(process.execPath, [import.meta.dirname + "/main.mjs", ...job.map(String)], { stdio: "inherit", env: { STEP: "24", ...process.env } }).on("exit", next);
};
for (let i = 0; i < 3; i++) next();
