// Everything that tells the player what there is to do: the notice board, the
// missions list, the map, the tapes and the console.
import { useEffect, useRef, useState } from "react";
import { artworks, claims, receipts } from "./content.js";
import {
  cases,
  isDone,
  isOpen,
  lead,
  main,
  quests,
  questById,
  secrets,
  soundcloud,
  stepOf,
  tapes,
} from "./quests.js";
import { briefOf, fromOf, heard, lineOf, noted, noticed, taken, titleOf, wander } from "./heard.js";
import { isMet } from "./bonds.js";
import { whyHeld } from "./order.js";
import { folk, nameOf } from "./talk.js";
import { ART_SCENES } from "./town/art.js";
import { RECEIPTS, STOPS } from "./town/scenes.js";
import { whereabouts } from "./town/datang.js";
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
              <p>{briefOf(q, p)}</p>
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

// Its title unfolds it and folds it up again. Reading about something is not
// the same as asking to be led to it: that's what Follow is for.
function Mission({ q, p, tracked, only, gone, onFollow, onLead, onStop }) {
  const [wide, setWide] = useState(tracked);
  const step = stepOf(q, p);
  const count = step?.count?.(p);
  const at = typeof step.at === "function" ? step.at(p, "street") : step.at;
  return (
    <li className={tracked ? "mission is-tracked" : "mission"}>
      <div className="mission-head">
        <h4>
          <button
            type="button"
            aria-expanded={wide}
            onClick={() => setWide(!wide)}
          >
            {titleOf(q, p)}
          </button>
        </h4>
        {fromOf(q, p) && <em>{fromOf(q, p)}</em>}
        <Scare n={q.scare} />
        {tracked && <small>Following</small>}
      </div>
      {(wide || q === lead) && <p>{briefOf(q, p)}</p>}
      <p className="mission-step">
        {lineOf(q, p, step)}
        {count && (
          <b>
            {" "}
            {count[0]}/{count[1]}
          </b>
        )}
      </p>
      {at?.npc && gone(at.npc) && (
        <p className="fine">Not back yet. The dots lead to where they usually are.</p>
      )}
      <div className="go-list">
        {!only && (
          <button
            type="button"
            aria-label={`${tracked ? "Stop following" : "Follow"} ${titleOf(q, p)}`}
            onClick={() => (tracked ? onStop() : onFollow(q.id))}
          >
            {tracked ? "Stop following" : "Follow"}
          </button>
        )}
        <button
          type="button"
          className="is-visit"
          aria-label={`Take me there: ${titleOf(q, p)}`}
          onClick={() => onLead(q)}
        >
          Take me there
        </button>
      </div>
    </li>
  );
}
// `only` is an evening with one thing in it: the days, the way out after the
// cat, and Friday. There's nothing to choose, so nothing to press.
export function Missions({ p, track, only, paused, gone, onFollow, onLead, onStop, onOpen }) {
  const [hints, setHints] = useState({});
  const mine = only ? [only] : noted(p);
  const list = (all) =>
    all.map((q) => (
      <Mission
        key={q.id}
        q={q}
        p={p}
        tracked={q.id === track}
        only={Boolean(only)}
        gone={gone}
        onFollow={onFollow}
        onLead={onLead}
        onStop={onStop}
      />
    ));
  const own = mine.filter((q) => q === only || q === main || q.kind === "main");
  const said = mine.filter((q) => !own.includes(q) && taken(q, p));
  const word = mine.filter((q) => !own.includes(q) && !taken(q, p));
  const ended = only ? [] : quests.filter((q) => isDone(q, p) && heard(q, p));
  const back = paused && mine.find((q) => q.id === paused && q.id !== track);
  const lost = only ? null : wander(p);
  const up = only ? [] : noticed(p);
  // Why the next evening with one of the two isn’t here yet.
  const wait = only ? [] : [
    ...["t3-on", "t4-on", "t5-on"]
      .filter((flag, i) => p.flags.has(`t${i + 2}`))
      .map((flag) => ["There’s no hurry with Theresa. ", whyHeld(flag, p.flags)])
      .filter(([, w]) => w)
      .slice(0, 1),
    ...(p.flags.has("ciri-met") ? ["r2-on"] : [])
      .map((flag) => ["Ciri can wait a bit. ", whyHeld(flag, p.flags)])
      .filter(([, w]) => w)
      .slice(0, 1),
  ];
  const found = secrets.filter(([id]) => p.flags.has(id)).length;
  const got = tapes.filter(([id]) => p.flags.has(id)).length;
  return (
    <div>
      <p className="panel-place">Missions</p>
      <h2 tabIndex={-1}>What I’ve written down.</h2>
      <p className="panel-task">
        {only
          ? "One thing at a time."
          : "Nothing here runs out of time. Press Follow and gold dots will lead you there. Follow nothing, and you can just walk around."}
      </p>
      {back && (
        <>
          <h3 className="panel-sub">Where I left off</h3>
          <div className="go-list">
            <button type="button" className="is-visit" onClick={() => onFollow(back.id)}>
              Resume “{titleOf(back, p)}”
            </button>
          </div>
        </>
      )}
      {said.length > 0 && (
        <>
          <h3 className="panel-sub">I said I’d do this</h3>
          <ul className="missions">{list(said)}</ul>
        </>
      )}
      {(word.length > 0 || wait.length > 0) && (
        <>
          <h3 className="panel-sub">Things I’ve heard</h3>
          <ul className="missions">
            {list(word)}
            {wait.map(([who, w]) => (
              <li className="mission is-later" key={w.text}>
                {who}
                {w.text}
              </li>
            ))}
          </ul>
        </>
      )}
      {(up.length > 0 || lost) && (
        <>
          <h3 className="panel-sub">Who’s still up</h3>
          <ul className="missions">
            {up.map(({ q, who }) => {
              const table = who.startsWith("table:");
              const name = table ? "" : nameOf(who.slice(4), p.flags);
              return (
                <li className="mission" key={q.id}>
                  <p className="mission-step">{table ? "There are chairs out by the satay stall." : `${name}. I haven’t stopped to ask.`}</p>
                  <div className="go-list">
                    <button type="button" aria-label={`Follow: ${table ? "the chairs by the stall" : name}`} onClick={() => onFollow(q.id)}>
                      Follow
                    </button>
                    <button type="button" className="is-visit" aria-label={`Take me there: ${table ? "the satay stall" : name}`} onClick={() => onLead(q)}>
                      Take me there
                    </button>
                  </div>
                </li>
              );
            })}
            {lost && (
              <li className="mission">
                <p className="mission-step">Nobody’s asked me for anything. I could go and see who’s up.</p>
                <div className="go-list">
                  <button type="button" className="is-visit" onClick={() => onLead(lost)}>
                    Take a walk
                  </button>
                </div>
              </li>
            )}
          </ul>
        </>
      )}
      {!only && <h3 className="panel-sub">My own work</h3>}
      <ul className="missions">{list(own)}</ul>
      {ended.length > 0 && (
        <details className="mission-old">
          <summary>Finished</summary>
          <ul className="missions">
            {ended.map((q) => (
              <li className="mission is-done" key={q.id}>
                <div>
                  <h4>{q.title}</h4>
                  {q.from && <em>{q.from}</em>}
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
      <div className="go-list">
        <button type="button" onClick={() => onOpen("board")}>
          Read the notice board
        </button>
      </div>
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
  ["The lane", 765, 118, "visit", "lane"],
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
  ["lane", "The lane, up the steps"],
];
// Pak Ramli's round, written on the map for him.
function Log({ town, scene, flags }) {
  const who = whereabouts(town, scene).map((id) => nameOf(id, flags));
  return who.length > 0 && <p className="fine">Pak Ramli’s log: {who.join(", ")}.</p>;
}
export function MapPanel({ town, p, here, onVisit, onGo, onLead, onOpen }) {
  const [src] = useState(() => town.map());
  const [x] = useState(() => town.where());
  const box = useRef(null);
  const width = town.scenes.street.w;
  const mapped = p.flags.has("has-map");
  // Nobody has ever got to the mill on foot: the dots go to the television.
  const reach = (id) => (id === "mill" ? onLead({ scene: "mill" }) : onVisit(id));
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
                onClick={() => reach(id)}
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
              <p className="fine">All three pieces of the old map are in my pocket. Ciri will want to see them.</p>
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
          {PINS.filter(([, , , , to]) => to !== "lane" || p.flags.has("in-lane")).map(([name, px, py, kind, to]) => (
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
        {PLACES.filter(([id]) => id !== "lane" || p.flags.has("in-lane")).map(([id, name]) => {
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
              {p.flags.has("came-guard") && <Log town={town} scene={id} flags={p.flags} />}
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
                    onClick={() => reach(id)}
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
    "On the computer, behind the spreadsheet. Sebastian is at the end of the street. The house behind the fourth stall is his kind of house.",
  ],
  ["The Coffin of Andy and Leyley", "The other window on the computer. Andrew and Ashley are in flat 302."],
  ["Five Nights at Freddy’s", "Ask the night guard about his shift."],
  ["Hellraiser", "The courier has a box he’d like to lose."],
  ["Berserk", "A book, open and face down on the shelf. Something tall walks the field behind that box."],
  ["Monster", "The other book, face down as well. Read the archivist’s visitors’ book."],
];
// Who is where right now, and not where they were when he bought the game.
const shelfText = (name, text, p) =>
  name !== "The Witcher 3" || !p.flags.has("ciri-met")
    ? text
    : p.flags.has("r6") && !(p.vars?.fri > 0 && p.vars?.fri < 4)
      ? "She’s gone on. The field in the box is for her world too."
      : "Ciri’s out on my street. The field in the box is for her world too.";
export function Console({ p, onVisit, onLoad, onNotebook }) {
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
            <h3>Thursday, 2:14</h3>
            <p>
              The night the way it was, with everybody in it. It’s not on the
              disc any more. I wrote down who I didn’t get round to.
            </p>
            <button type="button" className="btn-dark" onClick={onNotebook}>
              Look in my notebook
            </button>
          </li>
        </ul>
      </div>
    );
  const out = p.flags.has("ciri-met");
  return (
    <div>
      <p className="panel-place">The console, still on</p>
      <h2 tabIndex={-1}>{out ? "Some of them got out." : "They’re all still in there."}</h2>
      <p className="panel-task">
        {out
          ? "I paused them all and went out to post a letter. Now there’s a woman with a sword on my street, and I’d rather not explain that to the guard."
          : "I paused them all and went out to post a letter. Nothing in here has stopped since."}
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
      <h3 className="panel-sub">Also in this room</h3>
      <dl className="shelf">
        {SHELF.map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{shelfText(name, text, p)}</dd>
          </div>
        ))}
      </dl>
      <p className="limit credits">
        This is fan work. Ashley and Andrew belong to Nemlei, Theresa and
        Henry to Warhorse Studios, Ciri to CD Projekt Red and Andrzej Sapkowski,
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
