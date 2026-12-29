import { useEffect, useRef, useState } from "react";
import { media, witchPasses } from "./content.js";
import { play } from "./sfx.js";

const rupiah = (n) =>
  `${n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("en-US")}`;

function useSolve(solved, onSolve) {
  const fired = useRef(false);
  useEffect(() => {
    if (!solved || fired.current) return;
    fired.current = true;
    play("good");
    onSolve?.();
  }, [solved]);
}

function Note({ note }) {
  return (
    <p
      className={`puzzle-note ${note?.ok === false ? "is-bad" : ""}`}
      aria-live="polite"
    >
      {note?.text}
    </p>
  );
}

// --- Books ---------------------------------------------------------------
// Two weeks of a satay stall, the way the bank tells it and the way he does.
const bankRows = [
  { id: "b1", day: "02 Nov", name: "Sales, week 1", amount: 2500000 },
  { id: "b2", day: "05 Nov", name: "Beef", amount: -1400000 },
  { id: "b3", day: "09 Nov", name: "Charcoal", amount: -185000 },
  { id: "b4", day: "12 Nov", name: "Sales, week 2", amount: 2870000 },
  { id: "b5", day: "14 Nov", name: "Bank fee", amount: -6500, find: "fee" },
];
const ledgerRows = [
  { id: "l1", day: "02 Nov", name: "Sales, week 1", amount: 2500000 },
  { id: "l2", day: "05 Nov", name: "Beef", amount: -1400000 },
  { id: "l3", day: "09 Nov", name: "Charcoal", amount: -185000, find: "copy" },
  { id: "l4", day: "09 Nov", name: "Charcoal", amount: -185000, find: "copy" },
  { id: "l5", day: "12 Nov", name: "Sales, week 2", amount: 2780000, find: "digits", fixed: 2870000 },
];
const finds = {
  copy: {
    delta: 185000,
    text: "Written down twice. One bag of charcoal is reversed.",
  },
  digits: {
    delta: 90000,
    text: "Two digits were swapped: 2,780,000 should be 2,870,000. A gap that divides by nine is the usual clue.",
  },
  fee: {
    delta: -6500,
    text: "The bank charged a fee nobody wrote down. Now it’s in the book.",
  },
};
const startGap = 268500;

