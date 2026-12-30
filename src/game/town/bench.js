// Things he does with his hands, seen from close by. It is not a film and not
// a window over the game: the room stays where it is, a little darker, and the
// same pointer, finger or arrow keys that walk him around move his hand.
//
// A close-up is an object. All of it is optional except `draw`:
//   tick(dt, hand)   what happens; `hand` is {x, y, down, was, dx, dy, speed}
//   draw(g, hand)    on a sheet of W by H, one pixel for one pixel of the game
//   say, hint        what Sebas thinks, and what the player can try
//   options()        [[id, label], ...] for things that aren't done by hand
//   pick(id)         one of those was chosen
//   leave            what the way out is called, if there is one
//   stay()           true: that only led back to the start of it
//   over             set this, and it's finished: the play gets it back
//   press(code)      a letter was typed; with it, only the arrows move the hand
//   world: true      no sheet: it happens in the room, `hand` is in the room too
//   auto             how it ends for the player that plays by itself in the test room
import { canvas } from "./brush.js";

export const W = 220;
export const H = 160;
const MOVE = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const HOLD = /^(Space|KeyE|Enter)$/;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const sheet = canvas(W, H);
const paper = sheet.getContext("2d");
paper.imageSmoothingEnabled = false;

// Where the sheet lies: in the middle of what the bars and buttons leave free.
const corner = (t) => {
  const under = Math.round((t.boxW < 800 ? 190 : 160) / t.css);
  const above = Math.round((t.boxW < 800 ? 66 : 60) / t.css);
  return [Math.round((t.w - W) / 2), Math.max(Math.min(above, t.h - H), Math.round((t.h - under + above - H) / 2))];
};
const tell = (t) => {
  const { b } = t.bench;
  const now = { say: b.say || "", hint: b.hint || "", options: b.options?.() || [], leave: b.leave || "" };
  const key = JSON.stringify(now);
  if (key === t.bench.told) return;
  t.bench.told = key;
  t.on.bench?.(now);
};

// For use inside a play: `const how = yield* bench(t, thing)`.
export function* bench(t, b) {
  const start = b.world ? { x: t.me.x + 20, y: t.me.y } : { x: W / 2, y: H * 0.7 };
  const hand = { ...start, ...b.from, down: false, was: false, dx: 0, dy: 0, speed: 0 };
  t.bench = { b, hand, keys: new Set(), k: 0, told: "" };
  t.hush();
  tell(t);
  const last = { x: hand.x, y: hand.y };
  yield (dt) => {
    const now = t.bench;
    if (!now || now.b !== b) return true;
    now.k = t.reduced ? 1 : Math.min(1, now.k + dt * 4.5);
    let [kx, ky] = [0, 0];
    for (const k of now.keys) if (MOVE[k]) (kx += MOVE[k][0]), (ky += MOVE[k][1]);
    if (kx || ky) {
      now.byKey = true;
      const len = Math.hypot(kx, ky);
      hand.x += (kx / len) * dt * (b.quick || 120);
      hand.y += (ky / len) * dt * (b.quick || 120);
    }
    if (!b.world) Object.assign(hand, { x: clamp(hand.x, 0, W), y: clamp(hand.y, 0, H) });
    Object.assign(hand, { dx: hand.x - last.x, dy: hand.y - last.y });
    hand.speed = Math.hypot(hand.dx, hand.dy) / Math.max(dt, 0.001);
    b.tick?.(dt, hand);
    Object.assign(last, { x: hand.x, y: hand.y });
    hand.was = hand.down;
    if (b.over === undefined) tell(t);
    return b.over !== undefined;
  };
  t.bench = null;
  t.on.bench?.(null);
  return b.over;
}

