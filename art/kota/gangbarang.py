"""What stands loose in the back lane, feet at the bottom, one sheet.
python gangbarang.py -> src/game/art/kota/gangbarang.webp and src/game/town/gang.data.js"""
import json
import tempat as T
from tempat import *
import jalan as J
import gang as G
from PIL import Image
OUT = HERE.parents[1] / "src/game"
q = random.Random(7)
def blank(w, h): s = Scene(w, h, R); T.W, T.H = w, h; return s

def chair():
    s = blank(18, 34)
    for x in (2, 14): s.rect(x, 0, 2, 33, "wood", 4); s.rect(x, 0, 1, 33, "wood", 5)
    s.rect(2, 2, 14, 3, "wood", 5); s.rect(2, 2, 14, 1, "wood", 6); [s.rect(x, 5, 1, 10, "wood", 3) for x in (5, 8, 11)]; s.rect(2, 13, 14, 2, "wood", 4)
    s.rect(1, 18, 16, 5, "tile", 4); s.rect(1, 18, 16, 1, "tile", 6); s.rect(1, 22, 16, 1, "wood", 2); s.rect(1, 23, 2, 10, "wood", 5); s.rect(15, 23, 2, 10, "wood", 4); s.rect(3, 28, 12, 1, "wood", 3)
    return s
