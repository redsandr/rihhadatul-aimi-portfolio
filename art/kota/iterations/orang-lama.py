"""Ciri and Bang Zul on Sebas's own skeleton: same head, same limbs, same line."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sebas"))
import build as B
from build import *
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
def ciri(breath=0, bite=0, blink=0):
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
    x, y = sx + 1, top - 9; at = lambda q: [(x + a, y + b, *r) for a, b, *r in q]
    n = Pic(); n.shape(at([(-2.2, 5, 1), (2.2, 5, 1), (2.6, 11, 1), (-2.4, 11, 1)]), CDD, False); n.grow(K); p.over(n)
    q = Pic(); q.shape(at([(-5, -7), (-8, -10), (-11.6, -9.4), (-13.4, -6), (-12.6, -2.6), (-14, -.6, 1), (-10, -.6), (-6, -1)]), HA[1]); m = q.a[..., 3] > 0; q.put(mask(lock(at([(-6, -7), (-9, -8.6), (-11.6, -6.6), (-10.6, -3)]), 2.6)) & m, HA[2]); q.put(mask(lock(at([(-7, -3), (-9, -2), (-11, -3), (-12.4, -5)]), 1)) & m, HA[0]); q.grow(K); p.over(q); p.over(hilt)
    q = Pic(); q.shape(at([(-8, -2), (-3, 0), (-2.4, 5), (-4, 7.6, 1), (-5, 5), (-7.4, 5.6, 1)]), HA[0]); q.grow(K); p.over(q)
    f = Pic(); f.shape(at([(-6, -6), (1, -9), (6.6, -5), (7, 0), (6.8, 2.4), (8, 4.2), (6.8, 5.2), (6.4, 7), (4.6, 8.8), (2, 8.4), (-2, 5.8), (-5, 2.6)]), CS); m = f.a[..., 3] > 0; f.put(mask(spline(at([(-5, 0), (-1, 3), (2.6, 9), (-3, 8.6)]))) & m, CD); f.grow(K); p.over(f)
    e = Pic(); e.put(limb((x - 1.8, y + 1.8), (x - 1.8, y + 3.4), 3.2, 2.6), CS); e.a[int(y + 2):int(y + 4), int(x - 2)] = rgb(CDD) + (255,); e.grow(CDD); p.over(e)
    X, Y = round(x), round(y); eyes_side(p, X, Y, "#3f9a5c", blink, HA[0])
    p.rows(X + 1, Y + 4, ["s...", ".s..", ".s..", "..s."], {"s": "#b06a62"}); p.rows(X + 4, Y + 7, ["mmm"], {"m": "#a8605c"})
    t = Pic(); t.shape(at([(0, -11.2), (-4, -11), (-8, -8), (-9.6, -3), (-9, 2, 1), (-7, 3), (-5, 1), (-3, -.4), (-.4, -1), (1, -4), (4, -5), (6, -1.6), (6.6, 4.4, 1), (8, 0), (9, -4), (7.6, -8.4), (4, -10.8), (3, -12.6, 1)]), HA[2]); w = t.a[..., 3] > 0; ins = lambda q, c: t.put(mask(q) & w, c)
    ins(spline(at([(-12, -4), (-8, -8), (-6, 0), (-6, 6), (-13, 6)])), HA[1]); ins(lock(at([(1, -10), (-4, -9), (-6, -5), (-6, 0)]), 3.2), HA[3]); ins(lock(at([(3, -10), (7, -8), (8, -4), (7, 2)]), 2.6), HA[3])
    for q in ([(2, -11), (-2, -8), (-3, -4), (-7, 1)], [(2, -11), (4, -8), (5, -5), (6, -2)], [(0, -11), (-6, -8), (-8, -4), (-8, 2)]): ins(lock(at(q), 1.1), HA[0])
    for a, b, z in ((-5, -7, 2), (-2, -8, 1), (6, -7, 1)): t.a[Y + b, X + a:X + a + z] = rgb(HA[4]) + (255,)
    t.grow(K); p.over(t)
    # near arm: loose sleeve, long glove, one stick of satay
    s0 = (sx - 1.6, top + 4); el = (sx + .4, top + 11.4); ha = (sx + 7.6, top + 7.6 - bite * 5.6); cloth(p, s0, el, 6.2, 6, BL[2], BL[3]); q = Pic(); q.put(limb((ha[0] - 1, ha[1]), (ha[0] + 5.4, ha[1] - 4.6), .9, .9), "#d9b97e")
    for d in (1.6, 3.2, 4.8): q.put(limb((ha[0] + d, ha[1] - d * .74), (ha[0] + d + .2, ha[1] - d * .74), 2.6, 2.6), "#8a4a28")
    p.over(q); cloth(p, el, ha, 5, 4, LE[1], LE[2], 0)
    return p.image()
# ------------------------------------------------------------------ Bang Zul
ZS, ZD, ZDD = "#c08260", "#9a6350", "#6d443e"
def zul(fan=0, breath=0, blink=0):
    """Red and white stripes, red cap, a towel, a belly, and the bamboo fan."""
    F.SIZE[:] = [80, 72]; p = Pic(); gy = 68; hx = 40; hy = gy - 14; top = hy - 21 - breath; sx = hx
    for ox in (-4, 4): cloth(p, (hx + ox, hy), (hx + ox, gy - 2), 7, 6, "#2a2e3a", "#3c4250")
    cloth(p, (sx + 8.6, top + 5), (sx + 11, top + 12.6), 6.6, 6, "#e2d8c6"); cloth(p, (sx + 11, top + 12.6), (sx + 6, top + 18), 4.8, 4.4, ZS, "#d79a74")
    t = Pic(); t.shape([(sx - 8.4, top + 3.6), (sx - 3, top - .4), (sx + 3, top - .4), (sx + 8.4, top + 3.6), (hx + 9.6, hy - 6), (hx + 8.6, hy + 2, 1), (hx - 8.6, hy + 2, 1), (hx - 9.6, hy - 6)], "#e2d8c6"); m = t.a[..., 3] > 0; yy, xx = np.indices(m.shape); t.put(m & ((yy - round(top)) % 4 < 2), "#a83232"); t.put(m & (xx < sx - 6) & ((yy - round(top)) % 4 < 2), "#772530"); t.put(m & (xx < sx - 6) & ((yy - round(top)) % 4 >= 2), "#aaa196")
    ap = mask([(hx - 8, hy - 7), (hx + 8, hy - 7), (hx + 9, hy + 3), (hx - 9, hy + 3)]) & m; t.put(ap, "#cdbb95"); t.put(ap & (xx < sx - 2), "#ab9874"); t.put(ap & (yy == round(hy - 7)), "#e8dab8"); t.put(ap & (yy == round(hy - 3)) & (abs(xx - sx) < 4), "#8f7c5c"); t.grow(K); p.over(t)
    x, y = sx, top - 8.6; at = lambda q: [(x + a, y + b, *r) for a, b, *r in q]
    n = Pic(); n.shape(at([(-3.4, 5, 1), (3.4, 5, 1), (3.8, 10, 1), (-3.8, 10, 1)]), ZDD, False); n.grow(K); p.over(n)
    q = Pic(); q.shape(at([(-6, 8), (-2, 10.4), (2, 10.4), (6, 8), (7, 10.4), (6.6, 19, 1), (3.4, 19, 1), (3, 13), (-3, 13), (-5, 12.4), (-7, 10.4)]), "#dfe3de"); q.put(mask(at([(3, 15), (7, 15), (7, 16.2), (3, 16.2)])), "#5f8fa8"); q.grow(K); p.over(q)
    for ex in (-8.4, 8.4): e = Pic(); e.put(limb((x + ex, y + 1.6), (x + ex * .97, y + 3.4), 3.4, 2.8), ZS); e.grow(K); p.over(e)
    f = Pic(); f.shape(at([(-7.4, -5), (0, -9), (7.4, -5), (8, 2), (7.8, 5.4), (5.4, 8.4), (2.6, 9.6), (-2.6, 9.6), (-5.4, 8.4), (-7.8, 5.4), (-8, 2)]), ZS); m = f.a[..., 3] > 0; f.put(m & (np.indices(m.shape)[1] < x - 5), ZD); f.put(m & (np.indices(m.shape)[0] < y - 1), ZD); f.grow(K); p.over(f)
    X, Y = round(x), round(y); c = {"k": K, "w": "#ecd2bf", "i": "#2a1c1c", "b": "#1d1518", "n": "#8f5846", "m": "#7a3f3c", "s": "#2b1e20", "c": "#d2906c"}
    for ex, l in ((X - 6, 1), (X + 2, 0)): p.rows(ex, Y - 2, [".bbb", "bb.."] if l else ["bbb.", "..bb"], c); p.rows(ex, Y + 1, ["....", "kkkk"] if blink else (["kkkk", "wwii", ".wii"] if l else ["kkkk", "iiww", "iiw."]), c)
    p.rows(X - 1, Y + 4, ["nn"], c); p.rows(X - 3, Y + 5, ["..sss..", ".sssss."], c); p.rows(X - 3, Y + 7, ["m.....", ".mmmm."][1:], c); p.rows(X - 6, Y + 5, ["cc"], c); p.rows(X + 4, Y + 5, ["cc"], c)
    for ex in (-8, 7): q = Pic(); q.put(mask(at([(ex - .4, -3), (ex + 1.6, -3), (ex + 1.4, 1.4), (ex, 1.4)])), "#1d1518"); p.over(q)
    t = Pic(); t.shape(at([(-8.4, -4, 1), (-8, -7), (-5, -10), (0, -10.8), (5, -10), (8, -7), (8.4, -4, 1)]), "#a83232"); w = t.a[..., 3] > 0; t.put(mask(spline(at([(-10, -2), (-9, -9), (-4, -12), (-5, -6), (-5, -2)]))) & w, "#772530"); t.put(mask(lock(at([(1, -10), (5, -9), (7, -6), (7, -4)]), 2)) & w, "#cc4a3c"); t.shape(at([(-8.8, -4.6, 1), (0, -5.6), (8.8, -4.6, 1), (8.2, -2.4), (0, -3.2), (-8.2, -2.4)]), "#8a2a30"); t.grow(K); p.over(t)
    # the hand that never stops
    a = (-16, 0, 14, 0)[fan]; el = down((sx - 8.8, top + 5), -40, 6.6); ha = down(el, -112 + a * .5, 6.4); cloth(p, (sx - 8.8, top + 5), el, 6.6, 6, "#a83232", "#cc4a3c"); q = Pic(); u = math.radians(-150 + a * 2.2); d = (math.sin(u), math.cos(u)); n_ = (-d[1], d[0]); at_ = lambda f_, s_: (ha[0] + d[0] * f_ + n_[0] * s_, ha[1] + d[1] * f_ + n_[1] * s_)
    q.shape([at_(2, -1.6), at_(5, -6), at_(12, -6.4), at_(14, 0), at_(12, 6.4), at_(5, 6), at_(2, 1.6)], "#b9945a"); m = q.a[..., 3] > 0; yy, xx = np.indices(m.shape); q.put(m & ((xx + yy) % 4 == 0), "#8f6d3e"); q.put(m & ((xx - yy) % 4 == 0), "#d9b878"); q.grow(K); q.put(limb(ha, at_(3, 0), 1.6, 1.6), "#8f6d3e"); p.over(q); cloth(p, el, ha, 4.8, 4.4, ZS, "#d79a74")
    return p.image()
# ------------------------------------------------------------------ Sebas under his umbrella
def umbrella(p, hand, tilt=0):
    q = Pic(); x, y = hand; q.put(limb((x, y + 2), (x + tilt, y - 31), 1, 1), "#8f8a8c"); p.over(q); x += tilt; y -= 29; q = Pic()
    q.shape([(x, y - 11), (x - 11, y - 8), (x - 20, y - .6), (x - 22, y + 4, 1), (x - 15, y + 2), (x - 8, y + 4, 1), (x, y + 2), (x + 8, y + 4, 1), (x + 15, y + 2), (x + 22, y + 4, 1), (x + 20, y - .6), (x + 11, y - 8)], "#2f3a4e"); m = q.a[..., 3] > 0; ins = lambda s, c: q.put(mask(s) & m, c)
    ins(spline([(x, y - 12), (x - 12, y - 9), (x - 24, y + 5), (x - 10, y + 5), (x - 5, y - 5)]), "#232b3b"); ins(spline([(x + 1, y - 12), (x + 6, y - 5), (x + 9, y + 5), (x + 24, y + 5), (x + 13, y - 9)]), "#42516a"); ins(lock([(x + 3, y - 10), (x + 11, y - 7), (x + 17, y - 2), (x + 20, y + 2)], 1.6), "#6f7f96")
    for a in (-8, 8): ins(lock([(x, y - 11), (x + a * .5, y - 7), (x + a * .9, y - 2), (x + a, y + 4)], 1), "#1a202d")
    q.put(limb((x, y - 13), (x, y - 11), 1, 1), "#8f8a8c"); q.grow(K); p.over(q)
def sebas(step=None, breath=0, blink=0):
    B.WW, B.HH, B.GY = 64, 92, 88; F.SIZE[:] = [64, 92]; up = (46, 128)
    if step is None: im = figure("side", 4, l=(7, 7), r=(-3, 1), la=(8, 18), ra=up, eyes=blink, tip=.4, breath=breath); hy = 88 - 14.9; lean = 0
    else:
        a, b = key(step % 8), key((step + 4) % 8); im = figure("side", 4, l=b[:2], r=a[:2], lt=b[2], rt=a[2], la=(-b[0] * .5, 10 - b[0] * .5), ra=up, lean=1, sway=.8 + .6 * math.sin(step * math.pi / 2), tip=.3); fall = lambda q, t: 6.2 * math.cos(math.radians(q[0])) + 5.8 * math.cos(math.radians(q[0] - q[1])) + max(-x * math.sin(math.radians(t)) + 3 * math.cos(math.radians(t)) for x in (-3.2, 5.2)); hy = 88 - max(fall(b, b[2]), fall(a, a[2])); lean = 1
    sh = (23.5 + lean - 1.4, hy - 19.5 - breath + 3.8); h = down(down(sh, up[0], 7.4), up[1], 8.6); p = Pic(); h = (h[0] + 2.4, h[1]); umbrella(p, h, -4); q = Pic(); q.a = np.array(im)
    # the pole passes behind his hand and in front of his jacket
    o = Pic(); o.over(q); o.over(p); hand = Pic(); hand.put(limb((h[0] - .6, h[1]), (h[0] + .6, h[1]), 3.6, 3.6), SK); hand.grow(K); o.over(hand); return o.image()
if __name__ == "__main__":
    L = [ciri(), ciri(bite=1), zul(0), zul(1), zul(2), sebas()] + [sebas(i * 1.1) for i in range(8)]; s = Image.new("RGBA", (64 * len(L), 92), "#565c68")
    for i, im in enumerate(L): s.alpha_composite(im, (i * 64, 92 - im.height))
    s.resize((s.width * 4, s.height * 4), 0).convert("RGB").save(Path(__file__).parent / "iterations/orang-01.png")
