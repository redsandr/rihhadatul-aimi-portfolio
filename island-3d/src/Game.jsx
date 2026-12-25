import { useEffect, useRef, useState } from "react";
import {
  claimById,
  claims,
  media,
  receipts,
  remarks,
  sebasLines,
} from "./content.js";
import { ContactBlock, Evidence, Resumes } from "./Evidence.jsx";
import { IslandMap } from "./IslandMap.jsx";
import { ProfilePanel } from "./Profile.jsx";
import { puzzles } from "./puzzles.jsx";
import { useProgress } from "./progress.js";
import { engine, isMuted, play, setMuted, unlock } from "./sfx.js";
import { World } from "./world/World.js";

const total = claims.length;
const receiptById = Object.fromEntries(receipts.map((r) => [r.id, r]));
const glyphs = {
  ledger:
    "M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0ZM12 5.5V19",
  fskill:
    "M9.5 4.5a2.5 2.5 0 1 1 5 0c0 2-1.2 2.8-1.2 5.5H17a2 2 0 0 1 2 2v3H5v-3a2 2 0 0 1 2-2h3.7c0-2.7-1.2-3.5-1.2-5.5ZM6 19h12",
  rag: "M5 4h14v16H5ZM5 12h14M10 8h4M10 16h4",
  cognifi:
    "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5ZM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3v3M12.5 3v3",
  gallery: "M4 5h16v14H4ZM4 16l4.5-4.5L12 15l3-3 5 4.5M15.5 9h.01",
  sate: "M4 20 20 4M7 14l3 3M10 11l3 3M13 8l3 3",
  lighthouse:
    "M9.5 8h5L16 20H8ZM10 8V5l2-1.5L14 5v3M3 5l4 1M21 5l-4 1M8.8 14h6.4",
};
function Glyph({ id }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={glyphs[id]} />
    </svg>
  );
}

function StampMark({ children }) {
  return (
    <div className="stamp-mark" aria-hidden="true">
      <span>{children}</span>
    </div>
  );
}

