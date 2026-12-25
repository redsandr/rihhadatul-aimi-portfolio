// Time spent together at a table, a counter or a shelf. None of these can be
// lost: they only go better or worse, and somebody has something to say.
import { useEffect, useRef, useState } from "react";
import { play } from "./sfx.js";
import { useFrames, useKeys } from "./Tasks.jsx";

const calm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mix = (list) => {
  const a = [...list];
  for (let i = a.length; i-- > 1; ) {
    const k = Math.floor(Math.random() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};
const any = (list) => list[Math.floor(Math.random() * list.length)];

// Whoever he is doing this with, and what they think of it so far.
function Them({ town, id, mood = "calm", children }) {
  return (
    <blockquote className="with-them" aria-live="polite">
      <img src={town.headOf(id, mood)} alt="" />
      <p>{children}</p>
    </blockquote>
  );
}

// ------------------------------------------------------- the satay stall, busy
const WHO = [
  "The lady",
  "A man with a goose",
  "The night bus",
  "Two nurses",
  "A boy, counting coins",
  "Somebody’s mother",
  "The ferry crew",
  "A couple who aren’t speaking",
  "The same lady",
  "A tourist, very politely",
];
const HOW = [
  ["gold", "just gold", 0.44, 0.17],
  ["crispy", "extra crispy", 0.71, 0.14],
];
const SAUCE = [
  ["peanut", "peanut sauce"],
  ["soy", "sweet soy"],
  ["none", "no sauce"],
];
const crowd = () =>
  mix(WHO)
    .slice(0, 8)
    .map((who) => ({ who, n: any(["Five", "Ten", "Twelve", "Twenty"]), how: any(HOW), sauce: any(SAUCE) }));
export function Rush({ town, onSolve, onClose }) {
  const [orders] = useState(crowd);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState("shout");
  const [good, setGood] = useState(0);
  const [says, setSays] = useState(["excited", "They shout once. ONCE! Then it’s yours."]);
  const cooked = useRef(null);
  const at = useRef(0);
  const meat = useRef(null);
  const needle = useRef(null);
  const slow = useRef(calm() ? 0.55 : 1);
  const o = orders[Math.min(i, 7)];
  const done = i === 8;
  useFrames((dt) => {
    at.current += dt * (0.3 + i * 0.025) * slow.current;
    if (at.current > 1) pull();
    if (needle.current) needle.current.style.left = `${Math.min(1, at.current) * 100}%`;
    meat.current?.style.setProperty("--done", Math.min(1, at.current));
  }, phase === "grill");
  const start = () => {
    play("sizzle");
    at.current = 0;
    setPhase("grill");
  };
  const pull = () => {
    if (phase !== "grill") return;
    const k = at.current;
    cooked.current = HOW.find(([, , mid, w]) => Math.abs(k - mid) <= w / 2)?.[0] || (k < 0.36 ? "pale" : k > 0.78 ? "burnt" : "nearly");
    play("tap");
    setPhase("sauce");
  };
  const serve = (sauce) => {
    const meatOk = cooked.current === o.how[0];
    const sauceOk = sauce === o.sauce[0];
    const ok = meatOk && sauceOk;
    const now = good + ok;
    play(ok ? "sizzle" : "bad");
    setGood(now);
    setSays(
      ok
        ? any([
            ["laughing", "Perfect! Did you see their face? I LIVE for that face!"],
            ["excited", "YES! Next! Don’t look at me, look at the coals!"],
            ["happy", "I’d have eaten that one. I nearly did."],
          ])
        : !meatOk
          ? cooked.current === "pale"
            ? ["worried", "That one’s still thinking about being a chicken."]
            : cooked.current === "burnt"
              ? ["sad", "That’s charcoal, Bang. That’s FUEL."]
              : cooked.current === "nearly"
                ? ["curious", "That one can’t decide what it is. Neither could I, at that age."]
                : ["curious", `They said ${o.how[1]}. That was the other one. Nice, though!`]
          : ["laughing", `${o.sauce[1][0].toUpperCase()}${o.sauce[1].slice(1)}! They wanted ${o.sauce[1]}! They’re eating it anyway!`],
    );
    if (i === 7) onSolve(now);
    setI(i + 1);
    setPhase("shout");
  };
  return (
    <div>
      <p className="panel-place">Behind the satay stall, busy</p>
      <h2 tabIndex={-1}>
        {done ? `${good} out of 8, and nobody sat down.` : `${o.who}, ${i + 1} of 8`}
      </h2>
      <Them town={town} id="cook" mood={says[0]}>{says[1]}</Them>
      {done ? (
        <div className="panel-foot">
          <button type="button" className="btn" onClick={onClose}>
            Untie the apron
          </button>
        </div>
      ) : phase === "shout" ? (
        <>
          <p className="shout">
            “{o.n}, {o.how[1]}, {o.sauce[1]}!”
          </p>
          <div className="panel-foot">
            <button type="button" className="btn btn-big btn-wide" onClick={start}>
              Got it. On the coals
            </button>
          </div>
        </>
      ) : phase === "grill" ? (
        <>
          <div className="skewers" ref={meat} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((k) => (
              <i key={k}><b /><b /><b /></i>
            ))}
          </div>
          <div className="gauge is-grill">
            {HOW.map(([id, , mid, w]) => (
              <b key={id} style={{ left: `${(mid - w / 2) * 100}%`, width: `${w * 100}%` }}>
                <span>{id}</span>
              </b>
            ))}
            <i ref={needle} />
          </div>
          <div className="panel-foot">
            <button
              type="button"
              className="btn btn-big btn-wide"
              onPointerDown={pull}
              onClick={(e) => e.detail === 0 && pull()}
            >
              Pull them off
            </button>
          </div>
        </>
      ) : (
        <div className="picks">
          <p>They’re {cooked.current === "pale" || cooked.current === "burnt" ? cooked.current : cooked.current === "nearly" ? "somewhere in between" : cooked.current}. And what did they want on it?</p>
          {SAUCE.map(([id, name]) => (
            <button type="button" className="choice" key={id} onClick={() => serve(id)}>
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------- a beat that only he can hear
const ROWS = ["Kick", "Snare", "Hat", "Keys"];
const TELLS = [
  ["worried", (n) => `His chin drops on ${n}. Something low goes there.`],
  ["curious", (n) => `Two fingers click on ${n}. Something short and dry.`],
  ["happy", (n) => `His shoulders do a small thing on ${n}. Something light.`],
  ["warm", (n) => `He closes his eyes on ${n}. Something with a tune in it.`],
  ["tired", (n) => `He holds up a hand on ${n}. He wants nothing there. Leave it empty.`],
];
const taste = () => {
  // 4 is silence. Low on the one and the five, or it isn't his.
  const rest = mix([1, 1, 2, 2, 3, 4]);
  return [0, ...rest.slice(0, 3), 0, ...rest.slice(3)];
};
export function Listen({ town, onSolve, onClose }) {
  const [want] = useState(taste);
  const [target] = useState(() => 64 + Math.floor(Math.random() * 15) * 4);
  const [bpm, setBpm] = useState(96);
  const [found, setFound] = useState(false);
  const [grid, setGrid] = useState(() => ROWS.map(() => Array(8).fill(0)));
  const [step, setStep] = useState(-1);
  const [tap, setTap] = useState(false);
  const [mood, setMood] = useState("calm");
  const [says, setSays] = useState("He’s put the headphones on. His foot’s already going. That’s the speed he wants.");
  const [done, setDone] = useState(false);
  const still = calm();
  const col = (g, k) => {
    const on = g.map((r) => r[k]);
    const n = on.filter(Boolean).length;
    return want[k] === 4 ? n === 0 : n === 1 && Boolean(on[want[k]]);
  };
  const nods = want.filter((_, k) => col(grid, k)).length;
  // His foot, at his speed, until I've found it.
  useEffect(() => {
    if (found || still) return;
    const id = setInterval(() => setTap((t) => !t), 30000 / target);
    return () => clearInterval(id);
  }, [found]);
  const live = useRef();
  live.current = { grid, nods };
  useEffect(() => {
    if (!found || done) return;
    let k = -1;
    const id = setInterval(() => {
      k = (k + 1) % 8;
      setStep(k);
      setTap(k % 2 === 0);
      const g = live.current.grid;
      const ok = col(g, k);
      setMood(ok ? "happy" : g.some((r) => r[k]) ? "worried" : "calm");
      // Once every time round, his face gives one of them away.
      if (k === 7) {
        const open = want.map((_, i) => i).filter((i) => !col(g, i));
        if (open.length) {
          const i = any(open);
          setSays(TELLS[want[i]][1](i + 1));
        }
      }
    }, Math.max(still ? 420 : 0, 30000 / target));
    return () => clearInterval(id);
  }, [found, done]);
  const ask = () => {
    const d = bpm - target;
    if (Math.abs(d) <= 4) {
      play("tap");
      setFound(true);
      setMood("happy");
      return setSays("That’s it. His foot and my thumb are doing the same thing. Now put something on it.");
    }
    play("step");
    setMood("curious");
    setSays(d > 0 ? (d > 20 ? "Much too fast. His foot gave up on me." : "A bit too fast. Close, though.") : d < -20 ? "Much too slow. He’s looking at the clock." : "A bit too slow. Close, though.");
  };
  const press = (r, k) => {
    play("tap");
    setGrid(grid.map((row, i) => (i === r ? row.map((v, c) => (c === k ? +!v : v)) : row)));
  };
  return (
    <div>
      <p className="panel-place">The warung counter, one pair of headphones</p>
      <h2 tabIndex={-1}>{done ? "He hasn’t taken them off." : found ? "Read his face, not the screen." : "Find his speed first."}</h2>
      <Them town={town} id="barista" mood={mood}>{says}</Them>
      <div className="foot" aria-hidden="true">
        <i className={tap ? "is-down" : ""} />
      </div>
      {!found ? (
        <>
          <label className="tempo">
            <span>My machine: {bpm} beats a minute</span>
            <input type="range" min="60" max="124" step="4" value={bpm} onChange={(e) => setBpm(Number(e.target.value))} />
            <Blink bpm={bpm} />
          </label>
          <div className="panel-foot">
            <button type="button" className="btn" onClick={ask}>
              Like this?
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="fine">I can’t hear anything. One sound in each column, or none. He nods when it’s right.</p>
          <div className="beat" role="group" aria-label="Loop, 8 steps">
            {ROWS.map((name, r) => (
              <div key={name}>
                <span>{name}</span>
                {grid[r].map((v, k) => (
                  <button
                    type="button"
                    key={k}
                    disabled={done}
                    aria-label={`${name}, step ${k + 1}`}
                    aria-pressed={Boolean(v)}
                    className={k === step ? "is-now" : ""}
                    onClick={() => press(r, k)}
                  />
                ))}
              </div>
            ))}
            <div className="nods" aria-label={`He nods on ${nods} of 8`}>
              <span>Nods</span>
              {want.map((_, k) => (
                <i key={k} className={col(grid, k) ? "is-on" : ""}>{k + 1}</i>
              ))}
            </div>
          </div>
          <div className="panel-foot">
            {done ? (
              <button type="button" className="btn" onClick={onClose}>
                Take the headphones back
              </button>
            ) : (
              <button
                type="button"
                className="btn"
                disabled={nods < 6}
                onClick={() => {
                  play("light");
                  setDone(true);
                  setMood("warm");
                  setSays(nods === 8 ? "Eight out of eight. He’s forgotten there’s a customer." : "He’s stopped wiping the counter. The cloth is just lying there.");
                  onSolve(nods);
                }}
              >
                {nods < 6 ? `${nods} of 6 nods so far` : "Let him listen"}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
function Blink({ bpm }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (calm()) return;
    const id = setInterval(() => setOn((v) => !v), 30000 / bpm);
    return () => clearInterval(id);
  }, [bpm]);
  return <i className={on ? "blink is-on" : "blink"} aria-hidden="true" />;
}

// ---------------------------------------------------- one dance, under the lamp
const HER = [
  "[smug] Left foot. The other left.",
  "[warm] There. You’ve got a floor under you after all.",
  "[laughing] Your lips are moving.",
  "[calm] Don’t look down. Nothing’s happening down there.",
  "[smug] He led like a man carrying a wardrobe. In seventy-four.",
  "[warm] You lead like you’re asking. That’s better.",
  "[curious] Is that a radio, or are we both imagining it?",
  "[laughing] Mind the shoe! It’s a HOUSE shoe!",
  "[calm] Slower. Nobody’s chasing us.",
  "[sad] ... I’d forgotten this part. Where it stops being steps.",
];
const EARLY = [
  "[laughing] That was my foot. I’ve still got one more.",
  "[smug] Early. Like all young people.",
  "[warm] Wait for the lamp, nak. It’s been doing this longer than you.",
];
const read = (text) => {
  const [, mood, words] = text.match(/^\[(\w+)\] (.*)$/);
  return [mood, words];
};
export function SlowDance({ town, onSolve, onClose }) {
  const [n, setN] = useState(0);
  const [toes, setToes] = useState(0);
  const [begun, setBegun] = useState(false);
  const [[mood, says], setSays] = useState(["smug", "Hand here. Not there, that’s my bad hip. Here."]);
  const view = useRef(null);
  const now = useRef({ t: 0, lean: 0, x: 0, hit: -1 });
  const free = calm();
  const done = n === HER.length;
  const side = n % 2 ? 1 : -1;
  const step = () => {
    if (done || !begun) return;
    const s = now.current;
    // The lamp leans over one foot and then the other. Step when it's there.
    if (!free && s.lean * side < 0.45) {
      play("bad");
      setToes(toes + 1);
      return setSays(read(EARLY[toes % EARLY.length]));
    }
    s.hit = s.t;
    play("note", [294, 330, 392, 440, 392, 330, 294, 330, 392, 587][n]);
    setSays(read(HER[n]));
    setN(n + 1);
    if (n + 1 === HER.length) {
      setTimeout(() => play("light"), 600);
      onSolve(Math.max(0, 10 - toes));
    }
  };
  useKeys({ Space: step, Enter: () => {}, KeyE: step });
  useFrames((dt) => {
    const s = now.current;
    s.t += dt;
    s.lean = free ? 0 : Math.sin(s.t * 1.75) * (begun ? 1 : 0.25);
    s.x += ((done ? 0 : side * -9) - s.x) * Math.min(1, dt * 2.2);
    const g = view.current?.getContext("2d");
    if (!g) return;
    g.imageSmoothingEnabled = false;
    // Sea, wall, cobbles.
    g.fillStyle = "#1f2740";
    g.fillRect(0, 0, 240, 120);
    g.fillStyle = "#2b3a5c";
    g.fillRect(0, 34, 240, 22);
    g.fillStyle = "#5b76a4";
    for (let i = 0; i < 14; i++)
      g.fillRect((i * 37 + Math.sin(s.t * 0.7 + i) * 6) % 240, 38 + ((i * 5) % 16), 9, 1);
    g.fillStyle = "#3a3446";
    g.fillRect(0, 56, 240, 64);
    g.fillStyle = "#474055";
    for (let y = 60; y < 120; y += 8)
      for (let x = (y / 8) % 2 ? 0 : 9; x < 240; x += 18) g.fillRect(x, y, 15, 6);
    const lamp = 120 + s.lean * 26;
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.5;
    g.drawImage(town.glowOf(64, "255,190,110"), Math.round(lamp) - 64, 34);
    g.globalAlpha = 0.8;
    g.drawImage(town.glowOf(26, "255,210,140"), 94, -6);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#17131d";
    g.fillRect(118, 0, 4, 12);
    g.fillRect(110, 12, 20, 4);
    g.fillStyle = "#ffdf9a";
    g.fillRect(114, 16, 12, 6);
    // Two feet to stand on, and the one that's next.
    for (const f of [-1, 1]) {
      g.fillStyle = f === side && !done ? "#ffcf6b" : "#6b5f78";
      g.fillRect(120 + f * 26 - 7, 108, 14, 3);
    }
    const swing = Math.round(s.x + s.lean * 3);
    const f = s.t - s.hit < 0.28 ? 1 + (n % 2) : 0;
    const him = town.me.sheet.right;
    const her = town.guest("nenek").left;
    const he = him[f % him.length];
    g.drawImage(he, 107 + swing - he.width / 2, 105 - he.height);
    g.drawImage(her[(f ? 3 - f : 0) % her.length], 120 + swing - 3, 104 - 57);
  }, true);
  return (
    <div>
      <p className="panel-place">Under the lamp, by the sea wall</p>
      <h2 tabIndex={-1}>{done ? "That was one." : "Step when the light is over your foot."}</h2>
      <div className="dance-view">
        <canvas ref={view} width={240} height={120} aria-hidden="true" />
      </div>
      <Them town={town} id="nenek" mood={mood}>{says}</Them>
      <div className="panel-foot">
        {!begun ? (
          <button type="button" className="btn" onClick={() => setBegun(true)}>
            Listen for the radio
          </button>
        ) : done ? (
          <button type="button" className="btn" onClick={onClose}>
            Walk her back to the bench
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-big btn-wide"
            onPointerDown={step}
            onClick={(e) => e.detail === 0 && step()}
          >
            {side < 0 ? "Step left" : "Step right"}
          </button>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ the rehearsal
const PANEL = [
  {
    q: "“What is your thesis about?”",
    said: [
      "People trust a price like 9.98 more than a price like 10.",
      "I showed two hundred people the same thing, once with a decimal point and once without.",
      "Everybody always trusts decimals, everywhere.",
    ],
    weak: 2,
    why: "“Everybody”, “always” and “everywhere”. That’s three doors she hasn’t checked.",
    fix: "Most of the people I asked did. I can only speak for the people I asked.",
    no: ["That one’s fine. I’ve got the receipts for 9.98.", "Two hundred is on page 12. With their shoe sizes, by accident."],
  },
  {
    q: "“How do you know it was the decimal point?”",
    said: [
      "Both groups saw the same photo and the same tag.",
      "One group came in the morning, and the other one right after lunch.",
      "The tag was the only thing I meant to change.",
    ],
    weak: 1,
    why: "Hungry people and full people. That’s two things that changed.",
    fix: "The groups came at different times of day. It’s a weakness, it’s on page 41, and I’ll say it before you do.",
    no: ["Same photo! I’ve got it as my wallpaper. I hate it now.", "“Meant to.” That’s honest, isn’t it? I thought that was the honest one."],
  },
  {
    q: "“And what did you find, in numbers?”",
    said: [
      "A bit more than sixty per cent chose the price with the decimal.",
      "With two hundred people, one person is half a per cent.",
      "To be exact, it was 61.3 per cent.",
    ],
    weak: 2,
    why: "Two hundred people come in halves of a per cent. There’s no such thing as 61.3.",
    fix: "... Sixty-one and a half. A hundred and twenty-three people. Oh my god. I used a decimal point to sound true.",
    no: ["No, that’s right. “A bit more” is allowed when you mean it.", "That’s just dividing. Isn’t it? ... Yes. That’s just dividing."],
  },
];
const TONES = [
  ["Horribly. “Prove it.”", "excited", "Okay! OKAY! That’s exactly how she says it!"],
  ["Kindly. “Try that one again.”", "warm", "That’s worse, somehow. Now I actually want to get it right."],
  ["Say nothing. Lift one eyebrow.", "scared", "Don’t do the EYEBROW! Fine! FINE!"],
];
const LAST = [
  "It helps shops choose their prices.",
  "It helps anybody who only wanted to know what a thing costs.",
  "It helps me graduate.",
];
export function Examiner({ town, onSolve, onClose }) {
  const [i, setI] = useState(0);
  const [found, setFound] = useState(false);
  const [mood, setMood] = useState("scared");
  const [says, setSays] = useState("Okay. Ask me. Don’t smile. You’re smiling.");
  const [tries, setTries] = useState(0);
  const [asked, setAsked] = useState([]);
  const done = i === 4;
  const r = PANEL[i];
  const pick = (k) => {
    if (k === r.weak) {
      play("tap");
      setFound(true);
      setMood("worried");
      return setSays("... What? What’s wrong with that one? Your face changed.");
    }
    play("page");
    setTries(tries + 1);
    setAsked([...asked, k]);
    setMood("curious");
    setSays(r.no[k > r.weak ? k - 1 : k]);
  };
  const say = ([, m, reply]) => {
    play("good");
    setMood(m);
    setSays(`${reply} ... “${r.fix}”`);
    setFound(false);
    setAsked([]);
    setI(i + 1);
  };
  const end = (k) => {
    if (k !== 1) {
      play("page");
      setMood(k ? "laughing" : "calm");
      return setSays(k ? "HA! ... True, though. But no. That’s not it, is it." : "That’s what the summary says. I wrote it at four in the morning. I don’t believe it.");
    }
    play("light");
    setMood("warm");
    setSays("... Yes. That one. I’ve never said it out loud. It sounds like something he’d have asked for.");
    setI(4);
    onSolve(Math.max(1, 4 - tries));
  };
  return (
    <div>
      <p className="panel-place">The thesis committee, one man, one coffee</p>
      <h2 tabIndex={-1}>
        {done ? "No further questions." : i === 3 ? "“And who does it help?”" : r.q}
      </h2>
      <Them town={town} id="student" mood={mood}>{says}</Them>
      {done ? (
        <div className="panel-foot">
          <button type="button" className="btn" onClick={onClose}>
            Stop frowning
          </button>
        </div>
      ) : i === 3 ? (
        <div className="picks">
          <p>Three answers on her last page. Which one does she believe?</p>
          {LAST.map((text, k) => (
            <button type="button" className="choice" key={text} onClick={() => end(k)}>{text}</button>
          ))}
        </div>
      ) : found ? (
        <div className="picks">
          <p>{r.why} How do I put it?</p>
          {TONES.map((t) => (
            <button type="button" className="choice" key={t[0]} onClick={() => say(t)}>{t[0]}</button>
          ))}
        </div>
      ) : (
        <div className="picks">
          <p>Question {i + 1} of 4. One of her sentences won’t hold. Press it.</p>
          {r.said.map((text, k) => (
            <button type="button" className="choice" key={text} disabled={asked.includes(k)} onClick={() => pick(k)}>{text}</button>
          ))}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------- a shelf, in a whisper
const FOLDERS = [
  ["1971", "New ferry times"],
  ["", "Complaints about the new ferry times, same week"],
  ["1974", "Harbour dance, cancelled"],
  ["1976", "Goat, lost"],
  ["", "Goat, found, next morning"],
  ["1979", "Street lamp, installed"],
  ["", "Street lamp, leaning, day two"],
  ["1985", "Rain, general"],
];
export function Shelf({ town, onSolve, onClose }) {
  const [order, setOrder] = useState(() => {
    let a = mix(FOLDERS.map((_, i) => i));
    while (a.filter((v, i) => v === i).length > 2) a = mix(a);
    return a;
  });
  const [held, setHeld] = useState(null);
  const [hush, setHush] = useState(false);
  const [moves, setMoves] = useState(0);
  const [mood, setMood] = useState("calm");
  const [says, setSays] = useState("Oldest on the left. If the year has faded, read what it says.");
  const noise = useRef(0);
  const meter = useRef(null);
  const done = order.every((v, i) => v === i);
  useFrames((dt) => {
    noise.current = Math.max(0, noise.current - dt * 26);
    meter.current?.style.setProperty("--fill", Math.min(1, noise.current / 100));
    if (hush && noise.current < 25) {
      setHush(false);
      setMood("calm");
      setSays("... All right. They’ve settled. Slowly, this time.");
    }
  }, true);
  const touch = (i) => {
    if (done || hush) return;
    if (held === null) {
      play("page");
      noise.current += 7;
      return setHeld(i);
    }
    if (held === i) return setHeld(null);
    const next = [...order];
    [next[held], next[i]] = [next[i], next[held]];
    setOrder(next);
    setHeld(null);
    setMoves(moves + 1);
    noise.current += 34;
    play("cloth");
    if (next.every((v, k) => v === k)) {
      play("light");
      setMood("happy");
      setSays("... Listen to that. That’s eight folders with nothing to complain about.");
      return onSolve(moves + 1);
    }
    if (noise.current > 100) {
      setHush(true);
      play("land");
      setMood("worried");
      return setSays("Shh! Shh. Shh. Nineteen seventy-four turned over in its sleep. Wait.");
    }
    const right = next.filter((v, k) => v === k).length;
    setMood(next[i] === i || next[held] === held ? "happy" : "curious");
    setSays(next[i] === i || next[held] === held ? `That one’s home. I can feel it. ${right} of 8.` : "Hm. It looks at me as if it’s only visiting.");
  };
  return (
    <div>
      <p className="panel-place">The archive, second shelf, whispering</p>
      <h2 tabIndex={-1}>{done ? "Right, from one end to the other." : "Oldest on the left, and quietly."}</h2>
      <Them town={town} id="archivist" mood={mood}>{says}</Them>
      <div className="noise" ref={meter} role="img" aria-label={hush ? "Too loud. Wait." : "How loud we are"}>
        <span>{hush ? "Too loud. Wait for it to settle." : "How loud we are"}</span>
        <i />
      </div>
      <ol className="folders">
        {order.map((v, i) => (
          <li key={v}>
            <button
              type="button"
              aria-pressed={held === i}
              disabled={hush || done}
              onClick={() => touch(i)}
            >
              <b>{FOLDERS[v][0] || "Faded"}</b>
              <span>{FOLDERS[v][1]}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="fine">{done ? `${moves} swaps.` : held === null ? "Press a folder to lift it." : "Now press the one it should change places with."}</p>
      {done && (
        <div className="panel-foot">
          <button type="button" className="btn" onClick={onClose}>
            Put my shoes back on
          </button>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------- a constellation of ours
export const FIELD = [
  [60, 60], [112, 38], [166, 64], [222, 34], [284, 52], [344, 40],
  [40, 128], [98, 112], [150, 138], [206, 108], [262, 132], [322, 104], [364, 150],
  [66, 196], [124, 214], [184, 190], [240, 212], [300, 188], [350, 230],
  [94, 262], [164, 256], [226, 268], [290, 254],
];
const NAMED = [
  ["The Unposted Letter", "[curious] Because of the corner? ... Or because of something else? You don’t have to say."],
  ["Lyusha, Stretching", "[laughing] That’s her BACK LEG! It IS! Now I can’t see anything else!"],
  ["The Leaning Lamp", "[happy] It leans! The guard’s going to want to report it!"],
  ["Two People and a Blanket", "[shy] ... That’s only a blanket if you tilt your head. I’m tilting my head."],
];
export function Constellation({ points, big }) {
  return (
    <svg className={big ? "sky" : "sky is-small"} viewBox="0 0 400 300" role="img" aria-label="A constellation we drew">
      <rect width="400" height="300" fill="#141b33" />
      <polyline points={points.map((i) => FIELD[i].join()).join(" ")} fill="none" stroke="#ffcf6b" strokeWidth="4" />
      {FIELD.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={points.includes(i) ? 7 : 3} fill={points.includes(i) ? "#ffcf6b" : "#93a3cf"} />
      ))}
    </svg>
  );
}
export function NewStar({ town, onSolve, onClose }) {
  const [points, setPoints] = useState([]);
  const [hers, setHers] = useState(false);
  const [name, setName] = useState(null);
  const [[mood, says], setSays] = useState(["excited", "You start. Any one you like. That’s the best part, there’s no wrong one!"]);
  const wait = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);
  const full = points.length >= 9;
  const touch = (i) => {
    if (hers || full || points.includes(i)) return;
    const mine = [...points, i];
    setPoints(mine);
    play("star", mine.length);
    if (mine.length >= 9) return setSays(["happy", "Stop! That’s it! If we do one more it turns into a chicken. What is it?"]);
    setHers(true);
    setSays(read(any(["[curious] Ooh. Then I’m going... hm...", "[happy] Oh, that’s mean. I like it. Wait...", "[shy] I was hoping you’d pick that one.", "[laughing] That one’s a satellite! Never mind! Keep it!"])));
    wait.current = setTimeout(() => {
      // Somewhere close, so that the line doesn't cross the whole sky.
      const [x, y] = FIELD[i];
      const near = FIELD.map(([a, b], k) => [Math.hypot(a - x, b - y), k])
        .filter(([, k]) => !mine.includes(k))
        .sort((a, b) => a[0] - b[0])
        .slice(0, 3);
      setPoints([...mine, any(near)[1]]);
      setHers(false);
      play("star", mine.length + 1);
      setSays(["happy", "There. Your turn."]);
    }, 900);
  };
  return (
    <div>
      <p className="panel-place">The hill, one blanket, two pencils</p>
      <h2 tabIndex={-1}>{name ? name[0] : full ? "What is it?" : hers ? "Her line." : "My line."}</h2>
      <Them town={town} id="stars" mood={mood}>{says}</Them>
      <svg className="sky" viewBox="0 0 400 300" role="group" aria-label="Stars">
        <rect width="400" height="300" fill="#141b33" />
        <polyline points={points.map((i) => FIELD[i].join()).join(" ")} fill="none" stroke="#ffcf6b" strokeWidth="4" />
        {FIELD.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={points.includes(i) ? 8 : 5} fill={points.includes(i) ? "#ffcf6b" : "#f2f5ff"} />
            {!full && !points.includes(i) && (
              <circle
                cx={x} cy={y} r="20" fill="transparent" role="button" tabIndex={0} aria-label={`Star ${i + 1}`}
                onClick={() => touch(i)}
                onKeyDown={(e) => /^(Enter| )$/.test(e.key) && (e.preventDefault(), touch(i))}
              />
            )}
          </g>
        ))}
      </svg>
      {name ? (
        <div className="panel-foot">
          <button type="button" className="btn" onClick={onClose}>
            Look at the real one again
          </button>
        </div>
      ) : full ? (
        <div className="picks">
          {NAMED.map((n) => (
            <button
              type="button"
              className="choice"
              key={n[0]}
              onClick={() => {
                play("light");
                setName(n);
                setSays(read(n[1]));
                town.set("sky", { points, name: n[0] });
                onSolve(9);
              }}
            >
              {n[0]}
            </button>
          ))}
        </div>
      ) : (
        <p className="fine">{points.length} of 9 stars. We take turns.</p>
      )}
    </div>
  );
}

// ----------------------------------------------------------------- late letters
const LETTERS = [
  ["To whoever keeps the fire: my mother still talks about your skewers.", 0, "The fire is still there. Another hand holds the fan. It will do."],
  ["I am returning a book. It is one hundred and four pages late.", 1, "Pages. He counted lateness in pages. I would have liked that man."],
  ["My love, I have counted forty boats, and none of them was you.", 2, "... Put that one down gently, please."],
  ["Sir, your wheel is squeaking again. We hear it in the next valley. Please do not fix it.", 3, "She will be pleased. She has never fixed it."],
  ["He is walking again. He walked here himself, to post this.", 4, "That is the best letter I ever carried. And I carried it a hundred years too slowly."],
  ["To the window that is always lit: who are you waiting for?", 5, "It says no name. But there is only one window. Is it not so?"],
];
const PLACES = ["The satay stall", "The archive", "The bench by the sea", "The mill", "The night nurse", "My place"];
export function LateLetters({ town, onSolve, onClose }) {
  const [pile] = useState(() => [...mix([0, 1, 2, 3, 4]), 5]);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [[mood, says], setSays] = useState(["calm", "I will read them. You tell me where they live now."]);
  const done = i === 6;
  const [text, home, reply] = LETTERS[pile[Math.min(i, 5)]];
  const gone = pile.slice(0, i).map((k) => LETTERS[k][1]);
  const pick = (k) => {
    if (k !== home) {
      play("page");
      setWrong(wrong + 1);
      return setSays(["curious", any(["Hm. Would they understand the first line? I think they would not.", "Read it once more. Not the words. Who is standing behind them?", "They would keep it, and be polite. But it is not for them."])]);
    }
    play("stamp");
    setSays([home === 2 || home === 5 ? "sad" : "warm", reply]);
    setI(i + 1);
    if (i === 5) onSolve(Math.max(0, 6 - wrong));
  };
  return (
    <div>
      <p className="panel-place">By the hut at the crossroad, one wet bag</p>
      <h2 tabIndex={-1}>{done ? "Six letters, six doors." : `Letter ${i + 1} of 6`}</h2>
      <Them town={town} id="rider" mood={mood}>{says}</Them>
      {done ? (
        <div className="panel-foot">
          <button type="button" className="btn" onClick={onClose}>
            Close the bag
          </button>
        </div>
      ) : (
        <>
          <p className="letter">“{text}”</p>
          <div className="picks is-two">
            {PLACES.map((name, k) => (
              <button type="button" className="choice" key={name} disabled={gone.includes(k)} onClick={() => pick(k)}>
                {name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export const TABLES = {
  cook: Rush,
  barista: Listen,
  nenek: SlowDance,
  student: Examiner,
  archivist: Shelf,
  stars: NewStar,
  rider: LateLetters,
};
