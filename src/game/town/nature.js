// What Lyusha is like: easily frightened and terribly curious. Brave for five
// seconds, then behind his legs, and nothing ever happened (KARAKTER.md).
// kitten.js knows how each of these looks; this says when.
import { deed } from "./kitten.js";
import { low } from "./nights.js";
import { bond } from "../lyusha.js";

const any = (l) => l[Math.floor(Math.random() * l.length)];
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function startle(t) {
  const c = t.stray;
  if (t.reduced || t.bike.on || t.catHome || !t.flags.has("s-cat") || c.hide > 0) return;
  c.scared = t.time;
  // Behind his legs, for less and less long. One day it's in front of them.
  const n = bond(t.vars);
  c.hide = [5.5, 4.4, 3, 0][n];
  // Whatever it was doing, it isn't any more.
  Object.assign(c, { go: false, v: 0, moving: false });
  if (n === 3) c.dir = c.x < t.me.x ? -1 : 1;
  deed(c, "arch");
}
// A hand on its back. What it thinks of that depends on the evening.
export function stroked(t, c) {
  if (t.reduced || c.v) return;
  deed(c, any(low(t) ? ["slow", "rub", "rub"] : ["rub", "slow", "knead", "butt", "raise", "roll"]));
}
export function nature(t, c, dt, him = t.me) {
  if (t.reduced || c.v || c.deed) return;
  if (c.hide > 0) {
    // Small, flat, and watching. Then it washes, as if it had only been passing.
    if ((c.hide -= dt) <= 0) Object.assign(c, { mind: 6, still: 7 });
    return;
  }
  if ((c.mind = (c.mind ?? 3) - dt) > 0 || c.still < 1.6 || c.curl > 0) return;
  c.mind = 3.5 + Math.random() * 6;
  const wet = t.scene.outdoor && (t.wetness || t.wx.cover > 0.5);
  if (wet && !t.roofed(c)) return deed(c, any(["flick", "flick", "slap"]));
  // Somebody new: a nose first, and straight back again.
  const who = t.people().find((p) => !p.frames && p !== him && far(p, c) < 46 && !(c.known ||= new Set()).has(p.id));
  if (who) {
    c.known.add(who.id);
    c.dir = who.x < c.x ? -1 : 1;
    return deed(c, "sniff");
  }
  if (low(t)) {
    c.dir = him.x < c.x ? -1 : 1;
    return deed(c, any(["slow", "slow", "rub"]));
  }
  const list = ["stretch", "scratch", "slow", "slap", "yawn", "shake", "flop"];
  if (far(c, him) < 40) list.push("rub", "slow", "beg", "butt");
  if (t.scene.outdoor) list.push("pounce", "pounce", "chase");
  else list.push("knead", "knead", "roll", "claw", "chase");
  const id = any(list.filter((w) => w !== c.did));
  if (/rub|slow|beg|butt/.test(id)) c.dir = him.x < c.x ? -1 : 1;
  deed(c, (c.did = id));
}
