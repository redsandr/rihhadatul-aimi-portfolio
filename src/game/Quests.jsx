// Everything that tells the player what there is to do: the notice board, the
// missions list, the map, the tapes and the console.
import { useEffect, useRef, useState } from "react";
import { artworks, claims, receipts } from "./content.js";
import {
  cases,
  errands,
  favours,
  guests,
  isDone,
  isOpen,
  journey,
  main,
  seat,
  secrets,
  soundcloud,
  stepOf,
  tapes,
  theresa,
} from "./quests.js";
import { isMet } from "./bonds.js";
import { chapters, last } from "./after.js";
import { whyHeld } from "./order.js";
import { opening } from "./prologue.js";
import { folk } from "./talk.js";
import { ART_SCENES } from "./town/art.js";
import { RECEIPTS, STOPS } from "./town/scenes.js";
import { PLACES as LAND, worldMap } from "./town/wilds.js";
import { WORLD } from "./Trips.jsx";

const Scare = ({ n }) =>
  n ? (
    <span className="scare" role="img" aria-label={`Scare level ${n} of 3`}>
      {[1, 2, 3].map((i) => (
        <i key={i} className={i <= n ? "is-on" : ""} />
      ))}
      <small>{["", "uneasy", "creepy", "scary"][n]}</small>
    </span>
  ) : null;

