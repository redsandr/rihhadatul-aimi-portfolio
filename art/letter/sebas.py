"""Sebas, small: big head, two-pixel eyes, hair in clumps."""
import math, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / ".claude/skills/pixel-art/engine"))
from px import *

C = {"K": "#120d1c", "h": "#1d1830", "H": "#322b4b", "i": "#5d587f", "R": "#e08a4a", "r": "#a8543f",
     "s": "#a85a50", "S": "#dd9873", "L": "#f7cb9c", "e": "#1b1022", "m": "#8d4247",
     "c": "#1b1729", "C": "#2b263d", "D": "#454059", "t": "#6f6b86", "T": "#a6a2b6", "w": "#e8e4d8",
     "p": "#1a1626", "P": "#2a2639", "b": "#120d1a", "B": "#3a2a35"}
HEAD = """
.......KKKKKK..K......
....KKKhhhhhhKKhK.....
...KhhhHHHhhhhhhhKK...
..KhhHHiiHhhhHHhhhhK..
.KhhHiiHHhhhhHiiHhhK..
.KhhHiHhhhhKhhHiHhhhK.
KhhhHHhhhhKhKhhHHhhhK.
KhhhhhhhhKSLKhhhhhhhK.
KhhhhhhhKSSLLKhhhhhhK.
.KhhhhhKSSSLLLKhhhhhK.
.KhhKhhKSSSLLLLKhhhK..
KhhKSShKKKSLLKKKLKhK..
.KhKsSshSSSLLLLLLKK...
..KhKshsSeSLLLeLLK....
..KhhKhsSeSLLLeLLK....
...KKhKssSSSLLLLLK....
.....KKssSSSSLLLK.....
......KsssSmmmSK......
.......KKssSSKK.......
""".strip("\n").split("\n")
TORSO = """
.......KKssSSKK.......
....KKDDKtTtKDDK......
....KCCCDKwTwKDCK.....
...KCCCCCDKwKDCCRK....
...KCCCCCCKTKCCCRK....
..KcCCKCCCKKCCCCRK....
..KcCCKCCCCKCCCCrK....
..KcCCKcCCCKCCCCrK....
..KcCCCKCCCKCCCCRK....
...KcCCCKCCKCCCCrK....
...KcCCCCKDDDCCCrK....
...KKcCCCKCCCCCCDK....
...KcKKKKCCCKCCCDK....
...KccCCCCCCKCCCrK....
...KccCCCCCKCCCCCDK...
..KcccCCCCCKCCCCCDK...
..KccCCCCCCKCCCCCDK...
""".strip("\n").split("\n")
def legs(a, b, up=0):
    """a: near foot, b: far foot, each (dx, lift)."""
    im = Image.new("RGBA", (30, 14))
    def leg(hx, foot, col, light):
        fx, lift = foot
        for y in range(0, 10 - lift):
            k = y / (9 - lift)
            bend = math.sin(k * math.pi) * (1.5 if lift else 0)
            x = round(hx + (fx) * k + bend)
            for i in range(5): im.putpixel((max(0, min(29, x + i)), y), rgb(C["K"] if i in (0, 4) else (light if i == 3 else col)) + (255,))
        x, y = round(hx + fx), 10 - lift
        for j, row in enumerate(["KBBBK..", "KbbbBBK", "KKKKKKK"]):
            for i, ch in enumerate(row):
                if ch in C and 0 <= x + i < 30 and y + j < 14: im.putpixel((x + i, y + j), rgb(C[ch]) + (255,))
    leg(14, b, C["p"], C["p"]); leg(9, a, C["p"], C["P"])
    return im
STEPS = [((6, 0), (-7, 1)), ((3, 0), (-5, 3)), ((0, 0), (-1, 4)), ((-4, 0), (4, 2)), ((-6, 1), (5, 0)), ((-5, 3), (2, 0)), ((-1, 4), (-1, 0)), ((4, 2), (-4, 0))]
BOB = [1, 1, 0, 0, 1, 1, 0, 0]
def body(leg, bob=0, head=(0, 0), torso=TORSO, tilt=0):
    return composite((34, 54), (leg, 2, 38), (sprite(torso, C), 2, 23 + bob), (sprite(HEAD, C), 3 + head[0], 4 + bob + head[1]))
