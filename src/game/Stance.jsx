import { useEffect, useRef, useState } from "react";
import { play } from "./sfx.js";
import { useFrames, useKeys } from "./Tasks.jsx";

// Three ways to stay standing. The panel has the buttons; what happens to him
// happens out on the pavement, next to somebody who has done it before.
const LESSONS = [
  { title: "Bend your knees.", help: "Hold the button to go down, let go to come up. Stop where he stops." },
  { title: "Stay where you are.", help: "The wind pushes one way. Lean the other way, a little at a time." },
  { title: "One finger.", help: "Watch his arm. Brace when it moves, not before." },
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function Stance({ town, onClose }) {
  const drill = town.drill;
  const i = drill?.i ?? 0;
  const me = town.me;
  const him = drill?.him;
  const [says, setSays] = useState(["Lower.", "Here it comes.", "Ready?"][i]);
  const [done, setDone] = useState(false);
  const bar = useRef(null);
  const s = useRef({ held: false, sink: 0, kept: 0, x: 0, v: 0, wind: 0, next: 1.4, time: 0, push: 0, wait: 1.6, ready: 0, fake: false, stood: 0, slip: 0, said: "" });
  const tell = (text) => {
    if (s.current.said === text) return;
    s.current.said = text;
    setSays(text);
  };
  const finish = () => {
    if (!town.drill || town.drill.done) return;
    town.drill.done = true;
    setDone(true);
    play("light");
    setTimeout(onClose, 900);
  };
  // Nearly over: arms out, one foot off the ground.
  const wobble = (n) => {
    s.current.slip = n;
    play("cloth");
    town.quake(2);
  };
  const lean = (dir) => {
    if (i === 1) s.current.v += dir * 1.5;
  };
  const brace = () => {
    const q = s.current;
    if (i !== 2 || done || q.ready > 0) return;
    q.ready = 0.5;
    play("step");
  };
  const press = (on) => (e) => {
    if (e?.repeat) return;
    if (i === 0) s.current.held = on;
    else if (on && i === 2) brace();
  };
  useKeys({
    ArrowLeft: () => lean(-1), KeyA: () => lean(-1), ArrowRight: () => lean(1), KeyD: () => lean(1),
    Space: () => (i === 0 ? (s.current.held = true) : brace()),
  });
  useEffect(() => {
    const up = (e) => (e.code === "Space" || e.type === "pointerup" || e.type === "blur") && (s.current.held = false);
    for (const id of ["keyup", "pointerup", "blur"]) window.addEventListener(id, up);
    return () => {
      for (const id of ["keyup", "pointerup", "blur"]) window.removeEventListener(id, up);
    };
  }, []);
  useFrames((dt) => {
    const q = s.current;
    if (!me.act || !him?.act) return;
    q.time += dt;
    q.slip = Math.max(0, q.slip - dt * 1.6);
    q.ready = Math.max(0, q.ready - dt);
    const shake = Math.sin(q.time * 24) * q.slip * 5;
    const out = { ...me.act, flail: q.slip };
    let full = 0;
    if (done) {
      out.lean = him.act.lean;
    } else if (i === 0) {
      q.sink = clamp(q.sink + (q.held ? 9 : -7) * dt, 0, 14);
      const off = q.sink - 7;
      // The longer it takes, the less exact he is about it.
      if (Math.abs(off) < 1.6 + Math.min(2.6, q.time * 0.07)) {
        q.kept += dt;
        tell(q.kept > 1 ? "Stay." : "There.");
      } else {
        q.kept = Math.max(0, q.kept - dt * 1.4);
        tell(off > 0 ? (off > 5 ? "That’s sitting." : "Up. A bit.") : "Lower.");
        if (off > 6.5 && !q.slip) wobble(1);
      }
      full = q.kept / 2.6;
      out.legs = { sink: q.sink, front: 8 + q.sink * 0.3, back: -8 - q.sink * 0.3 };
      out.lean = 1 + shake;
      // His legs aren't used to this.
      if (q.sink > 4) out.legs.sink += Math.sin(q.time * 31) * 0.35;
    } else if (i === 1) {
      if ((q.next -= dt) < 0) {
        q.next = 1.3 + Math.random() * 1.1;
        q.wind = (Math.random() < 0.65 ? -Math.sign(q.wind || 1) : Math.sign(q.wind || 1)) * (1.9 + Math.min(2.4, q.time * 0.2));
        play("wind");
        town.gust = q.wind;
      }
      // And the wind drops a little every time he's been blown over.
      q.v += (q.wind + q.x * 1.5) * (1 - Math.min(4, q.falls || 0) * 0.2) * dt;
      q.v *= 1 - dt * 0.9;
      q.x += q.v * dt;
      if (Math.abs(q.x) > 1) {
        wobble(1);
        Object.assign(q, { x: 0, v: 0, kept: Math.max(0, q.kept - (q.falls > 2 ? 1 : 3)), falls: (q.falls || 0) + 1 });
        tell("That’s only the wind.");
      } else {
        q.kept += dt;
        if (q.kept > 5) tell("It’s always only something.");
      }
      full = q.kept / 9;
      out.legs = { sink: 7, front: 12 + q.x * 2, back: -12 + q.x * 2 };
      out.lean = q.x * 13 + shake;
      him.act.lean = 4 + Math.sin(q.time * 1.2) * 0.5;
    } else {
      q.wait -= dt;
      const long = q.fake ? 0.35 : 0.62;
      if (q.push > 0) {
        q.push -= dt;
        him.act.finger = clamp((long - q.push) / long, 0, 1) * (q.fake ? 0.45 : 1);
        if (q.push <= 0) {
          if (q.fake) tell("Hm.");
          else if (q.ready > 0) {
            q.kept++;
            play("land");
            town.quake(5);
            town.burst(me.x, me.y - 4, "#cfc6b8");
            q.slip = 0.25;
            tell(["Again.", "Better."][q.kept - 1] || "...");
          } else {
            wobble(1);
            play("hurt");
            tell("Too early. Or too late. One of them.");
          }
          q.wait = 1 + Math.random() * 1.3;
        }
      } else {
        him.act.finger = Math.max(0, (him.act.finger || 0) - dt * 4);
        if (q.wait < 0) {
          q.fake = q.kept > 0 && Math.random() < 0.35;
          q.push = q.fake ? 0.35 : 0.62;
        }
      }
      full = q.kept / 3;
      const set = q.ready > 0 ? 1 : 0;
      out.legs = { sink: 5 + set * 4, front: 11 + set * 2, back: -12 - set * 5 };
      out.lean = set * 7 - q.slip * 14 + shake * 0.4;
    }
    me.act = out;
    bar.current?.style.setProperty("--fill", clamp(full, 0, 1));
    if (full >= 1) finish();
  }, true);
  const { title, help } = LESSONS[i];
  return (
    <div>
      <p className="panel-place">By the sea, on two feet</p>
      <h2 tabIndex={-1}>{title}</h2>
      <blockquote className="she-says" aria-live="polite">
        <strong>Guts</strong>
        {done ? "... Hm." : says}
      </blockquote>
      <div className="time-left" ref={bar} aria-hidden="true">
        <i />
      </div>
      <p className="fine">{help}</p>
      <div className="stance-pad">
        {i === 1 ? (
          <>
            <button type="button" className="btn" disabled={done} onClick={() => lean(-1)}>Lean left</button>
            <button type="button" className="btn" disabled={done} onClick={() => lean(1)}>Lean right</button>
          </>
        ) : (
          <button type="button" className="btn" disabled={done} onPointerDown={press(true)}>
            {i === 0 ? "Hold to go down" : "Brace"}
          </button>
        )}
      </div>
    </div>
  );
}
