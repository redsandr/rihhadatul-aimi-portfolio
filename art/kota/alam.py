"""Outside town: the crossroad, the hill, the forest. Same coordinates as the map.
python alam.py [lihat] -> src/game/art/kota/{simpang,bukit,hutan,pohon}.webp + pohon.data.js"""
import json, sys
import tempat as T
import barang as G
from tempat import *
from PIL import Image
OUT = HERE.parents[1] / "src/game/art/kota"
N = {
 "sky":   ["#131a33", "#18213f", "#1f2b4e", "#28385f", "#354970", "#475d80", "#647791", "#8b97a3"],
 "far":   ["#17203a", "#1c2842", "#23324b", "#2b3d53", "#364b5c", "#455c67", "#5a7174", "#788c85"],
 "grass": ["#1c2a25", "#25372c", "#304734", "#3d5a3c", "#517045", "#6c894f", "#8fa55e", "#b8c077"],
 "moss":  ["#141f20", "#1b2a28", "#243731", "#2f473a", "#3e5a43", "#557049", "#768a55", "#a0a668"],
 "earth": ["#2a221f", "#3a2f28", "#4c3d32", "#614f40", "#79634c", "#947b5b", "#b0966d", "#cdb485"],
 "water": ["#14203a", "#182947", "#1f3558", "#28446e", "#385988", "#597bab", "#8da9cf", "#d0dbea"],
 "bark":  ["#1b181d", "#272126", "#352c2e", "#483b38", "#5f4d43", "#7a6350", "#997e60", "#bb9f77"],
 "leafy": ["#1b2c24", "#284233", "#35593c", "#477447", "#639053", "#86ab60", "#aec473", "#d6da92"],
 "white": ["#3a3f46", "#575c60", "#777b7c", "#979a96", "#b5b6ac", "#cfcdbd", "#e4dfca", "#f4eed8"],
 "pine":  ["#101c20", "#152528", "#1c3231", "#25423c", "#325548", "#476c53", "#668660", "#8fa271"],
 "bamboo":["#1f2a1f", "#2c3b28", "#3f5232", "#566c3c", "#738947", "#94a453", "#b7bc66", "#d9d384"],
 "stone": ["#23262f", "#30343e", "#41464f", "#565b62", "#6f7376", "#8c8e8b", "#aba99e", "#cdc6b2"],
 "glow":  ["#5a3526", "#8a4d2b", "#bb6e33", "#df9440", "#f2b957", "#fbd87c", "#fdeaa8", "#fff6d2"],
 "red":   ["#2b1a24", "#43242d", "#603136", "#87413a", "#b0533c", "#d06f45", "#e99a5a", "#f7c78a"],
 "cream": ["#4a4640", "#635c51", "#7f7564", "#9c8f77", "#b8a98a", "#d3c39f", "#e8dab7", "#f7efd4"],
 "teal":  ["#16323a", "#1d444a", "#27595c", "#357370", "#4b9288", "#6cb5a3", "#9bd6c0", "#d2f2e0"],
 "ink":   ["#0b0d15", "#10131d", "#161a26", "#1e2230", "#292d3b", "#373b48", "#4a4d58", "#62646c"],
}
r = random.Random(12)
def new(w, h): s = Scene(w, h, N); T.W, T.H = w, h; return s
def out(s, warm=0):
    im = np.zeros((s.h, s.w, 4), np.uint8); v = np.clip(s.val, 0, 7)
    for i, n in enumerate(s.names): hit = s.mat == i; im[hit, :3] = np.array(s.ramps[n])[v[hit]]; im[hit, 3] = 255
    return Image.fromarray(im)
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
def heaven(s, h, a=0, b=4, stars=110, seed=3):
    """Flat bands, a broken edge between them, stars that thin out towards the ground."""
    n = b - a
    for y in range(h):
        k = (y / h) ** 1.25 * n; base = int(k); f = np.clip((k - base - .72) / .28, 0, 1); row = np.arange(s.w); s.mat[y] = s.names.index("sky"); s.val[y] = a + base + (B4[y % 4, row % 4] < f)
    q = random.Random(seed)
    for _ in range(stars): x, y = q.randrange(s.w), int(q.random() ** 1.5 * h * .86); s.rect(x, y, 1, 1, "sky", 7 if q.random() < .4 else 6)
    for _ in range(stars // 30): x, y = q.randrange(s.w), int(q.random() * h * .5); s.rect(x - 1, y, 3, 1, "sky", 6); s.rect(x, y - 1, 1, 3, "sky", 6); s.rect(x, y, 1, 1, "cream", 7)
def moon(s, cx, cy, R_=11):
    for j in range(-R_, R_ + 1): k = round((R_ * R_ - j * j) ** .5); s.rect(cx - k, cy + j, 2 * k + 1, 1, "cream", 6)
    for x, y, w, h in ((-5, -4, 4, 3), (2, 1, 5, 3), (-3, 5, 3, 2)): s.rect(cx + x, cy + y, w, h, "cream", 5)
def cloud(s, x, y, w, v=4):
    for j, (a, b) in enumerate(((.3, .5), (.12, .78), (0, 1), (.2, .7))): s.rect(round(x + a * w), y + j, round(b * w), 1, "sky", v + (j == 0))
def hills(s, y, hi, waves, m, v, seed, rim=True):
    ys = []
    for x in range(s.w):
        k = sum(a * math.sin(x / w + seed * (i + 1)) for i, (w, a) in enumerate(waves)); top = round(y - hi * (.55 + .45 * k)); s.rect(x, top, 1, y - top + 1, m, v); ys.append(top)
        if rim: s.rect(x, top, 1, 1, m, v + 1)
    return ys
def mist(s, y, n, m="far", v=5, dens=.5, seed=1):
    """Fog in flat strips, thicker in the middle."""
    q = random.Random(seed)
    for j in range(n):
        k = 1 - abs(j / n * 2 - 1)
        for _ in range(int(s.w / 34 * k * dens * 4)): w = q.randint(14, 58); s.rect(q.randrange(-20, s.w), y + j, w, 1, m, v)
def tufts(s, x0, y0, w, h, n, m, vs, tall=4, avoid=None):
    for _ in range(n):
        x, y = x0 + r.randrange(w), y0 + r.randrange(h)
        if avoid is not None and avoid[min(s.h - 1, y), min(s.w - 1, x)]: continue
        v = r.choice(vs); q = r.randint(2, tall); s.rect(x, y - q, 1, q, m, v); s.rect(x + 1, y - q + 1, 1, q - 1, m, v - 1); s.rect(x - 1, y - q + 2, 1, max(1, q - 2), m, v - 1)
        if r.random() < .4: s.rect(x + 2, y - q + 2, 1, q - 2, m, v)
CLUMP = [(0, 0, 3), (1, 1, 4), (-1, 2, 3)]
def meadow(s, y0, m="grass", v=3, seed=5):
    """One tone, and short strokes on it that gather where the light would. No spots."""
    yy, xx = np.mgrid[y0:s.h, 0:s.w]; q = seed * 1.7
    f = np.sin(xx / 71 + q) + np.sin(yy / 33 - q + np.sin(xx / 83) * 2) + .6 * np.sin((xx + yy * 2.6) / 41 + q * 2)
    s.mat[y0:] = s.names.index(m); s.val[y0:] = v
    for _ in range(s.w * (s.h - y0) // 34):
        x, y = r.randrange(s.w), r.randrange(y0, s.h); k = f[y - y0, x] / 2.6 + r.uniform(-.75, .75)
        if abs(k) < .42: continue
        d = 1 if k > 0 else -1; n = r.randint(2, 6)
        for dx, dy, w in (CLUMP if r.random() < .3 else CLUMP[:1]): s.rect(x + dx, y + dy, n if dy else w, 1, m, v + d)
def path(s, lines, wide, m="earth", v=4, hub=None):
    """Trodden earth with a ragged edge, two worn tracks, stones pushed to the side. Returns where it is."""
    yy, xx = np.mgrid[0:s.h, 0:s.w]; best = np.full((s.h, s.w), 999.0)
    for pts, w in zip(lines, wide):
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            k = np.clip(((xx - ax) * (bx - ax) + (yy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); d = np.hypot(xx - ax - (bx - ax) * k, (yy - ay - (by - ay) * k) * 1.25) / w; best = np.minimum(best, d)
    if hub:
        for hx, hy, a, b in hub: best = np.minimum(best, 1 + (np.hypot((xx - hx) / a, (yy - hy) / b) - 1) * a / 24)
    n = .10 * np.sin(xx / 5.1 + yy / 9) + .08 * np.sin(yy / 4.3 - xx / 13) + .06 * np.sin(xx / 2.2 + yy / 1.9); d = best + n; on = d < 1; mi = s.names.index(m)
    s.mat[on] = mi; s.val[on] = v; s.val[on & (d > .8)] = v - 1; s.val[on & (d < .3)] = v + 1; s.val[on & (d < -.6) & (np.sin(xx / 9 + np.sin(yy / 6) * 2) + np.sin(yy / 3.7 + xx / 31) > .9)] = v; ring = (d >= 1) & (d < 1.12); s.val[ring] -= 1
    s.val[on & (np.abs(d - .5) < .07) & (np.sin(xx / 7 + yy / 5) > -.3)] = v - 1
    ys, xs = np.nonzero(on)
    for _ in range(len(ys) // 60): i = r.randrange(len(ys)); s.bump(xs[i], ys[i], r.randint(2, 5), 1, r.choice((-1, 1)) if d[ys[i], xs[i]] > .3 else -1)
    ys, xs = np.nonzero((d > .86) & (d < 1.1))
    for _ in range(len(ys) // 70):
        i = r.randrange(len(ys)); x, y = int(xs[i]), int(ys[i]); w = r.randint(2, 5); s.rect(x, y, w, 2, "stone", 4); s.rect(x, y, w, 1, "stone", 5); s.rect(x, y + 2, w, 1, m, v - 2)
    return d < 1.06
def boulder(s, x, y, w, h, m="stone"):
    for j in range(h):
        k = (1 - (1 - (j + 1) / h) ** 2.2) ** .5; n = round(w / 2 * k); s.rect(x - n, y - h + j, 2 * n, 1, m, 3 if j > h * .35 else 4); s.rect(x + n // 3, y - h + j, n - n // 3, 1, m, 2)
    s.rect(x - w // 5, y - h, w // 3, 1, m, 6); s.rect(x - w // 2, y, w, 1, "earth", 1)
    for _ in range(w // 5): s.rect(x - w // 3 + r.randrange(w // 2), y - h + r.randrange(max(1, h // 2)), 4, 1, "moss", 5)

# ------------------------------------------------------------------ things that stand
def palm(seed, h=172, w=124, nuts=True):
    s = new(w, h); q = random.Random(seed); c = w // 2 + 6; lean = q.choice((-1, 1)) * 10; top = 44
    X = lambda y: c - lean * ((h - y) / (h - top)) ** 1.7 + 0
    for y in range(top, h): x = round(X(y)); n = 5 if y < h - 12 else 7; s.rect(x - n // 2, y, n, 1, "bark", 4); s.rect(x - n // 2, y, 1, 1, "bark", 6); s.rect(x + n // 2, y, 1, 1, "bark", 2); (s.rect(x - n // 2, y, n, 1, "bark", 3) if y % 6 == 0 else None)
    cx = round(X(top)); 
    if nuts: [(s.rect(cx + dx, top + dy, 6, 6, "earth", 4), s.rect(cx + dx, top + dy, 3, 2, "earth", 6)) for dx, dy in ((-8, 1), (3, 2), (-3, 5))]
    fr = ((3.5, 52), (2.9, 50), (-.36, 52), (.24, 50), (3.95, 46), (2.45, 40), (-.8, 47), (.72, 38), (4.4, 38), (-1.25, 38), (4.75, 30))
    for i, (a, L) in enumerate(fr):                           # each frond droops under its own leaves
        P = [(cx + math.cos(a) * k, top + math.sin(a) * k * .8 + (k / L) ** 2 * 34 - 13 * math.sin(k / L * 2.6)) for k in range(L)]; d = 1 if math.cos(a) > 0 else -1; v = 2 + (i % 3)
        for k, (x, y) in enumerate(P):
            u = k / L; n = round(17 * math.sin(min(1, u * .95 + .16) * math.pi) ** .8)
            if k > 3:
                for z in range(n): s.rect(round(x + d * z * .38), round(y + z * .9), 1, 1, "grass", v - (1 if z > n * .55 or k % 3 == 0 else 0) + (k % 4 == 1))
                for z in range(round(n * .42)): s.rect(round(x + d * z * .75), round(y - z * .55), 1, 1, "grass", v + (k % 2))
        for x, y in P: s.rect(round(x), round(y), 1, 1, "bamboo", 6 if i < 4 else 5)
    return s
def bamboo(seed, w=92, h=150):
    s = new(w, h); q = random.Random(seed)
    for i in range(13):
        x0 = w / 2 + (i - 6) * 2.4 + q.uniform(-1, 1); lean = (i - 6) * 3.4 + q.uniform(-4, 4); top = q.randint(4, 34); v = 2 + (i * 5) % 4
        for y in range(h - 1, top, -1):
            k = (h - y) / (h - top); x = round(x0 + lean * k ** 2.2); s.rect(x, y, 3 if k < .5 else 2, 1, "bamboo", v); s.rect(x, y, 1, 1, "bamboo", min(7, v + 1))
            if (h - y) % 13 == 5: s.rect(x - 1, y, 5 if k < .5 else 4, 1, "bamboo", v - 1); s.rect(x, y - 1, 3, 1, "bamboo", min(7, v + 2))
            if k > .42 and (h - y) % 9 == (i * 3) % 9:
                for d in (-1, 1): L = q.randint(6, 12); s.line(x, y, x + d * L, y + q.randint(2, 7), "bamboo", 3 + q.randrange(3)); s.line(x, y + 1, x + d * (L - 3), y + q.randint(4, 9), "bamboo", 2 + q.randrange(2))
    for _ in range(90): x, y = w / 2 + q.gauss(0, w * .2), q.randint(4, 74); s.rect(round(x), y, 5, 1, "bamboo", q.choice((2, 3, 4, 5))); s.rect(round(x) + 1, y + 1, 3, 1, "bamboo", 2)
    for i in range(12): s.line(w / 2 - 20 + i * 3.6, h - 1, w / 2 - 20 + i * 3.6 + q.randint(-3, 3), h - q.randint(4, 9), "grass", 3)
    return s
def tall(seed, w=72, h=158):
    """A pine that has nothing to do with this climate: straight, bare below, dark above."""
    s = new(w, h); q = random.Random(seed); c = w // 2; foot = h - 1
    for y in range(20, h): n = 3 + (y > 60) + (y > 110) + (y > h - 6) * 2; s.rect(c - n // 2, y, n, 1, "bark", 2); s.rect(c - n // 2, y, 1, 1, "bark", 4); (s.rect(c - n // 2 + 1, y, 2, 1, "bark", 1) if y % 5 == seed % 5 else None)
    for y, d in ((h - 34, 1), (h - 27, -1), (h - 41, -1)): s.line(c, y, c + d * q.randint(5, 9), y - 3, "bark", 2)
    y = 2; k = 0
    while y < h - 46:                                         # boughs, each hanging lower at the tip
        u = y / (h - 46); half = round(3 + (w / 2 - 6) * u ** .8 * q.uniform(.84, 1.06)); off = q.randint(-1, 1)
        for x in range(-half, half + 1):
            t = abs(x) / max(1, half); drop = round(t ** 1.5 * (5 + 5 * u)); th = max(1, round((1 - t) * (5 + 6 * u)) + (x * 7 + k * 3) % 3); v = 2 if x > half * .15 else 3
            s.rect(c + off + x, y + drop, 1, th, "pine", v); s.rect(c + off + x, y + drop, 1, 1, "pine", v + (2 if x < 0 and (x + k) % 3 else 1)); (s.rect(c + off + x, y + drop + th, 1, 1, "pine", 1) if (x + k) % 2 else None)
        y += round(6 + 5 * u); k += 1
    s.rect(c, 0, 1, 5, "pine", 4); return s
def mango(seed):

    s = G.tree(seed, 104, 152); q = new(1, 1).ramps; s.ramps = {**s.ramps, "leaf": q["leafy"], "wood": q["bark"]}; return s

def crown(s, clumps, m, q):
    """Heavy clumps of leaves, back to front, each lit from the upper left."""
    def leaf(x, y, v): s.rect(x, y, 3, 1, m, v); s.rect(x + q.randrange(2), y + 1, 2, 1, m, max(0, v - 1))
    for cx, cy, k in sorted(clumps, key=lambda z: z[1]):
        for j in range(-round(k * .8), round(k * .8) + 1):
            z = max(0, k * k - (j * 1.25) ** 2) ** .5
            if z > 1: z += 1.8 * math.sin(j * 1.1 + cx); s.rect(round(cx - z), round(cy + j), round(2 * z), 1, m, 1 if j > k * .3 else 2)
        for _ in range(round(k * k * .36)):
            f, d = q.random() * 2 * math.pi, q.random() ** .5; dx, dy = math.cos(f) * d * k, math.sin(f) * d * k * .8; up = -(dy + dx * .35) / k; leaf(round(cx + dx), round(cy + dy), 5 if up > .66 else 4 if up > .42 else 3 if up > 0 else 2 if up > -.45 else 1)
        for _ in range(round(k * .6)): f = q.random() * 2 * math.pi; leaf(round(cx + math.cos(f) * (k + 1)), round(cy + math.sin(f) * (k * .8 + 1)), 4 if math.sin(f) < -.2 else 1)
def oak():
    """Older than the road. The trunk twists, the roots grip, and there is a hollow somebody could post a letter in."""
    w, h = 196, 178; s = new(w, h); q = random.Random(31); c = 98
    for (x0, y0, x1, y1, n) in ((92, 96, 44, 56, 9), (104, 94, 152, 50, 9), (98, 92, 92, 34, 9), (60, 70, 30, 74, 5), (136, 66, 170, 72, 5), (96, 60, 120, 30, 5)): s.line(x0, y0, x1, y1, "bark", 2, n); s.line(x0, y0 - 1, x1, y1 - 1, "bark", 4, max(1, n // 3))
    for y in range(80, h - 4):
        k = (y - 80) / (h - 84); half = 15 + 4 * abs(k - .45) * 2 + 17 * max(0, k - .72) ** 1.2 * 3; x = c + math.sin(y / 17) * 3
        for i in range(-round(half), round(half) + 1):
            u = i / half; tw = math.sin(i * .55 + math.sin(y / 13 + i * .07) * 2.2); v = 4 if u < -.55 else 3 if u < .1 else 2 if u < .62 else 1; s.rect(round(x + i), y, 1, 1, "bark", max(0, v - 1) if tw < -.55 else v + (tw > .8))
    for d, L, y0 in ((-1, 34, 158), (1, 36, 160), (-1, 22, 166), (1, 24, 167)):      # roots
        for i in range(L): y = y0 + 13 * (i / L) ** .7 + math.sin(i / 3); n = max(2, round(7 * (1 - i / L))); s.rect(round(c + d * (20 + i)), round(y), 2, n, "bark", 2); s.rect(round(c + d * (20 + i)), round(y), 2, 1, "bark", 5 if d < 0 else 4)
    for j in range(-10, 11): n = round(7 * (1 - (j / 10.5) ** 2) ** .5); s.rect(c - 2 - n - 2, 122 + j, 2 * n + 4, 1, "bark", 4 if j < 3 else 2); s.rect(c - 2 - n, 122 + j, 2 * n, 1, "bark", 0)
    for _ in range(26): x, y = c + q.randint(-17, 4), q.randint(130, h - 8); s.rect(x, y, q.randint(3, 7), 1, "moss", q.choice((4, 5, 6)))
    crown(s, [(98 + math.cos(i / 13 * 6.28) * 66, 48 + math.sin(i / 13 * 6.28) * 27, q.uniform(16, 22)) for i in range(13)] + [(98 + math.cos(i / 7 * 6.28) * 34, 42 + math.sin(i / 7 * 6.28) * 15, 21) for i in range(7)] + [(98, 34, 22)], "leafy", q); return s
def semak(seed, flower=None):
    s = new(46, 28); q = random.Random(seed); crown(s, [(10, 19, 8), (35, 19, 8.5), (17, 13, 9.5), (28, 12, 10), (23, 18, 10)], "leafy", q); s.rect(5, 26, 36, 2, "leafy", 0)
    for _ in range(9 if flower else 0): x, y = q.randint(6, 38), q.randint(6, 20); s.rect(x, y, 2, 2, flower, 6); s.rect(x, y, 1, 1, flower, 7)
    return s
def birch():
    s = new(64, 116); q = random.Random(4); c = 32
    for y in range(34, 116): x = c + round(math.sin(y / 23) * 2); n = 5 + (y > 80) + (y > 108) * 2; s.rect(x - n // 2, y, n, 1, "white", 5); s.rect(x - n // 2, y, 1, 1, "white", 7); s.rect(x + n - n // 2 - 2, y, 2, 1, "white", 3)
    for y in (50, 61, 69, 80, 92, 101): s.rect(c - 2 + q.randint(-1, 1), y, 4, 1, "ink", 2); s.rect(c - 1, y + 1, 2, 1, "ink", 2)
    for a, b in ((-15, 22), (14, 18), (-9, 12)): s.line(c, 48, c + a, b, "white", 4, 2)
    crown(s, [(32, 15, 12), (18, 24, 11), (46, 23, 11), (26, 32, 9), (40, 33, 9)], "bamboo", q); return s

# ------------------------------------------------------------------ places
def simpang():
    W, H = 760, 470; s = new(W, H); heaven(s, 134, 1, 5, 120, 4); moon(s, 620, 34)
    for x, y, w in ((60, 34, 84), (210, 22, 60), (470, 46, 96), (668, 60, 70)): cloud(s, x, y, w)
    # a volcano nobody in town mentions, with its own small cloud
    for x in range(W): d = abs(x - 214); t = round(130 - max(0, 92 - d ** .93 * .62) - 5 * math.sin(x / 31)); (s.rect(x, t, 1, 131 - t, "far", 2), s.rect(x, t, 1, 2, "far", 3 if x < 214 else 2)) if t < 130 else None
    for i in range(18): s.line(214 + (i - 9) * 3, 48 + abs(i - 9) * 3, 214 + (i - 9) * 11, 100 + (i * 7) % 20, "far", 1 if i % 2 else 3)
    cloud(s, 186, 38, 44, 5); cloud(s, 214, 45, 60, 5); hills(s, 131, 40, ((90, .7), (33, .3)), "far", 3, 1.4); mist(s, 98, 16, "far", 5, .5, 4); hills(s, 133, 22, ((41, .6), (17, .4)), "far", 1, 2.6)
    for x in range(8, W, 23):                                 # the village line: palms, bamboo, two lit kitchens
        if 336 < x < 440: continue
        h = 20 + (x * 7) % 19; X = x + (x * 3) % 9; s.line(X, 133, X + (x % 5) - 2, 133 - h, "far", 0); [s.line(X + (x % 5) - 2, 133 - h, X + (x % 5) - 2 + dx, 133 - h + dy, "far", 0) for dx, dy in ((-8, 2), (-6, 5), (8, 2), (6, 5), (-3, 7), (4, 7), (-5, -3), (5, -3))]
        if x % 3 == 0:
            for q in range(10): s.rect(X + 8 - q, 133 - 12 + q // 2 + abs(q - 5), 8, 14, "far", 0)
    for x in (150, 512, 676): s.poly([(x - 9, 128), (x + 9, 128), (x + 5, 121), (x - 5, 121)], "far", 0); s.rect(x - 7, 128, 14, 6, "far", 0); s.rect(x - 3, 129, 4, 3, "glow", 3)
    for x in range(340, 440, 7): h = 44 + (x * 11) % 26; [s.rect(x - round(j / h * 7), 134 - h + j, round(j / h * 14) + 1, 1, "far", 0) for j in range(h)]     # and the forest, waiting
    meadow(s, 132, "grass", 3, 5); s.rect(0, 132, W, 2, "grass", 1); mist(s, 128, 12, "far", 6, .35, 9)
    # far paddies, stepping down towards you
    for i, (x, y, w, h) in enumerate(((470, 146, 120, 9), (606, 143, 140, 11), (452, 162, 150, 12), (616, 162, 140, 13), (20, 148, 96, 9), (128, 150, 90, 9))):
        s.rect(x - 2, y - 2, w + 4, h + 4, "grass", 2); s.rect(x - 2, y - 2, w + 4, 1, "grass", 5); s.rect(x, y, w, h, "water", 3); [s.rect(x + 3 + (k * 11) % (w - 8), y + 2 + (k * 5) % (h - 3), 1, 2, "bamboo", 4) for k in range(w // 4)]; s.rect(x + w // 3, y + 2, 16, 1, "water", 6)
    fields = [(452, 344, 132, 34), (598, 344, 146, 34), (470, 392, 120, 36), (604, 392, 140, 36), (500, 442, 240, 24)]
    on = path(s, [[(0, 306), (380, 306), (760, 300)], [(386, 132), (380, 306), (392, 470)]], [27, 23], "earth", 4, [(383, 306, 46, 30)])
    for x, y, w, h in fields:                                 # flat water that holds the moon, seedlings in lines
        s.rect(x - 6, y - 6, w + 12, h + 12, "earth", 3); s.rect(x - 6, y - 6, w + 12, 2, "grass", 5); s.rect(x - 6, y + h + 3, w + 12, 3, "earth", 1); s.rect(x, y, w, h, "water", 2); s.rect(x, y, w, 2, "water", 1)
        for j in range(5, h, 7):
            for i in range(4 + (j % 2) * 3, w - 3, 6):
                if r.random() < .12: continue
                v = 2 + r.randrange(3); a = x + i + r.randint(-1, 1); q = r.randint(3, 5); s.rect(a, y + j - q, 1, q, "bamboo", v + 1); s.rect(a + 1, y + j - q + 2, 1, q - 2, "bamboo", v); s.rect(a - 1, y + j - q + r.randint(0, 2), 1, 2, "bamboo", v); s.rect(a, y + j, 1, 2, "water", 1)
        for _ in range(w // 18): a = r.randrange(w - 14); b = r.randrange(3, h - 2); s.rect(x + a, y + b, r.randint(5, 11), 1, "water", 5)
        k = 620 - x
        if 0 < k < w: [s.rect(max(x, 620 - (3 + (j * 5) % 4)), y + j, 5 + (j * 7) % 5, 1, "water", 7 if j % 6 else 6) for j in range(4, h, 3)]
        tufts(s, x - 6, y - 4, w + 10, 3, w // 6, "grass", (4, 5, 6))
    s.rect(448, 326, 300, 5, "water", 2); s.rect(448, 326, 300, 1, "earth", 2); s.rect(448, 331, 300, 1, "grass", 5); [s.rect(456 + i * 31, 328, 12, 1, "water", 5) for i in range(9)]
    for i, x in enumerate(range(40, 208, 12)): y = 176 + round(math.sin(x) * 1.6); s.rect(x, y, 11, 9, "stone", 3); s.rect(x, y, 11, 2, "stone", 5); s.rect(x + 9, y + 2, 2, 7, "stone", 2); (s.rect(x + 2, y + 1, 6, 2, "moss", 5) if i % 3 == 0 else None)
    for x, y, w, h in ((206, 246, 22, 10), (330, 214, 18, 9), (736, 254, 26, 12), (30, 390, 24, 11), (352, 372, 14, 7)): boulder(s, x, y, w, h)
    tufts(s, 0, 150, W, 316, 620, "grass", (4, 5, 6), 5, on | (s.mat == s.names.index("water"))); return s

def bukit():
    W, H = 640, 400; s = new(W, H); heaven(s, 154, 0, 5, 230, 8)
    q = random.Random(2)
    for _ in range(1100):                                     # the band across the middle
        x = q.randrange(W); y = round(66 - (x - W / 2) * .16 + (q.random() + q.random() + q.random() - 1.5) * 34)
        if 0 < y < 138: s.rect(x, y, 1 + (q.random() < .2), 1, "sky", q.choice((3, 4, 4, 5, 6)))
    hills(s, 138, 26, ((120, .7), (37, .3)), "far", 2, .5); mist(s, 124, 8, "far", 4, .4, 6)
    s.rect(0, 136, W, 50, "water", 2); s.rect(0, 136, W, 1, "water", 5)
    for _ in range(110): y = q.randrange(138, 178); s.rect(q.randrange(W), y, 3 + (y - 136) // 4, 1, "water", q.choice((3, 3, 4, 5)))
    for x in (470, 505, 598): s.rect(x - 4, 145, 9, 2, "ink", 1); s.rect(x, 141, 1, 4, "ink", 1); s.rect(x - 1, 140, 2, 2, "glow", 6); [s.rect(x - 1 + y % 2, y, 2, 1, "glow", 3) for y in (149, 152, 156)]
    # his street, seen from behind and above, in the order it stands in
    at = lambda x, y, w, h, m, v: s.rect(x, y - 13, w, h, m, v)
    at(52, 176, 380, 10, "ink", 3)
    for x in range(56, 430, 11): h = 5 + (x * 7) % 7; at(x, 178 - h, 10, h + 6, "ink", 2 + (x % 3 == 0)); (at(x + 3, 179 - h, 2, 2, "glow", 3) if x % 4 == 0 else None)
    def house(x, w, h, m, v, win=(), roof_=5):
        at(x, 184 - h, w, h, m, v); at(x + w - 2, 184 - h, 2, h, m, v - 1)
        for j in range(roof_): at(x - 2 + j, 184 - h - roof_ + j * 0 + (roof_ - 1 - j) * 1 - (roof_ - 1) + roof_ - 1, w + 4 - 2 * j, 1, "earth", 2 + (j == roof_ - 1))
        for a, b, c in win: at(x + a, 184 - h + b, 3, 4, "glow", c)
    house(84, 46, 17, "stone", 4, ((7, 6, 4), (34, 6, 4))); s.poly([(98, 154), (116, 154), (107, 145)], "stone", 4); at(105, 163, 4, 2, "cream", 5)
    house(166, 46, 25, "stone", 3, ((8, 14, 1),)); at(186, 164, 6, 6, "glow", 6); at(187, 165, 4, 4, "glow", 7); at(184, 163, 10, 1, "cream", 5)      # one yellow pixel, he says. It is four.
    house(256, 50, 23, "far", 4, ((8, 12, 5), (16, 12, 5), (30, 12, 5), (38, 12, 5))); at(258, 165, 2, 8, "red", 5)
    house(330, 40, 16, "far", 4); at(338, 173, 24, 8, "red", 4); at(338, 173, 24, 2, "red", 5)
    at(384, 148, 30, 36, "stone", 3); at(412, 148, 2, 36, "stone", 2); [at(388 + i * 8, 152 + j * 8, 4, 5, "glow" if (i * 3 + j) % 4 == 1 else "ink", 4 if (i * 3 + j) % 4 == 1 else 3) for i in range(3) for j in range(4)]
    for x in (74, 136, 156, 220, 246, 316, 376, 424): at(x, 172, 1, 13, "ink", 4); at(x - 1, 170, 3, 3, "glow", 6); at(x - 2, 185, 5, 1, "glow", 2)
    at(230, 179, 12, 2, "teal", 4); at(231, 181, 10, 3, "glow", 4)                                  # the satay cart, smoking
    for i in range(6): at(236 + round(math.sin(i) * 2) + i // 2, 177 - i * 3, 3, 1, "stone", 4)
    s.rect(0, 173, 440, 16, "grass", 1)
    for x in range(0, 440, 6): s.rect(x, 172 + (x * 7) % 3, 7, 3, "grass", 1); s.rect(x + 2, 176 + (x * 5) % 9, 4, 1, "grass", 2)
    # the slope between here and there: steps of field, a few crowns
    for x in range(0, W): t = 184 + round(3 * math.sin(x / 43) + 2 * math.sin(x / 15)); s.rect(x, t - (14 if x > 440 else 0) - (0 if x < 440 else round(5 * math.sin(x / 27))), 1, 40, "grass", 1)
    meadow(s, 192, "grass", 3, 9)
    for x in range(W): t = 188 + round(3 * math.sin(x / 31 + 2)); s.rect(x, t, 1, 8, "grass", 3 if (x // 3) % 2 else 2); s.rect(x, t, 1, 1, "grass", 5)
    on = path(s, [[(120, 400), (140, 320), (260, 280), (420, 270), (520, 280)]], [17], "earth", 4, [(340, 270, 88, 24), (490, 268, 54, 18)])
    for x, y, w, h in ((206, 330, 26, 12), (566, 330, 30, 14), (70, 296, 18, 9), (402, 350, 16, 8)): boulder(s, x, y, w, h)
    tufts(s, 0, 200, W, 198, 480, "grass", (4, 5, 6), 6, on); return s

def hutan(paths, oak, camp):
    W, H = 860, 730; s = new(W, H); heaven(s, 122, 0, 4, 60, 40)
    q = random.Random(6)
    for layer, (v, base, lo, hi, step) in enumerate(((3, 128, 70, 104, 17), (2, 128, 52, 96, 13), (1, 130, 34, 84, 11))):   # three rows of trunks, fog between them
        for x in range(-8, W + 10, step):
            h = q.randint(lo, hi); X = x + q.randint(-3, 3)
            s.rect(X - 1, base - h, 2, h, "far", v)
            for j in range(0, round(h * .72), 2): n = round(1 + j / h * (13 if layer else 11)) + (j // 2) % 3; s.rect(X - n, base - h + j, 2 * n, 2, "far", v)
        mist(s, 104 - layer * 14, 14, "far", 4 - layer // 2, .55 if layer < 2 else .2, layer + 2)
    meadow(s, 122, "moss", 3, 7); s.rect(0, 122, W, 4, "moss", 1)
    hubs = [(oak[0], oak[1] + 14, 142, 80), (camp[0], camp[1] + 14, 82, 40), (180, 256, 84, 38)]
    on = path(s, paths, [20, 15, 15, 15][: len(paths)] + [15] * 9, "earth", 3, hubs)
    for hx, hy, a, b in hubs[:1]:                              # a circle worn into the clearing by something that walks round the oak
        for i in range(700): f = i / 700 * 2 * math.pi; k = 1 + .02 * math.sin(f * 9); (s.bump(round(hx + math.cos(f) * a * .72 * k) + r.randint(-3, 3), round(hy + math.sin(f) * b * .72 * k) + r.randint(-2, 2), 3, 1, -1) if math.sin(f * 7) + math.sin(f * 3.3) > -.5 else None)
    for i in range(9):                                         # roots of the oak
        f = i / 9 * 2 * math.pi + .3; x, y = oak[0], oak[1] - 40
        for k in range(46): X = oak[0] + 4 + math.cos(f) * (16 + k * 1.1) + math.sin(k / 5 + i) * 2; Y = oak[1] - 46 + math.sin(f) * (8 + k * .45); s.rect(round(X), round(Y), 3 if k < 22 else 2, 2, "bark", 4); s.rect(round(X), round(Y), 2, 1, "bark", 5)
    # the pond, with a rim of stones and somebody else's stars in it
    def pool(cx, cy, a, b, m, v): [s.rect(round(cx - a * (1 - (j / b) ** 2) ** .5), cy + j, round(2 * a * (1 - (j / b) ** 2) ** .5), 1, m, v) for j in range(-b, b + 1)]
    pool(170, 540, 75, 35, "moss", 1); pool(170, 541, 71, 31, "water", 1); pool(170, 538, 70, 29, "water", 2); pool(164, 532, 46, 15, "water", 3)
    for _ in range(26): x = q.randint(112, 224); y = q.randint(518, 562); s.rect(x, y, q.randint(4, 11), 1, "water", q.choice((4, 4, 5, 6)))
    for i in range(26): f = i / 26 * 2 * math.pi; x, y = 170 + math.cos(f) * 75, 541 + math.sin(f) * 34; (boulder(s, round(x), round(y) + 3, q.randint(7, 13), q.randint(4, 7)) if i % 5 else tufts(s, round(x) - 3, round(y), 8, 4, 4, "moss", (5, 6), 9))
    for x, y in ((140, 534), (196, 548), (204, 526)): s.rect(x, y, 9, 3, "moss", 5); s.rect(x + 1, y - 1, 7, 1, "moss", 6); s.rect(x + 4, y - 3, 2, 2, "cream", 6)
    for _ in range(620): x, y = q.randrange(W), q.randrange(132, H); s.rect(x, y, 3, 1, "earth", q.choice((2, 3, 4)))      # needles
    for x, y, w, h in ((86, 392, 34, 17), (640, 470, 30, 14), (300, 560, 26, 12), (560, 640, 38, 18), (780, 336, 32, 15), (330, 214, 26, 12), (60, 640, 30, 14), (782, 604, 28, 13), (520, 214, 22, 10)): boulder(s, x, y, w, h)
    for x, y in ((320, 470), (560, 420), (520, 210), (110, 330), (700, 420), (360, 640), (500, 640), (600, 330), (250, 360), (636, 566)):
        for dx, h in ((0, 8), (8, 5), (-7, 4), (13, 3)): s.rect(x + dx, y - h, 2, h, "stone", 6); s.rect(x + dx - 3, y - h - 1, 8, 2, "teal", 5); s.rect(x + dx - 2, y - h - 2, 6, 1, "teal", 7); s.rect(x + dx - 1, y - h - 3, 4, 1, "teal", 6)
    for x, y in ((210, 420), (640, 380), (300, 664), (90, 470), (760, 470), (560, 540), (380, 520), (690, 640)):          # ferns lying in rosettes
        for k in range(9):
            a = math.pi + k / 8 * math.pi
            for i in range(17): X = x + math.cos(a) * i * 1.2; Y = y + math.sin(a) * i * .72 + i * i * .03; s.rect(round(X), round(Y), 2, 1, "moss", 5 if k % 2 else 4); (s.rect(round(X), round(Y) + 1, 1, 2, "moss", 4) if i % 2 else None)
    tufts(s, 0, 134, W, 592, 620, "moss", (4, 5), 6, on | (s.mat == s.names.index("water"))); return s

THINGS = {**{f"kelapa{i}": (lambda i=i: palm(i)) for i in (1, 2, 3)}, "mangga1": lambda: mango(2), "mangga2": lambda: mango(5), "ek": oak, "birch": birch, "semak1": lambda: semak(3), "semak2": lambda: semak(8, "cream"), "semak3": lambda: semak(13, "red"), "bambu1": lambda: bamboo(4), "bambu2": lambda: bamboo(9), **{f"pinus{i}": (lambda i=i: tall(i, 60 + i * 4, 146 + i * 7)) for i in (1, 2, 3, 4, 5)}}
if __name__ == "__main__":
    paths, oak, camp = json.loads((HERE / "hutan.json").read_text())
    pics = {"simpang": out(simpang()), "bukit": out(bukit()), "hutan": out(hutan(paths, oak, camp))}
    for n, im in pics.items(): im.save(OUT / f"{n}.webp", lossless=True, quality=100, method=6)
    ims = {n: out(f()) for n, f in THINGS.items()}; box = {n: i.getbbox() for n, i in ims.items()}
    # the trunk stays in the middle, so the game can stand it on a point
    x = 0; at = {}; cut = {}
    for n, i in ims.items():
        a = np.array(i)[-3:, :, 3].any(0).nonzero()[0]; c = int((a[0] + a[-1] + 1) // 2); b = box[n]; h = max(c - b[0], b[2] - c); cut[n] = i.crop((c - h, b[1], c + h, i.height)); at[n] = [x, 0, 2 * h, i.height - b[1]]; x += 2 * h + 1
    sheet = Image.new("RGBA", (x, max(v[3] for v in at.values())))
    for n, i in cut.items(): sheet.paste(i, (at[n][0], 0))
    sheet.save(OUT / "pohon.webp", lossless=True, quality=100, method=6)
    (HERE.parents[1] / "src/game/town/pohon.data.js").write_text("// Written by art/kota/alam.py: where each tree is in the sheet (x, y, w, h).\nexport const TREES_AT = " + json.dumps(at) + ";\n")
    if "lihat" in sys.argv:
        c = Image.new("RGB", (1410, 880), (60, 70, 62)); c.paste(pics["simpang"], (0, 0)); c.paste(pics["bukit"], (770, 0)); c.paste(sheet, (0, 480), sheet); c.save(HERE / "iterations/alam.png"); pics["hutan"].save(HERE / "iterations/hutan.png")