def fence(w, end):
    s = blank(w, 25)
    for i, x in enumerate(range(0, w - 3, 7)):
        t = 2 + (i * 5) % 3; s.rect(x, t, 5, 23 - t, "cream", 4); s.rect(x, t, 1, 23 - t, "cream", 5); s.rect(x + 4, t, 1, 23 - t, "cream", 2); s.rect(x + 1, t - 1, 3, 1, "cream", 5); s.rect(x, 21, 5, 2, "stone", 2)
        if q.random() < .2: s.rect(x + 1, t + 4, 3, 4, "wood", 3)
    s.rect(0, 8, w, 2, "cream", 3); s.rect(0, 16, w, 2, "cream", 3)
    x = w - 6 if end else 0; s.rect(x, 0, 6, 24, "stone", 4); s.rect(x, 0, 6, 1, "stone", 6); s.rect(x + 5, 1, 1, 23, "stone", 2)
    for _ in range(w // 9): a, b = q.randrange(w - 4), q.randrange(2, 20); s.rect(a, b, 3, 2, "leaf", 3); s.rect(a + 1, b, 2, 2, "red", 5) if q.random() < .5 else None
    return s
def parapet(w):
    """Low enough to sit on, and worn where people do."""
    s = blank(w, 20); s.rect(0, 3, w, 17, "stone", 3); s.rect(0, 0, w, 4, "stone", 4); s.rect(0, 0, w, 1, "stone", 5); s.rect(0, 4, w, 1, "stone", 1); s.rect(0, 17, w, 3, "stone", 1)
    for x in range(12, w, 24): s.rect(x, 0, 1, 4, "stone", 2); s.rect(x + 9, 5, 1, 12, "stone", 2)
    speck(s, 0, 5, w, 12, w // 6, -1, 5); [s.rect(q.randrange(w - 4), q.randrange(8, 17), q.randint(2, 4), 2, "leaf", 2) for _ in range(w // 16)]; s.rect(w // 3, 0, 34, 1, "stone", 6)
    return s
def table():
    s = blank(122, 34); s.rect(0, 2, 122, 14, "wood", 4)
    for y in (2, 7, 12): s.rect(0, y, 122, 1, "wood", 5); s.rect(0, y + 4, 122, 1, "wood", 3)
    s.rect(0, 2, 122, 1, "wood", 6); s.rect(0, 16, 122, 4, "wood", 3); s.rect(0, 16, 122, 1, "wood", 2); s.rect(0, 19, 122, 1, "ink", 1)
    for x in (6, 58, 110): s.rect(x, 20, 6, 13, "wood", 3); s.rect(x, 20, 1, 13, "wood", 5); s.rect(x + 5, 20, 1, 13, "wood", 1)
    for x, y, r_ in ((20, 6, 5), (88, 9, 5), (102, 5, 4)): [s.rect(x - r_ + abs(j), y + j // 2, 2 * (r_ - abs(j)) + 1, 1, "wood", 3) for j in (-3, 3)]          # rings left by cups
    s.rect(47, 6, 9, 5, "cream", 5); s.rect(51, 6, 1, 5, "ink", 2); s.rect(57, 7, 9, 5, "cream", 5); s.rect(61, 7, 1, 5, "ink", 2); s.rect(49, 8, 1, 1, "ink", 1); s.rect(53, 8, 1, 1, "ink", 1); s.rect(59, 9, 1, 1, "ink", 1); s.rect(63, 9, 1, 1, "ink", 1)
    return s
def stool():
    s = blank(18, 19); s.rect(0, 0, 18, 4, "wood", 5); s.rect(0, 0, 18, 1, "wood", 6); s.rect(0, 4, 18, 2, "wood", 3); s.rect(2, 6, 3, 13, "wood", 4); s.rect(13, 6, 3, 13, "wood", 3); s.rect(4, 12, 10, 1, "wood", 2); return s
def post():
    s = blank(8, 90); s.rect(1, 0, 6, 86, "wood", 3); s.rect(1, 0, 1, 86, "wood", 5); s.rect(6, 0, 1, 86, "wood", 1); [s.rect(2, y, 4, 1, "wood", 2) for y in range(9, 84, 17)]; s.rect(0, 84, 8, 6, "stone", 3); s.rect(0, 84, 8, 1, "stone", 5); return s
def flight():
    """The boarders' stairs, from the lane up to the gallery."""
    s = blank(86, 112); n = 12
    for i in range(n):
        x, y = 66 - i * 5.4, 106 - i * 7.2; s.rect(round(x), round(y), 17, 3, "wood", 4); s.rect(round(x), round(y), 17, 1, "wood", 6); s.rect(round(x), round(y) + 3, 17, 1, "ink", 1)
    s.line(66, 111, 3, 26, "wood", 3, 3); s.line(83, 111, 20, 26, "wood", 4, 3); s.line(85, 111, 22, 26, "wood", 2)
    s.line(82, 86, 20, 2, "wood", 5, 2); [s.line(82 - i * 12, 109 - i * 17, 82 - i * 12, 87 - i * 16, "wood", 3, 2) for i in range(6)]; return s
def crates():
    s = blank(46, 40)
    for x, y, m in ((0, 20, "wood"), (24, 22, "wood"), (9, 2, "rust")):
        w, h = 22, 18; s.rect(x, y, w, h, m, 2); s.rect(x, y, w, 1, m, 5); s.rect(x, y + 1, 2, h - 1, m, 4); s.rect(x + w - 2, y + 1, 2, h - 1, m, 3)
        for k in (3, 8, 13): s.rect(x + 2, y + k, w - 4, 3, m, 4); s.rect(x + 2, y + k + 3, w - 4, 1, m, 1)
    s.rect(13, 0, 4, 5, "green", 4); s.rect(14, 0, 1, 3, "green", 6); s.rect(20, 0, 4, 5, "green", 4); s.rect(14, 24, 0, 0, "ink", 1); return s
def coal():
    """A sack of charcoal and a bundle of skewers, which is all a satay man needs from the world."""
    s = blank(44, 30); s.poly([(2, 10), (20, 9), (23, 29), (0, 29)], "wood", 4); s.poly([(2, 10), (7, 10), (5, 29), (0, 29)], "wood", 5); s.rect(3, 7, 17, 4, "ink", 1); [s.rect(4 + i * 4, 5 + (i * 3) % 3, 4, 4, "ink", 2) for i in range(4)]; s.rect(8, 6, 2, 1, "steel", 4); s.rect(4, 18, 14, 1, "wood", 3)
    s.rect(27, 17, 16, 12, "rust", 4); s.rect(27, 17, 16, 2, "rust", 6); s.rect(28, 23, 14, 1, "rust", 2); [s.line(29 + i * 2, 17, 26 + round(i * 2.6), 2 + (i * 5) % 4, "wood", 6 if i % 2 else 5) for i in range(7)]; return s
def pole(h=78):
    s = blank(9, h); s.rect(3, 0, 3, h, "wood", 3); s.rect(3, 0, 1, h, "wood", 5); s.rect(0, 3, 9, 2, "wood", 4); s.rect(1, h - 4, 7, 4, "stone", 3); s.rect(1, h - 4, 7, 1, "stone", 5); return s
def basket(n):
    """For the washing. n: how full."""
    s = blank(34, 30)
    if n:
        for i, (m, v) in enumerate((("cream", 4), ("blue", 3), ("red", 3), ("mint", 4))[:n + 1]): s.rect(5 + (i % 2) * 3, 10 - i * 3, 22, 6, m, v); s.rect(5 + (i % 2) * 3, 10 - i * 3, 22, 1, m, v + 1); s.rect(9 + i * 4, 12 - i * 3, 9, 1, m, v - 1)
    s.poly([(1, 12), (32, 12), (28, 29), (5, 29)], "wood", 4)
    for y in range(14, 29, 3): s.rect(3, y, 28, 1, "wood", 3); [s.rect(x, y - 1, 2, 2, "wood", 5) for x in range(4 + y % 2 * 2, 29, 5)]
    s.rect(0, 11, 34, 3, "wood", 5); s.rect(0, 11, 34, 1, "wood", 6); return s
def kentongan():
    s = blank(9, 26); s.rect(4, 0, 1, 5, "ink", 2); s.rect(1, 4, 7, 21, "wood", 4); s.rect(1, 4, 2, 21, "wood", 6); s.rect(7, 4, 1, 21, "wood", 2); s.rect(4, 8, 2, 13, "ink", 1); s.rect(2, 3, 5, 1, "wood", 5); s.rect(2, 25, 5, 1, "wood", 2); return s
def paper(i):
    s = blank(13, 18); s.rect(5, 0, 2, 3, "wood", 6); s.rect(0, 2, 13, 16, "cream", 6); s.rect(0, 2, 13, 1, "cream", 7); s.rect(12, 3, 1, 15, "cream", 4)
    if i == 0: s.rect(2, 5, 9, 9, "blue", 4); s.rect(2, 11, 9, 3, "sea", 5); s.rect(8, 6, 2, 2, "cream", 7)
    if i == 1: s.rect(2, 5, 9, 9, "blue", 5); s.rect(4, 7, 5, 7, "tile", 4); s.rect(6, 9, 2, 2, "glow", 5)
    if i == 2: s.rect(2, 5, 9, 9, "leaf", 4); s.rect(6, 5, 1, 9, "wood", 4)
    return s

# ------------------------------------------------------------------ the washing, each on its own line
def cloth(w, h, m, v):
    s = blank(w, h); s.rect(0, 2, w, h - 2, m, v); s.rect(0, 2, w, 1, m, v + 1); s.rect(0, 2, 2, h - 3, m, v + 1); s.rect(w - 2, 3, 2, h - 3, m, v - 1); s.rect(0, h - 1, w, 1, m, v - 1); s.rect(w // 3, 4, 1, h - 7, m, v - 1); s.rect(2 * w // 3, 4, 1, h - 9, m, v - 1); pegs(s, w); return s
def pegs(s, w): [s.rect(x, 0, 2, 4, "wood", 6) for x in (2, w - 4)]
def shirt(m, v, w=26, h=26):
    s = blank(w, h); a = 5
    s.rect(a, 2, w - 2 * a, h - 2, m, v); s.poly([(a, 2), (0, 9), (3, 13), (a + 1, 9)], m, v); s.poly([(w - a, 2), (w - 1, 9), (w - 4, 13), (w - a - 1, 9)], m, v - 1); s.rect(a, 2, 2, h - 3, m, v + 1); s.rect(w - a - 2, 3, 2, h - 3, m, v - 1); s.rect(w // 2 - 3, 2, 6, 2, m, v - 2); s.rect(a, h - 1, w - 2 * a, 1, m, v - 1); s.rect(w // 2, 5, 1, h - 7, m, v - 1); [s.rect(x, 0, 2, 4, "wood", 6) for x in (a, w - a - 2)]; return s
def sheet():
    s = cloth(46, 34, "cream", 5)
    for x, y in ((8, 10), (22, 16), (36, 9), (13, 25), (31, 27)): s.rect(x - 1, y, 5, 3, "red", 3); s.rect(x, y - 1, 3, 5, "red", 3); s.rect(x + 1, y + 1, 1, 1, "cream", 6); s.rect(x + 4, y + 3, 3, 1, "leaf", 3)
    return s
def apron(): s = cloth(22, 27, "red", 3); s.rect(6, 15, 10, 8, "red", 2); s.rect(6, 15, 10, 1, "red", 4); s.rect(4, 7, 3, 2, "ink", 2); s.rect(14, 10, 4, 2, "ink", 2); return s
def sock(): s = blank(9, 17); s.rect(2, 2, 5, 9, "stone", 4); s.rect(2, 2, 5, 2, "red", 3); s.rect(2, 9, 7, 5, "stone", 4); s.rect(2, 13, 7, 1, "stone", 2); s.rect(6, 4, 1, 5, "stone", 4); s.rect(3, 0, 2, 4, "wood", 6); return s
def towel(): s = cloth(20, 30, "mint", 4); [s.rect(1, y, 18, 2, "blue", 3) for y in (20, 24)]; return s
def sarong():
    s = cloth(32, 28, "green", 3)
    for x in range(3, 30, 6): s.rect(x, 5, 1, 21, "red", 3)
    for y in range(8, 26, 6): s.rect(1, y, 30, 1, "red", 3)
    return s
def vest(): s = shirt("blue", 3, 24, 25); s.rect(6, 14, 12, 2, "glow", 4); s.rect(8, 7, 3, 2, "cream", 5); return s
def smock(): s = shirt("cream", 4, 25, 27); [s.rect(x, y, 2, 2, m, 3) for x, y, m in ((8, 12, "blue"), (14, 16, "red"), (10, 20, "leaf"), (17, 9, "blue"))]; return s
def tee(): s = shirt("steel", 2, 25, 25); s.rect(9, 10, 7, 5, "cream", 4); return s
def folded(): s = blank(16, 9); [(s.rect(1, y, 14, 3, m, v), s.rect(1, y, 14, 1, m, v + 1)) for y, m, v in ((6, "cream", 4), (3, "blue", 3), (0, "red", 3))]; return s

# ------------------------------------------------------------------ what people leave on her chairs
def small(rows, legend):
    s = blank(len(rows[0]), len(rows)); [s.rect(x, y, 1, 1, *legend[c]) for y, r_ in enumerate(rows) for x, c in enumerate(r_) if c != "."]; return s
C = {"a": ("cream", 5), "b": ("cream", 3), "r": ("red", 3), "R": ("red", 2), "k": ("ink", 2), "g": ("steel", 4), "G": ("steel", 2), "w": ("wood", 4), "W": ("wood", 2), "u": ("blue", 3), "U": ("blue", 2), "y": ("glow", 3), "l": ("leaf", 3), "m": ("mint", 4), "t": ("tile", 3)}
LEFT = {
 "cook": ["..wwwww..", ".wwWwWww.", "wwWwWwWww", ".wwwwwww.", "....W....", "....W...."],
 "nurse": ["uuuuuuuu", "uUuUuUuu", "uuuuuuuU", ".uuu..u."],
 "student": ["rrrrrrrrr", "rRRRRRRRa", "rrrrrrrra", "uuuuuuuuu", "uUUUUUUUa"],
 "guard": ["...UUU...", "..UUUUU..", ".UUyyUUU.", "kkkkkkkkk"],
 "fisher": ["mmmmmm..", "mmmmmmgg", "mmmmmm.g", "mmmmmmgg", ".mmmm..."],
 "barista": ["aaaaaaaa", "arararaa", "aaaaaaab", "bbbbbbb."],
 "photographer": [".kkkk..", "kyyyyk.", "kyyyyka", "kyyyyka", ".kkkk.."],
 "driver": [".gg....", "g..g...", "g..gggg", ".gg.g.g"],
 "archivist": ["aaaaaaaaa", "arrrrraab", "aaaaaaaab", "bbbbbbbbb"],
 "rider": ["aaaaaaaaa", "abaaaaaba", "aabaaabaa", "aaabrbaaa", "aaaaaaaaa"],
 "keeper": ["...y...", "..yyy..", ".yyyyy.", ".yyyyy.", "yyyyyyy", "...k..."],
 "stars": ["bbbbbbbbb", "aUUUUUUUa", "aUyUUUyUa", "bbbbbbbbb"],
 "courier": ["..rrrr...", ".rrrrrr..", ".rraarrr.", "RRRRRRRRR"],
}
ALL = {"chair": chair, "fence1": lambda: fence(84, True), "fence2": lambda: fence(90, False), "parapet": lambda: parapet(236), "table": table, "stool": stool, "post": post, "flight": flight, "crates": crates, "coal": coal,
 "pole": pole, "basket0": lambda: basket(0), "basket1": lambda: basket(1), "basket2": lambda: basket(2), "basket3": lambda: basket(3), "kentongan": kentongan, **{f"paper{i}": (lambda i: lambda: paper(i))(i) for i in range(4)},
 "sheet": sheet, "apron": apron, "sock": sock, "towel": towel, "sarong": sarong, "vest": vest, "smock": smock, "tee": tee, "shirt1": lambda: shirt("cream", 5), "shirt2": lambda: shirt("cream", 4), "shirt3": lambda: shirt("mint", 4), "folded": folded,
 **{f"left-{k}": (lambda v: lambda: small(v, C))(v) for k, v in LEFT.items()}}
if __name__ == "__main__":
    ims = {n: J.day(f()) for n, f in ALL.items()}; at, x, y, row = {}, 0, 0, 0
    for n, im in sorted(ims.items(), key=lambda z: -z[1].height):
        if x + im.width > 420: x, y, row = 0, y + row + 1, 0
        at[n] = [x, y, im.width, im.height]; x += im.width + 1; row = max(row, im.height)
    c = Image.new("RGBA", (420, y + row)); [c.paste(im, tuple(at[n][:2])) for n, im in ims.items()]
    c.save(OUT / "art/kota/gangbarang.webp", lossless=True, quality=100, method=6)
    (OUT / "town/gang.data.js").write_text("// Written by art/kota/gangbarang.py: where each thing is in the sheet (x, y, w, h).\nexport const LANE_AT = " + json.dumps(at) + ";\n")
    b = Image.new("RGBA", c.size, (92, 100, 104, 255)); b.alpha_composite(c); b.resize((c.width * 2, c.height * 2), 0).save(HERE / "iterations/gangbarang.png")
