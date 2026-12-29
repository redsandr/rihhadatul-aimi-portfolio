// What people have on besides what they were drawn in: a raincoat, a scarf and
// gloves, a bandage, mud up to the knee. It goes onto the drawings themselves,
// so whatever they do next, walking, sitting, riding, waving, they do in it.
import { canvas } from "./brush.js";
import { outside } from "./looks.js";

const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const lum = (r, g, b) => (r * 3 + g * 5 + b * 2) / 10;
// Dark, cloth, light, edge.
export const COATS = {
  // The one from under the saddle: thin blue plastic, bought in a hurry.
  poncho: ["#1d3a52", "#2c5a7a", "#4f86a6", "#9cc4d6"],
  // The other one, for whoever is sitting behind him.
  spare: ["#6a2f48", "#a24e6c", "#cc7c92", "#efb6c0"],
  yellow: ["#8a5a1c", "#c48a2c", "#e6b84c", "#f6de94"],
  olive: ["#2f3a26", "#4c5c38", "#6f8250", "#a3b27c"],
  clear: ["#5b6a78", "#8496a4", "#aebcc6", "#dfe8ec"],
  gown: ["#7d9a96", "#a6c0b8", "#cbdcd4", "#f0f6f0"],
  cloak: ["#33241c", "#553a28", "#7a5638", "#b08a52"],
};
const KNIT = {
  grey: ["#4a4c58", "#74788a", "#a2a6b4"],
  red: ["#6a2028", "#a33a34", "#cf6a52"],
  blue: ["#24405e", "#3d6a8c", "#79a3bc"],
  green: ["#28483a", "#45755a", "#86a97c"],
  mustard: ["#7a5420", "#b98634", "#e2b862"],
  plum: ["#4a2844", "#7c4870", "#b17ca0"],
};
const shades = (list) => list.map(rgb);
const near = (r, g, b, [R, G, B]) => {
  // Skin in light or shadow is the same skin: the same hue, more or less of it.
  const a = Math.max(r, g, b);
  const A = Math.max(R, G, B);
  if (a < 70 || a > A * 1.25 || a < A * 0.5) return false;
  const k = A / a;
  return Math.abs(g * k - G) < 30 && Math.abs(b * k - B) < 36;
};
// Small and always the same: a stain does not crawl while he walks.
const speck = (x, y, n = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

// view: front, side or back. facts: arm (hand colour), chin (row in the resting
// drawing), top (first row of it), leg.
export function dress(from, view, on, facts) {
  const [W, H] = [from.width, from.height];
  const out = canvas(W, H);
  const g = out.getContext("2d", { willReadFrequently: true });
  g.drawImage(from, 0, 0);
  const im = g.getImageData(0, 0, W, H);
  const d = im.data;
  const was = new Uint8ClampedArray(d);
  const at = (x, y) => (y * W + x) * 4;
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && was[at(x, y) + 3] > 127;
  const put = (x, y, c, a = 255) => x >= 0 && y >= 0 && x < W && y < H && d.set([...c, a], at(x, y));
  let top = 0;
  while (top < H && !Array.from({ length: W }, (_, x) => x).some((x) => solid(x, top))) top++;
  if (top >= H) return out;
  const neck = facts.chin + top - facts.top;
  const foot = H - 1;
  const row = (y) => {
    let [a, b] = [W, -1];
    for (let x = 0; x < W; x++) if (solid(x, y)) [a, b] = [Math.min(a, x), Math.max(b, x)];
    return [a, b];
  };
  const hand = rgb(facts.arm.hand);
  const tone = (x, y) => solid(x, y) && near(...was.subarray(at(x, y), at(x, y) + 3), hand);
  // A hand is a small patch of skin. A bigger one is a fan, a basket or a shirt.
  const palm = new Uint8Array(W * H);
  for (let y = neck + 2; y < foot - 6; y++)
    for (let x = 0; x < W; x++) {
      if (palm[y * W + x] || !tone(x, y)) continue;
      const patch = [[x, y]];
      palm[y * W + x] = 1;
      for (let i = 0; i < patch.length; i++)
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const [u, v] = [patch[i][0] + a, patch[i][1] + b];
          if (v > neck + 1 && v < H && tone(u, v) && !palm[v * W + u]) {
            palm[v * W + u] = 1;
            patch.push([u, v]);
          }
        }
      const high = Math.min(...patch.map((q) => q[1]));
      const what = patch.length > 2 && patch.length < 18 && high > neck + 5 ? 2 : 1;
      for (const [u, v] of patch) palm[v * W + u] = what;
    }
  const isHand = (x, y) => palm[y * W + x] > 1;
  const skin = (x, y) => (y > neck + 1 ? isHand(x, y) : tone(x, y));
  // The middle of the shoulders, not of the hair.
  const [sa, sb] = row(Math.min(H - 1, neck + 7));
  const mid = Math.round((sa + sb) / 2);

  const coat = COATS[on.coat];
  if (coat) {
    const [dark, base, light, edge] = shades(coat);
    const short = on.coat === "cloak";
    const hem = Math.min(foot - 8, neck + (short ? 13 : 23));
    let [lo, hi] = [255, 0];
    for (let y = neck + 1; y < hem; y++)
      for (let x = sa; x <= sb; x++) if (solid(x, y) && !skin(x, y)) {
        const l = lum(...was.subarray(at(x, y), at(x, y) + 3));
        [lo, hi] = [Math.min(lo, l), Math.max(hi, l)];
      }
    for (let y = neck + 1; y <= hem; y++) {
      let [a, b] = row(y);
      if (b < 0) continue;
      // With an arm away from the body, the cloth on that side still hangs
      // the way it does on the other.
      const spare = facts.free && view !== "side" && y > neck + 3;
      if (spare) [a, b] = [Math.min(a, W - 1 - b), Math.max(b, W - 1 - a)];
      // Hanging down past the legs it is one cloth, and wider at the bottom.
      const flare = y > neck + 14 ? Math.round((y - neck - 14) / 5) : 0;
      for (let x = a - flare; x <= b + flare; x++) {
        if (!solid(x, y) && !spare && !(y > neck + 13)) continue;
        if (solid(x, y) && skin(x, y) && !(on.coat !== "cloak" && y > neck + 15)) continue;
        const rim = x === a - flare || x === b + flare;
        if (rim) { put(x, y, [18, 16, 24]); continue; }
        const l = solid(x, y) ? (lum(...was.subarray(at(x, y), at(x, y) + 3)) - lo) / (hi - lo || 1) : 0.4;
        // Lit from the upper left like everybody, with two long folds in it.
        const side = (x - a) / Math.max(1, b - a);
        const fold = (x - mid + 40) % 6 === 0 && y > neck + 8;
        const n = side < 0.3 && !fold ? 2 : side > 0.76 || fold || l < 0.12 ? 0 : 1;
        put(x, y, y === hem ? dark : y === hem - 1 ? edge : [dark, base, light][n]);
      }
    }
    if (view === "front" && !short) for (let y = neck + 5; y < hem - 2; y += 5) put(mid, y, edge);
    if (view === "front" && short) [[0, 3], [1, 3], [0, 4], [1, 4]].forEach(([x, y]) => put(mid + x, neck + y, rgb("#e2b862")));
  }
  const stain = (cx, cy, rx, ry, colors, thick, test) => {
    for (let y = Math.round(cy - ry); y <= cy + ry; y++)
      for (let x = Math.round(cx - rx); x <= cx + rx; x++)
        if (solid(x, y) && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1.05 - speck(x - mid, y - neck, 3) * thick && (!test || test(x, y))) put(x, y, colors[speck(x - mid, y - neck, 5) > 0.45 ? 0 : 1]);
  };
  // Lines round somebody are never touched, or they lose their shape.
  const cloth = (x, y) => lum(...was.subarray(at(x, y), at(x, y) + 3)) > 44;
  if (on.hurt) {
    const red = shades(["#8c2430", "#6a1a28"]);
    if (view !== "back") stain(mid + (view === "side" ? 1 : 4), neck + 12, 3.4, 4.2, red, 0.5, cloth);
    stain(mid - (view === "side" ? 2 : 7), neck + 7, 2.2, 3, red, 0.5, cloth);
    stain(mid + (view === "side" ? 2 : 3), neck + 25, 2.4, 3, red, 0.6, cloth);
  }
  if (on.plaster) {
    // Round the upper arm, and once round the middle.
    const [white, shade] = shades(["#efe8da", "#bcb2a4"]);
    const wrap = (y0, n, a, b) => {
      for (let y = y0; y < y0 + n; y++) for (let x = a; x <= b; x++) if (solid(x, y) && cloth(x, y)) put(x, y, (x + y) % 4 === 0 || y === y0 + n - 1 ? shade : white);
    };
    if (view === "side") wrap(neck + 7, 4, mid - 3, mid + 2);
    else wrap(neck + 7, 4, view === "front" ? sa : sb - 4, view === "front" ? sa + 4 : sb);
  }
  if (on.mud) for (let y = foot - 9; y <= foot; y++) for (let x = 0; x < W; x++) if (solid(x, y) && lum(...was.subarray(at(x, y), at(x, y) + 3)) > 24 && speck(x >> 1, y >> 1) < ((y - foot + 10) / 10) ** 1.6 * 0.4) put(x, y, rgb(speck(x >> 1, y >> 1, 2) > 0.5 ? "#6d5136" : "#584230"));
  if (on.flour) for (let y = neck + 3; y <= foot - 6; y++) for (let x = 0; x < W; x++) if (solid(x, y) && cloth(x, y) && speck(x, y, 7) < 0.035) put(x, y, rgb("#e2d8c4"));

  const knit = KNIT[on.gloves];
  if (knit) {
    const [dark, base, light] = shades(knit);
    for (let y = neck + 8; y < foot - 6; y++)
      for (let x = 0; x < W; x++)
        if (isHand(x, y)) {
          // Fingerless: the lowest row stays his own.
          if (on.bare && !isHand(x, y + 1)) continue;
          const l = lum(...was.subarray(at(x, y), at(x, y) + 3)) / lum(...hand);
          put(x, y, l < 0.8 ? dark : (x + y) % 2 ? base : light);
        }
  }
  const scarf = KNIT[on.scarf];
  if (scarf) {
    const [dark, base, light] = shades(scarf);
    const [a, b] = view === "side" ? [mid - 6, mid + 6] : [mid - 7, mid + 7];
    for (let y = neck - 1; y <= neck + 3; y++)
      for (let x = a; x <= b; x++) {
        const end = y === neck - 1 || y === neck + 3 ? 2 : 0;
        if (x < a + end || x > b - end) continue;
        // Under long hair it stays under the hair.
        if (view === "back" && y < neck + 1 && solid(x, y) && !skin(x, y) && lum(...was.subarray(at(x, y), at(x, y) + 3)) < 90) continue;
        const rim = y === neck + 3 || x === a + end || x === b - end;
        put(x, y, rim ? dark : (x + (y - neck) * 2 + 40) % 4 < 2 ? base : light);
      }
    const tail = view === "back" ? mid - 4 : mid + 3;
    for (let y = neck + 3; y < neck + 12; y++) for (let x = tail; x < tail + 4; x++) put(x, y, x === tail + 3 || y === neck + 11 ? dark : (y - neck) % 4 < 2 ? base : light);
  }
  if (on.snow)
    for (let x = 0; x < W; x++) {
      let y = top;
      while (y < H && !solid(x, y)) y++;
      if (y > neck + 9 || (y > top + 7 && y < neck)) continue;
      const deep = speck(x, 3) > 0.35 ? 2 : 1;
      for (let i = 0; i < deep; i++) if (speck(x, i, 9) > 0.12) put(x, y + i, rgb(i ? "#c3d2e8" : "#eef5ff"));
    }
  if (on.wet)
    for (let y = top; y <= foot; y++)
      for (let x = 0; x < W; x++)
        if (solid(x, y) && !skin(x, y)) {
          const i = at(x, y);
          const k = y < neck ? 0.82 : 0.86;
          for (let q = 0; q < 3; q++) d[i + q] = d[i + q] * k + (q === 2 ? 6 : 0);
          if (y > neck && solid(x, y - 1) && speck(x, y, 4) > 0.985) put(x, y, rgb("#7f93ac"));
        }
  g.putImageData(im, 0, 0);
  return out;
}
// Arms that are drawn on the spot have sleeves of the same cloth.
export function sleeves(arm, on) {
  const a = { ...arm };
  const coat = COATS[on.coat];
  if (coat && on.coat !== "cloak") Object.assign(a, { upper: coat[1], shade: coat[0], cuff: coat[3], ...(arm.rolled ? { fore: coat[1], under: coat[0], rolled: false } : { fore: coat[1], under: coat[0] }) });
  // A cape has no sleeves at all, and these others are far too wide for him.
  if (coat) a.wing = { colors: coat, ...(on.coat === "cloak" ? { reach: 0.6, hang: 9 } : on.coat === "gown" ? { reach: 0.62, hang: 4 } : { reach: 0.7, hang: 9 }) };
  if (KNIT[on.gloves]) a.hand = KNIT[on.gloves][1];
  return a;
}
const VIEW = (name) => (/up|back/.test(name) ? "back" : /right|side|ride|drop/.test(name) ? "side" : "front");
// The first row with anything in it, on the drawing he rests in.
function rest(page) {
  const c = page("down");
  const { data } = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
  for (let i = 3; i < data.length; i += 4) if (data[i] > 127) return Math.floor(i / 4 / c.width);
  return 0;
}
// Everything figure.js needs, dressed.
export function dressed(all, on) {
  const raw = new Map();
  const facts = { arm: all.arm, chin: all.chin, top: rest(all.page) };
  const back = new WeakMap();
  const lone = new WeakSet();
  const page = (name) => {
    if (raw.has(name)) return raw.get(name);
    const plain = all.page(name);
    const c = dress(plain, VIEW(name), on, { ...facts, free: name.startsWith("free ") });
    if (name.startsWith("free ")) lone.add(c);
    back.set(c, plain);
    if (!all.ready || all.ready()) raw.set(name, c);
    return c;
  };
  return {
    ...all,
    page,
    face: (under, ...how) => {
      const plain = back.get(under) || under;
      const c = all.face(plain, ...how);
      return !c || c === plain ? under : dress(c, "front", on, { ...facts, free: lone.has(under) });
    },
    arm: sleeves(all.arm, on),
  };
}

