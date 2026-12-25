"""Sebas, built in the order a person is drawn: 1 proportion, 2 hair, 3 face,
4 clothes. Every measure comes from the reference sheet: jaw of two straight
45 degree lines meeting a small flat chin; the whole figure 60 px, head 21,
body 22, legs 16, arms 6 thick and close to the body."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "letter"))
import face as F
from face import *
CL = ("#8f8795", "#a9a1ad", "#c3bcc5", "#6d6675")          # clay for the first step
J0, J1, J2, J3 = "#17131c", "#231e29", "#322b39", "#463d4d"  # jacket
P0, P1, P2 = "#1b1b28", "#282838", "#38384a"                 # trousers
S0, S1_, S2_ = "#2b1c1c", "#4b3029", "#694536"               # shoes
G0, G1, G2 = "#77706f", "#9d9490", "#b9b0a8"                 # tee
NOSE = "#a9624f"
# ------------------------------------------------------------------ portrait
JAW = [(38, 32), (56, 25), (73, 31), (75.5, 44), (75, 55), (73.5, 61.5), (69, 68), (63.5, 74.5), (60, 76.5), (54.5, 76.5), (49, 73.5), (43, 69), (38, 64), (36, 58), (36, 46)]
def moved(q, dx, dy):
    """The same layer a pixel or two away; rows that come free repeat the last one."""
    a = q.a; h, w = a.shape[:2]; ys = np.clip(np.arange(h) - dy, 0, h - 1); xs = np.arange(w) - dx; b = a[ys][:, np.clip(xs, 0, w - 1)].copy()
    if dy > 0: b[:dy] = 0
    b[:, (xs < 0) | (xs >= w)] = 0 if dx else b[:, (xs < 0) | (xs >= w)]
    p = Pic(); p.a = b; return p
def near(stage=4, eyes=0, feel=None, head=(0, 0), sh=0, locks=0):
    F.SIZE[:] = [100, 100]; out = Pic(); clay = stage == 1
    sk, sd, sdd = (CL[2], CL[1], CL[0]) if clay else (SK, SD, SDD)
    # shoulders fall away from the neck, the near one lower: he is not at attention
    b = Pic(); body = [(1, 101, 1), (3, 94), (12, 87), (25, 81), (35, 75), (58, 76), (68, 81), (80, 86), (89, 93), (92, 101, 1)]
    b.shape(body, CL[1] if stage < 4 else J1); bm = b.a[..., 3] > 0
    if stage < 4: b.put(mask([(0, 101), (3, 90), (22, 82), (20, 101)]) & bm, CL[0])
    n = Pic(); n.shape([(34, 60, 1), (57, 72, 1), (58, 82), (61, 90, 1), (40, 90, 1), (34, 80)], sd); n.shape([(35, 62, 1), (57, 75, 1), (57, 81), (48, 79), (39, 72)], sdd); 
    e = Pic(); e.shape([(26, 47), (30, 45), (35, 48), (37, 57), (34, 61), (29, 57), (25.5, 52)], sd if not clay else CL[1]); e.shape([(26, 48), (29, 46.5), (31, 48), (28, 52), (31, 58), (28, 56)], sk); e.shape([(30, 50), (33, 51), (34, 56), (32, 57), (31, 54)], sdd)
    h = Pic()
    if clay: h.shape([(53, 9), (72, 14), (82, 28), (80, 44), (70, 56), (50, 58), (32, 52), (24, 38), (28, 20), (40, 11)], sk)
    h.shape(JAW, sk); hm = h.a[..., 3] > 0; ins = lambda p, c: h.put(mask(spline(p)) & hm, c)
    ins([(33, 50), (42, 52), (43, 62), (45, 69), (44, 72), (36, 64)], sd)
    if clay:
        ins([(24, 24), (30, 22), (31, 42), (42, 58), (34, 58), (23, 44)], sd); g = CL[3]
        for p in ([(60, 9), (68, 26), (70, 50), (59, 77)], [(24, 44), (40, 55), (60, 55), (79, 48)], [(37, 62), (50, 67), (62, 67), (73, 62)]): h.put(mask(lock(p, 1.5)) & hm, g)
    else: ins([(36, 28), (56, 22), (76, 28), (76, 46), (72, 44), (66, 48), (60, 52), (53, 47), (46, 50), (41, 55), (36, 50)], sd)
    for q in (n, e): q.grow(K)
    h.grow(K); lo = np.pad(h.a[..., 3] > 0, 1); yy, xx = np.indices((100, 100)); h.put((lo[:-2, 1:-1] | lo[1:-1, 2:]) & ~(h.a[..., 3] > 0) & (yy > 60) & (xx < 62), K)
    b.grow(K, 2)
    back = Pic()
    if stage > 1:
        back.shape([(30, 40), (20, 48), (17, 57), (19, 62), (13, 66, 1), (23, 67), (29, 67), (33, 71), (30, 76, 1), (39, 71), (42, 60)], H0); back.line(K); back.grow(K)
    out.over(moved(back, *head))
    for q in (b, n): out.over(moved(q, 0, sh))
    if stage == 4: c = Pic(); clothes(c); out.over(moved(c, 0, sh))
    for q in (h, e): out.over(moved(q, *head))
    f = Pic()
    if stage > 2: (feel or (lambda o: look(o, eyes)))(f); out.over(moved(f, *head))
    if stage > 1: out.over(moved(fringe(), *head))
    return out.image()
def look(o, eyes):
    col = {"k": K, "w": "#ecd2bf", "i": "#201a26", "I": "#4c3b45", "d": SD}; l, r = EYES[eyes]; o.rows(43, 48, l, col); o.rows(66, 48, r, col)
    d = 0; o.put(mask(lock([(60, 44.5 + d), (56, 42 + d), (51, 41.5 + d), (46, 44 + d)], 2.6)), H0); o.put(mask(lock([(67, 44 + d), (70, 41.8 + d), (74, 41.5 + d), (77, 43.5 + d)], 2.6)), H0)
    o.rows(64, 57, [".n..", "..n.", "...n", "...n", "..n.", "nnn."], {"n": NOSE}); o.rows(55, 68, [".mmmmmm.", "m......m", "..ddd..."], {"m": "#8d4c48", "d": SD})
def fringe():
    t = Pic()
    # one soft mass; curls only where hair would really spring away
    t.shape([(56, 5), (48, 4), (43, 1, 1), (41, 6), (33, 8), (27, 12), (20, 11, 1), (22, 16), (16, 22), (14, 29), (10, 33), (5, 33, 1), (10, 39), (16, 43), (14, 49), (8, 53, 1), (18, 54), (24, 55), (28, 50), (30, 46), (35, 47), (37, 53), (43, 62, 1), (43, 54), (45, 48), (51, 45), (57, 39), (58, 46), (63, 55, 1), (64, 46), (66, 38), (69, 30, 1), (72, 37), (76, 42), (77, 50), (81, 60, 1), (83, 54), (90, 57, 1), (88, 49), (90, 44), (97, 44, 1), (92, 38), (93, 30), (91, 23), (96, 18, 1), (89, 16), (82, 9), (74, 8), (70, 3, 1), (65, 6)], H1)
    w = t.a[..., 3] > 0; ins = lambda q, c: t.put(mask(q) & w, c)
    ins(spline([(12, 24), (24, 14), (27, 20), (23, 32), (28, 44), (25, 60), (8, 50), (4, 30)]), H0); ins(spline([(90, 18), (99, 20), (99, 60), (80, 64), (84, 50), (88, 38)]), H0)
    for p, q in (([(54, 9), (36, 12), (28, 26), (35, 46)], 12), ([(60, 10), (50, 20), (47, 32), (53, 43)], 10), ([(68, 10), (82, 16), (87, 30), (80, 50)], 10)): ins(lock(p, q), H2)
    # five partings, bent and unequal, none running all the way
    for p, q, c in (([(58, 9), (44, 14), (36, 30), (42, 56)], 2.1, K), ([(63, 11), (57, 20), (58, 32), (62, 50)], 2.1, K), ([(67, 9), (72, 18), (71, 27), (76, 42)], 1.8, H0), ([(40, 10), (30, 16), (25, 28), (30, 42)], 1.8, H0), ([(76, 11), (88, 18), (91, 32), (85, 48)], 1.8, H0), ([(18, 30), (21, 37), (17, 42), (21, 49)], 1.5, K)): ins(lock(p, q), c)
    for x, y, a, n in ((31, 25, 3, 3), (35, 23, 2, 4), (38, 23, 1, 2), (47, 21, 2, 3), (50, 20, 3, 4), (54, 20, 1, 2), (77, 21, 2, 3), (80, 22, 3, 4), (84, 25, 1, 2)): t.a[y:y + n, x:x + a] = rgb(H3) + (255,); t.a[y + 1:y + n, x] = rgb(H4) + (255,)
    t.line(K); t.grow(K); return t
def clothes(o):
    b = Pic(); b.shape([(1, 101, 1), (3, 94), (12, 87), (25, 81), (35, 75), (58, 76), (68, 81), (80, 86), (89, 93), (92, 101, 1)], J1); w = b.a[..., 3] > 0; ins = lambda p, c, s=True: b.put(mask(spline(p) if s else p) & w, c)
    ins([(0, 101), (1, 91), (15, 85), (13, 93), (17, 101)], J0); ins([(28, 82), (34, 80), (30, 90), (25, 101), (18, 101), (23, 90)], J2); ins([(74, 84), (84, 89), (82, 95), (86, 101), (76, 101), (77, 92)], J2)
    for p in ([(20, 86), (17, 92), (20, 96), (18, 101)], [(82, 90), (78, 94), (81, 97), (80, 101)]): b.put(mask(lock(p, 1.8)) & w, K)
    b.grow(K, 2); o.over(b)
    t = Pic(); t.shape([(37, 82), (46, 88), (57, 85), (62, 82), (66, 101, 1), (36, 101, 1)], G1); tw = t.a[..., 3] > 0; t.put(mask(spline([(37, 80), (44, 87), (43, 101), (34, 101)])) & tw, G0); t.put(mask(lock([(38, 83), (45, 90), (54, 89), (61, 83)], 2.4)) & tw, G2); t.grow(K); o.over(t)
    n = Pic(); n.shape([(35, 72, 1), (57, 76, 1), (60, 83), (52, 87), (45, 86), (38, 82)], SD); n.shape([(35, 70, 1), (57, 75, 1), (57, 81), (48, 80), (39, 76)], SDD); n.a[:70] = 0; o.over(n)
    # the collar folds over, softly, with its own thickness
    for p, q in (([(33, 72), (29, 78), (31, 85), (40, 94), (42, 101, 1), (33, 101, 1), (24, 90), (23, 81)], [(30, 80), (32, 87), (38, 95), (39, 101, 1), (35, 101, 1), (28, 91), (27, 83)]), ([(61, 76), (68, 80), (74, 88), (73, 95), (68, 101, 1), (61, 101, 1), (63, 90)], [(65, 82), (71, 89), (70, 95), (66, 101, 1), (63, 101, 1), (66, 91)])): c = Pic(); c.shape(p, J2); m = c.a[..., 3] > 0; c.put(mask(spline(q)) & m, J3); c.grow(K); o.over(c)
# ------------------------------------------------------------------ whole figure
WW, HH, GY = 48, 64, 61
def limb(a, b, w0, w1):
    dx, dy = b[0] - a[0], b[1] - a[1]; t = math.atan2(dy, dx); pts = []
    for c, w, s in ((a, w0, 1), (b, w1, -1)):
        for i in range(13): q = t + s * math.pi / 2 + math.pi * i / 12; pts.append((c[0] + math.cos(q) * w / 2, c[1] + math.sin(q) * w / 2))
    return mask(pts)
def down(p, deg, n): a = math.radians(deg); return (p[0] + math.sin(a) * n, p[1] + math.cos(a) * n)
def px_(p, x, y, text, col): p.rows(int(x), int(y), text, col)
def shoe(p, a, side, tilt, near, clay):
    c, s = math.cos(math.radians(tilt)), math.sin(math.radians(tilt)); shp = [(-2.8, -2.4), (1.8, -2.4), (2.8, -.6), (5, .2), (5.8, 1.6), (5.6, 3), (-3, 3)] if side else [(-2.8, -2.4), (2.8, -2.4), (3.5, 0), (3.6, 3), (-3.6, 3), (-3.5, 0)]
    q = Pic(); q.put(mask([(a[0] + x * c + y * s, a[1] - x * s + y * c) for x, y in shp]), CL[0] if clay else S1_ if near else S0); m = q.a[..., 3] > 0
    if not clay and near: q.put(m & np.roll(m, 1, 0) & ~np.roll(m, 2, 0), S2_)
    q.grow(K); p.over(q)
def leg(p, hip, th, kn, near, stage, side=True, tilt=0):
    k = down(hip, th, 6.2); a = down(k, th - kn, 5.8); q = Pic(); c = (CL[1] if near else CL[0]) if stage < 4 else (P1 if near else P0)
    shoe(p, a, side, tilt, near, stage < 4); q.put(limb(hip, k, 6.4, 5.4) | limb(k, down(k, th - kn, 4), 5.2, 4.8), c)
    if stage == 4 and near: m = q.a[..., 3] > 0; q.put(limb((hip[0] + 1.6, hip[1]), (k[0] + 1.5, k[1]), 1.8, 1.4) & m, P2); q.put(limb((a[0] - 2, a[1] - 3), (a[0] + 1, a[1] - 2.6), 1, 1) & m, P0)
    q.grow(K); p.over(q); return a
def arm(p, sh, a1, a2, near, stage, pocket=False):
    e = down(sh, a1, 7.4); h = down(e, a2, 6.6); q = Pic()
    if not pocket: q.put(limb(down(e, a2, 5.5), down(e, a2, 9.4), 4.2, 4), (CL[1] if near else CL[0]) if stage < 3 else (SK if near else SD)); q.grow(K)
    s = Pic(); c = (CL[1] if near else CL[0]) if stage < 4 else (J1 if near else J0); s.put(limb(sh, e, 6, 5.6) | limb(e, h, 5.6, 5), c); m = s.a[..., 3] > 0
    if stage == 4 and near: s.put(limb((sh[0] + 1.3, sh[1]), (e[0] + 1.2, e[1] - 1), 2, 1.5) & m, J2); s.put(limb((e[0] - 2, e[1]), (e[0] + .6, e[1] + .6), 1, 1) & m, J0); s.put(limb(down(e, a2, 5.9), down(e, a2, 6.2), 5, 5) & ~limb(sh, down(e, a2, 2.2), 6, 6) & m, J3)
    s.grow(K); p.over(q); p.over(s)
def torso(p, view, sx, top, hx, hy, stage, sway=0):
    half = 7 if view != "side" else 5.4; t = Pic(); hem = 3.4 if stage == 4 else 1
    t.shape([(sx - half + .6, top + 3), (sx - 3, top - .2), (sx + 3, top - .2), (sx + half - .6, top + 3), (hx + half - .3, hy - 6), (hx + half + .1, hy + hem - .6, 1), (hx + 1, hy + hem + .4), (hx - half - .1 - sway, hy + hem - .6, 1), (hx - half + .2, hy - 6)], CL[1] if stage < 4 else J1); m = t.a[..., 3] > 0; ins = lambda q, c: t.put(mask(q) & m, c)
    if stage < 4: ins([(sx - half - 1, top), (sx - half + 2.4, top), (hx - half + 2.4, hy + 4), (hx - half - 2, hy + 4)], CL[0])
    elif view == "front":
        ins([(sx - 2.6, top - 2), (sx + 2.8, top - 2), (hx + 2.4, hy + 2), (hx - 2.2, hy + 2)], G1); ins([(sx - 2.6, top - 2), (sx - 1, top - 2), (hx - .8, hy + 2), (hx - 2.2, hy + 2)], G0); ins([(hx - 2.4, hy + 1.4), (hx + 2.6, hy + 1.4), (hx + 2.8, hy + 5), (hx - 2.6, hy + 5)], P0)
        ins([(sx - 4.4, top - 2), (sx - 1.6, top - 2), (sx - 2.4, top + 7), (hx - 1.8, hy + 4), (hx - 3.4, hy + 4)], J3); ins([(sx + 2, top - 2), (sx + 4.6, top - 2), (hx + 3.8, hy + 4), (hx + 2.2, hy + 4), (sx + 2.6, top + 7)], J3); ins([(hx + 4, top + 5), (hx + 8, top + 5), (hx + 8, hy + 4), (hx + 5, hy + 4)], J2)
    elif view == "side":
        ins([(sx + 1.6, top - 2), (sx + 7, top - 2), (hx + 7, hy + 2), (hx + 3, hy + 2)], G1); ins([(hx + 2.8, hy + 1.4), (hx + 7, hy + 1.4), (hx + 7, hy + 5), (hx + 3, hy + 5)], P0); ins([(sx - .4, top - 2), (sx + 1.8, top - 2), (hx + 3.2, hy + 4), (hx + 1.4, hy + 4)], J3); ins([(sx - 7, top), (sx - 3.4, top), (hx - 3.4, hy + 5), (hx - 8, hy + 5)], J0)
    else: ins([(sx - 1, top + 1), (sx, top + 1), (hx, hy + 4), (hx - 1, hy + 4)], J0); ins([(sx + 2.4, top + 2), (sx + 5, top + 3), (hx + 5, hy - 2), (hx + 3, hy - 6)], J2); ins([(sx - 4, top - 2), (sx + 4, top - 2), (sx + 3, top + .8), (sx - 3, top + .8)], J3)
    if stage == 4: t.put(m & (np.indices(m.shape)[0] >= round(hy + hem) - 1) & ~(t.a[..., :3] == rgb(P0)).all(-1), J0)
    t.grow(K); p.over(t)
AIR = {"lag": 0}
def wind(view):
    """The crown holds still and the tips come after. Nothing in front of the face moves."""
    lag = AIR["lag"]
    def f(a, b, *c):
        w = max(0, min(1.6, (b + 9) / 11)) * (1.25 if c else .8)
        if view == "front" and abs(a) < 6.6 and b < 4: w = 0
        if view == "side" and a > -1 and b < 4: w *= .35
        return (a - lag * w, b - abs(lag) * .22 * w, *c)
    return f
def head(p, view, x, y, stage, eyes=0):
    """x, y: the middle of the head. 21 high with its hair, 20 wide."""
    clay = stage == 1; sk, sd, sdd = (CL[2], CL[1], CL[0]) if clay else (SK, SD, SDD); at = lambda q: [(x + a, y + b, *r) for a, b, *r in q]; blow = wind(view); hair = lambda q: at([blow(*z_) for z_ in q])
    n = Pic(); n.shape(at([(-2.6, 5, 1), (2.6, 5, 1), (2.8, 12, 1), (-2.8, 12, 1)]), sdd, False); n.grow(K)
    f = Pic(); f.shape(at({"front": [(-7, -5), (0, -9), (7, -5), (7.4, 2), (7, 5), (5, 7.8), (2.6, 9.4), (-2.6, 9.4), (-5, 7.8), (-7, 5), (-7.4, 2)], "side": [(-6, -6), (1, -9), (7, -5), (7.4, 0), (7.2, 2.4), (8.4, 4.2), (7.2, 5.4), (6.8, 7.6), (5, 9.4), (2, 9.2), (-2, 6.6), (-5, 3)], "back": [(-7, -5), (0, -9), (7, -5), (7, 3), (4, 8), (-4, 8), (-7, 3)]}[view]), sk)
    if view == "side": m = f.a[..., 3] > 0; f.put(mask(spline(at([(-5, 0), (0, 3), (3, 9.5), (-3, 9)]))) & m, sd)
    f.grow(K); e = Pic()
    for ex in {"front": (-8, 8), "side": (-1.6,), "back": (-8, 8)}[view]: e.put(limb((x + ex, y + 1.8), (x + ex * .97, y + 3.6), 3.4, 2.8), sk); e.a[int(y + 2):int(y + 4), int(x + ex)] = rgb(sdd) + (255,)
    e.grow(K); p.over(n)
    if view == "side" and stage > 1: q = Pic(); q.shape(hair([(-9, -2), (-2, 0), (-1.6, 6), (-3.4, 9.4, 1), (-5, 7), (-8, 6)]), H0); q.grow(K); p.over(q)
    if view != "side": p.over(e)
    p.over(f)
    if view == "side": p.over(e)
    X, Y = round(x), round(y)
    if stage > 2 and view != "back":
        c = {"k": K, "w": "#ecd2bf", "i": "#2a2230", "d": SD, "n": NOSE, "m": "#8d4c48"}
        o = {0: (["kkkk", ".wii", ".wii"], ["kkkk", "iiw.", "iiw."], ["kkkk", ".wii", ".wii"]), 1: (["....", "kkkk", ".dd."],) * 3}[1 if eyes else 0]
        if view == "front": p.rows(X - 6, Y + 1, o[0], c); p.rows(X + 2, Y + 1, o[1], c); p.rows(X, Y + 5, ["n"], c); p.rows(X - 2, Y + 7, ["mmmm"], c)
        else: p.rows(X + 2, Y + 1, o[2], c); p.rows(X + 4, Y + 7, ["mmm"], c)
    if stage > 1:
        t = Pic(); t.shape(hair({
            "front": [(0, -11.4), (-3, -12.6, 1), (-5, -10.4), (-9, -8), (-10, -3), (-12, 0, 1), (-9.8, 1), (-10, 4, 1), (-8.2, 3), (-7.4, 0), (-6, .8, 1), (-4, -1), (-2, -.8), (-.4, 3.2, 1), (.8, -1), (2, -4.4, 1), (3.6, -1.6), (6.4, .8, 1), (7.6, -.4), (9.4, 4, 1), (9.6, 0), (12, -2, 1), (10, -5), (8, -9), (4, -11), (2.4, -13, 1)],
            "side": [(0, -11.4), (-3, -12.8, 1), (-5, -10.4), (-9, -8), (-10.4, -2.6), (-12.4, -.4, 1), (-10, 1.4), (-10.6, 5, 1), (-7.4, 5), (-6, 8.4, 1), (-3.4, 5), (-2.6, .6), (-.4, 0), (.6, 3.8, 1), (1.6, -.8), (4.2, -3), (5, -.4, 1), (6.4, -3), (8.8, -.8, 1), (9.4, -4), (11.4, -5, 1), (8.6, -8.4), (4, -11), (2.6, -12.8, 1)],
            "back": [(0, -11.4), (-3, -12.6, 1), (-5, -10.4), (-9, -8), (-10, -3), (-12, 0, 1), (-9.8, 1.4), (-9.4, 5, 1), (-7, 5), (-5.6, 9.4, 1), (-3, 7.4), (-.6, 10.4, 1), (2, 7.4), (4.6, 9.6, 1), (6.6, 5.4), (9.2, 5.4, 1), (9.6, .6), (12, -2, 1), (10, -5), (8, -9), (4, -11), (2.4, -13, 1)]}[view]), H1); w = t.a[..., 3] > 0
        t.put(mask(spline(hair([(-13, -4), (-8, -8), (-7, 0), (-6, 10), (-13, 8)]))) & w, H0)
        for q, z in {"front": (([(0, -10), (-6, -9), (-7, -4), (-5, 1)], 3.6), ([(2, -10), (7, -8), (8, -4), (6, 1)], 3.2)), "side": (([(0, -10), (-5, -8), (-5, -3), (-1, 0)], 3.8), ([(3, -10), (7, -8), (8, -5), (6, -1)], 3)), "back": (([(0, -10), (-6, -8), (-6, 0), (-3, 6)], 3.6), ([(2, -10), (7, -7), (7, 0), (4, 6)], 3.2))}[view]: t.put(mask(lock(hair(q), z)) & w, H2)
        for q in {"front": ([(0, -11), (-3, -8), (-4, -4), (-3, 1)], [(1, -11), (2, -8), (1, -4), (2, 0)]), "side": ([(1, -11), (-2, -8), (0, -4), (1, 3)], [(3, -10), (5, -7), (4, -4), (6, 0)]), "back": ([(0, -11), (-2, -5), (1, 0), (-1, 7)], [(3, -8), (5, -3), (4, 2), (5, 7)])}[view]: t.put(mask(lock(hair(q), 1.3)) & w, H0)
        for a, b, z in {"front": ((-7, -6, 2), (-4, -7, 1), (5, -7, 2)), "side": ((-6, -6, 2), (-3, -7, 1), (5, -7, 2)), "back": ((-6, -6, 2), (-2, -7, 1), (5, -6, 2))}[view]: t.a[Y + b, X + a:X + a + z] = rgb(H4) + (255,)
        t.grow(K); p.over(t)
    if stage > 2 and view == "front": pass
def figure(view="front", stage=4, l=(-1, 0), r=(1, 0), la=(-5, 2), ra=(5, -2), lean=0, sway=0, eyes=0, lt=0, rt=0, tip=0, bob=0, hip=0, pocket=False, breath=0):
    F.SIZE[:] = [WW, HH]; p = Pic(); side = view == "side"
    fall = lambda q, t: 6.2 * math.cos(math.radians(q[0])) + 5.8 * math.cos(math.radians(q[0] - q[1])) + (max(-x * math.sin(math.radians(t)) + 3 * math.cos(math.radians(t)) for x in (-3.2, 5.2)) if side else 3)
    hx, hy = 23.5, GY - max(fall(l, lt), fall(r, rt)) - bob; top = hy - 19.5 - breath; sx = hx + lean; hx += hip
    if side:
        arm(p, (sx + 1.6, top + 3.6), *la, False, stage); leg(p, (hx + 1, hy), *l, False, stage, True, lt); leg(p, (hx - .6, hy), *r, True, stage, True, rt); torso(p, view, sx, top, hx, hy, stage, sway); head(p, view, sx + 1 + tip, top - 9.4, stage, eyes); arm(p, (sx - 1.4, top + 3.8), *ra, True, stage)
    else:
        leg(p, (hx - 3.6, hy), *l, True, stage, False); leg(p, (hx + 3.6, hy), *r, True, stage, False)
        arms = lambda: (arm(p, (sx - 6.8, top + 4.6 + breath * .5), *la, True, stage), arm(p, (sx + 6.8, top + 4.4 + breath * .5), *ra, True, stage, pocket)); arms(); torso(p, view, sx, top, hx, hy, stage); head(p, view, sx + tip, top - 9.4, stage, eyes)
    return p.image()
CYCLE = [(27, 3, 14), (17, 15, 0), (2, 7, 0), (-13, 3, -3), (-25, 9, -22), (-14, 42, -34), (10, 50, -8), (28, 24, 8)]
def key(i):
    p = [CYCLE[(int(i) + j) % 8] for j in (-1, 0, 1, 2)]; t = i % 1
    return tuple(.5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * t + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * t * t + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * t ** 3) for q in (0, 1, 2))
def walk(i, stage=4):
    a, b = key(i % 8), key((i + 4) % 8); s = lambda t: (-t * .75, -t * .75 + 14 + max(0, -t) * .5)
    return figure("side", stage, l=b[:2], r=a[:2], lt=b[2], rt=a[2], la=s(b[0]), ra=s(a[0]), lean=1, sway=.8 + .6 * math.sin(i * math.pi / 2), tip=.3)
def idle(view, stage=4, eyes=0, breath=0):
    if view == "side": return figure(view, stage, l=(7, 7), r=(-3, 1), la=(8, 18), ra=(-4, 16), eyes=eyes, tip=.4, breath=breath)
    if stage == 1: return figure(view, stage, l=(-3, 0), r=(3, 0), la=(-9, 5), ra=(9, -5))
    # weight on one leg, a hand in the pocket on the other side
    m = 1 if view == "front" else -1; near_, far = (-13, -8), (24, -30)
    if m > 0: return figure(view, stage, l=(-1, 0), r=(9, 4), la=near_, ra=far, eyes=eyes, hip=-.7, lean=.2, tip=.5, pocket=True, breath=breath)
    return figure(view, stage, l=(-9, -4), r=(1, 0), la=(-9, 6), ra=(9, -6), hip=.7, lean=-.2, tip=-.5, breath=breath)
if __name__ == "__main__":
    from PIL import Image as I
    bgc = "#6b6679"; W = I.new("RGBA", (420, 184), "#2b2733")
    for s in range(1, 5):
        x = 4 + (s - 1) * 104; bg = I.new("RGBA", (100, 100), bgc); bg.alpha_composite(near(s)); W.paste(bg, (x, 4))
        bg = I.new("RGBA", (100, 68), bgc); bg.alpha_composite(idle("front", s), (2, 2)); bg.alpha_composite(idle("side", s), (50, 2)); W.paste(bg, (x, 108))
    print(iterate(W, HERE / "iterations", "sebas", 4))
    r = I.open(Path.home() / "Documents/portofolio 2/Project 3 game/Art Concept/Reference/53a9d224-960b-4cb5-8d28-364398eb2902.png").convert("RGB"); T = I.new("RGB", (1660, 1010), "#2b2733")
    f = r.crop((396, 57, 637, 302)).resize((100, 101), I.Resampling.BOX).resize((500, 505), 0); T.paste(f, (0, 0)); bg = I.new("RGBA", (100, 101), "#2f2628"); bg.alpha_composite(near(4)); T.paste(bg.convert("RGB").resize((500, 505), 0), (510, 0))
    for i, (x0, x1) in enumerate(((50, 140), (163, 250), (285, 368))): c = r.crop((x0, 415, x1, 612)); T.paste(c.resize((round(c.width * 64 / 197), 64), I.Resampling.BOX).resize((round(c.width * 64 / 197) * 5, 320), 0), (1030 + i * 200, 0))
    for i, v in enumerate(("front", "side", "back")): bg = I.new("RGBA", (WW, HH), bgc); bg.alpha_composite(idle(v)); T.paste(bg.convert("RGB").resize((WW * 4, HH * 5), 0) if 0 else bg.convert("RGB").crop((4, 0, 44, 64)).resize((200, 320), 0), (1030 + i * 210, 330))
    for i in range(8): bg = I.new("RGBA", (WW, HH), bgc); bg.alpha_composite(walk(i)); T.paste(bg.convert("RGB").resize((WW * 4, HH * 5) if 0 else (WW * 4, HH * 4), 0), (i * 200, 700))
    T.save(sys.argv[1])
    # him, moving: breathing, a slow blink, and the walk
    fr = []
    for i in range(32):
        b = .5 + .5 * math.sin(i / 32 * 2 * math.pi) > .5; e = 2 if i in (20, 23) else 3 if i in (21, 22) else 0; c = I.new("RGBA", (216, 108), "#2b2733")
        bg = I.new("RGBA", (100, 100), bgc); bg.alpha_composite(near(4, e), (0, 0)); c.paste(bg, (4, 4)); fl = I.new("RGBA", (104, 100), bgc); fl.paste(I.new("RGBA", (104, 22), "#565164"), (0, 78))
        fl.alpha_composite(idle("front", 4, e, .6 if b else 0), (4, 24)); fl.alpha_composite(walk(i % 16 / 2), (54, 24)); c.paste(fl, (108, 4)); fr.append(c.convert("RGB").resize((864, 432), 0))
    q = fr[0].quantize(128, dither=I.Dither.NONE); g = [f.quantize(palette=q, dither=I.Dither.NONE) for f in fr]; g[0].save(HERE / "sebas.gif", save_all=True, append_images=g[1:], duration=75, loop=0)
    F.SIZE[:] = [100, 100]; sheet([near(4, i) for i in range(4)]).save(HERE / "face.png")
