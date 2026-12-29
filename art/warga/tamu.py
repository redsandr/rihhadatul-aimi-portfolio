"""The nine guests. Fan tributes drawn from scratch after looking at how each of
them is really dressed; nothing traced, nothing copied."""
from rig import *
G_ = {}
def person(id, *a, **k): G_[id] = Man(id, *a, **k); return G_[id]
def poly(p, pts, c, soft=False, hi=None, him=None, dk=None, dkm=None):
    q = Pic(); q.shape(pts, c, soft); m = q.a[..., 3] > 0
    if dk: q.put(mask(dkm) & m, dk)
    if hi: q.put(mask(him) & m, hi)
    q.grow(K); p.over(q)
def rod(p, a, b, w0, w1, c, hi=None):
    q = Pic(); q.put(limb(a, b, w0, w1), c); m = q.a[..., 3] > 0
    if hi: q.put(limb((a[0] + w0 * .22, a[1]), (b[0] + w1 * .22, b[1]), w0 * .3, w1 * .3) & m, hi)
    q.grow(K); p.over(q)
LEA = ("#2b1b18", "#4a2f25", "#74503a", "#a8743f")
# ------------------------------------------------------------------ Ciri
BLO = ("#a49c92", "#e2dacd", "#fbf6ea"); CSH = ("#dda792", "#f0c8b2", "#f8dfcf")
def ciri_sword(p, view, g):
    if g.drawn: return
    a, b = {"front": ((g.sx - 7.4, g.top - 3), (g.hx + 7, g.hy + 9)), "side": ((g.sx - 5.6, g.top - 2), (g.hx - 6, g.hy + 11)), "back": ((g.sx + 7.4, g.top - 3), (g.hx - 7, g.hy + 8))}[view]
    n = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); at = lambda f, o=0: (a[0] + u[0] * f - u[1] * o, a[1] + u[1] * f + u[0] * o)
    rod(p, at(0), at(n), 3.2, 2.2, "#7a262b", "#b4483f"); [rod(p, at(n * k, -1), at(n * k, 1), 1.1, 1.1, "#c09a54") for k in (.12, .55)]; rod(p, at(-1), at(-7.6), 1.7, 1.7, LEA[1]); rod(p, at(-1, -3), at(-1, 3), 1.4, 1.4, "#b9c0c6"); rod(p, at(-8.6), at(-8.8), 2.4, 2.4, "#dbe0e3")
def ciri_top(g, view):
    sx, top, hx, hy = g.sx, g.top, g.hx, g.hy
    if view == "front": g.ins([(sx - 3.4, top - 2), (sx + 3.6, top - 2), (sx + 2.4, top + 2.4), (sx, top + 4), (sx - 2.2, top + 2.4)], CSH[1]); g.strap((sx - 5.6, top + 1), (sx + 4, hy - 7), 1.8, LEA[1], LEA[3])
    elif view == "side": g.ins([(sx + 1, top - 2), (sx + 6, top - 2), (sx + 4.6, top + 2.4), (sx + 2.6, top + 3)], CSH[1]); g.strap((sx - 3.6, top + 1), (sx + 3.4, top + 10), 1.6, LEA[1], LEA[3])
    else: g.strap((sx + 5.6, top + 1), (sx - 4, hy - 7), 1.8, LEA[1], LEA[3])
    g.row(hy - 7, hy + 3, LEA[1]); g.row(hy - 7, hy - 6, LEA[3]); g.row(hy - 6, hy - 2, LEA[2], 1.4); g.row(hy - 2, hy - 1, LEA[0]); g.row(hy - 1, hy + 4, "#6a3029"); g.row(hy - 1, hy + 4, "#8a433c", 2)
    if view == "front": [g.t.a.__setitem__((round(hy - 6 + i), round(hx - .6 + i % 2)), rgb("#e0bd74") + (255,)) for i in range(4)]
def ciri_bag(p, view, g):
    if view != "back": x = g.hx + (4.6 if view == "front" else -3.6); poly(p, [(x - 2, g.hy - 1.6), (x + 2, g.hy - 1.6), (x + 2, g.hy + 3), (x - 2, g.hy + 3)], LEA[2], hi=LEA[3], him=[(x - 2, g.hy - 2), (x + 2, g.hy - 2), (x + 2, g.hy), (x - 2, g.hy)])
def ciri_marks(p, view, X, Y, c):
    if view == "front": p.rows(X + 4, Y + 4, ["s.", ".s"], {"s": "#c87f72"})
    elif view == "side": p.rows(X + 4, Y + 4, ["s.", ".s"], {"s": "#d08a7c"})
person("ciri", WOMAN, CSH, ("#8f8b8c", "#c0bbb5", "#e2dcd4", "#fffaf0"), size=dict(to=18.8, th=6.6, sn=6.1), deep="#a06a62", nose="#c98a78", lip2="#e08d82", neck=2.1, coat=BLO, arm=[(.44, BLO, .5), (1, LEA[:3])], palm=LEA[:3], leg=[(.46, ("#23271f", "#383d32", "#4b5144")), (.52, ("#38241b", "#ae7e4c", "#c99a62")), (.74, ("#4d3322", "#80573a", "#9c6e48")), (.8, ("#38241b", "#ae7e4c", "#c99a62")), (1, ("#4d3322", "#80573a", "#9c6e48"))], shoe=("#4d3322", "#80573a", "#ae7e4c"),
  torso=ciri_top, trim=ciri_bag, before=lambda p, v, g: ciri_sword(p, v, g) if v != "back" else None, after=lambda p, v, g: ciri_sword(p, v, g) if v == "back" else None,
  head=head("woman", "lash", "lips", (0, 3), ("#23744a", "#6fd394"), "#b8504e", white="#fffaf4", red=True, browcol="#8d8480", marks=ciri_marks,
    front=[(0, -11.6), (-5, -10.8), (-8.8, -7.6), (-9.6, -2), (-9.2, 3), (-8.4, 8.4, 1), (-7, 3.4), (-6.8, -1), (-4.8, -4.4), (-1.6, -7), (.6, -8, 1), (3, -6), (6, -3), (7, 1.6), (8, 7.4, 1), (9.2, 2.6), (9.6, -2), (8.6, -7.8), (4.6, -11.2), (2.4, -12.8, 1)],
    side=[(0, -11.4), (-4, -11.2), (-8, -8), (-9.6, -3), (-9, 2, 1), (-7, 3), (-4.6, 2.4), (-2.6, .4), (-1.2, -2.4), (1, -4.6), (3.6, -5.2), (5.6, -4), (7.2, -1.6, 1), (8.6, -4.4), (7.6, -8.4), (4, -10.8), (3, -12.8, 1)],
    back=[(0, -11.4), (-5, -10.8), (-9, -7.6), (-9.6, -2), (-8.4, 2.6), (-6.6, 6.4, 1), (-4.6, 4.6), (-2.4, 7.6, 1), (0, 5), (2.4, 7, 1), (4.6, 4.6), (7, 6.4, 1), (8.4, 2.6), (9.6, -2), (9, -7.6), (5, -10.8)],
    behind={"front": [[(1, -14.6), (-3, -13.6), (-4, -10), (5, -10), (5, -13)]], "side": [[(-5, -7), (-8, -10.4), (-11.6, -9.8), (-13.4, -6), (-12, -2.6), (-8, -2), (-5, -3)]]}, over={"side": [[(-2.6, -4), (-.8, -2), (-.6, 2), (-1, 5), (0, 8.4, 1), (-2.4, 6), (-2.8, 2), (-3.4, -1)]], "back": [[(0, -11), (-4, -9.6), (-5, -5.4), (-2.6, -2), (2.6, -2), (5, -5.4), (4, -9.6)]]}))
