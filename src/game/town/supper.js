// Who walks up to the stall, where they sit, and the song that gets longer,
// and then shorter.
import { laid, SONG } from "../supper.js";
import { isMet } from "../bonds.js";
import { pays, reads, sits, SPOTS } from "./surat.js";
import { breaks } from "./malam/cangkir.js";
import { passes } from "./malam/kursi.js";
import { tells } from "./pagi/bilang.js";

const on = (t, f) => t.flags.has(f);
const all = (walks) => {
  const left = new Set(walks);
  return (dt) => {
    for (const w of [...left]) if (w(dt)) left.delete(w);
    return !left.size;
  };
};
// Hers is the red chair; his is the one next to it.
const HERS = [896, 388];
const MINE = [930, 388];
// Round the grill and along the kerb. The first ones to come get a seat.
const SEATS = [[836, 414, 1], [800, 436, 1], [870, 440, 1], [908, 440, 1], [966, 420, 1], [762, 444, 1], [1040, 408], [672, 424], [1022, 442, 1], [644, 408], [1066, 428]];
const CAST = {
  sp3: ["ciri", "nenek", "sebastian", "fisher", "courier", "nurse", "student", "ashley", "andrew", "guts", "barista"],
  sp4: ["nenek", "courier", "guard", "nurse", "fisher", "sebastian"],
  sp5: ["theresa", "nenek", "sebastian", "ashley", "fran", "andrew", "fisher", "courier", "guts", "tenma", "nurse", "student"],
  sp6: ["nenek", "courier", "fisher", "guard", "nurse"],
  bl: ["nenek", "sebastian", "courier", "fran", "tenma", "guts", "ashley", "nurse", "andrew", "cahara", "guard"],
};
// They have to have got as far as this street first.
const HERE = { ashley: "case-flat", andrew: "case-flat", fran: "fr", guts: "guts-fed", tenma: "tenma-met", sebastian: "seb-met", cahara: "case-dungeon" };
const comes = (t, id, must) => must.includes(id) || (HERE[id] ? on(t, HERE[id]) || (/^(ashley|andrew)$/.test(id) && on(t, "tape-off")) : isMet(id, t.flags));
// Anybody with something to say in the talk has to be sitting there.
const SAYS = { sp3: ["ciri", "nurse", "nenek", "sebastian", "fisher", "ashley", "andrew", "student", "courier"], sp4: ["nenek", "courier", "guard"], sp5: ["theresa", "nenek", "sebastian", "courier"], sp6: ["nenek", "courier", "fisher"], bl: ["nenek", "sebastian", "courier"] };

// Four lines of eight. It's in G, and it doesn't hurry.
const TUNE = [
  [392, 440, 494, 494, 440, 392, 440, 494],
  [587, 494, 440, 392, 440, 330],
  [392, 440, 494, 494, 587, 659, 587, 494],
  [440, 494, 440, 392, 330, 392],
];
export function* sing(t, p, who, lines = [0, 1, 2, 3], slow = 1) {
  for (const i of lines) {
    p === t.me ? t.think(SONG[who][i]) : t.speak(p, SONG[who][i], "warm");
    t.show(p, "note");
    for (const f of TUNE[i]) {
      t.on.sound("note", f);
      yield 0.3 * slow;
    }
    yield 0.45 * slow;
  }
}
function* hum(t, lines, slow = 1.15) {
  for (const i of lines) {
    for (const f of TUNE[i]) {
      t.on.sound("note", f / 2);
      yield 0.3 * slow;
    }
    yield 0.4;
  }
}

