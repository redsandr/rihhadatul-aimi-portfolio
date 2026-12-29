// Everything after somebody says goodbye. Each film is a place, the people in
// it, and what they say; the player holds, pulls, chews and waves.
import { limb } from "./hands.js";
import { ride } from "./town/ride.js";
import { SLEEVES, bread, cups, photo, pushing, screen, sleeved } from "./closeups.js";
import { COAT, CRACK, H, W, WARM, clamp, clock, clockFace, during, ease, glow, rain, shade } from "./drawing.js";
import { place, reel, voiceOf } from "./place.js";

const at = (set) => (b, k, t, art) => place(b, art, typeof set === "function" ? set(art, t) : set, t, art.voice);
const has = (art, f) => art.flags.has(f);
const film = (title, more, ...parts) => ({
  title,
  ...more,
  shots: (art) => parts.flatMap((p) => (typeof p === "function" ? p(art) : p)).filter(Boolean),
});
const only = (flag, ...parts) => (art) => (has(art, flag) ? parts.flatMap((p) => (typeof p === "function" ? p(art) : p)) : []);
const green = (x, y, r = 40) => (g) => {
  g.globalCompositeOperation = "lighter";
  const f = g.createRadialGradient(x, y, 2, x, y, r);
  f.addColorStop(0, `rgba(${CRACK},.8)`);
  f.addColorStop(1, `rgba(${CRACK},0)`);
  g.fillStyle = f;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = "source-over";
};
const blade = (b, x, y, a, k = 1) => {
  const { g } = b;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  b.r(-4, -84, 8, 88, "#2a2a3c").r(-3, -84, 6, 86, "#c9d6e2").r(-3, -84, 2, 86, "#ffffff").r(0, -78, 1, 74, "#8b91a0").spans(0, -91, [1, 2, 3, 4, 5, 6, 6], "#c9d6e2");
  b.r(-17, 2, 34, 6, "#2a2a3c").r(-16, 3, 32, 4, "#8b91a0").r(-16, 3, 32, 1, "#e9e6ee").r(-3, 8, 6, 24, "#49332f").r(-3, 12, 6, 1, "#8a6a55").r(-3, 18, 6, 1, "#8a6a55").r(-3, 24, 6, 1, "#8a6a55").ell(0, 35, 5, 4, "#8b91a0");
  g.restore();
};

// ------------------------------------------------------ Ciri goes, the first time
// 0 on the logs, 1 on their feet, 2 at the door, 3 she looks back, 4 she's going
// through, 5 it has shut, 6 the camp again.
const camp = (b, k, t, art) => {
  const s = art.step || 0;
  const gone = s === 4 ? ease(Math.min(1, k * 1.5)) : 0;
  const near = s > 1 && s < 6;
  const stays = s > 1;
  place(b, art, {
    at: near ? ["forest", 622, 171] : ["forest", 652, 206], zoom: 2, hour: "night",
    state: { door: s < 5 ? 1 : 0, fire: true },
    lights: [{ x: 662, y: 210, r: 90, power: 1 }, s < 5 && { x: 586, y: 164, r: 70, power: 0.8, color: "130,240,180" }].filter(Boolean),
    under: s > 1 && s < 5 ? green(586, 196, 44) : null,
    cast: [
      { id: "sebas", x: stays ? 634 : s ? 636 : 706, y: stays ? 212 : s ? 246 : 238, face: s ? "left" : "down", sit: !s, mood: "sad" },
      s < 5 && { id: "ciri", x: (near ? 594 : s ? 606 : 616) - gone * 8, y: (near ? 203 : s ? 246 : 238) - gone * 7, face: s === 1 || s === 3 ? "right" : s ? "left" : "down", sit: !s, mood: "calm", alpha: () => 1 - gone },
    ],
  }, t, art.voice);
};
const gift = (b, k, t) => {
  b.r(0, 0, W, H, "#101422");
  glow(b, 60, 150, 150, "255,170,100", 0.3);
  glow(b, 292, 50, 160, CRACK, 0.3);
  const over = during(t, 0.6, 2.8);
  blade(b, 160 + (1 - over) * 46, 128, -1.2 + over * 0.0, 1.35);
  b.r(0, 150, W, 30, COAT[1]);
};
const leave = film("The one who leaves", { end: "Stay by the fire", music: "ciri" },
  reel(camp, `
    @quiet 3
    ciri: [calm] I’m still angry.
    > I know.
    ciri: [sad] I’m going to go, and I’m going to be angry for a bit of the way. I wanted you to hear that from me.
    ? Shall I walk you to the edge? => ciri: [calm] ... Yes. All right. It’s four steps.
    ? Do you want me to leave you alone? => ciri: [calm] No. I want you to stand there and be sorry. You’re quite good at it.
    = 1
    ciri: [calm] I’ve left everywhere I’ve ever been, Sebas. I never told anybody first. I just went.
    ciri: [sad] So this is me telling somebody.
    > When?
    ciri: [calm] Now. If I sit down on that log I won’t get up.`),
  reel(gift, `
    ~ land
    (I held out the silver sword. She looked at it for a long time, and then she pushed it back.)
    ciri: [calm] I can’t carry two. The miller’s will do me.
    > It was a loan.
    ciri: [calm] It still is. I’ll want it back.`),
  reel(camp, `
    = 1
    (The light had got as far as her boots.)
    ? Have you got food? => ciri: [shy] ... Three sticks. I hid them at supper.
    ? Will your ribs be all right? => ciri: [calm] The nurse says four weeks. So, slowly.
    = 2
    ~ light
    (She put one foot over, and tried the ground with it, the way you’d test ice.)
    ciri: [calm] It’s only grass. I always jump. I’ve never looked at what I was landing on.
    @quiet 1.6
    = 3
    ciri: [sad] You could have said nothing. Just now. I’d never have known.
    > I know.
    ciri: [calm] ... Go home, Sebas. Eat something.
    = 4
    @quiet 2.6
    = 5
    @quiet 1.4
    (It closed the same way as the first time. By itself.)
    = 6
    (There are two logs by the fire.)`),
);

// ------------------------------------------------------------ eleven seconds
const PHONE = { x: 206, y: 92 };
const counter = at((art) => {
  const s = art.step;
  const off = s > 0 && s < 5;
  return {
    at: ["warung", s && s < 5 ? 178 : 500, s && s < 5 ? 130 : 190], zoom: 2, hour: off ? "night" : "room", only: off,
    lights: off ? [{ x: 206, y: 118, r: 80, power: 0.7, color: "130,160,230" }] : [], lamps: off ? 0.9 : 0.8,
    plain: false,
    cast: [
      { id: "sebastian", x: s && s < 5 ? 206 : 496, y: s && s < 5 ? 146 : 190, sit: !s || s > 4, face: s && s < 5 ? "left" : "down", mood: s > 4 ? "tired" : "calm" },
      { id: "sebas", x: s && s < 5 ? 262 : 530, y: s && s < 5 ? 160 : 190, sit: !s || s > 4, face: s && s < 5 ? "left" : "down", mood: "worried" },
      { id: "barista", x: s && s < 5 ? 110 : 430, y: s && s < 5 ? 92 : 150, face: "down", mood: "worried" },
    ],
  };
});
// Without a lamp, only the phone’s little window has any light in it.
const phone = (b, k, t, art) => {
  b.r(0, 0, W, H, "#07070f");
  glow(b, 160, 60, 120, "120,160,230", 0.24);
  b.r(108, 24, 104, 120, "#0d0c14").r(110, 26, 100, 116, "#3a3340").r(110, 26, 100, 3, "#5f5668").r(122, 38, 76, 22, "#0d0c14").r(124, 40, 72, 18, "#8fb4d8");
  const n = art.step < 2 ? 0 : Math.min(11, Math.floor(t * 1.0));
  clock(b, `0${String(n).padStart(2, "0")}`, "#24345a", 140, 42, 0.3);
  for (let i = 0; i < 12; i++) b.r(126 + (i % 3) * 24, 70 + Math.floor(i / 3) * 16, 18, 11, "#15121b").r(127 + (i % 3) * 24, 71 + Math.floor(i / 3) * 16, 16, 8, "#4f4658");
  const lift = during(t, 0, 0.8) * 26;
  b.r(62, 20 - lift, 30, 126, "#0d0c14").r(64, 22 - lift, 26, 122, "#2b2733").r(64, 22 - lift, 26, 26, "#443e50").r(64, 118 - lift, 26, 26, "#443e50").line(78, 146 - lift, 112, 138, "#0d0c14", 3);
};
const elevenSec = film("Eleven seconds", { end: "Put the lights on", music: "noir" },
  reel(counter, `
    sebastian: [calm] Same chair. You kept it warm.
    > The other one still wobbles.
    ~ gust
    (Every lamp on the street went out at once. The fridge sighed and stopped.)
    = 1
    barista: [scared] Nobody move! There’s a tray! I’m holding a TRAY!
    ~ ring
    (Something rang.)
    > Is that the phone?
    barista: [worried] That phone’s been dead since before I bought the place. It isn’t even plugged in.
    ~ ring
    sebastian: [scared] ... I know that ring. That’s my kitchen.
    ? Pick it up. => sebastian: [scared] What if it’s nobody?
    ? I’ll stand next to you. => sebastian: [calm] ... Yeah. Do that.`),
  reel(phone, `
    = 2
    ~ click
    sebastian: Castellanos.
    (A long breath of nothing. Then a girl’s voice, small, and very annoyed with him.)
    (“Dad? The food’s cold. Are you...”)
    sebastian: I’m here. I’m here, I’m just... I’m a bit late, sweetheart. Eat. Don’t wait. No. Wait. Wait for me.
    (“You always say th...”)
    ~ click
    (Eleven seconds.)`),
  reel(counter, `
    = 3
    @quiet 3.4
    sebastian: [sad] She said the food’s cold.
    ? She’s waiting for you. => sebastian: [warm] ... Yeah. She is, isn’t she.
    ? What will you say to her? => sebastian: [calm] That I’m late. She likes it when I start with the facts.
    ~ neon
    = 5
    barista: [calm] ... It’s back. I’m going to put this tray down now. And then I’m going to sit down.
    sebastian: [tired] I’ve been counting, kid. One smoke a night since I got here, and one I gave away. The box is empty.
    > Eleven nights.
    sebastian: [calm] I opened a file. The man at the mailbox. I’ve got a name for him. It’s Sebastian.
    > ... That’s you.
    sebastian: [smug] That’s what I thought, too. For about a day.
    ~ paper
    (He looked at the page for a long time. There was no name on it. He tore it out, folded it once, and put it by my cup.)
    sebastian: [calm] I don’t write down what a man hasn’t told me himself.
    sebastian: [warm] Somebody already knows, by the way. She bakes.`),
);

