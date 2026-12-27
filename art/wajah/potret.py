"""The nine guests near, built the way Sebas is built (art/sebas/build.py): the
jaw first, measured against the real character, then hair with weight, eyes that
hang from the lid, a neck without a box, cloth that folds. Looked at, never traced."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent / "sebas"), str(HERE.parent / "letter")]
import moods as MO
from moods import LID, MOUTH, HOLD, R, WE
from build import moved
import build as BD
from cahaya import light
from face import *
import face as _F
XY = np.indices((100, 100)); YY, XX = XY
HEAD, FREE = [1, 1, 0, 0], _F.mask
def at(x, y): return 54 + (x - 54) * HEAD[0] + HEAD[2], 80 + (y - 80) * HEAD[1] + HEAD[3]
def mask(pts): return FREE(pts if HEAD == [1, 1, 0, 0] else [at(*p[:2]) for p in pts])
_F.mask = mask
FEEL = list(HOLD); P = {}; BARE = []; SKIN = []; DARKROOM = []
def person(id, **k): P[id] = k
def mix(a, b, k): x, y = rgb(a), rgb(b); return "#%02x%02x%02x" % tuple(round(p + (q - p) * k) for p, q in zip(x[:3], y[:3]))
def arc(p, w): return mask(lock(p, w))
def even(p, w):
    p = [at(*q) for q in p]; w = w * HEAD[0]; m = np.zeros((100, 100), bool)
    for i in range(81):
        t = i / 80; u = 1 - t; x, y = (u ** 3 * p[0][q] + 3 * u * u * t * p[1][q] + 3 * u * t * t * p[2][q] + t ** 3 * p[3][q] for q in (0, 1)); m |= (XX + .5 - x) ** 2 + (YY + .5 - y) ** 2 <= (w / 2) ** 2
    return m
def oval(x, y, a, b): x, y = at(x, y); a, b = a * HEAD[0], b * HEAD[1]; return ((XX + .5 - x) / a) ** 2 + ((YY + .5 - y) / b) ** 2 <= 1
# ------------------------------------------------------------------------ jaws
# Read clockwise from the crown: far brow, the dip of the eye socket, cheekbone,
# far jaw, chin, then back along the near jaw to its corner under the ear. The
# chin sits on the middle line of the face, which runs between the eyes (x 62).
TOP = [(38, 30), (48, 16), (58, 12), (68, 16), (74, 30), (75.8, 42), (75.2, 47.5)]
NEAR = [(36.5, 57), (36, 46)]
JAW = {
 "ciri": TOP + [(76, 53.5), (75, 60), (71.5, 67), (67, 73), (64, 75.5), (60, 75.5), (56, 74.2), (48, 71), (41, 66), (37.6, 61)] + NEAR,
 "theresa": TOP + [(77, 54), (76, 62), (72.5, 69), (67.5, 74.3), (63.5, 76.3), (59, 76.3), (53, 75), (45.5, 72.2), (40, 67.3), (37.4, 62)] + NEAR,
 "sebastian": TOP + [(76, 54), (75.8, 62), (74.5, 70), (71.5, 76.5), (67.5, 80), (58.5, 80.3), (53.5, 79), (45, 76), (39.6, 71.5), (37.8, 65)] + NEAR,
 "andrew": TOP + [(76, 53), (74, 60.5), (66, 74), (63.5, 76, 1), (60, 76, 1), (55, 74.2), (47, 71), (40.6, 66.5), (37.6, 61)] + NEAR,
 "ashley": TOP + [(78, 54), (76.5, 61.5), (67, 70.8), (63.5, 72.8, 1), (60, 72.8, 1), (54, 71.3), (46.5, 68.8), (40.8, 65), (37.4, 60)] + NEAR,
 "fran": TOP[:-2] + [(77.5, 42), (77.5, 47), (79.5, 54), (77.5, 61.5), (72.5, 67), (65.5, 70.3), (58, 70.5), (49, 68.3), (41, 64), (37, 59)] + NEAR,
 "cahara": TOP + [(75, 52.5), (73, 59.5), (71, 66.5), (68, 73.5), (64.8, 77), (60, 77.2), (55.5, 76), (47, 72.8), (40.4, 68), (37.6, 62)] + NEAR,
 "guts": TOP + [(77.5, 53), (76, 61), (74.2, 69), (71.5, 76), (67.5, 80), (59.5, 80.3), (54.5, 79), (46, 75.8), (39.8, 71.5), (37.8, 65)] + NEAR,
 "tenma": TOP + [(75, 53), (73.8, 61), (71.3, 69), (67.3, 75.7), (64, 78.3), (60, 78.5), (55.5, 77.2), (47, 73.4), (40.6, 68), (37.6, 62)] + NEAR,
}
DROP = {"ciri": -1, "theresa": -1, "sebastian": 1, "andrew": -1, "ashley": -2, "fran": -3, "cahara": 0, "guts": 1, "tenma": 1}
# ----------------------------------------------------------------------- noses
N0 = [".n..", "..n.", "...n", "...n", "..n.", "nnn."]
NOSE = {"his": (64, 57, N0), "small": (65, 58, [".n..", "..n.", "..n.", "nn.."]), "button": (65, 57, ["..n", "..n", "nn."]), "long": (64, 55, [".n...", ".n...", "..n..", "..n..", "...n.", "...n.", "...n.", "nnn.."]), "sharp": (64, 56, [".n..", ".n..", "..n.", "...n", "...n", "nnn."]),
 "broken": (63, 54, ["..n..", "..nn.", "..n..", "..n..", "...n.", "...nn", "...nn", ".nnn."])}
# ------------------------------------------------------- lids at rest, their own
OPEN = LID["open"]
LIDS = {
"sharp": (R("""
kk............
.kkkkkkkkkkk..
..kkkkkkkkkkkk
...wwiiiiiwwk.
...wwiiiiiww..
...wwiIIIiw...
....wiIIIi....
.....dddd....."""), R("""
.........k
..kkkkkkkkk
.kkkkkkkkk
..wiiiiwk.
..wiiiiw..
..wiIIiw..
...iIIi...
...ddd....""")),
"kind": (R("""
...kkkkkkkk...
.kkkkkkkkkkkk.
kk.wwiiiiiwwk.
...wwiiiiiww..
...wwiIIIiww..
....wiIIIiw...
.....iIIIi....
.....dddd....."""), R("""
...kkkkk..
.kkkkkkkkk
..wiiiiwkk
..wiiiiww.
..wiIIiww.
..wiIIiw..
...iIIi...
...ddd....""")),
"stern": (R("""
..............
kkkkkkkkkkk...
.kkkkkkkkkkkkk
...wwiiiikkkkk
...wwiIIiw..k.
....wiIIi.....
.....kkkk.....
...ddddddd...."""), R("""
..........
...kkkkkkk
kkkkkkkkkk
kkiiiiwwk.
..iIIiww..
...IIiw...
...kkkk...
..ddddd...""")),
"bored": (R("""
..............
kkkkkkkkkkkkk.
.kkkkkkkkkkkkk
..kkkkkkkkkkkk
...wwiiiiiwwk.
...wwiIIIiww..
....kkkkkkk...
.....ddddd...."""), R("""
..........
..kkkkkkkkk
.kkkkkkkkkk
.kkkkkkkkk
..wiiiiww.
..wiIIiww.
...kkkkk..
...dddd...""")),
"doll": (R("""
k..k..........
.kkkkkkkkkkk..
kkkkkkkkkkkkkk
.kkkkkkkkkkkkk
...wwiiiiiwwk.
...wwiIIIiww..
...kwwiIIiwk..
....kkkkkkk..."""), R("""
.......k..k
..kkkkkkkk.
.kkkkkkkkkk
.kkkkkkkkk.
..wiiiiwwk
..wiIIiww.
..kwIIiwk.
...kkkkk..""")),
"huge": (R("""
....kkkkkkkk....
..kkkkkkkkkkkk..
.kkkwwwwwwwwkkk.
kkwwwiiiiiwwwwkk
.wwwiiiiiiiwwww.
.wwwiiIIIiiwwww.
.wwwiIIIIIiwwww.
.wwwiIIIIIiwwww.
.wwwiiIIIiiwwww.
..wwwiiiiiwwww..
...wwwwwwwwww...
....dddddddd...."""), R("""
...kkkkkkk..
.kkkkkkkkkk.
kkkwwwwwwkkk
kwwiiiiiwwwk
.wwiiiiiiww.
.wiiIIIiiww.
.wiIIIIIiww.
.wiIIIIIiww.
.wiiIIIiiww.
..wiiiiiww..
...wwwwww...
....dddd....""")),
"flint": (R("""
kkk.........
.kkkkkkkkk..
..kkkkkkkkkk
...wiiiwkkkk
...wiIIiw...
....kkkkk...
..ddddddd..."""), R("""
......kkk
.kkkkkkkk
kkkkkkkk.
kwiiiww..
.wiIIw...
..kkkk...
..dddd...""")),
"heavy": (R("""
................
kkkkkkkkkkkkkk..
.kkkkkkkkkkkkkkk
..kkkkkkkkkkkkk.
...wwiiiiiiiwwk.
...wwiiIIIiiww..
...kwwiIIIiwwk..
....kkkkkkkkk...
......ddddd....."""), R("""
............
.kkkkkkkkkkk
kkkkkkkkkkkk
.kkkkkkkkkk.
.wwiiiiiwwk.
.wwiIIIiww..
.kwiIIIiwk..
..kkkkkkk...
....ddd.....""")),
"lashes": (R("""
.k..k...........
kkk.kkk.........
.kkkkkkkkkkkkk..
kkkkkkkkkkkkkkkk
.kkkkkkkkkkkkkk.
...wwiiiiiiiwwk.
...wwiiIIIiiww..
...kwwiIIIiwwk..
kk..kkkkkkkkkk..
.kkkkkkkkkkk...."""), R("""
........k..k
......kkkkk.
.kkkkkkkkkk.
kkkkkkkkkkkk
.kkkkkkkkkk.
.wwiiiiiwwk.
.wwiIIIiww..
.kwiIIIiwk..
..kkkkkkk.kk
...kkkkkkkk.""")),
"almond": (R("""
k..............
kkk.kkkkkkkk...
.kkkkkkkkkkkkk.
..kkwwiiiiwkkkk
...wwwiiiiiww.k
...wwwiIIIiww..
....wwiIIIiw...
.....wwiiiw....
......ddddd...."""), R("""
.........k
..kkkkkkkk
.kkkkkkkkk
kkwiiiiwk.
k.wiiiiiw.
..wiIIIiw.
..wiIIIw..
...wiiiw..
....ddd...""")),
"gentle": (R("""
....kkkkkkk....
..kkkkkkkkkkk..
.kkkwwiiiiwkkk.
kk.wwwiiiiiwwkk
...wwwiIIIiwww.
...wwwiIIIiww..
....wwwiiiww...
.....ddddddd..."""), R("""
..kkkkkk..
.kkkkkkkkk
kkwiiiiwkk
k.wiiiiiwk
..wiIIIiw.
..wiIIIiw.
...wiiiw..
...dddd...""")),
"narrow": (R("""
..............
.kkkkkkkkkkk..
kkkkkkkkkkkkkk
k..wwiiiiiwkk.
...wwiIIIiww..
....wiIIIiw...
.....kkkkk....
......ddd....."""), R("""
..........
..kkkkkkkk
.kkkkkkkkkk
..wiiiiwkk
..wiIIiww.
...iIIiw..
...kkkk...
....dd....""")),
"weary": (R("""
..............
..kkkkkkkkkk..
.kkkkkkkkkkkkk
kk.kkkkkkkkkk.
...wwiiiiiw...
...wwiIIIiw...
....wiIIIi....
...d.dddd.d...
....ddddddd..."""), R("""
..........
..kkkkkkkk
.kkkkkkkkkk
..kkkkkkk.
..wiiiiww.
..wiIIiw..
...iIIi...
..d.ddd.d.
...ddddd..""")),
}
# two brows each: inner to outer; and how heavy
BROW = {
 "arch": ([(59, 43), (55, 41.5), (50, 40.3), (44, 43.5)], [(67, 43), (70, 41.5), (74, 40.3), (78, 43)]), "soft": ([(59, 43.5), (54, 41), (50, 40.5), (45, 43)], [(67, 43.5), (70, 41), (74, 40.5), (77, 42.5)]),
 "low": ([(61, 46), (56, 43.5), (50, 42), (44, 43.5)], [(66, 46), (70, 43), (74, 42), (78, 43.5)]), "scowl": ([(62, 47.5), (56, 44.5), (50, 41.5), (43, 42)], [(65, 47.5), (69, 44), (74, 41.5), (79, 42)]),
 "sad": ([(60, 41.5), (55, 41), (50, 42), (45, 44.5)], [(66, 41.5), (70, 41), (74, 42), (78, 44)]), "level": ([(60, 44), (55, 42.5), (50, 42), (44, 43.5)], [(66.5, 44), (70, 42.3), (74, 42), (78, 43.5)]),
}
def rowsat(o, x, y, rows, col):
    w = max(map(len, rows)); a, b = at(x + w / 2, y + len(rows) / 2); o.rows(round(a - w / 2), round(b - len(rows) / 2), rows, col)
def cut(rows, name):
    """Very big eyes make their own feelings: the lids travel, the eye stays."""
    n = len(rows[0]); no = "." * n; top, eye = rows[:3], rows[3:]
    if name in ("open", "wide"): return rows
    if name == "tears": return [no] + rows[:-2] + ["".join("W" if c in "wv" else c for c in rows[-2])]
    if name == "low": return [no] * 2 + rows[:3] + rows[5:]
    if name in ("soft", "weary", "cold"): return [no] + top + eye[1:-4] + ["".join("k" if c != "." else "." for c in eye[-3]), "".join("d" if c == "d" else "." for c in rows[-1])]
    if name in ("down", "aside", "half", "drowsy"): return [no] * 3 + top + eye[3 if name in ("down", "aside") else 4:]
    if name == "glare": return [no] * 2 + top + eye[2:]
def features(o, id, k, mood, lid=0, talk=0):
    e, bl, br, rest, mid, wide, red = WE.pose(id, mood); fx, fy, slim, mx = WE.build(id); sk, sd, sdd, sl = k["skin"]; dy = DROP[id]
    if red or k.get("blush"):
        for x, y, n in ((44, 60, 7), (70, 60, 5)):
            for j in range(min(1, red) + 1 if red else 1): rowsat(o, x + (j & 1), y + j, ["b" * (n - 2 * (j & 1))], {"b": mix(sk, "#cc5a4c", .5 if red else .28)})
    white = mix(k.get("white", "#f4e6da"), sk, .3); col = {"k": K, "w": white, "i": k["iris"][0], "I": k["iris"][1], "g": white, "d": sd, "v": "#bfdff0", "W": "#ffffff"}
    name = e if not lid or e in ("joy", "wince", "drowsy") and lid < 2 else ("half" if lid == 1 else "shut"); own = name == "open"
    l, r = LIDS[k["lids"]] if own else LID[name]; h = 47 if len(l) > 8 and not own else 48 if len(l) <= 9 else 47
    if k.get("bigeyes"): big = [cut(q, name) for q in LIDS[k["lids"]]]; l, r = (big if big[0] and big[1] else (l, r)); h = 47 if big[0] else h
    lx, rx = k.get("eyex", (43, 66)); h += k.get("eyey", 0); wl, wr = max(map(len, l)), max(map(len, r)); lx -= (wl - 14) / 2 if not own else 0; rx -= (wr - 10) / 2 if not own else 0
    # the fold over the lid: a soft line, only when the eye is open enough to have one
    if k.get("fold") and name not in ("shut", "joy", "wince", "glare", "half", "drowsy", "cold"):
        for x, w in ((lx + 1, wl - 4), (rx + 1, wr - 3)): rowsat(o, x, h - 2, ["." + "f" * (w - 2) + ".", "f" + "." * (w - 1)], {"f": mix(sk, sdd, .45)})
    if k.get("oneeye"): rowsat(o, 43, 48, ["............", "............", "kk.......kk.", ".kkkkkkkkk..", "...kkkkk....", "....ddd....."], col)
    else: rowsat(o, lx, h, l, col)
    rowsat(o, rx + fx, h + fy, [q[:len(q) - slim] for q in r], col)
    if k.get("lash") and not own and name not in ("shut", "joy", "drowsy"): rowsat(o, lx - 2, h, ["k..", ".k."], col)
    for p, w in k.get("bags", []): o.put(arc(p, w), mix(sk, sdd, .4))
    drop = 1 if lid else 0
    for p, (a, b) in zip(BROW[k["brow"]], (bl, br)): q = [(x, y + drop + a * u + b * (1 - u)) for (x, y), u in zip(p, (1, .7, .3, 0))]; o.put(mask(lock(q, k.get("browk", 2.7) * (1.2 if mood in ("angry", "hurt") else 1))), k["browcol"])
    x, y, n = NOSE[k["nose"]]; [o.put(arc(p, w), mix(sk, sd, .75)) for p, w in k.get("bridge", [])]; rowsat(o, x, y + k.get("nosey", 0), n, {"n": mix(sd, sdd, .55)})
    x, y, rows = MOUTH[(rest, mid, wide)[talk]]
    if rest == "flat" and not talk: x, y, rows = k.get("rest", (55, 68, ["mmmmmmmm", "...ddd.."]))
    rowsat(o, x + 3 + mx, y + dy, rows, {"m": k["dark"], "d": k["lips"], "o": "#4a1f2a", "t": "#efe0d2", "r": "#b45c58", "s": "#8a4a26"}); MO.extras(lambda a, b, c, d: rowsat(o, a + (3 if 50 < a < 70 else 0), b + (dy if b > 58 else 0), c, d), mood, (mix(sk, "#c8503f", .5), mix(sk, "#c23a30", .7), mix(sk, sl, .7), mix(sk, sd, .8)), talk, WE.tears(id))
# ------------------------------------------------------------------------ hair
def shade(k, pts, flat=False):
    h0, h1, h2, h3, h4 = k["hair"]; t = Pic(); t.shape(pts, h1, not flat); w = t.a[..., 3] > 0; ins = lambda q, c: t.put(mask(q) & w, c)
    ins(spline([(12, 20), (26, 10), (28, 20), (23, 32), (27, 46), (23, 64), (14, 90), (0, 70), (2, 30)]), h0); ins(spline([(89, 14), (101, 20), (101, 80), (80, 80), (84, 56), (88, 36)]), h0)
    for p, q in k.get("mass", MASS): ins(lock(p, q), h2)
    for p, q, dark in k.get("lines", LINES): ins(lock(p, q), k.get("ink", K) if dark else h0)
    sx, sy = k.get("glow", (0, 0))
    for x, y, a, n in [(x + sx, y + sy, a, n) for x, y, a, n in k.get("shine", SHINE)][k.get("skip", 0):]:
        x, y = map(round, at(x, y)); [t.put((YY >= y + i) & (YY < y + n) & (XX >= x) & (XX < x + (a if not i else 1)) & w, q) for q, i in ((h3, 0), (h4, 1))]
    t.line(k.get("ink", K)); t.grow(K); return t
MASS = [([(56, 9), (38, 12), (28, 25), (31, 46)], 11), ([(60, 11), (50, 19), (43, 30), (41, 46)], 8), ([(68, 10), (82, 18), (86, 32), (81, 52)], 9)]
LINES = [([(59, 9), (44, 13), (34, 28), (34, 50)], 2, 1), ([(62, 11), (52, 18), (44, 29), (41, 44)], 1.8, 0), ([(66, 10), (75, 18), (79, 30), (78, 46)], 1.9, 1), ([(42, 9), (30, 16), (23, 28), (24, 46)], 1.8, 0), ([(75, 11), (86, 20), (89, 34), (85, 52)], 1.7, 0)]
SHINE = [(30, 24, 3, 3), (34, 22, 2, 4), (37, 21, 1, 2), (45, 19, 2, 3), (48, 18, 3, 4), (52, 18, 1, 2), (74, 19, 2, 3), (77, 20, 3, 4), (81, 22, 1, 2)]
def bun(x, y, r, k):
    h0, h1, h2, h3, h4 = k["hair"]; b = Pic(); b.shape([(x + math.cos(a / 9 * 6.283) * (r + (a % 3 == 0)), y + math.sin(a / 9 * 6.283) * (r - (a % 4 == 1))) for a in range(9)], h1); w = b.a[..., 3] > 0
    b.put(mask(spline([(x - r, y - 1), (x - 2, y + 2), (x + r, y + 3), (x + 4, y + r + 2), (x - 5, y + r + 1)])) & w, h0); b.put(even([(x - r * .7, y + 1), (x - r * .6, y - r * .8), (x + r * .5, y - r * .8), (x + r * .7, y)], 2.6) & w, h2); b.put(even([(x - r * .4, y - r * .5), (x - 1, y - r * .7), (x + 1, y - r * .7), (x + r * .3, y - r * .5)], 1.3) & w, h4)
    for p in ([(x - r * .5, y + r * .5), (x - 3, y - r * .4), (x + r * .5, y - 3), (x + r * .3, y + r * .6)], [(x - r, y + 3), (x - 4, y + r * .8), (x + 3, y + r * .8), (x + r, y + 1)]): b.put(arc(p, 1.8) & w, k.get("ink", K))
    b.line(k.get("ink", K)); b.grow(K); return b
# -------------------------------------------------------------------- the bust
MAN = [(1, 101, 1), (3, 94), (12, 87), (25, 81), (35, 75), (58, 76), (68, 81), (80, 86), (89, 93), (92, 101, 1)]
WOMAN = [(8, 101, 1), (10, 94), (18, 88), (30, 82), (39, 77), (57, 77), (66, 82), (76, 87), (84, 94), (87, 101, 1)]
def bust(id, mood="calm", lid=0, talk=0):
    F_SIZE[:] = [100, 100]; k = P[id]; dx, dy, sh = HOLD[mood]; hd = (dx, dy); sk, sd, sdd, sl = k["skin"]; out = Pic(); c0, c1, c2, c3 = k["coat"]
    size = [*k.get("size", (1, 1, 0, 0))]; HEAD[:] = size; b = Pic()
    for p in k.get("back", []) if not BARE else []: b.shape(p, k["hair"][0])
    if k.get("back") and not BARE:
        m = b.a[..., 3] > 0; [b.put(arc(p, w) & m, k["hair"][1]) for p, w in k.get("backlight", [])]; b.line(K); b.grow(K)
    out.over(moved(b, *hd))
    if k.get("bun") and not BARE: out.over(moved(bun(*k["bun"], k), *hd))
    if k.get("buns") and not BARE:
        for q in k["buns"]: out.over(moved(bun(*q, k), *hd))
    HEAD[:] = [1, 1, 0, 0]; t = Pic(); t.shape(k.get("body", MAN), c1); body = t.a[..., 3] > 0
    top, over = Pic(), Pic(); on = lambda p, c, soft=True: t.put(mask(spline(p) if soft else p) & body, c); line = lambda p, w, c: t.put(arc(p, w) & body, c); k["wear"](on, line, over, k, t, body); t.grow(K, 2); out.over(moved(t, 0, sh))
    # the neck over it: soft, in shadow under the jaw, and one shape with whatever skin the clothes leave open
    a, z, low = k.get("neck", (34, 58, 86)); a += 2; z += 2; q = DROP[id]; n = Pic(); n.shape([(a, 60, 1), (z, 68, 1), (z, 78), (z + 1, low - 4), (z - 5, low + 1), (48, low + 2), (a + 5, low), (a, low - 6), (a + .5, 74)], sd)
    if k.get("skinline"): n.shape(k["skinline"], sd)
    m = n.a[..., 3] > 0; n.put(m & mask(spline([(z - 9, 83 + q), (z + 1, 80 + q), (z + 8, low), (z - 2, low + 12), (z - 10, low + 8)])), mix(sd, sk, .55)); n.put(m & mask(spline([(a - 2, 60, 1), (z + 6, 70, 1), (z + 3, 79.5 + q), (52, 82.5 + q), (a + 7, 77 + q), (a - 2, 72 + q)])), sdd)
    if k.get("skinline"): n.put(m & arc([(43, low + 1), (47, low + 3), (50, low + 3), (52, low + 5)], 1.5), mix(sd, sdd, .4))
    n.grow(K); out.over(moved(n, 0, sh)); k.get("rim") and out.over(moved(k["rim"](k), 0, sh))
    over.a.any() and out.over(moved(over, 0, sh))
    HEAD[:] = size; h = Pic(); h.shape(JAW[id], sk); hm = h.a[..., 3] > 0; ins = lambda p, c: h.put(mask(spline(p)) & hm, c)
    ins(k.get("plane", [(33, 48), (39, 51), (40.5, 58), (43, 64.5), (49, 70), (58, 74.8), (56, 80), (38, 74), (33, 62)]), sd); [h.put((mask(lock(p, w))) & hm, sd) for p, w in k.get("hollow", [])]
    k.get("far") and ins(k["far"], sd)
    k.get("marks", lambda *a: 0)(h, k, hm)
    [h.put(mask(spline(p)) & hm, mix(sk, sl, .6)) for p in k.get("lit", [])]; fr = Pic(); fr.shape([(x - 1, y + 4, *r) for x, y, *r in k["front"]], sd); h.put((fr.a[..., 3] > 0) & hm & (YY < 60), sd)
    h.grow(K); lo = np.pad(h.a[..., 3] > 0, 1); h.put((lo[:-2, 1:-1] | lo[1:-1, 2:]) & ~(h.a[..., 3] > 0) & (YY > 60) & (XX > 47) & (XX < 63), K); out.over(moved(h, *hd))
    if not k.get("noear"): e = Pic(); e.shape([(26, 47), (30, 45), (35, 48), (37, 57), (34, 61), (29, 57), (25.5, 52)], sd); e.shape([(26, 48), (29, 46.5), (31, 48), (28, 52), (31, 58), (28, 56)], sk); e.shape([(30, 50), (33, 51), (34, 56), (32, 57), (31, 54)], sdd); e.grow(K); out.over(moved(e, *hd))
    f = Pic(); features(f, id, k, mood, lid, talk); k.get("glasses") and k["glasses"](f); f.a[~hm & (XX > 60)] = 0; out.over(moved(f, *hd))
    # which pixels are still bare skin at the end: what noda.py may paint on
    hard = [rgb(c)[:3] for c in (K, *k["iris"], k["dark"], k["browcol"], "#ffffff", "#4a1f2a", "#efe0d2", "#b45c58", "#bfdff0", mix(k.get("white", "#f4e6da"), sk, .3))]; no = np.zeros((100, 100), bool)
    for c in hard: no |= (f.a[..., :3] == c).all(-1) & (f.a[..., 3] > 0)
    s = Pic(); s.put(hm & ~no & (h.a[..., :3] != rgb(K)[:3]).any(-1), sk); s = moved(s, *hd).a[..., 3] > 0; before = out.a.copy(); BARE or out.over(moved(shade(k, k["front"]), *hd))
    if k.get("hat") and not BARE: z = Pic(); k["hat"](z, k); out.over(moved(z, *hd))
    SKIN[:] = [s & (out.a == before).all(-1)]
    if not DARKROOM and not BARE:
        a3 = lambda q: moved(q, *hd).a[..., 3] > 0; HEAD[:] = size; top_ = shade(k, k["front"]); up = a3(top_)
        if k.get("hat"): z = Pic(); k["hat"](z, k); up |= a3(z)
        face = (a3(h) | (a3(e) if not k.get("noear") else up)) & ~up; back = a3(b) & ~face & (out.a == moved(b, *hd).a).all(-1)
        for q in ([k["bun"]] if k.get("bun") else []) + [*k.get("buns", ())]: back |= a3(bun(*q, k)) & ~face
        out.a = light(out.a, up | back, face, [rgb(K)[:3]] + ([rgb(k["ink"])[:3]] if k.get("ink") else []), [rgb(k["iris"][0])[:3]], size, hd, DROP[id], neck=(moved(n, 0, sh).a == out.a).all(-1) & (moved(n, 0, sh).a[..., 3] > 0))
    MO.breath(out, mood, talk)
    HEAD[:] = [1, 1, 0, 0]
    return out.image()
F_SIZE = _F.SIZE
FRINGE = []
def sebas(mood="calm", lid=0, talk=0):
    """Him, drawn in art/sebas, under the same lamp."""
    im = MO.portrait(mood, lid, talk)
    if DARKROOM: return im
    a = np.asarray(im).copy(); hd = HOLD[mood][:2]; FRINGE or FRINGE.append(BD.fringe()); on = lambda q: moved(q, *hd).a[..., 3] > 0; up = on(FRINGE[0]); j = Pic(); j.shape(BD.JAW, "#ffffff"); j.shape([(26, 47), (30, 45), (35, 48), (37, 57), (34, 61), (29, 57), (25.5, 52)], "#ffffff"); j.grow(K)
    face = on(j) & ~up; back = (a[..., :3] == rgb(BD.H0)[:3]).all(-1) & ~face & (YY > 36) & (YY < 80 + hd[1]) & (XX < 46)
    puff = (XX > 78) & (YY > 60) & (YY < 73) & (a[..., :3].min(-1) > 200); keep = a.copy(); a = light(a, up | back, face, [rgb(K)[:3]], [rgb("#201a26")[:3]], move=hd, neck=~face & (YY < 90) & ((a[..., :3] == rgb(BD.SD)[:3]).all(-1) | (a[..., :3] == rgb(BD.SDD)[:3]).all(-1))); a[puff] = keep[puff]
    return Image.fromarray(a, "RGBA")
