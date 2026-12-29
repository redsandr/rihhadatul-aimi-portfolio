// Things to do with your hands in the longer missions: a torn map, a crooked
// signpost, a busy grill, an old drum machine and a telescope.
import { useEffect, useRef, useState } from "react";
import { BEAT, beat, loadBeat, saveBeat } from "./music.js";
import { play } from "./sfx.js";
import { PLACES, worldMap } from "./town/wilds.js";

const calm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// --------------------------------------------------------------- the torn map
const TILES = [0, 1, 2, 3, 4, 5];
export function MapFix({ solved, onSolve, onClose }) {
  const [turns, setTurns] = useState(solved ? [0, 0, 0, 0, 0, 0] : [1, 3, 2, 2, 1, 3]);
  const whole = turns.every((t) => t % 4 === 0);
  const turn = (i) => {
    if (whole) return;
    const next = turns.map((t, k) => (k === i ? t + 1 : t));
    setTurns(next);
    const done = next.every((t) => t % 4 === 0);
    play(done ? "map" : "page");
    if (done) onSolve();
  };
  return (
    <div>
      <p className="panel-place">Three pieces, folded twice</p>
      <h2 tabIndex={-1}>
        {whole ? "That’s everywhere." : "Put the world back together."}
      </h2>
      <p className="panel-task" aria-live="polite">
        {whole
          ? "Town in the west, forest in the north, mill in the east, hill in the south, and a crossroad holding them all together. The map panel knows these places now."
          : `Press a square to turn it. ${turns.filter((t) => t % 4 === 0).length} of 6 are the right way up.`}
      </p>
      <div className={whole ? "torn is-whole" : "torn"}>
        {TILES.map((i) => (
          <button
            type="button"
            key={i}
            aria-label={`Square ${i + 1}, ${turns[i] % 4 ? "turned" : "straight"}`}
            onClick={() => turn(i)}
            style={{
              backgroundImage: `url(${worldMap()})`,
              backgroundPosition: `${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%`,
              rotate: `${turns[i] * 90}deg`,
            }}
          />
        ))}
      </div>
      {whole && (
        <div className="panel-foot">
          <button type="button" className="btn" onClick={onClose}>
            Fold it into my pocket
          </button>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------------------- the signpost
const WAYS = ["forest", "street", "mill", "hill"];
const ARMS = [
  ["north", "forest", "Moss on this side of every stone. It’s darker that way."],
  ["west", "street", "I can smell charcoal and hear somebody shouting a number."],
  ["east", "mill", "Running water, and bread. Definitely bread."],
  ["south", "hill", "The road tilts up. Cold wind, no walls."],
];
export const WORLD = [
  ["street", "The street, my place, the warung, the archive and the satay."],
  ["forest", "A camp, an old oak, a pond, and a shrine with five lanterns."],
  ["mill", "I can see the wheel from here. The road doesn’t get any nearer to it."],
  ["hill", "A bench, a telescope and the whole town at once."],
];
export function Signpost({ solved, onSolve, onVisit }) {
  const [arms, setArms] = useState(
    solved ? ARMS.map((a) => a[1]) : ["street", "hill", "forest", "mill"],
  );
  const right = arms.every((a, i) => a === ARMS[i][1]);
  const turn = (i) => {
    if (right) return;
    const next = arms.map((a, k) =>
      k === i ? WAYS[(WAYS.indexOf(a) + 1) % 4] : a,
    );
    setArms(next);
    const done = next.every((a, k) => a === ARMS[k][1]);
    play(done ? "stamp" : "creak");
    if (done) onSolve();
  };
  if (right)
    return (
      <div>
        <p className="panel-place">The crossroad</p>
        <h2 tabIndex={-1}>Four roads, and now they’re honest.</h2>
        <ul className="ways">
          {WORLD.map(([to, text]) => (
            <li key={to}>
              <h3>
                {PLACES[to].name}
                <em>{PLACES[to].way}</em>
              </h3>
              <p>{text}</p>
              <button type="button" className="btn-plain" onClick={() => onVisit(to)}>
                Take this road
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <div>
      <p className="panel-place">The crossroad</p>
      <h2 tabIndex={-1}>Somebody turned every arm.</h2>
      <p className="panel-task" aria-live="polite">
        Press an arm to change where it points. From the bench it was lamps,
        trees and one small window. {arms.filter((a, i) => a === ARMS[i][1]).length} of 4 are
        right.
      </p>
      <img className="sheet" src={worldMap()} alt="My map: the forest is north of the crossroad, the mill east, the hill south and the town west" />
      <ul className="arms">
        {ARMS.map(([way, , clue], i) => (
          <li key={way}>
            <button type="button" className="choice" onClick={() => turn(i)}>
              <small>{way}</small>
              {PLACES[arms[i]].name}
            </button>
            <p>{clue}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ------------------------------------------------------------------ the grill
const ORDERS = [
  ["Ten for the lady", 0.62, 0.2],
  ["Five, no sauce, no questions", 0.7, 0.17],
  ["Twenty for the bike", 0.56, 0.16],
  ["Three, and one for the cat", 0.74, 0.14],
  ["Ten more for the SAME lady", 0.66, 0.13],
];
export function Grill({ onSolve, onClose }) {
  const [order, setOrder] = useState(0);
  const [note, setNote] = useState(
    "Pale, gold, regret. Pull it off while it’s on gold.",
  );
  const [bad, setBad] = useState(false);
  const [tries, setTries] = useState(0);
  const at = useRef(0);
  const meat = useRef(null);
  const needle = useRef(null);
  const slow = useRef(calm() ? 0.55 : 1);
  const done = order === ORDERS.length;
  const [name, mid, width] = ORDERS[Math.min(order, ORDERS.length - 1)];
  const wide = width + Math.min(0.12, tries * 0.02);
  useEffect(() => {
    if (done) return;
    let frame;
    let last = performance.now();
    const loop = (now) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      at.current += dt * (0.34 + order * 0.045) * slow.current;
      if (at.current > 1.02) {
        at.current = 0;
        play("bad");
        setBad(true);
        setTries((t) => t + 1);
        setNote("Regret. That one’s for the seagulls. New skewers on.");
      }
      if (needle.current)
        needle.current.style.left = `${Math.min(1, at.current) * 100}%`;
      if (meat.current)
        meat.current.style.setProperty("--done", Math.min(1, at.current));
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [order]);
  const pull = () => {
    if (done) return;
    const hit = Math.abs(at.current - mid) <= wide / 2;
    const early = at.current < mid;
    at.current = 0;
    setBad(!hit);
    if (!hit) {
      play("bad");
      setTries(tries + 1);
      return setNote(
        early
          ? "Still pale. The cook made a small noise, like a kettle."
          : "A bit past gold. He’s eating that one himself so nobody sees.",
      );
    }
    play(order === ORDERS.length - 1 ? "light" : "sizzle");
    setOrder(order + 1);
    setNote(
      [
        "Gold. Somebody in the queue said “ooh”.",
        "Gold again. I think I’m sweating sauce.",
        "Twenty on the bike. He’s driving with one hand. I don’t want to know.",
        "The cat got served first. The cat always gets served first.",
        "Five orders, no complaints, half an eyebrow.",
      ][order],
    );
    if (order === ORDERS.length - 1) onSolve();
  };
  return (
    <div>
      <p className="panel-place">Behind the satay stall</p>
      <h2 tabIndex={-1}>
        {done ? "The queue is gone." : `Order ${order + 1} of 5: ${name}`}
      </h2>
      <p className={bad ? "panel-task is-bad" : "panel-task"} aria-live="polite">
        {note}
      </p>
      <div className="skewers" ref={meat} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i}>
            <b />
            <b />
            <b />
          </i>
        ))}
      </div>
      <div className={done ? "gauge is-grill is-done" : "gauge is-grill"}>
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
            Give the tongs back
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-big btn-wide"
            onPointerDown={pull}
            onClick={(e) => e.detail === 0 && pull()}
          >
            Pull them off
          </button>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------------- the drum machine
export function Beat({ solved, onSolve, onClose }) {
  const [grid, setGrid] = useState(loadBeat);
  const [step, setStep] = useState(-1);
  useEffect(() => {
    const stop = beat(grid, setStep);
    return stop;
  }, [grid]);
  const on = grid.flat().filter(Boolean).length;
  const press = (r, c) => {
    const next = grid.map((row, i) =>
      i === r ? row.map((v, k) => (k === c ? +!v : v)) : row,
    );
    setGrid(next);
    saveBeat(next);
  };
  return (
    <div>
      <p className="panel-place">Under the warung counter</p>
      <h2 tabIndex={-1}>An old drum machine, and somebody’s receipts.</h2>
      <p className="panel-task">
        Press squares to build a loop. Whatever I leave here is what the warung
        plays from now on.
      </p>
      <div className="beat" role="group" aria-label="Loop, 8 steps">
        {BEAT.map((name, r) => (
          <div key={name}>
            <span>{name}</span>
            {grid[r].map((v, c) => (
              <button
                type="button"
                key={c}
                aria-label={`${name}, step ${c + 1}`}
                aria-pressed={Boolean(v)}
                className={c === step ? "is-now" : ""}
                onClick={() => press(r, c)}
              />
            ))}
          </div>
        ))}
      </div>
      <p className="fine" aria-live="polite">
        {on < 6
          ? `${on} squares. It needs at least six before anybody’s foot moves.`
          : "The student’s foot just moved."}
      </p>
      <div className="panel-foot">
        <button
          type="button"
          className="btn"
          disabled={on < 6}
          onClick={() => {
            play("light");
            onSolve();
            onClose();
          }}
        >
          {solved ? "Leave this one playing" : "Leave it playing"}
        </button>
        <button
          type="button"
          className="btn-plain"
          onClick={() => {
            const empty = grid.map((r) => r.map(() => 0));
            setGrid(empty);
            saveBeat(empty);
          }}
        >
          Clear it
        </button>
      </div>
    </div>
  );
}

// -------------------------------------------------------------- the telescope
// The farmers' sky. Stars are in drawing order; the first is the brightest.
const SKY = [
  {
    name: "Waluku, the plough",
    known: "Orion, on most star maps",
    points: [
      [300, 218],
      [250, 176],
      [214, 150],
      [178, 126],
      [120, 170],
      [92, 96],
    ],
    text: "When it stood high at dusk, it was time to plough.",
  },
  {
    name: "Gubug Penceng, the crooked hut",
    known: "the Southern Cross",
    points: [
      [206, 232],
      [150, 160],
      [204, 74],
      [262, 142],
    ],
    text: "A hut that leans, and always points south. Sailors trusted it more than the captain.",
  },
  {
    name: "Wuluh, the seven",
    known: "the Pleiades",
    points: [
      [204, 160],
      [168, 138],
      [146, 172],
      [178, 198],
      [224, 204],
      [252, 176],
      [246, 132],
    ],
    text: "Seven that stand close together, so nobody gets cold.",
  },
];
const DUST = Array.from({ length: 60 }, (_, i) => [
  (i * 137.5) % 400,
  (i * 91.7) % 300,
  1 + ((i * 7) % 3) * 0.5,
]);
export function Stars({ solved, started, onSolve, onClose }) {
  const [n, setN] = useState(() => {
    const k = [1, 2, 3].findIndex((i) => !solved(i));
    return k < 0 ? 3 : k;
  });
  const [at, setAt] = useState(0);
  const [bad, setBad] = useState(false);
  const all = n === 3;
  const sky = SKY[Math.min(n, 2)];
  const whole = at === sky.points.length;
  const touch = (i) => {
    if (whole || all) return;
    if (i !== at) {
      if (i < at) return;
      play("bad");
      setBad(true);
      return setAt(0);
    }
    setBad(false);
    setAt(at + 1);
    play("star", i);
    if (i === sky.points.length - 1) onSolve(n + 1);
  };
  if (!started)
    return (
      <div>
        <p className="panel-place">The telescope</p>
        <h2 tabIndex={-1}>A lot of very small lights.</h2>
        <p className="panel-task">
          I can see them, I just can’t read them. The woman next to it looks
          like she can.
        </p>
      </div>
    );
  return (
    <div>
      <p className="panel-place">The telescope</p>
      <h2 tabIndex={-1}>
        {all ? "All three are back." : whole ? sky.name : `Picture ${n + 1} of 3`}
      </h2>
      <p className={bad ? "panel-task is-bad" : "panel-task"} aria-live="polite">
        {all
          ? "The plough, the crooked hut and the seven. Drawn once more, by an accountant."
          : whole
            ? `${sky.text} It’s ${sky.known}.`
            : bad
              ? "The pencil lifted. Start again at the brightest star."
              : "Begin at the brightest star, then follow the numbers without lifting the pencil."}
      </p>
      <svg className="sky" viewBox="0 0 400 300" role="group" aria-label="Stars">
        <rect width="400" height="300" fill="#141b33" />
        {DUST.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#5f74a8" />
        ))}
        <polyline
          points={sky.points
            .slice(0, all ? undefined : at)
            .map((p) => p.join())
            .join(" ")}
          fill="none"
          stroke="#ffcf6b"
          strokeWidth="4"
        />
        {sky.points.map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={i ? 6 : 10}
              fill={i < at || all ? "#ffcf6b" : "#f2f5ff"}
            />
            {!whole && !all && (
              <text x={x + 13} y={y - 9} fill="#c9d3f2" fontSize="19">
                {i + 1}
              </text>
            )}
            {!whole && !all && (
              <circle
                cx={x}
                cy={y}
                r="19"
                fill="transparent"
                role="button"
                tabIndex={0}
                aria-label={`Star ${i + 1}`}
                onClick={() => touch(i)}
                onKeyDown={(e) =>
                  /^(Enter| )$/.test(e.key) && (e.preventDefault(), touch(i))
                }
              />
            )}
          </g>
        ))}
      </svg>
      {(whole || all) && (
        <div className="panel-foot">
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (n >= 2) return onClose();
              setN(n + 1);
              setAt(0);
            }}
          >
            {n >= 2 ? "Step back from the telescope" : "Next picture"}
          </button>
        </div>
      )}
    </div>
  );
}
