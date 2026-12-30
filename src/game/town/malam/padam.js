// The fifth night: every lamp in the street goes at once. The guard has one
// torch, and he gives it away. Five things to see to in the dark, one table with
// candles on it, and one person who isn't there.
import { FETCH } from "../../after.js";
import { isMet } from "../../bonds.js";
import { dark, open } from "../../malam.js";
import { kursi } from "../bawaan.js";
import { sprite } from "../brush.js";
import { gives } from "../duet.js";
import { candles, unlit } from "../gelap.js";
import { LOW, free, pose } from "../selasa/gerak.js";
import { talks } from "./pintu.js";

const on = (t, f) => t.flags.has(f);
const met = (t, id) => isMet(id, t.flags);
// The lamps are back, and they're all still sitting there.
const after = (t) => t.mode === "play" && on(t, "lo-on") && on(t, "w2") && !on(t, "lo-gate") && !Number(t.vars.fri);
const fetched = (t) => FETCH.every(([id]) => on(t, id));

const torch = sprite(16, 8, (b) => b.r(0, 1, 11, 6, "#1d1724").r(1, 2, 9, 4, "#5f6679").r(1, 2, 9, 1, "#8b91a0").r(10, 0, 5, 8, "#1d1724").r(11, 1, 3, 6, "#c4a273").r(14, 2, 1, 4, "#fff0c4"));
const wax = [0, 1].map((n) => sprite(9, 16, (b) => b.r(0, 13, 9, 3, "#1d1724").r(1, 13, 7, 2, "#8b91a0").r(2, 6, 5, 8, "#1d1724").r(3, 7, 3, 7, "#e9e0c8").r(3, 7, 1, 7, "#fff6e0").r(4, 1 + n, 1, 5 - n, "#ffcf6b").r(3, 3, 3, 2, "#ffcf6b").r(4, 3, 1, 2, "#fff6d8")));
const box = sprite(18, 24, (b) => b.r(0, 0, 18, 24, "#1d1724").r(1, 1, 16, 22, "#5f6679").r(1, 1, 16, 2, "#8b91a0").r(3, 5, 12, 8, "#3d4155").r(4, 6, 2, 5, "#d8c19a").r(8, 6, 2, 5, "#d8c19a").r(12, 6, 2, 5, "#d8c19a").r(4, 17, 10, 2, "#96332f"));
// The same desk telephone as in the close-up: the receiver on the left, a window, twelve keys.
const telephone = sprite(17, 15, (b) => {
  b.r(3, 1, 14, 14, "#0d0c14").r(4, 2, 12, 12, "#3a3340").r(4, 2, 12, 1, "#5f5668").r(5, 4, 10, 3, "#0d0c14").r(6, 5, 8, 1, "#4a5f78");
  for (let i = 0; i < 9; i++) b.r(6 + (i % 3) * 3, 8 + Math.floor(i / 3) * 2, 2, 1, "#5f5668");
  b.r(0, 0, 4, 15, "#0d0c14").r(1, 1, 2, 13, "#2b2733").r(1, 1, 2, 3, "#443e50").r(1, 11, 2, 3, "#443e50");
});

// --------------------------------------------------------- who it is, tonight
// Some of them he may never have met. Then somebody he does know does it.
const chairman = (t) => (on(t, "guts-fed") ? "guts" : "courier");
const leader = (t) => (on(t, "fr") ? "fran" : "nurse");
const doctor = (t) => (on(t, "tenma-met") ? "tenma" : leader(t) === "nurse" ? "photographer" : "nurse");
const fixer = (t) => (on(t, "case-flat") ? "andrew" : "driver");
const seller = (t) => (met(t, "cahara") ? "cahara" : "archivist");

// ----------------------------------------------------------------- the street
const RAMLI = `[scared] Sebas! Good! You’re a person!
  > What happened?
  [worried] All of it happened. It’s the whole street. It’s as far as I can see, and I can’t see.
  > Is it a fuse?
  [calm] It’s everybody’s fuse. Listen. When it’s like this, everybody goes up to the long table. That’s the rule. I’ve just made it.
  [shy] Only I’ve got one stick and one torch. I can’t be the one who knocks AND the one who fetches.
  ? Give me the torch. => [warm] I was hoping it’d be somebody with a sense of direction. ... But you’re here.
  ? I can’t see anything either. => [calm] No. That’s what the torch is for.
  [calm] Nenek’s on her bench. There’s somebody in the coffee place, and somebody on the stairs at Rusun C. And I heard a thump. Find out what the thump was.`;
