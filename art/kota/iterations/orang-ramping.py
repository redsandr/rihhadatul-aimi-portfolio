"""The people, slim: 60 px tall, head 17, body 18, legs 24. One skeleton for
everybody; hands and feet are targets, and the joints find their own way."""
import math, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sebas"))
import build as B, face as F
from build import Pic, mask, spline, lock, limb, down, rgb, K, SK, SD, SDD, NOSE, H0, H1, H2, H3, H4, np
from gerak import *
from PIL import Image
CW, CH, GY, MX = 84, 100, 95, 40
TH, SH_, UA, FA = 10.8, 10.6, 8.4, 8.0
def new(): F.SIZE[:] = [CW, CH]; return Pic()
def ik(a, b, l1, l2, bend):
    dx, dy = b[0] - a[0], b[1] - a[1]; d = max(.01, min(math.hypot(dx, dy), l1 + l2 - .05)); t = math.atan2(dy, dx); q = math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))); j = (a[0] + math.cos(t - bend * q) * l1, a[1] + math.sin(t - bend * q) * l1); return j, (a[0] + math.cos(t) * d, a[1] + math.sin(t) * d)
def part(p, m, c, hi=None, him=None):
    q = Pic(); q.put(m, c)
    if hi: q.put(him & m, hi)
    q.grow(K); p.over(q)
def shoe(p, a, pitch, c, sole, hi=None, n=1.0):
    r = math.radians(pitch); cs, sn = math.cos(r), math.sin(r); at = lambda x, y: (a[0] + x * cs - y * sn, a[1] + x * sn + y * cs)
    q = Pic(); q.put(mask([at(*v) for v in ((-2.3, -2), (1.7, -2), (3 * n, -.2), (5 * n, .8), (5.2 * n, 2.4), (-2.6, 2.4))]), c); m = q.a[..., 3] > 0
    if hi: q.put(mask([at(*v) for v in ((-1, -2), (1.7, -2), (2.6, -.6), (-1, -.8))]) & m, hi)
    q.put(mask([at(*v) for v in ((-2.8, 1.9), (5.4 * n, 1.9), (5.4 * n, 3), (-2.8, 3))]) & m, sole); q.grow(K); p.over(q)
def leg(p, hip, f, near, cols, boot=None, w=5.2):
    """f: where the foot is (x from the hip line, lift, pitch)."""
    x, lift, pitch = f; r = math.radians(pitch); a = (MX + x - math.sin(r) * 1.2, GY - 2.6 - lift - max(0, math.sin(r)) * 2.2); k, a = ik(hip, a, TH, SH_, 1); c, hi, dk = cols; shoe(p, a, pitch, *( (boot[1], boot[0], boot[2]) if boot else (B.S1_ if near else B.S0, "#1a1216", B.S2_ if near else None)), n=.92 if boot else 1)
    q = Pic(); q.put(limb(hip, k, w, w - 1.1) | limb(k, (a[0], a[1] - .4), w - 1.2, w - 2), c if near else dk); m = q.a[..., 3] > 0
    if near: q.put(limb((hip[0] + 1.2, hip[1]), (k[0] + 1, k[1]), 1.5, 1.2) & m, hi)
    q.grow(K); p.over(q)
    if boot:                                                # to the knee, two buckles, narrow at the ankle
        t = lambda s: (k[0] + (a[0] - k[0]) * s, k[1] + (a[1] - k[1]) * s); q = Pic(); q.put(limb(t(.08), t(1), 5, 3.9), boot[1] if near else boot[0]); m = q.a[..., 3] > 0
        if near: q.put(limb((t(.1)[0] + 1.1, t(.1)[1]), (t(.95)[0] + .8, t(.95)[1]), 1.3, 1) & m, boot[2])
        for s in (.06, .42, .72): q.put(limb((t(s)[0] - 3, t(s)[1]), (t(s)[0] + 3, t(s)[1]), 1, 1) & m, boot[3])
        q.grow(K); p.over(q)
