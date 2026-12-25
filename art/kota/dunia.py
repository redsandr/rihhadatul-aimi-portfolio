"""The three places behind his console: the mill, the ward, the dungeon. Same coordinates as the map.
python dunia.py [lihat] -> src/game/art/kota/{kincir,bangsal,bangsal2,penjara,perabot}.webp + perabot.data.js"""
import json, sys
import alam as A
from alam import *
r = random.Random(1403)
A.N.update({
 "dusk":  ["#2a2c52", "#3a3764", "#53437a", "#75517f", "#9f6379", "#c97e6a", "#e6a263", "#f6cb7c"],
 "ridge": ["#2b2c4a", "#363555", "#45405e", "#574c66", "#6f5b6a", "#8b6e6b", "#ab8a70", "#c9a87c"],
 "thatch":["#33251f", "#4d3829", "#6a4d32", "#87663e", "#a5824c", "#c09e5f", "#d8bb79", "#eed79a"],
 "plaster":["#4b4038", "#695a4a", "#87755d", "#a38f70", "#bda985", "#d3c19b", "#e5d6b2", "#f3e9cc"],
 "timber":["#1f1716", "#2f211d", "#412d25", "#573c2e", "#704e39", "#8b6548", "#a7805b", "#c6a077"],
 "mint":  ["#1d2b2d", "#2b4040", "#3d5653", "#547068", "#6f8c80", "#8ea798", "#b0c3b1", "#d3ddca"],
 "tile":  ["#22282c", "#333b3f", "#475154", "#5f6a6b", "#7d8684", "#9ea39b", "#c0c0b1", "#dedaca"],
 "sheet": ["#4b5560", "#687380", "#87929b", "#a5aeb1", "#c1c7c4", "#d8dbd3", "#eae9df", "#faf7ea"],
 "steel": ["#1b1e28", "#2a2e3a", "#3c424e", "#535a65", "#6f7780", "#90989d", "#b4b9b9", "#d9dad3"],
 "blood": ["#12080c", "#1f0d13", "#32131b", "#4a1c24", "#66282d", "#863a38", "#a85448", "#cd7a60"],
 "bone":  ["#2c2426", "#463a38", "#66564e", "#877364", "#a6917b", "#c4b096", "#dfceb2", "#f4e8cf"],
 "cell":  ["#121015", "#1c191e", "#29242a", "#383238", "#4a4246", "#5f5455", "#786a66", "#96857a"],
})
CLOTH = [("red", 5), ("water", 5), ("glow", 4), ("moss", 5)]
def masonry(s, x, y, w, h, m, v, bh=6, bw=12, q=r):
    """Stones of uneven length; the light side is the top left of each."""
    s.rect(x, y, w, h, m, v - 2); j = 0
    while j < h:
        i = -q.randint(0, bw // 2)
        while i < w:
            n = q.randint(round(bw * .7), round(bw * 1.35)); a, b = max(0, i), min(w, i + n - 1)
            if b > a: k = v + q.choice((-1, 0, 0, 0, 1)); hh = min(bh - 1, h - j); s.rect(x + a, y + j, b - a, hh, m, k); s.rect(x + a, y + j, b - a, 1, m, k + 1); s.rect(x + b - 1, y + j, 1, hh, m, k - 1)
            i += n
        j += bh
def kincir():
    W, H = 640, 420; s = new(W, H)
    for y in range(130):
        k = y / 130 * 7; b = int(k); f = np.clip((k - b - .5) / .5, 0, 1); row = np.arange(W); s.mat[y] = s.names.index("dusk"); s.val[y] = np.minimum(7, b + (B4[y % 4, row % 4] < f))
    for i in range(46): x, y = r.randrange(W), int(r.random() ** 1.6 * 62); s.rect(x, y, 1, 1, "cream", 7 if i % 3 else 6)
    def cl(x, y, w, v):
        for j, (a, b) in enumerate(((.34, .3), (.18, .6), (0, 1), (.1, .74))): s.rect(round(x + a * w), y + j * 2, round(b * w), 2, "dusk", v + (j == 3))
    for x, y, w, v in ((20, 34, 110, 3), (452, 26, 130, 3), (120, 66, 90, 5), (420, 62, 120, 5), (560, 84, 80, 6), (30, 92, 110, 6)): cl(x, y, w, v)
    A.hills(s, 131, 44, ((90, .7), (31, .3)), "ridge", 4, 1.1); A.hills(s, 131, 26, ((53, .6), (19, .4)), "ridge", 2, 2.4)
    for x in range(0, W, 9): h = 7 + (x * 7) % 13; [s.rect(x - round(j / h * 4), 130 - h + j, round(j / h * 8) + 1, 1, "ridge", 0) for j in range(h)]
    s.poly([(470, 118), (478, 100), (486, 118)], "ridge", 1); s.rect(472, 116, 12, 14, "ridge", 1); s.rect(477, 92, 1, 9, "ridge", 1); s.rect(476, 120, 3, 4, "glow", 4)     # a chapel, far off
    A.meadow(s, 128, "grass", 4, 11); s.rect(0, 128, W, 2, "grass", 2)
    for y0, k in ((138, 18), (150, 24)):                       # hay in rows on the far field
        for x in range(10 + y0 % 7, 180, k): s.rect(x, y0 - 4, 9, 5, "thatch", 4); s.rect(x + 1, y0 - 6, 7, 2, "thatch", 6); s.rect(x, y0 + 1, 9, 1, "grass", 2)
    for i in range(16): s.rect(396 + i * 12, 141, 2, 9, "timber", 4); s.rect(396 + i * 12, 144, 12, 1, "timber", 5)
    on = A.path(s, [[(296, 178), (306, 220), (318, 262), (334, 300), (322, 340), (320, 420)]], [24], "earth", 5, [(330, 262, 80, 30)])
    for y in range(128, H):                                    # the stream
        x = round(596 + math.sin(y / 30) * 7); s.rect(x - 7, y, W - x + 7, 1, "earth", 2); s.rect(x - 2, y, W, 1, "water", 3); s.rect(x + 6 + (y // 9) % 3, y, W, 1, "water", 4)
        if y % 5 == 0: s.rect(x + 4 + (y * 7) % 22, y, 5 + (y * 3) % 9, 1, "water", 6)
        if y % 23 == 4: A.boulder(s, x - 4, y + 4, 11, 6)
    for i in range(24): x, y = 588 + r.randint(-6, 6), r.randrange(196, 412); s.line(x, y, x + r.randint(-1, 2), y - r.randint(8, 16), "grass", 5); (s.rect(x, y - 17, 2, 5, "bark", 4) if i % 3 == 0 else None)
    masonry(s, 378, 166, 222, 5, "stone", 4, 5, 13); s.rect(378, 171, 224, 10, "water", 3); masonry(s, 378, 181, 220, 5, "stone", 5, 5, 13)
    for x in range(384, 596, 11): s.rect(x + (x * 7) % 9, 173 + (x % 3) * 3, 7, 1, "water", 6)
    # the mill itself. It leans a little. So would you.
    masonry(s, 194, 112, 184, 64, "stone", 4, 7, 14); s.rect(194, 112, 184, 3, "stone", 1); s.rect(194, 172, 184, 4, "moss", 3); [s.rect(196 + i * 9 + i % 3, 170 - i % 4, 6, 3 + i % 4, "moss", 4 + i % 2) for i in range(20) if i not in (8, 9, 10, 11, 12)]
    s.rect(190, 56, 192, 58, "plaster", 5)
    for _ in range(90): s.bump(190 + r.randrange(184), 60 + r.randrange(50), r.randint(2, 9), 1, r.choice((-1, 1)))
    for x, y, w, h in ((214, 98, 12, 9), (352, 66, 13, 8), (288, 100, 10, 8)): masonry(s, x, y, w, h, "stone", 4, 4, 6)          # where the plaster gave up
    def beam_(x, y, w, h): s.rect(x, y, w, h, "timber", 3); s.rect(x, y, w if w > h else 1, 1 if w > h else h, "timber", 5); s.rect(x + (0 if w > h else w - 1), y + (h - 1 if w > h else 0), w if w > h else 1, 1 if w > h else h, "timber", 1)
    for a, b, c, d in ((241, 112, 282, 62), (337, 62, 376, 112), (194, 62, 234, 112)): s.line(a, b, c, d, "timber", 3, 5); s.line(a - 1, b - 1, c - 1, d - 1, "timber", 5)
    for x in (189, 236, 284, 332, 378): beam_(x, 56, 6, 60)
    beam_(186, 111, 200, 6); beam_(188, 56, 196, 5)
    for x in range(190, 384, 12): s.rect(x, 117, 5, 4, "timber", 4); s.rect(x, 120, 5, 1, "timber", 1)
    s.rect(188, 61, 196, 5, "plaster", 2)                       # eaves in shadow
    for wx in (249, 301):
        s.rect(wx, 72, 24, 27, "timber", 2); s.rect(wx + 3, 75, 18, 20, "glow", 5); s.rect(wx + 3, 75, 18, 6, "glow", 6); s.rect(wx + 11, 75, 2, 20, "timber", 3); s.rect(wx + 3, 84, 18, 2, "timber", 3); s.rect(wx - 2, 98, 28, 3, "timber", 5)
        for d in (-9, 25): s.rect(wx + d, 73, 8, 24, "teal", 3); s.rect(wx + d, 73, 8, 1, "teal", 5); [s.rect(wx + d + 1, 77 + k * 5, 6, 1, "teal", 2) for k in range(4)]
        for k in range(8): s.rect(wx + k * 3, 96 - k % 2, 3, 3, "moss", 5 + k % 2); (s.rect(wx + k * 3, 94, 2, 2, "red", 5 + k % 3) if k % 2 else None)
    for i in range(50):                                        # thatch, laid in courses, ragged at the bottom
        w = 218 - i * 2.5; y = 63 - i; x0 = round(286 - w / 2)
        for x in range(x0, round(286 + w / 2)): k = (x * 5 + i * 3) % 7; s.rect(x, y + (1 if i == 0 and x % 5 < 2 else 0), 1, 1, "thatch", (2 if i % 9 == 0 else 4) + (k == 0) - (k == 3) - (x > 286 + w * .3))
    for x in range(178, 394, 3): s.rect(x, 63, 2, 2 + x % 4, "thatch", 3 + x % 2)
    for i in range(48): x = 240 + i * 2 - 2; s.rect(x, 11 + (i % 3), 3, 6, "thatch", 5 if i % 4 else 2); 
    for i in range(12): s.line(242 + i * 8, 18, 246 + i * 8, 12, "timber", 3)
    for x, y in ((214, 50), (346, 40), (300, 26), (232, 36)): [s.rect(x + r.randint(-9, 9), y + r.randint(-4, 4), 5, 2, "moss", 4 + k % 3) for k in range(9)]
    masonry(s, 338, 2, 18, 26, "stone", 4, 5, 9); s.rect(335, 0, 24, 4, "stone", 5)
    s.rect(264, 119, 44, 57, "stone", 6); s.rect(264, 119, 44, 2, "stone", 7); [s.rect(264 + a, 122 + k * 9, 4, 1, "stone", 3) for k in range(6) for a in (0, 40)]
    s.rect(268, 123, 36, 53, "timber", 1); s.rect(271, 126, 30, 50, "timber", 4); [(s.rect(271 + i * 6, 126, 1, 50, "timber", 2), s.rect(272 + i * 6, 126, 1, 50, "timber", 5)) for i in range(5)]
    for y in (133, 163): s.rect(271, y, 24, 3, "ink", 3); s.rect(271, y, 24, 1, "ink", 5)
    s.rect(294, 149, 3, 5, "glow", 4); s.rect(260, 174, 52, 5, "stone", 6); s.rect(260, 178, 52, 2, "stone", 2)
    s.rect(314, 126, 1, 8, "ink", 3); s.rect(311, 134, 7, 9, "ink", 2); s.rect(312, 135, 5, 7, "glow", 6)            # the lamp by the door
    for x, h, m in ((204, 40, "moss"), (212, 30, "moss"), (366, 46, "moss")):                                       # ivy
        for i in range(h * 2): a = r.randint(-5, 5); s.rect(x + a, 172 - r.randrange(h), 3, 2, m, r.choice((3, 4, 5, 6)))
    A.boulder(s, 236, 182, 14, 7); s.rect(212, 166, 14, 12, "timber", 4); [s.rect(212, y, 14, 1, "ink", 3) for y in (168, 175)]; s.rect(212, 165, 14, 2, "timber", 6); s.rect(214, 166, 10, 1, "water", 4)      # rain barrel
    s.rect(0, 408, W, 12, "grass", 2); s.rect(292, 402, 56, 18, "earth", 5)
    for x in range(0, W, 5): (s.rect(x, 402 + (x * 7) % 5, 3, 14, "grass", 3 + (x * 3) % 3) if not 288 < x < 350 else None)
    for x in (290, 344): s.rect(x, 386, 7, 34, "timber", 3); s.rect(x, 386, 2, 34, "timber", 5); s.rect(x - 1, 384, 9, 3, "timber", 6)
    A.tufts(s, 0, 190, 588, 205, 520, "grass", (5, 6, 6), 5, on); return s

def bangsal(other):
    W, H = 520, 330; s = new(W, H); q = random.Random(13 if other else 7)
    wall, floor, fr = ("blood", "blood", "ink") if other else ("mint", "tile", "mint"); s.rect(0, 0, W, H, "ink" if other else "tile", 0 if other else 1)
    s.rect(8, 14, W - 16, 88, wall, 3 if other else 5); s.rect(8, 14, W - 16, 5, wall, 1 if other else 3)
    for x in range(8, W - 8, 24): s.rect(x, 19, 1, 45, wall, 2 if other else 4); s.rect(x + 1, 19, 1, 45, wall, 4 if other else 6)
    s.rect(8, 63, W - 16, 4, wall, 5 if other else 7); s.rect(8, 67, W - 16, 1, wall, 1 if other else 3); s.rect(8, 68, W - 16, 30, wall, 2 if other else 4)
    for x in range(14, W - 24, 36): s.rect(x, 72, 30, 22, wall, 1 if other else 3); s.rect(x + 1, 73, 29, 21, wall, 3 if other else 5); s.rect(x + 2, 74, 27, 19, wall, 2 if other else 4)
    s.rect(8, 98, W - 16, 4, wall, 0 if other else 2); s.rect(8, 98, W - 16, 1, wall, 4 if other else 6)
    for j in range((H - 118) // 18 + 1):
        for i in range((W - 16) // 18 + 1):
            x, y = 8 + i * 18, 102 + j * 18; w, h = min(18, W - 8 - x), min(18, H - 16 - y)
            if w <= 0 or h <= 0: continue
            v = ((2 if (i + j) % 2 else 1) if other else (6 if (i + j) % 2 else 4)) - (1 if (i * 7 + j * 5) % 11 == 0 else 0); s.rect(x, y, w, h, floor, v); s.rect(x, y, w, 1, floor, v + 1); s.rect(x, y, 1, h, floor, v + 1); s.rect(x, y + h - 1, w, 1, floor, max(0, v - 1))
    for _ in range(26): x, y = q.randrange(20, W - 30), q.randrange(110, H - 24); s.line(x, y, x + q.randint(-9, 9), y + q.randint(2, 7), floor, 1 if other else 3)      # worn, cracked
    # window
    s.rect(56, 20, 68, 46, wall, 6 if not other else 4); s.rect(60, 24, 60, 38, "ink", 1); s.rect(64, 28, 52, 30, "blood" if other else "sky", 5 if other else 2)
    if other: s.poly([(76, 43), (90, 33), (104, 43), (90, 52)], "bone", 6); s.rect(86, 38, 9, 10, "blood", 4); s.rect(89, 37, 3, 12, "ink", 0)
    else: A.moon(s, 101, 39, 6); s.rect(66, 50, 50, 8, "sky", 1); [s.rect(64 + k * 7, 53 - (k * 5) % 6, 6, 8, "sky", 0) for k in range(7)]; s.rect(74, 36, 1, 1, "cream", 7); s.rect(84, 32, 1, 1, "cream", 7)
    for i in range(4): s.rect(74 + i * 11, 28, 2, 30, "ink", 2); s.rect(74 + i * 11, 28, 1, 30, "ink", 4)
    s.rect(54, 62, 72, 5, wall, 7 if not other else 5); s.rect(54, 66, 72, 1, wall, 1)
    for d in (-1, 1): X = 56 if d < 0 else 114; [s.rect(X + k * 2, 20, 2, 44 - (k % 2) * 2, "blood" if other else "sheet", (3 if other else 5) + (k % 3 == 0) - (k % 3 == 2)) for k in range(5)]
    s.rect(50, 18, 80, 2, "timber", 4)
    # drawings by children, held up with tape
    for x, m, k in ((150, "red", 0), (186, "water", 1), (222, "moss", 2)):
        s.rect(x + 1, 31, 25, 21, wall, 2 if other else 3); s.rect(x, 30, 24, 20, "bone" if other else "sheet", 5 if other else 6); s.rect(x + 9, 28, 6, 3, "cream", 5)
        [s.rect(x + 12 - n, 40 + j, 2 * n, 1, m, 5) for j, n in zip(range(-5, 6), (2, 4, 5, 5, 6, 6, 6, 5, 5, 4, 2))]; s.rect(x + 11, 33, 2, 3, m, 4); s.rect(x + 3, 47, 18, 1, "moss", 5)
        if other: s.rect(x + 8, 38, 3, 3, "ink", 0); s.rect(x + 13, 38, 3, 3, "ink", 0); s.rect(x + 8, 43, 9, 2, "ink", 0); [s.rect(x + 8 + z * 2, 43, 1, 1, "bone", 6) for z in range(4)]
        elif k == 1: s.rect(x + 9, 38, 1, 2, "ink", 1); s.rect(x + 14, 38, 1, 2, "ink", 1); s.rect(x + 10, 42, 4, 1, "ink", 1)
    # the clock that is always nearly right
    s.rect(290, 26, 32, 64, "timber", 1); s.rect(292, 28, 28, 60, "timber", 3); s.rect(292, 28, 2, 60, "timber", 5); s.rect(288, 24, 36, 4, "timber", 5); s.rect(288, 88, 36, 5, "timber", 2); s.rect(297, 56, 18, 28, "ink", 1)
    [s.rect(306 - n, 44 + j, 2 * n, 1, "bone" if other else "cream", 6) for j, n in zip(range(-9, 10), (3, 5, 6, 7, 8, 8, 9, 9, 9, 9, 9, 9, 9, 8, 8, 7, 6, 5, 3))]; s.rect(305, 38, 2, 7, "ink", 1); s.rect(306, 44, 5, 1, "ink", 1); [s.rect(x, y, 1, 1, "ink", 2) for x, y in ((306, 36), (306, 52), (298, 44), (314, 44))]
    if other: [(s.rect(298 + i * 3, 57, 2, 6, "bone", 6), s.rect(298 + i * 3, 77, 2, 6, "bone", 5)) for i in range(6)]
    else: s.rect(305, 56, 2, 16, "glow", 4); [s.rect(306 - n, 74 + j, 2 * n, 1, "glow", 5 if j < 0 else 4) for j, n in zip(range(-4, 5), (2, 3, 4, 4, 4, 4, 4, 3, 2))]
    # height chart, radiator, a sign about being quiet
    for i in range(11): s.rect(344, 34 + i * 5, 5 if i % 2 else 9, 1, wall, 7 if not other else 5)
    s.rect(342, 32, 1, 56, wall, 7 if not other else 5)
    for i in range(9): s.rect(376 + i * 5, 72, 4, 24, "sheet" if not other else "blood", 4 if not other else 3); s.rect(376 + i * 5, 72, 1, 24, "sheet" if not other else "blood", 6 if not other else 5)
    s.rect(374, 71, 48, 2, "sheet" if not other else "blood", 5 if not other else 4)
    s.rect(368, 32, 38, 16, "teal" if not other else "blood", 3 if not other else 1); s.rect(369, 33, 36, 14, "teal" if not other else "blood", 5 if not other else 2); s.rect(374, 38, 26, 1, "sheet", 6); s.rect(378, 42, 18, 1, "sheet", 6)
    if other:
        for i in range(24):
            x, y = q.randrange(W), 14
            for k in range(16 + q.randrange(18)): s.rect(round(x), y, 2, 4, "blood", 0); x += (q.random() - .5) * 7; y += 3
        for i in range(30): x, y, n = 20 + q.randrange(W - 60), 118 + q.randrange(H - 156), q.randint(3, 11); s.rect(x, y, 2 * n, 2, "blood", 3); s.rect(x + 2, y - 1, 2 * n - 4, 4, "blood", 3); s.rect(x + 3, y, n, 1, "blood", 5)
        for x, y in ((36, 84), (260, 40), (476, 50), (440, 28), (270, 84)): s.poly([(x - 7, y), (x, y - 4), (x + 7, y), (x, y + 4)], "bone", 6); s.rect(x - 2, y - 2, 4, 5, "blood", 4); s.rect(x - 1, y - 2, 2, 5, "ink", 0)
    m, v = ("ink", 1) if other else ("mint", 1)
    s.rect(0, 0, W, 14, m, v); s.rect(0, 0, 8, H, m, v); s.rect(W - 8, 0, 8, H, m, v); s.rect(0, H - 17, W, 17, m, v); s.rect(8, 13, W - 16, 1, m, v + 2); s.rect(8, H - 17, W - 16, 1, m, v + 2); s.rect(8, 14, 3, H - 31, "ink" if other else "mint", 0 if other else 2) if 0 else None
    s.rect(W // 2 - 22, H - 17, 44, 17, "red", 2); s.rect(W // 2 - 20, H - 15, 40, 13, "red", 3); [s.rect(W // 2 - 18 + k * 6, H - 12, 3, 7, "red", 5) for k in range(6)]; return s

def penjara():
    W, H = 640, 450; s = new(W, H); q = random.Random(1564); s.rect(0, 0, W, H, "cell", 0)
    A.r.seed(3); masonry(s, 8, 14, W - 16, 86, "cell", 4, 10, 20, q); s.rect(8, 14, W - 16, 8, "cell", 1)
    for x in (120, 252, 440, 552): s.rect(x, 14, 16, 86, "cell", 5); s.rect(x, 14, 3, 86, "cell", 6); s.rect(x + 13, 14, 3, 86, "cell", 2); [s.rect(x, y, 16, 1, "cell", 2) for y in range(24, 98, 12)]; s.rect(x - 3, 14, 22, 7, "cell", 6); s.rect(x - 3, 92, 22, 8, "cell", 5)      # buttresses
    s.rect(8, 95, W - 16, 5, "cell", 1)
    for x, w in ((30, 34), (200, 40), (320, 30), (500, 34), (596, 26)):                                               # damp and moss running down
        for i in range(w): k = q.randint(6, 40); s.bump(x + i, 24 + q.randint(0, 9), 1, k, -1); (s.rect(x + i, 88 - k // 3, 1, k // 3 + 6, "moss", 2 + i % 2) if i % 2 else None)
    y = 100
    while y < H - 17:                                          # flagstones, worn round, each its own size
        x = 8 - q.randint(0, 14); h = 17
        while x < W - 8:
            n = q.randint(20, 34); a, b = max(8, x), min(W - 8, x + n - 1); v = 3 + q.choice((-1, 0, 0, 0, 1)); hh = min(h - 1, H - 17 - y)
            if b > a + 1: s.rect(a, y, b - a, hh, "cell", v); s.rect(a, y, b - a, 1, "cell", v + 1); s.rect(b - 1, y, 1, hh, "cell", v - 1); s.rect(a, y + hh - 1, b - a, 1, "cell", v - 1); (s.line(a + 3, y + 3, a + q.randint(6, 14), y + 12, "cell", v - 2) if q.random() < .16 else None); (s.rect(a, y + hh, q.randint(4, 12), 1, "moss", 3) if q.random() < .3 else None)
            x += n
        y += h
    for i in range(34): x, y, n = 20 + q.randrange(W - 60), 112 + q.randrange(H - 146), q.randint(4, 14); s.bump(x, y, 2 * n, 2, -1); s.bump(x + 2, y - 1, 2 * n - 4, 4, -1)
    for i in range(8):                                         # chains, and what they are for
        x = 40 + i * 78
        for k in range(8): s.rect(x - k % 2, 15 + k * 4, 2 + k % 2, 3, "steel", 4 if k % 2 else 5)
        s.rect(x - 4, 47, 9, 2, "steel", 4); s.rect(x - 4, 47, 2, 7, "steel", 4); s.rect(x + 3, 47, 2, 7, "steel", 3); s.rect(x - 3, 54, 7, 1, "steel", 3)
    for word, x, y in (("FEAR", 225, 46), ("HUNGER", 535, 58)):                                                    # scratched in by someone with time
        X = x - sum(len(FONT[ch][0]) * 2 + 2 for ch in word) // 2
        for ch in word:
            for j, row in enumerate(FONT[ch]):
                for i, c in enumerate(row):
                    if c not in " .0": s.rect(X + i * 2, y + j * 2 - 5, 2, 2, "blood", 6 if (i + j) % 3 else 5)
            s.rect(X + 2, y + 9 + 2, 1, 3 + (X * 7) % 6, "blood", 4); X += len(FONT[ch][0]) * 2 + 2
    # stairs up, and a moon at the top that nobody down here believes in
    s.rect(368, 16, 66, 84, "cell", 6); masonry(s, 368, 16, 66, 84, "cell", 5, 9, 12, q); s.rect(376, 22, 50, 78, "ink", 0); s.rect(388, 22, 26, 14, "sky", 4); A.moon(s, 404, 29, 4)
    for i in range(7): x, y, w = 380 + i * 2, 90 - i * 9, 42 - i * 4; s.rect(x, y, w, 10, "cell", max(2, 6 - i // 2)); s.rect(x, y, w, 2, "cell", 7 if i > 2 else 7 - (i == 0)); s.rect(x, y + 8, w, 2, "cell", 1)
    for d in (0, 1): X = 376 if d == 0 else 423; s.rect(X, 22, 3, 78, "cell", 2)
    for x, w in ((58, 26), (196, 30), (470, 22), (608, 20)): [s.line(x + q.randrange(w), 96 + q.randrange(12), x + q.randrange(w), 96 + q.randrange(12), "thatch", q.choice((3, 4, 5))) for _ in range(26)]
    for x, y in ((186, 130), (344, 312), (612, 300)): s.rect(x, y, 11, 2, "bone", 5); s.rect(x - 1, y - 1, 2, 4, "bone", 6); s.rect(x + 10, y - 1, 2, 4, "bone", 6)
    s.rect(484, 138, 9, 7, "bone", 5); s.rect(484, 138, 9, 2, "bone", 6); s.rect(486, 141, 2, 2, "ink", 0); s.rect(490, 141, 2, 2, "ink", 0); s.rect(486, 145, 6, 2, "bone", 4)
    s.rect(0, 0, W, 14, "ink", 0); s.rect(0, 0, 8, H, "ink", 0); s.rect(W - 8, 0, 8, H, "ink", 0); s.rect(0, H - 17, W, 17, "ink", 0); s.rect(8, H - 18, W - 16, 2, "cell", 1); return s

# ------------------------------------------------------------------ what stands in them
def disc(s, cx, cy, a, b, m, v): [s.rect(round(cx - a * max(0, 1 - (j / b) ** 2) ** .5), cy + j, max(1, round(2 * a * max(0, 1 - (j / b) ** 2) ** .5)), 1, m, v) for j in range(-b, b + 1)]
def roda(f):
    s = new(88, 88); c = 44; a0 = f * math.pi / 16
    for i in range(8):
        a = a0 + i * math.pi / 4; X, Y = c + math.cos(a) * 36, c + math.sin(a) * 36; s.line(c, c, X, Y, "timber", 2, 4); s.line(c, c - 1, X, Y - 1, "timber", 5)
        px, py = c + math.cos(a) * 38, c + math.sin(a) * 38; s.rect(round(px - 5), round(py - 4), 10, 8, "timber", 3); s.rect(round(px - 5), round(py - 4), 10, 2, "timber", 5); (s.rect(round(px - 3), round(py), 6, 3, "water", 6) if math.sin(a) > .4 else None)
    for i in range(180):
        a = i / 180 * 2 * math.pi
        for R_, v, n in ((34, 4, 4), (22, 3, 3)): x, y = c + math.cos(a) * R_, c + math.sin(a) * R_; s.rect(round(x - n / 2), round(y - n / 2), n, n, "timber", v + (math.sin(a) < -.3) - (math.sin(a) > .5))
    disc(s, c, c, 7, 7, "timber", 2); disc(s, c, c, 5, 5, "timber", 4); disc(s, c, c, 2, 2, "steel", 6); return s
def tungku():
    s = new(56, 60); [s.rect(28 - n, 60 - 14 - j, 2 * n, 1, "red", 3 if j < 14 else 4) for j in range(34) for n in (round(25 * (1 - (j / 35) ** 2.4) ** .5),)]
    for j in range(0, 33, 5):
        n = round(25 * (1 - (j / 35) ** 2.4) ** .5)
        for i in range(-n, n, 9): s.rect(28 + i + (j % 2) * 4, 46 - j, 8, 4, "red", 3 + (i * 3 + j) % 3 - (i > n * .4)); s.rect(28 + i + (j % 2) * 4, 46 - j, 7, 1, "red", 5 - (i > n * .4))
    disc(s, 28, 34, 13, 11, "stone", 5); s.rect(15, 34, 26, 13, "stone", 4); disc(s, 28, 35, 10, 8, "ink", 0); s.rect(18, 35, 20, 12, "ink", 0); s.rect(20, 42, 16, 5, "glow", 2); s.rect(22, 40, 11, 6, "glow", 4); s.rect(25, 38, 5, 7, "glow", 6)
    s.rect(1, 47, 54, 5, "stone", 5); s.rect(1, 47, 54, 1, "stone", 7); s.rect(3, 52, 50, 8, "stone", 3); [s.rect(3 + k * 12, 52, 1, 8, "stone", 1) for k in range(1, 5)]; s.rect(36, 0, 11, 17, "red", 3); s.rect(36, 0, 3, 17, "red", 4); s.rect(34, 0, 15, 3, "stone", 5); return s
def giling():
    s = new(60, 40); disc(s, 30, 29, 28, 9, "stone", 2); s.rect(2, 22, 56, 7, "stone", 3); disc(s, 30, 21, 28, 9, "stone", 5); disc(s, 30, 21, 26, 8, "stone", 4); [s.line(30, 21, 30 + math.cos(k) * 24, 21 + math.sin(k) * 7, "stone", 2) for k in np.arange(0, 6.28, .52)]
    s.rect(9, 12, 42, 8, "stone", 4); disc(s, 30, 19, 21, 6, "stone", 3); s.rect(9, 12, 42, 7, "stone", 4); s.rect(9, 12, 6, 8, "stone", 5); s.rect(42, 12, 9, 9, "stone", 2); disc(s, 30, 12, 21, 6, "stone", 6); disc(s, 30, 12, 5, 2, "ink", 1); s.rect(44, 0, 3, 13, "timber", 5); s.rect(43, 0, 5, 2, "timber", 7)
    for _ in range(30): s.rect(r.randint(5, 52), r.randint(24, 34), r.randint(1, 3), 1, "sheet", 6)
    return s
def meja(full):
    s = new(92, 44); s.rect(4, 14, 84, 14, "timber", 5); s.rect(4, 14, 84, 1, "timber", 7); [s.rect(4, 14 + k, 84, 1, "timber", 4) for k in (5, 10)]; s.rect(4, 28, 84, 5, "timber", 3); s.rect(4, 32, 84, 1, "timber", 1)
    for x in (9, 77): s.rect(x, 33, 6, 11, "timber", 3); s.rect(x, 33, 2, 11, "timber", 5)
    s.rect(15, 38, 62, 3, "timber", 2); s.rect(28, 14, 36, 19, "sheet", 5); s.rect(28, 14, 36, 14, "sheet", 6); [s.rect(28 + k * 4, 31, 2, 2, "red", 5) for k in range(9)]; s.rect(44, 6, 4, 11, "cream", 6); s.rect(44, 6, 1, 11, "cream", 7); s.rect(45, 2, 2, 4, "glow", 7); s.rect(42, 17, 8, 2, "glow", 3)
    if full:
        for x in (18, 73): disc(s, x, 21, 9, 3, "sheet", 6); disc(s, x, 20, 6, 2, "sheet", 7)
        s.rect(13, 17, 11, 3, "red", 4); s.rect(68, 15, 11, 5, "thatch", 5); s.rect(69, 15, 8, 1, "thatch", 7)
        for x in (32, 55): s.rect(x, 13, 6, 8, "earth", 4); s.rect(x, 13, 6, 2, "earth", 6)
    return s
def gerobak(n):
    s = new(82, 50)
    for i in range(n): X = 17 + i * 18; disc(s, X, 18, 10, 9, "plaster", 5); disc(s, X - 2, 15, 6, 5, "plaster", 6); s.rect(X - 4, 5, 8, 5, "plaster", 4); s.rect(X - 5, 9, 10, 2, "timber", 4)
    s.rect(4, 24, 64, 14, "timber", 4); [s.rect(4, 24 + k, 64, 1, "timber", 2) for k in (4, 9, 13)]; s.rect(4, 24, 64, 1, "timber", 6); [s.rect(x, 20, 4, 18, "timber", 3) for x in (4, 34, 64)]; s.line(66, 27, 81, 34, "timber", 4, 3)
    for x in (18, 54):
        disc(s, x, 40, 10, 9, "timber", 2); disc(s, x, 40, 8, 7, "earth", 1); [s.line(x, 40, x + math.cos(k) * 8, 40 + math.sin(k) * 7, "timber", 5) for k in np.arange(.4, 6.7, 1.05)]; disc(s, x, 40, 2, 2, "steel", 5)
    return s
def lentera(on):
    s = new(24, 74); s.rect(11, 8, 4, 66, "timber", 4); s.rect(11, 8, 1, 66, "timber", 6); s.rect(14, 8, 1, 66, "timber", 2); s.rect(2, 7, 20, 4, "timber", 4); s.rect(2, 7, 20, 1, "timber", 6); s.line(13, 20, 19, 11, "timber", 3); s.rect(9, 71, 8, 3, "stone", 3)
    if on is not None: s.rect(4, 11, 1, 3, "steel", 5); s.rect(0, 14, 10, 14, "ink", 2); s.rect(0, 13, 10, 2, "ink", 5); s.rect(2, 16, 6, 10, "glow", 6 if on else 0); (s.rect(3, 18, 4, 6, "glow", 7) if on else None); s.rect(4, 14, 1, 14, "ink", 3)
    return s
def ranjang(other):
    s = new(82, 56); m, c = ("blood", "blood") if other else ("sheet", "teal")
    for x, h in ((3, 46), (73, 36)): s.rect(x, 56 - h, 5, h, "steel", 3 if other else 5); s.rect(x, 56 - h, 1, h, "steel", 5 if other else 7); s.rect(x - 1, 56 - h - 2, 7, 4, "steel", 4 if other else 6)
    [s.rect(x, 14 + k * 5, 1, 1, "steel", 4) for x in (5,) for k in range(3)]; s.rect(6, 38, 70, 5, "steel", 2 if other else 4); s.rect(6, 22, 70, 17, m, 4 if other else 5); s.rect(6, 22, 70, 2, m, 6 if other else 7); s.rect(6, 36, 70, 4, m, 2 if other else 3)
    s.rect(9, 18, 19, 12, "bone" if other else "sheet", 5 if other else 6); s.rect(9, 18, 19, 3, "bone" if other else "sheet", 6 if other else 7); s.rect(9, 28, 19, 2, "bone" if other else "sheet", 3 if other else 4); s.rect(14, 23, 7, 1, "bone" if other else "sheet", 4)
    s.rect(33, 21, 43, 18, c, 3 if other else 4); s.rect(33, 21, 43, 3, c, 5 if other else 6); s.rect(33, 21, 4, 18, m, 5 if other else 6)
    for k in range(4): s.line(42 + k * 9, 25, 39 + k * 9, 38, c, 2 if other else 3); s.line(43 + k * 9, 25, 40 + k * 9, 38, c, 4 if other else 5)
    s.rect(33, 39, 43, 4, c, 2 if other else 3); s.rect(78, 26, 1, 8, "steel", 5) if 0 else None
    if other: [(s.rect(x, 28, 4, 4, "glow", 5), s.rect(x + 1, 28, 1, 4, "ink", 0)) for x in (50, 60)]
    return s
def lemari(other, open_):
    s = new(66, 94); d = -1 if other else 0; s.rect(3, 4, 60, 84, "timber", 2 + d); s.rect(1, 1, 64, 5, "timber", 5 + d); s.rect(1, 5, 64, 1, "timber", 1); s.rect(6, 9, 54, 72, "timber", 1); s.rect(1, 82, 64, 7, "timber", 3 + d); s.rect(1, 82, 64, 1, "timber", 5 + d); [s.rect(x, 89, 6, 5, "timber", 2) for x in (4, 56)]
    if not open_:
        for x in (7, 34):
            s.rect(x, 10, 25, 70, "timber", 4 + d); s.rect(x, 10, 1, 70, "timber", 6 + d)
            for y, h in ((14, 28), (47, 28)): s.rect(x + 4, y, 17, h, "timber", 2 + d); s.rect(x + 5, y + 1, 16, h - 1, "timber", 5 + d); s.rect(x + 6, y + 2, 14, h - 3, "timber", 3 + d)
        s.rect(28, 42, 3, 6, "glow", 4); s.rect(35, 42, 3, 6, "glow", 4)
        if other: [(s.poly([(x - 7, 28), (x, 23), (x + 7, 28), (x, 33)], "bone", 6), s.rect(x - 2, 25, 4, 6, "blood", 4), s.rect(x - 1, 25, 2, 6, "ink", 0)) for x in (19, 46)]
    else:
        s.rect(7, 10, 52, 70, "ink", 0); s.rect(7, 16, 52, 2, "timber", 4)
        for x, m, h in ((11, "sheet", 26), (18, "sheet", 22), (46, "teal", 24), (53, "sheet", 27)): s.rect(x, 18, 6, h, m, 3); s.rect(x, 18, 2, h, m, 4)
        disc(s, 33, 70, 12, 9, "ink", 2); disc(s, 33, 55, 9, 8, "ink", 2); s.poly([(25, 52), (25, 42), (31, 49)], "ink", 2); s.poly([(41, 52), (41, 42), (35, 49)], "ink", 2); s.rect(27, 53, 5, 4, "glow", 6); s.rect(35, 53, 5, 4, "glow", 6); s.rect(29, 53, 1, 4, "ink", 0); s.rect(37, 53, 1, 4, "ink", 0); s.rect(27, 63, 13, 2, "teal", 5); s.rect(32, 64, 3, 3, "glow", 5)
    return s
def tembok(w, h=54):
    s = new(w, h); q = random.Random(w * 7 + h); s.rect(0, 0, w, 11, "cell", 5); x = 0
    while x < w: n = q.randint(13, 21); s.rect(x, 0, min(n, w - x) - 1, 10, "cell", 5 + q.randrange(2)); s.rect(x, 0, min(n, w - x) - 1, 1, "cell", 7); x += n
    s.rect(0, 10, w, 1, "cell", 2); masonry(s, 0, 11, w, h - 11, "cell", 4, 9, 16, q); s.rect(0, 11, w, 2, "cell", 2); s.rect(0, h - 4, w, 4, "cell", 1)
    for i in range(w // 9): x = q.randrange(w); s.rect(x, h - 8 - q.randint(0, 6), 2, 9, "moss", 3 + i % 2)
    return s
def jeruji(open_):
    s = new(52, 62); s.rect(0, 0, 52, 6, "steel", 3); s.rect(0, 0, 52, 1, "steel", 6); s.rect(0, 58, 52, 4, "steel", 2)
    for i in range(2 if open_ else 7): x = 2 + i * (4 if open_ else 8); s.rect(x, 4, 4, 56, "steel", 3); s.rect(x, 4, 1, 56, "steel", 6); s.rect(x + 3, 4, 1, 56, "steel", 1); [s.rect(x, y, 4, 1, "red", 4) for y in (17 + i % 3, 44 - i % 4)]
    if not open_: s.rect(0, 27, 52, 4, "steel", 4); s.rect(0, 27, 52, 1, "steel", 6); s.rect(36, 27, 12, 12, "earth", 5); s.rect(36, 27, 12, 1, "earth", 7); s.rect(36, 38, 12, 1, "earth", 3); s.rect(41, 31, 3, 5, "ink", 0)
    return s
def peti(open_):
    s = new(34, 32); s.rect(2, 9, 30, 9, "timber", 5); s.rect(2, 9, 30, 1, "timber", 7); [s.rect(2, y, 30, 1, "timber", 3) for y in (12, 15)]; s.rect(2, 18, 30, 14, "timber", 4); s.rect(2, 18, 30, 1, "timber", 2); s.rect(2, 25, 30, 1, "timber", 2); s.rect(2, 18, 3, 14, "timber", 5); s.rect(29, 18, 3, 14, "timber", 3); s.line(6, 31, 27, 20, "timber", 5, 2)
    for x in (3, 30): s.rect(x, 20, 1, 1, "steel", 6); s.rect(x, 29, 1, 1, "steel", 6)
    if open_: s.rect(4, 10, 26, 7, "ink", 0); s.rect(0, 2, 24, 6, "timber", 4); s.rect(0, 2, 24, 1, "timber", 6)
    return s
def sipir(f):
    """Built like a door: hood, apron, lantern. No detail you would want."""
    s = new(60, 92); c = 30; b = f
    for d, k in ((-1, f), (1, 1 - f)): X = c + d * 9; s.rect(X - 6, 66, 12, 22 - 2 * k, "earth", 1); s.rect(X - 6, 66, 3, 22 - 2 * k, "earth", 2); s.rect(X - 7 + (d > 0) * 1, 87 - 2 * k, 14, 5, "ink", 1); s.rect(X - 7, 87 - 2 * k, 14, 1, "ink", 4)
    shape = [13, 15, 17, 18, 19, 19] + [20] * 6 + [19] * 8 + [18] * 14 + [17] * 8
    for j, n in enumerate(shape): y = 27 + b + j; s.rect(c - n, y, 2 * n, 1, "earth", 3); s.rect(c - n, y, 4, 1, "earth", 4); s.rect(c + n - 8, y, 8, 1, "earth", 2)
    s.rect(c - 11, 38 + b, 22, 38, "bone", 3); s.rect(c - 11, 38 + b, 3, 38, "bone", 4); s.rect(c + 7, 38 + b, 4, 38, "bone", 2); s.rect(c - 11, 38 + b, 22, 2, "bone", 5); s.rect(c - 14, 54 + b, 28, 3, "timber", 2); s.rect(c - 2, 54 + b, 4, 3, "steel", 6)
    for x, y, w in ((c - 6, 60, 5), (c + 1, 48, 6), (c - 3, 68, 7)): s.rect(x, y + b, w, 3, "bone", 1)
    for d, k in ((-1, 1 - f), (1, f)): X = c + d * 22; s.rect(X - 5, 30 + k, 10, 24, "earth", 3 if d < 0 else 2); s.rect(X - 5, 30 + k, 3, 24, "earth", 5 if d < 0 else 3); s.rect(X - 4, 53 + k, 9, 4, "timber", 2); s.rect(X - 4, 56 + k, 8, 8, "bone", 4 if d < 0 else 3)
    for j, n in enumerate((4, 7, 9, 11, 12, 13, 13, 14, 14, 14, 14, 14, 14, 14, 13, 13, 13, 14, 16, 17, 17, 16, 13)): y = 6 + b + j; s.rect(c - n, y, 2 * n, 1, "timber", 3); s.rect(c - n, y, 3, 1, "timber", 5); s.rect(c + n - 6, y, 6, 1, "timber", 1)
    s.line(c, 7 + b, c, 26 + b, "timber", 2); s.rect(c - 9, 14 + b, 18, 6, "ink", 0); s.rect(c - 6, 16 + b, 3, 2, "glow", 4); s.rect(c + 3, 16 + b, 3, 2, "glow", 4); [s.rect(c - 8 + i * 3, 23 + b, 1, 2, "timber", 6) for i in range(6)]
    s.rect(c + 20, 63 + f, 5, 2, "steel", 5); s.rect(c + 18, 65 + f, 9, 12, "ink", 2); s.rect(c + 20, 67 + f, 5, 8, "glow", 6); s.rect(c + 21, 68 + f, 3, 6, "glow", 7); s.rect(c + 17, 76 + f, 11, 2, "ink", 4); return s
PER = {**{f"roda{f}": (lambda f=f: roda(f)) for f in range(4)}, "tungku": tungku, "giling": giling, "meja0": lambda: meja(False), "meja1": lambda: meja(True), **{f"gerobak{n}": (lambda n=n: gerobak(n)) for n in range(4)}, "lentera0": lambda: lentera(None), "lentera1": lambda: lentera(True),
 "ranjang0": lambda: ranjang(False), "ranjang1": lambda: ranjang(True), **{f"lemari{int(o)}{int(p)}": (lambda o=o, p=p: lemari(o, p)) for o in (False, True) for p in (False, True)},
 **{f"tembok{w}x{h}": (lambda w=w, h=h: tembok(w, h)) for w, h in ((60, 54), (40, 54), (12, 100), (120, 54), (110, 54), (12, 90), (130, 54), (90, 54), (70, 54))}, "jeruji0": lambda: jeruji(False), "jeruji1": lambda: jeruji(True), "peti0": lambda: peti(False), "peti1": lambda: peti(True), "sipir0": lambda: sipir(0), "sipir1": lambda: sipir(1)}
if __name__ == "__main__":
    pics = {"kincir": out(kincir()), "bangsal": out(bangsal(False)), "bangsal2": out(bangsal(True)), "penjara": out(penjara())}
    for n, im in pics.items(): im.save(OUT / f"{n}.webp", lossless=True, quality=100, method=6)
    ims = {n: out(f()) for n, f in PER.items()}; at = {}; x = y = row = 0
    for n, i in ims.items():
        if x + i.width > 1000: x, y, row = 0, y + row + 1, 0
        at[n] = [x, y, i.width, i.height]; x += i.width + 1; row = max(row, i.height)
    sheet = Image.new("RGBA", (1000, y + row)); [sheet.paste(i, tuple(at[n][:2])) for n, i in ims.items()]; sheet.save(OUT / "perabot.webp", lossless=True, quality=100, method=6)
    (HERE.parents[1] / "src/game/town/perabot.data.js").write_text("// Written by art/kota/dunia.py: the things of the console worlds (x, y, w, h).\nexport const WORLD_AT = " + json.dumps(at) + ";\n")
    if "lihat" in sys.argv:
        c = Image.new("RGB", (1290, 1200), (52, 56, 60)); c.paste(pics["kincir"], (0, 0)); c.paste(pics["bangsal"], (650, 0)); c.paste(pics["bangsal2"], (650, 340)); c.paste(pics["penjara"], (0, 430)); c.paste(sheet, (0, 890), sheet); c.save(HERE / "iterations/dunia.png")
