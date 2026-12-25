"""Sebas, whole. A skeleton first: the hips are the pivot, the legs share the
step in front of and behind them, and the lowest foot is always on the ground."""
import face as F
from face import *
WW, HH, GROUND = 52, 60, 57
F.SIZE[:] = [WW, HH]
S1, S2, S3 = "#1a1622", "#262030", "#342c40"   # trousers
B0, B1 = "#241a1e", "#4a3433"                  # boots
def limb(a, b, w0, w1):
    dx, dy = b[0] - a[0], b[1] - a[1]; t = math.atan2(dy, dx); pts = []
    for i in range(13): q = t + math.pi / 2 + math.pi * i / 12; pts.append((a[0] + math.cos(q) * w0 / 2, a[1] + math.sin(q) * w0 / 2))
    for i in range(13): q = t - math.pi / 2 + math.pi * i / 12; pts.append((b[0] + math.cos(q) * w1 / 2, b[1] + math.sin(q) * w1 / 2))
    return mask(pts)
def down(p, deg, n): a = math.radians(deg); return (p[0] + math.sin(a) * n, p[1] + math.cos(a) * n)
#        thigh, knee  -- heel down, weight on it, under him, behind him, toe, lift, pass, reach
CYCLE = [(28, 3), (20, 16), (4, 8), (-11, 3), (-24, 8), (-15, 38), (10, 50), (29, 26)]
TH, CA = 8.0, 7.6
def leg(pic, hip, thigh, knee, near):
    k = down(hip, thigh, TH); a = down(k, thigh - knee, CA); q = Pic(); c = S2 if near else S1
    q.put(limb(hip, k, 6.2, 5.2) | limb(k, a, 5, 4.2), c)
    if near: q.put(limb((hip[0] + 1.4, hip[1]), (k[0] + 1.3, k[1]), 1.6, 1.4), S3)
    # the boot follows the shin, flat when it carries him
    t = math.radians(pitch(thigh, knee)); cs, sn = math.cos(t), math.sin(t)
    boot = [(-2.6, -1.6), (2.2, -1.6), (3.0, .2), (5.4, 1.0), (5.6, 2.9), (-2.8, 2.9)]; pts = [(a[0] + x * cs + y * sn, a[1] - x * sn + y * cs) for x, y in boot]
    m = mask(pts); q.put(m, B1 if near else B0); q.put(m & ~np.roll(m, -1, 0), B0); q.grow(K); pic.over(q)
def pitch(thigh, knee): a = thigh - knee; return max(-34, min(16, a * (.9 if a < -20 else .35)))
def foot(thigh, knee):
    t = math.radians(pitch(thigh, knee)); sole = max(-x * math.sin(t) + 2.9 * math.cos(t) for x in (-2.8, 5.6))
    return TH * math.cos(math.radians(thigh)) + CA * math.cos(math.radians(thigh - knee)) + sole
def head(pic, cx, cy, eyes=0, tilt=0):
    k = .262; at = lambda pts: [(cx + (p[0] - 54) * k, cy + (p[1] - 40) * k, *p[2:]) for p in pts]
    back = Pic(); back.shape(at([(24, 40), (12, 58, 1), (22, 60), (22, 70, 1), (36, 66), (44, 50)]), H0); back.grow(K)
    n = Pic(); n.shape(at([(36, 58, 1), (62, 58, 1), (62, 90, 1), (38, 90, 1)]), SDD, False)
    f = Pic(); f.shape(at([(34, 30), (56, 22), (77, 30), (79, 50), (76, 64), (67, 75), (56, 76), (44, 70), (35, 56)]), SK); f.grow(K)
    e = Pic(); e.shape(at([(25, 48), (31, 44), (36, 50), (35, 60), (29, 60)]), SK); e.grow(K)
    t = Pic(); t.shape(at([(60, 3), (44, 4), (29, 12), (17, 15, 1), (19, 24), (14, 30), (5, 33, 1), (13, 39), (8, 49, 1), (17, 51), (26, 46), (36, 46), (42, 60, 1), (46, 45), (56, 40), (62, 50, 1), (66, 34, 1), (74, 40), (78, 52), (84, 60, 1), (86, 50), (95, 50, 1), (91, 38), (98, 27, 1), (90, 17), (76, 6)]), H1)
    w = t.a[..., 3] > 0; t.put(mask(spline(at([(5, 20), (28, 16), (24, 34), (28, 54), (5, 54)]))) & w, H0)
    for p, ww in (([(56, 8), (40, 14), (30, 28), (36, 46)], 11), ([(62, 10), (54, 18), (50, 28), (52, 40)], 9), ([(70, 8), (84, 18), (88, 32), (82, 50)], 9)): t.put(mask(lock(at(p), ww * k)) & w, H3)
    for p in ([(60, 6), (44, 14), (38, 30), (42, 50)], [(64, 6), (64, 18), (64, 26), (66, 36)]): t.put(mask(lock(at(p), 5 * k)) & w, H0)
    t.line(K)
    for q in (back, n, f, e): pic.over(q)
    x, y = round(cx), round(cy)
    for ex in (x - 1, x + 4):
        if eyes == 0: pic.a[y + 2, ex:ex + 2] = rgb(K) + (255,); pic.a[y + 3:y + 5, ex + 1] = rgb("#2b1c24") + (255,); pic.a[y + 3, ex] = rgb(W) + (255,)
        else: pic.a[y + 4, ex:ex + 2] = rgb(K) + (255,)
    pic.a[y + 5, x + 3] = rgb(SD) + (255,); pic.a[y + 7, x + 1:x + 4] = rgb(SDD) + (255,); pic.a[y + 5:y + 8, x - 4] = rgb(SD) + (255,); pic.over(t)
