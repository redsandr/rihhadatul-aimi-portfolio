import { useState } from "react";
import { play } from "./sfx.js";
import { LONG, SORTS, STICKS, board, fault, inOrder } from "./skewers.js";

const RULES = "Big one at the point. Fat in the middle, never on an end. Never two the same side by side.";
const SAYS = {
  start: ["happy", "The first one you put on slides all the way down to your hand. Think about that."],
  rules: ["laughing", RULES],
  full: ["excited", "That’s the board empty! Show me!"],
  drips: ["calm", "This one’s got fat on the point. It drips, and then the coals jump at you. I’ll turn it round."],
  greasy: ["laughing", "Fat by the handle! They’ll drop it in the road! I’ll do that one."],
  thin: ["calm", "Little one at the point. That’s black before the rest is warm. I’ll swap it."],
  twins: ["curious", "Two the same next to each other. They stick, and there’s a raw bit in between. I’ll move one."],
  good: ["surprised", "... Every one of them. I’ve got nothing to do."],
  sorted: ["excited", "Thick ones first! So they’re all done together! YES!"],
  mixed: ["warm", "The thick ones go on first, they take longer. I’ll swap them over. It’s nothing."],
};
const Piece = ({ sort }) => <span className={`piece is-${sort}`} aria-hidden="true" />;
const told = (stick) => (stick.length ? `from the handle: ${stick.map((s) => SORTS[s].name).join(", ")}` : "empty");

export function Skewers({ town, onClose }) {
  const [left, setLeft] = useState(board);
  const [sticks, setSticks] = useState(() => Array.from({ length: STICKS }, () => []));
  const [now, setNow] = useState(0);
  const [says, setSays] = useState("start");
  // null while he's still building; then the order they go on the tray in.
  const [order, setOrder] = useState(null);
  const laid = order?.length === STICKS;
  const full = sticks.every((s) => s.length === LONG);

  const change = (stick) => setSticks(sticks.map((s, i) => (i === now ? stick : s)));
  const put = (sort) => {
    if (!left[sort] || sticks[now].length === LONG) return;
    const next = [...sticks[now], sort];
    play("put");
    setLeft({ ...left, [sort]: left[sort] - 1 });
    change(next);
    if (next.length < LONG) return;
    const open = sticks.findIndex((s, i) => i !== now && s.length < LONG);
    if (open < 0) setSays("full");
    else setNow(open);
  };
  const pull = () => {
    const stick = sticks[now];
    const sort = stick[stick.length - 1];
    play("pick");
    setLeft({ ...left, [sort]: left[sort] + 1 });
    change(stick.slice(0, -1));
  };
  const show = () => {
    const bad = sticks.map(fault).find(Boolean);
    play(bad ? "tap" : "good");
    setSays(bad || "good");
    setOrder([]);
  };
  const lay = (i) => {
    const next = [...order, i];
    play("plate");
    setOrder(next);
    if (next.length < STICKS) return;
    const sorted = inOrder(sticks, next);
    setSays(sorted ? "sorted" : "mixed");
    town.tableDone = { good: sticks.filter((s) => !fault(s)).length, sorted };
  };
  const [mood, words] = SAYS[says];
  return (
    <div className="at-table skewering">
      <p className="panel-place">Bang Zul’s kitchen</p>
      <h2 tabIndex={-1}>{laid ? "That’s tonight’s tray." : order ? "Which goes on the coals first?" : full ? "All four." : `Stick ${now + 1} of ${STICKS}`}</h2>
      <blockquote className="with-them" aria-live="polite">
        <img src={town.headOf("cook", mood)} alt="" />
        <p>{words}</p>
      </blockquote>
      <div className="sticks">
        {sticks.map((stick, i) => (
          <button
            type="button"
            key={i}
            className={`stick${!order && i === now ? " is-held" : ""}`}
            aria-pressed={order ? order.includes(i) : i === now}
            aria-label={`Stick ${i + 1}, ${told(stick)}${order?.includes(i) ? `, number ${order.indexOf(i) + 1} on the tray` : ""}`}
            disabled={Boolean(order?.includes(i))}
            onClick={() => (order ? lay(i) : (play("page"), setNow(i)))}
          >
            <i>{order?.includes(i) ? order.indexOf(i) + 1 : ""}</i>
            <span className="stick-wood">{stick.map((s, k) => <Piece key={k} sort={s} />)}</span>
          </button>
        ))}
      </div>
      {!order && (
        <div className="board-of">
          {Object.entries(left).map(([sort, n]) => (
            <button type="button" key={sort} disabled={!n || sticks[now].length === LONG} onClick={() => put(sort)} aria-label={`Put on a ${SORTS[sort].name}, ${n} left`}>
              <Piece sort={sort} />
              <b>{n}</b>
            </button>
          ))}
        </div>
      )}
      <div className="panel-foot">
        {laid ? (
          <button type="button" className="btn" onClick={onClose}>Give him the tray</button>
        ) : order ? (
          <button type="button" className="btn-dark" disabled={!order.length} onClick={() => setOrder([])}>Start the tray again</button>
        ) : (
          <>
            {full && <button type="button" className="btn" onClick={show}>Show him</button>}
            <button type="button" className="btn-dark" disabled={!sticks[now].length} onClick={pull}>Pull the last one off</button>
            {!full && <button type="button" className="btn-dark" onClick={() => setSays("rules")}>“Say it again?”</button>}
          </>
        )}
      </div>
    </div>
  );
}