# ------------------------------------------------------------------ Theresa
DR = ("#3c271d", "#6a4631", "#8a6044"); LIN = ("#b3a68f", "#e6dcc6", "#fbf4e4")
def dress(c, y1, flare, trim=None, y0=-2):
    def f(p, view, g):
        w = g.s.b["hp"] * (1 if view != "side" else .82); hx, hy = g.hx, g.hy; k = wave(2 * (g.walk or 0)) * 1.3 if g.walk is not None else 0; Yb = hy + y1; q = Pic(); q.shape([(hx - w + .6, hy + y0, 1), (hx + w - .6, hy + y0, 1), (hx + w + flare * .55, hy + y1 * .5), (hx + w + flare + max(0, k), Yb, 1), (hx + w * .4, Yb + 1), (hx - w * .4, Yb + 1), (hx - w - flare - max(0, -k), Yb, 1), (hx - w - flare * .55, hy + y1 * .5)], c[1]); m = q.a[..., 3] > 0; ins = lambda z, col: q.put(mask(z) & m, col)
        ins([(hx - w, hy - 3), (hx - w * .4, hy - 3), (hx - w * .7 + k, Yb + 2), (hx - w - flare - 3, Yb + 2)], c[0]); ins([(hx + w * .5, hy - 1), (hx + w, hy - 1), (hx + w + flare + 3, Yb + 2), (hx + w * .8 + k, Yb + 2)], c[2]); ins([(hx + .4, hy + 1), (hx + 1.2, hy + 1), (hx + 2.4 + k, Yb + 2), (hx + .8 + k, Yb + 2)], c[0])
        if trim: q.put(m & (YY == round(Yb) - 2), trim)
        q.put(m & (YY >= round(Yb)), c[0]); q.grow(K); p.over(q)
    return f
def theresa_top(g, view):
    sx, top, hx, hy = g.sx, g.top, g.hx, g.hy; g.row(top + 4.6, hy + 4, DR[1]); g.row(top + 4.6, hy + 4, DR[0], -9, -3.2); g.row(top + 4.6, hy + 4, DR[2], 3)
    if view != "back":
        o = 0 if view == "front" else 2; g.ins([(sx - 3.4 + o, top - 2), (sx + 3.4 + o, top - 2), (sx + 3 + o, top + 6.4), (sx - 3 + o, top + 6.4)], LIN[1]); g.ins([(sx - 2.4 + o, top - 2), (sx + 2.6 + o, top - 2), (sx + 1.4 + o, top + 2), (sx - 1.2 + o, top + 2)], g.who.skin[1]); [g.t.a.__setitem__((round(top + 4), round(sx + o + x)), rgb("#a8483f") + (255,)) for x in (-2, 0, 2)]
        for i in range(4): g.t.a[round(top + 7.6 + i * 2), round(hx + o - (i % 2)):round(hx + o + 2 - (i % 2))] = rgb("#d9cbb0") + (255,)
    g.row(hy - 4, hy - 2.6, "#2a1a14"); g.row(hy - 4, hy - 3, "#b08a4a", 1, 3)
def bun(p, view, x, y, X, Y):
    if view != "back": return
    q = Pic(); q.shape([(x, y - 3.4), (x - 4, y - 2), (x - 5, y + 1.6), (x - 3, y + 5), (x, y + 5.8), (x + 3, y + 5), (x + 5, y + 1.6), (x + 4, y - 2)], "#65432e"); m = q.a[..., 3] > 0; q.put(m & (XX < x - 2.4), "#3d271c"); q.put(mask(lock([(x - 1, y - 2), (x + 2, y - 2), (x + 3, y), (x + 3, y + 3)], 2)) & m, "#8a6040"); q.put(mask(lock([(x - 3, y), (x - 2, y + 3), (x + 1, y + 4), (x + 3, y + 4)], 1.2)) & m, "#3d271c"); q.a[Y - 1, X + 1:X + 3] = rgb("#b98a5c") + (255,); q.grow(K); p.over(q)
person("theresa", WOMAN, ("#d49a7e", "#efc4a4", "#fbdcc2"), ("#3d271c", "#65432e", "#8a6040", "#b98a5c"), lap=DR, size=dict(to=18.2, th=6, sn=5.6, hp=5.6), deep="#a5695a", nose="#c2806a", lip2="#d98f7c", neck=2.1, coat=LIN, arm=[(.72, LIN, .7), (.8, ("#8a3b34", "#a8483f", "#c4685a")), (1, ("#d49a7e", "#efc4a4", "#fbdcc2"))], leg=[(1, ("#3b2a22", "#5a4234", "#6d5140"))], shoe=("#2b1b14", "#4a3022", "#66442f"), torso=theresa_top, skirt=dress(DR, 12.6, 3.4, "#d9cbb0", -3),
  head=head("woman", "soft", "smile", (0, 3), ("#3f6a43", "#86b276"), "#b0584f", white="#fbeee0", red=True,
    front=[(0, -11.2), (-5, -10.4), (-8.8, -6.8), (-9.2, -1), (-8.4, 3.4, 1), (-7.4, -.6), (-5, -4.8), (0, -8.4, 1), (5, -4.8), (7.4, -.6), (8.4, 3.4, 1), (9.2, -1), (8.8, -6.8), (5, -10.4)],
    side=[(1, -11.2), (-4, -10.6), (-8.2, -7.2), (-9.2, -2), (-8, 2.6), (-5, 3.4), (-3.4, 1), (-2, -2.4), (2, -5), (5.6, -5.4), (7.4, -2.8, 1), (8, -6.6), (5.6, -10)],
    back=[(0, -11.2), (-5, -10.4), (-9, -6.8), (-9.4, -1), (-7.4, 3.4), (-3, 5.4), (3, 5.4), (7.4, 3.4), (9.4, -1), (9, -6.8), (5, -10.4)],
    behind={"side": [[(-7, 0), (-10.4, -1), (-13, 1.8), (-12.4, 5.4), (-9, 6.6), (-6, 4.6)]]}, extra=bun, over={"side": [[(-3, -4), (-1.6, -2), (-1.6, 2), (-2.4, 5, 1), (-3.4, 2)]]}))
