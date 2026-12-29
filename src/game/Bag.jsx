import { useEffect, useRef, useState } from "react";
import { carried, keepsakes, picture } from "./bag.js";
import { goodFor, lessons } from "./kit.js";
import { play } from "./sfx.js";
import { callOf } from "./talk.js";

const Picture = ({ thing }) => (
  <img src={picture(thing.art || thing.id)} alt="" width="28" height="28" />
);

// Everything he was given, and whose hands it came from.
const POCKETS = [
  ["sate", "sate", "Two sticks, wrapped tight", "From Bang Zul. Something to eat when a fight goes badly. Press Eat."],
  ["bread", "bread", "Theresa’s bread", "The heel of the loaf. Something to eat when a fight goes badly. Press Eat."],
  ["whiskas", "whiskas", "Whiskas, ocean fish", "For the red bowl at home."],
  ["plaster", "plaster", "A plaster, with a star on it", "From the nurse. It goes on first, and then I carry on. In a fight, press Plaster."],
  ["fishmeal", "fishball", "A fish ball, from Lyusha", "Something to eat when a fight goes badly. Press Eat."],
];
export default function Bag({ flags, vars, seen, onSeen, receipts, count }) {
  const loose = POCKETS.filter(([id]) => Number(vars?.[id]) > 0);
  const [tab, setTab] = useState("things");
  const [id, setId] = useState(null);
  const [n, setN] = useState(0);
  const [used, setUsed] = useState(null);
  const card = useRef(null);
  const all = carried(flags);
  // Opening the bag is what makes a new thing an old one.
  const fresh = useRef(all.filter((t) => !seen.includes(t.id)).map((t) => t.id));
  useEffect(() => {
    if (fresh.current.length) onSeen(all.map((t) => t.id));
  }, []);
  const now = all.filter((t) => t.now);
  const kept = all.filter((t) => !t.now);
  const thing = all.find((t) => t.id === id);
  const open = (t) => {
    play("cloth");
    setN(t.id === id ? n + 1 : 0);
    setUsed(null);
    setId(t.id);
    requestAnimationFrame(() => card.current?.scrollIntoView({ block: "nearest" }));
  };
  const grid = (list) => (
    <ul className="bag-grid">
      {list.map((t) => (
        <li key={t.id}>
          <button type="button" aria-pressed={t.id === id} onClick={() => open(t)}>
            <Picture thing={t} />
            <span>{t.name}</span>
            {fresh.current.includes(t.id) && <b>New</b>}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="bag">
      <p className="panel-place">Bag</p>
      <div className="bag-tabs" role="tablist" aria-label="What’s in the bag">
        {[
          ["things", `Things ${all.length}`],
          ["receipts", `Receipts ${count}`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => {
              play("tap");
              setTab(key);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "receipts" ? (
        receipts
      ) : (
        <>
          <h2 tabIndex={-1}>
            {all.length ? "What people gave me." : loose.length ? "Mostly things for the cat." : "Empty, for now."}
          </h2>
          <p className="panel-task">
            {all.length
              ? "Pick something up to have a look at it."
              : "People here give you things when you’ve helped them. Everything they hand you ends up in this bag."}
          </p>
          {thing && (
            <article className="bag-card" ref={card} aria-live="polite">
              <div className="bag-art">
                <Picture thing={thing} />
              </div>
              <div>
                <h3>{thing.name}</h3>
                <p className="bag-from">
                  {thing.to
                    ? `For ${callOf(thing.to, flags)}`
                    : thing.from
                      ? `From ${callOf(thing.from, flags)}`
                      : "I picked these myself"}
                  {". "}
                  {thing.note}
                </p>
                {goodFor(thing.id) && <p className="bag-good">{goodFor(thing.id)}</p>}
                {thing.says && <blockquote>“{thing.says}”</blockquote>}
                <p>{used ?? thing.looks[n % thing.looks.length]}</p>
                <div className="bag-do">
                  {thing.use && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        const [, sound, lines] = thing.use;
                        play(sound);
                        const k = lines.indexOf(used);
                        setUsed(lines[(k + 1) % lines.length]);
                      }}
                    >
                      {thing.use[0]}
                    </button>
                  )}
                  {thing.looks.length > 1 && (
                    <button
                      type="button"
                      className="btn-plain"
                      onClick={() => {
                        play("cloth");
                        setUsed(null);
                        setN(n + 1);
                      }}
                    >
                      Look closer
                    </button>
                  )}
                </div>
              </div>
            </article>
          )}
          {loose.length > 0 && (
            <>
              <h3 className="bag-head">In my coat pockets</h3>
              <ul className="bag-loose">
                {loose.map(([id, art, name, what]) => (
                  <li key={id}>
                    <Picture thing={{ id: art }} />
                    <span>
                      <b>{name}</b>
                      {Number(vars[id]) > 1 && <em> ×{vars[id]}</em>}
                      <p>{what}</p>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {lessons(flags).length > 0 && (
            <>
              <h3 className="bag-head">What I’ve been taught</h3>
              <ul className="bag-learned">
                {lessons(flags).map((l) => (
                  <li key={l.id}>
                    <b>{l.title}</b> <span>{l.from}</span>
                    <p>{l.what}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
          {now.length > 0 && (
            <>
              <h3 className="bag-head">To hand over</h3>
              {grid(now)}
            </>
          )}
          {kept.length > 0 && (
            <>
              <h3 className="bag-head">
                Mine to keep <span>{kept.length} of {keepsakes}</span>
              </h3>
              {grid(kept)}
            </>
          )}
        </>
      )}
    </div>
  );
}
