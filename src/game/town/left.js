// What stays behind. A phone nobody has answered, a house that's finished
// making noise, and seven small things on a street, with nothing pointing at
// them. All of it is there to be found by somebody who's only walking home.
import { sprite } from "./brush.js";
import { FRIEND } from "../prologue.js";
import { on, partOf } from "./way.js";

const item = (img, x, y, solid, more) => ({ img, x, y, solid, ...more });
const WOOD = ["#2f2126", "#6a473d", "#8a5f42", "#b98a5e"];

// ------------------------------------------------------------ seven things
const LEFT = [
  {
    id: "sticks", from: "guts-fed", at: ["street", 306, 424], verb: "Pick up the sticks", sound: "tap",
    img: [20, 8, (b) => { for (let i = 0; i < 10; i++) b.r(1 + i * 2, 1, 1, 6, i === 9 ? "#f2e4c4" : "#d8c19a"); }],
    text: "Ten sticks, in a row. The last one’s been straightened. He did that every time.",
  },
  {
    id: "tin", from: "case-flat", at: ["street", 1386, 226], verb: "Pick up the tin", sound: "cup",
    img: [12, 12, (b) => b.r(2, 2, 8, 9, "#8b91a0").r(2, 4, 8, 5, "#e0935a").r(4, 5, 3, 3, "#f6c79a").r(2, 2, 8, 1, "#e9e6ee").r(7, 0, 1, 4, "#c9c4d2").r(9, 0, 1, 4, "#c9c4d2")],
    text: "Peaches. Two forks in it, and half a peach. It says “HIS” on the lid. I think that’s me.",
  },
  {
    id: "chalk", from: "case-fran", at: ["street", 470, 268], verb: "Look at the chalk", sound: "tap",
    stub: [8, 5, (b) => b.r(1, 1, 6, 3, "#e9e6ee").r(1, 3, 6, 1, "#b9b2c4")],
    img: [44, 14, (b) => { for (const y of [2, 11]) b.r(1, y, 41, 1, "#cfc9d6"); for (let i = 0; i < 6; i++) b.r(1 + i * 8, 2, 1, 10, "#cfc9d6"); for (let i = 0; i < 4; i++) for (let n = 0; n <= i; n++) b.r(3 + i * 8 + (n % 2) * 3, 5 + (n >> 1) * 3, 1, 2, "#cfc9d6"); b.r(36, 5, 3, 3, "#f0c65a"); }],
    text: "Five squares, in chalk. One, two, three, four. The last one only says HERE. ... I picked up the bit of chalk.",
  },
  {
    id: "spoon", from: "case-dungeon", at: ["street", 574, 238], verb: "Pick up the spoon", sound: "cup",
    img: [14, 7, (b) => b.ell(3, 3, 3, 2, "#c9d6e2").r(5, 3, 8, 1, "#8b91a0").r(12, 2, 1, 3, "#8b91a0")],
    text: "Somebody’s missed a spoon. No. It’s one of mine. He’s polished it, and brought it back first.",
  },
  {
    id: "ticket", from: "tenma-met", at: ["street", 1012, 240], verb: "Pick up the ticket", sound: "paper",
    img: [14, 8, (b) => b.r(1, 1, 12, 6, "#d9c08a").r(1, 1, 12, 1, "#f2e4c4").r(4, 3, 6, 1, "#6a5a5c").r(4, 5, 4, 1, "#6a5a5c").r(10, 1, 1, 6, "#a8453d")],
    text: "A train ticket, nine years old. He’s left it under the lamp, where he helped that man up. I don’t think he dropped it.",
  },
  {
    id: "card", from: "w1", at: ["street", 506, 412], verb: "Pick up the card", sound: "paper",
    img: [12, 9, (b) => b.r(1, 1, 10, 7, "#e9e6ee").r(3, 3, 6, 1, "#5a6480").r(3, 5, 4, 1, "#5a6480")],
    text: "Tucked in by the box. “The man at the mailbox. Closed.” And under that, smaller: “He’s all right. Check on him anyway.”",
  },
  {
    id: "ribbon", from: "has-photo", at: ["hill", 352, 290], verb: "Pull the stick out of the grass", sound: "leaf",
    img: [12, 20, (b) => b.r(5, 2, 1, 17, "#d8c19a").r(6, 3, 5, 2, "#4f8a6a").r(8, 5, 3, 2, "#34604f").r(3, 17, 5, 2, "#3f5a3a")],
    text: "A satay stick, standing up in the grass, with a green ribbon on it. Like a flag. Like somebody’s been here first.",
  },
];
const art = Object.fromEntries(LEFT.map(({ id, img: [w, h, fn] }) => [id, sprite(w, h, fn, null)]));
const small = Object.fromEntries(LEFT.map(({ id, stub }) => [id, stub ? sprite(stub[0], stub[1], stub[2], null) : art[id]]));
const mine = (t, l) => on(t, `left-${l.id}`);
const lying = (t, l) => partOf(t) === 7 && on(t, l.from) && !mine(t, l);

