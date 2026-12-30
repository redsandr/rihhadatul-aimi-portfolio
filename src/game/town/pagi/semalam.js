// One more night. Nobody asks him why. The first time the people who had packed
// see him walk home with it, the second time there is only Theresa, and after
// that he goes home and sleeps. It costs nothing, and she keeps count.
import { nights } from "../../malam.js";
import { sprite } from "../brush.js";
import { image } from "../../bag.js";
import { HELD, free } from "../selasa/gerak.js";
import { nightIn } from "../malam/sepi.js";
import { talks } from "../malam/pintu.js";

const on = (t, f) => t.flags.has(f);
const holding = (img) => (g, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y + 3 - img.height));
const case_ = sprite(20, 17, (b) => b.r(7, 0, 6, 1, "#1d1724").r(6, 1, 1, 3, "#1d1724").r(13, 1, 1, 3, "#1d1724").r(0, 3, 20, 14, "#1d1724").r(1, 4, 18, 12, "#785044").r(1, 4, 18, 2, "#a87556").r(4, 4, 2, 12, "#49332f").r(14, 4, 2, 12, "#49332f"));
case_.hangs = true;

// Whoever has somewhere to go tonight, and is standing there with it.
const READY = [["sebastian", "seb-met", 900, 334], ["ashley", "case-flat", 936, 344], ["andrew", "case-flat", 960, 350], ["tenma", "tenma-met", 868, 326]];
function* unpacks(t) {
  const { me } = t;
  const old = t.people().find((p) => p.id === "cook");
  const cook = t.actor("cook", old?.x ?? 716, old?.y ?? 384, { face: "down", mood: "calm" });
  const plate = image({ id: "wrapped", art: "sate" });
  cook.act = { ...HELD, kind: "pose", hand: [8, -26], paint: holding(plate) };
  const crowd = READY.filter(([, flag]) => on(t, flag)).map(([id, , x, y]) => {
    const p = t.actor(id, x, y, { sit: null, face: "left" });
    if (id !== "sebastian" && id !== "ashley") p.load = case_;
    return p;
  });
  yield t.goes(me, 640, 340, 58);
  me.face = "right";
  // On a phone they don’t all fit in one look, so he looks twice.
  const [him, them] = t.w < 380 ? [{ x: 700, y: 372 }, { x: 910, y: 350 }] : [{ x: 800, y: 372 }, { x: 800, y: 372 }];
  t.look = him;
  yield 1.4;
  // They’ve all seen which hand is in his pocket.
  if (crowd.length) t.look = them;
  yield 2.2;
  t.look = him;
  yield 0.7;
  cook.face = "right";
  yield 0.8;
  cook.act = null;
  t.on.sound("put");
  yield 1.2;
  cook.face = "down";
  if (crowd.length) t.look = them;
  yield 0.5;
  for (const p of crowd) {
    p.load = null;
    if (p.id === "andrew" || p.id === "tenma") t.on.sound("put");
    yield 0.5;
  }
  yield 1.4;
  me.face = "left";
  t.look = null;
  for (const p of [...crowd, cook]) t.hand(p.id, p.x, p.y);
  yield t.goes(me, 548, 232, 66);
  me.face = "up";
}
// Another place ends whatever was going on in the last one, so what comes next
// starts there as a play of its own.
function* onTo(t, scene, spot, play) {
  t.wipe(() => {
    t.swap(scene);
    Object.assign(t.me, t.free(...spot), { face: "right" });
    t.musing = [];
    t.direct(play);
    t.snap();
  });
  yield () => false;
}
const SEAT = { x: 468, y: 275 };
function* atHers(t, asleep) {
  const { me } = t;
  t.scene.state.cups = true;
  const her = t.actor("theresa", 572, 275, { sit: "left", face: "left", mood: "calm" });
  t.look = { x: 520, y: 244 };
  t.snap();
  yield 1;
  yield t.goes(me, 486, 292, 70);
  t.sit(SEAT.x, SEAT.y, "right");
  yield 1.6;
  const n = nights(t.vars);
  if (asleep) {
    yield t.says(her, `${n}. ... I’ll sit up with you.`, "tired");
    yield 3.4;
    her.asleep = true;
    yield 3.2;
    yield t.says(me, "She got as far as the first cup.");
  } else {
    yield* talks(t, her, `[warm] ${n}, then.
      ? I had my hand on it. => [calm] I know. It’s a heavy sort of paper.
      ? How did you know I’d come? => [shy] I didn’t. I put two cups out, and then I looked at them.
      (She didn’t ask me why not. She didn’t ask me when, either. We listened to the wheel until the pot was empty.)`);
  }
  yield 1.8;
  t.scene.state.cups = false;
  yield* home(t);
}
const home = (t) => onTo(t, "home", [424, 262], toBed);
const ALONE = ["Still 2:14. Nobody’s counting. ... I’m counting.", "It’s in my pocket. It’s where it was.", "I slept. It’s tonight again."];
export function* again(t) {
  const n = (Number(t.vars.nights) || 11) + 1;
  t.set("nights", n);
  t.on.sound("cloth");
  yield 0.8;
  yield t.says(t.me, "One more night.");
  yield 0.6;
  if (n === 12) yield* unpacks(t);
  if (n < 14) yield* onTo(t, "mill", [430, 306], (q) => atHers(q, n === 13));
  yield* home(t);
}
function* toBed(t) {
  const n = Number(t.vars.nights);
  yield 0.6;
  yield* nightIn(t);
  if (n > 13) yield t.says(t.me, ALONE[(n - 14) % ALONE.length]);
  free(t.me);
}
