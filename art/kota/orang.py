"""Ciri and Bang Zul on Sebas's own skeleton: same head, same limbs, same line."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sebas"))
import build as B
from build import *
import gerak as E
def blown(lag, t, amp=.5):
    """Hair: the crown holds still, the tips follow late and never quite rest."""
    def f(pts, k=1):
        o = []
        for a, b, *c in pts:
            w = max(0, min(1.6, (b + 9) / 11)) * (1.25 if c else .8) * k; q = max(0, -a - 7) / 5
            o.append((a - (lag + amp * math.sin(t - b * .42 + a * .16)) * w - lag * q * .5, b - abs(lag) * .32 * w + amp * .5 * math.sin(t * 1.0 + a * .5) * q, *c))
        return o
    return f
def cloth(p, a, b, w0, w1, c, hi=None, side=1.2):
    q = Pic(); q.put(limb(a, b, w0, w1), c); m = q.a[..., 3] > 0
    if hi: q.put(limb((a[0] + side, a[1]), (b[0] + side, b[1]), w0 * .3, w1 * .3) & m, hi)
    q.grow(K); p.over(q)
def eyes_side(p, X, Y, iris, blink, brow):
    c = {"k": K, "w": "#efe2d6", "i": iris, "d": SD, "b": brow}
    p.rows(X + 2, Y - 1, [".bbb"], c); p.rows(X + 2, Y + 1, ["....", "kkkk", ".dd."] if blink else ["kkkk", ".wii", ".wii"], c)
# ------------------------------------------------------------------ Ciri, The Witcher 3
CS, CD, CDD = "#e8bfa6", "#c8907c", "#94605a"
HA = ("#5f5c62", "#8f8b8c", "#b9b4af", "#dcd6cd", "#f4efe6")
BL = ("#8f8a86", "#c2bbb0", "#e6dfd2", "#faf5ea"); LE = ("#2b1b18", "#4a2f25", "#6f4a35", "#99693f"); TR = ("#232620", "#35392e", "#4b5040"); BO = ("#4a3020", "#7a5231", "#a87743")
def ciri(breath=0, bite=0, blink=0, tm=0, lag=0, chew=0, look=0, smile=0):
    F.SIZE[:] = [64, 72]; p = Pic(); gy = 68; hx = 31; hy = gy - 15.2; top = hy - 19 - breath; sx = hx + .3
    # the red scabbard hangs across her back, hilt over the shoulder
    P0_, P1_ = (sx - 9.6, top - 2), (hx - 5, hy + 10); g = lambda t, o=0: (P0_[0] + (P1_[0] - P0_[0]) * t + o, P0_[1] + (P1_[1] - P0_[1]) * t)
    q = Pic(); q.put(limb(g(0), g(1), 3.6, 2.6), "#6e2228"); q.put(limb(g(.03, .7), g(.95, .5), 1, .8), "#a8403a")
    for t in (.12, .5, .86): q.put(limb(g(t, -1.4), g(t, 1.4), 1.3, 1.3), "#b08a4a")
    q.grow(K); p.over(q); hilt = Pic(); hilt.put(limb(g(-.05), g(-.36), 1.9, 1.9), LE[1]); hilt.put(limb(g(-.05, -3), g(-.03, 3), 1.6, 1.6), "#aeb4ba"); hilt.put(limb(g(-.4), g(-.41), 3, 3), "#c9ced2"); hilt.grow(K)
    # far arm holds the plate
    cloth(p, (sx + 2, top + 4), (sx + 4, top + 11), 5.4, 5, BL[1]); cloth(p, (sx + 4, top + 11), (sx + 10.5, top + 11.5), 4.4, 3.8, LE[0])
    q = Pic(); q.put(mask([(sx + 8, top + 9), (sx + 18, top + 9), (sx + 16, top + 11.4), (sx + 10, top + 11.4)]), "#d8cdb4"); q.put(mask([(sx + 9.6, top + 7.6), (sx + 16, top + 7.6), (sx + 16, top + 9), (sx + 9.6, top + 9)]), "#7a4426"); q.grow(K); p.over(q)
    # legs: weight on the back one, high boots with two buckles
    for ox, a, b, near in ((1.6, (4, 6.6), (5, 13), False), (-1.2, (-1.4, 6.8), (-2.4, 13), True)):
        h = (hx + ox, hy); k = (hx + ox + a[0] * .5, hy + a[1]); f = (hx + ox + b[0] * .5, hy + b[1]); cloth(p, h, k, 6.4, 5.4, TR[1] if near else TR[0], TR[2] if near else None)
        q = Pic(); q.put(limb((k[0], k[1] - .6), f, 5.8, 4.8), BO[1] if near else BO[0]); q.put(mask([(f[0] - 2.8, f[1] - 1.6), (f[0] + 2, f[1] - 1.6), (f[0] + 5.4, f[1] + .6), (f[0] + 5.6, f[1] + 2.2), (f[0] - 2.8, f[1] + 2.2)]), BO[1] if near else BO[0]); m = q.a[..., 3] > 0; yy = np.indices(m.shape)[0]
        for y in (k[1] - 1, k[1] + 3): q.put(m & (yy == round(y)), BO[2] if near else LE[1])
        q.put(m & (yy == round(f[1] + 2.2)), LE[0]); q.grow(K); p.over(q)
    # blouse, open at the neck, and the wide laced belt
    t = Pic(); t.shape([(sx - 5.6, top + 3), (sx - 2.6, top - .4), (sx + 3.4, top - .2), (sx + 6.2, top + 3.4), (sx + 6, top + 8), (hx + 4.6, hy - 7), (hx + 5.8, hy + 2.4, 1), (hx - 5.6, hy + 2.4, 1), (hx - 4.4, hy - 7), (sx - 5.6, top + 8)], BL[2]); m = t.a[..., 3] > 0; yy, xx = np.indices(m.shape)
    t.put(m & (xx < sx - 2.5), BL[1]); t.put(m & (xx > sx + 3), BL[3]); t.put(mask([(sx + .4, top - 2), (sx + 6, top - 2), (sx + 5, top + 3), (sx + 2.6, top + 3.6)]) & m, CS); t.put(mask(lock([(sx - 5, top + 1), (sx - 1, top + 4), (sx + 2, top + 8), (sx + 4, top + 11)], 2)) & m, LE[1])
    b = m & (yy >= round(hy - 7.4)); t.put(b, LE[1]); t.put(b & (xx > hx + 1), LE[2]); t.put(b & (yy == round(hy - 7.4)), LE[3]); t.put(b & (yy == round(hy - 3)), LE[0]); t.put(b & (yy >= round(hy - 2)), "#5a2a26"); t.put(b & (yy == round(hy + 1.4)), LE[0])
    for i in range(3): t.put(b & (yy == round(hy - 6 + i)) & (xx == round(hx + 3 + i % 2)), "#d8b26a")
    t.grow(K); p.over(t); q = Pic(); q.put(mask([(hx - 5.6, hy - 2), (hx - 1.6, hy - 2), (hx - 1.4, hy + 3.2), (hx - 5.4, hy + 3.2)]), LE[2]); q.put(mask([(hx - 5.6, hy - 2), (hx - 1.6, hy - 2), (hx - 1.6, hy - .4), (hx - 5.6, hy - .4)]), LE[3]); q.grow(K); p.over(q)
    # head
    x, y = sx + 1 + bite * .5, top - 9 + bite * .5 - look * .9; at = lambda q: [(x + a, y + b, *r) for a, b, *r in q]; wind = blown(lag, tm, .45); hr = lambda q, k=1: at(wind(q, k))
    n = Pic(); n.shape(at([(-2.2, 5, 1), (2.2, 5, 1), (2.6, 11, 1), (-2.4, 11, 1)]), CDD, False); n.grow(K); p.over(n)
    q = Pic(); q.shape(at([(-5, -7), (-8, -10), (-11.6, -9.4), (-13.4, -6), (-12.6, -2.6), (-14, -.6, 1), (-10, -.6), (-6, -1)]), HA[1]); m = q.a[..., 3] > 0; q.put(mask(lock(at([(-6, -7), (-9, -8.6), (-11.6, -6.6), (-10.6, -3)]), 2.6)) & m, HA[2]); q.put(mask(lock(at([(-7, -3), (-9, -2), (-11, -3), (-12.4, -5)]), 1)) & m, HA[0]); q.grow(K); p.over(q); p.over(hilt)
    q = Pic(); q.shape(hr([(-8, -2), (-3, 0), (-2.4, 5), (-3.4, 10.4, 1), (-5, 6.4), (-7, 8.8, 1), (-8, 3)], 1.3), HA[1]); q.grow(K); p.over(q)
    f = Pic(); f.shape(at([(-6, -6), (1, -9), (7, -5), (7.4, -.6), (7.2, 2), (8.6, 4), (7.4, 4.8), (7.6, 6.2), (6.6, 7.4), (5, 8.8), (3, 8.6), (-.6, 6.4), (-4, 3)]), CS); m = f.a[..., 3] > 0; f.put(mask(spline(at([(-5, 1), (-1.6, 3.6), (.6, 6.4), (3.2, 9.4), (-3, 9)]))) & m, "#dda792"); f.put(mask(at([(1, -4), (7, -4), (6.6, -2), (1, -2)])) & m, "#f8dfcf"); f.grow(K); p.over(f)
    X, Y = round(x), round(y); c = {"k": "#1b1217", "g": "#23744a", "G": "#6fd394", "w": "#fffaf4", "b": "#8d8480", "r": "#eeb09d", "l": "#b8504e", "L": "#e08d82", "s": "#d08a7c", "d": "#e3b29e", "h": "#fbe8da"}
    p.rows(X + 2, Y - 2, [".bbb", "b..."], c)
    if blink: p.rows(X + 1, Y + 1, ["......", "k...k.", ".kkkk."], c)
    else: p.rows(X + 1, Y, [".kkkk.", "kkwggk"[:5], "..wGg.", "..dd.."], c)
    p.rows(X + 1, Y + 4, ["rr"], c); p.rows(X + 4, Y + 4, ["s.", ".s"], c)
    p.rows(X + 5, Y + 6, ["ll", "L."] if not chew else [".l", "L."], c)
    if smile and not chew: p.rows(X + 4, Y + 5, ["l"], c)
    # swept off the forehead to one side; the fringe stops at the brow so the eye is free
    t_ = Pic(); t_.shape(hr([(0, -11.4), (-4, -11.2), (-8, -8), (-9.6, -3), (-9, 2, 1), (-7, 3), (-4.6, 2.4), (-2.6, .4), (-1.2, -2.4), (1, -4.6), (3.6, -5.2), (5.6, -4), (7.2, -1.6, 1), (8.6, -4.4), (7.6, -8.4), (4, -10.8), (3, -12.8, 1), (1.4, -11.4)]), HA[2]); w = t_.a[..., 3] > 0; ins = lambda q, c_: t_.put(mask(q) & w, c_)
    ins(spline(hr([(-12, -4), (-8, -8), (-6, 0), (-6, 6), (-13, 6)])), HA[1]); ins(lock(hr([(1, -10), (-4, -9), (-6, -5), (-6, 0)]), 3), HA[3]); ins(lock(hr([(3, -10), (6.4, -8), (7.2, -5), (7, -3)]), 2.4), HA[3])
    for q in ([(2, -11), (-1, -8), (-3, -5), (-6, 1)], [(2, -11), (4, -8), (5, -6), (5.6, -4)], [(0, -11), (-6, -8), (-8, -4), (-8, 2)]): ins(lock(hr(q), 1), HA[0])
    for a, b, z in ((-5, -7, 3), (-1, -8, 2), (5, -7, 2)): t_.a[Y + b, X + a:X + a + z] = rgb(HA[4]) + (255,); t_.a[Y + b + 1, X + a:X + a + 1] = rgb(HA[4]) + (255,)
    t_.grow(K); p.over(t_)
    # the ear peeks out, and one long lock falls in front of it: the piece the wind plays with
    e = Pic(); e.put(limb((x - 3.6, y + 2), (x - 3.4, y + 3.4), 2.6, 2), CS); e.grow(CDD); p.over(e)
    q = Pic(); q.shape(hr([(-2.6, -4), (-.6, -2), (-.4, 2), (-.8, 5), (.2, 8.6, 1), (-2.2, 6), (-2.6, 2), (-3.4, -1)], 1.1), HA[3]); q.put(mask(lock(hr([(-2, -3), (-1.6, 1), (-1.6, 4), (-.4, 8)], 1.1), 1)) & (q.a[..., 3] > 0), HA[4]); q.grow(HA[0]); p.over(q)
    # near arm: loose sleeve, long glove, one stick of satay
    s0 = (sx - 1.6, top + 4); el = (sx + .4, top + 11.4); ha = (sx + 7.6 + math.sin(math.pi * E.clamp(bite)) * 1.6, top + 7.6 - bite * 5.6); cloth(p, s0, el, 6.2, 6, BL[2], BL[3]); q = Pic(); q.put(limb((ha[0] - 1, ha[1]), (ha[0] + 5.4, ha[1] - 4.6), .9, .9), "#d9b97e")
    for d in (1.6, 3.2, 4.8): q.put(limb((ha[0] + d, ha[1] - d * .74), (ha[0] + d + .2, ha[1] - d * .74), 2.6, 2.6), "#8a4a28")
    p.over(q); cloth(p, el, ha, 5, 4, LE[1], LE[2], 0)
    return p.image()
# ------------------------------------------------------------------ Bang Zul
ZS, ZD, ZDD = "#c08260", "#9a6350", "#6d443e"
def zul(fan=0.0, breath=0, blink=0, tm=0, look=0, nod=0):
    """Red and white stripes, red cap, a towel, a belly, and the bamboo fan."""
    F.SIZE[:] = [80, 72]; p = Pic(); gy = 68; hx = 40; hy = gy - 14; top = hy - 21 - breath; sx = hx
    for ox in (-4, 4): cloth(p, (hx + ox, hy), (hx + ox, gy - 2), 7, 6, "#2a2e3a", "#3c4250")
    cloth(p, (sx + 8.6, top + 5), (sx + 11, top + 12.6), 6.6, 6, "#e2d8c6"); cloth(p, (sx + 11, top + 12.6), (sx + 6, top + 18), 4.8, 4.4, ZS, "#d79a74")
    t = Pic(); t.shape([(sx - 8.4, top + 3.6), (sx - 3, top - .4), (sx + 3, top - .4), (sx + 8.4, top + 3.6), (hx + 9.6, hy - 6), (hx + 8.6, hy + 2, 1), (hx - 8.6, hy + 2, 1), (hx - 9.6, hy - 6)], "#e2d8c6"); m = t.a[..., 3] > 0; yy, xx = np.indices(m.shape); t.put(m & ((yy - round(top)) % 4 < 2), "#a83232"); t.put(m & (xx < sx - 6) & ((yy - round(top)) % 4 < 2), "#772530"); t.put(m & (xx < sx - 6) & ((yy - round(top)) % 4 >= 2), "#aaa196")
    ap = mask([(hx - 8, hy - 7), (hx + 8, hy - 7), (hx + 9, hy + 3), (hx - 9, hy + 3)]) & m; t.put(ap, "#cdbb95"); t.put(ap & (xx < sx - 2), "#ab9874"); t.put(ap & (yy == round(hy - 7)), "#e8dab8"); t.put(ap & (yy == round(hy - 3)) & (abs(xx - sx) < 4), "#8f7c5c"); t.grow(K); p.over(t)
    x, y = sx + look * .6, top - 8.6 + nod; at = lambda q: [(x + a, y + b, *r) for a, b, *r in q]
    n = Pic(); n.shape(at([(-3.4, 5, 1), (3.4, 5, 1), (3.8, 10, 1), (-3.8, 10, 1)]), ZDD, False); n.grow(K); p.over(n)
    q = Pic(); q.shape(at([(-6, 8), (-2, 10.4), (2, 10.4), (6, 8), (7, 10.4), (6.6 + .7 * math.sin(tm), 19, 1), (3.4 + .7 * math.sin(tm), 19, 1), (3, 13), (-3, 13), (-5, 12.4), (-7, 10.4)]), "#dfe3de"); q.put(mask(at([(3, 15), (7, 15), (7, 16.2), (3, 16.2)])), "#5f8fa8"); q.grow(K); p.over(q)
    for ex in (-8.4, 8.4): e = Pic(); e.put(limb((x + ex, y + 1.6), (x + ex * .97, y + 3.4), 3.4, 2.8), ZS); e.grow(K); p.over(e)
    f = Pic(); f.shape(at([(-7.4, -5), (0, -9), (7.4, -5), (8, 2), (7.8, 5.4), (5.4, 8.4), (2.6, 9.6), (-2.6, 9.6), (-5.4, 8.4), (-7.8, 5.4), (-8, 2)]), ZS); m = f.a[..., 3] > 0; f.put(m & (np.indices(m.shape)[1] < x - 5), ZD); f.put(m & (np.indices(m.shape)[0] < y - 1), ZD); f.grow(K); p.over(f)
    X, Y = round(x), round(y); c = {"k": K, "w": "#ecd2bf", "i": "#2a1c1c", "b": "#1d1518", "n": "#8f5846", "m": "#7a3f3c", "s": "#2b1e20", "c": "#d2906c"}
    for ex, l in ((X - 6, 1), (X + 2, 0)): p.rows(ex, Y - 2, [".bbb", "bb.."] if l else ["bbb.", "..bb"], c); p.rows(ex, Y + 1, ["....", "kkkk"] if blink else (["kkkk", "wwii", ".wii"] if l else ["kkkk", "iiww", "iiw."]), c)
    p.rows(X - 1, Y + 4, ["nn"], c); p.rows(X - 3, Y + 5, ["..sss..", ".sssss."], c); p.rows(X - 3, Y + 7, ["m.....", ".mmmm."][1:], c); p.rows(X - 6, Y + 5, ["cc"], c); p.rows(X + 4, Y + 5, ["cc"], c)
    for ex in (-8, 7): q = Pic(); q.put(mask(at([(ex - .4, -3), (ex + 1.6, -3), (ex + 1.4, 1.4), (ex, 1.4)])), "#1d1518"); p.over(q)
    t = Pic(); t.shape(at([(-8.4, -4, 1), (-8, -7), (-5, -10), (0, -10.8), (5, -10), (8, -7), (8.4, -4, 1)]), "#a83232"); w = t.a[..., 3] > 0; t.put(mask(spline(at([(-10, -2), (-9, -9), (-4, -12), (-5, -6), (-5, -2)]))) & w, "#772530"); t.put(mask(lock(at([(1, -10), (5, -9), (7, -6), (7, -4)]), 2)) & w, "#cc4a3c"); t.shape(at([(-8.8, -4.6, 1), (0, -5.6), (8.8, -4.6, 1), (8.2, -2.4), (0, -3.2), (-8.2, -2.4)]), "#8a2a30"); t.grow(K); p.over(t)
    # the hand that never stops
    a = 15 * fan; el = down((sx - 8.8, top + 5), -40, 6.6); ha = down(el, -112 + a * .5, 6.4); cloth(p, (sx - 8.8, top + 5), el, 6.6, 6, "#a83232", "#cc4a3c"); q = Pic(); u = math.radians(-150 + a * 2.2); d = (math.sin(u), math.cos(u)); n_ = (-d[1], d[0]); at_ = lambda f_, s_: (ha[0] + d[0] * f_ + n_[0] * s_, ha[1] + d[1] * f_ + n_[1] * s_)
    q.shape([at_(2, -1.6), at_(5, -6), at_(12, -6.4), at_(14, 0), at_(12, 6.4), at_(5, 6), at_(2, 1.6)], "#b9945a"); m = q.a[..., 3] > 0; yy, xx = np.indices(m.shape); q.put(m & ((xx + yy) % 4 == 0), "#8f6d3e"); q.put(m & ((xx - yy) % 4 == 0), "#d9b878"); q.grow(K); q.put(limb(ha, at_(3, 0), 1.6, 1.6), "#8f6d3e"); p.over(q); cloth(p, el, ha, 4.8, 4.4, ZS, "#d79a74")
    return p.image()
# ------------------------------------------------------------------ Sebas under his umbrella
HAIR = {"lag": 0, "t": 0, "nod": 0}
def head_side(p, view, x, y, stage, eyes=0):
    wind = blown(HAIR["lag"], HAIR["t"], .55); y += HAIR["nod"]; x += HAIR["nod"] * .4; at = lambda q: [(x + a, y + b, *r) for a, b, *r in q]; hr = lambda q, k=1: at(wind(q, k))
    n = Pic(); n.shape(at([(-2.6, 5, 1), (2.6, 5, 1), (2.8, 12, 1), (-2.8, 12, 1)]), SDD, False); n.grow(K); p.over(n)
    q = Pic(); q.shape(hr([(-9, -2), (-2, 0), (-1.6, 6), (-3.4, 9.4, 1), (-5, 7), (-7, 8.4, 1), (-8, 5)], 1.2), H0); q.grow(K); p.over(q)
    f = Pic(); f.shape(at([(-6, -6), (1, -9), (7, -5), (7.4, -.4), (7, 2), (8.6, 4.2), (7.2, 5), (7.2, 6.4), (6.6, 8.4), (5, 9.6), (2.4, 9.4), (-1.6, 7), (-5, 3)]), SK); m = f.a[..., 3] > 0; f.put(mask(spline(at([(-5, 0), (-.6, 3), (.8, 6.6), (3.6, 10), (-3, 9)]))) & m, SD); f.put(mask(at([(4.4, 2.8), (6.6, 2.8), (6.4, 4.4), (4.4, 4.4)])) & m, "#e2a583"); f.grow(K); p.over(f)
    e = Pic(); e.put(limb((x - 1.6, y + 1.8), (x - 1.6, y + 3.6), 3.2, 2.6), SK); e.a[int(y + 2):int(y + 4), int(x - 2)] = rgb(SD) + (255,); e.grow(SDD); p.over(e)
    X, Y = round(x), round(y); c = {"k": K, "w": "#f3dccb", "i": "#2a2230", "I": "#5d4a58", "d": SD, "m": "#93504b", "b": H0, "s": SDD}
    p.rows(X + 2, Y, ["....", "....", "kkkk", ".dd."] if eyes else [".bbb", "kkkkk"[1:], ".wii", ".wiI"], c); p.rows(X + 4, Y + 7, ["mmm"], c); p.rows(X + 5, Y + 8, ["d"], c)
    t = Pic(); t.shape(hr([(0, -11.4), (-3, -12.8, 1), (-5, -10.4), (-9, -8), (-10.4, -2.6), (-12.4, -.4, 1), (-10, 1.4), (-10.6, 5, 1), (-7.4, 5), (-6, 8.4, 1), (-3.4, 5), (-2.6, .6), (-.4, 0), (.6, 3.8, 1), (1.6, -.8), (4.2, -3), (5, -.8, 1), (6.4, -3), (8.8, -1.2, 1), (9.4, -4), (11.4, -5, 1), (8.6, -8.4), (4, -11), (2.6, -12.8, 1)]), H1); w = t.a[..., 3] > 0
    t.put(mask(spline(hr([(-13, -4), (-8, -8), (-7, 0), (-6, 10), (-13, 8)]))) & w, H0)
    for q, z in (([(0, -10), (-5, -8), (-5, -3), (-1, 0)], 3.8), ([(3, -10), (7, -8), (8, -5), (6, -1)], 3)): t.put(mask(lock(hr(q), z)) & w, H2)
    for q in ([(1, -11), (-2, -8), (0, -4), (1, 3)], [(3, -10), (5, -7), (4, -4), (6, 0)]): t.put(mask(lock(hr(q), 1.3)) & w, H0)
    for a, b, z in ((-6, -6, 3), (-3, -7, 2), (5, -7, 2)): t.a[Y + b, X + a:X + a + z] = rgb(H4) + (255,)
    t.grow(K); p.over(t)
B.head = head_side
def umbrella(p, hand, tilt=0):
    q = Pic(); x, y = hand; q.put(limb((x, y + 2), (x + tilt, y - 31), 1, 1), "#8f8a8c"); p.over(q); x += tilt; y -= 29; q = Pic()
    q.shape([(x, y - 11), (x - 11, y - 8), (x - 20, y - .6), (x - 22, y + 4, 1), (x - 15, y + 2), (x - 8, y + 4, 1), (x, y + 2), (x + 8, y + 4, 1), (x + 15, y + 2), (x + 22, y + 4, 1), (x + 20, y - .6), (x + 11, y - 8)], "#2f3a4e"); m = q.a[..., 3] > 0; ins = lambda s, c: q.put(mask(s) & m, c)
    ins(spline([(x, y - 12), (x - 12, y - 9), (x - 24, y + 5), (x - 10, y + 5), (x - 5, y - 5)]), "#232b3b"); ins(spline([(x + 1, y - 12), (x + 6, y - 5), (x + 9, y + 5), (x + 24, y + 5), (x + 13, y - 9)]), "#42516a"); ins(lock([(x + 3, y - 10), (x + 11, y - 7), (x + 17, y - 2), (x + 20, y + 2)], 1.6), "#6f7f96")
    for a in (-8, 8): ins(lock([(x, y - 11), (x + a * .5, y - 7), (x + a * .9, y - 2), (x + a, y + 4)], 1), "#1a202d")
    q.put(limb((x, y - 13), (x, y - 11), 1, 1), "#8f8a8c"); q.grow(K); p.over(q)
STEP = 22.5                                                # what two of his steps cover; planted feet stay put
def sebas(dist=0, speed=0, breath=0, blink=0, t=0, tilt=0, lag=0, nod=0):
    """dist in pixels, speed 0..1: between walking and standing every joint is on its way, never switched."""
    B.WW, B.HH, B.GY = 64, 92, 88; F.SIZE[:] = [64, 92]; up = (46, 128); HAIR.update(lag=lag, t=t, nod=nod); i = dist / STEP * 8; m = E.ease(speed * 1.5); mix = lambda u, v: u * m + v * (1 - m)
    a, b = key(i % 8), key((i + 4) % 8); L = (mix(b[0], 7), mix(b[1], 7)); R = (mix(a[0], -3), mix(a[1], 1)); lt, rt = b[2] * m, a[2] * m; lean = m
    im = figure("side", 4, l=L, r=R, lt=lt, rt=rt, la=(mix(-b[0] * .5, 8), mix(10 - b[0] * .5, 18)), ra=up, lean=lean, sway=m * (.8 + .6 * math.sin(i * math.pi / 2 - .6)) + max(0, lag) * .5, tip=.4 - .1 * m, eyes=blink, breath=breath)
    fall = lambda q, z: 6.2 * math.cos(math.radians(q[0])) + 5.8 * math.cos(math.radians(q[0] - q[1])) + max(-x * math.sin(math.radians(z)) + 3 * math.cos(math.radians(z)) for x in (-3.2, 5.2)); hy = 88 - max(fall(L, lt), fall(R, rt))
    sh = (23.5 + lean - 1.4, hy - 19.5 - breath + 3.8); h = down(down(sh, up[0], 7.4), up[1], 8.6); p = Pic(); h = (h[0] + 2.4, h[1]); umbrella(p, h, -4 + tilt); q = Pic(); q.a = np.array(im); o = Pic(); o.over(q); o.over(p); hand = Pic(); hand.put(limb((h[0] - .6, h[1]), (h[0] + .6, h[1]), 3.6, 3.6), SK); hand.grow(K); o.over(hand); return o.image()
if __name__ == "__main__":
    from PIL import Image as I
    L = [ciri(), ciri(bite=.5, tm=1), ciri(bite=1, tm=2, blink=1), ciri(look=1, smile=1, tm=3, lag=-1), zul(-1), zul(0, look=-1), zul(1, tm=2), sebas()] + [sebas(k * STEP / 8, 1, t=k * .8, lag=1.2) for k in range(8)]
    s = I.new("RGBA", (80 * 8, 184), "#565c68"); [s.alpha_composite(im, (n % 8 * 80, n // 8 * 92 + 92 - im.height)) for n, im in enumerate(L)]; s.resize((s.width * 3, s.height * 3), 0).convert("RGB").save(Path(__file__).parent / "iterations/orang-03.png")
    z = I.new("RGBA", (72 * 5, 72), "#565c68"); [z.alpha_composite(im.crop((im.width // 2 - 36, im.height - 72, im.width // 2 + 36, im.height)), (n * 72, 0)) for n, im in enumerate((L[0], L[1], L[3], L[5], L[7]))]; z.crop((0, 0, 360, 48)).resize((1800, 240), 0).convert("RGB").save(Path(__file__).parent / "iterations/wajah-03.png")
