import { useEffect, useRef, useState } from "react";
import { moment, shade } from "./music.js";
import { play } from "./sfx.js";
import { LEVELS } from "./bonds.js";
import { lives } from "./lives.js";
import {
  asksOf,
  bondWith,
  daring,
  fallen,
  low,
  doing,
  moodOf,
  nameOf,
  nextTalk,
  restOf,
} from "./talk.js";

const still = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Words arrive at the speed of speech. A click on them brings the rest.
function useSpeech(text, pitch) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!pitch || still()) return setN(text.length);
    setN(0);
    let i = 0;
    const timer = setInterval(() => {
      i += 2;
      if (i % 6 === 0 && /\w/.test(text[i] || "")) play("voice", pitch);
      setN(i);
      if (i >= text.length) clearInterval(timer);
    }, 34);
    return () => clearInterval(timer);
  }, [text, pitch]);
  return [Math.min(n, text.length), () => setN(text.length)];
}

export function Dialogue({
  face,
  name,
  text,
  options,
  end,
  onChoose,
  onClose,
  me,
  mood,
  bond,
  pitch,
  onSpeech,
}) {
  const box = useRef(null);
  const [shown, finish] = useSpeech(text, pitch);
  const talking = shown < text.length;
  useEffect(() => onSpeech?.(talking), [talking, text]);
  useEffect(
    () => box.current?.querySelector("button")?.focus({ preventScroll: true }),
    [text],
  );
  useEffect(() => {
    const key = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const buttons = box.current.querySelectorAll(".dialogue-options button");
      const n = e.code === "KeyE" ? 0 : Number(e.key) - 1;
      if (!(n >= 0) || !buttons[n]) return;
      e.preventDefault();
      buttons[n].click();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <section
      className={me ? "dialogue is-me" : "dialogue"}
      role="dialog"
      aria-label={name === "Sebas" ? "Sebas is talking" : `Talking to ${name}`}
      ref={box}
    >
      {face && <img src={face} alt="" />}
      <div>
        <header>
          <strong>{name}</strong>
          {mood && <span className="mood">{mood}</span>}
          {bond != null && (
            <span className="bond" title={LEVELS[bond]}>
              {[0, 1, 2].map((i) => (
                <i key={i} className={i < bond ? "is-on" : ""} />
              ))}
              <span>{LEVELS[bond]}</span>
            </span>
          )}
        </header>
        <p onClick={finish}>
          <span className="sr-only" aria-live="polite">
            {text}
          </span>
          <span aria-hidden="true">
            {text.slice(0, shown)}
            <span className="unsaid">{text.slice(shown)}</span>
          </span>
        </p>
        <div className="dialogue-options">
          {options.map(([target, label, kind]) => (
            <button
              type="button"
              key={target}
              className={kind || ""}
              onClick={() => onChoose(target)}
            >
              {label}
            </button>
          ))}
          {end && (
            <button type="button" className="is-end" onClick={onClose}>
              {end}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

// One conversation at a time, in order. Sebas has his own lines, and whoever
// else is in the room may join in.
export function FolkTalk({ id, town, onClose, onGo }) {
  const faces = useRef({});
  const face = (who, ...how) =>
    (faces.current[[who, ...how]] ||= town.headOf(who, ...how));
  const [speaking, setSpeaking] = useState(false);
  const [beat, setBeat] = useState(0);
  const [page, setPage] = useState(0);
  useEffect(() => {
    if (still()) return;
    const timer = setInterval(() => setBeat((b) => b + 1), 125);
    return () => {
      clearInterval(timer);
      town.feel(null);
    };
  }, []);
  useEffect(
    () => () => {
      shade("calm");
      moment(null);
    },
    [],
  );
  // Shows the next spoken line and applies everything that hangs on it.
  const run = (queue, seen, last) => {
    const rest = [...queue];
    const settle = () => {
      while (rest[0] && !rest[0].text && !rest[0].picks) {
        const { flag, fx } = rest.shift();
        if (flag) town.on.flag(flag);
        if (fx) town.act(id, fx);
      }
    };
    settle();
    const line = rest[0]?.text ? rest.shift() : last;
    if (rest.every((l) => l.flag && !l.text)) {
      settle();
      town.on.flag(seen);
    }
    return { line, rest, seen };
  };
  const [now, setNow] = useState(null);
  useEffect(() => {
    const talk = nextTalk(id, town.know());
    setNow(
      talk
        ? run(talk.lines, talk.seen)
        : { line: restOf(id, town.know())[0], rest: [], seen: null },
    );
  }, []);
  const who = now?.line.who || id;
  // Whatever the line used to look like, his face has stopped doing it.
  const said = now && (now.line.mood || moodOf(who, town.know()));
  const mood = who === "sebas" && low(town.know()) ? fallen(said) : said;
  useEffect(() => {
    if (now) town.feel(who, mood, speaking);
  }, [now, speaking]);
  // Between friends, a longer talk gets its own quiet tune.
  useEffect(() => {
    if (!now) return;
    shade(mood);
    if (now.seen?.includes("-chat-") && bondWith(id, town.know()) >= 2)
      moment("close");
  }, [now]);
  if (!now) return null;
  const { line, rest, seen, go } = now;
  const on = (next) => setNow(go ? { ...next, go } : next);
  const me = who === "sebas";
  const know = town.know();
  const picks = rest[0]?.picks && daring(rest[0].picks, know);
  // In the middle of a scene they say their part, and the scene goes on.
  const staged = Boolean(town.cut);
  const more = !rest.length && !go && !staged && nextTalk(id, know);
  const asks = rest.length || go || staged
    ? []
    : asksOf(id, know).sort(
        (a, b) => know.flags.has(a.seen) - know.flags.has(b.seen),
      );
  const acts = rest.length || go || staged ? [] : doing(id, know);
  // Never more than three things to say at once, whatever kind they are. New
  // ones come first, and what fits this moment comes before small talk.
  const pool = [
    ...asks.map((a, i) => [`ask:${i}`, a.q, know.flags.has(a.seen), "is-mine"]),
    ...acts.map((a, i) => [
      `do:${i}`,
      a.q,
      id !== "cat" && !a.first && know.flags.has(a.seen),
      a.first ? "is-do is-first" : "is-do",
      a.first,
    ]),
  ].sort((a, b) => Boolean(b[4]) - Boolean(a[4]) || a[2] - b[2]);
  const PAGE = more ? 2 : 3;
  const pages = Math.ceil(pool.length / PAGE) || 1;
  const from = (page % pages) * PAGE;
  const choose = (target) => {
    play("tap");
    const [kind, n] = target.split(":");
    if (kind === "page") return setPage((v) => v + 1);
    if (kind !== "next") setPage(0);
    if (kind === "next") return on(run(rest, seen, line));
    if (kind === "pick") {
      const [mine, { flag, ...theirs }, , wrong] = picks[n];
      // Not that one. They say so, and they're still waiting.
      const left = wrong ? [{ picks: rest[0].picks.filter((q) => q !== picks[n]) }] : [];
      return on(
        run(
          [
            ...(flag ? [{ flag }] : []),
            // Keeping quiet is an answer, but it isn’t a sentence.
            { who: "sebas", text: mine === "Say nothing." ? "..." : mine },
            theirs,
            ...left,
            ...rest.slice(1),
          ],
          seen,
          line,
        ),
      );
    }
    if (kind === "more") return setNow(run(more.lines, more.seen, line));
    if (kind === "do") {
      const act = acts[n];
      // They have done this before. No speech, just the jacket.
      if (act.go && !act.lines.length) return onGo(act.go.id);
      return setNow({ ...run(act.lines, act.seen, line), go: act.go });
    }
    const ask = asks[n];
    setNow(run([{ who: "sebas", text: ask.q }, ...ask.lines], ask.seen, line));
  };
  const options = picks
    ? picks.map(([q], i) => [`pick:${i}`, q, "is-mine"])
    : rest.length
      ? [["next:0", "Go on"]]
      : [
          ...(more
            ? [
                [
                  "more:0",
                  more.key
                    ? "There’s something else"
                    : id === "cat"
                      ? "Again"
                      : "Keep talking",
                ],
              ]
            : []),
          ...pool
            .slice(from, from + PAGE)
            .map(([target, q, old, kind]) => [
              target,
              q,
              old ? `${kind} is-asked` : kind,
            ]),
          ...(pages > 1 ? [["page:0", "Something else", "is-page"]] : []),
        ];
  return (
    <Dialogue
      face={face(
        who,
        mood,
        !speaking && beat > 30 ? [1, 2, 1][beat % 31] || 0 : 0,
        speaking ? [0, 1, 2, 1][beat % 4] : 0,
      )}
      mood={mood}
      bond={me || who === "theresa" ? null : bondWith(who, know)}
      pitch={lives[who].voice}
      onSpeech={setSpeaking}
      name={me ? "Sebas" : nameOf(who, know.flags)}
      me={me}
      text={line.text}
      options={options}
      end={
        rest.length
          ? null
          : go
            ? go.label
          : staged
            ? "Go on"
          : id === "cat"
            ? "Good cat"
            : id === "theresa"
              ? "I’ll be back"
              : "See you around"
      }
      onChoose={choose}
      onClose={() => (go && !rest.length ? onGo(go.id) : onClose())}
    />
  );
}
