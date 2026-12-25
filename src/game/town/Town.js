import { decorate } from "./decor.js";
import { develop, expose, foreground, polish, shadows } from "./film.js";
import { FINE, hero, portrait } from "./hero.js";
import * as make from "./props.js";
import { canvas } from "./brush.js";
import { BIKE_START, RECEIPTS, STOPS, buildScenes, glow } from "./scenes.js";
import { nameOf, ambientOf, fallen, hailOf, knows, moodOf, nextTalk, voiced } from "../talk.js";
import { lives } from "../lives.js";
import { ART_SCENES } from "./art.js";
import { INK, turned } from "./brush.js";
import { chew, eatArm, meal } from "./hands.js";
import { daylight, drawWeather, extraCalls, lit, PLACES, REMARKS, ROOFED, sunAt, turn, weather } from "./weather.js";
import { LIFT, POUR, hauling } from "./haul.js";
import { COVERED, HIDE, SAY, WET, dry, grip, gripping, hat, nearestDry } from "./rain.js";
import { catWalk } from "./people.js";
import { WAY } from "./under.js";
import { PAL } from "../roads.js";
import { present } from "./gifts.js";
import { EVENING, MET } from "../arcs.js";
import { enrich } from "./arcs.js";
import { past214 } from "./left.js";
import { LOWSKY, afterwards, leaves, low, lowCup, tucked } from "./nights.js";
import { HOURS, absent, cueFor, lateness, occasion, partOf } from "./friday.js";
import { open as openNight } from "./opening.js";
import { befriend, pairing } from "./pairs.js";
import { OUTINGS, props as found, together } from "./outing.js";
import { facing, puppet, warp, stage } from "./puppet.js";
import { furnish } from "./things.js";
import { HELLO, TALK, idleFor, idling, lasts, pick, suits } from "./gesture.js";
import { PAWS, kitten, kittenFrame, live } from "./kitten.js";
import { RIDE_FOOT, ride } from "./ride.js";

// How far apart two people stand when they talk.
const ROOM = 32;
const WALK = 96;
// How far one full walk (left foot, right foot) carries him, and a neighbour.
// Two of his steps. As far as his feet reach, or they would slide.
const LOPE = 38;
const PACES = 36;
const ease = (k) => k * k * (3 - 2 * k);
const RIDE = 215;
const CELL = 6;
const STEPS = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};
const ROOM_LIGHT = {
  home: [146, 128, 138],
  archive: [142, 146, 150],
  warung: [142, 122, 128],
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c) => `rgb(${c.map(Math.round).join(",")})`;
const clamp = (v, lo, hi) =>
  lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v));
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// How fast somebody walks says who they are.
const PACE = { nurse: 22, courier: 64, guard: 30 };
// Occasional sounds from outside the picture, and how often they come.
const CALL = [7, 16];
const EMOTE = {
  happy: "note",
  excited: "spark",
  laughing: "note",
  warm: "heart",
  shy: "drop",
  worried: "drop",
  scared: "drop",
  sad: "dots",
  tired: "sleep",
  angry: "anger",
  curious: "what",
  smug: "spark",
  calm: "dots",
};
// What a small moment in a conversation looks and sounds like.
const MOMENTS = {
  hop: { hop: true, sound: "tap" },
  heart: { emote: "heart", sound: "tap" },
  wow: { emote: "wow", hop: true, sound: "tap" },
  dots: { emote: "dots" },
  purr: { emote: "note", sound: "purr" },
  cup: { emote: "cup", sound: "cup" },
  bite: { emote: "spark", sound: "bite" },
  smoke: { color: "#b4b9bc", sound: "water" },
  splash: { color: "#8fb4c9", sound: "splash" },
  water: { emote: "dots", sound: "water" },
  stamp: { hop: true, sound: "stamp" },
  paper: { color: "#f2e4c4", sound: "paper" },
  step: { emote: "note", sound: "step" },
  land: { hop: true, sound: "land" },
  knock: { sound: "knock" },
  tap: { hop: true, sound: "tap" },
  honk: { hop: true, sound: "honk" },
  flash: { flash: true, sound: "shutter" },
  light: { emote: "spark", sound: "light" },
  match: { sound: "lighter" },
  burst: { color: "#dcefe0", sound: "land" },
};

export class Town {
  constructor(view, { media, reduced, bubbles, on }) {
    this.view = view;
    this.g = view.getContext("2d", { alpha: false });
    this.light = canvas(1, 1);
    this.lg = this.light.getContext("2d");
    this.reduced = reduced;
    this.layer = bubbles;
    this.flags = new Set();
    this.on = {
      ...on,
      flag: (id) => {
        if (this.flags.has(id)) return;
        this.flags = new Set(this.flags).add(id);
        this.grids = {};
        on.flag(id);
      },
    };
    this.grids = {};
    this.musing = [];
    this.asking = new Set();
    this.later = [];
    this.vars = {};
    this.stage = [];
    this.leaving = [];
    this.naps = {};
    this.trip = null;
    this.hop = 0;
    this.corner ||= [0, 0];
    this.lens = false;
    this.flash = 0;
    this.played = {};
    this.keys = new Set();
    this.mode = "title";
    this.held = false;
    this.inset = [0, 0];
    this.done = new Set();
    this.dawn = 0;
    this.dawnTo = 0;
    this.got = new Set();
    this.time = 0;
    this.fade = 0;
    this.glows = new Map();
    this.smoke = [];
    this.bubbles = [];
    this.nextBubble = 1.2;

    // One sky over the town, another inside Theresa's game.
    this.skies = { town: weather(), mill: weather() };
    this.clock = 6;
    this.felt = new Set();
    const { scenes, cast, loaded } = buildScenes(media);
    for (const [id, more] of Object.entries(PLACES))
      if (scenes[id]) Object.assign(scenes[id], { ...more, ...scenes[id] });
    this.guest = (id) => cast[id];
    this.scenes = scenes;
    this.me = {
      x: 544,
      y: 236,
      face: "down",
      step: 0,
      moving: false,
      sheet: hero(),
    };
    this.bike = {
      x: BIKE_START[0],
      y: BIKE_START[1],
      face: "right",
      on: false,
    };
    this.bikeArt = {
      right: make.bike("side"),
      up: make.bike("up"),
      down: make.bike("down"),
    };
    this.bikeArt.left = canvas(60, 38);
    const flip = this.bikeArt.left.getContext("2d");
    flip.scale(-1, 1);
    flip.drawImage(this.bikeArt.right, -60, 0);
    this.art = {
      receipt: make.receiptSprite(),
      marker: make.marker(),
      stamped: make.stamped(),
      hint: make.hint(),
      bang: make.bang(),
      emotes: make.emotes(),
    };
    this.arrow = make.goalArrow();
    this.stray = { frames: catWalk(), ...kitten() };
    furnish(scenes);
    present(scenes);
    this.duos = {};
    befriend(scenes, this.guest);
    decorate(scenes);
    develop(scenes);
    openNight(scenes);
    lateness(scenes, make);
    enrich(scenes);
    this.nameOf = (id) => nameOf(id, this.flags);
    for (const s of Object.values(scenes)) for (const p of s.people) p.sheet ||= this.guest(p.id);
    // Once the pictures hang, the floor can show them.
    Promise.resolve(loaded).then(() => {
      for (const [id, scene] of Object.entries(scenes)) polish(id, scene);
    });
    for (const scene of Object.values(scenes)) this.prepare(scene);
    this.warm();
    this.enter("street");
    this.cam = { x: this.me.x, y: this.me.y - 30 };

    this.off = new AbortController();
    const listen = (target, type, fn) =>
      target.addEventListener(type, fn, { signal: this.off.signal });
    this.watch = new ResizeObserver(() => this.resize());
    this.watch.observe(view.parentElement);
    listen(window, "blur", () => this.keys.clear());
    listen(window, "keydown", (e) => {
      if (
        !STEPS[e.code] ||
        this.mode !== "play" ||
        this.held ||
        this.cut ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      if (e.target.closest?.("input, textarea")) return;
      e.preventDefault();
      this.stand();
      this.keys.add(e.code);
      this.stop();
    });
    listen(window, "keyup", (e) => this.keys.delete(e.code));
    listen(view, "pointerdown", (e) => {
      if (this.mode !== "play" || this.held || this.cut) return;
      this.stand();
      this.pointer = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        since: this.time,
      };
      view.setPointerCapture(e.pointerId);
      this.tap(e.clientX, e.clientY);
    });
    listen(view, "pointermove", (e) => {
      if (this.pointer?.id === e.pointerId)
        Object.assign(this.pointer, { x: e.clientX, y: e.clientY });
    });
    for (const type of ["pointerup", "pointercancel"])
      listen(view, type, () => (this.pointer = null));
    this.resize();
    loaded.then(() => {
      if (this.off.signal.aborted) return;
      this.on.ready();
      this.last = performance.now();
      this.frame = requestAnimationFrame((t) => this.loop(t));
    });
  }

  // Every direction is drawn before it's needed: his at once, everybody else's
  // in the quiet moments, so the first step left is as quick as the tenth.
  warm() {
    const ways = ["down", "up", "left", "right"];
    const all = (sheet) => ways.flatMap((w) => Array.from({ length: 9 }, (_, i) => () => sheet[w][i]));
    for (const draw of all(this.me.sheet)) draw();
    void this.me.sheet.trunk;
    const people = Object.values(this.scenes).flatMap((s) => s.people);
    const jobs = [...new Set(people.map((p) => p.sheet).filter(Boolean))].flatMap(all);
    const idle = window.requestIdleCallback || ((fn) => setTimeout(() => fn({ timeRemaining: () => 4 }), 60));
    const next = (left) => {
      while (jobs.length && left.timeRemaining() > 2) jobs.shift()();
      if (jobs.length && !this.off?.signal.aborted) idle(next);
    };
    idle(next);
  }
  prepare(scene) {
    scene.solids = scene.items
      .filter((i) => i.solid)
      .map((i) => ({ x: i.x, y: i.y, w: i.solid[0], d: i.solid[1] }));
    for (const p of scene.people) {
      p.homeX = p.x;
      p.base = { x: p.x, y: p.y, sit: p.sit, face: p.face || "down" };
      p.dir = 1;
      p.wait = Math.random() * 2;
      p.step = 0;
      p.quiet = 0;
      p.face ||= "down";
      // Nobody leaves a wall behind when they run for the awning.
      const own = p.when;
      const when = (t) => !p.hid && (!own || own(t));
      if (!p.walk && !p.sit)
        scene.solids.push({ x: p.x, y: p.y, w: 14, d: 6, when });
      if (p.sit === "back")
        scene.solids.push({ x: p.x, y: p.y, w: 18, d: 14, when });
    }
  }

  // ------------------------------------------------------------- public API
  setMode(mode) {
    this.mode = mode;
    this.keys.clear();
    this.stop();
    this.vitals(null);
    if (mode === "title") {
      this.endCut();
      if (this.scene !== this.scenes.street) this.swap("street", 544, 236);
      this.hush();
    } else if (this.flags.has("pro-on") && !this.flags.has("pro")) this.begin();
  }
  setInset(x, y) {
    this.inset = [x, y];
  }
  // The sky he is standing under, or the one over the roof he's under.
  get wx() {
    return this.skies[this.sceneId === "mill" ? "mill" : "town"];
  }
  get open() {
    return Boolean(this.scene.outdoor || this.scene.horizon);
  }
  // Friday has a morning. Until then it's 2:14, whatever the weather does.
  get friday() {
    return partOf(this) > 0;
  }
  // 0 dry, 1 wet, 2 thunder. It takes a moment to believe the rain has stopped.
  get wetness() {
    return this.open ? this.wx.level || 0 : 0;
  }
  roofed(p) {
    return dry(this.sceneId, p.x, p.y);
  }
  // Everybody who has somewhere better to be when it rains, goes there.
  duckIn(now) {
    const n = this.wetness;
    const plan = HIDE[this.sceneId];
    if (!plan || (this.held && !now)) return;
    const { state } = this.scene;
    if ("porch" in state) {
      // Supper moves to his front step, and nobody has to move back mid-bite.
      const supper = this.flags.has("r1-on") && !this.flags.has("r2-on");
      if (n && !state.porch && supper && !now)
        this.after(0.4, () => {
          const p = this.people().find((q) => q.id === "ciri");
          if (p && this.onScreen(p)) this.cry(p, SAY["ciri-supper"]);
        });
      if (n) state.porch = true;
      else if (!this.me.sit) state.porch = false;
      if (n && this.me.sit && this.me.eat === "sate" && this.me.x > 850) {
        this.stand();
        this.think("Plates. Up. My front step has a roof, and it’s never had guests.");
      }
    }
    let wait = 0;
    for (const p of this.scene.people) {
      if (!plan[p.id] || !p.base || p.led || p.frames || (p.when && !p.when(this))) continue;
      const to = (n && !p.eat && plan[p.id](this, n)) || null;
      const key = to ? `${to.x},${to.y}` : "";
      if (key === (p.hid || "")) continue;
      p.dryer ||= { base: p.base, walk: p.walk };
      const { base, walk } = p.dryer;
      p.hid = key;
      p.dance = false;
      p.base = to ? { x: to.x, y: to.y, sit: to.sit, face: to.face } : base;
      p.walk = to ? null : walk;
      this.grids = {};
      if (now) {
        Object.assign(p, p.base, { trek: null, way: null, stand: null, dance: to?.dance });
        continue;
      }
      p.pace = to?.pace || 58;
      Object.assign(p, { sit: null, way: null, touch: null, aside: null, stand: null });
      p.trek = this.free(p.base.x, p.base.y + (p.base.sit ? 14 : 0));
      p.after = () => (p.dance = to?.dance);
      // One voice at a time, or it's only noise.
      if (to && SAY[p.id] && this.onScreen(p) && wait < 3) this.after(0.2 + wait++ * 1.7, () => this.cry(p, SAY[p.id]));
    }
  }
  cry(p, lines) {
    if (this.held || this.cut || this.bubbles.some((b) => b.p === p)) return;
    const { text, mood } = voiced(lines[(p.cried = ((p.cried ?? -1) + 1) % lines.length)]);
    this.speak(p, text, mood);
    this.nextBubble = 2.4;
  }
  hour() {
    const { hour } = this.scene;
    if (this.night?.dream) return this.night.dream.hour;
    if (hour) return hour(this);
    return HOURS[partOf(this)] ?? this.clock;
  }
  climate(dt, still) {
    if (partOf(this) === 7 && this.mode === "play" && !this.night) {
      this.clock += dt * 0.05;
      past214(this);
    }
    const s = this.wx;
    const news = turn(s, dt, {
      want:
        (typeof this.trip?.weather === "function" ? this.trip.weather() : this.trip?.weather) ||
        this.scene.forecast?.(this.scene.state, this),
      hour: this.hour(),
      still: still || this.reduced,
    });
    const storm = s.kind === "storm" && s.rain > 0.8;
    const level = storm || (s.level === 2 && s.rain > 0.78) ? 2 : s.rain > (s.level ? 0.12 : 0.28) ? 1 : 0;
    if (level !== s.level) {
      s.level = level;
      this.grids = {};
    }
    if (!still && this.mode === "play" && !this.cut) this.duckIn();
    if (news && !this.held)
      this.after(1.6 + Math.random() * 1.8, () => this.on.sound(news));
    if (
      this.mode === "play" &&
      this.open &&
      !this.held &&
      !this.cut &&
      !this.night &&
      REMARKS[s.kind] &&
      !this.felt.has(s.kind) &&
      s[{ drizzle: "rain", storm: "rain", frost: "snow" }[s.kind] || s.kind] > 0.3 &&
      !this.bubbles.some((b) => b.p === this.me)
    ) {
      this.felt.add(s.kind);
      this.think((low(this) && LOWSKY[s.kind]) || REMARKS[s.kind]);
    }
  }
  setProgress(done, total, finished) {
    this.done = done;
    this.finished = finished;
    // Six claims get it to the edge of morning. Only the letter does the rest.
    if (!this.friday) this.dawnTo = (done.size / total) * 0.35;
    if (this.reduced || this.time < 0.2) this.dawn = this.dawnTo;
  }
  listen() {
    const know = this.know();
    // Strangers on the road only have what they came with.
    const known = this.people().filter((p) => !/^way-/.test(p.id));
    for (const p of known) p.mood = moodOf(p.id, know);
    this.me.mood = low(this) ? "sad" : moodOf("sebas", know);
    this.asking = new Set(
      known
        .map((p) => p.id)
        .filter((id) => nextTalk(id, know)?.key),
    );
  }
  setReceipts(set) {
    this.got = set;
  }
  // Small things that change back and forth: what is in his pockets, who came
  // along, how he feels. Flags are for what can never un-happen.
  setVars(vars) {
    this.vars = vars;
  }
  set(key, value) {
    this.vars = { ...this.vars, [key]: value };
    this.on.vars?.(this.vars);
  }
  give(id, n = 1) {
    this.set(id, Math.max(0, (Number(this.vars[id]) || 0) + n));
    if (n > 0) this.on.gift?.(id, n);
  }
  setFlags(set) {
    this.flags = set;
    this.grids = {};
  }
  // What the quests, the talk and the scenes are allowed to ask about.
  know() {
    return {
      done: this.done,
      receipts: this.got,
      flags: this.flags,
      finished: this.finished,
      scene: this.sceneId,
      weather: this.wx.kind,
      wet: this.wetness,
      day: this.wx.day,
      hour: ((this.hour() ?? 2) + 24) % 24,
      vars: this.vars,
      pal: this.company()?.id || null,
      trip: this.trip?.id || null,
    };
  }
  people() {
    const pal = this.company();
    const busy = new Set(this.stage.map((p) => p.id));
    if (pal) busy.add(pal.id);
    const list = this.scene.people.filter(
      (p) => !absent(this, p.id) && !busy.has(p.id) && !(this.naps[p.id] > this.time) && (!p.when || p.when(this)),
    );
    list.push(...this.stage);
    if (pal) list.push(pal);
    return list;
  }
  // Whoever is walking with Sebas at the moment, if anybody.
  company() {
    const c =
      this.mode === "play" && PAL.find((c) => !absent(this, c.id) && c.when(this.flags, this.vars));
    if (
      !c ||
      !c.scenes.includes(this.sceneId) ||
      c.off?.(this.scene.state) ||
      this.stage.some((p) => p.id === c.id)
    )
      return null;
    if (this.pal?.id !== c.id) {
      // They set off from wherever they were standing.
      const from = this.roll?.was.get(c.id) || this.door(this.me);
      this.pal = {
        id: c.id,
        sheet: this.guest(c.id),
        x: from.x,
        y: from.y,
        homeX: 7,
        face: "down",
        step: 0,
        wait: 0,
        pal: true,
        hailed: true,
        reach: 27,
      };
    }
    return this.pal;
  }
  // The nearest way in or out of a scene, seen from somebody's feet.
  door(p) {
    const s = this.scene;
    const all = [
      ...(s.doors || []).filter((d) => !d.art).map((d) => ({ x: d.x, y: d.y + 4 })),
      ...(s.edges || []).map((e) => ({ x: e.at[0], y: e.at[1] })),
      ...(s.exit ? [{ x: s.exit[0], y: s.exit[1] - 4 }] : []),
    ];
    return all.sort((a, b) => far(a, p) - far(b, p))[0] || { x: p.x, y: p.y };
  }
  // Nobody jumps from one spot to the next. They get up and walk there, they
  // come in through a door, and they leave through one.
  settle(dt) {
    const now = this.people().filter((p) => !p.frames);
    const map = new Map(now.map((p) => [p.id, p]));
    if (this.roll?.hop !== this.hop || this.mode !== "play") {
      this.roll = { hop: this.hop, was: map };
      this.leaving = [];
      this.duckIn(true);
      for (const p of this.scene.people)
        if (p.base && !p.walk && !p.led) {
          p.trek = null;
          Object.assign(p, p.base);
        }
      return;
    }
    for (const p of now) {
      const old = this.roll.was.get(p.id);
      if (old === p || !p.base || p.led) continue;
      // Walkers are always somewhere already, unless they come from somewhere.
      if (p.walk && !old && !p.enter) continue;
      const ghost = this.leaving.find((q) => q.id === p.id);
      this.leaving = this.leaving.filter((q) => q !== ghost);
      const from = old || ghost || (p.enter ? { x: p.enter[0], y: p.enter[1] } : this.door(p));
      const to = this.free(p.base.x, p.base.y + (p.base.sit ? 14 : 0));
      if (far(from, p.base) < 10) continue;
      Object.assign(p, { x: from.x, y: from.y, sit: null, way: null, trek: to });
    }
    for (const [id, old] of this.roll.was)
      if (!map.has(id) && !old.vanish)
        this.leaving.push({
          ...old,
          sit: null,
          eat: null,
          way: null,
          pal: false,
          trek: this.door(old),
        });
    this.leaving = this.leaving.filter((p) => !this.walk(p, p.trek, dt, 74));
    this.roll.was = map;
  }
  // One step towards a spot, round whatever is in the way. True on arrival.
  walk(p, to, dt, pace = 66) {
    const w = (p.way ||= { wait: 0 });
    w.wait -= dt;
    if (!w.pts || (far(w.to, to) > 10 && w.wait <= 0)) {
      w.pts = this.clear(p, to, false)
        ? [{ x: to.x, y: to.y }]
        : this.route(to.x, to.y, p);
      w.to = { x: to.x, y: to.y };
      w.wait = 0.3;
    }
    let v = pace * dt;
    p.moving = true;
    while (w.pts.length && v > 0) {
      const q = w.pts[0];
      const d = far(p, q);
      if (d < 0.6) {
        w.pts.shift();
        continue;
      }
      const [dx, dy] = [q.x - p.x, q.y - p.y];
      const go = Math.min(d, v);
      p.x += (dx / d) * go;
      p.y += (dy / d) * go;
      p.step = (p.step || 0) + go;
      p.face =
        Math.abs(dx) > Math.abs(dy) * 0.9
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
      v -= go;
    }
    if (w.pts.length) return false;
    p.way = null;
    p.step = 0;
    p.moving = false;
    return true;
  }

