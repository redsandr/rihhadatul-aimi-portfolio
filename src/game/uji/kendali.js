// Ruang uji: kendali langsung atas kota yang sedang berjalan. Semuanya dipasang
// dari luar, di atas satu Town, jadi mesin gamenya sendiri tidak tahu apa-apa
// tentang ini dan versi online tidak membawanya.
import { WAVES, bout } from "../town/fight.js";
import { regroup } from "../town/band.js";
import { ERRANDS } from "../town/errands.js";
import { ROAD } from "../town/road.js";
import { startle } from "../town/nature.js";

const HOOKS = ["act", "duck", "pace", "puppet", "tick", "actors", "paint", "over", "action"];

export function kendali(t, { snapshot }) {
  if (t.box) return t.box;
  const own = Object.fromEntries(["update", "hour", "blocked", "direct", "company", "enter", "fighting"].map((k) => [k, t[k].bind(t)]));
  const box = (t.box = {
    speed: 1,
    paused: false,
    steps: 0,
    weather: "",
    hour: null,
    ghost: false,
    safe: false,
    weak: false,
    pals: [],
    drop: null,
  });

  t.update = (dt) => {
    if (box.paused) {
      if (!box.steps) return;
      box.steps--;
      return own.update(1 / 60);
    }
    if (box.weather && t.trip) t.trip.weather = box.weather;
    const all = dt * box.speed;
    const n = Math.max(1, Math.ceil(all / 0.05));
    for (let i = 0; i < n; i++) own.update(all / n);
    const f = t.scene.state?.fight;
    if (f && !f.over) {
      if (box.safe) Object.assign(f, { hp: f.full, breath: Math.max(f.breath, 2) });
      if (box.weak) for (const h of [...f.foes, f.boss]) if (h?.hp > 1) h.hp = 1;
    }
    if ((box.since = (box.since || 0) + dt) > 45 && t.mode === "play" && !t.cut) {
      box.since = 0;
      snapshot("tiap 45 detik");
    }
  };
  t.hour = () => box.hour ?? own.hour();
  // Di luar, kotanya terkunci di malam hari sampai Jumat. Jam yang dipilih membukanya.
  const { get: sunny } = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t), "sunny");
  Object.defineProperty(t, "sunny", {
    configurable: true,
    get() {
      if (box.hour === null || !t.scene.outdoor) return sunny.call(t);
      return { ...t.wx, day: t.wx.day * (1 - Math.min(1, t.wx.gold)), gold: 0 };
    },
  });
  // Hanya langkahnya sendiri yang tembus. Orang lain tetap memakai jalan.
  t.blocked = (x, y, wide) => {
    if (box.ghost && wide === undefined && Math.hypot(x - t.me.x, y - t.me.y) < 14) {
      const bg = typeof t.scene.bg === "function" ? t.scene.bg(t.scene.state, t) : t.scene.bg;
      return x < 4 || y < 4 || x > (t.scene.w || bg.width) - 4 || y > (t.scene.h || bg.height) - 2;
    }
    return own.blocked(x, y, wide);
  };
  // Tiap adegan diingat dari sesaat sebelum mulai, supaya bisa diulang.
  t.direct = (play) => {
    if (!t.cut && t.mode === "play") snapshot("sebelum adegan");
    own.direct(play);
  };
  t.enter = (id, from) => {
    unring();
    own.enter(id, from);
    if (t.mode === "play") snapshot("masuk");
  };
  for (const s of Object.values(t.scenes)) {
    const { forecast } = s;
    s.forecast = (...a) => box.weather || forecast?.apply(s, a);
  }
  // Siapa pun yang sedang bertarung digambar oleh pertarungannya.
  const fighting = (id) => Boolean(t.scene.state?.fight?.mates?.some((m) => m.id === id));
  t.fighting = (id) => fighting(id) || own.fighting(id);
  // Beberapa orang boleh ikut sekaligus.
  t.extra = () => (box.pals.length ? box.pals.filter((id) => !fighting(id)) : null);
  t.company = () => {
    const first = box.pals.find((id) => !t.stage.some((p) => p.id === id));
    if (!box.pals.length || t.mode !== "play") return own.company();
    if (!first || fighting(first)) return null;
    if (t.pal?.id !== first) {
      const at = t.free(t.me.x + 26, t.me.y + 4);
      t.pal = { id: first, sheet: sheetOf(first), ...at, homeX: 7, face: "down", step: 0, wait: 0, pal: true, hailed: true, reach: 27 };
    }
    return t.pal;
  };

  // ------------------------------------------------------------------- orang
  const native = (id) => {
    for (const s of Object.values(t.scenes)) {
      const p = s.people.find((q) => q.id === id);
      if (p) return p;
    }
    return null;
  };
  const sheetOf = (id) => {
    try {
      return t.guest(id) || native(id)?.sheet;
    } catch {
      return native(id)?.sheet;
    }
  };
  // Kalau orangnya memang di sini, ia yang dipindah. Kalau tidak, ia didatangkan.
  const bring = (id, x, y) => {
    // Tanpa tempat yang ditunjuk: di sampingnya, di celah yang masih kosong.
    const gaps = [34, -34, 68, -68, 102, -102, 136, -136].map((dx) => t.free(t.me.x + dx, t.me.y + 2));
    const others = t.people().filter((p) => p.id !== id);
    const at = x !== undefined ? t.free(x, y) : gaps.find((g) => others.every((p) => Math.hypot(p.x - g.x, p.y - g.y) > 24)) || gaps[0];
    if (id === "cat") return Object.assign(t.stray, at, { way: null, inside: null });
    const here = t.people().find((p) => p.id === id);
    if (here) return Object.assign(here, at, { base: { ...at }, trek: null, way: null, sit: null, above: 0 });
    const { frames, talk, homeX } = native(id) || {};
    return t.actor(id, at.x, at.y, { frames, talk, homeX: homeX ?? 3, base: { ...at }, led: false, play: undefined, guest: true });
  };
  const send = (id) => {
    box.pals = box.pals.filter((x) => x !== id);
    t.stage = t.stage.filter((p) => p.id !== id);
    if (t.pal?.id === id) t.pal = null;
    delete t.band?.[id];
    if (t.people().some((p) => p.id === id)) t.naps[id] = Infinity;
  };
  const walk = (id) => {
    delete t.naps[id];
    t.stage = t.stage.filter((p) => p.id !== id);
    box.pals = [...box.pals.filter((x) => x !== id), id];
  };

  // ------------------------------------------------------------------- lawan
  let undo = null;
  function unring() {
    if (!undo) return;
    undo();
    undo = null;
  }
  // Gelanggang yang sama dengan di hutan, tetapi di sekitar tempat ia berdiri.
  const fight = (kinds, how = "pack-uji") => {
    if (t.mode !== "play") return;
    unring();
    t.dismount();
    t.endTrip();
    t.endCut();
    const { scene } = t;
    const s = scene.state;
    WAVES["pack-uji"] = [kinds];
    const over = (line) => {
      t.after(1.6, () => {
        if (s.fight !== f) return;
        unring();
        t.think(line);
      });
    };
    const ring = bout({
      at: [t.me.x, t.me.y],
      win: () => (t.on.sound("win"), over("(Ruang uji) Menang.")),
      lose: () => over("(Ruang uji) Kalah."),
      thrown: () => over("(Ruang uji) Pedangnya lepas. Di cerita, adegannya mulai di sini."),
    });
    const f = ring.start(t, how, 0);
    const was = Object.fromEntries(HOOKS.filter((k) => Object.hasOwn(scene, k)).map((k) => [k, scene[k]]));
    // Isi tempatnya tetap digambar, tetapi tanpa pertarungan ini di dalamnya.
    const calmly = (k, args) => {
      const now = s.fight;
      s.fight = null;
      try {
        return was[k]?.apply(scene, args);
      } finally {
        s.fight = now;
      }
    };
    Object.assign(scene, {
      act: (q) => ring.swing(q, f),
      action: () => "Swing",
      duck: (q, _, kind) => ring.duck(q, f, kind),
      pace: () => ring.pace(f),
      puppet: () => true,
      tick(q, _, dt) {
        ring.tick(q, f, dt);
        if (s.fight) ring.show(q, f);
      },
      actors: (...a) => [...(calmly("actors", a) || []), ...ring.actors(f, a[1], a[2])],
      paint(g, ox, oy, q) {
        calmly("paint", [g, ox, oy, q]);
        ring.paint(g, ox, oy, q, f);
      },
      over(g, q) {
        calmly("over", [g, q]);
        ring.sparks(g, q, f);
        ring.veil(g, q, f);
      },
    });
    s.fight = f;
    undo = () => {
      for (const k of HOOKS) delete scene[k];
      Object.assign(scene, was);
      s.fight = null;
      regroup(t, f);
      t.vitals(null);
      t.me.act = null;
    };
  };
  const calmDown = () => {
    if (undo) return unring();
    const s = t.scene.state;
    if (!s?.fight) return;
    s.fight = null;
    s.wait = 8;
    t.vitals(null);
  };

  // ---------------------------------------------------------------- kejadian
  const at = (scene, then) => {
    t.endTrip();
    t.endCut();
    if (scene && t.sceneId !== scene) t.swap(scene);
    then();
  };
  const encounter = (e, errand) =>
    at(e.at, () => {
      t.way = { e, cue: 0, met: true, errand };
      t.way.run = e.play(t, t.way);
      t.wayHop = t.hop;
    });

  Object.assign(box, {
    bring,
    send,
    walk,
    fight,
    calmDown,
    encounter,
    roads: ROAD,
    errands: ERRANDS,
    go(id, x, y) {
      t.endTrip();
      t.endCut();
      t.swap(id);
      if (x !== undefined) box.put(x, y);
    },
    put(x, y) {
      t.stand();
      t.stop();
      Object.assign(t.me, box.ghost ? { x, y } : t.free(x, y));
      t.gather();
      t.snap();
    },
    skipCut() {
      t.endCut();
      t.endTrip();
      // Adegan yang dilewati saat gelap tidak sempat menyalakan lampunya lagi.
      t.dim = 0;
    },
    thunder() {
      t.on.sound("thunder");
      t.wx.glow = 1;
      startle(t);
    },
    // Langitnya langsung jadi, tanpa menunggu awannya datang.
    sky(kind) {
      box.weather = kind;
      if (kind) t.wx.begun = false;
    },
    where: () => ({ scene: t.sceneId, x: Math.round(t.me.x), y: Math.round(t.me.y), wx: t.wx?.kind, hour: t.hour(), cut: Boolean(t.cut) }),
  });

  // Klik kanan: ia pindah ke situ. Dengan Shift: orang yang dipilih yang pindah.
  const point = (e) => {
    const r = t.view.getBoundingClientRect();
    return t.world(e.clientX - r.left, e.clientY - r.top);
  };
  t.view.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (t.mode !== "play") return;
    const p = point(e);
    if (e.shiftKey && box.chosen) bring(box.chosen, p.x, p.y);
    else box.put(p.x, p.y);
  });
  // Di HP tidak ada klik kanan: ketukan berikutnya yang dipakai.
  t.view.addEventListener(
    "pointerdown",
    (e) => {
      if (!box.drop || e.button) return;
      e.stopImmediatePropagation();
      const p = point(e);
      const { drop } = box;
      box.drop = null;
      if (drop === "sebas") box.put(p.x, p.y);
      else bring(drop, p.x, p.y);
      box.dropped?.();
    },
    true,
  );
  return box;
}
