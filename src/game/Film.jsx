// Plays one of the films. It runs by itself, waits for nobody who doesn't want
// to wait, and stands still for anybody who asked their computer for that.
// Some pictures need a hand: one to hold down, one to press fast, one to pick.
import { useEffect, useRef, useState } from "react";
import { nameOf } from "./talk.js";
import { FILMS, H, W } from "./films.js";
import { play } from "./sfx.js";
import { Brush } from "./town/brush.js";

export default function Film({ id, town, onDone, onSkip }) {
  const film = FILMS[id];
  const [art] = useState(() => ({
    town, guest: town.guest, me: town.me.sheet, vars: town.vars, flags: town.flags, still: town.reduced, memo: {}, force: 0, count: 0,
  }));
  const [shots] = useState(() => (typeof film.shots === "function" ? film.shots(art) : film.shots));
  const [n, setN] = useState(0);
  const [late, setLate] = useState(false);
  const [reply, setReply] = useState(null);
  const [force, setForce] = useState(0);
  const screen = useRef(null);
  const next = useRef(null);
  const brush = useRef(null);
  const clock = useRef({ scene: null, t: 0 });
  const down = useRef(false);
  const shot = shots[n];
  const quiet = town.reduced;
  const said = reply || shot;
  const busy = Boolean((shot.hold || shot.tap || shot.pick || shot.drop) && !reply);
  // Some things are done by lifting a finger, and not by pressing.
  const ripe = Boolean(shot.drop && force >= 100);
  const over = useRef(false);
  const go = () => {
    if (n + 1 < shots.length) {
      setReply(null);
      setLate(false);
      setForce(0);
      setN(n + 1);
    } else if (!over.current) {
      over.current = true;
      onDone(art.memo);
    }
  };
  const latest = useRef(go);
  latest.current = go;

  useEffect(() => {
    next.current?.focus({ preventScroll: true });
    if (said.sound) play(said.sound);
    brush.current ||= new Brush(W, H);
    const b = brush.current;
    const g = screen.current.getContext("2d");
    const c = clock.current;
    const cut = reply ? false : c.scene !== (shot.scene || shot);
    if (cut) Object.assign(c, { scene: shot.scene || shot, t: 0 });
    if (!reply) Object.assign(art, { count: 0, force: 0 });
    const last_ = shots[n + 1];
    const leaves = !last_ || (last_.scene || last_) !== (shot.scene || shot);
    const sec = reply ? 1.8 + reply.say.length * 0.062 : shot.sec;
    const open = busy || (shot.pick && !reply);
    let frame;
    let t = 0;
    let worn = 0;
    let last = performance.now();
    const voice = { id: said.who, mood: said.mood, sec: said.say.length * 0.045, t: 0 };
    const paint = () => {
      b.g.clearRect(0, 0, W, H);
      art.step = shot.step || 0;
      voice.t = t;
      art.voice = voice;
      art.focus = W / 2;
      b.focus = null;
      shot.draw(b, Math.min(1, t / sec), shot.scene ? c.t : t, art);
      // On a phone the picture is cut to a square. This is which square.
      const x = Math.round((Math.max(0, Math.min(W - H, (b.focus ?? art.focus) - H / 2)) / (W - H)) * 100);
      if (x !== art.seen) screen.current.style.objectPosition = `${(art.seen = x)}% 50%`;
      const dark = quiet ? 0 : Math.max(cut ? 1 - t / 0.5 : 0, leaves && !open ? (t - sec + 0.45) / 0.45 : 0, 0);
      g.drawImage(b.c, 0, 0);
      if (dark) {
        g.fillStyle = `rgba(8,6,14,${Math.min(1, dark)})`;
        g.fillRect(0, 0, W, H);
      }
    };
    // Nothing moves for him, but a hand that pushes should still see it.
    if (quiet && !shot.hold && !shot.tap && !shot.drop && !shot.mute) {
      t = sec * 0.62;
      c.t += t;
      paint();
      if (shot.then) setLate(true);
      return;
    }
    const tick = (now) => {
      // The first frame can be stamped a moment before the film began.
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      t += dt;
      c.t += quiet ? 0 : dt;
      if (shot.then && t > shot.then[0]) setLate(true);
      if (busy && shot.hold) {
        const { n: need, cap } = shot.hold;
        const top = cap || 1;
        art.force = down.current ? Math.min(top, art.force + dt / need) : Math.max(0, art.force - dt * 0.5);
        setForce(Math.round(art.force * 100));
        // Some things don't go any further, however long you push.
        if (cap && art.force >= top) worn += dt;
        if (art.force >= 1 || worn > 1.5) return latest.current();
      } else if (busy && shot.drop) {
        if (!down.current && art.force >= 1) return latest.current();
        art.force = down.current ? Math.min(1, art.force + dt / shot.drop.n) : Math.max(0, art.force - dt * 0.5);
        setForce(Math.round(art.force * 100));
      } else if (busy && shot.tap) {
        art.rival = shot.tap.cap ? Math.min(1, t / shot.tap.cap) : 0;
        art.force = art.count / shot.tap.n;
        setForce(Math.round(art.force * 100));
        if (art.force >= 1 || art.rival >= 1) {
          art.memo.won = art.force >= 1;
          return latest.current();
        }
      } else if (!open && t >= sec) return latest.current();
      paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [n, reply]);
  useEffect(() => {
    const key = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onSkip(art.memo);
    };
    const up = () => (down.current = false);
    window.addEventListener("keydown", key, true);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", up);
    return () => {
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", up);
    };
  }, []);
  const choose = (i) => {
    play("tap");
    art.memo[shot.key || `pick${n}`] = i;
    const answer = shot.pick[i][1];
    if (answer) setReply(answer);
    else go();
  };
  const press = (on) => (e) => {
    if (e.key && e.key !== " " && e.key !== "Enter") return;
    if (e.key) e.preventDefault();
    if (e.repeat) return;
    if (shot.tap && on) {
      art.count++;
      play("bite");
    }
    down.current = on;
  };
  const who = said.who === "sebas" ? "Sebas" : said.who ? nameOf(said.who, town.flags) : null;

  return (
    <section className="film" aria-label={film.title}>
      <canvas ref={screen} width={W} height={H} aria-hidden="true" />
      <p aria-live="polite">
        {who && <b>{who}</b>}
        {said.say}
        {late && shot.then && <span> {shot.then[1]}</span>}
      </p>
      <div className={busy && shot.pick ? "film-picks" : ""}>
        {busy && shot.pick ? (
          shot.pick.map(([label], i) => (
            <button type="button" className="film-pick" key={label} ref={i ? null : next} onClick={() => choose(i)}>
              {label}
            </button>
          ))
        ) : busy ? (
          <button
            type="button"
            className="btn film-hold"
            ref={next}
            style={{ "--k": force / 100 }}
            onPointerDown={press(true)}
            onKeyDown={press(true)}
            onKeyUp={press(false)}
            onContextMenu={(e) => e.preventDefault()}
          >
            <span>{ripe ? shot.drop.then : (shot.hold || shot.tap || shot.drop).label}</span>
            <small>{ripe ? "Lift your finger" : shot.tap ? "Press it again and again" : "Hold it down"}</small>
          </button>
        ) : shot.mute ? null : (
          <button type="button" className="btn" ref={next} onClick={go}>
            {n + 1 < shots.length ? "Next" : film.end || "Go on"}
          </button>
        )}
        <button type="button" className="btn-dark" onClick={() => onSkip(art.memo)}>
          {film.skip || "Skip"}
        </button>
      </div>
    </section>
  );
}