  // -------------------------------------------------------------- an evening out
  // Somebody he spends time with, while he stays in charge of his own feet.
  outing(id) {
    if (!OUTINGS[id]) return;
    this.endTrip();
    this.stand();
    const trip = (this.trip = {
      id,
      title: OUTINGS[id].title,
      scene: OUTINGS[id].scene,
      first: !this.flags.has(`with-${id}`),
    });
    trip.play = together(this, trip);
    trip.cue = 0.25;
    this.tellTrip();
  }
  tellTrip() {
    const { trip } = this;
    this.on.trip?.(trip && { id: trip.id, title: trip.title, text: trip.text, count: trip.count });
  }
  endTrip(why) {
    const { trip } = this;
    if (!trip) return;
    this.trip = null;
    if (trip.ride) this.dismount();
    this.scene.state.fish = null;
    this.stage = this.stage.filter((p) => p.id !== trip.id);
    this.tellTrip();
    if (why) this.think(why);
  }
  stepTrip(dt) {
    const { trip } = this;
    if (!trip) return;
    trip.also?.(dt);
    if (trip.mate) this.follow(trip.mate, dt);
    if (this.trip !== trip) return;
    if (typeof trip.cue === "number") {
      if ((trip.cue -= dt) > 0) return;
    } else if (trip.cue && !trip.cue(dt)) return;
    const { value, done } = trip.play.next();
    if (this.trip !== trip) return;
    if (done) this.endTrip();
    else trip.cue = value ?? 0;
  }
  // The thing he could do right here, if the evening asks for one.
  get tripAct() {
    const a = this.trip?.act;
    return a && (a.r === Infinity || far(this.me, a) < a.r) ? a : null;
  }
  // Behind him on the bike, whoever that is.
  get pillion() {
    return this.company() || this.trip?.ride || null;
  }
  // Somebody goes home for a bit, and comes back out through that door.
  nap(id, sec, door) {
    this.naps[id] = this.time + sec;
    const p = this.scene.people.find((q) => q.id === id);
    if (p) p.enter = door;
    this.stage = this.stage.filter((q) => q.id !== id);
    this.roll?.was.delete(id);
  }
  // Company and doing things make him braver. Losing doesn't.
  dare(n) {
    this.set("nerve", Math.max(0, Math.min(8, (Number(this.vars.nerve) || 0) + n)));
  }