function ClaimPanel({ claim, progress, onChecked }) {
  const already = progress.done.includes(claim.id);
  const [view, setView] = useState(already ? "evidence" : "puzzle");
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const [fresh, setFresh] = useState(false);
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

function LighthousePanel({ progress, onGo }) {
  const done = progress.done.length;
  const left = claims.filter((c) => !progress.done.includes(c.id));
  const skipped =
    done - progress.done.filter((id) => progress.solved.includes(id)).length;
  return (
    <div>
      <p className="panel-place">Lighthouse</p>
      {left.length ? (
        <>
          <h2 tabIndex={-1}>
            {done === 0
              ? "No opinion yet."
              : `${done} of ${total} claims checked.`}
          </h2>
          <p className="panel-task">
            The light comes on when every claim has been checked. You can still
            take a CV or write to me now.
          </p>
          <ul className="go-list">
            {left.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => onGo(c.id)}>
                  <Glyph id={c.id} />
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
            You also audited me on my own island, so please get a second source.
            Read the code, or ask me for a reference.
          </p>
        </>
      )}
      <h3 className="panel-sub">Write to me</h3>
      <ContactBlock />
      <h3 className="panel-sub">Take a CV</h3>
      <Resumes />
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
        Each receipt on the island is a job, a degree or something I wrote.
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

function Dialogue({ first, onClose, onRead, onGo, onProfile }) {
  const [node, setNode] = useState(first);
  const box = useRef(null);
  useEffect(
    () => box.current?.querySelector("button")?.focus({ preventScroll: true }),
    [node],
  );
  const line = sebasLines[node];
  const choose = (target) => {
    play("tap");
    if (target === "@read") onRead();
    else if (target === "@lighthouse") onGo("lighthouse");
    else if (target === "@profile") onProfile();
    else setNode(target);
  };
  return (
    <section
      className="dialogue"
      role="dialog"
      aria-label="Talking to Sebas"
      ref={box}
    >
      <img
        src={media("portrait.webp")}
        alt="Sebas in a black suit, in front of a red ID photo backdrop"
      />
      <div>
        <strong>Sebas</strong>
        <p aria-live="polite">{line.text}</p>
        <div className="dialogue-options">
          {line.options.map(([target, label]) => (
            <button type="button" key={target} onClick={() => choose(target)}>
              {label}
            </button>
          ))}
          <button type="button" className="is-end" onClick={onClose}>
            {first === "finished" ? "Bye, Sebas" : "Start checking"}
          </button>
        </div>
      </div>
    </section>
  );
}

const verbs = {
  sebas: "Talk to Sebas",
  lighthouse: "Visit the lighthouse",
  bike: "Ride the electric motorbike",
};
// Panels that aren't a stand of their own, and where the camera goes for them.
const views = { receipts: null, profile: "sebas" };

export default function Game({ onRead, onFail }) {
  const canvas = useRef(null);
  const world = useRef(null);
  const panel = useRef(null);
  const progress = useProgress();
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(null);
  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState(null);
  const [hint, setHint] = useState(false);
  const [riding, setRiding] = useState(false);
  const [remark, setRemark] = useState(null);
  const tick = useRef(null);
  const [muted, mute] = useState(isMuted);
  const touch = useRef(window.matchMedia("(pointer: coarse)").matches).current;
  const finished = progress.done.length === total;

  const live = useRef({});
  live.current = { near, open, playing, riding };
  const show = (id) => {
    play("paper");
    setHint(false);
    setToast(null);
    setRemark((r) => (r?.shown ? null : r));
    setOpen(id);
  };
  const use = (id) => (id === "bike" ? world.current?.mount() : show(id));
  const close = () => {
    setOpen(null);
    setRemark((r) => r && { ...r, shown: true });
    canvas.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    document.title = "Rihhadatul Aimi | Accounting, AI and 3D";
    let gone = false;
    const wait = Promise.race([
      document.fonts.load('40px "Bagel Fat One"'),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
    wait.finally(() => {
      if (gone) return;
      try {
        world.current = new World(canvas.current, {
          media,
          reduced: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches,
          on: {
            ready: () => setReady(true),
            near: setNear,
            arrive: show,
            sound: play,
            engine,
            ride: setRiding,
            tick: (...where) => tick.current?.(...where),
            lost: onFail,
            receipt: (id) => {
              play("paper");
              progress.add("receipts", id);
              setToast({ id, at: Date.now() });
            },
          },
        });
        if (import.meta.env.DEV) window.__world = world.current;
        sync();
      } catch (error) {
        console.error(error);
        onFail();
      }
    });
    return () => {
      gone = true;
      world.current?.dispose();
      world.current = null;
    };
  }, []);

  const sync = () => {
    const w = world.current;
    if (!w) return;
    w.setProgress(new Set(progress.done), total, finished);
    w.setReceipts(new Set(progress.receipts));
  };
  useEffect(sync, [progress.done, progress.receipts, finished]);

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
      if (!playing)
        w.setInset(narrow ? 0 : -vw * 0.262, narrow ? vh * 0.24 : 0);
      else if (open === "sebas") w.setInset(0, vh * 0.14);
      else if (open)
        w.setInset(
          narrow ? 0 : Math.min(560, vw * 0.46) / 2,
          narrow ? vh * 0.34 : 0,
        );
      else w.setInset(0, 0);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [playing, open, ready]);

  useEffect(() => {
    const view = open in views ? views[open] : open;
    world.current?.focus(view);
    if (open && !view) world.current?.keys.clear();
    if (open && open !== "sebas")
      panel.current?.querySelector("h2")?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5200);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!remark?.shown) return;
    const timer = setTimeout(() => setRemark(null), 7500);
    return () => clearTimeout(timer);
  }, [remark]);
  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), 9000);
    return () => clearTimeout(timer);
  }, [hint]);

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
      if (
        now.near &&
        (e.code === "KeyE" || (e.key === "Enter" && !onControl))
      ) {
        e.preventDefault();
        use(now.near);
      } else if (now.riding && e.code === "KeyE") world.current?.dismount();
      if (e.code === "KeyM") toggleSound();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const toggleSound = () => {
    const next = !isMuted();
    setMuted(next);
    mute(next);
    unlock();
  };
  const start = (again) => {
    unlock();
    if (again) progress.reset();
    setPlaying(true);
    setHint(true);
    world.current.setMode("play");
    canvas.current.focus({ preventScroll: true });
  };
  const leave = () => {
    setOpen(null);
    setPlaying(false);
    setHint(false);
    setToast(null);
    setRemark(null);
    world.current?.focus(null);
    world.current?.setMode("title");
  };
  const go = (id) => {
    unlock();
    setHint(false);
    if (open === id) return;
    setOpen(null);
    setRemark((r) => r && { ...r, shown: true });
    world.current?.focus(null);
    world.current?.travel(id);
  };

  const claim = claimById[open];
  const started = progress.done.length > 0 || progress.receipts.length > 0;
  const gained = toast && receiptById[toast.id];

  return (
    <div
      className={`game ${playing ? "is-playing" : "is-title"} ${progress.done.length >= 4 ? "is-dusk" : ""}`}
    >
      <canvas
        ref={canvas}
        tabIndex={playing ? 0 : -1}
        aria-label="A small 3D island. Walk with the arrow keys and press E at a stand, or use the list of stands."
      />

      {!playing && (
        <main className="title">
          <h1>Audit me.</h1>
          <p>
            I’m Rihhadatul “Sebas” Aimi. I keep books, build AI tools and make
            3D art. This island holds six claims about my work. Walk around and
            check the evidence.
          </p>
          <div className="title-actions">
            <button
              type="button"
              className="btn btn-big"
              disabled={!ready}
              onClick={() => start(false)}
            >
              {!ready
                ? "Building the island"
                : finished
                  ? "Back to the island"
                  : started
                    ? `Continue, ${progress.done.length} of ${total} checked`
                    : "Start the audit"}
            </button>
            <a className="btn-plain" href="#/read">
              Read it as a page
            </a>
            {started && ready && (
              <button
                type="button"
                className="btn-plain"
                onClick={() => start(true)}
              >
                Start over
              </button>
            )}
          </div>
        </main>
      )}

      {playing && (
        <>
          <header className="hud-top">
            <button type="button" className="hud-name" onClick={leave}>
              Sebas<span className="wide-only"> Aimi</span>
            </button>
            <div>
              <button
                type="button"
                className="chip"
                onClick={() =>
                  open === "receipts" ? close() : show("receipts")
                }
                aria-expanded={open === "receipts"}
              >
                Receipts {progress.receipts.length}/{receipts.length}
              </button>
              <button
                type="button"
                className="chip"
                onClick={toggleSound}
                aria-pressed={!muted}
              >
                {muted ? "Sound off" : "Sound on"}
              </button>
              <a className="chip" href="#/read">
                <span className="wide-only">Reading page</span>
                <span className="narrow-only">Read</span>
              </a>
            </div>
          </header>

          <nav
            className={`hud-claims ${open ? "is-tucked" : ""}`}
            aria-label="Stands on the island"
          >
            {claims.map((c) => {
              const done = progress.done.includes(c.id);
              return (
                <button
                  type="button"
                  key={c.id}
                  className={done ? "is-done" : ""}
                  onClick={() => go(c.id)}
                  aria-label={`${c.place}${done ? ", checked" : ""}`}
                >
                  <i>
                    <Glyph id={c.id} />
                  </i>
                  <span>{c.place}</span>
                </button>
              );
            })}
            <button
              type="button"
              className={finished ? "is-lit" : ""}
              onClick={() => go("lighthouse")}
              aria-label="Lighthouse, contact and CVs"
            >
              <i>
                <Glyph id="lighthouse" />
              </i>
              <span>Contact and CVs</span>
            </button>
          </nav>

          {!open && (
            <div className="hud-center">
              {near ? (
                <button
                  type="button"
                  className="prompt"
                  onClick={() => use(near)}
                >
                  {!touch && <kbd>E</kbd>}
                  {verbs[near] ||
                    `Open the ${claimById[near].place.toLowerCase()}`}
                </button>
              ) : riding ? (
                <button
                  type="button"
                  className="prompt is-quiet"
                  onClick={() => {
                    world.current?.dismount();
                    canvas.current?.focus({ preventScroll: true });
                  }}
                >
                  {!touch && <kbd>E</kbd>}
                  Get off
                </button>
              ) : hint ? (
                <p className="hint">
                  {touch
                    ? "Tap the ground to walk, or hold to keep going. Sebas is by the red backdrop, and the motorbike is yours to use."
                    : "Walk with WASD or the arrow keys, or click the ground. Space jumps. Sebas is by the red backdrop, and the motorbike is yours to use."}
                </p>
              ) : null}
            </div>
          )}

          {!open && <IslandMap progress={progress} tick={tick} />}

          <div className="toast-zone" aria-live="polite">
            {remark?.shown && !open && !gained && (
              <div className="remark" key={remark.id}>
                <img src={media("portrait.webp")} alt="" />
                <p>
                  <strong>Sebas</strong>
                  {remarks[remark.id]}
                </p>
              </div>
            )}
            {gained && !open && (
              <div className="toast" key={toast.at}>
                <span>{gained.when}</span>
                <strong>{gained.title}</strong>
                <p>{gained.org}</p>
                {progress.receipts.length === receipts.length && (
                  <p>That was the last receipt.</p>
                )}
              </div>
            )}
          </div>

          {open === "sebas" && (
            <Dialogue
              first={
                finished
                  ? "finished"
                  : progress.done.length
                    ? "halfway"
                    : "hello"
              }
              onClose={close}
              onRead={onRead}
              onGo={go}
              onProfile={() => show("profile")}
            />
          )}

          {open && open !== "sebas" && (
            <section
              className="panel"
              role="dialog"
              aria-label={
                claim?.place ||
                { receipts: "Receipts", profile: "File on Sebas" }[open] ||
                "Lighthouse"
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
                    claim={claim}
                    progress={progress}
                    onChecked={(id) => {
                      progress.add("done", id);
                      setRemark({ id, shown: false });
                    }}
                  />
                )}
                {open === "lighthouse" && (
                  <LighthousePanel progress={progress} onGo={go} />
                )}
                {open === "profile" && <ProfilePanel />}
                {open === "receipts" && <ReceiptsPanel progress={progress} />}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
