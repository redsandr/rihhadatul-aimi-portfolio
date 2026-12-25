"""Sebas, near. Learned from his own Art Concept sheet: flat skin, heavy lids
with the iris hanging from them, hair over the brow, a hook for a nose. The
hair is made of locks, each a tapered curl, laid from the back to the front."""
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / ".claude/skills/pixel-art/engine"))
from px import *
from PIL import ImageDraw
from feat import features
import numpy as np

N, Q = 100, 8
SIZE = [100, 100]  # what the shapes below are drawn on; hand.py changes it
K = "#0c0a10"
SK, SD, SDD, SL = "#d49474", "#b77662", "#7f524c", "#e3aa86"
H0, H1, H2, H3, H4 = "#15111a", "#1f1922", "#2a222c", "#392e38", "#524249"
C0, C1, C2, C3 = "#14111a", "#1f1b26", "#2c2633", "#3f3745"
T0, T1, W = "#6f6666", "#a3958e", "#dcc3b0"
RIM = "#b86a3e"

def mask(pts):
    w, h = SIZE; im = Image.new("L", (w * Q, h * Q)); ImageDraw.Draw(im).polygon([(x * Q, y * Q) for x, y, *_ in pts], fill=255)
    return np.asarray(im.resize((w, h), Image.Resampling.BOX)) >= 128
def spline(pts, n=10):
    """A closed soft line through the points; a point given as (x, y, 1) stays sharp."""
    out, m = [], len(pts)
    for i in range(m):
        a, b, c, d = (pts[(i + j) % m] for j in (-1, 0, 1, 2)); a = b if len(b) > 2 else a; d = c if len(c) > 2 else d
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in (0, 1)))
    return out
def lock(p, w, t0=0, t1=1, k=1.0):
    L, R = [], []
    for i in range(41):
        t = t0 + (t1 - t0) * i / 40; u = 1 - t
        x, y = (u ** 3 * p[0][q] + 3 * u * u * t * p[1][q] + 3 * u * t * t * p[2][q] + t ** 3 * p[3][q] for q in (0, 1))
        dx, dy = (3 * u * u * (p[1][q] - p[0][q]) + 6 * u * t * (p[2][q] - p[1][q]) + 3 * t * t * (p[3][q] - p[2][q]) for q in (0, 1))
        n = math.hypot(dx, dy) or 1; r = w / 2 * k * ((.6 + .8 * t) if t < .5 else (max(0, 2 * (1 - t))) ** .75)
        L.append((x - dy / n * r, y + dx / n * r)); R.append((x + dy / n * r, y - dx / n * r))
    return L + R[::-1]
class Pic:
    def __init__(s): s.a = np.zeros((SIZE[1], SIZE[0], 4), np.uint8)
    def put(s, m, c): s.a[m] = rgb(c) + (255,)
    def shape(s, pts, c, soft=True): s.put(mask(spline(pts) if soft else pts), c)
    def rows(s, x, y, text, col):
        for j, r in enumerate(text):
            for i, ch in enumerate(r):
                if ch in col: s.a[y + j, x + i] = rgb(col[ch]) + (255,)
    def over(s, o): m = o.a[..., 3] > 0; s.a[m] = o.a[m]
    def grow(s, c, n=1):
        for i in range(n):
            m = s.a[..., 3] > 0; p = np.pad(m, 1); g = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
            if i % 2: g |= p[:-2, :-2] | p[2:, 2:] | p[:-2, 2:] | p[2:, :-2]
            s.put(g & ~m, c)
    def line(s, c):
        m = s.a[..., 3] > 0; p = np.pad(m, 1); s.put(m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]), c)
    def image(s): return Image.fromarray(s.a, "RGBA")
def hair(pic, p, w, c=H1, edge=None, patch=None):
    """One curl. `edge` draws its near side, `patch` is a soft lighter stretch."""
    m = mask(lock(p, w)); pic.put(m, c)
    if patch: pic.put(mask(lock(p, w, patch[0], patch[1], .7)) & m, H2)
    if edge: pic.put(m & ~np.roll(m, 1, 1), edge)
EYES = {
 0: (["..kkkkkkkkkk..", ".kkkkkkkkkkkkk", "kk.wwwiiiiiwk.", "...wwwiiiiiw..", "...wwwiIIIiw..", "....wwiIIIiw..", ".....wiIIIi...", "......dddd...."], ["..kkkkkkkk", ".kkkkkkkkkk", "..wwiiiiwk", "..wwiiiiw.", "..wwiIIiw.", "...wiIIiw.", "...wiIIi..", "....ddd..."]),
 1: (["..............", "..kkkkkkkkkk..", ".kkkkkkkkkkkkk", "kk.wwiiiiiwkk.", "....wiIIIiw...", ".....kkkkk....", ".............."], ["..........", "..kkkkkkkk", ".kkkkkkkkkk", "..wiiiiwkk", "...iIIiw..", "...kkkk...", ".........."]),
 2: (["..............", "..............", ".kkkkkkkkkkkk.", "kkkkkkkkkkkkkk", "k...iiiiii..k.", ".....kkkk.....", ".............."], ["..........", "..........", ".kkkkkkkkk", "kkkkkkkkkkk", "...iiiii.k", "....kkk...", ".........."]),
 3: (["..............", "..............", "..............", "kk..........kk", ".kkk......kkk.", "...kkkkkkkk...", ".....d..d....."], ["..........", "..........", "..........", "kk.......kk", ".kkk...kkk.", "...kkkkk...", ".....d...."])}