// The same on the big face beside the words: 100 by 100, chin at about 74.
export function drape(c, on, [tx, ty] = [0, 0]) {
  const [coat, knit] = [COATS[on.coat], KNIT[on.scarf]];
  if (!coat && !knit) return c;
  const N = 100;
  const g = c.getContext("2d");
  const im = g.getImageData(0, 0, N, N);
  const d = im.data;
  const set = (x, y, col) => {
    [x, y] = [Math.round(x), Math.round(y)];
    if (x >= 0 && y >= 0 && x < N && y < N) d.set([...col, 255], (y * N + x) * 4);
  };
  const ink = [17, 14, 22];
  if (coat) {
    const [dark, base, light, edge] = shades(coat);
    const [cx, dy] = [51 + tx * 0.5, ty * 0.5];
    const gown = on.coat === "gown";
    const cape = on.coat === "cloak";
    // Everything below the neck, shoulders and all. Only the throat is left.
    const open = (x) => {
      const d = Math.abs(x - cx);
      if (d > 17) return 74 + (d - 17) * 0.12 + dy;
      return (gown ? 75 + (17 - d) * 0.95 : 74 + 13 * Math.sqrt(Math.max(0, 1 - (d / 18) ** 2))) + dy;
    };
    for (let x = 0; x < N; x++)
      for (let y = Math.max(0, Math.round(open(x))); y < N; y++) {
        const i = (y * N + x) * 4;
        if (d[i + 3] < 128) continue;
        const l = lum(d[i], d[i + 1], d[i + 2]);
        const rim = !d[i - 4 * N + 3] || (x && d[i - 1] < 128) || (x < N - 1 && d[i + 7] < 128) || (Math.abs(x - cx) > 17 && l < 14 && y < 90);
        // Long folds that fall away from the shoulders.
        const u = (x - cx) / 50;
        const at = x - u * (y - 74) * 0.9;
        const step = cape ? 9 : 12;
        const m = ((Math.round(at) % step) + step) % step;
        const fold = y > 80 && (m === 0 || (cape && m === 1));
        const shine = !gown && !cape && x < 40 && m === 3 && y > 82 && y < 95;
        set(x, y, rim ? ink : shine ? edge : fold ? dark : u < -0.34 ? light : u > 0.42 ? dark : base);
      }
    if (gown) {
      // One side over the other, and a tape that has come undone.
      for (let k = 0; k <= 17; k++)
        for (const s of [-1, 1]) for (let q = 0; q < 4; q++) if (d[(Math.min(N - 1, Math.round(75 + dy + k * 0.95 + q)) * N + Math.round(cx + s * (17 - k))) * 4 + 3] > 127) set(cx + s * (17 - k), 75 + dy + k * 0.95 + q, q === 0 || q === 3 ? ink : q === 1 ? edge : light);
      for (let y = 92; y < N; y++) set(cx + (y - 92) * 0.5, y, dark);
      for (let y = 84; y < N; y += 6) for (let x = 6 + (y % 12); x < 96; x += 12) if (Math.abs(x - cx) > 12 && d[(y * N + x) * 4 + 3] > 127) set(x, y, dark);
    } else {
      // Round the neck: a rolled edge, thick wool or thin plastic.
      const thick = cape ? 8 : 5;
      for (let x = Math.round(cx - 19); x <= cx + 19; x++) {
        const u = (x - cx) / 19;
        const y0 = 73 + dy + 13 * Math.sqrt(Math.max(0, 1 - u * u));
        if (Math.abs(u) > 0.94) continue;
        for (let q = 0; q <= thick; q++) {
          if (d[(Math.min(N - 1, Math.round(y0 + q)) * N + x) * 4 + 3] < 128) continue;
          const v = q / thick;
          set(x, y0 + q, q === 0 || q === thick ? ink : v < 0.4 ? (u < 0.3 ? edge : light) : v > 0.7 || u > 0.55 ? dark : u < -0.2 ? light : base);
        }
      }
      if (cape)
        for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
          const r = i * i + j * j;
          if (r <= 12) set(cx + i, 94 + dy + j, r > 7 ? ink : i + j < -1 ? rgb("#fff0c4") : i + j > 2 ? rgb("#a8792e") : rgb("#e2b862"));
        }
      else for (let y = Math.round(92 + dy); y < N; y++) {
        set(cx, y, dark);
        if (y % 5 === 0) set(cx + 2, y, edge), set(cx + 3, y, ink);
      }
    }
  }
  if (knit) {
    const [dark, base, light] = shades(knit);
    // Twice round: the upper turn lies on the lower one.
    const turn = (cx, cy, rx, thick, sag) => {
      for (let x = Math.round(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx;
        const y0 = cy + sag * (1 - u * u);
        const h = thick * Math.sqrt(Math.max(0, 1 - u ** 6));
        for (let y = Math.round(y0 - h / 2); y <= y0 + h / 2; y++) {
          const v = (y - y0) / (h / 2 || 1);
          const rim = Math.abs(v) > 0.86 || Math.abs(u) > 0.96;
          // Stitches run round the neck in little steps.
          const rib = (x + Math.round(v * 3) + 60) % 5;
          set(x, y, rim ? ink : v > 0.45 || u > 0.72 || rib === 0 ? dark : v < -0.25 && u < 0.4 && rib > 1 ? light : base);
        }
      }
    };
    const [x, y] = [50 + tx * 0.5, 81 + ty * 0.5];
    for (let j = 88; j < N; j++)
      for (let i = 0; i < 13; i++) {
        const q = 58 + tx * 0.5 + i + Math.round((j - 88) * 0.15);
        set(q, j, i === 0 || i === 12 ? ink : i > 8 || (j + (i >> 1)) % 5 === 0 ? dark : i < 5 ? light : base);
      }
    turn(x, y + 7, 25, 12, 3);
    turn(x + 1, y, 21, 11, 3);
  }
  g.putImageData(im, 0, 0);
  return c;
}

