// Ruang uji: menyusun simpanan untuk titik mana pun di cerita. Tidak ada daftar
// yang ditulis tangan. Setiap langkah misi ditanya "sudah selesai?", dicatat apa
// yang dicarinya, dan itu dipenuhi. Misi baru otomatis ikut.
import { claims } from "../content.js";
import { AFTER, held } from "../order.js";
import { BEATS } from "../pace.js";
import { VERSION } from "../progress.js";
import { thursday, tuesday, wednesday } from "../prologue.js";
import { cases, isDone, quests } from "../quests.js";
import { folk } from "../talk.js";

export const all = [tuesday, wednesday, thursday, ...quests.filter((q) => q.id !== "fri"), ...quests.filter((q) => q.id === "fri")];
const byId = Object.fromEntries(all.map((q) => [q.id, q]));

// Kumpulan yang mencatat setiap pertanyaan yang jawabannya "belum".
class Asked extends Set {
  constructor(list, kind, log) {
    super(list);
    this.kind = kind;
    this.log = log;
  }
  has(id) {
    const yes = super.has(id);
    if (!yes) this.log?.push([this.kind, id]);
    return yes;
  }
}
const make = () => {
  const log = [];
  const p = { vars: {}, log };
  for (const kind of ["done", "receipts", "flags"]) p[kind] = new Asked([], kind, log);
  return p;
};
const ask = (p, fn) => {
  p.log.length = 0;
  let yes = false;
  try {
    yes = Boolean(fn(p));
  } catch {}
  const seen = new Set();
  return { yes, miss: p.log.filter(([k, id]) => !seen.has(k + id) && seen.add(k + id)).map((m) => [...m]) };
};
// Yang paling sedikit supaya `fn` puas. `give` menaruh satu hal di simpanan.
function satisfy(p, done, give, own) {
  const fn = done.real || done;
  for (let n = 0; n < 60; n++) {
    const { yes, miss: asked } = ask(p, fn);
    if (yes) return true;
    // Yang baru terjadi nanti tidak boleh dipakai sebagai jalan pintas.
    const miss = asked.filter(([, id]) => !p.later?.has(id));
    if (asked.length && !miss.length) return false;
    if (!miss.length) {
      // Bukan tanda tertentu yang dicari, mungkin jumlah klaim yang sudah diperiksa.
      const rest = claims.filter((c) => !Set.prototype.has.call(p.done, c.id));
      const n = rest.findIndex((_, i) => ask({ ...p, done: new Set([...p.done, ...rest.slice(0, i + 1).map((c) => c.id)]) }, fn).yes);
      if (n < 0) return false;
      for (const c of rest.slice(0, n + 1)) give("done", c.id);
      return true;
    }
    // Kalau satu saja cukup, satu saja: yang pertama. Yang kemudian biasanya jalan pintas.
    // Akhir misi lain cuma dipakai kalau memang tidak ada yang lain.
    const plain = miss.filter(([, id]) => !byId[id] || id === own || MEALS.has(id));
    const one = [...plain, ...(plain.length ? [] : miss)].find(([kind, id]) => {
      Set.prototype.add.call(p[kind], id);
      const ok = ask(p, fn).yes;
      p[kind].delete(id);
      return ok;
    });
    give(...(one || plain[0] || miss[0]));
  }
  return false;
}
// Makan malam yang memang bagian dari jalan utama, bukan jalan pintas.
const MEALS = new Set(["sp3"]);
// Tanda mana diselesaikan oleh langkah misi yang mana.
let owners = null;
const marks = (q, i) => {
  owner("");
  return [...owners].filter(([, [o, k]]) => o === q && k === i).map(([f]) => f);
};
const owner = (flag) => {
  if (!owners) {
    owners = new Map();
    for (const q of all)
      q.steps.forEach((s, i) => {
        const p = make();
        satisfy(p, s.done, (kind, id) => {
          p[kind].add(id);
          if (kind === "flags" && !owners.has(id)) owners.set(id, [q, i]);
        }, q.id);
      });
  }
  return owners.get(flag);
};