function useCount(target) {
  const [value, setValue] = useState(target);
  const shown = useRef(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    const from = shown.current;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.max(0, Math.min(1, (now - start) / 500));
      shown.current = Math.round(from + (target - from) * (1 - (1 - t) ** 3));
      setValue(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export function LedgerPuzzle({ onSolve }) {
  const [found, setFound] = useState([]);
  const [note, setNote] = useState(null);
  const [wrong, setWrong] = useState(null);
  const gap = startGap - found.reduce((sum, f) => sum + finds[f].delta, 0);
  const shown = useCount(gap);
  useSolve(found.length === 3, onSolve);
  const pick = (row) => {
    if (row.find && !found.includes(row.find)) {
      play("tap");
      setFound([...found, row.find]);
      setNote({ ok: true, text: finds[row.find].text });
    } else if (!row.find) {
      play("bad");
      setWrong(row.id);
      setTimeout(() => setWrong(null), 400);
      setNote({
        ok: false,
        text: `${row.name} on ${row.day} matches on both sides.`,
      });
    }
  };
  const list = (title, rows) => (
    <div className="books-side">
      <h3>{title}</h3>
      {rows.map((row) => {
        const fixed = row.find && found.includes(row.find);
        const struck = fixed && row.id === "l4";
        const amount = (fixed && row.fixed) || row.amount;
        const mark = fixed && row.id !== "l3";
        return (
          <button
            type="button"
            key={row.id}
            className={`book-row ${mark ? "is-found" : ""} ${struck ? "is-struck" : ""} ${wrong === row.id ? "is-wrong" : ""}`}
            aria-disabled={fixed || undefined}
            onClick={() => pick(row)}
          >
            <span>
              {row.name} <small>{row.day}</small>
            </span>
            <b>{rupiah(amount)}</b>
          </button>
        );
      })}
      {title === "His book" && found.includes("fee") && (
        <div className="book-row is-found is-new">
          <span>
            Bank fee <small>14 Nov</small>
          </span>
          <b>{rupiah(-6500)}</b>
        </div>
      )}
    </div>
  );
  return (
    <div className="puzzle">
      <p className={`gap ${gap === 0 ? "is-zero" : ""}`}>
        <span>Difference</span>
        <strong>Rp{rupiah(shown)}</strong>
        <span>{found.length} of 3 found</span>
      </p>
      <div className="books">
        {list("Bank", bankRows)}
        {list("His book", ledgerRows)}
      </div>
      <Note note={note} />
    </div>
  );
}

// --- fskill --------------------------------------------------------------
const proposals = [
  {
    title: "Reverse the second sale of 14 May",
    source: "Ledger rows 41 and 42 share receipt KW-118",
    test: ["Rp480,000", "Rp0"],
    approve: true,
    after:
      "Approved. The source rows show the duplicate and the test closes the gap.",
    miss: "Look again. The two rows share one receipt number, and the test reaches zero.",
  },
  {
    title: "Add Rp1,250,000 to cash so it balances",
    source: "None given",
    test: ["Rp1,250,000", "Rp0"],
    approve: false,
    after:
      "Sent back. It reaches zero because the number was chosen to. Without a source, that’s a plug.",
    miss: "It does balance, but nothing says why. A zero without a source proves nothing.",
  },
  {
    title: "Record the Rp15,000 bank fee as income",
    source: "Bank statement row 18",
    test: ["Rp15,000", "Rp30,000"],
    approve: false,
    after:
      "Sent back. The source is real, but it’s posted the wrong way round and the gap doubled.",
    miss: "The source is there, but check the test. The difference got bigger.",
  },
];

export function FskillPuzzle({ onSolve }) {
  const [step, setStep] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const [note, setNote] = useState(null);
  const [done, setDone] = useState(false);
  useSolve(done, onSolve);
  const item = proposals[step];
  const decide = (approve) => {
    if (approve === item.approve) {
      setVerdict(approve ? "approved" : "returned");
      play("stamp");
      setNote({ ok: true, text: item.after });
      if (step === proposals.length - 1) setDone(true);
    } else {
      play("bad");
      setNote({ ok: false, text: item.miss });
    }
  };
  return (
    <div className="puzzle">
      <p className="puzzle-count">
        Correction {step + 1} of {proposals.length}
      </p>
      <div className="slip" key={step}>
        <h3>{item.title}</h3>
        <dl>
          <div>
            <dt>Source</dt>
            <dd>{item.source}</dd>
          </div>
          <div>
            <dt>Difference, tested on a copy</dt>
            <dd>
              {item.test[0]} <span aria-label="becomes">→</span> {item.test[1]}
            </dd>
          </div>
        </dl>
        {verdict && (
          <span className={`ink-stamp is-${verdict}`} aria-hidden="true">
            {verdict === "approved" ? "Approved" : "Sent back"}
          </span>
        )}
      </div>
      <Note note={note} />
      {verdict ? (
        !done && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              play("tap");
              setStep(step + 1);
              setVerdict(null);
              setNote(null);
            }}
          >
            Next correction
          </button>
        )
      ) : (
        <div className="choices choices-2">
          <button type="button" className="choice" onClick={() => decide(true)}>
            Approve
          </button>
          <button
            type="button"
            className="choice"
            onClick={() => decide(false)}
          >
            Send back
          </button>
        </div>
      )}
    </div>
  );
}

// --- Filings -------------------------------------------------------------
const filing = [
  "Net sales in Europe decreased 4.1% compared with the prior year.",
  "The decrease was mainly due to unfavorable currency movements, partly offset by higher prices.",
  "Unit volume was broadly flat across the region.",
  "We opened two distribution centers during the third quarter.",
  "Research spending rose as three programs moved into later stages.",
];
const statements = [
  {
    text: "European sales fell mostly because of exchange rates.",
    answer: 1,
    hint: "Look for the sentence that gives a cause, not just the fall.",
  },
  {
    text: "The company added two distribution centers.",
    answer: 3,
    hint: "It’s there almost word for word.",
  },
  {
    text: "Margins will recover next year.",
    answer: null,
    hint: "That sentence doesn’t say anything about next year.",
  },
];

