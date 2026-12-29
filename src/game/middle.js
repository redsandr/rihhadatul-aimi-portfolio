// The nights before the letter: four knocks, one letter read out loud, a man
// asleep, a man on the road, and the very last knock of all.
import { W, glow } from "./drawing.js";
import { closeness, friends } from "./bonds.js";
import { place, reel } from "./place.js";
import { paper } from "./town/kamis/surat.js";
import { own, wide } from "./town/rabu/layar.js";
import { tear } from "./town/sobek.js";

const at = (set) => (b, k, t, art) => place(b, art, typeof set === "function" ? set(art, t) : set, t, art.voice);
const film = (title, more, ...parts) => ({ title, ...more, shots: (art) => parts.flatMap((p) => (typeof p === "function" && !p.draw ? p(art) : p)).filter(Boolean) });

// -------------------------------------------------------------- out of the air
// Before the cat got out. It's the same lamp post, and the same hole in the air
// that opens anywhere she comes through.
const HOLE = { x: 626, y: 320 };
let holes = null;
const landing = at((art, t) => {
  const s = art.step;
  const drop = s === 1 ? Math.max(0, 1 - Math.max(0, t - 0.8) / 0.34) : 0;
  const open = s === 0 ? 0 : s === 1 ? Math.min(1, t / 0.7) : s === 2 ? Math.max(0, 1 - t / 1.4) : 0;
  return {
    at: ["street", 628, 296], zoom: 2, hour: "night",
    cast: [
      s > 0 && (s > 1 || t > 0.8) && { id: "ciri", x: 626, y: 330, face: s > 2 ? "right" : "down", mood: s === 1 ? "worried" : s === 2 ? "surprised" : "calm", lift: Math.round((drop * drop) * 44) },
      { id: "guard", x: 588, y: 326, face: s ? "right" : "down", mood: s > 1 ? "scared" : "calm" },
      { id: "courier", x: 663, y: 328, face: s ? "left" : "right", mood: s ? "surprised" : "happy" },
    ],
    over: (b, now, [ox, oy, zoom]) => {
      if (open <= 0) return;
      holes ||= [tear(0), tear(1), tear(2)];
      const img = holes[art.still ? 0 : Math.floor(t * 6) % 3];
      const h = Math.max(2, Math.round(img.height * open));
      const { g } = b;
      g.save();
      g.scale(zoom, zoom);
      g.globalAlpha = s === 2 ? 0.9 : 0.95;
      g.drawImage(img, Math.round(HOLE.x - ox - img.width / 2), Math.round(HOLE.y - oy - 30 - h / 2), img.width, h);
      g.restore();
    },
  };
});
const fell = film("Out of the air", { end: "Back to the street", music: "" },
  reel(landing, `
    ciri: [calm] It was earlier tonight. Before your cat.
    ciri: [calm] I’d been running, and I jumped without looking. I do that.
    ~ static
    = 1
    @quiet 2.2
    ~ land
    = 2
    ciri: [surprised] ... Lamps?
    guard: [scared] Halt! ... Madam. Were you on the ROOF?
    ciri: [calm] In a way.
    guard: [worried] I’m going to write “roof”.
    = 3
    courier: [excited] Did you SEE that? She came down with NO parachute! What’s your delivery time?
    ciri: [curious] I don’t know what any of those words are.
    (Neither of them came any closer. She stood by the notice board, because it was the only thing with writing on it.)
    ciri: [calm] And then a cat went past and yawned at me. And then you did. Without the yawn.`),
);