# ------------------------------------------------------------------ Sebastian
VE = ("#25211f", "#3d3733", "#554d46"); SH = ("#a59a86", "#d8cdb6", "#f0e8d4"); ST = ("#b0785c", "#d29c7a", "#e6b896")
def seb_top(g, view):
    sx, top, hx, hy, w = g.sx, g.top, g.hx, g.hy, g.w; g.row(top + 2, hy + 1.4, VE[1], -w + 1.6, w - 1.4); g.row(top + 2, hy + 1.4, VE[0], -w + 1.6, -w + 4); g.row(top + 2, hy + 1.4, VE[2], w - 3, w - 1.4)
    for x in range(-5, 6, 2): g.t.put(g.m & (XX == round(hx + x)) & (YY > top + 6) & (YY < hy + 1) & (g.t.a[..., 0] == rgb(VE[1])[0]), "#4a433e")
    if view != "back":
        o = 0 if view == "front" else 2.4; g.ins([(sx - 3.4 + o, top - 2), (sx + 3.4 + o, top - 2), (sx + 1 + o, top + 9), (sx - .6 + o, top + 9)], SH[1]); g.ins([(sx - .8 + o, top + 1), (sx + 1.4 + o, top + 1), (sx + 2 + o, top + 8.4), (sx + .6 + o, top + 10.4), (sx - .8 + o, top + 8.4)], "#a02c30"); g.ins([(sx - .8 + o, top + 1), (sx + .2 + o, top + 1), (sx + .2 + o, top + 10), (sx - .8 + o, top + 8.4)], "#6b1f27"); g.ins([(sx - .8 + o, top - 1), (sx + 1.4 + o, top - 1), (sx + .8 + o, top + 1), (sx - .2 + o, top + 1)], ST[1])
    if view == "back": g.strap((sx - 6, top + 2), (sx + 3, top + 10), 1.8, LEA[2], LEA[3]); g.strap((sx + 6, top + 2), (sx - 3, top + 10), 1.8, LEA[2], LEA[3])
    else: g.strap((sx - 5, top), (sx - 5.6, top + 11), 1.9, LEA[2], LEA[3]); view == "front" and g.strap((sx + 5, top), (sx + 5.6, top + 11), 1.9, LEA[2], LEA[3])
    g.row(hy + .4, hy + 2.4, LEA[1]); view != "back" and g.row(hy + .4, hy + 2.4, "#c9b27a", 0, 2); g.row(hy + 2.4, hy + 6, "#3a2f27")
def seb_gun(p, view, g):
    x = g.hx + {"front": -6.4, "side": 0, "back": 6.4}[view]; poly(p, [(x - 1.8, g.hy + 1), (x + 1.8, g.hy + 1), (x + 1.4, g.hy + 7), (x - 1.4, g.hy + 7)], LEA[1], hi="#8b8f98", him=[(x - 1.6, g.hy), (x + 1.6, g.hy), (x + 1.6, g.hy + 2), (x - 1.6, g.hy + 2)])
person("sebastian", MAN, ST, ("#15100f", "#2a1f1b", "#453429", "#6b5340"), size=dict(sh=7.6, wa=6.8, hp=7, to=20.4, th=7, sn=6.6, hem=2.6), deep="#7d5140", nose="#a06a4e", neck=2.9, coat=SH, arm=[(.5, SH, .4), (.57, ("#8d836f", "#bfb49c", "#d8cdb6"), .6), (1, ST)], leg=[(1, ("#2c231d", "#4a3b30", "#5f4d3f"))], shoe=("#1b1310", "#3a2920", "#5a4232"), torso=seb_top, trim=seb_gun,
  head=head("wide", "tired", "flat", (1, 4), ("#2b201b", "#7a5a40"), "#8d4f42", stubble="#b08064",
    front=[(-1, -12), (-5.4, -11.2), (-8.8, -7.8), (-9.2, -3), (-8.6, 2, 1), (-7.6, -1.6), (-6.2, -5), (-2.4, -6.8), (.6, -5.2), (1.6, -1.6, 1), (2.6, -5.4), (5.4, -5.8), (7.4, -2), (8.6, 2, 1), (9.2, -3), (8.8, -8), (6, -11.6), (3, -13.2, 1)],
    side=[(0, -12), (-5, -11), (-8.8, -7), (-9, -1), (-7.4, 4, 1), (-5, 2), (-3.8, 3.8, 1), (-2.6, 0), (-1, -4), (2.4, -5.4), (4, -2.2, 1), (5.4, -5), (8.6, -4.6, 1), (9.2, -8.6), (7.4, -12.4, 1), (4, -11.8)],
    back=[(0, -12), (-5, -11.2), (-9, -7.6), (-9.2, -2), (-7.8, 3), (-5, 5.4, 1), (-2, 4.4), (0, 6, 1), (2.4, 4.4), (5, 5.4, 1), (7.8, 3), (9.2, -2), (9, -7.6), (5.4, -11.6), (2.4, -13, 1)]))
# ------------------------------------------------------------------ Andrew
AS = ("#c5a68e", "#ead3b8", "#f7e6cf"); JU = ("#0f0d13", "#211e27", "#37333f")
def andrew_top(g, view):
    sx, top, hx, hy, w = g.sx, g.top, g.hx, g.hy, g.w; g.row(hy + 1.6, hy + 6, JU[0]); [g.t.put(g.m & (YY >= round(hy + 1.6)) & (XX == round(hx + x)), "#37333f") for x in range(-7, 8, 2)]
    if view != "back": o = 0 if view == "front" else 1.6; g.ins([(sx - 3.8 + o, top - 2), (sx + 3.8 + o, top - 2), (sx + 2.8 + o, top + 2.6), (sx - 2.8 + o, top + 2.6)], JU[2]); g.ins([(sx - 2.4 + o, top - 2), (sx + 2.4 + o, top - 2), (sx + 1.4 + o, top + .8), (sx - 1.4 + o, top + .8)], AS[0]); g.soft([(sx + 1, top + 9), (sx + 4, top + 8), (sx + 5, top + 11), (sx + 2, top + 12)], JU[2])