// ----------------------------------------------------- two cups, at the mill
const table = at((art) => ({
  at: ["mill", 520, 236], zoom: 2, hour: "night",
  lights: [{ x: 520, y: 236, r: 84, power: 1 }],
  cast: [
    { id: "theresa", x: 572, y: 262, sit: true, mood: "calm" },
    { id: "sebas", x: 468, y: 262, sit: true, mood: art.step ? "sad" : "shy" },
  ],
}));
const quietTalk = film("Two cups", { end: "Drink it while it’s hot", music: "theresa" },
  reel(table, `
    theresa: [calm] You’ve been stirring that for ten minutes. There’s nothing in it.
    > Sebastian says you know something.
    theresa: [warm] I know a lot of things. Most of them are about dough.
    ? The letter. => theresa: [calm] Yes. That one.
    ? Say nothing. => theresa: [calm] It’s in your left pocket. You hold it when it gets quiet.
    > Since when?
    theresa: [calm] The first night. You were soaked through. I asked if there was anything in that pocket that minded, and you put your hand over it and said it was fine.
    = 1
    > It isn’t the lightning. It was, once. For one night.
    > I went to the box every night. I stood there. It got to 2:15, and I put it back in my pocket.
    > If I post it, the night ends. And you all go home.
    theresa: Yes.`),
  (() => {
    const near = (b, k, t, art) => cups(b, t, { gap: art.step < 1 ? 84 : 84 - during(t, art.near ??= t, (art.near ?? t) + 2.4) * 84, hands: art.step > 0 });
    return reel(near, `
    > It’s quiet when you all go home.
    = 1
    @quiet 3.6
    theresa: I know it is. I’ve got an empty house, too.
    > You could’ve told me to post it.
    theresa: I could have. I didn’t want to either.
    @quiet 3`);
  })(),
);

// ----------------------------------------------------------- the seventh claim
const seventh = {
  title: "The seventh claim",
  skip: "Skip to this evening",
  end: "2:15",
  music: "theresa",
  shots(art) {
    // Only him and the box. Everybody who got him here is asleep, or working.
    const f = art.flags;
    const alone = (b, k, t, a) => {
      const s = a.step;
      const force = s === 2 ? 0.98 * (1 - during(t, 0, 1.6)) : s === 3 ? 0.5 : s === 4 ? 0.5 + a.force * 0.48 : s > 4 ? 1 : a.force;
      pushing(b, t, { force, hands: s > 4 ? [] : ["sebas"], time: s > 4 || (s === 0 && a.force > 0.92) || (s === 2 && t < 0.8) ? "215" : "214", wet: s < 5 });
    };
    const shots = [
      ...reel(alone, `
      > Six claims. Anybody can check those.
      > There’s a seventh. I never wrote it down.
      ~ paper
      (I’m ready.)
      @hold Hold to post it|3|0.98
      = 2
      ~ clock
      (2:15. My hand shook. 2:14.)
      = 3
      > I know how to push. I’ve had a lot of practice.
      @quiet 2.4
      (Across the road the cook turned a stick. He didn’t look up. He’s had one on the side, keeping warm, since ten.)
      ${f.has("cf") ? "(“It’s quiet when you all go home,” I’d said. And she’d moved her cup.)" : "(Nobody ever asked if I was ready. They asked if I’d eaten.)"}
      ? I have, tonight. => > ... I have, tonight.
      ? Not yet. After this. => > Not yet. After this.
      = 4
      (So I stopped pushing. I only opened my hand.)
      @hold Let go|2.2
      = 5
      ~ stamp
      @quiet 1.6`),
      ...reel((b, k, t) => {
        b.img(clockFace(), 0, 0);
        clock(b, "215");
        glow(b, 160, 95, 110, "255,90,72", 0.16);
      }, `
      (2:15.)
      @quiet 3
      (Nobody cheered. A tap dripped somewhere. It was the loudest quiet I’ve ever heard.)`),
    ];
    return shots;
  },
};

// ------------------------------------------------------------ ten for the lady
const stall = (more) => at((art, t) => ({
  at: ["street", 890, 362], zoom: 2, hour: "night",
  cast: [
    { id: "ciri", x: 880, y: 388, sit: true, mood: "happy", lift: art.still ? 0 : Math.abs(Math.sin(t * 6)) * (art.tap ? 1 : 0) },
    { id: "sebas", x: 928, y: 388, sit: true, mood: "happy" },
    { id: "cook", x: 822, y: 396, face: "down", mood: "excited" },
  ],
  over: more,
}));
const sticks = (b, art) => {
  const row = (x, y, n, label) => {
    b.r(x - 5, y - 26, 96, 32, "#17131e").r(x - 4, y - 25, 94, 30, "#2b2733").text(label, x + 43, y - 25, 8, "#f2e4c4");
    for (let i = 0; i < 10; i++) {
      const eaten = i < n;
      b.r(x + 2 + i * 9, y - 13, 1, 15, "#d8c19a");
      if (!eaten) b.r(x + i * 9, y - 13, 5, 3, "#8a4a34").r(x + i * 9, y - 9, 5, 3, "#a8623a").r(x + i * 9, y - 5, 5, 3, "#8a4a34");
    }
  };
  row(66, 172, Math.min(10, Math.floor((art.rival || 0) * 10)), "CIRI");
  row(166, 172, Math.min(10, art.count), "SEBAS");
};
const ten = film("Ten for the lady", { skip: "Skip to this evening", end: "Wipe your hands", music: "warung" },
  reel(stall(), `
    ~ sizzle
    cook: [excited] TEN FOR THE LADY!
    ciri: [surprised] I haven’t even sat down!
    cook: [shy] They were ready. They’re always ready. I make them every night, and then I remember.
    ciri: [warm] ... You kept my seat.
    cook: [excited] I told everyone it wobbles!`),
  reel(stall((b, t, _) => 0), `
    ciri: [smug] You, me, ten sticks. Loser pays.
    > You haven’t got any money.
    ciri: [smug] Then you’d better win.`),
  (art) => {
    const race = (b, k, t, a) => {
      stall()(b, k, t, a);
      sticks(b, a);
    };
    return reel(race, `
    cook: [excited] READY? BITE!
    @tap Bite!|10|6.5`);
  },
  (art) => {
    const after = (won) => (won
      ? `ciri: [angry] That’s not... you’ve been PRACTISING! Again! Best of three!`
      : `ciri: [happy] HA! And I only blinked TWICE!
    > You blinked to the OTHER SIDE OF THE TABLE!`);
    // Which one is decided while it runs, so both read the memo.
    const a = voiceOf(after(true));
    const l = voiceOf(after(false).split("\n")[0]);
    return [
      { scene: stall, draw: stall(), sec: 6, get who() { return "ciri"; }, get mood() { return (art.memo.won ? a : l).mood; }, get say() { return (art.memo.won ? a : l).say; } },
      ...reel(stall(), `
    > We can go again tomorr...
    @quiet 2.6
    ciri: [calm] No rematch, then.
    > No.
    ciri: [warm] What’s the time?
    > Quarter past two. And then it’ll be later.
    ciri: [excited] Then why are we SITTING here? You owe me a ride on that iron horse. One that WORKS.`),
    ];
  },
);