def arm(p, sh, hand, cloth, skin, bend=-1, w=4.4, glove=None, bare=False, hi=None):
    e, h = ik(sh, hand, UA, FA, bend); t = math.atan2(h[1] - e[1], h[0] - e[0]); tip = (h[0] + math.cos(t) * .9, h[1] + math.sin(t) * .9)
    q = Pic(); q.put(limb(h, tip, 3, 2.8), glove or skin); q.grow(K); p.over(q); fore = glove or (skin if bare else cloth); cut = (e[0] + (h[0] - e[0]) * .82, e[1] + (h[1] - e[1]) * .82) if not glove else h
    q = Pic(); q.put(limb(e, cut, w - .5, w - 1.3 if not bare else 3), fore); q.grow(K); p.over(q); q = Pic(); q.put(limb(sh, e, w + .3, w), cloth); m = q.a[..., 3] > 0
    if hi: q.put(limb((sh[0] + 1, sh[1]), (e[0] + .8, e[1] - .4), 1.5, 1.2) & m, hi)
    q.grow(K); p.over(q)
    if not glove and not bare: q = Pic(); q.put(limb(e, (e[0] + (h[0] - e[0]) * .3, e[1] + (h[1] - e[1]) * .3), w - 1, w - 1.4), fore); p.over(q)
    return h
Z = .84                                                     # the head he approved, a size smaller
def at_(x, y, z=Z): return lambda q: [(x + a * z, y + b * z, *r) for a, b, *r in q]
# ------------------------------------------------------------------ Sebas
def head_sebas(p, x, y, blink=0, lag=0):
    at = at_(x, y); L = lambda q: at([(a - lag * max(0, (-a - 3) / 9), b, *r) for a, b, *r in q])
    n = Pic(); n.shape(at([(-2.6, 5, 1), (2.4, 5, 1), (2.6, 14, 1), (-2.6, 14, 1)]), SDD, False); n.grow(K); p.over(n)
    q = Pic(); q.shape(L([(-9, -2), (-2, 0), (-1.6, 6), (-3.4, 9.4, 1), (-5, 7), (-8, 6)]), H0); q.grow(K); p.over(q)
    f = Pic(); f.shape(at([(-6, -6), (1, -9), (7, -5), (7.4, 0), (7.2, 2.4), (8.6, 4.4), (7.2, 5.6), (6.8, 7.8), (5, 9.8), (2, 9.4), (-2, 6.4), (-5, 3)]), SK); m = f.a[..., 3] > 0; f.put(mask(spline(at([(-5, 0), (0, 3), (3, 10), (-3, 9)]))) & m, SD); f.grow(K); p.over(f)
    e = Pic(); e.put(limb(*at([(-1.8, 1.8), (-1.8, 3.8)]), 2.8, 2.2), SK); e.grow(SDD); p.over(e)
    X, Y = round(x), round(y); c = {"k": K, "w": "#ecd2bf", "i": "#2a2230", "d": SD, "m": "#8d4c48"}; p.rows(X + 2, Y + 1, ["....", "kkkk", ".dd."] if blink else ["kkkk", ".wii", ".wii"], c); p.rows(X + 3, Y + 6, ["mmm"], c)
    t = Pic(); t.shape(L([(0, -11.4), (-3, -12.8, 1), (-5, -10.4), (-9, -8), (-10.4, -2.6), (-12.4, -.4, 1), (-10, 1.4), (-10.6, 5, 1), (-7.4, 5), (-6, 8.4, 1), (-3.4, 5), (-2.6, .6), (-.4, 0), (.6, 3.8, 1), (1.6, -.8), (4.2, -3), (5, -.4, 1), (6.4, -3), (8.8, -.8, 1), (9.4, -4), (11.4, -5, 1), (8.6, -8.4), (4, -11), (2.6, -12.8, 1)]), H1); w = t.a[..., 3] > 0
    t.put(mask(spline(L([(-13, -4), (-8, -8), (-7, 0), (-6, 10), (-13, 8)]))) & w, H0)
    for q, z in (([(0, -10), (-5, -8), (-5, -3), (-1, 0)], 3.2), ([(3, -10), (7, -8), (8, -5), (6, -1)], 2.6)): t.put(mask(lock(L(q), z)) & w, H2)
    for q in ([(1, -11), (-2, -8), (0, -4), (1, 3)], [(3, -10), (5, -7), (4, -4), (6, 0)]): t.put(mask(lock(L(q), 1.1)) & w, H0)
    for a, b, z in ((-5, -5, 2), (-2, -6, 1), (4, -6, 2)): t.a[Y + b, X + a:X + a + z] = rgb(H4) + (255,)
    t.grow(K); p.over(t)
