"""The people of the street: work clothes from here, and one thing each that
you would know them by."""
from rig import *
from tamu import poly, rod, dress, LEA
R_ = {}
def person(id, *a, **k): R_[id] = Man(id, *a, **k); return R_[id]
TAN, DEEP, FAIR, OLD = ("#a86c55", "#cf9270", "#e6b08c"), ("#8a5745", "#b57a5a", "#cf9670"), ("#c48a70", "#e4b495", "#f6d2b6"), ("#a5735c", "#cf9f82", "#e4bd9f")
BLACK, GREY, BROWN = ("#120f15", "#231e27", "#3b3440", "#5e5666"), ("#5d5964", "#8b8791", "#b3afb8", "#d9d5dc"), ("#2a1814", "#472a20", "#6b4231", "#93624a")
NAVY, DARK, KHAKI = ("#1b2136", "#2c3654", "#425075"), ("#1b1a24", "#2b2a38", "#3f3d4f"), ("#5a4a34", "#80694a", "#a68b63")
CROP = dict(front=[(0, -9.6), (-8, -6.4), (-9, -1), (-8.2, 3.4, 1), (-7.4, -1), (-6.6, -4), (6.6, -4), (7.4, -1), (8.2, 3.4, 1), (9, -1), (8, -6.4)], side=[(0, -10), (-6, -9), (-9, -5), (-8.8, 0), (-7, 5, 1), (-4.6, 4), (-3.4, 1), (-2.6, -2), (-1, -4.4), (6, -4.6), (7.4, -6), (5, -9.6)], back=[(0, -10), (-8, -7), (-9.2, -1), (-7.6, 4), (-3, 6), (3, 6), (7.6, 4), (9.2, -1), (8, -7)])
def lay(p, at, pts, c, inside=(), soft=True):
    q = Pic(); q.shape(at(pts), c, soft); m = q.a[..., 3] > 0
    for z, col in inside: q.put(mask(spline(at(z)) if len(z) > 3 else at(z)) & m, col)
    q.grow(K); p.over(q)
AT = lambda x, y: (lambda q: [(x + a, y + b, *r) for a, b, *r in q])
def cap(c, badge=None):
    d, m, l, v = c
    def f(p, view, x, y, X, Y):
        at = AT(x, y)
        if view == "side": lay(p, at, [(-9.4, -2.6, 1), (-9, -7), (-5, -11), (1, -11.8), (6, -10), (8.4, -5.6), (8, -3.6, 1)], m, [([(-11, -2), (-10, -9), (-4, -12), (-6, -6), (-6.4, -2)], d), ([(1, -11), (5, -10), (7, -7), (5, -7)], l)]); lay(p, at, [(3, -5.4, 1), (8.6, -6), (13, -3.6), (13, -2.2, 1), (7, -2.8), (3, -2.8, 1)], v)
        else: lay(p, at, [(-8.4, -3.4, 1), (-8.2, -7), (-5, -10.6), (0, -11.8), (5, -10.6), (8.2, -7), (8.4, -3.4, 1)], m, [([(-10, -2), (-9, -9), (-4, -12), (-5, -6), (-5, -2)], d), ([(1, -10.6), (5, -9.4), (7, -6), (4, -7)], l)]); view == "front" and lay(p, at, [(-8.8, -4.6, 1), (0, -5.8), (8.8, -4.6, 1), (8, -2), (0, -3), (-8, -2)], v)
        if badge and view != "back": p.rows(X + (-1 if view == "front" else 4), Y - 8, ["bbb", ".b."], {"b": badge})
    return f
def peci(p, view, x, y, X, Y):
    at = AT(x, y); lay(p, at, [(-8, -4, 1), (-7.8, -10, 1), (-5, -11.6), (5, -11.6), (7.8, -10, 1), (8, -4, 1), (0, -4.8)], "#1b1720", [([(2, -11), (7, -10), (7.4, -5), (3, -5.4)], "#332c3a")]) ; p.rows(X - 7, Y - 5, ["g" * 14], {"g": "#4b4152"})
def scarf(c, low=13, fold=1, tail=0, band=None):
    """A headscarf: closed round the face, falling over the shoulders."""
    d, m, l = c
    def f(p, view, x, y, X, Y):
        still_ = AT(x, y); lag = AIR["lag"]; loose = lambda a, b: a - lag * max(0, b - 5) / 7 * (view != "side" or a < 3); at = lambda q: still_([(loose(a, b), b, *r) for a, b, *r in q]); o = {"front": [(0, -11.6), (-6, -10.4), (-9.4, -5.6), (-9.8, 1), (-9, 6), (-9.4, low - 3), (-6, low), (0, low + 1.6), (6, low), (9.4, low - 3), (9, 6), (9.8, 1), (9.4, -5.6), (6, -10.4)], "side": [(0, -11.6), (-6, -10.4), (-10, -5), (-10.4, 2), (-9, 7), (-9.4, low - 1, 1), (-3, low + 1), (4, low), (6.4, low - 4), (6, 9), (8, 7), (8.8, -3), (7.4, -8), (4, -11)], "back": [(0, -11.6), (-6, -10.4), (-9.8, -5), (-10, 2), (-9, 7), (-9.8, low, 1), (0, low + 3), (9.8, low, 1), (9, 7), (10, 2), (9.8, -5), (6, -10.4)]}[view]; q = Pic(); q.shape(at(o), m); w = q.a[..., 3] > 0
        q.put(mask(spline(at([(-13, -4), (-8, -9), (-7, 0), (-6.6, low + 3), (-13, low + 3)]))) & w, d); q.put(mask(lock(at([(2, -11), (7, -9), (8.6, -3), (8, 4)]), 2.6)) & w, l)
        for z in {"front": ([(-8, 8), (-4, 11.6), (1, 12.4), (7, 9)], [(-7, low - 1), (-2, low - .4), (3, low - 1), (7, low - 4)]), "side": ([(-3, -9), (-6, -3), (-5, 4), (0, 10)], [(-8, 8), (-4, 11), (0, 11), (5, 9)]), "back": ([(-9, 4), (-4, 7), (2, 7.4), (9, 4)], [(-8, 8), (-3, 10.6), (3, 10.6), (8, 8)], [(0, -10), (-3, -6), (-4, -1), (-8, 2)])}[view]: q.put(mask(lock(at(z), 1.3)) & w, d)
        if view == "front": hole = mask(spline(still_([(0, -6.6), (-5.4, -4.8), (-7, .6), (-6.4, 4.6), (-3.6, 9.8), (3.6, 9.8), (6.4, 4.6), (7, .6), (5.4, -4.8)]))); q.a[hole] = 0
        elif view == "side": hole = mask(spline(still_([(12, -5.4), (3, -5.2), (.2, -1), (.4, 4), (3.2, 8.4), (12, 9)]))); q.a[hole] = 0
        if band and view != "back": q.put(mask(at([(-7, -8), (9, -8), (9, -6.6), (-7, -6.6)])) & w & (q.a[..., 3] > 0), band)
        in_ = np.zeros((H, W), bool) if view == "back" else hole; q.grow(K); e = in_ & (q.a[..., 3] > 0); q.a[e] = rgb(d) + (255,); q.a[e & (YY >= Y + 8)] = rgb(m) + (255,); low_ = in_ & (YY >= Y + 9) & (view == "front"); q.a[low_] = rgb(m) + (255,); p.over(q)
    return f
