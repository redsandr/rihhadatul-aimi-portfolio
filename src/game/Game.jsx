import Bag from "./Bag.jsx";
import { AskAgain, SaveBox } from "./Save.jsx";
import { Daybook } from "./Daybook.jsx";
import { FRIEND, dayOf } from "./prologue.js";
import { PACKED, carried } from "./bag.js";
import { goodFor, learned } from "./kit.js";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import {
  artworks,
  claimById,
  claims,
  media,
  receipts,
  remarks,
  sebasLines,
  website,
  witchPasses,
} from "./content.js";
import { ContactBlock, Evidence, Resumes } from "./Evidence.jsx";
import { ProfilePanel } from "./Profile.jsx";
import { puzzles } from "./puzzles.jsx";
import { lastThing } from "./terakhir.js";
import { seats } from "./town/along.js";
import { blockInput } from "./guard.js";
import { LAB, putAway, thinking, useProgress } from "./progress.js";
import { alone, tonight } from "./malam.js";
import { hasMusic, moment, setMusic, tune } from "./music.js";
import { beds, engine, isMuted, mood, play, ready as stock, setMuted, space, unlock } from "./sfx.js";
import {
  Board,
  Console,
  Deck,
  MapPanel,
  Missions,
  Tapes,
} from "./Quests.jsx";
import {
  isDone,
  isOpen,
  questById,
  quests,
  secrets,
  starts,
  stepOf,
  tapes,
} from "./quests.js";
import { Stance } from "./Stance.jsx";
import { Dance, NightShift, PuzzleBox, Trap, VisitorsBook } from "./Tasks.jsx";
import { Cutting, Hum, Jar, Mix, Shells, Sketch, Straight, Wayside } from "./Games.jsx";
import { Dialogue, FolkTalk } from "./Talk.jsx";
import { Beat, Grill, MapFix, Signpost, Stars } from "./Trips.jsx";
import { friends, trusts, whose } from "./bonds.js";
import { beat, doors } from "./pace.js";
import { TABLES } from "./Friends.jsx";
import { Dominoes } from "./Dominoes.jsx";
import { Skewers } from "./Skewers.jsx";
import { dance } from "./town/dance.js";
import { preps } from "./town/dagangan.js";
import { plate, returned, wraps } from "./town/piring.js";
import Film from "./Film.jsx";
import { again, post } from "./town/friday.js";
import { FILMS } from "./films.js";
import { canPost, unfinished, whyHeld } from "./order.js";
import { Notebook } from "./Notebook.jsx";
import { callOf, folk, nameOf } from "./talk.js";
import { awaited, heard as knows, lineOf, noted, rush, spots, titleOf } from "./heard.js";
import { ART_SCENES, NOTE, artOf } from "./town/art.js";
import { fetchFace } from "./town/muka.js";
import { BUTTON, SIGNS } from "./town/reads.js";
import { Town } from "./town/Town.js";
import { kota } from "./town/kota.js";

const total = claims.length;
const receiptById = Object.fromEntries(receipts.map((r) => [r.id, r]));
// Rooms you can walk out of at any time, and where that puts you.
// Danced out in the town itself, so the panel only takes the bottom of it.
// The test room. It isn’t in the version that goes online.
const Uji = import.meta.env.DEV ? lazy(() => import("./uji/Uji.jsx")) : null;
const DANCES = ["dance", "with-nenek", "stance"];
const wayOut = {
  inside: ["gallery", "Wake up"],
  grave: ["home", "Step back out"],
  flat: ["street", "Leave the flat"],
  mill: ["home", "Leave the mill"],
  ward: ["home", "Switch the console off"],
  dungeon: ["home", "Switch the console off"],
  lane: ["street", "Go down the steps"],
  crossroad: ["street", "Back to town"],
  forest: ["crossroad", "Leave the forest"],
  hill: ["crossroad", "Walk down the hill"],
};
const titles = {
  receipts: "Receipts",
  photo: "File on Sebas",
  map: "Map",
  domino: "Dominoes",
  skewers: "Satay sticks",
  mail: "Mailbox",
  missions: "Missions",
  bag: "Bag",
  board: "Notice board",
  tapes: "Tapes",
  daybook: "The town daybook",
  people: "My notebook",
  console: "Console",
  box: "Puzzle box",
  name: "Visitors’ book",
  dance: "Dancing with Theresa",
  mapfix: "The torn map",
  signpost: "The signpost",
  grill: "The satay grill",
  beat: "The drum machine",
  stars: "The telescope",
  hum: "What the fisherman hummed",
  straight: "A straight face",
  shells: "Three cups",
  sketch: "A police sketch",
  mix: "Petrol and oil",
  jar: "What’s in the jar",
  cutting: "The mint",
  way: "On the road",
  note: `Four messages from ${FRIEND}`,
};
// These bring their own sound, or need the quiet.
const cues = {
  piano: "",
  dance: "",
  beat: "",
  night: "watch",
  box: "dread",
  name: "dread",
  grill: "race",
  stars: "hill",
  hum: "",
};
const verbs = {
  mail: "Open the mailbox",
  photo: "Look at my file",
  bike: "Ride the motorbike",
  "door:archive": "Go into the archive",
  "door:home": "Go inside",
  "door:gallery": "Go into the gallery",
  "door:warung": "Go into the warung",
  "door:flat": "Go up to the flats",
  "door:lane": "Take the steps up",
  "edge:warung": "Go in at the back",
  "edge:crossroad": "Take the road to the crossroad",
  "edge:street": "Walk back into town",
  "edge:forest": "Go north, into the forest",
  "edge:mill": "Go east, towards the wheel",
  "edge:hill": "Go up the hill",
  ledger: "Sit down at the ledger",
  fskill: "Use the fskill bench",
  rag: "Read the filing",
  cognifi: "Listen to the investors",
  gallery: "Open the 3D file",
  sate: "Help at the satay stall",
};
const verb = (id, flags) =>
  (id === "bike" && flags.has("wk-gas") && !flags.has("bk-fixed") && "Mix the oil in") ||
  verbs[id] ||
  (id.startsWith("art:") && `Look at ${artworks[id.slice(4)].name}`) ||
  (id === "npc:cat"
    ? "Talk to Lyusha"
    : `Talk to ${callOf(id.slice(4), flags)}`);

function StampMark({ children }) {
  return (
    <div className="stamp-mark" aria-hidden="true">
      <span>{children}</span>
    </div>
  );
}

