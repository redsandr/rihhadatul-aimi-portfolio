"""Gang Belakang, the lane behind the coffee shop: three terraces, five homes, one tap.
Same painter as the street. It is seen from the front like everything else, so going
up the picture is going up the hill. The sky is a sheet of its own.
python gang.py [lihat] -> src/game/art/kota/{gang,ganglangit}.webp"""
import sys
import tempat as T
from tempat import *
import jalan as J
import alam as A
OUT = HERE.parents[1] / "src/game/art/kota"
W, H = 560, 800
SKYH = 150
q = random.Random(31)

def slabs(s, x, y, w, h, m, v, bw=26, bh=11, dark=.03):
    """Worn slabs, no two rows alike. A few are cracked, a few have moss in the joint."""
    s.rect(x, y, w, h, m, v)
    for j, b in enumerate(range(y, y + h, bh)):
        s.rect(x, b, w, 1, m, v - 1); a = x + (j * 17) % bw - bw
        while a < x + w:
            n = bw + q.randint(-5, 5); c, d = max(x, a), min(x + w, a + n); e = min(bh, y + h - b)
            if d > c:
                k = q.random()
                if k < dark: s.rect(c, b + 1, d - c - 1, e - 1, m, v - 1)
                elif k < .16: s.rect(c, b + 1, d - c - 1, 1, m, v + 1)
                s.rect(d - 1, b, 1, e, m, v - 1)
                if q.random() < .05 and d - c > 14: s.line(c + 4, b + 2, c + 9, b + e - 2, m, v - 1)
                if q.random() < .10: s.rect(d - 2, b + e - 3, 2, 2, "leaf", 2)
            a += n
    speck(s, x, y, w, h, w * h // 170, 1, 4); speck(s, x, y, w, h, w * h // 190, -1, 5)

def stones(s, x, y, w, h, m="stone", v=2, top=True):
    """A retaining wall of river stone: what holds the street above up."""
    s.rect(x, y, w, h, m, v - 1); j = 0
    for b in range(y, y + h, 8):
        a = x - (j % 2) * 7; j += 1
        while a < x + w:
            n = q.randint(9, 17); c, d = max(x, a), min(x + w, a + n - 1); e = min(7, y + h - b)
            if d - c > 1:
                z = v + (q.random() < .16) - (q.random() < .2); s.rect(c, b, d - c, e, m, z); s.rect(c, b, d - c, 1, m, z + 1)
                if d - c > 5 and e > 4: s.rect(c, b, 1, 1, m, v - 1); s.rect(d - 1, b, 1, 1, m, v - 1); s.rect(c, b + e - 1, 1, 1, m, v - 1)
            a += n
    for _ in range(w * h // 260): a, b = x + q.randrange(max(1, w - 4)), y + q.randrange(h - 2); s.rect(a, b, q.randint(2, 4), 2, "leaf", 2 + (q.random() < .3))
    s.bump(x, y, w, h, -1); s.bump(x, y + h - 9, w, 9, -1)
    if top: s.rect(x, y - 4, w, 5, m, v + 1); s.rect(x, y - 4, w, 1, m, v + 3); s.rect(x, y + 1, w, 2, "ink", 1); [s.rect(a, y - 3, 1, 4, m, v) for a in range(x + 11, x + w, 23)]

def steps(s, x, y, w, h, rise, m="stone", v=3, lean=5):
    """Going up means going away: a tread in the light, a riser out of it, a little narrower each time."""
    n = round(h / rise); s.rect(x - 6, y, w + 12, h, "ink", 1)
    for i in range(n):
        b = y + round(i * h / n); e = y + round((i + 1) * h / n) - b; k = round(lean * (1 - i / (n - 1))); a, c = x + k, w - 2 * k
        s.rect(a, b, c, e, m, v); s.rect(a, b, c, 1, m, v + 2); s.rect(a, b + e - 4, c, 4, m, v - 2); s.rect(a, b + e - 1, c, 1, "ink", 1)
        s.rect(a + c // 2 - 10, b, 20, 1, m, v + 1); s.rect(a + c // 2 - 8, b + 1, 16, e - 5, m, v)              # hollow where everybody steps
        for _ in range(2): z = a + q.randrange(c - 8); s.rect(z, b + 1 + q.randrange(2), q.randint(3, 8), 1, m, v + (1 if q.random() < .5 else -1))
        if q.random() < .35: s.rect(a + (0 if q.random() < .5 else c - 4), b + e - 4, 4, 2, "leaf", 3)
        # a low wall on the left, and on the right the gutter that runs down beside it
        s.rect(a - 6, b, 6, e, m, v - 1); s.rect(a - 6, b, 2, e, m, v + 1); s.rect(a + c, b, 5, e, "ink", 2); s.rect(a + c + 1, b, 2, e, "sea", 2); s.rect(a + c + 5, b, 3, e, m, v - 1); s.rect(a + c + 5, b, 1, e, m, v + 1)

def window(s, x, y, w, h, lit, frame="wood", v=3, bars=1):
    s.rect(x - 3, y - 3, w + 6, h + 6, frame, v); s.rect(x - 3, y - 3, w + 6, 1, frame, v + 2); s.rect(x - 1, y - 1, w + 2, h + 2, "ink", 1)
    if lit:
        for j in range(h): s.rect(x, y + j, w, 1, "glow", max(1, lit - (j * 3) // h), True)
    else: s.rect(x, y, w, h, "sky", 3); s.line(x + 2, y + h - 5, x + min(w - 3, h - 8), y + 2, "sky", 4, 2)
    for i in range(1, bars + 1): s.rect(x + i * w // (bars + 1), y, 1, h, "ink", 2, bool(lit))
    s.rect(x, y + h // 3, w, 1, "ink", 2, bool(lit)); s.rect(x - 5, y + h + 3, w + 10, 3, frame, v + 2); s.rect(x - 5, y + h + 6, w + 10, 1, frame, v - 1)

def door(s, x, base, w, h, m, v=3, frame="wood"):
    y = base - h; s.rect(x - 3, y - 3, w + 6, h + 3, frame, 2); s.rect(x - 3, y - 3, w + 6, 1, frame, 4); s.rect(x, y, w, h, m, v); s.rect(x, y, w, 1, m, v + 2); s.rect(x, y, 1, h, m, v + 1)
    for a, b in ((5, h // 2 - 9), (h // 2 + 2, h // 2 - 8)): s.rect(x + 4, y + a, w - 8, b, m, v - 1); s.rect(x + 4, y + a + b - 1, w - 8, 1, m, v + 1); s.rect(x + w - 5, y + a, 1, b, m, v + 1)
    s.rect(x + w - 4, y + h // 2 - 2, 2, 4, "glow", 3, True); s.rect(x - 4, base - 1, w + 8, 3, "stone", 4); s.rect(x - 4, base + 2, w + 8, 1, "stone", 1)

def bulb(s, x, y):
    s.rect(x - 1, y - 6, 3, 2, "steel", 3); s.rect(x, y - 4, 1, 2, "ink", 1); s.rect(x - 3, y - 2, 7, 1, "steel", 4); s.rect(x - 1, y - 1, 3, 4, "glow", 7, True)

def tin(s, x0, x1, top, eave, v=3, lean=4):
    """Corrugated iron: ribs, rust running down from every nail."""
    n = eave - top
    for j in range(n):
        k = j / n; a, b = round(x0 + lean * (1 - k)), round(x1 - lean * (1 - k)); s.rect(a, top + j, b - a, 1, "tin", v)
        for x in range(a, b):
            z = (x - x0) % 6
            if z == 0: s.pixel(x, top + j, "tin", v - 2)
            elif z == 1: s.pixel(x, top + j, "tin", v - 1)
            elif z == 3: s.pixel(x, top + j, "tin", v + 1)
    s.rect(x0 + lean, top - 1, x1 - x0 - 2 * lean, 2, "tin", v + 1); s.rect(x0 + 2, top + n // 2, x1 - x0 - 4, 1, "tin", v - 1)
    for _ in range((x1 - x0) // 15): a = q.randrange(x0 + 6, x1 - 8); b = top + q.choice((2, n // 2 + 1)); s.rect(a, b, q.randint(2, 4), q.randint(4, max(5, n // 2 - 2)), "rust", q.choice((2, 3)))
    s.rect(x0 - 1, eave, x1 - x0 + 2, 1, "tin", v + 2); s.rect(x0 - 1, eave + 1, x1 - x0 + 2, 3, "ink", 1)

def cement(s, x, y, w, h, bw=44, bh=17, m="pave", v=2):
    """Poured by the neighbours, a square at a time, never by the same one twice."""
    s.rect(x, y, w, h, m, v)
    for j, b in enumerate(range(y, y + h, bh)):
        s.rect(x, b, w, 1, m, v - 1)
        for a in range(x - (j * 19) % bw, x + w, bw):
            s.rect(a, b, 1, bh, m, v - 1); z = q.random()
            if z < .10: s.rect(a + 1, b + 1, bw - 1, bh - 1, m, v - 1); s.rect(a + 1, b + 1, bw - 1, 1, m, v)
            elif z < .2: s.line(a + 6, b + 2, a + 13, b + 8, m, v - 1); s.line(a + 13, b + 8, a + 11, b + bh - 2, m, v - 1)
            if z > .86: s.rect(a - 1, b + bh - 4, 3, 3, "leaf", 2); s.rect(a, b + bh - 6, 1, 3, "leaf", 3)
    speck(s, x, y, w, h, w * h // 420, 1, 4); speck(s, x, y, w, h, w * h // 380, -1, 5)
def worn(s, pts, m="stone", v=2):
    """Old paving that shows through the cement where people really walk."""
    for (a, b), (c, d) in zip(pts, pts[1:]):
        n = max(1, round(math.hypot(c - a, (d - b) * 1.4) / 15))
        for i in range(n):
            k = (i + .5) / n
            for side in (-1, 1):
                if q.random() < .22: continue
                x, y = round(a + (c - a) * k + side * q.randint(7, 12)), round(b + (d - b) * k + q.randint(-3, 3)); w, h = q.randint(12, 19), q.randint(6, 9)
                s.rect(x - w // 2, y - h // 2, w, h, m, v); s.rect(x - w // 2 + 1, y - h // 2, w - 2, 1, m, v + 1); s.rect(x - w // 2, y + h - h // 2 - 1, w, 1, m, v - 1); s.rect(x - w // 2, y - h // 2, 1, 1, "pave", 2); s.rect(x + w - w // 2 - 1, y - h // 2, 1, 1, "pave", 2)

# ------------------------------------------------------------------ the sky and what is far
def heaven():
    s = Scene(W, SKYH, A.N); T.W, T.H = W, SKYH; A.heaven(s, SKYH, 0, 4, 90, 9)
    A.cloud(s, 60, 26, 90); A.cloud(s, 330, 16, 120); A.cloud(s, 232, 44, 60, 3)
    return s
def far(s):
    for x in range(W):                                       # the hill with the tree, and nearer the backs of roofs
        t = round(76 - 15 * math.sin((x + 40) / 190) - 5 * math.sin(x / 47)); s.rect(x, t, 1, 190 - t, "leaf", 1); s.rect(x, t, 1, 1, "leaf", 2)
    s.rect(300, 46, 2, 14, "leaf", 1); [s.rect(301 - k, 40 + abs(j), 2 * k, 1, "leaf", 1) for j, k in zip(range(-5, 6), (4, 7, 9, 10, 11, 11, 10, 10, 8, 6, 3))]
    for x, w, top in ((-14, 70, 86), (206, 62, 88), (262, 74, 74), (356, 60, 84), (478, 96, 78)):
        s.rect(x + 5, top + 16, w - 10, 190 - top - 16, "sky", 3)
        for j in range(16): k = j / 16; s.rect(round(x + 11 * (1 - k)), top + j, round(w - 22 * (1 - k)), 1, "tile", 1 if j % 4 else 0)
        s.rect(x + 11, top - 1, w - 22, 1, "tile", 3)
        for i in range(w // 24): s.rect(x + 14 + i * 21, top + 24 + (i * 7) % 9, 6, 8, "glow", 2 if (i + x) % 3 == 0 else 0, True)

# ------------------------------------------------------------------ the top: a guard post, two homes, a wall to lean on
def upper(s):
    slabs(s, 0, 182, W, 102, "stone", 2, 32, 13); s.bump(214, 184, W - 214, 5, -1)
    # what closes the terrace at the back
    plaster(s, 214, 146, 58, 38, "stone", 2); s.rect(214, 143, 58, 3, "stone", 4); plaster(s, 334, 146, 62, 38, "stone", 2); s.rect(334, 143, 62, 3, "stone", 4); plaster(s, 484, 140, 76, 44, "stone", 2); s.rect(484, 137, 76, 3, "stone", 4)
    for a, b in ((214, 58), (334, 60), (484, 76)):
        for _ in range(b // 2): x, y = a + q.randrange(b - 3), 141 + int(q.random() ** 2 * 26); s.rect(x, y, 3, 2, "leaf", 2 + q.randrange(2))
        for _ in range(b // 7): x = a + q.randrange(b); s.line(x, 183, x + q.randint(-2, 2), 177 - q.randrange(4), "leaf", 3)
    nenek(s); ramli(s); pos(s)
def nenek(s):
    a, b = 20, 218
    roof(s, a - 8, b + 8, 68, 100, 12); plaster(s, a, 105, b - a, 78, "mint", 3); s.bump(a, 105, b - a, 6, -1); s.rect(a, 168, b - a, 15, "mint", 2); s.rect(a, 167, b - a, 1, "mint", 5)
    for x in (a, b - 5): s.rect(x, 105, 5, 78, "mint", 4); s.rect(x + (4 if x == a else 0), 105, 1, 78, "mint", 2)
    peel(s, 82, 152); peel(s, 196, 112); peel(s, 30, 110)
    # two windows with lace, one of them lit, a cat could sit on either sill
    for x, lit in ((40, 0), (156, 5)):
        window(s, x, 118, 38, 32, lit, "cream", 3, 3)
        for i in range(38): s.rect(x + i, 118, 1, 7 + (i * 3) % 4, "cream", 5 if lit else 3, bool(lit))
        for k in (0, 1): s.poly([(x + k * 37, 118), (x + k * 37 + (9 if not k else -9), 118), (x + k * 37 + (3 if not k else -3), 149), (x + k * 37, 149)], "cream", 5 if lit else 3, bool(lit))
    s.rect(170, 141, 4, 8, "ink", 2, True); s.rect(169, 138, 6, 4, "glow", 1, True); s.rect(181, 143, 6, 6, "ink", 2, True)
    door(s, 101, 183, 28, 67, "green", 3, "cream")
    s.rect(107, 122, 16, 13, "glow", 4, True); s.rect(115, 122, 1, 13, "green", 2, True); s.rect(107, 128, 16, 1, "green", 2, True)
    s.rect(112, 108, 7, 5, "cream", 5); s.rect(114, 109, 3, 3, "blue", 4)                                      # the house number, enamel, too worn to read
    # tiles on the porch, laid by somebody with an eye
    s.rect(a, 184, b - a, 27, "tile", 2)
    for y in range(184, 211, 9):
        for i, x in enumerate(range(a, b, 9)):
            m = ("cream", "tile")[(i + (y - 184) // 9) % 2]; s.rect(x, y, min(8, b - x), 8, m, 3); s.rect(x, y, min(8, b - x), 1, m, 4)
    s.rect(a, 211, b - a, 4, "stone", 3); s.rect(a, 211, b - a, 1, "stone", 5); s.rect(a, 215, b - a, 1, "ink", 1)
    for x in (92, 138): s.rect(x, 106, 3, 78, "cream", 4); s.rect(x + 2, 106, 1, 78, "cream", 2)               # two thin posts
    s.rect(92, 106, 49, 2, "cream", 5); bulb(s, 115, 101 + 9)
    # her garden is the strip between the porch and the fence
    for _ in range(34): x = a + q.randrange(b - a); 0 if 96 < x < 134 else s.line(x, 222, x + q.randint(-2, 2), 217 - q.randrange(3), "leaf", 2 + q.randrange(2))
def ramli(s):
    a, b = 396, 484
    roof(s, a - 7, b + 7, 60, 90, 8); plaster(s, a, 95, b - a, 88, "cream", 3); s.bump(a, 95, b - a, 5, -1); s.rect(a, 170, b - a, 13, "blue", 3); s.rect(a, 169, b - a, 1, "blue", 5)
    for x in (a, b - 4): s.rect(x, 95, 4, 88, "cream", 4)
    door(s, 408, 183, 26, 67, "blue", 3); window(s, 446, 112, 28, 34, 6, "blue", 3, 1)
    # brushes in a jar, and something still on the easel
    s.rect(450, 138, 6, 8, "ink", 2, True); [s.line(451 + i * 2, 138, 450 + i * 3, 131, "ink", 2, 1, True) for i in range(3)]; s.poly([(461, 126), (472, 126), (472, 142), (461, 142)], "cream", 6, True); s.rect(463, 132, 7, 5, "blue", 5, True); s.line(466, 142, 462, 146, "ink", 2, 1, True)
    s.rect(412, 100, 18, 9, "ink", 2); s.rect(413, 101, 16, 7, "blue", 3); s.rect(415, 104, 12, 1, "cream", 5)  # SATPAM, too small to read, very straight
    bulb(s, 440, 108); s.rect(b + 2, 100, 3, 80, "steel", 3); s.rect(b + 2, 100, 1, 80, "steel", 4)
    for y in (118, 150): s.rect(b, y, 6, 2, "steel", 2)
def pos(s):
    """Four posts and a roof. The whole safety of the town, and room for two to sit."""
    a, b, base = 280, 352, 206
    for x in (a + 4, b - 8): s.rect(x, 128, 4, 50, "wood", 2)
    s.rect(a + 4, 144, b - a - 8, 34, "wood", 2); [s.rect(x, 144, 1, 34, "wood", 1) for x in range(a + 9, b - 6, 7)]; s.rect(a + 4, 143, b - a - 8, 2, "wood", 4)
    s.rect(a + 14, 150, 20, 15, "cream", 4); [s.rect(a + 16, y, 16 - (y % 5), 1, "ink", 3) for y in (153, 156, 159, 162)]   # the rota, all one name
    s.rect(a + 44, 150, 10, 12, "red", 3); s.rect(a + 44, 150, 10, 3, "red", 5)
    s.rect(a, 178, b - a, 10, "wood", 4); [s.rect(a, y, b - a, 1, "wood", 3) for y in (181, 184)]; s.rect(a, 178, b - a, 1, "wood", 5); s.rect(a, 188, b - a, 4, "wood", 2); s.rect(a, 188, b - a, 1, "ink", 1)
    s.rect(a + 2, 192, b - a - 4, base - 192, "ink", 1); s.rect(a + 2, base - 2, b - a - 4, 3, "stone", 1)
    for x in (a + 1, b - 6): s.rect(x, 126, 5, base - 126, "wood", 3); s.rect(x, 126, 1, base - 126, "wood", 5); s.rect(x + 4, 126, 1, base - 126, "wood", 1); s.rect(x - 1, base - 4, 7, 5, "stone", 3)
    roof(s, a - 10, b + 10, 100, 122, 12); bulb(s, 316, 134)

# ------------------------------------------------------------------ the middle
def middle(s):
    stones(s, 0, 288, W, 146)
    cement(s, 0, 434, W, 120); worn(s, ((284, 436), (270, 470), (190, 512), (148, 552)))
    zul(s); naufal(s); steps(s, 252, 286, 58, 150, 8.4)
def zul(s):
    a, b = 12, 236
    tin(s, a - 7, b + 7, 312, 344, 3); plaster(s, a, 348, b - a, 86, "cream", 3); s.bump(a, 348, b - a, 6, -1); s.rect(a, 412, b - a, 22, "tile", 3); s.rect(a, 411, b - a, 1, "tile", 5); speck(s, a, 412, b - a, 22, 26, -1, 6)
    for x in (a, 122, b - 5): s.rect(x, 348, 5, 86, "cream", 4); s.rect(x + 5, 348, 1, 86, "cream", 2)
    peel(s, 100, 394); peel(s, 214, 354)
    # the kitchen: no door in the frame, there has not been one for years
    x, y, w, h = 40, 362, 48, 72
    s.rect(x - 4, y - 4, w + 8, h + 4, "wood", 3); s.rect(x - 4, y - 4, w + 8, 1, "wood", 5); s.rect(x, y, w, h, "glow", 3, True)
    for b0, v in ((y, 4), (y + 22, 3), (y + 44, 2), (y + 60, 1)): s.rect(x, b0, w, y + h - b0, "glow", v, True)
    s.rect(x, y + 8, w, 2, "wood", 2, True)
    for i, (n, d) in enumerate(((5, 7), (7, 9), (4, 6), (6, 11))): c = x + 7 + i * 11; s.rect(c, y + 10, 1, 4, "ink", 2, True); s.rect(c - n // 2, y + 14, n, d - 3, "ink", 1 if i % 2 else 2, True); s.rect(c - n // 2, y + 14, 1, d - 3, "steel", 5, True)
    s.rect(x + 18, y + 44, 30, 24, "rust", 1, True); s.rect(x + 18, y + 44, 30, 2, "rust", 4, True); s.rect(x + 24, y + 52, 12, 10, "neon", 3, True); s.rect(x + 26, y + 55, 8, 7, "glow", 5, True); s.rect(x + 25, y + 34, 18, 10, "ink", 1, True); s.rect(x + 23, y + 34, 22, 2, "steel", 4, True); s.rect(x + 32, y + 31, 4, 3, "steel", 3, True)
    s.rect(x, y + 50, 13, 20, "wood", 1, True); s.rect(x, y + 50, 13, 2, "wood", 4, True); s.rect(x + 3, y + 43, 6, 7, "red", 3, True)
    for i in range(12): s.rect(x + i * 4, y, 2, 12 - (i * 5) % 4, "red", 2 + i % 2, True)                        # a curtain tied up out of the way
    window(s, 142, 366, 30, 28, 4, "wood", 3, 2); s.rect(144, 386, 5, 8, "ink", 2, True); s.rect(164, 384, 6, 10, "tile", 3, True)
    door(s, 192, 434, 27, 68, "red", 2)
    bulb(s, 100, 358); s.rect(108, 372, 10, 16, "steel", 3); s.rect(108, 372, 10, 1, "steel", 5); [s.rect(110, y, 6, 1, "steel", 1) for y in (377, 380, 383)]
    s.rect(a, 434, b - a, 11, "tile", 2); s.rect(a, 434, b - a, 1, "tile", 4); s.rect(a, 444, b - a, 1, "ink", 1); [s.rect(x, 435, 1, 9, "tile", 1) for x in range(a + 12, b, 12)]
    s.rect(224, 318, 7, 18, "steel", 2); s.rect(224, 318, 2, 18, "steel", 4); s.rect(221, 314, 13, 3, "steel", 3)  # the stovepipe
def naufal(s):
    """Rooms on posts. Under them is everybody's table."""
    a, b, beam = 330, 548, 350
    # the dark under the house, and its back wall
    s.rect(a, beam, b - a, 50, "ink", 2); stones(s, a, beam + 6, b - a, 46, "stone", 2, False); s.bump(a, beam, b - a, 16, -1)
    slabs(s, a, 402, b - a, 34, "pave", 1, 24, 10); s.bump(a, 402, b - a, 6, -1)
    s.rect(352, 366, 34, 22, "cream", 3); s.rect(353, 367, 32, 20, "green", 2); [s.rect(356, y, 25 - (y * 7) % 9, 1, "cream", 5) for y in (371, 375, 379, 383)]   # the score, in chalk
    s.rect(a - 4, beam - 8, b - a + 8, 9, "wood", 3); s.rect(a - 4, beam - 8, b - a + 8, 1, "wood", 5); s.rect(a - 4, beam + 1, b - a + 8, 2, "ink", 0); [s.rect(x, beam - 4, 3, 3, "wood", 1) for x in range(a + 4, b, 20)]
    s.rect(400, beam, 1, 12, "ink", 1); s.poly([(394, 366), (407, 366), (403, 361), (398, 361)], "green", 3); s.rect(394, 366, 14, 1, "green", 1); s.rect(398, 367, 6, 3, "glow", 7, True)
    # upstairs: planks, painted once
    tin(s, a - 8, b + 8, 244, 270, 3); s.rect(a, 274, b - a, 68, "blue", 3)
    for y in range(274, 342, 6): s.rect(a, y, b - a, 1, "blue", 2); s.rect(a, y + 1, b - a, 1, "blue", 4); [s.rect(x, y, 1, 6, "blue", 2) for x in range(a + (y * 11) % 53, b, 71)]
    s.bump(a, 274, b - a, 6, -1); speck(s, a, 276, b - a, 64, 40, -1, 6)
    for x in (a, 416, b - 4): s.rect(x, 274, 4, 68, "wood", 4); s.rect(x + 3, 274, 1, 68, "wood", 2)
    window(s, 350, 284, 46, 34, 5, "wood", 3, 2)                 # his: a desk lamp, books, and no curtain, because when
    s.rect(350, 312, 46, 6, "wood", 2, True); s.rect(353, 303, 4, 9, "red", 3, True); s.rect(357, 301, 3, 11, "blue", 3, True); s.rect(360, 304, 5, 8, "green", 3, True); s.rect(366, 308, 12, 4, "cream", 6, True)
    s.line(388, 312, 384, 301, "ink", 2, 1, True); s.line(384, 301, 378, 298, "ink", 2, 1, True); s.poly([(374, 297), (381, 297), (383, 302), (372, 302)], "ink", 2, True); s.rect(373, 302, 10, 2, "glow", 7, True)
    door(s, 436, 342, 24, 62, "wood", 3, "wood"); door(s, 512, 342, 24, 62, "green", 2, "wood"); window(s, 474, 288, 24, 26, 0, "wood", 3, 1)
    s.rect(442, 288, 12, 8, "cream", 4); [s.rect(444, y, 8 - y % 3, 1, "ink", 3) for y in (290, 292, 294)]
    # the gallery in front of the rooms
    s.rect(a - 4, 338, b - a + 8, 5, "wood", 4); s.rect(a - 4, 338, b - a + 8, 1, "wood", 6)
    s.rect(452, 334, 10, 4, "ink", 1); s.rect(452, 332, 5, 3, "red", 4); s.rect(454, 336, 8, 1, "cream", 5)       # one shoe
    for x in range(a - 2, b + 2, 6):
        if not 462 < x < 500: s.rect(x, 324, 1, 14, "steel", 4)
    s.rect(a - 4, 322, 466 - a, 2, "steel", 5); s.rect(500, 322, b + 4 - 500, 2, "steel", 5)

# ------------------------------------------------------------------ the bottom
def lower(s):
    stones(s, 0, 556, W, 62); cement(s, 0, 616, W, 154, 58, 24, "road", 3); worn(s, ((148, 626), (168, 690), (212, 766))); worn(s, ((178, 706), (330, 720), (452, 762)))
    # a gutter all along the foot of the wall, and a grid where it goes under
    s.rect(0, 618, 378, 6, "ink", 2); s.rect(0, 618, 378, 1, "stone", 1); s.rect(0, 624, 378, 2, "stone", 3); [s.rect(x, 618, 2, 6, "steel", 3) for x in range(214, 246, 5)]
    steps(s, 116, 552, 62, 74, 8.2); hamdan(s); foot(s)
    # the tap: a pillar, a pipe, a square of cement that is never dry
    s.rect(262, 628, 68, 26, "stone", 3); s.rect(262, 628, 68, 2, "stone", 5); s.rect(262, 652, 68, 3, "stone", 1); s.rect(266, 632, 60, 18, "pave", 1); s.rect(270, 635, 40, 9, "sea", 4); s.rect(274, 636, 14, 1, "sea", 6); s.rect(292, 640, 12, 1, "sea", 6)
    s.rect(289, 578, 12, 54, "stone", 3); s.rect(289, 578, 2, 54, "stone", 5); s.rect(299, 578, 2, 54, "stone", 1); s.rect(286, 574, 18, 5, "stone", 4); s.rect(286, 574, 18, 1, "stone", 6)
    s.rect(301, 596, 9, 3, "steel", 4); s.rect(308, 596, 3, 7, "steel", 4); s.rect(304, 592, 4, 4, "red", 4); s.rect(302, 591, 8, 1, "red", 5)
    s.rect(230, 586, 34, 17, "wood", 3); s.rect(231, 587, 32, 15, "cream", 5); [s.rect(234, y, 26 - (y * 5) % 11, 1, "ink", 3) for y in (590, 593, 596, 599)]     # whose turn it is
def hamdan(s):
    """Store below, his room above. The curtain has been half closed for as long as anybody knows."""
    a, b, base = 384, 550, 664
    tin(s, a - 8, b + 8, 488, 512, 3); plaster(s, a, 516, b - a, 74, "mint", 3); s.bump(a, 516, b - a, 6, -1)
    s.rect(a, 588, b - a, 5, "stone", 4); s.rect(a, 588, b - a, 1, "stone", 5); s.rect(a, 593, b - a, 2, "ink", 1)
    s.rect(a, 595, b - a, base - 595, "wood", 3); [(s.rect(x, 595, 1, base - 595, "wood", 1), s.rect(x + 1, 595, 1, base - 595, "wood", 4)) for x in range(a, b, 9)]; s.bump(a, 595, b - a, 5, -1); s.rect(a, base - 9, b - a, 9, "wood", 2)
    for x in (a, b - 5): s.rect(x, 516, 5, base - 516, "mint", 4); s.rect(x + (5 if x == a else -1), 516, 1, base - 516, "mint", 1)
    peel(s, 446, 570); peel(s, 520, 524)
    door(s, 398, 588, 25, 64, "wood", 3, "mint")
    window(s, 478, 530, 40, 36, 5, "wood", 3, 1)
    s.poly([(478, 530), (501, 530), (499, 566), (478, 566)], "red", 2, True); [s.rect(480 + i * 5, 530, 1, 36, "red", 3 if i % 2 else 1, True) for i in range(4)]; s.rect(476, 529, 44, 2, "wood", 5)
    s.rect(507, 556, 5, 6, "cream", 6, True); s.rect(512, 558, 2, 3, "cream", 6, True); s.rect(504, 562, 14, 1, "wood", 2, True)                               # one cup in the lit half
    # the store: two leaves, a padlock, gallons
    s.rect(454, 602, 50, 62, "ink", 1); s.rect(456, 604, 46, 60, "wood", 4); s.rect(478, 604, 2, 60, "wood", 1); [s.rect(456, y, 46, 2, "wood", 2) for y in (612, 650)]; s.line(458, 650, 476, 614, "wood", 2, 2); s.line(500, 650, 482, 614, "wood", 2, 2); s.rect(476, 632, 6, 6, "steel", 5); s.rect(477, 629, 4, 3, "steel", 3)
    # his own way up, iron
    for i in range(10): x, y = 384 + i * 7 - 34, 660 - i * 7; 0
    for i in range(11):
        x, y = 446 - i * 4.4, 660 - i * 6.8; s.rect(round(x) - 18, round(y), 20, 2, "steel", 4); s.rect(round(x) - 18, round(y) + 2, 20, 1, "ink", 1)
    s.line(429, 664, 381, 592, "steel", 3, 2); s.line(449, 664, 401, 592, "steel", 3, 2); s.line(449, 640, 401, 568, "steel", 5); [s.line(449 - i * 12, 662 - i * 18, 449 - i * 12, 640 - i * 18, "steel", 4) for i in range(5)]
    s.rect(386, 586, 44, 3, "steel", 4); s.rect(386, 566, 16, 1, "steel", 5)
def foot(s):
    """The bottom of the picture: the steps to the street, and the back of the coffee shop, seen from behind."""
    s.rect(0, 768, W, 32, "ink", 0)
    for a, b, m in ((0, 176, "tile"), (250, W, "tile")):
        s.rect(a, 766, b - a, 5, "stone", 4); s.rect(a, 766, b - a, 1, "stone", 5); s.rect(a, 771, b - a, 3, "stone", 1)
        for y in range(774, H, 5): s.rect(a, y, b - a, 5, m, 2); s.rect(a, y + 4, b - a, 1, m, 0); [s.rect(x, y, 1, 5, m, 1) for x in range(a + (y % 2) * 3, b, 6)]
    for i in range(5): y = 768 + i * 7; v = 4 - i; s.rect(180, y, 66, 7, "stone", max(0, v - 1)); s.rect(180, y, 66, 1, "stone", max(0, v)); s.rect(180, y + 5, 66, 2, "ink", 1)
    for x in (174, 246): s.rect(x, 758, 6, H - 758, "stone", 3); s.rect(x, 758, 6, 2, "stone", 5); s.rect(x, 758, 1, H - 758, "stone", 4)
    # the back door of the coffee shop, and what it lets out
    s.rect(428, 764, 48, H - 764, "ink", 1); s.rect(431, 766, 42, H - 766, "glow", 2, True); s.rect(431, 766, 42, 7, "glow", 3, True); s.rect(434, 780, 36, 12, "rust", 3, True); [s.rect(436 + i * 4, 780, 1, 12, "rust", 2, True) for i in range(9)]
    for x in (424, 474): s.rect(x, 760, 6, H - 760, "wood", 4); s.rect(x, 760, 6, 1, "wood", 6); s.rect(x + 5, 760, 1, H - 760, "wood", 2)

def lane():
    s = Scene(W, H, R); T.W, T.H = W, H; far(s); upper(s); middle(s); lower(s)
    for x in (0, W - 5): s.bump(x, 184, 5, H - 184, -1)
    return s
if __name__ == "__main__":
    im = J.day(lane()); sky = J.day(heaven()); im.save(OUT / "gang.webp", lossless=True, quality=100, method=6); sky.save(OUT / "ganglangit.webp", lossless=True, quality=100, method=6)
    if "lihat" in sys.argv:
        for n, d in (("malam", True), ("siang", False)):
            c = Image.new("RGBA", (W, H), (20, 20, 30, 255)); c.alpha_composite(sky); c.alpha_composite(im); J.lit(c, d).save(HERE / f"iterations/gang-{n}.png")