def caping(p, view, x, y, X, Y):
    """The cone hat of palm leaf."""
    at = AT(x, y); q = Pic(); q.shape(at([(-14, -4, 1), (0, -14.4, 1), (14, -4, 1), (7, -2.4), (0, -2), (-7, -2.4)]), "#c9a767"); m = q.a[..., 3] > 0; q.put(mask(at([(-15, -3), (0, -15), (-2, -2), (-8, -1)])) & m, "#96774a"); q.put(mask(at([(1, -14), (9, -7), (12, -3.6), (6, -3)])) & m, "#e6cd90")
    for d in (3, 6, 9): q.put(m & (np.abs((YY - (y - 14.4)) - abs(XX - x) * .16 - d) < .6), "#a88653")
    q.grow(K); p.over(q)
def helmet(p, view, x, y, X, Y):
    at = AT(x, y); lay(p, at, [(-9.8, 2, 1), (-10.2, -4), (-7, -10.6), (0, -13), (7, -10.6), (10.2, -4), (9.8, 2, 1), (7.4, 2, 1), (7, -3.6), (-7, -3.6), (-7.4, 2, 1)] if view == "front" else [(-10, 5, 1), (-10.8, -3), (-7, -10.6), (0, -13), (6.4, -10.8), (9, -6), (9, -3.6, 1), (3, -3.6), (-1, -1), (-1.4, 5, 1)] if view == "side" else [(-9.6, 6, 1), (-10.2, -4), (-7, -10.6), (0, -13), (7, -10.6), (10.2, -4), (9.6, 6, 1)], "#2f7a50", [([(-13, 4), (-10, -9), (-3, -13), (-6, -4), (-7, 6)], "#1f5238"), ([(1, -12), (6, -10), (8, -5), (4, -7)], "#62b27f")])
    if view != "back": q = Pic(); q.put(mask(at([(-7.4, -6.4), (7.6, -6.4), (7.2, -4), (-7, -4)] if view == "front" else [(2, -7), (9.6, -7), (10, -4.2), (2, -4)])), "#a9cdd6"); q.put(mask(at([(1, -6.4), (4, -6.4), (3, -4), (0, -4)] if view == "front" else [(5, -7), (7, -7), (7, -4), (5, -4)])), "#e2f2f4"); p.over(q); p.rows(X - 1 if view == "front" else X - 6, Y - 9, ["yy", "yy"], {"y": "#f0d66a"})
def both(*f): return lambda *a: [g(*a) for g in f]
def stache(col): return lambda p, view, X, Y, c: p.rows(X - 3, Y + 6, [".ssss.", "ss..ss"], {"s": col}) if view == "front" else p.rows(X + 4, Y + 6, ["sss"], {"s": col}) if view == "side" else None
def specs(col="#c9b27a"):
    def f(p, view, X, Y, c):
        z = {"g": col, "l": "#e8f0ee"}
        if view == "front": p.rows(X - 7, Y + 2, ["g.....gg.....g", "g.....  .....g".replace(" ", "."), ".gggg....gggg."], z); p.rows(X - 6, Y + 3, ["l"], z); p.rows(X + 5, Y + 3, ["l"], z)
        elif view == "side": p.rows(X - 1, Y + 2, ["ggg....g", "..g....g", "...gggg."], z)
    return f
def apron(c, y0=-9, bib=True, y1=9):
    d, m, l = c
    def f(p, view, g):
        hx, hy = g.hx, g.hy
        if view == "back": q = Pic(); q.put(mask([(hx - 6, hy - 2.4), (hx + 6, hy - 2.4), (hx + 6, hy - 1), (hx - 6, hy - 1)]), d); q.put(mask([(hx - 1.4, hy - 1), (hx + 1.6, hy - 1), (hx + 2, hy + 4), (hx - 2, hy + 3)]), m); p.over(q); return
        o = 0 if view == "front" else 3.4; w = 5.6 if view == "front" else 2.8; pts = ([(hx + o - w * .7, hy + y0), (hx + o + w * .7, hy + y0)] if bib else []) + [(hx + o + w, hy - 3), (hx + o + w + .8, hy + y1), (hx + o - w - .8, hy + y1), (hx + o - w, hy - 3)]; q = Pic(); q.put(mask(pts), m); a = q.a[..., 3] > 0; q.put(a & (XX < hx + o - w * .4), d); q.put(a & (XX > hx + o + w * .6), l); q.put(a & (YY == round(hy + 1)) & (abs(XX - hx - o) < 3), d); q.put(a & (YY == round(hy - 3)), d); q.grow(K); p.over(q)
    return f
def shirt(under=None, collar=None, button=None, stripe=None, opened=None, pocket=None):
    def f(g, view):
        sx, top, hx, hy, w = g.sx, g.top, g.hx, g.hy, g.w; o = 0 if view == "front" else 2.6
        if stripe: st = (YY - round(top)) % 4 < 2; g.t.put(g.m & st, stripe[1]); g.t.put(g.m & st & (XX < sx - w * .55), stripe[0])
        if view == "back": 
            if collar: g.row(top - 1, top + 1, collar)
            return
        if opened: z = [(sx - 2.6 + o, top - 2), (sx + 2.8 + o, top - 2), (hx + 2.6 + o, hy + 12), (hx - 2.2 + o, hy + 12)]; g.ins(z, opened[1]); g.ins([z[0], (z[0][0] + 1.6, top - 2), (z[3][0] + 1.6, hy + 12), z[3]], opened[0])
        g.ins([(sx - 2.2 + o, top - 2), (sx + 2.4 + o, top - 2), (sx + 1 + o, top + 2), (sx - .8 + o, top + 2)], g.who.skin[1])
        if collar: g.ins([(sx - 4.6 + o, top - 2), (sx - 1.6 + o, top - 1), (sx - 1.2 + o, top + 3), (sx - 4 + o, top + 2.4)], collar); g.ins([(sx + 4.8 + o, top - 2), (sx + 1.8 + o, top - 1), (sx + 1.4 + o, top + 3), (sx + 4.2 + o, top + 2.4)], collar)
        if button: [g.t.a.__setitem__((round(top + y), round(sx + .4 + o)), rgb(button) + (255,)) for y in range(4, 17, 3) if g.m[round(top + y), round(sx + .4 + o)]]
        if pocket and view == "front": g.ins([(sx + 2, top + 6), (sx + 5.4, top + 6), (sx + 5.4, top + 9.4), (sx + 2, top + 9.4)], pocket)
    return f
# ------------------------------------------------------------------ what they carry
# Each is drawn at the hand h. under: before the head, for what goes over a shoulder. over: in the fist.
def thing(f):
    def g_(p, view, h, g, part):
        if part == "over": q = Pic(); f(q, h[0], h[1], {"front": -1, "side": 1, "back": 1}[view], view); q.grow(K); p.over(q)
    return g_
def box(q, x0, y0, x1, y1, c): q.put(mask([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]), c)
@thing
def fan(q, x, y, d, view):
    q.shape([(x - d, y + 3), (x + d * 4, y + 1), (x + d * 8, y + 5), (x + d * 7, y + 11), (x + d * 2, y + 12), (x - d * 2, y + 8)], "#c29d62"); m = q.a[..., 3] > 0; q.put(m & ((XX + YY) % 4 == 0), "#97744a"); q.put(m & ((XX - YY) % 4 == 0), "#e2c284"); q.put(limb((x, y - 1), (x + d * 2, y + 5), 1.8, 1.6), "#6b4532")