export const goesOut = (t) => {
  if (t.sceneId !== "street" || dark(t.flags) || on(t, "w2") || !open(5, t.flags) || !["w1", "w1-out", "sk", "t7", "eve-5"].every((f) => on(t, f))) return false;
  if (t.company() || t.trip || t.bike.on || t.held) return false;
  const s = t.scene.state;
  if (s.lit !== t.hop) Object.assign(s, { lit: t.hop, since: t.time });
  return t.time - s.since > 3.5;
};
export function* outage(t) {
  const { me } = t;
  yield 0.4;
  t.on.sound("neon");
  t.on.flag("lo-on");
  me.face = "down";
  yield 2.2;
  yield t.says(me, "... That’s not a lamp. That’s all of them.");
  for (const wait of [0.9, 0.36, 1.1, 0.9, 0.36]) {
    t.on.sound("kentong");
    yield wait;
  }
  yield 0.4;
  const x = Math.max(60, Math.min(1420, me.x + (me.x < 765 ? 230 : -230)));
  const p = t.actor("guard", x, 306, { mood: "scared" });
  p.load = torch;
  yield t.goes(p, me.x + (x > me.x ? 34 : -34), me.y, 128);
  me.face = t.toward(me, p);
  p.face = t.toward(p, me);
  yield* talks(t, p, RAMLI);
  p.load = null;
  yield* gives(t, p, me, torch);
  t.on.flag("lo-torch");
  t.on.sound("switch");
  yield 0.6;
  yield t.says(p, "Point it at the ground. People like to see where their feet are.", "calm");
  yield t.goes(p, x, 306, 120);
}
// They walk off by themselves, out of the light, and up the lane.
const goesUp = (t, ...who) => {
  const walks = who.map((p) => t.goes(p, p.x + (p.x < 765 ? 150 : -150), Math.max(244, p.y - 40), 62));
  return (dt) => walks.map((w) => w(dt)).every(Boolean);
};
const pick = (t, id, more) => {
  const was = t.people().find((p) => p.id === id);
  return t.actor(id, was.x, was.y, { sit: was.sit, above: was.above || 0, face: was.face, ...more });
};
const stands = (t, p, dy = 16) => p.sit && Object.assign(p, t.free(p.x, p.y + dy), { sit: null, above: 0 });

