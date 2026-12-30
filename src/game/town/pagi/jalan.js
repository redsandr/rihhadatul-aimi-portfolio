// Friday, early. Everybody who came from somewhere else goes home, one at a time
// and from where they happen to be standing, while the street gets on with its
// morning. Nothing counts them. The sun goes up a step whenever one of them has
// gone, and never because he walks slowly.
import { MOMENTS } from "../../after.js";
import { closeness, isMet } from "../../bonds.js";
import { nights } from "../../malam.js";
import { image } from "../../bag.js";
import { gives } from "../duet.js";
import { HELD, free, pose } from "../selasa/gerak.js";
import { talks } from "../malam/pintu.js";
import { on, partOf } from "../way.js";
import { LEAVE, WAYS, gone, through } from "./celah.js";

const at = (t) => partOf(t) === 4 && t.mode === "play";
// Whom he can say it to. The others leave as well; he only sees them do it.
const KNOWS = {
  guts: (t) => on(t, "guts-fed") || on(t, "guts-met"),
  tenma: (t) => on(t, "tenma-met"),
  andrew: (t) => on(t, "case-flat"),
  cahara: (t) => on(t, "case-dungeon"),
  fran: (t) => on(t, "case-fran") || on(t, "fr"),
};
const bye = (t, id) => {
  t.on.flag(`bye-${id}`);
  // The light on the wall has got a little further.
  t.on.sound("bird");
};
const pick = (t, id, more) => {
  const old = t.people().find((p) => p.id === id);
  return t.actor(id, old?.x, old?.y, { sit: old?.sit, above: old?.above, face: old?.face || "down", ...more });
};
const stands = (t, p, dy = 14) => p.sit && Object.assign(p, t.free(p.x, p.y + dy), { sit: null, above: 0 });
function* beside(t, p, dx = 38, dy = 4) {
  yield t.goes(t.me, p.x + dx, p.y + dy, 80);
  t.me.face = t.toward(t.me, p);
}

// --------------------------------------------------------- the bench by the water
function* guts(t) {
  const { me } = t;
  const p = pick(t, "guts", { mood: "tired" });
  yield* beside(t, p, 44, 14);
  yield* talks(t, p, `[calm] What’s that?
    > Morning.
    (He looked at it for a long time. He hadn’t reached for the sword once.)
    [calm] ... Never seen a night do that.
    ${on(t, "gs") ? "(There was a form under the edge of his cloak, stamped, and folded very small. GUEST. He’d kept it dry.)" : "(There was a stick behind his ear. He’d kept one for the road.)"}
    ? Sit a bit longer. => [calm] ... Yeah. All right. A bit.
    ? Have you had breakfast? => [calm] You people and your food. ... Twice.`);
  yield 3.4;
  stands(t, p);
  t.on.sound("cloth");
  yield 0.6;
  yield t.says(p, "It’s not far. It’s only up.", "calm");
  yield 1;
  p.face = "right";
  yield pose(p, { ...HELD, hand: [14, -34], lean: 3 }, 0.5);
  t.on.sound("cloth");
  yield 0.9;
  free(p);
  yield t.says(me, "He’d put his hand on my head. Like you’d check whether a wall was dry.");
  yield* through(t, p, "guts", 46);
  bye(t, "guts");
  yield 1.4;
  yield t.says(me, "Ten sticks, in a row, where he’d been sitting. He straightened the last one before he got up.");
}

