// "What I didn't get round to": the page in the notebook that opens after the
// credits. See ingat.js for what it leads to.
import { useState } from "react";
import { THINKING, asked, before, guestOf, nextFor, unfinished } from "./ingat.js";
import { callOf } from "./talk.js";
import { copyOf, putAway, saved, think } from "./progress.js";

export function Unfinished({ town, p, onFollow }) {
  const here = p.flags.has(THINKING);
  const [stuck, setStuck] = useState(false);
  if (!here && !p.flags.has("fin")) return null;
  const list = here ? unfinished(saved(), saved()) : unfinished(saved(), copyOf());
  if (!list.length) return null;
  const go = (id) => {
    const q = nextFor(guestOf(id), p);
    if (here) {
      if (!q) return town.think("There’s something else first. I’d have had to ask around.");
      town.on.flag(asked(q));
      return onFollow(q.id);
    }
    // The copy starts from the last night before the letter, and keeps its place.
    const start = (copy) => {
      const state = copy || before(saved());
      const next = nextFor(guestOf(id), {
        done: new Set(state.done), receipts: new Set(state.receipts), flags: new Set(state.flags), vars: state.vars,
      });
      return { ...state, track: next?.id || null, flags: [...new Set([...state.flags, ...(next ? [asked(next)] : [])])] };
    };
    if (!think(start(copyOf()))) setStuck(true);
  };
  return (
    <section className="untold">
      <h3 className="page-head">What I didn’t get round to</h3>
      <p>
        {here
          ? "It’s the last night before the letter, and everybody’s still in. I’m only thinking it through. It doesn’t change how it went."
          : "They’ve gone home. I can still sit down and think how it would have gone. It doesn’t change how it went."}
      </p>
      <ul>
        {list.map((g) => {
          const names = [g.id, g.with].filter(Boolean).map((id) => callOf(id, p.flags));
          return (
            <li key={g.id}>
              <span className="heads">
                {[g.id, g.with].filter(Boolean).map((id) => (
                  <img key={id} src={town.headOf(id, "calm")} alt="" />
                ))}
              </span>
              <span>
                {g.begun && <strong>{names.join(" and ")}</strong>}
                <small>{g.text}</small>
              </span>
              {!g.over && (
                <button type="button" className="btn" onClick={() => go(g.id)} aria-label={`${here ? "Take me there" : g.begun ? "Go on from there" : "Say I’d asked"}: ${g.begun ? names.join(" and ") : g.text}`}>
                  {here ? "Take me there" : g.begun ? "Go on from there" : "Say I’d asked"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {here && (
        <button type="button" className="btn-dark" onClick={putAway}>
          Back to how it went
        </button>
      )}
      {stuck && <p role="status">This browser won’t let me keep a second save, so I can’t open it here.</p>}
    </section>
  );
}