function* chairs(t) {
  const { me } = t;
  const nenek = pick(t, "nenek");
  const p = pick(t, chairman(t));
  me.face = t.toward(me, nenek);
  yield* talks(t, nenek, `[calm] That’s a very bright light, nak. Point it at him. He’s the one doing something.
    ${p.id === "guts" ? `guts: [calm] She won’t sit on a stool.
    [calm] I’m eighty-one. I want a back on it.
    > You’re bringing her a chair?
    guts: [tired] It weighs less than the last thing.` : `courier: [worried] She won’t sit on a stool! It has to be THIS one! It’s got a BACK!
    [calm] I’m eighty-one. I want a back on it.
    > Can you see anything?
    courier: [scared] I can see the CHAIR!`}
    ? I’ll light the way. => [warm] Do that. Slowly. I’ve only got the one pair of knees.
    ? Do you want my arm, Nek? => [warm] I’ve got two sticks and a needle. ... Yes. As far as the kerb.`);
  t.scene.state.lifted = true;
  t.on.sound("tap");
  p.load = kursi;
  stands(t, nenek);
  yield 0.4;
  t.on.flag("lo-chair");
  yield goesUp(t, p, nenek);
}
function* stairs(t) {
  const { me } = t;
  const id = leader(t);
  yield t.goes(me, 1376, 252, 80);
  me.face = "right";
  yield 0.5;
  t.on.sound("step");
  const child = t.actor(id, 1400, 236, { face: "down" });
  const other = met(t, "photographer") && doctor(t) !== "photographer" ? "photographer" : "archivist";
  yield t.goes(child, 1406, 262, 26);
  const p = t.actor(other, 1400, 236, { face: "down", mood: "scared" });
  yield t.goes(p, 1428, 262, 26);
  child.face = "left";
  p.face = "left";
  yield* talks(t, child, id === "fran" ? `[calm] Fourteen. That was the last one. You can open your eyes.
    ${other}: [scared] They WERE open.
    > You came down all that in the dark?
    [calm] I counted them when it was light. Then it doesn’t matter if it’s dark.
    ? That’s clever. => [shy] It’s only counting.
    ? Weren’t you afraid? => [calm] I was afraid when I was counting. Now I’ve got the number.
    (She was still holding on to a grown-up’s hand. I don’t think it was the child who needed it.)` : `[calm] Twelve, thirteen, fourteen. There. You can open your eyes.
    ${other}: [scared] They WERE open.
    > You came down all that in the dark?
    [warm] I do a corridor every night with half the lamps out. You count, and you keep talking.
    ? That’s clever. => [laughing] That’s the job. That’s the whole job.
    ? Weren’t you afraid? => [calm] Of course. That’s why I was counting out loud.`);
  t.on.flag("lo-stairs");
  yield goesUp(t, child, p);
}
function* thump(t) {
  const { me } = t;
  const id = doctor(t);
  const p = pick(t, id);
  const down = pick(t, "loss", { asleep: true });
  yield t.goes(me, 984, 304, 80);
  me.face = "right";
  yield* talks(t, p, `[calm] Over here. Bring the light closer, please. Not in his eyes.
    > Is he hurt?
    [calm] He fainted. He sat down first, so he’s sensible, even when he’s unconscious.
    > What happened?
    [calm] He looked at his telephone, and there was nothing on it. No line. No numbers. I think it’s the first time in years.`);
  pose(p, { ...LOW, hand: [10, -20], lean: 6 }, 0.3);
  yield t.prompts("Hold the torch still");
  t.on.sound("switch");
  yield 1.8;
  down.asleep = false;
  t.show(down, "wow");
  yield 0.8;
  yield* talks(t, down, `[worried] ... Is it down?
    ${id}: [warm] Everything’s down. The whole street’s down. You’re level with everybody.
    [surprised] Everybody?
    ? Everybody. Come and eat something. => [shy] ... I haven’t got my wallet.
    ? It’ll come back up. => [calm] You know, for a second there I didn’t mind.`);
  free(p);
  stands(t, down, 8);
  t.on.flag("lo-fall");
  yield goesUp(t, down, p);
}
function* fuses(t) {
  const { me } = t;
  const id = fixer(t);
  const p = pick(t, id);
  const her = id === "andrew" ? pick(t, "ashley") : null;
  yield t.goes(me, 430, 258, 80);
  me.face = "right";
  yield* talks(t, p, id === "andrew" ? `[calm] Left a bit. ... There. Thanks.
    > Can you fix it?
    [calm] I’ve fixed this one. It wasn’t broken. I took it out, I looked at it, and I put it back.
    > And?
    [tired] And it’s dark. It isn’t us. It’s all the way down the line somewhere.
    (Ashley had hold of his sleeve, with her whole hand. She hadn’t said anything funny. I waited for it, and it didn’t come.)
    ? You all right, Ashley? => ashley: [worried] We’ve done dark. We did a lot of dark. I don’t want any more of it.
    ? There are candles, up the lane. => ashley: [calm] ... How many?
    andrew: [calm] Hold on to that, then. We’re going where there’s people.` : `[calm] Left a bit. ... There. Cheers.
    > Can you fix it?
    [calm] I’ve fixed it. It wasn’t broken. I took it out, I had a look, and I put it back.
    > And?
    [tired] And it’s dark. It isn’t this one. It’s all the way down the line somewhere.
    ? Leave it, then. Come up and sit. => [surprised] Leave it? I’ve never left a thing in my life. ... All right.
    ? Do you want the torch? => [laughing] What for? I’d only see that it’s fine.`);
  t.on.flag("lo-fuse");
  yield goesUp(t, p, ...(her ? [her] : []));
}
function* tray(t) {
  const { me } = t;
  const b = pick(t, "barista", { mood: "scared" });
  const st = pick(t, "student");
  yield t.goes(me, 150, 196, 76);
  me.face = "up";
  yield* talks(t, b, `[scared] Nobody move! There’s a tray! I’m holding a TRAY!
    > Where’s the counter?
    [worried] That’s what I’d like to KNOW! I’ve been holding it since it went out!`);
  yield t.prompts("Shine it on the counter");
  t.on.sound("switch");
  yield 0.7;
  t.on.sound("cup");
  b.mood = "warm";
  yield 0.5;
  yield* talks(t, b, `[calm] ... Six cups. Six. Not one.
    student: [shy] I’ve still got a screen. It’s at four percent. I’ve saved it. I’ve saved it TWICE.
    ? Then you can shut it. => student: [calm] ... Yeah. I can, can’t I?
    ? Bring it. It’s a lamp. => student: [happy] It’s the most useful it’s ever been!
    [calm] Up the back, then. I know those steps. I’ve carried crates up them asleep.`);
  t.on.flag("lo-boy");
  t.scene.state.shut = true;
  stands(t, st);
  yield (() => {
    const walks = [t.goes(b, 250, 118, 60), t.goes(st, 220, 150, 56)];
    return (dt) => walks.map((w) => w(dt)).every(Boolean);
  })();
}