JE = ("#45434c", "#6f6c76", "#8b8892")
person("andrew", MAN, AS, ("#08070b", "#16131b", "#2a2531", "#4d4656"), size=dict(sh=7, wa=7.2, hp=7.2, to=20, hem=4, aw=6.4, th=6.6, sn=6.2, lw=6), deep="#97766a", nose="#b58c78", neck=2.4, coat=JU, arm=[(.9, JU), (1, ("#0f0d13", "#37333f", "#4a4552"))], leg=[(.42, JE), (.47, ("#c5a68e", "#ead3b8", "#f7e6cf")), (.5, JE), (.53, ("#b59a86", "#ead3b8", "#f7e6cf")), (1, JE)], shoe=("#4a4852", "#8d8a94", "#c4c0c8"), torso=andrew_top,
  head=head("man", "tired", "flat", (-1, 3), ("#2e7a3c", "#7fce74"), "#8d5a52", white="#f3e8da",
    front=[(0, -11.6), (-5, -11), (-9, -7.6), (-10, -2), (-11, 3, 1), (-9, 3), (-8.8, 7.4, 1), (-7.2, 3.4), (-6.6, -.4), (-5, 1.8, 1), (-3.6, -1.6), (-1.2, .8, 1), (0, -2), (2.4, 1.2, 1), (3.6, -1.8), (6, 1.4, 1), (6.8, -.6), (7.4, 4), (8.8, 7.4, 1), (9.4, 3), (11, 2.6, 1), (10, -3), (8.8, -8), (4.6, -11.2)],
    side=[(0, -11.6), (-5, -10.8), (-9, -7), (-10.2, -1), (-11.4, 3, 1), (-9, 3.6), (-9, 8, 1), (-6.4, 6.4), (-5, 9, 1), (-3.4, 5), (-2.4, 1), (-.6, 3.4, 1), (.6, -1), (2.6, 1.2, 1), (4.2, -2), (6.6, .6, 1), (7.4, -2), (9.4, -.4, 1), (9.2, -5), (7, -9.4)],
    back=[(0, -11.6), (-5, -11), (-9, -7.6), (-10, -2), (-11.2, 3, 1), (-9, 3.4), (-8.4, 8, 1), (-6, 6.4), (-4, 9.6, 1), (-1.6, 7), (.6, 10, 1), (2.8, 7), (5, 9.2, 1), (6.6, 6), (8.8, 7.6, 1), (9.2, 3), (11, 2, 1), (10, -3), (8.8, -8), (4.6, -11.2)]))
# ------------------------------------------------------------------ Ashley
BK = ("#0f0d13", "#23202a", "#3c3745")
def ashley_top(g, view):
    sx, top, hx, hy = g.sx, g.top, g.hx, g.hy
    if view != "back": o = 0 if view == "front" else 1.8; g.ins([(sx - 3 + o, top - 2), (sx + 3 + o, top - 2), (sx + 2 + o, top + 1.4), (sx - 2 + o, top + 1.4)], AS[1])
    g.row(hy - 1.6, hy + 4, JE[1]); g.row(hy - 1.6, hy + 4, JE[2], 2.6); g.row(hy - 1.6, hy + 4, JE[0], -9, -3); g.row(hy - 1.6, hy - .4, "#2b2731"); view != "back" and g.row(hy - 1.6, hy - .4, "#c9b27a", 0, 1.4)
def ashley_neck(p, view, g):
    y = round(g.top - 1.2); x = round(g.sx + (0 if view != "side" else 1.4)); p.a[y, x - 2:x + 3] = rgb("#121016") + (255,)
    if view != "back": p.a[y + 1:y + 3, x + (0 if view == "front" else 2)] = rgb("#d8d3dc") + (255,)
person("ashley", WOMAN, AS, ("#08070b", "#17131c", "#2c2634", "#564c60"), size=dict(to=17.4, th=6.4, sn=5.9, sh=5.8, wa=4.4, hp=5.6), deep="#97766a", nose="#b58c78", lip2="#c98a86", neck=2, coat=BK, arm=[(.46, BK), (1, AS)], leg=[(.22, JE), (.46, AS), (1, ("#0f0d13", "#221e28", "#37323f"))], shoe=("#0c0a10", "#1d1922", "#3c3745"), torso=ashley_top, trim=ashley_neck,
  head=head("woman", "sharp", "smirk", (1, 3), ("#a83f82", "#f28ccb"), "#a04f5c", white="#f8ecdf", red=True,
    front=[(0, -11.8), (-3, -11.4), (-5, -14, 1), (-5.6, -10.8), (-9, -7.4), (-9.8, -2), (-9.4, 4), (-8.2, 9, 1), (-7, 3), (-6.6, -1), (-4, -2.4), (-1, -3.4), (1.4, -6.4, 1), (3.6, -3.4), (6.4, -1), (7, 3), (8.2, 9, 1), (9.6, 3), (9.8, -3), (8.8, -8), (4.6, -11.2)],
    side=[(0, -11.8), (-3, -11.4), (-5, -14, 1), (-5.4, -10.8), (-9, -7), (-9.6, -2), (-7, 2), (-4.6, 3), (-3.6, 8.4, 1), (-1.8, 3), (-1, -2), (2, -4), (5.6, -2.8), (7.6, -.4, 1), (8.8, -5), (6.6, -9.6)],
    back=[(0, -11.8), (-3, -11.4), (-5, -14, 1), (-5.6, -10.8), (-9.2, -7.2), (-9.6, -1), (-7.4, 4), (-3, 6), (3, 6), (7.4, 4), (9.6, -1), (9.2, -7.2), (5, -11)],
    behind={"front": [[(6, -8), (11.6, -7.4), (14, -1), (12.8, 7), (14, 13, 1), (10.4, 9.6), (8.6, 2)]], "side": [[(-7, -7), (-12, -6.4), (-14.8, 0), (-13.4, 7), (-15, 14, 1), (-10.4, 10.4), (-8.6, 3)]]}, over={"back": [[(-3, -6), (3, -6), (5, 0), (4, 8), (5, 15, 1), (0, 12), (-3, 14.4, 1), (-4.6, 6), (-5, 0)]]}))
# ------------------------------------------------------------------ Fran
YE = ("#b98426", "#e9bd43", "#fbe08a"); FS = ("#d6b3a2", "#f6e0d1", "#fff2e8")
def fran_top(g, view):
    sx, top, hx, hy = g.sx, g.top, g.hx, g.hy
    if view != "back": o = 0 if view == "front" else 1.4; g.ins([(sx - 4.2 + o, top - 2), (sx + 4.2 + o, top - 2), (sx + 3.4 + o, top + 2.2), (sx + o, top + 1), (sx - 3.4 + o, top + 2.2)], "#fdf6ea"); g.ins([(sx - 1.6 + o, top + 1), (sx + 1.8 + o, top + 1), (sx + 1.2 + o, top + 3), (sx - 1 + o, top + 3)], "#3f8f8a")
    else: g.row(top - 1, top + 1.4, "#fdf6ea")
    g.row(hy - 2.4, hy - 1, YE[0])