@thing
def torch(q, x, y, d, view):
    q.put(limb((x - d * .6, y - 2.6), (x + d * 1.6, y + 5), 2.6, 3), "#2b2733"); q.put(limb((x - d * .2, y - 2), (x + d * 1.2, y + 4), .9, .9), "#8b8f98"); q.put(limb((x + d * 1.6, y + 6), (x + d * 2, y + 6.4), 3.4, 3.4), "#ffe9a8")
def pole(p, view, h, g, part):
    """Over the shoulder, the way a rod is really carried home."""
    if part != "under": return
    x, y = h; a, b = {"front": ((x + 1, y + 5), (x - 9, y - 31)), "side": ((x + 5, y + 3), (x - 32, y - 20)), "back": ((x - 1, y + 5), (x + 9, y - 31))}[view]
    q = Pic(); q.put(limb(a, b, 1.8, 1), "#a8814e"); q.put(limb(a, (a[0] + (b[0] - a[0]) * .22, a[1] + (b[1] - a[1]) * .22), 2, 2), "#5a3a2c"); q.grow(K); q.put(limb(b, (b[0] + .2, b[1] + 9), .8, .8), "#d8d3c4"); q.put(limb((b[0], b[1] + 9), (b[0], b[1] + 10), 2, 2), "#c5402f"); p.over(q)
@thing
def basket(q, x, y, d, view):
    x += d * .6; y += 3; q.put(mask([(x - 4.4, y + 1), (x + 4.4, y + 1), (x + 3.4, y + 7.4), (x - 3.4, y + 7.4)]), "#b98a5e"); m = q.a[..., 3] > 0; q.put(m & ((XX + YY) % 2 == 0), "#8a6040"); q.put(m & (YY < y + 2), "#dcb684"); q.put(mask(lock([(x - 3.6, y + 1), (x - 2, y - 4), (x + 2, y - 4), (x + 3.6, y + 1)], 1.4)), "#8a6040")
@thing
def pages(q, x, y, d, view):
    if view == "back": return
    z = [(x - 3.4, y - 8), (x + 3.8, y - 9), (x + 4.4, y + 1.4), (x - 2.8, y + 2.4)] if view == "side" else [(x - 4.4, y - 8.4), (x + 4, y - 8.4), (x + 4, y + 2), (x - 4.4, y + 2)]; q.put(mask(z), "#f3ecdc"); m = q.a[..., 3] > 0; q.put(m & (YY % 2 == 0) & (abs(XX - x) < 2.6) & (YY < y - 2) & (YY > y - 8), "#b9b0a4"); q.put(m & (XX > x + 3), "#cfc6b4"); q.put(limb((x + .6, y - 6.6), (x + 2, y - 6.6), 1.2, 1.2), "#c5402f")
@thing
def slip(q, x, y, d, view):
    if view == "back": return
    box(q, x - 2.6, y - 9, x + 3, y + 1, "#f0e8d8"); q.put(mask(lock([(x - 1.8, y - 8), (x - .6, y - 6), (x + .6, y - 5), (x + 2, y - 3.4)], 1.4)), "#c5402f")
@thing
def folder(q, x, y, d, view):
    if view == "back": return
    box(q, x - 4, y - 8, x + 4.6, y + 2, "#2f5a6e"); box(q, x - 4, y - 8, x - 2.6, y + 2, "#1f3f50"); box(q, x - 4, y - 8, x + 4.6, y - 7, "#4d8196"); box(q, x + .2, y - 6, x + 3, y - 4, "#f0e8d8")
@thing
def phone(q, x, y, d, view):
    if view == "back": return
    box(q, x - 2, y - 7, x + 2.4, y + 1, "#1c1a24"); box(q, x - 1, y - 6, x + 1.4, y - 2, "#8fd6d0")
@thing
def tea(q, x, y, d, view):
    if view == "back": return
    box(q, x - 2.4, y - 7, x + 2.8, y + 1, "#b8632e"); box(q, x - 2.4, y - 7, x + 2.8, y - 5.4, "#e8f0ee"); box(q, x + 1.4, y - 5, x + 2.8, y + 1, "#e09a55")
@thing
def chart(q, x, y, d, view):
    if view == "back": return
    a, b = (x - 7, y + 2.6), (x + 8, y - 5); 
    if view == "front": a, b = (x - 8, y - 4), (x + 7, y + 2)
    q.put(limb(a, b, 3.8, 3.8), "#c9b487"); m = q.a[..., 3] > 0; q.put(m & ~np.roll(m, 1, 0), "#efe0b8"); e = b if view == "side" else a; q.put(limb(e, e, 1.8, 1.8), "#6b5740"); u = .72 if view == "side" else .28; c = (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); q.put(m & (abs(XX - c[0]) < 1.4), "#c5402f")
def crook(p, view, h, g, part):
    if part != "over": return
    x, y = h; d = {"front": -1, "side": 1, "back": 1}[view]; q = Pic(); q.put(limb((x, GY), (x, y - 11), 1.8, 1.8), "#8a6040"); q.put(mask(lock([(x, y - 10), (x, y - 16), (x + d * 5.4, y - 16), (x + d * 5.4, y - 11)], 2.2)), "#a8784e"); q.grow(K); q.put(limb((x + d * 5, y - 8.4), (x + d * 5, y - 7.8), 2.6, 2.6), "#e6c57c"); p.over(q)
def cane(p, view, h, g, part):
    if part != "over": return
    x, y = h; d = {"front": -1, "side": 1, "back": 1}[view]; q = Pic(); q.put(limb((x, y), (x + (d if view == "side" else 0), GY), 1.8, 1.6), "#6b4532"); q.put(limb((x - 2, y - 2.4), (x + 2.4, y - 2.4), 2.2, 2.2), "#8f6245"); q.grow(K); p.over(q)
JEANS = [(1, ("#1d2438", "#2f3b58", "#455577"))]; SLACK = [(1, DARK)]; SANDAL = ("#3a251d", "#6b4532", "#9a6b4b"); SNEAK = ("#5c5a66", "#b9b6bf", "#efecef"); BLK = ("#0f0d12", "#1f1c24", "#3b3642")
# ------------------------------------------------------------------ Bang Zul, sate
def towel(p, view, g):
    q = Pic(); z = {"front": [(g.sx - 5, g.top), (g.sx, g.top + 2.4), (g.sx + 5, g.top), (g.sx + 6, g.top + 2.6), (g.sx + 5.6, g.top + 11, 1), (g.sx + 2.6, g.top + 11, 1), (g.sx + 2.4, g.top + 4.4), (g.sx - 5.4, g.top + 3)], "side": [(g.sx - 3, g.top - .6), (g.sx + 3, g.top - .4), (g.sx + 4.6, g.top + 3), (g.sx + 4.4, g.top + 10, 1), (g.sx + 1.6, g.top + 10, 1), (g.sx + 1, g.top + 3), (g.sx - 3, g.top + 2)], "back": [(g.sx - 5, g.top - .4), (g.sx + 5, g.top - .4), (g.sx + 4, g.top + 2.8), (g.sx - 4, g.top + 2.8)]}[view]; q.shape(z, "#e6eae5"); m = q.a[..., 3] > 0; q.put(m & (YY >= round(g.top + 8)) & (YY < round(g.top + 10)), "#6a9ab2"); q.grow(K); p.over(q)
