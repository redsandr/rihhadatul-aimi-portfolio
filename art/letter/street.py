"""His own street from the sea side, at 2:14. Every size and place is the
town's: film x = map x - 330, one pixel is one pixel. A man is 57 tall, his
door 69, the lamp 88, the box 48. Only the road is shallower than on the map.
Materials first, light after."""
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / ".claude/skills/pixel-art/engine"))
from px import *
R = {"ink": ["#0d0c16"], "sky": ["#141829", "#1a2034", "#222a42", "#2b3652", "#384664"],
 "brick": ["#1b1828", "#2a2235", "#44303c", "#6b4540", "#985c44", "#c78552", "#ecbf78"], "plaster": ["#161b2c", "#1f263a", "#2b354e", "#3c4862", "#626169", "#957e68", "#c9a877"],
 "pave": ["#151a29", "#20273b", "#2e3750", "#45495e", "#75625e", "#ab8260", "#e6bd7c"], "road": ["#0e111c", "#141927", "#1c2334", "#283046", "#473f4c", "#77564c", "#b5855a"],
 "wood": ["#1a1520", "#281e29", "#49332f", "#785044", "#a87556", "#cf9a66", "#f0cc8c"], "red": ["#2a111e", "#481727", "#78222f", "#a83834", "#d6593f", "#f28c58", "#ffc98a"],
 "metal": ["#12121c", "#1f212f", "#343a4d", "#555c70", "#868a96", "#bbb4a6", "#ebdcba"], "leaf": ["#131d1d", "#1e2d2b", "#33453a", "#526449", "#7f8652", "#b0a862", "#d8cc86"],
 "cloth": ["#171d2e", "#24304a", "#35507a", "#4f6f92", "#8c8f8c", "#bfa886", "#ecd2a0"], "paper": ["#2b2c40", "#4a4c60", "#7e8791", "#b4b0a6", "#e7d8b8", "#f6ead0", "#fff8e6"],
 "old": ["#1a1522", "#2a2030", "#3b2b39", "#503944", "#6d4a4a", "#9a6a55", "#c99468"], "cream": ["#3d3238", "#6b5650", "#9c8067", "#c9ab80", "#e7d0a2", "#f8e8c4", "#fff6de"],
 "glow": ["#5a2c2a", "#a34f30", "#e58b42", "#ffc66d", "#ffe3a4", "#fff6da"], "dark": ["#0f1019", "#171826", "#22243a", "#2f3450", "#4b5c78"]}
