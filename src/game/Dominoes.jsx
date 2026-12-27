import { useEffect, useRef, useState } from "react";
import { play } from "./sfx.js";
import { TABLE, answer, deal, fits, lay, moves, pips, result } from "./dominoes.js";

const SPOTS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const Half = ({ n }) => (
  <span className="tile-half">
    {Array.from({ length: 9 }, (_, i) => <i key={i} className={SPOTS[n].includes(i) ? "on" : ""} />)}
  </span>
);
const Tile = ({ tile: [a, b], lying }) => (
  <span className={`tile${lying && a !== b ? " is-lying" : ""}`} aria-hidden="true"><Half n={a} /><Half n={b} /></span>
);
const any = (list) => list[Math.floor(Math.random() * list.length)];

export function Dominoes({ town, onClose }) {
  const id = town.across || "guard";
  const them = TABLE[id];
  const [g, setG] = useState(deal);
  const [mine, setMine] = useState(true);
  const [held, setHeld] = useState(null);
  const [says, setSays] = useState(them.hello);
  const [end, setEnd] = useState(null);
  const row = useRef(null);
  const first = useRef(null);
  const name = town.nameOf(id);
  const open = moves(g.mine, g.ends);

  useEffect(() => {
    const el = row.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [g.row.length]);

  // One tile further. Whoever's turn it was, it's the other one's now.
  const next = (now, whose) => {
    const over = result(now);
    setG(now);
    setHeld(null);
    if (!over) return setMine(whose);
    setEnd(over);
    setSays(over.how === "blocked" ? them.even : over.won ? them.won : them.lost);
    play(over.won ? "good" : "tap");
    town.across = id;
    town.tableDone = over;
  };
  useEffect(() => {
    if (mine || end) return;
    const [a, z] = them.think;
    const wait = setTimeout(() => {
      const m = answer(id, g);
      play(m ? "put" : "knock");
      if (!m) {
        setSays(any(them.pass));
        return next({ ...g, passed: g.passed + 1 }, true);
      }
      if (Math.random() < 0.45) setSays(any(them.lay));
      next({ ...lay(g, m.tile, m.side), theirs: g.theirs.filter((q) => q !== m.tile) }, true);
    }, (a + Math.random() * (z - a)) * 1000);
    return () => clearTimeout(wait);
  }, [mine, end, g]);

  const put = (tile, side) => {
    play("put");
    next({ ...lay(g, tile, side), mine: g.mine.filter((q) => q !== tile) }, false);
  };
  const take = (tile) => {
    const sides = fits(tile, g.ends);
    if (!mine || end || !sides.length) return;
    // Two places it could go: then he has to say which.
    if (sides.length > 1 && g.ends[0] !== g.ends[1]) return play("page"), setHeld(held === tile ? null : tile);
    put(tile, sides[0]);
  };
  const pass = () => {
    play("knock");
    setSays(any(them.you));
    next({ ...g, passed: g.passed + 1, lacks: [...new Set([...g.lacks, ...g.ends])] }, false);
  };
  const [mood, words] = says;
  return (
    <div className="at-table dominoes">
      <p className="panel-place">The long table</p>
      <h2 tabIndex={-1} ref={first}>
        {end ? (end.won ? "That’s mine." : "That’s theirs.") : !mine ? "Their turn." : held ? "Which end?" : open.length ? "My turn." : "Nothing fits."}
      </h2>
      <blockquote className="with-them" aria-live="polite">
        <img src={town.headOf(id, mood)} alt="" />
        <p>{words}</p>
      </blockquote>
      <div className="tile-hand is-theirs" aria-label={`${name} has ${g.theirs.length} tiles left`}>
        {g.theirs.map((q) => (end ? <Tile key={q.join()} tile={q} /> : <span key={q.join()} className="tile is-back" />))}
      </div>
      <div className="tile-row" ref={row} role="img" aria-label={g.ends ? `The row. Open ends: ${g.ends[0]} and ${g.ends[1]}` : "The table is empty"}>
        {g.row.map((q, i) => <Tile key={i} tile={q} lying />)}
      </div>
      <p className="tile-ends">{!g.ends ? "Nothing on the table yet." : g.ends[0] === g.ends[1] ? `Open: ${g.ends[0]} at both ends.` : `Open: ${g.ends[0]} on the left, ${g.ends[1]} on the right.`}</p>
      <div className="tile-hand">
        {g.mine.map((q) => (
          <button type="button" key={q.join()} className={`tile-take${held === q ? " is-held" : ""}`} disabled={!mine || Boolean(end) || !fits(q, g.ends).length} onClick={() => take(q)} aria-label={`${q[0]} and ${q[1]}`}>
            <Tile tile={q} />
          </button>
        ))}
      </div>
      <div className="panel-foot">
        {end ? (
          <button type="button" className="btn" onClick={onClose}>{end.how === "blocked" ? `I had ${pips(g.mine)}, they had ${pips(g.theirs)}. Get up` : "Get up"}</button>
        ) : held ? (
          <>
            <button type="button" className="btn tile-end" onClick={() => put(held, 0)}>On the left, by the {g.ends[0]}</button>
            <button type="button" className="btn tile-end" onClick={() => put(held, 1)}>On the right, by the {g.ends[1]}</button>
          </>
        ) : mine && !open.length ? (
          <button type="button" className="btn" onClick={pass}>Knock on the table</button>
        ) : (
          <button type="button" className="btn-dark" onClick={onClose}>Leave it there</button>
        )}
      </div>
    </div>
  );
}