// Yang juga terjadi di jalan, tapi tidak ditanyakan oleh misi mana pun.
const ALSO = {
  "tue-end": ["tue", "in-tuesday", "tue-pc"],
  "tue-msg": ["tue-on"],
  "wed-end": ["tue-end", "wed-on", "wed-dark"],
  "wed-invite": ["wed-on"],
  "wed-order": ["wed-dark"],
  "thu-ad": ["thu-on"],
  "thu-end": ["wed-end"],
  pro: ["pro-on", "s-cat", "cat-name", "named", "in-home", "in-street"],
  "case-ciri": ["ciri-met"],
  // Yang tidak lagi jadi langkah sendiri, tapi tetap terjadi di jalan.
  "t1-on": ["t1-sate"],
  "t1-sit": ["t1-bread"],
  "w1-go": ["seb-met"],
  w1: ["w1-out"],
  sa: ["sa-here"],
  "r1-broth": ["r1-bowl"],
  "sp2-put": ["sp2-chair"],
  sp2: ["sp2-put", "sp2-back", "tr-plate"],
  // Surat itu dibacakan pada makan malam yang sama.
  sp3: ["sp3-on", "tape-off", "al"],
  // Delapan malam sesudah Ciri pulang: setiap malam dimulai sesudah tidur.
  kn: ["kn-sword", "kn-lamp", "kn-food", "eve-2"],
  t6: ["eve-3"],
  sk: ["eve-4"],
  t7: ["eve-4"],
  "lo-torch": ["lo-on"],
  w2: ["eve-5", "lo-gate"],
  t5: ["eve-6"],
  fh: ["eve-7"],
  sp5: ["eve-8"],
  posted: ["bl"],
};
const ASKED = ["met-cook", "met-guard"];
function builder(from) {
  const p = make();
  if (from) {
    for (const kind of ["done", "receipts", "flags"]) for (const id of from[kind]) p[kind].add(id);
    p.vars = { ...from.vars };
  }
  const busy = new Set();
  const holes = [];
  const trace = [];
  const give = (kind, id) => {
    if (p.later?.has(id)) return;
    if (!Set.prototype.has.call(p[kind], id)) trace.push(`${[...busy].join(">")} + ${id}`);
    if (kind !== "flags" || p.flags.has(id)) return void p[kind].add(id);
    if (busy.has(id)) return void p.flags.add(id);
    busy.add(id);
    const [q, i] = owner(id) || [];
    if (q && !busy.has(`q:${q.id}`)) upTo(q, i + 1);
    for (const f of ALSO[id] || []) give("flags", f);
    p.flags.add(id);
  };
  // Semua yang harus ada sebelum misi ini boleh dimulai.
  const before = (q) => {
    if (q.id === "tue") return p.flags.add("tue");
    if (q.id === "wed") return give("flags", "tue-end");
    if (q.id === "thu") return give("flags", "wed-end");
    give("flags", "thu-end");
    give("flags", q.id === "pro" ? "pro-on" : "pro");
    if (q.id === "fri") return finale();
    // Tidur: malam kedua sudah selesai, dan yang ketiga belum mulai.
    if (q.id === "eve") return upTo(byId.sp4);
    if (q.needs) upTo(byId[q.needs]);
    for (let n = 0; n < 8; n++) {
      const f = held(q.id === "ciri" ? "ciri-met" : `${q.id}-on`, p.flags);
      if (!f) break;
      give("flags", f);
    }
    if (AFTER[q.id]) give("flags", AFTER[q.id]);
    // Malamnya sudah berjalan sejauh itu juga untuk orang lain.
    const at = BEATS.findIndex((f) => f === q.id || f === `case-${q.id}`);
    for (const f of BEATS.slice(0, Math.max(0, at))) give("flags", f);
    if (q.open) satisfy(p, q.open, give);
  };
  function finale() {
    for (const f of BEATS) give("flags", f);
    for (const c of claims) p.done.add(c.id);
    give("flags", "posted");
  }
  function upTo(q, n = q.steps.length) {
    const tag = `q:${q.id}`;
    if (busy.has(tag)) return;
    busy.add(tag);
    before(q);
    for (const s of q.steps.slice(0, n)) {
      // Yang ditanya di jalan dihitung, bukan dicatat satu-satu.
      if (q.id === "pro" && s.at?.hint) for (const f of ASKED) give("flags", f);
      if (!satisfy(p, s.done, give, q.id)) holes.push(`${q.title}: ${s.text}`);
    }
    busy.delete(tag);
  }
  return { p, holes, trace, upTo, before, give };
}
// Obrolan yang isinya sudah terjadi tidak ditawarkan lagi.
function spoken(flags) {
  for (const [id, one] of Object.entries(folk))
    (one.key || []).forEach((k, i) => {
      const marks = k.lines.flatMap((l) => [l.flag, ...(l.picks || []).map((c) => c.flag)]).filter(Boolean);
      if (marks.length && marks.every((f) => flags.has(f))) flags.add(`~${id}-key-${i}`);
    });
  for (const id of Object.keys(folk)) if (flags.has(`name-${id}`)) flags.add(`met-${id}`);
}
// Simpanan tepat sebelum langkah ke-`n` dari sebuah misi.
export function stateAt(id, n = 0) {
  const q = byId[id];
  const b = builder();
  // Semua yang datang sesudah titik ini belum terjadi.
  const at = id === "eve" ? BEATS.indexOf("sp4") : BEATS.findIndex((f) => f === id || f === `case-${id}`);
  b.p.later = new Set([
    ...(id === "fri" ? [] : ["posted"]),
    ...(at < 0 ? [] : BEATS.slice(at + 1)),
    ...(id === "fri" || id === "main" || (owner(id)?.[0] === q && owner(id)[1] < n) ? [] : [id]),
    ...q.steps.slice(n).flatMap((s, i) => marks(q, n + i)),
  ]);
  b.before(q);
  b.upTo(q, n);
  // Hari Jumat dihitung per bagian; yang ke-7 berjalan terus.
  if (id === "fri") Object.assign(b.p.vars, { fri: Math.min(7, n + 1) }, n > 8 && { slept: 1 });
  // Yang dari papan pengumuman dimulai dengan mengambil kertasnya.
  if (cases.some((c) => c.id === id)) b.p.flags.add(`go-${id}`);
  spoken(b.p.flags);
  const done = [...b.p.done];
  return {
    state: { v: VERSION, done, solved: done, receipts: [...b.p.receipts], flags: [...b.p.flags], track: /^(tue|wed|thu)$/.test(id) ? "main" : id, vars: b.p.vars },
    holes: b.holes,
    trace: b.trace,
  };
}
// Selesaikan sebuah misi sampai langkah ke-`n`, dari keadaan sekarang.
export function finish(id, n, from) {
  const b = builder(from);
  b.upTo(byId[id], n);
  spoken(b.p.flags);
  const fresh = (kind) => [...b.p[kind]].filter((x) => !from[kind].has(x));
  return { done: fresh("done"), receipts: fresh("receipts"), flags: fresh("flags"), holes: b.holes };
}
// Semua tanda yang dikenal misi, untuk pencarian.
export const known = () => (owner(""), [...owners.keys()]);
// Langkah mana yang sekarang ditunggu misi itu.
export const now = (id, p) => byId[id].steps.findIndex((s) => !s.done(p));
export const over = (id, p) => isDone(byId[id], p);
// Tempat sebuah langkah dimainkan.
export function placeOf(id, n, p) {
  const s = byId[id].steps[n];
  if (!s) return null;
  try {
    return (typeof s.at === "function" ? s.at(p, "street") : s.at) || null;
  } catch {
    return null;
  }
}
