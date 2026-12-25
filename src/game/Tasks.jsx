// The small games inside the missions. Each one can be retried as often as
// needed, and none of them flashes or jumps at the player.
import { useEffect, useRef, useState } from "react";
import { CAMS, hourOf, newShift, tick } from "./night.js";
import { play } from "./sfx.js";
import { VIEW, watch } from "./town/office.js";

const calm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Runs `step(seconds)` every frame until the component goes away.
export function useFrames(step, on) {
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    if (!on) return;
    let last = performance.now();
    let id = requestAnimationFrame(function loop(now) {
      latest.current(Math.max(0, Math.min(0.1, (now - last) / 1000)));
      last = now;
      id = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(id);
  }, [on]);
}
export function useKeys(map) {
  const latest = useRef(map);
  latest.current = map;
  useEffect(() => {
    const key = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const run = latest.current[e.code];
      if (!run) return;
      e.preventDefault();
      run();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
}

// ----------------------------------------------------------- the night shift
const endings = {
  komala:
    "The koala is in your chair. It’s asleep already. Nobody has ever moved a sleeping koala.",
  brokoli:
    "The broccoli took the chair. It’s looking at your coffee as if it’s in charge now.",
  tall: "He walked in, took the keys from the hook, and nodded. The shift is his. You’re dismissed.",
};
export function NightShift({ onWin, onClose }) {
  const view = useRef(null);
  const art = useRef(null);
  const game = useRef(null);
  const [hud, setHud] = useState(null);
  const [going, setGoing] = useState(false);
  const [round, setRound] = useState(0);
  const box = useRef(null);
  if (!art.current) art.current = watch();
  const start = () => {
    game.current = newShift();
    setRound(round + 1);
    setGoing(true);
    setHud({ ...game.current });
  };
  const toggle = (door) => {
    const s = game.current;
    if (!s || s.over || !s.power) return;
    s[door] = !s[door];
    play("land");
    setHud({ ...s });
  };
  const look = (cam) => {
    const s = game.current;
    if (!s || s.over || !s.power) return;
    s.cam = s.cam === cam ? -1 : cam;
    play("tap");
    setHud({ ...s });
  };
  const shown = () => (game.current?.cam >= 0 ? game.current.cam : 0);
  useKeys({
    KeyA: () => toggle("left"),
    ArrowLeft: () => toggle("left"),
    KeyD: () => toggle("right"),
    ArrowRight: () => toggle("right"),
    KeyS: () => look(shown()),
    Digit1: () => look(0),
    Digit2: () => look(1),
    Digit3: () => look(2),
    Digit4: () => look(3),
  });
  const draw = () => {
    const g = view.current?.getContext("2d");
    if (g)
      art.current(g, game.current || newShift(), CAMS, performance.now() / 1000, calm());
  };
  const since = useRef(0);
  useFrames((dt) => {
    const s = game.current;
    if (!s) return;
    const was = s.power > 0;
    tick(s, dt);
    if (s.heard) play(s.heard);
    if (was && !s.power) play("static");
    draw();
    since.current += dt;
    if (since.current > 0.12 || s.over) {
      since.current = 0;
      setHud({ ...s });
    }
    if (s.over) {
      setGoing(false);
      play(s.over === "won" ? "light" : "low");
      if (s.over === "won") onWin();
    }
  }, going);
  useEffect(draw, [round, hud]);
  useEffect(() => {
    if (!going)
      box.current?.querySelector(".btn")?.focus({ preventScroll: true });
  }, [going]);
  const over = hud?.over;
  const visitors = hud && {
    left: hud.tall.at === 3 || hud.komala.at === 3,
    right: hud.brokoli.at === 3,
  };
  return (
    <div className="stage" ref={box}>
      <div className="stage-head">
        <h2 tabIndex={-1}>{going ? hourOf(hud) : "Midnight to six"}</h2>
        {going && (
          <p className={hud.power < 20 ? "battery is-low" : "battery"}>
            Battery {Math.ceil(hud.power)}%
            <i style={{ "--fill": hud.power / 100 }} />
          </p>
        )}
        <button type="button" className="chip" onClick={onClose}>
          Leave the desk
        </button>
      </div>
      <div className="stage-view">
        <canvas ref={view} width={VIEW[0]} height={VIEW[1]} aria-hidden="true" />
        {!going && (
          <div className="stage-card">
            {!hud ? (
              <>
                <p>
                  Komala comes from the left, Brokoli from the right. When one
                  of them stands in a doorway, shut that door until it leaves.
                  The tall one also takes the left door, but he only walks when
                  nobody looks at the big hall.
                </p>
                <p>
                  Doors and cameras use battery. About a minute and a half, no
                  jumpscares.
                </p>
                <button type="button" className="btn" onClick={start}>
                  Start the shift
                </button>
              </>
            ) : over === "won" ? (
              <>
                <p>
                  Six in the morning. Everything’s back on its shelf, and one of
                  them waved.
                </p>
                <button type="button" className="btn" onClick={onClose}>
                  Clock out
                </button>
              </>
            ) : (
              <>
                <p>
                  {endings[over]} You made it to {hourOf(hud)}.
                </p>
                <button type="button" className="btn" onClick={start}>
                  Try the shift again
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <div className="stage-controls" inert={!going}>
        <button
          type="button"
          className={`door ${visitors?.left ? "is-called" : ""}`}
          aria-pressed={Boolean(hud?.left)}
          onClick={() => toggle("left")}
        >
          <kbd>A</kbd> {hud?.left ? "Open left" : "Shut left"}
          {visitors?.left && hud.cam >= 0 && <small>knocking</small>}
        </button>
        <div className="cams">
          {CAMS.map(([name], i) => (
            <button
              type="button"
              key={name}
              aria-pressed={hud?.cam === i}
              onClick={() => look(i)}
            >
              <kbd>{i + 1}</kbd> {name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`door ${visitors?.right ? "is-called" : ""}`}
          aria-pressed={Boolean(hud?.right)}
          onClick={() => toggle("right")}
        >
          <kbd>D</kbd> {hud?.right ? "Open right" : "Shut right"}
          {visitors?.right && hud.cam >= 0 && <small>knocking</small>}
        </button>
      </div>
      <p className="sr-only" aria-live="assertive">
        {going && visitors?.left ? "Someone at the left door. " : ""}
        {going && visitors?.right ? "Someone at the right door." : ""}
      </p>
    </div>
  );
}

// ------------------------------------------------------------- the parcel box
// Turning a ring drags the one outside it along, so work from the inside out.
const RINGS = [
  ["Inner ring", 34],
  ["Middle ring", 62],
  ["Outer ring", 90],
];
const line = (r) => `M ${r - 12} 0 L ${r + 12} 0`;
export function PuzzleBox({ solved, onSolve, onEnter }) {
  const [turns, setTurns] = useState(solved ? [0, 0, 0] : [3, 6, 1]);
  const [moves, setMoves] = useState(0);
  const open = turns.every((t) => t % 8 === 0);
  const turn = (i) => {
    if (open) return;
    const next = turns.map((t, k) => (k === i || k === i + 1 ? t + 1 : t));
    setTurns(next);
    setMoves(moves + 1);
    const done = next.every((t) => t % 8 === 0);
    play(done ? "low" : "knock");
    if (done) onSolve();
  };
  return (
    <div>
      <p className="panel-place">A parcel, no name, no address</p>
      <h2 tabIndex={-1}>
        {open ? "It opened into a field." : "Three brass rings."}
      </h2>
      <p className="panel-task">
        {open
          ? "Cold air is coming out. Grass, tombstones, and a very red sky. There’s a sword leaning just inside, as if it was left for somebody."
          : "Every ring has a gold line. Bring all three to the arrow at the top. Each ring drags the next one with it."}
      </p>
      <div className={`box-face ${open ? "is-open" : ""}`}>
        <svg viewBox="-112 -118 224 230" role="img" aria-label="Puzzle box">
          <rect
            x="-108"
            y="-104"
            width="216"
            height="212"
            rx="6"
            fill="#4a3123"
          />
          <rect x="-102" y="-98" width="204" height="200" fill="#6a4636" />
          {RINGS.map(([, r], i) => (
            <g
              key={r}
              className="ring"
              style={{ "--turn": `${turns[i] * 45 - 90}deg` }}
            >
              <circle r={r} fill="none" stroke="#80613b" strokeWidth="25" />
              <circle
                r={r}
                fill="none"
                stroke="#a98346"
                strokeWidth="21"
                strokeDasharray={`${(r * Math.PI) / 8} ${(r * Math.PI) / 8}`}
              />
              <path d={line(r)} stroke="#2b2029" strokeWidth="11" />
              <path d={line(r)} stroke="#ffcf6b" strokeWidth="6" />
            </g>
          ))}
          <circle r="19" fill={open ? "#a8352a" : "#2b2029"} />
          <path d="M -8 -116 L 8 -116 L 0 -103 Z" fill="#ffcf6b" />
        </svg>
      </div>
      {open ? (
        <div className="panel-foot">
          <button type="button" className="btn" onClick={onEnter}>
            Go through
          </button>
          <p className="fine">
            A dark field and a sword fight. You can step back out at any moment,
            and losing only puts you back at the gate.
          </p>
        </div>
      ) : (
        <>
          <div className="ring-buttons">
            {RINGS.map(([name], i) => (
              <button
                type="button"
                className="choice"
                key={name}
                onClick={() => turn(i)}
              >
                Turn the {name.toLowerCase()}
              </button>
            ))}
          </div>
          <p className="fine" aria-live="polite">
            {moves > 14
              ? "Set the inner ring first. After that, never touch it again. Then the middle one."
              : `${turns.filter((t) => t % 8 === 0).length} of 3 lines point at the arrow.`}
          </p>
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------ Sebastian’s traps
const WIRES = [
  [0.52, 0.2],
  [0.24, 0.15],
  [0.7, 0.11],
];
const TRAP_AT = [
  "Under the window at home",
  "Behind the cabinets in the archive",
  "Under a table in the warung",
];
export function Trap({ index, onSolve, onClose }) {
  const [wire, setWire] = useState(0);
  const [note, setNote] = useState(
    "Three wires. Stop the needle on green for each one.",
  );
  const [bad, setBad] = useState(false);
  const at = useRef(0);
  const clock = useRef(0);
  const needle = useRef(null);
  const slow = useRef(calm() ? 0.45 : 1);
  const [tries, setTries] = useState(0);
  const done = wire === 3;
  const [mid, width] = WIRES[Math.min(wire, 2)];
  const wide = width + Math.min(0.12, tries * 0.025);
  useFrames((dt) => {
    clock.current += dt * (0.75 + wire * 0.22) * slow.current;
    // Back and forth, evenly.
    at.current = Math.abs(((clock.current + 1) % 2) - 1);
    if (needle.current) needle.current.style.left = `${at.current * 100}%`;
  }, !done);
  const stop = () => {
    if (done) return;
    const hit = Math.abs(at.current - mid) <= wide / 2;
    setBad(!hit);
    if (!hit) {
      play("bad");
      setTries(tries + 1);
      return setNote(
        "It ticked at me. Breathe out, then press. The green got a little wider, or I got calmer.",
      );
    }
    setWire(wire + 1);
    if (wire === 2) {
      play("light");
      setNote(
        "Dead. Three wires, no holes in the wall. I should tell Sebastian.",
      );
      onSolve();
    } else {
      play("good");
      setNote(
        wire
          ? "Two. One more, and it’s the narrow one."
          : "One. It’s moving a bit faster now. Of course it is.",
      );
    }
  };
  return (
    <div>
      <p className="panel-place">{TRAP_AT[index]}</p>
      <h2 tabIndex={-1}>{done ? "Disarmed." : `Wire ${wire + 1} of 3`}</h2>
      <p
        className={bad ? "panel-task is-bad" : "panel-task"}
        aria-live="polite"
      >
        {note}
      </p>
      <div className={done ? "gauge is-done" : "gauge"}>
        <b
          style={{
            left: `${(mid - wide / 2) * 100}%`,
            width: `${wide * 100}%`,
          }}
        />
        <i ref={needle} />
      </div>
      <div className="panel-foot">
        {done ? (
          <button type="button" className="btn" onClick={onClose}>
            Put it in my pocket
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-big btn-wide"
            onPointerDown={stop}
            onClick={(e) => e.detail === 0 && stop()}
          >
            Stop the needle
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------- dancing with Theresa
const STEP = {
  left: ["ArrowLeft", "KeyA", "Left", -1, 0],
  up: ["ArrowUp", "KeyW", "Forward", 0, -1],
  down: ["ArrowDown", "KeyS", "Back", 0, 1],
  right: ["ArrowRight", "KeyD", "Right", 1, 0],
};
const DANCE = [
  "left",
  "right",
  "left",
  "right",
  "up",
  "down",
  "left",
  "left",
  "right",
  "right",
  "up",
  "down",
];
const SHE_SAYS = [
  "Left. With the other left.",
  "There. You’ve got it.",
  "Don’t look at your feet, they know where they are.",
  "My brother danced like a dropped plank. You’re already better.",
  "Now towards me. I don’t bite.",
  "And back. That’s the whole trick, you know. You come back.",
  "Again. You’re counting out loud, Sebas.",
  "It’s all right. Count. I like it.",
  "Now the turn. Nobody’s watching but the owl.",
  "I’d forgotten how the lanterns blur.",
  "Last one. Slowly.",
  "...",
];
const LATE = [
  "That was my toe. It’s fine. I’ve another.",
  "Wait for the wheel. It keeps the beat for us.",
  "You’re thinking. Stop it.",
];
export function Dance({ town, onSolve, onClose }) {
  const [step, setStep] = useState(0);
  const [says, setSays] = useState(
    "Give me your hand. The millwheel will count for us.",
  );
  const [toes, setToes] = useState(0);
  const [begun, setBegun] = useState(false);
  const view = useRef(null);
  const bar = useRef(null);
  const left = useRef(1);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, t: 0 });
  const done = step === DANCE.length;
  const free = calm();
  const next = DANCE[step];
  const wait = () => (left.current = 1);
  const miss = () => {
    play("bad");
    setSays(LATE[toes % LATE.length]);
    setToes(toes + 1);
    wait();
  };
  const go = (dir) => {
    if (done || !begun) return;
    if (dir !== next) return miss();
    const [, , , dx, dy] = STEP[dir];
    const p = pos.current;
    p.tx = Math.max(-26, Math.min(26, p.tx + dx * 13));
    p.ty = Math.max(-8, Math.min(8, p.ty + dy * 7));
    play(
      "note",
      [392, 440, 494, 587, 659, 587, 494, 440, 494, 587, 659, 784][step],
    );
    setSays(SHE_SAYS[step]);
    setStep(step + 1);
    wait();
    if (step + 1 === DANCE.length) {
      setTimeout(() => play("light"), 500);
      setSays(
        "There. That’s the dance I was owed. Thank you, Sebas. ... Your pocket’s mended, by the way. I did it while you were counting.",
      );
      onSolve();
    }
  };
  useKeys(
    Object.fromEntries(
      Object.entries(STEP).flatMap(([dir, [a, b]]) => [
        [a, () => go(dir)],
        [b, () => go(dir)],
      ]),
    ),
  );
  useFrames((dt) => {
    const p = pos.current;
    p.t += dt;
    p.x += (p.tx - p.x) * Math.min(1, dt * 7);
    p.y += (p.ty - p.y) * Math.min(1, dt * 7);
    if (begun && !done && !free) {
      left.current -= dt / 2.4;
      if (left.current <= 0) miss();
      if (bar.current)
        bar.current.style.setProperty("--fill", Math.max(0, left.current));
    }
    const g = view.current?.getContext("2d");
    if (!g) return;
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#232a44";
    g.fillRect(0, 0, 240, 120);
    g.fillStyle = "#3c4a31";
    g.fillRect(0, 62, 240, 58);
    g.fillStyle = "#8a7355";
    for (let y = -16; y <= 16; y++) {
      const w = Math.round(78 * Math.sqrt(1 - (y / 16.5) ** 2));
      g.fillRect(120 - w, 94 + y, w * 2, 1);
    }
    for (const [x, y] of [
      [36, 24],
      [120, 14],
      [204, 24],
    ]) {
      g.drawImage(town.glowOf(26, "255,190,110"), x - 26, y - 22);
      g.fillStyle = "#2b2230";
      g.fillRect(x - 4, y - 2, 8, 11);
      g.fillStyle = "#ffcf6b";
      g.fillRect(x - 2, y, 4, 7);
    }
    const f =
      Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 1.5
        ? 1 + (Math.floor(p.t * 8) % 2)
        : 0;
    const sway = done && !free ? Math.round(Math.sin(p.t * 1.6) * 3) : 0;
    const cx = Math.round(120 + p.x) + sway;
    const cy = Math.round(100 + p.y);
    const her = town.guest("theresa").left;
    const him = town.me.sheet.right;
    g.fillStyle = "#6e5a44";
    g.fillRect(cx - 24, cy - 2, 48, 4);
    const he = him[f % him.length];
    g.drawImage(he, cx - 11 - he.width / 2, cy + 1 - he.height);
    g.drawImage(her[f % her.length], cx - 5, cy - 57);
  }, true);
  return (
    <div>
      <p className="panel-place">The mill yard, three lanterns</p>
      <h2 tabIndex={-1}>
        {done ? "The dance she was owed." : "Follow her feet."}
      </h2>
      <div className="dance-view">
        <canvas ref={view} width={240} height={120} aria-hidden="true" />
      </div>
      <blockquote className="she-says" aria-live="polite">
        <strong>Theresa</strong>
        {says}
      </blockquote>
      {!begun ? (
        <button type="button" className="btn" onClick={() => setBegun(true)}>
          Take her hand
        </button>
      ) : done ? (
        <div className="panel-foot">
          <p className="fine">
            Twelve steps,{" "}
            {toes === 0
              ? "and not one toe"
              : toes === 1
                ? "one toe"
                : `${toes} toes`}
            .
          </p>
          <button type="button" className="btn" onClick={onClose}>
            Stay a moment longer
          </button>
        </div>
      ) : (
        <>
          <p className="next-step">
            Step {step + 1} of {DANCE.length}: <b>{STEP[next][2]}</b>
          </p>
          {!free && (
            <div className="time-left" ref={bar} aria-hidden="true">
              <i />
            </div>
          )}
          <div className="pad">
            {Object.entries(STEP).map(([dir, [, , name]]) => (
              <button
                type="button"
                key={dir}
                className={`choice pad-${dir} ${dir === next ? "is-next" : ""}`}
                onPointerDown={() => go(dir)}
                onClick={(e) => e.detail === 0 && go(dir)}
              >
                {name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------ the visitors’ book
const NIGHTS = Array.from({ length: 11 }, (_, i) => ({
  night: i + 1,
  note: { 4: "Heavy rain", 7: "Power cut, 20:00 to 23:00" }[i + 1] || "Clear",
}));
const CLUES = [
  ["minute", "He came in and left in the same minute"],
  ["rain", "It rained hard on night 4"],
  ["power", "The power was out on night 7"],
  ["none", "Nothing in the book says otherwise"],
];
const WITNESSES = [
  [
    "cook",
    "The satay cook",
    "Big man, smells of smoke. Sat with us for an hour each night, talked about chicken, then went up to sign.",
    "minute",
    "An hour inside? The book says 21:10 in, 21:10 out. Every time.",
  ],
  [
    "nurse",
    "The nurse",
    "Tired, walks slowly, carries things for other people. On the fourth night he came past me completely dry.",
    "rain",
    "Dry, on the wettest night of the month. She didn’t see him. She saw somebody she’d like to be.",
  ],
  [
    "guard",
    "The night guard",
    "Checks every door twice. On the seventh I saw his face clearly, right under the lamp.",
    "power",
    "There was no lamp on night seven. There was no light on the whole street.",
  ],
  [
    "student",
    "The student",
    "I never saw anybody. I heard a pen, a drawer, and somebody sighing.",
    "none",
    "The only one who tells me less than they know. That’s what the truth usually sounds like.",
  ],
];
const SUSPECTS = [
  ["cook", "The satay cook"],
  ["guard", "The night guard"],
  ["archivist", "The archivist"],
  ["ghost", "A ghost"],
];
const WRONG = {
  cook: "He’d have left a thumbprint in peanut sauce on every page.",
  guard: "He signs everything with the time, twice, and then checks it.",
  ghost:
    "Tempting. But a ghost doesn’t need a drawer, and doesn’t sigh about paperwork.",
};
export function VisitorsBook({ solved, onSolve }) {
  const [at, setAt] = useState(solved ? 4 : 0);
  const [note, setNote] = useState("");
  const [bad, setBad] = useState(false);
  const [closed, setClosed] = useState(solved);
  const [struck, setStruck] = useState({});
  const pick = (clue) => {
    const [id, , , right, why] = WITNESSES[at];
    const ok = clue === right;
    setBad(!ok);
    play(ok ? "stamp" : "bad");
    if (!ok)
      return setNote(
        "That line doesn’t touch this statement. Read both again.",
      );
    setNote(why);
    setStruck({ ...struck, [id]: true });
    setAt(at + 1);
  };
  const name = (id) => {
    if (id !== "archivist") {
      play("bad");
      setBad(true);
      return setNote(WRONG[id]);
    }
    play("low");
    setClosed(true);
    onSolve();
  };
  if (closed)
    return (
      <div>
        <p className="panel-place">The visitors’ book, closed</p>
        <h2 tabIndex={-1}>Nobody came. Somebody signed.</h2>
        <p className="panel-task">
          The cook described a big man who smells of smoke. The nurse, someone
          tired who carries things for others. The guard, a man who checks every
          door twice. Each of them was asked about a stranger and described
          themselves.
        </p>
        <p>
          The ink is green. One desk in town has green ink, and one person can’t
          stand an empty line. For eleven nights nobody visited the archive, so
          the archivist signed for a visitor.
        </p>
        <p className="fine">Talk to the archivist about it. Kindly.</p>
      </div>
    );
  const now = WITNESSES[at];
  return (
    <div>
      <p className="panel-place">The visitors’ book</p>
      <h2 tabIndex={-1}>{now ? `Witness ${at + 1} of 4` : "So who signed?"}</h2>
      <p className="panel-task">
        {now
          ? "Eleven nights, one visitor. Which line in the book breaks this statement?"
          : "Three of them saw a man who can’t have been there. The student heard a pen and a drawer. Look at the ink."}
      </p>
      {now && (
        <div className="speech">
          <p>“{now[2]}”</p>
          <footer>{now[1]}</footer>
        </div>
      )}
      <div className="choices">
        {(now ? CLUES : SUSPECTS).map(([id, text]) => (
          <button
            type="button"
            className="choice choice-wide"
            key={id}
            onClick={() => (now ? pick(id) : name(id))}
          >
            {text}
          </button>
        ))}
      </div>
      <p
        className={bad ? "puzzle-note is-bad" : "puzzle-note"}
        aria-live="polite"
      >
        {note}
      </p>
      <div
        className="book-scroll"
        tabIndex={0}
        role="region"
        aria-label="Pages of the visitors’ book"
      >
        <table className="visitors">
          <thead>
            <tr>
              <th>Night</th>
              <th>In</th>
              <th>Out</th>
              <th>Name</th>
              <th>Weather and notes</th>
            </tr>
          </thead>
          <tbody>
            {NIGHTS.map((n) => (
              <tr key={n.night}>
                <td>{n.night}</td>
                <td>21:10</td>
                <td>21:10</td>
                <td className="green-ink">A visitor</td>
                <td>{n.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
