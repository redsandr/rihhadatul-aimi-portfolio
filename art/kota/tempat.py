"""One corner of the town: the old ruko with his room upstairs, the alley down
to the sea, the coffee stall and Bang Zul's cart. World x = local x + 440, and
every door, lamp and cart stands where the map already has it."""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / ".claude/skills/pixel-art/engine"))
from px import Scene, rgb
W, H = 540, 440
# Eight steps each: the first four are the night (grey blue), the rest is what a lamp makes of it.
R = {
 "sky":   ["#10141f", "#151b28", "#1b2331", "#232d3c", "#2d3948", "#3a4754", "#4a5661", "#5d676e"],
 "cream": ["#171b27", "#232937", "#333b48", "#474f59", "#6b685f", "#96846a", "#c3a478", "#e8c98f"],
 "mint":  ["#131b25", "#1b2935", "#273a45", "#375055", "#56695f", "#7f8465", "#ab9f70", "#d6c285"],
 "tile":  ["#15151f", "#20202c", "#2e2b37", "#413741", "#5f4644", "#875a48", "#b07650", "#d3995f"],
 "wood":  ["#13131c", "#1d1c26", "#2b2731", "#3d343a", "#5a4540", "#805b45", "#a97a50", "#cf9f62"],
 "green": ["#101a20", "#17262c", "#21363a", "#2f4a49", "#4a604e", "#6f7a53", "#99965c", "#c4b76f"],
 "steel": ["#141923", "#1f2632", "#2d3643", "#414b57", "#5d6267", "#847d72", "#ada082", "#d6c79c"],
 "tin":   ["#151822", "#202632", "#303743", "#454b55", "#64605d", "#8a7562", "#b2936c", "#dab87e"],
 "rust":  ["#17151d", "#241f28", "#362b32", "#4d3a3a", "#6f4d42", "#945f43", "#b97b4b", "#d99e5c"],
 "road":  ["#0e121b", "#141924", "#1b212d", "#252c38", "#353a42", "#50504d", "#736a58", "#9c8a66"],
 "pave":  ["#131823", "#1b212d", "#262d39", "#343b46", "#4c4e52", "#6c665c", "#928267", "#bba277"],
 "stone": ["#171c27", "#232a36", "#343c48", "#4b535d", "#6b6c69", "#918775", "#b9a683", "#e0c998"],
 "leaf":  ["#0d151a", "#132026", "#1b2e30", "#294140", "#435a45", "#69764a", "#909351", "#b7b064"],
 "ink":   ["#0b0d15", "#0e111a", "#12151f", "#171b26", "#211f27", "#2d2829", "#3b322d", "#4a3d32"],
 "red":   ["#1a121b", "#2b1a24", "#43242d", "#603136", "#87413a", "#b0533c", "#d06f45", "#e99a5a"],
 "blue":  ["#101826", "#172537", "#20354c", "#2f4b64", "#476270", "#6b7e78", "#959a80", "#c2ba8b"],
 "glow":  ["#5a3526", "#8a4d2b", "#bb6e33", "#df9440", "#f2b957", "#fbd87c", "#fdeaa8", "#fff6d2"],
 "neon":  ["#3a1a26", "#6b2a34", "#a33e42", "#d85d50", "#f08a6c", "#f9b795", "#fddcc2", "#fff3e4"],
 "sea":   ["#0e1520", "#131d2a", "#1a2735", "#233442", "#304450", "#46585f", "#657070", "#8b8f83"],
}
FONT = {k: v.split() for k, v in {
 "A": "01110 10001 10001 11111 10001 10001 10001", "B": "11110 10001 11110 10001 10001 10001 11110", "D": "11110 10001 10001 10001 10001 10001 11110",
 "E": "11111 10000 11110 10000 10000 10000 11111", "F": "11111 10000 11110 10000 10000 10000 10000", "G": "01111 10000 10000 10011 10001 10001 01111",
 "H": "10001 10001 11111 10001 10001 10001 10001", "I": "111 010 010 010 010 010 111", "J": "00111 00010 00010 00010 00010 10010 01100",
 "K": "10001 10010 11100 10100 10010 10001 10001", "L": "10000 10000 10000 10000 10000 10000 11111", "M": "10001 11011 10101 10101 10001 10001 10001",
 "N": "10001 11001 10101 10011 10001 10001 10001", "O": "01110 10001 10001 10001 10001 10001 01110", "P": "11110 10001 10001 11110 10000 10000 10000",
 "R": "11110 10001 10001 11110 10100 10010 10001", "S": "01111 10000 01110 00001 00001 00001 11110", "T": "11111 00100 00100 00100 00100 00100 00100",
 "U": "10001 10001 10001 10001 10001 10001 01110", "W": "10001 10001 10001 10101 10101 11011 10001", "Y": "10001 10001 01010 00100 00100 00100 00100",
 "Z": "11111 00001 00010 00100 01000 10000 11111", " ": "00 00 00 00 00 00 00", ".": "0 0 0 0 0 0 1"}.items()}
