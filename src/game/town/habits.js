// What the air makes people do, and what they say about it. Rain has a plan of
// its own in rain.js. This is for the rest: cold, heat, fog, wind, and the
// ground being dusty, muddy or white. Nobody is written in by hand unless they
// have a reason: whoever is nearest a fire goes to it, whoever is tidy sweeps.
import { unlit } from "./gelap.js";
import { nearestWater } from "./ground.js";
import { dry } from "./rain.js";
import { holding } from "./routines.js";
import { mannerOf } from "./manner.js";

// One word for how it is out there, with a little patience, so that nobody
// runs back and forth because of a gust.
const guess = (t) => {
  const { cover, cold, heat, fog, gust = 0, soak, parch, rain } = t.wx;
  if (!t.open || rain > 0.2) return null;
  if (cover > 0.3) return "snow";
  if (cold > 0.35) return "cold";
  if (heat > 0.55) return "hot";
  if (fog > 0.7) return "fog";
  if (gust > 0.62) return "wind";
  if (soak > 0.4) return "mud";
  if (parch > 0.5) return "dust";
  return null;
};
export function airOf(t, dt = 0) {
  const a = (t.air_ ||= { now: null, next: null, for: 0 });
  if (a.hop !== t.hop) Object.assign(a, { hop: t.hop, now: guess(t), next: null, for: 0, sweeper: undefined });
  const g = guess(t);
  if (g === a.now) a.for = 0;
  else if (g !== a.next) Object.assign(a, { next: g, for: 0 });
  else if ((a.for += dt) > 5) Object.assign(a, { now: g, for: 0, sweeper: undefined });
  return a.now;
}

// Fires are where the scene says they are, plus the coals of whoever cooks.
const fires = (t) => [
  ...(t.scene.sources || []).filter((s) => s.bed === "fire"),
  ...t.people().filter((p) => p.id === "cook" && p.x > 0).map((p) => ({ x: p.x, y: p.y + 20 })),
];
// These have hands that are busy, or a post they don't leave for weather.
const ROOTED = new Set(["cook", "fisher", "ciri", "cahara", "guts", "tenma", "theresa"]);
const TIDY = ["guard", "driver"];
const loose = (t, p) => p.sheet?.arm && !p.sheet.small && !p.frames && !p.led && !p.pal && !p.sit && !p.eat && !(p.when && !p.when(t)) && !ROOTED.has(p.id);
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Somewhere better to stand, or null for “where I was”.
export function haunt(t, p) {
  const air = airOf(t);
  const home = p.dryer?.base || p.base;
  if (!air || !home || !loose(t, p)) return null;
  if (air === "cold" || air === "snow") {
    const [fire] = fires(t).filter((f) => near(f, home) < 340).sort((a, b) => near(a, home) - near(b, home));
    if (!fire) return null;
    // Round the fire, each on the side they came from.
    const ring = t.scene.people.filter((q) => q.base && loose(t, q)).sort((a, b) => (a.id < b.id ? -1 : 1));
    const i = ring.indexOf(p);
    if (i > 5) return null;
    const side = i % 2 ? 1 : -1;
    const at = t.free(fire.x + side * (38 + (i >> 1) * 24), fire.y + 10 + (i >> 1) * 12);
    return { x: Math.round(at.x), y: Math.round(at.y), face: side > 0 ? "left" : "right", pace: 70 };
  }
  if (air === "mud" && sweeper(t) === p.id) {
    // One puddle at a time, until that one is gone.
    const pool = t.air_.pool && nearestWater(t, t.air_.pool, 24) ? t.air_.pool : (t.air_.pool = nearestWater(t, home, 300));
    if (!pool) return null;
    const side = home.x > pool.x ? 1 : -1;
    const at = t.free(pool.x + side * 14, pool.y + 3);
    return { x: Math.round(at.x), y: Math.round(at.y), face: side > 0 ? "left" : "right", pace: 62 };
  }
  return null;
}
function sweeper(t) {
  const a = t.air_;
  if (a.sweeper === undefined) {
    const free = t.scene.people.filter((p) => p.base && loose(t, p));
    a.sweeper = TIDY.map((id) => free.find((p) => p.id === id)).find(Boolean)?.id || null;
  }
  return a.sweeper;
}

