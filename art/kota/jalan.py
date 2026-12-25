"""The whole street, in the approved style of tempat.py, in the map's own coordinates.
Every door, lamp and stop stands where the game has it. What is painted here is the
place by plain daylight; the game's lamps and its night do the rest.
python jalan.py        -> ../../src/game/art/kota/jalan.webp
python jalan.py lihat  -> iterations/jalan-*.png, by night and by day"""
import sys
import tempat as T
from tempat import *
from PIL import Image
GW, GH = 1480, 476
SKY = "sky"
FONT.update({k: v.split() for k, v in {"C": "01111 10000 10000 10000 10000 10000 01111", "X": "10001 10001 01010 00100 01010 10001 10001", "3": "11110 00001 00001 01110 00001 00001 11110", "4": "00010 00110 01010 10010 11111 00010 00010",
 "1": "010 110 010 010 010 010 111", "9": "01110 10001 10001 01111 00001 00010 01100", "2": "01110 10001 00001 00110 01000 10000 11111", "V": "10001 10001 10001 10001 01010 01010 00100", ":": "0 0 1 0 1 0 0"}.items()})
def view(big, x0, w):
    """A window on the big picture with its own zero."""
    s = Scene.__new__(Scene); s.__dict__.update(big.__dict__); s.w = w
    s.mat, s.val, s.own = big.mat[:, x0:x0 + w], big.val[:, x0:x0 + w], big.own[:, x0:x0 + w]; T.W = w; return s

def ground(s):
    W = GW
    s.rect(0, 214, W, 54, "pave", 2)
    for y in range(214, 268, 6):
        o = 0 if (y - 214) // 6 % 2 else 6
        for x in range(-o, W, 12):
            s.rect(x + 11, y, 1, 6, "pave", 1); s.rect(x, y + 5, 12, 1, "pave", 1)
            if rnd.random() < .05: s.rect(x, y, 11, 5, "pave", 1)
            elif rnd.random() < .05: s.rect(x, y, 11, 1, "pave", 3)
    speck(s, 0, 215, W, 52, 170, 1, 4)
    for x in range(-12, W, 30): s.rect(x, 268, 15, 11, "stone", 3); s.rect(x + 15, 268, 15, 11, "ink", 3)
    s.rect(0, 268, W, 2, "stone", 3); s.rect(0, 278, W, 2, "ink", 0); speck(s, 0, 270, W, 8, 160, -1, 5)
    for d in (150, 500, 880, 1240): s.rect(d, 272, 26, 6, "ink", 0); [s.rect(d + 2 + i * 5, 272, 2, 6, "steel", 3) for i in range(5)]
    s.rect(0, 280, W, 80, "road", 2); speck(s, 0, 282, W, 76, 720, 1, 4); speck(s, 0, 282, W, 76, 660, -1, 5)
    for x, y, w, h in ((96, 330, 58, 18), (300, 292, 50, 20), (480, 296, 62, 18), (740, 332, 74, 16), (870, 288, 54, 22), (1030, 326, 66, 18), (1190, 290, 48, 16), (1330, 320, 70, 24)):
        s.rect(x, y, w, h, "road", 1); s.rect(x, y, w, 1, "road", 3); s.rect(x, y, 1, h, "road", 3); speck(s, x, y, w, h, 14, 1, 3)
    for x, y in ((420, 338), (1010, 300)):                    # manholes
        for j in range(-5, 6): k = round(11 * (1 - (j / 5.5) ** 2) ** .5); s.rect(x - k, y + j, 2 * k, 1, "ink", 1 if abs(j) > 3 else 3)
        for j in (-2, 0, 2): s.rect(x - 6, y + j, 12, 1, "steel", 2)
    for x in range(10, W, 52):
        if not 636 < x + 14 < 720: s.rect(x, 319, 27, 3, "cream", 3); speck(s, x, 319, 27, 3, 6, -1, 4)
    for y in range(286, 356, 12): s.rect(646, y, 62, 6, "stone", 3); speck(s, 646, y, 62, 6, 14, -1, 6)
    s.rect(0, 359, W, 2, "ink", 0)
    for x in range(-8, W, 30): s.rect(x, 361, 15, 7, "stone", 3); s.rect(x + 15, 361, 15, 7, "ink", 3)
    s.rect(0, 361, W, 1, "stone", 4); s.rect(0, 368, W, 51, "stone", 1)
    for y in range(368, 419, 13):
        s.rect(0, y, W, 1, "stone", 0)
        for x in range(0, W, 26): s.rect(x, y, 1, 13, "stone", 0); s.rect(x + 1, y + 1, 24, 1, "stone", 2)
    speck(s, 0, 369, W, 49, 200, 1, 4); speck(s, 0, 369, W, 49, 120, -1, 6)
    for _ in range(26): x, y = rnd.randrange(W), 370 + rnd.randrange(44); s.rect(x, y, rnd.randint(2, 5), 1, "leaf", 3)
    s.rect(0, 418, W, 9, "stone", 3); s.rect(0, 418, W, 2, "stone", 4); s.rect(0, 427, W, 13, "stone", 1); speck(s, 0, 420, W, 18, 180, -1, 5)
    for x in range(14, W, 54): s.rect(x, 418, 1, 22, "stone", 1)
    for x in range(0, W, 5):
        if rnd.random() < .5: s.rect(x, 435 + rnd.randrange(3), 5, 3, "leaf", 2)