// ------------------------------------------------------------ outside the flats
function* tenma(t) {
  const { me } = t;
  const p = pick(t, "tenma", { mood: "worried" });
  // From wherever she is, or from just past the edge if that’s nowhere near.
  const was = t.people().find((q) => q.id === "nurse");
  const [nx, ny] = was && Math.abs(was.x - p.x) < 420 ? [was.x, was.y] : [Math.min(1430, p.x + 230), 270];
  const n = t.actor("nurse", nx, ny, { face: nx > p.x ? "left" : "right", mood: "angry" });
  yield t.goes(me, p.x - 40, p.y + 14, 84);
  me.face = "right";
  yield t.says(p, "I was only going to ...", "worried");
  yield 0.4;
  yield t.says(n, "NO. You don’t get to leave before I’ve said it.", "angry");
  yield t.goes(n, p.x + 36, p.y + 2, 128);
  n.face = "left";
  p.face = "right";
  yield* talks(t, p, `[worried] There’s really no need to ...
    nurse: [warm] Thank you.
    (He didn’t know where to put his hands.)
    ${on(t, "tp") ? `> Here. You said, until you know.
    (Ginger. A drawing of a man with very long hair. A card with a footnote.)
    [sad] I haven’t found him yet.
    > I know. They’ll keep. They’re only heavy if you leave them behind.
    (He took all three. It turns out that’s what hands are for.)` : ""}
    [shy] ... You’re welcome.
    nurse: [warm] There. That wasn’t so hard. I practised it on a mop.`);
  p.face = "left";
  yield 0.4;
  yield pose(me, { ...HELD, hand: [13, -27] }, 0.4);
  yield 0.8;
  yield t.says(p, "Steady. ... Good.", "warm");
  free(me);
  yield 0.8;
  yield* through(t, p, "tenma", 58);
  yield 0.3;
  yield t.says(me, "There was a corridor in it, a long one, with all the lamps off. They didn’t need them. It was day in there.");
  bye(t, "tenma");
  yield 1;
  t.hand("nurse", n.x, n.y);
}
function* siblings(t) {
  const { me } = t;
  const an = pick(t, "andrew", { mood: "calm" });
  const as = pick(t, "ashley", { mood: "calm" });
  yield t.goes(me, 1392, 268, 84);
  me.face = t.toward(me, as);
  yield* talks(t, as, `[calm] Last peach. Halves?
    andrew: [calm] You licked it.
    [smug] I licked MY half.
    (The door of 302 had been open all night. Nothing had come in but a moth.)
    [sad] You could go anywhere now, Andy.
    andrew: [calm] I know. I looked at a map and everything.
    [worried] ... And?
    andrew: [warm] It’s got two seats. Get your coat.
    ? I’ll miss the noise. => [smug] Everybody does. They only say it when we’ve moved out.
    ? Have you got food? => andrew: [shy] He asked us that the first night. ... Four tins. And a fork each.`);
  yield 0.5;
  an.face = "right";
  yield t.says(an, "Don’t be weird about it.", "shy");
  yield t.says(as, "I’m going to be SO weird about it!", "excited");
  yield 0.4;
  for (const p of [an, as]) stands(t, p, 18);
  const { x, y } = WAYS.andrew;
  const [a, b] = [t.goes(an, x - 14, y + 16, 56), t.goes(as, x - 34, y + 20, 60)];
  let [da, db] = [false, false];
  yield (dt) => ((da ||= a(dt)), (db ||= b(dt)), da && db);
  as.face = "left";
  yield 0.6;
  yield t.says(as, "There isn’t a corner there. ... There IS now!", "laughing");
  yield 0.8;
  yield* through(t, an, "andrew");
  yield* through(t, as, "andrew");
  bye(t, "andrew");
  yield 1.4;
  yield t.says(me, "They turned a corner. I’ve lived on this street for years, and it stops there.");
}