// ------------------------------------------------------------- the long table
const MINE = { x: 430, y: 464 };
const SEATS = [
  ["nenek", 352, 427, "front", "lo-chair"], [chairman, 294, 470, null, "lo-chair"],
  ["student", 404, 427, "front", "lo-boy"], ["barista", 430, 427, "front", "lo-boy"],
  [leader, 378, 427, "front", "lo-stairs"], ["loss", 456, 427, "front", "lo-fall"], [doctor, 494, 470, null, "lo-fall"],
  [fixer, 512, 456, null, "lo-fuse"], [(t) => (fixer(t) === "andrew" ? "ashley" : null), 530, 466, null, "lo-fuse"],
  ["guard", 370, 464, "back"], ["cook", 132, 456, null], ["fisher", 268, 456, null],
];
const sits = (t) => {
  const once = new Set();
  return SEATS.map(([who, ...at]) => [typeof who === "function" ? who(t) : who, ...at]).filter(([id, , , , flag]) => id && !once.has(id) && once.add(id) && (!flag || on(t, flag)));
};
// Everybody who's up there, for as long as the evening lasts.
// The rest of the coffee place went home when it got dark.
export const upstairs = (t, id) => after(t) && (t.sceneId === "warung" || t.sceneId !== "lane" && t.sceneId !== "mill" && (id === "sebastian" || id === seller(t) || sits(t).some(([who]) => who === id)));