// -------------------------------------------------------- a morning, with Ciri
const beachSky = (b, t, blue) => {
  const sky = blue ? ["#1c2852", "#2f4478", "#54719f", "#8fa8c8"] : ["#4a5a94", "#a07f9c", "#e39a78", "#ffd9a0"];
  sky.forEach((c, i) => b.r(0, i * 20, W, 21, c));
  b.r(0, 78, W, 42, blue ? "#2f5478" : "#8a7f94");
  for (let i = 0; i < 24; i++) b.r(((i * 61 + t * (6 + (i % 4) * 2)) % (W + 40)) - 20, 80 + ((i * 17) % 38), 14 + (i % 3) * 8, 1, blue ? "#6f94b8" : "#f0b890");
  const wash = Math.sin(t * 0.7) * 6;
  b.r(0, 118, W, 62, "#b8a688").r(0, 118 + wash, W, 3, "#e8f0f4").r(0, 121 + wash, W, 8, "#9c8c74");
  for (let i = 0; i < 40; i++) b.r((i * 83) % W, 134 + ((i * 29) % 44), 2, 1, i % 2 ? "#a4906f" : "#d0bf9f");
};
const stand = (b, art, id, x, y, face, k = 2, mood = "calm") => {
  const s = id === "sebas" ? art.me : art.guest(id);
  const v = art.voice;
  const lips = v?.id === id && v.t < v.sec && Math.floor(v.t * 8) % 2 === 1;
  const img = face === "down" && s.look ? s.look(v?.id === id && v.mood ? v.mood : mood, false, lips, false) : s[face][0];
  b.g.globalAlpha = 0.25;
  b.ell(x, y, 24, 4, "#0f0c14");
  b.g.globalAlpha = 1;
  b.img(img, x - (img.width * k) / 2, y - img.height * k, img.width * k, img.height * k);
};
const beach = (b, k, t, art) => {
  beachSky(b, t, true);
  const barefoot = art.step > 0;
  if (barefoot) b.r(214, 160, 9, 6, "#49332f").r(226, 161, 9, 6, "#49332f");
  const bob = barefoot && art.step < 3 ? Math.sin(t * 3) * 2 : 0;
  stand(b, art, "ciri", 128, 160 + bob, art.step === 2 ? "up" : "down", 2, "warm");
  stand(b, art, "sebas", 190, 166, "down", 2, "calm");
  shade(b, "30,40,90", 0.2);
};
const MOVES = [["High", -0.5], ["Low", 2.4], ["Turn", 1.2]];
const lesson = (b, k, t, art) => {
  beachSky(b, t, true);
  stand(b, art, "ciri", 112, 164, "down", 2, "smug");
  stand(b, art, "sebas", 206, 164, "down", 2, "worried");
  const want = MOVES[clamp(art.step, 0, 2)][1];
  const sway = art.still ? 0 : Math.sin(t * 1.6) * 0.05;
  blade(b, 140, 122, want + sway, 0.62);
  blade(b, 234, 124, (art.right ?? 0.9) + sway * 2, 0.62);
  shade(b, "30,40,90", 0.16);
};
const learn = (step, call, right, wrong) => (art) => {
  const draw = (b, k, t, a) => {
    // His blade follows whatever the player picked.
    const got = a.memo[`move${step}`];
    a.right = got === undefined ? 0.9 : MOVES[got][1];
    lesson(b, k, t, a);
  };
  return [{ scene: lesson, draw, step, key: `move${step}`, ...voiceOf(`ciri: ${call}`), sec: 6, pick: MOVES.map(([label], i) => [label, voiceOf(`ciri: ${i === step ? right : wrong}`)]) }];
};
// The same riders as in town: both hands on the bars, both feet somewhere.
const riding = (art, who, pal, t, go) => {
  const sheet = (id) => (id === "sebas" ? art.me : id && art.guest(id));
  return ride(`${who}+${pal || ""}`, "right", { sheet: sheet(who), pal: sheet(pal), go: go && !art.still, rev: go ? 0.6 : 0, foot: go ? 1 : 0, spin: Math.floor(t * 12) % 4, hum: go && !art.still ? Math.floor(t * 12) % 2 : 0 }, art.town.bikeArt.right);
};
const bikeRide = at((art, t) => {
  const s = art.step;
  return {
    at: ["street", 1040, 262], zoom: 2, hour: "blue",
    cast: s < 1
      ? [{ id: "ciri", x: 1010, y: 292, face: "down", mood: "excited" }, { id: "sebas", x: 1056, y: 294, face: "down", mood: "worried" }]
      : [],
    over: s < 1 ? null : (b, tt) => {
      const { town } = art;
      const go = art.still ? 0.4 : ((tt * 0.42) % 1.5) - 0.2;
      const x = go * W;
      const bump = art.still ? 0 : Math.sin(tt * 20);
      for (let i = 0; i < 9; i++) b.r(x - 60 - i * 22, 120 + ((i * 13) % 40), 16, 1, "#c9d6e2");
      const both = riding(art, "ciri", "sebas", tt, true);
      b.img(both, x - both.width, 164 - both.height * 2 + bump, both.width * 2, both.height * 2);
    },
  };
});
const ironHorse = film("Iron horse", { skip: "Skip to this evening", end: "Up the hill", music: "ciri" },
  reel(bikeRide, `
    ~ jingle
    > It’s got oil in it. I checked. It’s got petrol in it. I checked twice.
    ciri: [excited] I’m driving.
    > You’ve never driven.
    ciri: [smug] I’ve ridden a horse off a cliff. Which end’s the angry end?
    ? The right hand. Gently. GENTLY. => ciri: [excited] Gently! Right! I know that word!
    ? Can I get on first? => ciri: [laughing] Oh! Yes. That’s how you do it with two people.
    = 1
    ~ rev
    ciri: [excited] IT DOESN’T EVEN GET TIRED!
    > THAT WAS A RED LIGHT!
    ciri: [excited] IT WAS VERY PRETTY!
    @hold Hold on|2.6`),
  reel(beach, `
    ~ wave
    (The tide was out. Neither of us said anything for a bit.)
    ciri: [calm] I’ve been to so many coasts. There was always something behind me.
    > What’s behind you now?
    ciri: [curious] ... A motorbike. A man with sand in his socks.
    = 1
    (She took her boots off and put them next to each other, very straight, like somebody who’s seen it done.)
    ciri: [excited] It’s COLD! It’s cold and it goes AWAY from you!
    = 2
    ciri: [laughing] It’s coming BACK! Sebas! It comes BACK!
    > It does that. That’s its whole thing.
    = 3
    ciri: [warm] That’s its whole thing.`),
  reel(lesson, `
    ciri: [smug] You brought it. Good. Show me how you’ve been holding it.
    > Like this?
    ciri: [laughing] That’s how you hold an umbrella. Do what I do.`),
  learn(0, "[calm] The sun’s in your eyes, and he’s taller than you. Where does the blade go?", "[happy] HIGH! Yes! And your feet woke up!", "[laughing] Now you’ve no head. Look at mine. High."),
  learn(1, "[calm] A hound. Fast, and it isn’t polite. Where?", "[excited] Low! It’d have run straight onto it!", "[laughing] It’s eating your shoe. Low, Sebas."),
  learn(2, "[calm] And now somebody’s behind you.", "[surprised] ... You turned. You didn’t flinch. You just turned.", "[calm] Slower. It isn’t a jump. You only turn round and look at it."),
  reel(lesson, `
    = 2
    ciri: [warm] There. You’re holding it right.
    > It’s not heavy, when you’re not trying to hold it still.
    ciri: [warm] No. Nothing is.`),
);

