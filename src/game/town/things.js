import { nearestWater } from "./ground.js";
import { dull } from "./nights.js";
import { later } from "./arcs.js";
import { random } from "./brush.js";
// Everything that is only standing there. Sebas has an opinion about all of it.
// [x, y, verb, sound, what it does, what he says, in order]
// It rocks a little under his hand; "leaf", "dust" and "water" also shed some.
const LEAF = "#5b7a58";
const COLORS = { leaf: LEAF, dust: "#b7a98c", water: "#9cc4d8", petal: "#e5a0b4", paper: "#efe2c2" };

// How to sit there: how high, how wide, and which way. With no way given he
// faces away from the seat, the side he came from.
const SEAT = {
  bench: { up: 2, wide: 15, pose: "front" },
  velvet: { up: 2, wide: 14 },
  stool: { up: -1 },
  left: { up: 2, pose: "left" },
  right: { up: 2, pose: "right" },
  front: { up: 2, pose: "front" },
  soft: { up: 4, pose: "front" },
};
const plant = (x, y, ...lines) => [x, y, "Check the plant", "rustle", "leaf", lines];
const tree = (x, y, ...lines) => [x, y, "Lean on the tree", "rustle", "leaf", lines];
const bench = (x, y, ...lines) => [x, y, "Sit on the bench", "sit", null, lines, SEAT.bench];

const velvet = (x, y, ...lines) => [x, y, "Sit on the bench", "sit", null, lines, SEAT.velvet];
const stool = (x, y, pose, ...lines) => [x, y, "Sit down", "sit", null, lines, { ...SEAT.stool, pose }];