  // ------------------------------------------------------------- small plays
  // Somebody the scene needs for a moment, who isn't there otherwise.
  actor(id, x, y, more) {
    const old = this.people().find((p) => p.id === id);
    const at = x === undefined ? old || this.door(this.me) : { x, y };
    this.stage = this.stage.filter((p) => p.id !== id);
    const p = {
      id,
      sheet: this.guest(id),
      face: "down",
      step: 0,
      wait: 0,
      homeX: 3,
      reach: 30,
      led: true,
      hailed: true,
      x: at.x,
      y: at.y,
      ...more,
    };
    this.stage.push(p);
    return p;
  }
  // A play is a generator. It yields seconds, or a function that says when.
  direct(play) {
    this.stand();
    this.dismount();
    this.stop();
    this.keys.clear();
    this.pointer = null;
    this.hush();
    this.cut = play(this);
    this.cue = null;
    this.on.cut?.(true);
  }
  endCut() {
    if (!this.cut) return;
    this.cut = this.cue = this.look = null;
    this.on.cut?.(false);
  }
  act2(dt) {
    if (typeof this.cue === "number") {
      if ((this.cue -= dt) > 0) return;
    } else if (this.cue && !this.cue(dt)) return;
    const { cut } = this;
    const { value, done } = cut.next();
    if (this.cut !== cut) return;
    if (done) this.endCut();
    else this.cue = value ?? 0;
  }
  // For use inside a play.
  goes(p, x, y, pace) {
    const to = this.free(x, y);
    return (dt) => this.walk(p, to, dt, pace);
  }
  says(p, text, mood) {
    p.face = p === this.me ? p.face : this.toward(p);
    if (p === this.me) this.think(text);
    else this.speak(p, text, mood);
    return 1 + text.length * 0.042;
  }
  // A film, from inside a play: wait for `done`, then look at `memo`.
  shows(id) {
    const r = { memo: null, done: () => r.memo !== null };
    this.on.film(id, (memo) => (r.memo = memo));
    return r;
  }
  // Some conversations have become something else by now.
  occasion(id) {
    if (this.cut || this.trip || this.pending) return false;
    const play = occasion(this, id);
    if (play) this.direct(play);
    return Boolean(play);
  }
  hears(id) {
    this.on.arrive(`npc:${id}`);
    return 0.1;
  }
  // The heart row belongs to the page, so it can sit next to his face.
  vitals(v) {
    const key = JSON.stringify(v);
    if (key === this.vital) return;
    this.vital = key;
    this.on.vitals?.(v);
  }
  parked(face) {
    return /up|down/.test(face) ? ride("", face, {}) : this.bikeArt[face];
  }
  // On or off the bike in one small arc.
  hopping() {
    const { me } = this;
    const k = Math.min(1, me.astride.t / 0.34);
    const to = this.bike.on ? me.y - 10 : me.y;
    const x = me.astride.x + (me.x - me.astride.x) * k;
    const way = Math.abs(me.x - me.astride.x) < 3 ? me.face : me.x > me.astride.x ? "right" : "left";
    return {
      img: me.sheet[way][k > 0.15 && k < 0.85 ? 3 : 0],
      x,
      y: me.astride.y + (to - me.astride.y) * k - Math.sin(k * Math.PI) * 9,
      z: me.y + 0.5,
    };
  }
  // The ground jumps, briefly.
  quake(n) {
    if (!this.reduced) this.shock = Math.min(8, Math.max(this.shock || 0, n));
  }
  // Tells the town where somebody was last seen, so they walk on from there.
  hand(id, x, y) {
    this.leaving = this.leaving.filter((q) => q.id !== id);
    this.leaving.push({ id, x, y, step: 0, face: "down", sheet: this.guest(id), trek: { x, y } });
  }
  // Something heavy goes up on the shoulder, or comes down off it. `done` runs
  // when his back is straight again.
  heave(way, done) {
    const { me } = this;
    this.stop();
    me.touch = null;
    if (me.face !== "left" && me.face !== "right") me.face = "right";
    me.haul = { way, t: 0, done };
    if (this.reduced) me.haul.t = 9;
  }
  strain(dt) {
    const { me } = this;
    const h = me.haul;
    if (!h || h.way === "carry" || (h.t += dt) < (h.way === "lift" ? LIFT : POUR)) return;
    me.haul = h.way === "lift" ? { way: "carry", t: 0 } : null;
    h.done?.();
  }
  get straining() {
    return Boolean(this.me.haul && this.me.haul.way !== "carry");
  }
  // A talk at a table starts when both of them are actually at the table.
  together(id, fn = () => this.on.arrive(`npc:${id}`), beat = 0.7) {
    const { hop } = this;
    const from = this.time;
    let since = null;
    const look = () => {
      if (this.hop !== hop || !this.me.sit) return;
      const p = this.people().find((q) => q.id === id);
      const down = (q) => q.sit && (this.reduced || (q.chair?.on && q.chair.k > 0.98));
      const ready = p && !p.trek && down(this.me) && down(p);
      if (ready) since ??= this.time;
      if ((ready && this.time - since >= beat) || this.time - from > 14) return fn();
      this.after(0.12, look);
    };
    this.after(0.3, look);
  }
  // Do something in a moment, unless he has walked off by then.
  after(sec, fn) {
    this.later.push({ at: this.time + sec, fn });
  }
  relabel() {
    const prop = this.scene.props?.find((p) => `prop:${p.id}` === this.near);
    if (prop) this.on.near(this.near, this.verb(prop));
  }
  gone(p) {
    return Boolean(p.gone?.(this.scene.state, this));
  }
  // Coffee keeps count of itself.
  coffee() {
    const dregs = lowCup(this);
    if (dregs) return dregs;
    const n = [1, 2, 3, 4, 5].find((k) => !this.flags.has(`cup-n${k}`));
    if (!n) return "I’ve stopped counting. My hands haven’t.";
    this.on.flag(`cup-n${n}`);
    if (n === 5) {
      this.on.flag("s-coffee");
      return "Five cups. I can hear the VAT.";
    }
    return n === 3
      ? "Third cup. This is where I do my best work, or my worst."
      : null;
  }
  sit(x, y, pose, eat = null, z = null) {
    this.stop();
    this.dismount();
    this.me.touch = null;
    // Already sitting: he keeps the place he came from, or he’d get up inside the bench.
    this.me.sit = { pose, z, back: this.me.sit?.back || this.free(this.me.x, this.me.y) };
    this.me.eat = eat;
    this.on.sound("sit");
    Object.assign(this.me, {
      x,
      y,
      face: pose === "left" || pose === "right" ? pose : "down",
    });
  }
  stand() {
    if (!this.me.sit) return;
    const { back } = this.me.sit;
    this.me.sit = this.me.eat = null;
    Object.assign(this.me, this.free(back.x, back.y));
  }
  muse(lines) {
    this.musing.push(...lines);
  }
  turn(id) {
    if (STOPS[id]) this.me.face = STOPS[id].look;
    else if (id.startsWith("art:")) this.me.face = "up";
    else if (id.startsWith("npc:")) this.meet(id.slice(4));
  }
  // He turns to whoever it is, and says hello with his hands.
  meet(id) {
    const { me } = this;
    const p =
      this.people().find((q) => q.id === id) || (id === "cat" ? this.stray : null);
    this.with = p;
    if (!p || me.sit || me.lying || this.bike.on) return;
    // Nobody talks nose to nose: he takes the step first, then says hello.
    const to = p.frames ? null : this.apart(p);
    if (to) {
      me.touch = null;
      me.way = null;
      me.shift = { ...to, p, for: 0 };
      p.face = to.x > p.x ? "right" : "left";
      if (p.sit) this.greet(p);
      return;
    }
    this.greet(p);
  }
  // A comfortable place beside somebody, or nothing if he's already in one or
  // there's a counter between them.
  apart(p) {
    const { me } = this;
    const [dx, dy] = [me.x - p.x, me.y - p.y];
    if (Math.abs(dx) >= ROOM - 5 && Math.abs(dx) <= ROOM + 12 && Math.abs(dy) < 14) return null;
    if (Math.abs(dy) > 9 && this.blocked(p.x + dx / 2, p.y + dy / 2, false)) return null;
    const near = dx < 0 ? -1 : 1;
    const others = this.people().filter((q) => q !== p);
    for (const room of [ROOM, ROOM - 7])
      for (const side of [near, -near])
        for (const y of [p.y + 2, p.y + 8, p.y - 6, p.y + 14, p.y + 20]) {
          const x = p.x + side * room;
          if (this.blocked(x, y, false) || others.some((q) => Math.abs(q.x - x) < 16 && Math.abs(q.y - y) < 12)) continue;
          if (this.clear(me, { x, y }, false)) return { x, y };
          // Round the end of the bench, if it isn't far.
          let long = 0;
          let last = me;
          for (const q of this.route(x, y)) {
            long += far(last, q);
            last = q;
          }
          if (long && long < 90 && far(last, { x, y }) < 3) return { x, y };
        }
    return null;
  }
  greet(p) {
    const { me } = this;
    me.face = this.toward(me, p);
    this.wag(me, p.frames ? pick(["pat", "peek"]) : pick(HELLO));
    if (!p.frames && !p.sit) this.wag(p, pick(["nod", "wave", "open"]), 0.35);
  }
  // Left alone for a while, he does what people do. Never the same thing twice
  // in a row, and any key or tap ends it at once.
  loiter(dt, free) {
    const { me } = this;
    const busy =
      !free || me.sit || me.lying || me.eat || me.astride || this.bike.on ||
      this.scene.state?.fight || this.mode !== "play" || this.reduced;
    if (busy || this.keys.size || this.path) {
      if (me.touch?.idle) me.touch = null;
      me.gaze = null;
      me.quiet = 0;
      me.patience = 6;
      return;
    }
    if (me.gaze) {
      const g = me.gaze;
      g.t += dt;
      me.face = g.way[Math.min(g.way.length - 1, Math.floor(g.t / 0.75))];
      if (g.t > g.way.length * 0.75) me.gaze = null;
      return;
    }
    if (me.touch) return void (me.quiet = me.touch.idle ? 0 : me.quiet);
    if ((me.quiet = (me.quiet || 0) + dt) < (me.patience ?? 6)) return;
    me.quiet = 0;
    me.patience = 3 + Math.random() * 4.5;
    const { rain = 0, snow = 0, wind = 0 } = this.open ? this.wx : {};
    const cat = this.stray;
    const near = this.flags.has("s-cat") && !this.catHome && far(cat, me) < 34;
    const list = ["yawn", "stretch", "hair", "phone", "watch", "foot", "look", "look"];
    if (!this.friday) list.push("pocket", "pocket");
    if (rain > 0.25) list.push("palm", "palm", "palm");
    if (snow > 0.25 || (rain > 0.8 && !this.roofed(me)) || wind > 0.8) list.push("shiver", "shiver", "shiver");
    if (near) list.push("cat", "cat");
    const way = pick(list.filter((w) => w !== me.last));
    me.last = way;
    if (way === "look")
      me.gaze = { t: 0, way: Math.random() < 0.5 ? ["left", "down", "right", "down"] : ["right", "right", "left", "down"] };
    else if (way === "cat") {
      me.face = cat.x > me.x ? "right" : "left";
      this.wag(me, "pat");
      this.on.sound("purr");
    } else {
      me.face = "down";
      me.touch = { t: 0, long: idleFor(way), way, idle: true };
    }
  }
  // One gesture, unless the hands are full or the body is busy.
  wag(p, way, wait = 0) {
    if (p.sit || p.lying || p.eat || p.trek || p.moving) return;
    // From the side, a hand on the neck only hides the face.
    if (way === "neck" && (p.face === "left" || p.face === "right")) way = "think";
    if (p.sheet?.arm && !p.sheet.small) p.touch = { t: -wait, long: lasts(way), way };
  }
  // A panel is open: stop walking, stop chatter.
  hold(on) {
    this.held = on;
    if (!on) this.with = this.me.shift = null;
    if (!on) return;
    this.keys.clear();
    this.pointer = null;
    this.stop();
    this.hush();
  }
  headOf(id, mood = "calm", blink = false, talk = false, tight = false) {
    if (id === "sebas") {
      if (low(this)) mood = fallen(mood);
      const near = portrait(mood, blink, talk, tight);
      if (near) return near.toDataURL();
    }
    talk = talk === true || talk === 1;
    blink = blink === true || blink === 2;
    const out = canvas(28, 28);
    const g = out.getContext("2d");
    const p =
      id === "sebas"
        ? this.me
        : Object.values(this.scenes)
            .flatMap((s) => s.people)
            .find((q) => q.id === id);
    const mask = p.mask?.(this);
    if (mask) g.drawImage(mask, 22, 0, 34, 42, 0, 0, 28, 28);
    else if (p.frames)
      g.drawImage(p.frames[talk ? 1 : 2], 0, 0, 17, 17, 5, 7, 17, 17);
    else
      g.drawImage(
        p.sheet.look(mood, blink, talk),
        2,
        0,
        28,
        28,
        0,
        id === "sebas" ? 0 : 1,
        28,
        28,
      );
    return out.toDataURL();
  }
  // Whoever is in the talk box also feels it out in the street.
  feel(id, mood, talk) {
    for (const p of [...this.people(), this.me]) p.said = null;
    const p = id === "sebas" ? this.me : this.people().find((q) => q.id === id);
    if (!p) return;
    p.said = { mood, talk };
    if (talk && !p.touch && Math.random() < 0.7) this.wag(p, pick(TALK), 0.15);
  }
  show(p, emote, life = 2) {
    if (this.art.emotes[emote]) p.emote = { id: emote, life };
  }
  act(id, fx) {
    if (fx === "go-home") {
      this.set("with", null);
      if (MET.filter((m) => this.flags.has(m)).length >= EVENING) this.on.flag("t6-home");
      return;
    }
    if (fx === "cat-home" || fx === "cat-with") {
      this.set("cat", fx.slice(4));
      this.on.sound("purr");
      const c = this.stray;
      if (fx === "cat-with" && this.sceneId === "home")
        Object.assign(c, { x: 296, y: 236, way: null, v: 0, sit: 1, loaf: 1, still: 0 });
      c.inside = null;
      return;
    }
    const m = MOMENTS[fx];
    const p = this.people().find((q) => q.id === id);
    if (!m || !p) return;
    if (m.sound) this.on.sound(m.sound);
    if (m.emote) this.show(p, m.emote);
    if (m.hop) p.hop = 0.4;
    if (m.color) this.burst(p.x, p.y - 24, m.color);
    if (m.flash) this.flash = 1;
  }
  travel(id) {
    const stop = STOPS[id];
    this.arriving = null;
    const go = () => {
      const [x, y] = stop.spot;
      if (far(this.me, { x, y }) > 330) {
        const from = this.free(
          x + (x > this.scene.w / 2 ? -80 : 80),
          clamp(y + 8, this.scene.bounds[1], this.scene.bounds[3]),
        );
        this.wipe(() => {
          this.dismount();
          Object.assign(this.me, from);
          this.gather();
          this.snap();
          this.walkTo(x, y, () => this.arrive(id));
        });
      } else this.walkTo(x, y, () => this.arrive(id));
    };
    if (this.sceneId === stop.scene) go();
    else {
      this.wipe(() => {
        this.dismount();
        this.enter(stop.scene, stop.scene === "street" ? this.sceneId : null);
        if (stop.scene === "street") {
          const [x, y] = stop.spot;
          Object.assign(this.me, this.free(x - 80, y));
          this.gather();
        }
        this.snap();
        const [x, y] = stop.spot;
        this.walkTo(x, y, () => this.arrive(id));
      });
    }
  }
  // After a cut in the picture, whoever came along is still next to him.
  gather() {
    for (const [p, dx] of [
      [this.pal, 26],
      [this.stray, -20],
    ])
      if (p)
        Object.assign(p, this.free(this.me.x + dx, this.me.y + 4), { way: null });
  }
  // Papers and the piano leave a mark on their scene.
  keep(sceneId, change) {
    change(this.scenes[sceneId].state);
  }
  visit(sceneId, then) {
    if (sceneId === this.sceneId) return then?.();
    this.stand();
    this.wipe(() => {
      this.swap(sceneId);
      then?.();
    });
  }
  // --------------------------------------------------------------- guidance
  // A goal is where the current mission wants the player, in any room.
  setGoal(goal) {
    this.goal = goal || null;
    this.trail = null;
  }
  spotOf(goal) {
    if (!goal) return null;
    if (goal.stop) {
      const stop = STOPS[goal.stop];
      return {
        scene: stop.scene,
        x: stop.spot[0],
        y: stop.spot[1],
        mark: stop.mark,
      };
    }
    if (goal.prop) {
      const p = this.scenes[goal.scene].props.find((q) => q.id === goal.prop);
      return { scene: goal.scene, x: p.x, y: p.y, mark: p.mark };
    }
    if (goal.bike) {
      const { x, y } = this.bike;
      return { scene: "street", x, y, mark: [x, y - 36] };
    }
    if (goal.npc) {
      delete this.naps[goal.npc];
      const pal = this.company();
      if (pal?.id === goal.npc)
        return {
          scene: this.sceneId,
          x: pal.x,
          y: pal.y + 4,
          mark: [pal.x, pal.y - 62],
          who: pal,
        };
      for (const [scene, s] of Object.entries(this.scenes)) {
        if (goal.scene && goal.scene !== scene) continue;
        const p = s.people.find(
          (q) => q.id === goal.npc && (!q.when || q.when(this)),
        );
        if (p)
          return {
            scene,
            x: p.x,
            y: p.y + 4,
            mark: [p.x, p.y - (p.frames ? 24 : 62)],
            who: p,
          };
      }
      return null;
    }
    return goal.scene ? goal : null;
  }
  // Doors, picture frames and exits, as a small graph.
  ways(id) {
    const s = this.scenes[id];
    const out = (s.doors || []).map((d) => ({
      to: d.to,
      x: d.x,
      y: d.y + 4,
      mark: [d.x, d.y - (d.art ? 20 : 66)],
    }));
    if (s.exit)
      out.push({
        to: s.door || "street",
        x: s.exit[0],
        y: s.exit[1] - 4,
        mark: [s.exit[0], s.exit[1] - 14],
      });
    for (const e of s.edges || [])
      if (!e.lock?.(this))
        out.push({ to: e.to, x: e.at[0], y: e.at[1], mark: [e.at[0], e.at[1] - 24] });
    if (id === "home")
      for (const to of ["ward", "dungeon", "mill"])
        out.push({ to, x: 172, y: 300, mark: [172, 268] });
    if (id === "bathroom")
      out.push({ to: "inside", x: 376, y: 142, mark: [376, 40] });
    return out;
  }
  here() {
    const { trip } = this;
    const plan = typeof trip?.aim === "function" ? trip.aim() : trip?.aim;
    const own = trip ? Array.isArray(plan) && plan : this.scene.aim?.(this.scene.state, this);
    if (own) return { x: own[0], y: own[1], mark: [own[0], own[1] - 26] };
    const spot = this.spotOf(trip ? plan : this.goal);
    if (!spot) return null;
    if (spot.scene === this.sceneId)
      return spot.x === undefined
        ? null
        : { ...spot, mark: spot.mark || [spot.x, spot.y - 30] };
    const queue = [[this.sceneId, null]];
    const seen = new Set([this.sceneId]);
    for (const [id, first] of queue)
      for (const way of this.ways(id)) {
        if (seen.has(way.to)) continue;
        if (way.to === spot.scene) return first || way;
        seen.add(way.to);
        queue.push([way.to, first || way]);
      }
    return null;
  }
  // "Take me there": straight into the right room, then on foot.
  lead(goal) {
    if (goal.stop) return this.travel(goal.stop);
    this.stand();
    // Somebody who isn’t there yet: at least he goes to where they’ll be.
    const spot = this.spotOf(goal) || (goal.scene && { scene: goal.scene });
    if (!spot) return this.think("Not yet. There’s something else first.");
    if (spot.x === undefined && spot.scene === this.sceneId) return this.think("It should be around here somewhere.");
    this.visit(spot.scene, () => {
      if (spot.x === undefined) return;
      if (far(this.me, spot) > 340)
        Object.assign(
          this.me,
          this.free(spot.x + (spot.x > this.scene.w / 2 ? -90 : 90), spot.y),
        );
      this.gather();
      this.snap();
      const at = this.free(spot.x, spot.y);
      this.walkTo(at.x, at.y);
    });
  }
  // The street, small, for the map panel.
  map() {
    const s = this.scenes.street;
    const c = canvas(s.w, 476);
    const g = c.getContext("2d");
    g.fillStyle = "#28304a";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(s.bg, 0, 0);
    for (const i of [...s.items].sort((a, b) => a.y - b.y)) {
      const img = typeof i.img === "function" ? i.img(s.state, 0, this) : i.img;
      if (img)
        g.drawImage(
          img,
          Math.round(i.x - img.width / 2),
          Math.round(i.y - img.height + 1),
        );
    }
    g.fillStyle = "#21304a";
    g.fillRect(0, 438, c.width, 40);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = "#c9b9b0";
    g.fillRect(0, 0, c.width, c.height);
    return c.toDataURL("image/webp", 0.8);
  }
  where() {
    if (this.sceneId === "street") return this.me.x;
    if (this.scene.edges) return this.scenes.street.w - 30;
    let id = this.sceneId;
    for (let i = 0; i < 4 && id !== "street"; i++) {
      const up = this.scenes[id].door || "gallery";
      if (up === "street")
        return this.scenes.street.doors.find((d) => d.to === id)?.x ?? 544;
      id = up;
    }
    return 544;
  }
  // The other buttons of a fight.
  duck(kind) {
    if (this.mode !== "play" || this.held || this.pending || this.cut) return;
    this.scene.duck?.(this, this.scene.state, kind);
  }
  swing() {
    if (this.mode !== "play" || this.held || this.pending || this.cut) return;
    if (this.tripAct) return void this.tripAct.run();
    if (this.scene.action?.(this.scene.state, this))
      this.scene.act(this, this.scene.state);
  }
  use(id) {
    if (id === "bike") this.mount();
    else if (id.startsWith("door:"))
      this.pass(this.scene.doors.find((d) => d.to === id.slice(5)));
    else if (id.startsWith("edge:"))
      this.pass(this.scene.edges.find((d) => d.to === id.slice(5)));
    else if (id.startsWith("prop:")) {
      if (id === "prop:up") {
        this.on.sound("cloth");
        return this.stand();
      }
      const prop = this.scene.props?.find((p) => `prop:${p.id}` === id);
      if (!prop) return;
      if (prop.open) return this.on.arrive(prop.open);
      if (!prop.seat) this.reach(...(prop.mark || [prop.x, prop.y]), null, suits(this.verb(prop)));
      const [sound, text] = prop.act(this.scene.state, this);
      if (sound) this.on.sound(sound);
      this.think(text);
      this.on.near(this.near, this.verb(prop));
    }
  }
  // His hand goes out to it. With a picture, he picks that up off the floor.
  reach(x, y, img = null, way = "touch") {
    const { me } = this;
    if (this.bike.on || me.sit || me.lying) return;
    // Whichever side he came from, he turns to it first.
    const [dx, dy] = [x - me.x, y + 14 - me.y];
    if (!this.path && !this.keys.size)
      me.face =
        Math.abs(dx) > Math.max(9, Math.abs(dy))
          ? dx > 0 ? "right" : "left"
          : dy > 4 ? "down" : "up";
    // Nearly there anyway: he stops for it. On his way elsewhere, he keeps going.
    const end = this.path?.[this.path.length - 1];
    if (img && end && far(end, me) < 24) this.stop();
    me.touch = { t: 0, long: img ? 0.95 : lasts(way), way, img };
  }
  verb(prop) {
    return typeof prop.verb === "function"
      ? prop.verb(this.scene.state, this)
      : prop.verb;
  }
  mount() {
    if (this.sceneId !== "street" || this.scene.saddle?.(this)) return;
    const pal = this.pillion;
    if (pal && !this.cut && far(pal, this.bike) > 26)
      // Nobody is left standing: he waits until they are at the bike.
      return this.direct(function* (t) {
        yield t.goes(pal, t.bike.x - 14, t.bike.y + 8, 130);
        t.endCut();
        t.mount();
      });
    this.me.astride = { x: this.me.x, y: this.me.y, t: 0 };
    this.bike.hop = 0.34;
    this.stray.jump = { x: this.stray.x, y: this.stray.y, h: 0, t: 0 };
    this.me.touch = null;
    this.bike.on = true;
    this.rev = 0;
    this.me.face = this.bike.face;
    this.me.x = this.bike.x;
    this.me.y = this.bike.y;
    this.stop();
    this.on.sound("tap");
    this.on.ride(true);
  }
  dismount() {
    if (!this.bike.on) return;
    this.me.astride = { x: this.me.x, y: this.me.y - 8, t: 0 };
    const seat = this.me.x - (this.me.face === "left" ? -16 : 16);
    Object.assign(this.stray, { x: seat, y: this.me.y + 4, way: null, v: 0 });
    this.stray.jump = { x: seat, y: this.me.y, h: 26, t: 0 };
    this.bike.on = false;
    Object.assign(this.bike, {
      x: this.me.x,
      y: this.me.y,
      face: this.me.face,
    });
    Object.assign(
      this.me,
      this.free(this.me.x, this.me.y + (this.me.y > 400 ? -12 : 12)),
    );
    this.stop();
    this.on.engine(0);
    this.on.ride(false);
  }
  dispose() {
    cancelAnimationFrame(this.frame);
    this.off.abort();
    this.watch.disconnect();
    this.on.engine(0);
    this.hush();
  }