person("cook", MAN, TAN, BLACK, hold=0.7, size=dict(sh=8, wa=8, hp=8.2, to=19.4, side=6.6, hs=3.8, aw=6.4), neck=3.2, coat=("#b3aa9d", "#e8dfce", "#f6efe0"), arm=[(.42, ("#7f2a32", "#b33a36", "#d9594a"), .5), (1, TAN)], leg=[(1, ("#1c1f29", "#2a2e3a", "#3c4250"))], shoe=SANDAL, torso=shirt(stripe=("#7f2a32", "#b33a36")), skirt=apron(("#ab9874", "#cdbb95", "#e8dab8"), bib=False, y1=7), trim=towel, item=fan,
  head=head("wide", "calm", "kind", (0, 4), ("#2a1c1c", "#6b4636"), "#8a4640", red=True, marks=stache("#2b1e20"), extra=cap(("#7f2a32", "#b33a36", "#d9594a", "#8f2d33")), shine=False, **CROP))
# ------------------------------------------------------------------ Hamdan, warung
def phones(p, view, g):
    c = "#c5402f"; q = Pic(); y = g.top + .4
    if view == "front": q.put(mask(lock([(g.sx - 5, y - 1), (g.sx - 3, y + 3), (g.sx + 3, y + 3), (g.sx + 5, y - 1)], 1.6)), "#2b2733"); [(q.put(limb((g.sx + s * 5, y + .4), (g.sx + s * 4.6, y + 3), 4, 4), "#6f6682"), q.put(limb((g.sx + s * 5, y + 1), (g.sx + s * 4.8, y + 2.4), 2, 2), c)) for s in (-1, 1)]
    elif view == "side": q.put(limb((g.sx - 1, y - .4), (g.sx + 4, y + 1.6), 1.6, 1.6), "#2b2733"); q.put(limb((g.sx + 1.4, y + .6), (g.sx + 1.6, y + 2.8), 3, 3), c)
    else: q.put(mask(lock([(g.sx - 5, y + 1), (g.sx - 3, y - 1), (g.sx + 3, y - 1), (g.sx + 5, y + 1)], 1.8)), "#2b2733")
    q.grow(K); p.over(q)
person("barista", MAN, TAN, BLACK, size=dict(to=20, th=6.6, sn=6), coat=("#23423a", "#3b6a57", "#5f957a"), arm=[(.56, ("#23423a", "#3b6a57", "#5f957a")), (.63, ("#1b332d", "#2d5445", "#4b7a65"), .5), (1, TAN)], leg=SLACK, shoe=BLK, torso=shirt(collar="#2d5445", button="#d8c19a"), skirt=apron(("#b39a6c", "#d8c19a", "#efdfbf"), y0=-12), trim=phones,
  head=head("man", "soft", "smile", (0, 3), ("#2a1c1c", "#6b4636"), "#8a4640", stubble="#4a3530", marks=stache("#33242a"), extra=peci, shine=False, **CROP))
# ------------------------------------------------------------------ Fikri, courier
OR = ("#9c4f1c", "#d57a2c", "#f3a857")
def parcel(p, view, g):
    x, y = {"front": (g.sx, g.top + 1), "side": (g.sx - 9.4, g.top + 1), "back": (g.sx, g.top + 1)}[view]; w = 9.4 if view != "side" else 5; q = Pic(); q.put(mask([(x - w, y), (x + w, y), (x + w, y + 17), (x - w, y + 17)]), "#33466e"); m = q.a[..., 3] > 0; q.put(m & (XX < x - w * .5), "#24345a"); q.put(m & (YY < y + 1.4), "#5d76aa"); q.put(m & (XX > x + w - 2), "#5d76aa")
    if view != "front": q.put(m & (YY > y + 5) & (YY < y + 10) & (abs(XX - x) < w - 2), "#f0e2c4"); q.put(m & (YY == round(y + 7)) & (abs(XX - x) < w - 3), "#c5402f")
    q.grow(K); p.over(q)
person("courier", MAN, TAN, BLACK, size=dict(sh=6.6, wa=6, hp=6.4, aw=5.4, lw=5.6, to=19.4), coat=OR, arm=[(1, OR)], leg=JEANS, shoe=SNEAK, torso=lambda g, v: (shirt(collar="#24345a", button="#fbe3b0")(g, v), g.row(g.top + 9, g.top + 11, "#f0ead8")), before=lambda p, v, g: v != "back" and parcel(p, v, g), after=lambda p, v, g: v == "back" and parcel(p, v, g),
  head=head("man", "round", "small", (-1, 3), ("#2a1c1c", "#7a5038"), "#96564a", extra=cap(("#9c4f1c", "#d57a2c", "#f3a857", "#24345a"), "#fff3d6"), shine=False, **CROP))
# ------------------------------------------------------------------ Kak Mutia, nurse
SC = ("#5f8f96", "#8fbcc1", "#bfdfe0")
def stetho(p, view, g):
    if view == "back": return
    q = Pic(); y = round(g.top); x = round(g.sx) + (0 if view == "front" else 3); D = {"k": "#2b2438", "s": "#eef2f4", "g": "#8b8f98"}
    p.rows(x - 4, y + 5, ["k......k", "k......k", ".k....k.", "..kkkk..", "....k...", "....k...", "...gsg..", "...sss.."] if view == "front" else ["k...", "k...", ".k..", ".k..", ".gs.", ".ss."], D)
person("nurse", WOMAN, FAIR, BLACK, size=dict(hem=6, hp=6.4, wa=5.4), coat=SC, arm=[(1, SC)], leg=[(1, ("#3f656d", "#5f8f96", "#7fabb0"))], shoe=("#8d8a96", "#e2dfe4", "#ffffff"), torso=lambda g, v: (g.row(g.hy + 1, g.hy + 1.9, SC[0]), v == "front" and (g.ins([(g.sx + 2, g.hy - 1), (g.sx + 5, g.hy - 1), (g.sx + 5, g.hy + 3), (g.sx + 2, g.hy + 3)], SC[0]))), after=stetho,
  head=head("woman", "tired", "smile", (0, 3), ("#2e1f1c", "#7a5038"), "#a85a50", red=True, ears=False, extra=scarf(("#8f6a2c", "#cda04a", "#ecc978"))))
# ------------------------------------------------------------------ Pak Ramli, guard
def guard_top(g, v): shirt(collar="#22304f", button="#cda95a", pocket="#2a3a5e")(g, v); g.row(g.hy - 1, g.hy + 1.2, "#17141c"); v != "back" and g.row(g.hy - 1, g.hy + 1, "#cda95a", 0, 2); v == "front" and g.ins([(g.sx - 5, g.top + 6), (g.sx - 2.4, g.top + 6), (g.sx - 2.4, g.top + 8), (g.sx - 5, g.top + 8)], "#cda95a")
UN = ("#22304f", "#33466e", "#50689a")
person("guard", MAN, DEEP, GREY, hold=0.6, size=dict(sh=7.8, wa=8.4, hp=8, side=6.8, to=19.8, hem=2.6), neck=3, coat=UN, arm=[(.12, ("#a4803a", "#cda95a", "#ecd08a"), .4), (.46, UN), (1, DEEP)], leg=[(1, NAVY)], shoe=BLK, torso=guard_top, item=torch,
  head=head("wide", "calm", "flat", (0, 4), ("#241a1c", "#5e4036"), "#7d443c", marks=stache("#6b6570"), extra=cap(("#1b2136", "#2c3654", "#425075", "#12131c"), "#cda95a"), shine=False, **CROP))
