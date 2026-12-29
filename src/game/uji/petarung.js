// Pemain otomatis untuk pertarungan. Dia melihat apa yang dilihat pemain: tanda
// di atas kepala musuh, tombol yang menyala, dan jarak. Dia tidak curang, jadi
// kalau dia menang, orang juga bisa menang.
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const WAYS = ["KeyA", "KeyD", "KeyW", "KeyS"];

// `slip` 0 berarti rapi, 0.3 berarti hampir sepertiga reaksinya terlambat.
export function petarung(t, { slip = 0 } = {}) {
  const own = t.update;
  const log = { menang: 0, jatuh: 0, tangkis: 0, tahan: 0, elak: 0, pukul: 0, makan: 0, plester: 0, detik: 0, kena: 0 };
  let hold = 0;
  let wait = 0;
  let hp = null;
  let seen = null;
  let missed = new WeakMap();
  const go = (x, y) => {
    for (const k of WAYS) t.keys.delete(k);
    if (Math.abs(x) > 0.35) t.keys.add(x < 0 ? "KeyA" : "KeyD");
    if (Math.abs(y) > 0.35) t.keys.add(y < 0 ? "KeyW" : "KeyS");
  };
  const still = () => go(0, 0);
  const block = (sec) => {
    t.duck("block");
    hold = sec;
  };
  // Satu lengah per serangan, bukan satu per gambar.
  const late = (h) => {
    const key = `${h.mode}`;
    const old = missed.get(h);
    if (old?.key === key && old.at > t.time - 1.2) return old.miss;
    const miss = Math.random() < slip;
    missed.set(h, { key, at: t.time, miss });
    return miss;
  };
  const fight = (f, dt) => {
    const { me } = t;
    if (f !== seen) {
      seen = f;
      hp = f.hp;
      f.auto = log;
    }
    if (f.hp < hp) log.kena += hp - f.hp;
    hp = f.hp;
    log.detik += dt;
    wait -= dt;
    if (hold > 0 && (hold -= dt) <= 0) t.duck("unblock");
    if (f.save && !f.save.done) {
      still();
      if (f.save.at > 1.02) t.swing();
      return;
    }
    if (f.duo || f.roll > 0 || f.hop > 0) return;
    const all = [...f.foes.filter((h) => h.up === undefined || h.up >= 1), ...(f.boss && !f.boss.gone ? [f.boss] : [])];
    const by = [...all].sort((a, b) => dist(a, me) - dist(b, me));
    const lesson = f.lesson;
    if (lesson?.part === 2) return go((lesson.gap.x - me.x) / 14, (lesson.gap.y - me.y) / 14);
    // Yang datang lebih dulu, baru yang lain.
    const coming = by.filter((h) => (h.sign === "hold" || h.sign === "dodge") && dist(h, me) < 150);
    const dash = by.find((h) => /dash|leap|sweep|slam/.test(h.mode || "") && dist(h, me) < 90);
    const under = f.falls?.find((q) => q.clock < 0.45 && dist(q, me) < 30);
    const away = (h) => {
      const d = dist(h, me) || 1;
      const side = (t.time | 0) % 2 ? 1 : -1;
      go((me.x - h.x) / d + ((me.y - h.y) / d) * side * 0.8, (me.y - h.y) / d - ((me.x - h.x) / d) * side * 0.8);
      if (wait > 0) return;
      t.duck("roll");
      log.elak++;
      wait = 0.35;
    };
    if (under) return away(under);
    const h = coming[0];
    if (h && !late(h)) {
      if (h.sign === "dodge") {
        if ((h.clock ?? 0) < 0.35) return away(h);
      } else if (f.stick || f.bare) {
        if (dist(h, me) < 70 && (h.clock ?? 0) < 0.3) return away(h);
      } else if ((h.clock ?? 0) < 0.05 && dist(h, me) < 90 && !f.guard && !(f.broken > 0)) {
        still();
        return block(0.5);
      }
    } else if (dash && !f.guard && dash.sign !== "dodge" && !late(dash) && !(f.broken > 0) && !(f.stick || f.bare)) return block(0.35);
    if (f.guard) return;
    if (f.hp <= Math.max(1, f.full - 3) && Number(t.vars.plaster) > 0 && !(f.rest > 0)) {
      t.duck("patch");
      log.plester++;
    } else if (f.hp <= Math.max(2, f.full - 4) && ["sate", "bread", "fishmeal"].some((k) => Number(t.vars[k]) > 0) && !(f.rest > 0)) {
      t.duck("eat");
      log.makan++;
    }
    if (f.kind === "duel") return by[0] && dist(by[0], me) < 80 ? go((me.x - by[0].x) / 40, (me.y - by[0].y) / 40) : still();
    if (f.mates.length && f.meter >= 100) t.duck("call");
    const q = by.find((x) => x !== f.boss || x.mode === "reel") || by[0];
    if (!q) return still();
    const d = dist(q, me);
    if (q === f.boss && q.mode !== "reel") {
      // Dia bukan untuk dikejar. Tunggu di jarak yang bisa ditangkis.
      return d < 60 ? go((me.x - q.x) / d, (me.y - q.y) / d) : still();
    }
    if (d > 34 || Math.abs(q.y - me.y) > 16) go((q.x - me.x) / Math.max(12, d * 0.6), (q.y - me.y) / 10);
    else still();
    if (d < 48 && wait <= 0 && !(f.rest > 0)) {
      if (q.sign === "break") t.duck("strike");
      else t.swing();
      log.pukul++;
      wait = 0.12;
    }
  };
  t.update = function (dt) {
    const s = t.scene.state;
    if (t.drill?.duck) {
      if (s.drill?.due && !s.drill.me.guard) t.drill.duck("block");
    } else if (s?.fight && !s.fight.over && !s.fight.won && !t.cut) fight(s.fight, dt);
    else if (seen) {
      still();
      if (hold > 0) t.duck("unblock");
      hold = 0;
      seen = null;
    }
    return own.call(t, dt);
  };
  const { sound } = t.on;
  t.on.sound = (id, ...more) => {
    if (id === "parry") log.tangkis++;
    else if (id === "block") log.tahan++;
    else if (id === "lose") log.jatuh++;
    else if (id === "win") log.menang++;
    return sound?.call(t.on, id, ...more);
  };
  return {
    log,
    off() {
      t.update = own;
      t.on.sound = sound;
      still();
    },
  };
}