export function RagPuzzle({ onSolve }) {
  const [step, setStep] = useState(0);
  const [proof, setProof] = useState({});
  const [note, setNote] = useState(null);
  const done = step === statements.length;
  useSolve(done, onSolve);
  const answer = (index) => {
    const item = statements[step];
    if (index === item.answer) {
      play("tap");
      if (index !== null) setProof({ ...proof, [index]: step + 1 });
      setNote({
        ok: true,
        text:
          index === null
            ? "Refused. The filing never says it, so the reader shouldn’t see it."
            : "Backed by the filing.",
      });
      setStep(step + 1);
    } else {
      play("bad");
      setNote({
        ok: false,
        text:
          index === null
            ? "Don’t refuse yet. One sentence does say this."
            : item.hint,
      });
    }
  };
  return (
    <div className="puzzle">
      <ol className="statements">
        {statements.map((s, i) => (
          <li
            key={s.text}
            className={i === step ? "is-now" : i < step ? "is-done" : ""}
            aria-current={i === step ? "step" : undefined}
          >
            <span>{s.text}</span>
            <b>{i < step ? (s.answer === null ? "Refused" : "Sourced") : ""}</b>
          </li>
        ))}
      </ol>
      <div className="filing">
        <h3>From a made-up annual report</h3>
        <p>
          {filing.map((line, i) => (
            <button
              type="button"
              key={line}
              className={proof[i] ? "is-proof" : ""}
              disabled={done}
              onClick={() => answer(i)}
            >
              {line}
              {proof[i] && <sup>{proof[i]}</sup>}
            </button>
          ))}
        </p>
      </div>
      <Note note={note} />
      {!done && (
        <button
          type="button"
          className="choice choice-wide"
          onClick={() => answer(null)}
        >
          Refuse it: no source
        </button>
      )}
    </div>
  );
}

// --- Investors -----------------------------------------------------------
const biases = ["FOMO", "Loss aversion", "Confirmation bias", "No bias"];
const posts = [
  {
    parts: [
      "Udah naik 18% dari kemarin, ",
      ["masih sempet ga"],
      " ya? ",
      ["Takut ketinggalan"],
      ".",
    ],
    gloss:
      "It’s up 18% since yesterday. Is there still time? I’m scared of missing it.",
    answer: "FOMO",
    why: "The price already moved, and the worry is about being left behind.",
  },
  {
    parts: [
      "Udah minus 40%, tapi ",
      ["sayang kalau dijual"],
      " sekarang. ",
      ["Tunggu balik modal"],
      " dulu.",
    ],
    gloss:
      "Down 40%, but it’d be a waste to sell now. I’ll wait until I break even.",
    answer: "Loss aversion",
    why: "The plan depends on the purchase price, which the market doesn’t know about.",
  },
  {
    parts: [
      "PER 12x, laba naik 6% setahun. Saya tunggu laporan kuartal berikutnya.",
    ],
    gloss:
      "P/E is 12, earnings are up 6% on the year. I’ll wait for the next quarterly report.",
    answer: "No bias",
    why: "Numbers and patience. A detector that flags this one is a bad detector.",
  },
  {
    parts: [
      ["Tuh kan"],
      ", sahamnya bagus. ",
      ["Yang bilang jelek"],
      " pasti belum baca, ",
      ["skip aja"],
      ".",
    ],
    gloss:
      "See, it’s a good stock. Anyone who says otherwise hasn’t read up. Skip them.",
    answer: "Confirmation bias",
    why: "Good news counts, and everyone who disagrees gets skipped.",
  },
];