stripe = [((i + 1) / 8, ("#c9bfc4", "#f1ebe6", "#ffffff") if i % 2 else ("#1b161f", "#2f2834", "#453c4c")) for i in range(8)]
person("fran", {**GIRL, "th": 5, "sn": 5.2, "to": 13.2}, FS, ("#6b4320", "#a8713a", "#cd9450", "#efc98a"), lap=YE, deep="#b08a7c", nose="#d0a08c", neck=1.9, blush="#eca99a", foot=.86, coat=YE, arm=[(.42, YE, .7), (1, FS)], leg=stripe, shoe=("#2a1a18", "#4d2f28", "#7a4d3c"), torso=fran_top, skirt=dress(YE, 4, 2.2, "#fbe08a", -1.6),
  head=head("child", "round", "small", (1, 2), ("#2f6f8f", "#86cde6"), "#b0605a", white="#ffffff", red=True, browcol="#8a5a2c",
    front=[(0, -11.8), (-6, -10.8), (-10, -6), (-11, 1), (-10.6, 6.6), (-8.6, 8.8, 1), (-7.2, 5), (-7, 0), (-6.8, -2.4, 1), (-3.4, -1.6), (0, -2.4, 1), (3.4, -1.6), (6.8, -2.4, 1), (7, 0), (7.2, 5), (8.6, 8.8, 1), (10.6, 6.6), (11, 1), (10, -6), (6, -10.8)],
    side=[(0, -11.8), (-6, -10.6), (-10.2, -6), (-11, 1), (-10, 7), (-6, 8.8, 1), (-2.4, 8), (-.8, 8.8, 1), (0, 4), (-.2, -1), (3, -1.8), (6.6, -1.4), (8.6, -2.2, 1), (9, -6), (5.6, -10.6)],
    back=[(0, -11.8), (-6, -10.8), (-10, -6), (-11, 1), (-10.4, 7), (-7, 8.8, 1), (-3, 8), (0, 9, 1), (3, 8), (7, 8.8, 1), (10.4, 7), (11, 1), (10, -6), (6, -10.8)]))
# ------------------------------------------------------------------ Cahara
CU = ("#46251c", "#7e4129", "#a75c39"); CK = ("#ab9287", "#d8beac", "#eeddcb"); GL = ("#0f0d12", "#1f1b22", "#3b3540")
def cahara_top(g, view):
    sx, top, hx, hy, w = g.sx, g.top, g.hx, g.hy, g.w
    if view != "side":
        s = 1 if view == "front" else 0
        if s: g.ins([(sx - 3, top - 2), (sx + 3, top - 2), (sx + 2, top + 1.6), (sx - 2, top + 1.6)], CK[1])
        g.t.put(limb((sx, top + 4), (hx, hy - 3), .9, .9) & g.m, CU[0])
        if not s: [g.row(top + y, top + y + 1, CU[0], -4, 5) for y in (6, 11)]
        else: [g.t.put(mask(lock([(sx, top + y), (sx + q * 2.6, top + y + 1.4), (sx + q * 4.6, top + y), (sx + q * 5, top + y - 2.4)], 1)) & g.m, CU[0]) for y in (6, 10) for q in (-1, 1)]
    else: g.ins([(sx + 1.4, top - 2), (sx + 5, top - 2), (sx + 4, top + 1.6), (sx + 2, top + 1.6)], CK[1]); [g.t.put(mask(lock([(sx + 3.4, top + y), (sx + 1.4, top + y + 1.4), (sx - .6, top + y), (sx - 1, top + y - 2)], 1)) & g.m, CU[0]) for y in (6, 10)]
    g.row(hy - 3, hy + 5, "#8d3a26"); g.row(hy - 3, hy + 5, "#5e241d", -9, -3); g.row(hy - 3, hy + 5, "#b4552f", 3); g.row(hy - .8, hy + .2, "#5e241d")
def cahara_wrap(p, view, g):
    k = wave(2 * g.walk) * 1.4 if g.walk is not None else 0; x = g.hx + {"front": -4, "side": -1.4, "back": 4}[view]; y = g.hy + 2; q = Pic(); q.shape([(x - 3, y, 1), (x + 3.4, y, 1), (x + 3.2 + k, y + 9, 1), (x - 3.4 + k, y + 7.6, 1)], "#8d3a26", False); m = q.a[..., 3] > 0; q.put(m & (XX > x + 1), "#b4552f"); q.put(m & (XX < x - 1.6), "#5e241d"); q.put(m & (YY > y + 6) & (XX % 2 == 0), "#d9a45a"); q.grow(K); p.over(q)
def cahara_sword(p, view, g):
    if view == "back" or g.sit: return
    a = (g.hx + (7 if view == "front" else -2), g.hy - 1); b = (a[0] + (5 if view == "front" else -9), a[1] + 14); rod(p, a, b, 2.6, 1.8, "#2a2228", "#5a4a4a"); u = (-.33 if view == "front" else .54, -.9); rod(p, (a[0] + u[0], a[1] + u[1]), (a[0] + u[0] * 5, a[1] + u[1] * 5), 1.5, 1.5, "#74503a"); rod(p, (a[0] - 2.4, a[1] - 1.4), (a[0] + 2.4, a[1] - .2), 1.2, 1.2, "#a9adb6")
person("cahara", MAN, CK, ("#1b1c24", "#323541", "#4d5263", "#8088a0"), size=dict(sh=7.4, wa=6, hp=6.6, to=20, th=6.8, sn=6.4, aw=5.6, lw=6), deep="#7d6460", nose="#9d7d74", neck=2.7, coat=CU, arm=[(.12, CU, .4), (.3, CK), (.36, CU, .3), (.42, CK), (.47, GL, .5), (1, GL)], palm=GL, leg=[(.6, ("#141217", "#262229", "#3b363f")), (.64, ("#0d0b10", "#3b363f", "#524b57")), (1, ("#141217", "#211d24", "#37323b"))], shoe=("#0d0b10", "#211d24", "#453d48"), torso=cahara_top, skirt=cahara_wrap, before=cahara_sword,
  head=head("man", "calm", "smirk", (1, 4), ("#2a2c38", "#6d7390"), "#8d5a52", white="#efe4da",
    front=[(1, -12), (-4, -11.6), (-8.6, -8.6), (-10.4, -3), (-11.4, 1, 1), (-9.4, 2), (-9.2, 6.4, 1), (-7.2, 3), (-6.8, -1), (-4.4, -4), (-1.4, -7, 1), (1, -4), (4, -1.4), (4.8, 2.2, 1), (6.4, -1), (7.2, 3), (8.8, 6.8, 1), (9.6, 2), (11.6, 0, 1), (10.2, -5), (8, -9.4), (4.4, -11.6)],
    side=[(1, -12), (-4, -11.4), (-9, -8), (-10.8, -3), (-12.4, 1, 1), (-9.8, 2), (-10, 6.6, 1), (-7, 5), (-5.4, 7.6, 1), (-3.6, 4), (-2.4, 0), (0, -3), (3.6, -4), (5.2, .4, 1), (7, -2.6), (9.6, -1.4, 1), (9.6, -5.6), (7.4, -10)],
    back=[(1, -12), (-4, -11.6), (-9, -8.4), (-10.4, -3), (-12, 1, 1), (-9.6, 2.4), (-8.8, 7, 1), (-6, 5.4), (-3.6, 8.4, 1), (-1, 6), (1.8, 8.8, 1), (4, 6), (6.6, 7.8, 1), (8.8, 3.4), (11.6, 1, 1), (10.2, -4), (8.4, -9), (4.4, -11.6)]))