// ------------------------------------------------------------- they gather
// Nobody is simply there. The cook shouts down the street, and they put down
// what they were doing and come, one after the other, while he can see it.
const DOORS = { ashley: [1400, 240], andrew: [1400, 240], student: [928, 240], barista: [928, 240], sebastian: [928, 240], theresa: [544, 240], fran: [1400, 240], tenma: [1460, 300], guts: [1460, 310] };
const STALL = { x: 880, y: 370 };
const CHAIR = { x: MINE[0], y: MINE[1] + 18 };
const SHOUT = {
  sp3: "Bang Sebas! We’ve run out of CHAIRS! Come and stand in the way!",
  sp4: "Bang Sebas. ... I’ve got it warm. If you’re passing.",
  sp5: "EVERYBODY’S here, Bang Sebas! I counted! I counted TWICE!",
  sp6: "Bang Sebas. ... The chairs are out.",
  bl: "Bang Sebas! Nobody’s gone HOME yet! Come and not go home!",
};
const guestsOf = (t, id) => {
  let n = 0;
  // Whoever is out with him tonight eats with him tonight.
  const pal = t.company()?.id;
  return [...new Set(pal ? [...CAST[id], pal] : CAST[id])]
    .filter((who) => who === pal || comes(t, who, SAYS[id]))
    .map((who) => [who, id === "sp3" && SPOTS[who] ? SPOTS[who] : who === "ciri" || (who === "theresa" && !on(t, "ciri-met")) ? [...HERS, 1] : SEATS[n++]])
    .filter(([, spot]) => spot);
};
const settles = (t, p, [x, y, sits]) => {
  if (sits) Object.assign(p, { x, y, sit: "front", step: 0, way: null, moving: false });
  p.face = sits ? "down" : t.toward(p, { x: 870, y: 410 });
  p.home = true;
};
const place = ([x, y]) => [x, y - (y > 400 ? 0 : -14)];
const ready = (f) => f && f.guests.filter((g) => g.p?.home).length >= Math.ceil(f.guests.length * 0.6);
const off = (t) => {
  const f = t.feast;
  t.feast = null;
  if (f?.hop === t.hop) t.stage = t.stage.filter((p) => !f.guests.some((g) => g.p === p));
};
export function gathering(t, dt) {
  const f = t.feast;
  if (f && (f.hop !== t.hop || t.mode !== "play")) off(t);
  if (t.sceneId !== "street" || t.mode !== "play" || t.cut || t.pending) return;
  const laidNow = laid(t.know())?.id;
  const id = CAST[laidNow] && laidNow;
  if (f && (f.id !== id || t.trip)) return off(t);
  if (!f) {
    if (!id || t.trip || Math.abs(t.me.x - STALL.x) > 640) return;
    // He has been and gone: they're where he left them.
    const again = t.feastAt?.id === id && t.feastAt.hop !== t.hop;
    t.feastAt = { id, hop: t.hop };
    t.feast = { id, hop: t.hop, k: again ? 60 : 0, guests: guestsOf(t, id).map(([who, spot], i) => ({ who, spot, at: again ? 0 : 1.6 + i * 0.7 })) };
    if (!again) {
      const cook = t.people().find((p) => p.id === "cook");
      if (cook) t.after(0.6, () => t.feast && !t.cut && t.cry(cook, [SHOUT[id]]));
    }
    return;
  }
  f.k += dt;
  const again = f.k > 60 && !f.guests[0].p;
  for (const g of f.guests) {
    if (f.k < g.at || g.p?.home) continue;
    const to = place(g.spot);
    if (!g.p) {
      const old = t.people().find((p) => p.id === g.who);
      const from = again ? { x: to[0], y: to[1] } : old ? t.free(old.x, old.y + (old.sit ? 14 : 0)) : t.free(...(DOORS[g.who] || [g.spot[0] < STALL.x ? 40 : 1460, 306]));
      g.p = t.actor(g.who, from.x, from.y, { sit: null });
      if (!again && !old) t.on.sound("door");
      if (again) settles(t, g.p, g.spot);
      continue;
    }
    if (!g.near) {
      g.near = t.walk(g.p, t.free(...to), dt, 88);
      continue;
    }
    // The last bit is between other people's knees: straight to the chair.
    const [x, y] = g.spot[2] ? g.spot : to;
    const [dx, dy] = [x - g.p.x, y - g.p.y];
    const d = Math.hypot(dx, dy);
    const go = Math.min(d, 62 * dt);
    if (d > 1.2 && !t.reduced) {
      Object.assign(g.p, { x: g.p.x + (dx / d) * go, y: g.p.y + (dy / d) * go, moving: true, step: (g.p.step || 0) + go });
      g.p.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
      continue;
    }
    settles(t, g.p, g.spot);
  }
}
// The one that's his.
export const chair = {
  id: "his-chair", x: CHAIR.x, y: CHAIR.y, reach: 40, first: true, mark: [MINE[0], MINE[1] - 34],
  verb: "Sit down with them",
  gone: (s, t) => !ready(t.feast) || Boolean(t.cut || t.trip),
  act: (s, t) => {
    t.direct(supper(t.feast.id));
    return ["step", ""];
  },
};

