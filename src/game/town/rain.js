// What people do when it rains. Nobody stands in it for no reason: they know
// where the nearest awning is, they own an umbrella or they don't, and a
// thunderstorm is a different matter from a drizzle.
import { dry, ROOFS } from "./roofs.js";
import { load } from "./bawaan.js";
import { habit } from "./habits.js";
import { canvas, INK } from "./brush.js";
import { arc, elbow, fist, frame, limb } from "./hands.js";

const on = (t, id) => t.flags.has(id);
const spot = (x, y, more) => ({ x, y, face: "down", ...more });

export { dry, ROOFS, sheltered } from "./roofs.js";
export function nearestDry(scene, p) {
  let best = null;
  for (const [a, b, c, d] of ROOFS[scene]?.floor || []) {
    const x = Math.max(a + 8, Math.min(c - 8, p.x));
    const y = Math.max(b + 8, Math.min(d - 4, p.y));
    const far = Math.hypot(x - p.x, y - p.y);
    if (!best || far < best.far) best = { x, y, far };
  }
  return best;
}

// Where everybody goes. (town, level 1 rain or 2 storm) => a place, or null to
// stay put. Whoever isn't listed has a reason to stand in it, or a roof already.
const taken = (t) => on(t, "r1-on") && !on(t, "r2-on");
export const HIDE = {
  street: {
    // The grey umbrella is hers. Until it comes back, she waits under the awning.
    nurse: (t, n) => (n > 1 || !BROLLY.nurse[1](t) ? spot(1030, 230, { pace: 96 }) : null),
    // Rain never stopped him. Lightning, with a parcel, is another thing.
    courier: (t, n) => (n > 1 ? spot(616, 230, { pace: 150 }) : null),
    guard: (t, n) => (n > 1 ? spot(664, 232, { pace: 84, face: "left" }) : null),
    // A long rod by the sea, in a thunderstorm. Even he can count to that.
    fisher: (t, n) => (n > 1 ? spot(642, 231, { pace: 62 }) : null),
    nenek: (t, n) => (n < 2 ? null : taken(t) ? spot(488, 232, { pace: 52 }) : spot(446, 218, { sit: "bench", pace: 52 })),
    driver: (t, n) => (n > 1 ? spot(812, 231, { pace: 104 }) : null),
    photographer: (t, n) => (n > 1 ? spot(996, 234, { pace: 92, face: "right" }) : null),
    // He doesn't run. He walks faster than most people run.
    sebastian: (t, n) => (n ? spot(872, 231, { pace: 88, cover: true }) : null),
    ciri: (t, n) => (n > 1 && !on(t, "r1-on") ? spot(516, 232, { pace: 120 }) : null),
    andrew: (t, n) => (n > 1 ? spot(1350, 228, { pace: 104 }) : null),
    // Rain is the best thing that has happened to her all week.
    ashley: (t, n) => (n > 1 ? spot(1378, 228, { pace: 96 }) : spot(1392, 292, { pace: 130, dance: true })),
  },
  // Under the boarding house, all of them, or under their own bit of roof.
  lane: {
    barista: (t, n) => (n ? spot(462, 452, { pace: 70, face: "left" }) : null),
    guard: (t, n) => (n ? spot(300, 212, { pace: 90, face: "right" }) : null),
    courier: (t, n) => (n ? spot(352, 452, { pace: 140, face: "right" }) : null),
    cook: (t, n, p) => (p?.home === "b" ? spot(66, 448, { pace: 96 }) : null),
  },
  crossroad: {
    keeper: () => spot(152, 266, { pace: 92 }),
  },
  hill: {
    // Not under the tree when there's lightning. She knows what falls from the sky.
    stars: (t, n) => (n > 1 ? null : spot(568, 274, { pace: 70, face: "left" })),
    keeper: (t, n) => (n > 1 ? null : spot(600, 276, { pace: 92, face: "left" })),
  },
};

