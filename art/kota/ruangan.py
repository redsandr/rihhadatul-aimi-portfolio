"""The rooms, empty: walls, floors and what has grown fast to them. Furniture, people
and weather are the game's. Everything stands at the map's own coordinates.
python ruangan.py [lihat]  -> src/game/art/kota/{kos,kopi,arsip,galeri}.webp"""
import sys
import tempat as T
from tempat import *
import jalan as J
from PIL import Image
OUT = HERE.parents[1] / "src/game/art/kota"
def fit(s, x, y, w, h):
    T.W, T.H = s.w, s.h
def shell(s, wall, top="wood", v=3):
    """Beam, side walls, front wall with the gap of the door in the middle."""
    W, H = s.w, s.h; c = W // 2
    s.rect(0, 0, W, 6, "ink", 0); s.rect(0, 6, W, 9, top, v); s.rect(0, 6, W, 1, top, v + 2); s.rect(0, 13, W, 2, top, v - 2)
    for x in range(20, W, 64): s.rect(x, 7, 1, 6, top, v - 1); s.rect(x + 30, 9, 14, 1, top, v + 1)
    s.bump(8, 15, W - 16, 4, -1)
    for x in (0, W - 8): s.rect(x, 15, 8, H - 15, top, v - 1); s.rect(x + (7 if not x else 0), 15, 1, H - 30, top, v + 1)
    s.rect(0, H - 17, W, 9, top, v); s.rect(0, H - 17, W, 1, top, v + 2); s.rect(0, H - 8, W, 8, top, v - 2)
    s.rect(c - 20, H - 17, 40, 17, "ink", 2); s.rect(c - 23, H - 19, 4, 19, top, v + 1); s.rect(c + 19, H - 19, 4, 19, top, v + 1)
    s.rect(c - 18, H - 30, 36, 11, "rust", 3); s.rect(c - 16, H - 28, 32, 7, "rust", 4); [s.rect(c - 14 + i * 4, H - 28, 1, 7, "rust", 3) for i in range(8)]
    s.bump(8, wall, W - 16, 3, -1)                            # the wall leans its shadow on the floor