# ------------------------------------------------------------------ Guts
IR = ("#2b2c38", "#4b4d5c", "#7d8092", "#b3b7c6"); CLK = ("#0b0a10", "#1a1820", "#2f2c38"); GS = ("#94634c", "#c28c6a", "#dcab86")
def guts_sword(p, view, g):
    if g.drawn: return
    sx, top, hx, hy = g.sx, g.top, g.hx, g.hy; m = {"front": 1, "side": 0, "back": -1}[view]
    a, b = {"front": ((sx + 9, top - 12), (sx - 15, hy + 15)), "side": ((sx - 5, top - 14), (sx - 12, hy + 17)), "back": ((sx - 9, top - 12), (sx + 15, hy + 15))}[view]; n = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); at = lambda f, o=0: (a[0] + u[0] * f - u[1] * o, a[1] + u[1] * f + u[0] * o); w = 5 if view != "side" else 3
    q = Pic(); q.put(mask([at(0, -w), at(0, w), at(n - 7, w), at(n, 0), at(n - 7, -w)]), IR[1]); k = q.a[..., 3] > 0; q.put(mask([at(0, 1), at(0, w), at(n - 7, w), at(n, 0)]) & k, IR[2]); q.put(mask([at(0, w - 1.4), at(0, w), at(n - 7, w), at(n - 7, w - 1.4)]) & k, IR[3]); q.put(mask([at(6, -1), at(6, 0), at(n - 9, 0), at(n - 9, -1)]) & k, IR[0]); q.grow(K); p.over(q)
    rod(p, at(-1, -w - .6), at(-1, w + .6), 2.4, 2.4, IR[0], IR[2]); rod(p, at(-2), at(-12), 2.6, 2.6, "#5e564e", "#93887a"); rod(p, at(-13), at(-13.4), 3.4, 3.4, IR[2])
def guts_cloak(p, view, g):
    """Behind him from the front, over the near arm from the side, over everything from behind."""
    sx, top, hx, hy, w = g.sx, g.top, g.hx, g.hy, g.s.b["sh"]; k = wave(2 * g.walk + .1) * 1.8 if g.walk is not None else 0; Yb = GY - 5
    pts = {"front": [(sx - w - 1, top + 1), (sx + w + 1, top + 1), (hx + w + 5, hy), (hx + w + 7, Yb, 1), (hx + w + 2, Yb - 2, 1), (hx + 2, Yb - 4), (hx - w - 3, Yb - 2, 1), (hx - w - 7, Yb + 1, 1), (hx - w - 5, hy)],
      "side": [(sx + 2, top - 1), (sx - 5, top + 1), (hx - 8, hy - 6), (hx - 11 - k, Yb - 3), (hx - 13 - k, Yb + 1, 1), (hx - 7 - k, Yb - 2, 1), (hx - 3 - k * .5, Yb + 1, 1), (hx - .4, Yb - 4, 1), (hx + .6, hy)],
      "back": [(sx - 4, top - 1), (sx + 4, top - 1), (sx + w + 1, top + 4), (hx + w + 4, hy), (hx + w + 6 + k, Yb, 1), (hx + 6 + k, Yb - 3, 1), (hx + 2 + k, Yb + 1, 1), (hx - 3 + k, Yb - 3, 1), (hx - w - 6 + k, Yb + 1, 1), (hx - w - 4, hy), (sx - w - 1, top + 4)]}[view]
    q = Pic(); q.shape(pts, CLK[1]); m = q.a[..., 3] > 0
    if view == "front": q.put(m & (abs(XX - hx) < w + 1), CLK[0])
    for i, x in enumerate({"front": (-w - 3, w + 3), "side": (-9, -5, -2), "back": (-8, -3, 3, 8)}[view]): q.put(mask(lock([(sx + x * .6, top + 4), (sx + x * .8, hy - 6), (hx + x, hy + 4), (hx + x * 1.1 + k, Yb + 1)], 2)) & m, CLK[2] if i % 2 or view == "front" and x > 0 else CLK[0])
    q.grow(K); p.over(q)
def guts_top(g, view):
    sx, top, hx, hy, w = g.sx, g.top, g.hx, g.hy, g.w
    if view == "back": return
    g.ins([(sx - w, top + 3), (sx + w, top + 3), (hx + w, hy - 5), (hx - w, hy - 5)], "#26232c"); g.ins([(sx - w, top + 3), (sx - w * .4, top + 3), (hx - w * .4, hy - 5), (hx - w, hy - 5)], "#19171e")
    g.strap((sx - w + 1, top + 4), (hx + w - 2, hy - 5), 3, LEA[1], LEA[2])
    for i in range(4): x, y = sx - w + 3.4 + i * 3.2, top + 5.4 + i * 2.8; g.t.put(limb((x, y - 1.6), (x + .4, y + 1.6), 1.1, .8) & g.m, IR[3])
    g.row(hy - 3, hy, LEA[1]); g.row(hy - 3, hy - 2, LEA[2]); g.row(hy - 3, hy, IR[2], 0, 2)
def guts_over(p, view, g):
    sx, top, w = g.sx, g.top, g.s.b["sh"]
    if view == "front":
        q = Pic(); q.shape([(sx - 4.6, top - .2), (sx, top + 1.8), (sx + 4.6, top - .2), (sx + w + .8, top + 1.8), (sx + w + 2, top + 5, 1), (sx + 4, top + 4), (sx, top + 6), (sx - 4, top + 4), (sx - w - 2, top + 5, 1), (sx - w - .8, top + 1.8)], CLK[1]); m = q.a[..., 3] > 0; q.put(m & (XX > sx + 4), CLK[2]); q.grow(K); p.over(q)
    elif view == "side": guts_cloak(p, "side", g); poly(p, [(sx - 5, top - 1), (sx + 3, top - 2.4), (sx + 6, top + 2), (sx + 4, top + 5), (sx - 6, top + 6)], CLK[1], True, CLK[2], [(sx - 1, top - 3), (sx + 6, top - 2), (sx + 6, top + 2), (sx + 1, top + 1)])
    else: guts_cloak(p, "back", g); guts_sword(p, "back", g)
