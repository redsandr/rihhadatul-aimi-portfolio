import { decorate } from "./decor.js";
import { develop, expose, foreground, polish, shadows } from "./film.js";
import { LAGS, FINE, nearest } from "./figure.js";
import { hero } from "./hero.js";
import { fetchFaces, near } from "./muka.js";
import { bodyOf, looks, smear } from "./looks.js";
import { COATS, wear } from "./dress.js";
import { lifted, needsJas, saddlebag, suiting } from "./jas.js";
import * as make from "./props.js";
import { canvas } from "./brush.js";
import { BIKE_START, RECEIPTS, STOPS, buildScenes, glow } from "./scenes.js";
import { nameOf, ambientOf, fallen, hailOf, knows, moodOf, nextTalk, parse, voiced } from "../talk.js";
import { lives } from "../lives.js";
import { carried } from "../bag.js";
import { kitOf } from "../kit.js";
import { MARKS, feels, listens, rests, shake } from "../mood.js";
import { ART_SCENES } from "./art.js";
import { INK } from "./brush.js";
import { fallen as laidOut } from "./fall.js";
import { chew, eatArm, meal } from "./hands.js";
import { daylight, drawWeather, extraCalls, lifted as raised, lit, PLACES, REMARKS, under, sunAt, turn, weather, feltAs } from "./weather.js";
import { breath, caps, lying, treads } from "./snow.js";
import { doorway, footfall, from } from "./footfall.js";
import { airOf, haunt, hello, mutter, torches } from "./habits.js";
import { errand, passing, routines } from "./routines.js";
import { deckOf, story, winter } from "./sky.js";
import { lowMist, mirrorPeople, mirrorStreet, NIGHT } from "./wet.js";
import { drawGround, drawPools, footing, isWater, land, restore, tread } from "./ground.js";
import { LIFT, POUR, hauling } from "./haul.js";
import { COVERED, HIDE, SAY, WET, dry, grip, gripping, hat, nearestDry } from "./rain.js";
import { catWalk } from "./people.js";
import { WAY } from "./under.js";
import { PAL } from "../roads.js";
import { present } from "./gifts.js";
import { enrich } from "./arcs.js";
import { past214 } from "./left.js";
import { beam, dimmer, unlit } from "./gelap.js";
import { quiet, shut, vigil } from "./malam/sepi.js";
import { LOWSKY, afterwards, leaves, low, lowCup, tucked } from "./nights.js";
import { along, aside, parting, seats, sitters, waiting } from "./along.js";
import { fellows } from "./band.js";
import { noted, owes } from "./handover.js";
import { gathering } from "./supper.js";
import { queueing } from "./antre.js";
import { hourOf, absent, cueFor, lateness, occasion, partOf } from "./friday.js";
import { kept, open as openNight, wakes } from "./opening.js";
import { calls, table as stall } from "./piring.js";
import { hails, opens, threshold, visitors } from "./visitors.js";
import { covered } from "./where.js";
import { wander } from "./selasa/gerak.js";
import { choose, drawBench, keyed, pointed } from "./bench.js";
import { dayOf } from "../prologue.js";
import { wednesday } from "./rabu/index.js";
import { thursday } from "./kamis/index.js";
import { visits } from "./kamis/kincir.js";
import { tuesday } from "./selasa/index.js";
import { canCheckStitch } from "../neighbours.js";
import { acknowledgeCat, takingABreak, tileSpeed } from "../townMemory.js";
import { nextPairTalk, pairTalk } from "../pairTalk.js";
import { feud, gossip, meanwhile, traces } from "./benang.js";
import { arriving, belongings } from "./datang.js";
import { befriend, pairing } from "./pairs.js";
import { trayOnStall } from "./dagangan.js";
import { homing, settleIn, talkOfHomes } from "./homes.js";
import { sheltered } from "./roofs.js";
import { sitsDown } from "./longtable.js";
import { OUTINGS, props as found, together } from "./outing.js";
import { bedded, snores } from "./doze.js";
import { donning, facing, piggyback, puppet, warp, stage } from "./puppet.js";
import { besides, furnish } from "./things.js";
import { SLAB } from "./mates.js";
import { turnAbout } from "./dance.js";
import { easy, handy, idleFor, idling, lasts, pick, suits } from "./gesture.js";
import { OWN, bearing, greets, mannerOf, moved, rests as rested, speaks } from "./manner.js";
import { PAWS, kitten, kittenFrame, live, strayed } from "./kitten.js";
import { nature, startle, stroked } from "./nature.js";
import { backs, busy, care, door as doorstep, drawn, handsOver, start as tends } from "./lyusha.js";
import { bond } from "../lyusha.js";
import { RIDE_FOOT, ride } from "./ride.js";