export function Board({ p, onTake }) {
  return (
    <div>
      <p className="panel-place">The notice board</p>
      <h2 tabIndex={-1}>People need things checked.</h2>
      <p className="panel-task">
        Take any notice you like. These are the darker ones: dim rooms and
        tension, but no jumpscares, no flashing and no gore. Every place has a
        button to leave.
      </p>
      <ul className="notices">
        {cases.map((q) => {
          const done = isDone(q, p);
          const open = isOpen(q, p);
          const taken = p.flags.has(`go-${q.id}`);
          if (!open)
            return (
              <li key={q.id} className="notice is-under">
                <h3>Something is pinned underneath</h3>
                <p>
                  {q.needs
                    ? `Finish “${cases.find((c) => c.id === q.needs).title}” first.`
                    : "The ink’s still wet. Look again a bit later tonight."}
                </p>
              </li>
            );
          return (
            <li key={q.id} className={done ? "notice is-done" : "notice"}>
              <h3>{q.title}</h3>
              <Scare n={q.scare} />
              <p>{q.brief}</p>
              <p className="notice-from">{q.from}</p>
              {done ? (
                <strong className="ink-stamp">Closed</strong>
              ) : (
                <button
                  type="button"
                  className={taken ? "btn-plain" : "btn"}
                  onClick={() => onTake(q)}
                >
                  {taken ? "Follow this one" : "Take the notice"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Its title unfolds it and folds it up again. "Take me there" stays where it
// is, so a second tap can never land on it by accident.
function Mission({ q, p, tracked, onFollow, onLead }) {
  const [wide, setWide] = useState(tracked);
  const done = isDone(q, p);
  const step = stepOf(q, p);
  const count = step?.count?.(p);
  return (
    <li
      className={
        done ? "mission is-done" : tracked ? "mission is-tracked" : "mission"
      }
    >
      {done ? (
        <div>
          <h4>{q.title}</h4>
          {q.from && <em>{q.from}</em>}
        </div>
      ) : (
        <div className="mission-head">
          <h4>
            <button
              type="button"
              aria-expanded={wide}
              onClick={() => {
                if (!tracked) onFollow(q.id);
                setWide(!wide);
              }}
            >
              {q.title}
            </button>
          </h4>
          {q.from && <em>{q.from}</em>}
          <Scare n={q.scare} />
          {tracked && <small>Following</small>}
        </div>
      )}
      {!done && (
        <>
          {wide && <p>{q.brief}</p>}
          <p className="mission-step">
            {step.text}
            {count && (
              <b>
                {" "}
                {count[0]}/{count[1]}
              </b>
            )}
          </p>
          <div className="go-list">
            <button
              type="button"
              className="is-visit"
              onClick={() => onLead(q)}
            >
              Take me there
            </button>
          </div>
        </>
      )}
    </li>
  );
}
export function Missions({ p, track, onFollow, onLead, onOpen }) {
  const [hints, setHints] = useState({});
  const list = (all) =>
    all.map((q) => (
      <Mission
        key={q.id}
        q={q}
        p={p}
        tracked={q.id === track}
        onFollow={onFollow}
        onLead={onLead}
      />
    ));
  const later = chapters.filter((q) => isOpen(q, p));
  const hers = theresa.filter((q) => isOpen(q, p));
  const road = journey.filter((q) => isOpen(q, p));
  const asked = favours.filter((q) => isOpen(q, p));
  const taken = cases.filter((q) => p.flags.has(`go-${q.id}`));
  const found = secrets.filter(([id]) => p.flags.has(id)).length;
  const closed = cases.filter((q) => isDone(q, p)).length;
  const got = tapes.filter(([id]) => p.flags.has(id)).length;
  return (
    <div>
      <p className="panel-place">Missions</p>
      <h2 tabIndex={-1}>What’s left tonight.</h2>
      <p className="panel-task">
        Follow one and gold dots will lead you to it. You can switch whenever
        you like, and nothing here runs out of time.
      </p>
      <ul className="missions">
        {list(
          isOpen(last, p)
            ? [last]
            : isOpen(opening, p) && !isDone(opening, p)
              ? [opening, main]
              : [main],
        )}
      </ul>
      {later.length > 0 && (
        <>
          <h3 className="panel-sub">Tonight</h3>
          <ul className="missions">{list(later)}</ul>
        </>
      )}
      <h3 className="panel-sub">Theresa, at the mill</h3>
      <ul className="missions">
        {list(hers)}
        {hers.length < theresa.length && (
          <li className="mission is-later">
            {theresa.length - hers.length} more after this one
          </li>
        )}
        {["t3-on", "t4-on", "t5-on"]
          .filter((flag, i) => p.flags.has(`t${i + 2}`))
          .map((flag) => whyHeld(flag, p.flags))
          .filter(Boolean)
          .slice(0, 1)
          .map((w) => (
            <li className="mission is-later" key={w.text}>
              There’s no hurry with Theresa. {w.text}
            </li>
          ))}
      </ul>
      <h3 className="panel-sub">People from the console</h3>
      <ul className="missions">
        {list([...guests, ...(isOpen(seat, p) ? [seat] : [])].filter((q) => isOpen(q, p) || isDone(q, p)))}
        {["ciri-met", "r2-on", ...(p.flags.has("r5") ? ["r6-on"] : [])].map((flag) => whyHeld(flag, p.flags)).filter(Boolean).slice(0, 1).map((w) => (
          <li className="mission is-later" key={w.text}>
            Ciri: {w.text.toLowerCase().replace("theresa", "Theresa")}
          </li>
        ))}
      </ul>
      {road.length > 0 && (
        <>
          <h3 className="panel-sub">Ciri’s way home</h3>
          <ul className="missions">
            {list(road)}
            {road.length < journey.length && (
              <li className="mission is-later">
                {journey.length - road.length} more after this one
              </li>
            )}
          </ul>
        </>
      )}
      <h3 className="panel-sub">
        Favours, {favours.filter((q) => isDone(q, p)).length} of{" "}
        {favours.length} done
      </h3>
      <ul className="missions">
        {list(asked)}
        {asked.length < favours.length && (
          <li className="mission is-later">
            More people will ask as the night goes on
          </li>
        )}
      </ul>
      <h3 className="panel-sub">
        Cases, {closed} of {cases.length} closed
      </h3>
      <ul className="missions">{list(taken)}</ul>
      {taken.length < cases.length && (
        <div className="go-list">
          <button type="button" onClick={() => onOpen("board")}>
            Read the notice board
          </button>
        </div>
      )}
      <h3 className="panel-sub">Errands</h3>
      <ul className="missions">{list(errands)}</ul>
      <h3 className="panel-sub">
        People, {Object.keys(folk).filter((id) => isMet(id, p.flags)).length} of{" "}
        {Object.keys(folk).length} met
      </h3>
      <div className="go-list">
        <button type="button" onClick={() => onOpen("people")}>
          Notebook
        </button>
      </div>
      <h3 className="panel-sub">
        Tapes, {got} of {tapes.length} found
      </h3>
      <div className="go-list">
        <button type="button" onClick={() => onOpen("tapes")}>
          Open the tape box
        </button>
      </div>
      <h3 className="panel-sub">
        Secrets, {found} of {secrets.length} found
      </h3>
      <ul className="secrets">
        {secrets.map(([id, hint], i) => {
          const has = p.flags.has(id);
          return (
            <li key={id} className={has ? "is-found" : ""}>
              {has || hints[id] ? (
                <span>{hint}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => setHints({ ...hints, [id]: true })}
                >
                  Secret {i + 1}, show the hint
                </button>
              )}
              {has && <small>found</small>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ------------------------------------------------------------------- the map
const PINS = [
  ["Archive", 184, 150, "visit", "archive"],
  ["My place", 544, 150, "visit", "home"],
  ["Warung kopi", 928, 150, "visit", "warung"],
  ["Photo studio", 1216, 150, "go", "photo"],
  ["Mailbox", 470, 370, "go", "mail"],
  ["Notice board", 704, 215, "lead", { scene: "street", x: 704, y: 240 }],
  ["Sate stall", 780, 340, "go", "sate"],
  ["Flats", 1400, 150, "lead", { scene: "street", x: 1400, y: 226 }],
];
const PLACES = [
  ["street", "The street"],
  ["home", "My place"],
  ["gallery", "The gallery, behind my place"],
  ["archive", "Archive"],
  ["warung", "Warung kopi"],
];
export function MapPanel({ town, p, here, onVisit, onGo, onLead, onOpen }) {
  const [src] = useState(() => town.map());
  const [x] = useState(() => town.where());
  const box = useRef(null);
  const width = town.scenes.street.w;
  const mapped = p.flags.has("has-map");
  const pieces = ["m-1", "m-2", "m-3"].filter((id) => p.flags.has(id)).length;
  // Indoors, he is still somewhere on the big map.
  const spot = LAND[here] ? here : "street";
  useEffect(() => {
    const el = box.current;
    el.scrollLeft = (x / width) * el.scrollWidth - el.clientWidth / 2;
  }, []);
  return (
    <div>
      <p className="panel-place">Map</p>
      <h2 tabIndex={-1}>
        {mapped ? "Four roads and one long street." : "One street, a lot of doors."}
      </h2>
      {mapped ? (
        <div className="map is-land">
          <div>
            <img
              src={worldMap()}
              alt="Ciri’s map: town in the west, the forest north, the mill east, the hill south, and a crossroad between them"
            />
            {Object.entries(LAND).map(([id, { name, x, y }]) => (
              <button
                type="button"
                key={id}
                className={id === spot ? "is-here" : ""}
                style={{ left: `${x / 6}%`, top: `${y / 4}%` }}
                onClick={() => onVisit(id)}
              >
                {name}
                {id === spot && <small>You</small>}
              </button>
            ))}
          </div>
        </div>
      ) : (
        pieces > 0 && (
          <div className="go-list">
            {pieces === 3 ? (
              <button type="button" onClick={() => onOpen("mapfix")}>
                Put the old map back together
              </button>
            ) : (
              <p className="fine">
                {pieces} of 3 pieces of the old map are in my pocket.
              </p>
            )}
          </div>
        )
      )}
      <div className="map" ref={box}>
        <div>
          <img
            src={src}
            alt="The street seen from above, from the archive on the left to the flats on the right"
          />
          {PINS.map(([name, px, py, kind, to]) => (
            <button
              type="button"
              key={name}
              style={{
                left: `${(px / width) * 100}%`,
                top: `${(py / 476) * 100}%`,
              }}
              onClick={() =>
                kind === "visit"
                  ? onVisit(to)
                  : kind === "go"
                    ? onGo(to)
                    : onLead(to)
              }
            >
              {name}
            </button>
          ))}
          <span className="you" style={{ left: `${(x / width) * 100}%` }}>
            You
          </span>
        </div>
      </div>
      <ul className="place-list">
        {PLACES.map(([id, name]) => {
          const lost = receipts.filter(
            (r) => RECEIPTS[r.id][0] === id && !p.receipts.has(r.id),
          ).length;
          return (
            <li key={id}>
              <h3>
                {name}
                {here === id && <em>You’re here</em>}
              </h3>
              <p>
                {lost
                  ? `${lost} ${lost === 1 ? "receipt" : "receipts"} still lying around`
                  : "Every receipt picked up"}
              </p>
              <div className="go-list">
                {claims
                  .filter((c) => STOPS[c.id].scene === id)
                  .map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      className={p.done.has(c.id) ? "is-done" : ""}
                      onClick={() => onGo(c.id)}
                    >
                      {c.place}
                      {p.done.has(c.id) && <small>checked</small>}
                    </button>
                  ))}
                {id === "street" && (
                  <>
                    <button type="button" onClick={() => onGo("mail")}>
                      Mailbox: contact and CVs
                    </button>
                    <button type="button" onClick={() => onGo("photo")}>
                      Photo studio: my file
                    </button>
                  </>
                )}
                {id === "home" && (
                  <button type="button" onClick={() => onOpen("console")}>
                    Console: three other worlds
                  </button>
                )}
                {id === "gallery" &&
                  Object.entries(ART_SCENES).map(([file, to]) => (
                    <button type="button" key={to} onClick={() => onVisit(to)}>
                      {artworks.find((a) => a.file === file).name}
                    </button>
                  ))}
                {here !== id && (
                  <button
                    type="button"
                    className="is-visit"
                    onClick={() => onVisit(id)}
                  >
                    Walk in
                  </button>
                )}
              </div>
            </li>
          );
        })}
        {mapped &&
          WORLD.slice(1).map(([id, text]) => (
            <li key={id}>
              <h3>
                {LAND[id].name}
                {here === id && <em>You’re here</em>}
              </h3>
              <p>{text}</p>
              {here !== id && (
                <div className="go-list">
                  <button
                    type="button"
                    className="is-visit"
                    onClick={() => onVisit(id)}
                  >
                    Walk there
                  </button>
                </div>
              )}
            </li>
          ))}
      </ul>
    </div>
  );
}

// ------------------------------------------------------------------ the tapes
export function Tapes({ p, tape, onPlay }) {
  const found = tapes.filter(([id]) => p.flags.has(id)).length;
  return (
    <div>
      <p className="panel-place">The tape box</p>
      <h2 tabIndex={-1}>
        {found ? `${found} of ${tapes.length} tapes.` : "An empty tape box."}
      </h2>
      <p className="panel-task">
        These are my songs. I put them on SoundCloud as sebascast. In town you
        find them by closing cases and looking after people.
      </p>
      <ul className="tapes">
        {tapes.map(([id, title, url, from]) =>
          p.flags.has(id) ? (
            <li key={id}>
              <h3>{title}</h3>
              <p>{from}</p>
              <div className="go-list">
                <button
                  type="button"
                  aria-pressed={tape === id}
                  onClick={() => onPlay(tape === id ? null : id)}
                >
                  {tape === id ? "Take the tape out" : "Play here"}
                </button>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  Open on SoundCloud
                </a>
              </div>
            </li>
          ) : (
            <li key={id} className="is-missing">
              <h3>Missing tape</h3>
              <p>{from}</p>
            </li>
          ),
        )}
      </ul>
      <p className="fine">
        Playing a tape loads SoundCloud’s player. It keeps going after you close
        this, until you leave the room.{" "}
        <a href={soundcloud} target="_blank" rel="noopener noreferrer">
          Hear all of it on SoundCloud
        </a>
      </p>
    </div>
  );
}

// The tape deck stays on the page while he walks around the room. A phone may
// refuse to start sound inside another site's frame, so if nothing plays after
// a moment, SoundCloud's own button is shown to be pressed directly.
const PLAYER = "https://w.soundcloud.com";
export function Deck({ id, onPlaying, onStop }) {
  const frame = useRef(null);
  const [state, setState] = useState("loading");
  const [, title, url] = tapes.find(([t]) => t === id);
  const send = (method, value) =>
    frame.current?.contentWindow?.postMessage(
      JSON.stringify({ method, value }),
      PLAYER,
    );
  useEffect(() => {
    setState("loading");
    const hear = (e) => {
      if (e.origin !== PLAYER || e.source !== frame.current?.contentWindow)
        return;
      let method;
      try {
        method = JSON.parse(e.data).method;
      } catch {
        return;
      }
      if (method === "ready") {
        for (const name of ["play", "pause", "finish", "playProgress"])
          send("addEventListener", name);
        send("play");
      } else if (method === "play") setState("playing");
      else if (method === "playProgress")
        // A last bit of progress can still arrive after a pause.
        setState((s) => (s === "paused" ? s : "playing"));
      else if (method === "pause") setState("paused");
      else if (method === "finish") onStop();
    };
    window.addEventListener("message", hear);
    const timer = setTimeout(
      () => setState((s) => (s === "loading" ? "stuck" : s)),
      4500,
    );
    return () => {
      window.removeEventListener("message", hear);
      clearTimeout(timer);
    };
  }, [id]);
  useEffect(() => onPlaying(state === "playing"), [state]);
  return (
    <aside className={`deck is-${state}`} aria-label="Tape deck">
      <div className="deck-row">
        <span className="cassette" aria-hidden="true">
          <i />
          <i />
        </span>
        <p aria-live="polite">
          <strong>{title}</strong>
          <span>
            {
              {
                loading: "Rewinding",
                playing: "Playing",
                paused: "Paused",
                stuck: "Press the orange play button",
              }[state]
            }
          </span>
        </p>
        {(state === "playing" || state === "paused") && (
          <button
            type="button"
            onClick={() => {
              send(state === "playing" ? "pause" : "play");
              setState(state === "playing" ? "paused" : "playing");
            }}
          >
            {state === "playing" ? "Pause" : "Play"}
          </button>
        )}
        <button type="button" onClick={onStop}>
          Stop
        </button>
      </div>
      <iframe
        key={id}
        ref={frame}
        title={`${title} on SoundCloud`}
        allow="autoplay; encrypted-media"
        src={`${PLAYER}/player/?url=${encodeURIComponent(url)}&color=%23a8352a&auto_play=true&hide_related=true&show_comments=false&show_reposts=false&visual=false`}
      />
    </aside>
  );
}

// ---------------------------------------------------------------- the console
const DISCS = [
  [
    "mill",
    "A mill at night",
    "Theresa’s mill, from Kingdom Come: Deliverance. The place I go when it gets loud. She’ll ask if you’ve eaten.",
    0,
  ],
  [
    "ward",
    "The children’s ward",
    "Fran’s hospital, from Fran Bow. One room, two versions, and a cat who talks when it matters.",
    1,
  ],
  [
    "dungeon",
    "The dungeon",
    "Fear & Hunger. A torch, a coin, and a man in a cell. This game was never once sorry for me.",
    3,
  ],
];
const SHELF = [
  [
    "The Witcher 3",
    "The girl who’s always late. The field in the box is for her world too.",
  ],
  [
    "The Evil Within",
    "Sebastian is at the end of the street. The house behind the fourth stall is his kind of house.",
  ],
  ["The Coffin of Andy and Leyley", "Andrew and Ashley are in flat 302."],
  ["Five Nights at Freddy’s", "Ask the night guard about his shift."],
  ["Hellraiser", "The courier has a box he’d like to lose."],
  ["Berserk", "Something tall walks the field behind that box."],
  ["Monster", "Read the archivist’s visitors’ book."],
];
// Who is where right now, and not where they were when he bought the game.
const shelfText = (name, text, p) =>
  name !== "The Witcher 3" || !p.flags.has("ciri-met")
    ? text
    : p.flags.has("r6") && !(p.vars?.fri > 0 && p.vars?.fri < 4)
      ? "She’s gone on. The field in the box is for her world too."
      : "Ciri’s out on my street. The field in the box is for her world too.";
export function Console({ p, onVisit, onLoad }) {
  // Afterwards there is one disc in it, and one save.
  if (p.vars?.fri === 7)
    return (
      <div>
        <p className="panel-place">The console, saved</p>
        <h2 tabIndex={-1}>Theresa’s mill. Friday.</h2>
        <p className="panel-task">
          It isn’t paused any more. I can go in, but she’s gone on to the next
          morning, and that one isn’t in there.
        </p>
        <ul className="discs">
          <li>
            <h3>The mill</h3>
            <p>The wheel’s still turning.</p>
            <button type="button" className="btn" onClick={() => onVisit("mill")}>
              Go in
            </button>
          </li>
          <li>
            <h3>Load: Thursday, 2:14</h3>
            <p>
              The night the way it was, with everybody in it. For the missions I
              didn’t finish, or because I miss them.
            </p>
            <button type="button" className="btn-dark" onClick={() => onLoad(0)}>
              Load it
            </button>
          </li>
        </ul>
      </div>
    );
  return (
    <div>
      <p className="panel-place">The console, still on</p>
      <h2 tabIndex={-1}>Some of them got out.</h2>
      <p className="panel-task">
        I paused it and went out to post a letter. Now there’s a woman with a
        sword on my street, and I’d rather not explain that to the guard.
      </p>
      <ul className="discs">
        {DISCS.map(([id, title, text, scare]) => (
          <li key={id}>
            <h3>{title}</h3>
            <Scare n={scare} />
            <p>{text}</p>
            <button type="button" className="btn" onClick={() => onVisit(id)}>
              {p.flags.has(`in-${id}`) ? "Go back in" : "Go in"}
            </button>
          </li>
        ))}
      </ul>
      {p.flags.has("fin") && (
        <button type="button" className="btn" onClick={() => onLoad(7)}>
          Load: Friday afternoon
        </button>
      )}
      <h3 className="panel-sub">Also on the shelf</h3>
      <dl className="shelf">
        {SHELF.map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{shelfText(name, text, p)}</dd>
          </div>
        ))}
      </dl>
      <p className="limit credits">
        This is fan work. Ashley and Andrew belong to Nemlei, Theresa to
        Warhorse Studios, Ciri to CD Projekt Red and Andrzej Sapkowski,
        Sebastian Castellanos to Tango Gameworks and Bethesda, Fran and Mister
        Midnight to Killmonday Games, and Cahara to Miro Haverinen. The man
        with the big sword is Guts, from Kentaro Miura’s Berserk, and the doctor
        is Dr. Tenma, from Naoki Urasawa’s Monster. They’re drawn and written
        from scratch here, with nothing taken from the games or the books. None
        of their owners are connected to this site.
      </p>
    </div>
  );
}
