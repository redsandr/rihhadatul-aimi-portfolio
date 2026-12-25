// The nights before the letter: four knocks, one letter read out loud, a man
// asleep, a man on the road, and the very last knock of all.
import { W, glow } from "./drawing.js";
import { closeness, friends } from "./bonds.js";
import { place, reel } from "./place.js";

const at = (set) => (b, k, t, art) => place(b, art, typeof set === "function" ? set(art, t) : set, t, art.voice);
const film = (title, more, ...parts) => ({ title, ...more, shots: (art) => parts.flatMap((p) => (typeof p === "function" && !p.draw ? p(art) : p)).filter(Boolean) });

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
    (I put the sword up by the door. Next to the umbrella.)
    > I’m going to sit down for a minute.
    @quiet 3
    (It was a long minute. I heard the last bus, and then I heard it again.)
    ~ knock
    > ... I’m not in.`),
  reel(doorway("cook", "worried"), `
    = 1
    cook: [worried] You ARE in. I can hear you being quiet.
    cook: [shy] You didn’t come at ten past two. I burned four sticks looking at your window.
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
const reading = at((art) => ({
  at: ["street", 884, 362], zoom: 2, hour: "night",
  cast: [
    { id: "ashley", x: 850, y: 400, face: "down", mood: art.step > 1 ? "sad" : "smug" },
    { id: "andrew", x: 820, y: 404, face: "right", mood: "tired" },
    { id: "ciri", x: 896, y: 388, sit: true, mood: "calm" },
    { id: "sebas", x: 942, y: 402, face: "left", mood: "scared" },
    { id: "cook", x: 760, y: 396, mood: "calm" },
  ],
}));
const dates = (b, k, t, art) => {
  b.r(0, 0, W, 180, "#3a2a2c");
  glow(b, 160, 60, 200, "255,190,120", 0.24);
  b.r(62, 14, 200, 170, "#17111d").r(60, 12, 200, 170, "#fff7e4").r(60, 12, 200, 2, "#ffffff");
  for (let i = 0; i < 8; i++) b.r(76, 104 + i * 9, 158 - ((i * 23) % 50), 1, "#b99a76");
  // Eleven Thursdays, each of them changed by hand.
  const n = art.still ? 11 : Math.min(11, Math.floor(t * 1.5));
  for (let i = 0; i < 11; i++) {
    const [x, y] = [78 + (i % 4) * 45, 26 + Math.floor(i / 4) * 21];
    if (i > n) continue;
    b.text("Thursday", x + 17, y, 9, "#33466e");
    if (i < n) b.line(x - 4, y + 8, x + 38, y + 5, "#a8352a", 2);
  }
};
const aloud = film("Read it out loud", { end: "Take it back" },
  reel(reading, `
    ashley: [smug] You dropped your jacket. It had POST in it.
    > Ashley. Give it here.
    andrew: [tired] Leyley. It’s got an address on it. It isn’t yours.
    ashley: [excited] “Dear Sir or Madam!” Oh, it’s a GOOD one! “I am writing to apply...” He’s APPLYING! He’s got a TIE in here somewhere!
    cook: [happy] Louder! I can’t hear over the coals!
    ashley: [laughing] “...with great attention to detail.” Nobody’s ever been this polite to anybody! “I would be able to start on...”
    = 2
    @quiet 2`),
  reel(dates, `
    ashley: “... Thursday.”
    ashley: “Thursday.” It’s crossed out. “Thursday.” That one, too. They’re all...
    (She counted them. Not out loud.)`),
  reel(reading, `
    = 2
    (Nobody turned a stick.)
    ashley: [shy] ... It’s a boring letter. I was just doing the voice.
    (She folded it on the old folds, very exactly, and held it out.)
    ? It’s fine. It’s a draft. => ashley: [calm] Yeah. I’ve got a door like that.
    ? Say nothing. => andrew: [calm] Come on, Ash. ... Sorry, Sebas.
    (Ciri had stopped eating. She was looking at my pocket. She didn’t ask.)`),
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
  rider: ["[warm] I had a biscuit. At the ninth door. They were very kind about it.", "[happy] And I have a letter for you. It’s only two days late."],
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
export const middle = { knocks, aloud, vigil, torch, knock: lastKnock };