// What they shout on the way, when he's near enough to hear it.
export const SAY = {
  nurse: ["[tired] Of course. Of COURSE. Tonight.", "[tired] Twelve hours dry and then this."],
  courier: ["[scared] It says KEEP DRY! It says it on all four sides!", "[worried] I can get wet. She can't. She's a parcel."],
  guard: ["[worried] Orderly! Everybody shelter ORDERLY!", "[scared] The hat! Mind the hat!"],
  fisher: ["Hm. That one was close.", "Rod down. I'm old, not stupid."],
  nenek: ["[smug] I said rain. Nobody listens to a knee.", "[calm] I'm not running. The rain can wait for me."],
  driver: ["[scared] Not the seat! I just dried the seat!", "[worried] Even I'm not taking me anywhere in this."],
  photographer: ["[scared] Me, fine. The camera, no.", "[excited] Lightning! ... From under a roof. Lightning from under a roof."],
  sebastian: ["[tired] There goes the cigarette.", "[calm] Rain. It always waits until I've parked."],
  ciri: ["[calm] That's not a storm. But I'll stand here with you.", "[curious] Do they always run from water here?"],
  andrew: ["[worried] Ashley. In. Now.", "[tired] Under the roof. No, all of you under the roof."],
  ashley: ["[excited] Andy! ANDY! It's coming from the SKY!", "[laughing] I'm not cold! I'm WASHED!"],
  keeper: ["[worried] In, in, in! They smell terrible when they're wet!", "[tired] Ten goats in one hut. Here we go."],
  stars: ["[sad] Every star I had, gone in one cloud.", "[calm] They're still up there. They just drew the curtain."],
  "ciri-supper": ["[laughing] Take the plates! Run!", "[excited] The food first, Sebas. Then you."],
};
// Greetings in the wet, instead of the usual ones.
export const WET = {
  cook: ["[excited] Under the canvas! Coals hate rain and so do I!", "[laughing] Wet customers get the crispy ones. House rule."],
  nurse: ["[tired] If I catch a cold I have to nurse myself.", "[worried] You're soaked. Stand here. Nurse's orders."],
  courier: ["[worried] Can't stop! It's getting in the corners!", "[scared] Is my label running? Tell me it's not running."],
  guard: ["[smug] The bag is for the hat. I'm waterproof.", "[calm] Nobody robs a street in this weather. I checked."],
  fisher: ["Hm. The fish don't mind.", "Same water. Different direction."],
  nenek: ["[warm] Come under, nak. This one's wide enough for two.", "[worried] No umbrella? Your mother would phone me."],
  driver: ["[happy] Umbrella ojek, Bang! Same price, no engine!", "[excited] Dry to your door! Two thousand! For you, two thousand!"],
  photographer: ["[happy] Look down. There's a whole second street.", "[excited] Everybody hides exactly when it gets beautiful."],
  sebastian: ["[tired] Washes off everything except the paperwork.", "[calm] Rain's good. It means nobody's following you. Or they're wet."],
  ciri: ["[calm] Where I come from this is a dry summer.", "[curious] You could just get wet. It stops hurting after a minute."],
  andrew: ["[tired] She'll be ill tomorrow and it'll be my fault.", "[calm] I'm holding this over nobody. I noticed. Thank you."],
  ashley: ["[laughing] You're getting wet too! That makes us friends!", "[smug] Andy says I'll catch something. I hope it's a frog."],
  keeper: ["[tired] Breathe through your mouth. Trust me.", "[laughing] They voted. The hut is theirs. I'm the guest."],
  stars: ["[calm] Listen. That's the sky, being close for once.", "[sad] I put her blanket on the telescope. I can be wet."],
  theresa: ["[warm] Come under the eaves, you'll dissolve.", "[happy] Good for the flour, bad for the washing. Come here."],
};
// Said to somebody who is holding an umbrella, and whose umbrella it is.
export const COVERED = {
  nurse: "[surprised] That's a nice umbrella. That's a VERY familiar umbrella.",
  nenek: "[smug] Grey, bent at the third rib. I know whose that is, nak.",
  driver: "[sad] You've got your own. There goes my evening.",
  guard: "[curious] New umbrella? Any receipt for that umbrella?",
  ciri: "[curious] You carry a small roof. That's clever. That's very clever.",
  ashley: "[excited] Lend it to me! I'll only jump off ONE thing!",
};
// Overheard while everybody is squeezed under the same roof.
const wet = Object.assign((k) => k.wet > 0, { wet: true });
const storm = Object.assign((k) => k.wet > 1, { wet: true });
const also = (f, id) => Object.assign((k) => f(k) && k.flags.has(id), { wet: true });
export const RAINY = {
  street: [
    [storm, `fisher: Hm.
      courier: [scared] Is that a good hm?
      fisher: It counted four. Between the light and the noise.
      courier: [worried] Is FOUR good?
      fisher: Hm.`],
    [storm, `nurse: [tired] Your hand's shaking.
      driver: [shy] It's the thunder. It sounds like my exhaust.
      nurse: [warm] Count with me. In, four. Out, four.
      driver: [calm] ... Out, four. Do you do this for everybody?`],
    [wet, `driver: [excited] Umbrella ojek! Umbrella ojek!
      nurse: [curious] How much to the ward?
      driver: [shy] For you? ... I'd just walk you.`],
    [wet, `nenek: [warm] Sit closer, you stubborn man. It's a big umbrella.
      fisher: I'm wet already.
      nenek: [smug] Forty years you've been saying that.`],
    [wet, `cook: [worried] The coals! Somebody blow on the coals!
      cook: [laughing] ... I'm somebody. I'll blow on the coals.`],
    [storm, `guard: [calm] One, two, three... that's everybody. Nobody missing.
      fisher: You counted yourself twice.
      guard: [shy] It's a big responsibility.`],
    [storm, `nenek: [warm] When I was small this roof had a hole, right there.
      guard: [curious] What did you do about it?
      nenek: [laughing] We put my brother under it.`],
    [wet, `ashley: [excited] Andy, open your mouth! It's free!
      andrew: [tired] It's fallen past eleven roofs, Ashley.
      ashley: [laughing] Then it's SEASONED!`],
    [wet, `sebastian: [calm] You're wasting that umbrella.
      nurse: [sad] I would, if I still had one.
      sebastian: [tired] ... That's a case, actually. I'd take that case.`],
    [storm, `photographer: [excited] Nobody move. Nobody MOVE. That's the whole street in one picture.
      sebastian: [calm] I blinked.
      photographer: [happy] You always blink. It's the honest one.`],
    [also(wet, "r1-on"), `ciri: [laughing] I've eaten on a battlefield. This is much wetter.
      sebas: It's my front step. Welcome, I suppose.
      ciri: [warm] Then I've been to your house now. Nobody can take that back.`],
    [also(wet, "r1-on"), `cook: [excited] Leave the table! It's had worse! Save the sauce!
      ciri: [smug] I've got the sauce.`],
  ],
  lane: [
    [wet, `cook: [excited] Everybody under! There’s room! There’s always room!
      student: [shy] There’s only two stools.
      cook: [laughing] I don’t sit!`],
    [wet, `guard: [worried] Water on the stairs. Going down.
      nenek: [calm] That’s the usual direction, nak.`],
  ],
  crossroad: [
    [wet, `keeper: [tired] Eight, nine, ten. And one elbow. Whose elbow?
      sebas: Mine. Sorry. Room for one more?`],
  ],
};