export function CognifiPuzzle({ onSolve }) {
  const [step, setStep] = useState(0);
  const [right, setRight] = useState(false);
  const [tried, setTried] = useState([]);
  const [note, setNote] = useState(null);
  const post = posts[step];
  const last = step === posts.length - 1;
  useSolve(last && right, onSolve);
  const guess = (bias) => {
    if (bias === post.answer) {
      play("tap");
      setRight(true);
      setNote({ ok: true, text: post.why });
    } else {
      play("bad");
      setTried([...tried, bias]);
      setNote({
        ok: false,
        text: `Not ${bias === "No bias" ? "clean" : bias.toLowerCase().replace("fomo", "FOMO")}. Read it once more.`,
      });
    }
  };
  return (
    <div className="puzzle">
      <p className="puzzle-count">
        Investor {step + 1} of {posts.length}
      </p>
      <blockquote className="speech" key={step}>
        <p lang="id">
          {post.parts.map((part, i) =>
            Array.isArray(part) ? (
              right ? (
                <mark key={i}>{part[0]}</mark>
              ) : (
                part[0]
              )
            ) : (
              part
            ),
          )}
        </p>
        <footer>{post.gloss}</footer>
      </blockquote>
      <Note note={note} />
      {right ? (
        !last && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              play("tap");
              setStep(step + 1);
              setRight(false);
              setTried([]);
              setNote(null);
            }}
          >
            Next investor
          </button>
        )
      ) : (
        <div className="choices choices-2">
          {biases.map((bias) => (
            <button
              type="button"
              className="choice"
              key={bias}
              disabled={tried.includes(bias)}
              onClick={() => guess(bias)}
            >
              {bias}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// --- 3D ------------------------------------------------------------------
export function GalleryPuzzle({ onSolve }) {
  const [value, setValue] = useState(0);
  const [done, setDone] = useState(false);
  useSolve(done, onSolve);
  const stage = Math.min(2, Math.floor(value));
  const part = value - stage;
  const label = witchPasses[Math.min(3, Math.round(value))][0];
  return (
    <div className="puzzle">
      <div className="passes">
        <img src={media(witchPasses[stage][1])} alt="" />
        <img
          src={media(witchPasses[stage + 1][1])}
          alt={`Abandon Witch Room, ${label.toLowerCase()} stage`}
          style={{ clipPath: `inset(0 ${100 - part * 100}% 0 0)` }}
        />
        {part > 0 && part < 1 && <i style={{ left: `${part * 100}%` }} />}
        <span>{label}</span>
      </div>
      <input
        type="range"
        className="slider"
        min="0"
        max="3"
        step="0.01"
        value={value}
        aria-label="Build stage"
        aria-valuetext={label}
        onKeyDown={(e) => {
          const move = {
            ArrowRight: 0.25,
            ArrowUp: 0.25,
            ArrowLeft: -0.25,
            ArrowDown: -0.25,
          }[e.key];
          if (!move) return;
          e.preventDefault();
          const next = Math.min(3, Math.max(0, value + move));
          setValue(next);
          if (next >= 2.97) setDone(true);
        }}
        onChange={(e) => {
          const next = Number(e.target.value);
          if (Math.floor(next) !== Math.floor(value)) play("tap");
          setValue(next);
          if (next >= 2.97) setDone(true);
        }}
      />
      <div className="slider-marks" aria-hidden="true">
        {witchPasses.map(([name], i) => (
          <span key={name} className={value >= i - 0.02 ? "is-on" : ""}>
            {name}
          </span>
        ))}
      </div>
      <Note
        note={
          done
            ? {
                ok: true,
                text: "That’s the finished room. Slide back whenever you like.",
              }
            : null
        }
      />
    </div>
  );
}

// --- Customers -----------------------------------------------------------
const dishes = [
  { name: "Sate Matang", minutes: 12, orders: 40 },
  { name: "Sate, broth and rice set", minutes: 16, orders: 48 },
  { name: "Kuah soup", minutes: 8, orders: 22 },
  { name: "Mie Aceh", minutes: 15, orders: 25 },
  { name: "Steamed rice", minutes: 2, orders: 18 },
  { name: "Iced cucumber", minutes: 3, orders: 12 },
];

export function SatePuzzle({ onSolve }) {
  const [menu, setMenu] = useState([]);
  const chosen = dishes.filter((d) => menu.includes(d.name));
  const minutes = chosen.reduce((s, d) => s + d.minutes, 0);
  const orders = chosen.reduce((s, d) => s + d.orders, 0);
  const done = minutes <= 35 && orders >= 110;
  useSolve(done, onSolve);
  const toggle = (name) => {
    if (done) return;
    if (menu.includes(name)) {
      play("tap");
      setMenu(menu.filter((n) => n !== name));
    } else if (menu.length < 4) {
      play("tap");
      setMenu([...menu, name]);
    } else play("bad");
  };
  const note = done
    ? {
        ok: true,
        text: "The best sellers stay, the quick extras fill the gaps, and the grill keeps up.",
      }
    : minutes > 35
      ? {
          ok: false,
          text: "The grill can’t keep up. Swap something slow for something quick.",
        }
      : menu.length === 4
        ? {
            ok: false,
            text: "The menu is full but it won’t reach 110 orders. Trade up.",
          }
        : {
            ok: true,
            text: `Pick up to four dishes. ${4 - menu.length} ${menu.length === 3 ? "slot" : "slots"} left.`,
          };
  return (
    <div className="puzzle">
      <div className="meters">
        <div className={minutes > 35 ? "is-over" : ""}>
          <span>Grill time</span>
          <b>{minutes} of 35 min</b>
          <i style={{ "--fill": Math.min(1, minutes / 35) }} />
        </div>
        <div className={orders >= 110 ? "is-met" : ""}>
          <span>Orders</span>
          <b>{orders} of 110</b>
          <i style={{ "--fill": Math.min(1, orders / 110) }} />
        </div>
      </div>
      <div className="menu-board">
        {dishes.map((d) => (
          <button
            type="button"
            key={d.name}
            aria-pressed={menu.includes(d.name)}
            onClick={() => toggle(d.name)}
          >
            <strong>{d.name}</strong>
            <span>
              {d.minutes} min, {d.orders} orders
            </span>
          </button>
        ))}
      </div>
      <Note note={note} />
    </div>
  );
}

export const puzzles = {
  ledger: LedgerPuzzle,
  fskill: FskillPuzzle,
  rag: RagPuzzle,
  cognifi: CognifiPuzzle,
  gallery: GalleryPuzzle,
  sate: SatePuzzle,
};
