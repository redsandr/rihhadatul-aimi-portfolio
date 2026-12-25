"""The three places that are wrong on purpose: the office, the graveyard, flat 302. Same coordinates as the map.
python lain.py [lihat] -> src/game/art/kota/{kantor,kubur,flat}.webp, and their furniture in ganjil.webp + ganjil.data.js"""
import json, sys
import dunia as D
from dunia import *
A.N.update({
 "sick":  ["#33392f", "#4c5444", "#68715b", "#868e72", "#a3a98a", "#bfc2a3", "#d8d8bc", "#eeebd4"],
 "carpet":["#2d3432", "#3e4743", "#505a54", "#636d64", "#788074", "#8f9485", "#a8aa98", "#c4c3af"],
 "night": ["#170a14", "#260e1c", "#3b1424", "#571b2b", "#7b2730", "#a43a34", "#cf5c3d", "#f0934f"],
 "ash":   ["#181017", "#251920", "#33242a", "#443136", "#584144", "#6f5552", "#8d6f64", "#b09180"],
 "mould": ["#1e1d1c", "#302e2a", "#444139", "#5a564a", "#726c5c", "#8b8470", "#a59d86", "#c2b99f"],
})
r = random.Random(302)
FONT["0"] = ["xxx", "x.x", "x.x", "x.x", "xxx"]
def write(s, x, y, word, m, v, z=1):
    for ch in word:
        g = FONT.get(ch, ["..."] * 5)
        for j, row in enumerate(g):
            for i, c in enumerate(row):
                if c not in " .0": s.rect(x + i * z, y + j * z, z, z, m, v)
        x += len(g[0]) * z + z
