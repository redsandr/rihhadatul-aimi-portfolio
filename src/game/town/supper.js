// Who walks up to the stall, where they sit, and the song that gets longer,
// and then shorter.
import { laid, SONG } from "../supper.js";
import { isMet } from "../bonds.js";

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
  sp1: ["ciri", "courier", "guard"],
  sp2: ["ciri", "nenek", "sebastian", "student", "courier", "nurse", "guard"],
  sp3: ["ciri", "nenek", "sebastian", "fisher", "courier", "nurse", "student", "ashley", "andrew", "guts", "barista"],
  sp4: ["nenek", "courier", "guard", "nurse", "fisher", "sebastian"],
  sp5: ["theresa", "nenek", "sebastian", "ashley", "fran", "andrew", "fisher", "courier", "guts", "tenma", "nurse", "student"],
  sp6: ["nenek", "courier", "fisher", "guard", "nurse"],
};
// They have to have got as far as this street first.
const HERE = { ashley: "case-flat", andrew: "case-flat", fran: "case-fran", guts: "guts-fed", tenma: "tenma-met", sebastian: "seb-met" };
const comes = (t, id, must) => must.includes(id) || (HERE[id] ? on(t, HERE[id]) : isMet(id, t.flags));
// Anybody with something to say in the talk has to be sitting there.
const SAYS = { sp1: ["ciri", "courier", "guard"], sp2: ["ciri", "nenek", "sebastian", "student", "nurse"], sp3: ["ciri", "nenek", "sebastian", "fisher"], sp4: ["nenek", "courier", "guard"], sp5: ["theresa", "nenek", "sebastian", "ashley", "fran"], sp6: ["nenek", "courier", "fisher"] };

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

export function supper(id) {
  return function* (t) {
    const cook = t.people().find((p) => p.id === "cook");
    const crowd = {};
    let n = 0;
    const seated = CAST[id].filter((who) => comes(t, who, SAYS[id])).map((who) => {
      const spot = who === "ciri" || (who === "theresa" && !on(t, "ciri-met")) ? [...HERS, 1] : SEATS[n++];
      return [who, spot];
    }).filter(([, spot]) => spot);
    const walks = seated.map(([who, [x, y]]) => {
      const old = t.people().find((p) => p.id === who);
      // From wherever they were, but nobody walks in from the far end of town.
      const side = x < 870 ? -1 : 1;
      const from = old && Math.abs(old.x - 880) < 330 ? old : { x: 880 + side * 330, y: 330 + (x % 5) * 6 };
      const p = (crowd[who] = t.actor(who, from.x, from.y, { sit: null }));
      return t.goes(p, x, y - (y > 400 ? 0 : -14), 96);
    });
    yield all([...walks, t.goes(t.me, MINE[0], MINE[1] + 18, 92)]);
    for (const [who, [x, y, sits]] of seated) {
      const p = crowd[who];
      if (sits) Object.assign(p, { x, y, sit: "front", step: 0, way: null });
      p.face = sits ? "down" : t.toward(p, { x: 870, y: 410 });
    }
    t.sit(MINE[0], MINE[1], "front");
    if (id !== "sp6") for (const p of Object.values(crowd)) if (p.sit) p.eat = "sate";
    t.look = { x: 862, y: 392 };
    t.on.sound("sit");
    t.on.flag(`${id}-on`);
    yield id === "sp6" || id === "sp4" ? 2.4 : 0.9;
    yield t.hears("cook");
    yield () => !t.held;
    if (!on(t, id)) return leave(t, crowd);
    yield 0.6;
    yield* SINGS[id](t, cook, crowd);
    yield 1;
    leave(t, crowd);
  };
}
const leave = (t, crowd) => {
  t.stage = t.stage.filter((p) => !Object.values(crowd).includes(p));
  t.stand();
};
const SINGS = {
  *sp1(t, cook, { ciri, guard }) {
    yield* sing(t, cook, "cook");
    yield 0.8;
    yield t.says(guard, "... That was very good. I’ll have to put it in the log.", "shy");
    yield t.says(ciri, "Is there a second verse?", "curious");
    yield t.says(cook, "She never got to it. There was always a customer.", "warm");
  },
  *sp2(t, cook, { ciri, nenek }) {
    yield t.says(ciri, "I’ve got one! I made it up in the forest! Do the start!", "excited");
    yield* sing(t, cook, "cook", [2, 3]);
    yield* sing(t, ciri, "ciri");
    yield 0.6;
    yield t.says(nenek, "“Tide” doesn’t go with a garden, child.", "calm");
    yield t.says(ciri, "It does if you’re LATE!", "laughing");
    yield t.says(t.me, "I hummed. Nobody noticed. I noticed.");
  },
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
export const called = (t) => (t.sceneId === "street" && !t.bike.on && Math.hypot(t.me.x - 880, (t.me.y - 370) * 1.2) < 120 ? laid(t.know()) : null);
export const supperCue = { at: "street", when: (t) => Boolean(called(t)), play: function* (t) { const s = called(t); if (s) yield* plays[s.id](t); } };