rnd = random.Random(4)
def width(t, z=1): return sum((len(FONT[c][0]) + 1) * z for c in t) - z
def text(s, x, y, t, m, v, z=1, own=False):
    for c in t:
        for j, row in enumerate(FONT[c]):
            for i, b in enumerate(row):
                if b == "1": s.rect(x + i * z, y + j * z, z, z, m, v, own)
        x += (len(FONT[c][0]) + 1) * z
def speck(s, x, y, w, h, n, by, long=3):
    """A few planned marks on a surface, never noise all over."""
    for _ in range(n): s.bump(x + rnd.randrange(max(1, w)), y + rnd.randrange(max(1, h)), rnd.randint(1, long), 1, by)
def plaster(s, x, y, w, h, m, v):
    s.rect(x, y, w, h, m, v); speck(s, x, y, w, h, w * h // 160, -1, 5); speck(s, x, y, w, h, w * h // 320, 1, 3)
    for _ in range(max(1, w // 34)):                       # rain has run down it for years
        a = x + rnd.randrange(w); n = rnd.randint(8, max(9, h // 2)); s.bump(a, y, 1, n, -1); s.bump(a + 1, y, 1, n // 2, -1)
def peel(s, x, y, m="tile", v=3):
    for j, (a, n) in enumerate(((2, 6), (0, 11), (1, 12), (3, 8), (5, 4))): s.rect(x + a, y + j, n, 1, m, v if j % 2 else v - 1)
    s.rect(x + 1, y + 5, 9, 1, "cream", 3)
def roof(s, x0, x1, top, eave, lean=9, v=2):
    """Clay tiles, seen a little from above."""
    n = eave - top
    for j in range(n):
        k = j / n; a, b = round(x0 + lean * (1 - k)), round(x1 - lean * (1 - k)); s.rect(a, top + j, b - a, 1, "tile", v)
        row, sub = divmod(j, 5)
        for x in range(a, b):
            q = (x + row * 3) % 6
            if sub == 4: s.val[top + j, max(0, min(W - 1, x))] = v - 1 if q else v - 2
            elif q == 0: s.val[top + j, max(0, min(W - 1, x))] = v - 1
            elif q == 2 and sub < 2: s.val[top + j, max(0, min(W - 1, x))] = v + 1
    s.rect(round(x0 + lean), top - 2, round(x1 - x0 - 2 * lean), 3, "tile", v + 1); s.rect(round(x0 + lean), top, round(x1 - x0 - 2 * lean), 1, "tile", v - 1)
    for _ in range((x1 - x0) // 40): a = rnd.randrange(x0 + 12, x1 - 12); b = top + rnd.randrange(3, n - 5); s.rect(a, b, 5, 3, "leaf", 2)
    s.rect(x0 - 1, eave, x1 - x0 + 2, 2, "wood", 3); s.rect(x0 - 1, eave + 2, x1 - x0 + 2, 3, "ink", 1)
def canopy(s, x0, x1, top, n, m="tin", v=3, legs=True):
    for j in range(n):
        s.rect(x0, top + j, x1 - x0, 1, m, v - (j > n - 4))
        for x in range(x0, x1, 4): s.rect(x, top + j, 1, 1, m, v - 1); s.rect(x + 2, top + j, 1, 1, m, v + (j < n - 5))
    for _ in range((x1 - x0) // 26): a = rnd.randrange(x0, x1 - 6); s.rect(a, top + rnd.randrange(n - 6), 3, rnd.randint(3, 6), "rust", v)
    s.rect(x0, top + n, x1 - x0, 2, m, v + 1); s.rect(x0, top + n + 2, x1 - x0, 1, "ink", 1); s.bump(x0, top + n + 3, x1 - x0, 7, -1)
    if legs:
        for x in range(x0 + 6, x1, 62): s.line(x, top + n + 3, x, top + n + 9, "steel", 2)
def louvre(s, x, y, w, h, m, v):
    s.rect(x, y, w, h, "ink", 1); s.rect(x + 1, y + 1, w - 2, h - 2, m, v); s.rect(x + 1, y + 1, 1, h - 2, m, v + 1)
    for j in range(y + 4, y + h - 3, 3): s.rect(x + 3, j, w - 6, 1, m, v - 1); s.rect(x + 3, j + 1, w - 6, 1, m, v + 1)
    s.rect(x + 2, y + h // 2, w - 4, 2, m, v)
def pot(s, x, y, kind=0, m="tile"):
    s.rect(x - 5, y - 9, 11, 2, m, 4); s.poly([(x - 4, y - 7), (x + 4, y - 7), (x + 3, y), (x - 3, y)], m, 3); s.rect(x - 4, y - 7, 2, 6, m, 2); s.rect(x - 5, y, 11, 1, "ink", 0)
    if kind == 0:                                           # lidah mertua: tall blades
        for dx, h, l in ((-3, 13, -2), (-1, 19, -1), (1, 16, 1), (3, 12, 3), (0, 22, 0)): s.line(x + dx, y - 9, x + dx + l, y - 9 - h, "leaf", 3, 2); s.line(x + dx + 1, y - 9, x + dx + l + 1, y - 9 - h, "leaf", 4)
    else:
        for i in range(11): a = -2.9 + i * .27; r = 9 + (i * 5) % 6; s.line(x, y - 9, x + math.cos(a) * r, y - 10 + math.sin(a) * r, "leaf", 2 + i % 3, 2)
def person_shadow(s, x, y, w=9): s.bump(x - w, y - 1, 2 * w, 3, -1)
def ground(s):
    # the pavement: calm paving blocks, one tone, the joints barely there
    s.rect(0, 214, W, 54, "pave", 2)
    for y in range(214, 268, 6):                             # small worn setts, two tones a breath apart
        o = 0 if (y - 214) // 6 % 2 else 6
        for x in range(-o, W, 12):
            s.rect(x + 11, y, 1, 6, "pave", 1); s.rect(x, y + 5, 12, 1, "pave", 1)
            if rnd.random() < .05: s.rect(x, y, 11, 5, "pave", 1)
    speck(s, 0, 215, W, 52, 60, 1, 4)
    # kerb in worn black and white
    for x in range(-12, W, 30): s.rect(x, 268, 15, 11, "stone", 3); s.rect(x + 15, 268, 15, 11, "ink", 3)
    s.rect(0, 268, W, 2, "stone", 3); s.rect(0, 278, W, 2, "ink", 0); speck(s, 0, 270, W, 8, 60, -1, 5)
    s.rect(60, 272, 26, 6, "ink", 0); [s.rect(62 + i * 5, 272, 2, 6, "steel", 3) for i in range(5)]
    s.rect(0, 280, W, 80, "road", 2); speck(s, 0, 282, W, 76, 260, 1, 4); speck(s, 0, 282, W, 76, 240, -1, 5)
    for x, y, w, h in ((40, 296, 62, 18), (300, 332, 74, 16), (430, 288, 54, 22)):
        s.rect(x, y, w, h, "road", 1); s.rect(x, y, w, 1, "road", 3); s.rect(x, y, 1, h, "road", 3); speck(s, x, y, w, h, 14, 1, 3)
    for x in range(-14, W, 52):
        if not 196 < x + 14 < 280: s.rect(x, 319, 27, 3, "cream", 3); speck(s, x, 319, 27, 3, 6, -1, 4)
    for y in range(286, 356, 12): s.rect(206, y, 62, 6, "stone", 3); speck(s, 206, y, 62, 6, 14, -1, 6)
    s.rect(0, 359, W, 2, "ink", 0)
    for x in range(-8, W, 30): s.rect(x, 361, 15, 7, "stone", 3); s.rect(x + 15, 361, 15, 7, "ink", 3)
    s.rect(0, 361, W, 1, "stone", 4)
    s.rect(0, 368, W, 51, "stone", 1)
    for y in range(368, 419, 13):
        s.rect(0, y, W, 1, "stone", 0)
        for x in range(0, W, 26): s.rect(x, y, 1, 13, "stone", 0); s.rect(x + 1, y + 1, 24, 1, "stone", 2)
    speck(s, 0, 369, W, 49, 70, 1, 4)
    s.rect(0, 418, W, 9, "stone", 3); s.rect(0, 418, W, 2, "stone", 4); s.rect(0, 427, W, 13, "stone", 1); speck(s, 0, 420, W, 18, 60, -1, 5)
    for x in range(14, W, 54): s.rect(x, 418, 1, 22, "stone", 1)
def ruko(s):
    a, b = -6, 234
    roof(s, a - 5, b + 5, 13, 40)
    # the water tank on its frame, and an aerial that still finds two channels
    for x in (190, 208): s.rect(x, 0, 2, 13, "steel", 2)
    s.rect(184, 0, 32, 5, "rust", 3); s.rect(184, 0, 4, 5, "rust", 4); s.line(40, 0, 40, 12, "steel", 3); [s.rect(34 + i, 2 + i * 2, 13 - i * 2, 1, "steel", 3) for i in range(3)]
    plaster(s, a, 45, b - a, 78, "cream", 3); s.bump(a, 45, b - a, 4, -2); s.bump(a, 49, b - a, 2, -1); s.rect(b - 4, 45, 4, 78, "cream", 2)
    peel(s, 40, 104); peel(s, 212, 60); peel(s, 150, 48)
    for x in (2, 62, 146, 224): s.rect(x, 45, 4, 78, "cream", 4); s.rect(x + 4, 45, 1, 78, "cream", 2)
    # upstairs: a neighbour asleep, his window, a shutter nobody opens
    for x in (12, 158): s.rect(x - 2, 58, 48 if x < 100 else 52, 2, "cream", 4); louvre(s, x, 60, 21, 44, "green", 2); louvre(s, x + 22, 60, 21, 44, "green", 2); s.rect(x - 2, 104, 47, 3, "cream", 4); s.rect(x - 2, 107, 47, 1, "cream", 2)
    louvre(s, 70, 60, 15, 44, "green", 3); louvre(s, 124, 60, 15, 44, "green", 3)
    s.rect(85, 58, 39, 47, "ink", 1); s.rect(87, 60, 35, 42, "glow", 3, True)
    for j, v in ((60, 5), (70, 4), (84, 3), (95, 2)): s.rect(87, j, 35, 102 - j, "glow", v, True)
    s.rect(104, 60, 2, 42, "ink", 2, True); s.rect(87, 74, 35, 2, "ink", 2, True)
    for i, x in enumerate((87, 115)): s.poly([(x, 60), (x + 6, 60), (x + (3 if not i else 6), 101), (x + (0 if not i else 3), 101)], "glow", 1, True)
    # what stands on his sill inside: the monitor, a lamp, one mug
    s.rect(92, 90, 12, 9, "ink", 1, True); s.rect(93, 91, 10, 6, "blue", 5, True); s.rect(97, 99, 3, 3, "ink", 1, True); s.rect(110, 96, 5, 6, "ink", 2, True); s.rect(115, 98, 2, 3, "ink", 2, True)
    s.rect(68, 104, 73, 3, "cream", 5); s.rect(68, 107, 73, 1, "cream", 2)
    # iron rail with plants, the air conditioner and its stain
    s.rect(66, 110, 78, 1, "steel", 4); [s.rect(x, 110, 1, 12, "steel", 3) for x in range(66, 145, 5)]; s.rect(64, 121, 82, 3, "cream", 4)
    for x in (72, 80, 134): s.rect(x, 114, 7, 7, "tile", 4); [s.line(x + 3, 114, x + 3 + d, 107 - abs(d) % 3, "leaf", 4, 2) for d in (-4, -1, 2, 5)]
    s.rect(205, 88, 17, 12, "steel", 4); s.rect(206, 89, 11, 10, "steel", 2); [s.rect(207, y, 9, 1, "steel", 3) for y in (91, 94, 97)]; s.rect(212, 101, 1, 20, "steel", 1); s.bump(207, 101, 5, 20, -1)
    canopy(s, a - 4, b + 2, 122, 14)
    # ground floor
    plaster(s, a, 139, b - a, 75, "mint", 3); s.rect(a, 200, b - a, 14, "mint", 2); s.rect(a, 199, b - a, 1, "mint", 4); s.bump(a, 139, b - a, 5, -1)
    for x in (82, 126, 224): s.rect(x, 139, 5, 75, "mint", 4); s.rect(x + 5, 139, 1, 75, "mint", 1)
    # the copy shop, rolled down for the night
    s.rect(4, 146, 74, 68, "ink", 1); s.rect(6, 148, 70, 64, "steel", 3)
    for y in range(148, 212, 4): s.rect(6, y, 70, 1, "steel", 4); s.rect(6, y + 3, 70, 1, "steel", 1)
    speck(s, 6, 160, 70, 50, 22, -1, 5); s.rect(37, 205, 8, 3, "ink", 1); s.rect(6, 210, 70, 3, "steel", 4); text(s, 17, 168, "FOTOKOPI", "red", 3)
    s.rect(20, 181, 42, 13, "cream", 4); text(s, 24, 184, "TUTUP", "ink", 2); s.rect(20, 194, 42, 1, "ink", 1)
    # his door: up the stairs
    s.rect(88, 138, 34, 76, "wood", 2); s.rect(89, 139, 32, 75, "wood", 3); s.rect(91, 141, 28, 9, "glow", 3, True); [s.rect(x, 141, 1, 9, "wood", 2, True) for x in (98, 105, 112)]
    s.rect(91, 152, 28, 62, "ink", 1); s.rect(92, 153, 26, 61, "green", 3); s.rect(92, 153, 26, 1, "green", 5); s.rect(92, 153, 1, 61, "green", 4)
    for y, h in ((157, 22), (183, 26)):
        for x in (95, 107): s.rect(x, y, 9, h, "green", 2); s.rect(x, y + h - 1, 9, 1, "green", 4); s.rect(x + 8, y, 1, h, "green", 4)
    s.rect(114, 182, 2, 4, "glow", 3, True); s.rect(86, 211, 38, 3, "stone", 4); s.rect(86, 214, 38, 2, "stone", 2); s.rect(92, 209, 26, 2, "red", 3)
    s.rect(128, 156, 22, 26, "wood", 3); s.rect(129, 157, 20, 24, "cream", 5); text(s, 131, 160, "KOS", "ink", 2); [s.rect(139 - i, 170 + i, 1 + 2 * i, 1, "red", 4) for i in range(4)]; s.rect(138, 174, 3, 4, "red", 4)
    s.rect(104, 131, 2, 6, "steel", 3); s.rect(101, 137, 8, 2, "steel", 2); s.rect(102, 139, 6, 3, "glow", 7, True)
    # the tailor: folding boards with a line of light left on
    s.rect(154, 144, 68, 70, "ink", 1)
    for i in range(6): x = 155 + i * 11; s.rect(x, 145, 10, 69, "blue", 3 if i % 2 else 2); s.rect(x, 145, 1, 69, "blue", 4); s.rect(x + 2, 150, 6, 26, "blue", 1); s.rect(x + 2, 180, 6, 28, "blue", 1); s.rect(x + 2, 175, 6, 1, "blue", 4); s.rect(x + 2, 207, 6, 1, "blue", 4)
    s.rect(187, 146, 1, 67, "glow", 2, True); s.rect(164, 155, 47, 12, "cream", 4); text(s, 169, 157, "JAHIT", "red", 3); s.rect(200, 158, 7, 5, "ink", 2); s.rect(202, 163, 2, 3, "ink", 2)
    for x, k in ((68, 0), (140, 1), (150, 0), (226, 1)): pot(s, x, 219, k)
def alley(s):
    """Between two walls and down to the water."""
    s.rect(234, 0, 116, 214, "sky", 1)
    for y, v in ((0, 1), (46, 2), (84, 3), (108, 4)): s.rect(234, y, 116, 214 - y, "sky", v)
    for x, y, n in ((250, 60, 40), (284, 52, 50), (300, 78, 44), (262, 90, 60)): s.rect(x, y, n, 2, "sky", 3); s.rect(x + 6, y + 2, n - 14, 1, "sky", 3)
    s.rect(290, 122, 60, 30, "sea", 2); s.rect(290, 122, 60, 1, "sea", 5)
    for y in range(125, 152, 3): [s.rect(x, y, rnd.randint(3, 9), 1, "sea", 3 + (rnd.random() > .7)) for x in range(296 + y % 5, 346, 15)]
    s.poly([(314, 131), (331, 131), (328, 135), (317, 135)], "ink", 1); s.rect(321, 122, 1, 9, "ink", 1); s.rect(320, 121, 3, 3, "glow", 6, True); [s.rect(320 - (y % 2), y, 3, 1, "glow", 1, True) for y in (137, 140, 143)]
    # the lane climbs the picture as it goes away
    s.poly([(300, 214), (346, 214), (338, 150), (308, 150)], "pave", 2)
    for y in (150, 156, 163, 171, 180, 190, 201): k = (y - 150) / 64; s.rect(round(308 - 8 * k), y, round(30 + 16 * k), 1, "pave", 1)
    s.line(309, 152, 303, 213, "ink", 1, 2); s.line(311, 152, 305, 213, "pave", 3)
    # left: the low house behind its wall
    roof(s, 226, 306, 96, 124, 10); plaster(s, 234, 129, 68, 85, "tile", 2)
    for y in range(133, 214, 6):
        s.rect(234, y, 68, 1, "tile", 1); [s.rect(x, y, 1, 6, "tile", 1) for x in range(238 + (y // 6 % 2) * 6, 302, 12)]
    s.poly([(296, 129), (309, 140), (309, 152), (301, 214), (296, 214)], "tile", 1)
    s.rect(234, 158, 62, 4, "stone", 3)
    for i in range(80):                                     # bougainvillea over the wall
        x, y = 236 + rnd.randrange(56), 136 + int(rnd.random() ** 1.6 * 44); s.rect(x, y, 3, 2, "leaf", 2 + rnd.randrange(2)); 
        if rnd.random() < .34: s.rect(x + 1, y, 2, 2, "red", 3 + rnd.randrange(2))
    # washing nobody took in, and one bulb
    s.line(302, 128, 350, 132, "ink", 1); 
    for x, w, h, m in ((307, 9, 13, "blue"), (318, 8, 10, "cream"), (335, 10, 14, "red")): s.rect(x, 130, w, h, m, 2); s.rect(x, 130, 2, h, m, 3); s.rect(x + w - 2, 131, 1, h, m, 1)
    s.rect(329, 158, 1, 6, "ink", 1); s.rect(327, 164, 5, 5, "glow", 6, True)
def board(s):
    s.rect(238, 172, 3, 45, "wood", 3); s.rect(286, 172, 3, 45, "wood", 3); s.poly([(233, 166), (294, 166), (289, 159), (238, 159)], "tile", 4); s.rect(233, 166, 61, 2, "tile", 2)
    s.rect(236, 169, 55, 32, "wood", 2); s.rect(238, 171, 51, 28, "wood", 4)
    for x, y, w, h, m in ((241, 173, 12, 11, "cream"), (256, 172, 11, 9, "stone"), (270, 174, 15, 13, "cream"), (243, 187, 13, 9, "stone"), (259, 184, 9, 13, "mint"), (272, 190, 12, 7, "cream")):
        s.rect(x, y, w, h, m, 4); [s.rect(x + 2, y + j, w - 4 - j % 3, 1, "ink", 3) for j in range(3, h - 1, 2)]; s.rect(x + w // 2, y, 1, 1, "red", 5)
def warung(s):
    a, b = 350, W + 8
    roof(s, a - 5, b, 5, 30); plaster(s, a, 35, b - a, 76, "mint", 2); s.bump(a, 35, b - a, 5, -1); s.rect(a, 35, 4, 76, "mint", 3)
    for x in (376, 432, 496): louvre(s, x, 50, 17, 42, "wood", 2); louvre(s, x + 18, 50, 17, 42, "wood", 2); s.rect(x - 2, 92, 39, 3, "mint", 4); s.rect(x - 2, 48, 39, 2, "mint", 4)
    s.rect(451, 51, 6, 40, "glow", 1, True); peel(s, 480, 80); peel(s, 416, 42)
    canopy(s, a - 6, b, 104, 15, "tin", 3)
    s.rect(a, 122, b - a, 92, "wood", 3)
    for x in range(a, b, 9): s.rect(x, 122, 1, 92, "wood", 1); s.rect(x + 1, 122, 1, 92, "wood", 4)
    s.bump(a, 122, b - a, 6, -1); s.rect(a, 196, b - a, 3, "wood", 5); s.rect(a, 199, b - a, 15, "wood", 2)
    # his long window: jars, a kettle, three people who are in no hurry
    s.rect(377, 131, 78, 50, "ink", 1); s.rect(380, 134, 72, 44, "glow", 4, True)
    for y, v in ((134, 6), (142, 5), (154, 4), (168, 3)): s.rect(380, y, 72, 178 - y, "glow", v, True)
    s.rect(380, 150, 72, 2, "wood", 3, True)
    for i in range(8): x = 383 + i * 9; s.rect(x, 142, 6, 8, "glow", (2, 1, 3)[i % 3], True); s.rect(x, 141, 6, 1, "ink", 3, True); s.rect(x + 1, 143, 1, 5, "glow", 6, True)
    for x, h in ((396, 15), (421, 18), (440, 14)):
        s.rect(x - 4, 178 - h, 9, 9, "ink", 2, True); s.rect(x - 3, 177 - h, 7, 1, "ink", 2, True); s.rect(x - 7, 186 - h, 15, h - 8, "ink", 2, True); s.rect(x + 4, 179 - h, 1, 6, "glow", 2, True)
    s.rect(415, 134, 2, 44, "ink", 2, True); s.rect(374, 181, 84, 4, "wood", 5); s.rect(374, 185, 84, 1, "wood", 1)
    # the name on cloth, tied at the corners, a bit tired in the middle
    for i in range(96): d = round(math.sin(i / 95 * math.pi) * 2); s.rect(368 + i, 108 + d, 1, 17, "cream", 5 if i % 31 else 4)
    text(s, 374, 113, "WARUNG KOPI", "red", 3); [s.line(368 + (95 if k else 0), 109, 364 if not k else 468, 105, "ink", 2) for k in (0, 1)]
    # door, half a curtain
    s.rect(469, 138, 38, 76, "wood", 2); s.rect(471, 140, 34, 74, "glow", 2, True); s.rect(471, 140, 34, 30, "glow", 4, True)
    for i in range(17): s.rect(471 + i * 2, 140, 1, 36 - (i * 7) % 5, "red", (2, 3, 1)[i % 3], True)
    s.rect(467, 211, 42, 3, "stone", 4); s.rect(471, 184, 34, 27, "glow", 1, True); s.rect(476, 180, 24, 3, "wood", 4, True); s.rect(478, 183, 20, 26, "wood", 2, True); s.rect(481, 174, 4, 6, "steel", 4, True); s.rect(490, 176, 5, 4, "red", 4, True)
    # neon, on a bracket at the corner: red, still, one of the four in town
    s.rect(353, 44, 17, 60, "ink", 1); s.rect(354, 45, 15, 58, "ink", 2); s.rect(350, 50, 4, 2, "steel", 3); s.rect(350, 94, 4, 2, "steel", 3)
    for i, c in enumerate("KOPI"): text(s, 359 if c != "I" else 360, 50 + i * 13, c, "neon", 5, 1, True); 
    s.rect(355, 46, 13, 1, "neon", 3, True); s.rect(355, 101, 13, 1, "neon", 3, True); s.rect(355, 46, 1, 56, "neon", 3, True); s.rect(367, 46, 1, 56, "neon", 3, True)
    for x, k in ((460, 1), (520, 0)): pot(s, x, 219, k)
    s.rect(386, 206, 30, 12, "wood", 4); s.rect(386, 206, 30, 2, "wood", 5); [s.rect(388 + i * 7, 201, 5, 5, "rust", 5) for i in range(4)]
def lamp(s, x, y):
    s.rect(x - 5, y - 4, 11, 4, "steel", 2); s.rect(x - 5, y - 4, 11, 1, "steel", 4); s.rect(x - 3, y - 14, 7, 10, "steel", 2); s.rect(x - 3, y - 14, 1, 10, "steel", 4)
    s.rect(x - 1, y - 106, 3, 92, "steel", 2); s.rect(x - 1, y - 106, 1, 92, "steel", 4); s.rect(x - 3, y - 60, 7, 2, "steel", 3); s.rect(x - 3, y - 106, 7, 2, "steel", 4)
    s.poly([(x - 6, y - 118), (x + 6, y - 118), (x + 4, y - 107), (x - 4, y - 107)], "glow", 6, True); s.rect(x - 1, y - 116, 3, 8, "glow", 7, True); s.rect(x - 6, y - 120, 13, 2, "steel", 2); s.poly([(x - 5, y - 121), (x + 5, y - 121), (x, y - 126)], "steel", 2)
def wires(s):
    x = 346; s.rect(x, 0, 4, 214, "stone", 2); s.rect(x, 0, 1, 214, "stone", 4); s.rect(x - 9, 12, 22, 2, "steel", 3); s.rect(x - 7, 22, 18, 2, "steel", 3)
    for i, (y0, sag) in enumerate(((10, 7), (13, 10), (21, 6), (24, 11), (27, 5))):
        for a, b, e in ((-10, x, y0 - 8), (x, W + 8, y0 - 4)):
            for q in range(a, b): k = (q - a) / (b - a); s.pixel(q, (e if a < 0 else y0) + ((y0 if a < 0 else e) - (e if a < 0 else y0)) * k + math.sin(k * math.pi) * sag, "ink", 1)
    for i in range(9): s.rect(x - 4 + (i * 5) % 9, 26 + i, 5, 1, "ink", 1)
def place():
    s = Scene(W, H, R); s.rect(0, 0, W, H, "sky", 1); ground(s); alley(s); ruko(s); warung(s); board(s); wires(s)
    lamp(s, 290, 262); return s