function* together(t) {
  const { me } = t;
  const shop = seller(t);
  yield t.goes(me, MINE.x + 16, MINE.y + 12, 84);
  t.sit(MINE.x, MINE.y, "back");
  t.on.sound("sit");
  t.look = { x: 404, y: 440 };
  yield 1.4;
  const p = t.actor(shop, 250, 520, { face: "right" });
  p.load = wax[0];
  yield t.goes(p, 326, 478, 62);
  p.face = "right";
  yield* talks(t, p, shop === "cahara" ? `[smug] Candles! Who wants a candle? Double price!
    guard: [surprised] DOUBLE?
    [calm] It’s dark. That’s what dark costs. I don’t make the rules.
    nenek: [calm] Who does, then?
    (He had six of them, in one hand, like cards. Nobody reached for their money. Nobody was cross with him, either.)
    [shy] ... Oh, for... Take them. Take them all. Nobody tells the goats.` : `[shy] I’ve brought the ones from the archive. They’re from 1987. We’re not allowed to light them near paper.
    student: [calm] I’ve got a hundred and forty pages in my bag.
    [worried] Then sit on your bag.
    (There were six of them, in a box with a label. I think it’s the first time anything’s ever been taken out of there.)`);
  p.load = null;
  for (let i = 0; i < 3; i++) {
    t.on.sound("match");
    t.set("wicks", i + 1);
    yield 0.8;
  }
  t.on.flag("lo-candle");
  yield 2.6;
  const guard = pick(t, "guard");
  yield* talks(t, guard, `[calm] Right. Names. I’ve got a list, and I can’t see it, so say “here”.
    nenek: [warm] I’m here. Where would I go?
    student: [shy] Here.
    barista: [calm] Here. So are the cups.
    loss: [shy] ... Me too. If that’s all right.
    (It went all the way round. Everybody said it quieter than they needed to.)
    [worried] That’s one short.
    nenek: [calm] The tall one, with the coat. He sits where he can see the door.
    [worried] I knocked at the coffee place on my way up. Nobody said anything.
    ? I’ll go. => nenek: [warm] Go on. We’ll keep the stool.
    ? He’ll be in there. He just won’t have answered. => nenek: [calm] You’d know, nak. Go on. We’ll keep the stool.`);
  t.on.flag("lo-table");
  t.look = null;
  t.stand();
  t.hand(shop, p.x, p.y, { stays: true });
}

// ------------------------------------------------------ somebody in the dark
const BEHIND = { x: 366, y: 196 };
const PHONE = { x: 206, y: 118 };
function* ringing(t) {
  const { me } = t;
  const seb = t.actor("sebastian", BEHIND.x, BEHIND.y, { sit: "front", face: "down", mood: "tired" });
  t.set("with", null);
  yield 1.2;
  yield t.says(seb, "It’s open, kid. It’s always open.", "tired");
  yield t.goes(me, 306, 284, 60);
  me.face = "up";
  yield t.says(me, "Everybody’s up at the long table. They counted. You’re the one short.");
  yield t.says(seb, "I know. I can hear them. It’s nice, from down here.", "calm");
  Object.assign(me, { x: 306 });
  t.sit(306, 262, "back");
  t.on.sound("sit");
  yield 2.4;
  yield t.says(seb, "I was going to say something clever about the dark. Give me a minute.", "calm");
  yield 2;
  t.on.sound("ring");
  yield 2.2;
  seb.face = "left";
  yield t.says(me, "Is that the phone?");
  yield t.says(seb, "It isn’t plugged in. I looked, the first night I was here.", "worried");
  t.on.sound("ring");
  yield 2;
  yield* talks(t, seb, `[scared] ... I know that ring. That’s my kitchen.
    ? Pick it up. => [scared] What if it’s nobody?
    ? I’ll stand next to you. => [calm] ... Yeah. Do that.`);
  t.stand();
  stands(t, seb, 40);
  t.on.sound("ring");
  yield t.goes(seb, PHONE.x + 26, PHONE.y + 16, 62);
  seb.face = "left";
  yield t.goes(me, PHONE.x + 66, PHONE.y + 28, 70);
  me.face = "left";
  yield 0.6;
  const film = t.shows("eleven");
  yield film.done;
  seb.mood = "sad";
  yield 3;
  yield* talks(t, seb, `[sad] She said the food’s cold.
    ? She’s waiting for you. => [warm] ... Yeah. She is, isn’t she.
    ? What’ll you say to her? => [calm] That I’m late. She likes it when I start with the facts.`);
  seb.face = "up";
  yield 1.6;
  yield t.says(me, "He’s turned round. The light’s right on him.");
  yield t.prompts("Switch the torch off");
  t.torchOff = true;
  t.on.sound("switch");
  yield 6.5;
  yield t.says(seb, "... Thanks.", "calm");
  yield 2.4;
  yield* talks(t, seb, `[tired] I’ve had one smoke a night since I got here, and I gave one away. The box is empty. That’s how I count.
    > Eleven nights.
    [calm] I opened a file, you know. The man at the mailbox. I’ve even got a coat for him.
    > ... And a name?
    [calm] There’s a line for it. I left it open. I don’t write down what a man hasn’t told me himself.
    ~ paper
    (I heard him tear a page out, and fold it once. He found my hand in the dark, and put it in it.)
    [calm] The one who bakes. Theresa. You talk about her as if she’s a room you can go and sit in. Have you told her?
    ? No. => [calm] Then that’s who you tell. Not me. I’d only ask you what time it was.
    ? I nearly did. There was bread in my mouth. => [warm] Yeah. There’s always bread in it. Try before supper.`);
  seb.face = "left";
  yield 1.2;
  t.on.sound("neon");
  t.torchOff = false;
  t.on.flag("w2");
  yield 2.6;
  yield t.says(seb, "And there it is.", "calm");
  yield 1.4;
  yield t.says(seb, "Listen. ... The lights are back, and nobody’s getting up.", "surprised");
  yield 2.2;
  yield t.says(seb, "I think I’ll go and be counted.", "warm");
  yield t.goes(seb, 548, 112, 66);
  t.on.sound("door");
  seb.vanish = true;
}