const RAYS = ["#5d6ba0", "#8f7fae", "#d98f86", "#f6b98a", "#ffdca0"];
const NIGHTS = ["#141a3a", "#1f2a55", "#2f3f72", "#46588c", "#6a7ba6"];
const mixHex = (a, b, k) => {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k))})`;
};
// The first sunrise in eleven nights. It takes as long as they talk.
const hill = (b, k, t, art) => {
  const up = art.still ? Math.min(1, art.step / 5) : clamp(art.step / 6 + Math.min(0.16, t * 0.002));
  RAYS.forEach((c, i) => b.r(0, i * 24, W, 25, mixHex(NIGHTS[i], c, up)));
  for (let i = 0; i < 40; i++) {
    b.g.globalAlpha = Math.max(0, 0.7 - up * 1.4);
    b.r((i * 73) % W, (i * 37) % 76, 1, 1, "#e9e6ee");
  }
  b.g.globalAlpha = 1;
  const y = 132 - up * 44;
  glow(b, 160, y, 150, "255,214,150", up * 0.65);
  if (up > 0.2) b.ell(160, y, 17, 17, "#fff3cf");
  b.spans(160, 104, Array.from({ length: 16 }, (_, i) => 240 + i * 8), mixHex("#1c2440", "#7a7a86", up));
  // The town, all the way down there, with its lamps going out.
  for (let i = 0; i < 15; i++) {
    const x = 44 + i * 16;
    const h = 6 + ((i * 7) % 11);
    b.r(x, 119 - h, 13, h + 3, mixHex("#141a33", "#5c5a6c", up));
    if (i / 15 > up) b.r(x + 4, 121 - h, 2, 2, "#ffcf86");
  }
  b.spans(160, 120, Array.from({ length: 60 }, (_, i) => Math.min(W + 40, 270 + i * 8)), mixHex("#1b2a22", "#5b6d47", up));
  for (let i = 0; i < 70; i++) b.r((i * 47) % W, 128 + ((i * 31) % 50), 1, 3, mixHex("#24382c", "#7c8c58", up));
  b.r(98, 158, 124, 5, "#49332f").r(98, 158, 124, 2, mixHex("#4a3a3a", "#b98a5e", up)).r(106, 163, 4, 12, "#2f2126").r(210, 163, 4, 12, "#2f2126");
  if (art.step < 8) {
    const sit = (id, x) => {
      const s = id === "sebas" ? art.me : art.guest(id);
      const v = art.voice;
      const lips = v?.id === id && v.t < v.sec && Math.floor(v.t * 8) % 2 === 1;
      const img = s.look(v?.id === id && v.mood ? v.mood : "calm", !art.still && (t + x) % 4.3 < 0.13, lips, true);
      b.img(img, x - img.width, 172 - img.height * 2, img.width * 2, img.height * 2);
    };
    sit("sebas", 134);
    sit("ciri", 188);
  }
  shade(b, up < 0.4 ? "20,24,60" : "255,190,130", up < 0.4 ? 0.3 - up * 0.6 : 0.06);
};
const sunrise = film("The first sun", { skip: "Skip to this evening", end: "Put the camera on the fence", music: "ciri" },
  reel(hill, `
    ciri: [calm] Does it always take this long?
    > I don’t know. I’m usually asleep. Or I’m not, and I’m looking at a screen.
    = 1
    ciri: [curious] Ask me something. You never ask. You just look worried and hand people things.
    ? What did you do, after the forest? => ciri: [calm] Walked. For days. I kept turning round to tell somebody something, and it was a tree.
    ? Were you afraid you wouldn’t get back? => ciri: [sad] Every morning. So I made the door again every morning. Only to look at it.
    ? Did you eat? => ciri: [laughing] ... Three sticks. I told you three. It was four.
    = 2
    ciri: [calm] I used to think I ran because of what was behind me.
    ciri: [sad] But there’s been nothing behind me for a while now. And I still sleep in my boots.
    ? You took them off today. => ciri: [surprised] ... I did. I put them next to each other and everything.
    ? It takes a while. => ciri: [warm] You say that like somebody it’s taking a while for.
    = 3
    ciri: [calm] Everyone who ever looked for me wanted something. I kept waiting for what you wanted.
    > I wanted to know if you’d eaten.
    ciri: [sad] ... I know. I waited anyway. I’m sorry about that.
    ? You don’t have to be. => ciri: [warm] I know. I wanted to say one that I meant.
    ? What are you waiting for now? => ciri: [warm] Nothing. It’s awful. It’s lovely.
    = 4
    > I had friends who moved away. One at a time. They wrote. I was busy, and I thought I’d answer properly, later.
    ciri: [calm] And later?
    > Later there was only one of them still writing. There was one on Wednesday. I wrote back. I still haven’t sent it.
    ciri: [calm] So write to them.
    > It’s been years. It’d have to be a very good letter.
    ciri: [warm] I’ve been late by a hundred. They still opened the door.
    = 5
    @quiet 4
    ciri: [excited] LOOK! Sebas, look, look, the roofs!
    = 6
    (It came up over the warung first. Then the archive. Then my window, which for once was the dark one.)
    ciri: [warm] You did that.
    > We all did that.
    ciri: [smug] I pushed the last bit.`),
);
const camera = (b, k, t, art) => {
  hill(b, k, t, { ...art, step: 6 });
  const left = art.step ? Math.max(0, 10 - Math.floor(t)) : 10;
  b.r(0, 0, W, 10, "#0f0c14").r(0, 170, W, 10, "#0f0c14");
  for (const [x, y, dx, dy] of [[78, 20, 1, 1], [242, 20, -1, 1], [78, 160, 1, -1], [242, 160, -1, -1]]) b.r(dx > 0 ? x : x - 14, y, 14, 1, "#fffaf0").r(x, dy > 0 ? y : y - 14, 1, 14, "#fffaf0");
  if (art.step) b.text(String(left), 160, 22, 26, "#fffaf0");
};
const tenSec = film("Ten seconds", { skip: "Skip to this evening", end: "Keep it", music: "ciri" },
  reel(camera, `
    (It’s borrowed. It has a timer. Ten seconds, and one picture left on the roll.)
    ciri: [worried] What do I do with my face?
    > Nothing. That’s the hard part.
    ciri: [worried] What do I do with my HANDS?
    ? Whatever they’re doing. => ciri: [laughing] They’re panicking, Sebas!
    ? Both of them on the bench. => ciri: [warm] ... Both hands. Where people can see them.`),
  () => {
    const draw = (b, k, t, a) => camera(b, k, t, { ...a, step: 1 });
    const line = (text, sec) => ({ scene: camera, draw, step: 1, ...voiceOf(text), sec, sound: "tap" });
    return [
      { ...line("> Ten. Look at the little red light.", 3), scene: draw },
      { ...line("ciri: [worried] Is it now? Is it now?", 2.4), scene: draw },
      { ...line("> Six. Not yet.", 2), scene: draw },
      { ...line("ciri: [calm] Sebas?", 1.4), scene: draw },
      { ...line("> Two.", 1.4), scene: draw },
    ];
  },
  reel((b, k, t, art) => {
    b.r(0, 0, W, H, "#1b1626");
    glow(b, 160, 70, 190, "255,200,130", 0.24);
    photo(b, art, 160, 88, 1.18, 1);
    shade(b, "255,244,224", 0.7 * (1 - during(t, 0, 1.6)));
  }, `
    ~ shutter
    (On the last second she leaned on my shoulder.)
    (I’m not looking at the camera. Neither is she. It’s the best one on the roll.)`),
);
const road = at((art, t) => {
  const s = art.step;
  return {
    at: ["hill", 330, 250], zoom: 2, hour: s > 4 ? "day" : "gold",
    under: s > 1 && s < 5 ? green(436, 246, 56) : null,
    cast: [
      { id: "sebas", x: 306, y: 280, face: art.memo.look === 1 && s > 3 ? "left" : "right", mood: "sad" },
      s < 3 && { id: "ciri", x: 344, y: 280, face: "left", mood: "calm" },
      s >= 3 && s < 5 && { id: "ciri", x: 344, y: 280, face: "right", to: [430, 262], sec: 9, from: art.walkFrom ??= t, alpha: (q) => 1 - clamp((q - art.walkFrom - 8.4) / 1.6) },
    ],
  };
});
const bye = film("So take it", { skip: "Skip to this evening", end: "Ride home", music: "ciri" },
  reel(road, `
    > This is yours.
    ciri: [calm] I said I’d be back for it.
    > So take it.
    @quiet 2.6
    ciri: [sad] ... If I leave it here, that’s still true.
    = 1
    ? It’s only true if it can happen. => ciri: [warm] It doesn’t have to happen. It only has to be true.
    ? I’ll keep it by the door. => ciri: [warm] By the door. I know. I’ve been picturing it.
    ciri: [calm] The night’s closing behind me. I can feel it. There are a thousand doors, and none of them will open on this street again.
    > I know.
    ciri: [warm] You asked me if I’d eaten. That’s all you did. You’ve no idea, have you?
    ? Neither have you. => ciri: [laughing] No! Good! Let’s leave it like that!
    ? You made me brave. => ciri: [warm] No. I made you late for bed. You were already the other thing.
    @quiet 2.4
    ciri: [warm] Sebas? Again tomorrow?
    @quiet 3.2
    > Tomorrow. ... Yeah.
    (She’d asked me that once before, with sauce on her chin. That time I was the only one who knew.)
    = 2
    ~ light
    ciri: [calm] Watch this. No jumping.`),
  (art) => {
    const s = reel(road, `
    = 2
    ? Watch her go
    ? Look away`.replace("? Watch", "(She turned round to go.)\n? Watch"));
    s[0].key = "look";
    return s;
  },
  reel(road, `
    = 3
    @quiet 9.6
    = 5
    (She walked. She didn’t run once. I don’t think she’d ever done it before.)
    (The way down was the same road. The bike’s very light with one person on it.)`),
);

// --------------------------------------------------- what everybody put off
const Z = "Leave them to it";
const moment = (title, set, text, end = Z) => film(title, { end, music: "morning" }, reel(typeof set === "function" ? set : at(set), text));
// The investors, in the chairs they always take.
const FOUR = [["fomo", 306, 196, "down"], ["loss", 366, 196, "down"], ["calm", 306, 258, "up"], ["sure", 366, 258, "up"]].map(([id, x, y, face]) => ({ id, x, y, face, sit: true }));
const near = (scene, x, y, cast, more) => ({ at: [scene, x, y], zoom: 2, hour: "gold", cast, ...more });
const umbrella = (x, y) => (b, t, [ox, oy, z]) => {
  const [px, py] = [(x - ox) * z, (y - oy) * z];
  b.r(px, py, 2, 60, "#3a3440").spans(px + 1, py - 22, [8, 26, 40, 52, 62, 70, 78, 84, 88, 92, 94, 96], "#5f6679").spans(px - 8, py - 20, [6, 16, 26, 34, 42, 48], "#7c8496").r(px - 47, py - 11, 96, 2, "#454b5c");
  rain(b, t, 30, "#ffe2c0", 2);
};
const sign = (b, t, art, [ox, oy, z]) => {
  const k = art.step > 1 ? 1 : art.force;
  const [x, y] = [(752 - ox) * z, (296 - oy) * z + (1 - k) * 58];
  b.r(x - 66, y, 132, 28, "#2f2126").r(x - 64, y + 2, 128, 24, WARM[1]).r(x - 64, y + 2, 128, 2, "#d9705c").text("BANG ZUL", x, y + 4, 14, "#fff0d2");
  b.r(x + 70, y + 6, 3, 120, "#8a6a55").r(x + 92, y + 6, 3, 120, "#8a6a55");
  for (let i = 0; i < 9; i++) b.r(x + 70, y + 14 + i * 12, 25, 3, "#b98a5e");
};
const moments = {
  cook: moment("The sign", (b, k, t, art) => at({ ...near("street", 752, 344, [{ id: "cook", x: 716, y: 384, mood: "shy" }, { id: "sebas", x: 806, y: 400, face: "up" }]), over: (q, tt, o) => sign(q, tt, art, o) })(b, k, t, art), `
    cook: [shy] My nephew painted it a year ago. It’s been behind the rice.
    > Why?
    cook: [worried] It’s got my NAME on it. If it’s got my name on it, I can’t say it was somebody else’s satay.
    (He went up. I’ve never held anything as hard as that ladder.)
    @hold Hold the ladder|2.4
    = 2
    ~ land
    cook: [calm] ...
    @quiet 3
    (He looked at it. For the first time since I’ve known him, the stall was quiet.)
    cook: [warm] It’s straight.
    ? It’s very straight. => cook: [happy] He’ll be unbearable. I’m going to call him.
    ? Two sticks, Bang Zul? => cook: [warm] ... Two. For you, two. In my normal voice.`),
  barista: moment("The top shelf", near("warung", 130, 118, [{ id: "barista", x: 96, y: 160, mood: "calm" }, { id: "sebas", x: 160, y: 170, face: "left" }]), `
    (He reached past every cup he uses, to the one he dusts.)
    barista: [calm] Nine years ago he put that down and said, “See you tomorrow.”
    > And?
    barista: [sad] And I kept it clean. For tomorrow.
    ~ cup
    (He poured. It’s only a cup. It holds the same as the others.)
    @hold Sit with him|2.4
    barista: [warm] ... It’s good. I make good coffee. Nobody told me.
    ? It’s tomorrow. => barista: [warm] Yes. I think it’s been tomorrow for a while.
    ? What did he drink? => barista: [laughing] Tea. The idiot. Nine years.
    (Then he reached under the counter, and turned the radio on.)`),
  courier: moment("One parcel", (b, k, t, art) => at({
    ...near("street", 1400, 176, [
      art.step > 0 && { id: "dad", x: 1400, y: 207, mood: "warm" },
      { id: "courier", x: art.step > 0 ? 1366 : 1386, y: 218, face: art.step > 0 ? "right" : "up", mood: "scared" },
      { id: "sebas", x: 1434, y: 224, face: "left" },
    ]),
    // The door’s open, and there’s a kitchen behind it.
    under: (g) => {
      if (art.step < 1) return;
      for (const [x, y, w, h, c] of [[1386, 146, 28, 60, "#ffcf86"], [1386, 146, 28, 14, "#fff0d2"], [1389, 166, 8, 6, "#c98a4b"], [1386, 198, 28, 8, "#e0a860"]]) {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
      }
    },
  })(b, k, t, art), `
    (He’s been standing here for ten minutes. I’ve never seen him stand.)
    courier: [scared] I can carry a fridge up six floors. I can’t press that.
    > What’s in the letter?
    courier: [sad] It says I’m a courier. It says I’m GOOD at it. It came back unopened. So I thought, fine. By hand.
    @hold Press the bell for him|1
    ~ door
    = 1
    @quiet 3.2
    (A man in a vest. The same eyebrows.)
    (“You’re out of breath,” he said. “You were always out of breath. Come in, Fikri.”)
    courier: [warm] ... I’m not in a hurry.`),
  nurse: moment("End of shift", (b, k, t, art) => at({ ...near("street", 1376, 214, [{ id: "nurse", x: 1366, y: 246, face: "down", mood: "tired" }, { id: "sebas", x: 1392, y: 248, face: "down" }]), over: umbrella(1380, 172) })(b, k, t, art), `
    nurse: [surprised] It’s light. I’ve only ever seen this from the wrong side.
    > You’re going home on time.
    nurse: [warm] They gave me days. I asked, and they said, “Oh, all right.” Three years I didn’t ask.
    (It rained a little, with the sun in it. She’d brought an umbrella, and I held it.)
    @hold Walk slowly|2.6
    nurse: [calm] I say their names when I get to my door. Everyone from the night. Then I leave them outside, and I go in.
    ? Say them. I’ll wait. => nurse: [calm] ... Pak Iskandar. The Wahyuni twins. Little Reza, who bites. Bu Farida.
    ? You don’t have to say it out loud. => nurse: [warm] I know. But you’re holding the umbrella, so.
    nurse: [warm] And Sebas. Who got home dry.`),
  guard: moment("Off duty", (b, k, t, art) => at({ ...near("street", 236, 214, [{ id: "guard", x: 206, y: 240, mood: "calm" }, { id: "sebas", x: 280, y: 244, face: "left" }]), over: (q) => {
    q.r(148, 60, 70, 58, "#8a6a55").r(151, 63, 64, 52, "#fffaf0");
    const tone = ["#c5402f", "#cda95a", "#33466e"][art.memo.paint ?? 1];
    q.r(151, 63, 64, 20, "#8fa8c8").r(151, 83, 64, 32, "#6a5a5c");
    for (let i = 0; i < 7; i++) q.r(154 + i * 9, 76 - ((i * 5) % 9), 7, 22, i === 3 ? tone : "#4a4458");
    if (art.memo.paint !== undefined) for (let i = 0; i < 9; i++) q.r(156 + i * 6, 101 + ((i * 3) % 6), 3, 7, ["#c5402f", "#34604f", "#cda95a", "#7a2f45", "#33466e"][i % 5]);
  } })(b, k, t, art), `
    (His cap was on the wall. I didn’t recognise him without it.)
    guard: [shy] I used to be good at this. Then somebody gave me a torch.
    > What is it?
    guard: [warm] It’s the street. It’s everyone. I wanted to get it down while they were all still standing in it.
    guard: [worried] I can’t decide on your roof.
    ? Red. => guard: [happy] Red! Yes! Terrible for a disguise!
    ? Yellow, like the window. => guard: [warm] Like the window. ... Eleven nights I walked past that window. Yes.
    ? Blue. It was night. => guard: [calm] Blue. So you can see what the lamp was for.
    guard: [warm] There. All present. I’ve counted.`),
  fisher: moment("The knot", (b, k, t, art) => at({ ...near("street", 330, 394, [{ id: "fisher", x: 308, y: 413, face: "down", mood: "calm" }, { id: "sebas", x: 350, y: 414, face: "left" }]), over: (q, tt) => {
    const away = art.step > 1 ? Math.min(150, tt * 6) : 0;
    q.r(170 + away, 158, 74, 12, "#2f2126").r(172 + away, 158, 70, 9, "#a8453d").r(172 + away, 158, 70, 2, "#d9705c").r(200 + away, 140, 22, 18, "#6a473d").text("SITI", 207 + away, 159, 7, "#fff0d2");
    if (art.step < 2) q.line(140, 128, 172, 160, "#d8c19a", 2);
  } })(b, k, t, art), `
    fisher: Hm.
    > No rod today?
    fisher: [calm] There’s no hook on it. Never was.
    > I know. You told me.
    fisher: [sad] It’s her name, on the boat. If I took it out, that’d be the last thing I did with her.
    (The knot was older than I am. We did it together. He let me find the end.)
    @hold Loosen the knot|3
    = 2
    ~ wave
    @quiet 3.4
    fisher: [warm] ... Look at that. She always did want to see the other side.
    ? Aren’t you going with it? => fisher: [happy] Hm. No. I’m having breakfast.
    ? She floats. => fisher: [laughing] Hah! She does. She does float.`),
  nenek: moment("Somebody’s house", near("street", 1214, 198, [{ id: "nenek", x: 1194, y: 232, face: "up", mood: "shy" }, { id: "sebas", x: 1222, y: 236, face: "up" }]), `
    nenek: [calm] I was born behind that wall. Where the red light is. My mother had the bed there.
    > It’s been a studio for years.
    nenek: [shy] I know, nak. I sit across the road and I watch people have their picture taken in my kitchen.
    (It’s forty steps. She let me count them.)
    @hold Walk next to her|3
    ~ knock
    nenek: [worried] What do I say?
    ? Say you used to live here. => nenek: [warm] Used to. ... Yes. That’s the word. That’s all right.
    ? Say you’d like a picture. => nenek: [laughing] In THIS scarf? ... In this scarf.
    (The photographer opened the door, and looked at her, and stepped back to let her in first.)
    nenek: [happy] You’ve moved the window!`),
  photographer: moment("Sitting still", near("street", 1214, 176, [{ id: "photographer", x: 1206, y: 208, mood: "worried", sit: true }, { id: "sebas", x: 1250, y: 214, face: "left" }]), `
    photographer: [worried] I don’t do this side.
    > Chin down. Left a little.
    photographer: [angry] I KNOW what to do with a chin!
    photographer: [shy] ... My mother has four hundred of my pictures. I’m not in one of them.
    > Don’t smile.
    photographer: [surprised] I wasn’t going to.
    > Good. Think about the crooked one.
    @hold Press the shutter|0.8
    ~ shutter
    photographer: [laughing] You tilted it. You TILTED it!
    > Everything good is a bit crooked.
    photographer: [warm] Write the name on the back. All of it. Laila.`),
  driver: moment("The last lamp", (b, k, t, art) => at({ ...near("street", 1440, 248, [{ id: "sebas", x: 1404, y: 270, face: "right" }]), over: (q, tt) => {
    const off = art.step > 1;
    if (off) art.left ??= tt;
    const bike = riding(art, "driver", "", tt, off);
    q.img(bike, 120 + (off ? Math.min(240, (tt - art.left) * 34) : 0), 166 - bike.height * 2, bike.width * 2, bike.height * 2);
  } })(b, k, t, art), `
    driver: [excited] I’ve told four hundred people about the view from the hill!
    > And you’ve never gone up there for yourself.
    driver: [shy] There’s always been somebody on the back. When there isn’t, I turn round here. My hands do it.
    driver: [worried] What if it’s not as nice, with nobody to show it to?
    ? Then you’ll have something new to say. => driver: [laughing] HAH! True! I’m sick of the old one!
    ? I’ll be here. Go and look. => driver: [warm] ... Don’t wave until I’m past it. I’ll look at you.
    ~ rev
    = 2
    (The lamp. The end of the kerb. Then the bit of road he’s only ever done for somebody else.)
    @tap Wave|8
    (He didn’t turn round. He put one hand up.)`),
  student: moment("The last page", at({ at: ["grave", 300, 190], zoom: 2, hour: "gold", cast: [{ id: "student", x: 286, y: 226, face: "down", mood: "sad" }, { id: "sebas", x: 330, y: 230, face: "left" }] }), `
    student: [calm] Page a hundred and twelve. Conclusion.
    (He’d brought all of it. He only wanted to read his dad the end.)
    student: [shy] He sold a motorbike for my first semester. He told everyone I was going to be a professor. I got a C in statistics, and he framed it.
    (There’s wind up here.)
    @hold Hold the page still|3
    student: [sad] “In conclusion, the difference was significant.”
    @quiet 2.4
    student: [warm] That’s it. That’s the last line. I kept thinking there’d be more.
    ? It was significant. => student: [laughing] p less than nought point nought five, Bang.
    ? What did you put in the thanks? => student: [warm] “To my father, who can’t check this.” I left it in.`),
  archivist: moment("The twelfth guest", near("archive", 150, 120, [{ id: "archivist", x: 128, y: 150, mood: "shy" }, { id: "sebas", x: 176, y: 156, face: "left" }]), `
    archivist: [shy] You needn’t. The last eleven visitors were me.
    > I know. One hand, very steady.
    archivist: [worried] And the twelfth one? That shook?
    > That was me, looking for the date. I didn’t sign it.
    (He turned the book round. The pen was already uncapped.)
    archivist: [calm] Name of visitor.
    ? Sebas. => archivist: [warm] “Sebas.” That’s how people say it. That’s good enough for a record.
    ? Rihhadatul Aimi. => archivist: [happy] All of it! Oh, it fills the whole LINE!
    ~ stamp
    archivist: [warm] Purpose of visit?
    > To visit.
    archivist: [happy] ... There isn’t a box for that. I’ll draw one.`),
  hill: moment("One blanket", near("hill", 330, 250, [{ id: "keeper", x: 312, y: 268, sit: true, mood: "warm" }, { id: "stars", x: 348, y: 268, sit: true, mood: "shy" }]), `
    (Eleven goats, two people, one blanket. It’s not a large blanket.)
    stars: [calm] That one’s going out. That one, too. They’re still there, you know. It’s only too bright to see them.
    keeper: [smug] Like Eleven behind a bush.
    stars: [laughing] ... Exactly like Eleven behind a bush.
    ? Leave them alone. => (I went back down the way I came. A goat saw me. It didn’t say anything.)
    ? Cough. Loudly. => keeper: [angry] There’s a PATH over there, Sebas! And it goes DOWN!`, "Go down quietly"),
  rider: moment("The late round", near("street", 520, 236, [{ id: "rider", x: 500, y: 262, face: "down", mood: "worried" }, { id: "sebas", x: 540, y: 264, face: "left" }]), `
    rider: [worried] Two hundred and six. They were behind a cupboard, at the depot. I have them by street. Some of the streets are not there.
    > Then we’ll ask.
    rider: [shy] I have practised it. “Good morning. This is late. I am sorry.” Is that enough?
    ? That’s enough. => rider: [warm] It is what I would want.
    ? Say it like you mean Thursday. => rider: [laughing] Good morning. This is VERY late.
    @hold Carry half the bag|2.4
    ~ knock
    (At the first door a man of sixty opened a birthday card. It was for a boy of nine. He read it twice.)
    (“It’s lovely,” he said. “It’s from my gran.”)
    rider: [warm] ... One.`),
  investors: moment("Four men at a table", near("warung", 330, 190, [{ id: "barista", x: 230, y: 170, mood: "surprised" }, { id: "sebas", x: 400, y: 250, face: "left" }, ...FOUR]), `
    (The one who’s always sure put his cup down.)
    (“I don’t know,” he said.)
    @quiet 2.4
    (Nobody moved. He looked as if he’d put down something heavy.)
    (“I’ve no idea,” he said, louder. “I’ve never had ANY idea.”)
    @tap Clap|10
    barista: [laughing] That’s the first correct thing anybody’s said at that table.`),
};

// --------------------------------------------------------- the guests go home
const porch = (cast, more) => at((art, t) => ({ at: ["street", 500, 212], zoom: 2, hour: "day", cast: typeof cast === "function" ? cast(art, t) : cast, ...more }));
const stairs = (cast) => at((art, t) => ({ at: ["street", 1410, 196], zoom: 2, hour: "day", cast: cast(art, t) }));
const goodbyes = film("Everybody goes home", { skip: "Skip to this evening", end: "One left", music: "morning" },
  // Somebody who was still looking for a door when the letter went in.
  (art) => (has(art, "ciri-met") && !has(art, "r6") ? reel(at({ at: ["street", 884, 362], zoom: 2, hour: "day", cast: [{ id: "cook", x: 850, y: 404, mood: "sad" }, { id: "sebas", x: 942, y: 402, face: "left" }] }), `
    (There’s nobody in Ciri’s seat. There’s a clean plate, ten sticks in a row, and a napkin with terrible handwriting on it.)
    cook: [sad] She ran past at sunrise. She said she’d seen a door, and it was closing, and could I read?
    (“It’s light. There’s a door in it. I’ll be quick. I’m never quick. Keep my seat. C.”)
    cook: [warm] I’m keeping it.`) : []),
  only("case-flat", (art) => reel(stairs((a, t) => (a.step < 2
    ? [{ id: "ashley", x: 1384, y: 214, sit: true, mood: "calm" }, { id: "andrew", x: 1420, y: 214, sit: true, mood: "calm" }]
    : [{ id: "andrew", x: 1420, y: 224, face: "left", to: [1330, 262], from: art.went ??= t, sec: 5 }, { id: "ashley", x: 1440, y: 224, face: "left", to: [1352, 264], from: art.went, sec: 5 }])), `
    (The tape’s off 302. The door’s been open all night, and nothing came in but a moth.)
    ashley: [calm] Last peach. Halves?
    andrew: [calm] You licked it.
    ashley: [smug] I licked MY half.
    @quiet 2
    ashley: [sad] You could go anywhere now, Andy.
    andrew: [calm] I know. I looked at a map and everything.
    ashley: [worried] ... And?
    andrew: [warm] And it’s got two seats. Get your coat.
    (She let go of his sleeve. He held his hand out.)
    andrew: [shy] Don’t be weird about it.
    ashley: [excited] I’m going to be SO weird about it!
    = 2
    (They walked into the morning, and not back inside. At the corner she turned round and stuck her tongue out at a door.)`)),
  only("guts-met", (art) => reel(at({ at: ["street", 392, 382], zoom: 2, hour: "day", cast: [{ id: "guts", x: 392, y: 412, sit: true, mood: "tired" }, { id: "sebas", x: 448, y: 414, face: "left" }] }), `
    (He woke up on Nenek’s bench with the sun on his face. He didn’t reach for it. The sword, I mean.)
    guts: What’s that?
    > Morning.
    @quiet 3
    guts: ... Never seen a night do that.
    ${has(art, "gs") ? "(There was a form under the edge of his cloak, stamped, and folded very small. GUEST. He’d kept it dry.)" : ""}
    (Lyusha had slept on the blade. He moved her with two fingers, as if she were the sharp thing.)
    ? Sit a bit longer. => guts: ... Yeah. All right. A bit.
    ? Breakfast? => guts: ... You people and your food.
    (He left the sticks in a neat row. I went home and closed the book, with a bookmark in it. So he’d be able to stay there.)`)),
  only("tenma-met", (art) => reel(at({ at: ["street", 940, 214], zoom: 2, hour: "day", cast: [{ id: "tenma", x: 922, y: 244, face: "right", mood: "worried" }, { id: "nurse", x: 966, y: 244, face: "left", mood: "angry" }, { id: "sebas", x: 880, y: 250, face: "right" }] }), `
    (He already had his coat on. He nearly got past her.)
    nurse: [angry] No. You don’t get to leave before I’ve said it.
    tenma: [worried] There’s really no need to...
    nurse: [warm] Thank you.
    @quiet 3
    (He didn’t know where to put his hands.)
    ${has(art, "tp") ? `> Here. You said, until you know.
    (Ginger. A drawing of a man with very long hair. A card with a footnote.)
    tenma: [sad] I haven’t found him yet.
    > I know. They’ll keep. They’re only heavy if you leave them behind.
    (He took all three. It turns out that’s what hands are for.)` : ""}
    tenma: [shy] ... You’re welcome.
    (Then he took mine for a second, and turned it over.)
    tenma: [warm] Steady. Good.
    (At home I closed the other book. The bookmark’s a receipt. It’s one of mine.)`)),
  only("case-dungeon", reel(porch([{ id: "cahara", x: 470, y: 250, mood: "smug" }, { id: "sebas", x: 524, y: 250, mood: "calm" }]), `
    cahara: [smug] Lend me the coin. One throw, for who goes first. Heads, me.
    ~ tap
    > Heads.
    cahara: [shy] ... It’s always heads. I told you this was the honest one. It’s got two of them. I’ve been asking a coin with one answer.
    > What was the question?
    cahara: [calm] Whether to go up some stairs and say a thing to somebody. I kept getting “go”. So I kept throwing.
    ? Go. => cahara: [laughing] See? Even without the coin.
    ? What’s the thing? => cahara: [shy] “I’m back.” That’s it. Two words. I robbed three countries to avoid them.
    (He emptied his pockets on my step. Eleven spoons, a hub cap, a stamp. Everything he’d borrowed.)
    > This one isn’t anybody’s.
    cahara: [warm] No. That one’s a present.`)),
  only("case-fran", reel(porch([{ id: "fran", x: 474, y: 250, mood: "happy" }, { id: "sebas", x: 524, y: 250, mood: "warm" }]), `
    fran: [happy] I drew you the ward! It’s got a door in it.
    > The door’s open.
    fran: [calm] It was always open. I asked Mister Midnight. He said he was waiting for me to notice.
    fran: [curious] Will you count things, when we’re gone?
    ? A bit. At first. => fran: [warm] Start with the nice ones, then. That’s what I did.
    ? I’ll try not to. => fran: [happy] You can count this! One bell! Finished!
    (She went down the street without looking at the tiles. She jumped over one crack, remembered she didn’t have to, and laughed.)`)),
  (art) => {
    const seb = has(art, "w1");
    if (!has(art, "seb-met")) return reel(porch([{ id: "sebas", x: 446, y: 219, sit: true, above: 3, mood: "sad" }]), `
    (Everybody said congratulations.)
    (I sat and counted the chairs. There were eleven taken. Whoever holds the door goes in last.)`);
    const two = porch((a, t) => [{ id: "sebas", x: 432, y: 219, sit: true, above: 3, mood: "sad" }, a.step < 5 && { id: "sebastian", x: 466, y: 219, sit: true, above: 3, mood: "tired" }]);
    return [
      ...reel(two, `
    (He didn’t sit across from me. He sat next to me, and looked where I was looking.)
    sebastian: [calm] Everybody’s telling you congratulations.
    > It’s nice of them.
    @quiet 2.6
    sebastian: [calm] You’re counting the chairs.
    > ... Eleven. There were eleven taken.
    sebastian: [sad] I did that. My kitchen. Three chairs. I counted them every night, like one of them would change its mind.
    > Does it stop?
    sebastian: [tired] No. You get to where you can pull one out and sit in it.
    > I posted the letter. I did the right thing. Why does it feel like I’m the one who sent them away?
    sebastian: [calm] Because you held the door. Whoever holds the door goes in last, kid.
    sebastian: [warm] That isn’t a punishment. Somebody’s got to see everyone out.
    ? Say it. => > I’m going to miss them so much.
    ? Say nothing. => sebastian: [warm] ... I know. Me too.
    @quiet 3
    sebastian: [calm] One left. The mill. Don’t be clever with her. Just ask her the thing.`),
      ...(seb ? reel(counterDay, `
    ~ ring
    (The phone in the warung rang again. This time it didn’t stop.)
    sebastian: [warm] That’s for me.
    (He gave me his lighter. It’s empty. “So one of us quits,” he said.)
    sebastian: [calm] Sebastian.
    > Sebastian.
    ~ click
    sebastian: [happy] Hey, sweetheart. ... Yeah. No, I’m on my way. Is there any left?`) : []),
    ];
  },
);
const counterDay = at({ at: ["warung", 200, 130], zoom: 2, hour: "day", cast: [{ id: "sebastian", x: PHONE.x, y: 146, face: "right", mood: "warm" }, { id: "sebas", x: 256, y: 156, face: "left", mood: "sad" }, { id: "barista", x: 110, y: 160, mood: "warm" }] });

// ------------------------------------------------------------------ I know
const home = at((art) => ({ at: ["home", 206, 262], zoom: 2, hour: "room", cast: [{ id: "theresa", x: 236, y: 286, face: art.step > 1 ? "left" : "down", mood: "calm" }, { id: "sebas", x: 196, y: 286, face: art.step > 1 ? "right" : "down", mood: "shy" }] }));
const loaf = (b, k, t, art) => {
  b.r(0, 0, W, H, "#3a2a2c").r(0, 60, W, 120, "#6a473d").r(0, 60, W, 2, "#b98a5e").ell(160, 128, 112, 34, "#2f2126").ell(160, 125, 110, 33, "#e9e6ee").ell(160, 125, 98, 28, "#cfc9d6");
  const cut = art.step > 0 ? 1 : art.force;
  bread(b, 160, 116, cut, art.memo.share === 1 ? 1 : 0);
  glow(b, 160, 40, 190, "255,200,130", 0.26);
};
const hug = (b, k, t, art) => {
  b.r(0, 0, W, H, "#241a26");
  glow(b, 160, 92, 170, "255,190,120", 0.32);
  const sway = art.still ? 0 : Math.sin(t * 0.8) * 1.4;
  // Two people who’ve stopped being careful.
  const [me, her] = [art.me.right[0], art.guest("theresa").left[0]];
  b.g.save();
  b.g.translate(160 + sway, 172);
  b.img(her, 14 - (her.width * 3) / 2, -her.height * 3, her.width * 3, her.height * 3);
  b.img(me, -14 - (me.width * 3) / 2, -me.height * 3 - 2, me.width * 3, me.height * 3);
  // The arms that hung down a moment ago are round somebody now.
  b.r(-26, -86, 22, 30, SLEEVES.sebas[0][1]).r(-26, -86, 5, 30, SLEEVES.sebas[0][0]).r(20, -92, 17, 34, "#6b4a2c").r(20, -92, 4, 34, "#8a6238");
  const round = (pts, [sleeve], hand) => {
    limb(b, [hand[0], hand[1]], 5, ["#5a3436", "#c98f74", "#ecc0a0", "#fadcc2"]);
    for (const dy of [-3, 0, 3]) b.r(hand[1][0] - 2, hand[1][1] + dy, 5, 1, "#c98f74");
    limb(b, pts, 7, ["#0b0911", ...sleeve]);
  };
  round([[20, -98], [6, -74], [-22, -72]], SLEEVES.theresa, [[-24, -72], [-36, -76]]);
  round([[-18, -100], [-4, -84], [22, -90]], SLEEVES.sebas, [[24, -90], [36, -94]]);
  b.g.restore();
  glow(b, 40, 120, 170, CRACK, 0.12 + during(t, 4, 12) * 0.3);
};
const iKnow = film("I know", { skip: "Skip to the quiet part", end: "Turn round", music: "theresa" },
  reel(home, `
    theresa: [warm] I brought the last one. It’s a bit flat. I was looking out of the window.
    > Theresa. Have YOU eaten?
    @quiet 5.5
    theresa: [sad] ... Eleven nights. Nobody’s ever asked me that back.`),
  (art) => {
    const s = reel(loaf, `
    (It was still warm in the middle.)
    @hold Break the bread|2
    = 1
    > Which half do you want?
    ? The same for both => theresa: [warm] Fair’s fair. You and your balances.
    ? The big half is hers => theresa: [laughing] That’s mine? Sebas. ... That’s MINE.
    (We ate it standing up, and then we remembered, and sat down.)`);
    s.find((x) => x.pick).key = "share";
    return s;
  },
  reel(home, `
    = 2
    theresa: [calm] It’ll be morning there, too. I’ve never seen what’s after that night. I’ve only ever had the one.
    ? What will you do? => theresa: [warm] Bake. And then, I don’t know. Isn’t that something? I don’t know.
    ? Are you afraid? => theresa: [calm] Yes. I’ve got something to carry, though.
    theresa: [shy] Come here, then. Before I think of something to wash up.`),
  reel(hug, `
    @quiet 5
    > Theresa, I...
    @quiet 3
    theresa: I know.
    @quiet 4`),
  reel((b, k, t, art) => {
    const s = art.guest("theresa");
    const go = clamp(t / 6);
    const turned = t > 6.6;
    screen(b, t, { word: art.step > 0 ? "SAVED" : null, sheet: s, who: art.step > 1 ? null : { face: turned ? "down" : "up", step: turned || art.still ? 0 : Math.floor(t * 6) % 4, x: 150 - go * 26, y: 146 - go * 26 }, warm: 0.2 + during(t, 7, 11) * 0.4 });
  }, `
    ~ light
    (She went in without looking back.)
    @quiet 4
    (Then she looked back.)
    @quiet 3
    = 1
    ~ save
    (It said PAUSED for eleven nights. I’d stopped seeing it.)`),
);

// ----------------------------------------------------------------- the end
const CREDITS = [
  ["Sebas works late", "A night in Banda Aceh, told by somebody who was up."],
  ["The street", "Bang Zul. Hamdan. Fikri. Kak Mutia. Pak Ramli. Pak Usman. Nenek Salmah."],
  ["And past the last lamp", "Laila. Yusri. Naufal. Wening. Rosna. Dian. Karim. Everybody on this street is made up."],
  ["Theresa and Henry", "belong to Warhorse Studios, Kingdom Come: Deliverance."],
  ["Ciri", "belongs to CD Projekt Red and Andrzej Sapkowski, The Witcher."],
  ["Sebastian Castellanos", "belongs to Tango Gameworks and Bethesda, The Evil Within."],
  ["Andrew and Ashley, Fran, Cahara", "belong to Nemlei, Killmonday Games and Miro Haverinen."],
  ["Guts, and Dr. Tenma", "belong to Kentaro Miura, Berserk, and Naoki Urasawa, Monster."],
  ["Lyusha", "is real, and is asleep."],
  ["Thank you", "for staying up."],
];
const credits = {
  title: "Credits",
  end: "Friday afternoon",
  music: "theresa",
  shots: (art) => {
    const ciri = has(art, "has-photo");
    const draw = (b, k, t, a) => {
      b.r(0, 0, W, H, "#0f0c18");
      glow(b, 160, 84, 180, "255,190,120", 0.18);
      if (ciri) return photo(b, a, 160, 86 - Math.min(6, t * 0.05), 1.06, 1);
      cups(b, t, { gap: 0 });
      shade(b, "15,12,24", 0.3);
    };
    return [
      ...reel(draw, "@quiet 2"),
      ...CREDITS.map(([a, z], i) => ({ scene: draw, draw, step: i, say: `${a}\n${z}`, sec: 5.6 })),
    ];
  },
};
const nightfall = film("Asleep", { end: "Sleep" },
  reel((b, k, t, art) => {
    b.r(0, 0, W, H, "#1a1524").r(0, 70, W, 110, "#7a2430").r(0, 70, W, 4, "#a8352a").r(0, 30, W, 42, "#e9e6ee").r(0, 66, W, 6, "#c9c4d2");
    for (let i = 0; i < 24; i++) b.r((i * 67) % W, 88 + ((i * 41) % 90), 3, 3, "#cda95a");
    b.img(sleeved("sebas"), 142, 106);
    const up = art.still ? 0 : Math.sin(t * 1.5) * 1.2;
    // A small white cat, on top of exactly the hand he needs.
    b.ell(150, 104 - up, 34, 17 + up, "#b9b2c4").ell(150, 102 - up, 33, 16 + up, "#f7f4fa").ell(124, 100 - up, 14, 12, "#b9b2c4").ell(124, 99 - up, 13, 11, "#ffffff");
    b.spans(116, 84 - up, [2, 4, 6, 8], "#ffffff").spans(131, 84 - up, [2, 4, 6, 8], "#ffffff").r(118, 100 - up, 5, 1, "#4a4458").r(127, 100 - up, 5, 1, "#4a4458").r(124, 103 - up, 2, 1, "#d98f9a").line(178, 106, 166, 116, "#f7f4fa", 6);
    shade(b, "10,8,26", 0.34 + during(t, 6, 11) * 0.6);
  }, `
    (Lyusha got onto the bed, walked over my face, and lay down on my hand.)
    > I needed that hand.
    ~ purr
    @quiet 5`),
);
export const endings = {
  leave,
  eleven: elevenSec,
  quiet: quietTalk,
  seventh,
  ten,
  iron: ironHorse,
  sunrise,
  tensec: tenSec,
  bye,
  goodbyes,
  iknow: iKnow,
  asleep: nightfall,
  credits,
  ...Object.fromEntries(Object.entries(moments).map(([id, m]) => [`m-${id}`, m])),
};
export { moments };