// ------------------------------------------------------------- in the hand
const picture = (w, h, draw) => {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  draw((x, y, a, b, color) => { g.fillStyle = color; g.fillRect(x, y, a, b); }, g);
  return c;
};
const DRAW = {
  // A plastic bag over the cap, knotted at the back.
  bag: () => picture(26, 13, (r) => { r(5, 1, 16, 2, "#dfe8ee"); r(3, 3, 20, 6, "#c9d6e0b0"); r(2, 8, 22, 2, "#eef4f8"); r(22, 9, 3, 3, "#eef4f8"); r(8, 3, 4, 2, "#ffffff"); }),
};
const art = {};
// Dark side, cloth, light side, and a stripe for the ones that are for hire.
const CLOTH = {
  grey: ["#45465a", "#666778", "#898a92"],
  red: ["#6b2430", "#a8352a", "#d97056"],
  black: ["#1d1724", "#2f2b3a", "#4a4658"],
  cloth: ["#5b4a4a", "#8f765f", "#d8c19a"],
  hire: ["#2f6a62", "#3f8a7a", "#6fb8a0", "#f0c04a"],
};
const BROLLY = {
  sebas: ["grey", (t) => on(t, "umbrella") && !on(t, "umbrella-back")],
  // Not while it's on his workbench.
  nurse: ["grey", (t) => on(t, "umbrella-back") && !(on(t, "nurse-hurt") && !on(t, "gift-nurse"))],
  nenek: ["red"],
  photographer: ["black"],
  archivist: ["black"],
  andrew: ["black"],
  stars: ["cloth"],
  driver: ["hire"],
  theresa: ["cloth", (t) => t.company()?.id === "theresa"],
};
const HATS = { guard: "bag" };

// A hat stays on under a roof. It goes on with a small tug.
export function hat(p, t) {
  const kind = HATS[p.id];
  const want = Boolean(kind && t.open && t.wx.rain >= 0.25);
  if (!kind) return null;
  const s = (p.hat ||= { k: want ? 1 : 0, at: t.time });
  const dt = Math.min(0.1, Math.max(0, t.time - s.at));
  if (t.time - s.at > 1 || t.reduced) s.k = want ? 1 : 0;
  s.at = t.time;
  s.k = Math.max(0, Math.min(1, s.k + (want ? dt : -dt) * 3.2));
  if (!s.k) return null;
  const up = s.k < 1 ? Math.round((1 - s.k) * 12) : 0;
  return { img: (art[kind] ||= DRAW[kind]()), x: p.x, y: p.y - (p.sit ? 37 : 46) - up, z: p.y + (p.above || 0) + 0.3 };
}