# ------------------------------------------------------------------ Pak Usman, fisher
OL = ("#2c3b33", "#47594a", "#6b7d62")
person("fisher", MAN, DEEP, GREY, size=dict(to=19, sh=6.8), coat=("#8f8270", "#c9bb9d", "#e6dabd"), arm=[(.7, ("#8f8270", "#c9bb9d", "#e6dabd")), (1, DEEP)], leg=[(.5, OL), (.56, ("#1e2a24", "#33443a", "#4e6152"), .5), (1, DEEP)], shoe=SANDAL, torso=lambda g, v: (g.row(g.top + 1, g.hy + 4, OL[1], -g.w + 1.6, g.w - 1.4), g.row(g.top + 1, g.hy + 4, OL[0], -g.w + 1.6, -g.w + 4), g.row(g.top + 1, g.hy + 4, OL[2], g.w - 3.4, g.w - 1.4), v != "back" and g.ins([(g.sx - 1.6 + (0 if v == "front" else 2.4), g.top - 2), (g.sx + 2 + (0 if v == "front" else 2.4), g.top - 2), (g.hx + 1.4 + (0 if v == "front" else 2.4), g.hy + 5), (g.hx - 1 + (0 if v == "front" else 2.4), g.hy + 5)], "#c9bb9d"), v == "front" and (g.row(g.hy - 4, g.hy - .4, OL[0], -5, -2), g.row(g.hy - 4, g.hy - .4, OL[0], 2.4, 5.4))), item=pole, pose="pole",
  head=head("man", "soft", "flat", (0, 4), ("#241a1c", "#5e4036"), "#7d443c", stubble="#a9a4ae", marks=stache("#b3afb8"), extra=caping, shine=False, **CROP))
# ------------------------------------------------------------------ Nenek Salmah
KE = ("#6b2438", "#9c4257", "#c26c7d")
def jarik(p, view, g):
    dress(("#3b2620", "#6d4632", "#8f6245"), 13.4, .4, None, -1)(p, view, g); q = Pic(); m = (abs(XX - g.hx) < 5.4) & (YY > g.hy + 1) & (YY < g.hy + 12.6); k = m & ((XX + YY * 2) % 6 == 0) & (p.a[..., 3] > 0) & ~(p.a[..., :3] == rgb(K)).all(-1); p.a[k] = rgb("#c99a5b") + (255,)
person("nenek", WOMAN, OLD, GREY, hold=0.45, lap=("#3b2620", "#6d4632", "#8f6245"), size=dict(to=15.6, th=5, sn=4.6, sh=5.8, wa=5.6, hp=6, hem=3, ua=6, fa=5.6), coat=KE, arm=[(.94, KE), (1, ("#c49a4a", "#e6c57c", "#f6e2ac"))], leg=[(1, OLD)], shoe=("#4a2a30", "#7a4650", "#a86a72"), torso=lambda g, v: v != "back" and (g.ins([(g.hx - .4 + (0 if v == "front" else 3), g.top + 4), (g.hx + .8 + (0 if v == "front" else 3), g.top + 4), (g.hx + .8 + (0 if v == "front" else 3), g.hy + 4), (g.hx - .4 + (0 if v == "front" else 3), g.hy + 4)], "#e6c57c")), skirt=jarik, item=basket,
  head=head("woman", "soft", "kind", (0, 3), ("#2e1f1c", "#6b4a3a"), "#9a5048", red=True, ears=False, browcol="#a9a4ae", marks=lambda p, v, X, Y, c: v == "front" and (p.rows(X - 7, Y + 3, ["d"], {"d": OLD[0]}), p.rows(X + 6, Y + 3, ["d"], {"d": OLD[0]}), p.rows(X - 4, Y + 6, ["d", "d"], {"d": OLD[0]}), p.rows(X + 3, Y + 6, ["d", "d"], {"d": OLD[0]})), extra=scarf(("#a8906a", "#dcc79c", "#f3e6c4"), 12.4)))
# ------------------------------------------------------------------ Yusri, ojek
OJ = ("#1f5238", "#2f7a50", "#58a878")
person("driver", MAN, DEEP, BLACK, size=dict(sh=7.4, to=19.6), coat=OJ, arm=[(.3, OJ), (.36, ("#b9b4a4", "#f0ead8", "#ffffff")), (1, OJ)], leg=SLACK, shoe=SANDAL, torso=lambda g, v: (shirt(opened=("#8d8a92", "#cfccd2"), collar="#1f5238")(g, v), g.row(g.top + 8, g.top + 10, "#f0ead8", -9, -2.6 if v == "front" else 1), g.row(g.top + 8, g.top + 10, "#f0ead8", 3 if v == "front" else 9)) if v != "back" else (g.row(g.top + 8, g.top + 10, "#f0ead8"), g.ins([(g.sx - 3, g.top + 3), (g.sx + 3, g.top + 3), (g.sx + 3, g.top + 6), (g.sx - 3, g.top + 6)], "#f0d66a")),
  head=head("man", "calm", "kind", (0, 4), ("#241a1c", "#6b4636"), "#8a4640", extra=helmet, shine=False, **CROP))
# ------------------------------------------------------------------ Laila, photographer
WI = ("#3a1f35", "#6b3a55", "#985f78")
def camera(p, view, g):
    if view == "back": q = Pic(); q.put(limb((g.sx - 5, g.top + 1), (g.sx + 4, g.top + 16), 1.6, 1.6), "#c5402f"); p.over(q); return
    x, y = g.sx + (0 if view == "front" else 5), g.top + 10; q = Pic(); [q.put(limb((g.sx + s * 4, g.top), (x + s * 2.6, y), 1.4, 1.4), "#c5402f") for s in ((-1, 1) if view == "front" else (0,))]; p.over(q); q = Pic(); q.put(mask([(x - 4, y), (x - 1.6, y), (x - 1, y - 1.4), (x + 1.4, y - 1.4), (x + 2, y), (x + 4, y), (x + 4, y + 5.4), (x - 4, y + 5.4)]), "#2b2733"); q.put(limb((x, y + 2.7), (x + .1, y + 2.7), 4, 4), "#7f8aa0"); q.put(limb((x, y + 2.7), (x + .1, y + 2.7), 2, 2), "#1a1a26"); q.a[round(y + 1), round(x + 2.6)] = rgb("#fff6d8") + (255,); q.grow(K); p.over(q)