walk = [body(legs(*s), b) for s, b in zip(STEPS, BOB)]
def twice(im):
    """Scale2x: bigger, without inventing a single colour."""
    a = np.pad(np.array(im), ((1, 1), (1, 1), (0, 0)), mode="edge")
    e, u, d, l, r = a[1:-1, 1:-1], a[:-2, 1:-1], a[2:, 1:-1], a[1:-1, :-2], a[1:-1, 2:]
    eq = lambda p, q: (p == q).all(-1)[..., None]
    out = np.zeros((e.shape[0] * 2, e.shape[1] * 2, 4), np.uint8)
    ok = ~eq(u, d) & ~eq(l, r)
    out[0::2, 0::2], out[0::2, 1::2] = np.where(ok & eq(l, u), l, e), np.where(ok & eq(u, r), r, e)
    out[1::2, 0::2], out[1::2, 1::2] = np.where(ok & eq(l, d), l, e), np.where(ok & eq(d, r), r, e)
    return Image.fromarray(out)
def bust(eyes=0, bob=0):
    head = [list(r) for r in HEAD]
    for y in (13, 14): head[y][9], head[y][14] = "S", "L"
    im = composite((60, 70), (twice(sprite(TORSO, C)), 4, 38), (twice(sprite(["".join(r) for r in head], C)), 6, bob))
    put = lambda rows, x, y: im.alpha_composite(sprite(rows, {**C, "o": "#6b3a34", "g": "#fff4d8"}), (x, y + bob))
    E = [["KKKKK.", ".Keeg.", ".Keee.", ".Kooe.", "..KK.."], ["......", "sKKKKs", ".Keee.", ".Kooe.", "..KK.."], ["......", "......", "K...K.", ".KKK..", "......"]][eyes]
    put(E, 23, 25); put([r.replace("s", "S") for r in E], 32, 25)
    # what there is room for now: a nose, tired eyes, locks, the chain
    put([".s", "ss"], 29, 31); put(["sss"], 24, 31)
    put(["K....", ".K...", ".hK..", "..hK.", "..hK.", "...K."], 21, 15); put(["....K", "...K.", "..Kh.", ".Kh..", ".K..."], 32, 17)
    # hair is locks: a dark seam, and the light only on top of each one
    for seam in ([(25, 5), (22, 8), (19, 12), (17, 17), (16, 22)], [(19, 4), (15, 8), (12, 13), (11, 19), (12, 25)], [(31, 5), (35, 9), (38, 14), (40, 20)], [(38, 5), (42, 10), (44, 16), (45, 22)], [(28, 3), (27, 8), (25, 13)]):
        for (x0, y0), (x1, y1) in zip(seam, seam[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            for q in range(n + 1): im.putpixel((round(x0 + (x1 - x0) * q / n), round(y0 + (y1 - y0) * q / n) + bob), rgb(C["K"]) + (255,))
    for x, y, rows in ((14, 9, ["..Hi", ".HiH", "HiH.", "HH.."]), (21, 6, ["..HH", ".Hii", "HiH.", "H..."]), (32, 5, ["Hi..", "HiiH", ".HiH", "..HH"]), (39, 8, ["H..", "iH.", "HiH", ".Hi", "..H"]), (13, 20, ["H.", "HH", ".H", ".H"]), (42, 21, ["H", "H", "H"])): put(rows, x, y)
    for x, y, rows in ((4, 14, ["KK.", "Khh", ".KK"]), (3, 27, [".KK", "Khh", "KKh"]), (47, 23, ["KK.", "hhK", "KK."]), (22, -2 - bob if bob < 0 else 0, ["..KK", ".Khh", "Khhh"]), (9, 34, ["hhK", "Khh", ".KK"])): put(rows, x, y)
    # lamp on the hair, broken, and on the cheek
    for x, y in ((41, 4), (42, 5), (43, 6), (46, 11), (47, 12), (48, 13), (48, 14)): im.putpixel((x, y + bob), rgb(C["R"]) + (255,))
    # lapels and the chain
    im.alpha_composite(sprite(["KDK.........KDK", "KDDK.......KDDK", ".KDDK.....KDDK.", ".KDDDKtTTtKDDK.", "..KDDDwTTwKDDK.", "...KDDKwwKDDK..", "....KDKTTKDK...", ".....KDKKDK....", "......KKKK....."], C), (17, 40))
    return im
# -- the letter. arm: list of (x, y) from shoulder to wrist, then the paper
def armed(joints, paper=None, head=(0, 0), hand=True):
    im = body(legs((1, 0), (-1, 0)), 0, head, torso=PLAIN)
    big = Image.new("RGBA", (50, 54)); big.paste(im, (0, 0))
    def seg(a, b, w, col):
        n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1]), 1))
        for q in range(n + 1):
            x, y = round(a[0] + (b[0] - a[0]) * q / n), round(a[1] + (b[1] - a[1]) * q / n)
            for i in range(w):
                for j in range(w): big.putpixel((x + i, y + j), rgb(C[col]) + (255,))
    for a, b in zip(joints, joints[1:]): seg((a[0] - 1, a[1] - 1), (b[0] - 1, b[1] - 1), 6, "K")
    for a, b in zip(joints, joints[1:]): seg(a, b, 4, "c")
    for a, b in zip(joints, joints[1:]): seg((a[0] + 1, a[1]), (b[0] + 1, b[1]), 2, "C")
    x, y = joints[-1]
    if paper:
        rows, dx, dy = paper; big.alpha_composite(sprite(rows, {**C, "q": "#fbf3df", "Q": "#cfc6bd", "x": "#a5302f", "z": "#8f8a9c"}), (x + dx, y + dy))
    if hand: big.alpha_composite(sprite(["KKKK.", "KSLLK", "KsSSK", ".KKK."], C), (x + 1, y))
    return big