// ------------------------------------------------------------ who, and when
// What the story has done to somebody, for whoever draws them somewhere else.
export function marks(flags, id) {
  if (id !== "ciri" || !flags.has("r4") || flags.has("r6")) return null;
  return flags.has("r5") || flags.has("r5-tended") ? { plaster: 1 } : { hurt: 1 };
}
// What he wears because of where he is. A film set there says the same.
export const DRESS = { mill: { coat: "cloak" }, ward: { coat: "gown" } };
const HARDY = new Set(["ciri", "guts", "rider"]);
// Who has no umbrella and somewhere to be.
const RAIN = { courier: "yellow", fisher: "olive", keeper: "olive" };
// Some of them knitted it, some of them were given it.
const WOOL = { nenek: "plum", driver: "green", courier: "red", barista: "mustard", nurse: "blue", student: "red", cook: "red", fisher: "blue", guard: "grey", photographer: "plum", archivist: "green", keeper: "mustard", stars: "mustard", theresa: "red", fran: "red", sebastian: "grey", cahara: "mustard", andrew: "grey", ashley: "plum", tenma: "blue", dad: "green" };
const any = Object.keys(KNIT);
export function outfit(t, p, id) {
  const on = {};
  const seen = t.smears?.[id] || {};
  const now = (what) => seen[what] > t.time;
  const out = t.open && t.scene.outdoor;
  const dry = !out || t.roofed(p);
  if (id === "sebas") {
    // On the bike there is one under the seat. On foot there is only an umbrella, or nothing.
    if (out && t.jas) on.coat = "poncho";
    // The cloak at the mill hangs on a peg until somebody gives it to him.
    if (!t.scene.state?.own) Object.assign(on, DRESS[t.sceneId]);
    // On a night when the story has him go out and come back in it.
    if (t.scene.state?.coat) on.coat = t.scene.state.coat;
    if (t.scene.state?.wet) on.wet = 1;
    if (out && t.wx.cold > 0.5 && t.kit?.warm) Object.assign(on, { gloves: "grey", bare: 1 });
  } else {
    if (out && t.wx.rain >= 0.25 && RAIN[id]) on.coat = RAIN[id];
    if (out && t.jas?.pal === id) on.coat = "spare";
    if (out && t.wx.cold > 0.5 && !HARDY.has(id) && !p.sheet?.small) on.scarf = on.gloves = WOOL[id] || any[(id.length * 7 + id.charCodeAt(id.length - 1)) % any.length];
    Object.assign(on, marks(t.flags, id));
  }
  if (now("hurt") && id !== "sebas") on.hurt = 1;
  if (now("mud")) on.mud = 1;
  if (now("flour")) on.flour = 1;
  if (now("snow") && !dry) on.snow = 1;
  if (now("wet") && !on.coat) on.wet = 1;
  return on;
}
// The same person, with this over whatever else they have on.
export function coatOf(p, coat) {
  const plain = p.plain || p.sheet;
  const want = { ...p.worn?.on, coat, wet: 0 };
  return plain.wear ? plain.wear(Object.entries(want).filter(([, v]) => v).sort().join(), want) : plain;
}
const CLOTHES = ["coat", "scarf", "gloves"];
const same = (a, b, list) => list.every((k) => a[k] === b[k]);
// Nobody changes clothes in front of you without moving: on screen they reach
// for it first. Coming into a place, or out of sight, it is simply on.
export function wear(t, p, id) {
  const plain = (p.plain ||= p.sheet);
  if (!plain?.wear || p.don) return;
  const s = (p.worn ||= { on: {}, hop: -1, key: "" });
  if (t.time < (s.next || 0) && s.hop === t.hop) return;
  s.next = t.time + 0.4;
  outside(t, id === "sebas" ? Object.assign(Object.create(p), { id }) : p);
  const want = outfit(t, p, id);
  const fresh = s.hop !== t.hop || t.reduced || Math.abs(p.x - t.origin[0] - t.w / 2) > t.w / 2 + 30;
  s.hop = t.hop;
  if (!fresh && !same(want, s.on, CLOTHES)) {
    if (!s.due) {
      s.due = t.time + 0.45;
      if (!p.touch && !p.moving && !p.sit && !p.grip && !p.act && plain.arm && !plain.small) p.touch = { t: 0, long: 1.1, way: "chest" };
      t.hear(p, "cloth");
    }
    if (t.time < s.due) {
      for (const k of CLOTHES) want[k] = s.on[k];
      s.next = 0;
    }
  }
  if (!s.due || t.time >= s.due || fresh) s.due = 0;
  const key = Object.entries(want).filter(([, v]) => v).sort().join();
  s.on = want;
  if (key === s.key) return;
  s.key = key;
  p.sheet = key ? plain.wear(key, want) : plain;
  p.flat = null;
  // The small picture in the corner is a picture of him, now.
  if (id === "sebas") t.on.outfit?.();
}