def boards(s, y0, m="wood", v=3, h=11):
    """Long boards, one tone. Only a few of them have a story."""
    W, H = s.w, s.h; s.rect(8, y0, W - 16, H - 17 - y0, m, v)
    for j, y in enumerate(range(y0, H - 17, h)):
        n = min(h, H - 17 - y); s.rect(8, y + n - 1, W - 16, 1, m, v - 1)
        for x in range(8 + (j * 53) % 87, W - 8, 87):
            s.rect(x, y, 1, n - 1, m, v - 1); s.rect(x + 2, y + 2, 1, 1, m, v - 2)
        for _ in range(W // 90): x = 12 + rnd.randrange(W - 40); s.rect(x, y + rnd.randrange(2, max(3, n - 2)), rnd.randint(6, 16), 1, m, v + (1 if rnd.random() < .5 else -1))
def squares(s, y0, a, b, m, size=16, joint=1):
    W, H = s.w, s.h
    for j, y in enumerate(range(y0, H - 17, size)):
        for i, x in enumerate(range(8, W - 8, size)):
            w, h = min(size, W - 8 - x), min(size, H - 17 - y); s.rect(x, y, w, h, m, a if (i + j) % 2 else b); s.rect(x, y, w, 1, m, joint); s.rect(x, y, 1, h, m, joint)
            if rnd.random() < .04: s.line(x + 3, y + h - 3, x + w - 5, y + 4, m, joint)
def framed(s, x, y, w, h, m="wood", v=2): s.rect(x - 3, y - 3, w + 6, h + 6, m, v); s.rect(x - 3, y - 3, w + 6, 1, m, v + 3); s.rect(x - 3, y + h + 2, w + 6, 1, m, v - 1); s.rect(x, y, w, h, "ink", 2)
def pane(s, x, y, w, h, m="wood", v=3):
    """A hole in the wall for the weather: the game paints what is behind it."""
    s.rect(x - 5, y - 5, w + 10, h + 10, m, v); s.rect(x - 5, y - 5, w + 10, 1, m, v + 2); s.rect(x - 5, y - 5, 1, h + 10, m, v + 1); s.rect(x, y, w, h, "sky", 1); s.rect(x - 9, y + h + 5, w + 18, 4, m, v + 2); s.rect(x - 9, y + h + 8, w + 18, 1, m, v - 2); s.bump(x - 7, y + h + 9, w + 14, 3, -1)
def mat(s, x, y, w, h, m, gem="cream"):
    """A woven one: flat, two borders, a row of diamonds."""
    s.bump(x + 2, y + h, w, 2, -1); s.rect(x, y, w, h, m, 3); s.rect(x + 3, y + 3, w - 6, h - 6, gem, 4); s.rect(x + 4, y + 4, w - 8, h - 8, m, 2); s.rect(x + 10, y + 10, w - 20, h - 20, m, 3); s.rect(x + 11, y + 11, w - 22, h - 22, m, 2)
    for i in range((w - 30) // 14 + 1):
        cx = x + w // 2 + round((i - ((w - 30) // 14) / 2) * 14)
        for q in range(-3, 4): k = 3 - abs(q); s.rect(cx - k, y + h // 2 + q, 2 * k + 1, 1, gem, 4 if abs(q) < 3 else 3)
    for j in range(y, y + h, 3): s.rect(x - 2, j, 2, 1, gem, 4); s.rect(x + w, j, 2, 1, gem, 4)
def cable(s, pts, m="ink", v=2):
    for (a, b), (c, d) in zip(pts, pts[1:]): s.line(a, b, c, d, m, v)

def kos():
    """Eight metres above the copy shop: one wall of plans, one window, damp in the corner."""
    s = Scene(512, 352, R); T.W, T.H = 512, 352; W = 512
    boards(s, 96, "wood", 3)
    plaster(s, 8, 15, W - 16, 81, "cream", 3); s.rect(8, 60, W - 16, 36, "mint", 3); s.rect(8, 59, W - 16, 1, "mint", 5); speck(s, 8, 62, W - 16, 30, 40, -1, 6); s.rect(8, 90, W - 16, 6, "wood", 3); s.rect(8, 90, W - 16, 1, "wood", 5)
    for x, n in ((186, 34), (190, 22), (200, 41), (285, 28), (292, 17)): s.bump(x, 15, 3, n, -1)       # where the roof leaks
    peel(s, 180, 70); peel(s, 280, 74); peel(s, 442, 30); peel(s, 70, 24)
    text(s, 120, 24, "CEK LAGI.", "red", 3, 1); text(s, 121, 24, "CEK LAGI.", "red", 3, 1); s.rect(118, 34, 52, 2, "red", 3)                            # his own hand, straight on the plaster
    for x, y, m, v in ((88, 26, "cream", 6), (101, 30, "mint", 5), (90, 41, "blue", 5), (104, 44, "cream", 5), (182, 22, "tin", 6), (196, 27, "red", 4)):
        s.rect(x, y, 9, 9, m, v); s.rect(x, y + 8, 9, 1, m, v - 2); [s.rect(x + 2, y + 2 + k * 2, 5 - k % 2 * 2, 1, "ink", 3) for k in range(3)]
    s.line(92, 35, 104, 32, "red", 4); s.line(104, 32, 186, 28, "red", 4); s.line(94, 45, 108, 48, "red", 4)
    # a calendar from the copy shop, a year behind; a clock that agrees with it
    s.rect(276, 24, 18, 26, "cream", 6); s.rect(276, 24, 18, 9, "red", 3); s.rect(284, 21, 2, 3, "steel", 5); [s.rect(278 + i * 4, 36 + j * 4, 2, 2, "ink", 3 if (i + j) % 4 else 2) for i in range(4) for j in range(3)]; s.rect(290, 44, 2, 2, "red", 5)
    pane(s, 218, 30, 44, 38); 
    for i in range(3): s.rect(210 + (0 if i < 2 else 0), 28 + i * 0, 0, 0, "ink", 1)
    for sx, d in ((206, 1), (264, -1)):                       # curtains made of a sarong
        for i in range(10):
            n = 46 - (i if d > 0 else 9 - i) // 2; s.rect(sx + i, 24, 1, n, "red", 2 + (i % 3 == 0) + (i % 3 == 1) * 2 - (i % 5 == 4)); s.rect(sx + i, 24 + n - 4, 1, 1, "cream", 5); s.rect(sx + i, 24 + n - 9, 1, 1, "cream", 4)
    s.rect(202, 22, 76, 2, "wood", 5)
    for x, y, w, h in ((304, 26, 54, 32), (368, 22, 26, 26), (404, 22, 44, 25)): framed(s, x, y, w, h)
    # socket, and everything that hangs on it
    s.rect(336, 74, 9, 7, "cream", 6); s.rect(338, 76, 2, 2, "ink", 1); s.rect(342, 76, 1, 2, "ink", 1); cable(s, ((340, 80), (344, 92), (372, 93))); cable(s, ((338, 80), (330, 94), (300, 94)))
    s.rect(58, 78, 9, 7, "cream", 6); cable(s, ((62, 84), (66, 94), (96, 94)))
    s.rect(14, 17, 2, 14, "steel", 3); cable(s, ((15, 17), (15, 92)), "steel", 2)
    # the way through to the pictures
    s.rect(458, 19, 36, 77, "wood", 2); s.rect(460, 21, 32, 75, "wood", 4); s.rect(464, 25, 24, 71, "ink", 3); s.rect(466, 27, 20, 69, "sky", 2); s.rect(470, 34, 12, 9, "glow", 2, True); s.rect(471, 35, 10, 4, "glow", 3, True); s.rect(466, 86, 20, 10, "wood", 2); s.rect(464, 95, 24, 2, "stone", 5)
    mat(s, 206, 200, 116, 64, "red"); mat(s, 366, 134, 70, 30, "blue"); shell(s, 96); return s

def kopi():
    """Marble, jars, a floor his grandmother chose."""
    s = Scene(580, 320, R); T.W, T.H = 580, 320; W = 580
    for j, y in enumerate(range(92, 303, 24)):                 # cement tiles: a pattern you only see when you look for it
        for i, x in enumerate(range(8, W - 8, 24)):
            w, h = min(24, W - 8 - x), min(24, 303 - y); s.rect(x, y, w, h, "tile", 3); s.rect(x, y, w, 1, "tile", 2); s.rect(x, y, 1, h, "tile", 2)
            for a, b, n, m, v in ((12, 12, 4, "tile", 4), (12, 12, 1, "tile", 3)):
                for q in range(-n, n + 1): k = n - abs(q); s.rect(x + a - k, y + b + q, 2 * k + 1, 1, m, v) if b + q < h and a + k < w else None
            for a, b in ((0, 0), (0, 23), (23, 0), (23, 23)):
                for q in range(5):
                    xx = x + (0 if a == 0 else 24 - (5 - q)); yy = y + (q if b == 0 else 23 - q)
                    if yy < 303 and xx + 5 - q <= W - 8: s.rect(xx, yy, 5 - q, 1, "mint", 3)
    plaster(s, 8, 15, W - 16, 50, "cream", 3); s.rect(8, 62, W - 16, 30, "mint", 3)
    for x in range(8, W - 8, 10): s.rect(x, 62, 1, 30, "mint", 2); s.rect(x + 1, 62, 1, 30, "mint", 4)
    s.rect(8, 60, W - 16, 3, "mint", 5); s.rect(8, 63, W - 16, 1, "mint", 1); s.rect(8, 87, W - 16, 5, "wood", 3); s.rect(8, 87, W - 16, 1, "wood", 5); peel(s, 296, 20); peel(s, 536, 44)
    for y in (30, 52):                                       # tins, bottles, jars with a red lid
        s.rect(28, y + 14, 156, 3, "wood", 5); s.rect(28, y + 17, 156, 1, "wood", 1); s.bump(28, y + 18, 156, 3, -1)
        for x in (32, 104, 178): s.rect(x, y + 17, 2, 5, "wood", 3)
        x = 32
        while x < 176:
            q = rnd.randrange(4); w = (8, 6, 9, 5)[q]; h = (11, 13, 9, 12)[q]; m, v = rnd.choice((("glow", 2), ("red", 3), ("mint", 4), ("tin", 5), ("rust", 4), ("blue", 4)))
            s.rect(x, y + 14 - h, w, h, m, v); s.rect(x, y + 14 - h, 1, h, m, v + 1); s.rect(x + w - 1, y + 14 - h, 1, h, m, v - 1); s.rect(x, y + 13 - h, w, 1, "red" if q == 0 else "steel", 4)
            if q != 1: s.rect(x + 1, y + 14 - h + 4, w - 2, 3, "cream", 5)
            x += w + 2
    for x, w, t, n in ((216, 60, "KOPI", 7), (453, 52, "MENU", 7)):
        s.rect(x, 22, w, 58, "wood", 2); s.rect(x, 22, w, 1, "wood", 5); s.rect(x + 2, 24, w - 4, 54, "ink", 3); text(s, x + w // 2 - width(t) // 2, 28, t, "cream", 6); s.rect(x + 8, 37, w - 16, 1, "cream", 3)
        for i in range(n - 1): s.rect(x + 6, 42 + i * 6, w - 26 - (i * 7) % 11, 1, "cream", 5); s.rect(x + w - 14, 42 + i * 6, 7, 1, "glow", 4)
    pane(s, 316, 28, 48, 36); pane(s, 396, 28, 48, 36)
    # his father, a calendar, a clock five minutes fast
    framed(s, 374, 26, 14, 18, "wood", 3); s.rect(374, 26, 14, 18, "tin", 4); s.rect(378, 30, 6, 6, "tin", 6); s.rect(376, 37, 10, 7, "cream", 5); s.rect(378, 29, 6, 2, "ink", 1)
    s.rect(516, 24, 22, 32, "cream", 6); s.rect(516, 24, 22, 12, "red", 3); s.rect(519, 27, 16, 5, "glow", 4); [s.rect(518 + i * 4, 39 + j * 4, 2, 2, "ink", 3) for i in range(5) for j in range(4)]
    for j in range(-8, 9): k = round((68 - j * j) ** .5) if j * j < 68 else 0; s.rect(196 - k, 32 + j, 2 * k + 1, 1, "wood", 4) if k else None
    for j in range(-6, 7): k = round((40 - j * j) ** .5) if j * j < 40 else 0; s.rect(196 - k, 32 + j, 2 * k + 1, 1, "cream", 6) if k else None
    s.line(196, 32, 196, 28, "ink", 1); s.line(196, 32, 199, 34, "ink", 1)
    # the back door, out to the lane: planks, a pane, and the hook for his apron
    s.rect(541, 26, 28, 67, "wood", 2); s.rect(541, 26, 28, 1, "wood", 5); s.rect(544, 29, 22, 64, "green", 3); [s.rect(x, 29, 1, 64, "green", 2) for x in (551, 558)]; s.rect(544, 29, 1, 64, "green", 5)
    s.rect(549, 35, 12, 15, "wood", 2); s.rect(550, 36, 10, 13, "sky", 3); s.line(552, 47, 558, 38, "sky", 5); s.rect(562, 62, 2, 5, "tin", 6); s.rect(546, 88, 18, 2, "green", 1); s.rect(543, 91, 24, 2, "stone", 4)
    mat(s, 410, 234, 96, 34, "red"); shell(s, 92); return s

def arsip():
    """High ceiling, tall shutters, and a corridor of paper that goes on behind."""
    s = Scene(480, 320, R); T.W, T.H = 480, 320; W = 480
    squares(s, 92, 3, 3, "stone", 24, 2); 
    for j, y in enumerate(range(92, 303, 24)):
        for i, x in enumerate(range(8, W - 8, 24)):
            if (i + j) % 2: s.rect(x + 1, y + 1, min(23, W - 9 - x), min(23, 302 - y), "stone", 4) if rnd.random() < .0 else None
            for dx, dy in ((0, 0),): 
                if i and j: [s.rect(x - (3 - abs(q)), y + q, 2 * (3 - abs(q)) + 1, 1, "mint", 2) for q in range(-3, 4)]
    speck(s, 10, 94, W - 20, 206, 90, -1, 6); speck(s, 10, 94, W - 20, 206, 60, 1, 4)
    plaster(s, 8, 15, W - 16, 77, "mint", 3); s.rect(8, 15, W - 16, 4, "cream", 5); s.rect(8, 19, W - 16, 2, "cream", 3); s.rect(8, 21, W - 16, 1, "mint", 1); s.rect(8, 84, W - 16, 8, "wood", 3); s.rect(8, 84, W - 16, 1, "wood", 5); peel(s, 194, 60); peel(s, 274, 32); peel(s, 12, 40)
    # the window: twice a man, its shutters folded back
    pane(s, 224, 24, 32, 54, "cream", 4); louvre(s, 200, 21, 17, 60, "green", 3); louvre(s, 263, 21, 17, 60, "green", 3)
    s.rect(230, 85, 20, 6, "cream", 6); text(s, 232, 85, "A.Z", "ink", 2) if 0 else None
    mat(s, 270, 238, 114, 44, "green"); mat(s, 218, 128, 44, 172, "green"); shell(s, 92, "wood", 3); return s

def galeri():
    """An empty shop, painted dull white, one lamp for every picture."""
    s = Scene(1140, 300, R); T.W, T.H = 1140, 300; W = 1140
    s.rect(8, 110, W - 16, 174, "stone", 3); speck(s, 8, 112, W - 16, 170, 120, 1, 7); speck(s, 8, 112, W - 16, 170, 160, -1, 9)
    for x in range(120, W, 190): s.rect(x, 110, 1, 174, "stone", 2); s.rect(x + 1, 110, 1, 174, "stone", 4)
    s.rect(8, 200, W - 16, 1, "stone", 2); s.rect(8, 201, W - 16, 1, "stone", 4)
    for x0 in (210, 640, 930):                                # poured once, cracked since
        x, y = x0, 206
        for _ in range(44): s.rect(x, y, 2, 1, "stone", 2); x += 1 + rnd.randrange(2); y = max(204, min(282, y + rnd.choice((-1, 0, 0, 1, 2))))
    plaster(s, 8, 15, W - 16, 88, "cream", 3)
    for x in range(60, W, 172): s.bump(x, 15, 1, 88, -1)
    for x in (70, 420, 700, 1010): peel(s, x, 90 - x % 7)
    s.rect(8, 15, W - 16, 3, "ink", 3); [s.rect(x, 15, 5, 5, "steel", 3) for x in range(30, W, 60)]         # the rail for the lamps
    s.rect(8, 103, W - 16, 7, "wood", 3); s.rect(8, 103, W - 16, 1, "wood", 5)
    # two darker squares where a shop once had its shelves
    for x in (560, 1068): s.bump(x, 26, 30, 60, -1)
    shell(s, 110, "wood", 2); return s

ROOMS = {"kos": (kos, 1.75), "kopi": (kopi, 1.45), "arsip": (arsip, 1.4), "galeri": (galeri, 2.1)}
def paint(f, up):
    """Indoors the lamps are always on, so the colours start where the lamp has already reached them."""
    s = f(); out = np.zeros((s.h, s.w, 4), np.uint8); val = np.clip(s.val, 0, 7)
    for i, n in enumerate(s.names):
        hit = s.mat == i; ramp = np.array(s.ramps[n], float); at = np.clip(np.arange(8) + up, 0, 7); lo = np.floor(at).astype(int); hi = np.minimum(7, lo + 1); k = (at - lo)[:, None]; warm = ramp[lo] * (1 - k) + ramp[hi] * k
        own = hit & s.own; out[own, :3] = ramp[val[own]]; bare = hit & ~s.own; out[bare, :3] = warm[val[bare]]; out[hit, 3] = 255
    return Image.fromarray(out)
if __name__ == "__main__":
    ims = {n: paint(f, a) for n, (f, a) in ROOMS.items()}
    for n, im in ims.items(): im.save(OUT / f"{n}.webp", lossless=True, quality=100, method=6)
    if "lihat" in sys.argv:
        c = Image.new("RGB", (1140, 990)); c.paste(ims["kos"], (0, 0)); c.paste(ims["arsip"], (530, 0)); c.paste(ims["kopi"], (0, 360)); c.paste(ims["galeri"], (0, 690)); c.save(HERE / "iterations/ruangan-baru.png")
