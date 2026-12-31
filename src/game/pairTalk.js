import { DONE, parts } from "./benang.js";
import { rushing } from "./pace.js";
import { PAIRS } from "./town/pairs.js";

// Visit order is guest, host. Most visits can start early through trust.
// A missing phase deliberately leaves the ordinary ambient lines in place.
const exchanges = {
  water: {
    1: [
      ["driver", "How long would you wait for a passenger?", "worried"],
      ["fisher", "Depends. Has he paid for his supper?", "calm"],
      ["driver", "I should’ve asked him that.", "shy"],
    ],
    2: [
      ["driver", "Tell him the tyre’s holding.", "shy"],
      ["fisher", "No.", "calm"],
      ["driver", "Just two words.", "worried"],
      ["fisher", "You know where he is.", "calm"],
    ],
    3: [
      ["driver", "He made me sit there till I’d eaten all ten.", "happy"],
      ["fisher", "Good.", "calm"],
      ["driver", "Do you want me to tell him that?", "laughing"],
      ["fisher", "Please.", "warm"],
    ],
  },
  cups: {
    1: [
      ["student", "Was the radio always that quiet?", "curious"],
      ["barista", "You were snoring over it.", "calm"],
      ["student", "Oh. Thank you for the water.", "shy"],
    ],
    2: [
      ["barista", "You missed a spot.", "calm"],
      ["student", "Which glass?", "worried"],
      ["barista", "Your sleeve. It’s the only dry bit left.", "laughing"],
    ],
    3: [
      ["student", "You folded the corner.", "surprised"],
      ["barista", "That’s where I stopped understanding it.", "shy"],
      ["student", "Can I borrow your pencil? That’s where I’ll start again.", "warm"],
    ],
  },
  round: {
    1: [
      ["nurse", "Would it help if I stood here too?", "curious"],
      ["guard", "Then there’d be two of us with sore knees.", "calm"],
    ],
    2: [
      ["guard", "Does the walk to the stool count?", "curious"],
      ["nurse", "Your five minutes start when you sit down.", "calm"],
      ["guard", "Good. It’s a long walk today.", "shy"],
    ],
    3: [
      ["nurse", "How long did I sleep?", "worried"],
      ["guard", "Five minutes.", "calm"],
      ["nurse", "Your watch has stopped.", "curious"],
      ["guard", "Has it?", "warm"],
    ],
  },
  album: {
    1: [
      ["photographer", "You can put your hands down now.", "warm"],
      ["nenek", "I’m waiting for the feeling to come back.", "smug"],
    ],
    2: [
      ["nenek", "She wore her ring on this finger too.", "calm"],
      ["photographer", "Would you like another print?", "shy"],
      ["nenek", "A small one. For my purse.", "warm"],
    ],
    3: [
      ["photographer", "I could trim the edge off.", "shy"],
      ["nenek", "And how would anyone know I took it?", "smug"],
      ["photographer", "The thumb stays.", "happy"],
    ],
  },
  post: {
    1: [
      ["rider", "Can you still read the postmark?", "worried"],
      ["archivist", "The year, yes. The month’s on your thumb.", "calm"],
      ["rider", "I’d better stand very still.", "shy"],
    ],
    2: [
      ["archivist", "The drawer sticks a little.", "calm"],
      ["rider", "Lift the handle before you pull.", "warm"],
      ["archivist", "You’ve been checking it.", "surprised"],
    ],
    3: [
      ["rider", "May I see the signature again?", "shy"],
      ["archivist", "I left the book open for you.", "warm"],
    ],
  },
  goats: {
    1: [
      ["keeper", "How much of the sky did she eat?", "worried"],
      ["stars", "Just the bit with my name and the date.", "calm"],
    ],
    2: [
      ["stars", "There’s room under here for two.", "shy"],
      ["keeper", "Three. She’s already on the other end.", "warm"],
    ],
    3: [
      ["keeper", "I called Eleven and looked up.", "happy"],
      ["stars", "Did you see her?", "curious"],
      ["keeper", "No. She was standing on my foot.", "laughing"],
    ],
  },
  break: {
    1: [
      ["courier", "Is the parcel straight?", "worried"],
      ["cook", "Straight enough. How’s your knee?", "warm"],
    ],
    2: [
      ["courier", "I can see that white line from here.", "happy"],
      ["cook", "Good. Look at it when you’re running, too.", "calm"],
    ],
    // The first plate exchange gets priority in the final phase.
    3: [
      ["courier", "One slow step by the tile. Two slow steps here.", "calm"],
      ["cook", "Why two?", "curious"],
      ["courier", "Smells better here.", "happy"],
    ],
  },
  sea: {
    3: [
      ["fisher", "I need to get up in a minute.", "calm"],
      ["nenek", "Give me a little warning.", "smug"],
      ["fisher", "That was it.", "warm"],
    ],
  },
};

export function pairTalk(t, key) {
  if (
    !t.duos[key]?.on ||
    t.mode !== "play" ||
    t.wetness ||
    t.trip ||
    t.cut ||
    t.way ||
    t.danger ||
    t.bike.on ||
    t.night ||
    t.feast ||
    t.held ||
    t.pending ||
    t.flags.has("posted") ||
    Number(t.vars.fri) ||
    rushing(t.flags)
  )
    return null;
  const [guest, host, scene] = PAIRS[key];
  if (t.sceneId !== scene) return null;
  const phase = parts(t.vars, DONE[key][0]);
  const heard = t.vars.pairHeard?.[key] ?? (key === "water" ? t.vars.waterfrontHeard : undefined);
  const lines = exchanges[key][phase];
  if (!lines || heard === phase || (key === "break" && phase === 3 && !t.vars.breakPlate)) return null;
  const pair = [guest, host].map((id) => t.speaker(id));
  if (
    !pair.every(
      (p) =>
        p &&
        !p.trek &&
        !p.act &&
        !p.job &&
        !p.mute &&
        !p.led &&
        !p.lying &&
        !p.pal &&
        !p.asleep &&
        t.onScreen(p) &&
        Math.hypot(p.x - t.me.x, p.y - t.me.y) < 145,
    )
  )
    return null;
  const [a, b] = pair;
  if (Math.hypot(a.x - b.x, a.y - b.y) > 105) return null;
  return { pair: key, phase, i: 0, lines };
}

export function nextPairTalk(t) {
  for (const key of Object.keys(PAIRS)) {
    if (t.pairHops && t.pairHops[key] === t.hop) continue;
    const talk = pairTalk(t, key);
    if (talk) return talk;
  }
  return null;
}