// ------------------------------------------------------------------- my own step
function* cahara(t) {
  const { me } = t;
  const p = pick(t, "cahara", { mood: "smug" });
  yield* beside(t, p, 40, 2);
  yield* talks(t, p, `[smug] Lend me the coin. One throw, for who goes first. Heads, me.
    ~ tap
    > Heads.
    [shy] ... It’s always heads. It’s got two of them. I’ve been asking a coin with one answer.
    > What was the question?
    [calm] Whether to go up some stairs and say a thing to somebody. I kept getting “go”. So I kept throwing.
    ? Go. => [laughing] See? Even without the coin.
    ? What’s the thing? => [shy] “I’m back.” That’s it. I robbed three countries to get out of saying it.
    (He emptied his pockets on my step. Eleven spoons, a hub cap, a stamp. Everything he’d borrowed.)
    > This one isn’t anybody’s.
    [warm] No. That one’s a present.`);
  yield 0.6;
  yield* through(t, p, "cahara", 66);
  yield 0.2;
  yield t.says(me, "There were stairs in it. He took them two at a time, and then, near the top, one at a time.");
  bye(t, "cahara");
}
function* fran(t) {
  const { me } = t;
  const p = pick(t, "fran", { mood: "happy" });
  yield* beside(t, p, 38, 2);
  yield* gives(t, p, me, image({ id: "drawing", art: "drawing" }));
  yield* talks(t, p, `[happy] I drew you the ward! It’s got a door in it.
    > The door’s open.
    [calm] It was always open. I asked Mister Midnight. He said he was waiting for me to notice.
    [curious] Will you count things, when we’re gone?
    ? A bit. At first. => [warm] Start with the nice ones, then. That’s what I did.
    ? I’ll try not to. => [happy] You can count this! One bell! Finished!`);
  yield 0.5;
  yield* through(t, p, "fran", 62);
  yield 0.2;
  yield t.says(me, "She jumped over one of the cracks in the pavement. Then she remembered that she didn’t have to, and laughed.");
  bye(t, "fran");
}

// ------------------------------------------------------- the coffee place, last
const TABLE = { his: { x: 38, y: 250 }, mine: { x: 130, y: 250 } };
const PHONE = { x: 206, y: 118 };
const waits = (t) => LEAVE.filter((id) => !gone(t, id) && KNOWS[id](t));
const ORDER = {
  guts: "The big one’s still down by the water.",
  tenma: "The doctor’s outside the flats, looking for a way not to be thanked.",
  andrew: "Those two are arguing on the pavement, down by the flats.",
  cahara: "There’s a fellow by your door with his pockets full.",
  fran: "The little one’s on your street, counting.",
};
function* sebastian(t) {
  const { me } = t;
  const p = pick(t, "sebastian", { mood: "tired" });
  const [who] = waits(t);
  if (who) {
    me.face = t.toward(me, p);
    yield* talks(t, p, `[calm] I’m not going anywhere yet, kid. I’ve got a cup.
      [calm] ${ORDER[who]} See them off first. I’ll be here.`);
    return t.hand("sebastian", p.x, p.y, { stays: true });
  }
  yield t.goes(me, 134, 270, 70);
  t.sit(TABLE.mine.x, TABLE.mine.y, "left");
  t.look = { x: 100, y: 214 };
  yield 1.4;
  yield* talks(t, p, `(He sits where he can see the door. He’d pushed the other chair out for me with his foot.)
    [calm] Everybody’s telling you congratulations.
    > It’s nice of them.
    [calm] You’re counting chairs.
    > ... I’m only looking at them.
    [sad] I did that. My kitchen. Three chairs. I counted them every night, like one of them would change its mind.
    > Does it stop?
    [tired] No. You get to where you can pull one out and sit in it.
    > ${nights(t.vars)} nights I carried that thing over there and back. I did the right thing. Why does it feel like I’m the one who sent them away?
    [calm] Because you held the door. Whoever holds the door goes in last, kid.
    [warm] That isn’t a punishment. Somebody’s got to see everyone out.
    ? I’m going to miss them so much. => [warm] ... Yeah. Me too.
    ? Say nothing. => [warm] ... I know. Me too.`);
  yield 3;
  t.on.sound("ring");
  yield 2.2;
  p.face = "right";
  yield t.says(p, "That’s for me.", "warm");
  yield 0.8;
  t.stand();
  stands(t, p, 18);
  t.on.sound("ring");
  yield* gives(t, p, me, image({ id: "lighter", art: "lighter" }));
  yield t.says(p, "It’s empty. That’s so one of us quits.", "calm");
  yield 0.6;
  yield t.says(p, "Sebastian.", "calm");
  yield t.says(me, "Sebastian.");
  yield 0.6;
  t.on.sound("ring");
  t.look = { x: 260, y: 170 };
  yield t.goes(p, PHONE.x + 26, PHONE.y + 16, 66);
  p.face = "left";
  t.on.sound("click");
  yield pose(p, { ...HELD, hand: [6, -44] }, 0.4);
  yield 0.8;
  yield t.says(p, "Hey, sweetheart. ... Yeah. No, I’m on my way.", "happy");
  yield 1.4;
  yield t.says(p, "... Is there any left?", "warm");
  yield 2.6;
  free(p);
  t.on.sound("click");
  yield 0.8;
  p.face = "down";
  yield t.says(p, "One left. The mill. Don’t be clever with her. Just ask her the thing.", "calm");
  yield 1;
  t.look = { x: 430, y: 170 };
  yield t.goes(p, 548, 112, 70);
  p.face = "up";
  t.on.sound("door");
  yield 0.5;
  p.vanish = true;
  t.stage = t.stage.filter((q) => q !== p);
  yield 1.6;
  yield t.says(me, "There’s only the lane behind that door. Crates, and a tap. ... I didn’t hear the tap.");
  t.look = null;
  bye(t, "sebastian");
  t.set("fri", 5);
}

