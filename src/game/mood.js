// What somebody feels, and how it shows. A feeling is two numbers: good or
// bad, and loud or quiet. Lines push it, other people pull at it, and it
// settles by itself, so nobody goes from tears to a grin between two sentences.
const AXES = {
  calm: [0, 0],
  happy: [0.6, 0.3],
  warm: [0.5, -0.2],
  laughing: [0.9, 0.8],
  excited: [0.8, 0.9],
  shy: [0.25, 0.1],
  smug: [0.35, 0.2],
  curious: [0.1, 0.35],
  surprised: [0, 0.8],
  worried: [-0.4, 0.4],
  scared: [-0.8, 0.9],
  angry: [-0.7, 0.7],
  tired: [-0.3, -0.6],
  sad: [-0.75, -0.4],
  hurt: [-0.6, 0.5],
  crying: [-0.9, 0.2],
  cold: [-0.25, 0.25],
  sleepy: [-0.05, -0.8],
  eating: [0.35, 0.05],
};
// Some of it is too small to see from across the street.
const FAR = { hurt: "scared", crying: "sad", cold: "worried", sleepy: "tired", eating: "calm" };
export const small = (mood) => FAR[mood] || mood;
const HALF = 70;

// What the words give away when nobody wrote it down next to them.
const HINTS = [
  [/\b(I['’]?m|so|very) sorry\b|\bI miss\b|\bmissed (him|her|you|them)\b|never came back|\bI cried\b|on (my|your|his|her) own\b|say goodbye|buried/i, "sad"],
  [/\b(he|ha|hi){2,}\b|\bHA[!.]/i, "laughing"],
  [/\b(be careful|careful!|watch out|get down|behind you|are you (hurt|all right|bleeding)|don['’]t go)\b/i, "worried"],
  [/\b(proud of you|thank you|good night|sleep well|eat something|I kept you|I saved you)\b/i, "warm"],
  [/^(what|who|how)\?!|^what\b[^.]*!\?*$|^wait\b|\?!/i, "surprised"],
];
const read = (text) => HINTS.find(([re]) => re.test(text))?.[1];
const of = (id, hearts) => (hearts[id] ||= { v: 0, a: 0, at: -1 });
const pull = (h, [v, a], k) => {
  h.v += (v - h.v) * k;
  h.a += (a - h.a) * k;
};
// Time does what it does, towards whatever is normal for them.
const settle = (h, base, time) => {
  if (h.at >= 0 && time > h.at) pull(h, AXES[base] || AXES.calm, 1 - 0.5 ** ((time - h.at) / HALF));
  else if (h.at < 0) [h.v, h.a] = AXES[base] || AXES.calm;
  h.at = time;
  return h;
};
// The quiet faces, for lines that don't need a big one.
const PLAIN = ["calm", "warm", "worried", "tired", "sad"];
const nearest = (h) =>
  PLAIN.reduce((best, m) => (Math.hypot(h.v - AXES[m][0], h.a - AXES[m][1]) < Math.hypot(h.v - AXES[best][0], h.a - AXES[best][1]) ? m : best), "calm");

// One line, said by one person to the others. Gives the face that goes with it.
export function feels(hearts, time, id, line, base = "calm", others = []) {
  const h = settle(of(id, hearts), base, time);
  const told = line.mood;
  let mood = told || read(line.text || "");
  // Joy has to get past whatever is still there.
  if (!told && mood && AXES[mood][0] > 0.55 && h.v < -0.35) mood = "warm";
  if (mood) pull(h, AXES[mood], told ? 0.75 : 0.55);
  else if (/^\.\.\./.test(line.text || "")) {
    pull(h, [h.v - 0.12, -0.5], 0.35);
    mood = h.v < -0.12 ? "sad" : h.v > 0.3 ? "shy" : "calm";
  } else {
    // Nothing special. If something was, a moment ago, it is still in the face.
    const usual = AXES[base] || AXES.calm;
    mood = Math.hypot(h.v - usual[0], h.a - usual[1]) < 0.42 ? base : nearest(h);
    if (/\?$/.test(line.text || "") && /calm|happy/.test(mood)) mood = "curious";
  }
  // Feelings go round a table. Sad ones more than the others.
  for (const other of others)
    if (other && other !== id) {
      const o = settle(of(other, hearts), "calm", time);
      const heavy = AXES[mood][0] < -0.3;
      pull(o, AXES[mood], heavy ? 0.4 : 0.15);
    }
  return mood;
}
// How the one who listens looks, while the other one is talking.
const ECHO = { hurt: "worried", crying: "sad", sad: "worried", scared: "worried", angry: "worried", tired: "worried", laughing: "warm", excited: "curious", surprised: "curious" };
export const listens = (hearts, time, id, mood) => {
  const h = settle(of(id, hearts), "calm", time);
  return ECHO[mood] || (h.v < -0.35 ? nearest(h) : "calm");
};
// Doing nothing, his face is only a face. Unless it was a bad evening.
export const rests = (hearts, time, id) => {
  if (!hearts[id]) return "calm";
  const h = settle(hearts[id], "calm", time);
  return h.v < -0.5 ? "sad" : h.v < -0.3 ? (h.a > 0.1 ? "worried" : "tired") : "calm";
};
export const shake = (hearts, time, id, mood, k = 0.8) => pull(settle(of(id, hearts), "calm", time), AXES[mood], k);

// A face doesn't jump. What it goes through on the way.
export function between(a, b) {
  if (!a || a === b) return null;
  const [p, q] = [AXES[a] || AXES.calm, AXES[b] || AXES.calm];
  if (Math.abs(p[0] - q[0]) < 0.85) return null;
  return q[0] < p[0] ? (q[1] > 0.3 ? "surprised" : "calm") : p[0] < -0.5 ? "tired" : "calm";
}
// How somebody talks when they feel like that: letters every so many ms.
export const tempo = (mood) => ({ sad: 46, tired: 48, hurt: 52, crying: 56, cold: 42, sleepy: 56, scared: 27, angry: 28, excited: 25, laughing: 29, surprised: 28, shy: 40, warm: 37, worried: 33 })[mood] || 34;

// What stays with people after something has happened. Who, what, how hard.
export const MARKS = {
  "r4-met": [["sebas", "scared", 0.8], ["ciri", "worried", 0.8]],
  "r4-down": [["sebas", "sad", 0.8], ["ciri", "tired", 0.9]],
  r4: [["sebas", "worried", 0.6]],
  "r6-won": [["sebas", "tired", 0.8], ["ciri", "tired", 0.8]],
  "r6-told": [["sebas", "sad", 0.7], ["ciri", "sad", 0.7]],
  r6: [["sebas", "sad", 1], ["theresa", "worried", 0.6], ["cook", "worried", 0.4], ["nenek", "worried", 0.4]],
  "pk-won": [["sebas", "tired", 0.8]],
  gv: [["sebas", "tired", 0.9]],
  "case-inside": [["sebas", "scared", 0.8]],
  "case-dungeon": [["sebas", "tired", 0.6]],
  knock: [["sebas", "sad", 1]],
};