def behind(s):
    """Roofs further up the town, and the low wall that closes every gap."""
    for x, w, top, m in ((-10, 90, 104, "tile"), (292, 78, 86, "tile"), (352, 92, 108, "tin"), (1040, 84, 92, "tile"), (1096, 60, 116, "tin"), (1300, 60, 88, "tile")):
        s.rect(x + 8, top + 18, w - 16, 214 - top - 18, "sky", 3)
        for j in range(18): k = j / 18; s.rect(round(x + 14 * (1 - k)), top + j, round(w - 28 * (1 - k)), 1, "sky", 2 if j % 4 else 1)
        for i in range(w // 26): s.rect(x + 16 + i * 24, top + 26 + (i * 7) % 14, 6, 8, "glow", 2 if (i + x) % 3 == 0 else 0, True)
    for a, b in ((0, 66), (302, 436), (1060, 1118), (1316, 1338)):
        plaster(s, a, 168, b - a, 46, "stone", 2); s.rect(a, 164, b - a, 4, "stone", 4); s.rect(a, 168, b - a, 2, "stone", 1); s.rect(a, 206, b - a, 8, "stone", 1)
        for _ in range((b - a) // 2): x = a + rnd.randrange(b - a); y = 164 + int(rnd.random() ** 2 * 24); s.rect(x, y, 3, 2, "leaf", 2 + rnd.randrange(2))
        for _ in range((b - a) // 9): x = a + rnd.randrange(b - a); s.line(x, 213, x + rnd.randint(-2, 2), 206 - rnd.randrange(5), "leaf", 3)

def arsip(s):
    """Put up by the Dutch, painted white twice since, and peeling both times."""
    a, b, c = 64, 304, 184
    roof(s, a - 2, b + 2, 22, 62, 34)
    s.rect(a - 8, 66, b - a + 16, 3, "cream", 5); s.rect(a - 8, 69, b - a + 16, 3, "cream", 3); s.rect(a - 5, 72, b - a + 10, 2, "cream", 2)
    # the gable in the middle, stepped, with the year on it
    for i, (y, h) in enumerate(((14, 8), (22, 10), (32, 12), (44, 22))): w = (18, 38, 62, 84)[i]; s.rect(c - w // 2, y, w, h, "cream", 3); s.rect(c - w // 2 - 2, y, 12 if i else w + 4, 2, "cream", 5); s.rect(c + w // 2 - 10, y, 12, 2, "cream", 5); s.rect(c + w // 2 - 2, y + 2, 2, h - 2, "cream", 2)
    s.rect(c - 1, 5, 3, 9, "cream", 4); s.rect(c - 3, 4, 7, 2, "cream", 5); text(s, c - width("1912") // 2, 26, "1912", "cream", 1)
    s.rect(c - 34, 42, 68, 20, "wood", 1); s.rect(c - 33, 43, 66, 18, "ink", 3); s.rect(c - 34, 42, 68, 1, "wood", 5); text(s, c - width("ARSIP", 2) // 2, 45, "ARSIP", "cream", 6, 2)
    plaster(s, a, 74, b - a, 140, "cream", 3); s.bump(a, 74, b - a, 7, -1); s.rect(a, 198, b - a, 16, "stone", 2); s.rect(a, 197, b - a, 1, "stone", 4)
    for x in range(a, b, 20): s.rect(x, 198, 1, 16, "stone", 1)
    for x, y in ((74, 180), (146, 98), (232, 88), (288, 176), (214, 184), (96, 96)): peel(s, x, y)
    for x in (92, 254):                                      # tall windows, somebody still reading behind the left one
        s.rect(x - 14, 92, 46, 3, "cream", 5); s.rect(x - 12, 95, 42, 2, "cream", 2)
        for j in range(7): k = round((1 - ((6 - j) / 7) ** 2) ** .5 * 12); s.rect(x + 9 - k, 99 + j, 2 * k, 1, "glow", 3, True)
        s.rect(x - 3, 106, 24, 74, "ink", 1); s.rect(x - 1, 108, 20, 70, "glow", 4, True); s.rect(x - 1, 108, 20, 22, "glow", 5, True); s.rect(x - 1, 160, 20, 18, "glow", 2, True)
        for i in range(3): s.rect(x - 1, 127 + i * 17, 20, 2, "ink", 2, True)
        s.rect(x + 8, 108, 2, 70, "ink", 2, True)
        for i in range(6): s.rect(x + (i * 3), 152 - (i * 5) % 4, 2, 8 + (i * 5) % 4, "wood", 2 + i % 3, True)
        louvre(s, x - 16, 104, 13, 76, "green", 3); louvre(s, x + 21, 104, 13, 76, "green", 3)
        s.rect(x - 16, 181, 50, 4, "cream", 5); s.rect(x - 16, 185, 50, 1, "cream", 1)
    for x in (68, 134, 218, 284):                             # columns
        s.rect(x, 80, 15, 118, "cream", 4); s.rect(x, 80, 3, 118, "cream", 5); s.rect(x + 11, 80, 4, 118, "cream", 2); s.rect(x + 7, 84, 1, 110, "cream", 3)
        s.rect(x - 3, 74, 21, 4, "cream", 5); s.rect(x - 2, 78, 19, 3, "cream", 3); s.rect(x - 3, 196, 21, 18, "stone", 3); s.rect(x - 3, 196, 21, 2, "stone", 5); s.rect(x + 14, 198, 4, 16, "stone", 2)
        speck(s, x, 90, 15, 100, 7, -1, 4)
    # two leaves under a fan of glass
    s.rect(c - 24, 104, 48, 110, "wood", 1); s.rect(c - 22, 106, 44, 108, "wood", 3)
    for j in range(16): k = round((1 - ((15 - j) / 16) ** 2) ** .5 * 18); s.rect(c - k, 109 + j, 2 * k, 1, "glow", 4 if j > 5 else 5, True)
    for i in range(5): q = math.pi * (i + 1) / 6; s.line(c, 125, c - math.cos(q) * 18, 125 - math.sin(q) * 16, "wood", 2, 1, True)
    s.rect(c - 19, 126, 38, 3, "wood", 4)
    for x in (c - 18, c):
        s.rect(x, 130, 18, 82, "green", 2); s.rect(x, 130, 1, 82, "green", 4); s.rect(x + 17, 130, 1, 82, "green", 1)
        for y, h in ((135, 30), (170, 36)): s.rect(x + 3, y, 12, h, "green", 1); s.rect(x + 3, y + h - 1, 12, 1, "green", 4); s.rect(x + 5, y + 3, 8, h - 6, "green", 3)
    s.rect(c - 4, 170, 2, 6, "glow", 3, True); s.rect(c + 2, 170, 2, 6, "glow", 3, True)
    for i, (w, v) in enumerate(((52, 5), (60, 4))): s.rect(c - w // 2, 208 + i * 4, w, 4, "stone", v - 1); s.rect(c - w // 2, 208 + i * 4, w, 1, "stone", v)
    for x in (156, 212): s.rect(x - 2, 128, 5, 2, "steel", 3); s.rect(x - 3, 130, 7, 9, "glow", 5, True); s.rect(x - 1, 131, 3, 6, "glow", 7, True); s.rect(x - 3, 139, 7, 1, "ink", 2)
    s.rect(230, 150, 0, 0, "ink", 1)

def kopi(s):
    """His warung, both halves of it."""
    a, b = 0, 272                                            # world 790..1062
    roof(s, a - 5, b + 5, 5, 30); plaster(s, a, 35, b - a, 76, "mint", 2); s.bump(a, 35, b - a, 5, -1); s.rect(a, 35, 4, 76, "mint", 3); s.rect(b - 5, 35, 5, 76, "mint", 1)
    for x in (26, 82, 146, 202):
        louvre(s, x, 50, 17, 42, "wood", 2); louvre(s, x + 18, 50, 17, 42, "wood", 2); s.rect(x - 2, 92, 39, 3, "mint", 4); s.rect(x - 2, 48, 39, 2, "mint", 4)
    s.rect(101, 51, 6, 40, "glow", 1, True); peel(s, 130, 80); peel(s, 66, 42); peel(s, 246, 60)
    s.rect(246, 78, 17, 12, "steel", 4); s.rect(247, 79, 11, 10, "steel", 2); [s.rect(248, y, 9, 1, "steel", 3) for y in (81, 84, 87)]
    canopy(s, a - 6, b + 4, 104, 15, "tin", 3)
    s.rect(a, 122, b - a, 92, "wood", 3)
    for x in range(a, b, 9): s.rect(x, 122, 1, 92, "wood", 1); s.rect(x + 1, 122, 1, 92, "wood", 4)
    s.bump(a, 122, b - a, 6, -1); s.rect(a, 196, b - a, 3, "wood", 5); s.rect(a, 199, b - a, 15, "wood", 2)
    for wx, folk in ((27, ((19, 15), (44, 18), (63, 14))), (174, ((22, 16), (52, 14)))):
        s.rect(wx, 131, 78, 50, "ink", 1); s.rect(wx + 3, 134, 72, 44, "glow", 4, True)
        for y, v in ((134, 6), (142, 5), (154, 4), (168, 3)): s.rect(wx + 3, y, 72, 178 - y, "glow", v, True)
        s.rect(wx + 3, 150, 72, 2, "wood", 3, True)
        for i in range(8): x = wx + 6 + i * 9; s.rect(x, 142, 6, 8, "glow", (2, 1, 3)[i % 3], True); s.rect(x, 141, 6, 1, "ink", 3, True); s.rect(x + 1, 143, 1, 5, "glow", 6, True)
        for q, h in folk:
            x = wx + q; s.rect(x - 4, 178 - h, 9, 9, "ink", 2, True); s.rect(x - 3, 177 - h, 7, 1, "ink", 2, True); s.rect(x - 7, 186 - h, 15, h - 8, "ink", 2, True); s.rect(x + 4, 179 - h, 1, 6, "glow", 2, True)
        s.rect(wx + 38, 134, 2, 44, "ink", 2, True); s.rect(wx - 3, 181, 84, 4, "wood", 5); s.rect(wx - 3, 185, 84, 1, "wood", 1)
    for i in range(96): d = round(math.sin(i / 95 * math.pi) * 2); s.rect(18 + i, 108 + d, 1, 17, "cream", 5 if i % 31 else 4)
    text(s, 24, 113, "WARUNG KOPI", "red", 3); [s.line(18 + (95 if k else 0), 109, 14 if not k else 118, 105, "ink", 2) for k in (0, 1)]
    s.rect(119, 138, 38, 76, "wood", 2); s.rect(121, 140, 34, 74, "glow", 2, True); s.rect(121, 140, 34, 30, "glow", 4, True)
    for i in range(17): s.rect(121 + i * 2, 140, 1, 36 - (i * 7) % 5, "red", (2, 3, 1)[i % 3], True)
    s.rect(121, 184, 34, 27, "glow", 1, True); s.rect(126, 180, 24, 3, "wood", 4, True); s.rect(128, 183, 20, 26, "wood", 2, True); s.rect(131, 174, 4, 6, "steel", 4, True); s.rect(140, 176, 5, 4, "red", 4, True); s.rect(117, 211, 42, 3, "stone", 4)
    s.rect(3, 44, 17, 60, "ink", 1); s.rect(4, 45, 15, 58, "ink", 2); s.rect(0, 50, 4, 2, "steel", 3); s.rect(0, 94, 4, 2, "steel", 3)
    for i, c in enumerate("KOPI"): text(s, 9 if c != "I" else 10, 50 + i * 13, c, "neon", 5, 1, True)
    s.rect(5, 46, 13, 1, "neon", 3, True); s.rect(5, 101, 13, 1, "neon", 3, True); s.rect(5, 46, 1, 56, "neon", 3, True); s.rect(17, 46, 1, 56, "neon", 3, True)

def foto(s):
    """Red behind, stool in front: everybody's face has been through here."""
    a, b = 1116, 1318
    roof(s, a - 5, b + 5, 18, 44, 12)
    plaster(s, a, 49, b - a, 165, "blue", 3); s.bump(a, 49, b - a, 5, -1); s.rect(a, 200, b - a, 14, "blue", 1); s.rect(a, 199, b - a, 1, "blue", 4)
    for x in (a, b - 6): s.rect(x, 49, 6, 165, "blue", 4); s.rect(x + 5, 49, 1, 165, "blue", 1)
    peel(s, 1296, 62); peel(s, 1126, 186); peel(s, 1290, 188)
    # the board, hand lettered, two lamps bent over it
    s.rect(1140, 58, 152, 30, "ink", 1); s.rect(1142, 60, 148, 26, "red", 2); s.rect(1142, 60, 148, 1, "red", 5); s.rect(1144, 62, 144, 22, "red", 3); s.rect(1144, 83, 144, 1, "red", 1)
    text(s, 1216 - width("PAS FOTO 3X4", 2) // 2, 66, "PAS FOTO 3X4", "cream", 6, 2)
    for x in (1168, 1264): s.line(x, 49, x, 53, "steel", 3); s.rect(x - 4, 53, 9, 3, "steel", 4); s.rect(x - 2, 56, 5, 1, "glow", 6, True)
    canopy(s, a - 4, b + 4, 92, 9, "tin", 3, False)
    s.rect(1149, 104, 134, 82, "ink", 1); s.rect(1152, 106, 128, 78, "wood", 3); s.rect(1156, 110, 120, 70, "red", 5, True); s.rect(1156, 110, 120, 9, "red", 6, True); s.rect(1156, 166, 120, 14, "red", 4, True)
    s.rect(1156, 110, 3, 70, "red", 4, True); s.rect(1273, 110, 3, 70, "red", 4, True)
    s.rect(1206, 154, 22, 4, "wood", 4, True); s.rect(1206, 154, 22, 1, "wood", 6, True); [s.rect(x, 158, 3, 18, "wood", 2, True) for x in (1208, 1223)]; s.rect(1210, 167, 14, 2, "wood", 2, True)
    s.rect(1249, 129, 15, 11, "ink", 1, True); s.rect(1246, 132, 4, 5, "steel", 4, True); s.rect(1256, 140, 2, 38, "steel", 1, True); s.line(1257, 150, 1249, 178, "steel", 1, 1, True); s.line(1257, 150, 1266, 178, "steel", 1, 1, True)
    s.line(1163, 118, 1180, 178, "red", 6, 1, True); s.line(1166, 118, 1183, 178, "red", 6, 1, True)
    s.rect(1146, 184, 140, 5, "wood", 5); s.rect(1146, 189, 140, 2, "wood", 1)
    # faces that came out well, in a case on each side
    for x0 in (1124, 1289):
        s.rect(x0, 116, 20, 58, "wood", 2); s.rect(x0 + 1, 117, 18, 56, "ink", 3)
        for j in range(4):
            for i in range(2): x, y = x0 + 2 + i * 9, 119 + j * 14; s.rect(x, y, 7, 11, "red" if (i + j) % 3 else "blue", 4); s.rect(x + 2, y + 3, 3, 4, "tin", 6); s.rect(x + 2, y + 2, 3, 2, "ink", 1); s.rect(x + 1, y + 8, 5, 3, "cream", 5 if j % 2 else 2)

def rusun(s):
    """Block C. A storey is taller than the people in it, so only the third floor's knees show."""
    L, Q = 1336, 1470
    plaster(s, L, 0, Q - L, 214, "stone", 3); first, second = 112, 24
    s.rect(L, 0, 5, 214, "stone", 4); s.rect(Q - 5, 0, 5, 214, "stone", 2); s.rect(Q, 0, 3, 214, "ink", 1)
    for x in (1384, 1428): s.rect(x, 0, 1, 112, "stone", 2); s.rect(x + 1, 0, 1, 112, "stone", 4)
    slab = lambda y: (s.rect(L - 5, y, Q - L + 9, 5, "stone", 4), s.rect(L - 5, y, Q - L + 9, 1, "stone", 5), s.rect(L - 5, y + 5, Q - L + 9, 2, "ink", 1), s.bump(L, y + 7, Q - L, 5, -1))
    for i, on in enumerate((0, 1, 0)):                        # the third floor, one of them boarded and lit behind the boards
        x = 1345 + i * 42; s.rect(x, 0, 34, 22, "ink", 1); s.rect(x + 2, 0, 30, 20, "glow" if on else "sky", 3 if on else 3, bool(on))
        if on: [s.line(x - 1, y0, x + 34, y1, "wood", 4, 4) for y0, y1 in ((3, 8), (14, 9))]
        else: [s.rect(q, 6, 1, 16, "steel", 4) for q in range(x + 2, x + 32, 5)]; s.rect(x, 5, 34, 1, "steel", 5)
    slab(second)
    for i, on in enumerate((0, 0, 1)):                         # second floor: door, window, rail, washing
        x = 1343 + i * 42; s.rect(x, 48, 15, 62, "ink", 1); s.rect(x + 1, 49, 13, 61, ("green", "blue", "wood")[i], 3); s.rect(x + 1, 49, 13, 1, "stone", 5); s.rect(x + 3, 54, 9, 16, ("green", "blue", "wood")[i], 2)
        s.rect(x + 17, 54, 20, 26, "ink", 1); s.rect(x + 19, 56, 16, 22, "glow" if on else "sky", 3 if on else 3, bool(on)); s.rect(x + 26, 56, 2, 22, "ink", 2, True); s.rect(x + 16, 80, 22, 2, "stone", 5)
    s.line(1344, 40, 1462, 42, "ink", 1)
    for i, (w, h, m, v) in enumerate(((11, 17, "red", 3), (13, 13, "cream", 4), (9, 19, "blue", 3), (14, 15, "mint", 4), (10, 21, "tin", 4), (12, 14, "red", 4), (8, 11, "cream", 3))):
        x = 1348 + i * 16; s.rect(x, 41, w, h, m, v); s.rect(x, 41, w, 1, m, v + 1); s.rect(x + w - 2, 42, 2, h - 1, m, v - 1)
    s.rect(L + 2, 92, Q - L - 4, 1, "steel", 5); [s.rect(q, 92, 1, 20, "steel", 4) for q in range(L + 3, Q - 3, 5)]
    for x in (1362, 1448): s.rect(x, 104, 8, 8, "tile", 4); [s.line(x + 3, 104, x + 3 + d, 96 - abs(d) % 3, "leaf", 4, 2) for d in (-4, 0, 4)]
    slab(first)
    s.rect(L, 200, Q - L, 14, "green", 2); s.rect(L, 199, Q - L, 1, "green", 4); s.rect(L, 168, Q - L, 31, "mint", 3); s.rect(L, 167, Q - L, 1, "mint", 5); speck(s, L, 168, Q - L, 44, 26, -1, 5); peel(s, 1452, 176); peel(s, 1342, 154)
    for x in (1345, 1434):
        s.rect(x - 2, 130, 28, 34, "ink", 1); s.rect(x, 132, 24, 30, "sky", 3); s.rect(x, 132, 24, 10, "cream", 2); s.rect(x + 11, 132, 2, 30, "ink", 2); [s.rect(x + q, 130, 1, 34, "steel", 4) for q in (4, 8, 16, 20)]; s.rect(x - 4, 164, 32, 3, "stone", 5)
    s.rect(1365, 121, 72, 13, "ink", 1); s.rect(1366, 122, 70, 11, "blue", 2); s.rect(1366, 122, 70, 1, "blue", 5); text(s, 1401 - width("RUSUN C") // 2, 124, "RUSUN C", "cream", 6)
    s.rect(1380, 137, 42, 77, "wood", 1); s.rect(1382, 139, 38, 75, "stone", 4); s.rect(1385, 141, 32, 71, "wood", 3); s.rect(1385, 141, 1, 71, "wood", 5)
    s.rect(1389, 146, 24, 24, "glow", 4, True); s.rect(1389, 146, 24, 9, "glow", 5, True); s.rect(1400, 146, 2, 24, "wood", 1, True); [s.rect(1389, y, 24, 1, "wood", 2, True) for y in (154, 162)]
    s.rect(1389, 176, 24, 30, "wood", 2); s.rect(1391, 178, 20, 26, "wood", 4); s.rect(1412, 176, 2, 5, "glow", 3, True); s.rect(1378, 211, 46, 3, "stone", 5)
    for i in range(3): s.rect(1426, 140 + i * 0, 0, 0, "ink", 1)
    for i in range(3): s.rect(1372, 142 + i * 11, 7, 9, "steel", 4); s.rect(1373, 143 + i * 11, 5, 4, "cream", 5); s.rect(1374, 148 + i * 11, 3, 1, "red", 4)

def mouth(s):
    """The alley and the sea at the end of it. Above the water it is the game's own sky."""
    T.W = 540; k = s.mat.copy(); T.alley(s); s.mat[:122, 234:350][s.mat[:122, 234:350] == s.names.index("sky")] = -1

def post(s):
    x = 786; s.rect(x, 0, 4, 214, "stone", 2); s.rect(x, 0, 1, 214, "stone", 4); s.rect(x - 9, 12, 22, 2, "steel", 3); s.rect(x - 7, 22, 18, 2, "steel", 3)
    for i in range(9): s.rect(x - 4 + (i * 5) % 9, 26 + i, 5, 1, "ink", 1)
def lines(s):
    P = (-60, 392, 786, 1068, 1540)
    for y0, sag in ((10, 7), (13, 11), (21, 8), (24, 13), (27, 6)):
        for a, b in zip(P, P[1:]):
            for q in range(a, b): u = (q - a) / (b - a); s.pixel(q, y0 + math.sin(u * math.pi) * sag * (b - a) / 330, "ink", 1)

def street():
    s = Scene(GW, GH, R); T.W, T.H = GW, GH
    behind(s); ground(s); mouth(view(s, 440, 540)); T.W = GW; lines(s); arsip(s); foto(s); rusun(s)
    pots, T.pot = T.pot, lambda *a: None
    q = view(s, 440, 540); T.ruko(q); T.pot = pots
    kopi(view(s, 790, 300)); T.W = GW; post(s); return s

LOUD = ("red", "blue", "tile", "green", "leaf", "rust", "neon")
NIGHT = np.array((88, 95, 148)) / 255
def day(s):
    """Paint without the night in it: what the game darkens again comes out as the palette says."""
    out = np.zeros((s.h, s.w, 4), np.uint8); val = np.clip(s.val, 0, 7)
    for i, n in enumerate(s.names):
        hit = s.mat == i; ramp = np.array(s.ramps[n], float)
        plain = ramp / (NIGHT * 1.06); grey = plain.mean(1, keepdims=True); plain = np.clip(grey + (plain - grey) * (.8 if n in LOUD else .4), 0, 250)
        own = hit & s.own; out[own, :3] = ramp[val[own]]; bare = hit & ~s.own; out[bare, :3] = plain[val[bare]]; out[hit, 3] = 255
    return Image.fromarray(out)
def lit(im, dark=True):
    a = np.array(im).astype(float); a[a[..., 3] == 0] = (30, 36, 60, 255)
    return Image.fromarray((a[..., :3] * (NIGHT if dark else np.array((1, .95, .9)))).astype(np.uint8))
if __name__ == "__main__":
    im = day(street()); out = HERE.parents[1] / "src/game/art/kota"; out.mkdir(exist_ok=True)
    im.save(out / "jalan.webp", lossless=True, quality=100, method=6)
    if "lihat" in sys.argv:
        for n, d in (("malam", True), ("siang", False)):
            v = lit(im, d); c = Image.new("RGB", (740, 900)); c.paste(v.crop((0, 0, 740, 445)), (0, 0)); c.paste(v.crop((740, 0, 1480, 445)), (0, 455)); c.save(HERE / f"iterations/jalan-{n}.png")