// ------------------------------------------------------------ what a word opens
const PLAY = { guts, tenma, andrew: siblings, ashley: siblings, cahara, fran, sebastian };
export function farewell(t, id) {
  if (!at(t)) return null;
  // She can’t go off shift before she has said it to him.
  if (id === "nurse" && KNOWS.tenma(t) && !gone(t, "tenma")) return tenma;
  if (!PLAY[id] || gone(t, id === "ashley" ? "andrew" : id)) return null;
  return id === "sebastian" || KNOWS[id === "ashley" ? "andrew" : id](t) ? PLAY[id] : null;
}
// Friday’s residents who have gone where they were going: up the hill, in at a
// door, home to bed. By the afternoon they are back.
const AWAY = { driver: "fri-driver", courier: "fri-courier", nurse: "fri-nurse", nenek: "fri-nenek" };
export const elsewhere = (t, id) => {
  const part = partOf(t);
  if (part < 4 || part > 6) return false;
  if (AWAY[id]) return on(t, AWAY[id]);
  // The late round starts at my door, so he isn’t at his crossroad as well.
  if (id === "rider") return t.sceneId !== "street";
  if (part !== 4) return false;
  if (id === "ashley") return gone(t, "andrew");
  if (id === "sebastian") return t.sceneId !== "warung" || gone(t, id);
  return LEAVE.includes(id) && (gone(t, id) || t.sceneId !== "street");
};
// 5:50, and a step later for everybody who has gone.
export const risen = (t) => 5.85 + 0.42 * [...LEAVE, "sebastian"].filter((id) => gone(t, id)).length;
export const nobodyLeft = (t) => waits(t).length === 0 && (gone(t, "sebastian") || !on(t, "seb-met"));