def umbrella(p, hand, tilt=0):
    r = math.radians(tilt); up = lambda s, d=0: (hand[0] + math.sin(r) * s + math.cos(r) * d, hand[1] - math.cos(r) * s + math.sin(r) * d); q = Pic(); q.put(limb(up(-3), up(33), 1, 1), "#8f8a8c"); p.over(q); at = lambda v: [(*up(30 - b, a), *c) for a, b, *c in v]
    q = Pic(); q.shape(at([(0, -9), (-10, -6.6), (-18, -.6), (-20, 3.6, 1), (-14, 1.8), (-7, 3.6, 1), (0, 1.8), (7, 3.6, 1), (14, 1.8), (20, 3.6, 1), (18, -.6), (10, -6.6)]), "#33405a"); m = q.a[..., 3] > 0; ins = lambda s, c: q.put(mask(s) & m, c)
    ins(spline(at([(0, -10), (-11, -8), (-22, 5), (-9, 5), (-5, -4)])), "#26304a"); ins(spline(at([(1, -10), (5, -4), (8, 5), (22, 5), (12, -8)])), "#465875"); ins(lock(at([(3, -8.4), (10, -6), (15, -2), (18, 1.6)]), 1.4), "#7587a2")
    for a in (-7, 7): ins(lock(at([(0, -9), (a * .5, -6), (a * .9, -2), (a, 4)]), 1), "#1c2436")
    q.grow(K); q.put(limb(up(39), up(41), 1, 1), "#8f8a8c"); p.over(q)
def sebas(g=None, breath=0, blink=0, tilt=0, nod=0, flow=0, turn=0):
    g = g or gait(0, 0); p = new(); hy = GY - 23.6 - g["bob"] + .6; hx = MX; lean = g["lean"]; top = hy - 18.2 - breath; sx = hx + lean; J = B
    cols = (J.P1, J.P2, J.P0); arm(p, (sx + 1.4, top + 3.4), (sx + 1.6 + 6.4 * -g["swing"], hy - 1.5 + abs(g["swing"]) * -1), J.J0, SD, 1)
    leg(p, (hx + .8, hy), g["feet"][1], False, cols); leg(p, (hx - .4, hy), g["feet"][0], True, cols)
    t = Pic(); fl = flow * 1.6; t.shape([(sx - 4.4, top + 2.6), (sx - 1.8, top - .4), (sx + 2.6, top - .2), (sx + 4.8, top + 3), (hx + 4.4, hy - 5), (hx + 4.8 - fl * .4, hy + 4, 1), (hx - .5, hy + 4.6), (hx - 5 - fl, hy + 4.2, 1), (hx - 4.4, hy - 6)], J.J1); m = t.a[..., 3] > 0; ins = lambda q, c: t.put(mask(q) & m, c)
    ins([(sx + 1.2, top - 2), (sx + 6, top - 2), (hx + 6, hy + 1.6), (hx + 2.4, hy + 1.6)], J.G1); ins([(sx + 1.2, top - 2), (sx + 2.2, top - 2), (hx + 3.2, hy + 1.6), (hx + 2.4, hy + 1.6)], J.G0); ins([(hx + 2.2, hy + 1), (hx + 6, hy + 1), (hx + 6, hy + 6), (hx + 2.6, hy + 6)], J.P0); ins([(sx - .4, top - 2), (sx + 1.4, top - 2), (hx + 2.6 - fl * .3, hy + 5), (hx + 1 - fl * .3, hy + 5)], J.J3); ins([(sx - 6, top), (sx - 2.8, top), (hx - 2.8 - fl * .5, hy + 5), (hx - 8, hy + 5)], J.J0); t.grow(K); p.over(t)
    head_sebas(p, sx + 1 + nod * .5, top - 7.8 + nod, blink, g["lag"] * .8 + flow * .8); hand = (sx + 8.4, top + 6.8 + g["lag"] * .5); q = Pic(); umbrella(q, (hand[0] + .6, hand[1]), tilt)
    p.over(q); arm(p, (sx - 1, top + 3.8), hand, J.J1, SK, 1, hi=J.J2); return p.image()
