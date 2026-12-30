// One small game for one person, each played in a way nothing else in town is
// played: carrying a hum, keeping a straight face, watching a cup, being drawn.
// None of them has a clock that punishes, and all of them can be tried again.
import { useEffect, useRef, useState } from "react";
import { play } from "./sfx.js";
import { useFrames, useKeys } from "./Tasks.jsx";

const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
// A button that knows whether it's being held, for a finger, a mouse or a key.
function Hold({ onHold, children, disabled }) {
  const set = (v) => (e) => {
    if (e.type === "keydown" && (e.repeat || !/^(Space|Enter)$/.test(e.code))) return;
    if (e.type.startsWith("key")) e.preventDefault();
    onHold(v);
  };
  return (
    <button
      type="button"
      className="btn btn-big btn-wide is-hold"
      disabled={disabled}
      onPointerDown={set(true)}
      onPointerUp={set(false)}
      onPointerLeave={set(false)}
      onPointerCancel={set(false)}
      onKeyDown={set(true)}
      onKeyUp={set(false)}
      onBlur={() => onHold(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}
function Screen({ draw, w = 200, h = 100, label }) {
  const ref = useRef(null);
  const latest = useRef(draw);
  latest.current = draw;
  useFrames(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, w, h);
    latest.current(g);
  }, true);
  return (
    <div className="dance-view">
      <canvas ref={ref} width={w} height={h} role="img" aria-label={label} />
    </div>
  );
}
const Done = ({ onClose, children }) => (
  <div className="panel-foot">
    <button type="button" className="btn" onClick={onClose}>
      {children}
    </button>
  </div>
);

// ------------------------------------------------- the fisherman: carry a hum
// Nenek wants the words exactly. The words are "Hm".
const HUMS = [
  { name: "The one about soup", line: (k) => 0.35 + Math.sin(k * Math.PI) * 0.3, says: "Up, and then down again. That’s “thank you”. I think." },
  { name: "The one about Sunday", line: (k) => 0.7 - k * 0.45 + Math.sin(k * 9) * 0.07, says: "It goes down, and it wobbles. That’s the sea being flat. Or him not being." },
  { name: "The one he didn’t mean to do", line: (k) => (k < 0.4 ? 0.3 : k < 0.6 ? 0.3 + (k - 0.4) * 2.4 : 0.78 + Math.sin(k * 16) * 0.05), says: "It jumps. Halfway through, it jumps. I’ve never heard anybody’s Hm do that." },
];
export function Hum({ onSolve, onClose }) {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  const [note, setNote] = useState("");
  const s = useRef({ k: 0, y: 0.35, v: 0, held: false, good: 0, all: 0, trail: [], beep: 0 });
  const start = () => {
    s.current = { miss: s.current.miss, k: 0, y: HUMS[n].line(0), v: 0, held: false, good: 0, all: 0, trail: [], beep: 0 };
    setNote("");
    setOn(true);
  };
  useFrames((dt) => {
    const q = s.current;
    q.k += dt / (5.2 + Math.min(3, q.miss || 0) * 1.3);
    q.v = clamp(q.v + (q.held ? 2.1 : -2.1) * dt, -0.5, 0.5);
    q.y = clamp(q.y + q.v * dt, 0.05, 0.95);
    if (q.y <= 0.05 || q.y >= 0.95) q.v = 0;
    const near = Math.abs(q.y - HUMS[n].line(q.k)) < 0.2;
    q.all += dt;
    if (near) q.good += dt;
    q.trail.push([q.k, q.y, near]);
    if ((q.beep -= dt) < 0) {
      q.beep = 0.17;
      play("note", 98 + q.y * 98);
    }
    if (q.k < 1) return;
    setOn(false);
    if (q.good / q.all > 0.5) {
      play("stamp");
      setNote(HUMS[n].says);
      q.miss = 0;
      if (n === 2) onSolve();
      setN(n + 1);
    } else {
      s.current.miss = (s.current.miss || 0) + 1;
      setNote(s.current.miss > 1 ? "Not quite. He’s doing it again, slower. He says take your time." : "Not quite. That one meant “mackerel”.");
    }
  }, on);
  const all = n > 2;
  return (
    <div>
      <p className="panel-place">The wall by the water</p>
      <h2 tabIndex={-1}>{all ? "I’ve got all three." : "Don’t tidy the words."}</h2>
      <p className="panel-task" aria-live="polite">
        {all
          ? "I’m going to have to do these out loud. To Nenek. In the street."
          : note || "He said more than “it was hot”. He said it in Hm. Hold the button to hum higher, let go to go lower, and stay on his line."}
      </p>
      {!all && (
        <Screen
          label={`His hum: ${HUMS[n].name}`}
          draw={(g) => {
            const q = s.current;
            g.fillStyle = "#141a2e";
            g.fillRect(0, 0, 200, 100);
            for (let i = 0; i < 200; i += 2) {
              const y = 92 - HUMS[n].line(i / 200) * 84;
              g.fillStyle = "#2f4a66";
              g.fillRect(i, y - 13, 2, 26);
              g.fillStyle = "#7fb0c8";
              g.fillRect(i, y - 1, 2, 2);
            }
            for (const [k, y, near] of q.trail) {
              g.fillStyle = near ? "#ffcf7a" : "#c96a5a";
              g.fillRect(k * 200, 92 - y * 84 - 1, 2, 3);
            }
            g.fillStyle = "#fff0c0";
            g.fillRect(q.k * 200 - 2, 92 - q.y * 84 - 2, 5, 5);
          }}
        />
      )}
      {all ? (
        <Done onClose={onClose}>Take it to her before I forget</Done>
      ) : on ? (
        <Hold onHold={(v) => (s.current.held = v)}>Hold to hum higher</Hold>
      ) : (
        <button type="button" className="btn btn-big btn-wide" onClick={start}>
          {note && n ? `Next: ${HUMS[n].name.toLowerCase()}` : HUMS[n].name}
        </button>
      )}
    </div>
  );
}

// ------------------------------------------ two siblings: keep a straight face
const LOOKS = [
  [0, "ashley", "So. Sebby. What were you and Andy talking about?", 1],
  [5, "andrew", "Yeah. What were you and Ashley talking about?", -1],
  [10, "ashley", "Why’s your mouth doing that?", 1],
  [14, "andrew", "It’s doing a thing, Ashley. I see it too.", -1],
  [18, "ashley", "Is it about FRUIT?", 1.35],
  [22, "andrew", "... Why would it be about fruit?", -1.35],
];
export function Straight({ head, onSolve, onClose }) {
  const [state, setState] = useState("ready");
  const [line, setLine] = useState(null);
  const [mood, setMood] = useState("calm");
  const s = useRef({ t: 0, x: 0, v: 0, held: 0 });
  const misses = useRef(0);
  const bar = useRef(null);
  const push = (d) => (s.current.v += d * 0.42);
  useKeys({ ArrowLeft: () => push(-1), KeyA: () => push(-1), ArrowRight: () => push(1), KeyD: () => push(1) });
  useFrames((dt) => {
    const q = s.current;
    q.t += dt;
    const now = LOOKS.filter(([at]) => at <= q.t).pop();
    if (now !== line) {
      setLine(now);
      play("tap");
    }
    // They ask a little less hard every time it has gone wrong.
    const hard = 1 - Math.min(3, misses.current) * 0.2;
    q.v += (now[3] * 0.34 + q.x * 0.55 + Math.sin(q.t * 2.3) * 0.16) * hard * dt;
    q.v *= 1 - 0.9 * dt;
    q.x += q.v * dt;
    if (bar.current) bar.current.style.left = `${50 + q.x * 50}%`;
    const face = q.x > 0.45 ? "scared" : q.x < -0.45 ? "laughing" : "calm";
    if (face !== mood) setMood(face);
    if (Math.abs(q.x) >= 1) {
      play("tap");
      misses.current++;
      setState(q.x > 0 ? "guilty" : "laughed");
    } else if (q.t > 26) {
      play("stamp");
      setState("won");
      onSolve();
    }
  }, state === "on");
  const start = () => {
    s.current = { t: 0, x: 0, v: 0 };
    setLine(null);
    setMood("calm");
    setState("on");
  };
  const say = {
    ready: "They’re both looking at me. If I look guilty, she’ll know. If I laugh, he’ll know. Press left and right to keep my face in the middle.",
    guilty: "“You went WHITE, Sebby.” I said it was the lamp. They’re going to ask again.",
    laughed: "I laughed. I said it was about a cat. There wasn’t a cat. They’re going to ask again.",
    won: "Nobody said “peaches”. They both looked very relieved, and neither of them knew the other one was.",
  }[state];
  return (
    <div>
      <p className="panel-place">Between the two of them</p>
      <h2 tabIndex={-1}>{state === "won" ? "My face is just a face." : "Keep a straight face."}</h2>
      <div className="straight">
        <img src={head("andrew", state === "on" && line?.[1] === "andrew" ? "curious" : "calm")} alt="Andrew" />
        <img src={head("sebas", state === "won" ? "warm" : mood)} alt={`My face: ${mood}`} />
        <img src={head("ashley", state === "on" && line?.[1] === "ashley" ? "smug" : "calm")} alt="Ashley" />
      </div>
      <p className="panel-task she-says" aria-live="polite">
        {state === "on" && line ? (
          <>
            <strong>{line[1] === "ashley" ? "Ashley" : "Andrew"}</strong>
            {line[2]}
          </>
        ) : (
          say
        )}
      </p>
      {state === "on" && (
        <>
          <div className="gauge is-face">
            <b style={{ left: "27%", width: "46%" }} />
            <i ref={bar} />
          </div>
          <div className="choices choices-2">
            <button type="button" className="choice" onPointerDown={() => push(-1)}>Less guilty</button>
            <button type="button" className="choice" onPointerDown={() => push(1)}>Less funny</button>
          </div>
        </>
      )}
      {state === "won" ? (
        <Done onClose={onClose}>Breathe out</Done>
      ) : (
        state !== "on" && (
          <button type="button" className="btn btn-big btn-wide" onClick={start}>
            {state === "ready" ? "Think about bread" : "Try a different face"}
          </button>
        )
      )}
    </div>
  );
}

// ---------------------------------------------- Cahara: where the whistle is
const shuffle = (n) => {
  const out = [];
  let last = -1;
  while (out.length < n) {
    const i = Math.floor(Math.random() * 3);
    if (i !== last) out.push((last = i));
  }
  return out.map((i) => [[0, 1], [1, 2], [0, 2]][i]);
};
export function Shells({ onSolve, onClose }) {
  const [round, setRound] = useState(0);
  const [state, setState] = useState("ready");
  const [note, setNote] = useState("He’d heard me on the stairs. When I got down there were three cups on the step, and no whistle. “Find it, and we’ll talk,” he said. “Watch the cup.”");
  const s = useRef({ at: [0, 1, 2], coin: 1, moves: [], k: 0, lift: -1 });
  const speed = [0.62, 0.46, 0.36][round] || 0.4;
  const start = () => {
    const q = s.current;
    Object.assign(q, { coin: Math.floor(Math.random() * 3), at: [0, 1, 2], moves: shuffle([5, 7, 9][round]), k: -1.2, lift: -1 });
    q.lift = q.coin;
    setNote("Watch.");
    setState("on");
  };
  useFrames((dt) => {
    const q = s.current;
    q.k += dt / speed;
    if (q.k < 0) return;
    q.lift = -1;
    if (q.k < 1) return;
    const [a, b] = q.moves.shift();
    q.at = q.at.map((p) => (p === a ? b : p === b ? a : p));
    play("tap");
    q.k = 0;
    if (!q.moves.length) {
      setState("pick");
      setNote(round === 2 ? "Well? Go on. ... He’s smiling a bit too early." : "Which one?");
    }
  }, state === "on");
  // The third time there's nothing under any of them.
  const pick = (place) => {
    const q = s.current;
    const cup = q.at.indexOf(place);
    if (round === 2) {
      if (place !== "sleeve") {
        q.lift = cup;
        play("tap");
        return setNote("Empty. “Oh dear,” he said. He’s holding his left arm very still.");
      }
      play("good");
      setNote("It was in his sleeve. “Nobody LOOKS there,” he said. “Everybody watches the cups. Nine years, and nobody’s ever watched me.”");
      setState("won");
      return onSolve();
    }
    q.lift = cup;
    if (cup === q.coin) {
      play("good");
      setRound(round + 1);
      setNote(round ? "“Twice! All right. Now I’ll do it properly.”" : "“Beginner’s eyes,” he said. “Again. Faster.”");
      setState("ready");
    } else {
      play("tap");
      setNote("Not that one. He didn’t gloat. He looked as if he’d hoped I would.");
      setState("ready");
    }
  };
  return (
    <div>
      <p className="panel-place">The bottom step</p>
      <h2 tabIndex={-1}>{state === "won" ? "Watch the man, not the cups." : "Where’s the whistle?"}</h2>
      <p className="panel-task" aria-live="polite">{note}</p>
      <Screen
        h={84}
        label="Three cups on a stone step"
        draw={(g) => {
          const q = s.current;
          g.fillStyle = "#1b1622";
          g.fillRect(0, 0, 200, 84);
          g.fillStyle = "#3f3a48";
          g.fillRect(0, 58, 200, 26);
          g.fillStyle = "#57505f";
          g.fillRect(0, 58, 200, 3);
          const spot = (p) => 44 + p * 56;
          const [a, b] = q.moves[0] || [];
          const k = clamp(q.k, 0, 1);
          [0, 1, 2].map((cup) => {
            const p = q.at[cup];
            const to = state !== "on" ? p : p === a ? b : p === b ? a : p;
            const arc = to === p ? 0 : Math.sin(k * Math.PI) * (p === a ? 9 : -7);
            return { cup, x: spot(p) + (spot(to) - spot(p)) * (to === p ? 0 : k), y: 64 + arc, up: q.lift === cup ? 16 : 0 };
          }).sort((m, n) => m.y - n.y).forEach(({ cup, x, y, up }) => {
            if (q.lift === cup && cup === q.coin && round < 3 && !(round === 2 && state === "pick")) {
              g.fillStyle = "#d6ab58";
              g.fillRect(x - 5, y - 3, 10, 5);
              g.fillStyle = "#ffe3a6";
              g.fillRect(x - 4, y - 3, 5, 2);
            }
            g.fillStyle = "#2b2029";
            g.fillRect(x - 13, y - 27 - up, 26, 28);
            g.fillStyle = ["#a0683e", "#a0683e", "#a0683e"][cup];
            g.fillRect(x - 12, y - 26 - up, 24, 26);
            g.fillStyle = "#c98f5a";
            g.fillRect(x - 10, y - 26 - up, 4, 26);
            g.fillStyle = "#6e4530";
            g.fillRect(x - 12, y - 8 - up, 24, 3);
          });
          // His arm, on the left, and what's in it.
          g.fillStyle = "#4a3a30";
          g.fillRect(0, 60, 14, 12);
          g.fillStyle = "#d8b49a";
          g.fillRect(14, 62, 7, 8);
          if (state === "won") {
            g.fillStyle = "#ffcf6b";
            g.fillRect(8, 62, 6, 6);
          }
        }}
      />
      {state === "pick" && (
        <div className="choices">
          {["Left", "Middle", "Right"].map((name, i) => (
            <button type="button" className="choice" key={name} onClick={() => pick(i)}>{name}</button>
          ))}
          {round === 2 && (
            <button type="button" className="choice choice-wide" onClick={() => pick("sleeve")}>His left sleeve</button>
          )}
        </div>
      )}
      {state === "ready" && (
        <button type="button" className="btn btn-big btn-wide" onClick={start}>{round === 2 ? "Properly, then" : round ? "Again, faster" : "Go on"}</button>
      )}
      {state === "won" && <Done onClose={onClose}>And now we’ll talk</Done>}
    </div>
  );
}

// ------------------------------------------------- Sebastian: a police sketch
const ASKS = [
  ["Hair?", ["Dark. A lot of it.", "I couldn’t see, he had a hood.", "Sort of... tired hair."], "Dark. Falls in his eyes. He doesn’t push it back, he looks round it."],
  ["Eyes?", ["He was looking down.", "Like he was counting something.", "I didn’t notice."], "Counting. Sure. You didn’t notice, but you’re doing it now."],
  ["Mouth?", ["Shut.", "About to say something.", "Normal. A normal mouth."], "Shut, and about to say something. That’s one mouth, kid. I’ve seen it before."],
  ["What’s he wearing?", ["A jacket. Black, maybe.", "Everybody’s got a jacket.", "Something with an inside pocket."], "Inside pocket. Left side. He keeps touching it, to see if something’s still there."],
];
export function Sketch({ head, onSolve, onClose }) {
  const [n, setN] = useState(0);
  const [said, setSaid] = useState("He’s got a pencil and the back of a menu. “Tell me what you saw. Take your time. I draw badly, so it’s fair.”");
  const img = useRef(null);
  useEffect(() => {
    img.current = new Image();
    img.current.src = head("sebas", "calm");
  }, []);
  const answer = () => {
    play("page");
    setSaid(ASKS[n][2]);
    if (n === 3) onSolve();
    setN(n + 1);
  };
  return (
    <div>
      <p className="panel-place">Under the lamp</p>
      <h2 tabIndex={-1}>{n > 3 ? "It’s a good likeness." : "A man in a hood."}</h2>
      <Screen
        w={120}
        h={96}
        label={n > 3 ? "A pencil drawing. It’s me." : `A pencil drawing, ${n} of 4 parts done`}
        draw={(g) => {
          g.fillStyle = "#e9dfc6";
          g.fillRect(0, 0, 120, 96);
          g.fillStyle = "#d8c9a4";
          for (let y = 8; y < 96; y += 9) g.fillRect(6, y, 108, 1);
          const p = img.current;
          if (!p?.width) return;
          const size = 88;
          // Top of the head, the eyes, the mouth, and then the shoulders.
          const cuts = [[0, 0.4], [0.4, 0.58], [0.58, 0.76], [0.76, 1]];
          g.save();
          g.filter = "grayscale(1) contrast(1.5)";
          g.globalCompositeOperation = "multiply";
          for (const [a, z] of cuts.slice(0, n)) g.drawImage(p, 0, a * p.height, p.width, (z - a) * p.height, 16, 8 + a * size, size, (z - a) * size);
          g.restore();
        }}
      />
      <p className="panel-task" aria-live="polite">{said}</p>
      {n < 4 ? (
        <>
          <p className="next-step">{ASKS[n][0]}</p>
          <div className="choices">
            {ASKS[n][1].map((a) => (
              <button type="button" className="choice" key={a} onClick={answer}>{a}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p>He turned the menu round so I could see it. He didn’t say anything. Neither did I. On the other side it says SOUP OF THE DAY.</p>
          <Done onClose={onClose}>It could be anybody</Done>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------- the motorbike: oil in the fuel
export function Mix({ onSolve, onClose }) {
  const [step, setStep] = useState("pour");
  const [note, setNote] = useState("One litre of petrol, and one part oil to twenty-five. That’s forty millilitres. Hold to pour, and stop at the line.");
  const s = useRef({ oil: 0, held: false, shake: 0, side: 0, lean: 0 });
  const [shaken, setShaken] = useState(0);
  useFrames((dt) => {
    const q = s.current;
    // It's thick: it starts slowly, and it doesn't stop at once.
    q.flow = clamp((q.flow || 0) + (q.held ? 1.1 : -2.4) * dt, 0, 1);
    q.oil = Math.min(80, q.oil + q.flow * 17 * dt);
    if (!q.held && q.was && q.flow === 0) {
      q.was = false;
      if (q.oil > 46.5) {
        play("tap");
        setNote(`${Math.round(q.oil)}. Too much. It’d smoke like the satay stall. I tipped it back.`);
        q.oil = 0;
      } else if (q.oil < 33.5) setNote(`${Math.round(q.oil)}. A bit more. It won’t forgive me for less.`);
      else {
        play("stamp");
        setNote(`${Math.round(q.oil)}, more or less forty. Now shake it. Left, right, left. The oil sits on the bottom and pretends it’s mixed.`);
        setStep("shake");
      }
    }
    if (q.held) q.was = true;
  }, step === "pour");
  const shake = (side) => {
    const q = s.current;
    if (step !== "shake" || q.side === side) return;
    q.side = side;
    q.lean = side * 7;
    play("splash");
    setShaken(++q.shake);
    if (q.shake < 12) return;
    setStep("done");
    setNote("Green, all the way through. I looked in the little window. BEFORE.");
    onSolve();
  };
  useKeys({ ArrowLeft: () => shake(-1), KeyA: () => shake(-1), ArrowRight: () => shake(1), KeyD: () => shake(1) });
  return (
    <div>
      <p className="panel-place">Two stroke</p>
      <h2 tabIndex={-1}>{step === "done" ? "She’ll run." : "It doesn’t mix itself."}</h2>
      <Screen
        w={160}
        h={100}
        label="A bottle of petrol with a line on the side"
        draw={(g) => {
          const q = s.current;
          g.fillStyle = "#1b1a28";
          g.fillRect(0, 0, 160, 100);
          const x = 80 + (step === "shake" ? q.lean : 0);
          g.fillStyle = "#8fa6a0";
          g.fillRect(x - 21, 18, 42, 76);
          g.fillRect(x - 8, 6, 16, 13);
          g.fillStyle = "#26303a";
          g.fillRect(x - 19, 20, 38, 72);
          const mixed = step === "done" ? 1 : q.shake / 12;
          const oil = q.oil * 0.62;
          g.fillStyle = "#c9a75a";
          g.fillRect(x - 19, 92 - 34 - oil, 38, 34);
          g.fillStyle = "#4f8f5a";
          g.fillRect(x - 19, 92 - oil, 38, oil);
          if (step !== "pour") {
            g.globalAlpha = mixed;
            g.fillStyle = "#8aa85a";
            g.fillRect(x - 19, 92 - 34 - oil, 38, 34 + oil);
            g.globalAlpha = 1;
          }
          if (step === "pour") {
            if (q.flow > 0) {
              g.fillStyle = "#4f8f5a";
              g.fillRect(x - 1 - q.flow, 0, 2 + q.flow * 2, 60);
            }
            g.fillStyle = "#ffcf7a";
            g.fillRect(x + 21, 92 - 34 - 41 * 0.62, 12, 2);
            g.fillStyle = "#ffcf7a";
            g.fillRect(x - 33, 92 - 34 - 41 * 0.62, 12, 2);
          }
        }}
      />
      <p className="panel-task" aria-live="polite">{note}</p>
      {step === "pour" && <Hold onHold={(v) => (s.current.held = v)}>Hold to pour the oil</Hold>}
      {step === "shake" && (
        <div className="choices choices-2">
          <button type="button" className="choice" onPointerDown={() => shake(-1)}>Left</button>
          <button type="button" className="choice" onPointerDown={() => shake(1)}>Right<small>{12 - shaken} to go</small></button>
        </div>
      )}
      {step === "done" && <Done onClose={onClose}>Put the cap back on</Done>}
    </div>
  );
}

// --------------------------------------------------- Theresa: what's in the jar
const SPICE = ["Burnt sugar", "Tamarind", "Candlenut", "Honey", "Smoke", "Lime leaf"];
const IN = [0, 1, 2];
const TASTED = ["None of those. ... I’ve got a clean mouth now, at least.", "One of those is in there. I won’t say which, I’m not sure which.", "Two. Two of those, and one’s pretending."];
export function Jar({ onSolve, onClose }) {
  const [on, setOn] = useState([]);
  const [tries, setTries] = useState([]);
  const won = tries.some((t) => t.hits === 3);
  const toggle = (i) => setOn(on.includes(i) ? on.filter((x) => x !== i) : on.length < 3 ? [...on, i] : on);
  const taste = () => {
    const hits = on.filter((i) => IN.includes(i)).length;
    play(hits === 3 ? "stamp" : "bite");
    setTries([{ on: [...on].sort(), hits }, ...tries]);
    setOn([]);
    if (hits === 3) onSolve();
  };
  return (
    <div>
      <p className="panel-place">Two spoons and one jar</p>
      <h2 tabIndex={-1}>{won ? "“Candlenut. Of COURSE.”" : "Three things. He’ll never tell."}</h2>
      <p className="panel-task" aria-live="polite">
        {won
          ? "Sugar, burnt on purpose. Tamarind. And a nut you’re not supposed to eat raw. She wrote it on the wall by the oven, very small, where a cook would have to bend down to read it."
          : tries.length
            ? TASTED[tries[0].hits]
            : "She’s laid out six bowls. Pick three, and she’ll taste them against the jar and tell me how many are right. Not which."}
      </p>
      {!won && (
        <>
          <div className="choices choices-2">
            {SPICE.map((name, i) => (
              <button type="button" key={name} className={on.includes(i) ? "choice is-on" : "choice"} aria-pressed={on.includes(i)} onClick={() => toggle(i)}>{name}</button>
            ))}
          </div>
          <button type="button" className="btn btn-big btn-wide" disabled={on.length < 3} onClick={taste}>
            {on.length < 3 ? `Pick ${3 - on.length} more` : "Give her the spoon"}
          </button>
        </>
      )}
      {tries.length > 0 && (
        <ol className="tried">
          {tries.map((t, i) => (
            <li key={i}><span>{t.on.map((k) => SPICE[k]).join(", ")}</span><strong>{t.hits} of 3</strong></li>
          ))}
        </ol>
      )}
      {won && <Done onClose={onClose}>Wash the spoons</Done>}
    </div>
  );
}

// ------------------------------------------------ on the road: three answers
export function Wayside({ ask, onClose }) {
  if (!ask) return null;
  return (
    <div>
      <p className="panel-place">{ask.place}</p>
      <h2 tabIndex={-1}>{ask.title}</h2>
      <blockquote className="letter">
        {ask.text.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </blockquote>
      <div className="choices">
        {ask.options.map(([value, label]) => (
          <button
            type="button"
            className="choice"
            key={value}
            onClick={() => {
              play("page");
              ask.picked = value;
              onClose();
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

// -------------------------------------------------- the mint: where to cut it
const STEMS = [
  { name: "The one in flower", why: "She says: that one’s busy. It’ll put everything into the flower and nothing into you." },
  { name: "The tall thin one", why: "She says: that’s only tall because it’s looking for the light. It won’t stand up on its own." },
  { name: "The short one with new leaves", ok: true, why: "She nodded. She says: that one doesn’t know how strong it is yet." },
];
const CUTS = [
  { name: "Just above the knot", why: "She stopped my hand. The roots come out of the knot. Leave the knot behind, and you’ve got a stick." },
  { name: "Just below the knot", ok: true, why: "Below the knot, and slantwise. Keep it wet, she says, and don’t make speeches at it." },
  { name: "Right at the ground", why: "She stopped my hand. Then there’s nothing left here to grow back. You take some. You don’t take it." },
];
export function Cutting({ onSolve, onClose }) {
  const [stem, setStem] = useState(false);
  const [cut, setCut] = useState(false);
  const [note, setNote] = useState("Theresa’s given me the good scissors and folded her arms. Which one would you ask?");
  const pick = (list, done) => (c) => {
    play(c.ok ? "leaf" : "tap");
    setNote(c.why);
    if (c.ok) done(true);
  };
  const first = pick(STEMS, setStem);
  const second = pick(CUTS, () => {
    setCut(true);
    onSolve();
  });
  const stalk = (g, x, h, i) => {
    g.fillStyle = "#4f7a4a";
    g.fillRect(x, 88 - h, 2, h);
    for (let y = 88 - h + 4, k = 0; y < 84; y += i === 1 ? 17 : 11, k++) {
      g.fillStyle = "#8fae6a";
      g.fillRect(x - 1, y, 4, 3);
      g.fillStyle = k ? "#5f8f5a" : "#8ac07a";
      g.fillRect(x - 9, y - 3, 8, 4);
      g.fillRect(x + 3, y - 3, 8, 4);
    }
    if (!i) {
      g.fillStyle = "#c9a8e0";
      g.fillRect(x - 2, 88 - h - 8, 6, 9);
    }
  };
  return (
    <div>
      <p className="panel-place">The mint by the wall</p>
      <h2 tabIndex={-1}>{cut ? "One cutting. No speech." : stem ? "And where?" : "Ask before you cut."}</h2>
      <Screen
        w={180}
        h={100}
        label={stem ? "One mint stem, close up, with a knot where the leaves come out" : "Three stems of mint"}
        draw={(g) => {
          g.fillStyle = "#1c2420";
          g.fillRect(0, 0, 180, 100);
          g.fillStyle = "#3a2a24";
          g.fillRect(0, 87, 180, 13);
          if (!stem) return [[34, 58], [90, 74], [146, 36]].forEach(([x, h], i) => stalk(g, x, h, i));
          const up = cut ? 10 : 0;
          g.fillStyle = "#4f7a4a";
          g.fillRect(86, 0, 9, 58 - up);
          g.fillRect(86, 58, 9, 30);
          g.fillStyle = "#8fae6a";
          g.fillRect(83, 38 - up, 15, 9);
          g.fillStyle = "#8ac07a";
          g.fillRect(44, 24 - up, 40, 15);
          g.fillRect(97, 24 - up, 40, 15);
          g.fillStyle = "#5f8f5a";
          g.fillRect(48, 31 - up, 36, 2);
          g.fillRect(97, 31 - up, 36, 2);
          if (!cut) for (const y of [27, 53, 84]) {
            g.fillStyle = "#ffcf7a";
            for (let x = 70; x < 112; x += 6) g.fillRect(x, y, 3, 1);
          }
        }}
      />
      <p className="panel-task" aria-live="polite">{note}</p>
      {cut ? (
        <Done onClose={onClose}>Wrap it in something wet</Done>
      ) : (
        <div className="choices">
          {(stem ? CUTS : STEMS).map((c) => (
            <button type="button" className="choice" key={c.name} onClick={() => (stem ? second : first)(c)}>{c.name}</button>
          ))}
        </div>
      )}
    </div>
  );
}