def kantor():
    """All the lights are on. That is what is wrong with it."""
    W, H = 640, 460; s = new(W, H); q = random.Random(66); s.rect(0, 0, W, H, "ink", 0); s.rect(8, 14, W - 16, 86, "sick", 5); s.rect(8, 14, W - 16, 4, "sick", 3)
    for x in range(8, W - 8, 52): s.rect(x, 18, 1, 74, "sick", 4); s.rect(x + 1, 18, 1, 74, "sick", 6)
    s.rect(8, 66, W - 16, 2, "sick", 6); s.rect(8, 68, W - 16, 24, "sick", 4); s.rect(8, 92, W - 16, 8, "carpet", 1); s.rect(8, 92, W - 16, 1, "carpet", 4)
    for i in range(24):
        x, y = 52 + (i % 8) * 72 + ((i * 13) % 13), 20 + (i // 8) * 16 + ((i * 7) % 5)
        if any(a - 46 < x < b for a, b in ((56, 84), (146, 198), (536, 588))): continue
        write(s, x, y, "CEK LAGI", "red" if i % 5 == 0 else "sick", 4 if i % 5 == 0 else 3, 1 if i % 3 else 1)
    write(s, 372, 74, "CEK LAGI", "red", 4, 2)
    for x, k in ((150, 0), (540, 1)):                           # windows on to the next office, which is this one
        s.rect(x - 2, 20, 48, 40, "sick", 2); s.rect(x, 22, 44, 36, "sick", 7); s.rect(x, 22, 44, 9, "cream", 7); s.rect(x + 6, 40, 14, 10, "timber", 5); s.rect(x + 8, 34, 9, 7, "ink", 4); s.rect(x + 27, 36, 9, 22, "timber", 4); s.rect(x, 50, 44, 8, "carpet", 5); [s.rect(x, 24 + z * 4, 44, 1, "sick", 5) for z in range(8 if k else 3)]
        s.rect(x + 22, 38, 5, 14, "ink", 1); s.rect(x + 23, 34, 3, 4, "ink", 1)         # somebody in there, standing still
    s.rect(60, 24, 20, 20, "ink", 3); s.rect(61, 25, 18, 18, "cream", 6); s.rect(70, 27, 1, 8, "ink", 1); s.rect(66, 34, 5, 1, "ink", 1); [s.rect(62 + a, 26 + b, 1, 1, "ink", 2) for a, b in ((7, 0), (15, 7), (0, 7), (7, 15))]      # 2:14, the hands swapped
    n = 26
    for j in range((H - 116) // n + 1):                          # carpet tiles; one in nine was laid the wrong way round
        for i in range((W - 16) // n + 1):
            x, y = 8 + i * n, 100 + j * n; w, h = min(n, W - 8 - x), min(n, H - 17 - y)
            if w <= 0 or h <= 0: continue
            v = 4 + ((i + j) % 2); s.rect(x, y, w, h, "carpet", v); odd = (i * 7 + j * 11) % 9 == 0
            for z in range(2, n, 4): (s.rect(x + z, y, 1, h, "carpet", v - 1) if odd else s.rect(x, y + z, w, 1, "carpet", v - 1)) if z < (w if odd else h) else None
            s.rect(x, y, w, 1, "carpet", v + 1); s.rect(x, y, 1, h, "carpet", v - 1)
            if (i, j) in ((5, 3), (17, 8), (12, 11)): s.rect(x + 1, y + 1, w - 2, h - 2, "ink", 0); s.rect(x + 1, y + 1, w - 2, 2, "ink", 3); s.rect(x + w - 6, y + 3, 14, h - 2, "carpet", 6)     # a tile lifted: there is nothing under it
    for d in (0, 13):                                            # two wheels and a heel, dragged as far as the bed
        for i in range(210):
            if (i * 7) % 23 < 3: continue
            s.rect(round(590 - i * 2.6), round(262 + d + 3 * math.sin(i / 31) + math.sin(i / 7) * .8 + i * .03), 3, 2, "carpet", 2)
    for x, y in ((236, 118), (420, 270), (120, 300), (560, 210), (330, 400), (560, 400)):        # the light lies on the floor in the shape of the lamps
        s.bump(x - 34, y, 68, 16, 1); s.bump(x - 28, y + 3, 56, 10, 1)
    s.rect(0, 0, W, 14, "ink", 2); s.rect(0, 0, 8, H, "ink", 2); s.rect(W - 8, 0, 8, H, "ink", 2); s.rect(0, H - 17, W, 17, "ink", 2); s.rect(8, H - 17, W - 16, 1, "ink", 5); s.rect(8, 13, W - 16, 1, "ink", 5)
    for x in (96, 236, 376, 516): s.rect(x - 30, 3, 60, 7, "sheet", 7); s.rect(x - 32, 2, 64, 1, "ink", 5); s.rect(x - 32, 10, 64, 1, "ink", 5)
    s.rect(W - 130, H - 17, 44, 17, "red", 3); s.rect(W - 130, H - 17, 44, 2, "red", 5); write(s, W - 119, H - 11, "EXIT", "cream", 7); return s
def kubur():
    W, H = 800, 540; s = new(W, H); q = random.Random(88)
    for y in range(124):
        k = y / 124 * 5; b = int(k); f = np.clip((k - b - .5) / .5, 0, 1); row = np.arange(W); s.mat[y] = s.names.index("night"); s.val[y] = b + (B4[y % 4, row % 4] < f)
    for x, y, w, v in ((20, 30, 170, 1), (240, 22, 130, 1), (330, 64, 160, 3), (640, 34, 150, 1), (60, 82, 190, 4), (600, 88, 180, 4), (480, 100, 120, 5)): [s.rect(round(x + a * w), y + j * 2, round(c * w), 2, "night", v) for j, (a, c) in enumerate(((.3, .4), (.1, .7), (0, 1), (.22, .5)))]
    for rr, m, v in ((40, "night", 3), (37, "night", 4), (34, "night", 6), (32, "night", 7), (30, "ink", 0)): D.disc(s, 560, 46, rr, rr, m, v)
    for i in range(20): a = i / 20 * 6.283; k = 42 + (i * 7) % 13; s.line(560 + math.cos(a) * 41, 46 + math.sin(a) * 41, 560 + math.cos(a) * k, 46 + math.sin(a) * k, "night", 6)
    A.hills(s, 122, 24, ((67, .7), (21, .3)), "night", 1, 1.3)
    for x in (70, 236, 300, 470, 690, 752): h = 20 + (x * 7) % 14; s.rect(x, 118 - h, 2, h, "ink", 0); s.rect(x - 7, 121 - h, 16, 1, "ink", 0); s.rect(x - 5, 126 - h, 12, 1, "ink", 0); [s.line(x + z, 122 - h, x + 170 + z, 124 - h, "ink", 0) for z in (-6, 7)] if x in (70, 300) else None       # poles, all the way back to town
    A.r.seed(4); A.meadow(s, 120, "ash", 3, 6); s.rect(0, 120, W, 3, "ash", 1)
    on = A.path(s, [[(0, 476), (120, 440), (300, 380), (470, 330), (620, 300)]], [17], "ash", 5, [(470, 340, 110, 52)])
    for _ in range(560): x, y = q.randrange(W), q.randrange(128, H); (s.line(x, y, x + q.randint(-2, 2), y - q.randint(4, 9), "ash", q.choice((4, 5, 6))) if not on[min(H - 1, y), x] else None)
    for _ in range(26): x, y = q.randrange(20, W - 60), q.randrange(150, H - 30); s.rect(x, y, q.randint(14, 34), 2, "ash", 1); s.rect(x + 3, y + 2, q.randint(8, 24), 1, "night", 4)          # cracks with something red a long way down
    for x, y, w, h in ((150, 260, 30, 14), (380, 470, 34, 16), (640, 480, 26, 12), (700, 200, 30, 14), (90, 390, 22, 11), (520, 200, 24, 11)): A.boulder(s, x, y, w, h, "ash")
    for x, y in ((230, 440), (560, 420), (330, 260), (664, 380), (120, 200)):                    # keys that came off, and what they spell
        for i, (a, b) in enumerate(((0, 0), (9, 3), (3, 8), (14, 9), (-7, 6))): s.rect(x + a, y + b, 6, 5, "bone", 4); s.rect(x + a, y + b, 6, 3, "bone", 6); s.rect(x + a + 2, y + b + 1, 2, 1, "ink", 1)
    for i, (x, y) in enumerate(json.loads((HERE / "jejak.json").read_text())): [(s.rect(round(x - 44 + k * 24), round(y + 9 + k % 2 * 9), 9, 4, "ash", 1), s.rect(round(x - 43 + k * 24), round(y + 13 + k % 2 * 9), 7, 1, "ash", 5)) for k in range(4)]
    return s
def flat():
    W, H = 440, 300; s = new(W, H); q = random.Random(302); s.rect(0, 0, W, H, "ink", 0); s.rect(8, 14, W - 16, 88, "mould", 4)
    for x in range(8, W - 8, 16):                                # wallpaper, once a pattern, now mostly a memory
        for y in range(18 + (x // 16 % 2) * 7, 92, 14): s.rect(x + 6, y, 3, 3, "mould", 5); s.rect(x + 7, y - 2, 1, 7, "mould", 5); s.rect(x + 4, y + 1, 7, 1, "mould", 5)
    for x, y, w, h in ((170, 20, 34, 26), (300, 52, 30, 30), (20, 60, 28, 24), (406, 20, 24, 40)):                     # where it came away
        s.rect(x, y, w, h, "mould", 2); [s.rect(x + (k * 7) % w, y - 2 + (k * 5) % 5, 6, 3, "mould", 2) for k in range(6)]; [s.rect(x + 2 + k * 8, y + 3 + (k * 9) % (h - 6), 6, 1, "mould", 3) for k in range(w // 9)]; s.rect(x + w - 3, y + 2, 3, h, "mould", 6); s.rect(x, y + h, w - 4, 2, "mould", 6)
    for _ in range(24): x = q.randrange(12, W - 14); k = q.randint(12, 60); s.bump(x, 14, q.randint(1, 3), k, -1)
    s.rect(8, 94, W - 16, 8, "timber", 2); s.rect(8, 94, W - 16, 1, "timber", 5)
    for j in range((H - 118) // 14 + 1):
        for i in range((W - 16) // 14 + 1):
            x, y = 8 + i * 14, 102 + j * 14; w, h = min(14, W - 8 - x), min(14, H - 17 - y)
            if w > 0 and h > 0: v = 3 + (i + j) % 2 - ((i * 5 + j * 3) % 13 == 0); s.rect(x, y, w, h, "mould", v); s.rect(x, y, w, 1, "mould", v + 1); s.rect(x, y + h - 1, w, 1, "mould", v - 1); (s.rect(x + 2, y + 2, 10, 10, "mould", 1) if (i * 7 + j * 13) % 41 == 0 else None)
    s.rect(56, 22, 92, 58, "timber", 1); s.rect(60, 26, 84, 50, "glow", 3); s.rect(60, 26, 84, 50, "glow", 4)
    for y, k in ((24, 0), (37, 2), (50, -2), (64, 1)):          # boards, with morning in the cracks
        s.line(54, y + 4, 150, y + 4 + k, "timber", 3, 10); s.line(54, y, 150, y + k, "timber", 5); s.line(54, y + 9, 150, y + 9 + k, "timber", 1); [s.rect(x, y + 3, 2, 2, "steel", 5) for x in (58, 144)]; s.line(70 + y % 13, y + 4, 120, y + 5 + k, "timber", 2)
    for i in range(9):
        x, y = 226 + (i % 5) * 20, 28 + i // 5 * 18; [s.rect(x + k * 3, y + k % 2, 1, 12, "ink", 2) for k in range(4)]; s.line(x - 2, y + 9, x + 12, y + 2, "ink", 2)
    s.rect(346, 18, 48, 80, "timber", 2); s.rect(349, 21, 42, 77, "timber", 1); s.rect(351, 23, 38, 75, "timber", 4); [(s.rect(355, y, 30, h, "timber", 2), s.rect(356, y + 1, 29, h - 1, "timber", 5), s.rect(357, y + 2, 27, h - 3, "timber", 3)) for y, h in ((28, 26), (60, 32))]; s.rect(383, 62, 3, 5, "glow", 4)
    for a, b, c, d in ((342, 30, 398, 60), (342, 62, 398, 38), (342, 78, 398, 86)): s.line(a, b, c, d, "glow", 4, 6); s.line(a, b, c, d, "glow", 5); [s.line(a + z, b + (d - b) * z / 56, a + z + 4, b + (d - b) * z / 56 + 5, "ink", 1, 2) for z in range(4, 52, 9)]
    s.rect(180, 98, 28, 5, "ink", 1); s.rect(0, 0, W, 14, "ink", 1); s.rect(0, 0, 8, H, "ink", 1); s.rect(W - 8, 0, 8, H, "ink", 1); s.rect(0, H - 17, W, 17, "ink", 1); s.rect(8, H - 17, W - 16, 1, "ink", 4); s.rect(W // 2 - 22, H - 17, 44, 17, "earth", 3); s.rect(W // 2 - 22, H - 17, 44, 2, "earth", 5)
    [s.line(W // 2 - 18 + k * 6, H - 13, W // 2 - 16 + k * 6, H - 3, "earth", 5) for k in range(7)]; return s
# ------------------------------------------------------------------ furniture
def sekat(w):
    """An office partition. The grey kind, with a note pinned wherever somebody gave up."""
    s = new(w, 66); q = random.Random(w); s.rect(0, 0, w, 9, "sick", 6); s.rect(0, 0, w, 1, "sick", 7); s.rect(0, 9, w, 2, "sick", 2); s.rect(0, 11, w, 49, "carpet", 5)
    for x in range(0, w, 2): s.rect(x, 12, 1, 47, "carpet", 4 + (x // 2) % 2)
    for x in range(0, w, 54): s.rect(x, 9, 3, 53, "sick", 5); s.rect(x, 9, 1, 53, "sick", 7); s.rect(x + 3, 11, 1, 49, "carpet", 2)
    s.rect(0, 58, w, 8, "carpet", 2); s.rect(0, 58, w, 1, "carpet", 6)
    for i in range(w // 30): x, y = 8 + i * 30 + q.randint(0, 8), 16 + q.randint(0, 18); s.rect(x + 1, y + 1, 12, 13, "carpet", 2); s.rect(x, y, 12, 13, "sheet", 6 + i % 2); s.rect(x + 5, y, 2, 2, "red", 5); s.rect(x + 2, y + 5, 7, 1, "ink", 3); s.rect(x + 2, y + 8, 5 + i % 3, 1, "red" if i % 3 == 0 else "ink", 4)
    return s
def nisan(i):
    """A screen, planted. Each stopped on its own last thing."""
    s = new(40, 50); q = random.Random(i); s.rect(6, 44, 28, 4, "ash", 1); s.rect(9, 41, 22, 5, "ash", 4); s.rect(9, 41, 22, 1, "ash", 6); s.rect(16, 32, 8, 10, "bone", 3); s.rect(16, 32, 2, 10, "bone", 5)
    s.rect(3, 4, 34, 29, "bone", 4); s.rect(3, 4, 34, 2, "bone", 6); s.rect(3, 4, 2, 29, "bone", 5); s.rect(34, 6, 3, 27, "bone", 2); s.rect(3, 30, 34, 3, "bone", 3); s.rect(7, 8, 26, 20, "ink", 0); s.rect(8, 9, 24, 18, "ink" if i % 3 else "sky", 1); s.rect(30, 31, 2, 1, "red" if i % 2 else "teal", 5)
    k = i % 4
    if k == 0: [s.rect(10, 11 + z * 3, 4 + (z * 7 + i) % 15, 1, "teal", 5) for z in range(5)]
    elif k == 1: write(s, 12, 15, "404", "red", 5)
    elif k == 2: s.line(16, 9, 23, 17, "sheet", 5); s.line(23, 17, 13, 26, "sheet", 4); s.line(23, 17, 31, 20, "sheet", 4); s.line(23, 17, 30, 10, "sheet", 5)
    else: [s.rect(9 + (z * 5) % 22, 10 + (z * 7) % 16, 3, 1, "sheet", 3 + z % 3) for z in range(22)]
    if i % 3 == 1: s.rect(3, 28, 9, 5, "moss", 4); s.rect(5, 26, 5, 3, "moss", 5)
    if i % 4 == 2: s.poly([(27, 3), (38, 3), (38, 15)], "ink", 0)                      # a corner is missing
    return s
def kasur():
    s = new(92, 50); s.rect(3, 34, 86, 12, "mould", 2); s.rect(3, 12, 86, 26, "mould", 5); s.rect(3, 12, 86, 2, "mould", 7); s.rect(3, 38, 86, 3, "mould", 3); [s.rect(x, 40, 1, 5, "mould", 4) for x in range(6, 88, 6)]; s.rect(7, 9, 24, 17, "bone", 5); s.rect(7, 9, 24, 3, "bone", 7); s.rect(7, 24, 24, 2, "bone", 3); s.line(14, 14, 22, 19, "bone", 4)
    s.poly([(38, 10), (89, 12), (89, 41), (44, 41), (36, 28)], "red", 2); s.poly([(38, 10), (89, 12), (89, 17), (39, 15)], "red", 4); [s.line(48 + k * 10, 17, 45 + k * 10, 40, "red", 1 if k % 2 else 3) for k in range(5)]; s.rect(60, 24, 9, 8, "moss", 3); s.rect(60, 24, 9, 1, "bone", 5); s.rect(50, 20, 8, 3, "mould", 3); return s
def piring():
    s = new(74, 42); D.disc(s, 37, 19, 34, 11, "timber", 2); D.disc(s, 37, 16, 34, 11, "timber", 4); D.disc(s, 37, 15, 33, 10, "timber", 5); s.line(14, 12, 58, 10, "timber", 4); s.line(10, 18, 62, 20, "timber", 4)
    for x in (13, 57): s.rect(x, 26, 5, 15, "timber", 3); s.rect(x, 26, 1, 15, "timber", 5)
    for x, y in ((18, 14), (37, 18), (56, 14)): D.disc(s, x, y, 8, 3, "bone", 4); D.disc(s, x, y - 1, 8, 3, "bone", 6); D.disc(s, x, y - 1, 5, 2, "bone", 5)
    s.rect(35, 6, 4, 6, "cream", 5); s.rect(36, 3, 2, 3, "glow", 6); return s
def tv_(on):
    s = new(50, 50); s.rect(4, 30, 42, 17, "timber", 3); s.rect(4, 30, 42, 2, "timber", 6); s.rect(7, 35, 16, 9, "timber", 2); s.rect(27, 35, 16, 9, "timber", 2); s.rect(20, 39, 2, 2, "glow", 4); s.rect(28, 39, 2, 2, "glow", 4)
    s.rect(5, 6, 40, 25, "ink", 3); s.rect(5, 6, 40, 2, "ink", 6); s.rect(8, 10, 27, 18, "ink", 1); s.rect(9, 11, 25, 16, "sheet" if on else "ink", 4 if on else 2); s.line(16, 0, 23, 6, "steel", 5); s.line(33, 1, 26, 6, "steel", 5)
    if on: q = random.Random(2); [s.rect(9 + q.randrange(23), 11 + q.randrange(16), 3, 1, "sheet", q.choice((2, 6, 7))) for _ in range(60)]
    else: s.line(11, 24, 19, 13, "ink", 4)
    for y in (11, 17): s.rect(38, y, 4, 4, "bone", 4); s.rect(38, y, 2, 1, "bone", 6)
    s.rect(38, 23, 4, 5, "ink", 1); return s
def panci():
    s = new(38, 30); s.rect(5, 10, 28, 18, "steel", 4); s.rect(5, 10, 6, 18, "steel", 6); s.rect(27, 10, 6, 18, "steel", 2); s.rect(5, 26, 28, 2, "ink", 1); s.rect(1, 14, 5, 3, "steel", 3); s.rect(32, 14, 5, 3, "steel", 3); D.disc(s, 19, 9, 15, 4, "steel", 3); D.disc(s, 19, 8, 15, 4, "steel", 5); D.disc(s, 18, 7, 11, 2, "steel", 6); s.rect(17, 2, 5, 4, "ink", 3); return s
LAIN = {**{f"sekat{w}": (lambda w=w: sekat(w)) for w in (230, 270, 330, 110)}, **{f"nisan{i}": (lambda i=i: nisan(i)) for i in range(12)}, "kasur": kasur, "piring": piring, "tv0": lambda: tv_(False), "tv1": lambda: tv_(True), "panci": panci}
if __name__ == "__main__":
    pics = {"kantor": out(kantor()), "kubur": out(kubur()), "flat": out(flat())}
    for n, im in pics.items(): im.save(OUT / f"{n}.webp", lossless=True, quality=100, method=6)
    ims = {n: out(f()) for n, f in LAIN.items()}; at = {}; x = y = row = 0
    for n, i in ims.items():
        if x + i.width > 700: x, y, row = 0, y + row + 1, 0
        at[n] = [x, y, i.width, i.height]; x += i.width + 1; row = max(row, i.height)
    sheet = Image.new("RGBA", (700, y + row)); [sheet.paste(i, tuple(at[n][:2])) for n, i in ims.items()]; sheet.save(OUT / "ganjil.webp", lossless=True, quality=100, method=6)
    (HERE.parents[1] / "src/game/town/ganjil.data.js").write_text("// Written by art/kota/lain.py: the furniture of the wrong places (x, y, w, h).\nexport const ODD_AT = " + json.dumps(at) + ";\n")
    if "lihat" in sys.argv:
        c = Image.new("RGB", (1460, 860), (52, 56, 60)); c.paste(pics["kantor"], (0, 0)); c.paste(pics["kubur"], (650, 0)); c.paste(pics["flat"], (0, 470)); c.paste(sheet, (650, 550), sheet); c.save(HERE / "iterations/lain.png")
