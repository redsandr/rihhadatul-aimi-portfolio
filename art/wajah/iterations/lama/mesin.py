"""Everybody near, for the talk box: the same 100 x 100 three quarter bust as
Sebas, the same feelings, and a temperament of their own in lids, brows, nose
and mouth. Clothes and hats are the ones they wear on the street."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent / "sebas"), str(HERE.parent / "letter"), str(HERE.parent / "cast")]
import moods as MO
from moods import LID, MOUTH, M, R
from build import moved, NOSE
from face import *
from feat import LIDS, BROWS, NOSES
XY = np.indices((100, 100)); YY, XX = XY
def hexmix(a, b, k): x, y = rgb(a), rgb(b); return "#%02x%02x%02x" % tuple(round(p + (q - p) * k) for p, q in zip(x[:3], y[:3]))
def five(t): return (t[0], hexmix(t[0], t[1], .75), hexmix(t[1], t[2], .45), t[2], t[3])
def arc(p, w):
    m = np.zeros((100, 100), bool)
    for i in range(81):
        t = i / 80; u = 1 - t; x, y = (u ** 3 * p[0][q] + 3 * u * u * t * p[1][q] + 3 * u * t * t * p[2][q] + t ** 3 * p[3][q] for q in (0, 1)); m |= (XX + .5 - x) ** 2 + (YY + .5 - y) ** 2 <= (w / 2) ** 2
    return m
def oval(x, y, a, b): return ((XX + .5 - x) / a) ** 2 + ((YY + .5 - y) / b) ** 2 <= 1
# ------------------------------------------------------------------ jaws: chins are flat and six wide
JAW = {
"man": [(36, 28), (56, 20), (74, 28), (76, 44), (75, 57), (70, 67), (63, 76), (56, 76), (47, 70), (39, 62), (36, 55), (35, 44)],
"wide": [(36, 28), (56, 20), (75, 28), (77, 44), (77, 58), (75, 68), (68, 76), (61, 78), (54, 77.5), (46, 73), (39, 65), (36, 57), (35, 44)],
"long": [(36, 28), (56, 20), (73, 28), (75, 44), (74, 57), (70, 68), (63, 78), (56, 78), (47, 71), (39, 62), (36, 54), (35, 44)],
"woman": [(36, 28), (56, 20), (74, 28), (77, 45), (76, 55), (71, 64), (63, 73.5), (57, 73.5), (47, 67), (39, 58), (35, 45)],
"round": [(36, 28), (56, 20), (75, 28), (78, 46), (77, 57), (72, 66), (64, 73), (55, 73.5), (46, 68), (38, 58), (35, 45)],
"child": [(36, 30), (56, 22), (75, 30), (78, 46), (76, 57), (70, 65), (61, 69.5), (52, 69), (42, 63), (36, 54)],
}
DROP = {"man": 0, "wide": 1, "long": 1, "woman": -2, "round": -2, "child": -4}
FEEL = list(M)
P = {}
def person(id, **k): P[id] = k
def features(o, k, mood, lid=0, talk=0):
    e, bl, br, rest, mid, wide, red, *_ = M[mood]; sk, sd, sdd, sl = k["skin"]; woman = k["jaw"] in ("woman", "round", "child"); dy = DROP[k["jaw"]] + k.get("low", 0)
    if red or k.get("blush"):
        for x, y, n in ((44, 60, 7), (70, 60, 5)):
            for j in range((red or 0) + 1): o.a[y + j, x + (j & 1):x + n] = rgb(k.get("blush") or hexmix(sk, "#c9503f", .42)) + (255,)
    col = {"k": K, "w": k.get("white", "#efe2d6"), "i": k["iris"][0], "I": k["iris"][1], "g": "#fff8ea", "d": sd, "D": sdd}
    name = e if not lid or e in ("joy", "wince") else ("half" if lid == 1 else "shut")
    l, r = LIDS[k["lids"]] if name == "open" else LID[name]; h = (46 if len(l) < 10 else 45) if name == "open" else 47 if len(l) > 8 else 48
    if k.get("oneeye"): o.rows(43, 48, LID["shut"][0], col)
    else: o.rows(43, h, l, col)
    o.rows(66, h, r, col)
    if k.get("lash") and name != "shut" and not k.get("oneeye"): o.a[h + 1:h + 3, 42] = rgb(K) + (255,); o.a[h, 41] = rgb(K) + (255,)
    drop = 1 if lid else 0
    for (p, w), (a, b) in zip(BROWS[k["brow"]], (bl, br)):
        q = [(x, y + 1 + drop + a * u + b * (1 - u)) for (x, y), u in zip(p, (1, .7, .3, 0))]; o.put(mask(lock(q, w * (1.15 if mood in ("angry", "hurt") else 1) * k.get("browk", .9))), k["browcol"])
    x, y, n = NOSES[k["nose"]]; ncol = {"l": sl, "d": sd, "D": sdd}; o.rows(x, y + (0 if not woman else 0), n, ncol)
    x, y, rows = MOUTH[(rest, mid, wide)[talk]]; o.rows(x + k.get("mx", 0), y + dy, rows, {"m": k["dark"], "d": k["lips"], "o": "#4a1f2a", "t": "#f0e2d2", "r": "#b45c58"})
def beard(o, k, c, full=True):
    """Follows the jaw, leaves room for a mouth."""
    q = JAW[k["jaw"]]; m = mask(spline(q)); a, b, hi = c; low = max(y for _, y, *_ in q)
    z = m & mask(spline([(35, 50), (39, 56), (45, 62), (52, 63.5), (60, 63), (67, 63), (73, 60), (78, 52), (79, 70), (66, 82), (48, 82), (34, 68)])); o.put(z, b); o.put(z & (XX - (YY - 60) * .6 < 45), a); o.put(z & (XX > 66) & (YY < low - 4) & ((XX + YY) % 5 == 0), hi)
    if not full: o.put(m & oval(59, 68 + DROP[k["jaw"]], 7.5, 2.6), k["skin"][0])
def tash(o, k, c):
    y = 63.6 + DROP[k["jaw"]] * .6; o.put(mask(spline([(51, y + 2), (55, y - .6), (60, y - 1), (65, y - .4), (70, y + 2.4), (65, y + 2), (60, y + 1.6), (55, y + 2.4)])), c[1]); o.put(mask(spline([(51, y + 2), (55, y + 1), (58, y + 1.4), (55, y + 2.6)])), c[0])
def hairs(k, a, lines=True):
    h0, h1, h2, h3, h4 = k["hair"]; wh = a.a[..., 3] > 0; ins = lambda q, c: a.put(mask(q) & wh, c)
    ins(spline([(24, 12), (32, 12), (26, 26), (25, 40), (29, 60), (8, 76), (2, 40), (12, 20)]), h0)
    for p, q in k.get("mass", []): ins(lock(p, q), h2)
    for p, q in k.get("lines", []): ins(lock(p, q), k.get("linecol", h0 if h1 > "#30" else K))
    for x, y in k.get("shine", []): z = np.zeros((100, 100), bool); z[y:y + 4, x:x + 2] = 1; a.put(z & wh, h3); z[:, x + 1] = 0; z[[y, y + 3]] = 0; a.put(z & wh, h4)
def bust(id, mood="calm", lid=0, talk=0, lag=0):
    k = P[id]; F_SIZE[:] = [100, 100]; dx, dy, sh = M[mood][7:]; hd = (dx, dy); sk, sd, sdd, sl = k["skin"]; out = Pic(); woman = k["jaw"] in ("woman", "round", "child"); child = k["jaw"] == "child"; broad = k.get("broad", 0) * 3
    b = Pic()
    for p in k.get("back", []): b.shape(p, k["hair"][0])
    if k.get("back"): b.line(K); b.grow(K)
    if k.get("behind"): k["behind"](b, k)
    out.over(moved(b, *hd))
    # shoulders: they fall away from the neck, the near one lower
    s = [(1 - broad, 101, 1), (3 - broad, 94), (12 - broad, 87), (25, 81), (35, 76), (58, 77), (69, 81), (81 + broad, 86), (90 + broad, 93), (93 + broad, 101, 1)]
    if woman: s = [(9, 101, 1), (11, 94), (19, 88), (32, 82), (44, 78), (62, 79), (75, 84), (84, 91), (88, 101, 1)]
    if child: s = [(16, 101, 1), (18, 94), (26, 88), (36, 83), (46, 80), (64, 80), (74, 86), (82, 93), (84, 101, 1)]
    c0, c1, c2 = k["coat"]; t = Pic(); t.shape(s, c1); body = t.a[..., 3] > 0; t.put(body & mask(spline([(-8, 101, 1), (-4, 92), (12, 84), (25, 80), (20, 92), (19, 101, 1)])), c0); t.put(body & mask(spline([(72, 84), (84, 88), (97, 101, 1), (78, 101, 1)])), c2)
    n = Pic()
    if child: n.shape([(43, 60, 1), (57, 66), (58, 84, 1), (45, 84, 1)], sd); n.shape([(43, 62, 1), (57, 68, 1), (57, 74), (44, 72)], sdd)
    else: w = 0 if woman else k.get("neck", 0); n.shape([(35 - w, 60, 1), (57, 72, 1), (58 + w, 82), (59 + w, 90, 1), (42 - w, 90, 1), (36 - w, 80)], sd); n.shape([(36 - w, 62, 1), (57, 75, 1), (57, 81), (48, 79), (40 - w, 72)], sdd)
    n.grow(K); on = lambda q, c, soft=True: t.put(mask(spline(q) if soft else q) & body, c); col = Pic(); k["wear"](t, col, on, k, body); t.grow(K, 2)
    if col.a.any(): col.grow(K)
    for q in (t, n): out.over(moved(q, 0, sh))
    out.over(moved(col, 0, sh))
    h = Pic(); h.shape(JAW[k["jaw"]], sk); hm = h.a[..., 3] > 0
    h.put(hm & mask(spline([(33, 48), (42, 51), (43, 60), (48, 67), (54, 73), (50, 80), (40, 72), (34, 60)])), sd)
    if k.get("front"): h.put(hm & mask(spline([(x, y + 4, *r) for x, y, *r in k["front"]])), sd)
    if k.get("age"): [h.put(hm & arc(p, 1.3), sd) for p in ([(47, 62), (45, 65), (46, 68), (48, 70)], [(70, 60), (72, 63), (71, 66), (70, 68)])]
    if k.get("beard"): beard(h, k, k["beard"], k.get("full", False))
    if k.get("tash"): tash(h, k, k["tash"])
    if k.get("marks"): k["marks"](h, k, hm)
    h.grow(K); lo = np.pad(h.a[..., 3] > 0, 1); h.put((lo[:-2, 1:-1] | lo[1:-1, 2:]) & ~(h.a[..., 3] > 0) & (YY > 60) & (XX < 62), K)
    e = Pic()
    if not k.get("noear"): e.shape([(26, 47), (30, 45), (35, 48), (37, 57), (34, 61), (29, 57), (25.5, 52)], sd); e.shape([(26, 48), (29, 46.5), (31, 48), (28, 52), (31, 58), (28, 56)], sk); e.shape([(30, 50), (33, 51), (34, 56), (32, 57), (31, 54)], sdd); e.grow(K)
    out.over(moved(h, *hd)); out.over(moved(e, *hd)); f = Pic(); features(f, k, mood, lid, talk)
    if k.get("glass"): glasses(f, k["glass"])
    out.over(moved(f, *hd))
    if k.get("front"):
        a = Pic(); a.shape(k["front"], k["hair"][1]); hairs(k, a); a.line(K); a.grow(K)
        for p, q in k.get("over", []): z = Pic(); z.shape(lock(p, q), k["hair"][2], False); z.grow(K if k["hair"][1] < "#60" else k["hair"][0]); a.over(z)
        out.over(moved(a, *hd))
    if k.get("hat"): a = Pic(); k["hat"](a, k); out.over(moved(a, *hd))
    return out.image()
import face as _F
F_SIZE = _F.SIZE
def glasses(o, c):
    c, hi = c
    for x, y, a, b in ((50, 52, 9.5, 7.5), (71, 52, 6.8, 7.5)): z = oval(x, y, a, b) & ~oval(x, y, a - 1.5, b - 1.5); o.put(z, c); o.put(z & (YY < y - 4) & (XX < x), hi)
    o.put((abs(YY - 50) < 1) & (XX > 58) & (XX < 65), c); o.put((abs(YY - 50 + (XX - 34) * -.02) < 1) & (XX > 34) & (XX < 42), c)
    for x, y in ((46, 48), (47, 47), (69, 48)): o.a[y:y + 2, x] = rgb("#fffaf0") + (255,)
# ------------------------------------------------------------------------- hats
def ridge(a, m, c, k=None): a.put(m, c)
def topi(c, crown, badge=None):
    d0, d1, d2 = c
    def f(a, k):
        side(a, k); q = Pic(); q.shape([(23, 40), (21, 27), (28, 14), (44, 6), (62, 6), (77, 14), (83, 26), (83, 35), (60, 37), (38, 40)], d1); m = q.a[..., 3] > 0
        q.put(m & mask(spline([(18, 42), (18, 20), (36, 6), (30, 22), (33, 42)])), d0); q.put(m & mask(spline([(58, 8), (72, 13), (79, 26), (70, 28), (64, 18)])), d2); q.put(m & arc([(52, 6), (44, 14), (42, 26), (44, 40)], 1.5), d0); q.put(m & arc([(54, 6), (68, 12), (74, 24), (75, 36)], 1.5), d0); q.put(m & oval(53, 7, 3, 2), d2)
        if badge: q.shape([(60, 20), (66, 18), (72, 21), (70, 28), (66, 30), (61, 27)], badge); q.put(oval(66, 23, 2, 2), "#fff3c8")
        q.grow(K); b = Pic(); b0, b1, b2 = crown; b.shape([(36, 37), (56, 32), (78, 31), (92, 35), (99, 41, 1), (88, 41), (72, 38.5), (54, 39), (38, 43)], b1); z = b.a[..., 3] > 0; b.put(z & mask(spline([(36, 40), (60, 36), (99, 41), (80, 46), (40, 46)])), b0); b.put(z & arc([(46, 36), (60, 33), (78, 32.4), (90, 36)], 1.4), b2); b.grow(K); a.over(q); a.over(b)
    return f
def side(a, k):
    """Short hair that shows under a hat."""
    q = Pic(); q.shape([(24, 34), (21, 46), (23, 58), (27, 60, 1), (28, 50), (34, 46), (37, 52), (39, 57, 1), (41, 46), (44, 36)], k["hair"][1]); m = q.a[..., 3] > 0; q.put(m & (XX < 28), k["hair"][0]); q.put(m & arc([(32, 36), (30, 42), (32, 46), (30, 52)], 1.6), k["hair"][3]); q.grow(K); a.over(q)
def peci(c, soft=False):
    def f(a, k):
        side(a, k); q = Pic(); q.shape([(24, 40), (23, 24), (27, 10), (40, 6), (66, 6), (78, 10), (82, 24), (81, 36), (62, 35), (42, 37)], c[1]); m = q.a[..., 3] > 0; q.put(m & (XX < 33 - (YY - 20) * .1), c[0]); q.put(m & mask(spline([(60, 8), (76, 11), (79, 24), (66, 20)])), c[2]); q.put(m & arc([(26, 14), (42, 10), (64, 10), (80, 14)], 1.5), c[0])
        if soft: q.put(m & arc([(22, 30), (40, 27), (64, 25), (83, 27)], 1.8), c[0]); [q.put(m & (XX == x) & (YY > 30), c[0]) for x in range(27, 82, 5)]; q.put(m & arc([(40, 32), (52, 30), (66, 29), (78, 30)], 1.6), c[2])
        q.grow(K); a.over(q)
    return f
def helm(a, k):
    c = ("#1f5238", "#2f7a50", "#58a878", "#a8dcb8"); q = Pic(); q.shape([(27, 66), (19, 56), (16, 38), (20, 20), (34, 6), (54, 1), (74, 5), (87, 18), (90, 34), (88, 40), (72, 36), (52, 36), (42, 41), (40, 54), (38, 66)], c[1]); m = q.a[..., 3] > 0
    q.put(m & mask(spline([(10, 66), (12, 24), (34, 4), (26, 24), (26, 48), (32, 70)])), c[0]); q.put(m & mask(spline([(56, 4), (74, 8), (84, 20), (70, 18)])), c[2]); q.put(m & arc([(60, 6), (70, 8), (78, 13), (82, 19)], 2), c[3]); q.put(m & arc([(16, 32), (38, 27), (62, 25), (90, 28)], 5), "#dfe9e4"); q.put(m & arc([(16, 34.4), (38, 29.4), (62, 27.4), (90, 30.4)], 1.6), "#8fb0b0"); q.put(m & oval(48, 14, 3.4, 3.4), "#f0d66a"); q.grow(K); a.over(q)
    s = Pic(); s.put(arc([(33, 62), (38, 72), (48, 79), (58, 80)], 2.4), "#2b2a38"); s.grow(K); a.over(s)
def caping(a, k):
    c = ("#a87a44", "#cfa866", "#e8cc92", "#7a5530"); q = Pic(); q.shape([(-6, 37, 1), (26, 17), (55, 2, 1), (84, 15), (106, 35, 1), (84, 40), (56, 42), (22, 42)], c[1]); m = q.a[..., 3] > 0
    q.put(m & mask([(-8, 40), (55, 0), (34, 46)]), c[0]); q.put(m & mask([(55, 0), (78, 44), (96, 40)]), c[2])
    for i in range(1, 6): u = i / 6; q.put(m & arc([(55 - 61 * u, 2 + 35 * u), (55 - 26 * u, 2 + 41 * u), (55 + 24 * u, 2 + 41 * u), (55 + 51 * u, 2 + 33 * u)], 1.2), c[3] if i % 2 else c[0])
    for x in (12, 34, 58, 82): q.put(m & (abs((XX - 55) * 40 - (x - 55) * (YY - 2)) < 24), c[0])
    q.put(m & arc([(-6, 38), (22, 42.6), (84, 41), (106, 36)], 2), c[3]); q.grow(K); a.over(q)
def hijab(c, under=None):
    c0, c1, c2 = c
    def f(a, k):
        q = Pic(); q.shape([(57, 5), (40, 7), (27, 15), (19, 30), (17, 50), (20, 68), (29, 80), (44, 86), (60, 86), (73, 78), (80, 66), (84, 50), (84, 32), (78, 15), (68, 7)], c1); hole = mask(spline([(37, 46), (40, 32), (50, 25), (62, 23), (73, 28), (78, 41), (77.5, 55), (73, 64.5), (64, 71.5), (56, 72), (47, 66), (40, 57)])); m = q.a[..., 3] > 0
        q.put(m & mask(spline([(16, 84), (12, 40), (26, 14), (36, 12), (28, 34), (30, 56), (40, 74), (52, 88)])), c0); q.put(m & mask(spline([(62, 7), (76, 12), (83, 28), (79, 34), (72, 22), (60, 17)])), c2)
        for p in ([(54, 8), (38, 14), (31, 28), (31, 46)], [(33, 60), (40, 72), (52, 78), (66, 74)], [(26, 66), (34, 78), (48, 84), (62, 82)]): q.put(m & arc(p, 1.5), c0)
        for p in ([(58, 12), (46, 15), (38, 24), (35, 38)], [(44, 74), (54, 80), (66, 78), (76, 68)]): q.put(m & arc(p, 1.7), c2)
        q.grow(K); q.a[hole] = 0; p_ = np.pad(hole, 1); q.put((p_[:-2, 1:-1] | p_[2:, 1:-1] | p_[1:-1, :-2] | p_[1:-1, 2:]) & ~hole, hexmix(c0, K, .55)); q.put(hole & ~(mask(spline([(38, 48), (42, 35), (51, 28.5), (62, 26.5), (72, 31), (78, 42), (78, 55), (73, 65), (64, 74), (56, 74), (46, 67), (40, 57)]))), under or hexmix(c0, K, .3)); a.over(q)
        if k.get("cone"): caping(a, k)
    return f
def drape(c):
    def f(t, col, on, k, body):
        col.shape([(24, 74, 1), (38, 82), (58, 84), (76, 74, 1), (82, 86), (76, 95), (58, 99), (40, 101), (22, 96), (18, 86)], c[1]); m = col.a[..., 3] > 0; col.put(m & mask(spline([(14, 74), (26, 74), (34, 90), (30, 104), (12, 100)])), c[0]); col.put(m & mask(spline([(62, 84), (78, 76), (82, 88), (68, 96)])), c[2])
        for p in ([(28, 82), (40, 92), (58, 94), (76, 84)], [(26, 90), (38, 98), (54, 99), (68, 94)]): col.put(m & arc(p, 1.5), c[0])
    return f
def wears(*fs):
    def f(*a): [g(*a) for g in fs]
    return f
# ---------------------------------------------------------------------- clothes
def crew(c, rim=None):
    def f(t, col, on, k, body): t.put(body & arc([(33, 79), (40, 91), (56, 93), (62, 81)], 3.2), rim or c[0])
    return f
def opened(v, lapel=None):
    """A jacket open over a shirt."""
    def f(t, col, on, k, body):
        c0, c1, c2 = k["coat"]; on([(35, 78, 1), (64, 78, 1), (62, 101, 1), (42, 101, 1)], v[1], False); on([(35, 78, 1), (43, 81, 1), (47, 101, 1), (42, 101, 1)], v[0], False); t.put(body & arc([(38, 80), (43, 90), (54, 91), (59, 81)], 2.6), v[0])
        l = lapel or (c1, c2); col.shape([(33, 74, 1), (39, 81, 1), (45, 101, 1), (20, 101, 1), (26, 83, 1)], l[0], False); col.shape([(34, 78, 1), (38, 83, 1), (41, 100, 1), (35, 100, 1), (31, 87, 1)], l[1], False); col.shape([(60, 78, 1), (66, 76, 1), (75, 84, 1), (79, 101, 1), (60, 101, 1), (59, 87, 1)], l[0], False); col.shape([(65, 79, 1), (71, 85, 1), (75, 100, 1), (68, 100, 1), (64, 87, 1)], l[1], False)
    return f
def collar(c, open_=True, button=None):
    def f(t, col, on, k, body):
        if open_: on([(47, 80, 1), (59, 81, 1), (54, 92, 1)], k["skin"][0], False)
        if button: [t.put(body & oval(54 + i * .3, 94 + i * 6, 1.3, 1.3), button) for i in range(2)]; t.put(body & (abs(XX - 57) < .8) & (YY > 92), k["coat"][0])
        col.shape([(33, 75, 1), (39, 80, 1), (51, 88, 1), (43, 95, 1), (31, 83, 1)], c[0], False); col.shape([(60, 78, 1), (65, 76, 1), (68, 83, 1), (61, 94, 1), (54, 87, 1)], c[1], False)
    return f
def strap(c, a=(26, 80), b=(66, 101), w=4.4):
    def f(t, col, on, k, body): t.put(body & mask(lock([a, (a[0] + 10, a[1] + 7), (b[0] - 12, b[1] - 4), (b[0] + 6, b[1] + 6)], w * 1.5, .06, .9)), c[0]); t.put(body & arc([a, (a[0] + 10, a[1] + 7), (b[0] - 12, b[1] - 4), b], w * .5), c[1])
    return f
def hood(c, cord=None):
    def f(t, col, on, k, body):
        col.shape([(28, 72, 1), (40, 82), (57, 85), (68, 75, 1), (78, 84), (70, 92), (56, 95), (40, 94), (22, 86)], c[1]); m = col.a[..., 3] > 0; col.put(m & mask(spline([(20, 74), (32, 78), (40, 92), (24, 92)])), c[0]); col.put(m & arc([(34, 82), (44, 88), (58, 90), (70, 82)], 1.6), c[0]); col.put(m & arc([(60, 91), (70, 88), (75, 84), (72, 80)], 1.8), c[2])
        if cord: col.put(arc([(48, 90), (48, 94), (47, 98), (48, 101)], 1.8), cord); col.put(arc([(60, 90), (61, 94), (60, 97), (61, 100)], 1.8), cord)
    return f
def bow_buns(at):
    """Two buns, or one: whatever is tied up behind."""
    def f(b, k):
        h = k["hair"]
        for x, y, r in at:
            q = Pic(); q.put(oval(x, y, r, r * .94), h[1]); m = q.a[..., 3] > 0; q.put(m & ~oval(x + r * .3, y - r * .3, r, r * .9), h[0]); q.put(m & arc([(x - r * .5, y + r * .4), (x - r * .4, y - r * .6), (x + r * .5, y - r * .6), (x + r * .6, y + r * .2)], 2), h[3]); q.put(m & arc([(x - r * .2, y + r * .6), (x, y), (x + r * .4, y), (x + r * .3, y + r * .6)], 1.5), h[0]); q.grow(K); b.over(q)
    return f