person("photographer", WOMAN, FAIR, BROWN, size=dict(to=18.6, th=6.6, sn=6.1, hem=3, wa=5, hp=6), lip2="#d98f7c", coat=WI, arm=[(.9, WI), (1, ("#2a1526", "#4d2a40", "#6b3a55"), .4)], leg=JEANS, shoe=("#5a2420", "#a83c32", "#d8675a"), torso=shirt(opened=("#a59c94", "#e6dfd4"), collar="#4d2a40"), after=camera,
  head=head("woman", "lash", "smirk", (0, 3), ("#3a2018", "#8a5a3a"), "#b0504e", red=True,
    front=[(0, -11.8), (-5, -11), (-9, -7.6), (-10, -1), (-10, 6), (-11, 11), (-9, 14, 1), (-7.2, 9), (-7, 2), (-6, -2.4), (-3, -5), (1.6, -8.6, 1), (4, -4.6), (6.6, -1), (7, 5), (7.4, 11), (9, 14.4, 1), (11, 10), (10, 3), (10, -3), (8.8, -8), (4.6, -11.2)],
    side=[(0, -11.8), (-5, -11), (-9, -7.4), (-10.4, 0), (-10.4, 7), (-12, 13), (-9, 15.4, 1), (-6, 13), (-3.8, 14.6, 1), (-3, 8), (-2, 1), (0, -3), (4, -4.8), (6.4, -1.4, 1), (8.8, -3.4), (7.6, -8.4), (4.6, -11)],
    back=[(0, -11.8), (-5, -11), (-9, -7.6), (-10, 0), (-10.6, 8), (-10, 14, 1), (-6, 13), (-3, 16, 1), (0, 13.6), (3, 16, 1), (6, 13), (10, 14.4, 1), (10.6, 8), (10, 0), (9, -7.6), (5, -11)]))
# ------------------------------------------------------------------ Naufal, student
LI = ("#5b4a78", "#8773a8", "#b2a0cc")
def ransel(p, view, g):
    if view == "back": q = Pic(); q.shape([(g.sx - 5.4, g.top + 2), (g.sx + 5.4, g.top + 2), (g.sx + 6, g.top + 15), (g.sx - 6, g.top + 15)], "#3c4a5e"); m = q.a[..., 3] > 0; q.put(m & (XX < g.sx - 3), "#28334a"); q.put(m & (YY == round(g.top + 9)), "#28334a"); q.put(m & (XX > g.sx + 3), "#5f7088"); q.grow(K); p.over(q)
person("student", MAN, FAIR, BLACK, size=dict(sh=6.6, wa=6.4, hp=6.8, aw=5.6, lw=5.6, to=19), coat=LI, arm=[(.92, LI), (1, ("#463960", "#6d5b8c", "#8773a8"), .4)], leg=JEANS, shoe=SNEAK, torso=lambda g, v: (shirt()(g, v), g.row(g.hy + 1.6, g.hy + 6, LI[0]), v == "front" and (g.ins([(g.hx - 4, g.hy - 5), (g.hx + 4.4, g.hy - 5), (g.hx + 5, g.hy - .6), (g.hx - 4.6, g.hy - .6)], LI[0]), [g.t.put(limb((g.sx + s * 1.8, g.top + 2), (g.sx + s * 2, g.top + 7), 1, 1) & g.m, "#efe9f4") for s in (-1, 1)])), after=ransel, item=pages, pose="up",
  head=head("man", "round", "sad", (-1, 3), ("#2e1f1c", "#7a5038"), "#96564a", marks=specs("#6f6682"),
    front=[(0, -12), (-3, -13.4, 1), (-5, -11), (-9, -7.8), (-9.8, -2), (-9, 3, 1), (-7.6, 0), (-6.6, -3), (-4, -2.2, 1), (-2.4, -4), (0, -2.2, 1), (2, -4), (4.6, -2, 1), (6.4, -3.4), (7.6, 0), (9, 3, 1), (9.8, -2), (9, -8), (6, -11), (5, -13, 1), (2, -11.6)],
    side=[(0, -12), (-4, -13, 1), (-5, -11), (-9, -7), (-9.8, -1), (-8, 4.6, 1), (-5, 3), (-3.6, 4.4, 1), (-2.6, 0), (-1, -3.4), (2, -3.6), (4, -1.8, 1), (5.6, -4), (8.8, -2.6, 1), (9, -7), (6.6, -11), (4, -13, 1), (2, -11.6)],
    back=[(0, -12), (-3, -13.4, 1), (-5, -11), (-9.4, -7.6), (-9.8, -1), (-8.4, 4.6, 1), (-6, 4), (-3.6, 7, 1), (-1, 5), (1.6, 7.4, 1), (4, 5), (6.6, 6.4, 1), (8.4, 3), (9.8, -1), (9.4, -7.6), (5, -13, 1), (2, -11.6)]))
# ------------------------------------------------------------------ Wening, archive
BR = ("#4a3530", "#785a48", "#a07f64")
def keys(p, view, g):
    x, y = g.hx + {"front": -4.6, "side": -1, "back": 4.6}[view], g.hy + 1; q = Pic(); q.put(limb((x, y), (x, y + .2), 3, 3), "#cda95a"); q.put(limb((x, y), (x, y + .2), 1.2, 1.2), "#4a3530"); [q.put(limb((x + d, y + 2), (x + d * 1.4, y + 5), 1, 1), c) for d, c in ((-1.2, "#cda95a"), (.2, "#b9c0c6"), (1.6, "#e6c57c"))]; p.over(q)
person("archivist", MAN, OLD, GREY, size=dict(sh=6.6, wa=6.4, hp=6.8, to=19.6, hem=4.6), coat=BR, arm=[(.9, BR), (1, ("#c9bb9d", "#efe6d0", "#ffffff"))], leg=[(1, ("#2b2430", "#453b48", "#5f5262"))], shoe=("#241a18", "#4a3228", "#6f4e3c"), torso=shirt(opened=("#b9ae98", "#e9e0ca"), collar="#5f463a", button=None), trim=keys,
  head=head("man", "soft", "flat", (0, 3), ("#2e2a30", "#6f6876"), "#8f5a4c", marks=specs(),
    front=[(0, -11.4), (-5, -10.8), (-9, -7.4), (-9.6, -1), (-9.2, 4, 1), (-7.6, 1), (-6.8, -3), (-3, -5.4), (3, -6.8, 1), (5.4, -4.6), (7, -2), (7.8, 1), (9.2, 4, 1), (9.6, -1), (9, -7.4), (5, -10.8)],
    side=[(0, -11.4), (-5, -10.6), (-9, -7), (-9.8, 0), (-8, 6, 1), (-5, 4.6), (-3.4, 2), (-2.4, -2), (1, -4.6), (6, -4.8), (8.4, -3.6, 1), (8.4, -7), (5.6, -10.6)],
    back=[(0, -11.4), (-5, -10.8), (-9.2, -7.4), (-9.8, -1), (-8.4, 5, 1), (-4, 6), (4, 6), (8.4, 5, 1), (9.8, -1), (9.2, -7.4), (5, -10.8)]))
# ------------------------------------------------------------------ Rosna, the goats
TE = ("#33474a", "#4f6a62", "#83a08a")
person("keeper", WOMAN, DEEP, BLACK, lap=("#2f3f3a", "#4a6156", "#6b8470"), size=dict(hem=5, hp=6.2, wa=5.4), coat=KHAKI, arm=[(1, KHAKI)], leg=[(1, DEEP)], shoe=SANDAL, torso=lambda g, v: g.row(g.hy - 3, g.hy - 1.4, "#5a3a2c"), skirt=dress(("#2f3f3a", "#4a6156", "#6b8470"), 12.4, 1.6, "#93ab8d", 1), item=crook, pose="stick",
  head=head("woman", "calm", "smirk", (0, 3), ("#2e1f1c", "#7a5038"), "#96504a", ears=False, extra=both(scarf(TE, 12.6), caping)))