const to = (t, e) => {
  const box = t.view.getBoundingClientRect();
  const [x, y] = [(e.clientX - box.left) / t.css, (e.clientY - box.top) / t.css];
  if (t.bench.b.world) return { x: x + t.origin[0], y: y + t.origin[1] };
  const [cx, cy] = corner(t);
  return { x: clamp(x - cx, 0, W), y: clamp(y - cy, 0, H) };
};
// The town hands these over while a close-up is open. True: it was for us.
export function pointed(t, type, e) {
  const { bench: now } = t;
  if (!now || t.held) return Boolean(now);
  if (type === "pointerdown") {
    if (now.id !== undefined) return true;
    now.id = e.pointerId;
    try {
      t.view.setPointerCapture(e.pointerId);
    } catch {}
    now.byKey = false;
    Object.assign(now.hand, to(t, e), { down: true });
  } else if (now.id === undefined ? e.pointerType === "mouse" : now.id === e.pointerId) {
    if (/up|cancel/.test(type)) {
      now.id = undefined;
      now.hand.down = false;
    } else {
      now.byKey = false;
      Object.assign(now.hand, to(t, e));
    }
  }
  return true;
}
export function keyed(t, e, down) {
  const { bench: now } = t;
  if (!now) return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  // A focused button keeps its own Enter and space bar.
  const button = e.target.closest?.("button, a, input, textarea");
  if (!down) {
    now.keys.delete(e.code);
    if (HOLD.test(e.code)) now.hand.down = false;
    return true;
  }
  if (t.held) return true;
  const typed = /^(Key[A-Z]|Space|Enter|Backspace|Comma|Period|Slash|Quote|Semicolon|Minus)$/;
  if (now.b.press && typed.test(e.code) && !(button && /^(Space|Enter)$/.test(e.code))) {
    e.preventDefault();
    // Only taking things back is done by holding on.
    if (!e.repeat || e.code === "Backspace") now.b.press(e.code);
  } else if (MOVE[e.code]) {
    e.preventDefault();
    now.keys.add(e.code);
  } else if (HOLD.test(e.code) && (e.code === "KeyE" || !button)) {
    e.preventDefault();
    now.byKey = true;
    if (!e.repeat) now.hand.down = true;
  } else if (/^(Digit|Numpad)[1-9]$/.test(e.code) && !e.repeat) {
    const it = now.b.options?.()[Number(e.code.at(-1)) - 1];
    if (it) choose(t, it[0]);
  } else if (e.code === "Escape" && now.b.leave) choose(t, "leave");
  return true;
}
export function choose(t, id) {
  const b = t.bench?.b;
  if (!b) return;
  t.on.sound("tap");
  if (id === "leave") {
    if (!b.stay?.()) b.over = b.left ?? "left";
  } else b.pick?.(id);
}

// His own hand, for whoever plays with the keys.
const POINT = ["..##....", "..##....", "..##.##.", "..#####.", "#.######", "########", ".#######", "..#####."];
const FIST = ["........", "........", "..##.##.", "..#####.", ".#######", ".#######", ".#######", "..#####."];
function mitten(g, x, y, down) {
  (down ? FIST : POINT).forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c !== "#") return;
      g.fillStyle = "#1d1724";
      g.fillRect(Math.round(x) + i - 3, Math.round(y) + j - 1, 3, 3);
    }),
  );
  (down ? FIST : POINT).forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c !== "#") return;
      g.fillStyle = j > 5 ? "#c98d68" : "#eab88f";
      g.fillRect(Math.round(x) + i - 2, Math.round(y) + j, 1, 1);
    }),
  );
}
export function drawBench(g, t) {
  const now = t.bench;
  if (!now) return;
  const { b, hand, k } = now;
  if (b.world) {
    const [ox, oy] = t.origin;
    b.draw?.(g, hand, ox, oy);
    if (now.byKey && !b.bare) mitten(g, hand.x - ox, hand.y - oy, hand.down);
    return;
  }
  const [x, y] = corner(t);
  g.globalAlpha = 0.74 * k;
  g.fillStyle = "#120d18";
  g.fillRect(0, 0, t.w, t.h);
  g.globalAlpha = 1;
  // It comes up from below, in whole pixels.
  const lift = Math.round((1 - k) * (1 - k) * 26);
  if (k < 0.35) return;
  paper.globalAlpha = 1;
  paper.globalCompositeOperation = "source-over";
  b.draw(paper, hand);
  if (now.byKey && !b.bare) mitten(paper, hand.x, hand.y, hand.down);
  g.fillStyle = "#1d1724";
  g.fillRect(x - 3, y + lift - 3, W + 6, H + 6);
  g.fillStyle = "#a87556";
  g.fillRect(x - 2, y + lift - 2, W + 4, H + 4);
  g.fillStyle = "#1d1724";
  g.fillRect(x - 1, y + lift - 1, W + 2, H + 2);
  g.drawImage(sheet, x, y + lift);
}