// How far apart two people stand when they talk.
// The played days before the lightning, and where they are played.
const DAY = { tue: "tuesday", wed: "wednesday", thu: "thursday" };
const DAYS = /^(tuesday|wednesday|thursday)$/;
const ROOM = 32;
const WALK = 96;
// How far one full walk (left foot, right foot) carries him, and a neighbour.
// Two of his steps. As far as his feet reach, or they would slide.
const LOPE = 38;
const PACES = 36;
const BORNE = new WeakMap();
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
  sleepy: "sleep",
  hurt: "drop",
  crying: "drop",
  cold: "drop",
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
  purr: { emote: "note" },
  cup: { emote: "cup", sound: "cup" },
  bite: { emote: "spark", sound: "bite", chew: true, on: "sauce" },
  flour: { color: "#f4ecdc", sound: "cloth", on: "flour" },
  smoke: { color: "#b4b9bc", sound: "puff" },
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
  constructor(view, { media, reduced, bubbles, on, vars = {} }) {
    this.view = view;
    this.g = view.getContext("2d", { alpha: false });
    this.light = canvas(1, 1);
    this.lg = this.light.getContext("2d");
    this.reduced = reduced;
    this.layer = bubbles;
    this.flags = new Set();
    // What everybody has been feeling lately.
    this.hearts = {};
    this.on = {
      ...on,
      flag: (id) => {
        if (this.flags.has(id)) return;
        const before = this.flags;
        this.flags = new Set(this.flags).add(id);
        noted(this, id, before);
        this.grids = {};
        for (const [who, mood, k] of MARKS[id] || []) shake(this.hearts, this.time || 0, who, mood, k);
        on.flag(id);
      },
    };
    this.grids = {};
    this.musing = [];
    this.asking = new Set();
    this.later = [];
    // What was saved comes in with it: walking into the first place already
    // writes some of it down again.
    this.vars = vars;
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
    // It has been raining when the evening begins.
    this.skies = { town: weather(0.62), mill: weather() };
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
    settleIn(scenes);
    trayOnStall(scenes);
    befriend(scenes, this.guest);
    traces(scenes);
    belongings(scenes);
    decorate(scenes);
    develop(scenes);
    openNight(scenes);
    stall(scenes);
    threshold(scenes);
    lateness(scenes, make);
    enrich(scenes);
    tuesday(scenes, this);
    wednesday(scenes, this);
    thursday(scenes, this);
    visits(scenes);
    care(scenes);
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
    listen(window, "blur", () => {
      this.keys.clear();
      this.bench?.keys.clear();
    });
    listen(window, "keydown", (e) => {
      if (keyed(this, e, true)) return;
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
    listen(window, "keyup", (e) => keyed(this, e, false) || this.keys.delete(e.code));
    listen(view, "pointerdown", (e) => {
      if (pointed(this, "pointerdown", e)) return;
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
      if (pointed(this, "pointermove", e)) return;
      if (this.pointer?.id === e.pointerId)
        Object.assign(this.pointer, { x: e.clientX, y: e.clientY });
    });
    for (const type of ["pointerup", "pointercancel"])
      listen(view, type, (e) => {
        if (!pointed(this, type, e)) this.pointer = null;
      });
    this.resize();
    loaded.then(() => {
      if (this.off.signal.aborted) return;
      this.on.ready();
      fetchFaces();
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
      .map((i) => ({ x: i.x, y: i.y, w: i.solid[0], d: i.solid[1], when: i.bump && ((t) => i.bump(scene.state, t)) }));
    for (const p of scene.people) {
      p.homeX = p.x;
      p.base = { x: p.x, y: p.y, sit: p.sit, face: p.face || "down" };
      p.dir = 1;
      p.wait = Math.random() * 2;
      p.step = 0;
      p.quiet = 0;
      p.face ||= "down";
      // Nobody leaves a wall behind when they run for the awning.
      // Nor does somebody who isn’t here tonight stand in the way.
      const when = (t) => !p.hid && t.present(p);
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
    this.dim = 0;
    if (DAYS.test(this.sceneId)) this.loose = null;
    const day = DAY[dayOf(this.flags)?.id];
    if (mode === "title") {
      this.endCut();
      if (this.scene !== this.scenes.street) this.swap("street", 544, 236);
      this.hush();
    } else if (day) {
      if (this.sceneId === day) return this.begin();
      this.swap(day);
    } else if (this.flags.has("pro-on") && !this.flags.has("pro")) {
      const at = wakes(this);
      if (this.sceneId === at) return this.begin();
      this.swap(at);
      Object.assign(this.me, this.free(250, 214), { face: "down" });
      this.snap();
    } else if (DAYS.test(this.sceneId)) this.swap("home");
    else this.resume();
  }
  // Where he was when the page was closed. Not on Friday: that has mornings.
  resume() {
    const { at } = this.vars;
    if (!at || !this.scenes[at.scene] || DAYS.test(at.scene) || (this.friday && partOf(this) < 7) || kept(this, at.scene)) return;
    if (at.scene !== this.sceneId) this.swap(at.scene);
    if (at.x !== undefined) Object.assign(this.me, this.free(at.x, at.y), { face: "down" });
    this.gather();
    this.snap();
  }
  // Only when he's standing somewhere on his own feet, and nothing is going on.
  remember(dt) {
    if ((this.noting = (this.noting ?? 3) - dt) > 0) return;
    this.noting = 3;
    if (this.cut || this.trip || this.night || (this.friday && partOf(this) < 7) || this.bike.on || this.danger || DAYS.test(this.sceneId)) return;
    const { at } = this.vars;
    const [x, y] = [Math.round(this.me.x), Math.round(this.me.y)];
    if (at?.scene !== this.sceneId || Math.hypot(at.x - x, at.y - y) > 24) this.set("at", { scene: this.sceneId, x, y });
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
    const plan = HIDE[this.sceneId] || {};
    if (this.held && !now) return;
    const { state } = this.scene;
    if ("porch" in state) {
      // Supper moves to his front step, and nobody has to move back mid-bite.
      const supper = this.flags.has("r1-on") && !this.flags.has("r2-on");
      if (n && !state.porch && supper && !now)
        this.after(0.4, () => {
          // Whoever is eating with him has an opinion about it.
          const p = this.people().find((q) => SAY[`${q.id}-supper`] && this.onScreen(q));
          if (p) this.cry(p, SAY[`${p.id}-supper`]);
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
      if (!p.base || p.kept || p.led || p.frames || (p.when && !p.when(this))) continue;
      const to = (n ? !p.eat && plan[p.id]?.(this, n, p) : haunt(this, p) || errand(p)) || null;
      const key = to ? `${to.x},${to.y}` : "";
      if (key === (p.hid || "")) continue;
      p.dryer ||= { base: p.base, walk: p.walk };
      const { base, walk } = p.dryer;
      p.hid = key;
      p.dance = false;
      p.base = to ? { x: to.x, y: to.y, sit: to.sit, face: to.face || "down", above: to.above || 0 } : base;
      p.walk = to ? null : walk;
      this.grids = {};
      if (now) {
        Object.assign(p, p.base, { trek: null, close: null, way: null, stand: null, dance: to?.dance });
        continue;
      }
      p.pace = to?.pace || 58;
      Object.assign(p, { close: null, sit: null, above: 0, way: null, touch: null, aside: null, stand: null });
      p.trek = this.free(p.base.x, p.base.y + (p.base.sit ? 14 : 0));
      p.after = () => (p.dance = to?.dance);
      // One voice at a time, or it's only noise.
      if (to && n && SAY[p.id] && this.onScreen(p) && wait < 3) this.after(0.2 + wait++ * 1.7, () => this.cry(p, SAY[p.id]));
    }
  }
  cry(p, lines) {
    // Two people are talking to each other: nobody shouts in between.
    if (this.held || this.cut || this.way?.thread || this.way?.come || this.bubbles.some((b) => b.p === p)) return;
    const { text, mood } = voiced(lines[(p.cried = ((p.cried ?? -1) + 1) % lines.length)]);
    this.speak(p, text, mood);
    this.nextBubble = 2.4;
  }
  hour() {
    const { hour } = this.scene;
    if (this.night?.dream) return this.night.dream.hour;
    if (hour) return hour(this);
    return hourOf(this) ?? this.clock;
  }
  climate(dt, still) {
    if (partOf(this) === 7 && this.mode === "play" && !this.night) {
      this.clock += dt * 0.05;
      past214(this);
    }
    const s = this.wx;
    if (!s.begun) restore(s, this.vars.land?.[this.sceneId === "mill" ? "mill" : "town"]);
    // A film has cuts in it. What lies on the ground waits for the last one, or
    // the first shot is grass and the fourth is snow.
    const lay = this.filming && [s.soak, s.parch, s.cover];
    const news = turn(s, dt, {
      want:
        (typeof this.trip?.weather === "function" ? this.trip.weather() : this.trip?.weather) ||
        this.scene.forecast?.(this.scene.state, this) ||
        story(this),
      deck: deckOf(this),
      winter: this.sceneId !== "mill" && winter(this),
      hour: this.hour(),
      still: still || this.reduced,
    });
    if (lay) restore(s, lay);
    if (this.open && this.mode === "play") {
      treads(this, dt, s.cover, s.snow);
      breath(this, dt, s.cold);
      airOf(this, dt);
      mutter(this, dt);
    }
    const storm = s.kind === "storm" && s.rain > 0.8;
    const level = storm || (s.level === 2 && s.rain > 0.78) ? 2 : s.rain > (s.level ? 0.12 : 0.28) ? 1 : 0;
    if (level !== s.level) {
      s.level = level;
      this.grids = {};
    }
    if (!still) routines(this, dt);
    if (!still) passing(this, dt);
    if (!still && this.mode === "play" && !this.cut) this.duckIn();
    if (news && !this.held)
      this.after(1.6 + Math.random() * 1.8, () => {
        this.on.sound(news);
        if (news === "thunder") startle(this);
      });
    if (
      this.mode === "play" &&
      this.open &&
      !this.held &&
      !this.cut &&
      !this.night &&
      REMARKS[s.kind] &&
      !this.felt.has(s.kind) &&
      feltAs(s) > 0.22 &&
      !(this.nextBubble > 6) &&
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
    // What has just happened to somebody weighs more than how they usually are,
    // and a play may say how somebody looks while it lasts.
    for (const p of known) {
      const now = this.reduced ? "calm" : rests(this.hearts, this.time, p.id);
      p.mood = (p.led && p.looks) || (now === "calm" ? moodOf(p.id, know) : now);
    }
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
  get kit() {
    const kit = kitOf(this.flags, carried);
    // Two more ears, when she's along.
    return backs(this) >= 2 && !kit.bell ? { ...kit, bell: 1, ears: 1 } : kit;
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
      land: this.open ? { soak: this.wx.soak, parch: this.wx.parch, cover: this.wx.cover, heat: this.wx.heat, cold: this.wx.cold } : null,
      day: this.wx.day,
      hour: ((this.hour() ?? 2) + 24) % 24,
      vars: this.vars,
      pal: this.company()?.id || null,
      trip: this.trip?.id || null,
    };
  }
  // Whoever a fight is drawing at the moment, by name. The fight moves them,
  // so nobody else may put them anywhere as long as it lasts.
  get fighters() {
    const f = this.scene.state?.fight;
    return f ? [...new Set([f.ciri, ...(f.mates || [])])].filter((m) => m?.id) : [];
  }
  // Everybody who is here, each of them once. Who comes first is a rule: the
  // fight, then a play, then whoever walks with him, then whoever is waiting
  // for him, and only then where they usually are.
  people() {
    const once = new Set(this.fighters.map((m) => m.id));
    return this.cast().filter((p) => !once.has(p.id) && once.add(p.id));
  }
  cast() {
    // With the lamps out there is only whoever he can find with a torch.
    if (unlit(this)) {
      const busy = new Set(this.stage.map((p) => p.id));
      return [...this.stage, ...this.scene.people.filter((p) => p.unlit && !busy.has(p.id) && p.when(this))];
    }
    const pal = this.company();
    const busy = new Set(this.stage.map((p) => p.id));
    const stays = sitters(this).filter((p) => !busy.has(p.id) && p.id !== pal?.id);
    if (pal) busy.add(pal.id);
    const also = fellows(this, pal);
    for (const p of also) busy.add(p.id);
    for (const w of seats(this)) busy.add(w.id);
    // There is one cat. While it's out with him it isn't on its rug as well.
    const out = this.mode === "play" && this.flags.has("s-cat");
    // Tonight they have a place of their own, so not their usual one as well.
    const kept = new Set(this.scene.people.filter((p) => p.only && p.when(this)).map((p) => p.id));
    const usual = this.scene.people.filter(
      (p) => !p.unlit && (p.only || !kept.has(p.id)) && !(out && p.frames && p.id === "cat") && !absent(this, p.id) && !busy.has(p.id) && !(this.naps[p.id] > this.time) && (!p.when || p.when(this)) && !this.fled(p.id),
    );
    return [...this.stage, ...(pal ? [pal] : []), ...also, ...stays, ...usual];
  }
  // Asked for every step anybody takes, so it is worked out once a moment.
  // Working it out may ask where there's room for somebody, which asks this.
  present(p) {
    if (this.crowdAt !== this.time && !this.counting) {
      this.counting = true;
      this.crowdNow = new Set(this.people());
      this.crowdAt = this.time;
      this.counting = false;
    }
    return Boolean(this.crowdNow?.has(p));
  }
  // Whoever is walking with Sebas at the moment, if anybody.
  // Everybody who has a reason to be walking along here, the first one first.
  comers() {
    return PAL.filter((c) => c.scenes.includes(this.sceneId) && !absent(this, c.id) && !waiting(this, c.id) && c.when(this.flags, this.vars));
  }
  company() {
    const c = this.mode === "play" && this.comers()[0];
    if (
      !c ||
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
    // They were here on their own business a moment ago: carry on from there,
    // and not from wherever he last had them next to him.
    const seen = this.roll?.hop === this.hop && this.roll.was.get(c.id);
    if (seen && seen !== this.pal && !this.cut)
      Object.assign(this.pal, { x: seen.x, y: seen.y, face: seen.face, sit: null, above: 0, way: null, spot: null });
    return this.pal;
  }
  fighting(id) {
    return PAL.some((c) => c.id === id && c.scenes.includes(this.sceneId) && c.off?.(this.scene.state));
  }
  // The nearest way in or out of a scene, seen from somebody's feet.
  // What he still has to pick up, and where it is.
  lost() {
    return Object.entries(RECEIPTS).filter(([id]) => !this.got.has(id)).map(([id, [scene, x, y]]) => ({ id, scene, x, y }));
  }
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
    this.panic();
    const now = this.people().filter((p) => !p.frames);
    const map = new Map(now.map((p) => [p.id, p]));
    // Whoever is fighting is still here. When it is over they carry on from
    // where it left them.
    for (const m of this.fighters) map.set(m.id, m);
    if (this.roll?.hop !== this.hop || this.mode !== "play") {
      this.roll = { hop: this.hop, was: map };
      this.leaving = [];
      this.duckIn(true);
      for (const p of this.scene.people)
        if (p.base && !p.walk && !p.led) {
          p.trek = p.close = null;
          Object.assign(p, p.base);
        }
      return;
    }
    for (const p of now) {
      const old = this.roll.was.get(p.id);
      // The same person in another role doesn't stop in the middle of a step.
      if (old && old !== p) {
        p.legs = old.legs;
        if (!p.led && old.face) p.face = old.face;
      }
      if (old === p || !p.base || p.led) continue;
      // Walkers are always somewhere already, unless they come from somewhere.
      if (p.walk && !old && !p.enter) continue;
      const ghost = this.leaving.find((q) => q.id === p.id);
      this.leaving = this.leaving.filter((q) => q !== ghost);
      const from = old || ghost || (p.enter ? { x: p.enter[0], y: p.enter[1] } : this.door(p));
      const to = this.free(p.base.x, p.base.y + (p.base.sit ? 14 : 0));
      if (far(from, p.base) < 10) continue;
      Object.assign(p, { x: from.x, y: from.y, sit: null, way: null, close: null, trek: to });
    }
    for (const [id, old] of this.roll.was)
      // Whoever walks with him and joins a fight is drawn by the fight. They
      // haven't left, so there must not be a second one on the way to the door.
      if (!map.has(id) && !old.vanish && !(old.pal && this.fighting(id)))
        this.leaving.push({
          ...old,
          sheet: old.sheet || this.guest(id),
          sit: null,
          eat: null,
          way: null,
          pal: false,
          trek: this.door(old),
        });
    // Never on their way out and still here at the same time.
    this.leaving = this.leaving.filter((p) => !map.has(p.id) && !this.walk(p, p.trek, dt, p.flees ? 132 : 74));
    this.roll.was = map;
  }
  // Something is coming. Whoever isn't in it for a reason runs for the way
  // out, and stays away until he has been somewhere else.
  get danger() {
    const s = this.scene.state || {};
    return Boolean(this.mode === "play" && this.scene.horizon && !this.night?.dream && (s.fight || s.iron || s.eyes?.length));
  }
  fled(id) {
    return this.runaway?.hop === this.hop && this.runaway.who.has(id);
  }
  panic() {
    if (!this.danger) return;
    if (this.runaway?.hop !== this.hop) this.runaway = { hop: this.hop, who: new Set() };
    for (const p of this.scene.people) {
      if (p.frames || p.brave?.(this) || this.fled(p.id) || !this.people().includes(p)) continue;
      this.runaway.who.add(p.id);
      const old = this.roll?.was.get(p.id);
      if (this.roll?.hop !== this.hop || !old) continue;
      this.roll.was.delete(p.id);
      this.leaving.push({ ...old, sit: null, eat: null, way: null, trek: this.door(old), flees: true });
      if (this.onScreen(old)) this.show(this.leaving.at(-1), "wow");
    }
  }
  // The last bit, when their own spot is between things nobody else would
  // squeeze past: straight there, on their own feet, instead of a jump.
  edgesIn(p, dt) {
    const d = far(p, p.base);
    const go = 58 * dt;
    if (d <= (p.base.sit ? 20 : 3) + go) return true;
    // That is for the last bit only. Nobody goes through a wall: they stay
    // where they got to, and take their place once nobody is looking.
    if (d > 46 && !this.clear(p, p.base, false)) {
      if (!this.onScreen(p) && !this.onScreen(p.base)) return true;
      p.step = 0;
      p.moving = false;
      return false;
    }
    const [dx, dy] = [p.base.x - p.x, p.base.y - p.y];
    Object.assign(p, { x: p.x + (dx / d) * go, y: p.y + (dy / d) * go, step: (p.step || 0) + go, moving: true });
    p.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    return false;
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
    const next = w.pts[0];
    const scale = p.trek && next ? tileSpeed(this, p, next.x - p.x, next.y - p.y) : 1;
    let v = pace * dt * scale;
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
    const third = this.company();
    if (third && third.id !== id && !this.cut)
      return this.direct(function* (t) {
        yield* aside(t);
        t.endCut();
        t.outing(id);
      });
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
  away(id) {
    return this.naps[id] > this.time;
  }
  // Who and what he has come across just now, for his notes.
  around() {
    if (this.mode !== "play" || this.cut || this.held || this.pending || this.night) return [];
    const list = this.people().filter((p) => !p.frames && !p.trek && far(p, this.me) < 130 && this.onScreen(p)).map((p) => `npc:${p.id}`);
    if (this.feast) list.push(`table:${this.feast.id}`);
    return list;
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
      // Whoever a play has put here goes back to their own life when it ends.
      play: this.cut,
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
    const { cut } = this;
    this.cut = this.cue = this.look = this.drill = this.words = null;
    this.press();
    if (this.bench) {
      this.bench = null;
      this.on.bench?.(null);
    }
    this.stage = this.stage.filter((p) => p.play !== cut);
    this.me.act = null;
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
    // It’s somebody else’s turn now.
    for (const b of this.bubbles) if (b.p !== p) b.life = Math.min(b.life, 0.45);
    return 1 + text.length * 0.042;
  }
  // A film, from inside a play: wait for `done`, then look at `memo`.
  shows(id) {
    const r = { memo: null, done: () => r.memo !== null };
    this.on.film(id, (memo) => (r.memo = memo));
    return r;
  }
  // A choice in a close-up, from the page.
  choose(id) {
    choose(this, id);
  }
  // One subject is enough for now, unless he was sent to them for the next.
  // Walking off, or talking to somebody else, makes it another moment, and
  // so does having done something together since.
  rests(id) {
    const r = this.lastTalk;
    return Boolean(!this.cut && r && r.id === id && r.hop === this.hop && this.time - r.at < 40 && this.goal?.npc !== id && !this.awaited?.has(id) && r.did === this.flags.has(`with-${id}`));
  }
  // Some conversations have become something else by now.
  occasion(id) {
    if (this.cut || this.trip || this.pending) return false;
    const play = occasion(this, id) || handsOver(this, id);
    if (play) this.direct(play);
    return Boolean(play);
  }
  // Something to do with Lyusha, chosen while talking to her.
  tend(what) {
    if (!this.cut && !this.trip && !this.pending && !this.scene.state?.fight) tends(this, what);
  }
  pals(id) {
    return PAL.filter((c) => c.id === id && c.when(this.flags, this.vars));
  }
  // Something they say on the spot, with an answer the play can look at.
  offers(p, text) {
    this.answer = null;
    this.words = { id: p.id, lines: parse(text) };
    return this.hears(p.id);
  }
  // One thing he has to do himself, in the middle of a play. It waits for him.
  prompts(label) {
    const ask = (this.asked = { label, done: false });
    this.on.prompt?.(label);
    return () => ask.done || this.asked !== ask;
  }
  press() {
    if (!this.asked) return;
    this.asked.done = true;
    this.asked = null;
    this.on.prompt?.(null);
  }
  // The page needs a moment to open it, and a slow phone needs a longer one.
  // Until it has, the play must not take the silence for the end of the talk.
  hears(id) {
    this.on.arrive(`npc:${id}`);
    const asked = performance.now();
    return () => Boolean(this.held) || performance.now() - asked > 1500;
  }
  // The heart row belongs to the page, so it can sit next to his face.
  vitals(v) {
    const key = JSON.stringify(v);
    if (key === this.vital) return;
    this.vital = key;
    this.on.vitals?.(v);
  }
  parked(face) {
    const img = /up|down/.test(face) ? ride("", face, {}) : this.bikeArt[face];
    return this.bike.lid && this.cut ? lifted(img, face) : img;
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
  // The picture is pushed the way the blow went, and comes back.
  kick(x, y) {
    if (!this.reduced) this.knock = [Math.max(-7, Math.min(7, x)), Math.max(-5, Math.min(5, y))];
  }
  quake(n) {
    if (!this.reduced) this.shock = Math.min(8, Math.max(this.shock || 0, n));
  }
  // Tells the town where somebody was last seen, so they walk on from there.
  // `stays`: that is where they are from now on, not where they used to be.
  hand(id, x, y, { stays } = {}) {
    if (stays) {
      const mine = this.scene.people.filter((p) => p.id === id && p.base);
      const now = mine.find((p) => !p.when || p.when(this))?.base;
      const was = now && { x: now.x, y: now.y };
      if (was)
        for (const p of mine)
          for (const b of [p.base, p.dryer?.base]) if (b && far(b, was) < 2) Object.assign(b, { x, y });
    }
    this.stage = this.stage.filter((q) => q.id !== id);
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
      if (p.sit) this.salute(p);
      return;
    }
    this.salute(p);
  }
  // A comfortable place beside somebody, or nothing if he's already in one or
  // there's a counter between them.
  apart(p, leading = false) {
    const { me } = this;
    const [dx, dy] = [me.x - p.x, me.y - p.y];
    if (!leading && Math.abs(dx) >= ROOM - 5 && Math.abs(dx) <= ROOM + 12 && Math.abs(dy) < 14) return null;
    if (!leading && Math.abs(dy) > 9 && this.blocked(p.x + dx / 2, p.y + dy / 2, false)) return null;
    const near = dx < 0 ? -1 : 1;
    const others = this.people().filter((q) => q !== p);
    // For Follow, favour a spot in talking range where the intended
    // neighbour is closer than the person sitting beside them.
    for (const room of leading ? [24, 18, 0] : [ROOM, ROOM - 7])
      for (const side of [near, -near])
        for (const y of room ? [p.y + 2, p.y + 8, p.y - 6, p.y + 14, p.y + 20] : [p.y - 24, p.y + 24]) {
          const x = p.x + side * room;
          if (this.blocked(x, y, false) || others.some((q) => Math.abs(q.x - x) < 16 && Math.abs(q.y - y) < 12)) continue;
          if (leading) {
            const distance = far(p, { x, y });
            if (distance > (p.reach || 28) || others.some(q => far(q, { x, y }) <= distance)) continue;
          }
          if (this.clear(me, { x, y }, false)) return { x, y };
          // Round the end of the bench, if it isn't far.
          let long = 0;
          let last = me;
          for (const q of this.route(x, y)) {
            long += far(last, q);
            last = q;
          }
          if (long && (leading || long < 90) && far(last, { x, y }) < 3) return { x, y };
        }
    return null;
  }
  salute(p) {
    const { me } = this;
    me.face = this.toward(me, p);
    // Petting her is something he chooses to do.
    if (p.frames) return;
    this.wag(me, greets("sebas"));
    if (!p.sit) this.wag(p, greets(p.id), 0.35);
  }
  // Left alone for a while, he does what people do. Never the same thing twice
  // in a row, and any key or tap ends it at once.
  loiter(dt, free) {
    const { me } = this;
    const busy =
      !free || me.sit || me.lying || me.eat || me.astride || this.bike.on || this.scene.puppet?.(this.scene.state) ||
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
      stroked(this, cat);
    } else {
      me.face = "down";
      me.touch = { t: 0, long: idleFor(way), way, idle: true };
    }
  }
  // One gesture, unless the hands are full or the body is busy.
  wag(p, way, wait = 0) {
    if (!way || p.sit || p.lying || p.eat || ((p.trek || p.moving) && !easy(way))) return;
    // From the side, a hand on the neck only hides the face.
    if (way === "neck" && (p.face === "left" || p.face === "right")) way = "think";
    if (p.sheet?.arm && !p.sheet.small && !p.grip) p.touch = { t: -wait, long: lasts(way), way };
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
  wornBy(id) {
    const p = id === "sebas" ? this.me : this.people().find((q) => q.id === id);
    return p?.worn?.on || null;
  }
  // live: here and now, with whatever is on it. In a book they are clean.
  headOf(id, mood = "calm", blink = false, talk = false, tight = false, live = false) {
    if (id === "lyusha") {
      const out = canvas(28, 28);
      const img = kittenFrame({ ...kitten(), sit: 1, view: "down" }, true);
      out.getContext("2d").drawImage(img, Math.round(14 - img.width / 2), 28 - img.height);
      return out.toDataURL();
    }
    if (id === "sebas" && low(this)) mood = fallen(mood);
    const on = live ? looks(this, id) : [];
    const body = live ? bodyOf(this, id, mood, on) : mood;
    const face = id !== "sebas" && this.people().find((q) => q.id === id)?.mask?.(this) ? null : near(id, body, blink, talk, on, tight, live ? this.wornBy(id) : null);
    if (face) return face.toDataURL();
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
        ...p.sheet.crown,
        28,
        28,
        0,
        0,
        28,
        28,
      );
    return out.toDataURL();
  }
  // Whoever is in the talk box also feels it out in the street.
  feel(id, mood, talk, to, line) {
    for (const p of [...this.people(), this.me]) p.said = null;
    const p = id === "sebas" ? this.me : this.people().find((q) => q.id === id);
    if (!p) return;
    p.said = { mood, talk };
    // And the other one is listening.
    const other = to === "sebas" ? this.me : to && this.people().find((q) => q.id === to);
    if (other && other !== p) other.said = { mood: this.reduced ? "calm" : listens(this.hearts, this.time, other === this.me ? "sebas" : other.id, mood), talk: false };
    // A hand goes with the sentence, once: not again after every comma.
    if (!talk || p.touch || (line && this.spoke === line)) return;
    this.spoke = line;
    // What they feel comes before what they usually do with their hands.
    const felt = p.said && moved(id, p.said.mood);
    if (Math.random() < 0.7) this.wag(p, felt === undefined || (felt && !handy(felt)) || Math.random() < 0.35 ? speaks(id) : felt, 0.15);
  }
  show(p, emote, life = 2) {
    if (this.art.emotes[emote]) p.emote = { id: emote, life };
  }
  act(id, fx) {
    if (fx === "go-home") {
      this.set("with", null);
      if (this.flags.has("th-sea")) this.on.flag("t6-home");
      return;
    }
    if (fx === "cat-home" || fx === "cat-with") {
      this.set("cat", fx.slice(4));
      // From wherever she is, on her own feet.
      Object.assign(this.stray, { inside: null, way: null, plan: null, peer: null });
      return;
    }
    const m = MOMENTS[fx];
    const p = this.people().find((q) => q.id === id);
    if (!m || !p) return;
    if (m.sound) this.on.sound(m.sound);
    if (m.emote) this.show(p, m.emote);
    if (m.on) smear(this, id, m.on);
    // Whoever is in the flour with her gets some as well.
    if (m.on === "flour") smear(this, "sebas", "flour");
    if (m.chew) (this.chews ||= {})[id] = this.time + 1.7;
    if (m.hop) p.hop = 0.4;
    if (m.color) this.burst(p.x, p.y - 24, m.color);
    if (m.flash) this.flash = 1;
  }
  travel(id) {
    const stop = STOPS[id];
    if (stop.scene !== this.sceneId && this.stays(stop.scene)) return;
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
      ...Object.values(this.band || {}).map((p, i) => [p, 52 + i * 26]),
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
    if (this.stays(sceneId) || opens(this, sceneId)) return;
    if (parting(this, sceneId, () => this.visit(sceneId, then))) return;
    this.stand();
    const door = doorway(this.scene, this.sceneId, this.scenes[sceneId], sceneId);
    if (door) this.on.sound(door);
    this.wipe(() => {
      this.swap(sceneId);
      then?.();
    });
  }
  // The first night has an order. Says why, and stays where he is.
  stays(to) {
    if (shut(this, to)) return true;
    const why = kept(this, to);
    if (why) this.pass({ lock: () => why });
    return Boolean(why);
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
      // Once he is on it, the arrow goes ahead of him.
      if (this.bike.on && goal.to) return { scene: "street", mark: [goal.to[0], goal.to[1] - 60], x: goal.to[0], y: goal.to[1] };
      const { x, y } = this.bike;
      return { scene: "street", x, y, mark: [x, y - 36] };
    }
    if (goal.npc) {
      const pal = this.company();
      if (pal?.id === goal.npc)
        return {
          scene: this.sceneId,
          x: pal.x,
          y: pal.y + 4,
          mark: [pal.x, pal.y - 62],
          who: pal,
        };
      // Seats and staged actors can replace a resident's usual body. Follow
      // the same person the player can interact with in this room.
      if (!goal.scene || goal.scene === this.sceneId) {
        const here = this.speaker(goal.npc);
        if (here && !this.away(here.id)) {
          if (here.mute) return null;
          return {
            scene: this.sceneId,
            x: here.x,
            y: here.y + 4,
            mark: [here.x, here.y - (here.frames ? 24 : 62)],
            who: here,
          };
        }
      }
      for (const [scene, s] of Object.entries(this.scenes)) {
        if (goal.scene && goal.scene !== scene) continue;
        const p = s.people.find(
          (q) => q.id === goal.npc && (!q.when || q.when(this)),
        );
        // Gone home for a bit: the dots lead to where they usually are.
        if (p && this.away(p.id) && p.base)
          return { scene, x: p.base.x, y: p.base.y + 4, mark: [p.base.x, p.base.y - 62] };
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
      if (!e.play && !e.lock?.(this))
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
    // Somebody is in the middle of a sentence.
    if (this.cut) return;
    if (goal.stop) return this.travel(goal.stop);
    this.stand();
    // Somebody who isn’t there yet: at least he goes to where they’ll be.
    const destination = this.spotOf(goal) || (goal.scene && { scene: goal.scene });
    if (!destination) return this.think("Not yet. There’s something else first.");
    if (destination.x === undefined && destination.scene === this.sceneId) return this.think("It should be around here somewhere.");
    this.visit(destination.scene, () => {
      // Entering can change a visit or move someone to a different seat.
      const spot = goal.npc ? this.spotOf(goal) : destination;
      if (!spot || spot.scene !== this.sceneId || spot.x === undefined) return;
      if (far(this.me, spot) > 340)
        Object.assign(
          this.me,
          this.free(spot.x + (spot.x > this.scene.w / 2 ? -90 : 90), spot.y),
        );
      this.gather();
      this.snap();
      // Next to somebody, not inside them.
      const by = goal.npc ? (this.me.x < spot.x ? -26 : 26) : 0;
      const at = (spot.who && this.apart(spot.who, true)) || this.free(spot.x + by, spot.y + (by ? 3 : 0));
      this.walkTo(at.x, at.y, by ? () => (this.me.face = this.toward(this.me, spot.who || spot)) : undefined);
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
    if (this.scene.edges) return this.scenes.street.doors.find((d) => d.to === this.sceneId)?.x ?? this.scenes.street.w - 30;
    let id = this.sceneId;
    for (let i = 0; i < 4 && id !== "street"; i++) {
      const up = this.scenes[id].door || "gallery";
      if (up === "street")
        return this.scenes.street.doors.find((d) => d.to === id)?.x ?? 544;
      id = up;
    }
    return 544;
  }
  // The long table in the lane.
  table() {
    if (this.mode === "play" && !this.cut && !this.pending) this.direct(sitsDown);
  }
  // The other buttons of a fight.
  duck(kind) {
    if (this.drill?.duck) return this.drill.duck(kind);
    if (kind !== "unblock" && (this.mode !== "play" || this.held || this.pending || this.cut)) return;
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
      const on = prop.leads?.(this);
      if (on) return this.visit(on);
      if (prop.open) return this.on.arrive(prop.open);
      if (!prop.seat) {
        // `mark` is only where the arrow hangs. He turns to the thing itself.
        this.reach(prop.x, prop.y, null, suits(this.verb(prop)), 0);
        // The street is on this side of the room, and so is what looks out on it.
        if (!this.scene.outdoor && prop.y > this.scene.h - 30 && /window|street|front door/i.test(this.verb(prop) || "") && !this.path) this.me.face = "down";
      }
      const [sound, text] = prop.act(this.scene.state, this) || [];
      if (sound) this.on.sound(sound);
      this.think(text);
      this.on.near(this.near, this.verb(prop));
    }
  }
  // His hand goes out to it. With a picture, he picks that up off the floor.
  reach(x, y, img = null, way = "touch", low = img ? 0 : 14) {
    const { me } = this;
    if (this.bike.on || me.sit || me.lying) return;
    // Whichever side he came from, he turns to it first.
    if (!this.path && !this.keys.size) me.face = this.towards(x, y, low);
    // Nearly there anyway: he stops for it. On his way elsewhere, he keeps going.
    const end = this.path?.[this.path.length - 1];
    if (img && end && far(end, me) < 24) this.stop();
    me.touch = { t: 0, long: img ? 0.95 : lasts(way), way, img };
  }
  // Which way that is from here. A big thing is wherever its nearest edge is: in
  // front of a wide shelf he looks at the shelf, and not along it.
  towards(x, y, low = 14) {
    const { me } = this;
    const foot = y + low;
    const box = this.scene.items
      .filter((i) => i.solid && Math.abs(i.x - x) <= i.solid[0] / 2 + 4 && foot > i.y - i.solid[1] - 12 && foot < i.y + 14)
      .sort((a, b) => Math.hypot(a.x - x, a.y - foot) - Math.hypot(b.x - x, b.y - foot))[0];
    if (box) {
      const half = box.solid[0] / 2;
      const dx = Math.max(box.x - half, Math.min(box.x + half, me.x)) - me.x;
      if (Math.abs(dx) > 5) return dx > 0 ? "right" : "left";
      return me.y > box.y - box.solid[1] / 2 ? "up" : "down";
    }
    const [dx, dy] = [x - me.x, foot - me.y];
    if (Math.abs(dx) > Math.max(9, Math.abs(dy))) return dx > 0 ? "right" : "left";
    return dy > 4 ? "down" : "up";
  }
  // The books on his desk are somebody's. They're there once he's been given them.
  due(id) {
    return id !== "ledger" || this.done.has("ledger") || ["buku-on", "cv-on"].some((f) => this.flags.has(f));
  }
  verb(prop) {
    return typeof prop.verb === "function"
      ? prop.verb(this.scene.state, this)
      : prop.verb;
  }
  mount(here) {
    if (this.sceneId !== "street" || this.scene.saddle?.(this)) return;
    const pal = this.pillion;
    if (pal && !here && !this.cut && far(pal, this.bike) > 26)
      // Nobody is left standing: he waits until they are at the bike.
      return this.direct(function* (t) {
        yield t.goes(pal, t.bike.x - 14, t.bike.y + 8, 130);
        t.endCut();
        // As near as they could get is near enough. It isn't asked twice.
        t.mount(true);
      });
    if (needsJas(this)) return this.direct(suiting);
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
    if (this.hop) this.set("land", Object.fromEntries(Object.entries(this.skies).map(([k, w]) => [k, (!w.begun && this.vars.land?.[k]) || land(w)])));
    if (this.trip?.scene && this.trip.scene !== id) this.endTrip();
    leaves(this);
    this.scene?.quits?.(this, this.scene.state);
    this.hop++;
    if (this.vars.fed != null && this.vars.fed < 9) this.set("fed", Number(this.vars.fed) + 1);
    this.later = [];
    this.settled = false;
    this.stage = [];
    this.endCut();
    Object.assign(this.me, { lying: false, down: null });
    this.me.haul = null;
    this.vitals(null);
    this.sceneId = id;
    this.scene = this.scenes[id];
    meanwhile(this);
    pairing(this);
    homing(this);
    arriving(this, from);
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
    Object.assign(this.stray, { ...this.free(this.me.x + (this.me.face === "right" ? -21 : 21), this.me.y + 1), way: null });
    // Sent home means home. It doesn't come in behind him at the next door.
    if (this.catHome && id !== "home") this.stray.inside = this.hop;
    // She was there first, and she'd made herself comfortable.
    if (this.catHome && id === "home") Object.assign(this.stray, { x: 296, y: 236, inside: null, still: 30, plan: null, next: 10 });
    if (this.pal)
      Object.assign(this.pal, { x: this.me.x + 2, y: this.me.y - 1, way: null });
    doorstep(this);
    this.calling = 4 + Math.random() * 6;
    this.ear = 0;
    this.on.scene?.(id);
    this.on.mood?.(s.dread ?? (s.dark ? 0.6 : 0));
    this.on.lens?.(false);
    if (this.mode === "play") this.begin();
  }
  begin() {
    // The first supper is still that night, not the start of her errands. A card
    // saying “Have you eaten?” would ask it before she does.
    const early = this.sceneId === "mill" && (dayOf(this.flags) || (this.flags.has("pro-on") && !this.flags.has("pro")));
    if (!early) this.on.flag(`in-${this.sceneId}`);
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
    if (!text || quiet(this)) return;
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
    if (!wide && !this.counting) {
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
  // The way there. Somebody who's standing in among the furniture first gets out
  // from between it: the grid is too coarse to see a gap that small.
  route(tx, ty, who = this.me) {
    const way = this.search(tx, ty, who);
    if (way.length || !this.boxed || who === this.me || far(who, { x: tx, y: ty }) < CELL * 3) return way;
    for (let r = CELL * 2; r <= CELL * 8; r += CELL)
      for (let a = 0; a < 8; a++) {
        const out = { x: who.x + Math.cos((a * Math.PI) / 4) * r, y: who.y + Math.sin((a * Math.PI) / 4) * r };
        if (this.blocked(out.x, out.y, false)) continue;
        const rest = this.search(tx, ty, { ...who, ...out });
        if (rest.length) return [out, ...rest];
      }
    return way;
  }
  // Breadth-first over a small grid, then cut the corners that can be cut.
  search(tx, ty, who) {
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
    // Nowhere to go from here at all, rather than nowhere nearer.
    this.boxed = queue.length < 24;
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
      if (s.scene !== this.sceneId || !this.due(id)) continue;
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
      this.catHere &&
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

  // Out of here by the road that is said to go there.
  walkOut(to) {
    const e = this.scene.edges?.find((q) => q.to === to);
    if (e) this.pass(e);
  }
  pass(d) {
    const no = this.trip?.stay || d.lock?.(this);
    if (no === true) return;
    if (!no && d.play) return this.cut || this.scene.state?.fight || this.stays("street") ? undefined : this.direct(d.play);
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
        this.salute(p);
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
        (this.scene.steep?.(this, me) ?? 1) *
        (this.vars.awake ? 1.1 : 1) *
        (this.trip?.pace ?? 1) *
        footing(this) *
        (this.bike.on ? 1 : this.kit.pace || 1) *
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
      if (me.moving && me.touch && (me.touch.idle || me.touch.img || !easy(me.touch.way))) me.touch = null;
      me.step += moved;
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
    tread(this, dt);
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
      const due = !this.fade && owes(this);
      if (due) return void this.direct(due);
      const cue = !this.night && !this.trip && !this.fade && cueFor(this);
      if (cue) return void this.direct(cue.play);
      if (!this.night) this.scene.tick?.(this, this.scene.state, dt);
      this.remember(dt);
      afterwards(this, dt);
      saddlebag(this, dt);
      if (this.cut) return;
      this.stepTrip(dt);
      const label = this.tripAct?.label || this.scene.action?.(this.scene.state, this) || null;
      if (label !== this.label) this.on.action?.((this.label = label));
      if (this.musing.length && !this.bubbles.some((b) => b.p === this.me))
        this.think(this.musing.shift());
      this.pathfind(dt);
    }
    turnAbout(this, dt);
    this.flash = Math.max(0, this.flash - dt * 2.2);
    this.shock = Math.max(0, (this.shock || 0) - dt * 26);
    if (this.knock) this.knock = Math.hypot(...this.knock) < 0.4 ? null : this.knock.map((v) => v * Math.exp(-dt * 13));
    this.tail(dt);
    gathering(this, dt);
    queueing(this, dt);
    calls(this);
    hails(this);
    visitors(this, dt);
    this.settle(dt);
    along(this);
    talkOfHomes(this, dt);
    gossip(this, dt);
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
          // Shut is shut, also when there's nobody here to say why.
          return this.pass({ lock: () => s.shut || true });
        }
        if (this.stays(s.door)) return void (this.me.y = y);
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
        if (s.scene === this.sceneId && this.due(id)) offer(id, ...s.spot, 24);
      for (const p of this.people())
        if (!p.mute) offer(`npc:${p.id}`, p.x, p.y, p.reach || 28, 6);
      // Lyusha, when it's along.
      if (this.catHere && this.catHome) offer("npc:cat", this.stray.x, this.stray.y, 26, 6);
      else if (this.catHere)
        // Only right up close, or it would be on offer all night. Unless she
        // has something in her mouth.
        offer("npc:cat", this.stray.x, this.stray.y, this.stray.gift ? 40 : 15, this.stray.gift ? 0 : 120);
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
    if (this.me.sit && !near?.startsWith("npc:") && (!near || this.scene.props?.some((p) => `prop:${p.id}` === near && (p.feet || /^sit\b/i.test(this.verb(p) || ""))) || near.startsWith("prop:thing"))) near = "prop:up";
    if (near !== this.near) {
      this.near = near;
      if (near === "prop:up") return this.on.near(near, "Get up");
      const prop =
        near?.startsWith("prop:") &&
        this.scene.props.find((p) => `prop:${p.id}` === near);
      this.on.near(near, prop ? this.verb(prop) : near === "npc:cat" && this.stray.gift ? "See what Lyusha’s brought" : null);
    }
  }

  // ----------------------------------------------------------- townspeople
  // The dotted line on the ground: worked out again when the player strays.
  pathfind(dt) {
    // Nobody follows a dotted line with something coming at him.
    const at = this.scene.state.fight || this.cut ? null : this.here();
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
  // Beside his feet, never on them: on the side it was already on, or on the
  // other one if there's something standing there.
  heel() {
    const { stray: c, me } = this;
    // She has found somewhere better.
    if (this.way?.nest) return this.way.nest;
    if (Math.abs(c.x - me.x) > 7) c.side = c.x < me.x ? -1 : 1;
    // Thunder: behind his legs is the only safe place there is.
    const hid = c.hide > 0;
    // How near is near enough depends on how they are with each other.
    const gap = [31, 25, 21, 21][bond(this.vars)];
    const at = (s) => (hid ? { x: me.x + s * 9, y: me.y - 5 } : { x: me.x + s * gap, y: me.y + 1 });
    const side = (c.side ||= 1);
    // Beside him, or a little behind if there's something in front of that.
    const list = [at(side), at(-side), { x: me.x + side * gap * 0.8, y: me.y - 15 }, { x: me.x - side * gap * 0.8, y: me.y - 15 }];
    const ok = list.filter((p) => !this.blocked(p.x, p.y, false));
    return ok.find((p) => !covered(this, p.x, p.y)) || ok[0] || list[0];
  }
  // The stray, once it has decided that Sebas belongs to it.
  tail(dt) {
    const c = this.stray;
    c.shake = Math.max(0, (c.shake || 0) - dt);
    if (this.wetness && !this.roofed(c)) c.soaked = true;
    if (!this.flags.has("s-cat") || this.mode !== "play") return;
    if (c.jump && (c.jump.t += dt) > 0.38) c.jump = null;
    if (!this.bike.on && busy(this, c, dt)) return;
    if (this.bike.on) {
      if (!this.flags.has("s-ride") && this.me.moving) {
        this.on.flag("s-ride");
        this.on.flag("tape-warmth");
        this.think("Hold on, cat. There’s no helmet in your size.");
      }
      return Object.assign(c, { x: this.me.x, y: this.me.y, v: 0, sit: 1, still: 1 });
    }
    if (vigil(this, c, dt)) return;
    // Sent home, it goes home: on foot, with its tail up.
    const home = this.catHome;
    const door = home && this.scene.doors?.find((d) => d.to === "home");
    const perch = this.perch();
    if (perch) {
      live(c, dt);
      return Object.assign(c, perch, { moving: false, way: null });
    }
    if (home && this.sceneId === "home") {
      // It's her flat as well: she has places in it, and she goes to them.
      if (!wander(this, c, dt) && !c.v) nature(this, c, dt);
      return;
    }
    if (home) {
      if (c.inside === this.hop) return;
      // Out by the nearest door, tail up. It knows the way from anywhere.
      const { x, y } = door || this.door(c);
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
        if (there) nature(this, c, dt);
        if (there) Object.assign(c, { moving: false, way: null });
        else this.walk(c, roof, dt, c.v);
        if (c.face === "left") c.dir = -1;
        if (c.face === "right") c.dir = 1;
        return;
      }
      const heel = this.heel();
      const d = far(c, heel);
      c.go = d > 15 || (c.go && d > 3);
      c.cold = this.scene.outdoor && this.wx.cold > 0.4;
      if (c.deed?.id === "arch") c.go = false;
      live(c, dt, c.go ? (d > 150 ? 230 : d > 60 || c.hide > 0 ? 150 : 88) : 0);
      if (!c.v) {
        c.moving = false;
        c.way = null;
        // Once it has settled, it faces him.
        if (c.still > 0.5 && c.still < 0.6) c.dir = this.me.x < c.x ? -1 : 1;
        nature(this, c, dt);
        return;
      }
      this.walk(c, heel, dt, c.v);
    }
    if (c.face === "left") c.dir = -1;
    if (c.face === "right") c.dir = 1;
  }
  // In the same room as he is, whichever way that came about.
  get catHere() {
    return this.flags.has("s-cat") && !this.scene.dark && (!this.catHome || this.sceneId === "home");
  }
  // At home because he asked, or because of a promise about Whiskas.
  get catHome() {
    return (
      this.vars.cat === "home" ||
      (quiet(this) && this.sceneId === "mill") ||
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
    footfall(this);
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
        } else if ((p.close ||= this.walk(p, p.trek, dt, p.pace || (this.wetness ? 108 : 74))) && this.edgesIn(p, dt)) {
          p.trek = p.pace = p.close = null;
          Object.assign(p, p.base);
          p.stand = p.face;
          p.after?.();
          p.after = null;
        }
        continue;
      }
      const close = this.mode === "play" && far(p, this.me) < 34;
      if (p.lying) continue;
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
        if (this.amble(p, dt, close || talking || p.job)) continue;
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
      this.stroll(p, p.dir, dt * tileSpeed(this, p, p.dir));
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
    if (this.bike.on)
      return void Object.assign(p, { x: this.me.x, y: this.me.y, step: 0, way: null });
    if (this.cut) return;
    // The second one keeps to the other side, a little further back.
    const me = p.second ? { ...this.me, ...this.free(this.me.x - 26, this.me.y + 9) } : this.me;
    // He sits down, so whoever is with him does too, if there's a chair.
    if (me.sit && !me.sit.bed) {
      if (p.sit) return;
      const spot = (p.spot ||= besides(this, p.id) || { none: true });
      if (!spot.none) {
        if (far(p, spot) > 16 && !this.walk(p, this.free(spot.x, spot.y + 12), dt, 74)) return;
        return void Object.assign(p, { x: spot.x, y: spot.y, above: spot.z, sit: spot.pose, step: 0, way: null, moving: false });
      }
    } else {
      p.spot = null;
      if (p.sit) return void Object.assign(p, this.free(p.x, p.y + 12), { sit: null, above: 0, side: null, way: null });
    }
    const d = far(p, me);
    // How fast he is going, so whoever is with him goes just as fast and
    // doesn't stop and start beside him.
    const gone = p.hisLast ? far(p.hisLast, me) / (dt || 1) : 0;
    p.hisLast = { x: me.x, y: me.y };
    p.keep = me.moving && gone < 300 ? (p.keep ? p.keep + (gone - p.keep) * Math.min(1, dt * 8) : gone) : 0;
    if (d < 15) {
      p.side ||= p.second ? { x: me.x, y: me.y } : this.free(me.x + 26, me.y + 6);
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
    const along = p.keep > 30 ? p.keep * clamp((d - 14) / 28, 0.6, 1.35) : 98;
    this.walk(p, me, dt, d > 180 ? 235 : d > 90 ? Math.max(160, along) : along);
  }
  // What the room should sound like from where he is standing.
  hum() {
    const s = this.scene;
    const title = this.mode === "title";
    this.on.tune?.(
      title
        ? "street"
        : quiet(this) ? "silence"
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
    const { layers, space } = under(this, w);
    if (w.rain > 0.05 && !this.rained) this.on.stock?.((this.rained = "wet"));
    this.on.space?.(space);
    if (this.open) {
      Object.assign(beds, { ...layers, wind: Math.max(beds.wind || 0, layers.wind) });
      if (beds.crickets) beds.crickets *= (1 - w.rain) * (1 - w.day) * (1 - Math.min(1, w.cold * 1.6)) * (1 + w.heat * 0.6);
    } else Object.assign(beds, layers);
    // Snow keeps everything it falls on to itself.
    if (this.open) for (const id of ["sea", "stream", "crickets", "wind"]) if (beds[id]) beds[id] *= 1 - w.cover * 0.45;
    this.on.beds?.(beds);
    if (title || (this.calling -= 0.5) > 0) return;
    const calls = [
      ...(s.calls || []).filter(
        (c) => !this.open || ((w.day < 0.4 && w.cold < 0.3) || !/owl|frog|dog/.test(c)),
      ),
      ...(this.open ? extraCalls(w, s.outdoor) : []),
    ];
    // Never the same one twice in a row.
    const pool = calls.filter((c) => c !== this.called);
    if (!pool.length) return;
    this.calling = CALL[0] + Math.random() * (CALL[1] - CALL[0]);
    this.called = pool[Math.floor(Math.random() * pool.length)];
    // Out there somewhere, and never twice from the same side.
    this.on.sound(this.called, undefined, { pan: (Math.random() - 0.5) * 1.5, far: 0.12 + Math.random() * 0.3 });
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
    else if (now && (p === this.me || far(p, this.me) < 90)) this.on.sound(now, undefined, from(this, p));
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
    const step = bearing(p.id).pace * dt;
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
    const roll = p.job?.j.idle ? 0.95 : Math.random();
    if (
      roll > 0.86 && !p.sit && !p.lying && !p.eat && !p.touch && !p.moving && !p.aside && !p.trek &&
      p.sheet?.arm && !p.sheet.small && !p.grip && !this.reduced && !p.walk
    ) {
      // Everybody has their own way of waiting. Some just wait.
      const hot = airOf(this) === "hot" && mannerOf(p.id).air.hot === "mop" && Math.random() < 0.6;
      const felt = Math.random() < 0.6 ? moved(p.id, p.mood) : undefined;
      const way = p.job?.j.id === "phone" ? "phone" : hot ? "mop" : felt === undefined ? rested(p.id) : felt;
      if (!way) return;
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
    if (this.cut || unlit(this)) return;
    // On their way somewhere: a hand up in passing, and he puts his up too.
    if (p.trek) {
      if (p.waved === this.hop || p.frames || this.wetness || far(p, this.me) > 74 || !this.onScreen(p)) return;
      p.waved = this.hop;
      this.wag(p, greets(p.id));
      return void (p.touch && !this.bike.on && this.wag(this.me, greets("sebas"), 0.35));
    }
    if (p.id === "nenek" && !p.mute && !p.job && far(p,this.me) < 52 && this.onScreen(p) && canCheckStitch(this)) {
      this.set("stitchAt", null);
      p.hailed = true;
      this.wag(p, "point");
      this.speak(p, "That seam’s holding. Good. You can bend your elbow now.", "warm");
      this.quietFor = 3;
      return;
    }
    if (p.id === "cook" && acknowledgeCat(this, p)) return;
    const life = lives[p.id];
    const fast = this.bike.on && (this.rev || 0) > 0.5;
    if (!life?.hail || p.hailed || this.quietFor > 0) return;
    if (far(p, this.me) > (fast ? 90 : 56) || !this.onScreen(p)) return;
    if (this.script) {
      // The others can pick their talk up again once he has been greeted.
      if (this.script.lines.some(([id]) => id === p.id || id === "sebas"))
        return;
      this.played[this.script.at]?.delete(this.script.n);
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
    let sky = null;
    const text =
      fast && life.bike
        ? life.bike[p.visits % life.bike.length]
        : this.wetness && WET[p.id]
          ? voiced((this.me.brolly?.way === "open" && COVERED[p.id]) || WET[p.id][p.visits % 2]).text
        : (sky = hello(this, p)) ? voiced(sky).text : hailOf(p.id, this.know(), p.visits - 1);
    this.speak(p, text, (sky && voiced(sky).mood) || p.mood);
    if (this.me.moving && !this.bike.on) this.wag(this.me, greets("sebas"), 0.3);
    if (p.frames) this.show(p, "heart");
    this.nextBubble = 3;
    this.quietFor = 2.6;
  }
  toward(p, other = this.me) {
    const dx = other.x - p.x;
    const dy = other.y - p.y;
    // On the diagonal they keep facing the way they were.
    const flat = p.face === "left" || p.face === "right";
    return Math.abs(dx) * (flat ? 1.3 : 0.77) > Math.abs(dy)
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
    if (this.held || this.pending || this.cut || this.trip || this.night || this.feast || unlit(this) || (this.bike.on && this.company()) || this.scene.state?.fight || this.scene.state?.iron || this.way?.met || (this.nextBubble -= dt) > 0)
      return;
    this.nextBubble = 0.6;
    if (this.script?.pair && pairTalk(this, this.script.pair)?.phase !== this.script.phase)
      this.script = null;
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
    if (this.script.pair) {
      const { pair, phase, i, lines } = this.script;
      const other = this.speaker(lines.find(([id]) => id !== p.id)[0]);
      if (!p.sit) p.face = this.toward(p, other);
      this.wag(p, p.id === "driver" ? "chest" : "nod");
      if (i === lines.length) this.set("pairHeard", { ...this.vars.pairHeard, [pair]: phase });
    }
    if (this.script.plate) {
      if (p.id === "courier") this.wag(p, "foot");
      else this.wag(p, "offer");
      if (this.script.i === this.script.lines.length) this.set("breakPlate", true);
    }
    this.nextBubble = this.speak(p, line[1], line[2]) * 0.78;
  }
  speak(p, text, mood) {
    if (quiet(this)) return 0;
    const id = p === this.me ? "sebas" : p.id;
    if (id && lives[id])
      mood = feels(this.hearts, this.time, id, { text, mood }, moodOf(id, this.know()), id === "sebas" || !this.cut ? [] : ["sebas"]);
    this.bubbles = this.bubbles.filter((b) => b.p !== p || b.el.remove());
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
    const talk = nextPairTalk(this);
    if (talk) {
      (this.pairHops ??= {})[talk.pair] = this.hop;
      return talk;
    }
    if (takingABreak(this) && this.plateHop !== this.hop) {
      const ready = ["cook", "courier"].every(id => {
        const p = this.speaker(id);
        return p && !p.trek && !p.act && !p.job && !p.mute && this.onScreen(p) && far(p, this.me) < 138;
      });
      if (ready) {
        this.plateHop = this.hop;
        return { plate: true, i: 0, lines: [
          ["cook", "Wrapped up as usual?", "happy"],
          ["courier", "A plate, please. I’ve got time to sit.", "shy"],
          ["cook", "A plate! I’ll get you a plate.", "warm"],
        ] };
      }
    }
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
    // However few there are to choose from, not the same one twice a visit.
    if (this.airedHop !== this.hop) (this.airedHop = this.hop), (this.aired = new Set());
    const fits = (s, i) =>
      !seen.has(i) &&
      !this.aired.has(s.lines[0][1]) &&
      met(s) &&
      // Nobody tells him to eat while he's eating.
      !(this.me.eat && s.lines.some(([id]) => id === "sebas")) &&
      (!s.when || s.when(know)) &&
      !feud(this.vars, s.lines.map(([id]) => id)) &&
      s.lines.every(([id]) => {
        const p = this.speaker(id);
        return p && this.onScreen(p);
      });
    // While it rains, people talk about the rain first.
    let i = know.wet ? list.findIndex((s, n) => s.when?.wet && fits(s, n)) : -1;
    if (i < 0) i = list.findIndex((s, n) => s.when?.land && fits(s, n));
    // Two people who've just become friends don't wait for their turn either.
    if (i < 0) i = list.findIndex((s, n) => s.when?.duo && fits(s, n));
    if (i < 0) i = list.findIndex(fits);
    if (i < 0 && list.length && seen.size > list.length * 0.6) {
      seen.clear();
      i = list.findIndex(fits);
    }
    if (i < 0) return null;
    seen.add(i);
    this.aired.add(list[i].lines[0][1]);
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
    this.small = vw < 800 || vh <= 500;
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
        clamp(y, h - 40, 500 - h + foot + Math.max(0, iy) + (this.look?.low || 0)),
      ];
    // Under an open sky there is no dark round the edge of the room.
    // What a talk covers at the bottom may be past the end of it.
    if (s.sky) return [clamp(x, w, s.w - w), clamp(y, h, s.h - h + foot + Math.max(0, iy))];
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
    const [kx, ky] = this.knock || [0, 0];
    const { x, y } = this.wholeCam();
    this.origin = [
      x - Math.round(this.w / 2 + kx) + wave(83),
      y - Math.round(this.h / 2 + ky) + wave(61),
    ];
  }
  // The camera in whole pixels. It and whoever it follows are both somewhere
  // between two pixels; rounded each on their own they tremble against each
  // other. So it goes in his steps, it never goes back on itself, and when it
  // stands still it takes more than half a pixel to move it.
  wholeCam() {
    const { cam, me } = this;
    const last = this.camAt;
    const now = { x: Math.round(cam.x), y: Math.round(cam.y), cam: { ...cam }, me: { x: me.x, y: me.y }, go: {}, at: this.sceneId };
    if (last?.at === this.sceneId)
      for (const a of ["x", "y"]) {
        const went = cam[a] - last.cam[a];
        const walked = me[a] - last.me[a];
        if (Math.abs(went) > 24) continue;
        const with_ = Math.abs(walked) > 0.01 && Math.abs(went) > 0.35 * Math.abs(walked) && went * walked > 0;
        now.go[a] = with_ ? walked : 0;
        const to = with_ || Math.abs(walked) <= 0.01 ? Math.round(me[a]) + Math.round(cam[a] - me[a]) : now[a];
        const by = to - last[a];
        now[a] = !by || by * went < 0 || (!with_ && Math.abs(cam[a] - last[a]) < 0.7) ? last[a] : to;
      }
    return (this.camAt = now);
  }
  // Somebody walking along at the same pace takes their steps when he does, or
  // they shiver beside him. Standing, they keep whatever that came to.
  nudge(p) {
    const s = (p.whole ||= { x: p.x, y: p.y, at: this.time, by: [0, 0] });
    if (s.at === this.time) return s.by;
    ["x", "y"].forEach((a, i) => {
      const went = p[a] - s[a];
      const lead = this.camAt?.go?.[a] || 0;
      if (Math.abs(went) > 24 || this.time - s.at > 0.5) s.by[i] = 0;
      else if (Math.abs(went) > 0.01)
        s.by[i] = lead && Math.abs(went - lead) < Math.abs(lead) * 0.35 ? Math.round(this.me[a]) + Math.round(p[a] - this.me[a]) - Math.round(p[a]) : 0;
    });
    return Object.assign(s, { x: p.x, y: p.y, at: this.time }).by;
  }
  glowOf(r, color) {
    const key = `${r}|${color}`;
    if (!this.glows.has(key)) this.glows.set(key, glow(r, color));
    return this.glows.get(key);
  }
  loop(now) {
    this.frame = requestAnimationFrame((t) => this.loop(t));
    const dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000));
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
    if (scene.sky) g.drawImage(scene.sky, -ox, -oy);
    else g.drawImage(typeof scene.bg === "function" ? scene.bg(scene.state) : scene.bg, -ox, -oy);
    if (scene.horizon)
      daylight(g, this.w, this.h, scene.horizon - oy, this.wx);
    if (scene.sky) raised(g, scene.bg, ox, oy, this.w, this.h, this.wx);
    if (scene.outdoor) this.sea(g, ox, oy);
    if (this.open) {
      drawGround(g, this);
      drawPools(g, this);
      mirrorStreet(g, this);
    }
    if (this.open) lying(g, this, this.wx.cover);

    if (this.mode === "play") {
      wear(this, this.me, "sebas");
      for (const p of this.people()) if (!p.frames) wear(this, p, p.id);
    }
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
      snowed: this.open && typeof i.img !== "function" && !(this.scene.flat && sheltered(this.sceneId, i.x, i.y)),
    }));
    const sent = this.catHome;
    for (const p of [...this.people(), ...this.leaving])
      if (!(
        p.carried === true ||
        (p.frames &&
          p.id === "cat" &&
          this.flags.has("s-cat") &&
          this.mode === "play") ||
        (this.bike.on && (p.pal || p === this.trip?.ride))
      ))
        {
          const by = this.nudge(p);
          const one = this.pose(p);
          const cover = hat(p, this);
          const zs = p.asleep ? snores(p, this) : null;
          for (const d of [one, cover, zs]) {
            if (!d) continue;
            d.x += by[0];
            d.y += by[1];
            if (d.shadeY !== undefined) d.shadeY += by[1];
            list.push(d);
          }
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
          !(sent && this.sceneId !== "home" && this.stray.inside === this.hop)))
    ) {
      const c = this.stray;
      // On the bike it's part of the picture of the bike.
      c.view = perch && /up|down/.test(this.bike.face) ? this.bike.face : c.facing || "side";
      if (!this.bike.on || this.me.astride) {
        // Up onto the seat, or down from it, in one small arc.
        const k = c.jump ? ease(Math.min(1, c.jump.t / 0.38)) : 1;
        const from = c.jump || c;
        const up = this.bike.on || perch ? 25 : 0;
        const y = from.y + (c.y - from.y) * k;
        const lift = (from.h || 0) * (1 - k) + up * k + (c.jump ? Math.sin(k * Math.PI) * 10 : 0);
        list.push({
          img: kittenFrame(c, this.reduced),
          x: from.x + (c.x - (this.bike.on ? 16 * (this.me.face === "left" ? -1 : 1) : 0) - from.x) * k + (this.bike.on || perch || this.reduced ? 0 : Math.round(strayed(c))) + (c.shake && !this.reduced ? Math.round(Math.sin(this.time * 58) * 1.7 * Math.min(1, c.shake * 3)) : 0),
          y: y - lift - Math.round(c.up || 0) + PAWS,
          z: c.y + 0.3 + (c.over || 0),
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
        y: scene.press.y - 51 + Math.round(drop),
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
    } else if (me.don && this.mode === "play") {
      list.push({ ...donning(me, me.don, { sheet: me.sheet, colors: COATS[me.don.coat] }), me: true });
    } else if (me.act && this.mode === "play") {
      list.push({ ...this.acting(me), me: true });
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
    else if (this.mode === "play" && me.touch && !me.sit && !/brolly|haul/.test(me.grip?.kind)) {
      me.grip = null;
      list.push(this.gesturing(me, this.gait(me, LOPE)));
    } else if (this.mode === "play" && me.lying)
      list.push(laidOut(me, this));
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
        y: me.y + dy,
        z: down ? (me.sit?.z ?? me.y) + 0.5 : me.y,
        shade: down ? 0 : 18,
        shadeY: me.y + dy,
        breath: !f && !dy && this.breath(me),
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
    // Whatever the place paints on its own things (water from a tap, hands on a
    // clock) sits at the depth of that thing, so he can stand in front of it.
    if (this.mode === "play" && scene.layers) list.push(...scene.layers(scene.state, this));
    if (this.mode === "play") drawn(this, list);
    for (let i = list.length; i--;) if (!list[i].img && !list[i].draw) list.splice(i, 1);
    list.sort((a, b) => a.z - b.z);
    g.fillStyle = "#1d1724";
    for (const d of list) {
      if (!d.shade || d.x - ox < -80 || d.x - ox > this.w + 80) continue;
      const y = Math.round((d.shadeY ?? d.y) - oy);
      const w = Math.round(d.shade / 2 + 2);
      const x = Math.round((d.shadeX ?? d.x) - ox);
      g.globalAlpha = 0.34;
      g.fillRect(x - w, y - 2, w * 2, 3);
      g.fillRect(x - w + 2, y - 3, w * 2 - 4, 5);
    }
    g.globalAlpha = 1;
    shadows(g, list, this, ox, oy);
    mirrorPeople(g, this, list);
    for (const d of list) {
      if (d.draw) {
        d.draw(g, ox, oy);
        g.globalAlpha = 1;
        continue;
      }
      const { width: iw, height: ih } = d.img;
      const x = Math.round(Math.round(d.x) - (iw * (d.size || 1)) / 2) - ox;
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
      // Breathing out: everything above the belt settles by one pixel.
      const belt = d.breath ? ih - 24 : 0;
      if (belt > 0) {
        g.drawImage(d.img, 0, belt + 1, iw, 23, x, y + belt + 1, iw, 23);
        g.drawImage(d.img, 0, 0, iw, belt, x, y + 1, iw, belt);
      } else g.drawImage(d.img, x, y);
      if (d.snowed && this.wx.cover > 0.03) {
        const top = caps(d.img);
        g.globalAlpha *= Math.min(1, this.wx.cover * 1.5);
        if (top) g.drawImage(top, x, y);
      }
      g.globalAlpha = 1;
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
      const r = s.fall ? 1 : s.small ? 1 + Math.round(s.age * 0.6) : 2 + Math.round(s.age * 2.4);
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
    // Mist and rain first: the leaves hang between them and the camera.
    if (this.open) {
      lowMist(g, this, scene.horizon || 236);
      drawWeather(g, this, this.wx, scene.horizon || 236);
    }
    foreground(g, this, ox, oy);
    this.guide(g, ox, oy);
    this.marks(g, ox, oy);
    this.point(g, ox, oy);
    if (this.cut && this.mode === "play" && (!this.bench || this.bench.b.world)) this.bars(g);
    if (this.mode === "play") scene.over?.(g, this);
    if (this.mode === "play") drawBench(g, this);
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
    if (this.mode === "play") scene.title?.(g, this);
    this.balloons(ox, oy);
  }
  // Every line over the head it came out of, and never one over another: the
  // lowest keeps its place, and whatever would cover it moves up.
  balloons(ox, oy) {
    if (!this.bubbles.length) return;
    const here = this.bubbles.some((b) => b.p.id) ? this.people() : [];
    const list = this.bubbles.map((b) => {
      // The same person can have become another figure in the meantime.
      if (b.p.id && !here.includes(b.p)) b.p = here.find((p) => p.id === b.p.id) || b.p;
      if (b.at !== this.boxW) Object.assign(b, { at: this.boxW, w: b.el.offsetWidth, h: b.el.offsetHeight });
      const { p } = b;
      const half = b.w / 2 + 6;
      return {
        b,
        x: clamp((p.x - ox) * this.css, half, this.boxW - half),
        y: (p.y - oy - (p.frames ? 22 : p.sit?.bed ? 78 : p.sit ? 49 : 59) - (p.grip?.kind === "brolly" ? 11 : 0)) * this.css,
      };
    });
    const set = [];
    // On a phone the mission box lies across the top, and nobody can read
    // through it.
    const [right, low, left] = this.corner.map((n) => n * this.css);
    const under = (q) => (this.small && low && q.x + q.b.w / 2 > left && q.x - q.b.w / 2 < right ? low : 0);
    for (const q of list.sort((a, b) => b.y - a.y || b.b.life - a.b.life)) {
      const { b } = q;
      const lid = under(q);
      let y = Math.max(q.y, lid + b.h + 6);
      for (let again = true, n = 0; again && n < 6; n++) {
        again = false;
        for (const o of set)
          if (Math.abs(o.x - q.x) < (o.b.w + b.w) / 2 + 4 && y > o.y - o.b.h - 8 && y - b.h < o.y + 6) {
            y = o.y - o.b.h - 9;
            again = true;
          }
      }
      // No room left above: the older one has been read by now.
      if (y - b.h < lid) {
        const old = [q, ...set].sort((a, c) => a.b.life - c.b.life)[0];
        old.b.life = Math.min(old.b.life, 0.2);
        y = lid + b.h + 6;
      }
      const up = q.y - y;
      b.up = b.up === undefined || up > b.up ? up : b.up + (up - b.up) * 0.18;
      if (Math.abs(b.up - up) < 1) b.up = up;
      b.el.classList.toggle("is-up", b.up > 7);
      b.el.style.translate = `calc(${Math.round(q.x)}px - 50%) calc(${Math.round(q.y - b.up)}px - 100%)`;
      set.push({ b, x: q.x, y });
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
    if (p.lying && p.asleep) return { img: bedded(p, this), x: p.x, y: p.y + 7, z: p.y + 4 };
    if (p.lying) return laidOut(p, this);
    // On its rug: the same cat, with nobody to follow.
    if (p.id === "cat") {
      const c = (p.lives ||= { ...kitten(), still: 9, dir: 1, was: 1, at: this.time });
      const dt = Math.min(0.1, Math.max(0, this.time - c.at));
      live(c, dt, 0);
      nature(this, Object.assign(c, { x: p.x, y: p.y }), dt);
      c.at = this.time;
      return { img: kittenFrame(c, this.reduced), x: p.x + (this.reduced ? 0 : Math.round(strayed(c))), y: p.y + PAWS, z: p.y, shade: 12, shadeY: p.y };
    }
    if (p.frames) {
      const f = this.reduced
        ? 0
        : (this.time * 0.35) % 9 > 8
          ? 2
          : Math.floor(this.time * 0.9) % 2;
      return { img: p.frames[f], x: p.x, y: p.y, z: p.y, shade: 16 };
    }
    if (p.act) return this.acting(p);
    if (p.don) return donning(p, p.don, { sheet: p.sheet, colors: COATS[p.don.coat] });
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
        y: p.y + dy - this.jump(p),
        z: p.y + (p.above || 0),
        breath: !dy && this.breath(p),
      };
    // Somebody caught his eye: the yawn can wait.
    if (p.touch?.idle && (p.face !== "down" || this.with === p)) p.touch = null;
    if (p.touch && p.grip) p.touch = null;
    const f = this.gait(p, PACES);
    if (p.touch && f && !p.legs.still && !easy(p.touch.way)) p.touch = null;
    if (p.touch) {
      if (p.touch.at !== undefined) p.touch.t += Math.min(0.1, this.time - p.touch.at);
      p.touch.at = this.time;
      if (p.touch.t > p.touch.long) p.touch = null;
      else return { ...this.gesturing(p, f), who: null };
    }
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
  // Somebody holding a stance: the play or the panel says which.
  acting(p) {
    const { blade } = p.act;
    if (p.act.kind === "back") {
      const { who } = p.act;
      const legs = p.moving || p.step ? (this.gait(p, LOPE), p.legs.rest ? 0 : p.legs.fine || 1) : 0;
      if (who?.carried === true) return piggyback(p, p.act, { dir: p.face === "left" ? -1 : 1, fine: this.reduced ? 0 : legs, time: this.time, still: this.reduced });
      return puppet(p, { kind: "pose", hand: [-4, -20 + p.act.sink * 0.4], lean: p.act.lean, legs: { sink: p.act.sink, front: 5 + p.act.sink * 0.3, back: -4 - p.act.sink * 0.75 }, time: this.time }, { sheet: p.sheet, dir: p.face === "left" ? -1 : 1, still: false });
    }
    // Upright, with something in his hands: his legs are his own.
    if (p.act.kind === "pose" && p.act.walk) {
      const f = this.gait(p, LOPE);
      const { free } = p.sheet;
      const act = { ...p.act, legs: undefined, k: 0.5 };
      const o = { sheet: p.sheet, still: this.reduced, fine: f ? p.legs.fine + 1 : null };
      if (p.face === "left" || p.face === "right") return puppet(p, act, { ...o, still: false, time: this.time, dir: p.face === "left" ? -1 : 1 });
      const back = p.face === "up";
      return facing(p, act, { ...o, back, body: f ? free[p.face].fine[p.legs.fine] : back ? free.up[0] : this.faceOf(p, false, free) });
    }
    return puppet(p, { ...p.act, time: this.time }, {
      sheet: p.sheet,
      dir: p.face === "left" ? -1 : 1,
      metal: blade ? SLAB : null,
      long: blade?.long,
      time: this.time,
      still: false,
    });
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
    if (this.mode === "play" && far(p, this.me) < 150) this.on.sound(sound, undefined, from(this, p));
  }
  // A hand at work, seen from whichever side he happens to be facing.
  gesturing(p, f = 0) {
    const { t, long, way, img, idle, part } = p.touch;
    if (idle) {
      const k = Math.max(0, Math.min(1, t / long));
      const { shut, open, mood } = idling(way, k);
      const body = p.sheet.free.look(mood || (!p.sheet.hero && p.mood) || "calm", Boolean(shut), Boolean(open), false, this.hair(p));
      return facing(p, { kind: "idle", k, way, own: OWN[p.id] }, { sheet: p.sheet, body, bear: this.posture(p) });
    }
    const act = { kind: img && !/give|get/.test(part) ? "take" : "touch", k: Math.max(0, t / long), way, img, part, own: OWN[p.id] };
    // His legs carry on with whatever they were doing.
    const o = { sheet: p.sheet, still: this.reduced, bear: this.posture(p, f), fine: f ? p.legs.fine + 1 : null };
    if (p.face === "left" || p.face === "right")
      return puppet(p, act, { ...o, dir: p.face === "left" ? -1 : 1 });
    const back = p.face === "up";
    const { free } = p.sheet;
    return facing(p, act, { ...o, back, body: f ? free[p.face].fine[p.legs.fine] : back ? free.up[0] : this.faceOf(p, false, free) });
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
  // How this one carries themselves: shoulders against feet, standing and
  // walking. Lean is towards where they look; from the front it's to the right.
  posture(p, f = 0) {
    if (this.reduced || !p.sheet?.arm || p.sheet.small) return [0, 0];
    const b = bearing(p.id || "sebas");
    const s = (p.bear ||= { at: this.time, x: 0, y: 0, to: 0, next: this.time + Math.random() * b.shift[1], on: 1 });
    const dt = Math.min(0.1, Math.max(0, this.time - s.at));
    s.at = this.time;
    if (this.time > s.next) {
      s.to = s.to ? 0 : b.shift[0];
      s.next = this.time + b.shift[1] * (0.7 + Math.random() * 0.7);
    }
    const side = p.face === "left" || p.face === "right";
    const turn = (p.legs?.turn || 0) * Math.PI * 2;
    const goal = f
      ? [side ? b.fwd : Math.sin(turn) * b.roll, b.stand[1] + b.dip * (0.5 - 0.5 * Math.cos(turn * 2))]
      : [(side ? b.stand[0] : b.stand[0] * 0.5) + s.to * (side ? 0.5 : 1), b.stand[1]];
    // Never at once: that would be a twitch and not a habit.
    const k = 1 - Math.exp(-dt * (f ? 14 : 5));
    s.x += (goal[0] - s.x) * k;
    s.y += (goal[1] - s.y) * k;
    s.on += ((p.grip ? 0 : 1) - s.on) * Math.min(1, dt * 9);
    return [Math.round(s.x * s.on), Math.round(s.y * s.on)];
  }
  // The same drawing, carried their way. Kept, because it comes back every step.
  carried(p, img, f) {
    const [lean, squash] = this.posture(p, f);
    if (!lean && !squash) return img;
    let all = BORNE.get(img);
    if (!all) BORNE.set(img, (all = {}));
    const way = p.face === "left" ? -lean : lean;
    return (all[`${way},${squash}`] ||= (() => {
      const c = canvas(img.width + 12, img.height + 4);
      warp(c.getContext("2d"), img, c.width / 2, c.height - 1, { lean: way, squash });
      return c;
    })());
  }
  // Turning right round goes past the front, the way people really do it.
  standing(p, f) {
    return this.carried(p, this.stood(p, f), f);
  }
  stood(p, f) {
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
    const air = this.hair(p, f);
    if (!f && face === "down") return this.faceOf(p, false, this.body(p), air);
    const list = this.body(p)[face];
    return f ? list.fine[s.fine] : list.sway[air];
  }
  // Hair hangs on a spring. It trails while they walk (that is in the walking
  // drawings), swings past when they stop, and never quite rests: a breath of
  // its own indoors, and whatever the wind is doing outside. Says which drawing.
  hair(p, going) {
    if (this.reduced) return 0;
    const s = (p.air ||= { x: 0, v: 0, at: this.time });
    const dt = Math.min(0.1, Math.max(0, this.time - s.at));
    s.at = this.time;
    const flat = p.face === "left" || p.face === "right";
    if (going) return Object.assign(s, { x: flat ? 1.3 : 0.7, v: 0 }), 0;
    const own = this.time + (p.homeX || p.x) * 0.37;
    const gust = this.scene.outdoor ? this.wx.gust || 0 : 0;
    // The wind goes from right to left; ahead of somebody who looks left.
    const blown = gust * (0.95 + 0.45 * Math.sin(own * 2.7)) * (p.face === "left" ? -1 : 1);
    const goal = blown + Math.sin(own * 1.15) * 0.36;
    for (let left = dt; left > 0; left -= 0.02) {
      const h = Math.min(0.02, left);
      s.v += ((goal - s.x) * 70 - s.v * 5.5) * h;
      s.x += s.v * h;
    }
    // Right between two drawings it stays with the one it had.
    const n = nearest(s.x);
    if (s.n === undefined || Math.abs(LAGS[n] - s.x) + 0.12 < Math.abs(LAGS[s.n] - s.x)) s.n = n;
    return s.n;
  }
  sitting(p, how) {
    const sheet = this.body(p);
    if (how === "back") return sheet.sitBack;
    if (how === "left") return sheet.sitLeft;
    if (how === "right") return sheet.sitRight;
    return this.faceOf(p, true, sheet, this.hair(p));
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
  faceOf(p, sit, sheet = this.body(p), air = 0) {
    const b = this.bubbles.find((q) => q.p === p);
    // At rest his face rests too. It only moves when he says something.
    const mood = p.said?.mood || b?.mood || (!p.sheet?.hero && p.mood) || (p.sheet?.hero ? rests(this.hearts, this.time, "sebas") : "calm");
    const busy = p.eat && !p.trek && !this.reduced ? meal(p) : null;
    const blink =
      p.asleep ||
      busy?.shut ||
      (!this.reduced && (this.time + (p.homeX || 0) * 0.37) % 4.1 < 0.13);
    const talk =
      !this.reduced &&
      Boolean(p.said?.talk || b?.life > 0.9) &&
      Math.floor(this.time * 8) % 2 === 1;
    return sheet.look(mood, blink, talk || Boolean(busy?.open), sit, air);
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
          mix(NIGHT, [132, 116, 150], Math.min(1, this.dawn * 2)),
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
    const dim = dimmer(this);
    const night = (1 - (1 - (this.trip?.night ?? 1)) * (1 - late)) * (dim?.base ?? 1);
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
    const lamps = this.open && !this.reduced ? { fog: this.wx.fog, gust: this.wx.gust || 0, cold: this.wx.cold, wet: this.wx.soak } : { fog: this.open ? this.wx.fog : 0, gust: 0, cold: 0, wet: 0 };
    const wide = (x, y, r, k, color, a) => {
      const R = r * k;
      if (a <= 0 || x + R < ox || x - R > ox + this.w || y + R < oy || y - R > oy + this.h) return;
      lg.globalAlpha = Math.min(1, a);
      lg.drawImage(this.glowOf(r, color), Math.round(x - R - ox), Math.round(y - R - oy), Math.round(R * 2), Math.round(R * 2));
    };
    let lights = scene.mood
      ? [...scene.lights, ...scene.mood(scene.state, this.time)]
      : scene.lights;
    if (dim) lights = [...lights.map((l) => ({ ...l, power: l.power * dim.of(l) })), ...(dim.more || [])];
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
      // Mist spreads a lamp out, wind swings it, and a cold one looks smaller.
      const swing = lamps.gust > 0.4 && l.y < (scene.horizon || 236) ? Math.sin(this.time * 2.3 + l.x) * lamps.gust * 5 : 0;
      wide(l.x + swing, l.y, l.r, 1 + lamps.fog * 0.45 - lamps.cold * 0.08, l.color, l.power * wave * (1 - late * 0.85) * (0.92 - lamps.fog * 0.12 + lamps.wet * 0.08));
    }
    for (const { p, k } of this.open ? torches(this) : []) {
      if (p.torchLow) {
        spot(p.x, p.y + 12, 23, "255,238,205", 0.45 * k * (1 - late));
        continue;
      }
      const [vx, vy] = WAY[p.face];
      for (const [d, r, a] of [[24, 30, 0.6], [56, 42, 0.6], [94, 54, 0.45]]) spot(p.x + vx * d, p.y - 16 + vy * d, r, "255,238,205", a * k * (1 - late));
    }
    if (this.mode === "play")
      spot(
        this.me.x,
        this.me.y - 26,
        scene.dark ? 52 : 70,
        "255,220,176",
        (scene.dark ? 0.42 : dim && dim.base < 0.6 ? 0.34 : 0.6) * (1 - late),
      );
    const guide = this.trip?.torch;
    if (guide) {
      const [vx, vy] = WAY[guide.face];
      for (const [d, r, a] of [[24, 34, 0.7], [58, 46, 0.75], [100, 60, 0.6]])
        spot(guide.x + vx * d, guide.y - 16 + vy * d, r, "255,238,205", a * (1 - late));
    }
    if ((scene.torch || beam(this)) && this.mode === "play") {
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
      // In mist every lamp wears a ring. In snow it goes a little pale.
      const R = r * (1 + lamps.fog * 0.8);
      g.globalAlpha = Math.min(0.7, a * (1 + lamps.fog * 0.7)) * (1 - late) * (dim ? dim.of({ x: x === 728 ? x : 0, y, r }) : 1);
      g.drawImage(this.glowOf(r, lamps.cold > 0.5 ? "228,196,150" : "255,180,96"), x - R - ox, y - R - oy, R * 2, R * 2);
    }
    // Wet ground hands every light back, long and broken.
    const shine = this.open ? Math.max(this.wx.soak, this.wx.rain * 0.8) * (1 - this.wx.cover) * (1 - late) : 0;
    if (shine > 0.05)
      for (const l of lights) {
        if ((l.key && !scene.state[l.key]) || l.power < 0.3 || l.x + 30 < ox || l.x - 30 > ox + this.w) continue;
        const top = Math.max(scene.horizon || 236, l.y + 14) + 6;
        const long = Math.min(96, l.r * 0.8);
        g.fillStyle = `rgb(${l.color})`;
        for (let j = 0; j < long; j += 2) {
          const y = top + j;
          if (y > scene.h) break;
          const k = j / long;
          const wave = this.reduced ? 0 : Math.sin(this.time * 1.6 + j * 0.55 + l.x) * (1 + k * 3);
          const half = (3 + l.r * 0.045) * (1 - k * 0.5) * (0.6 + 0.4 * Math.sin(j * 1.7 + l.x));
          g.globalAlpha = (isWater(this, l.x + wave, y) ? 0.62 : 0.17) * shine * Math.min(1, l.power) * (1 - k);
          g.fillRect(Math.round(l.x + wave - half - ox), Math.round(y - oy), Math.round(half * 2), 1);
        }
      }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  }
  marks(g, ox, oy) {
    const { scene } = this;
    // Nothing points at anything in the quiet house either.
    if (this.mode !== "play" || partOf(this) === 6 || this.night || quiet(this)) return;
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
      if (s.scene !== this.sceneId || !this.due(id)) continue;
      const claim = id !== "mail" && id !== "photo";
      // They light up for somebody who has asked for them, or who is standing
      // in front of one. For the rest of the street it's just a street.
      if (!this.done.has(id) && (this.cut || this.me.sit) && this.goal?.stop !== id) continue;
      if (!this.done.has(id) && !this.goal?.stop && !(claim && this.flags.has("pro") && Math.abs(this.me.x - s.mark[0]) < 90)) continue;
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