// ------------------------------------------------------------- in the hand
// [what, seconds of it, seconds without, who]. Only for whoever has it down as
// theirs in manner.js: a fan belongs to somebody, and so does a broom.
const theirs = (air, what) => (t, p) => mannerOf(p.id).air[air] === what;
const does = {
  hot: ["fan", 4.5, 4, theirs("hot", "fan")],
  cold: ["blow", 2.2, 3.4, theirs("cold", "blow")],
  snow: ["blow", 2.4, 2.6, theirs("cold", "blow")],
  fog: ["torch", 99, 0, theirs("fog", "torch")],
  wind: ["cover", 2.6, 3.6, theirs("wind", "cover")],
  mud: ["broom", 7, 1.6, (t, p) => sweeper(t) === p.id && p.x === p.base?.x],
  dust: ["can", 5, 7, theirs("dust", "can")],
};
const seedOf = (p) => (p.id.charCodeAt(0) * 7 + p.id.length * 13) % 10;
export function habit(p, t) {
  if (p === t.me || p.pal) return null;
  const air = airOf(t);
  // Whatever they are busy with comes before the weather.
  const work = holding(p);
  const [kind, on, off, who] = work ? [work, 9, 0.9, () => true] : does[air] || [];
  const beat = kind && (t.time + seedOf(p)) % (on + off) < on;
  const busy = p.touch || p.aside || t.cut || (t.held && t.with === p) || (p.moving && kind !== "torch" && kind !== "cover") || (p.sit && !/fan|blow|knit|book|note|net|glass|whet/.test(kind));
  if (p.torchRest && p.habit?.kind === "torch") p.habit = null;
  const want = !(p.torchRest && kind === "torch") && kind && beat && !busy && who(t, p) && !(kind === "cover" && dry(t.sceneId, p.x, p.y));
  const s = (p.habit ||= { k: 0, at: t.time });
  const dt = Math.min(0.1, Math.max(0, t.time - s.at));
  s.at = t.time;
  if (want && (!s.kind || s.kind === kind)) Object.assign(s, { kind, k: Math.min(1, s.k + dt * 2.6) });
  else if ((s.k -= dt * 2.6) <= 0) Object.assign(s, { k: 0, kind: null });
  return s.kind ? { kind: s.kind, k: s.k } : null;
}
export const torches = (t) => t.people().filter((p) => !p.torchRest && p.habit?.kind === "torch").map((p) => ({ p, k: p.habit.k }));

