import { urgent } from "./order.js";
import { useEffect, useRef, useState } from "react";
import { moment, shade, themed } from "./music.js";
import { play } from "./sfx.js";
import { Portrait } from "./Portrait.jsx";
import { fetchFace, drawn, open as faceOpen } from "./town/muka.js";
import { between, feels, tempo } from "./mood.js";
import { told } from "./heard.js";
import { LEVELS, levelOf } from "./bonds.js";
import { looks } from "./town/looks.js";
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

// How long a line stays before anybody can go on. Sad ones stay longer.
const PAUSE = { sad: 0.9, tired: 0.7, scared: 0.6 };
// Words arrive at the speed of speech. A click on them brings the rest.
function useSpeech(text, pitch, pace) {
  // How far they are, and in which sentence: a new one starts from nothing,
  // even in the instant before the effect below has run.
  const [far, setFar] = useState({ text: null, n: 0 });
  const [hush, setHush] = useState(false);
  const clock = useRef(0);
  const setN = (n) => setFar({ text, n });
  const finish = () => {
    clearInterval(clock.current);
    setHush(false);
    setN(text.length);
  };
  useEffect(() => {
    if (!pitch || still()) return setN(text.length);
    setN(0);
    let i = 0;
    let hold = 0;
    const timer = (clock.current = setInterval(() => {
      // Nobody reads their own sentences out in one go.
      if (hold > 0) return --hold || setHush(false);
      const bit = text.slice(i, i + 2);
      hold = /\.\.\.\s*$/.test(text.slice(0, i + 2)) ? 9 : /[.!?]\s?$/.test(bit) && !/\.\.$/.test(text.slice(0, i + 2)) ? 5 : /,\s?$/.test(bit) ? 2 : 0;
      if (i + 2 >= text.length) hold = 0;
      if (hold > 4) setHush(true);
      i += 2;
      if (i % 6 === 0 && /\w/.test(text[i] || "")) play("voice", pitch);
      setN(i);
      if (i >= text.length) clearInterval(timer);
    }, pace));
    return () => {
      clearInterval(timer);
      setHush(false);
    };
  }, [text, pitch]);
  return [far.text === text ? Math.min(far.n, text.length) : 0, finish, hush];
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
  level,
  pitch,
  onSpeech,
}) {
  const box = useRef(null);
  const [shown, finish, hush] = useSpeech(text, pitch, tempo(mood));
  const talking = shown < text.length;
  // First they finish talking, then it has a moment to land, and only then does
  // the next answer open. Pressing early brings the words, never the next line.
  const [open, setOpen] = useState(false);
  const ready = open === text && !talking;
  useEffect(() => {
    if (talking) return;
    const wait = (PAUSE[mood] || 0.35) * 1000;
    const timer = setTimeout(() => setOpen(text), wait);
    return () => clearTimeout(timer);
  }, [talking, text]);
  const when = (go) => () => {
    if (talking) return finish();
    if (ready) go();
  };
  useEffect(() => onSpeech?.(talking && !hush), [talking, text, hush]);
  useEffect(
    () => box.current?.querySelector("button")?.focus({ preventScroll: true }),
    [text],
  );
  useEffect(() => {
    const key = (e) => {
      // A key that is held down is not an answer.
      if (e.repeat && /^(Enter|Space|NumpadEnter)$/.test(e.code)) return e.preventDefault();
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
      {face && <Portrait src={face} />}
      <div>
        <header>
          <strong>{name}</strong>
          {mood && <span className="mood">{mood}</span>}
          {bond != null && (
            <span className="bond" title={level || LEVELS[bond]}>
              {[0, 1, 2].map((i) => (
                <i key={i} className={i < bond ? "is-on" : ""} />
              ))}
              <span>{level || LEVELS[bond]}</span>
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
        <div className={ready ? "dialogue-options" : "dialogue-options is-waiting"}>
          {options.map(([target, label, kind]) => (
            <button
              type="button"
              key={target}
              className={kind || ""}
              aria-disabled={!ready}
              onClick={when(() => onChoose(target))}
            >
              {label}
            </button>
          ))}
          {end && (
            <button type="button" className="is-end" aria-disabled={!ready} onClick={when(onClose)}>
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
  const [, setCame] = useState(0);
  // Until the near face has arrived, the small one stands in, and isn't kept.
  const face = (who, ...how) => {
    const on = [who, ...how, looks(town, who), town.wornBy(who)?.coat, town.wornBy(who)?.scarf, (town.chews?.[who] || 0) > town.time];
    if (!drawn(who) || faceOpen(who)) return (faces.current[on] ||= town.headOf(who, ...how, false, true));
    fetchFace(who).then(() => setCame((n) => n + 1));
    return town.headOf(who, ...how);
  };
  const felt = useRef({});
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
        if (flag?.startsWith("ans-")) town.answer = flag.slice(4);
        else if (flag) town.on.flag(flag);
        if (fx) town.act(id, fx);
      }
    };
    settle();
    const line = rest[0]?.text ? rest.shift() : last;
    if (rest.every((l) => l.flag && !l.text)) {
      settle();
      if (seen) town.on.flag(seen);
      for (const f of about.current) town.on.flag(f);
      about.current = [];
    }
    return { line, rest, seen };
  };
  const [now, setNow] = useState(null);
  // Errands somebody is talking about right now, for his notes.
  const about = useRef([]);
  // They have only just said something. The next subject is for later.
  const [resting] = useState(() => town.rests(id));
  useEffect(() => {
    // Something said here and now, which isn’t kept in anybody’s book.
    const words = town.words?.id === id && town.words;
    const talk = words ? { lines: words.lines, seen: null } : resting ? null : nextTalk(id, town.know());
    about.current = talk ? told(talk.lines) : [];
    setNow(
      talk
        ? run(talk.lines, talk.seen)
        : { line: restOf(id, town.know())[0], rest: [], seen: null },
    );
  }, []);
  const who = now?.line.who || id;
  // Whatever the line used to look like, his face has stopped doing it.
  // Whatever was felt a moment ago is still there, and it changes slowly.
  if (now && felt.current.now !== now) {
    const base = moodOf(who, town.know());
    const said = feels(town.hearts, town.time, who, now.line, base, [who === "sebas" ? id : "sebas"]);
    const mood = who === "sebas" && low(town.know()) ? fallen(said) : said;
    const from = felt.current.last?.[who];
    felt.current = { now, mood, at: beat, from, via: between(from, mood), last: { ...felt.current.last, [who]: mood } };
  }
  const { mood, from: old, via, at = 0 } = felt.current;
  // The old face, a blink, something in between, and then the new one.
  const turned = beat - at;
  const seenAs = old && old !== mood && !still() ? (turned < 2 ? old : via && turned < 5 ? via : mood) : mood;
  useEffect(() => {
    if (now) town.feel(who, mood, speaking, who === "sebas" ? id : "sebas", now);
  }, [now, speaking]);
  // Everybody has a tune. It waits a second, so a hello in passing doesn’t turn
  // the street’s music round, and it knows how well the two of them do.
  const close = Boolean(now?.seen?.includes("-chat-")) && bondWith(id, town.know()) >= 2;
  useEffect(() => {
    if (!now || !themed(id) || town.fighting?.(id)) return;
    const level = id === "cat" ? 2 : Math.min(2, bondWith(id, town.know()));
    const wait = setTimeout(() => moment(`${id}${level}${close ? "~" : ""}`), close ? 0 : 1100);
    return () => clearTimeout(wait);
  }, [Boolean(now), close]);
  useEffect(() => {
    if (now) shade(mood);
  }, [now]);
  if (!now) return null;
  const { line, rest, seen, go } = now;
  const on = (next) => setNow(go ? { ...next, go } : next);
  const me = who === "sebas";
  const know = town.know();
  const picks = rest[0]?.picks && daring(rest[0].picks, know);
  // In the middle of a scene they say their part, and the scene goes on.
  const staged = Boolean(town.cut) || town.words?.id === id || urgent(id, know.flags);
  // One subject at a time. When something real has been said, that was the
  // talk, and the rest of it is for another moment. Cats have no subjects.
  const cat = id === "cat";
  const over = rest.length || go || staged;
  const hello = now.seen?.includes("-hello-");
  const chat = /-(chat|out|low)-/.test(now.seen || "");
  const more = !over && (cat || hello) && nextTalk(id, know);
  // Questions are for when they have nothing of their own to tell him.
  const asks = over || more?.key || (!cat && (resting || (now.seen && !hello)))
    ? []
    : asksOf(id, know).filter((a) => cat || !know.flags.has(a.seen));
  // A thing to do together can follow small talk, but not a serious moment.
  const acts = over || more?.key || (!cat && now.seen && !hello && !chat) ? [] : doing(id, know);
  // Never more than three things to say at once, whatever kind they are, and
  // what fits this moment comes before small talk.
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
  const pages = cat ? Math.ceil(pool.length / PAGE) || 1 : 1;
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
        seenAs,
        old && old !== mood && turned === 2 ? 2 : !speaking && beat > 30 ? [1, 2, 1][beat % 31] || 0 : 0,
        speaking ? [0, 1, 2, 1][beat % 4] : 0,
      )}
      mood={mood}
      bond={me || who === "theresa" ? null : bondWith(who, know)}
      level={who === "cat" ? levelOf("cat", bondWith("cat", know)) : null}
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
      onClose={() => {
        if (now.seen && !cat && !town.cut) town.lastTalk = { id, did: town.flags.has(`with-${id}`), hop: town.hop, at: town.time };
        return go && !rest.length ? onGo(go.id) : onClose();
      }}
    />
  );
}