# ------------------------------------------------------------------ Ciri
CS, CD, CDD, CL = "#f0cbb4", "#d79f8c", "#a06a62", "#fbe2d0"
HA = ("#6b686e", "#9a9797", "#c4c0bb", "#e4dfd8", "#fbf7f0")
BL = ("#968f8a", "#cbc3b8", "#ece5d8", "#fdf9ef"); LE = ("#2b1b18", "#4a2f25", "#74503a", "#a8743f"); TR = ("#2c3029", "#3e4338", "#23261f"); BO = ("#4d3322", "#80573a", "#ae7e4c", "#38241b")
def ciri(breath=0, bite=0, blink=0, chew=0, look=0, sway=0, smile=0):
    """bite 0..1 brings the stick to her mouth; look lifts her face; sway is what her hair is still doing."""
    p = new(); hx = MX; hy = GY - 23.4; top = hy - 17.6 - breath; sx = hx - .4 + bite * .3
    # sword: behind the shoulder, the point past her hip
    A, C = (sx - 8, top - 3), (hx - 6.4, hy + 9); g = lambda t, o=0: (A[0] + (C[0] - A[0]) * t + o, A[1] + (C[1] - A[1]) * t); q = Pic(); q.put(limb(g(0), g(1), 3, 2.2), "#7a262b"); q.put(limb(g(.03, .6), g(.95, .4), .9, .7), "#b4483f"); [q.put(limb(g(t, -1.2), g(t, 1.2), 1.2, 1.2), "#c09a54") for t in (.1, .5, .88)]; q.grow(K); p.over(q)
    hilt = Pic(); hilt.put(limb(g(-.06), g(-.36), 1.6, 1.6), LE[1]); hilt.put(limb(g(-.05, -2.8), g(-.03, 2.8), 1.4, 1.4), "#b9c0c6"); hilt.put(limb(g(-.40), g(-.41), 2.4, 2.4), "#dbe0e3"); hilt.grow(K); p.over(hilt)
    # far arm with the plate
    ph = (sx + 9.6, top + 11.6); e, h = ik((sx + 1.8, top + 3.6), ph, 7.6, 7.4, 1); q = Pic(); q.put(limb((sx + 1.8, top + 3.6), e, 4.2, 3.8), BL[1]); q.grow(K); p.over(q); q = Pic(); q.put(limb(e, h, 3.4, 2.8), LE[0]); q.grow(K); p.over(q)
    q = Pic(); q.put(mask([(ph[0] - 2, ph[1] - 2.6), (ph[0] + 7, ph[1] - 2.6), (ph[0] + 5, ph[1] - .4), (ph[0], ph[1] - .4)]), "#e6dcc6"); q.put(mask([(ph[0] - .6, ph[1] - 3.8), (ph[0] + 5.4, ph[1] - 3.8), (ph[0] + 5.4, ph[1] - 2.6), (ph[0] - .6, ph[1] - 2.6)]), "#8a5030"); q.grow(K); p.over(q)
    leg(p, (hx + 1, hy), (3.4, 0, 0), False, TR, BO, 4.8); leg(p, (hx - .8, hy), (-1.8, 0, 0), True, TR, BO, 5)
    # a loose white blouse, a small waist, the wide laced belt, a short leather skirt of it over the hip
    t = Pic(); t.shape([(sx - 4.2, top + 2.6), (sx - 1.8, top - .2), (sx + 2.6, top), (sx + 4.6, top + 3.2), (sx + 5, top + 6.4), (hx + 2.9, hy - 6.6), (hx + 4.4, hy + 2.8, 1), (hx - 4.2, hy + 2.8, 1), (hx - 3.1, hy - 6.6), (sx - 4, top + 7)], BL[2]); m = t.a[..., 3] > 0; yy, xx = np.indices(m.shape)
    t.put(m & (xx < sx - 2), BL[1]); t.put(m & (xx > sx + 2), BL[3]); t.put(mask([(sx - .6, top - 2), (sx + 5, top - 2), (sx + 4.2, top + 2.2), (sx + 1.6, top + 3)]) & m, CS); t.put(mask(lock([(sx - 3.6, top + 1), (sx - .6, top + 4), (sx + 2, top + 7), (sx + 3, top + 10)], 1.6)) & m, LE[2])
    b = m & (yy >= round(hy - 7)); t.put(b, LE[1]); t.put(b & (xx > hx), LE[2]); t.put(b & (yy == round(hy - 7)), LE[3]); t.put(b & (yy == round(hy - 2)), LE[0]); t.put(b & (yy >= round(hy - 1)), "#6a3029"); t.put(b & (yy >= round(hy - 1)) & (xx > hx + 1), "#84403a"); [t.put(b & (yy == round(hy - 6 + i)) & (xx == round(hx + 1.4 + i % 2)), "#e0bd74") for i in range(4)]; t.grow(K); p.over(t)
    # head, three-quarter view: small jaw, big quiet eyes
    x, y = sx + 1 + bite * .6 - look * .2, top - 7.6 - look * 1 + bite * .3; at = at_(x, y); lg = lambda q, k=1: at([(a - sway * k * max(0, (b + 4) / 8), b, *r) for a, b, *r in q])
    n = Pic(); n.shape(at([(-1.9, 5, 1), (1.7, 5, 1), (2, 13, 1), (-2.2, 13, 1)]), CD, False); n.grow(K); p.over(n)
    q = Pic(); q.shape(at([(-5, -8), (-8, -11.4), (-11.4, -11), (-13, -7.6), (-11.6, -4), (-8, -3), (-5, -4)]), HA[2]); m = q.a[..., 3] > 0; q.put(mask(spline(at([(-13, -7), (-11, -5), (-7, -4), (-6, -2), (-14, -2)]))) & m, HA[1]); q.put(mask(lock(at([(-6, -8), (-9, -9.8), (-11, -7.6), (-8.6, -6)]), 1.5)) & m, HA[4]); q.grow(HA[0]); q.grow(K); p.over(q)
    q = Pic(); q.shape(lg([(-7, -4), (-3, 0), (-2.4, 5), (-3.6, 10.4 , 1), (-4.8, 7), (-6.6, 8.6, 1), (-7.4, 2)]), HA[1]); q.grow(K); p.over(q)
    f = Pic(); f.shape(at([(-5, -6), (1, -9), (6.4, -5.4), (7, -.6), (6.8, 3), (5.8, 6), (3.8, 8.6), (2.4, 9.2), (.6, 8.6), (-2.4, 6), (-4.6, 2.6)]), CS); m = f.a[..., 3] > 0; f.put(mask(spline(at([(-6, 0), (-3.4, 3), (.6, 9.6), (-6, 9)]))) & m, CD); f.put(mask(at([(1, 7.2), (4, 7.2), (3.4, 8.2), (1.4, 8.2)])) & m, CL); f.grow(K); p.over(f)
    X, Y = round(x), round(y); c = {"k": "#1c1418", "g": "#2f7a4c", "G": "#74d08c", "w": "#fdf6ee", "b": "#8b8380", "r": "#eaa898", "n": "#c98a78", "l": "#c2605c", "L": "#dd8b80", "s": "#c47a70"}
    p.rows(X - 3, Y - 2, [".bbb"], c); p.rows(X + 3, Y - 2, ["bb."], c)
    if blink: p.rows(X - 3, Y + 1, ["kkkk"], c); p.rows(X + 3, Y + 1, ["kkk"], c)
    else: p.rows(X - 3, Y, ["kkkk", ".wgg", ".wGg"], c); p.rows(X + 3, Y, ["kkk", "ggw", "Ggw"], c)
    p.rows(X + 2, Y + 3, ["n"], c); p.rows(X - 3, Y + 3, ["rr"], c); p.rows(X + 5, Y + 3, ["r"], c); p.rows(X + (1 if not smile else 0), Y + 5 , ["ll"] if chew else ["lll"] if not smile else ["l..l", ".ll."], c); p.rows(X - 4, Y + 1, ["s", ".", "s"], c)
    e = Pic(); e.put(limb(*at([(-5, 1.2), (-4.8, 3)]), 2, 1.6), CS); e.grow(CDD); p.over(e)
    t = Pic(); t.shape(lg([(1, -11.4), (-3, -11.6), (-7, -9), (-8.4, -4), (-8, 1, 1), (-6.4, 2), (-5.6, 5.4, 1), (-4.6, 1), (-4, -2), (-1.6, -4.4), (.8, -5.6), (3.6, -5), (5.8, -2.4), (6.6, 2), (6.2, 7.6, 1), (8, 2.4), (8.4, -3), (7, -8), (4.4, -11)]), HA[3]); w = t.a[..., 3] > 0; ins = lambda q, c_: t.put(mask(q) & w, c_)
    ins(spline(lg([(-10, -4), (-7, -8.6), (-5.4, -3), (-4.6, 6), (-10, 6)])), HA[2]); ins(lock(at([(2, -10.6), (-2, -9.4), (-5, -6), (-5.6, -1)]), 2), HA[4]); ins(lock(at([(3, -10), (6, -7.4), (7.4, -3), (7, 2)]), 1.8), HA[4])
    for q in ([(1.6, -11), (-1, -8), (-3, -5.6), (-6, -1)], [(1.6, -11), (3.4, -8), (5.4, -5.4), (7, -1)]): ins(lock(at(q), 1), HA[1])
    t.line(HA[0]); t.grow(K); p.over(t)
    # near arm: sleeve, long glove, one stick of satay on its way up
    s0 = (sx - 1.4, top + 3.8); a_, b_ = (sx + 7, top + 9.6), (X + 1.6, Y + 8.6); k = bite; ha = (a_[0] + (b_[0] - a_[0]) * k + math.sin(math.pi * clamp(k)) * 2.6, a_[1] + (b_[1] - a_[1]) * k); e, ha = ik(s0, ha, 7.6, 7.2, 1); an = math.radians(-34 - 8 * k); q = Pic(); d = lambda s: (ha[0] + math.cos(an) * s, ha[1] + math.sin(an) * s); q.put(limb(d(-2), d(6.6), .8, .8), "#e2c48a"); [q.put(limb(d(s), d(s + .3), 2.2, 2.2), "#9a5630" if i else "#b46c3c") for i, s in enumerate((2, 4, 6))]; p.over(q)
    q = Pic(); q.put(limb(e, ha, 3.8, 3), LE[1]); m = q.a[..., 3] > 0; q.put(limb((e[0], e[1] - .8), (ha[0], ha[1] - .6), 1.1, .9) & m, LE[3]); q.grow(K); p.over(q); q = Pic(); q.put(limb(s0, e, 4.8, 5), BL[2]); m = q.a[..., 3] > 0; q.put(limb((s0[0] + 1, s0[1]), (e[0] + 1, e[1]), 1.6, 1.8) & m, BL[3]); q.put(limb((s0[0] - 1.8, s0[1] + 2), (e[0] - 2, e[1]), 1, 1.2) & m, BL[1]); q.grow(K); p.over(q); return p.image()