export function supper(id) {
  return function* (t) {
    const cook = t.people().find((p) => p.id === "cook");
    const crowd = {};
    const here = t.feast?.guests || [];
    t.feast = null;
    const walks = guestsOf(t, id).map(([who, spot]) => {
      const g = here.find((q) => q.who === who);
      const p = (crowd[who] = g?.p || t.actor(who, undefined, undefined, { sit: null }));
      if (p.home) return () => true;
      const go = t.goes(p, ...place(spot), 104);
      return (dt) => go(dt) && (settles(t, p, spot), true);
    });
    yield all([...walks, t.goes(t.me, CHAIR.x, CHAIR.y, 92)]);
    t.sit(MINE[0], MINE[1], "front");
    const eats = () => {
      for (const p of Object.values(crowd)) if (p.sit) p.eat = "sate";
    };
    if (!/^sp[456]$/.test(id)) eats();
    t.look = { x: 862, y: 392 };
    t.on.sound("sit");
    t.on.flag(`${id}-on`);
    if (id === "sp3") yield* sits(t, { cook, ...crowd });
    yield id === "sp6" || id === "sp4" ? 2.4 : 0.9;
    if (id === "sp4") {
      yield* passes(t);
      eats();
      yield 1.4;
    }
    if (id === "sp5") {
      yield t.says(crowd.theresa, "I’ve only got the one knife, and I’ve left it at home. Would you?", "shy");
      yield* breaks(t);
      eats();
      yield 1.2;
    }
    if (id === "bl") yield* tells(t, { cook, ...crowd });
    else {
      yield t.hears("cook");
      yield () => !t.held;
    }
    if (on(t, id) && SINGS[id]) {
      // An empty chair needs a while. The next one isn’t laid until he’s been away.
      t.set("fed", 0);
      yield 0.6;
      if (id === "sp3") yield* pays(t, { cook, ...crowd });
      yield* SINGS[id](t, cook, crowd);
      yield 1;
      // That one doesn't end with the song.
      if (id === "sp3") return void (yield* reads(t, { cook, ...crowd }));
    }
    // They get up one at a time, and each of them walks home.
    t.look = null;
    const leaving = Object.values(crowd);
    for (const p of leaving) {
      if (p.sit) Object.assign(p, t.free(p.x, p.y + 12), { sit: null, eat: null, above: 0 });
      t.on.sound("cloth");
      t.stage = t.stage.filter((q) => q !== p);
      t.settle(0);
      yield leaving.length > 5 ? 0.35 : 0.55;
    }
    t.stand();
  };
}
// The first time, everybody comes on their own: see ramai.js. The song is this one.
export function* SINGS_SP2(t, cook, { ciri, nenek }) {
  yield* sing(t, cook, "cook");
  yield 0.6;
  yield t.says(ciri, "I’ve got one for that! I’ve got one NOW! Do the start again!", "excited");
  yield* sing(t, cook, "cook", [0]);
  yield* sing(t, ciri, "ciri");
  yield 0.6;
  yield t.says(nenek, "“Tide” doesn’t go with a garden, child.", "calm");
  yield t.says(ciri, "It does if you’re LATE!", "laughing");
  yield t.says(t.me, "I hummed. Nobody noticed. I noticed.");
  if (t.catHere && !t.catHome) {
    yield 0.8;
    yield t.says(cook, "Who’s had the last stick?", "surprised");
    yield 0.6;
    t.show(t.stray, "note");
    yield t.says(ciri, "She’s not even hiding it.", "laughing");
  }
}
const SINGS = {
  *sp3(t, cook, { ciri }) {
    yield* sing(t, cook, "cook", [0, 1, 2, 3]);
    yield* sing(t, ciri, "ciri", [0, 1, 2]);
    // Everybody has the last line by now.
    for (const p of t.stage) if (p !== ciri) t.show(p, "note");
    yield* sing(t, ciri, "ciri", [3]);
    yield 1.4;
    yield t.says(ciri, "Again tomorrow?", "warm");
    yield 1.6;
    yield t.says(t.me, "Tomorrow. ... Yeah.");
  },
  *sp4(t, cook) {
    yield* sing(t, cook, "cook", [0, 1, 2, 3], 1.2);
    // Four lines long, exactly. Nobody fills it.
    yield 5.5;
    t.on.sound("fire");
    yield t.says(cook, "... That’s where she goes.", "sad");
    yield 1.6;
  },
  *sp5(t, cook, { theresa }) {
    yield* sing(t, cook, "cook", [0, 1, 2, 3]);
    yield* hum(t, [0, 1]);
    yield t.says(theresa, "And then somebody’s missing. All right. I’ll go after her.", "calm");
    yield* sing(t, theresa, "theresa", [0, 1, 2, 3], 1.1);
    yield 2.4;
    yield t.says(cook, "It’s “can wait”.", "surprised");
    yield t.says(theresa, "Is it?", "calm");
    yield 1.8;
    t.think("She was looking at my pocket.");
    yield 2.6;
    yield t.says(theresa, "Come and sit down afterwards. At mine. I’ll put two cups out.", "warm");
    yield 1.4;
  },
  *sp6(t, cook, { nenek }) {
    yield* sing(t, cook, "cook", [0, 1, 2, 3], 1.25);
    yield 2.6;
    // Hers. He's never sung in front of anybody.
    yield* sing(t, t.me, "ciri", [0, 1], 1.35);
    yield 1.4;
    yield t.says(nenek, "Go on, nak.", "warm");
    yield* sing(t, t.me, "ciri", [2, 3], 1.45);
    yield 3;
    yield t.says(cook, "... Same time tomorrow?", "warm");
    yield 1.2;
    t.think("There’s a tomorrow. I keep forgetting there’s a tomorrow.");
    yield 3;
  },
};
const plays = Object.fromEntries(Object.keys(CAST).map((id) => [id, supper(id)]));