// ------------------------------------------------------------- what they say
// Short, their own way of putting it, and only about what is really happening.
const LINES = {
  cold: {
    cook: ["[excited] Stand here! The satay’s for sale, the heat’s free!", "[laughing] Best business I’ve had all year is a bad night.", "[happy] Hands over the coals. Not IN the coals, Bang. OVER."],
    nurse: ["[tired] I can see my breath. I don’t like seeing my breath.", "[worried] Fingers. Show me. ... Pink. Fine. Keep them pink.", "[calm] Two pairs of socks. That’s a professional opinion."],
    courier: ["[scared] My brakes are making a NOISE.", "[worried] I’m not shivering, I’m idling.", "[tired] It says “keep cool” on this one. No problem."],
    guard: ["[calm] Temperature: suspicious. I’ve logged it.", "[worried] It came down that road. Weather doesn’t use roads.", "[shy] I’ve got my pyjamas on underneath. Don’t log that."],
    fisher: ["Hm. Wrong wind.", "Cold from the land. Not from the sea.", "Forty years. Never this."],
    nenek: ["[worried] This isn’t our cold, nak. Somebody brought it.", "[warm] Come here, give me your hands. ... Like two fish.", "[smug] My other knee says so. The one that’s never wrong."],
    driver: ["[worried] The engine coughed. She never coughs.", "[laughing] Hot tea, two thousand! I drink it, you watch!", "[calm] Sit behind me, Bang, I’m a windbreak."],
    photographer: ["[happy] Breath shows up beautifully. Say something long.", "[worried] The shutter’s slow tonight. So am I.", "[calm] Cold light. You can’t buy it."],
    sebastian: ["[tired] I’ve felt this once. I didn’t enjoy the rest of that week.", "[calm] Keep moving. It likes people who stand still.", "[worried] Which way’s it coming from? ... Thought so."],
    ciri: ["[worried] That’s them. Stay where I can see you.", "[calm] You’ll smell iron before you see anything.", "[angry] He always sends the cold first. He thinks it’s manners."],
    andrew: ["[tired] She’s wearing my jacket. I’m wearing my principles.", "[calm] It’s fine. I’ve had colder flats."],
    ashley: ["[laughing] Look, Andy, I’m a DRAGON!", "[smug] I’m not cold. I’ve got his jacket AND his scarf."],
    keeper: ["[scared] They’re all facing the same way. All ten.", "[worried] Frost. In the water bucket. In THIS country."],
    stars: ["[curious] The stars get sharper when it’s cold. Look. They’re nearly rude.", "[calm] One blanket. We could take turns being warm."],
    theresa: ["[worried] That’s a January cold, and it isn’t January.", "[calm] Bring the animals in, my father would say. ... Come on. In."],
    student: ["[tired] My pen’s frozen. That’s an excuse, isn’t it? That counts.", "[worried] I’m wearing chapter two."],
    any: ["[worried] Is it me, or is it COLD?", "[tired] Brr. No. No thank you."],
  },
  snow: {
    keeper: ["[surprised] It’s coming down in BITS.", "[calm] White goats, white ground. I’m counting eyes."],
    ciri: ["[calm] Mind your feet. It hides things.", "[warm] First snow? ... It’s a pity about the company it’s brought."],
    nenek: ["[surprised] Eighty-one years. I’d like to hold some, please.", "[laughing] I’ve put a bit in the freezer. For evidence."],
    cook: ["[excited] ICED satay! Nobody’s ever had iced satay! ... Don’t order it.", "[surprised] It hissed! It landed on the coals and it HISSED at me!"],
    courier: ["[surprised] The parcel’s got a hat on.", "[scared] No grip. No GRIP. I’m delivering sideways."],
    guard: ["[shy] I made a small guard. He’s over there. He’s on duty.", "[worried] There’s no form for this."],
    nurse: ["[happy] ... I just stood in it. For a whole minute. Don’t tell the ward.", "[calm] Slowly. I’m not splinting anybody tonight."],
    fisher: ["Hm.", "Quiet, isn’t it. Even for me."],
    driver: ["[excited] Snow ojek! It’s the same ojek! It’s just BRAVER!", "[scared] I turned left. She didn’t."],
    photographer: ["[surprised] I’ve got the lens cap on. I’ve had it on for ten minutes. I was only looking.", "[happy] Everything’s got an outline tonight. Even you."],
    sebastian: ["[calm] Footprints. For once somebody’s doing my job for me.", "[tired] It covers everything. That’s what I don’t like about it."],
    ashley: ["[excited] ANDY! I’m going to LIE DOWN in it!", "[laughing] I ate some. It tastes like the roof."],
    andrew: ["[surprised] ... Huh. It’s nice.", "[tired] Yes, I see it. Yes, it’s a rabbit. It’s a very good rabbit, Ashley."],
    stars: ["[surprised] They’ve come down. I always said I’d go up, and they’ve come DOWN.", "[calm] No two the same, they say. I’ve checked nine."],
    any: ["[surprised] Is that... is that SNOW?", "[happy] I’m going to tell people about this and nobody’ll believe me."],
  },
  hot: {
    cook: ["[tired] It’s hotter on YOUR side of the grill. How is that possible.", "[laughing] I’ve stopped fanning the coals. I’m fanning me."],
    nurse: ["[worried] Water. Now. I’m not asking.", "[tired] Three faintings and a man who fried an egg on his helmet."],
    courier: ["[tired] The tape’s melting. They’re opening themselves.", "[worried] I’ve sweated through the address."],
    guard: ["[tired] The hat stays on. The hat is the uniform. ... I’m cooking in the hat.", "[shy] I’ve patrolled the fridge at the warung. Twice."],
    fisher: ["Too warm. They’re asleep.", "Hm. Shade’s over there. I’ll be over there."],
    nenek: ["[smug] When it’s this still at two in the morning, something’s listening.", "[warm] Closer, nak. I’m fanning anyway, you may as well have the edge of it."],
    driver: ["[laughing] The seat’s cooked. Sit fast, stand slow.", "[excited] Wind, two thousand! I drive, you get the wind! No destination!"],
    photographer: ["[tired] My glasses have fogged up from the inside of ME.", "[happy] Everybody shines tonight. I don’t even need the lamp."],
    sebastian: ["[tired] The coat stays on. We’ve been through worse, the coat and me.", "[calm] Heat makes people honest. Or stupid. I take notes either way."],
    ciri: ["[tired] How do you people wear shirts.", "[curious] Is it always like this? You live in soup."],
    andrew: ["[tired] She’s put her feet in my drink.", "[calm] Don’t touch the railing. I touched the railing."],
    ashley: ["[laughing] I’m MELTING! Andy, get a bowl!", "[angry] It’s too hot to be interesting."],
    keeper: ["[tired] They’re lying down in order of size. I’d join them, but I’m second.", "[laughing] Goat, in this heat. The smell’s got a personality."],
    stars: ["[tired] The air’s wobbling. Saturn’s got elbows.", "[calm] Lie on the grass. It’s cooler underneath. Everything is."],
    theresa: ["[laughing] The dough’s rising by itself. I haven’t told it to.", "[calm] Feet in the stream. That’s my whole advice."],
    student: ["[tired] The laptop fan sounds like it’s leaving me.", "[worried] I’ve stuck to the chair. The chair has a chapter now."],
    any: ["[tired] Two in the morning and it’s THIS warm.", "[tired] Is there any wind? Is there any wind at all?"],
  },
  fog: {
    guard: ["[worried] Who goes there! ... Oh. Lamp post. Carry on.", "[calm] I’ve counted the lamps. Three missing. They’ll turn up."],
    nurse: ["[calm] I walked past the ward twice. The ward didn’t say anything.", "[tired] It’s like the inside of a yawn."],
    courier: ["[scared] House number? What house number? What HOUSE?", "[worried] I’ve delivered something. I don’t know to whom."],
    fisher: ["Can’t see the float. I can hear it.", "Boats don’t talk in this. Nor do I."],
    nenek: ["[calm] Keep a hand on the wall, nak. It knows the way.", "[smug] I can tell it’s you. You walk like a question."],
    driver: ["[worried] I drove round the block. It wasn’t our block.", "[laughing] Can’t see the road, can’t see the price!"],
    photographer: ["[excited] It’s one long photograph. It’s all grey, and I love it.", "[calm] Stand under the lamp. No, just stand. That’s everything."],
    sebastian: ["[calm] Anybody following you in this has to be very bad at it, or very good.", "[tired] I don’t care for fog. Things finish their sentences in it."],
    ciri: ["[calm] Listen instead of looking. ... There. Frogs. Frogs are good.", "[worried] Stay close. I’m not losing you to a cloud."],
    andrew: ["[worried] Ashley? ... ASHLEY. ... Hold my sleeve.", "[tired] She’s hiding. In fog. She’s winning."],
    ashley: ["[laughing] Guess where I am! ... No, it’s me, I’m right here.", "[excited] I’m a GHOST! Pay me!"],
    keeper: ["[worried] I count bells tonight, not goats.", "[tired] Nine bells. ... Ten. That one was me."],
    stars: ["[sad] I’m pointing at where it was. It’s still polite to point.", "[calm] A cloud came down to see what we look at."],
    any: ["[curious] Hello? ... Oh, it’s you. You’re closer than you look.", "[worried] Mind the road. I can’t see it either."],
  },
  wind: {
    cook: ["[worried] Hold the canvas! Somebody hold the CANVAS!", "[laughing] It’s fanning the coals for me. I’m on holiday!"],
    nurse: ["[tired] My cap’s in the sea. That’s the sea’s cap now.", "[surprised] Oof. Straight through the uniform."],
    courier: ["[scared] It’s TAKING it! It’s taking the LETTER!", "[worried] Tailwind going, headwind coming back. Explain that to me."],
    guard: ["[scared] HAT!", "[smug] Chin strap. They laughed. Who’s laughing now."],
    fisher: ["Hm. Line’s fishing on land.", "Wind from the south. Tomorrow it’s gone."],
    nenek: ["[calm] Shut the windows, open the doors. That’s what my mother did. I never asked.", "[laughing] There go my curtains, waving at the neighbours."],
    driver: ["[excited] Free speed, Bang! This way it’s free!", "[worried] She fell over. She’s fine. She was parked."],
    photographer: ["[happy] Everything’s blurred, and it’s nobody’s fault!", "[worried] That was a print. That was my BEST print."],
    sebastian: ["[tired] Took four matches. I’m calling it a sign.", "[calm] Every door’s moving. Look for the one that isn’t."],
    ciri: ["[happy] That’s better. That’s nearly like the coast.", "[laughing] Your HAIR. No, leave it. It’s got ambitions."],
    andrew: ["[tired] That’s our washing. That’s... yes. That’s all of our washing.", "[worried] Off the wall, Ashley. OFF the wall."],
    ashley: ["[excited] If I jump at the right time I’ll FLY!", "[laughing] A receipt hit Andy in the face! It was a BIG one!"],
    keeper: ["[laughing] One of them’s leaning. If it stops, she’ll fall over.", "[tired] They’ve got their backs to it. All ten bottoms. Lovely view."],
    stars: ["[worried] The telescope’s looking at a different star every second.", "[happy] It’s swept the sky. Look how clean."],
    theresa: ["[happy] Good miller’s wind! ... It’s a watermill. Still. Good for somebody.", "[laughing] There goes the washing, off to Skalitz."],
    any: ["[surprised] Whoa. Did you see that go past?", "[tired] I had a hairstyle this morning."],
  },
  mud: {
    cook: ["[tired] Three stools have sunk. One had a customer.", "[laughing] Wipe your feet! ... On what? Good question!"],
    nurse: ["[tired] White shoes. I chose a job with white shoes.", "[calm] If you slip, slip towards the ward."],
    courier: ["[tired] Parcel’s dry. That’s all I’ll say about the rest of me.", "[laughing] I came in third. There were two of us, and a puddle."],
    guard: ["[calm] One puddle at a time. That’s how you keep a street.", "[tired] I swept it out. It came back. We respect each other now."],
    fisher: ["Drains are running. Cast near the drains.", "Hm. Good night for it."],
    nenek: ["[warm] Step where I step, nak. I’ve known this street since it was mud all year.", "[laughing] Lift your trousers. Nobody’s looking. I’m looking."],
    driver: ["[worried] Slowly past the puddles. SLOWLY. ... I say that to myself.", "[laughing] She’s got mud up to her mirrors. It suits her."],
    photographer: ["[happy] Two of every lamp. They only charge you for one.", "[calm] Crouch down. Lower. THERE’S the town."],
    sebastian: ["[calm] Mud’s the best witness there is. It never changes its story.", "[tired] New shoes. Naturally."],
    ciri: ["[laughing] You walk like a cat in a bath.", "[calm] I’ve lost horses in less than this."],
    andrew: ["[tired] I turned round for one second. ONE.", "[calm] Her left shoe’s in there somewhere. We’ve held a service."],
    ashley: ["[excited] It goes SHLOP! Listen! SHLOP!", "[smug] It’s not dirt, it’s a costume."],
    keeper: ["[tired] I’m wearing the field.", "[laughing] They’re delighted. Of course they’re delighted."],
    stars: ["[calm] There’s a star in every puddle. Don’t step on Vega.", "[happy] It smells washed. I like it when it’s all been put back."],
    theresa: ["[laughing] That’s not a yard any more, that’s a pudding.", "[calm] Boots by the door. Yours too, townsman."],
    any: ["[tired] That’s my sock. That was the last dry one.", "[calm] Watch that one, it’s deeper than it looks."],
  },
  dust: {
    cook: ["[tired] It’s in the rice. It’s in the sauce. It’s “seasoning.”", "[worried] When did it last rain? I’ve forgotten the song it makes on the canvas."],
    nurse: ["[tired] Everybody’s coughing. I’m billing the road.", "[calm] Drink before you’re thirsty. I shouldn’t have to say it. I’m saying it."],
    courier: ["[tired] You can see where I’ve been. There’s a cloud of it.", "[laughing] I sneezed and it said a postcode."],
    guard: ["[tired] I swept. It moved over there. I swept there.", "[worried] The hydrant’s making a sound like a sigh."],
    fisher: ["Water’s low. There’s a bicycle down there. It was always there.", "They’ve gone deep. Bring patience."],
    nenek: ["[sad] The chilies are sulking. Give them a drink, nak, if you pass.", "[calm] The ground’s holding its breath. It’ll rain when it’s ready to talk."],
    driver: ["[laughing] I washed her this morning. She was white! She’s RED!", "[tired] I’ve got half the road in my teeth."],
    photographer: ["[happy] Look at the lamp. You can see the light. You can see the whole shape of it.", "[tired] I blew on the lens. That was worse."],
    sebastian: ["[calm] Dust settles on whatever nobody’s touched. Handy, that.", "[tired] Even the rain’s stopped answering its phone."],
    ciri: ["[calm] Dry grass tells you who’s coming. I like dry grass.", "[tired] I’ve crossed a desert. It was better organised."],
    andrew: ["[tired] She’s drawn a face on every car.", "[calm] There’s a queue at our tap. It’s the neighbours. We’re popular."],
    ashley: ["[laughing] Kick it! KICK it! It comes UP!", "[smug] I wrote my name on the road. It’s MY road."],
    keeper: ["[worried] They’ve eaten the green ones. Now they’re eating the idea of green.", "[tired] It’s a long walk to the stream. It’s a longer walk with opinions."],
    stars: ["[calm] No clouds for days. I’ve run out of excuses to sleep.", "[tired] The grass prickles. It used to be good at this."],
    theresa: ["[worried] The wheel’s turning like it’s being paid by the hour.", "[calm] I’ve carried nine buckets. The beans have said thank you to none of them."],
    any: ["[tired] We could do with some rain.", "[worried] Everything’s gone the colour of toast."],
  },
};
const told = (t, p, air) => {
  const mine = [...(LINES[air]?.[p.id] || []), ...(LINES[air]?.[p.id] ? [] : LINES[air]?.any || [])];
  if (!mine.length) return null;
  const n = ((t.airSaid ||= {})[`${air}:${p.id}`] = (t.airSaid[`${air}:${p.id}`] ?? -1) + 1);
  // Everybody has a few of these. Once they are used up, they talk about
  // something else until the weather has changed twice.
  return n < mine.length ? mine[n] : n > mine.length * 3 ? ((t.airSaid[`${air}:${p.id}`] = -1), null) : null;
};
// The first hello under a new sky is about the sky. The one after that isn't.
export function hello(t, p) {
  const air = airOf(t);
  if (!air || p.aired === air || unlit(t)) return null;
  p.aired = air;
  return told(t, p, air);
}
// Said to nobody, now and then.
export function mutter(t, dt) {
  const air = airOf(t);
  if (!air || unlit(t) || t.held || t.cut || t.script || t.feast || t.scene.state.fight || t.scene.state.iron || t.scene.state.eyes || (t.muse_ = (t.muse_ ?? 9) - dt) > 0) return;
  t.muse_ = 16 + Math.random() * 18;
  const all = t.people().filter((p) => !p.frames && !p.trek && !p.mute && t.onScreen(p) && !t.bubbles.some((b) => b.p === p));
  const p = all[Math.floor(Math.random() * all.length)];
  const line = p && !p.pal && told(t, p, air);
  if (line) t.cry(p, [line]);
}