PLAIN = [r for r in TORSO]
for y, row in {5: "..KccCCCCCCKCCCCrK....", 6: "..KccCCCCCCKCCCCDK....", 7: "..KccCCCCCCKCCCCDK....", 8: "..KccCCCCCCKCCCCrK....", 9: "...KccCCCCCKCCCCDK....", 10: "...KccCCCCCCKCCCDK....", 11: "...KccCCCCCCKCCCDK....", 12: "...KccCCCCCCKCCCDK...."}.items(): PLAIN[y] = row
FLAT = ["KKKKKKKKKKK", "KqqqqqqqxqK", "KqzzzqqqqqK", "KQQQQQQQQQK", "KKKKKKKKKKK"]
TIP = ["..KK....", ".KqqKK..", "KqqqqqKK", "KQqqqxqK", ".KKQqqqK", "...KKKK."]
S0 = (8, 28)
post = [body(legs((1, 0), (-1, 0)), 0), armed([S0, (7, 34), (13, 36)], (["KKK", "KqK", "KqK"], 3, 1)), armed([S0, (8, 34), (16, 33)], (TIP, 3, -2), (0, 1)), armed([S0, (8, 34), (16, 32)], (TIP, 3, -2), (0, 1)),
        armed([S0, (12, 32), (21, 30)], (FLAT, 3, 0)), armed([S0, (14, 31), (25, 29)], (FLAT, 3, 0)), armed([S0, (14, 31), (25, 29)]), armed([S0, (10, 34), (16, 37)]), armed([S0, (7, 34), (8, 39)])]
post[0] = (lambda b: (b.paste(post[0], (0, 0)), b)[1])(Image.new("RGBA", (50, 54)))
if __name__ == "__main__":
    out = Path(__file__).parent
    print(inspect(walk[0])); print(iterate(sheet(walk[:4]), out / "iterations", "walk", 8)); print(iterate(sheet(post), out / "iterations", "post", 3)); print(iterate(sheet([bust(0), bust(1), bust(2)]), out / "iterations", "bust", 6))