const THINGS = {
  street: [
    stool(896, 386, "front", "Best view of the grill in town. You leave smelling like dinner."),
    stool(930, 386, "front", "This one wobbles. I think it’s so that nobody stays too long."),
    tree(32, 214, "End of the road. The town stops here and doesn’t explain itself.", "Rough bark. Good. Something in this town is real."),
    tree(356, 212, "Someone carved a heart and one letter. The other one never came back to finish it."),
    tree(1090, 210, "It leans towards the photo shop. Even the tree wants a good angle."),
    [992, 226, "Read the menu board", "tap", null, ["Kopi sanger, kopi hitam, kopi pancung. The last one means “beheaded”. It’s half a cup. Calm down.", "Someone drew a smiley under the prices. The prices didn’t deserve it."]],
    [1168, 224, "Read the photo board", "tap", null, ["Red background or blue background. In this country that says which year you were born.", "“Retouch included.” I’ll bring my whole face."]],
    [392, 212, "Listen to the pole", "neon", null, ["It hums in B flat. I checked with the drum machine.", "Eleven cables. I think two of them do anything."]],
    [1068, 212, "Read the pole", "paper", "paper", ["Sedot WC, two numbers, both the same man.", "“LOST: black umbrella.” Poor umbrella."]],
    [855, 212, "Smell the flowers", "rustle", "petal", ["Bougainvillea. Doesn’t smell of anything. Still tries."]],
    [1001, 212, "Smell the flowers", "rustle", "petal", ["They smell of cold coffee. Somebody’s been watering them with it. They look awake."]],
    [262, 262, "Look at the guard’s scooter", "tap", null, ["There’s a sticker: “Husband of the year.” No year on it.", "Its engine is still ticking. It only just got here. Its owner will say he’s been here all night."]],
    [664, 382, "Knock on the drum", "drum", null, ["Hollow. Tonk. That’s a good kick sample.", "Tonk. I could make forty minutes out of this.", "The cook is looking at me. One more. Tonk."]],
    [838, 214, "Look in the crate", "tap", null, ["Limes and one onion. The onion looks like it’s hiding."]],
    [508, 212, "Check the plant", "rustle", "leaf", ["Mine. I water it when I remember. We’re both doing our best."]],
    [580, 212, "Check the plant", "rustle", "leaf", ["Also mine. This one is the favourite. Don’t tell the other pot."]],
    plant(892, 212, "Somebody put out a cigarette in it. The plant’s still going."),
    plant(1140, 212, "Plastic. The only thing outside a photo shop that holds perfectly still."),
    plant(1366, 212, "Chili plant. It has one chili and the whole building is watching it."),
    plant(1440, 212, "The pot says “DON’T TOUCH.” I already touched it."),
    [80, 214, "Look in the bush", "leaf", "leaf", ["A tennis ball, very old. I left it. Somebody might still be looking."]],
    [268, 214, "Look in the bush", "leaf", "leaf", ["Two eyes. Then none. Fine."]],
    [290, 418, "Knock on the palm", "knock", "leaf", ["No coconuts. I checked first. I’m careful, not brave."]],
    [1110, 418, "Knock on the palm", "knock", "leaf", ["A washing line is tied to this one. Tight. It doesn’t complain."]],
    [1440, 418, "Knock on the palm", "knock", "leaf", ["Past this one it’s only sea, and the sound of more sea."]],
    bench(456, 220, "It’s right outside my house. I’ve never sat on it.", "You can see my window from here. It’s the only one with the light on."),
    bench(380, 414, "Room for two, if one of them doesn’t mind the knitting.", "There’s a warm patch on one side. Somebody sits here most of the night."),
    bench(1210, 414, "Faces the water. People sit here when they’ve run out of other places."),
    [812, 262, "Look at the driver’s bike", "tap", null, ["Clean chain, two helmets. The second one is pink.", "Four stroke. Starts every time. I’m not jealous."]],
    [340, 414, "Look in the bucket", "drip", "water", ["Water, and one very relaxed crab.", "The crab raised a hand. I raised mine."]],
    [340, 262, "Touch the lamp post", "neon", null, ["Warm. The moths are holding a meeting up there."]],
    [836, 412, "Sit on the stool", "sit", null, ["Red plastic. Holds anybody. The most reliable chair in the country."], SEAT.stool],
  ],
  home: [
    [314, 331, "Look out at the street", "gust", null, ["The street, from above. One lamp, and whoever’s awake."]],
    [40, 118, "Look along the shelf", "paper", null, ["Accounting on top, horror on the bottom. Both keep me up.", "This one is borrowed. Since 2019. I’m a criminal.", "Two bricks used as bookends. They’re the most load-bearing thing I own."]],
    [286, 114, "Check the plant", "rustle", "leaf", ["New leaf. Good for you. At least one of us has range."]],
    [28, 322, "Check the plant", "rustle", "leaf", ["It lives in the darkest corner by choice. I respect that."]],
    [350, 324, "Look in the crate", "tap", null, ["Tomatoes, green chili, turmeric. There’s a plan for these. The plan is old."]],
    [116, 328, "Look along the shelf", "paper", null, ["Manga. All of it in order. This is the tidiest part of my life."]],
  ],
  archive: [
    [34, 112, "Open a drawer", "creak", "dust", ["A to C. Mostly dust, filed under D."]],
    [68, 112, "Open a drawer", "creak", "dust", ["Locked. The label says “LATER”. I have one of those too."]],
    [102, 112, "Open a drawer", "creak", "paper", ["Tax letters, 1994. Somebody pressed a flower between them."]],
    [136, 112, "Open a drawer", "creak", "dust", ["Red cabinet. The archivist coughed. I closed it."]],
    [170, 112, "Open a drawer", "creak", "paper", ["Complaints about noise. All from the same house. All about me."]],
    [300, 112, "Open a drawer", "creak", "dust", ["Empty, but it’s the good kind of empty. Somebody finished something."]],
    [334, 112, "Open a drawer", "creak", "paper", ["Photos of the street with nobody on it. Twenty years of nobody."]],
    [368, 112, "Open a drawer", "creak", "paper", ["Maps. Every one of them ends at the same tree."]],
    [402, 112, "Open a drawer", "creak", "dust", ["It opened by itself first. I closed it with manners."]],
    [436, 112, "Open a drawer", "creak", "dust", ["One paper clip. I put it back. Audit trail."]],
    [82, 200, "Look along the shelf", "paper", "dust", ["Court records. Heavy, brown, and all of them somebody’s worst week.", "They’re in order. I ran my finger along forty years and nothing was missing."]],
    [82, 274, "Look along the shelf", "paper", "dust", ["Somebody left a bus ticket as a bookmark. Page 212. They never came back."]],
    plant(446, 296, "Somebody talks to this one. It’s the only plant in town with a degree."),
    plant(30, 298, "Thirsty. I gave it the last of my water. Don’t tell the coffee."),
  ],
  warung: [
    stool(496, 188, "front", "The quiet corner. You can see the door, and nobody can see your cup."),
    stool(530, 188, "front", "Still warm. Somebody sat here and thought about something for a long time."),
    [60, 164, "Look at the counter", "cup", null, ["Forty years of elbows have made it smooth. None of it was mine.", "A tip jar with one button in it. I’d like to know that story."]],
    [336, 236, "Look at the four cups", "cup", null, ["Four coffees, four opinions, one chart. I keep my voice down."]],
    [84, 256, "Look at the laptop", "typing", null, ["Forty-one tabs. One of them is playing music and nobody knows which.", "The document is called final_FINAL_3. My heart."]],
    [38, 254, "Sit at the student’s table", "sit", null, ["One short leg, fixed with a folded receipt. Correct use of a receipt."], SEAT.right],
    [130, 254, "Sit at the student’s table", "sit", null, ["Free. It has been free all night. The student keeps looking at it."], SEAT.left],
    plant(412, 112, "It’s holding up the menu. Everybody here has two jobs."),
    plant(446, 298, "There’s a tiny spoon planted in it. Optimistic."),
    [206, 118, "Look in the crate", "tap", "dust", ["Robusta from up in the hills. Smells like four in the morning."]],
  ],
  gallery: [
    velvet(220, 212, "Velvet. For people who look at things slowly."),
    velvet(450, 212, "Someone sat here long enough to leave a coat button."),
    velvet(700, 212, "Best seat for the pink one. I made it on a grey day."),
    velvet(930, 212, "I’ve napped on this one. The paintings didn’t say anything."),
  ],
  witch: [
    [136, 122, "Look in the cabinet", "creak", "dust", ["Glasses, all turned upside down so nothing gets in."]],
    [160, 194, "Sit down", "sit", null, ["The cushion is warm. I’m going to assume it was the candles."], SEAT.right],
    [322, 206, "Sit down", "sit", null, ["This one was pulled out for me. Rude not to."], SEAT.left],
    plant(446, 184, "It has more leaves than when I built it."),
  ],
  corridor: [
    [84, 220, "Touch the wall", "paper", "dust", ["The paper is damp. I never gave it water."]],
    [176, 330, "Touch the wall", "knock", null, ["I knocked once. I’m choosing to believe that was an echo."]],
    [84, 470, "Follow the arrows", "tap", null, ["They point both ways. Very helpful, past me."]],
  ],
  house: [
    [172, 206, "Touch the tree", "rustle", "petal", ["Soft like clay, because it is. Everything here was a ball once."]],
    [470, 216, "Touch the tree", "rustle", "petal", ["Lilac needles. No season has that. I checked four."]],
    [80, 232, "Touch the tree", "rustle", "petal", ["I made one tree and let the rest be cousins."]],
  ],
  tidy: [
    [72, 190, "Sit in the armchair", "sit", null, ["Somebody folded the blanket. In this house. I’m suspicious."], SEAT.soft],
    [190, 148, "Check the plant", "rustle", "leaf", ["Three spikes, no needs. My ideal roommate."]],
    [100, 126, "Look out of the window", "gust", null, ["Snow light and nobody shovelling. It stays like this."]],
  ],
  inside: [
    [356, 188, "Sit down", "sit", null, ["The other chair. From this side, the empty one looks like it’s listening."], SEAT.left],
    [420, 294, "Sit down", "sit", null, ["It faces the wrong way. In here that might be the right way."], SEAT.front],
    [36, 196, "Look at the bed", "cloth", "dust", ["My bed. My sheets. Not my shape in them."]],
    [250, 142, "Look at the desk", "paper", "paper", ["The ledger is open on my handwriting. The numbers keep adding up to one."]],
    [420, 124, "Look along the shelf", "paper", "dust", ["All the spines are turned to the wall."]],
    [330, 184, "Sit down", "sit", null, ["Two chairs facing each other. Someone was talking here until just now."], SEAT.right],
    [470, 424, "Open a drawer", "creak", "dust", ["Every drawer is the same drawer."]],
    plant(280, 282, "Still alive. In here. How dare you, well done."),
  ],
  grave: [
    [180, 216, "Touch the tree", "creak", "dust", ["No leaves. It still moved towards my hand."]],
    [430, 186, "Touch the tree", "creak", "dust", ["Cables for roots. That explains the humming."]],
    [740, 426, "Touch the tree", "creak", "dust", ["Something is scratched on it: “was here.” Weren’t we all."]],
  ],
  flat: [
    [44, 136, "Look at the TV", "static", null, ["Static. Ashley says it’s her favourite show.", "It’s not even plugged in. Moving on."]],
    [66, 236, "Look at the mattress", "cloth", "dust", ["One mattress, two dents, one line of tape down the middle. Siblings."]],
    [148, 256, "Look in the crate", "tap", "dust", ["Salt, candles, and a labelled jar of nothing."]],
    [404, 252, "Look along the shelf", "paper", null, ["Law books, and one on knots. I’m not asking."]],
    [288, 222, "Sit on Andrew’s chair", "sit", null, ["His. There’s tape on the back that says ANDREW and under it, smaller, “(cries here)”."], SEAT.right],
    [374, 222, "Sit on Ashley’s chair", "sit", null, ["Hers. It’s ten centimetres closer to the food."], SEAT.left],
  ],
  mill: [
    stool(468, 274, "right", "Two stools. She set out two before I ever sat on one."),
    stool(572, 274, "left", "Her side of the table. From here you can see the road, and who’s coming."),
    [450, 208, "Touch the mill wall", "knock", null, ["Warm stone. It holds the day long after the day is gone.", "Something is turning in there, very slowly, like it’s thinking."]],
    tree(560, 212, "Somebody measured a child on it, year after year. The marks stop at my elbow."),
    tree(46, 214, "The rope on this branch had a swing once."),
    [28, 384, "Look in the bush", "leaf", "leaf", ["A hen. She was here first and she knows it."]],
    [196, 398, "Look in the bush", "leaf", "leaf", ["Blackberries. I left the good ones for her."]],
    [560, 404, "Look in the bush", "leaf", "leaf", ["A wooden spoon. How far did somebody throw this?"]],
  ],
  ward: [
    [116, 236, "Straighten the blanket", "cloth", null, ["Tucked in so tight a coin would bounce. Somebody small lay very still here."]],
    [116, 308, "Straighten the blanket", "cloth", null, ["A drawing under the pillow: a cat in a top hat. I put it back."]],
    [420, 314, "Straighten the blanket", "cloth", null, ["This one is still made for somebody. I didn’t touch the pillow."]],
    plant(30, 132, "The only green thing in here. Fran waters it with a teacup."),
    [420, 236, "Look in the toy box", "bell", null, ["A bear with one eye and a paper boat. The bear has seen things. Half of them."]],
  ],
  dungeon: [
    [226, 266, "Touch the wall", "drip", "water", ["Wet. I’m going to say water.", "Tally marks. Hundreds. The last one is only half."]],
    [408, 200, "Listen at the wall", "farstep", null, ["Breathing. Not mine. I’ve stopped mine to check."]],
    [400, 358, "Touch the wall", "chain", "dust", ["A ring in the stone, worn thin on one side. Someone pulled for a very long time."]],
  ],
  crossroad: [
    [110, 256, "Knock on the hut", "knock", "dust", ["The light is on. Nobody answers. The light went a little brighter, though."]],
    [270, 428, "Lean on the fence", "creak", null, ["Every post is a different wood. Somebody used whatever they had."]],
    [198, 434, "Lean on the fence", "creak", null, ["The cow leans here too. We don’t talk about it."]],
    tree(590, 270, "The last tree with a streetlight on it. After this they’re on their own."),
    [300, 268, "Look in the bush", "leaf", "leaf", ["Frogs. They stopped singing and started staring."]],
    [330, 440, "Look in the bush", "leaf", "leaf", ["One sandal. Left foot. Again."]],
    [60, 420, "Look in the bush", "leaf", "leaf", ["Warm. Something slept here and will want it back."]],
    [676, 272, "Look in the bush", "leaf", "leaf", ["Thorns. Ow. Fair."]],
  ],
  forest: [
    [436, 366, "Touch the oak", "rustle", "leaf", ["It was old when the road was a rumour. My hand feels very new on it."]],
    [735, 514, "Touch the birch", "rustle", "leaf", ["White bark, black eyes. It has excellent posture and I feel judged."]],
    [618, 250, "Sit on the log", "sit", null, ["Flat on top. Somebody shaved it so nobody would get splinters."], SEAT.bench],
    [726, 200, "Look at the tent", "cloth", null, ["Wool, wax and smoke. It’s been folded more often than it’s been slept in."]],
  ],
  hill: [
    tree(586, 268, "You can see the whole town through its branches, in pieces."),
    [120, 214, "Lean on the fence", "creak", null, ["All those lights, and there’s somebody awake behind every one of them."]],
    [250, 214, "Lean on the fence", "creak", null, ["From here my window is one yellow pixel."]],
    [610, 366, "Look in the bush", "leaf", "leaf", ["Fireflies, holding a meeting without lights."]],
    [40, 378, "Look in the bush", "leaf", "leaf", ["A kite. The string goes up and I can’t see the end of it."]],
    [490, 246, "Look in the crate", "tap", null, ["Honey jars. The label says “ask the bees”."]],
  ],
};