// ------------------------------------------------------------- nobody home
const bed = at({ at: ["home", 420, 252], zoom: 2, hour: "dark", lamps: 0.35, cast: [{ id: "sebas", x: 460, y: 290, sit: true, above: 40, mood: "sad" }] });
const doorway = (id, mood, more = []) => at((art) => ({
  at: ["home", 256, 258], zoom: 2, hour: "room", lamps: 0.7,
  cast: [
    { id: "sebas", x: 236, y: 276, face: art.step ? "right" : "down", mood: "tired" },
    art.step > 0 && { id, x: 282, y: 296, face: "left", mood },
    ...more,
  ],
}));
const knocks = film("Nobody home", { end: "Go out", skip: "Skip", music: "" },
  reel(bed, `
    (I put the sword up by the door, where I’d see it.)
    > I’m going to sit down for a minute.
    @quiet 3
    (It was a long minute. I could hear the stall from here. Then I couldn’t.)
    ~ knock
    > ... I’m not in.`),
  reel(doorway("cook", "worried"), `
    = 1
    cook: [worried] You ARE in. I can hear you being quiet.
    cook: [shy] You walked straight past me. I burned four sticks looking at your window.
    ? I’m not hungry. => cook: [warm] I know. It’s not for hungry. It’s for the table.
    ? I should’ve said something. => cook: [calm] You’re allowed not to. I’m allowed to knock.
    (He left ten sticks on the stove. He’d put the extra sauce in a separate bag, so nothing would go soft.)`),
  reel(doorway("nenek", "calm"), `
    ~ knock
    = 1
    nenek: [calm] I’m not visiting. I’m resting my knees, and your chair happens to be here.
    (She sat down and got her wool out. She didn’t look at me at all.)
    @quiet 3.4
    nenek: [warm] When my husband died, everybody asked me how I was. One woman came and peeled potatoes. I remember the potatoes.
    ? Thank you, Nek. => nenek: [warm] Hush. I’m counting.
    ? Can I hold the wool? => nenek: [happy] Two hands, nak. Not like that. ... Like that.`),
  reel(doorway("courier", "worried"), `
    ~ knock
    = 1
    courier: [shy] Delivery!
    > I haven’t ordered anything.
    courier: [worried] No. I know. It’s, uh. There’s nothing in it.
    courier: [warm] I just didn’t know how to knock without a box.
    ? Come in. Sit down. => courier: [surprised] Sit? Me? ... For FOUR minutes. I’ll time it.
    ? It’s a good box. => courier: [happy] It’s my best one! Look at the CORNERS!`),
  reel(doorway("student", "shy"), `
    ~ knock
    = 1
    student: [shy] The warung’s loud. Can I work here? I won’t talk.
    (He sat on the floor with his laptop, and he didn’t talk.)
    @quiet 3
    (Somebody was typing in my house, and it wasn’t me.)
    student: [calm] Bang. Is this the part where it gets better?
    ? I don’t know yet. => student: [warm] Okay. That’s an honest error bar.
    ? This is the part where it’s loud. => student: [laughing] It’s not even loud! That’s ONE person typing!
    > ... It’s loud enough.
    (By the time I noticed, I’d eaten seven sticks.)`),
);

// ---------------------------------------------------------- read it out loud
// Only the paper. Everything else about it happens at the table: town/surat.js.
// The date has been changed so often that there’s hardly any room left for one.
const AGAIN = [[76, 16], [76, 28], [76, 40], [204, 54], [204, 66], [204, 78], [204, 90], [204, 102], [130, 103], [76, 103]];
const dates = (b, k, t, art) => {
  const { g } = b;
  // Up from the middle of it, to the corner where the date goes.
  const up = art.still || art.step ? 1 : Math.min(1, Math.max(0, (t - 0.4) / 1.8));
  const y = 12 - Math.round(76 * (1 - up * up * (3 - 2 * up)));
  b.r(0, 0, W, 180, "#3a2a2c");
  glow(b, 160, 60, 200, "255,190,120", 0.24);
  const img = paper();
  b.r(58, y + 2, img.width * 2, img.height * 2, "#17111d");
  g.imageSmoothingEnabled = false;
  g.drawImage(img, 56, y, img.width * 2, img.height * 2);
  const pen = own({}, g);
  const long = wide("Thursday", 13);
  // The one in the corner was the first.
  b.line(248 - long * 2, y + 27, 250, y + 19, "#a8352a", 2);
  AGAIN.forEach(([x, up], i) => {
    pen.text("Thursday", x, y + up - 12, 13, "#33466e", "left");
    if (i < AGAIN.length - 1) b.line(x - 2, y + up - 4, x + long + 1, y + up - 7, "#a8352a", 1);
  });
};
const aloud = film("Read it out loud", { end: "Look up" },
  reel(dates, `
    ashley: [laughing] “... THURSDAY!”
    = 1
    ashley: [curious] It’s crossed out. “Thursday.” That’s crossed out as well.
    ashley: [calm] “Thursday.” “Thursday.” “Thurs...”
    @quiet 2.4`),
);