def face(eyes=0):
    out = Pic()
    # ---- coat, shirt
    b = Pic(); b.shape([(-4, 101, 1), (-2, 93), (12, 85), (30, 78), (44, 76), (66, 77), (80, 83), (93, 92), (97, 101, 1)], C1)
    b.shape([(-4, 101, 1), (-2, 94), (10, 87), (20, 84), (14, 92), (12, 101, 1)], C0); b.shape([(38, 76, 1), (66, 76, 1), (62, 101, 1), (40, 101, 1)], T1, False); b.shape([(38, 76, 1), (46, 80, 1), (45, 101, 1), (38, 101, 1)], T0, False)
    # ---- hair behind the neck
    back = Pic()
    for p, w in (([(28, 30), (14, 48), (24, 56), (12, 61)], 16), ([(32, 42), (22, 58), (34, 64), (20, 70)], 15), ([(38, 48), (32, 62), (38, 68), (29, 75)], 10)): hair(back, p, w, H0)
    back.line(K); back.grow(K)
    # ---- neck and ear, face
    f = Pic(); f.shape([(33, 58, 1), (58, 72), (60, 81), (58, 90, 1), (48, 86), (34, 78, 1)], SD); f.shape([(35, 60, 1), (56, 74, 1), (56, 80), (48, 78), (38, 71)], SDD); f.grow(K)
    e = Pic(); e.shape([(27, 48), (31, 46), (35, 49), (36, 58), (33, 61), (29, 58), (26, 53)], SK); e.shape([(29, 50), (32, 50), (33, 55), (31, 57), (29, 54)], SDD); e.grow(K)
    h = Pic(); h.shape([(36, 28), (56, 20), (74, 28), (76, 44), (75, 56), (73, 63), (68, 70), (62, 75), (56, 75.5), (48, 72), (40, 65), (36, 56), (35, 44)], SK)
    h.shape([(35, 44), (42, 47), (43, 57), (49, 65), (57, 73), (54, 76), (46, 72), (39, 64), (36, 56)], SD)
    s = Pic(); s.shape([(38, 30), (56, 22), (74, 30), (74.5, 45), (70, 43), (64, 47), (59, 53), (53, 45), (45, 47), (41, 52), (38, 44)], SD); s.a[h.a[..., 3] == 0] = 0; h.over(s)
    h.grow(K, 2)
    # ---- the crown, then the locks over it
    t = Pic()
    # the outline by hand: soft runs, and curls that end in a point
    t.shape([(60, 5), (49, 4), (40, 6), (34, 9), (29, 12), (24, 16), (18, 15, 1), (20, 20), (17, 25), (17, 29), (13, 31), (7, 31, 1), (12, 36), (15, 38), (13, 43), (8, 47, 1), (15, 48), (18, 50), (16, 56, 1), (23, 53), (27, 47), (33, 45), (36, 49), (39, 56), (44, 61, 1), (43, 53), (44, 46), (50, 43), (55, 38), (56, 44), (61, 54, 1), (62, 44), (64, 36), (68, 28, 1), (71, 35), (75, 41), (76, 50), (78, 54), (82, 60, 1), (83, 55), (85, 54), (93, 56, 1), (89, 50), (88, 45), (96, 42, 1), (91, 37), (91, 29), (90, 23), (97, 21, 1), (89, 16), (84, 10), (73, 6)], H1)
    whole = t.a[..., 3] > 0
    def inside(q, c): t.put(mask(q) & whole, c)
    # far side of the head turns from the light
    inside(spline([(24, 14), (30, 13), (26, 24), (25, 36), (28, 48), (16, 56), (6, 48), (6, 30), (16, 24)]), H0); inside(spline([(86, 24), (99, 20), (97, 42), (94, 57), (84, 66), (85, 52), (88, 40)]), H0)
    # masses that catch it: wide in the middle, thin at both ends
    for p, w in (([(52, 8), (36, 12), (28, 26), (33, 42)], 9), ([(56, 10), (44, 18), (37, 34), (42, 56)], 8), ([(59, 11), (50, 20), (46, 30), (48, 41)], 8), ([(62, 11), (57, 22), (56, 36), (60, 48)], 6), ([(70, 9), (80, 15), (86, 28), (81, 48)], 8), ([(66, 11), (72, 18), (76, 28), (78, 42)], 6)): inside(lock(p, w), H2)
    # few lines, each starting at the crown and parting ways
    for p, w, c in (([(61, 8), (42, 12), (30, 26), (35, 47)], 1.8, H0), ([(62, 9), (48, 16), (40, 32), (43, 48)], 1.9, K), ([(62, 10), (54, 20), (51, 28), (55, 39)], 2.0, K), ([(64, 9), (64, 18), (65, 24), (68, 30)], 2.0, K), ([(66, 8), (78, 14), (84, 32), (78, 54)], 1.9, H0), ([(68, 8), (86, 12), (92, 30), (86, 46)], 1.7, H0), ([(44, 9), (33, 14), (26, 23), (26, 34)], 1.6, K), ([(20, 32), (22, 38), (20, 44), (22, 50)], 1.5, K)): inside(lock(p, w), c)
    # the shine: one bowed band, broken into small bricks
    for x, y, w, n in ((29, 26, 2, 3), (32, 24, 3, 4), (37, 23, 2, 3), (43, 22, 2, 4), (46, 21, 3, 3), (50, 21, 1, 3), (56, 21, 2, 4), (59, 21, 2, 3), (70, 20, 2, 3), (73, 21, 1, 4), (78, 21, 2, 3), (81, 23, 2, 4), (84, 25, 1, 3)):
        t.a[y:y + n, x:x + w] = rgb(H3) + (255,); t.a[y + 1:y + n, x:x + 1] = rgb(H4) + (255,)
    full = t.a[..., 3] > 0; t.line(K); t.grow(K)
    # the lamp is behind him, low and warm: a broken line down the back of it
    p_ = np.pad(full, 2); inner = p_[2:-2, 1:-3] & ~p_[2:-2, :-4]; yy, xx = np.indices(full.shape)
    t.put(inner & (xx < 34) & (yy > 8) & (yy < 29) & (yy != 15) & (yy != 20), RIM)
    # ---- coat collar in front
    c = Pic(); c.shape([(33, 73, 1), (38, 80, 1), (43, 101, 1), (18, 101, 1), (25, 82, 1)], C2, False); c.shape([(34, 76, 1), (37, 81, 1), (40, 99, 1), (34, 99, 1), (30, 86, 1)], C3, False)
    c2 = Pic(); c2.shape([(60, 76, 1), (66, 74, 1), (75, 83, 1), (80, 101, 1), (59, 101, 1), (58, 86, 1)], C2, False); c2.shape([(65, 77, 1), (72, 84, 1), (76, 99, 1), (68, 99, 1), (64, 85, 1)], C3, False)
    yy, xx = np.indices(b.a.shape[:2]); bm = b.a[..., 3] > 0; b.put(bm & ~np.roll(bm, 1, 0) & (xx > 3) & (xx < 25) & (xx % 13 < 10), RIM)
    b.grow(K, 2); c.grow(K); c2.grow(K)
    for q in (back, b, f): out.over(q)
    pts = [(38, 80), (42, 88), (50, 92), (56, 89), (59, 82)]
    for i in range(0, 34, 2):
        u = i / 33 * 4; j = min(3, int(u)); k = u - j; out.put(np.pad(np.ones((1, 1), bool), ((round(pts[j][1] + (pts[j + 1][1] - pts[j][1]) * k), N - 1 - round(pts[j][1] + (pts[j + 1][1] - pts[j][1]) * k)), (round(pts[j][0] + (pts[j + 1][0] - pts[j][0]) * k), N - 1 - round(pts[j][0] + (pts[j + 1][0] - pts[j][0]) * k)))), W)
    for q in (h, e, c, c2, t): out.over(q)
    features(out, lock, mask, {"lids": "late", "brow": "low", "nose": "straight", "mouth": "flat", "skin": (SK, SD, SDD, SL), "iris": ("#1c161c", "#46343a"), "lips": SDD, "dark": "#5b3336", "line": K, "browcol": K, "white": W}, eyes)
    return out.image()
def beside(im, k=8):
    """The reference and the drawing, the same size: the only honest test."""
    p = Path(sys.argv[1])  # the reference sheet, kept outside this repo
    r = Image.open(p).convert("RGB").crop((396, 57, 637, 302)).resize((N, 101), Image.Resampling.BOX); s = Image.new("RGB", (N * 2 * k + 16, 101 * k), "#000")
    s.paste(r.resize((N * k, 101 * k), 0), (0, 0)); bg = Image.new("RGBA", im.size, "#2f2628"); bg.alpha_composite(im); s.paste(bg.convert("RGB").resize((N * k, N * k), 0), (N * k + 16, 0)); return s
if __name__ == "__main__":
    f = [face(i) for i in range(4)]; print(inspect(f[0])); print(iterate(sheet(f), Path(__file__).parent / "iterations", "face", 4)); beside(f[0]).save(sys.argv[1])