# ------------------------------------------------------------------ Dian, the telescope
SK_ = ("#1f2a55", "#33447c", "#5a6fae")
def muffler(p, view, g):
    q = Pic(); y = g.top - 1; o = 0 if view != "side" else 1; q.shape([(g.sx - 5 + o, y - .4), (g.sx + 5 + o, y - .4), (g.sx + 5.4 + o, y + 3), (g.sx - 5.4 + o, y + 3)], "#d8a84e"); m = q.a[..., 3] > 0; q.put(m & (XX < g.sx - 2), "#a87a34")
    if view != "back": q.put(mask([(g.sx + 1.4 + o, y + 2), (g.sx + 4.6 + o, y + 2), (g.sx + 5 + o, y + 11), (g.sx + 2 + o, y + 11)]), "#d8a84e"); q.put(mask([(g.sx + 1.4 + o, y + 8), (g.sx + 5 + o, y + 8), (g.sx + 5 + o, y + 9.4), (g.sx + 1.4 + o, y + 9.4)]), "#f3d690")
    q.grow(K); p.over(q)
def stars_top(g, v): g.row(g.hy + 1, g.hy + 2, SK_[0]); [g.t.a.__setitem__((round(g.top + b), round(g.sx + a)), rgb("#fff0b8") + (255,)) for a, b in ((-4, 9), (-2, 13), (3, 15), (-4, 17), (4, 12)) if g.m[round(g.top + b), round(g.sx + a)]]
person("stars", WOMAN, FAIR, BLACK, size=dict(to=18.6, hem=3.4, wa=5.4, hp=6.2), lip2="#d98f7c", coat=SK_, arm=[(1, SK_)], leg=SLACK, shoe=("#4a3a24", "#8f7446", "#c4a05a"), torso=stars_top, trim=muffler, item=chart, pose="up",
  head=head("woman", "round", "smile", (-1, 2), ("#2b2a4a", "#7a86c8"), "#b0584f", red=True,
    front=[(0, -11.8), (-5, -11), (-9, -7.6), (-9.8, -1), (-9.6, 5), (-8.4, 8.6, 1), (-7, 4), (-6.8, -1.6), (-4.4, -.8, 1), (-2.4, -2.6), (0, -1, 1), (2.4, -2.6), (4.6, -.8, 1), (6.8, -1.6), (7, 4), (8.4, 8.6, 1), (9.6, 5), (9.8, -1), (9, -7.6), (5, -11)],
    side=[(0, -11.8), (-5, -11), (-9, -7.4), (-10, 0), (-9.4, 7), (-6, 8.6, 1), (-2.6, 7.4), (-1.6, 1), (-.6, -2.4), (2, -2.8), (4.4, -.8, 1), (6, -3), (8.6, -1.8, 1), (8.8, -6.6), (5.6, -10.6)],
    back=[(0, -11.8), (-5, -11), (-9.4, -7.4), (-10, 0), (-9.4, 7), (-5, 8.8, 1), (0, 8), (5, 8.8, 1), (9.4, 7), (10, 0), (9.4, -7.4), (5, -11)], behind={"front": [[(6, -10), (10, -14), (13, -11), (11, -7), (7, -6)], [(-6, -10), (-10, -14), (-13, -11), (-11, -7), (-7, -6)]], "side": [[(-5, -9), (-8, -14), (-12, -12), (-11, -7), (-7, -6)]], "back": [[(6, -10), (10, -14), (13, -11), (11, -7), (7, -6)], [(-6, -10), (-10, -14), (-13, -11), (-11, -7), (-7, -6)]]}))
# ------------------------------------------------------------------ Karim, the late post
PO = ("#262b3b", "#434d68", "#66738f")
def satchel(p, view, g):
    x, y = g.hx + {"front": 7.4, "side": -1, "back": -7.4}[view], g.hy - 2; poly(p, [(x - 4.4, y), (x + 4.4, y), (x + 4.6, y + 8), (x - 4.6, y + 8)], LEA[2], hi=LEA[1], him=[(x - 5, y), (x + 5, y), (x + 5, y + 4), (x - 5, y + 4)]); q = Pic(); q.put(mask([(x - 2, y - 2.4), (x + 2.6, y - 2.4), (x + 2.6, y), (x - 2, y)]), "#f3ecdc"); q.put(limb((x, y + 4), (x, y + 4.4), 1.4, 1.4), "#cda95a"); p.over(q)
def rider_top(g, v):
    shirt(collar="#84443a", button="#cda95a")(g, v); a, b = ((g.sx - 5.4, g.top), (g.hx + 6, g.hy)) if v == "front" else ((g.sx + 1, g.top), (g.hx - 1, g.hy)) if v == "side" else ((g.sx + 5.4, g.top), (g.hx - 6, g.hy)); g.strap(a, b, 1.8, LEA[1], LEA[3])
person("rider", MAN, ("#a98678", "#d0b0a0", "#ead2c4"), GREY, size=dict(to=20.2, th=6.8, sn=6.4, sh=7.4, hem=7.4, hp=7.6), coat=PO, arm=[(.84, PO), (.9, ("#84443a", "#ac6656", "#c98676"), .4), (1, PO)], leg=[(1, ("#14161f", "#262b3b", "#3b4358"))], shoe=LEA[:3], torso=rider_top, trim=satchel, 
  head=head("man", "tired", "flat", (-1, 4), ("#4a5a78", "#9fb4d2"), "#8f5a52", stubble="#b9b5be", marks=stache("#d2ced6"),
    front=[(0, -11.6), (-5, -11), (-9, -7.4), (-9.8, -1), (-9.6, 5, 1), (-7.6, 2), (-6.8, -2.4), (-3.4, -5.6), (0, -7, 1), (3.4, -5.6), (6.8, -2.4), (7.6, 2), (9.6, 5, 1), (9.8, -1), (9, -7.4), (5, -11)],
    side=[(0, -11.6), (-5, -10.8), (-9, -7), (-10, 0), (-10, 6), (-7.6, 9, 1), (-4.6, 6), (-3, 2), (-2.4, -2), (1, -4.8), (6, -5), (8.4, -4, 1), (8.4, -7.4), (5.6, -10.8)],
    back=[(0, -11.6), (-5, -11), (-9.2, -7.4), (-10, -1), (-9.4, 6), (-6, 9, 1), (-2, 7.6), (2, 9, 1), (6, 7.6), (9.4, 6), (10, -1), (9.2, -7.4), (5, -11)]))