// ------------------------------------------------------------- until morning
const asleep = at((art, t) => ({
  at: ["street", 392, 384], zoom: 2, hour: "night",
  cast: [
    { id: "guts", x: 382, y: 412, sit: true, mood: "tired" },
    { id: "sebas", x: 432, y: 416, face: art.step ? "right" : "left", mood: "calm" },
    { id: "nenek", x: 470, y: 412, face: "left", mood: "calm" },
  ].slice(0, art.step ? 2 : 3),
  over: (b) => {
    // The sword, leaning on the bench, and who’s on it.
    b.r(94, 58, 20, 104, "#14121c").r(96, 60, 16, 100, "#5f6679").r(96, 60, 5, 100, "#8b91a0").r(108, 60, 2, 100, "#3d4155").r(90, 46, 28, 6, "#3a2f2a").r(100, 26, 8, 20, "#49332f");
    const up = art.still ? 0 : Math.sin(t * 1.6);
    b.ell(105, 158 - up, 15, 7 + up, "#cfc8d8").ell(105, 157 - up, 14, 6 + up, "#fbf9fd").ell(94, 154 - up, 6, 5, "#ffffff").r(90, 154 - up, 3, 1, "#4a4458");
  },
}));
const vigil = film("Until morning", { end: "Let him sleep", music: "" },
  reel(asleep, `
    (He’d sat down on Nenek’s bench. Only for a second, he said.)
    nenek: [warm] He’s a big one. Has he got a mother?
    guts: [tired] If something comes. Wake me.
    > What usually comes?
    guts: [tired] ... Everything.
    > All right. I’ll watch.
    = 1
    (He was gone before I’d finished saying it.)
    @hold Keep watch|7
    (Nothing came. A tide. A moth. The guard, who saw us and turned his torch down.)
    (I’ve never done anything so useful by not doing anything.)`),
);

// ------------------------------------------------------------ a steady light
const fallen = at((art) => ({
  at: ["street", 930, 238], zoom: 2, hour: "night", only: !(art.step > 2),
  lights: [{ x: 936, y: 246, r: 34 + (art.step ? 46 : 0) * Math.max(0.2, art.step > 1 ? 1 : art.force), power: 0.62, color: "255,244,214" }],
  lamps: art.step ? 1 : 0.6,
  cast: [
    { id: "tenma", x: 918, y: 250, face: "down", mood: "worried" },
    { id: "sebas", x: 976, y: 256, face: "left", mood: "scared" },
    { id: "sure", x: 942, y: 262, sit: true, mood: "tired" },
  ],
}));
const torch = film("A steady light", { end: "Watch him go", music: "" },
  reel(fallen, `
    ~ gust
    (The power went. Then somebody in the dark said “I’m absolutely fine”, and fell over.)
    tenma: [calm] Don’t crowd him, please. Sebas, isn’t it? I need light. On his face, not in his eyes.
    = 1
    > It’s shaking.
    tenma: [calm] Then lean on something. I do.
    @hold Hold the light steady|4
    = 2
    sure: [scared] I’m sure it’s nothing. I’m always sure.
    tenma: [warm] When did you last have water?
    sure: [shy] ... I don’t know.
    tenma: [warm] That’s a very good answer. Small sips.
    (He didn’t ask who it was. He didn’t ask what they had. He held a stranger’s wrist and counted.)
    ? Thank him. => tenma: [surprised] Oh. No, no. You held the light.
    ? Hand him his coat. => tenma: [shy] ... You noticed. Yes. I ought to be going.
    ~ neon
    = 3
    (When the lamps came back the man was sitting up, and there was nobody next to him but me.)`),
);