function ClaimPanel({ claim, progress, onChecked, onVisit, town }) {
  const already = progress.done.includes(claim.id);
  const [view, setView] = useState(already ? "evidence" : "puzzle");
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    if (view === "evidence" && town && town.vars.lastEvidence !== claim.id) town.set("lastEvidence", claim.id);
  }, [claim.id, view, town]);
  const Puzzle = puzzles[claim.id];
  const top = useRef(null);
  const reveal = () => {
    if (!already) {
      onChecked(claim.id);
      setFresh(true);
    }
    setView("evidence");
    top.current?.closest(".panel-scroll")?.scrollTo({ top: 0 });
  };
  return (
    <div ref={top}>
      <p className="panel-place">{claim.place}</p>
      <h2 tabIndex={-1}>“{claim.claim}”</h2>
      {view === "puzzle" ? (
        <>
          <p className="panel-task">{claim.task}</p>
          <Puzzle
            key={round}
            onSolve={() => {
              setSolved(true);
              progress.add("solved", claim.id);
            }}
          />
          <div className="panel-foot">
            <button
              type="button"
              className={solved ? "btn" : "btn-plain"}
              onClick={reveal}
            >
              {solved
                ? "See the real evidence"
                : already
                  ? "Back to the evidence"
                  : "Skip to the evidence"}
            </button>
          </div>
        </>
      ) : (
        <>
          {fresh && <StampMark>Checked</StampMark>}
          {claim.id === "gallery" && (
            <div className="step-in">
              <p>
                They hang in the gallery behind my desk. Five of them you can
                walk into.
              </p>
              <button
                type="button"
                className="btn"
                onClick={() => onVisit("gallery")}
              >
                Go to the gallery
              </button>
            </div>
          )}
          <Evidence claim={claim} />
          <div className="panel-foot">
            <button
              type="button"
              className="btn-plain"
              onClick={() => {
                setSolved(false);
                setRound(round + 1);
                setView("puzzle");
              }}
            >
              {progress.solved.includes(claim.id)
                ? "Play the puzzle again"
                : "Try the puzzle"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ReceiptsPanel({ progress }) {
  const [all, setAll] = useState(false);
  const found = progress.receipts.length;
  return (
    <div>
      <p className="panel-place">Receipts</p>
      <h2 tabIndex={-1}>
        {found === receipts.length
          ? "The full job history."
          : `${found} of ${receipts.length} receipts found.`}
      </h2>
      <p className="panel-task">
        Each receipt I dropped is a job, a degree or something I wrote.
      </p>
      <ol className="history">
        {receipts.map((r) =>
          all || progress.receipts.includes(r.id) ? (
            <li key={r.id}>
              <span>{r.when}</span>
              <strong>{r.title}</strong>
              <em>{r.org}</em>
              <p>{r.text}</p>
              {r.link && (
                <a href={r.link[1]} target="_blank" rel="noopener noreferrer">
                  {r.link[0]}
                </a>
              )}
            </li>
          ) : (
            <li key={r.id} className="is-missing">
              <span>{r.when}</span>
              <strong>Still out there</strong>
            </li>
          ),
        )}
      </ol>
      {found < receipts.length && !all && (
        <div className="panel-foot">
          <button
            type="button"
            className="btn-plain"
            onClick={() => setAll(true)}
          >
            Show them all
          </button>
        </div>
      )}
    </div>
  );
}

function MailboxPanel({ progress, p, onGo, onPost, onWait, onQuest }) {
  const why = unfinished(p);
  const posted = Number(progress.vars.fri) > 0;
  const done = progress.done.length;
  const left = claims.filter((c) => !progress.done.includes(c.id));
  // Somebody playing the story hasn't been told about any claims.
  const story = left.length > 0 && !p.flags.has("cv-on");
  const skipped =
    done - progress.done.filter((id) => progress.solved.includes(id)).length;
  // The letter gets the box to itself. Everything else can be read tomorrow.
  if (!posted && canPost(p))
    return (
      <div>
        <p className="panel-place">The red mailbox</p>
        <h2 tabIndex={-1}>It’s still in my pocket.</h2>
        <p className="panel-task">
          {left.length === 1
            ? "There’s a CV in there with six claims in it, and there’s one nobody’s checked. ... It’s still true."
            : left.length
              ? "There’s a CV in there with six claims in it. Not all of them have been checked. ... They’re still true."
              : "There’s a CV in there with six claims in it. Every one of them’s been checked by somebody who isn’t me."}{" "}
          I’ve told them. There’s only this.
        </p>
        <div className="panel-foot">
          <button type="button" className="btn" onClick={onPost}>
            Post the letter
          </button>
          <button type="button" className="btn-plain" onClick={onWait}>
            One more night
          </button>
        </div>
      </div>
    );
  // She asked him for one thing first, and he hasn’t done it yet.
  if (!posted && p.flags.has("cf"))
    return (
      <div>
        <p className="panel-place">The red mailbox</p>
        <h2 tabIndex={-1}>Not before I’ve said it.</h2>
        <p className="panel-task">
          “Tell them first,” she said. “It’s their supper as well.” They’ll be
          at the satay stall. They’re always at the satay stall.
        </p>
      </div>
    );
  if (posted)
    return (
      <div>
        <p className="panel-place">The red mailbox</p>
        <h2 tabIndex={-1}>It’s gone.</h2>
        <p className="panel-task">
          There was a CV in that envelope. It says six things about me.
        </p>
        <ul className="six">
          {claims.map((c) => (
            <li key={c.id}>
              <strong>{c.claim}</strong>
              {progress.done.includes(c.id) ? <span>Checked</span> : (
                <button type="button" onClick={() => onGo(c.id)}>
                  Check it<span className="sr-only">: {c.claim}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
        <p>
          <a href={website}>Read all of it on the website</a>
        </p>
        <h3 className="panel-sub">Write to me</h3>
        <ContactBlock />
        <h3 className="panel-sub">Take a CV</h3>
        <Resumes />
      </div>
    );
  return (
    <div>
      <p className="panel-place">The red mailbox</p>
      {story ? (
        <>
          <h2 tabIndex={-1}>It’s only a mailbox.</h2>
          <p className="panel-task">
            Red, a bit rusty, emptied once a day. You can write to me from here,
            or take a CV.
          </p>
        </>
      ) : left.length ? (
        <>
          <h2 tabIndex={-1}>
            {done === 0
              ? "No opinion yet."
              : `${done} of ${total} claims checked.`}
          </h2>
          <p className="panel-task">
            These haven’t been checked yet. You can take a CV or write to me
            without them.
          </p>
          <ul className="go-list">
            {left.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => onGo(c.id)}>
                  {c.place}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <StampMark>Passed</StampMark>
          <h2 tabIndex={-1}>Your opinion: unqualified.</h2>
          <p className="panel-task">
            In audit language that’s the good one. In Indonesian it’s{" "}
            <i lang="id">wajar tanpa pengecualian</i>. You checked all {total}{" "}
            claims
            {skipped
              ? `, ${skipped} of them without the puzzle`
              : " and solved every puzzle"}
            , and found {progress.receipts.length} of {receipts.length}{" "}
            receipts.
          </p>
          <p>
            You also audited me in my own town, so please get a second source.
            Read the code, or ask me for a reference.
          </p>
          <p className="panel-task">
            The claims are checked. The letter still won’t go in. There’s
            something I’d be leaving in the middle.
          </p>
          {why && (
            <ul className="go-list">
              <li>
                <button type="button" onClick={() => onQuest(why.quest)}>
                  {why.text}
                </button>
              </li>
            </ul>
          )}
        </>
      )}
      <h3 className="panel-sub">Write to me</h3>
      <ContactBlock />
      <h3 className="panel-sub">Take a CV</h3>
      <Resumes />
    </div>
  );
}

function SebasTalk({ face, first, onClose, onGo, onProfile }) {
  const [node, setNode] = useState(first);
  const choose = (target) => {
    play("tap");
    if (target === "@web") window.location.href = website;
    else if (target === "@mail") onGo("mail");
    else if (target === "@profile") onProfile();
    else setNode(target);
  };
  return (
    <Dialogue
      face={face}
      name="Sebas"
      text={sebasLines[node].text}
      options={sebasLines[node].options}
      end={first === "finished" ? "Good night, Sebas" : "Let’s go"}
      onChoose={choose}
      onClose={onClose}
    />
  );
}

const spot = (file) => ART_SCENES[file];

// The real render first, always. Then the way in, if it has one.
function ArtPanel({ index, here, onVisit }) {
  const art = artworks[index];
  const to = spot(art.file);
  return (
    <div>
      <p className="panel-place">
        {to && to === here ? "You’re inside this one" : "The gallery"}
      </p>
      <h2 tabIndex={-1}>{art.name}</h2>
      <div className="original">
        {art.video ? (
          <video
            src={media(art.video)}
            poster={media(art.file)}
            controls
            muted
            loop
            playsInline
          />
        ) : (
          <img src={media(art.file)} alt={art.text} />
        )}
      </div>
      <p>{art.text}</p>
      {to && (
        <div className="panel-foot">
          <button
            type="button"
            className="btn"
            onClick={() => onVisit(to === here ? "gallery" : to)}
          >
            {to === here ? "Back to the gallery" : "Step inside"}
          </button>
          <p className="fine">
            {to === here
              ? "This is my render. The room you’re standing in is a pixel version of it."
              : "This is my render. Inside, it’s redrawn in pixels so you can walk around."}
          </p>
        </div>
      )}
    </div>
  );
}

const passNotes = claimById.gallery.steps;
function PassPanel({ index, found }) {
  const [name, file] = witchPasses[index];
  return (
    <div>
      <p className="panel-place">Loose paper, {found} of 4 found</p>
      <h2 tabIndex={-1}>{name}</h2>
      <p className="panel-task">{passNotes[index][1]}</p>
      <div className="original">
        <img
          src={media(file)}
          alt={`Abandon Witch Room, ${name.toLowerCase()} stage`}
        />
      </div>
      <p>
        {found === 4
          ? "That’s all four. You’ve seen the room the way I built it, from wires to candles."
          : "This is the room you’re standing in, partway through. There’s more on the floor."}
      </p>
    </div>
  );
}

// What’s scratched into the wall. The rest of it, the piano knows by itself.
const TUNE = "3345";
const REST = [5, 4, 3, 2, 1, 1, 2, 3, 3, 2, 2];
function Piano({ onClose, onTune }) {
  const [down, setDown] = useState(null);
  const box = useRef(null);
  const heard = useRef("");
  const later = useRef([]);
  const [solo, setSolo] = useState(false);
  const [won, setWon] = useState(false);
  useEffect(() => () => later.current.forEach(clearTimeout), []);
  const hit = (i) => {
    heard.current = (heard.current + (i + 1)).slice(-TUNE.length);
    play("note", NOTE[i]);
    setDown(i);
    if (heard.current !== TUNE || solo) return;
    setSolo(true);
    REST.forEach((n, k) =>
      later.current.push(
        setTimeout(() => {
          play("note", NOTE[n - 1]);
          setDown(n - 1);
          if (k === REST.length - 1) {
            setDown(null);
            setWon(true);
            onTune();
          }
        }, 520 + k * 330),
      ),
    );
  };
  useEffect(() => {
    box.current.querySelector("button").focus({ preventScroll: true });
    const key = (e) => {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < 8 && !e.repeat) hit(i);
    };
    const up = () => setDown(null);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", up);
    };
  }, []);
  return (
    <section
      className="dialogue piano"
      role="dialog"
      aria-label="Piano"
      ref={box}
    >
      <div>
        <strong>The piano</strong>
        {solo && (
          <p className="piano-says" aria-live="polite">
            {won
              ? "It finished the line without me. There’s a sheet of music under the lid now. It’s in my bag."
              : "I’ve stopped playing. It hasn’t."}
          </p>
        )}
        <div className="keys">
          {["C", "D", "E", "F", "G", "A", "B", "C"].map((n, i) => (
            <button
              type="button"
              key={i}
              className={down === i ? "is-down" : ""}
              aria-label={`Note ${i + 1}, ${n}`}
              onPointerDown={() => hit(i)}
              onPointerUp={() => setDown(null)}
              onPointerLeave={() => setDown(null)}
              onClick={(e) => e.detail === 0 && hit(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="dialogue-options">
          <button type="button" className="is-end" onClick={onClose}>
            Close the lid
          </button>
        </div>
      </div>
    </section>
  );
}

const canFilm = ({ flags, scene }) =>
  flags.has("phone") && (scene === "bathroom" || scene === "inside");

// What he can do in a fight, and which keys do it.
const MOVES = [
  { id: "swing", name: "Swing", codes: ["Space", "KeyE"], key: "Space" },
  { id: "strike", name: "Strike", codes: ["KeyF"], key: "F" },
  { id: "block", name: "Block", codes: ["KeyC"], key: "C" },
  { id: "roll", name: "Dodge", codes: ["KeyQ", "ShiftLeft", "ShiftRight"], key: "Q" },
  { id: "focus", name: "Focus", codes: ["KeyT"], key: "T" },
  { id: "call", name: "Together", codes: ["KeyR"], key: "R" },
  { id: "eat", name: "Eat", codes: ["KeyH"], key: "H" },
  { id: "patch", name: "Plaster", codes: ["KeyG"], key: "G" },
];
function Hearts({ hp, full, breath = null, lungs = 4, firm = null }) {
  return (
    <>
    <span className="hearts" role="img" aria-label={`${hp} of ${full} hearts`}>
      {Array.from({ length: full }, (_, i) => (
        <svg key={i} viewBox="0 0 9 8" className={i < hp ? "is-on" : ""} aria-hidden="true">
          <path d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" />
        </svg>
      ))}
    </span>
    {breath !== null && (
      <span className="breath" role="img" aria-label={`Breath: ${breath} of ${lungs}${firm ? ". Braced." : ""}`}>
        {Array.from({ length: lungs }, (_, i) => (
          <i key={i} style={{ "--filled": Math.round(Math.max(0, Math.min(1, breath - i)) * 100) + "%" }} />
        ))}
        {firm !== null && <b className={firm ? "is-on" : ""} title="Stand still and take one" />}
      </span>
    )}
    </>
  );
}
// The sign over their head, on the button that answers it.
const ANSWER = Object.fromEntries(Object.entries(BUTTON).map(([sign, id]) => [id, SIGNS[sign]]));
const Sign = ({ of: { rows, color } }) => (
  <svg className="sign" viewBox="0 0 7 7" fill={color} aria-hidden="true">
    {rows.flatMap((row, y) => [...row].map((c, x) => c === "#" && <rect key={`${x},${y}`} x={x} y={y} width="1.02" height="1.02" />))}
  </svg>
);
function Fight({ over, usingItem, block, guardResult, foe, left, aim = null, due = null, meter, food, plaster = 0, only = null, bare, touch, onMove, now, guard, calm = null }) {
  const shown = MOVES.filter(
    (m) =>
      (!only || only.includes(m.id)) &&
      (m.id !== "patch" || plaster > 0) &&
      (m.id !== "strike" || !bare) &&
      (m.id !== "call" || meter !== null) &&
      (m.id !== "focus" || calm !== null) &&
      (m.id !== "eat" || food > 0),
  );
  return (
    <>
      <div className="foe">
        <span>{foe}</span>
        {/* The first time there is nothing to count down, only something to do. */}
        {aim ? (
          <em role="status">{aim}</em>
        ) : (
          <i>
            <b style={{ transform: `scaleX(${Math.max(0, Math.min(1, left))})` }} />
          </i>
        )}
      </div>
      <div className="moves" role="group" aria-label="Fight">
        {shown.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`prompt is-${m.id}${(m.id === "swing" && now) || (m.id === "block" && guard) ? " is-now" : ""}${m.id === due ? " is-due" : ""}`}
            disabled={
              over ||
              (usingItem && (m.id === "eat" || m.id === "patch")) ||
              (m.id === "call" && meter < 100) ||
              (m.id === "focus" && calm < 100)
            }
            // On the way down, not on the way up: a dodge can't wait for a finger.
            onPointerDown={(e) => {
              e.preventDefault();
              if (m.id === "block") {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                block.press(e.pointerId);
              } else onMove(m.id);
            }}
            // A sword stays up for as long as somebody holds it up.
            {...(m.id === "block" && {
              onPointerUp: (e) => block.release(e.pointerId),
              onPointerCancel: (e) => block.release(e.pointerId),
              onLostPointerCapture: (e) => block.release(e.pointerId),
              "aria-label": guardResult ? "Block, " + guardResult : "Block",
              "aria-pressed": Boolean(guard),
              "data-result": guardResult || undefined,
            })}
            onClick={(e) => {
              if (e.detail !== 0) return;
              if (m.id === "block") block.toggle();
              else onMove(m.id);
            }}
          >
            {(m.id === "call" || m.id === "focus") && (
              <i style={{ transform: `scaleX(${(m.id === "call" ? meter : calm) / 100})` }} aria-hidden="true" />
            )}
            <span>
              {!touch && <kbd>{m.key}</kbd>}
              {ANSWER[m.id] && <Sign of={ANSWER[m.id]} />}
              {m.id === "block" ? (
                <span className="guard-label">{guardResult || m.name}</span>
              ) : m.id === "swing" && now ? "Now!" : m.id === "swing" && bare ? "Punch" : m.name}
              {m.id === "eat" ? ` ${food}` : ""}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

export default function Game() {
  const canvas = useRef(null);
  const bubbles = useRef(null);
  const world = useRef(null);
  const block = useMemo(() => blockInput((action) => world.current?.duck(action)), []);
  const panel = useRef(null);
  const tracker = useRef(null);
  const progress = useProgress();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // What the first page is asking: about starting over, or about the save.
  const [ask, setAsk] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(null);
  const [nearVerb, setNearVerb] = useState(null);
  const [thought, setThought] = useState("");
  const [papers, setPapers] = useState([]);
  const [open, setOpen] = useState(null);
  const [scene, setScene] = useState("street");
  const [notes, setNotes] = useState([]);
  const [action, setAction] = useState(null);
  const [fight, setFight] = useState(null);
  const canBlock = Boolean(playing && fight && !fight.over && !open);
  useEffect(() => {
    if (!canBlock) block.clear();
  }, [canBlock, block]);
  // An evening out with somebody, and whose page the notebook opens on.
  const [trip, setTrip] = useState(null);
  const [dreaming, setDreaming] = useState(false);
  const [page, setPage] = useState(null);
  // Which film is running, if any.
  const [reel, setReel] = useState(null);
  const [lens, setLens] = useState(false);
  const [menu, setMenu] = useState(false);
  // What he is holding from close by, and what can be done with it.
  const [bench, setBench] = useState(null);
  const [cutting, setCutting] = useState(false);
  const [asked, setAsked] = useState(null);
  useEffect(() => setMenu(false), [open, scene, playing]);
  const [hint, setHint] = useState(false);
  const [riding, setRiding] = useState(false);
  const [remark, setRemark] = useState(null);
  const [muted, mute] = useState(isMuted);
  const [music, band] = useState(hasMusic);
  const [tape, setTape] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [covered, setCovered] = useState(false);
  const [slim, setSlim] = useState(false);
  const narrow = slim || cutting;
  const [chip, setChip] = useState(null);
  const touch = useRef(window.matchMedia("(pointer: coarse)").matches).current;
  const checked = progress.done.length === total;
  // Every claim checked, or the letter posted: either way he can sleep.
  const finished = checked || progress.flags.includes("posted");

  // What the missions look at.
  const p = {
    done: new Set(progress.done),
    receipts: new Set(progress.receipts),
    flags: new Set(progress.flags),
    vars: progress.vars,
  };
  const friday = Number(progress.vars.fri) || 0;
  // Before the lightning there is only his room, and nobody to ask anything.
  const normal = dayOf(p.flags);
  // For part of one evening there is somebody else in the corner.
  const hers = normal?.id === "thu" && ((p.flags.has("thu-out") && !p.flags.has("thu-storm")) || (p.flags.has("thu-gone") && !p.flags.has("thu-dim")));
  const paws = useMemo(() => (hers && world.current?.headOf("lyusha")) || null, [hers, chip]);
  // Nothing, unless he has asked to be led somewhere or somebody needs him now.
  const hurry = normal || friday ? null : rush(p.flags);
  const early = p.flags.has("pro-on") && !p.flags.has("pro");
  const quest = alone(p) ? null : normal || (friday ? questById.fri : early ? questById.pro : hurry || questById[progress.track]) || null;
  const step = quest && stepOf(quest, p);
  const goal =
    step && (typeof step.at === "function" ? step.at(p, scene) : step.at);
  const count = step?.count?.(p);
  // Not over somebody’s head while they’re all in the middle of something.
  const note = cutting && !normal ? undefined : notes[0];
  const tell = (title, sub, more) =>
    setNotes((list) => [
      ...list,
      { title, sub, more, at: Date.now() + Math.random() },
    ]);
  const flag = (id) => world.current?.on.flag(id);
  const follow = (id) => {
    progress.follow(id);
    if (progress.vars.paused) world.current?.set("paused", null);
    play("tap");
  };
  // Following something is asking to see where it is, so that comes at once.
  const onFollow = (id) => {
    follow(id);
    close();
  };
  // A line in the notes he hasn't looked at yet. One dot, however many.
  const lines = normal || friday || early ? [] : noted(p).filter((q) => q.kind !== "main");
  const unread = lines.some((q) => !(progress.vars.noted || []).includes(q.id));

  // What comes after the played days.
  const soon = useRef(() => {});
  const live = useRef({});
  live.current = {
    asked,
    near,
    open,
    playing,
    riding,
    action,
    fight,
    lens,
    scene,
    flags: p.flags,
    normal,
    p,
  };
  const newThings = carried(p.flags).filter(
    (t) => !(progress.vars.seen || []).includes(t.id),
  ).length;
  const talking =
    open === "sebas" || open === "piano" || open?.startsWith("npc:");
  const trap = open?.startsWith("trap:") ? Number(open.slice(5)) : -1;
  const show = (id) => {
    // Somebody only passing through has nothing to open.
    if (id.startsWith("npc:") && !folk[id.slice(4)]) return;
    if (id.startsWith("npc:") && world.current?.occasion(id.slice(4))) return;
    if (id.startsWith("npc:")) world.current?.turn(id);
    // She's in town. He notices the first time, and after that it's up to him.
    if (id === "console" && !live.current.flags.has("still-out") && seats(world.current).some((w) => w.id === "theresa")) {
      flag("still-out");
      return world.current.think("She’s still out. ... I’d be going in to an empty kitchen.");
    }
    if (id === "mail" && thinking) return world.current?.think("It’s empty. ... No. I’ve posted it already. I’m only thinking.");
    play(id.startsWith("npc:") ? "tap" : "paper");
    setHint(false);
    setRemark((r) => (r?.shown ? null : r));
    // The guard's monitor works for whoever sits down, with or without a job.
    if (id === "night") flag("go-night");
    if (id === "night" || id === "name") flag(`in-${id}`);
    // Seen from now on: every line that's in there.
    if (id === "missions") world.current?.set("noted", noted(live.current.p).map((q) => q.id));
    // Two of the discs have somebody in them who needs a hand.
    if (id === "console" && live.current.flags.has("pro")) for (const k of ["fran", "dungeon"]) if (isOpen(questById[k], live.current.p)) flag(`k-${k}`);
    if (id.startsWith("pass-")) {
      const i = Number(id.slice(5));
      setPapers((list) => (list.includes(i) ? list : [...list, i]));
      world.current?.keep("witch", (s) => {
        if (!s.papers.includes(i)) s.papers.push(i);
      });
    }
    setOpen(id);
  };
  const use = (id) => {
    if (id === "bike" || /^(door|prop|edge):/.test(id)) world.current?.use(id);
    else {
      world.current?.turn(id);
      show(id);
    }
  };
  const close = () => {
    if (open === "people") setPage(null);
    setOpen(null);
    setRemark((r) => r && { ...r, shown: true });
    canvas.current?.focus({ preventScroll: true });
  };

  const sync = () => {
    const w = world.current;
    if (!w) return;
    w.setProgress(new Set(progress.done), total, finished);
    w.setReceipts(new Set(progress.receipts));
  };
  useEffect(() => {
    let gone = false;
    const wait = Promise.all([
      kota(),
      Promise.race([
        document.fonts.load('20px "Jersey 20"'),
        new Promise((r) => setTimeout(r, 2500)),
      ]),
    ]);
    wait.finally(() => {
      if (gone) return;
      try {
        world.current = new Town(canvas.current, {
          media,
          bubbles: bubbles.current,
          vars: progress.vars,
          reduced: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches,
          on: {
            ready: () => setReady(true),
            near: (id, label) => {
              setNear(id);
              setNearVerb(label || null);
            },
            think: setThought,
            arrive: show,
            scene: setScene,
            cover: setCovered,
            sound: play,
            engine,
            tune,
            beds,
            space,
            stock,
            ride: setRiding,
            mood,
            action: setAction,
            vitals: setFight,
            outfit: () => setChip(world.current?.headOf("sebas", "calm", false, false, true, true)),
            vars: progress.keep,
            trip: setTrip,
            dream: setDreaming,
            lens: setLens,
            film: (id, done) => setReel({ id, done }),
            bench: setBench,
            cut: setCutting,
            prompt: setAsked,
            day: () => soon.current(),
            flag: (id) => progress.add("flags", id),
            receipt: (id) => {
              play("paper");
              progress.add("receipts", id);
              const r = receiptById[id];
              tell(r.title, r.when, r.org);
            },
          },
        });
        if (import.meta.env.DEV) window.__town = world.current;
        world.current.setFlags(new Set(progress.flags));
        sync();
      } catch (error) {
        console.error(error);
        setFailed(true);
      }
    });
    return () => {
      gone = true;
      world.current?.dispose();
      world.current = null;
    };
  }, []);
  useEffect(sync, [progress.done, progress.receipts, finished]);

  // Announce whatever has just started, finished or been found.
  const before = useRef(null);
  useEffect(() => {
    const was = before.current;
    const closed = new Set(quests.filter((q) => isDone(q, p)).map((q) => q.id));
    before.current = { flags: p.flags, closed };
    if (!was || !playing) return;
    const fresh = progress.flags.filter((id) => !was.flags.has(id));
    // When something last happened between them, counted in how far the night is.
    const moved = [...new Set(fresh.map(whose).filter(Boolean))];
    if (moved.length) {
      const { vars } = world.current;
      world.current.set("since", { ...vars.since, ...Object.fromEntries(moved.map((id) => [id, beat(p.flags)])) });
      world.current.set("went", { ...vars.went, ...Object.fromEntries(moved.map((id) => [id, doors(vars)])) });
    }
    for (const f of fresh) if (PACKED[f]) world.current.give(PACKED[f]);
    // Another stamp in the notebook. It opens there, unless there were several.
    const stamps = fresh.filter((f) => /^(met|name|brave)-/.test(f) && friends[f.split("-")[1]]);
    for (const f of fresh) {
      const [, kind, who] = f.match(/^(met|name|brave)-(\w+)$/) || [];
      if (!friends[who]) continue;
      // One plate of satay isn't a friendship. The page is there when he looks.
      if (f === "met-cook" && p.flags.has("pro") && world.current.cut) continue;
      play("stamp");
      setPage(stamps.length > 1 ? null : who);
      tell(
        nameOf(who, p.flags),
        { met: "Knows my name", name: "Trusts me", brave: "A real friend" }[kind],
        kind === "met" ? "There’s a page about them in my notebook now." : null,
      );
    }
    // Some people give him something that doesn’t fit in a bag.
    for (const id of fresh) {
      const l = learned(id);
      if (!l) continue;
      play("light");
      tell(l.title, `Learned from ${l.from}`, l.what);
    }
    // Something changed hands. Say so once the talking is over.
    const had = new Set(carried(was.flags).map((t) => t.id));
    const got = carried(p.flags).filter((t) => !had.has(t.id) && !t.quiet);
    if (got.length) {
      play("cloth");
      tell(
        got.map((t) => t.name).join(", "),
        "In your bag",
        goodFor(got[0].id) || (touch ? "Open Bag to have a look at it." : "Press I to have a look at it."),
      );
    }
    let track = progress.track;
    for (const id of fresh) {
      // Saying yes to somebody puts it in the notes, and that's all it does.
      const q = questById[starts[id]];
      if (q && !friday && !progress.vars.wrote && !closed.has(q.id) && isOpen(q, p)) {
        world.current.set("wrote", 1);
        tell("It’s in my notes", null, "Open Missions if you’d like to be led there.");
      }
      // Finding her is the end of a bad ten minutes, and not a prize.
      if (id === "s-cat" && p.flags.has("pro-on")) continue;
      if (secrets.some(([s]) => s === id)) {
        play("secret");
        tell(
          "You found a secret",
          `${secrets.filter(([s]) => p.flags.has(s)).length} of ${secrets.length}`,
        );
      }
    }
    for (const id of closed) {
      if (was.closed.has(id)) continue;
      if (id === "pro") {
        if (fresh.includes("pro-seen") || p.flags.has("s-cat")) tell("Lyusha’s safe.");
        continue;
      }
      // Something he only heard about, or a day that's over.
      if (id === "warm" || questById[id].silent) continue;
      const tape = fresh.map((f) => tapes.find(([t]) => t === f)).find(Boolean);
      play("finished");
      if (tape) setTimeout(() => play("tape"), 1500);
      tell(
        questById[id].title,
        "Mission finished",
        tape ? `You got a tape: “${tape[1]}”` : null,
      );
    }
    // Done is done. What comes next is waiting where it is, and he can go there
    // or ask for it.
    if (closed.has(track)) track = null;
    // Whatever he was in the middle of when somebody needed him is kept, and he
    // picks it up again himself.
    const rushed = rush(was.flags);
    if (rushed && !hurry && track && track !== rushed.id) {
      world.current.set("paused", track);
      track = null;
    }
    if (track !== progress.track) progress.follow(track);
  }, [progress.flags, progress.done, progress.receipts]);
  // Whoever he has promised something will still talk to him about it.
  useEffect(() => {
    if (world.current) world.current.awaited = awaited(p);
  }, [progress.flags, progress.done, ready]);
  // Walking past somebody who clearly wants something is worth a line.
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      const { p: now, normal: day, open: busy } = live.current;
      if (day || busy || Number(now.vars.fri) || !now.flags.has("pro")) return;
      for (const id of spots(world.current?.around() || [], now)) flag(id);
    }, 1100);
    return () => clearInterval(timer);
  }, [playing]);

  // Tell the town how much of its corner the mission box covers.
  useEffect(() => {
    const box = cutting ? null : tracker.current?.getBoundingClientRect();
    const k = world.current?.css || 1;
    if (world.current)
      world.current.corner = box
        ? [box.right / k, box.bottom / k, box.left / k, box.top / k]
        : [0, 0];
  });
  // It says its piece, then folds itself up. A tap opens it again.
  const saying = `${quest?.id} ${step?.text}`;
  useEffect(() => setSlim(false), [saying]);
  useEffect(() => {
    if (slim || open || !playing) return;
    const timer = setTimeout(() => setSlim(true), 9000);
    return () => clearTimeout(timer);
  }, [slim, saying, open, playing]);
  // His face in the corner is the one from his conversations.
  useEffect(() => {
    if (!ready) return;
    const set = () => setChip(world.current?.headOf("sebas", "calm", false, false, true, true));
    set();
    fetchFace("sebas").then(set);
  }, [ready]);
  const aim = JSON.stringify(goal || null);
  useEffect(() => {
    world.current?.setGoal(JSON.parse(aim));
  }, [aim, ready]);

  useEffect(() => {
    if (finished && ready) {
      const timer = setTimeout(() => play("light"), 1400);
      return () => clearTimeout(timer);
    }
  }, [finished]);

  // Keep the scene centered in whatever space the interface leaves free.
  useEffect(() => {
    const place = () => {
      const w = world.current;
      if (!w) return;
      const { innerWidth: vw, innerHeight: vh } = window;
      const narrow = vw < 800;
      if (!playing || !open) w.setInset(0, 0);
      // On a phone lying down, what they say takes more than half the height.
      else if (talking) w.setInset(0, vh * (vh <= 500 ? 0.27 : 0.14));
      else
        w.setInset(
          narrow ? 0 : Math.min(580, vw * 0.46) / 2,
          narrow ? vh * (DANCES.includes(open) ? 0.2 : 0.36) : 0,
        );
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [playing, open, ready]);

  useEffect(() => {
    moment(reel && FILMS[reel.id].music !== undefined ? FILMS[reel.id].music : spinning ? "" : trap >= 0 ? "dread" : (cues[open] ?? null));
  }, [open, spinning, reel]);
  useEffect(() => {
    if (world.current) world.current.filming = Boolean(reel);
  }, [reel]);
  // A tape belongs to the room it was put on in.
  useEffect(() => setTape(null), [scene, playing]);
  useEffect(() => {
    if (!tape) setSpinning(false);
  }, [tape]);
  useEffect(() => {
    world.current?.hold(Boolean(open));
    if (open && !talking)
      panel.current?.querySelector("h2")?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!note || open) return;
    const timer = setTimeout(
      () => setNotes((list) => list.slice(1)),
      notes.length > 2 ? 2600 : 4600,
    );
    return () => clearTimeout(timer);
  }, [note, open]);
  useEffect(() => {
    if (!remark?.shown) return;
    const timer = setTimeout(() => setRemark(null), 7500);
    return () => clearTimeout(timer);
  }, [remark]);
  useEffect(() => {
    if (!hint || open) return;
    const timer = setTimeout(() => setHint(false), 9000);
    return () => clearTimeout(timer);
  }, [hint, open]);

  useEffect(() => {
    const key = (e) => {
      const now = live.current;
      if (e.key === "Escape" && now.open) {
        e.preventDefault();
        return close();
      }
      if (!now.playing || now.open || e.ctrlKey || e.metaKey || e.altKey)
        return;
      const onControl = e.target.closest?.("button, a, input");
      const move = now.fight && MOVES.find((m) => m.codes.includes(e.code));
      if (move) {
        e.preventDefault();
        if (move.id === "block") {
          if (!e.repeat) block.press(e.code);
        } else if (!e.repeat) world.current?.[move.id === "swing" ? "swing" : "duck"](move.id);
        return;
      }
      if (now.asked) {
        if (!e.repeat && (e.code === "KeyE" || ((e.code === "Space" || e.key === "Enter") && !onControl))) {
          e.preventDefault();
          world.current?.press();
        }
        return;
      }
      if (
        now.near &&
        !e.repeat &&
        (e.code === "KeyE" || (e.key === "Enter" && !onControl))
      ) {
        e.preventDefault();
        use(now.near);
      } else if (now.riding && e.code === "KeyE") world.current?.dismount();
      else if (
        now.action &&
        (e.code === "KeyE" || (e.code === "Space" && !onControl))
      ) {
        e.preventDefault();
        world.current?.swing();
      }
      if (e.repeat) return;
      if (now.normal) {
        if (e.code === "KeyN") toggleSound();
        if (e.code === "KeyB") toggleMusic();
        return;
      }
      if (e.code === "KeyM") show("map");
      if (e.code === "KeyI") show("bag");
      if (e.code === "KeyJ") show("missions");
      if (e.code === "KeyP") show("people");
      if (e.code === "KeyN") toggleSound();
      if (e.code === "KeyB") toggleMusic();
      if (e.code === "KeyC" && canFilm(now)) world.current?.aimLens(!now.lens);
    };
    // Letting go of the block, or of the whole window.
    const off = (e) => block.release(e.code);
    const hidden = () => { if (document.hidden) block.clear(); };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", off);
    window.addEventListener("blur", block.clear);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", off);
      window.removeEventListener("blur", block.clear);
      document.removeEventListener("visibilitychange", hidden);
      block.clear();
    };
  }, []);

  const toggleSound = () => {
    const next = !isMuted();
    setMuted(next);
    mute(next);
    unlock();
  };
  const toggleMusic = () => {
    const next = !hasMusic();
    setMusic(next);
    band(next);
    unlock();
  };
  const start = (again) => {
    unlock();
    if (again) {
      progress.reset();
      before.current = null;
      world.current.setFlags(new Set());
      world.current.setVars({});
      world.current.endTrip();
      world.current.duos = {};
      world.current.loose = null;
      world.current.stray.gift = null;
    }
    // It begins two evenings earlier, with nothing the matter.
    if (again || !started) {
      flag("tue");
    }
    begin();
    // Not over something that starts by itself.
    const last = !again && lastThing(p);
    if (last)
      world.current.after(1.4, () => {
        const t = world.current;
        if (t.cut || t.held || t.pending || t.bubbles.length || t.musing?.length) return;
        t.think(last);
      });
  };
  // The days before it, for whoever has already had them.
  const skip = () => {
    unlock();
    world.current?.endCut();
    if (normal?.id === "thu") return eleventh();
    flag("tue-end");
    flag("wed-end");
    begin();
  };
  // The night the cat goes out, by way of the ten before it or straight there.
  const eleventh = () => {
    flag("thu-end");
    flag("pro-on");
    progress.follow("pro");
    begin();
    world.current.think("Yesterday was Thursday. Today’s Thursday. One of those can’t be right. ... The mill’s still on. I’ll just look in for a minute.");
  };
  soon.current = eleventh;
  // Straight to the six claims, for anybody who only has a minute.
  const brief = () => {
    unlock();
    world.current?.endCut();
    flag("thu-end");
    flag("pro");
    flag("cv-on");
    // They asked for the claims, so those are what the dots lead to.
    progress.follow("main");
    begin();
    setOpen("sebas");
  };
  const begin = () => {
    setPlaying(true);
    world.current.setMode("play");
    canvas.current.focus({ preventScroll: true });
    setHint(true);
  };
  const screened = (whole, memo) => {
    const { done } = reel;
    setReel(null);
    if (done) {
      canvas.current?.focus({ preventScroll: true });
      return done({ ...memo, skipped: !whole });
    }
    begin();
  };
  const leave = () => {
    setOpen(null);
    setPlaying(false);
    setHint(false);
    setNotes([]);
    setRemark(null);
    world.current?.hold(false);
    world.current?.setMode("title");
  };
  const away = () => {
    unlock();
    setHint(false);
    setOpen(null);
    setRemark((r) => r && { ...r, shown: true });
    world.current?.hold(false);
    canvas.current?.focus({ preventScroll: true });
  };
  const reply = (id) => {
    unlock();
    world.current?.choose(id);
    canvas.current?.focus({ preventScroll: true });
  };
  const go = (id) => {
    if (open === id) return;
    away();
    world.current?.travel(id);
  };

  // Time together: at a table it's a panel, out in the town they simply go.
  const spend = (id) => {
    if (id === "piring") {
      away();
      const w = world.current;
      if (w?.wetness) return w.think("The stool’s soaking. Another night.");
      return w?.direct(plate);
    }
    if (id === "bungkus") {
      away();
      return world.current?.direct(wraps);
    }
    if (id === "tusuk") {
      away();
      return world.current?.direct(preps);
    }
    if (id === "pulangkan") {
      away();
      return world.current?.direct(returned);
    }
    if (id.startsWith("cat-")) {
      away();
      return world.current?.tend(id.slice(4));
    }
    // This one is danced out there, under the lamp, and not at a table.
    if (id === "nenek") {
      away();
      return world.current?.direct((t) =>
        dance(t, { id, at: [160, 398], open: "with-nenek", ask: ["Under the lamp. I want to see where my feet are.", "smug"], back: [392, 426] }),
      );
    }
    if (TABLES[id]) return show(`with-${id}`);
    away();
    world.current?.outing(id);
  };
  const spent = (id, n) => {
    const w = world.current;
    if (!p.flags.has(`with-${id}`)) w?.dare(1);
    flag(`with-${id}`);
    w?.set(`best-${id}`, Math.max(n, Number(w.vars[`best-${id}`]) || 0));
  };

  const visit = (id) => {
    away();
    world.current?.visit(id);
  };

  // Walk to whatever a mission needs, or open it if it’s in the pocket.
  const lead = (at) => {
    if (!at) return;
    if (at.open) return show(at.open);
    if (at.hint) return close();
    if (at.say) {
      away();
      return world.current?.think(at.say);
    }
    away();
    world.current?.lead(at);
  };
  const leadTo = (q) => {
    follow(q.id);
    const next = stepOf(q, p);
    lead(typeof next.at === "function" ? next.at(p, scene) : next.at);
  };
  const take = (q) => {
    // Taking it off the board is one thing, wanting to be led there another.
    if (p.flags.has(`go-${q.id}`)) follow(q.id);
    flag(`go-${q.id}`);
    play("paper");
    close();
  };

  const Table = open?.startsWith("with-") && TABLES[open.slice(5)];
  const inside = artOf(scene);
  const out = wayOut[scene];
  const claim = claimById[open];
  const started =
    progress.done.length > 0 ||
    progress.receipts.length > 0 ||
    progress.flags.some((id) => id !== "in-street");

  const filming = canFilm(live.current);

  if (failed)
    return (
      <main className="failed">
        <h1>The town didn’t load.</h1>
        <p>Your browser couldn’t draw it. Everything is on the website too.</p>
        <a className="btn" href={website}>
          Open the website
        </a>
      </main>
    );

  return (
    <div className={`game ${playing ? "is-playing" : "is-title"}`}>
      <canvas
        ref={canvas}
        tabIndex={playing ? 0 : -1}
        aria-label="A small pixel town at night. Walk with the arrow keys and press E to use things, or open Missions and Map to jump to a spot."
      />
      <div className="bubbles" ref={bubbles} aria-hidden="true" />
      {reel && (
        <Film key={reel.id} id={reel.id} town={world.current} onDone={(m) => screened(true, m)} onSkip={(m) => screened(false, m)} />
      )}

      {!playing && (
        <main className="title">
          <h1>{thinking ? "Say I’d had the time." : finished ? "Sebas can sleep now." : "Sebas works late."}</h1>
          {thinking ? <p>
            The last night before the letter, with everybody still in it. I’m
            only thinking it through. It has a save of its own, and the real one
            is where I left it.
          </p> : <p>
            I’m Rihhadatul “Sebas” Aimi. I keep books, build AI tools and make
            3D art. Walk me through my town tonight, check six claims about my
            work, and help whoever else is still awake.
          </p>}
          <div className="title-actions">
            <button
              type="button"
              className="btn btn-big"
              disabled={!ready}
              onClick={() => start(false)}
            >
              {!ready
                ? "Turning on the lamps"
                : thinking
                  ? "Sit down with it"
                  : finished
                  ? "Back to town"
                  : started
                    ? normal
                      ? "Continue"
                      : `Continue, ${progress.done.length} of ${total} checked`
                    : "Start the night"}
            </button>
            {thinking && (
              <button type="button" className="btn-dark" onClick={putAway}>
                Back to how it went
              </button>
            )}
            {started && ready && !thinking && (
              <button
                type="button"
                className="btn-dark"
                onClick={() => setAsk("again")}
              >
                Start over
              </button>
            )}
            <a className="btn-dark" href={website}>
              Read the website
            </a>
            {started && ready && !thinking && (
              <button type="button" className="btn-dark" aria-expanded={ask === "save"} onClick={() => setAsk(ask === "save" ? null : "save")}>
                Save file
              </button>
            )}
            {import.meta.env.DEV && ready && (
              <a className="btn-dark" href={LAB ? location.pathname : "?uji"}>
                {LAB ? "Leave the test room" : "Test room"}
              </a>
            )}
          </div>
          {ask === "save" && <SaveBox kept={progress.kept} onClose={() => setAsk(null)} />}
          {ask === "again" && (
            <AskAgain
              onNo={() => setAsk(null)}
              onYes={() => {
                setAsk(null);
                start(true);
              }}
            />
          )}
        </main>
      )}

      {playing && (
        <>
          <header className="hud">
            <button
              type="button"
              className="hud-sebas"
              disabled={Boolean(normal)}
              onClick={() => (open === "sebas" ? close() : show("sebas"))}
              aria-expanded={open === "sebas"}
            >
              {(paws || chip) && <img src={paws || chip} alt="" />}
              <span>
                <strong>{paws ? "Lyusha" : "Sebas"}</strong>
                {normal ? null : fight && !fight.only ? (
                  <Hearts {...fight} />
                ) : (
                <span
                  className="pips"
                  role="img"
                  aria-label={`${progress.done.length} of ${total} claims checked`}
                >
                  {claims.map((c) => (
                    <i
                      key={c.id}
                      className={progress.done.includes(c.id) ? "is-on" : ""}
                    />
                  ))}
                </span>
                )}
              </span>
            </button>
            {normal ? (
              <nav aria-label="Game menu">
                <button type="button" className="chip" onClick={skip}>
                  Skip<span className="chip-rest"> to {normal.id === "thu" ? "the street" : "Thursday"}</span>
                </button>
                {normal.id === "thu" && (
                  <button type="button" className="chip" onClick={brief}>
                    Just the CV
                  </button>
                )}
                <button type="button" className="chip" onClick={toggleSound} aria-pressed={!muted}>
                  {muted ? "Sound off" : "Sound on"}
                </button>
                <button type="button" className="chip" onClick={leave}>
                  Quit
                </button>
              </nav>
            ) : (
            <nav aria-label="Game menu">
              <button
                type="button"
                className={unread ? "chip has-note" : "chip"}
                onClick={() =>
                  open === "missions" ? close() : show("missions")
                }
                aria-expanded={open === "missions"}
              >
                Missions
                {unread && <i role="img" aria-label="Something new in my notes" />}
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => (open === "map" ? close() : show("map"))}
                aria-expanded={open === "map"}
              >
                Map
              </button>
              <button
                type="button"
                className={newThings ? "chip has-new" : "chip"}
                onClick={() => (open === "bag" ? close() : show("bag"))}
                aria-expanded={open === "bag"}
              >
                Bag
                {newThings > 0 && (
                  <b aria-label={`${newThings} new`}>{newThings}</b>
                )}
              </button>
              <button
                type="button"
                className="chip menu-chip"
                onClick={() => setMenu(!menu)}
                aria-expanded={menu}
              >
                Menu
              </button>
              <div
                className={menu ? "hud-more is-open" : "hud-more"}
                onClick={(e) => !e.target.closest("[aria-pressed]") && setMenu(false)}
              >
                <button
                  type="button"
                  className="chip"
                  onClick={() => (open === "people" ? close() : show("people"))}
                  aria-expanded={open === "people"}
                >
                  Notebook
                </button>
                <a className="chip" href={website}>
                  Website
                </a>
                <button
                  type="button"
                  className="chip"
                  onClick={toggleSound}
                  aria-pressed={!muted}
                >
                  {muted ? "Sound off" : "Sound on"}
                </button>
                {!muted && (
                  <button
                    type="button"
                    className="chip"
                    onClick={toggleMusic}
                    aria-pressed={music}
                  >
                    {music ? "Music on" : "Music off"}
                  </button>
                )}
                <button type="button" className="chip" onClick={leave}>
                  Quit
                </button>
              </div>
            </nav>
            )}
          </header>

          {!open && trip && !fight && (
            <aside className="tracker is-trip" aria-label={trip.title} ref={tracker}>
              <div aria-live="polite">
                <strong>{trip.title}</strong>
                <span>
                  {trip.text}
                  {trip.count && (
                    <b>
                      {" "}
                      {trip.count[0]}/{trip.count[1]}
                    </b>
                  )}
                </span>
              </div>
              <button
                type="button"
                className="tracker-go"
                onClick={() => {
                  world.current?.endTrip("Another time. They said that’s fine, and I think they meant it.");
                  canvas.current?.focus({ preventScroll: true });
                }}
              >
                Stop here
              </button>
            </aside>
          )}
          {!open && !bench && !(normal && cutting) && step && !fight && !trip && !dreaming && friday !== 6 && (
            <aside
              className={`tracker${narrow ? " is-slim" : ""}${covered ? " is-clear" : ""}${cutting ? " is-away" : ""}`}
              aria-label="Current mission"
              ref={tracker}
            >
              <button
                type="button"
                aria-expanded={!narrow}
                onClick={() => setSlim(!slim)}
              >
                <strong>{knows(quest, p) || !step?.at?.npc ? titleOf(quest, p) : nameOf(step.at.npc, p.flags)}</strong>
                <span>
                  {lineOf(quest, p, step, scene)}
                  {count && (
                    <b>
                      {" "}
                      {count[0]}/{count[1]}
                    </b>
                  )}
                </span>
              </button>
              {goal &&
                !narrow &&
                !goal.hint &&
                Object.keys(goal).length > 0 &&
                !(
                  goal.scene === scene &&
                  goal.x === undefined &&
                  !goal.npc
                ) && (
                  <button
                    type="button"
                    className="tracker-go"
                    onClick={() => lead(goal)}
                  >
                    {goal.open ? "Open it" : "Take me there"}
                  </button>
                )}
              {!narrow && !normal && !friday && !early && !hurry && (
                <button
                  type="button"
                  className="tracker-go is-stop"
                  onClick={() => {
                    follow(null);
                    canvas.current?.focus({ preventScroll: true });
                  }}
                >
                  Stop following
                </button>
              )}
            </aside>
          )}
          {!open && (inside >= 0 || (out && !cutting) || filming) && (
            <div className="inside">
              {filming && (
                <button
                  type="button"
                  className="chip"
                  aria-pressed={lens}
                  onClick={() => {
                    world.current?.aimLens(!lens);
                    canvas.current?.focus({ preventScroll: true });
                  }}
                >
                  {lens ? "Put the phone away" : "Hold up the phone"}
                </button>
              )}
              {out && !fight && !cutting && (
                <button
                  type="button"
                  className="chip"
                  onClick={() => visit(out[0])}
                >
                  {out[1]}
                </button>
              )}
              {inside >= 0 && (
                <>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => show(`art:${inside}`)}
                  >
                    See the real render
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => visit("gallery")}
                  >
                    Climb out
                  </button>
                </>
              )}
            </div>
          )}
          <p className="sr-only" aria-live="polite">
            {thought}
          </p>

          {fight && !open && (
            <Fight
              {...fight}
              block={block}
              touch={touch}
              onMove={(id) => {
                world.current?.[id === "swing" ? "swing" : "duck"](id);
                canvas.current?.focus({ preventScroll: true });
              }}
            />
          )}
          {bench && (
            <div className="bench">
              <div aria-live="polite" className={bench.say || bench.hint ? undefined : "is-empty"}>
                {bench.say && <p>{bench.say}</p>}
                {bench.hint && <p className="bench-hint">{bench.hint}</p>}
              </div>
              {(bench.options.length > 0 || bench.leave) && (
                <div className="bench-row">
                  {bench.options.map(([id, label], i) => (
                    <button key={id} type="button" className="prompt" onClick={() => reply(id)}>
                      {!touch && <kbd>{i + 1}</kbd>}
                      {label}
                    </button>
                  ))}
                  {bench.leave && (
                    <button type="button" className="prompt is-leave" onClick={() => reply("leave")}>
                      {!touch && <kbd className="is-wide">Esc</kbd>}
                      {bench.leave}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
          {!open && !bench && (asked || !(normal && cutting)) && (
            <div className="hud-center">
              {action && !fight && (
                <button
                  type="button"
                  className="prompt is-action"
                  onClick={() => {
                    world.current?.swing();
                    canvas.current?.focus({ preventScroll: true });
                  }}
                >
                  {!touch && <kbd>{near ? "Space" : "E"}</kbd>}
                  {action}
                </button>
              )}
              {asked ? (
                <button
                  type="button"
                  className="prompt"
                  onClick={() => {
                    world.current?.press();
                    canvas.current?.focus({ preventScroll: true });
                  }}
                >
                  {!touch && <kbd>E</kbd>}
                  {asked}
                </button>
              ) : fight ? null : near ? (
                <button
                  type="button"
                  className="prompt"
                  onClick={() => use(near)}
                >
                  {!touch && <kbd>E</kbd>}
                  {nearVerb || verb(near, p.flags)}
                </button>
              ) : riding ? (
                <button
                  type="button"
                  className="prompt"
                  onClick={() => {
                    world.current?.dismount();
                    canvas.current?.focus({ preventScroll: true });
                  }}
                >
                  {!touch && <kbd>E</kbd>}
                  Get off
                </button>
              ) : hint && !cutting ? (
                <p className="hint">
                  {touch
                    ? "Tap to walk, or hold to keep going."
                    : "Walk with WASD or the arrow keys, or click where you want to go."}
                  {quest && " The gold dots lead the way."}
                </p>
              ) : null}
            </div>
          )}

          <div className="toast-zone" aria-live="polite">
            {remark?.shown && !open && !note && (
              <div className="remark" key={remark.id}>
                {chip && <img src={chip} alt="" />}
                <p>
                  <strong>Sebas</strong>
                  {remarks[remark.id]}
                </p>
              </div>
            )}
            {note && !open && (
              <div className="toast" key={note.at}>
                {note.sub && <span>{note.sub}</span>}
                <strong>{note.title}</strong>
                {note.more && <p>{note.more}</p>}
              </div>
            )}
          </div>

          {tape && (
            <Deck
              id={tape}
              onPlaying={setSpinning}
              onStop={() => setTape(null)}
            />
          )}
          {open === "sebas" && (
            <SebasTalk
              face={chip}
              first={
                checked
                  ? "finished"
                  : progress.done.length
                    ? "halfway"
                    : "hello"
              }
              onClose={close}
              onGo={go}
              onProfile={() => show("photo")}
            />
          )}
          {open === "piano" && (
            <Piano onClose={close} onTune={() => flag("s-tune")} />
          )}
          {open === "night" && (
            <NightShift
              onClose={close}
              onWin={() => {
                flag("tape-night");
                flag("case-night");
              }}
            />
          )}
          {open?.startsWith("npc:") && (
            <FolkTalk
              key={open}
              id={open.slice(4)}
              town={world.current}
              onClose={close}
              onGo={spend}
            />
          )}

          {open && !talking && open !== "night" && (
            <section
              className={DANCES.includes(open) ? "panel is-low" : "panel"}
              role="dialog"
              aria-label={
                claim?.place ||
                titles[open] ||
                (trap >= 0 && "Trap") ||
                "Picture"
              }
              ref={panel}
              key={open}
            >
              <button type="button" className="panel-close" onClick={close}>
                Close
              </button>
              <div className="panel-scroll">
                {claim && (
                  <ClaimPanel
                    town={world.current}
                    claim={claim}
                    progress={progress}
                    onVisit={visit}
                    onChecked={(id) => {
                      progress.add("done", id);
                      setRemark({ id, shown: false });
                    }}
                  />
                )}
                {open === "mail" && (
                  <MailboxPanel
                    progress={progress}
                    p={p}
                    onQuest={(id) => {
                      // The first thing in that thread that can be done now.
                      let q = questById[id];
                      while (!isOpen(q, p)) {
                        const why = whyHeld(id === "ciri" ? "ciri-met" : `${q.id}-on`, p.flags);
                        const back = why?.quest || tonight(p.flags) || q.needs;
                        if (!back || back === q.id) break;
                        q = questById[back];
                      }
                      leadTo(q);
                    }}
                    onGo={go}
                    onPost={() => {
                      close();
                      world.current?.direct(post);
                    }}
                    onWait={() => {
                      close();
                      world.current?.direct(again);
                    }}
                  />
                )}
                {open === "photo" && <ProfilePanel />}
                {open.startsWith("art:") && (
                  <ArtPanel
                    index={Number(open.slice(4))}
                    here={scene}
                    onVisit={visit}
                  />
                )}
                {open.startsWith("pass-") && (
                  <PassPanel
                    index={Number(open.slice(5))}
                    found={papers.length}
                  />
                )}
                {open === "bag" && (
                  <Bag
                    flags={p.flags}
                    vars={progress.vars}
                    seen={progress.vars.seen || []}
                    onSeen={(seen) => world.current?.set("seen", seen)}
                    count={`${progress.receipts.length}/${receipts.length}`}
                    receipts={<ReceiptsPanel progress={progress} />}
                  />
                )}
                {open === "domino" && <Dominoes town={world.current} onClose={close} />}
                {open === "skewers" && <Skewers town={world.current} onClose={close} />}
                {open === "map" && (
                  <MapPanel
                    town={world.current}
                    p={p}
                    here={scene}
                    onGo={go}
                    onVisit={visit}
                    onLead={lead}
                    onOpen={show}
                  />
                )}
                {open === "missions" && (
                  <Missions
                    p={p}
                    track={quest?.id}
                    only={normal || friday || early ? quest : null}
                    paused={progress.vars.paused}
                    gone={(id) => Boolean(world.current?.away(id))}
                    onFollow={onFollow}
                    onStop={() => follow(null)}
                    onLead={leadTo}
                    onOpen={show}
                  />
                )}
                {open === "board" && <Board p={p} onTake={take} />}
                {open === "tapes" && (
                  <Tapes p={p} tape={tape} onPlay={setTape} />
                )}
                {open === "mapfix" && (
                  <MapFix
                    solved={p.flags.has("has-map")}
                    onSolve={() => flag("has-map")}
                    onClose={close}
                  />
                )}
                {open === "signpost" && (
                  <Signpost
                    solved={p.flags.has("r3-sign")}
                    onSolve={() => flag("r3-sign")}
                    onVisit={(to) => {
                      away();
                      world.current?.walkOut(to);
                    }}
                  />
                )}
                {open === "grill" && (
                  <Grill onSolve={() => flag("gr-done")} onClose={close} />
                )}
                {open === "beat" && (
                  <Beat
                    solved={p.flags.has("sg-1")}
                    onSolve={() => flag("sg-1")}
                    onClose={close}
                  />
                )}
                {open === "stars" && (
                  <Stars
                    started={p.flags.has("st-on")}
                    solved={(n) => p.flags.has(`st-${n}`)}
                    onSolve={(n) => flag(`st-${n}`)}
                    onClose={close}
                  />
                )}
                {open === "hum" && <Hum onSolve={() => flag("so-hum")} onClose={close} />}
                {open === "straight" && <Straight head={(...a) => world.current.headOf(...a)} onSolve={() => flag("pt-face")} onClose={close} />}
                {open === "shells" && <Shells onSolve={() => flag("cc-cups")} onClose={close} />}
                {open === "sketch" && <Sketch head={(...a) => world.current.headOf(...a)} onSolve={() => flag("sk-draw")} onClose={close} />}
                {open === "mix" && <Mix onSolve={() => flag("bk-fixed")} onClose={close} />}
                {open === "jar" && <Jar onSolve={() => flag("t7-taste")} onClose={close} />}
                {open === "cutting" && <Cutting onSolve={() => flag("pl-cut")} onClose={close} />}
                {open === "note" && <Wayside ask={world.current?.message} onClose={close} />}
                {open === "way" && <Wayside ask={world.current?.way?.ask} onClose={close} />}
                {open === "daybook" && <Daybook town={world.current} />}
                {open === "people" && (
                  <Notebook
                    town={world.current}
                    p={p}
                    first={page}
                    isOpen={(id) => isOpen(questById[id], p)}
                    isDone={(id) => isDone(questById[id], p)}
                    onLead={lead}
                    onFollow={(id) => leadTo(questById[id])}
                  />
                )}
                {Table && (
                  <Table
                    town={world.current}
                    onSolve={(n) => spent(open.slice(5), n)}
                    onClose={() => {
                      const id = open.slice(5);
                      // The first time, there's something to say afterwards.
                      if (p.flags.has(`with-${id}`) && !trusts(id, p.flags)) show(`npc:${id}`);
                      else close();
                    }}
                  />
                )}
                {open === "console" && <Console
                    onNotebook={() => show("people")}
                    onLoad={(n) => {
                      close();
                      world.current.set("fri", n);
                      world.current.swap("home");
                    }} p={p} onVisit={visit} />}
                {open === "box" && (
                  <PuzzleBox
                    solved={p.flags.has("case-box")}
                    onSolve={() => {
                      flag("tape-box");
                      flag("case-box");
                    }}
                    onEnter={() => {
                      flag("go-grave");
                      visit("grave");
                    }}
                  />
                )}
                {open === "name" && (
                  <VisitorsBook
                    solved={p.flags.has("case-name")}
                    onSolve={() => {
                      flag("tape-name");
                      flag("case-name");
                    }}
                  />
                )}
                {open === "dance" && (
                  <Dance
                    town={world.current}
                    onClose={close}
                    onSolve={() => {
                      flag("tape-mill");
                      flag("t5");
                    }}
                  />
                )}
                {open === "stance" && <Stance town={world.current} onClose={close} />}
                {trap >= 0 && (
                  <Trap
                    index={trap}
                    onClose={close}
                    onSolve={() => flag(`trap-${trap}`)}
                  />
                )}
              </div>
            </section>
          )}
        </>
      )}
      {Uji && LAB && ready && (
        <Suspense>
          <Uji
            world={world}
            progress={progress}
            p={p}
            quest={quest}
            goal={goal}
            playing={playing}
            start={() => start(false)}
            show={(id) => (setPage(null), show(id))}
            use={use}
            film={(id) => setReel({ id, done: () => {} })}
            spend={spend}
            lead={lead}
          />
        </Suspense>
      )}
    </div>
  );
}
