// Two ways out that aren't. The mill is behind the television, and that is the
// only way in. By road he can see it from the crossroad, and he can walk towards
// it for as long as he likes: it only ever goes round.
import { sprite } from "./brush.js";

const on = (t, f) => t.flags.has(f);
const near = (t, id, r = 260) => t.people().find((p) => p.id === id && Math.hypot(p.x - t.me.x, p.y - t.me.y) < r);
// How often he has tried this one before now.
const tried = (t, id) => {
  const n = Number(t.vars[id]) || 0;
  t.set(id, n + 1);
  return n;
};
function* over(t, place) {
  t.wipe(() => {
    place();
    t.snap();
  });
  yield () => !t.pending;
  yield 0.9;
}
const stands = (p, x, y, face) => p && Object.assign(p, { x, y, face, step: 0, moving: false, way: null });

// ------------------------------------------------------- east of the crossroad
const WITH = {
  ciri: [["me", "I went straight on."], ["curious", "So did I. We’ve just walked past that hut again."], ["calm", "That isn’t a road. Somebody’s only drawn one."]],
  theresa: [["curious", "That’s your crossroad again. I can see my own roof from here!"], ["me", "I went straight on."], ["calm", "It’s never done that when I’m by myself. ... We’ll go in through your box, then."]],
  nurse: [["calm", "This is where we were. We haven’t got time for this road, Sebas."]],
};
const ALONE = ["I went straight on. I’m sure I went straight on.", "The same hut. It hasn’t moved. I have."];
export function* east(t) {
  const { me } = t;
  const pal = t.company();
  const n = tried(t, "timur");
  if (!n) {
    me.face = "right";
    t.look = { x: 690, y: 210 };
    yield 0.9;
    yield t.says(me, "... I know that wheel.");
    t.look = null;
  }
  const go = [t.goes(me, 748, 300, 70), pal && t.goes(pal, 724, 304, 70)].filter(Boolean);
  yield (dt) => go.map((f) => f(dt)).every(Boolean);
  yield* over(t, () => {
    stands(me, 48, 306, "right");
    stands(pal, 26, 310, "right");
  });
  yield t.goes(me, 92, 306, 70);
  if (pal && !on(t, `round-${pal.id}`)) {
    for (const [mood, line] of WITH[pal.id] || []) yield mood === "me" ? t.says(me, line) : t.says(pal, line, mood);
    if (WITH[pal.id]) t.on.flag(`round-${pal.id}`);
  } else if (!pal && ALONE[n]) yield t.says(me, ALONE[n]);
}

// ----------------------------------------------------------- the mill's gate
const GATE = ["Out by the gate, and in by the gate. I didn’t even turn round.", "Still only goes round."];
export function* gate(t) {
  const { me } = t;
  const n = tried(t, "gerbang");
  yield t.goes(me, 16, 306, 70);
  yield* over(t, () => stands(me, 20, 306, "right"));
  yield t.goes(me, 62, 306, 70);
  if (GATE[n]) yield t.says(me, GATE[n]);
  const her = !n && near(t, "theresa");
  if (!her) return;
  t.look = { x: (me.x + her.x) / 2, y: her.y + 24 };
  yield t.says(her, "You do that every time. I walk to market by that gate, and it’s never once brought me back.", "curious");
  yield t.says(me, "Maybe it knows you.");
  yield t.says(her, "I should hope so. I painted it.", "laughing");
}

// ------------------------------------------- how small it is from over there
const hut = sprite(20, 17, (s) => {
  for (let i = 0; i < 7; i++) s.r(7 - i, 1 + i, i * 2 + 1, 1, i % 2 ? "#2c2a3d" : "#262437");
  s.r(2, 8, 11, 9, "#33304a").r(2, 8, 1, 9, "#3f3c59").r(6, 10, 3, 3, "#ffc66d");
});
const TURNS = [0, 1, 2].map((k) =>
  sprite(11, 11, (s) => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      s.r(5 + Math.round(Math.cos(a) * 4.4), 5 + Math.round(Math.sin(a) * 4.4), 1, 1, "#4a4664");
    }
    for (let i = 0; i < 3; i++) {
      const a = ((i + k / 3) / 3) * Math.PI;
      for (let r = -4; r <= 4; r++) s.r(5 + Math.round(Math.cos(a) * r), 5 + Math.round(Math.sin(a) * r), 1, 1, "#4a4664");
    }
  }),
);
export const farMill = (x, y) => (t) => ({
  z: 1,
  draw(g, ox, oy) {
    g.drawImage(hut, x - ox, y - oy);
    g.drawImage(TURNS[t.reduced ? 0 : Math.floor(t.time * 1.6) % 3], x + 11 - ox, y + 6 - oy);
  },
});