// A plank under the window. It's empty, and then it isn't.
const plank = sprite(112, 26, (b) => b.r(0, 19, 112, 4, WOOD[1]).r(0, 19, 112, 1, WOOD[3]).r(0, 22, 112, 1, WOOD[0]).r(10, 23, 3, 3, WOOD[0]).r(99, 23, 3, 3, WOOD[0]), null);
const SPOT = [12, 28, 48, 64, 78, 90, 102];

// ------------------------------------------------------------- the low table
const table = sprite(46, 26, (b) => b.r(1, 6, 44, 6, WOOD[1]).r(1, 6, 44, 1, WOOD[3]).r(1, 11, 44, 1, WOOD[0]).r(4, 12, 4, 12, WOOD[2]).r(38, 12, 4, 12, WOOD[2]).r(4, 23, 4, 1, WOOD[0]).r(38, 23, 4, 1, WOOD[0]));
export const handset = (lit) => sprite(12, 6, (b) => b.r(1, 1, 10, 4, "#1d1a26").r(1, 1, 10, 1, lit ? "#9fd0e6" : "#5f6679"), null);
const [faceDown, faceUp] = [handset(false), handset(true)];
const cup = (c, l) => sprite(9, 10, (b) => b.r(1, 2, 6, 7, c).r(1, 2, 6, 1, l).r(7, 4, 1, 3, c), null);
const [his, hers] = [cup("#33466e", "#8fa8c8"), cup("#8a5f42", "#e5cf8b")];

// -------------------------- three messages, two years old, and one from Wednesday
const UNREAD = [
  [["cf"], ["“It’s quiet when you all go home.” I said that out loud to somebody. I could say it to one of these. ... Not tonight."]],
  [["kn"], ["I opened the top one. I typed “hi”. I looked at “hi” for quite a while. I’ve put it back face down."]],
  [["r1"], ["They moved away, one at a time. Nobody slammed a door. It only got easier to hear the fridge.", "Three unread, and one I did read. I’ll answer them properly. Later, when I’ve got the time to do it properly."]],
  [[], [`It’s face down. I know what’s on it. Three from ${FRIEND}, two years old, all of them asking how I am. And one from a Wednesday.`, "The top one’s a photograph. A table, and four chairs. “The wobbly one’s yours. Stay over.”"]],
];
const SENT = [
  "Sent. One tick.",
  "Two ticks.",
  "“Typing...” ... ... It’s stopped.",
  "That’s all right. I know how long that takes. I know exactly how long that takes.",
  "Nothing yet. I’ve left it face up.",
];
// Once she has gone he can. Whether he does is up to him.
const rings = (t) => partOf(t) === 6 || (partOf(t) === 7 && on(t, "knock"));
function* answer(t) {
  const slept = Number(t.vars.slept) || 0;
  const ask = (t.message = {
    place: `Four messages from ${FRIEND}`,
    title: "What do you say, after two years?",
    text: ["“Are you alive?”", "“We got a table for four and there’s three of us, it looks stupid.”", "“OK. Well. I hope it’s because you’re busy.”", "“Saturday. My place. The wobbly one’s yours. Stay over, I’ll pick you up. Which train?”", slept > 1 ? "That was Saturday. It’s been and gone." : slept ? "That’s today. It’s too late for the train." : "That’s tomorrow."],
    // After he has slept on it, it isn’t tomorrow any more.
    options: [["late", "“It’s Sebas. I’m sorry I’m late.”"], ...(slept ? [] : [["eaten", "“Have you eaten?”"], ["chair", "“Is there still a chair?”"]]), ["no", "Put it down again"]],
    picked: null,
  });
  t.on.arrive("note");
  yield 0.3;
  yield () => !t.held;
  if (!ask.picked || ask.picked === "no") {
    t.think("Later. ... I heard it, that time. I heard myself say it.");
    yield 2;
    return;
  }
  t.set("sent", ask.picked);
  t.set("wrote", slept);
  t.on.flag("wrote");
  yield 1;
  t.think({ late: "I had four paragraphs of reasons. I took them all out.", eaten: "It’s a stupid thing to send after two years. It’s the only thing I’ve got that works.", chair: "I looked at the question mark for a while. Then I let go of it." }[ask.picked]);
  t.on.sound("tap");
  yield 4.5;
  t.think(SENT[0]);
  t.set("ticks", 1);
  yield 2.6;
}

// ---------------------------------------------------- the house, afterwards
const touched = (s) => ["hers", "twocups", "coat", "warmtop"].filter((id) => s[id]).length;
const HUSH = [
  "I got up to tell somebody how quiet it is.",
  "The fridge does a sort of click. I never knew that. It’s been doing it the whole time.",
];