# ------------------------------------------------------------------ the four at the warung, and Fikri's father
SPIKE = dict(front=[(0, -12), (-3, -14, 1), (-5, -11), (-8.8, -8), (-9, -2), (-8.2, 2.6, 1), (-7.4, -1.6), (-6, -5), (0, -6), (6, -5), (7.4, -1.6), (8.2, 2.6, 1), (9, -2), (8.8, -8), (6, -11.4), (4.4, -14.4, 1), (2, -12)], side=[(0, -12), (-4, -13, 1), (-5, -11), (-8.8, -7), (-9, -1), (-7, 4, 1), (-4.6, 3), (-3, -1), (-1, -4.8), (5, -5.4), (8, -7), (8.6, -12, 1), (5, -11.6), (3, -13.8, 1)], back=[(0, -12), (-3, -14, 1), (-5, -11), (-9.2, -7.6), (-9.2, -1), (-7.4, 4), (0, 5.4), (7.4, 4), (9.2, -1), (9.2, -7.6), (6, -11.4), (4.4, -14.4, 1)])
SIDEP = dict(front=[(0, -11.6), (-5, -11), (-8.8, -7.4), (-9.2, -1), (-8.2, 3, 1), (-7.4, -1), (-6.4, -4), (-3.6, -6.6, 1), (1, -4.4), (5, -3), (7, -3.4), (7.4, -1), (8.2, 3, 1), (9.2, -1), (8.8, -7.4), (5, -11)], side=[(0, -11.6), (-5, -10.8), (-8.8, -7), (-9.2, -1), (-7, 4.4, 1), (-4.6, 3), (-3, -1), (-1, -3.6), (4, -3.4), (8.6, -4, 1), (8.4, -7.6), (5.4, -11)], back=CROP["back"])
MU = ("#9a7a34", "#d3ad50", "#f0d488"); BU = ("#303c59", "#54688c", "#8198b8"); GO = ("#3c4636", "#66704a", "#8f9a68"); PU = ("#4a2f4a", "#7a5077", "#a679a0")
person("fomo", MAN, FAIR, BLACK, size=dict(sh=6.8), coat=MU, arm=[(.44, MU, .5), (1, FAIR)], leg=JEANS, shoe=SNEAK, torso=shirt(), item=phone, pose="up", head=head("man", "round", "small", (-1, 3), ("#2a1c1c", "#7a5038"), "#96564a", **SPIKE))
person("loss", MAN, TAN, BROWN, size=dict(sh=7.4, wa=7.2, hp=7.4), coat=BU, arm=[(.6, BU), (.66, ("#22304a", "#3d4f70", "#54688c"), .5), (1, TAN)], leg=SLACK, shoe=BLK, torso=shirt(collar="#3d4f70", button="#dfe6ee", pocket="#3d4f70"), item=slip, pose="up", head=head("man", "tired", "sad", (-1, 4), ("#2a1c1c", "#6b4636"), "#8a4a40", stubble="#6b4636", **SIDEP))
person("calm", WOMAN, TAN, BLACK, size=dict(hem=7, hp=6.6, wa=5.8), coat=GO, arm=[(1, GO)], leg=SLACK, shoe=SANDAL, torso=lambda g, v: g.row(g.hy + 4, g.hy + 5, GO[0]), item=tea, pose="up", head=head("woman", "soft", "smile", (0, 3), ("#2e1f1c", "#7a5038"), "#a85a50", red=True, ears=False, extra=scarf(("#7a2c30", "#b4504a", "#d97b6c"))))
person("sure", MAN, FAIR, BROWN, size=dict(sh=7, to=19.8), coat=PU, arm=[(1, PU)], leg=[(1, KHAKI)], shoe=("#3a251d", "#6b4532", "#9a6b4b"), torso=shirt(opened=("#b9b4bd", "#f0ecf0"), collar="#5f3d5e"), item=folder, pose="up", head=head("man", "calm", "smirk", (1, 4), ("#2a1c1c", "#6b4636"), "#8f5048", marks=specs("#7a4a3a"), **SIDEP))
def sarung(p, view, g):
    dress(("#33304a", "#565078", "#7a74a0"), 12.6, .8, None, -1)(p, view, g); m = (p.a[..., :3] == rgb("#565078")).all(-1) | (p.a[..., :3] == rgb("#7a74a0")).all(-1); p.a[m & (YY > g.hy) & ((YY - round(g.hy)) % 5 == 0)] = rgb("#a8a0c8") + (255,); p.a[m & ((XX - round(g.hx)) % 5 == 0)] = rgb("#8a82b0") + (255,)
person("dad", MAN, OLD, GREY, lap=("#33304a", "#565078", "#7a74a0"), size=dict(to=19, sh=6.8, wa=6.8), coat=("#b9b2a4", "#ece7dc", "#ffffff"), arm=[(1, ("#b9b2a4", "#ece7dc", "#ffffff"))], leg=[(1, OLD)], shoe=SANDAL, torso=shirt(button="#b9b2a4", collar="#d8d2c4"), skirt=sarung, item=cane, pose="stick", head=head("man", "soft", "kind", (0, 3), ("#2a1c1c", "#5e4036"), "#8a4a40", stubble="#c9c5ce", extra=peci, shine=False, **CROP))
CO_ = ("#4a3a2a", "#8a6a48", "#b08a5e"); RE = ("#3c4636", "#5b6342", "#7f8a5c"); WA = ("#303c59", "#4b5c78", "#7e8791"); SI = ("#6b2430", "#a4483f", "#c96b57")
person("way-puller", MAN, DEEP, BLACK, size=dict(sh=7.4, wa=7, hp=7.2, to=19.4), coat=CO_, arm=[(.42, CO_, .5), (1, DEEP)], leg=SLACK, shoe=SANDAL, torso=shirt(button="#4a3a2a"), trim=towel, head=head("wide", "calm", "flat", (0, 4), ("#241a1c", "#5e4036"), "#7d443c", stubble="#4a3530", extra=cap(("#3f5a4a", "#5f8068", "#86a68a", "#2f4438")), shine=False, **CROP))
person("way-reader", MAN, OLD, GREY, size=dict(to=19, sh=6.8, wa=6.8), coat=RE, arm=[(1, RE)], leg=[(1, ("#2b2430", "#453b48", "#5f5262"))], shoe=SANDAL, torso=shirt(collar="#4a5238", button="#c4b98a"), head=head("man", "soft", "kind", (0, 3), ("#2a1c1c", "#5e4036"), "#8a4a40", stubble="#c9c5ce", marks=specs("#8f7a4a"), extra=peci, shine=False, **CROP))
person("way-waiter", WOMAN, FAIR, BLACK, size=dict(hem=5, hp=6.4, wa=5.4), coat=WA, arm=[(1, WA)], leg=SLACK, shoe=BLK, torso=shirt(button="#aeb6c4"), head=head("woman", "round", "small", (-1, 3), ("#2e1f1c", "#7a5038"), "#a85a50", red=True, ears=False, extra=scarf(("#5b434a", "#8f6a74", "#b9929a"))))
person("way-singer", WOMAN, TAN, BLACK, size=dict(hem=7, hp=6.6, wa=5.8), coat=SI, arm=[(1, SI)], leg=SLACK, shoe=SANDAL, torso=lambda g, v: g.row(g.hy + 4, g.hy + 5, SI[0]), head=head("woman", "calm", "smile", (0, 3), ("#2e1f1c", "#7a5038"), "#a85a50", red=True, ears=False, extra=scarf(("#80613b", "#c4a05a", "#e5cf8b"))))
if __name__ == "__main__":
    L = list(R_.values()); line_up(L[:10], 4).save(HERE / "iterations/warga-01.png"); line_up(L[10:], 4).save(HERE / "iterations/warga-02.png"); near_faces(L, 5, cols=6).save(HERE / "iterations/warga-wajah.png")
