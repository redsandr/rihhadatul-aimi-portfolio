"""Things that stand in the street, one picture each, feet at the bottom.
python barang.py -> ../../src/game/art/kota/barang.webp and ../../src/game/town/kota.data.js"""
import json, sys
import tempat as T
from tempat import *
import pojok as P
import jalan as J
from PIL import Image

def blank(w, h): s = Scene(w, h, R); T.W, T.H = w, h; return s
def tree(seed, w=104, h=152, m="leaf"):
    """A mango tree: a forked trunk, and a crown of heavy clumps with night between them."""
    r = random.Random(seed); s = blank(w, h); c = w // 2; fork = h - 62
    for y in range(fork, h):
        k = (h - y) / (h - fork); x = c + round(math.sin(y / 21 + seed) * 1.8); n = round(6 + 5 * (1 - k) ** 3); s.rect(x - n // 2, y, n, 1, "wood", 3); s.rect(x - n // 2, y, 2, 1, "wood", 4); s.rect(x + n - n // 2 - 2, y, 2, 1, "wood", 1)
        if y % 9 == seed % 9: s.rect(x - 1, y, 3, 1, "wood", 2); s.rect(x, y + 1, 1, 2, "wood", 2)
    for a in (-8, -5, 7, 10): s.line(c, h - 5, c + a, h - 1, "wood", 2, 2)
    for a, u in ((-25, 26), (-10, 34), (12, 32), (27, 24)): s.line(c, fork + 4, c + a, fork - u, "wood", 2, 3); s.line(c, fork + 4, c + a, fork - u, "wood", 4)
    R_ = w / 2; mid = 46; clumps = [(0, 0, 21)]              # heavy in the middle, smaller towards the edge
    for ring, (n, d, q) in enumerate(((7, .40, 18), (11, .70, 13))):
        for i in range(n): f = i / n * 2 * math.pi + seed + ring * .4; clumps.append((math.cos(f) * R_ * d * r.uniform(.9, 1.1), math.sin(f) * 40 * d * r.uniform(.85, 1.1), q * r.uniform(.8, 1.12)))
    clumps.sort(key=lambda z: z[1])
    def leaf(x, y, v): s.rect(x, y, 3, 1, m, v); s.rect(x + (1 if r.random() < .5 else 0), y + 1, 2, 1, m, max(0, v - 1))
    for cx, cy, q in clumps:
        X, Y = c + cx, mid + cy
        for j in range(-round(q), round(q) + 1):
            z = (max(0, q * q - (j * 1.25) ** 2)) ** .5; z = z and z + 1.8 * math.sin(j * 1.1 + cx) + r.uniform(-1, 1)
            if z > 1: s.rect(round(X - z), round(Y + j), round(2 * z), 1, m, 1 if j > q * .35 else 2)
        for _ in range(round(q * q * .34)):                    # leaves catch what comes from above, on the left
            f, d = r.random() * 2 * math.pi, r.random() ** .5; dx, dy = math.cos(f) * d * q, math.sin(f) * d * q * .8; up = -(dy + dx * .35) / q; leaf(round(X + dx), round(Y + dy), 4 if up > .52 else 3 if up > .05 else 2 if up > -.45 else 1)
        for _ in range(round(q * .5)): f = r.random() * 2 * math.pi; leaf(round(X + math.cos(f) * (q + 1)), round(Y + math.sin(f) * (q * .8 + 1)), 3 if math.sin(f) < .2 else 1)
    for _ in range(5): x, y = c + r.randint(-30, 30), mid + r.randint(12, 34); s.rect(x, y, 1, 3, "leaf", 2); s.rect(x - 1, y + 3, 3, 4, "leaf", 4); s.rect(x - 1, y + 3, 1, 2, "leaf", 5)
    return s
def pot(kind, m, seed=0):
    s = blank(34, 44)
    if kind == 2:                                             # chili, tied to a stick
        s.rect(12, 34, 11, 2, m, 4); s.poly([(13, 36), (21, 36), (20, 43), (14, 43)], m, 3); s.line(17, 34, 16, 12, "wood", 4)
        for i in range(16): x, y = 9 + (i * 7) % 15, 12 + (i * 5) % 20; s.rect(x, y, 4, 2, "leaf", 2 + i % 3)
        s.rect(20, 22, 2, 5, "red", 5); return s
    T.rnd = random.Random(seed); T.pot(s, 17, 43, kind, m); return s
def lamp(): s = blank(26, 128); T.lamp(s, 13, 127); return s
def board(): s = blank(66, 60); J.view(s, 0, 66); T.board(J_shift(s, -231, -158)); return s
def J_shift(s, dx, dy):
    """The same picture under other coordinates."""
    q = Scene.__new__(Scene); q.__dict__.update(s.__dict__)
    for n in ("pixel", "rect", "bump"):
        f = getattr(Scene, n); setattr(q, n, (lambda f: lambda x, y, *a, **k: f(s, x + dx, y + dy, *a, **k))(f))
    return q
def pole():
    s = blank(60, 214)
    s.rect(28, 0, 5, 214, "stone", 2); s.rect(28, 0, 1, 214, "stone", 4); s.rect(32, 0, 1, 214, "stone", 1)
    s.rect(18, 12, 25, 2, "steel", 3); s.rect(18, 12, 25, 1, "steel", 5); s.rect(20, 22, 21, 2, "steel", 3)
    for x in (19, 26, 34, 41): s.rect(x, 9, 2, 3, "cream", 4)
    s.rect(33, 44, 13, 21, "steel", 3); s.rect(33, 44, 13, 1, "steel", 5); s.rect(44, 45, 2, 20, "steel", 1); [s.rect(35, y, 8, 1, "steel", 1) for y in (50, 53, 56)]
    for i in range(9): s.rect(26 + (i * 5) % 7, 25 + i, 6, 1, "ink", 1)
    s.rect(25, 142, 11, 14, "cream", 4); text(s, 27, 144, "WC", "red", 3) if 0 else s.rect(27, 145, 7, 2, "red", 3); [s.rect(27, y, 7, 1, "ink", 3) for y in (149, 151, 153)]
    s.rect(26, 160, 9, 9, "mint", 5); [s.rect(28, y, 5, 1, "ink", 3) for y in (162, 164, 166)]
    s.rect(26, 206, 9, 8, "stone", 3); s.rect(26, 206, 9, 1, "stone", 5); return s
def cart(tarp):
    """x 671..833 of the map, that is 162 wide; feet at y 408."""
    s = blank(230, 440); q = J_shift(s, -240 + 0, 0); T.W, T.H = 230, 440
    CX = P.CX; x0, x1 = CX - 55, CX + 55
    if tarp:
        for j in range(20):
            k = j / 19; a, b = round(x0 - 10 - 10 * k), round(x1 + 42 + 10 * k)
            for x in range(a, b): f = (x // 26) % 2; q.pixel(x, 278 + j + round(math.sin((x - a) / (b - a) * math.pi) * 4), "blue", 2 + f + (j < 3) - (j > 16))
        for x in range(x0 - 20, x1 + 52):
            y = 298 + round(math.sin((x - x0 + 20) / (x1 - x0 + 72) * math.pi) * 4); n = 7 + round(1.4 * math.sin(x / 7)); q.rect(x, y, 1, n, "blue", 4 if (x // 13) % 2 else 3); q.rect(x, y + n, 1, 1, "blue", 1)
        q.rect(CX + 6, 308, 1, 9, "ink", 1); q.rect(CX + 4, 316, 5, 2, "steel", 2); q.rect(CX + 4, 318, 5, 6, "glow", 6, True); q.rect(CX + 5, 319, 3, 4, "glow", 7, True)
    else:
        for x in (x0 - 12, x1 + 44): q.rect(x, 303, 3, 105, "rust", 4); q.rect(x, 303, 1, 105, "rust", 5); [q.rect(x, y, 3, 1, "rust", 2) for y in range(309, 408, 17)]
        P.counter(q); s.mat[409:] = -1
    s.mat[s.mat < 0] = -1; return s
def crop(im):
    b = im.getbbox(); return b
ALL = {"lamp": lamp, "board": board, "pole": pole, "cart": lambda: cart(False), "tarp": lambda: cart(True),
 "tree1": lambda: tree(3, 104, 152), "tree2": lambda: tree(8, 98, 156), "tree3": lambda: tree(5, 88, 146), "lidah": lambda: pot(0, "tile"), "bunga": lambda: pot(1, "tile", 3), "lidah2": lambda: pot(0, "blue"), "bunga2": lambda: pot(1, "stone", 6), "cabai": lambda: pot(2, "tin")}
if __name__ == "__main__":
    pics, at, x = {}, {}, 0
    for n, f in ALL.items(): pics[n] = J.day(f())
    H_ = max(p.height for n, p in pics.items() if n not in ("cart", "tarp")); W_ = 0
    boxes = {n: p.getbbox() for n, p in pics.items()}; H_ = max(b[3] - b[1] for b in boxes.values())
    for n, b in boxes.items(): at[n] = [W_, 0, b[2] - b[0], b[3] - b[1]]; W_ += b[2] - b[0] + 1
    sheet = Image.new("RGBA", (W_, H_))
    for n, b in boxes.items(): sheet.paste(pics[n].crop(b), (at[n][0], 0))
    sheet.save(HERE.parents[1] / "src/game/art/kota/barang.webp", lossless=True, quality=100, method=6)
    (HERE.parents[1] / "src/game/town/kota.data.js").write_text("// Written by art/kota/barang.py: where each thing is in the sheet (x, y, w, h).\nexport const THINGS_AT = " + json.dumps(at) + ";\n")
    print({n: (at[n][2:], boxes[n]) for n in ("cart", "tarp", "board", "lamp", "pole")}); b = Image.new("RGBA", sheet.size, (70, 74, 70, 255)); b.alpha_composite(sheet); b.save(HERE / "iterations/barang.png")
