// node cek/periksa.mjs : membaca cek/hasil/NN-*.txt berurutan dan menandai celah
import { readdirSync, readFileSync } from "node:fs";
const DIR = import.meta.dirname + "/hasil/";
const NAME = { "The satay cook": "cook", "The nurse": "nurse", "The student": "student", "The courier": "courier", "The guard": "guard", "The fisherman": "fisher", "The old fisherman": "fisher", "The coffee man": "barista", "The archivist": "archivist", Nenek: "nenek", Ciri: "ciri", Theresa: "theresa", Sebastian: "sebastian", "The man in the long coat": "sebastian", "The woman with the sword": "ciri", "The night guard": "guard", "A nurse, off shift": "nurse", "A student with a thesis": "student", Ashley: "ashley", Andrew: "andrew" };
const id = (w) => NAME[w] || w.toLowerCase().replace(/^the /, "");
const seen = new Map(), talked = new Map(), said = new Map(); const temuan = [];
let step = "", inTalk = null;
for (const f of readdirSync(DIR).filter((x) => /^\d\d-/.test(x)).sort()) {
  for (const l of readFileSync(DIR + f, "utf8").split("\n")) {
    let m;
    if ((m = l.match(/^@@@ (\S+) \| (.*)/))) { step = m[1] + " " + m[2]; inTalk = null; continue; }
    if ((m = l.match(/^  \[terlihat\] (\S+)/))) { if (!seen.has(m[1])) seen.set(m[1], step); continue; }
    const talk = l.match(/^(FILM )?(.+?) > (.+)$/), bub = l.match(/^(\w+)( \(sambil lewat\))?: (.+)$/);
    const who = talk ? id(talk[2]) : bub ? bub[1] : null; const text = (talk?.[3] || bub?.[3] || "").trim();
    if (!who || /^(sebas|\(narasi\)|cat|pilihan|sebas \(pikir\))$/i.test(who)) continue;
    const passing = Boolean(bub?.[2]);
    if (!passing) {
      if (!talked.has(who)) { talked.set(who, step); temuan.push(["BICARA PERTAMA KALI", step, `${who}: ${text.slice(0, 90)}`, seen.has(who) ? "pernah terlihat di " + seen.get(who).split(" ")[0] : "BELUM PERNAH TERLIHAT"]); }
      const k = text.toLowerCase(); if (k.length > 24) { if (said.has(k) && said.get(k) !== step) temuan.push(["KALIMAT SAMA DIULANG", step, `${who}: ${text.slice(0, 90)}`, "sebelumnya di " + said.get(k).split(" ")[0]]); said.set(k, step); }
    }
    for (const [re, w] of [[/eleven nights|every night|three nights/i, "HITUNGAN MALAM"], [/last bus|quarter past|half past|ten past|o’clock|tomorrow/i, "JAM / BESOK"], [/letter|envelope|pocket/i, "SURAT / SAKU"]]) if (re.test(text)) temuan.push([w, step, `${who}: ${text.slice(0, 130)}`, passing ? "sambil lewat" : ""]);
  }
}
for (const k of [...new Set(temuan.map((t) => t[0]))]) { console.log("\n## " + k); for (const [a, s, t, n] of temuan) if (a === k) console.log(`- [${s.split(" ")[0]}] ${t}  <${n}>`); }
