// Ruang uji: satu panel di samping game yang sedang berjalan. Cari apa saja,
// tekan, terjadi. Cuma ada di komputer sendiri, tidak ikut ke versi online.
import { soon } from "../town/washing.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { THREADS } from "../benang.js";
import { friends } from "../bonds.js";
import { claims } from "../content.js";
import { FILMS } from "../films.js";
import { TABLES } from "../Friends.jsx";
import { NEEDS } from "../lyusha.js";
import { moment, nowPlaying, scores, themed } from "../music.js";
import { replace, VERSION } from "../progress.js";
import { FRIEND } from "../prologue.js";
import { airs, play, solo, soundbook } from "../sfx.js";
import { folk } from "../talk.js";
import { spotOf, stage } from "../town/benang.js";
import { invite, visits } from "../town/datang.js";
import { again as oneMore, post } from "../town/friday.js";
import { KINDS as FOES } from "../town/foes.js";
import { OUTINGS } from "../town/outing.js";
import { KINDS as SKIES } from "../town/weather.js";
import { kendali } from "./kendali.js";
import { petarung } from "./petarung.js";
import { GUESTS as untold } from "../ingat.js";
import { all, finish, known, now, over, placeOf, stateAt } from "./langkah.js";
import { dropPoint, fromCode, isCode, moments, points, remember, savePoint, toCode } from "./titik.js";
import "./uji.css";

const TABS = ["Cerita", "Tempat", "Orang", "Langit", "Lawan", "Kejadian", "Keadaan", "Suara", "Titik"];
const PLACES = {
  street: "Jalan", home: "Rumah Sebas", archive: "Arsip", warung: "Warung", lane: "Gang Belakang", gallery: "Galeri", inside: "Di dalam lukisan", grave: "Kuburan",
  flat: "Flat", mill: "Kincir Theresa", ward: "Bangsal", dungeon: "Penjara bawah tanah", crossroad: "Persimpangan", forest: "Hutan", hill: "Bukit",
  tuesday: "Rumah, malam Selasa", wednesday: "Rumah, hari Rabu", thursday: "Rumah, malam Kamis", bathroom: "Kamar mandi",
};
const WEATHER = {
  clear: "Cerah", breeze: "Semilir", wind: "Angin", haze: "Gerah", overcast: "Mendung", mist: "Kabut tipis", fog: "Kabut", sunrain: "Hujan panas",
  drizzle: "Gerimis", rain: "Hujan", storm: "Badai", chill: "Dingin", flurry: "Salju tipis", frost: "Salju", blizzard: "Badai salju", thaw: "Salju mencair",
};
const FOE = {
  hound: "Anjing hutan", runner: "Pelari", alpha: "Pemimpin kawanan", crawler: "Uang receh", clerk: "Juru tulis", screen: "Layar", ghost: "Hantu", hands: "Tangan", difference: "Selisih",
};
const ROADS = {
  cart: "Gerobak mogok", ducks: "Bebek menyeberang", letter: "Surat orang lain", echo: "Gema di hutan", singer: "Penyanyi di bukit", back: "Orang gerobak kembali",
  bus: "Halte tanpa bus", mango: "Mangga", leaves: "Daun Jumat",
};
const PANELS = {
  night: "Jaga monitor", grill: "Memanggang satai", box: "Kotak teka-teki", name: "Buku tamu", mapfix: "Peta sobek", signpost: "Papan arah", stars: "Teropong",
  beat: "Mesin drum", hum: "Senandung", straight: "Muka datar", shells: "Tiga cangkir", sketch: "Sketsa polisi", mix: "Bensin dan oli", jar: "Isi stoples",
  cutting: "Memotong mint", dance: "Dansa dengan Theresa", stance: "Kuda-kuda", console: "Konsol", map: "Peta", missions: "Misi", people: "Buku catatan", bag: "Tas",
};
const DAYTUNES = { kettle: "Selasa malam", noon: "Rabu siang", busy: "Rabu, pesan kerja", dusk: "Rabu sore", late: "Larut malam" };
// Bunyi yang paling sering dicari, dengan nama biasa. Sisanya memakai nama di kode.
const SOUNDS = {
  hello: "Pesan dari Ilham", line: "Baris berikutnya", mail: "Pesan klien", nag: "Klien menagih", seen: "Sudah dibaca", rows: "Foto dimuat", key: "Tombol", space: "Spasi", enter: "Enter",
  typing: "Mengetik", mouse: "Klik tetikus", wheel: "Gulir", rub: "Menggosok noda", pick: "Ambil stempel", ink: "Stempel", stack: "Tumpukan kertas", sheet: "Selembar kertas", joints: "Bahu berbunyi",
  switch: "Sakelar lampu", rap: "Ketukan Bang Zul", lens: "Lubang intip", boots: "Satpam lewat", jog: "Kurir lewat", handle: "Gagang pintu", latch: "Selot", creak: "Engsel", shut: "Pintu ditutup",
  finger: "Hitung jari", turn: "Balik tangan", bag: "Kantong plastik", coin1: "Satu koin", plate: "Piring", stick: "Tusuk satai", chew: "Mengunyah", put: "Menaruh barang", slip: "Mengambil ponsel", glass: "Mengetik di ponsel",
  buzz: "Ponsel bergetar", springs: "Kasur", blanket: "Selimut", mew: "Lyusha mengeong", beg: "Lyusha minta makan", chirrup: "Lyusha menyapa", grump: "Lyusha protes", yawn: "Lyusha menguap", lap: "Lyusha makan",
  paws: "Kaki Lyusha",
  door: "Pintu kamar", "door-beads": "Tirai manik warung", "door-glass": "Pintu kaca studio", "door-heavy": "Pintu arsip", "door-old": "Pintu tua", "door-swing": "Pintu ayun", "door-iron": "Pintu besi",
  thunder: "Petir", gust: "Embusan angin", splash: "Cipratan", drip: "Tetes air", gutter: "Talang", drops: "Tetesan", water: "Menuang air", wave: "Ombak",
  swing: "Ayunan pedang", swipe: "Ayunan tangan", whoosh: "Ayunan berat", parry: "Tangkisan pas", block: "Menahan", breaks: "Pertahanan pecah", clang: "Besi beradu", hurt: "Kena pukul", tumble: "Berguling", land: "Jatuh ke tanah", thud: "Hantaman tanah",
  growl: "Anjing menggeram", yelp: "Anjing kena", howl: "Lolongan", sizzle: "Satai mendesis", fire: "Menyalakan kompor", cup: "Cangkir", spoon: "Sendok", knock: "Ketukan", click: "Klik", tap: "Tombol menu", drum: "Drum kosong", rustle: "Menyibak daun", cloth: "Kain", sit: "Duduk", chair: "Kursi", scooter: "Motor lewat", rev: "Menggeber motor",
};
const FLOORS = { wood: "Kayu", stone: "Trotoar", road: "Aspal", tile: "Ubin", carpet: "Karpet", path: "Jalan tanah", dirt: "Tanah lunak", grass: "Rumput", leaves: "Daun kering", mud: "Lumpur", wet: "Jalan basah", puddle: "Genangan", snow: "Salju" };
const SHOES = { sebas: "Sebas", guts: "Guts", guard: "Satpam", nenek: "Nenek", courier: "Kurir", ciri: "Ciri", cat: "Lyusha" };
const TOOLS = { fist: "Tangan kosong", stick: "Tongkat", blade: "Pedang", great: "Pedang Guts" };
const HITS = { ice: "Anjing es", coin: "Koin", paper: "Kertas", glass: "Layar kaca", mist: "Hantu", soil: "Tangan tanah", iron: "Zirah" };
const SKY = { drizzle: "Gerimis", rain: "Hujan", downpour: "Hujan deras", roof: "Hujan dari dalam rumah", tin: "Hujan di atap seng", canopy: "Hujan di hutan", wind: "Angin", whistle: "Angin badai", draught: "Angin dari dalam rumah", hush: "Salju", sea: "Laut", stream: "Sungai kecil", crickets: "Jangkrik", fire: "Api unggun", sizzle: "Panggangan", room: "Ruangan sepi", fan: "Kipas komputer", outside: "Siang di luar jendela", cicada: "Tonggeret" };
// Berjalan enam langkah, atau tiga pukulan yang makin berat.
const walks = (floor, who) => () => [0, 1, 2, 3, 4, 5].forEach((i) => setTimeout(() => play("step", { floor, who }), i * (who === "cat" ? 150 : 330)));
const beats = (on, by) => () => [1, 2, 3].forEach((n, i) => setTimeout(() => play("strike", { on, by, n, last: n === 3 }), i * 620));
const LEVELS = ["asing", "kenal", "percaya", "teman"];
const ago = (when) => {
  const s = Math.round((Date.now() - when) / 1000);
  return s < 90 ? `${s} detik lalu` : s < 5400 ? `${Math.round(s / 60)} menit lalu` : new Date(when).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });
};
const recent = {
  get: () => JSON.parse(localStorage.getItem("audit-lab-recent") || "[]"),
  add: (id) => localStorage.setItem("audit-lab-recent", JSON.stringify([id, ...recent.get().filter((x) => x !== id)].slice(0, 8))),
};