  // ------------------------------------------------------------------ rooms
  enter(id, from) {
    if (this.trip?.scene && this.trip.scene !== id) this.endTrip();
    leaves(this);
    this.hop++;
    this.later = [];
    this.settled = false;
    this.stage = [];
    this.endCut();
    this.me.lying = false;
    this.me.haul = null;
    this.vitals(null);
    this.sceneId = id;
    this.scene = this.scenes[id];
    pairing(this);
    this.smoke = [];
    this.hush();
    const s = this.scene;
    const door =
      s.doors?.find((d) => d.to === from) || (id === "street" && s.doors[1]);
    const edge =
      s.edges?.find((e) => e.to === from) || (!s.exit && !door && s.edges?.[0]);
    this.me.sit = this.me.eat = null;
    this.lens = false;
    this.trail = null;
    this.script = null;
    this.musing = [];
    this.grids = {};
    if (s.start)
      Object.assign(this.me, { x: s.start[0], y: s.start[1], face: "down" });
    else if (edge)
      Object.assign(this.me, {
        x: edge.in[0],
        y: edge.in[1],
        face: { left: "right", right: "left", up: "down", down: "up" }[
          edge.side
        ],
      });
    else if (door)
      Object.assign(this.me, { x: door.x, y: door.y + 10, face: "down" });
    else
      Object.assign(this.me, { x: s.exit[0], y: s.exit[1] - 14, face: "up" });
    this.nextBubble = 1.4;
    for (const p of s.people) p.hailed = false;
    // The others come through the same door, a step later.
    Object.assign(this.stray, { x: this.me.x - 2, y: this.me.y, way: null });
    if (this.pal)
      Object.assign(this.pal, { x: this.me.x + 2, y: this.me.y - 1, way: null });
    this.calling = 4 + Math.random() * 6;
    this.ear = 0;
    this.on.scene?.(id);
    this.on.mood?.(s.dread ?? (s.dark ? 0.6 : 0));
    this.on.lens?.(false);
    if (this.mode === "play") this.begin();
  }
  begin() {
    this.on.flag(`in-${this.sceneId}`);
    if (!this.night) this.scene.begin?.(this, this.scene.state);
  }
  swap(id) {
    this.dismount();
    this.enter(id, this.sceneId);
    this.stop();
    this.snap();
  }
  wipe(action) {
    if (this.pending) return;
    this.on.sound("land");
    if (this.reduced) return action();
    this.pending = action;
  }
  snap() {
    const [x, y] = this.aim();
    this.cam = { x, y };
  }
  stop() {
    this.path = null;
    this.arriving = null;
  }
  aimLens(on) {
    this.lens = on;
    this.on.lens?.(on);
    this.on.sound("tap");
  }
  // Moves everything down the corridor without the camera noticing.
  shift(dy) {
    this.me.y += dy;
    this.cam.y += dy;
    for (const p of this.path || []) p.y += dy;
  }
  think(text) {
    if (!text) return;
    this.bubbles = this.bubbles.filter((b) => b.p !== this.me || b.el.remove());
    const el = document.createElement("p");
    el.className = "bubble is-sebas";
    el.textContent = text;
    this.layer.append(el);
    this.bubbles.push({ p: this.me, el, life: 2.6 + text.length * 0.055 });
    this.on.think?.(text);
  }
  burst(x, y, color) {
    if (this.reduced) return;
    for (let i = 0; i < 26; i++)
      this.smoke.push({
        x: x + (Math.random() - 0.5) * 54,
        y: y + (Math.random() - 0.5) * 40,
        age: Math.random() * 0.4,
        drift: (Math.random() - 0.5) * 16,
        fall: 26 + Math.random() * 30,
        color,
      });
  }
  // A few leaves, some dust, a splash.
  shed(x, y, color, n = 7) {
    if (this.reduced) return;
    for (let i = 0; i < n; i++)
      this.smoke.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 12,
        age: 0.6 + Math.random() * 0.8,
        drift: (Math.random() - 0.5) * 18,
        fall: 14 + Math.random() * 18,
        color,
      });
  }
  arrive(id) {
    this.me.face = STOPS[id].look;
    this.on.arrive(id);
  }

  // --------------------------------------------------------------- movement
  blocked(x, y, wide = this.bike.on) {
    const [x0, y0, x1, y1] = this.scene.bounds;
    if (x < x0 || x > x1 || y < y0 || y > y1) return true;
    const half = wide ? 14 : 5;
    // On foot the answer never changes until a flag does, so remember it.
    if (!wide) {
      const grid = (this.grids[this.sceneId] ??= new Map());
      const key = Math.round(x) * 4096 + Math.round(y);
      let hit = grid.get(key);
      if (hit === undefined) {
        hit = this.bumps(Math.round(x), Math.round(y), 5);
        grid.set(key, hit);
      }
      return hit;
    }
    return this.bumps(x, y, half);
  }
  bumps(x, y, half) {
    return this.scene.solids.some(
      (s) =>
        (!s.when || s.when(this)) &&
        Math.abs(x - s.x) < s.w / 2 + half &&
        y > s.y - s.d - 1 &&
        y - 4 < s.y,
    );
  }
  free(x, y) {
    if (!this.blocked(x, y, false)) return { x, y };
    for (let r = 4; r < 160; r += 4)
      for (let a = 0; a < 16; a++) {
        const px = x + Math.cos((a * Math.PI) / 8) * r;
        const py = y + Math.sin((a * Math.PI) / 8) * r;
        if (!this.blocked(px, py, false)) return { x: px, y: py };
      }
    return { x, y };
  }
  // Breadth-first over a small grid, then cut the corners that can be cut.
  route(tx, ty, who = this.me) {
    const wide = who === this.me ? undefined : false;
    const [x0, y0, x1, y1] = this.scene.bounds;
    const cols = Math.floor((x1 - x0) / CELL) + 1;
    const rows = Math.floor((y1 - y0) / CELL) + 1;
    const at = (c, r) => ({ x: x0 + c * CELL, y: y0 + r * CELL });
    const cell = (x, y) => [
      clamp(Math.round((x - x0) / CELL), 0, cols - 1),
      clamp(Math.round((y - y0) / CELL), 0, rows - 1),
    ];
    const [sc, sr] = cell(who.x, who.y);
    const from = new Int32Array(cols * rows).fill(-1);
    const queue = [sr * cols + sc];
    from[queue[0]] = queue[0];
    let best = queue[0];
    let bestD = Infinity;
    for (let i = 0; i < queue.length; i++) {
      const n = queue[i];
      const c = n % cols;
      const r = (n - c) / cols;
      const p = at(c, r);
      const d = Math.hypot(p.x - tx, p.y - ty);
      if (d < bestD) [best, bestD] = [n, d];
      if (d < CELL * 0.71) break;
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nc = c + dc;
        const nr = r + dr;
        const m = nr * cols + nc;
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || from[m] >= 0)
          continue;
        const q = at(nc, nr);
        if (this.blocked(q.x, q.y, wide)) continue;
        from[m] = n;
        queue.push(m);
      }
    }
    const cells = [];
    for (let n = best; from[n] !== n; n = from[n])
      cells.unshift(at(n % cols, Math.floor(n / cols)));
    if (!this.blocked(tx, ty, wide) && bestD < CELL * 2)
      cells.push({ x: tx, y: ty });
    const out = [];
    let here = who;
    for (let i = 0; i < cells.length;) {
      let j = cells.length - 1;
      while (j > i && !this.clear(here, cells[j], wide)) j--;
      out.push(cells[j]);
      here = cells[j];
      i = j + 1;
    }
    return out;
  }
  clear(a, b, wide) {
    const n = Math.ceil(far(a, b));
    for (let i = 1; i <= n; i++)
      if (
        this.blocked(
          a.x + ((b.x - a.x) * i) / n,
          a.y + ((b.y - a.y) * i) / n,
          wide,
        )
      )
        return false;
    return true;
  }
  walkTo(x, y, then) {
    this.stand();
    this.path = this.route(x, y);
    this.arriving = then || null;
    this.stuck = 0;
    if (!this.path.length) {
      this.path = null;
      this.arriving = null;
      then?.();
    }
  }
  world(cx, cy) {
    const k = this.css;
    return { x: this.origin[0] + cx / k, y: this.origin[1] + cy / k };
  }
  tap(cx, cy) {
    const p = this.world(cx, cy);
    if (this.scene.outdoor && !this.flags.has("s-moon") && this.dawn < 0.9) {
      const [ox, oy] = this.origin;
      const mx = this.w * 0.8 - ox * 0.06 + ox;
      const my = 10 - oy * 0.7 + oy;
      if (Math.hypot(p.x - mx, p.y - my) < 15) {
        this.on.flag("s-moon");
        this.on.sound("light");
        return this.think("You tapped the moon. It’s 340 pixels. I counted.");
      }
    }
    if (this.scene.action?.(this.scene.state, this) === "Swing") {
      const [dx, dy] = [p.x - this.me.x, p.y + 20 - this.me.y];
      if (Math.hypot(dx, dy) < 70) {
        this.me.face =
          Math.abs(dx) > Math.abs(dy)
            ? dx > 0
              ? "right"
              : "left"
            : dy > 0
              ? "down"
              : "up";
        return this.swing();
      }
    }
    if (this.bike.on) return this.walkTo(p.x, p.y);
    for (const [id, s] of Object.entries(STOPS)) {
      if (s.scene !== this.sceneId) continue;
      const [mx, my] = s.mark;
      if (Math.abs(p.x - mx) < 22 && p.y > my - 14 && p.y < my + 44)
        return this.walkTo(...s.spot, () => this.arrive(id));
    }
    for (const q of this.people())
      if (
        !q.mute &&
        Math.abs(p.x - q.x) < 13 &&
        p.y < q.y + 4 &&
        p.y > q.y - (q.frames ? 22 : 56)
      ) {
        q.wait = Math.max(q.wait, 6);
        const spot = this.free(
          q.x + (this.me.x < q.x ? -ROOM : ROOM),
          q.y + (q.sit === "front" ? -34 : 2),
        );
        return this.walkTo(spot.x, spot.y, () => this.on.arrive(`npc:${q.id}`));
      }
    const c = this.stray;
    if (
      this.flags.has("s-cat") && !this.catHome && !this.scene.dark &&
      Math.abs(p.x - c.x) < 12 && p.y < c.y + 3 && p.y > c.y - 24
    )
      return this.on.arrive("npc:cat");
    for (const a of this.scene.arts || [])
      if (Math.abs(p.x - a.x) < a.w / 2 + 6 && p.y < 118)
        return this.walkTo(a.x, a.y, () => {
          this.me.face = "up";
          this.on.arrive(`art:${a.index}`);
        });
    for (const q of this.scene.props || []) {
      if (this.gone(q)) continue;
      const [mx, my] = q.mark || [q.x, q.y - 8];
      if (Math.abs(p.x - mx) < 24 && p.y > my - 10 && p.y < q.y) {
        const spot = this.free(q.x, q.y);
        return this.walkTo(spot.x, spot.y, () => this.use(`prop:${q.id}`));
      }
    }
    for (const d of this.scene.doors || [])
      if (!d.art && Math.abs(p.x - d.x) < 22 && p.y < d.y && p.y > d.y - 80)
        return this.walkTo(d.x, d.y + 3, () => this.pass(d));
    for (const e of this.scene.edges || [])
      if (Math.hypot(p.x - e.at[0], p.y - e.at[1]) < Math.min(40, e.r))
        return this.walkTo(...e.at, () => this.pass(e));
    this.walkTo(p.x, p.y);
  }

  pass(d) {
    const no = this.trip?.stay || d.lock?.(this);
    if (no === true) return;
    if (!no) return this.visit(d.to);
    if (this.time - (this.told || -9) < 3) return;
    this.told = this.time;
    this.on.sound("bad");
    this.think(no);
  }

  update(dt) {
    this.time += dt;
    if (this.pending) {
      this.fade = Math.min(1, this.fade + dt * 5);
      if (this.fade === 1) {
        const act = this.pending;
        this.pending = null;
        act();
      }
    } else this.fade = Math.max(0, this.fade - dt * 4);
    this.climate(dt, !this.settled);
    this.settled = true;
    if (this.friday) {
      // The town's own dawn follows the clock from here on.
      const { day, gold } = sunAt(this.hour());
      const up = Math.min(1, day + gold * 0.7);
      this.dawnTo = up > 0.02 ? 0.5 + up / 2 : 0;
    }
    this.dawn += (this.dawnTo - this.dawn) * Math.min(1, dt * 0.8);

    const { me } = this;
    let dx = 0;
    let dy = 0;
    const free = this.mode === "play" && !this.held && !this.pending;
    if (free && !this.cut) {
      for (const k of this.keys) {
        dx += STEPS[k][0];
        dy += STEPS[k][1];
      }
      if (this.pointer && this.time - this.pointer.since > 0.28) {
        const p = this.world(this.pointer.x, this.pointer.y);
        this.stop();
        if (far(p, me) > 8) [dx, dy] = [p.x - me.x, p.y - me.y];
      } else if (this.path) {
        while (this.path.length && far(this.path[0], me) < 1.5)
          // Land on the corner itself, or the next leg clips it.
          Object.assign(me, this.path.shift());
        if (this.path.length)
          [dx, dy] = [this.path[0].x - me.x, this.path[0].y - me.y];
        else {
          const then = this.arriving;
          this.stop();
          then?.();
        }
      }
    }
    this.strain(dt);
    if (this.straining) dx = dy = 0;
    const len = Math.hypot(dx, dy);
    me.moving = false;
    if (me.touch && (me.touch.t += dt) > me.touch.long) me.touch = null;
    this.loiter(dt, free && !this.cut && !len && !me.haul);
    // Talking to somebody who moves: he keeps looking at them.
    if (this.with && this.held && !me.shift && !me.sit && !this.bike.on && far(this.with, me) > 6)
      me.face = this.toward(me, this.with);
    if (me.shift) {
      const { p, x, y } = me.shift;
      const was = { x: me.x, y: me.y };
      this.walk(me, { x, y }, dt, WALK * 0.75);
      if (far(me, { x, y }) < 1 || (me.shift.for += dt) > 1.6 || far(was, me) < 0.01) {
        me.shift = me.way = null;
        me.moving = false;
        this.greet(p);
      }
    }
    if (me.astride && (me.astride.t += dt) > 0.34) me.astride = null;
    this.bike.hop = Math.max(0, (this.bike.hop || 0) - dt);
    if (this.cut) {
      // In a play he only moves when the play says so.
      const was = me.step;
      if (free) this.act2(dt);
      if (me.step === was) me.moving = false;
    }
    if (len) {
      const speed =
        (this.bike.on ? RIDE : WALK) *
        (this.scene.pace?.(this.scene.state) ?? 1) *
        (this.vars.awake ? 1.1 : 1) *
        (this.trip?.pace ?? 1) *
        (this.bike.hop > 0 || (me.touch?.img && me.touch.t < 0.36) ? 0 : 1) *
        (0.5 + 0.5 * (this.push = Math.min(1, (this.push || 0) + dt * 7))) *
        dt;
      const go = this.path ? Math.min(speed, len) : speed;
      const vx = (dx / len) * go;
      const vy = (dy / len) * go;
      const before = { x: me.x, y: me.y };
      if (!this.blocked(me.x + vx, me.y)) me.x += vx;
      if (!this.blocked(me.x, me.y + vy)) me.y += vy;
      const moved = far(before, me);
      if (Math.abs(dx) > Math.abs(dy) * 0.9)
        me.face = dx > 0 ? "right" : "left";
      else me.face = dy > 0 ? "down" : "up";
      me.moving = moved > 0.05;
      if (me.moving && me.touch) me.touch = null;
      // The first foot lands a quarter of the way in, then every half.
      const foot = () => Math.floor((me.step + LOPE / 4) / (LOPE / 2));
      const old = foot();
      me.step += moved;
      if (!this.bike.on && foot() !== old)
        this.on.sound(
          "step",
          this.open && this.wx.rain > 0.3 ? "wet" : this.scene.floor,
        );
      if (this.path && moved < go * 0.2 && (this.stuck += dt) > 0.5) {
        const then = this.arriving;
        this.stop();
        if (then && !this.pending) then();
      }
      this.doorways(dy);
    } else {
      this.push = 0;
      if (!this.cut) me.step = 0;
    }
    if (this.bike.on) {
      Object.assign(this.bike, { x: me.x, y: me.y, face: me.face });
      this.rev =
        (this.rev || 0) +
        ((me.moving ? 1 : 0) - (this.rev || 0)) * Math.min(1, dt * 5);
      this.wheel = (this.wheel || 0) + this.rev * 170 * dt;
      this.on.engine(this.rev);
    }
    if (this.mode === "play" && !this.cut) {
      for (const [id, [scene, x, y]] of Object.entries(RECEIPTS))
        if (
          !this.night &&
          scene === this.sceneId &&
          !this.got.has(id) &&
          far(me, { x, y }) < 15
        ) {
          this.got = new Set(this.got).add(id);
          this.reach(x, y, this.art.receipt);
          this.on.receipt(id);
        }
      this.sense();
    }
    if (free && this.cut) {
      if (this.near) this.on.near((this.near = null), null);
      if (this.label) this.on.action?.((this.label = null));
      this.target = this.trail = null;
    } else if (free) {
      for (const l of this.later.filter((l) => l.at < this.time)) {
        this.later = this.later.filter((k) => k !== l);
        l.fn();
      }
      const cue = !this.night && !this.trip && !this.fade && cueFor(this);
      if (cue) return void this.direct(cue.play);
      if (!this.night) this.scene.tick?.(this, this.scene.state, dt);
      afterwards(this, dt);
      this.stepTrip(dt);
      const label = this.tripAct?.label || this.scene.action?.(this.scene.state, this) || null;
      if (label !== this.label) this.on.action?.((this.label = label));
      if (this.musing.length && !this.bubbles.some((b) => b.p === this.me))
        this.think(this.musing.shift());
      this.pathfind(dt);
    }
    this.flash = Math.max(0, this.flash - dt * 2.2);
    this.shock = Math.max(0, (this.shock || 0) - dt * 26);
    this.tail(dt);
    this.settle(dt);
    this.crowd(dt);
    this.peek(dt);
    this.chatter(dt);
    this.puff(dt);
  }
  doorways(dy) {
    if (this.pending || this.mode !== "play" || this.night?.dream) return;
    if (this.scene.exit) {
      const [x, y] = this.scene.exit;
      if (dy > 0 && this.me.y > y && Math.abs(this.me.x - x) < 17) {
        const s = this.scene;
        if (s.exitOpen && !s.exitOpen(s.state)) {
          this.me.y = y;
          return this.pass({ lock: () => s.shut });
        }
        s.leave?.(this, s.state);
        this.visit(s.door);
      }
    }
    for (const e of this.scene.edges || []) {
      const { x, y, face } = this.me;
      const [ex, ey] = e.at;
      const past = { left: ex - x, right: x - ex, up: ey - y, down: y - ey }[
        e.side
      ];
      const off = /left|right/.test(e.side) ? y - ey : x - ex;
      if (past > 0 && Math.abs(off) < e.r && face === e.side) return this.pass(e);
    }
    if (dy < 0 && !this.path && !this.bike.on)
      for (const d of this.scene.doors || [])
        if (!d.art && this.me.y < d.y + 2.5 && Math.abs(this.me.x - d.x) < 13)
          this.pass(d);
  }
  sense() {
    let near = null;
    let best = Infinity;
    const offer = (id, x, y, reach, handicap = 0) => {
      const d = far(this.me, { x, y });
      if (d < reach && d + handicap < best) [near, best] = [id, d + handicap];
    };
    // In a dream there is only ever one thing to do.
    const act = this.night?.dream && this.scene.props?.find((p) => p.id === "dream-act");
    if (act) {
      if (!this.gone(act)) offer("prop:dream-act", act.x, act.y, act.reach);
    } else if (!this.bike.on) {
      for (const [id, s] of Object.entries(STOPS))
        if (s.scene === this.sceneId) offer(id, ...s.spot, 24);
      for (const p of this.people())
        if (!p.mute) offer(`npc:${p.id}`, p.x, p.y, p.reach || 28, 6);
      // Lyusha, when it's along.
      if (this.flags.has("s-cat") && !this.catHome && !this.scene.dark)
        // Only right up close, or it would be on offer all night.
        offer("npc:cat", this.stray.x, this.stray.y, 15, 40);
      for (const d of this.scene.doors || [])
        if (!d.art) offer(`door:${d.to}`, d.x, d.y, 24, 2);
      for (const e of this.scene.edges || [])
        offer(`edge:${e.to}`, ...e.at, 34, 8);
      for (const a of this.scene.arts || [])
        offer(`art:${a.index}`, a.x, a.y, 34);
      for (const p of this.scene.props || [])
        if (!this.gone(p))
          offer(`prop:${p.id}`, p.x, p.y, p.reach, p.first ? -30 : p.after || 0);
      if (this.sceneId === "street")
        offer("bike", this.bike.x, this.bike.y, 22, 4);
    }
    // One thing at a time: what the evening asks for comes first.
    if (this.trip?.act?.r < Infinity && this.tripAct) near = null;
    // Comfortable, and nobody to talk to: the only thing left is getting up.
    if (this.me.sit && !near?.startsWith("npc:") && (!near || this.scene.props?.some((p) => `prop:${p.id}` === near && /^sit\b/i.test(this.verb(p) || "") ) || near.startsWith("prop:thing"))) near = "prop:up";
    if (near !== this.near) {
      this.near = near;
      if (near === "prop:up") return this.on.near(near, "Get up");
      const prop =
        near?.startsWith("prop:") &&
        this.scene.props.find((p) => `prop:${p.id}` === near);
      this.on.near(near, prop ? this.verb(prop) : null);
    }
  }

  // ----------------------------------------------------------- townspeople
  // The dotted line on the ground: worked out again when the player strays.
  pathfind(dt) {
    const at = this.here();
    this.target = at;
    if (!at || this.bike.on) return void (this.trail = null);
    this.sincePath = (this.sincePath || 0) + dt;
    const t = this.trail;
    const moved = !t || far(t.from, this.me) > 26 || far(t.to, at) > 12;
    if (!moved || (t && this.sincePath < 0.35)) return;
    this.sincePath = 0;
    const from = { x: this.me.x, y: this.me.y };
    const pts = [];
    let last = from;
    for (const p of this.route(at.x, at.y)) {
      const n = Math.floor(far(last, p) / 13);
      for (let i = 1; i <= n; i++)
        pts.push({
          x: last.x + ((p.x - last.x) * i) / n,
          y: last.y + ((p.y - last.y) * i) / n,
        });
      last = p;
    }
    this.trail = { from, to: { x: at.x, y: at.y }, pts };
  }
  // The stray, once it has decided that Sebas belongs to it.
  tail(dt) {
    const c = this.stray;
    c.shake = Math.max(0, (c.shake || 0) - dt);
    if (this.wetness && !this.roofed(c)) c.soaked = true;
    if (!this.flags.has("s-cat") || this.mode !== "play") return;
    if (c.jump && (c.jump.t += dt) > 0.38) c.jump = null;
    if (this.bike.on) {
      if (!this.flags.has("s-ride") && this.me.moving) {
        this.on.flag("s-ride");
        this.on.flag("tape-warmth");
        this.on.sound("purr");
        this.think("Hold on, cat. There’s no helmet in your size.");
      }
      return Object.assign(c, { x: this.me.x, y: this.me.y, v: 0, sit: 1, still: 1 });
    }
    // Sent home, it goes home: on foot, with its tail up.
    const home = this.catHome;
    const door = home && this.scene.doors?.find((d) => d.to === "home");
    const perch = this.perch();
    if (perch) {
      live(c, dt);
      return Object.assign(c, perch, { moving: false, way: null });
    }
    if (home) {
      if (c.inside === this.hop) return;
      // Out by the nearest door, tail up. It knows the way from anywhere.
      const { x, y } = door || (this.sceneId === "home" ? { x: 296, y: 232 } : this.door(c));
      live(c, dt, 84);
      if (this.walk(c, { x, y: y + 4 }, dt, c.v)) c.inside = this.hop;
    } else {
      // It has opinions about rain. If he stands in it, that's his business.
      const roof = this.wetness && !this.me.moving && !this.held && nearestDry(this.sceneId, c);
      if (roof && roof.far < 150 && far(roof, this.me) < 170) {
        const there = roof.far < 3;
        if (there && c.soaked) {
          c.soaked = false;
          c.shake = 0.75;
          this.hear(c, "drops");
          this.shed(c.x, c.y - 10, "#dbe9fa", 12);
        }
        live(c, dt, there ? 0 : 150);
        if (there) Object.assign(c, { moving: false, way: null });
        else this.walk(c, roof, dt, c.v);
        if (c.face === "left") c.dir = -1;
        if (c.face === "right") c.dir = 1;
        return;
      }
      const d = far(c, this.me);
      c.go = d > 34 || (c.go && d > 22);
      live(c, dt, c.go ? (d > 150 ? 230 : d > 60 ? 150 : 88) : 0);
      if (!c.v) {
        c.moving = false;
        c.way = null;
        // Once it has settled, it faces him.
        if (c.still > 0.5 && c.still < 0.6) c.dir = this.me.x < c.x ? -1 : 1;
        return;
      }
      this.walk(c, this.me, dt, c.v);
    }
    if (c.face === "left") c.dir = -1;
    if (c.face === "right") c.dir = 1;
  }
  // At home because he asked, or because of a promise about Whiskas.
  get catHome() {
    return (
      this.vars.cat === "home" ||
      (this.flags.has("cat-home") && !this.flags.has("wk"))
    );
  }
  // The motorbike has a favourite passenger, and it isn't a person.
  perch() {
    if (
      this.sceneId !== "street" ||
      this.bike.on ||
      this.catHome ||
      this.company()?.id !== "ciri"
    )
      return null;
    const side = { right: -15, left: 15 }[this.bike.face] || 0;
    return { x: this.bike.x + side, y: this.bike.y + 0.4 };
  }
  // Is anything that matters behind the mission box?
  peek(dt) {
    if ((this.peeked = (this.peeked || 0) - dt) > 0) return;
    this.peeked = 0.25;
    const [x1, y1, x0 = 0, y0 = 0] = this.corner;
    const [ox, oy] = this.origin;
    const under = ([x, y]) =>
      x - ox > x0 - 8 && x - ox < x1 + 8 && y - oy > y0 - 6 && y - oy < y1 + 8;
    const spots = [this.me, ...this.people()].flatMap((p) => [
      [p.x, p.y - 4],
      [p.x, p.y - (p.frames ? 12 : 48)],
    ]);
    if (this.target?.mark) spots.push(this.target.mark);
    for (const b of this.bubbles) spots.push([b.p.x, b.p.y - 72]);
    const hid = Boolean(x1) && this.mode === "play" && spots.some(under);
    if (hid !== this.hid) this.on.cover?.((this.hid = hid));
  }
  crowd(dt) {
    if ((this.ear = (this.ear || 0) - dt) < 0) {
      this.ear = 0.5;
      this.listen();
      this.hum();
    }
    for (const p of [...this.people(), this.me])
      if (p.eat) this.chew(p, dt);
    this.quietFor = Math.max(0, (this.quietFor || 0) - dt);
    const cast = this.script?.lines.map(([id]) => this.speaker(id)) || [];
    const last = this.script?.lines[this.script.i - 1];
    const speaker = last && this.speaker(last[0]);
    for (const p of [...this.people(), this.me]) {
      p.hop = Math.max(0, (p.hop || 0) - dt);
      if (p.emote && (p.emote.life -= dt) < 0) p.emote = null;
    }
    for (const p of this.people()) {
      this.greet(p);
      if (p.frames) continue;
      if (p.pal) {
        this.follow(p, dt);
        continue;
      }
      if (p.led) continue;
      if (p.trek) {
        // Stopped by Sebas on the way: even wet people are polite.
        if (this.held && this.with === p) {
          p.step = 0;
          p.face = this.toward(p);
        } else if (this.walk(p, p.trek, dt, p.pace || (this.wetness ? 108 : 74))) {
          p.trek = p.pace = null;
          Object.assign(p, p.base);
          p.after?.();
          p.after = null;
        }
        continue;
      }
      const close = this.mode === "play" && far(p, this.me) < 34;
      this.idle(p, dt, close || cast.includes(p));
      if (p.sit) continue;
      if (p.dance && !close && !this.reduced) {
        // Round and round, arms out.
        p.face = ["down", "right", "up", "left"][Math.floor(this.time * 3.2) % 4];
        if (Math.random() < dt * 0.8) p.hop = 0.4;
        continue;
      }
      const other =
        speaker && speaker !== p
          ? speaker
          : cast.find((q) => q && q !== p) || null;
      const talking = cast.includes(p) && other;
      if (!p.walk) {
        if (this.amble(p, dt, close || talking)) continue;
        p.face = close
          ? this.toward(p)
          : talking
            ? this.toward(p, other)
            : p.glance || p.stand || (p.stand = p.face);
        continue;
      }
      if (talking && !close) {
        // Walk up to whoever you are talking to, then look at them.
        const gap = clamp(other.x, ...p.walk) - p.x;
        if (Math.abs(gap) > 40) this.stroll(p, Math.sign(gap), dt);
        else {
          p.step = 0;
          p.face = this.toward(p, other);
        }
        continue;
      }
      if (close || p.wait > 0 || this.held) {
        p.wait -= dt;
        p.step = 0;
        p.face = close ? this.toward(p) : p.glance || p.face;
        continue;
      }
      this.stroll(p, p.dir, dt);
      if (p.x > p.walk[1] || p.x < p.walk[0]) {
        p.x = clamp(p.x, ...p.walk);
        p.dir *= -1;
        this.rest(p);
      } else if (Math.random() < dt * 0.06) this.rest(p);
    }
  }
  // Whoever has a post still shifts about on it: two steps, a look, and back.
  amble(p, dt, busy) {
    if (p.still || this.reduced) return false;
    p.itch = (p.itch ?? 3 + Math.random() * 6) - dt;
    if (busy || this.held) {
      p.aside = null;
      if (Math.abs(p.x - p.base.x) < 1) return false;
      p.step = 0;
      return false;
    }
    if (!p.aside && p.itch < 0) {
      const out = Math.abs(p.x - p.base.x) > 2;
      const x = out ? p.base.x : p.base.x + (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 9);
      p.aside = { x, y: p.base.y };
      p.itch = out ? 5 + Math.random() * 8 : 1.6 + Math.random() * 2.4;
    }
    if (!p.aside) return false;
    const gap = p.aside.x - p.x;
    const v = Math.min(Math.abs(gap), 26 * dt);
    p.x += Math.sign(gap) * v;
    p.step += v;
    p.face = gap > 0 ? "right" : "left";
    if (Math.abs(gap) < 0.5) {
      p.aside = null;
      p.step = 0;
      p.face = "down";
    }
    return true;
  }
  // Walks where he walks, a couple of steps behind, round the same corners,
  // and stops when he stops.
  follow(p, dt) {
    const { me } = this;
    if (this.bike.on)
      return void Object.assign(p, { x: me.x, y: me.y, step: 0, way: null });
    if (this.cut) return;
    const d = far(p, me);
    if (d < 15) {
      p.side ||= this.free(me.x + 26, me.y + 6);
      this.walk(p, p.side, dt, 80);
      return;
    }
    p.side = null;
    p.go = d > 46 || (p.go && d > 30);
    if (!p.go) {
      p.step = 0;
      p.way = null;
      p.face = this.toward(p);
      return;
    }
    this.walk(p, me, dt, d > 180 ? 235 : d > 90 ? 160 : 98);
  }
  // What the room should sound like from where he is standing.
  hum() {
    const s = this.scene;
    const title = this.mode === "title";
    this.on.tune?.(
      title
        ? "street"
        : ((typeof s.tune === "function" ? s.tune(s.state, this) : s.tune) ??
            (s.dark && !/grave|bathroom/.test(this.sceneId) ? "dread" : this.sceneId)),
      this.open ? this.wx.kind : "",
    );
    const beds = { ...s.bed };
    for (const { bed, x, y, r } of s.sources || [])
      beds[bed] = Math.max(
        beds[bed] || 0,
        1 - Math.hypot(this.me.x - x, this.me.y - y) / r,
      );
    const w = this.wx;
    if (this.open) {
      beds.rain = w.rain;
      beds.wind = Math.max(beds.wind || 0, w.wind * 0.9);
      if (beds.crickets) beds.crickets *= (1 - w.rain) * (1 - w.day);
    } else if (ROOFED.includes(this.sceneId)) beds.roof = w.rain;
    this.on.beds?.(beds);
    if (title || (this.calling -= 0.5) > 0) return;
    const calls = [
      ...(s.calls || []).filter(
        (c) => !this.open || w.day < 0.4 || !/owl|frog|dog/.test(c),
      ),
      ...(this.open ? extraCalls(w, s.outdoor) : []),
    ];
    // Never the same one twice in a row.
    const pool = calls.filter((c) => c !== this.called);
    if (!pool.length) return;
    this.calling = CALL[0] + Math.random() * (CALL[1] - CALL[0]);
    this.called = pool[Math.floor(Math.random() * pool.length)];
    this.on.sound(this.called);
  }
  // The hand goes up, and the sound comes when the teeth do.
  chew(p, dt) {
    if (p.trek || this.reduced) return;
    const now = chew(p, dt);
    if (now === "smoke")
      for (let i = 0; i < 5; i++)
        this.smoke.push({
          x: p.x + (p.face === "left" ? -5 : 5) + i,
          y: p.y - 32 - i * 2,
          age: i * 0.15,
          drift: 5,
        });
    else if (now === "steam")
      this.smoke.push({ x: p.x, y: p.y - 36, age: 1.2, drift: 3 });
    else if (now && (p === this.me || far(p, this.me) < 90)) this.on.sound(now);
  }
  // Which way somebody with their hand full is looking: front, side or away.
  profile(p) {
    const way = p.sit ? p.sit.pose || p.sit : p.face;
    if (way === "left" || way === "right") return "side";
    return way === "back" || way === "up" ? null : "front";
  }
  body(p) {
    return p.grip || (p.eat && !p.trek && this.profile(p)) ? p.sheet.free : p.sheet;
  }
  stroll(p, dir, dt) {
    const step = (PACE[p.id] || 34) * dt;
    p.x += dir * step;
    p.step += step;
    p.face = dir > 0 ? "right" : "left";
  }
  rest(p) {
    p.wait = (p.id === "courier" ? 0.6 : 1.5) + Math.random() * 3;
    p.face = "down";
  }
  // Nobody stands like a statue: they look about, and it shows how they feel.
  idle(p, dt, busy) {
    p.glance = busy ? null : p.glance;
    if ((p.next = (p.next ?? 1 + Math.random() * 5) - dt) > 0) return;
    p.next = 2.5 + Math.random() * 5;
    if (busy || this.held) return;
    const roll = Math.random();
    if (
      roll > 0.86 && !p.sit && !p.lying && !p.eat && !p.touch && !p.moving && !p.aside && !p.trek &&
      p.sheet?.arm && !p.sheet.small && p.id !== "courier" && !this.reduced && !p.walk
    ) {
      const way = pick(["yawn", "stretch", "hair", "foot", "watch"]);
      p.glance = "down";
      p.face = "down";
      p.touch = { t: 0, long: idleFor(way), way, idle: true };
      p.next = idleFor(way) + 2;
      return;
    }
    if (p.glance) p.glance = null;
    else if (roll < 0.45 && !p.sit) {
      p.glance = Math.random() < 0.5 ? "left" : "right";
      p.next = 0.8 + Math.random() * 1.2;
    } else if (roll < 0.72) this.show(p, EMOTE[p.mood]);
    else if (/excited|happy|laughing/.test(p.mood)) p.hop = 0.4;
  }
  // A few words as Sebas comes past, once a visit, warmer the better they
  // know him. Fast bikes get their own opinion.
  greet(p) {
    if (this.mode !== "play" || this.held || this.pending) return;
    if (this.cut || p.trek) return;
    const life = lives[p.id];
    const fast = this.bike.on && (this.rev || 0) > 0.5;
    if (!life?.hail || p.hailed || this.quietFor > 0) return;
    if (far(p, this.me) > (fast ? 90 : 56) || !this.onScreen(p)) return;
    if (this.script) {
      // The others can pick their talk up again once he has been greeted.
      if (this.script.lines.some(([id]) => id === p.id || id === "sebas"))
        return;
      this.played[this.script.at].delete(this.script.n);
      this.script = null;
      this.nextBubble = 3;
    }
    if (this.bubbles.some((b) => b.p !== this.me)) return;
    if (this.me.moving === false && !p.near) {
      // Let him stand next to someone for a moment before they speak.
      p.near = true;
      this.quietFor = 0.5;
      return;
    }
    p.hailed = true;
    p.near = false;
    p.visits = (p.visits || 0) + 1;
    const text =
      fast && life.bike
        ? life.bike[p.visits % life.bike.length]
        : this.wetness && WET[p.id]
          ? voiced((this.me.brolly?.way === "open" && COVERED[p.id]) || WET[p.id][p.visits % 2]).text
        : hailOf(p.id, this.know(), p.visits - 1);
    this.speak(p, text, p.mood);
    if (p.frames) this.show(p, "heart");
    this.nextBubble = 3;
    this.quietFor = 2.6;
  }
  toward(p, other = this.me) {
    const dx = other.x - p.x;
    const dy = other.y - p.y;
    return Math.abs(dx) > Math.abs(dy)
      ? dx > 0
        ? "right"
        : "left"
      : dy > 0
        ? "down"
        : "up";
  }
  chatter(dt) {
    this.bubbles = this.bubbles.filter((b) => {
      b.life -= dt;
      if (b.life < 0.2) b.el.classList.add("is-going");
      if (b.life < 0) b.el.remove();
      return b.life >= 0;
    });
    if (this.held || this.pending || this.cut || this.trip || this.night || this.way?.met || (this.nextBubble -= dt) > 0)
      return;
    this.nextBubble = 0.6;
    if (!this.script) this.script = this.pickScript();
    const line = this.script?.lines[this.script.i];
    if (!line) {
      if (this.script) this.nextBubble = 3.2;
      this.script = null;
      return;
    }
    const p = this.speaker(line[0]);
    if (!p || !this.onScreen(p)) return void (this.script = null);
    // Sebas finishes his own thought before he answers anyone.
    if (
      p === this.me &&
      (this.musing.length || this.bubbles.some((b) => b.p === p))
    )
      return;
    this.script.i++;
    if (p === this.me) {
      this.think(line[1]);
      this.nextBubble = 1.5 + line[1].length * 0.045;
      return;
    }
    this.nextBubble = this.speak(p, line[1], line[2]) * 0.78;
  }
  speak(p, text, mood) {
    const el = document.createElement("p");
    el.className = "bubble";
    el.textContent = text;
    this.layer.append(el);
    const life = 2.2 + text.length * 0.055;
    this.bubbles.push({ p, el, life, mood });
    if (mood === "laughing" || mood === "excited") p.hop = 0.4;
    return life;
  }
  speaker(id) {
    if (id === "sebas") return this.mode === "play" ? this.me : null;
    return this.people().find((p) => p.id === id);
  }
  onScreen(p) {
    const x = p.x - this.origin[0];
    const y = p.y - this.origin[1];
    return (
      x > 30 &&
      x < this.w - 30 &&
      y > 66 &&
      y < (this.mode === "title" ? this.h * 0.56 : this.h + 10)
    );
  }
  // Conversations are played in order, whole, by people who are both here.
  pickScript() {
    // Nobody makes small talk over her family.
    if (this.sceneId === "mill" && this.flags.has("t4-on") && !this.flags.has("t4")) return null;
    const list = ambientOf(this.sceneId, this.know());
    const at = this.sceneId + (low(this) ? "-low" : "");
    const seen = (this.played[at] ??= new Set());
    const know = this.know();
    // Nobody uses his name, or chats with him, before they have met.
    const met = (s) =>
      !s.lines.some(([id]) => id === "sebas") &&
      !s.lines.some(([, text]) => /Sebas\b(?!tian)/.test(text))
        ? true
        : s.lines.every(([id]) => id === "sebas" || knows(id, this.flags));
    const fits = (s, i) =>
      !seen.has(i) &&
      met(s) &&
      (!s.when || s.when(know)) &&
      s.lines.every(([id]) => {
        const p = this.speaker(id);
        return p && this.onScreen(p);
      });
    // While it rains, people talk about the rain first.
    let i = know.wet ? list.findIndex((s, n) => s.when?.wet && fits(s, n)) : -1;
    // Two people who've just become friends don't wait for their turn either.
    if (i < 0) i = list.findIndex((s, n) => s.when?.duo && fits(s, n));
    if (i < 0) i = list.findIndex(fits);
    if (i < 0 && list.length && seen.size > list.length * 0.6) {
      seen.clear();
      i = list.findIndex(fits);
    }
    if (i < 0) return null;
    seen.add(i);
    return { lines: list[i].lines, i: 0, n: i, at };
  }
  hush() {
    for (const b of this.bubbles) b.el.remove();
    this.bubbles = [];
    this.script = null;
  }
  puff(dt) {
    if (this.reduced) return;
    for (const [x, y] of this.scene.smoke || [])
      if (Math.random() < dt * 5)
        this.smoke.push({
          x: x + Math.random() * 6 - 3,
          y,
          age: 0,
          drift: 4 + Math.random() * 8,
        });
    for (const s of this.smoke) {
      s.age += dt;
      s.y += dt * (s.fall || -17);
      s.x += dt * s.drift;
    }
    this.smoke = this.smoke.filter((s) => s.age < 2.6);
  }

  // ---------------------------------------------------------------- drawing
  resize() {
    const dpr = window.devicePixelRatio || 1;
    const { clientWidth: vw, clientHeight: vh } = this.view.parentElement;
    this.boxW = vw;
    const k = Math.max(
      1,
      Math.round(
        Math.min((vh * dpr) / 270, (vw * dpr) / (vw < vh ? 230 : 400)),
      ),
    );
    this.css = k / dpr;
    this.w = Math.ceil((vw * dpr) / k);
    this.h = Math.ceil((vh * dpr) / k);
    this.view.width = this.light.width = this.w;
    this.view.height = this.light.height = this.h;
    this.view.style.width = `${this.w * this.css}px`;
    this.view.style.height = `${this.h * this.css}px`;
    this.g.imageSmoothingEnabled = false;
    const [x, y] = this.aim();
    this.cam = { x, y };
    this.place();
  }
  // Where the middle of the free part of the screen should look.
  aim() {
    const s = this.scene;
    const ix = this.inset[0] / this.css;
    const iy = this.inset[1] / this.css;
    let { x, y } = this.look || this.me;
    y -= 26;
    if (this.mode === "title") {
      x = this.reduced ? 560 : 640 + Math.sin(this.time * 0.05) * 330;
      y = 250;
    }
    x += ix;
    y += iy;
    const w = this.w / 2;
    const h = this.h / 2;
    // On a phone the way out sits at the bottom, so keep Sebas above it.
    const foot =
      this.boxW < 800 && this.sceneId !== "street" ? 170 / this.css : 0;
    if (s.outdoor)
      return [
        clamp(x, w, s.w - w),
        clamp(y, h - 40, 500 - h + foot + Math.max(0, iy)),
      ];
    return [
      clamp(x, w - 8 + Math.min(0, ix * 2), s.w - w + 8 + Math.max(0, ix * 2)),
      clamp(
        y,
        h - 64 + Math.min(0, iy * 2),
        s.h - h + 8 + foot + Math.max(0, iy * 2),
      ),
    ];
  }
  place() {
    const n = this.shock || 0;
    const wave = (f) => Math.round(Math.sin(this.time * f) * n);
    this.origin = [
      Math.round(this.cam.x - this.w / 2) + wave(83),
      Math.round(this.cam.y - this.h / 2) + wave(61),
    ];
  }
  glowOf(r, color) {
    const key = `${r}|${color}`;
    if (!this.glows.has(key)) this.glows.set(key, glow(r, color));
    return this.glows.get(key);
  }
  loop(now) {
    this.frame = requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.update(dt);
    const [x, y] = this.aim();
    const ease = this.reduced ? 1 : 1 - Math.exp(-dt * 7);
    this.cam.x += (x - this.cam.x) * ease;
    this.cam.y += (y - this.cam.y) * ease;
    this.place();
    this.draw();
  }

  sky(g, ox, oy) {
    const d = this.dawn;
    const late = Math.max(0, d * 2 - 1);
    const top = mix(
      mix([22, 25, 44], [44, 48, 84], Math.min(1, d * 2)),
      [122, 148, 178],
      late,
    );
    const low = mix(
      mix([38, 45, 72], [112, 78, 104], Math.min(1, d * 2)),
      [255, 188, 138],
      late,
    );
    // Clouds close it, and on a Friday the day opens it.
    const { cloud, lift = 0 } = this.wx;
    const high = this.sunny.day;
    const tone = (c, blue) => {
      const m = mix(c, blue, high * 0.9);
      const grey = 40 + late * 120;
      return mix(m, [grey, grey + 5, grey + 18], cloud * 0.55).map(
        (v) => v + lift * 26,
      );
    };
    top.splice(0, 3, ...tone(top, [92, 146, 204]));
    low.splice(0, 3, ...tone(low, [178, 212, 230]));
    const h = 212 - oy;
    const from = -oy - 140;
    for (let i = 0; i < 16; i++) {
      const y0 = Math.round(from + ((h - from) * i) / 16);
      g.fillStyle = css(mix(top, low, i / 15));
      g.fillRect(
        0,
        i ? y0 : 0,
        this.w,
        Math.ceil((h - from) / 16) + (i ? 0 : Math.max(0, y0)),
      );
    }
    g.fillStyle = "#e7d8b8";
    for (let i = 0; i < 70; i++) {
      const x = ((i * 197.3) % (this.w + 40)) - ((ox * 0.12) % 40);
      const y = ((i * 83.7) % 260) - 150 - oy * 0.9;
      const twinkle = this.reduced
        ? 0.7
        : 0.5 + 0.5 * Math.sin(this.time * 1.4 + i * 2.1);
      g.globalAlpha = (1 - late) * twinkle * 0.8 * (1 - cloud * 0.9);
      if (g.globalAlpha > 0.02) g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    g.globalAlpha = (1 - late) * (1 - cloud * 0.7);
    const mx = Math.round(this.w * 0.8 - ox * 0.06);
    const my = Math.round(10 - oy * 0.7);
    if (late < 0.95) {
      g.fillStyle = "#e7d8b8";
      for (let y = -9; y <= 9; y++) {
        const w = Math.round(Math.sqrt(90 - y * y));
        g.fillRect(mx - w, my + y, w * 2, 1);
      }
      g.fillStyle = "#cbbd9f";
      g.fillRect(mx - 4, my - 3, 4, 3);
      g.fillRect(mx + 2, my + 2, 3, 2);
    }
    g.globalAlpha = 1;
  }
  sea(g, ox, oy) {
    const y0 = 438 - oy;
    if (y0 > this.h) return;
    const late = Math.max(0, this.dawn * 2 - 1);
    const deep = mix([33, 43, 70], [96, 116, 140], late);
    g.fillStyle = css(deep);
    g.fillRect(0, y0, this.w, this.h - y0);
    const t = this.reduced ? 0 : this.time;
    for (let r = 0; r * 5 + y0 < this.h; r++) {
      g.fillStyle = css(
        mix(
          deep,
          late > 0.5 ? [255, 200, 160] : [126, 144, 176],
          0.18 + 0.12 * (r % 3),
        ),
      );
      const gap = 46 + (r % 4) * 13;
      const shift = Math.sin(t * 0.5 + r) * 7 + t * (r % 2 ? 4 : -3) - ox;
      for (
        let x = ((((shift + r * 29) % gap) + gap) % gap) - gap;
        x < this.w;
        x += gap
      )
        g.fillRect(Math.round(x), y0 + 3 + r * 5, 10 + ((r * 7) % 14), 1);
    }
    g.fillStyle = "#c7cfd2";
    for (let x = -(ox % 24) - 24; x < this.w; x += 24)
      g.fillRect(
        Math.round(x),
        y0 + Math.round(1 + Math.sin(t * 1.3 + (x + ox) * 0.05)),
        15,
        1,
      );
    g.fillStyle = "#e5a94f";
    for (const lx of this.scene.lampX)
      for (let i = 0; i < 7; i++) {
        const x = lx - ox + Math.round(Math.sin(t * 2 + i * 1.7 + lx) * 3);
        g.globalAlpha = 0.55 * (1 - late) * (1 - i / 8);
        g.fillRect(x - 4 + (i % 3), y0 + 4 + i * 5, 8 - (i % 3) * 2, 2);
      }
    g.globalAlpha = 1;
  }

  draw() {
    const { g, scene } = this;
    const [ox, oy] = this.origin;
    if (scene.outdoor) this.sky(g, ox, oy);
    else {
      g.fillStyle = "#15111b";
      g.fillRect(0, 0, this.w, this.h);
    }
    g.drawImage(
      typeof scene.bg === "function" ? scene.bg(scene.state) : scene.bg,
      -ox,
      -oy,
    );
    if (scene.horizon)
      daylight(g, this.w, this.h, scene.horizon - oy, this.wx);
    if (scene.outdoor) this.sea(g, ox, oy);
    if (scene.puddles) this.wet(g, ox, oy);

    const list = scene.items.map((i) => ({
      img:
        typeof i.img === "function"
          ? i.img(scene.state, this.reduced ? 0 : this.time, this)
          : i.img,
      // Things rock a little when he puts a hand on them.
      x:
        i.x +
        (i.nudged && !this.reduced && this.time - i.nudged < 0.4
          ? Math.round(Math.sin((this.time - i.nudged) * 32) * 1.6)
          : 0),
      y: i.y,
      z: i.y + (i.above || 0),
      shade: i.solid?.[0],
      tree: i.tree && i,
    }));
    const sent = this.catHome;
    for (const p of [...this.people(), ...this.leaving])
      if (!(
        (p.frames &&
          p.id === "cat" &&
          this.flags.has("s-cat") &&
          (!sent || this.stray.inside !== this.hop) &&
          !(sent && this.sceneId === "home" && this.stray.inside === this.hop) &&
          this.mode === "play") ||
        (this.bike.on && (p.pal || p === this.trip?.ride))
      ))
        {
          list.push(this.pose(p));
          const cover = hat(p, this);
          if (cover) list.push(cover);
        }
    if (this.mode === "play" && scene.actors)
      list.push(
        ...scene.actors(scene.state, this.reduced ? 0 : this.time, this),
      );
    if (this.mode === "play" && this.trip) list.push(...found(this.trip, this.reduced ? 0 : this.time));
    const perch = this.mode === "play" && this.perch();
    if (
      this.mode === "play" &&
      (perch ||
        (this.flags.has("s-cat") &&
          !scene.dark &&
          !(sent && this.stray.inside === this.hop)))
    ) {
      const c = this.stray;
      // On the bike it's part of the picture of the bike.
      c.view = perch && /up|down/.test(this.bike.face) ? this.bike.face : "side";
      if (!this.bike.on || this.me.astride) {
        // Up onto the seat, or down from it, in one small arc.
        const k = c.jump ? ease(Math.min(1, c.jump.t / 0.38)) : 1;
        const from = c.jump || c;
        const up = this.bike.on || perch ? 25 : 0;
        const y = from.y + (c.y - from.y) * k;
        const lift = (from.h || 0) * (1 - k) + up * k + (c.jump ? Math.sin(k * Math.PI) * 10 : 0);
        list.push({
          img: kittenFrame(c, this.reduced),
          x: from.x + (c.x - (this.bike.on ? 16 * (this.me.face === "left" ? -1 : 1) : 0) - from.x) * k + (c.shake && !this.reduced ? Math.round(Math.sin(this.time * 58) * 1.7 * Math.min(1, c.shake * 3)) : 0),
          y: y - lift + PAWS,
          z: c.y + 0.3,
          shade: lift > 14 ? 0 : 12,
          shadeY: y,
        });
      }
    }
    if (scene.press) {
      const beat = (this.time * 0.6) % 1;
      const drop = this.reduced
        ? 4
        : beat < 0.12
          ? (beat / 0.12) * 11
          : Math.max(0, 11 - (beat - 0.12) * 16);
      list.push({
        img: scene.press.head,
        x: scene.press.x - 6,
        y: scene.press.y - 55 + Math.round(drop),
        z: scene.press.y + 0.1,
      });
    }
    const { me, bike } = this;
    if (this.mode === "play" && !bike.on) grip(me, this, "sebas");
    else me.grip = null;
    if (this.sceneId === "street" && !bike.on)
      list.push({
        img: this.parked(bike.face),
        x: bike.x,
        y: bike.y,
        z: bike.y,
        shade: 42,
      });
    if (this.mode === "play" && scene.puppet?.(scene.state)) {
      // In a fight the fight draws him.
    } else if (bike.on && me.astride) {
      // One leg over, before anything moves.
      list.push({ img: this.parked(me.face), x: me.x, y: me.y, z: me.y, shade: 42 });
      list.push(this.hopping());
    } else if (bike.on) {
      const { face } = me;
      const pal = this.pillion;
      const go = (me.moving || this.rev > 0.25) && !this.reduced;
      list.push({
        img: ride(
          pal?.id || "sebas",
          face,
          {
            sheet: me.sheet,
            pal: pal?.sheet,
            cat: this.flags.has("s-cat") && !this.catHome ? this.stray.frames.sit : null,
            go,
            rev: this.reduced ? 0 : Math.round((this.rev || 0) * 8) / 8,
            foot: Math.round(Math.min(1, (this.rev || 0) * 2.4) * 5) / 5,
            spin: go ? Math.floor(this.wheel / 5) % 4 : 0,
            hum: go ? Math.floor(this.time * 12) % 2 : 0,
          },
          this.bikeArt.right,
        ),
        x: me.x,
        y: me.y + RIDE_FOOT,
        z: me.y,
        shade: 42,
        shadeY: me.y,
      });
    } else if (this.mode === "play" && me.sit?.bed)
      list.push({ img: tucked(me, this.time, this.reduced), x: me.x, y: me.y - 6, z: me.y + 1 });
    else if (this.mode === "play" && me.astride) list.push(this.hopping());
    else if (this.mode === "play" && me.touch && !me.moving && !me.sit && !/brolly|haul/.test(me.grip?.kind)) {
      me.grip = null;
      list.push(this.gesturing(me));
    } else if (this.mode === "play" && me.lying)
      list.push({
        img: (me.flat ||= turned(me.sheet.right[0])),
        x: me.x,
        y: me.y + 6,
        z: me.y,
        shade: 44,
      });
    else if (this.mode === "play") {
      const [dx, dy, down] = this.seated(me);
      const f = down ? 0 : this.gait(me, LOPE);
      const held = this.gripped(me, f, down);
      list.push(held ? { ...held, me: true, x: me.x + dx, y: held.y + dy } : {
        who: down ? me : null,
        me: true,
        img: down
          ? this.lounge(me, this.sitting(me, me.sit?.pose || me.was))
          : this.standing(me, f),
        x: me.x + dx,
        y: me.y + dy + (down && !dy ? this.breath(me) : 0),
        z: down ? (me.sit?.z ?? me.y) + 0.5 : me.y,
        shade: down ? 0 : 18,
        shadeY: me.y + dy,
        breath: !f && !down && this.breath(me),
      });
    }
    for (const [id, [where, x, y]] of Object.entries(RECEIPTS))
      if (where === this.sceneId && !this.got.has(id)) {
        const bob = this.reduced
          ? 0
          : Math.round(Math.sin(this.time * 3 + x) * 2);
        list.push({
          img: this.art.receipt,
          x,
          y: y - 6 + bob,
          z: y,
          shade: 9,
          shadeY: y,
        });
      }
    for (let i = list.length; i--;) if (!list[i].img) list.splice(i, 1);
    list.sort((a, b) => a.z - b.z);
    g.fillStyle = "#1d1724";
    for (const d of list) {
      if (!d.shade || d.x - ox < -80 || d.x - ox > this.w + 80) continue;
      const y = Math.round((d.shadeY ?? d.y) - oy);
      const w = Math.round(d.shade / 2 + 2);
      g.globalAlpha = 0.34;
      g.fillRect(Math.round(d.x - ox) - w, y - 2, w * 2, 3);
      g.fillRect(Math.round(d.x - ox) - w + 2, y - 3, w * 2 - 4, 5);
    }
    g.globalAlpha = 1;
    shadows(g, list, this, ox, oy);
    for (const d of list) {
      const { width: iw, height: ih } = d.img;
      // He is measured from the camera itself, or he would tremble against it.
      const x = d.me
        ? Math.round(d.x - this.cam.x) + Math.round(this.w / 2) - iw / 2
        : Math.round(d.x - ox - (iw * (d.size || 1)) / 2);
      if (x < -160 || x > this.w + 20) continue;
      const y = Math.round(d.y - oy - ih * (d.size || 1) + 1);
      if (d.size > 1) {
        g.drawImage(d.img, x, y, Math.round(iw * d.size), Math.round(ih * d.size));
        continue;
      }
      if (d.ghost !== undefined) {
        g.globalAlpha = Math.max(0, d.ghost);
        g.drawImage(d.img, x, y);
        g.globalAlpha = 1;
        continue;
      }
      // A tree he walks behind turns thin, so nobody loses him in the forest.
      if (d.tree) {
        const { x: mx, y: my } = this.me;
        const hides =
          my < d.y &&
          my > d.y - d.img.height + 14 &&
          Math.abs(mx - d.x) < d.img.width / 2 + 6;
        const was = d.tree.clear ?? 1;
        d.tree.clear = was + ((hides ? 0.3 : 1) - was) * 0.14;
        g.globalAlpha = d.tree.clear;
      }
      g.drawImage(d.img, x, y);
      g.globalAlpha = 1;
      // Breathing out: everything above the belt settles by one pixel.
      if (d.breath) {
        const { width: w } = d.img;
        g.drawImage(d.img, 0, 0, w, 36, x, y + 1, w, 36);
      }
      if (d.who?.eat && !d.who.trek && this.profile(d.who))
        eatArm(
          g,
          d.who,
          x + iw / 2,
          y + ih - 1,
          this.profile(d.who),
          this.profile(d.who) === "side" && (d.who.sit?.pose || d.who.sit || d.who.face) === "left" ? -1 : 1,
          this.reduced,
        );
    }
    for (const s of this.smoke) {
      const r = s.fall ? 1 : 2 + Math.round(s.age * 2.4);
      g.globalAlpha = (s.fall ? 0.9 : 0.36) * (1 - s.age / 2.6);
      g.fillStyle = s.color || (s.fall ? "#ecd3e2" : "#b4b9bc");
      g.fillRect(
        Math.round(s.x - ox) - r,
        Math.round(s.y - oy) - r + 1,
        r * 2,
        r * 2 - 2,
      );
      g.fillRect(
        Math.round(s.x - ox) - r + 1,
        Math.round(s.y - oy) - r,
        r * 2 - 2,
        r * 2,
      );
    }
    g.globalAlpha = 1;
    if (this.mode === "play") {
      scene.paint?.(g, ox, oy, this);
      this.trip?.paint?.(g, ox, oy);
    }
    this.shine(g, ox, oy);
    expose(g, this, ox, oy);
    this.air(g, ox, oy);
    foreground(g, this, ox, oy);
    if (this.open)
      drawWeather(g, this, this.wx, scene.horizon || 236, scene.puddles);
    this.guide(g, ox, oy);
    this.marks(g, ox, oy);
    this.point(g, ox, oy);
    if (this.cut && this.mode === "play") this.bars(g);
    if (this.mode === "play") scene.over?.(g, this);
    if (this.lens) this.finder(g);
    if (this.flash > 0) {
      g.globalAlpha = this.flash * (this.reduced ? 0.25 : 0.6);
      g.fillStyle = "#f4f1e4";
      g.fillRect(0, 0, this.w, this.h);
      g.globalAlpha = 1;
    }
    if (this.night?.dream) {
      g.fillStyle = "rgba(58,70,128,.24)";
      g.fillRect(0, 0, this.w, this.h);
      g.fillStyle = "rgba(226,232,255,.05)";
      for (let i = 0; i < 5; i++) g.fillRect(0, 0, this.w, 26 - i * 5), g.fillRect(0, this.h - 26 + i * 5, this.w, 26 - i * 5);
    }
    if (this.fade > 0 || this.dim > 0) {
      g.globalAlpha = Math.max(this.fade, this.dim || 0);
      g.fillStyle = "#15111b";
      g.fillRect(0, 0, this.w, this.h);
      g.globalAlpha = 1;
    }
    for (const b of this.bubbles) {
      const half = b.el.offsetWidth / 2 + 6;
      const x = clamp((b.p.x - ox) * this.css, half, this.boxW - half);
      const y = (b.p.y - oy - (b.p.frames ? 22 : b.p.sit ? 49 : 59) - (b.p.grip?.kind === "brolly" ? 11 : 0)) * this.css;
      b.el.style.translate = `calc(${Math.round(x)}px - 50%) calc(${Math.round(y)}px - 100%)`;
    }
  }
  // While somebody else is in charge of the picture, it says so.
  bars(g) {
    g.fillStyle = "#100b16";
    g.fillRect(0, 0, this.w, 12);
    g.fillRect(0, this.h - 12, this.w, 12);
  }
  guide(g, ox, oy) {
    const t = this.trail;
    if (!t || this.mode !== "play" || this.held) return;
    const n = t.pts.length;
    const beat = this.reduced ? 0 : this.time * 9;
    // Skip the part already walked.
    let from = 0;
    let best = Infinity;
    t.pts.forEach((p, i) => {
      const d = far(p, this.me);
      if (d < best) [best, from] = [d, i];
    });
    for (let i = from + 1; i < Math.min(n, from + 40); i++) {
      const p = t.pts[i];
      const lit = (i - Math.floor(beat)) % 6 === 0;
      g.globalAlpha = (lit ? 1 : 0.8) * Math.min(1, (from + 41 - i) / 9);
      g.fillStyle = "#5a2a1c";
      g.fillRect(Math.round(p.x - ox) - 3, Math.round(p.y - oy) - 2, 6, 5);
      g.fillStyle = lit ? "#fff0c4" : "#ffcf6b";
      g.fillRect(Math.round(p.x - ox) - 2, Math.round(p.y - oy) - 1, 4, 3);
    }
    g.globalAlpha = 1;
  }
  // An arrow over the goal, or on the edge of the screen when it's far away.
  point(g, ox, oy) {
    const at = this.target;
    if (!at || this.mode !== "play" || this.held) return;
    const [x, y] = [at.mark[0] - ox, at.mark[1] - oy];
    const bob = this.reduced ? 0 : Math.round(Math.sin(this.time * 5) * 2);
    const m = 18;
    // The mission box covers the top left corner.
    const [hx, hy] = this.corner;
    const hidden = x < hx + 12 && y < hy + 24;
    if (!hidden && x > m && x < this.w - m && y > 30 && y < this.h - 20) {
      g.drawImage(this.arrow, Math.round(x) - 8, Math.round(y) - 28 + bob);
      return;
    }
    const [cx, cy] = [this.w / 2, this.h / 2];
    const a = Math.atan2(y - cy, x - cx);
    const k = Math.min(
      (cx - m) / Math.abs(Math.cos(a) || 1e-6),
      (cy - 34) / Math.abs(Math.sin(a) || 1e-6),
    );
    const px = Math.round(cx + Math.cos(a) * k);
    let py = Math.round(cy + Math.sin(a) * k);
    if (px < hx + 12 && py < hy + 14) py = hy + 14;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    for (const [r, c] of [
      [9, "#5a2a1c"],
      [7, "#ffcf6b"],
    ])
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j++) {
          const f = i * ux + j * uy;
          const s = Math.abs(-i * uy + j * ux);
          if (f > -r * 0.6 && s < (r - f) * 0.6) {
            g.fillStyle = c;
            g.fillRect(px + i + (bob >> 1), py + j, 1, 1);
          }
        }
  }
  // The old phone: a frame, a dot, and a green idea of the dark.
  finder(g) {
    const { w, h } = this;
    g.globalCompositeOperation = "multiply";
    g.fillStyle = "#a9c9a0";
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#e8f2d8";
    const [x0, y0, x1, y1] = [
      Math.round(w * 0.12),
      Math.round(h * 0.16),
      Math.round(w * 0.88),
      Math.round(h * 0.82),
    ];
    for (const [x, y, dx, dy] of [
      [x0, y0, 1, 1],
      [x1, y0, -1, 1],
      [x0, y1, 1, -1],
      [x1, y1, -1, -1],
    ]) {
      g.fillRect(dx > 0 ? x : x - 14, y, 14, 1);
      g.fillRect(x, dy > 0 ? y : y - 14, 1, 14);
    }
    if (this.reduced || this.time % 1.6 < 0.8) {
      g.fillStyle = "#c5402f";
      g.fillRect(x0 + 5, y0 + 5, 4, 4);
    }
    g.globalAlpha = 0.1;
    g.fillStyle = INK;
    for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
    g.globalAlpha = 1;
  }
  // Lamps, windows and Sebas himself, upside down in the puddles.
  wet(g, ox, oy) {
    const t = this.reduced ? 0 : this.time;
    const late = Math.max(0, this.dawn * 2 - 1);
    for (const [x, y, rx, ry] of this.scene.puddles) {
      if (x + rx < ox || x - rx > ox + this.w) continue;
      for (let j = -ry + 1; j < ry; j++) {
        const half = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2)) - 1;
        const wave = Math.round(Math.sin(t * 1.8 + j * 1.3 + x) * 1.6);
        for (const [cx, w, c, a] of [
          [x - rx * 0.3, 7, "#ffc66d", 0.75],
          [x + rx * 0.45, 4, "#e79a4c", 0.55],
        ]) {
          const left = Math.max(x - half, cx - w / 2 + wave);
          const right = Math.min(x + half, cx + w / 2 + wave);
          if (right <= left) continue;
          g.globalAlpha = a * (1 - late) * (1 - Math.abs(j) / (ry + 2));
          g.fillStyle = c;
          g.fillRect(
            Math.round(left - ox),
            Math.round(y + j - oy),
            Math.round(right - left),
            1,
          );
        }
      }
    }
    g.globalAlpha = 1;
  }
  // Dust, moths, leaves, mist and a soft dark edge.
  air(g, ox, oy) {
    const t = this.reduced ? 3 : this.time;
    const { w, h, scene } = this;
    const late = scene.outdoor ? Math.max(0, this.dawn * 2 - 1) : 0;
    if (scene.outdoor) {
      for (let i = 0; i < 5; i++) {
        const span = w + 320;
        const x =
          ((((i * 211 + t * (5 + i) - ox * 0.6) % span) + span) % span) - 200;
        const y = 262 + i * 34 - oy;
        const mist = this.glowOf(90, "150,162,196");
        g.globalAlpha = 0.07 * (1 - late);
        g.drawImage(mist, Math.round(x), Math.round(y - 22), 260, 44);
      }
      g.fillStyle = "#ffe9b8";
      for (const [i, [x, y]] of scene.halos.slice(0, 8).entries())
        for (let k = 0; k < 3; k++) {
          const a = t * (1.6 + k * 0.5) + i * 2 + k * 2.1;
          const mx = x + Math.cos(a) * (8 + k * 4) - ox;
          const my = y + Math.sin(a * 1.7) * (6 + k * 2) - oy;
          g.globalAlpha = 0.75 * (1 - late);
          g.fillRect(Math.round(mx), Math.round(my), 1, 1);
        }
    }
    if (scene.leaves && !this.reduced)
      for (let i = 0; i < 14; i++) {
        const life = (t * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1;
        const x =
          ((i * 137 + life * 190) % 1480) - ox + Math.sin(t * 1.5 + i) * 7;
        const y = 120 + life * 280 - oy;
        g.globalAlpha = Math.min(1, (1 - life) * 4) * 0.8;
        g.fillStyle = ["#a5773f", "#777b50", "#c98a4b"][i % 3];
        g.fillRect(
          Math.round(x),
          Math.round(y),
          Math.sin(t * 3 + i) > 0 ? 3 : 2,
          1,
        );
      }
    if (!scene.outdoor) {
      g.fillStyle = scene.dust || "#ffe2b0";
      for (let i = 0; i < 26; i++) {
        const x =
          (((i * 83.7 + t * (2 + (i % 4))) % (w + 20)) + w + 20) % (w + 20);
        const y = (((i * 47.3 - t * (1.5 + (i % 3))) % h) + h) % h;
        g.globalAlpha = 0.14 + 0.14 * Math.sin(t * 0.9 + i * 1.7);
        g.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
    }
    if (!this.edge || this.edge.width !== w || this.edge.height !== h) {
      this.edge = canvas(w, h);
      const e = this.edge.getContext("2d");
      const r = Math.hypot(w, h) / 2;
      const grad = e.createRadialGradient(
        w / 2,
        h / 2,
        r * 0.45,
        w / 2,
        h / 2,
        r,
      );
      grad.addColorStop(0, "rgba(16,11,22,0)");
      grad.addColorStop(1, "rgba(16,11,22,1)");
      e.fillStyle = grad;
      e.fillRect(0, 0, w, h);
    }
    g.globalAlpha = (scene.dark ? 0.9 : 0.5) * (1 - late * 0.7);
    g.drawImage(this.edge, 0, 0);
    g.globalAlpha = 1;
  }
  pose(p) {
    if (p.lying)
      return {
        img: (p.flat ||= turned(p.sheet.right[0])),
        x: p.x,
        y: p.y + 6,
        z: p.y,
        shade: 44,
      };
    if (p.frames) {
      const f = this.reduced
        ? 0
        : (this.time * 0.35) % 9 > 8
          ? 2
          : Math.floor(this.time * 0.9) % 2;
      return { img: p.frames[f], x: p.x, y: p.y, z: p.y, shade: 16 };
    }
    const [dx, dy, down] = this.seated(p);
    grip(p, this);
    if (down) {
      const held = this.gripped(p, 0, true);
      if (held) return { ...held, x: p.x + dx, y: held.y + dy, shade: 0 };
    }
    if (down)
      return {
        who: p,
        img: this.sitting(p, p.sit || p.was),
        x: p.x + dx,
        y: p.y + dy + (dy ? 0 : this.breath(p)) - this.jump(p),
        z: p.y + (p.above || 0),
      };
    // Somebody caught his eye: the yawn can wait.
    if (p.touch?.idle && (p.face !== "down" || this.with === p)) p.touch = null;
    if (p.touch && p.grip) p.touch = null;
    if (p.touch && !p.moving) {
      if (p.touch.at !== undefined) p.touch.t += Math.min(0.1, this.time - p.touch.at);
      p.touch.at = this.time;
      if (p.touch.t > p.touch.long) p.touch = null;
      else return { ...this.gesturing(p), who: null };
    }
    const f = this.gait(p, PACES);
    const held = this.gripped(p, f, false);
    if (held) return { ...held, x: p.x + dx, y: held.y + dy - this.jump(p) };
    return {
      who: p,
      img: this.standing(p, f),
      x: p.x + dx,
      y: p.y + dy - this.jump(p),
      shadeY: p.y + dy,
      z: p.y,
      shade: 18,
      breath: !f && this.breath(p),
    };
  }
  // The same person, with something in the hand that isn't a gesture.
  gripped(p, f, down) {
    if (!p.grip || !p.sheet?.arm) return null;
    const how = down ? p.sit?.pose || p.sit || p.was : p.face;
    const view = how === "left" || how === "right" ? "side" : how === "up" || how === "back" ? "back" : "front";
    const body = down ? this.sitting(p, how) : this.standing(p, f);
    const at = stage(p);
    const dir = how === "left" ? -1 : 1;
    if (p.grip.kind === "haul") hauling(p, body, view, dir, at, this.time, this.reduced);
    else gripping(p, this, body, view, dir, at);
    return { img: p.canvas, x: p.x, y: p.y + at.H - at.FY - 1, z: p.y + (p.above || 0), shade: 18, shadeY: p.y };
  }
  hear(p, sound) {
    if (this.mode === "play" && far(p, this.me) < 150) this.on.sound(sound);
  }
  // A hand at work, seen from whichever side he happens to be facing.
  gesturing(p) {
    const { t, long, way, img, idle } = p.touch;
    if (idle) {
      const k = Math.max(0, Math.min(1, t / long));
      const { shut, open, mood } = idling(way, k);
      const body = p.sheet.free.look(mood || (!p.sheet.hero && p.mood) || "calm", Boolean(shut), Boolean(open), false);
      return facing(p, { kind: "idle", k, way }, { sheet: p.sheet, body });
    }
    const act = { kind: img ? "take" : "touch", k: Math.max(0, t / long), way, img };
    const o = { sheet: p.sheet, still: this.reduced };
    if (p.face === "left" || p.face === "right")
      return puppet(p, act, { ...o, dir: p.face === "left" ? -1 : 1 });
    const back = p.face === "up";
    const { free } = p.sheet;
    return facing(p, act, { ...o, back, body: back ? free.up[0] : this.faceOf(p, false, free) });
  }
  // Sitting is not the same as being parked: he leans back, forward, or
  // stretches, each time in a different order.
  lounge(p, img) {
    if (p.eat || this.reduced) return img;
    const s = (p.ease ||= { at: this.time, from: [0, 0], to: [0, 0], next: this.time + 3 });
    if (this.time > s.next || this.time - s.seen > 1) {
      const k = Math.min(1, (this.time - s.at) / 0.7);
      s.from = this.time - s.seen > 1 ? [0, 0] : s.to.map((v, i) => s.from[i] + (v - s.from[i]) * ease(k));
      const ways = [[0, 0], [2, 1], [-2, 1], [0, -2], [0, 3], [3, 2]].filter((w) => String(w) !== String(s.to));
      Object.assign(s, { to: ways[Math.floor(Math.random() * ways.length)], at: this.time, next: this.time + 2.4 + Math.random() * 4 });
    }
    s.seen = this.time;
    const k = ease(Math.min(1, (this.time - s.at) / 0.7));
    const [lean, squash] = s.to.map((v, i) => Math.round(s.from[i] + (v - s.from[i]) * k));
    if (!lean && !squash) return img;
    s.canvas ||= canvas(img.width + 16, img.height + 6);
    const g = s.canvas.getContext("2d");
    g.clearRect(0, 0, s.canvas.width, s.canvas.height);
    warp(g, img, s.canvas.width / 2, s.canvas.height - 1, { lean, squash });
    return s.canvas;
  }
  // Which of the eight walking drawings, or 0. Whoever stops finishes the step
  // they were on, so nobody snaps from mid-stride to a statue.
  gait(p, stride) {
    const s = (p.legs ||= { step: p.step || 0, at: this.time, turn: 0.25 });
    const dt = Math.min(0.1, Math.max(0, this.time - s.at));
    const step = p.step || 0;
    const gone = step >= s.step ? step - s.step : step;
    Object.assign(s, { step, at: this.time });
    if (this.reduced) return 0;
    if (gone > 0) {
      s.turn = (s.turn + gone / stride) % 1;
      s.still = 0;
      s.speed = Math.max(0.9, Math.min(2.4, gone / stride / (dt || 1)));
    } else if (s.still !== undefined && !s.rest) {
      // Legs pass each other a quarter and three quarters of the way round.
      const next = s.turn <= 0.25 ? 0.25 : s.turn <= 0.75 ? 0.75 : 1.25;
      s.still += dt;
      s.turn += (s.speed || 1.2) * dt;
      if (s.turn >= next || s.still > 0.5) Object.assign(s, { turn: next % 1, rest: true });
    } else return 0;
    if (gone > 0) s.rest = false;
    s.fine = Math.floor(s.turn * FINE + 1e-6) % FINE;
    return s.rest ? 0 : 1 + (Math.floor(s.turn * 8 + 1e-6) % 8);
  }
  // Turning right round goes past the front, the way people really do it.
  standing(p, f) {
    const s = p.legs;
    const flat = { left: 1, right: 1 };
    if (s.face !== p.face) {
      const about =
        (flat[s.face] && flat[p.face]) ||
        [s.face, p.face].sort().join() === "down,up";
      // Only standing still. On the move, the feet go where the keys say.
      s.about = about && !f && !this.reduced ? this.time + 0.09 : 0;
      s.via = flat[p.face] ? "down" : "right";
      s.face = p.face;
    }
    const face = s.about > this.time ? s.via : p.face;
    if (!f && face === "down") return this.faceOf(p);
    const list = this.body(p)[face];
    return f && list.fine ? list.fine[s.fine] : list[f];
  }
  sitting(p, how) {
    const sheet = this.body(p);
    if (how === "back") return sheet.sitBack;
    if (how === "left") return sheet.sitLeft;
    if (how === "right") return sheet.sitRight;
    return this.faceOf(p, true);
  }
  // Nobody appears in a chair. They step to it, lower themselves, and get up
  // the same way. Gives how far off the spot they are, and if they're down yet.
  seated(p) {
    const on = p.sit ? 1 : 0;
    const how = p.sit?.pose || p.sit;
    const s = (p.chair ||= { k: on, on, x: 0, y: 0, px: p.x, py: p.y, at: this.time });
    const dt = Math.min(0.1, Math.max(0, this.time - s.at));
    s.at = this.time;
    if (s.on !== on) {
      const [x, y] = [s.px - p.x, s.py - p.y];
      // Further than a step away, it's a new scene and not a chair.
      const near = Math.hypot(x, y) < 48;
      if (near) Object.assign(s, { x, y });
      else s.k = on;
      s.on = on;
    }
    if (on) p.was = how;
    s.k = this.reduced ? on : clamp(s.k + (on ? dt : -dt) * 2.8, 0, 1);
    Object.assign(s, { px: p.x, py: p.y });
    const k = ease(s.k);
    const left = on ? 1 - k : k;
    if (!left) return [0, 0, Boolean(on)];
    const down = s.k > 0.4;
    return [s.x * left, s.y * left - (down ? (1 - k) * 9 : 0), down];
  }
  // Chests rise and fall, each to their own clock.
  breath(p) {
    return !this.reduced &&
      (this.time * 0.42 + (p.homeX || 0) * 0.13) % 1 < 0.42
      ? 1
      : 0;
  }
  jump(p) {
    return p.hop && !this.reduced
      ? Math.round(Math.sin((p.hop / 0.4) * Math.PI) * 5)
      : 0;
  }
  faceOf(p, sit, sheet = this.body(p)) {
    const b = this.bubbles.find((q) => q.p === p);
    // At rest his face rests too. It only moves when he says something.
    const mood = p.said?.mood || b?.mood || (!p.sheet?.hero && p.mood) || "calm";
    const busy = p.eat && !p.trek && !this.reduced ? meal(p) : null;
    const blink =
      p.asleep ||
      busy?.shut ||
      (!this.reduced && (this.time + (p.homeX || 0) * 0.37) % 4.1 < 0.13);
    const talk =
      !this.reduced &&
      Boolean(p.said?.talk || b?.life > 0.9) &&
      Math.floor(this.time * 8) % 2 === 1;
    return sheet.look(mood, blink, talk || Boolean(busy?.open), sit);
  }
  // The street has its own sunrise already, so only the high sun is added.
  get sunny() {
    const w = this.wx;
    return this.scene.outdoor
      ? { ...w, day: this.friday ? w.day * (1 - Math.min(1, w.gold)) : 0, gold: 0 }
      : w;
  }
  shine(g, ox, oy) {
    const { lg, scene } = this;
    const late = scene.outdoor
      ? Math.max(0, this.dawn * 2 - 1)
      : scene.horizon
        ? this.wx.day
        : 0;
    const base = scene.outdoor
      ? mix(
          mix([88, 95, 148], [132, 116, 150], Math.min(1, this.dawn * 2)),
          [255, 232, 214],
          late,
        )
      : mix(
          scene.ambient || ROOM_LIGHT[this.sceneId],
          [168, 146, 138],
          scene.ambient ? 0 : Math.max(0, this.dawn * 2 - 1),
        );
    lg.globalCompositeOperation = "source-over";
    lg.globalAlpha = 1;
    const night = 1 - (1 - (this.trip?.night ?? 1)) * (1 - late);
    lg.fillStyle = css((this.open ? lit(base, this.sunny) : base).map((v) => v * night));
    lg.fillRect(0, 0, this.w, this.h);
    lg.globalCompositeOperation = "lighter";
    const spot = (x, y, r, color, a) => {
      if (
        x + r < ox ||
        x - r > ox + this.w ||
        y + r < oy ||
        y - r > oy + this.h ||
        a <= 0
      )
        return;
      lg.globalAlpha = Math.min(1, a);
      lg.drawImage(
        this.glowOf(r, color),
        Math.round(x - r - ox),
        Math.round(y - r - oy),
      );
    };
    const lights = scene.mood
      ? [...scene.lights, ...scene.mood(scene.state, this.time)]
      : scene.lights;
    for (const l of lights) {
      if (l.key && !scene.state[l.key]) continue;
      const wave =
        l.flicker && !this.reduced
          ? 1 -
            l.flicker *
              (0.5 +
                0.5 *
                  Math.sin(this.time * 9 + l.x) *
                  Math.sin(this.time * 5.3 + l.y))
          : 1;
      spot(l.x, l.y, l.r, l.color, l.power * wave * (1 - late * 0.85) * 0.92);
    }
    if (this.mode === "play")
      spot(
        this.me.x,
        this.me.y - 26,
        scene.dark ? 52 : 70,
        "255,220,176",
        (scene.dark ? 0.42 : 0.6) * (1 - late),
      );
    const guide = this.trip?.torch;
    if (guide) {
      const [vx, vy] = WAY[guide.face];
      for (const [d, r, a] of [[24, 34, 0.7], [58, 46, 0.75], [100, 60, 0.6]])
        spot(guide.x + vx * d, guide.y - 16 + vy * d, r, "255,238,205", a * (1 - late));
    }
    if (scene.torch && this.mode === "play") {
      const [vx, vy] = WAY[this.me.face];
      for (const [d, r, a] of [
        [26, 40, 0.8],
        [64, 54, 0.85],
        [112, 70, 0.7],
      ])
        spot(this.me.x + vx * d, this.me.y - 18 + vy * d, r, "255,238,205", a);
    }
    if (this.bike.on) {
      const [dx, dy] = {
        left: [-46, 0],
        right: [46, 0],
        up: [0, -46],
        down: [0, 40],
      }[this.me.face];
      spot(
        this.me.x + dx,
        this.me.y - 10 + dy,
        60,
        "255,236,190",
        0.7 * (1 - late),
      );
    }
    g.globalCompositeOperation = "multiply";
    g.drawImage(this.light, 0, 0);
    g.globalCompositeOperation = "lighter";
    for (const [x, y, r, a = 0.34] of scene.halos || []) {
      if (x + r < ox || x - r > ox + this.w) continue;
      g.globalAlpha = a * (1 - late);
      g.drawImage(this.glowOf(r, "255,180,96"), x - r - ox, y - r - oy);
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  }
  marks(g, ox, oy) {
    const { scene } = this;
    // Nothing points at anything in the quiet house either.
    if (this.mode !== "play" || partOf(this) === 6 || this.night) return;
    // Nothing points at anything while a scene is playing.
    for (const p of (!this.cut && scene.props) || []) {
      if (p.quiet || this.gone(p)) continue;
      const [x, y] = p.mark || [p.x, p.y - 16];
      const bob = this.reduced
        ? 0
        : Math.round(Math.sin(this.time * 2.4 + p.x) * 1.5);
      g.drawImage(this.art.hint, x - 6 - ox, y - 12 - oy + bob);
    }
    // Somebody has something to say that matters.
    for (const p of this.people()) {
      const top = p.y - (p.frames ? 22 : p.sit ? 52 : 62);
      if (p.emote && !this.bubbles.some((b) => b.p === p)) {
        const lift = this.reduced ? 0 : Math.min(3, (2 - p.emote.life) * 12);
        g.globalAlpha = Math.min(1, p.emote.life * 4);
        g.drawImage(
          this.art.emotes[p.emote.id],
          Math.round(p.x - 8 - ox),
          Math.round(top - 14 - oy - lift),
        );
        g.globalAlpha = 1;
        continue;
      }
      if (this.cut || !this.asking.has(p.id) || this.target?.who === p) continue;
      const bob = this.reduced ? 0 : Math.round(Math.sin(this.time * 3) * 2);
      g.drawImage(this.art.bang, p.x - 5 - ox, top - 14 - oy + bob);
    }
    for (const [id, s] of Object.entries(STOPS)) {
      if (s.scene !== this.sceneId) continue;
      const claim = id !== "mail" && id !== "photo";
      const img =
        claim && this.done.has(id) ? this.art.stamped : this.art.marker;
      const bob = this.reduced
        ? 0
        : Math.round(Math.sin(this.time * 2.4 + s.mark[0]) * 2);
      g.globalAlpha = claim ? 1 : 0.85;
      g.drawImage(
        img,
        s.mark[0] - img.width / 2 - ox,
        s.mark[1] - img.height - oy + bob,
      );
    }
    for (const [id, [where, x, y]] of Object.entries(RECEIPTS))
      if (where === this.sceneId && !this.got.has(id)) {
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = 0.3;
        g.drawImage(
          this.glowOf(20, "255,226,160"),
          Math.round(x - 20 - ox),
          Math.round(y - 30 - oy),
        );
        g.globalCompositeOperation = "source-over";
      }
    g.globalAlpha = 1;
  }
}