// ---------------------------------------------------- a lamp at the other end
const GATE = { x: 321, y: 372 };
const LAMP = sprite(10, 15, (b) => b.r(2, 0, 6, 2, "#1d1724").r(1, 2, 8, 12, "#1d1724").r(2, 3, 6, 9, "#d9b878").r(3, 5, 4, 6, "#ffcf6b").r(4, 6, 2, 4, "#fff6d8").r(2, 12, 6, 1, "#8b6a4a"));
LAMP.hangs = true;
export const atGate = (t) => after(t);
function* gate(t) {
  const { me } = t;
  const p = t.actor("theresa", GATE.x, GATE.y, { face: "down", mood: "worried" });
  p.load = LAMP;
  me.face = "up";
  yield 1.2;
  yield t.says(p, "There you are.", "warm");
  yield t.goes(me, GATE.x + 26, GATE.y + 14, 60);
  me.face = "left";
  p.face = "right";
  yield* talks(t, p, `[calm] Your side went black. It’s never done that. It’s always got a bit of you in it, even when you’re asleep.
    > The lights went. In the whole street.
    [worried] I didn’t know that. I only knew it was black.
    [shy] I stood here with a lamp. I thought, if it’s dark on his side as well, he’ll want to see where it is.
    ? How long did you stand here? => [calm] I don’t know. It’s a small lamp. I filled it twice.
    ? I’d have come. => [warm] I know you would. I wasn’t waiting for you to come. I was only being where you could see me.
    (She hadn’t put it down. Her arm was shaking a bit, and I don’t think she knew.)
    [calm] I put my hand on the glass. I nearly came through and looked for you. And then I thought, he’s got a whole street. Somebody’ll have hold of him.
    > ... They did. We sat round a table.
    [calm] With candles?
    > With candles. It’s where we have supper as well.
    [shy] The next time there’s a supper. Would there be room on the bench? I’d bring the bread. I wouldn’t need a lot of room.
    ? There’s room. => [happy] Then I’ll come. I’ve said it now. I’ll come.
    ? They’d love that. => [shy] I don’t need them to love it. I’d just like to sit down.`);
  t.on.flag("lo-gate");
  yield 0.5;
  yield t.says(p, "Go home and sleep. I’ll put this out when you’re through.", "warm");
  t.hand("theresa", p.x, p.y);
}