W, H = 400, 180
G, ROAD, NEAR, FEET = 140, 146, 161, 174  # wall meets pavement, road, near pavement, where he walks
AT = {"door": 214, "box": 140, "lamp": 230, "bench": 50, "board": 374, "zebra": 316, "stall": 363}
FONT = {"S": ["01111", "11000", "11000", "01110", "00011", "00011", "11110"], "E": ["11111", "11000", "11000", "11110", "11000", "11000", "11111"], "B": ["11110", "11011", "11011", "11110", "11011", "11011", "11110"], "A": ["01110", "11011", "11011", "11111", "11011", "11011", "11011"]}
def street(front=True):
    """front=False leaves out what stands between us and the road."""
    s = Scene(W, H, R); r = s.rng
    s.rect(0, 0, W, H, "sky", 1); s.rect(0, 0, W, 34, "sky", 0); s.rect(0, 74, W, 70, "sky", 2)
    for x, y, w in ((-12, 40, 70), (330, 34, 90), (350, 62, 60), (-20, 66, 60)):
        for i in range(0, w, 4): h = 3 + round(5 * math.sin(i / w * math.pi)) + r.choice((0, 1, 2)); s.rect(x + i, y - h, 5, h, "sky", 2); s.rect(x + i, y - h, r.choice((2, 4, 5)), 1, "sky", 3)
    for x, w, t, lit in ((-8, 44, 78, ((20, 91), (0, 117), (26, 118))), (53, 40, 78, ((59, 112),)), (344, 36, 103, ((349, 127), (366, 125), (364, 138))), (392, 30, 103, ())):
        s.rect(x, t - 16, w, 90, "dark", 1); s.rect(x, t - 16, w, 2, "dark", 2); [s.rect(a, b - 16, 4, 5, "glow", 1, True) for a, b in lit]
    # what is behind the houses: the hill, and the low wall that joins them
    for x in range(-2, W, 3): h = round(26 + 8 * math.sin(x * .03 + 1) + 3 * math.sin(x * .11)); s.rect(x, G - 14 - h, 3, h, "leaf", 0)
    s.rect(0, G - 34, W, 34, "cloth", 0); s.rect(0, G - 34, W, 3, "metal", 2)
    for y in range(G - 31, G, 8):
        for x in range(-8 + (y // 8 % 2) * 8, W, 16): v = r.choice((1, 1, 2)); s.rect(x, y, 15, 7, "metal", v); s.rect(x, y, 14, 1, "metal", v + 1)
    def leaves(cx, cy, rx, ry, n):
        for i in range(n):
            a, d = r.random() * 6.283, r.random() ** .5; x, y = cx + math.cos(a) * rx * d, cy + math.sin(a) * ry * d; up = (cy - y) / ry; s.rect(round(x), round(y), r.choice((4, 5, 6)), 3, "leaf", 0 if up < -.4 else 1 if up < .1 else 2); s.rect(round(x), round(y), 3, 1, "leaf", 1 if up < .1 else 3)
    # the tree and the pole on the left
    s.rect(20, 92, 9, G - 90, "wood", 1); s.rect(20, 92, 3, G - 90, "wood", 2); s.line(24, 100, 8, 84, "wood", 1); s.line(25, 98, 42, 82, "wood", 1); leaves(24, 70, 33, 22, 230)
    s.rect(60, 0, 5, G + 2, "wood", 0); s.rect(60, 0, 2, G + 2, "wood", 1); s.rect(46, 4, 33, 3, "wood", 1); [s.rect(x, 1, 2, 3, "metal", 3) for x in (48, 57, 67, 76)]; s.rect(57, 93, 11, 14, "paper", 2); s.rect(59, 96, 7, 1, "paper", 0); s.rect(59, 99, 5, 1, "paper", 0)
    # ------------------------------------------------ his house
    X0, X1 = 84, 346; D = AT["door"]
    s.poly([(D - 98, 3), (D - 60, -14), (D + 60, -14), (D + 98, 3)], "red", 1); [s.line(D - 98 + i * 10, 3, D - 60 + i * 6, -14, "red", 0) for i in range(20)]; s.rect(D - 98, 3, 196, 3, "wood", 1); s.rect(D - 98, 3, 196, 1, "wood", 3)
    s.rect(X0 - 22, 4, X1 - X0 + 42, 40, "old", 1)
    for y in range(-1, 42, 7):
        for x in range(X0 - 22 + ((y + 1) // 7 % 2) * 6, X1 + 18, 13): v = r.choice((1, 2, 2, 3)); s.rect(x, y, 12, 6, "old", v); s.rect(x, y, 11, 1, "old", v + 1); s.rect(x, y + 5, 12, 1, "old", v - 1)
    s.rect(X0 - 26, 28, X1 - X0 + 50, 6, "wood", 1); s.rect(X0 - 26, 28, X1 - X0 + 50, 1, "wood", 4); s.rect(X0, 31, X1 - X0, G - 31, "wood", 2)
    for x in range(X0, X1, 6):
        v = r.choice((2, 2, 2, 1)); s.rect(x, 31, 5, G - 31, "wood", v); s.rect(x, 31, 1, G - 31, "wood", v + 1); s.rect(x + 5, 31, 1, G - 31, "wood", 0)
        for _ in range(3): s.rect(x + 2, 62 + r.randrange(70), 1, r.randrange(3, 9), "wood", max(0, v - 1))
    s.rect(X0, G - 7, X1 - X0, 7, "pave", 1); s.rect(X0, G - 7, X1 - X0, 1, "pave", 3); [s.rect(x, G - 6, 1, 6, "pave", 0) for x in range(X0 + 9, X1, 17)]
    s.rect(X0, 31, 3, G - 31, "wood", 3); s.rect(X1 - 3, 31, 3, G - 31, "wood", 1)
    # the sign
    s.rect(D - 58, 9, 116, 34, "wood", 0); s.rect(D - 56, 11, 112, 30, "ink", 0); s.rect(D - 58, 9, 116, 1, "wood", 4); s.rect(D - 58, 42, 116, 1, "wood", 2)
    for i, ch in enumerate("SEBAS"):
        for j, row in enumerate(FONT[ch]):
            for k, c in enumerate(row):
                if c == "1": s.rect(D - 30 + i * 12 + k * 2, 19 + j * 2, 2, 2, "glow", 3 if j < 3 else 2, True)
    # windows first, the awning hangs in front of them
    for x in (102, 260):
        s.rect(x - 4, 73, 74, 46, "wood", 0); s.rect(x - 3, 74, 72, 1, "wood", 3); s.rect(x, 77, 66, 38, "glow", 2, True); s.rect(x, 77, 66, 14, "glow", 3, True); s.rect(x + 10, 80, 46, 6, "glow", 4, True)
        for q in range(0, 66, 2): s.rect(x + q, 91 + (q // 2) % 2, 1, 1, "glow", 3, True)
        for side in (0, 1):
            for j in range(38):
                w = 9 - j // 6; xx = x if not side else x + 66 - w; s.rect(xx, 77 + j, w, 1, "red", 3, True); s.rect(xx + (2 if not side else w - 3), 77 + j, 1, 1, "red", 2, True); s.rect(xx + (5 if not side else w - 6), 77 + j, 1, 1, "red", 4, True)
        s.rect(x + 32, 77, 2, 38, "wood", 1); s.rect(x, 91, 66, 2, "wood", 1); s.rect(x - 6, 116, 78, 3, "wood", 3); s.rect(x - 6, 118, 78, 2, "wood", 1)
    # left: the shape that always sits there. right: his clock (the film lights it)
    for j, w in enumerate((5, 8, 9, 10, 10, 10, 9, 8, 5)): s.rect(114 - w // 2, 97 + j, w, 1, "wood", 3, True)
    s.rect(110, 106, 8, 2, "wood", 3, True); s.rect(108, 107, 13, 8, "wood", 3, True); s.rect(107, 109, 15, 6, "wood", 3, True)
    s.rect(272, 98, 36, 17, "wood", 0, True); s.rect(272, 98, 36, 1, "wood", 3, True); s.rect(274, 100, 32, 14, "ink", 0, True)
    # the door
    s.rect(D - 21, 71, 42, G - 71, "wood", 0); s.rect(D - 19, 73, 38, 1, "wood", 3); s.rect(D - 17, 75, 34, G - 75, "wood", 2); s.rect(D - 17, 75, 1, G - 75, "wood", 3); s.rect(D + 15, 75, 2, G - 75, "wood", 1); s.rect(D - 12, 79, 24, 20, "glow", 2, True); s.rect(D - 12, 79, 24, 6, "glow", 3, True); s.rect(D - 1, 79, 2, 20, "wood", 1); s.rect(D - 12, 88, 24, 2, "wood", 1)
    s.rect(D - 12, 105, 24, 28, "wood", 1); s.rect(D - 11, 106, 22, 26, "wood", 2); s.rect(D - 12, 132, 24, 1, "wood", 3); s.rect(D + 11, 103, 3, 3, "glow", 3); s.rect(D - 25, G - 2, 50, 5, "pave", 3); s.rect(D - 25, G - 2, 50, 1, "pave", 4); s.rect(D - 15, G - 3, 30, 2, "red", 2)
    for x in (186, 242): s.rect(x - 1, 78, 3, 2, "metal", 1); s.rect(x - 3, 80, 7, 11, "metal", 0); s.rect(x - 2, 82, 5, 8, "glow", 4, True); s.rect(x - 1, 83, 2, 6, "glow", 5, True)
    # the awning: broad stripes, a round hem, its shadow on the wall
    for i in range(0, X1 - X0, 16):
        m = "red" if (i // 16) % 2 == 0 else "cream"; v = 3 if m == "red" else 4; w = min(16, X1 - X0 - i)
        for j in range(17): s.rect(X0 + i, 44 + j, w, 1, m, v + (j < 3) - (j > 11))
        s.rect(X0 + i, 44, 1, 17, m, v - 1); s.rect(X0 + i + 1, 61, w - 2, 3, m, v - 1); s.rect(X0 + i + 3, 64, w - 6, 1, m, v - 1); s.rect(X0 + i, 65, w, 4, "wood", 0)
    s.rect(X0, 43, X1 - X0, 1, "wood", 0)
    # bulbs on a wire
    for i in range(X0 + 8, X1 - 6):
        k = (i - X0 - 8) / (X1 - X0 - 14); y = round(42 + 48 * k * (1 - k)); s.pixel(i, y, "ink", 0)
        if (i - X0) % 22 == 10: s.rect(i - 1, y + 1, 3, 1, "ink", 0); s.rect(i - 1, y + 2, 3, 4, "glow", 4, True); s.pixel(i, y + 3, "glow", 5, True)
    # two pots, the bench by the wall, ivy on the corners
    for x in (178, 250):
        for a in (-60, -35, -12, 14, 38, 62): t = math.radians(a); [s.rect(round(x + math.sin(t) * d), round(131 - math.cos(t) * d), 2 if d < 11 else 1, 2, "leaf", 1 if d < 8 else 2 if d < 13 else 3) for d in range(3, 17)]
        s.rect(x - 7, 131, 15, 3, "red", 3); s.poly([(x - 6, 134), (x + 6, 134), (x + 4, 143), (x - 4, 143)], "red", 2); s.rect(x - 5, 134, 2, 8, "red", 3)
    s.rect(98, 124, 56, 5, "wood", 3); s.rect(98, 124, 56, 1, "wood", 5); s.rect(98, 131, 56, 4, "wood", 2); s.rect(96, 137, 60, 4, "wood", 3); s.rect(96, 137, 60, 1, "wood", 5); s.rect(100, 141, 4, 6, "wood", 0); s.rect(148, 141, 4, 6, "wood", 0)
    leaves(88, 60, 7, 24, 46); leaves(343, 54, 7, 26, 46)
    # the notice board, the tree behind it
    s.rect(AT["board"] + 42 - 30, 90, 9, 52, "wood", 1); leaves(396, 66, 26, 24, 150); B = AT["board"]
    s.rect(B - 25, 118, 4, 30, "wood", 1); s.rect(B + 21, 118, 4, 30, "wood", 1); s.rect(B - 29, 90, 58, 34, "wood", 1); s.rect(B - 27, 92, 54, 30, "wood", 2); s.poly([(B - 33, 90), (B - 26, 82), (B + 26, 82), (B + 33, 90)], "red", 2); s.rect(B - 33, 89, 66, 2, "red", 1); s.rect(B - 26, 82, 52, 1, "red", 4)
    for x, y, w, h in ((-22, 95, 13, 13), (-6, 94, 14, 11), (11, 96, 12, 14), (-19, 111, 14, 9), (-2, 108, 11, 13)): s.rect(B + x, y, w, h, "paper", r.choice((2, 3, 3))); s.rect(B + x + w // 2, y + 1, 2, 2, "red", 4); [s.rect(B + x + 2, y + q, w - 5, 1, "paper", 0) for q in range(4, h - 1, 3)]
    for x in range(X0, X1, 3): (s.rect(x, G - 1 - r.randrange(3), 3, 2, "leaf", r.choice((1, 2, 2, 3))) if r.random() < .55 and abs(x - D) > 26 else None)
    # ------------------------------------------------ the ground
    s.rect(0, G + 3, W, 3, "pave", 2); s.rect(0, G + 3, W, 1, "pave", 3); s.rect(0, G + 5, W, 2, "pave", 0)
    for x in range(0, W, 23): s.rect(x, G + 3, 1, 2, "pave", 1)
    s.rect(0, ROAD, W, NEAR - ROAD, "road", 1)
    for _ in range(120): s.rect(r.randrange(W), ROAD + 1 + r.randrange(NEAR - ROAD - 3), r.choice((2, 3, 5)), 1, "road", r.choice((0, 2, 2)))
    for x in range(-10, 310, 52): s.rect(x, ROAD + 7, 28, 1, "paper", 1)
    for q, y in enumerate((147, 150, 153, 157)): s.rect(AT["zebra"] - q * 2, y, 62 + q * 2, 2, "paper", 2); [s.rect(AT["zebra"] - q * 2 + r.randrange(60), y, 2, 1, "road", 2) for _ in range(5)]
    s.rect(0, NEAR, W, H - NEAR, "pave", 1); s.rect(0, NEAR - 1, W, 1, "ink", 0); s.rect(0, NEAR, W, 2, "pave", 3)
    for j, (y, h) in enumerate(((NEAR + 2, 5), (NEAR + 7, 6), (NEAR + 13, 7))):
        for x in range(-10 + j * 11, W, 26): v = r.choice((1, 2, 2, 2)); s.rect(x, y, 25, h - 1, "pave", v); s.rect(x, y, 23, 1, "pave", v + 1); (s.rect(x + r.randrange(14), y + 2, 6, 1, "pave", v - 1) if r.random() < .5 else None)
    L = AT["lamp"]; F = FEET - 2
    if front:
        # near: the bench over the sea, the lamp, the box, a drum, the corner of the stall
        N = AT["bench"]; s.rect(N - 28, 148, 56, 5, "wood", 2); s.rect(N - 28, 148, 56, 1, "wood", 4); s.rect(N - 30, 157, 60, 5, "wood", 2); s.rect(N - 30, 157, 60, 1, "wood", 4); [s.rect(N + x, 153, 4, 17, "wood", 1) for x in (-25, 21)]; s.rect(N - 27, 169, 54, 2, "pave", 0)
        s.rect(327, 150, 15, 22, "metal", 1); s.rect(327, 150, 3, 22, "metal", 3); s.rect(327, 150, 15, 2, "metal", 3); s.rect(327, 158, 15, 1, "metal", 0); s.rect(327, 165, 15, 1, "metal", 0); s.rect(329, 160, 9, 3, "red", 2)
        T = AT["stall"]; s.rect(T + 2, 114, 3, 40, "wood", 1)
        for i in range(0, 48, 12): m = "red" if i // 12 % 2 == 0 else "cream"; [s.rect(T - 4 + i, 102 + j, 12, 1, m, 3 - (j > 9)) for j in range(13)]; s.rect(T - 3 + i, 115, 10, 3, m, 2)
        s.rect(T, 140, 40, 7, "wood", 3); s.rect(T, 140, 40, 1, "wood", 5); s.rect(T, 147, 40, 22, "red", 2); s.rect(T, 147, 2, 22, "red", 3); s.rect(T, 153, 40, 1, "red", 1); s.rect(T + 6, 158, 34, 5, "paper", 2); s.rect(T + 10, 166, 16, 9, "metal", 0); s.rect(T + 8, 128, 26, 12, "cloth", 1); s.rect(T + 8, 128, 26, 2, "cloth", 2)
        s.rect(L - 1, F - 68, 4, 66, "metal", 0); s.rect(L, F - 68, 1, 64, "metal", 2); s.rect(L - 3, F - 9, 8, 9, "metal", 0); s.rect(L - 2, F - 9, 2, 8, "metal", 2); s.rect(L - 5, F - 1, 12, 2, "metal", 0); [s.rect(L - 2, F - y, 6, 2, "metal", 1) for y in (62, 34)]
        s.poly([(L - 7, F - 82), (L + 9, F - 82), (L + 6, F - 68), (L - 4, F - 68)], "metal", 0); s.poly([(L - 5, F - 81), (L + 7, F - 81), (L + 4, F - 69), (L - 2, F - 69)], "glow", 3, True); s.poly([(L - 3, F - 79), (L + 5, F - 79), (L + 3, F - 70), (L - 1, F - 70)], "glow", 5, True); s.rect(L + 1, F - 81, 1, 12, "glow", 2, True); s.poly([(L - 9, F - 82), (L + 1, F - 88), (L + 11, F - 82)], "metal", 0); s.rect(L - 8, F - 83, 18, 1, "metal", 2); s.rect(L - 5, F - 68, 13, 2, "metal", 0)
        B = AT["box"] - 10; y = F - 47
        s.rect(B - 1, y + 5, 22, 33, "ink", 0); s.rect(B, y + 4, 20, 2, "ink", 0); s.rect(B + 2, y, 16, 4, "ink", 0); s.rect(B, y + 6, 20, 31, "red", 2); s.rect(B + 1, y + 3, 18, 3, "red", 2); s.rect(B + 3, y + 1, 14, 2, "red", 3); s.rect(B + 16, y + 6, 4, 31, "red", 3); s.rect(B + 18, y + 7, 1, 28, "red", 4); s.rect(B, y + 6, 4, 31, "red", 1); s.rect(B - 1, y + 9, 22, 2, "red", 1); s.rect(B + 7, y + 9, 14, 1, "red", 4)
        s.rect(B + 4, y + 13, 13, 4, "ink", 0); s.rect(B + 4, y + 12, 13, 1, "red", 4); s.rect(B + 4, y + 17, 13, 1, "red", 3); s.rect(B + 5, y + 21, 11, 8, "paper", 2); s.rect(B + 7, y + 23, 7, 1, "paper", 0); s.rect(B + 7, y + 25, 5, 1, "paper", 0); s.rect(B + 8, y + 37, 5, 9, "metal", 0); s.rect(B + 9, y + 37, 1, 8, "metal", 2); s.rect(B + 4, y + 45, 13, 3, "metal", 0); s.rect(B + 5, y + 45, 11, 1, "metal", 2)
    # ------------------------------------------------ light: his lamp, his windows, then the dark at the ends
    s.light(L, F - 75, 92, 2.4, 1.0); s.light(L, F + 2, 84, 3.0, 4.2)
    for x in (135, 293): s.light(x, 96, 54, 1.5, 1.2); s.light(x, 144, 40, 1.4, 3.2)
    for x in (186, 242): s.light(x, 86, 24, 1.3)
    s.light(D, 26, 62, 1.0, 1.6); s.light(D, 52, 130, .8, 4.5)
    # the frame closes in on him: a step darker at both ends and in the sky
    yy, xx = np.mgrid[0:H, 0:W]; s.lamp = s.lamp - np.clip((np.abs(xx - 200) - 118) / 70, 0, 1) * 1.1
    return s, s.render()
def wet(s, im, n=6):
    """The road again, upside down, in pieces that move."""
    out = []; a = np.array(im).astype(int); hot = lambda c: c[0] * 2 + c[1] > 300; HH = NEAR - 1 - ROAD
    for f in range(n):
        t = Image.new("RGBA", (W, HH))
        for y in range(HH):
            src = G - 4 - int(y * 6.2)
            for x in range(W):
                u = min(W - 1, max(0, x + round(math.sin(f / n * 6.283 + y * 1.1 + x * .02) * (0.6 + y * .12)))); c = a[max(0, src), u]
                if hot(c) and (y + (u // 5) + f // 2) % 4: t.putpixel((x, y), tuple(int(v * (.8 - y * .02)) if i < 3 else 255 for i, v in enumerate(c)))
        out.append(t.quantize(24, dither=Image.Dither.NONE).convert("RGBA"))
    v = Image.new("RGBA", (W, HH * n)); [v.paste(q, (0, HH * i)) for i, q in enumerate(out)]; return v
if __name__ == "__main__":
    out = Path(__file__).parent; s, full = street(); _, im = street(False); w = wet(s, im); d = np.array(full); d[(d == np.array(im)).all(-1)] = 0; near = Image.fromarray(d); near.save(out / "front.png"); im.save(out / "street.png"); w.save(out / "wet.png"); print(w.size)
    show = im.copy(); show.alpha_composite(w.crop((0, 0, W, NEAR - 1 - ROAD)), (0, ROAD)); show.alpha_composite(near); from walk import walk, post; from PIL import ImageOps
    show.alpha_composite(ImageOps.mirror(post[4]), (171 - 26, FEET - 57)); show.alpha_composite(ImageOps.mirror(walk[0]), (290, FEET - 57)); print(inspect(im)); print(iterate(show, out / "iterations", "street", 3))