# ------------------------------------------------------------------ Bang Zul
ZS, ZD, ZDD, ZL = "#c08260", "#9a6350", "#6d443e", "#d79a74"
def zul(fan=0.0, breath=0, blink=0, look=0, nod=0):
    """fan -1..1. A little fuller than the others, not round."""
    p = new(); hx = MX; hy = GY - 23; top = hy - 18.6 - breath; sx = hx + fan * .25
    for ox in (-3, 3): part(p, limb((hx + ox, hy), (hx + ox * 1.06, GY - 3), 5.8, 4.6), "#2a2e3a", "#3c4250", limb((hx + ox + 1, hy), (hx + ox + 1, GY - 3), 1.4, 1.2)); q = Pic(); q.put(mask([(hx + ox * 1.1 - 2.6, GY - 3), (hx + ox * 1.1 + 2.6, GY - 3), (hx + ox * 1.1 + 3, GY), (hx + ox * 1.1 - 3, GY)]), "#5a3d2c"); q.grow(K); p.over(q)
    arm(p, (sx + 6.6, top + 4), (sx + 6.4, hy - 2 + fan * .3), "#e8dfce", ZS, -1, 4.8, bare=True)
    t = Pic(); t.shape([(sx - 6.6, top + 3), (sx - 2.6, top - .4), (sx + 2.6, top - .4), (sx + 6.6, top + 3), (hx + 6.4, hy - 7), (hx + 6.8, hy - 2), (hx + 6.2, hy + 2, 1), (hx - 6.2, hy + 2, 1), (hx - 6.8, hy - 2), (hx - 6.4, hy - 7)], "#e8dfce"); m = t.a[..., 3] > 0; yy, xx = np.indices(m.shape); st = (yy - round(top)) % 4 < 2; t.put(m & st, "#b33a36"); t.put(m & (xx < sx - 4) & st, "#7f2a32"); t.put(m & (xx < sx - 4) & ~st, "#b3aa9d")
    ap = mask([(hx - 6, hy - 5.4), (hx + 6, hy - 5.4), (hx + 6.8, hy + 6), (hx - 6.8, hy + 6)]); q = Pic(); q.put(ap, "#cdbb95"); q.put(ap & (xx < sx - 2), "#ab9874"); q.put(ap & (yy == round(hy - 5.4)), "#e8dab8"); q.put(ap & (yy == round(hy)) & (abs(xx - sx) < 3.4), "#8f7c5c"); t.grow(K); p.over(t); q.grow(K); p.over(q)
    x, y = sx + look * .5, top - 7.8 + nod; at = at_(x, y); n = Pic(); n.shape(at([(-3, 5, 1), (3, 5, 1), (3.2, 12, 1), (-3.2, 12, 1)]), ZDD, False); n.grow(K); p.over(n)
    q = Pic(); q.shape(at([(-5.4, 9), (-2, 11), (2, 11), (5.4, 9), (6.4, 11.4), (6, 20, 1), (3, 20, 1), (2.6, 14), (-3, 13.6), (-5, 13), (-6.4, 11)]), "#e6eae5"); q.put(mask(at([(2.6, 16), (6.6, 16), (6.6, 17.6), (2.6, 17.6)])), "#6a9ab2"); q.grow(K); p.over(q)
    for ex in (-7.6, 7.6): e = Pic(); e.put(limb(*at([(ex, 1.4), (ex * .97, 3.4)]), 2.8, 2.2), ZS); e.grow(K); p.over(e)
    f = Pic(); f.shape(at([(-6.8, -5), (0, -9), (6.8, -5), (7.2, 1.6), (6.6, 5.6), (4.6, 8.8), (2.2, 10), (-2.2, 10), (-4.6, 8.8), (-6.6, 5.6), (-7.2, 1.6)]), ZS); m = f.a[..., 3] > 0; yy, xx = np.indices(m.shape); f.put(m & (xx < x - 4), ZD); f.put(m & (yy < y - 1), ZD); f.grow(K); p.over(f)
    X, Y = round(x), round(y); c = {"k": K, "w": "#f0d8c4", "i": "#2a1c1c", "b": "#1d1518", "n": "#8f5846", "m": "#8a4640", "s": "#2b1e20", "c": "#d2906c"}; L = round(look)
    for ex, l in ((X - 5, 1), (X + 1, 0)): p.rows(ex, Y - 1, [".bbb"] if l else ["bbb."], c); p.rows(ex, Y + 1, ["....", "kkkk"] if blink else (["kkkk", ".wii", ".wii"] if L >= 0 else ["kkkk", ".iiw", ".iiw"]) if l else (["kkkk", "wii.", "wii."] if L > 0 else ["kkkk", "iiw.", "iiw."]), c)
    p.rows(X - 1, Y + 3, ["nn"], c); p.rows(X - 3, Y + 5, [".ssss.", "ss..ss"] if 0 else [".ssss."], c); p.rows(X - 2, Y + 6, ["mmmm"], c); p.rows(X - 5, Y + 4, ["cc"], c); p.rows(X + 3, Y + 4, ["cc"], c)
    t = Pic(); t.shape(at([(-7.6, -3.6, 1), (-7.4, -7), (-4.6, -10), (0, -10.8), (4.6, -10), (7.4, -7), (7.6, -3.6, 1)]), "#b33a36"); w = t.a[..., 3] > 0; t.put(mask(spline(at([(-9, -2), (-8, -9), (-4, -12), (-4.6, -6), (-4.6, -2)]))) & w, "#7f2a32"); t.put(mask(lock(at([(1, -9.6), (4.6, -8.6), (6.4, -6), (6.4, -4)]), 1.6)) & w, "#d9594a"); t.shape(at([(-8, -4.4, 1), (0, -5.4), (8, -4.4, 1), (7.4, -2.2), (0, -3), (-7.4, -2.2)]), "#8f2d33"); t.grow(K); p.over(t)
    # the fan: the elbow leads, the wrist follows a moment later
    s0 = (sx - 6.6, top + 4); ha = (sx - 14.4 + fan * 1.2, top + 6.6 + fan * 2.4); e, ha = ik(s0, ha, 7, 7, -1); arm(p, s0, ha, "#b33a36", ZS, -1, 4.8, bare=True, hi="#d9594a"); u = math.radians(-152 - fan * 26); d = (math.sin(u), math.cos(u)); n_ = (-d[1], d[0]); q_ = lambda f_, s_: (ha[0] + d[0] * f_ + n_[0] * s_, ha[1] + d[1] * f_ + n_[1] * s_)
    q = Pic(); q.shape([q_(3, -1.6), q_(6, -5.4), q_(12, -6), q_(14, 0), q_(12, 6), q_(6, 5.4), q_(3, 1.6)], "#c29d62"); m = q.a[..., 3] > 0; yy, xx = np.indices(m.shape); q.put(m & ((xx + yy) % 4 == 0), "#97744a"); q.put(m & ((xx - yy) % 4 == 0), "#e2c284"); q.grow(K); q.put(limb(ha, q_(4, 0), 1.4, 1.4), "#8f6d3e"); p.over(q); q = Pic(); q.put(limb(ha, (ha[0] - .4, ha[1] - .4), 3, 3), ZS); q.grow(K); p.over(q); return p.image()
if __name__ == "__main__":
    L = [ciri(), ciri(bite=.5), ciri(bite=1, chew=1), ciri(look=1, smile=1), zul(-1), zul(0), zul(1), sebas()] + [sebas(gait(i * 3.75, 1), tilt=-3) for i in range(8)]
    s = Image.new("RGBA", (CW * 8, CH * 2), "#565c68"); [s.alpha_composite(im, (i % 8 * CW, i // 8 * CH)) for i, im in enumerate(L)]; s.resize((s.width * 3, s.height * 3), 0).convert("RGB").save(Path(__file__).parent / "iterations/orang-02.png")