// ------------------------------------------------------------ putting it there
export const darkCues = [
  { at: "street", when: goesOut, play: outage },
  { at: "warung", when: (t) => unlit(t) && on(t, "lo-table"), play: ringing },
  { at: "mill", when: after, play: gate },
];
export function padam({ street, warung, lane, home, flat }) {
  const push = (scene, id, x, y, when, more) => scene.people.push({ id, x, y, face: "down", mute: true, unlit: true, kept: true, when, ...more });
  const each = (scene, who, ids, x, y, flag, more) => ids.forEach((id) => push(scene, id, x, y, (t) => who(t) === id && !on(t, flag), more));
  push(street, "nenek", 392, 412, (t) => !on(t, "lo-chair"), { sit: "bench", above: 3 });
  each(street, chairman, ["guts", "courier"], 446, 408, "lo-chair", { face: "left" });
  push(street, "loss", 1010, 300, (t) => !on(t, "lo-fall"), { sit: "front", asleep: true });
  each(street, doctor, ["tenma", "photographer", "nurse"], 1036, 306, "lo-fall", { face: "left" });
  each(street, fixer, ["andrew", "driver"], 456, 240, "lo-fuse", { face: "up" });
  push(street, "ashley", 478, 246, (t) => fixer(t) === "andrew" && !on(t, "lo-fuse"), { face: "left" });
  push(warung, "barista", 96, 130, (t) => !on(t, "lo-boy"));
  push(warung, "student", 84, 228, (t) => !on(t, "lo-boy"), { sit: "front" });
  // At the table, first by candle light, and then because nobody wants to go.
  for (const [i, [who]] of SEATS.entries())
    for (const id of typeof who === "string" ? [who] : ["guts", "courier", "fran", "nurse", "tenma", "photographer", "andrew", "driver", "ashley"])
      for (const late of [false, true])
        push(lane, id, SEATS[i][1], SEATS[i][2], (t) => (late ? after(t) : unlit(t)) && sits(t).some(([q, x]) => q === id && x === SEATS[i][1]), { unlit: !late, mute: !late, sit: SEATS[i][3], home: true });
  for (const late of [false, true]) for (const id of ["cahara", "archivist"]) push(lane, id, 326, 478, (t) => (late ? after(t) : on(t, "lo-table")) && seller(t) === id, { unlit: !late, mute: !late, face: "right" });
  push(lane, "sebastian", MINE.x + 40, MINE.y + 14, after, { unlit: false, mute: false, face: "left" });

  const thing = (scene, img, x, y, more) => scene.items.push({ img, x, y, solid: null, ...more });
  thing(street, (s, _, t) => (unlit(t) && !on(t, "lo-chair") && !s.lifted ? kursi : null), 424, 414);
  thing(street, () => box, 456, 214, { above: 30 });
  thing(warung, () => telephone, PHONE.x, PHONE.y, { above: 17 });
  [[362, 440], [398, 439], [436, 440]].forEach(([x, y], i) =>
    thing(lane, (s, time, t) => ((unlit(t) || after(t)) && candles(t) > i ? wax[t.reduced ? 0 : Math.floor(time * 6 + i) % 2] : null), x, y, { above: 27 }));

  const job = (scene, id, x, y, mark, verb, play, reach = 44) =>
    scene.props.push({ id, x, y, reach, first: true, mark: [x, mark], verb, gone: (s, t) => !unlit(t) || !on(t, "lo-torch") || on(t, id), act: (s, t) => (t.direct(play), [null, null]) });
  job(street, "lo-chair", 412, 412, 346, "See to Nenek", chairs, 48);
  job(street, "lo-stairs", 1400, 236, 158, "Shine a light up the stairs", stairs);
  job(street, "lo-fall", 1014, 304, 244, "See what the thump was", thump);
  job(street, "lo-fuse", 456, 246, 176, "Hold the light for him", fuses);
  job(warung, "lo-boy", 110, 190, 84, "Give them some light", tray, 60);
  lane.props.push({
    id: "lo-table", x: 430, y: 470, reach: 40, first: true, mark: [400, 402], verb: "Sit down with everybody",
    gone: (s, t) => !unlit(t) || !fetched(t) || on(t, "lo-table"),
    act: (s, t) => (t.direct(together), [null, null]),
  });
  warung.props.push({
    id: "telephone", x: PHONE.x + 4, y: PHONE.y + 10, reach: 22, quiet: true, mark: [PHONE.x, PHONE.y - 40], verb: "Pick up the telephone",
    gone: (s, t) => unlit(t),
    act: (s, t) => ["click", on(t, "w2") ? "Nothing. It still isn’t plugged in." : "Nothing. The plug’s lying next to it. It isn’t plugged into anything."],
  });
  home.props.push({
    id: "lo-tv", x: 172, y: 306, reach: 34, first: true, mark: [172, 262], verb: "Look at the television", leads: () => "mill",
    gone: (s, t) => !after(t),
    act: () => ["tap", null],
  });
}