// ----------------------------------------------- the ones he never got to know
const FAR = {
  guts: "The big one from the grave behind that box. ... I never did ask him his name.",
  tenma: "Somebody in a long coat. He stopped to look at the lamp, as if it were ill. I never spoke to him.",
  andrew: "Two people from the flats, with one coat between them. I’d only ever heard them through the wall.",
  cahara: "A man with a lot of pockets. He saluted. I don’t know what I’d done.",
  fran: "A little girl, all by herself, counting. She got to the end and went in.",
};
const SPOTS = { guts: [270, 412], tenma: [1344, 250], andrew: [1372, 252], cahara: [634, 254], fran: [360, 256] };
function strangers(t, s, dt) {
  if (!at(t) || t.held || t.cut || t.pending) return;
  s.off ||= {};
  for (const id of LEAVE) {
    if (gone(t, id) || KNOWS[id](t)) continue;
    const [x, y] = SPOTS[id];
    let w = s.off[id];
    if (!w) {
      if (Math.abs(t.me.x - x) > 250) continue;
      w = s.off[id] = { k: 0, p: (id === "andrew" ? ["andrew", "ashley"] : [id]).map((who, i) => t.actor(who, x - i * 24, y + i * 5, { mute: true, vanish: true, face: "down" })) };
    }
    w.k += dt;
    if (w.k < 1.6) continue;
    const to = WAYS[id];
    const there = w.p.map((p, i) => (p.done ||= t.walk(p, { x: to.x, y: to.y + 8 }, i && w.k < 2.4 ? 0 : dt, 54)));
    for (const p of w.p) if (p.done) t.stage = t.stage.filter((q) => q !== p);
    if (!there.every(Boolean)) continue;
    delete s.off[id];
    t.on.sound("light");
    bye(t, id);
    t.think(FAR[id]);
  }
}
// Whoever has got used to him says so, once, without him having to come over.
const CALLS = {
  cook: "Bang Sebas! Come and hold something!", nenek: "Nak. Come here a minute.", fisher: "Hm! ... Over here.",
  nurse: "Sebas! Have you got two minutes?", guard: "Halt! ... I mean, good morning. Come and look.",
  courier: "Bang! BANG! I need you to press something!", driver: "Bro! Stand there a second! Right there!",
  photographer: "You. You’ve got hands. Come here.", student: "Bang Sebas? Are you busy?", barista: "Sit down a minute. I’m pouring.",
  archivist: "Oh! Oh, good. It’s you.", rider: "Mas Sebas. It is morning. I am ready, I think.",
};
function calls(t, s) {
  if (!at(t) || t.held || t.cut || t.pending || t.bubbles.length) return;
  s.called ||= new Set();
  const know = t.know();
  for (const p of t.people()) {
    if (!CALLS[p.id] || s.called.has(p.id) || on(t, `fri-${p.id}`) || !isMet(p.id, t.flags)) continue;
    if (Math.hypot(p.x - t.me.x, p.y - t.me.y) > 150 || !t.onScreen(p) || closeness(p.id, know) < 2) continue;
    s.called.add(p.id);
    p.face = t.toward(p);
    t.speak(p, CALLS[p.id], "warm");
    return;
  }
}
// What finishing something is, for the ones who live here.
export const due = (t, id) => at(t) || partOf(t) === 5 ? MOMENTS.includes(id) && !on(t, `fri-${id}`) : false;

export function jalan({ street, warung, archive }) {
  // It’s morning in here as well, as far as the windows let it.
  const { mood } = warung;
  let day = 0;
  warung.mood = (s, time) => [...(mood?.call(warung, s, time) || []), ...(day ? [356, 404].map((x) => ({ x, y: 78, r: 120, color: "190,205,225", power: day, flicker: 0 })) : [])];
  const { begin } = warung;
  warung.begin = function (t, s) {
    begin?.call(warung, t, s);
    const part = partOf(t);
    day = part > 3 && part < 7 ? 0.85 : 0;
  };
  const push = (scene, id, x, y, when, more) => scene.people.push({ id, x, y, face: "down", reach: 40, only: true, kept: true, when, ...more });
  const here = (id) => (t) => partOf(t) === 4 && !gone(t, id === "ashley" ? "andrew" : id) && KNOWS[id === "ashley" ? "andrew" : id](t);
  push(street, "guts", 270, 412, here("guts"), { sit: "front" });
  push(street, "tenma", 1344, 250, here("tenma"));
  push(street, "ashley", 1384, 214, here("ashley"), { sit: "front", above: 4 });
  push(street, "andrew", 1420, 214, here("andrew"), { sit: "front", above: 4 });
  push(street, "cahara", 634, 252, here("cahara"));
  push(street, "fran", 372, 254, here("fran"));
  push(street, "rider", 508, 262, (t) => partOf(t) > 3 && partOf(t) < 7 && isMet("rider", t.flags));
  push(warung, "sebastian", TABLE.his.x, TABLE.his.y, (t) => partOf(t) === 4 && on(t, "seb-met"), { sit: "right", face: "right", reach: 60 });
  // His table. The student’s at the counter for once, with everything printed.
  push(warung, "student", 176, 196, (t) => partOf(t) === 4, { face: "down" });
  for (const scene of [street, warung, archive]) {
    const { tick } = scene;
    scene.tick = function (t, s, dt) {
      tick?.call(scene, t, s, dt);
      if (scene === street) strangers(t, s, dt);
      calls(t, s);
    };
  }
}