def guts_marks(p, view, X, Y, c):
    """His right eye is shut for good; the left one is his. Facing left he has to be drawn, not mirrored."""
    c = {"s": "#8a5442", "f": GS[1], "g": GS[0], "k": K}
    if view == "front": p.rows(X - 6, Y + 1, ["ffff", "ffsf", "kkkf", "fgsg"], c); p.rows(X - 4, Y - 1, ["s", "s"], c); p.rows(X - 2, Y + 4, ["ss.ss"], c)
    elif view == "side": p.rows(X + 2, Y + 1, ["ffff", "ffsf", "kkkk", "fgsg"], c); p.rows(X + 4, Y - 1, ["s", "s"], c); p.rows(X + 5, Y + 5, ["s"], c)
IRON = [(.5, ("#0f0d12", "#1f1c25", "#332f3b")), (.56, (IR[0], IR[2], IR[3]), .7), (.86, IR[:3], .3), (1, (IR[0], IR[2], IR[3]), .6)]
person("guts", MAN, GS, ("#09080c", "#17151c", "#2a2731", "#565266"), size=dict(sh=9.6, wa=8.2, hp=8.4, to=24.4, th=10, sn=9.6, aw=7.6, lw=7.8, hs=4.4, side=6.8, ua=9, fa=8, hem=3), deep="#6d4639", nose="#8f5a45", neck=3.8, foot=1.12, coat=("#121016", "#1f1c25", "#332f3b"), arm=[(.4, ("#0f0d12", "#1f1c25", "#332f3b")), (.62, GS), (1, LEA[:3])], armfar=IRON, palm=GS, palmfar=IR[:3], leg=[(.44, ("#131117", "#231f29", "#37323f")), (.52, (IR[0], IR[2], IR[3]), .5), (1, IR[:3])], shoe=(IR[0], IR[1], IR[2]), torso=guts_top,
  before=lambda p, v, g: (v != "back" and guts_sword(p, v, g), v == "front" and guts_cloak(p, v, g)), after=guts_over,
  head=head("wide", "stern", "grim", (2, 4), ("#1a1416", "#6b5048"), "#7a4a3e", marks=guts_marks, white="#ead2bf",
    front=[(0, -13, 1), (-2, -11), (-5, -13.2, 1), (-6, -10.4), (-9.6, -10.6, 1), (-8.8, -7), (-10.6, -4.6, 1), (-8.8, -3), (-8.4, 1.4, 1), (-7.4, -2), (-5.8, -5.4), (-3.8, -3.6, 1), (-2, -6), (0, -3.4, 1), (1.6, -6), (4, -4, 1), (5.6, -5.6), (7.4, -2), (8.4, 1.4, 1), (8.8, -3), (10.8, -5, 1), (8.8, -7.4), (9.6, -11, 1), (6, -10.6), (4.4, -13.6, 1), (2, -11.2)],
    side=[(1, -12.4, 1), (-1, -11), (-4, -13.4, 1), (-5.4, -10.4), (-9.4, -11.2, 1), (-8.8, -7), (-11.2, -4.6, 1), (-8.8, -2), (-8.6, 3, 1), (-5.4, 2.4), (-4, 4.6, 1), (-2.6, 0), (-1, -4), (2.6, -5.4), (4.6, -3.2, 1), (6.4, -5.6), (9.4, -4.4, 1), (8.6, -7.6), (10.4, -10.4, 1), (6.6, -10.6), (5, -13.6, 1), (2.4, -11.4)],
    back=[(0, -13, 1), (-2, -11), (-5, -13.2, 1), (-6, -10.4), (-9.6, -10.6, 1), (-9, -7), (-11, -4, 1), (-9, -1.6), (-9, 3.4, 1), (-6, 2.6), (-4.4, 5.6, 1), (-2, 3.4), (0, 6, 1), (2, 3.4), (4.4, 5.6, 1), (6, 2.6), (9, 3.4, 1), (9, -1.6), (11, -4, 1), (9, -7), (9.6, -11, 1), (6, -10.6), (4.4, -13.6, 1), (2, -11.2)]))
# ------------------------------------------------------------------ Tenma
CO = ("#33382f", "#545a4c", "#737a67"); TS = ("#bd8a6c", "#e2b592", "#f3d0b0"); BE = ("#a59667", "#d3c48e", "#ebe0b4"); GT = ("#23242b", "#393b45", "#4e515d")
def tenma_top(g, view):
    sx, top, hx, hy, w = g.sx, g.top, g.hx, g.hy, g.w
    if view == "front":
        g.ins([(sx - 2.8, top - 2), (sx + 3, top - 2), (hx + 2.6, hy + 1), (hx - 2.2, hy + 1)], BE[1]); g.ins([(sx - 2.8, top - 2), (sx - 1.2, top - 2), (hx - .8, hy + 1), (hx - 2.2, hy + 1)], BE[0]); g.ins([(sx - 1.4, top - 2), (sx + 1.6, top - 2), (sx + .2, top + 2)], TS[1]); g.ins([(hx - 2.4, hy + .6), (hx + 2.8, hy + .6), (hx + 3.4, hy + 14), (hx - 3, hy + 14)], GT[0]); g.row(hy - .4, hy + .8, LEA[1], -2.2, 2.8)
        for q in (-1, 1): g.ins([(sx + q * 2, top - 2), (sx + q * 5.4, top - 1), (sx + q * 5, top + 5), (sx + q * 2.4, top + 9)], CO[2] if q > 0 else CO[1]); g.t.put(limb((sx + q * 5, top + 4.4), (sx + q * 2.6, top + 9), 1, 1) & g.m, CO[0])
    elif view == "side": g.ins([(sx + 2, top - 2), (sx + 7, top - 2), (hx + 7, hy + 1), (hx + 3.2, hy + 1)], BE[1]); g.ins([(hx + 3, hy + .6), (hx + 8, hy + .6), (hx + 8, hy + 14), (hx + 3.6, hy + 14)], GT[0]); g.ins([(sx, top - 2), (sx + 2.6, top - 2), (sx + 3, top + 7), (sx + .8, top + 5)], CO[2])
    else: g.ins([(hx - .4, hy + 1), (hx + .6, hy + 1), (hx + .8, hy + 14), (hx - .8, hy + 14)], CO[0]); g.row(top - 1, top + 1.2, CO[2], -4, 4)
    a, b = {"front": ((sx + 5.6, top), (hx - 6.4, hy + 1)), "side": ((sx + 1, top), (hx - 2.6, hy + 2)), "back": ((sx - 5.6, top), (hx + 6.4, hy + 1))}[view]; g.strap(a, b, 1.7, LEA[1], LEA[2])