export default function Uji({ world, progress, p, quest, playing, start, show, use, film, spend, lead, goal }) {
  const [open, setOpen] = useState(() => window.innerWidth >= 1000);
  const [tab, setTab] = useState("Cerita");
  const [text, setText] = useState("");
  const [said, setSaid] = useState("");
  const [grown, setGrown] = useState(null);
  const [, redraw] = useState(0);
  const field = useRef(null);
  const live = useRef({});
  live.current = { progress, quest, p };

  const t = world.current;
  // Keadaan saat ini, lengkap dengan tempat ia berdiri.
  const state = () => {
    const { progress: g } = live.current;
    const { done, solved, receipts, track } = g;
    return { v: VERSION, done, solved, receipts, track, flags: [...t.flags], vars: { ...t.vars, at: { scene: t.sceneId, x: Math.round(t.me.x), y: Math.round(t.me.y) } } };
  };
  const snapshot = (why) => {
    const s = state();
    const q = live.current.quest;
    remember({ why, when: Date.now(), name: `${PLACES[t.sceneId] || t.sceneId}, ${q?.title || "bebas"}`, state: s });
  };
  const box = useMemo(() => kendali(t, { snapshot: (why) => live.current.snapshot(why) }), [t]);
  live.current.snapshot = snapshot;

  // Pertama kali dibuka: malamnya baru saja mulai. Selebihnya langsung main.
  useEffect(() => {
    if (!progress.flags.length) replace(stateAt("main", 0).state);
    else start();
  }, []);
  useEffect(() => {
    const timer = setInterval(() => redraw((n) => n + 1), 500);
    const key = (e) => {
      if (e.code !== "Backquote" && e.code !== "F2") return;
      e.preventDefault();
      e.stopPropagation();
      setOpen((o) => {
        if (!o) setTimeout(() => field.current?.focus());
        return !o;
      });
    };
    window.addEventListener("keydown", key, true);
    box.dropped = () => setSaid("");
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", key, true);
    };
  }, []);

  const back = () => document.querySelector(".world, canvas")?.focus({ preventScroll: true });
  const mark = (add, del = []) => {
    const next = new Set(t.flags);
    for (const f of add) next.add(f);
    for (const f of del) next.delete(f);
    t.setFlags(next);
    progress.change((s) => ({ ...s, flags: [...next] }));
  };
  const jump = (id, n) => {
    const { state: s, holes } = stateAt(id, n);
    const at = placeOf(id, n, { done: new Set(s.done), receipts: new Set(s.receipts), flags: new Set(s.flags), vars: s.vars });
    if (at?.scene && t.scenes[at.scene]) {
      const who = at.npc && t.scenes[at.scene].people.find((q) => q.id === at.npc);
      const x = at.x ?? (who ? who.x + 44 : undefined);
      s.vars.at = { scene: at.scene, ...(x !== undefined && { x, y: at.y ?? who?.y }) };
    }
    if (holes.length) console.warn("Ruang uji:", holes);
    snapshot("sebelum lompat");
    replace(s);
  };
  const fill = (id, n) => {
    const got = finish(id, n, live.current.p);
    progress.change((s) => ({
      ...s,
      done: [...new Set([...s.done, ...got.done])],
      solved: [...new Set([...s.solved, ...got.done])],
      receipts: [...new Set([...s.receipts, ...got.receipts])],
    }));
    mark(got.flags);
    setSaid(got.flags.length + got.done.length + got.receipts.length ? "Selesai. Lanjut dari sini." : "Tidak ada yang tersisa untuk diselesaikan.");
  };
  const teleport = (at) => {
    if (!at) return setSaid("Langkah ini tidak punya tempat.");
    if (at.open) return show(at.open);
    if (at.npc) {
      if (at.scene && at.scene !== t.sceneId) box.go(at.scene);
      const who = t.people().find((q) => q.id === at.npc);
      if (who) box.put(who.x + 34, who.y + 2);
      else setSaid("Orangnya sedang tidak ada di sini.");
    } else if (at.scene) box.go(at.scene, at.x, at.y);
    else lead(at);
  };
  const copy = async () => {
    const code = await toCode(state());
    try {
      await navigator.clipboard.writeText(code);
      setSaid(`Kode disalin (${code.length} huruf). Tempel ke obrolan, atau ke kotak cari untuk kembali ke sini.`);
    } catch {
      setText(code);
      setSaid("Salin kodenya dari kotak cari.");
    }
  };

  const nameOf = (id) => (id === "cat" ? "Lyusha" : id === "friend" ? FRIEND : id === "sebas" ? "Sebas" : friends[id] ? `${folk[id].name} (${friends[id].name})` : folk[id]?.name || id);
  const sleepy = (fn) => () => {
    fn();
    redraw((n) => n + 1);
  };

  // Setiap hal yang bisa dilakukan, satu baris. Yang punya `picks` punya tombol sendiri.
  const lines = () => {
    const f = t.flags;
    const list = [];
    const add = (tab, name, hint, run, more) => list.push({ id: `${tab}|${name}|${hint || ""}`, tab, name, hint, run, ...more });

    for (const q of all)
      q.steps.forEach((s, i) => add("Cerita", `${q.title}, langkah ${i + 1}`, s.text, () => jump(q.id, i), { words: `${q.id} ${q.from || ""} lompat misi`, quest: q.id }));

    for (const id of Object.keys(t.scenes)) add("Tempat", PLACES[id] || id, id, () => box.go(id), { words: "pergi pindah" });

    for (const id of ["cat", ...Object.keys(folk).filter((x) => x !== "cat")])
      add("Orang", nameOf(id), box.chosen === id ? "dipilih untuk Shift + klik kanan" : "", null, {
        words: id,
        picks: [
          ["Datangkan", () => (box.bring(id), (box.chosen = id))],
          ["Bicara", () => show(`npc:${id}`)],
          id !== "cat" && [box.pals.includes(id) ? "Berhenti ikut" : "Ajak jalan", () => (box.pals.includes(id) ? box.send(id) : box.walk(id)), box.pals.includes(id)],
          ["Taruh di…", () => ((box.drop = box.chosen = id), setSaid(`Ketuk tempatnya untuk ${nameOf(id)}.`))],
          id !== "cat" && ["Suruh pergi", () => box.send(id)],
        ].filter(Boolean),
      });

    add("Langit", "Cuaca", "", null, {
      words: Object.keys(SKIES).join(" ") + " weather hujan salju",
      picks: [["Ikut cerita", () => box.sky(""), !box.weather], ...Object.keys(SKIES).map((k) => [WEATHER[k] || k, () => box.sky(k), box.weather === k])],
    });
    add("Langit", "Jam", "", null, {
      words: "waktu siang malam pagi hour",
      picks: [["Ikut cerita", null], ["2:14", 2.24], ["5:00", 5], ["7:00", 7], ["12:00", 12], ["17:30", 17.5], ["19:00", 19], ["23:00", 23]].map(([n, h]) => [n, () => (box.hour = h), box.hour === h]),
    });
    add("Langit", "Petir sekarang", "Kilat, guntur, dan reaksi Lyusha", box.thunder, { words: "kilat guntur" });
    add("Langit", "Salju menumpuk di tanah", "", null, {
      picks: [0, 0.4, 0.9].map((n) => [["Bersih", "Tipis", "Tebal"][n && (n > 0.5 ? 2 : 1)], () => (t.wx.cover = n)]),
    });

    add("Lawan", "Sebas tidak bisa kalah", "", null, { words: "kebal god", picks: [["Mati", () => (box.safe = false), !box.safe], ["Nyala", () => (box.safe = true), box.safe]] });
    add("Lawan", "Sekali pukul kalah", "", null, { words: "lemah", picks: [["Mati", () => (box.weak = false), !box.weak], ["Nyala", () => (box.weak = true), box.weak]] });
    add("Lawan", "Pemain otomatis", "Dia yang memukul, menangkis, dan mengelak. Lengah berarti sering terlambat.", null, {
      words: "auto bot petarung",
      picks: [["Mati", null], ["Rapi", 0], ["Lengah", 0.5]].map(([n, slip]) => [n, () => {
        box.auto?.off();
        box.auto = slip === null ? null : Object.assign(petarung(t, { slip }), { slip });
      }, slip === null ? !box.auto : box.auto?.slip === slip]),
    });
    add("Lawan", "Beri satu plester", "Tombol Plaster muncul saat luka", () => t.give("plaster"), { words: "obat perawat" });
    add("Lawan", "Hentikan pertarungan", "", box.calmDown);
    const foes = (box.foes ||= []);
    add("Lawan", foes.length ? `Susunan: ${foes.map((k) => FOE[k] || k).join(", ")}` : "Susun lawan sendiri", "Muncul di sekitar Sebas, di mana pun ia berdiri", null, {
      words: Object.keys(FOES).join(" ") + " musuh",
      picks: [
        ...Object.keys(FOES).map((k) => [`+ ${FOE[k] || k}`, () => foes.length < 9 && foes.push(k)]),
        foes.length && ["Kosongkan", () => (foes.length = 0)],
        foes.length && ["Mulai", () => box.fight([...foes]), true],
      ].filter(Boolean),
    });
    for (const k of Object.keys(FOES)) add("Lawan", `Lawan satu: ${FOE[k] || k}`, k, () => box.fight([k]), { words: "musuh" });
    add("Lawan", "Lawan kawanan", "2 anjing hutan dan pelari", () => box.fight(["hound", "hound", "runner"]), { words: "pack serigala" });
    add("Lawan", "Lawan sang penunggang, berdua Ciri", "Duel", () => box.fight([], "duel"), { words: "rider bos" });

    // Gang Belakang: siapa di rumah, jemuran, dan meja panjang.
    const upstairs = (x, y, then) => () => {
      mark(["pro", "s-cat", "zul-came", ...["cook", "barista", "guard", "nenek", "student", "courier"].map((id) => `met-${id}`)]);
      then?.();
      box.go("lane");
      box.put(x, y);
    };
    const HOME = { cook: [66, 474], barista: [452, 706], guard: [462, 232], nenek: [118, 244], student: [520, 474], courier: [214, 676] };
    add("Kejadian", "Gang: siapa yang di rumah", "Pilih orang, lalu tempatnya. Rute biasa berjalan sendiri setiap melewati beberapa pintu", null, {
      words: "gang belakang rute pulang warga rumah",
      picks: Object.keys(HOME).flatMap((id) => ["b", "c"].filter((at) => id !== "courier" || at === "b").map((at) => [`${friends[id].name} ${at === "b" ? "singgah" : "pulang"}`, upstairs(...HOME[id], () => {
        mark([], [...f].filter((k) => k.startsWith(`~${id}-home-`)));
        t.set("homes", { ...t.vars.homes, [id]: { at, till: 1e6 } });
        t.held_ = id;
      })])),
    });
    const dry = (vars) => upstairs(230, 566, () => (t.set("wash", vars), Object.assign(t.skies.town, { level: 0, soak: 0, cover: 0 }), (box.weather = "")));
    const sky = (kind) => (dry(undefined)(), setTimeout(() => t.sceneId === "lane" && (t.scene.state.plan = soon(kind, 1)), 900));
    add("Kejadian", "Gang: jemuran", "Hujan: tarik satu per satu. Angin: kejar baju yang lepas, lalu jepit lagi", null, {
      words: "gang jemuran hujan gerimis kain angin kejar",
      picks: [
        ["Hujan datang sekarang", () => sky("rain")],
        ["Angin melepas satu baju", () => sky("wind")],
        ["Pemiliknya berterima kasih", () => (dry({ at: -1, n: 1, dry: ["sheet", "apron", "shirt1", "vest", "tee"], lost: ["sock", "towel"], told: [] })(), t.set("homes", { ...t.vars.homes, guard: { at: "b", till: 1e6 }, student: { at: "b", till: 1e6 } }), box.put(384, 480))],
      ],
    });
    const TALES = { sheet: "Seprai jatuh", tap: "Rebutan keran", step: "Anak tangga hangat", tok: "Mangga di kentongan" };
    const at = (list) => Object.fromEntries(Object.keys(HOME).map((k) => [k, { at: list[k] || "a", till: 1e6 }]));
    add("Kejadian", "Gang: kejadian acak", "Satu kejadian langsung dipilih. Di permainan biasa: paling banyak satu tiap kunjungan, lalu jeda dua kunjungan", null, {
      words: "gang acak seprai keran tangga mangga",
      picks: Object.entries(TALES).map(([id, name]) => [name, () => {
        dry(undefined)();
        t.set("homes", at(id === "sheet" ? { guard: "b", nenek: "c" } : id === "tap" ? { cook: "c", student: "b" } : { barista: "c" }));
        t.set("way", [...(Array.isArray(t.vars.way) ? t.vars.way : []), ...Object.keys(TALES)].filter((k) => k !== id));
        t.set("cat", "with");
        Object.assign(t, { way: null, wayGap: 0, wayDone: false, wayWait: 1 });
        box.put(240, 700);
      }]),
    });
    add("Kejadian", "Gang: dagangan Bang Zul", "Bicara dengannya di dapurnya, lalu pilih Help with the sticks. Nampannya memudahkan satu malam ramai di gerobak", null, {
      words: "gang zul sate tusuk dagangan nampan dapur",
      picks: [["Zul di dapur", () => {
        dry(undefined)();
        t.set("homes", at({ cook: "c" }));
        t.set("tray", undefined);
        box.put(80, 474);
      }], ["Nampan sempurna", () => t.set("tray", { n: 1, at: 0, good: 4, sorted: true, gone: false })], ["Tanpa nampan", () => t.set("tray", undefined)]],
    });
    add("Kejadian", "Gang: kentongan", "Ketuk E mengikuti pola yang diingat. Bunyi yang bukan kata memanggil Pak Ramli untuk mengajar", null, {
      words: "gang kentongan pola ramli bunyi",
      picks: [...["Belajar kata 1", "Belajar kata 2", "Belajar kata 3"].map((name, n) => [name, n]), ["Sudah tahu semua", 3], ["Sudah tahu, hujan", 4]].map(([name, n]) => [name, () => {
        dry(undefined)();
        t.set("homes", at({ guard: "b" }));
        t.set("kentong", { n: Math.min(n, 3), at: -9 });
        if (n === 4) setTimeout(() => t.sceneId === "lane" && (t.scene.state.plan = soon("rain", 0)), 900);
        box.put(292, 226);
      }]),
    });
    add("Kejadian", "Gang: meja panjang", "Domino. Tiap lawan main dengan cara sendiri", null, {
      words: "gang domino meja panjang main",
      picks: ["cook", "barista", "guard", "nenek", "student"].map((id) => [friends[id].name, upstairs(420, 478, () => {
        t.set("homes", Object.fromEntries(Object.keys(HOME).map((k) => [k, { at: k === id ? (k === "cook" || k === "nenek" ? "c" : "b") : "a", till: 1e6 }])));
        t.held_ = id;
        setTimeout(() => t.sceneId === "lane" && t.table(), 1200);
      })]),
    });

    // Kunjungan ke tukang sate, dari setiap keadaan yang mungkin.
    const stall = (vars, met) => () => {
      const marks = ["zul-call", ...[...f].filter((k) => /^zul-[we]\d/.test(k))];
      if (t.sceneId !== "street") box.go("street");
      mark(["pro", "s-cat", ...(met ? ["met-cook"] : [])], [...marks, ...(met ? [] : ["met-cook", ...[...f].filter((k) => k.startsWith("~cook-"))])]);
      t.set("piring", vars);
      box.put(752, 428);
      setTimeout(() => show("npc:cook"), 350);
    };
    add("Kejadian", "Warung sate: mampir pertama", "Butuh malam sesudah prolog, tanpa urusan lain dengannya", null, {
      words: "bang zul piring makan sesudah prolog",
      picks: [["Belum kenal", stall(null, false)], ["Sudah kenal", stall(null, true)]],
    });
    add("Kejadian", "Warung sate: mampir lagi", "Ia ingat pilihan yang dulu", null, {
      words: "bang zul piring bungkus kedua",
      picks: [["Dulu duduk", stall({ n: 1, how: "sit", at: -1 }, true)], ["Dulu dibungkus", stall({ n: 1, how: "wrap", at: -1 }, true)], ["Dulu menolak", stall({ n: 0, at: -1 }, true)]],
    });
    // Tetangga yang datang sendiri. Syaratnya dilewati, adegannya tetap yang asli.
    const guest = (id, flags, vars = {}, off = []) => () => {
      t.caller = null; // whoever was still at the door has gone
      mark(["pro", "s-cat", "umbrella-back", ...flags], off);
      for (const [k, v] of Object.entries(vars)) t.set(k, v);
      t.set("lost", null);
      t.set("handle", 0);
      if (t.sceneId === "home") box.go("street");
      box.go("home", 300, 236);
      t.expected = id;
    };
    const zul = ["met-cook", "gr", "with-cook", "name-cook", "has-cook", "gift-cook"];
    const mutia = ["met-nurse", "nurse-hurt", "has-nurse", "gift-nurse", "name-nurse", "with-nurse", "nurse-word"];
    add("Kejadian", "Bang Zul datang ke rumah", "Ia mengetuk pintu. Boleh dibuka, boleh didiamkan", null, {
      words: "teman dekat pertemanan antar makanan ketuk",
      picks: [
        ["Biasanya duduk", guest("cook", zul, { piring: { n: 3, how: "sit", sits: 3, packs: 0, at: -1 } }, ["zul-came", "brave-cook", "zul-plate", "zul-back"])],
        ["Biasanya dibungkus", guest("cook", zul, { piring: { n: 3, how: "wrap", sits: 0, packs: 3, at: -1 } }, ["zul-came", "brave-cook", "zul-plate", "zul-back"])],
      ],
    });
    add("Kejadian", "Kak Mutia mengetuk jendela", "Hujan turun dulu, lalu ia mengetuk", null, {
      words: "teman dekat pertemanan hujan jendela payung",
      picks: [["Pertama kali", guest("nurse", mutia, { rains: 0 }, ["mut-rain", "brave-nurse"])], ["Lain waktu", guest("nurse", [...mutia, "mut-rain", "brave-nurse"], { rains: 1 })]],
    });
    const passing = (id, flags, ready) => () => {
      mark(["pro", "s-cat", "umbrella-back", ...flags]);
      if (t.sceneId !== "street") box.go("street");
      ready();
      const who = t.people().find((q) => q.id === id);
      if (who) box.put(who.x + 58, who.y + 14);
      t.hailedBy = null;
      setTimeout(() => show(`npc:${id}`), 2600);
    };
    add("Kejadian", "Plester dari Kak Mutia", "Sebas lewat dengan wajah luka", passing("nurse", mutia, () => (t.smears = { sebas: { hurt: t.time + 260 } })), { words: "teman dekat luka perawat" });
    add("Kejadian", "Bekal dari Bang Zul", "Lama tidak mampir, lalu ia memanggil", passing("cook", [...zul, "zul-came", "brave-cook"], () => (t.set("sate", 0), t.set("visited", { ...t.vars.visited, cook: -9 }))), { words: "teman dekat saku makanan" });
    add("Kejadian", "Pulang bersama Lyusha sesudah kotak pos", "Ia masuk dan tinggal di rumah", () => {
      mark(["pro", "s-cat"]);
      if (t.sceneId === "home") box.go("street");
      t.set("cat", "with");
      t.set("lost", 1);
      setTimeout(() => box.go("home"), 300);
    }, { words: "prolog kucing rumah" });
    // Akhir cerita. Malamnya sudah sampai sana, dan semua tamu sudah dikenal.
    const GUESTS = ["guts-met", "guts-fed", "tenma-met", "case-name", "case-flat", "case-dungeon", "case-fran", "seb-met", "met-rider"];
    const ending = (go, { vars = {}, add: more = [], del = [], scene = "street" } = {}) => () => {
      mark(["pro", "s-cat", "wed-end", "ciri-met", "r6", "cf", "bl", ...GUESTS, ...more], [...f].filter((k) => /^(bye|sv|fri|left|ways|posted|fin|knock|eaten|wrote|sat|cushion)(-|$)/.test(k) && !more.includes(k)).concat(del));
      for (const [k, v] of Object.entries({ fri: 0, slept: 0, ...vars })) t.set(k, v);
      if (t.sceneId === scene) box.go(scene === "home" ? "street" : "home");
      box.go(scene);
      setTimeout(() => go?.(), 500);
    };
    add("Kejadian", "Satu malam lagi", "Ia membawa pulang suratnya lagi", null, {
      words: "akhir ending kotak pos surat",
      picks: [["Pertama", ending(() => t.direct(oneMore), { vars: { nights: 11 } })], ["Kedua", ending(() => t.direct(oneMore), { vars: { nights: 12 } })], ["Sesudahnya", ending(() => t.direct(oneMore), { vars: { nights: 13 } })]],
    });
    add("Kejadian", "Melepas suratnya", "Kotak pos, lalu Ciri kembali", ending(() => t.direct(post)), { words: "akhir ending 2:15 seventh" });
    add("Kejadian", "Pagi, semua tamu masih ada", "Temui mereka satu per satu. Sebastian yang terakhir", ending(null, { vars: { fri: 4 }, add: ["posted"] }), { words: "akhir ending perpisahan jumat" });
    add("Kejadian", "Pulang: televisi dan dua buku", "Sesudah semua tamu pergi", ending(null, { vars: { fri: 5 }, add: ["posted"], scene: "home" }), { words: "akhir ending theresa saved paused" });
    add("Kejadian", "Hari Sabtu", "Undangannya sudah dijawab. Ambil mantelnya", ending(null, { vars: { fri: 7, slept: 1, wrote: 0 }, add: ["posted", "fin", "eaten", "knock", "wrote"], scene: "home" }), { words: "akhir ending ilham mantel telepon" });
    const after = (slept, more) => ending(() => more?.(), { vars: { fri: 7, slept, ate: 0 }, add: ["posted", "fin", "eaten", "knock", "wrote"], scene: "home" });
    add("Kejadian", "Hari-hari sesudah tamat", "Baru dari hari ketiga warga mulai meminta tolong lagi", null, {
      words: "akhir ending sepi tidur mimpi hari",
      picks: [0, 1, 3, 7, 10, 14].map((n) => [n ? `Hari ${n}` : "Malam itu juga", after(n)]),
    });
    add("Kejadian", "Tamu yang terlewat", "Buka buku catatan sesudah tamat, lalu pilih seorang tamu. Simpanan yang asli tidak berubah", null, {
      words: "akhir ending ulang tamu buku catatan guts fran tenma cahara andrew ashley",
      picks: untold.map((g) => [nameOf(g.id), () => {
        const own = [g.met, ...g.quests.flatMap((id) => [id, `case-${id}`, `go-${id}`, `told-${id}`, `${id}-on`])];
        // Semua yang wajib sudah dijalani, kecuali apa pun tentang tamu ini.
        const past = stateAt("main", 0).state.flags.filter((k) => !own.includes(k));
        mark(past);
        after(3, () => show("people"))();
        mark([], own);
      }]),
    });
    const ANTAR = { tile: "Fikri dan Pak Ramli: ubin", ride: "Bang Zul dan Yusri: pelanggan", tab: "Hamdan dan Naufal: kopi", bench: "Nenek dan Pak Usman: bangku", goat: "Rosna dan Dian: kambing", sit: "Kak Mutia dan Pak Ramli: lutut", thumb: "Laila dan Nenek: foto", late: "Pak Karim dan Wening: laci" };
    for (const [key, q] of Object.entries(THREADS))
      add("Kejadian", `Antarwarga: ${ANTAR[key]}`, "Berjalan sendiri. Sebas tetap bebas", null, {
        words: "teman pertemanan persahabatan benang warga npc",
        picks: q.parts.map((_, n) => [`Bagian ${n + 1}`, () => {
          mark(["pro", "s-cat", ...(key === "late" ? ["pk"] : [])], ["posted"]);
          t.set("fri", 0);
          box.go(q.at);
          const at = spotOf(key, n);
          setTimeout(() => (box.put(at.x + 40, at.y + 26), stage(t, key, n)), 900);
        }]),
      });
    for (const v of visits()) {
      const comes = (repeat) => () => {
        mark(["pro", "s-cat", "has-map", "pk", `met-${v.id}`, `name-${v.id}`, `gift-${v.id}`, ...(repeat ? [`came-${v.id}`] : [])], ["posted", ...(repeat ? [] : [`came-${v.id}`, `brave-${v.id}`])]);
        t.set("fri", 0);
        const at = repeat ? v.up : v.at;
        if (t.sceneId === at) box.go(at === "street" ? "home" : "street");
        setTimeout(() => {
          // Whoever is at the door is there before he is.
          if (at === "home") {
            invite(t, v.id, repeat);
            return void box.go(at);
          }
          box.go(at);
          setTimeout(() => {
            invite(t, v.id, repeat);
            setTimeout(() => {
              const p = t.stage.find((q) => q.mute && q.id === v.id);
              if (p) box.put(p.x + 46, p.y + 16);
            }, 700);
          }, 700);
        }, 700);
      };
      add("Kejadian", `Datang sendiri: ${nameOf(v.id)}`, v.at === "home" ? "Ke pintu kamar. Boleh tidak dibuka" : PLACES[v.at], null, {
        words: "teman pertemanan persahabatan kunjungan warga berkunjung",
        picks: [["Pertama kali", comes(false)], ...(v.again ? [["Kebiasaan sesudahnya", comes(true)]] : [])],
      });
    }
    add("Kejadian", "Surat di bawah pintu", "Butuh Pak Karim sudah pernah menulis. Yang diselipkan surat Bang Zul", () => {
      mark(["pro", "came-rider", "met-cook", "brave-cook"], ["posted"]);
      t.set("mail", "cook");
      box.go("home");
      setTimeout(() => box.put(256, 300), 700);
    }, { words: "pos surat kiriman" });
    add("Kejadian", "Antarwarga: kabar yang terlewat", "Dekati Kak Mutia di jalan. Ia menceritakan yang tidak dilihat Sebas", () => {
      mark(["pro", "met-nurse"], ["posted"]);
      t.set("benang", { tile: { n: 1, at: 0, saw: [], owe: 0 } });
      if (t.sceneId !== "street") box.go("street");
      const who = t.people().find((q) => q.id === "nurse");
      if (who) box.put(who.x + 50, who.y + 14);
    }, { words: "gosip npc" });
    for (const e of box.roads) add("Kejadian", `Di jalan: ${ROADS[e.id] || e.id}`, PLACES[e.at], () => box.encounter(e), { words: `road ${e.id}` });
    for (const [id, o] of Object.entries(OUTINGS))
      add("Kejadian", `Jalan bareng: ${nameOf(id)}`, o.title, () => (o.scene && t.sceneId !== o.scene && box.go(o.scene), spend(id)), { words: "outing" });
    for (const id of Object.keys(TABLES)) add("Kejadian", `Duduk bareng: ${nameOf(id)}`, "", () => (id === "nenek" && t.sceneId !== "street" && box.go("street"), spend(id)), { words: "main" });
    for (const [id, o] of Object.entries(FILMS)) add("Kejadian", `Film: ${o.title}`, id, () => film(id), { words: "cutscene" });
    for (const e of box.errands) add("Kejadian", `Selingan: ${e.id}`, PLACES[e.at], () => box.encounter(e, true), { words: "errand" });
    for (const [id, n] of Object.entries(PANELS)) add("Kejadian", `Buka: ${n}`, id, () => show(id), { words: "permainan panel" });
    for (const c of claims) add("Kejadian", `Klaim: ${c.claim}`, c.place, () => show(c.id), { words: `${c.id} cv` });
    for (const o of t.scene.props || []) add("Kejadian", `Di sini: ${t.verb(o) || o.id}`, o.id, () => (box.put(o.x, o.y + 8), use(`prop:${o.id}`)), { words: "benda pakai" });

    add("Keadaan", "Kedekatan Lyusha", "", null, {
      words: "bond kucing cat",
      picks: ["biasa", "mengikuti", "menjaga", "memilih"].map((n, i) => [n, () => t.set("paw", { ...t.vars.paw, n: 0, ate: 0, play: 0, ...NEEDS[i - 1] })]),
    });
    add("Keadaan", "Whiskas di saku", `${Number(t.vars.whiskas) || 0}`, null, { words: "makan kucing", picks: [0, 1, 2].map((n) => [`${n}`, () => t.set("whiskas", n), (Number(t.vars.whiskas) || 0) === n]) });
    for (const id of Object.keys(friends)) {
      const steps = ["met", "name", "brave"].map((k) => `${k}-${id}`);
      const n = steps.findIndex((k) => !f.has(k));
      add("Keadaan", `Kedekatan ${nameOf(id)}`, "", null, {
        words: `${id} teman bond`,
        picks: LEVELS.map((l, i) => [l, () => mark(steps.slice(0, i), steps.slice(i)), (n < 0 ? 3 : n) === i]),
      });
    }
    add("Keadaan", "Sebas berani", `${Number(t.vars.nerve) || 0} dari 8`, null, { words: "nerve nyali", picks: [0, 3, 5, 8].map((n) => [`${n}`, () => t.set("nerve", n), (Number(t.vars.nerve) || 0) === n]) });
    add("Keadaan", "Bagian hari Jumat", "Diterapkan sambil main; untuk lompat bersih pakai tab Cerita", null, {
      words: "fri friday",
      picks: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n ? `${n}` : "bukan", () => t.set("fri", n), (Number(t.vars.fri) || 0) === n]),
    });
    const spin = (spec) => () => (moment(spec), setTimeout(() => redraw((n) => n + 1), 400));
    add("Suara", "Kembali ke lagu tempat ini", `Sekarang: ${nowPlaying() || "hening"}`, spin(null), { words: "musik berhenti stop", stay: true });
    add("Suara", "Hening", "", spin(""), { words: "musik diam", stay: true });
    for (const id of scores.filter(themed))
      add("Suara", `Tema ${nameOf(id)}`, id, null, {
        words: "musik lagu tokoh karakter",
        picks: [["Asing", "0"], ["Kenal", "1"], ["Percaya", "2"], ["Obrolan dekat", "2~"], ["Dari balik pintu", "2|"]].map(([n, how]) => [n, spin(id + how)]),
      });
    for (const id of scores.filter((x) => !themed(x))) add("Suara", `Lagu: ${DAYTUNES[id] || PLACES[id] || id}`, id, spin(id), { words: "musik", stay: true });
    for (const [id, name] of Object.entries(FLOORS)) add("Suara", `Langkah di: ${name}`, id, null, { words: "sfx kaki jalan sepatu lantai", picks: Object.entries(SHOES).map(([who, n]) => [n, walks(id, who)]) });
    for (const [id, name] of Object.entries(HITS)) add("Suara", `Pukulan ke: ${name}`, "Tiga kali, makin berat, lalu tumbang", null, { words: "sfx pukul serang lawan musuh impact", picks: Object.entries(TOOLS).map(([by, n]) => [n, beats(id, by)]) });
    for (const id of airs) add("Suara", `Suasana: ${SKY[id] || id}`, solo() === id ? "Sedang diputar sendirian. Klik lagi untuk berhenti" : "", () => solo(solo() === id ? null : id), { words: "sfx cuaca hujan angin", stay: true });
    for (const id of [...Object.keys(SOUNDS), ...soundbook.filter((x) => !SOUNDS[x])]) add("Suara", `Bunyi: ${SOUNDS[id] || id}`, id, () => play(id), { words: "sfx efek", stay: true });
    for (const [k, v] of Object.entries(t.vars))
      if (typeof v !== "object") add("Keadaan", `${k} = ${v}`, "Ketik nama = nilai di kotak cari untuk mengubahnya", () => (setText(`${k} = `), field.current?.focus()), { words: "angka var", stay: true });
    return list;
  };

  const q = text.trim().toLowerCase();
  const found = useMemo(() => (open && playing ? lines() : []), [open, playing, tab, q, t?.sceneId, said, box.chosen, box.pals.length, box.weather, box.hour, box.safe, box.weak, box.foes?.length, progress.flags, progress.vars, nowPlaying()]);
  const words = q.replace(/^#/, "").split(/\s+/).filter(Boolean);
  let rows = [];
  let grouped = false;
  const change = text.match(/^\s*([\w-]+)\s*=\s*(.+)$/);
  if (isCode(text))
    rows = [{ id: "code", name: "Buka kode ini", hint: "Kembali ke keadaan di dalam kode", run: async () => {
      const s = await fromCode(text);
      if (!s) return setSaid("Kodenya tidak lengkap.");
      snapshot("sebelum kode");
      replace(s);
    } }];
  else if (change) {
    const [, k, raw] = change;
    rows = [{ id: "set", name: `Ubah ${k} jadi ${raw}`, run: () => {
      let v = raw;
      try {
        v = JSON.parse(raw);
      } catch {}
      t.set(k, v);
    } }];
  } else if (q.startsWith("#"))
    rows = [...new Set([...known(), ...Object.keys(friends).flatMap((id) => [`met-${id}`, `name-${id}`, `brave-${id}`, `with-${id}`, `gift-${id}`]), ...(t?.flags || []), ...(/^#[\w~-]+$/.test(q) ? [text.trim().slice(1)] : [])])]
      .filter((id) => words.every((w) => id.toLowerCase().includes(w)))
      .sort()
      .slice(0, 80)
      .map((id) => ({ id: `#${id}`, name: id, picks: [["belum", () => mark([], [id]), !t.flags.has(id)], ["sudah", () => mark([id]), t.flags.has(id)]] }));
  else if (q) {
    const score = (l) => (words.every((w) => l.name.toLowerCase().includes(w)) ? 0 : 1);
    rows = found.filter((l) => words.every((w) => `${l.tab} ${l.name} ${l.hint || ""} ${l.words || ""}`.toLowerCase().includes(w))).sort((a, b) => score(a) - score(b));
  } else {
    grouped = tab === "Cerita";
    rows = found.filter((l) => l.tab === tab);
  }
  const press = (l) => {
    if (!l.run) return;
    if (l.tab) recent.add(l.id);
    l.run();
    redraw((n) => n + 1);
    if (!l.stay) back();
  };
  const w = playing && t ? box.where() : null;
  const again = moments().find((m) => m.why === "sebelum adegan");

  if (!open)
    return (
      <button type="button" className="uji-tab" onClick={() => setOpen(true)}>
        Ruang uji
      </button>
    );
  const Row = (l) => (
    <li key={l.id} className={l.picks ? "has-picks" : undefined}>
      {l.run ? (
        <button type="button" onClick={() => press(l)}>
          <b>{l.name}</b>
          {l.hint && <small>{l.hint}</small>}
        </button>
      ) : (
        <>
          <b>{l.name}</b>
          {l.hint && <small>{l.hint}</small>}
        </>
      )}
      {l.picks && (
        <span className="uji-picks">
          {l.picks.map(([n, run, on]) => (
            <button key={n} type="button" aria-pressed={on === undefined ? undefined : Boolean(on)} onClick={sleepy(run)}>
              {n}
            </button>
          ))}
        </span>
      )}
    </li>
  );
  return (
    <aside className="uji" aria-label="Ruang uji" onKeyDown={(e) => e.stopPropagation()}>
      <header>
        <strong>Ruang uji</strong>
        <small>{w ? `${PLACES[w.scene] || w.scene} ${w.x},${w.y} · ${WEATHER[w.wx] || w.wx} · ${Math.floor(w.hour)}:${String(Math.floor((w.hour % 1) * 60)).padStart(2, "0")}` : "Memuat"}</small>
        <button type="button" onClick={() => (setOpen(false), back())} aria-label="Tutup panel">
          Tutup
        </button>
      </header>
      <div className="uji-bar">
        <button type="button" aria-pressed={box.paused} onClick={sleepy(() => (box.paused = !box.paused))}>
          {box.paused ? "Lanjut" : "Jeda"}
        </button>
        {box.paused && (
          <button type="button" onClick={() => (box.steps += 1)}>
            1 langkah
          </button>
        )}
        {[0.25, 0.5, 1, 2, 4].map((n) => (
          <button key={n} type="button" aria-pressed={box.speed === n} onClick={sleepy(() => (box.speed = n))}>
            {n}x
          </button>
        ))}
      </div>
      <div className="uji-bar">
        <button type="button" disabled={!again} onClick={() => replace(again.state)}>
          Ulang adegan
        </button>
        <button type="button" onClick={sleepy(box.skipCut)}>
          Lewati adegan
        </button>
        <button type="button" aria-pressed={box.ghost} onClick={sleepy(() => (box.ghost = !box.ghost))}>
          Tembus dinding
        </button>
        <button type="button" aria-pressed={box.drop === "sebas"} onClick={sleepy(() => (box.drop = box.drop ? null : "sebas"))}>
          Pindah ke…
        </button>
      </div>
      <input
        ref={field}
        type="search"
        value={text}
        placeholder="Cari apa saja: hutan, badai, Ciri, satai…"
        aria-label="Cari di ruang uji"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && rows[0]) press(rows[0]);
          if (e.key === "Escape") text ? setText("") : back();
        }}
      />
      {said && (
        <p role="status" className="uji-said">
          {said}
          <button type="button" onClick={() => setSaid("")}>
            Oke
          </button>
        </p>
      )}
      {!q && (
        <nav>
          {TABS.map((n) => (
            <button key={n} type="button" aria-pressed={tab === n} onClick={() => setTab(n)}>
              {n}
            </button>
          ))}
        </nav>
      )}
      <div className="uji-list">
        {!q && tab === "Cerita" && !quest && (
          <section>
            <h3>Tidak mengikuti misi apa pun</h3>
          </section>
        )}
        {!q && tab === "Cerita" && quest && (
          <section>
            <h3>{quest.title}</h3>
            <div className="uji-picks">
              <button type="button" onClick={() => teleport(goal)}>
                Ke tempatnya
              </button>
              <button type="button" onClick={() => fill(quest.id, now(quest.id, p) + 1)}>
                Selesaikan langkah ini
              </button>
              <button type="button" onClick={() => fill(quest.id)}>
                Selesaikan misi ini
              </button>
            </div>
          </section>
        )}
        {!q && tab === "Titik" && (
          <Points
            onSave={(name) => (savePoint({ name, when: Date.now(), state: state() }), setSaid("Tersimpan."), redraw((n) => n + 1))}
            onDrop={(name) => (dropPoint(name), redraw((n) => n + 1))}
            onOpen={(s) => (snapshot("sebelum titik"), replace(s))}
            onCopy={copy}
          />
        )}
        {!q && tab !== "Titik" && <Recent found={found} render={Row} />}
        {grouped ? (
          <ul>
            {all.map((m) => (
              <li key={m.id} className="uji-quest">
                <button type="button" aria-expanded={grown === m.id} onClick={() => setGrown(grown === m.id ? null : m.id)}>
                  <b>{m.title}</b>
                  <small>
                    {over(m.id, p) ? "selesai" : `${m.steps.length} langkah`}
                    {m.from ? `, ${m.from}` : ""}
                  </small>
                </button>
                {grown === m.id && (
                  <ol>
                    {m.steps.map((s, i) => (
                      <li key={i}>
                        <button type="button" onClick={() => jump(m.id, i)}>
                          {s.text}
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <ul>{rows.slice(0, !q && tab === "Suara" ? 400 : 90).map(Row)}</ul>
        )}
        {q && !rows.length && <p>Tidak ketemu. Coba kata lain, atau # di depan untuk mencari tanda cerita, misalnya #met.</p>}
      </div>
    </aside>
  );
}

function Recent({ found, render }) {
  const rows = recent.get().map((id) => found.find((l) => l.id === id)).filter(Boolean).slice(0, 4);
  if (!rows.length) return null;
  return (
    <section>
      <h3>Terakhir dipakai</h3>
      <ul>{rows.map(render)}</ul>
    </section>
  );
}

function Points({ onSave, onDrop, onOpen, onCopy }) {
  const [name, setName] = useState("");
  const real = (() => {
    try {
      return JSON.parse(localStorage.getItem("audit-progress-v1"));
    } catch {
      return null;
    }
  })();
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(name.trim() || `Titik ${points().length + 1}`);
          setName("");
        }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama titik" aria-label="Nama titik" />
        <button type="submit">Simpan di sini</button>
      </form>
      <ul>
        {points().map((x) => (
          <li key={x.name} className="has-picks">
            <b>{x.name}</b>
            <small>{ago(x.when)}</small>
            <span className="uji-picks">
              <button type="button" onClick={() => onOpen(x.state)}>
                Buka
              </button>
              <button type="button" onClick={() => onDrop(x.name)}>
                Hapus
              </button>
            </span>
          </li>
        ))}
      </ul>
      <section>
        <h3>Salin dan pindah</h3>
        <div className="uji-picks">
          <button type="button" onClick={onCopy}>
            Salin kode keadaan
          </button>
          {real?.flags?.length > 0 && (
            <button type="button" onClick={() => onOpen(real)}>
              Ambil dari simpanan asliku
            </button>
          )}
          <a href={location.pathname}>Kembali ke game asli</a>
        </div>
      </section>
      <section>
        <h3>Diingat sendiri</h3>
        <ul>
          {moments().map((m) => (
            <li key={m.when}>
              <button type="button" onClick={() => onOpen(m.state)}>
                <b>{m.name}</b>
                <small>
                  {m.why}, {ago(m.when)}
                </small>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