// ------------------------------------------------- an arm that is busy with it
const OPENING = 0.95;
const CLOSING = 1.35;
const smooth = (k) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
const span = (t, a, b) => (t - a) / (b - a);
// It jumps open, a little too far, and settles.
const spring = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2);
// What somebody's right hand is doing about the rain, or null.
export function grip(p, t, id = p.id) {
  if (p.gripped === t.time) return p.grip;
  p.gripped = t.time;
  p.grip = null;
  if (p.haul) return (p.grip = { kind: "haul" });
  const free = p.sheet?.arm && !p.sheet.small && !p.lying && !p.eat;
  const thing = free && !p.sit && (p.load || (p === t.me && t.mode === "play" && load(t)));
  if (thing) return (p.grip = { kind: thing.hangs ? "hang" : "load", img: thing });
  if (!free || !t.open) return (p.brolly = null);
  const wet = t.wx.rain >= 0.25;
  const roof = dry(t.sceneId, p.x, p.y);
  // One umbrella, two people: he holds it, and she has her hands free.
  const shared = t.trip?.brolly ? t.trip.share : null;
  const own = p === shared ? null : shared && id === "sebas" ? BROLLY.nurse : BROLLY[id];
  if (own) {
    const want = p.lent ? false : shared && id === "sebas" ? true : wet && !roof && (!own[1] || own[1](t));
    let s = p.brolly;
    // Coming into a street where it's already raining, it's already up.
    const cut = !s || t.time - s.at > 1 || s.hop !== t.hop || t.reduced;
    if (cut) s = p.brolly = { way: want ? "open" : "none", t: 9, at: t.time, hop: t.hop };
    s.t += Math.min(0.1, Math.max(0, t.time - s.at));
    s.at = t.time;
    if (want && (s.way === "none" || s.way === "closing")) {
      Object.assign(s, { t: s.way === "none" ? 0 : 0.2, way: "open" });
      t.hear(p, "cloth");
    } else if (!want && s.way === "open") {
      Object.assign(s, { t: 0, way: "closing" });
    } else if (s.way === "closing") {
      if (s.t > 0.7 && !s.shook) {
        s.shook = true;
        t.hear(p, "drops");
      }
      if (s.t > CLOSING) Object.assign(s, { way: "none", shook: false });
    }
    if (s.way !== "none") return (p.grip = { kind: "brolly", way: s.way, t: s.t, cloth: CLOTH[own[0]], mate: shared });
  }
  if (!t.wetness) return (p.grip = p === shared ? null : habit(p, t));
  if (p.sit || p === shared) return null;
  if (id === "courier") return (p.grip = { kind: "parcel" });
  if (id === "ciri" && p.trek && on(t, "r1-sit")) return (p.grip = { kind: "plate" });
  if (roof) return null;
  if (id === "sebastian" && p.trek) return (p.grip = { kind: "paper" });
  // No umbrella, and in a hurry: a hand is better than nothing.
  if ((p.trek && !["ciri", "ashley", "fisher", "guard", "keeper"].includes(id)) || (id === "sebas" && p.moving && t.wetness > 1))
    return (p.grip = { kind: "cover" });
  return null;
}