// ---------------------------------------------------------- the last knock
export const closest = (art) => {
  const know = { flags: art.flags, done: art.town.done, finished: true };
  const talks = (id) => [...art.flags].filter((f) => f.startsWith(`~${id}-`)).length;
  const [best] = Object.keys(friends).map((id) => [id, closeness(id, know) * 100 + talks(id)]).sort((a, c) => c[1] - a[1]);
  return best[1] >= 200 ? best[0] : "cook";
};
const EATEN = {
  cook: ["[surprised] ME? Nobody asks ME! ... No. No, I haven’t.", "[happy] I’ve got ten sticks here and nobody to shout at. Can I come in?"],
  barista: ["[calm] I’ve had coffee.", "[shy] ... That’s not food, is it. You’ve got me saying it now."],
  courier: ["[laughing] I had breakfast at my DAD’S!", "[warm] I’ve got no parcel. I just thought I’d knock."],
  nurse: ["[warm] I slept. I actually slept. So, no.", "[happy] I’ve brought soup. It’s for well people."],
  guard: ["[shy] I’m off duty. I don’t know when one eats.", "[warm] Now? Is it now?"],
  fisher: ["Hm.", "[warm] (He held up a fish.)"],
  nenek: ["[warm] That’s MY question, nak.", "[happy] Move. I’ll do the rice."],
  driver: ["[excited] I’ve been PAST THE LAMP! I haven’t had time to eat!", "[happy] Put the kettle on, I’ll tell you all of it!"],
  photographer: ["[calm] I’ve been in the darkroom since noon. What’s ‘eaten’?", "[warm] I’ve got your picture. It’s crooked."],
  student: ["[happy] I passed! I PASSED, Bang! I haven’t eaten since Wednesday!", "[warm] I wanted to tell you before I told the internet."],
  archivist: ["[shy] I closed early. I’ve never closed early.", "[happy] Is this what people do? Visit?"],
  keeper: ["[angry] I’ve walked past a BUS to get here. No.", "[warm] Eleven’s in your flowerpot, by the way."],
  stars: ["[surprised] It’s light out. I don’t usually eat when it’s light.", "[shy] I named one after your window. I thought you should know."],
  rider: ["[warm] I had a biscuit. At the ninth door. They were very kind about it.", "[happy] And I have a letter for you. It is only two days late."],
};
const lastKnock = {
  title: "Somebody at the door",
  end: "Let them in",
  skip: "Skip",
  music: "",
  shots(art) {
    const id = closest(art);
    const [one, two] = EATEN[id];
    const draw = doorway(id, "warm");
    const s = reel(draw, `
    @quiet 3
    ~ knock
    (One knock. Then nothing, politely.)`);
    s.push(
      { ...reel(draw, "(I got up.)")[0], key: "answer", pick: [["“Who is it?”"], ["“It’s open.”"], ["“Have you eaten?”"]] },
      ...reel(draw, `
    ~ door
    = 1
    ${id}: ${art.town.nameOf(id) === friends[id].name ? "[warm] It’s me." : "[shy] It’s only me."}
    > Have you eaten?
    ${id}: ${one}
    ${id}: ${two}
    @quiet 2.6`),
    );
    return s;
  },
};
export const middle = { fell, knocks, aloud, vigil, torch, knock: lastKnock };