def tenma_bag(p, view, g):
    x, y = g.hx + {"front": -8, "side": -4, "back": 8}[view], g.hy + 1; poly(p, [(x - 3.4, y), (x + 3.4, y), (x + 3.6, y + 7), (x - 3.6, y + 7)], LEA[2], hi=LEA[1], him=[(x - 4, y), (x + 4, y), (x + 4, y + 3), (x - 4, y + 3)]); q = Pic(); q.put(limb((x, y + 3), (x, y + 3.6), 1.2, 1.2), "#c9b27a"); p.over(q)
person("tenma", MAN, TS, ("#0c0a0e", "#1a161c", "#302a33", "#5a5060"), size=dict(to=20.2, th=6.8, sn=6.4, sh=7.2, wa=6.8, hp=7.6, hem=9.4), deep="#85594f", nose="#a87058", neck=2.5, coat=CO, arm=[(1, CO)], leg=[(1, GT)], shoe=("#17120f", "#33281f", "#524233"), torso=tenma_top, trim=tenma_bag,
  head=head("man", "tired", "flat", (-1, 3), ("#2a1f1c", "#6b5040"), "#96594c", stubble="#cc9f80",
    front=[(0, -11.8), (-5, -11), (-9, -7.6), (-10, -1), (-10.4, 6), (-10, 12, 1), (-7.6, 8.6), (-7.2, 2), (-6.4, -2), (-3.6, -5), (-.6, -8.4, 1), (1.4, -4.6), (2.2, .4, 1), (4, -3.4), (6.4, -1), (7.2, 3), (7.8, 9), (10, 12.4, 1), (10.4, 5), (10, -2), (8.8, -8), (4.6, -11.2)],
    side=[(0, -11.8), (-5, -11), (-9, -7.4), (-10, 0), (-10.6, 7), (-9.6, 12.4, 1), (-6, 10.4), (-3.6, 12, 1), (-2.2, 6), (-1.6, 0), (1, -3), (3.4, -4.4), (5, .8, 1), (6.8, -2.4), (9, -1.4, 1), (9.2, -5.6), (7, -9.8)],
    back=[(0, -11.8), (-5, -11), (-9, -7.6), (-10, 0), (-10.4, 7), (-9, 12.4, 1), (-5.6, 10.4), (-3, 13, 1), (0, 10.8), (3, 13.2, 1), (5.6, 10.4), (9, 12.6, 1), (10.4, 7), (10, 0), (9, -7.6), (5, -11)]))
# ------------------------------------------------------------------ Henry, only ever seen on a television
HJ = ("#2c3d52", "#476079", "#6a86a0"); HL = ("#b0a184", "#ddd0b2", "#f3ead2"); HS = ("#bb7f60", "#e0ab87", "#f0c9a6"); HB = ("#3a2a1e", "#5e4630", "#785c40")
def henry_top(g, view):
    sx, top, hx, hy, w = g.sx, g.top, g.hx, g.hy, g.w
    # Quilted: a seam every other pixel, and the light on one side of him.
    [g.t.put(g.m & (XX == round(hx + x)) & (YY > top + 3), HJ[0]) for x in range(-7, 8, 3)]; g.row(top + 3, hy + 3, HJ[2], w - 2.4, w)
    if view != "back":
        o = 0 if view == "front" else 2; g.ins([(sx - 3.4 + o, top - 2), (sx + 3.6 + o, top - 2), (sx + 1 + o, top + 6), (sx - .6 + o, top + 6)], HL[1]); g.ins([(sx - 1.8 + o, top - 2), (sx + 2 + o, top - 2), (sx + .2 + o, top + 2.4)], HS[1])
        for i in range(3): g.t.a[round(top + 7.6 + i * 2.4), round(hx + o * .5 - 1):round(hx + o * .5 + 1)] = rgb("#e6dcc0") + (255,)
    else: g.row(top - 1, top + .6, HL[1], -4, 4)
    g.row(hy - 3, hy - .6, LEA[1]); g.row(hy - 3, hy - 2, LEA[2]); view != "back" and g.row(hy - 3, hy - .6, "#c9a45a", 0, 2)
def henry_bag(p, view, g):
    x, y = g.hx + {"front": 5, "side": -3, "back": -5}[view], g.hy - 1; poly(p, [(x - 2.4, y), (x + 2.4, y), (x + 2.8, y + 5.4), (x - 2.8, y + 5.4)], LEA[2], hi=LEA[3], him=[(x - 3, y - 1), (x + 3, y - 1), (x + 3, y + 1.6), (x - 3, y + 1.6)])
person("henry", MAN, HS, ("#3b2417", "#623e27", "#86583a", "#ab7a52"), size=dict(sh=7.4, wa=6.6, hp=7, to=20, th=6.8, sn=6.4, hem=4.4), deep="#8a5844", nose="#a86c50", neck=2.8, coat=HJ, arm=[(.72, HL, .6), (.8, ("#8d7f66", "#b9ab8c", "#d6c9aa"), .8), (1, HS)], leg=[(.56, HB), (.62, ("#2b1b18", "#74503a", "#a8743f")), (1, LEA[:3])], shoe=("#1f1411", "#4a2f25", "#74503a"), torso=henry_top, trim=henry_bag,
  head=head("man", "calm", "flat", (1, 3), ("#35506b", "#8fb4d0"), "#96594a", stubble="#c48f6c", white="#f6eadb",
    front=[(-1, -11.8), (-5.4, -11), (-8.8, -7.6), (-9.2, -3), (-8.6, 1.6, 1), (-7.4, -2), (-5.6, -4.4), (-3.4, -3.4, 1), (-1.4, -5.6), (1, -4, 1), (3, -5.8), (5.4, -4.4), (7.2, -2), (8.6, 1.6, 1), (9.2, -3), (8.8, -8), (6.4, -11.4, 1), (4, -11.6), (1.6, -13, 1)],
    side=[(0, -11.8), (-5, -10.9), (-8.8, -7), (-9.2, -1.6), (-8.4, 2.6, 1), (-6, 2), (-4.4, 3.4, 1), (-2.8, -.4), (-1, -3.6), (2, -5), (4, -3.4, 1), (6, -5), (8.6, -4, 1), (9, -8), (6.8, -11.4, 1), (3.6, -11.6)],
    back=[(0, -11.8), (-5, -11), (-9, -7.6), (-9.4, -2), (-8, 2.6), (-5.4, 4.6, 1), (-2.6, 3.8), (0, 5.4, 1), (2.6, 3.8), (5.4, 4.6, 1), (8, 2.6), (9.4, -2), (9, -7.6), (5.2, -11.4), (2, -12.8, 1)]))
if __name__ == "__main__":
    line_up(list(G_.values()), 4).save(HERE / "iterations/tamu-01.png"); near_faces(list(G_.values()), 6, cols=5).save(HERE / "iterations/tamu-wajah.png")