const DOWN = 1.15; // pointing at the ground, a little ahead
const UP = -Math.PI / 2;
// The umbrella itself. o: how far open. a: which way the pole points.
function canopy(f, [hx, hy], a, o, [dark, base, light, stripe], time, rain, wide = 18) {
  const s = f.along(hx, hy, a);
  // High enough to see who it is.
  const long = 42;
  for (let r = -5; r < long; r++) s(r, 0, 3, INK);
  for (let r = -4; r < long; r++) s(r, 0, 1, r < 0 ? "#785044" : "#aab0bc");
  if (o < 0.06) {
    // Furled: a thin roll of cloth with a strap round it.
    for (let r = 9; r < long; r++) s(r, 0, r > long - 5 ? 4 : 7, INK);
    for (let r = 9; r < long; r++) s(r, 0, r > long - 5 ? 2 : 5, base);
    for (let r = 9; r < long - 4; r++) s(r, -1.5, 1, light);
    for (let r = 9; r < long - 4; r++) s(r, 1.6, 1, dark);
    s(14, 0, 5, stripe || dark);
    s(long + 1, 0, 2, "#c4c8cc");
    return;
  }
  // Rows of cloth across the pole, from the point down to the rim.
  const tall = 20 - 7 * Math.min(1, o);
  const half = (y) => {
    const k = y / tall;
    return (1 - Math.min(1, o)) * (1.5 + k * 2) + o * Math.sqrt(Math.max(0, 1 - (1 - k) ** 2)) * wide;
  };
  for (let y = 0; y <= tall; y += 0.5) for (let x = -half(y) - 1; x <= half(y) + 1; x += 1) s(long - y, x, 2, INK);
  for (let y = 0.5; y < tall; y += 0.5) {
    const h = half(y);
    for (let x = -h; x <= h; x += 1) {
      const k = x / (h || 1);
      const band = stripe && ((k > -0.72 && k < -0.4) || (k > -0.1 && k < 0.2) || (k > 0.52 && k < 0.8));
      s(long - y, x, 1.4, band ? stripe : k < -0.35 ? light : k > 0.45 ? dark : base);
    }
  }
  s(long + 1, 0, 2, INK);
  // Ribs at the rim, and the rain running off them.
  const rim = half(tall);
  for (const k of [-0.66, -0.22, 0.22, 0.66]) s(long - tall, rim * k, 2, dark);
  if (o > 0.9 && rain)
    for (const [i, side] of [-1, 1, -0.55].entries()) {
      const q = (time * (1.3 + i * 0.2) + i * 0.37) % 1;
      const [c, n] = [Math.cos(a), Math.sin(a)];
      const [x, y] = [hx + c * (long - tall) - n * rim * side, hy + n * (long - tall) + c * rim * side];
      f.put(x, y + 1 + q * q * 34, 1, "#cfe0f4");
      f.put(x, y + q * q * 34, 1, "#cfe0f4");
      // And the ones that land on it
      const beat = (time * 2.6 + i * 0.31) % 1;
      if (beat < 0.3) f.put(hx + (i - 1) * 11, hy - long - 1 + Math.abs(i - 1) * 4 - beat * 9, 1, "#e8f2ff");
    }
}
const BOX = (f, x, y) => {
  f.put(x, y, 13, INK);
  f.put(x, y, 11, "#c98a4b");
  for (let i = -5; i <= 5; i++) f.put(x + i, y - 5, 1, "#e6b06c");
  for (let i = -5; i <= 5; i++) f.put(x, y + i, 2, "#8f5f34");
  f.put(x + 3, y + 3, 2, "#a8352a");
};
const PLATE = (f, x, y) => {
  for (let i = -8; i <= 8; i++) f.put(x + i, y, 3, INK);
  for (let i = -7; i <= 7; i++) f.put(x + i, y, 1, "#e9e4d8");
  for (const k of [-4, 0, 4]) for (let i = -2; i <= 2; i++) f.put(x + k + i * 0.8, y - 3 - (k === 0 ? 1 : 0), 2, i % 2 ? "#8f4e2c" : "#a8653a");
};
const PAPER = (f, x, y) => {
  for (let i = -13; i <= 13; i++) f.put(x + i, y + Math.abs(i) * 0.22, 5, INK);
  for (let i = -12; i <= 12; i++) f.put(x + i, y + Math.abs(i) * 0.22, 3, "#d8d2c2");
  for (let i = -10; i <= 10; i++) if (i % 5) f.put(x + i, y + Math.abs(i) * 0.22, 1, "#8a8490");
};
// A woven fan, the kind that belongs to a satay stall.
const FAN = (f, x, y, time) => {
  const s = f.along(x, y, -1.35 + Math.sin(time * 9) * 0.42);
  for (let r = -4; r < 6; r++) s(r, 0, 1, "#785044");
  for (let r = 5; r < 17; r++) for (let w = -6; w <= 6; w++) s(r, w, 2, INK);
  for (let r = 6; r < 16; r++) for (let w = -5; w <= 5; w++) s(r, w, 1.2, (Math.floor(r / 2) + Math.floor((w + 6) / 2)) % 2 ? "#e6c98a" : "#b98d4c");
};
const BROOM = (f, x, y, time) => {
  const swing = Math.sin(time * 3.4);
  const [tx, ty] = [x + 7 + swing * 9, 0];
  const n = Math.hypot(tx - x, ty - y);
  const a = Math.atan2(ty - y, tx - x);
  const s = f.along(x, y, a);
  for (let r = -15; r < n - 8; r++) s(r, 0, 3, INK);
  for (let r = -14; r < n - 8; r++) s(r, 0, 1, "#b98d4c");
  for (let r = n - 9; r < n; r++) for (let w = -(r - n + 11) * 0.55; w <= (r - n + 11) * 0.55; w += 1) s(r, w, 2, Math.round(w + r) % 3 ? "#8f765f" : "#5b4a34");
  // What it pushes ahead of it
  if (swing > 0.2) for (let i = 0; i < 4; i++) f.put(tx + 4 + i * 3 * swing, -1 - ((i * 5 + time * 12) % 6), 1, "#a9bcdc");
};
const CAN = (f, x, y, time) => {
  const s = f.along(x + 4, y + 5, 0.35);
  for (let r = -5; r < 6; r++) s(r, 0, 9, INK);
  for (let r = -4; r < 5; r++) s(r, 0, 7, r < 0 ? "#3f8a7a" : "#2f6a62");
  for (let r = 5; r < 14; r++) s(r, -(r - 5) * 0.35, 2, "#3f8a7a");
  for (let i = 0; i < 7; i++) {
    const q = (time * 1.7 + i / 7) % 1;
    f.put(x + 17 + q * 5 + (i % 3), y + 6 + q * q * (-y - 8), 1, "#bcd6f0");
  }
};
const TORCH = (f, x, y) => {
  const s = f.along(x, y, 0.1);
  for (let r = -4; r < 8; r++) s(r, 0, r > 4 ? 6 : 4, INK);
  for (let r = -3; r < 7; r++) s(r, 0, r > 4 ? 4 : 2, r > 5 ? "#fff3cf" : "#8a8490");
};
const slab = (f, x, y, w, h, color) => {
  for (let i = -w - 1; i <= w + 1; i++) for (let j = -h - 1; j <= h + 1; j++) f.put(x + i, y + j, 1, INK);
  for (let i = -w; i <= w; i++) for (let j = -h; j <= h; j++) f.put(x + i, y + j, 1, color);
};
const NOTE = (f, x, y, time) => {
  slab(f, x + 3, y - 2, 4, 5, "#e9e4d8");
  for (let i = 0; i < 4; i++) for (let k = 0; k < 6 - (i === 3 ? 6 - (Math.floor(time * 3) % 7) : i % 2); k++) f.put(x + k, y - 5 + i * 2, 1, "#8a8490");
  f.put(x - 1 + Math.sin(time * 11), y - 1, 2, "#a8352a");
};
const BOOK = (f, x, y) => {
  slab(f, x + 3, y - 3, 7, 4, "#e9e4d8");
  for (let j = -4; j <= 4; j++) f.put(x + 3, y - 3 + j, 1, "#8a8490");
  for (const s of [-1, 1]) for (let j = -2; j <= 2; j += 2) for (let k = 2; k < 6; k++) f.put(x + 3 + s * k, y - 3 + j, 1, "#b3aca0");
  for (let i = -7; i <= 7; i++) f.put(x + 3 + i, y + 2, 1, "#6b2430");
};
const RAG = (f, x, y, time) => {
  for (let i = -3; i <= 4; i++) f.put(x + i, y + 2 + Math.sin(time * 5 + i) * 1.4, 4, INK);
  for (let i = -3; i <= 4; i++) f.put(x + i, y + 2 + Math.sin(time * 5 + i) * 1.4, 2, i % 3 ? "#d8c19a" : "#a8352a");
};
const KNIT = (f, x, y, time) => {
  const s = f.along(x, y, -0.7 + Math.sin(time * 8) * 0.12);
  const z = f.along(x + 4, y, -2.3 - Math.sin(time * 8) * 0.12);
  for (let r = -2; r < 11; r++) (s(r, 0, 1, "#e9e4d8"), z(r, 0, 1, "#e9e4d8"));
  for (let j = 0; j < 9; j++) for (let i = -3; i <= 6; i++) f.put(x + i, y + 1 + j, 1, (i + j) % 3 ? "#a8352a" : "#d97056");
};
const CAMERA = (f, x, y) => {
  slab(f, x + 1, y - 1, 5, 3, "#3a3646");
  f.put(x + 5, y - 1, 5, INK);
  f.put(x + 5, y - 1, 3, "#7f8fb0");
  f.put(x - 2, y - 5, 2, "#aab0bc");
};
const SPANNER = (f, x, y, time) => {
  const s = f.along(x, y, 0.5 + Math.sin(time * 5) * 0.4);
  for (let r = -2; r < 10; r++) s(r, 0, 3, INK);
  for (let r = -1; r < 9; r++) s(r, 0, 1, "#aab0bc");
  for (const k of [-2, 2]) s(10, k, 2, "#aab0bc");
};
// A net: holes with string round them, and the needle going in and out.
const NET = (f, x, y, time) => {
  for (let j = 0; j < 15; j++)
    for (let i = -7; i <= 7; i++) if ((i + j + 20) % 4 === 0 || (i - j + 20) % 4 === 0) f.put(x + 2 + i * (1 - j * 0.02), y + 1 + j, 1, j % 5 ? "#c9bb9d" : "#8f8270");
  for (let i = -6; i <= 8; i += 7) f.put(x + i, y + 16, 2, "#5d6267");
  f.put(x + Math.sin(time * 5) * 4, y + 2 + Math.cos(time * 5) * 2, 2, "#e9e4d8");
};
// One glass, a cloth going round in it, and the light catching it.
const GLASS = (f, x, y, time) => {
  slab(f, x + 3, y - 5, 3, 5, "#9fc0c8");
  for (let j = -9; j <= -1; j++) f.put(x + 1, y + j, 1, "#e8f6f8"), f.put(x + 6, y + j, 1, "#6f929c");
  for (let i = 0; i < 4; i++) f.put(x + 3 + Math.cos(time * 5 + i) * 2, y - 7 + Math.sin(time * 5 + i) * 2, 3, i % 2 ? "#efe7d6" : "#d2c5ae");
  if (Math.sin(time * 1.4) > 0.8) f.put(x + 5, y - 9, 2, "#ffffff");
};
// Four sticks over the coals, turned all at once.
const TONGS = (f, x, y, time) => {
  const flip = Math.sin(time * 2.6);
  const s = f.along(x, y, 0.35 + flip * 0.25);
  for (let r = -2; r < 13; r++) s(r, -1.6, 2, INK), s(r, 1.6, 2, INK), s(r, -1.6, 1, "#aab0bc"), s(r, 1.6, 1, "#7f8494");
  for (const k of [0, 1, 2]) for (let r = 0; r < 9; r++) f.put(x + 13 + k * 3 + flip, y + 6 + r - 4, r < 6 ? 3 : 1, r > 5 ? "#c9a46a" : (r + k + (flip > 0 ? 1 : 0)) % 3 ? "#8f4e2c" : "#c06a34");
};
// The blade lies across, and the stone goes along it.
const WHET = (f, x, y, time) => {
  const s = f.along(x - 2, y + 3, -0.42);
  for (let r = -8; r < 25; r++) s(r, 0, 5, INK);
  for (let r = -7; r < 0; r++) s(r, 0, 3, "#5a3a2c");
  for (let r = 1; r < 24; r++) s(r, -0.6, 1.6, "#dfe6ee"), s(r, 0.8, 1.4, "#8f98a8");
  s(0, 0, 7, "#a4803a");
  const at = 6 + (Math.sin(time * 3) * 0.5 + 0.5) * 14;
  for (let r = 0; r < 5; r++) s(at + r, -2, 3, INK), s(at + r, -2, 2, "#77716b");
};
const DOUGH = (f, x, y, time) => {
  const k = Math.sin(time * 4);
  for (let i = -8 - k; i <= 8 + k; i++) f.put(x + 2 + i, y + 4, 9 - Math.abs(i) * 0.5 - k, INK);
  for (let i = -7 - k; i <= 7 + k; i++) f.put(x + 2 + i, y + 4, 7 - Math.abs(i) * 0.5 - k, i < -2 ? "#d9c6a4" : "#f0e2c6");
  for (let i = 0; i < 4; i++) f.put(x - 4 + i * 4, y - 3 - ((time * 6 + i * 3) % 6), 1, "#efe7d6");
};
// Where the hand rests while it holds something: front, side and behind.
const SET = {
  net: { front: [-3, -28], side: [9, -28], back: [9, -28] },
  glass: { front: [-4, -33], side: [10, -33], back: [9, -32] },
  tongs: { front: [-8, -27], side: [12, -28], back: [10, -29] },
  whet: { front: [-3, -25], side: [9, -25], back: [9, -26] },
  dough: { front: [-3, -23], side: [10, -23], back: [9, -24] },
  fan: { front: [-6, -37], side: [9, -38], back: [9, -36] },
  blow: { front: [-2, -41], side: [6, -42], back: [6, -40] },
  broom: { front: [-10, -27], side: [10, -27], back: [11, -27] },
  can: { front: [-11, -25], side: [12, -26], back: [12, -26] },
  note: { front: [-3, -28], side: [10, -29], back: [9, -28] },
  book: { front: [-3, -29], side: [10, -30], back: [9, -29] },
  cloth: { front: [-8, -28], side: [13, -27], back: [11, -30] },
  knit: { front: [-3, -26], side: [9, -26], back: [9, -26] },
  camera: { front: [-3, -43], side: [9, -43], back: [6, -43] },
  spanner: { front: [-9, -18], side: [12, -18], back: [10, -20] },
  torch: { front: [-9, -25], side: [9, -26], back: [9, -27] },
  brolly: { front: [-6, -31], side: [6, -30], back: [8, -31] },
  parcel: { front: [-1, -26], side: [8, -26], back: [9, -27] },
  load: { front: [-1, -24], side: [11, -25], back: [9, -26] },
  // By its own handle, down at the knee.
  hang: { front: [-10, -20], side: [5, -19], back: [10, -20] },
  plate: { front: [-3, -28], side: [12, -30], back: [10, -30] },
  paper: { front: [-7, -47], side: [4, -48], back: [7, -47] },
  cover: { front: [-5, -48], side: [2, -49], back: [6, -48] },
};
// Draws somebody with that hand. The picture is as big as the ones for
// fighting, so everything that knows those knows this one.
export function gripping(p, t, body, view, dir, { g, FX, FY, W, H }) {
  const { grip: hold } = p;
  const low = p.sit ? 10 : 0;
  const f = frame(g, FX, FY, view === "side" ? dir : 1, p.sit ? p.sheet?.low : p.sheet?.k);
  g.clearRect(0, 0, W, H);
  const time = t.reduced ? 0 : t.time;
  const pace = p.moving || (p.step && !p.sit) ? Math.sin((p.step || 0) * 0.17) : 0;
  const from = [view === "side" ? -1 : view === "back" ? 8 : -8, -34 + low];
  const rest = view === "side" ? [-1, -19.5 + low] : [view === "back" ? 9 : -9, -19.5 + low];
  const goal = SET[hold.kind][view];
  let to = [goal[0], goal[1] + low + pace * 0.8];
  let extra = () => {};
  let shake = 0;
  if (hold.k != null) {
    // Up from where it hung, and back there afterwards.
    const lift = smooth(hold.k);
    if (hold.kind === "blow") to[1] += Math.sin(time * 14) * 0.6;
    if (hold.kind === "fan") to[0] += Math.sin(time * 9) * 1.2;
    if (hold.kind === "broom") to[0] += Math.sin(time * 3.4) * 2.4;
    to = arc(rest, to, lift);
    const thing = { fan: FAN, broom: BROOM, can: CAN, torch: TORCH, note: NOTE, book: BOOK, cloth: RAG, knit: KNIT, camera: CAMERA, spanner: SPANNER, net: NET, glass: GLASS, tongs: TONGS, whet: WHET, dough: DOUGH }[hold.kind];
    if (hold.kind === "cloth") to = [to[0] + Math.sin(time * 5) * 4 * lift, to[1] + Math.cos(time * 5) * 2 * lift];
    if (hold.kind === "note") to[0] += Math.sin(time * 11) * 0.8 * lift;
    if (hold.kind === "whet") to[0] += Math.sin(time * 3) * 2 * lift;
    if (hold.kind === "dough") to[1] += Math.sin(time * 4) * 1.6 * lift;
    if (hold.kind === "tongs") to[1] += Math.sin(time * 2.6) * 1.4 * lift;
    if (hold.kind === "net" || hold.kind === "glass") to[1] += Math.sin(time * 5) * 0.7 * lift;
    if (hold.kind === "knit") to[1] += Math.sin(time * 8) * 0.9 * lift;
    if (thing && hold.k > 0.35) extra = ([x, y]) => thing(f, x, y, time);
  }
  if (hold.kind === "brolly") {
    const opening = hold.way === "open";
    const q = hold.t;
    const up = t.reduced ? 1 : opening ? smooth(span(q, 0, 0.36)) : 1 - smooth(span(q, 0.34, 0.62));
    const o = t.reduced ? 1 : opening ? spring(span(q, 0.36, OPENING - 0.1)) : 1 - smooth(span(q, 0, 0.32));
    // Up with a push as it opens, and three short shakes once it's shut.
    const push = opening ? Math.sin(Math.PI * Math.max(0, Math.min(1, span(q, 0.34, 0.6)))) * 3 : 0;
    shake = opening || t.reduced ? 0 : Math.sin(span(q, 0.66, 1.12) * Math.PI * 6) * (q > 0.66 && q < 1.12 ? 1 : 0);
    const low2 = view === "side" ? [9, -25 + low] : [view === "back" ? 12 : -12, -24 + low];
    const hand = arc(low2, to, up);
    // Into place from wherever it hung, and back there afterwards.
    const k = opening ? smooth(q / 0.16) : 1 - smooth(span(q, 1.14, CLOSING));
    to = [rest[0] + (hand[0] - rest[0]) * k, rest[1] + (hand[1] - push - rest[1]) * k + shake * 1.6];
    const wind = t.reduced ? 0 : (t.wx.wind || 0) * (0.05 + Math.sin(time * 1.9 + (p.homeX || 0)) * 0.05);
    const way = view === "side" ? 1 : view === "back" ? 1 : -1;
    // Held over the head, not beside it.
    const over = view === "side" ? -0.1 : -way * 0.2;
    // It leans over whoever is walking under it with him.
    const lean = hold.mate ? Math.sign(hold.mate.x - p.x) * (view === "side" ? dir : 1) * 0.26 : 0;
    const tilt = over + lean + pace * 0.035 + (p.moving && view === "side" ? 0.12 : 0) + wind;
    const start = view === "side" ? DOWN : Math.PI / 2 - way * 0.25;
    // Always round the outside, never through his own face.
    const turn = UP + tilt - start + (way < 0 ? Math.PI * 2 : 0);
    const a = start + turn * up + shake * 0.22;
    extra = (end) => {
      canopy(f, end, a, o, hold.cloth, time, t.wx.rain > 0.25, hold.mate ? 25 : 18);
      if (shake || (!opening && q > 0.66 && q < 1.3))
        for (let i = 0; i < 9; i++) {
          const born = 0.68 + (i % 3) * 0.14;
          const old = q - born;
          if (old < 0 || old > 0.42) continue;
          const v = (i - 4) * 13;
          f.put(end[0] + Math.cos(a) * 31 + v * old * 1.6, end[1] + Math.sin(a) * 31 - 10 * old + 120 * old * old, 1, "#dbe9fa");
        }
    };
  } else if (hold.kind === "parcel") extra = ([x, y]) => BOX(f, view === "side" ? x - 1 : view === "back" ? x + 40 : x + 2, y + 1);
  else if (hold.kind === "load")
    extra = ([x, y]) => {
      const { img } = hold;
      g.drawImage(img, Math.round(FX + (view === "side" ? dir : 1) * (x + (view === "front" ? 1 : view === "side" ? 3 : 0)) - img.width / 2), Math.round(FY + y + 4 - img.height));
    };
  else if (hold.kind === "hang") extra = ([x, y]) => g.drawImage(hold.img, Math.round(FX + (view === "side" ? dir : 1) * x - hold.img.width / 2), Math.round(FY + y - 1));
  else if (hold.kind === "plate") extra = ([x, y]) => PLATE(f, x + (view === "front" ? 1 : 3), y - 4);
  else if (hold.kind === "paper") extra = ([x, y]) => PAPER(f, view === "side" ? 1 : 0, y - 8);
  const arm = () => {
    const under = /parcel|load|hang/.test(hold.kind);
    const { hand } = elbow(from, to, view === "side" ? 0 : view === "back" ? 1 : -1);
    if (under) extra(hand);
    limb(f, p.sheet.arm, from, to, { hand: false, side: view === "side" ? 0 : view === "back" ? 1 : -1 });
    if (!under) extra(hand);
    fist(f, p.sheet.arm, hand);
  };
  const back = view === "back";
  if (back && hold.kind !== "brolly") arm();
  g.drawImage(body, Math.round(FX - body.width / 2), Math.round(FY - body.height + 1));
  if (!back || hold.kind === "brolly") arm();
}