def arm(pic, sh, a1, a2, near, paper=False):
    e = down(sh, a1, 6.6); h = down(e, a2, 6.2); q = Pic(); q.put(limb(down(e, a2, 6), down(e, a2, 9.2), 3.0, 3.2), SK if near else SD); q.grow(K)
    s = Pic(); s.put(limb(sh, e, 5.0, 4.6) | limb(e, h, 4.6, 4.4), C2 if near else C0); s.grow(K)
    if near: s.put(limb((sh[0] + 1.1, sh[1]), (e[0] + 1.1, e[1]), 1.6, 1.5) | limb((e[0], e[1] - .9), (h[0], h[1] - .9), 1.5, 1.3), C3)
    if paper:
        g = down(e, a2, 11); pp = Pic(); pp.shape([(g[0] - 1.5, g[1] - 3, 1), (g[0] + 7.5, g[1] - 4, 1), (g[0] + 7.5, g[1] + .8, 1), (g[0] - 1.5, g[1] + 1.8, 1)], "#e7d8b8", False); pp.a[round(g[1] - 2), round(g[0] + 3)] = rgb("#a83834") + (255,); pp.grow(K); pic.over(pp)
    pic.over(q); pic.over(s)
def man(l, r, la, ra, bob=None, eyes=0, sway=0, paper=False, nod=0, lean=0):
    """l, r: far and near leg as (thigh, knee). la, ra: far and near arm as (upper, fore)."""
    p = Pic(); hy = GROUND - max(foot(*l), foot(*r)) + (bob or 0); hx = 25
    top = hy - 15.5; sx = hx + lean
    arm(p, (sx + 2.2, top + 2.2), *la, False); leg(p, (hx + .9, hy), *l, False); leg(p, (hx - .7, hy), *r, True)
    # tee, then the coat over it, open in front, its hem a beat behind
    c = Pic(); c.shape([(sx - 5.6, top + 1), (sx - 2, top - 1), (sx + 3.5, top - 1), (sx + 6, top + 1.5), (hx + 6.2, hy - 4), (hx + 6.4 - sway * .4, hy + 4.6, 1), (hx + 1 - sway * .7, hy + 5, 1), (hx - 6 - sway, hy + 5.2, 1), (hx - 6, hy - 4)], C1)
    w = c.a[..., 3] > 0; c.put(mask([(sx + 1, top - 2), (sx + 5, top - 2), (hx + 4.4, hy + 2), (hx + 2.4, hy + 2)]) & w, T1); c.put(mask([(sx + 1, top - 2), (sx + 2.4, top - 2), (hx + 3, hy + 2), (hx + 2.2, hy + 2)]) & w, T0)
    c.put(mask([(hx + 2, hy - 1), (hx + 5, hy - 1), (hx + 5, hy + 6), (hx + 2.4, hy + 6)]) & w, S1)
    c.put(mask([(sx - 1.6, top - 2), (sx + 1.2, top - 2), (hx + 2.6, hy + 6), (hx + .2, hy + 6)]) & w, C3); c.put(mask([(sx - 7, top), (sx - 3.6, top), (hx - 3.6, hy + 7), (hx - 9, hy + 7)]) & w, C0)
    ed = w & ~np.roll(w, 1, 1); yy = np.indices(w.shape)[0]; c.put(ed & (yy > top + 2) & (yy < hy + 2), "#9a5238"); c.grow(K); p.over(c)
    head(p, sx + 1, top - 10 + nod, eyes); arm(p, (sx - 2.6, top + 2.4), *ra, True, paper)
    return p.image()
def key(i):
    """Between the eight drawn poses, eased like the joints of a real leg."""
    p = [CYCLE[(int(i) + j) % 8] for j in (-1, 0, 1, 2)]; t = i % 1
    return tuple(.5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * t + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * t * t + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * t ** 3) for q in (0, 1))
def step(i):
    a, b = key(i % 8), key((i + 4) % 8); s = lambda t: (-t * .85 + 2, -t * .85 + 2 + 14 + max(0, -t) * .5)
    return man(b, a, s(b[0]), s(a[0]), sway=1 + .7 * math.sin(i * math.pi / 2), lean=.8)
walk = [step(i / 2) for i in range(16)]
ST = ((-3, 2), (3, 2)); LOW = (3, 12)
def stand(ra, **k): return man(ST[1], ST[0], LOW, ra, **k)
post = [stand((2, 14)), stand((8, 40), paper=True), stand((20, 64), paper=True), stand((34, 82), paper=True), stand((44, 88), paper=True), stand((43, 88), paper=True, nod=1), stand((44, 88), eyes=1, nod=1), stand((34, 74)), stand((16, 40)), stand((3, 14)), stand((3, 14), nod=1, eyes=1)]
if __name__ == "__main__":
    out = Path(__file__).parent; sheet(walk).save(out / "walk.png"); sheet(post).save(out / "post.png")
    print(iterate(sheet(walk), out / "iterations", "walk", 4), iterate(sheet(post), out / "iterations", "post", 3))