// The free places on it.
// Every chair there is, so that company can find one too.
const SEATS = {};
const places = (seat, { x, y }, t) =>
  (seat.wide ? [x, x - seat.wide, x + seat.wide] : [x]).filter(
    (px) => !t.people().some((p) => Math.abs(p.x - px) < 22 && Math.abs(p.y - y) < 14),
  );
// The place nearest to him that nobody has taken, for whoever is with him. The
// other half of his own bench counts, and comes first.
export function besides(t, who, reach = 96, me = t.me) {
  const all = (SEATS[t.sceneId] || [])
    .filter(({ it }) => !it?.when || it.when(t))
    .flatMap(({ seat, at }) =>
      (seat.wide ? [at.x + seat.wide, at.x - seat.wide, at.x] : [at.x])
        .filter((x) => ![t.me, ...t.people()].some((p) => p.id !== who && Math.abs(p.x - x) < 22 && Math.abs(p.y - at.y) < 14))
        .map((x) => ({ x, y: at.y - seat.up, z: seat.up + 1, pose: seat.pose || "front", far: Math.hypot(x - me.x, (at.y - me.y) * 1.4) })),
    );
  return all.filter((s) => s.far < reach).sort((a, b) => a.far - b.far)[0] || null;
}
// Rooms with plain floors get some use: scuffs, grain and dust, only where
// something has been painted, and the same ones every night.
const WORN = ["gallery", "witch", "corridor", "bathroom", "tidy", "inside", "flat", "ward", "dungeon", "grave"];
function age(bg, seed) {
  if (!bg?.getContext) return;
  const g = bg.getContext("2d");
  const { width: w, height: h } = bg;
  const { data } = g.getImageData(0, 0, w, h);
  const rand = random(seed);
  for (let i = 0; i < (w * h) / 46; i++) {
    const [x, y] = [Math.floor(rand() * w), Math.floor(rand() * h)];
    const at = (y * w + x) * 4;
    const lum = data[at] + data[at + 1] + data[at + 2];
    if (lum < 66 || lum > 560) continue;
    const roll = rand();
    g.fillStyle = roll > 0.55 ? "#1d172430" : "#fff0d216";
    if (roll > 0.97) g.fillRect(x, y, 3, 2);
    else g.fillRect(x, y, 1 + Math.floor(rand() * (y > 110 ? 5 : 2)), 1);
  }
}
// There is one wherever there is water in front of him.
const MIRROR = [
  "The whole street is in there, upside down, and quieter.",
  "I look taller in a puddle.",
  "A lamp, a cloud, and a man who should be in bed.",
  "It’s deeper than it looks. So I’m told. Mostly by my socks.",
  "The other one’s looking up at me. He looks tired too.",
  "One leaf, sailing. No idea where it thinks it’s going.",
];
const puddle = () => {
  let n = 0;
  const p = {
    id: "puddle",
    x: 0,
    y: 0,
    reach: 30,
    after: 130,
    quiet: true,
    thing: true,
    verb: "Look in the puddle",
    gone(_, t) {
      const w = t.me.moving || t.bike.on ? null : nearestWater(t, t.me, 26);
      if (w) Object.assign(p, { x: w.x, y: w.y, mark: [w.x, w.y - 16] });
      return !w;
    },
    act: (_, t) => [t.wx.cold > 0.5 ? "tap" : "drip", t.wx.cold > 0.5 ? "Frozen. I knocked. Somebody very flat knocked back." : dull(t, "Look") || MIRROR[n++ % MIRROR.length]],
  };
  return p;
};
export function furnish(scenes) {
  WORN.forEach((id, i) => age(scenes[id]?.bg, 40 + i));
  for (const [id, list] of Object.entries(THINGS)) {
    const scene = scenes[id];
    const own = list.map(([x, y, verb, sound, sheds, lines, seat], i) => {
      let n = 0;
      const seen = {};
      // Whatever is drawn there is what moves.
      const it = scene.items.find((q) => Math.abs(q.x - x) < 9 && Math.abs(q.y - y) < 13);
      if (seat) (SEATS[id] ||= []).push({ seat, it, at: it || { x, y } });
      return {
        id: `thing-${i}`,
        x,
        y: y + 4,
        reach: 30,
        after: 100,
        quiet: true,
        thing: true,
        mark: [x, y - 16],
        verb,
        ...(seat && {
          seat,
          reach: seat.wide ? 44 : 34,
          // Taken, or somebody has kept it for him.
          gone: (_, t) =>
            Boolean(t.me.sit) ||
            (it?.when && !it.when(t)) ||
            !places(seat, it || { x, y }, t).length ||
            scene.props.some(
              (p) => !p.thing && !t.gone(p) && /sit/i.test(t.verb(p) || "") && Math.hypot(p.x - x, p.y - y) < 60,
            ),
        }),
        act: (_, t) => {
          if (it) it.nudged = t.time;
          if (seat) {
            const at = it || { x, y };
            // With company, he leaves the other half of the bench free.
            const open = places(seat, at, t);
            const half = t.company() && open.length > 2 ? open.slice(1) : open;
            const [px] = half.sort((a, b) => Math.abs(a - t.me.x) - Math.abs(b - t.me.x));
            const way = { left: "left", right: "right", up: "back", down: "front" }[t.toward(at)];
            t.sit(px, at.y - seat.up, seat.pose || way, null, at.y + 1);
          }
          if (sheds) t.shed(x, y - (/leaf|petal/.test(sheds) ? 34 : 14), COLORS[sheds]);
          const now = later(id, x, y, t);
          if (now) {
            const k = (seen[now.key] = (seen[now.key] ?? -1) + 1);
            return [seat ? null : sound, now.lines[k % now.lines.length]];
          }
          const flat = dull(t, verb);
          if (flat) return [seat ? null : sound, flat];
          return [seat ? null : sound, lines[Math.min(n++, lines.length - 1) % lines.length]];
        },
      };
    });
    if (scene.outdoor || scene.horizon) own.push(puddle());
    scene.props = [...(scene.props || []), ...own];
  }
}