export function leftovers({ street, hill, home }) {
  const scenes = { street, hill };
  for (const l of LEFT) {
    const [where, x, y] = l.at;
    const scene = scenes[where];
    scene.items.push(item((s, _, t) => (lying(t, l) ? art[l.id] : null), x, y, null));
    (scene.props ||= []).push({
      id: `left-${l.id}`, x, y, reach: 26, quiet: true, verb: l.verb,
      gone: (s, t) => !lying(t, l),
      act: (s, t) => {
        t.on.flag(`left-${l.id}`);
        return [l.sound, l.text];
      },
    });
  }

  const kept = (t) => LEFT.filter((l) => mine(t, l));
  home.items.push(
    item((s, _, t) => (partOf(t) === 7 ? plank : null), 240, 97, null),
    ...LEFT.map((l, i) => item((s, _, t) => (partOf(t) === 7 && mine(t, l) ? small[l.id] : null), 184 + SPOT[i], 90, null, { above: 9 })),
    item(table, 372, 262, [42, 12]),
    item((s, _, t) => (on(t, "wrote") ? faceUp : faceDown), 360, 245, null, { above: 19 }),
    item((s, _, t) => (partOf(t) === 6 ? his : null), 376, 245, null, { above: 19 }),
    item((s, _, t) => (partOf(t) === 6 ? hers : null), 387, 245, null, { above: 19 }),
  );
  home.props.push(
    {
      id: "whatsleft", x: 240, y: 116, reach: 24, quiet: true, first: true,
      gone: (s, t) => partOf(t) !== 7,
      verb: (s, t) => (kept(t).length ? "Look at what they left" : "Look at the empty shelf"),
      act: (s, t) => {
        const n = kept(t).length;
        const all = LEFT.filter((l) => on(t, l.from)).length;
        if (!n) return ["tap", "I put a shelf up. I don’t know what it’s for yet."];
        if (n < all) return ["tap", n === 1 ? "One thing. It looks like a mistake." : "I’ve put them in the order they left. There’s still a gap."];
        return ["tap", on(t, "case-fran") ? "That’s all of them. ... I counted. Fran said to start with the nice ones." : "That’s all of them. ... I counted."];
      },
    },
    {
      id: "unread", x: 354, y: 278, reach: 24, mark: null, quiet: true,
      gone: (s, t) => partOf(t) === 6 && !s.twocups,
      verb: (s, t) => (on(t, "wrote") ? "Look at the phone" : rings(t) ? "Turn the phone over" : "Look at the old phone"),
      act: (s, t) => {
        if (on(t, "wrote")) {
          // It's never the next one just because he looked again.
          const n = Number(t.vars.ticks) || 1;
          if (n < SENT.length && t.time - (s.looked ?? -99) > 25) {
            s.looked = t.time;
            t.set("ticks", n + 1);
            return ["tap", SENT[n]];
          }
          return ["tap", SENT[Math.max(1, n) - 1]];
        }
        if (rings(t)) {
          t.direct(answer);
          return ["tap", ""];
        }
        s.unread = (s.unread || 0) + 1;
        const [, lines] = UNREAD.find(([needs]) => on(t, ...needs));
        return ["tap", lines[(s.unread - 1) % lines.length]];
      },
    },
    {
      id: "warmtop", x: 172, y: 306, reach: 28, first: true, quiet: true,
      gone: (s, t) => partOf(t) !== 6,
      verb: "Put your hand on the console",
      act: (s) => {
        const lines = ["It’s still warm on top.", "I said goodnight to it. Out loud. ... And then I waited, like an idiot."];
        s.warmtop = (s.warmtop || 0) + 1;
        return ["low", lines[(s.warmtop - 1) % lines.length]];
      },
    },
  );
  const { tick } = home;
  home.tick = function (t, s, dt) {
    tick?.call(home, t, s, dt);
    if (partOf(t) !== 6 || t.held || t.cut) return;
    s.hush = (s.hush || 0) + (t.me.moving ? 0 : dt);
    if (touched(s) >= 3 && !s.spoon) {
      if ((s.wait = (s.wait || 0) + dt) < 5) return;
      s.spoon = 1;
      t.think(on(t, "t7") ? "“Theresa, I... need a spoon.” ... It isn’t funny with nobody here." : "“Theresa, I...” ... It’s easier to say when there’s nobody here.");
      s.hush = 0;
    } else if (s.hush > 14 && (s.hushed || 0) < HUSH.length) {
      t.think(HUSH[s.hushed || 0]);
      s.hushed = (s.hushed || 0) + 1;
      s.hush = 0;
    }
  };
}

// All those nights it stopped here. He's the only one who still looks up.
export function past214(t) {
  if (!on(t, "fin", "knock") || on(t, "late") || t.held || t.cut || t.pending) return;
  const h = t.clock % 24;
  if (h < 2.23 || h > 4) return;
  t.on.flag("late");
  t.on.sound("clock");
  t.muse(["2:14.", "... 2:15.", "It didn’t even slow down."]);
}
