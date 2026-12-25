"""The nine guests, drawn from scratch in the town's style after looking at
what makes each of them recognisable. One head is defined once, at portrait
size, and the small figure wears the same head."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "letter"))
import face as F, walk as M
from face import *
from feat import features
from walk import limb, down, key, foot, GROUND
MAN = [(36, 28), (56, 20), (74, 28), (76, 44), (75, 56), (73, 63), (68, 70), (62, 75), (56, 75.5), (48, 72), (40, 65), (36, 56), (35, 44)]
WIDE = [(36, 28), (56, 20), (75, 28), (77, 44), (77, 58), (75, 67), (69, 74), (62, 78), (55, 78), (47, 75), (39, 67), (36, 57), (35, 44)]
SOFT = [(36, 28), (56, 20), (74, 28), (76, 44), (74.5, 55), (70, 64), (64, 71), (59, 73.5), (52, 71.5), (44, 65), (38, 56), (35, 45)]
CHILD = [(36, 30), (56, 22), (75, 30), (78, 46), (76, 57), (70, 65), (61, 69.5), (51, 69), (42, 63), (36, 54)]
LOOK = {  # jaw, lids, brow, nose, mouth: nobody shares a set
 "ciri": ([(36, 28), (56, 20), (74, 28), (77, 45), (76, 54), (71, 62), (65, 70), (60, 74.5), (55, 73), (45, 65), (38, 57), (35, 45)], "sharp", "arch", "small", "firm"),
 "theresa": ([(36, 28), (56, 20), (74, 28), (77, 46), (76.5, 56), (72, 65), (65, 71.5), (57, 73), (49, 70), (41, 63), (36, 55), (35, 45)], "soft", "gentle", "small", "smile"),
 "sebastian": ([(36, 28), (56, 20), (75, 28), (77, 44), (77, 58), (76, 67), (71, 75), (64, 79), (55, 79), (47, 75), (39, 67), (36, 57), (35, 44)], "stern", "heavy", "broken", "grim"),
 "andrew": ([(36, 28), (56, 20), (73, 28), (75, 44), (74, 57), (71, 66), (65, 73), (59, 77), (54, 76), (46, 70), (39, 61), (36, 54), (35, 44)], "droop", "worried", "straight", "flat"),
 "ashley": ([(36, 28), (56, 20), (74, 28), (77, 46), (75, 55), (69, 63), (62, 70), (58, 72.5), (53, 71), (45, 65), (38, 57), (35, 46)], "doll", "arch", "small", "smirk"),
 "fran": (CHILD, "round", "worried", "button", "child"),
 "cahara": ([(36, 28), (56, 20), (74, 28), (76, 44), (76, 56), (73, 66), (68, 74), (62, 78), (56, 77), (48, 72), (40, 65), (36, 56), (35, 44)], "sharp", "flat", "straight", "rogue"),
 "guts": ([(36, 28), (56, 20), (76, 28), (78, 44), (78, 60), (76, 70), (70, 78), (63, 81), (54, 80), (46, 75), (39, 67), (36, 57), (35, 44)], "stern", "angry", "broken", "scowl"),
 "tenma": ([(36, 28), (56, 20), (73, 28), (75, 44), (74.5, 57), (71, 67), (65, 75), (59, 78), (54, 76.5), (46, 70), (39, 62), (36, 54), (35, 44)], "droop", "worried", "straight", "sad"),
}
G = {}
def guest(id, **k): G[id] = k
guest("ciri", skin=("#e8bda4", "#c98f7c", "#94605a", "#f7d9c4"), hair=("#6f6866", "#a39b96", "#c4bcb6", "#dcd5cf", "#f3eeea"), iris=("#2d6b45", "#5fb878"), lips="#a8605c", shape=SOFT, lash=True,
  back=[[(24, 30), (18, 44), (21, 58, 1), (30, 50)]], bun=(19, 21, 11),
  front=[(60, 8), (48, 7), (36, 11), (27, 19), (22, 30), (22, 42), (27, 48), (33, 44), (37, 38), (44, 32), (53, 28), (62, 25), (70, 28), (75, 35), (77, 42), (80, 48, 1), (84, 38), (84, 28), (80, 18), (72, 11)],
  mass=[([(56, 12), (42, 14), (32, 24), (28, 40)], 9), ([(66, 12), (76, 16), (80, 26), (80, 38)], 6)], lines=[([(60, 10), (46, 12), (34, 20), (27, 34)], 1.7), ([(62, 14), (52, 17), (42, 24), (36, 34)], 1.6), ([(30, 14), (20, 12), (12, 16), (10, 22)], 1.6), ([(68, 12), (76, 18), (80, 28), (80, 38)], 1.5)],
  over=[([(58, 14), (46, 24), (39, 42), (44, 64)], 5), ([(70, 14), (81, 30), (82, 48), (76, 66)], 5), ([(52, 12), (44, 20), (36, 30), (36, 48)], 4)], shine=((34, 21), (39, 17), (45, 15), (74, 19)),
  marks=lambda o: ([o.put(mask(lock([(73, 46), (72, 52), (71, 58), (69, 64)], 2)), "#b8736a")]),
  coat=("#a9a08f", "#d8cfbd", "#efe7d8", "#fbf6ea"), wear="blouse", over_=("#33241f", "#4e372c", "#72523c", "#94704e"), legs=("#221c22", "#332a30", "#4a3e42"), boots=("#33241d", "#6b4a36"), tall=True, bare=True, sword="back")
guest("theresa", skin=("#e2ad8c", "#c1826a", "#8b554b", "#f3cbaa"), hair=("#2e1d1a", "#4a3026", "#634233", "#7e573f", "#a17450"), iris=("#40543a", "#7d9a64"), lips="#b06055", shape=SOFT, lash=True,
  back=[[(26, 40), (20, 50), (26, 60), (32, 54)]], bun=(20, 58, 10),
  front=[(60, 7), (46, 7), (33, 12), (23, 22), (19, 36), (21, 49), (26, 53), (31, 46), (37, 44), (41, 36), (50, 29), (61, 25, 1), (69, 30), (75, 38), (77, 47), (82, 50), (87, 40), (87, 26), (78, 12)],
  mass=[([(56, 12), (40, 18), (30, 30), (27, 46)], 10), ([(66, 12), (78, 20), (82, 32), (82, 44)], 7)], lines=[([(61, 9), (61, 13), (61, 17), (61, 21)], 1.8), ([(60, 14), (46, 18), (34, 28), (30, 42)], 1.7), ([(62, 14), (72, 20), (79, 32), (81, 44)], 1.6), ([(14, 52), (20, 54), (22, 60), (18, 66)], 1.8)], over=[([(58, 20), (46, 28), (40, 40), (41, 54)], 3.6)], shine=((32, 25), (37, 21), (43, 18), (72, 20), (77, 25)), band="#d8cbb2",
  coat=("#2f211f", "#4a332c", "#664839", "#80604a"), wear="apron", over_=("#8d7f6c", "#b9ab92", "#d6c9ae", "#ece1c8"), legs=("#2f211f", "#3d2a26", "#4a332c"), boots=("#241a1a", "#4a3430"), dress=True, under=("#b9b2a2", "#ddd6c6"))
guest("sebastian", skin=("#cf9674", "#a86c55", "#744840", "#e4b08c"), hair=("#120e12", "#1f181a", "#2e2422", "#42332d", "#5e4a3e"), iris=("#241a18", "#4a352b"), lips="#7f4e44", shape=WIDE, heavy=True, stubble="#ab7a60",
  back=[[(26, 36), (20, 48), (24, 58), (31, 52)]],
  front=[(62, 6), (48, 5), (34, 9), (25, 18), (21, 31), (24, 46), (29, 48), (33, 43), (34, 34), (40, 28), (50, 26), (57, 21), (66, 25), (72, 24), (76, 33), (78, 44), (83, 36), (85, 23), (77, 11)],
  mass=[([(60, 10), (44, 11), (33, 20), (29, 36)], 11), ([(68, 10), (78, 15), (81, 25), (80, 36)], 6)], lines=[([(66, 20), (52, 12), (38, 16), (28, 30)], 1.8), ([(58, 22), (48, 18), (38, 22), (31, 36)], 1.7), ([(70, 20), (72, 12), (78, 18), (80, 32)], 1.6)], over=[([(56, 13), (66, 17), (70, 26), (65, 39)], 4.6), ([(60, 12), (72, 16), (76, 26), (73, 35)], 4)], shine=((33, 19), (38, 15), (44, 12), (50, 11), (74, 15)),
  coat=("#8f8878", "#bdb5a2", "#d9d2be", "#ece6d4"), wear="vest", over_=("#231a1a", "#3a2b27", "#523d34", "#6b5143"), legs=("#1f1a1c", "#33292a", "#473a37"), boots=("#1a1416", "#3d2b26"), rolled=True, tie="#5b2028", broad=1.5)
guest("andrew", skin=("#e6cfb4", "#bfa08c", "#8a6c66", "#f4e3cc"), hair=("#0c0a10", "#15121a", "#211d28", "#322c3a", "#4d4656"), iris=("#2e7a3c", "#74d06c"), lips="#8a5f58", shape=MAN, tired=True,
  back=[[(26, 40), (15, 52), (19, 62), (12, 70, 1), (30, 66), (36, 56)]],
  front=[(58, 5), (44, 5), (30, 11), (20, 22), (13, 28, 1), (17, 36), (10, 44, 1), (17, 48), (15, 56, 1), (24, 53), (28, 47), (34, 46), (38, 58, 1), (42, 48), (47, 43), (50, 49, 1), (55, 38), (61, 45, 1), (65, 36), (71, 46, 1), (75, 39), (78, 54, 1), (82, 47), (88, 52, 1), (87, 40), (94, 34, 1), (88, 24), (80, 12), (70, 6)],
  mass=[([(54, 8), (38, 14), (28, 28), (32, 44)], 10), ([(60, 10), (52, 20), (47, 30), (49, 42)], 8), ([(68, 9), (80, 18), (84, 32), (80, 46)], 8)], lines=[([(58, 8), (44, 12), (32, 26), (36, 48)], 1.8), ([(60, 9), (52, 18), (50, 30), (53, 40)], 1.8), ([(64, 9), (66, 20), (68, 30), (66, 38)], 1.8), ([(68, 8), (82, 16), (86, 32), (78, 48)], 1.7)], shine=((30, 24), (36, 21), (43, 20), (56, 19), (72, 19), (79, 23)),
  coat=("#0f0d13", "#1a171f", "#28242e", "#3b3642"), wear="turtle", over_=None, legs=("#3a3842", "#55525e", "#74717c"), boots=("#2d2b33", "#8d8a92"), ripped=True)
guest("ashley", skin=("#ead3ba", "#c5a492", "#8f6e6b", "#f7e7d3"), hair=("#0c0a10", "#15121a", "#221d29", "#352e3e", "#564c60"), iris=("#a83f82", "#ec8ccb"), lips="#8d4a55", shape=SOFT, lash=True, smirk=True,
  back=[[(26, 20), (10, 42), (12, 58), (3, 72), (9, 84), (3, 97, 1), (18, 94), (34, 101, 1), (40, 60)], [(78, 30), (92, 46), (88, 62), (97, 76), (90, 88), (95, 100, 1), (78, 94), (74, 60)]],
  front=[(58, 5), (40, 6), (26, 14), (18, 28), (13, 44), (17, 56), (12, 68, 1), (24, 64), (31, 52), (34, 44), (39, 53, 1), (43, 43), (50, 47, 1), (55, 38), (62, 46, 1), (67, 37), (74, 47, 1), (77, 56), (82, 68, 1), (87, 56), (91, 44), (88, 24), (78, 11)],
  mass=[([(52, 8), (34, 14), (24, 32), (24, 54)], 11), ([(60, 10), (50, 20), (45, 30), (46, 42)], 8), ([(68, 9), (82, 20), (86, 38), (82, 58)], 8)], lines=[([(58, 8), (40, 12), (28, 30), (28, 54)], 1.8), ([(60, 9), (50, 18), (46, 30), (47, 42)], 1.8), ([(63, 9), (62, 20), (62, 30), (59, 40)], 1.8), ([(67, 8), (82, 18), (86, 36), (80, 58)], 1.7)], shine=((28, 26), (33, 23), (40, 20), (54, 19), (64, 19), (74, 20), (80, 25)),
  coat=("#0f0d13", "#1b1820", "#2a2530", "#403947"), wear="scoop", over_=None, legs=("#2c2a34", "#45434f", "#605d6a"), boots=("#17141a", "#383340"), shorts=True, choker=True, slim=True)
guest("fran", skin=("#f1dccb", "#d0ad9e", "#997a76", "#fbeee2"), hair=("#3a211a", "#5c3625", "#784a2f", "#96623d", "#bd8653"), iris=("#33677f", "#7ec2dc"), lips="#b0706a", shape=CHILD, lash=True, big=True,
  back=[[(28, 40), (16, 54), (16, 70), (26, 73), (36, 66)]],
  front=[(58, 6), (40, 7), (26, 15), (18, 30), (14, 48), (15, 63), (21, 70, 1), (32, 69), (37, 60, 1), (36, 44), (44, 42), (56, 40), (68, 40), (75, 42), (77, 56), (80, 66, 1), (89, 64), (92, 48), (89, 27), (76, 11)],
  mass=[([(52, 9), (34, 16), (24, 34), (25, 60)], 13), ([(60, 10), (54, 20), (52, 28), (52, 38)], 12), ([(68, 10), (82, 22), (86, 40), (84, 58)], 8)], lines=[([(56, 8), (40, 14), (32, 28), (32, 44)], 1.7), ([(60, 9), (48, 20), (45, 30), (45, 40)], 1.7), ([(62, 9), (62, 20), (63, 30), (63, 38)], 1.7), ([(66, 9), (80, 20), (84, 40), (82, 60)], 1.7)], shine=((26, 27), (31, 24), (37, 22), (46, 21), (55, 21), (64, 21), (73, 22), (80, 26)),
  coat=("#a8761f", "#d9a83a", "#f0c95c", "#fbe292"), wear="dress", over_=None, legs=("#17141a", "#e9e4dc", "#ffffff"), boots=("#33201b", "#6b4030"), dress=True, short=True, striped=True, bow="#3f8f6a", child=True)
guest("cahara", skin=("#dcc0ab", "#b18d7f", "#7c5d5a", "#efd9c6"), hair=("#22222a", "#363741", "#4b4d58", "#666975", "#8f929c"), iris=("#33302f", "#6b645c"), lips="#8f625a", shape=MAN, tired=True,
  back=[[(26, 36), (12, 50), (18, 60), (9, 68, 1), (24, 70), (34, 60)]],
  front=[(60, 6), (44, 5), (30, 10), (19, 21), (12, 33), (8, 46, 1), (16, 49), (12, 59, 1), (22, 59), (28, 49), (33, 45), (36, 52, 1), (39, 38), (45, 31), (50, 38, 1), (54, 28), (60, 22), (67, 31, 1), (70, 25), (76, 36), (78, 50, 1), (84, 56, 1), (88, 43), (95, 35, 1), (89, 22), (76, 9)],
  mass=[([(56, 9), (38, 12), (26, 26), (20, 46)], 10), ([(60, 11), (48, 16), (40, 26), (38, 40)], 7), ([(68, 10), (82, 18), (87, 32), (84, 46)], 8)], lines=[([(60, 8), (42, 10), (28, 24), (22, 48)], 1.8), ([(62, 10), (48, 16), (40, 26), (36, 42)], 1.8), ([(64, 12), (74, 14), (82, 28), (82, 46)], 1.8)], shine=((26, 24), (31, 20), (37, 17), (44, 15), (72, 15), (79, 20)),
  coat=("#33211c", "#563729", "#7a5038", "#9d6d4a"), wear="cuirass", over_=("#33211c", "#563729", "#7a5038", "#9d6d4a"), legs=("#1f1a1e", "#2f282c", "#443a3c"), boots=("#1a1416", "#3a2a26"), bare=True, tall=True, sash="#6e2a2c")
guest("guts", skin=("#c98f6e", "#a06650", "#6d423c", "#dda684"), hair=("#0c0a0f", "#15131a", "#221f29", "#343040", "#5a566a"), iris=("#1a1416", "#3f302b"), lips="#7f4e44", shape=WIDE, heavy=True, oneeye=True,
  back=[[(26, 34), (16, 44, 1), (23, 48), (20, 58, 1), (32, 54)]],
  front=[(60, 2, 1), (54, 7), (46, 0, 1), (43, 8), (33, 4, 1), (32, 12), (20, 12, 1), (23, 21), (12, 25, 1), (20, 31), (14, 40, 1), (22, 41), (25, 50), (30, 46), (34, 38), (41, 40, 1), (45, 29), (51, 37, 1), (57, 26), (63, 33, 1), (68, 26), (74, 36, 1), (78, 45), (83, 38), (92, 35, 1), (87, 27), (96, 18, 1), (86, 17), (89, 6, 1), (78, 10), (75, 1, 1), (68, 7)],
  mass=[([(50, 10), (36, 14), (28, 26), (28, 42)], 9), ([(68, 10), (80, 16), (84, 28), (80, 38)], 7)], lines=[([(56, 10), (42, 13), (32, 24), (30, 42)], 1.8), ([(58, 10), (52, 16), (47, 24), (45, 32)], 1.8), ([(62, 9), (62, 16), (64, 22), (63, 30)], 1.8), ([(68, 9), (78, 15), (83, 26), (80, 40)], 1.7)], shine=((30, 20), (36, 17), (72, 16), (79, 21)), streak=[([(60, 12), (52, 17), (47, 25), (51, 37)], 7)],
  marks=lambda o: ([o.put(mask(lock([(48, 57), (56, 55), (64, 56), (71, 55)], 2)), "#9a6150"), o.put(mask(lock([(47, 62), (44, 65), (43, 67), (43, 70)], 2)), "#9a6150")]),
  coat=("#0d0c11", "#16141b", "#211e28", "#322d3b"), wear="cloak", over_=("#24252f", "#3d404c", "#5d626f", "#8f95a0"), legs=("#1a1a22", "#2e3039", "#4b4e59"), boots=("#24252f", "#6d727e"), tall=True, broad=2.4, sword="huge", iron=True)
guest("tenma", skin=("#e0b492", "#ba836a", "#85594f", "#f1cfae"), hair=("#120e12", "#1f1819", "#2f2524", "#443530", "#665045"), iris=("#241a18", "#50392d"), lips="#96635a", shape=MAN, tired=True,
  back=[[(26, 22), (14, 44), (13, 66), (19, 80), (26, 77), (33, 84, 1), (38, 58)], [(80, 32), (90, 50), (89, 70), (84, 80, 1), (76, 72), (75, 56)]],
  front=[(60, 5), (44, 5), (30, 11), (20, 24), (15, 44), (15, 60), (20, 72, 1), (28, 60), (33, 47), (37, 56), (43, 68, 1), (44, 50), (50, 34), (61, 18, 1), (67, 30), (72, 41), (76, 56), (81, 70, 1), (87, 58), (91, 42), (88, 22), (76, 9)],
  mass=[([(54, 8), (36, 16), (26, 34), (24, 56)], 11), ([(59, 11), (48, 22), (42, 36), (41, 54)], 8), ([(68, 10), (82, 22), (86, 40), (82, 58)], 9)], lines=[([(60, 8), (42, 14), (32, 30), (29, 54)], 1.8), ([(60, 11), (50, 20), (42, 34), (39, 52)], 1.8), ([(62, 10), (74, 22), (80, 38), (79, 58)], 1.8), ([(66, 8), (82, 18), (87, 34), (86, 52)], 1.7)], shine=((29, 25), (34, 22), (41, 20), (48, 18), (68, 18), (75, 20), (81, 25)),
  coat=("#1c1a18", "#2d2a26", "#413c35", "#5a5347"), wear="jacket", over_=("#a39c8e", "#cfc8b8", "#e6dfd0", "#f5f0e4"), legs=("#2b2420", "#43382f", "#5a4c3f"), boots=("#1a1416", "#3a2a24"))

def arc(p, w):
    m = np.zeros(F.SIZE[::-1], bool); yy, xx = np.indices(m.shape)
    for i in range(61):
        t = i / 60; u = 1 - t; x, y = (u ** 3 * p[0][q] + 3 * u * u * t * p[1][q] + 3 * u * t * t * p[2][q] + t ** 3 * p[3][q] for q in (0, 1)); m |= (xx + .5 - x) ** 2 + (yy + .5 - y) ** 2 <= (w / 2) ** 2
    return m
def bun(k):
    x, y, r = k["bun"]; h = k["hair"]; b = Pic(); b.shape([(x + math.cos(a / 10 * 6.283) * (r + (a % 3 == 0)), y + math.sin(a / 10 * 6.283) * (r - (a % 4 == 1))) for a in range(10)], h[1]); w = b.a[..., 3] > 0
    b.put(mask(spline([(x - r, y - 1), (x - 2, y + 2), (x + r, y + 3), (x + 4, y + r + 2), (x - 5, y + r + 1)])) & w, h[0])
    for j, (c, q) in enumerate(((h[2], 3.4), (h[3], 1.8))): b.put(arc([(x - r * .8, y + 2), (x - r * .7, y - r), (x + r * .6, y - r), (x + r * .8, y + 1)], q) & w, c)
    b.put(arc([(x - r * .5, y + r * .4), (x - 2, y - r * .5), (x + r * .6, y - 2), (x + r * .3, y + r * .7)], 1.5) & w, h[0]); b.put(arc([(x - r * .2, y + r * .5), (x, y - 1), (x + r * .4, y), (x + r * .2, y + r * .6)], 1.7) & w, h[2]); b.grow(K); return b
def eye_rows(k, eyes):
    big = k.get("big"); l, r = EYES[eyes]; col = {"k": K, "w": "#efe2d6", "i": k["iris"][0], "I": k["iris"][1], "d": k["skin"][1]}
    return l, r, col
def bust(id, eyes=0):
    k = G[id]; F.SIZE[:] = [100, 100]; SK_, SD_, SDD_, SL_ = k["skin"]; h0, h1, h2, h3, h4 = k["hair"]; o = Pic(); c0, c1, c2, c3 = k["coat"]; w = k["wear"]; v = k["over_"] or k["coat"]
    big = k.get("broad", 0) * 3
    # ---- hair behind
    b = Pic()
    for p in k["back"]: b.shape(p, h0)
    m = b.a[..., 3] > 0; b.put(mask(lock([(20, 40), (14, 56), (18, 70), (12, 84)], 5)) & m, h1); b.line(K); b.grow(K)
    if k.get("bun"): b.over(bun(k))
    # ---- shoulders
    sh = [(-4 - big, 101, 1), (0 - big, 94), (12 - big, 86), (30, 79), (44, 76), (66, 77), (80 + big, 83), (92 + big, 91), (97 + big, 101, 1)]
    if k.get("slim") or k["shape"] is SOFT: sh = [(6, 101, 1), (8, 94), (17, 88), (32, 81), (44, 78), (66, 79), (78, 85), (87, 92), (91, 101, 1)]
    if k.get("child"): sh = [(16, 101, 1), (18, 94), (26, 88), (36, 83), (46, 80), (64, 80), (74, 86), (82, 93), (84, 101, 1)]
    t = Pic(); body = mask(spline(sh)); skin_top = w in ("scoop", "blouse", "cuirass")
    t.put(body, SK_ if skin_top else c1); far = mask(spline([(-8, 101, 1), (-4, 92), (12, 85), (24, 82), (18, 92), (16, 101, 1)])) & body; t.put(far, SD_ if skin_top else c0)
    def on(p, c, soft=True): t.put(mask(spline(p) if soft else p) & body, c)
    f = Pic(); f.shape([(34, 58, 1), (57, 72), (59, 81), (57, 90, 1), (48, 87), (35, 79, 1)], SD_); f.shape([(35, 60, 1), (56, 74, 1), (56, 80), (48, 78), (38, 71)], SDD_); f.grow(K)
    if k.get("child"): f = Pic(); f.shape([(43, 60, 1), (57, 66), (58, 84, 1), (45, 84, 1)], SD_); f.shape([(43, 62, 1), (57, 68, 1), (57, 74), (44, 72)], SDD_); f.grow(K)
    collar = Pic()
    if w == "blouse":
        on([(-9, 101, 1), (0, 88), (16, 86), (30, 91), (44, 97), (60, 97), (72, 90), (90, 88), (99, 101, 1)], c2); on([(-9, 101, 1), (2, 90), (14, 89), (12, 101, 1)], c1); on(lock([(20, 78), (22, 90), (28, 97), (34, 103)], 6), v[1], False); on(lock([(22, 78), (24, 90), (30, 97), (36, 103)], 2), v[3], False); on([(76, 92), (88, 92), (92, 101, 1), (78, 101, 1)], c3)
    elif w == "scoop": on([(4, 101, 1), (6, 92), (18, 87), (28, 92), (44, 98), (60, 98), (72, 91), (84, 89), (94, 101, 1)], c1); on([(4, 101, 1), (6, 93), (16, 90), (18, 101, 1)], c0); on([(70, 95), (80, 91), (86, 101, 1), (72, 101, 1)], c2)
    elif w == "cuirass":
        on([(24, 101, 1), (22, 86), (32, 79), (40, 88), (52, 93), (62, 88), (68, 78), (78, 86), (78, 101, 1)], c1); on([(24, 101, 1), (23, 88), (31, 81), (32, 101, 1)], c0); on([(60, 92), (70, 82), (76, 88), (75, 101, 1), (62, 101, 1)], c2); on(lock([(33, 81), (38, 92), (50, 97), (52, 101)], 2), c0, False); on(lock([(68, 80), (66, 90), (58, 96), (54, 101)], 2), c0, False); [t.put(mask([(x, y), (x + 2, y), (x + 2, y + 2), (x, y + 2)]) & body, "#c9a56a") for x, y in ((35, 90), (43, 96), (64, 91))]
    elif w == "apron":
        on([(30, 101, 1), (31, 84), (40, 80), (44, 92), (52, 95), (60, 90), (66, 80), (73, 86), (74, 101, 1)], v[2]); on([(30, 101, 1), (31, 86), (37, 82), (39, 101, 1)], v[1]); on(lock([(40, 81), (44, 93), (58, 96), (66, 81)], 3), v[3], False); on([(44, 80, 1), (47, 91), (52, 93), (57, 89), (62, 80, 1)], k["under"][1]); on([(47, 80, 1), (50, 88), (56, 87), (60, 80, 1)], SK_)
    elif w == "dress":
        on([(36, 82), (44, 90), (54, 92), (62, 88), (66, 82), (64, 78), (40, 78)], "#f6efe2"); on([(66, 86), (74, 90), (78, 101, 1), (66, 101, 1)], c2); on([(20, 101, 1), (22, 92), (30, 88), (30, 101, 1)], c0)
        collar.shape([(52, 91), (43, 86), (42, 94), (44, 98)], k["bow"]); collar.shape([(54, 91), (63, 86), (64, 94), (61, 98)], k["bow"]); collar.shape([(50, 89), (56, 89), (56, 95), (50, 95)], "#5fb08a"); collar.grow(K)
    elif w == "vest":
        on([(24, 101, 1), (28, 84), (38, 79), (46, 101, 1)], v[1]); on([(24, 101, 1), (28, 86), (32, 84), (32, 101, 1)], v[0]); on([(66, 79), (74, 84), (78, 101, 1), (60, 101, 1)], v[2]); on([(80, 86), (92, 92), (96, 101, 1), (82, 101, 1)], c2)
        collar.shape([(49, 85, 1), (55, 85, 1), (57, 90, 1), (56, 101, 1), (49, 101, 1), (48, 90, 1)], k["tie"], False); collar.shape([(34, 75, 1), (39, 80, 1), (50, 87, 1), (42, 93, 1), (32, 82, 1)], c2, False); collar.shape([(60, 77, 1), (66, 75, 1), (68, 82, 1), (61, 92, 1), (54, 86, 1)], c3, False); collar.grow(K)
    elif w == "turtle": on([(70, 82), (84, 88), (90, 101, 1), (76, 101, 1)], c2); collar.shape([(33, 73, 1), (46, 80), (58, 80, 1), (61, 86, 1), (48, 89), (32, 82, 1)], c1); collar.shape([(48, 81), (58, 81, 1), (60, 86, 1), (50, 88)], c2); [collar.put(mask(lock([(x, 76 + i), (x, 79 + i), (x, 82 + i), (x, 86 + i)], 1.6)), c0) for i, x in enumerate((37, 42, 47))]; collar.grow(K)
    elif w == "jacket":
        on([(34, 78), (66, 78), (62, 101, 1), (42, 101, 1)], v[2]); on([(35, 78), (44, 82), (46, 101, 1), (40, 101, 1)], v[1]); on([(48, 82, 1), (58, 82, 1), (53, 94, 1)], SK_, False)
        collar.shape([(33, 75, 1), (38, 81, 1), (46, 101, 1), (22, 101, 1), (26, 83, 1)], c2, False); collar.shape([(61, 78, 1), (67, 76, 1), (75, 84, 1), (79, 101, 1), (60, 101, 1)], c2, False); collar.shape([(66, 79, 1), (72, 85, 1), (75, 99, 1), (68, 99, 1)], c3, False); collar.shape([(35, 74, 1), (42, 80, 1), (50, 86, 1), (44, 92, 1), (36, 82, 1)], v[2], False); collar.shape([(60, 78, 1), (64, 76, 1), (66, 82, 1), (60, 91, 1), (55, 85, 1)], v[3], False); collar.grow(K)
    elif w == "cloak":
        on([(36, 101, 1), (38, 84), (66, 84), (64, 101, 1)], v[1]); on([(52, 88), (64, 86), (63, 101, 1), (52, 101, 1)], v[2]); on(lock([(38, 94), (48, 98), (56, 98), (64, 94)], 2), v[3], False)
        collar.shape([(26, 72, 1), (34, 80), (48, 88), (44, 101, 1), (6, 101, 1), (12, 84)], c1); collar.shape([(62, 80), (70, 73, 1), (84, 84), (96, 101, 1), (62, 101, 1)], c1); collar.shape([(66, 82), (72, 78), (82, 86), (88, 101, 1), (72, 101, 1)], c2); collar.shape([(27, 74, 1), (36, 82), (46, 89), (42, 94), (28, 86)], c2); collar.grow(K)
    t.a[..., :][~body] = 0; t.grow(K)
    if skin_top: g = f.a[..., 3] > 0; yy = np.indices(g.shape)[0]; f.a[g & (yy > 80)] = 0; edge = (f.a[..., :3] == rgb(K)).all(-1) & (yy > 77) & (np.indices(g.shape)[1] > 38) & (np.indices(g.shape)[1] < 57); f.a[edge] = 0; low = (f.a[..., 3] > 0) & (yy > 79) & ~(f.a[..., :3] == rgb(K)).all(-1); f.put(low, SK_)
    # ---- ear, face
    e = Pic(); e.shape([(27, 48), (31, 46), (35, 49), (36, 58), (33, 61), (29, 58), (26, 53)], SK_); e.shape([(29, 50), (32, 50), (33, 55), (31, 57), (29, 54)], SDD_); e.grow(K)
    h = Pic(); h.shape(LOOK[id][0], SK_); face_ = h.a[..., 3] > 0; man = k["shape"] in (MAN, WIDE); h.put(mask(spline([(33, 44), (43, 47), (43, 56), (50, 64), (58, 75), (54, 82), (44, 74), (36, 62)] if man else [(33, 44), (40, 47), (41, 57), (47, 65), (54, 72), (50, 78), (38, 68), (34, 56)])) & face_, SD_)
    if man: h.put(mask(lock([(78, 56), (73, 60), (72, 66), (68, 74)], 4.5)) & face_, SD_); h.put(mask(lock([(46, 57), (50, 63), (54, 68), (59, 75)], 1.6)) & face_, SDD_ if id in ("guts", "sebastian") else SD_)
    if not man:
        for x, w_ in ((43, 6), (72, 4)): h.a[59, x : x + w_] = rgb("#dd8f7c") + (255,); h.a[60, x + 1 : x + w_ - 1] = rgb("#dd8f7c") + (255,)
    if k.get("stubble"): h.put(mask(spline([(36, 58), (43, 62), (51, 65), (58, 65.5), (66, 65), (74, 60), (77, 66), (66, 80), (50, 80), (38, 70)])) & face_, k["stubble"]); h.put(mask(spline([(36, 58), (42, 62), (46, 69), (54, 77), (46, 77), (38, 68)])) & face_, SD_)
    if w != "x": h.put(mask(spline([(x, y + 4) if len(q) == 2 else (x, y + 4, 1) for q in k["front"] for x, y in [q[:2]]])) & face_, SD_)
    h.grow(K, 2)
    # ---- hair in front
    a = Pic(); a.shape(k["front"], h1); wh = a.a[..., 3] > 0
    ins = lambda q, c: a.put(mask(q) & wh, c)
    ins(spline([(24, 12), (32, 12), (26, 26), (25, 40), (29, 60), (8, 76), (2, 40), (12, 20)]), h0)
    for p, q in k["mass"]: ins(lock(p, q), h2)
    for p, q in k["lines"]: ins(lock(p, q), h0 if h1 != h0 else K)
    for x, y in k["shine"]: a.a[y : y + 4, x : x + 2][wh[y : y + 4, x : x + 2]] = rgb(h3) + (255,); a.a[y + 1 : y + 3, x][wh[y + 1 : y + 3, x]] = rgb(h4) + (255,)
    if k.get("band"): q = arc([(21, 36), (30, 10), (76, 6), (88, 36)], 4.2); a.put(q & wh, k["band"]); a.put(q & ~np.roll(q, -1, 0) & wh, "#a3947c")
    a.line(K); a.grow(K)
    for p, q in k.get("over", []): s = Pic(); s.shape(lock(p, q), h2, False); s.grow(K if k["hair"][1] < "#30" else h0); a.over(s)
    for p, q in k.get("streak", []): s = Pic(); s.shape(lock(p, q), "#d9dae2", False); s.grow(K); a.over(s)
    for q in (b, t, f): o.over(q)
    if k.get("choker"): o.put(mask(lock([(33, 71), (42, 78), (52, 81), (60, 80)], 4, .1, .9)), K); o.put(mask(spline([(51, 82), (54, 82), (54, 85), (51, 85)])), "#b9b4bd")
    o.over(collar)
    for q in ((h, e) if id != "ashley" else (h,)): o.over(q)
    if k.get("marks"): k["marks"](o)
    shp, lids, brow, nose, mouth = LOOK[id]; pale = k["hair"][1] > "#90"
    features(o, lock, mask, {"lids": lids, "brow": brow, "nose": nose, "mouth": mouth, "skin": k["skin"], "iris": k["iris"], "lips": k["lips"], "dark": "#5b3336" if not k["shape"] is SOFT else "#6d2f38", "line": K, "browcol": k["hair"][0] if not pale else "#6f6866", "oneeye": k.get("oneeye"), "low": 69 if shp[8][1] > 77 else 67 if not k["shape"] is SOFT else 65}, eyes)
    o.over(a); return o.image()
BW, BH = 72, 72
def figure(id, l, r, la, ra, sway=0, eyes=0, lean=0, nod=0):
    """The same skeleton as Sebas; clothes, build and head from the guest."""
    k = G[id]; F.SIZE[:] = [BW, BH]; ch = k.get("child"); u = .8 if ch else 1; br = k.get("broad", 0); tall = 1.6 if id == "guts" else .6 if id == "sebastian" else 0
    c, v, leg_, bt, sk, w = k["coat"], k["over_"] or k["coat"], k["legs"], k["boots"], k["skin"], k["wear"]
    M.S1, M.S2, M.S3 = (leg_ if not k.get("shorts") else (sk[1], sk[0], sk[3])); M.B0, M.B1 = bt; M.TH, M.CA = 8 * u + tall / 2, 7.6 * u + tall / 2
    p = Pic(); gy = BH - 5; hy = gy - max(foot(*l), foot(*r)); hx = 33; top = hy - (15.5 + tall) * (u if ch else 1); sx = hx + lean; hw = 5.6 + br * .7 - (.9 if k["shape"] is SOFT else 0) - (1 if ch else 0)
    # what hangs behind him or her
    if w == "cloak": q = Pic(); q.shape([(sx - 6, top), (sx + 5, top), (hx + 9, hy + 9), (hx + 7 - sway, gy - 3, 1), (hx + 2 - sway, gy - 6), (hx - 3 - sway, gy - 2, 1), (hx - 9 - sway * 1.6, gy - 6), (hx - 13 - sway * 2, gy - 3, 1), (hx - 11, hy)], c[0]); q.grow(K); p.over(q)
    if k.get("sword") == "back": blade(p, (sx + 11, hy + 5), (sx - 10.5, top - 7), 2.4, 5)
    if k.get("sword") == "huge": blade(p, (sx + 16, hy + 14), (sx - 13, top - 9), 6.8, 8)
    def arm(sh, a1, a2, near):
        n1, n2 = 6.6 * u, 6.2 * u; e = down(sh, a1, n1); h = down(e, a2, n2); q = Pic(); bare = w in ("cuirass",); fat = 1 + br * .14 - (.12 if k["shape"] is SOFT or ch else 0); g = bt if k.get("bare") else None
        cc = (c[2] if near else c[0]) if not bare else (sk[0] if near else sk[1]); lt = c[3] if not bare else sk[3]
        if w == "vest": cc, lt = (c[1], c[2]) if near else (c[0], c[1])
        if w == "apron": cc, lt = (c[1], c[2]) if near else (c[0], c[1])
        if k.get("iron") and not near: cc, lt = v[2], v[3]
        q.put(limb(down(e, a2, n2 - .4), down(e, a2, n2 + 2.8 * u), 3 * u, 3.1 * u), (sk[0] if near else sk[1]) if not (k.get("iron") and not near) else v[3]); q.grow(K); s_ = Pic()
        s_.put(limb(sh, e, 5 * fat, 4.6 * fat), cc); fore = cc
        if k.get("rolled"): fore = sk[0] if near else sk[1]
        if w == "apron": fore = k["under"][1] if near else k["under"][0]
        if id == "ciri" or id == "cahara": fore = "#4e372c" if near else "#33241f"
        if ch: fore = sk[0] if near else sk[1]
        s_.put(limb(e, h, 4.5 * fat, (3.5 if k.get("rolled") or ch else 4.2) * fat), fore)
        if k.get("rolled"): s_.put(limb(down(e, a2, -.6), down(e, a2, 1), 5.2 * fat, 5.2 * fat), cc)
        s_.grow(K)
        if near: s_.put(limb((sh[0] + 1.1, sh[1]), (e[0] + 1, e[1] - .6), 1.7, 1.4), lt)
        p.over(q); p.over(s_)
    arm((sx + 2.2 + br * .6, top + 2.2), *la, False)
    legs = lambda: (M.leg(p, (hx + .9 + br * .3, hy), *l, False), M.leg(p, (hx - .7 - br * .3, hy), *r, True))
    legs()
    if k.get("tall") or k.get("striped"):   # boots to the knee; striped stockings
        for (t, kn), near, ox in ((l, False, .9 + br * .3), (r, True, -.7 - br * .3)):
            kp = down((hx + ox, hy), t, M.TH); an = down(kp, t - kn, M.CA); q = Pic()
            if k.get("tall"): q.put(limb(down(kp, t - kn, 1), an, 5.6, 4.6), bt[1] if near else bt[0]); q.put(limb(down(kp, t - kn, .4), down(kp, t - kn, .9), 5.8, 5.8) & ~limb(down(kp, t - kn, 2.2), an, 7, 6), "#8a6448" if near and id != "guts" else bt[0] if not near else "#8f95a0"); q.grow(K)
            else:
                m = limb((hx + ox, hy), kp, 5.2, 4.6) | limb(kp, an, 4.4, 3.8); yy = np.indices(m.shape)[0]; q.put(m, leg_[0]); q.put(m & (yy % 4 < 2), leg_[1] if near else "#a9a4a0"); q.grow(K)
            keep = Pic(); keep.over(q); p.over(keep)
        if k.get("striped"):
            for (t, kn), near, ox in ((l, False, .9), (r, True, -.7)): kp = down((hx + ox, hy), t, M.TH); an = down(kp, t - kn, M.CA); q = Pic(); tt = math.radians(M.pitch(t, kn)); cs, sn = math.cos(tt), math.sin(tt); q.put(mask([(an[0] + x * cs + y * sn, an[1] - x * sn + y * cs) for x, y in ((-2.6, -3), (2, -3), (2.8, 0), (5, .9), (5.2, 2.8), (-2.8, 2.8))]), bt[1] if near else bt[0]); q.grow(K); p.over(q)
    # the body
    b = Pic(); hem = {"jacket": 3.4, "cloak": 3, "turtle": 1.6, "vest": 1, "cuirass": 5.2, "blouse": 1.4, "scoop": 0}.get(w, 0)
    if k.get("dress"):
        e = gy - 5.5 if not k.get("short") else hy + 3; fl = 10.5 if not k.get("short") else 9; b.shape([(sx - hw, top + 1), (sx - 2, top - 1), (sx + 3.4, top - 1), (sx + hw, top + 1.5), (hx + 4.4, hy - 6), (hx + fl - sway, e, 1), (hx, e + 1.2), (hx - fl - sway, e, 1), (hx - 5, hy - 6)], c[1])
    else: b.shape([(sx - hw, top + 1), (sx - 2, top - 1), (sx + 3.4, top - 1), (sx + hw + .4, top + 1.6), (hx + (5 if k["shape"] is SOFT else 5.8 + br * .3), hy - 5), (hx + 6 + br * .2 - sway * .3, hy + hem, 1), (hx - 6 - br * .2 - sway * .6, hy + hem, 1), (hx - (4.8 if k["shape"] is SOFT else 5.8 + br * .3), hy - 5)], c[1] if w != "cuirass" else c[1])
    m = b.a[..., 3] > 0; on = lambda q, col: b.put(mask(q) & m, col); yy, xx = np.indices(m.shape)
    b.put(m & (xx < sx - hw * .45), c[0]); b.put(m & (xx > sx + hw * .5), c[2])
    if w == "blouse": b.put(m, c[2]); b.put(m & (xx < sx - 2.5), c[1]); on([(sx - 3, top - 2), (sx + 5, top - 2), (sx + 3.6, top + 2.6), (sx, top + 2.8)], sk[0]); b.put(m & (yy > hy - 8), v[1]); b.put(m & (yy > hy - 8) & (xx > sx), v[2]); b.put(m & (np.abs(yy - round(hy - 4)) < 1), v[0]); b.put(m & (np.abs(yy - round(hy - 1)) < 1), v[3]); on(lock([(sx - 6, top), (sx - 1, top + 4), (sx + 2, hy - 9), (sx + 5, hy - 5)], 2.4), v[1])
    if w == "apron":
        ap = mask([(sx - 3.4, top + 1), (sx + 4.4, top + 1), (hx + 5, hy - 6), (hx + 7 - sway, gy - 7), (hx - 5 - sway, gy - 7), (hx - 3.6, hy - 6)]) & m; b.put(ap, v[2]); b.put(ap & (xx < sx - 1), v[1]); b.put(ap & (xx > sx + 3), v[3]); on([(sx - 1.6, top - 1), (sx + 3.6, top - 1), (sx + 2.6, top + 2.6), (sx - .6, top + 2.6)], k["under"][1]); b.put(m & (np.abs(yy - round(hy - 5)) < 1), "#5b3a2c"); b.put(m & (yy == round(hy - 5)) & (xx == round(sx + 2)), "#d9b26a")
        for d in (-2, 2.6): on(lock([(hx + d * .5, hy - 3), (hx + d, hy + 2), (hx + d * 1.2 - sway * .5, hy + 6), (hx + d * 1.5 - sway, gy - 8)], 1.3), v[1])
    if w == "vest": on([(sx - 5, top), (sx - .6, top - 1), (hx + 1.6, hy + 3), (hx - 6, hy + 3)], v[1]); on([(sx - 6, top), (sx - 4, top), (hx - 4, hy + 3), (hx - 8, hy + 3)], v[0]); on([(sx + 3.4, top - 1), (sx + 6.4, top + 1), (hx + 7, hy + 3), (hx + 3, hy + 3)], v[2]); on([(sx - .4, top - 1), (sx + 3, top - 1), (hx + 2.8, hy - 1), (hx + 1.4, hy - 1)], c[2]); on([(sx + .9, top), (sx + 2.3, top), (hx + 2.8, hy - 5), (hx + 1.4, hy - 3)], k["tie"]); b.put(m & (np.abs(yy - round(hy)) < 1), "#1a1214"); b.put(m & (yy == round(hy)) & (xx == round(hx + 2)), "#d9b26a"); on(lock([(sx - 5, top), (sx - 4, top + 4), (sx - 4, top + 8), (sx - 5, hy - 5)], 1.4), "#1a1214")
    if w == "jacket": on([(sx + .4, top - 2), (sx + 4.6, top - 2), (hx + 4, hy + 5), (hx + 1.8, hy + 5)], v[2]); on([(sx + .4, top - 2), (sx + 1.6, top - 2), (hx + 2.8, hy + 5), (hx + 1.8, hy + 5)], v[1]); on([(sx - 1.6, top - 2), (sx + .8, top - 2), (hx + 2, hy + 5), (hx, hy + 5)], c[3]); on([(hx + 1.8, hy - .5), (hx + 4.6, hy - .5), (hx + 4.6, hy + 6), (hx + 2, hy + 6)], leg_[1])
    if w == "scoop": on([(sx - 5, top - 2), (sx + 6, top - 2), (sx + 4, top + 2.6), (sx - 2, top + 2.6)], sk[0]); b.put(m & (yy > hy - 2.5), leg_[1]); b.put(m & (yy > hy - 2.5) & (xx > sx + 1), leg_[2])
    if w == "cuirass": on([(sx - .6, top - 2), (sx + 3.6, top - 2), (sx + 2.6, top + 2), (sx + .8, top + 2)], sk[0]); on(lock([(sx + 1, top + 2), (sx + 1, top + 5), (hx + 1, hy - 5), (hx + 1, hy)], 1.3), c[0]); b.put(m & (yy > hy - 1) & (xx % 3 == 0), c[0]); b.put(m & (np.abs(yy - round(hy - 2)) < 1.5), k["sash"])
    if w == "cloak": on([(sx - 1, top), (sx + 5, top), (hx + 5, hy + 4), (hx - 1, hy + 4)], v[1]); on([(sx + 2, top + 1), (sx + 5, top + 1), (hx + 5, hy - 3), (hx + 2, hy - 3)], v[2]); [b.put(m & (yy == round(hy - q)) & (xx > sx - 1) & (xx < sx + 5), v[0]) for q in (1, 4, 8)]; b.put(m & (np.abs(yy - round(hy)) < 1) & (xx > sx - 1), "#4a3328")
    if w == "turtle": b.put(m & (yy < top + .6), c[2])
    if w == "dress": b.put(m & (yy < top + 1), "#f6efe2")
    if k.get("shorts"):
        for (t, kn), ox in ((l, .9), (r, -.7)): kp = down((hx + ox, hy), t, 4.6); q = Pic(); q.put(limb((hx + ox, hy), kp, 6.6, 6.4), leg_[1]); q.grow(K); p.over(q)
    b.grow(K); p.over(b)
    if w == "dress": q = Pic(); q.put(mask([(sx + 1, top + 1.4), (sx - 2.4, top - .6), (sx - 2.4, top + 3.4)]) | mask([(sx + 1.4, top + 1.4), (sx + 5, top - .6), (sx + 5, top + 3.4)]), k["bow"]); q.grow(K); p.over(q)
    if k.get("ripped"): q = down((hx - .7, hy), r[0], M.TH); p.a[int(q[1]), int(q[0]) - 1 : int(q[0]) + 2] = rgb(sk[0]) + (255,)
    small_head(p, k, sx + 1, top - (9.6 if ch else 10) + nod, eyes)
    if w == "cloak":
        q = Pic(); q.shape([(sx - 8, top + 2), (sx - 4, top - 2), (sx + 1, top + 1.6), (sx - 1, top + 8), (hx - 4, hy + 8, 1), (hx - 8, hy + 5), (hx - 12 - sway, hy + 9, 1), (hx - 10, hy - 2)], c[1]); q.shape([(sx + 3.4, top + 1), (sx + 6, top - 1), (sx + 9, top + 3), (sx + 8.4, hy, 1), (sx + 6, top + 8)], c[1]); mm = q.a[..., 3] > 0; q.put(mask(lock([(sx - 4, top), (sx - 5, top + 6), (hx - 6, hy - 2), (hx - 8, hy + 5)], 2.4)) & mm, c[2]); q.grow(K); p.over(q)
    else: arm((sx - 2.6 - br * .5 + (.6 if k["shape"] is SOFT else 0), top + 2.4), *ra, True)
    return p.image()
def blade(p, a, b, w, guard):
    """From point to pommel, worn across the back."""
    dx, dy = b[0] - a[0], b[1] - a[1]; n = math.hypot(dx, dy); u = (dx / n, dy / n); at = lambda d, s=0: (a[0] + u[0] * d - u[1] * s, a[1] + u[1] * d + u[0] * s); hilt = n - (6 if w < 4 else 9); q = Pic()
    q.put(mask([at(0, 0), at(w, w / 2), at(hilt, w / 2), at(hilt, -w / 2), at(w, -w / 2)]), "#4e372c" if w < 4 else "#6d727e")
    if w > 4: q.put(mask([at(w, w / 2), at(hilt, w / 2), at(hilt, w / 2 - 1.5), at(w, w / 2 - 1.5)]), "#b9bfc9")
    q.put(mask([at(hilt - .7, guard / 2), at(hilt + .8, guard / 2), at(hilt + .8, -guard / 2), at(hilt - .7, -guard / 2)]), "#c9ccd2" if w < 4 else "#3d404c"); q.put(limb(at(hilt + 1), at(n), 1.8, 1.8), "#2e2422"); q.put(limb(at(n), at(n + .6), 2.4, 2.4), "#b9bfc9"); q.grow(K); p.over(q)
def small_head(pic, k, cx, cy, eyes):
    z = .262; at = lambda pts: [(cx + (p[0] - 54) * z, cy + (p[1] - 40) * z, *p[2:]) for p in pts]; h, sk = k["hair"], k["skin"]
    b = Pic(); [b.shape(at(p), h[0]) for p in k["back"]]; b.grow(K)
    if k.get("bun"): x, y, r = k["bun"]; (bx, by), = at([(x, y)]); q = Pic(); q.put(limb((bx, by), (bx + .1, by), r * z * 2.1, r * z * 2.1), h[1]); q.put(limb((bx - .4, by - 1), (bx + .8, by - 1.2), 1.4, 1.4), h[3]); q.grow(K); b.over(q)
    n = Pic(); n.shape(at([(42, 58, 1), (58, 58, 1), (60, 92, 1), (42, 92, 1)]), sk[2], False)
    f = Pic(); f.shape(at(LOOK[next(i for i in G if G[i] is k)][0]), sk[0]); m = f.a[..., 3] > 0
    if k.get("stubble"): f.put(m & (np.indices(m.shape)[0] > cy + 6), k["stubble"])
    f.grow(K); e = Pic(); e.shape(at([(25, 48), (31, 44), (36, 50), (35, 60), (29, 60)]), sk[0]); e.grow(K)
    t = Pic(); t.shape(at(k["front"]), h[1]); w = t.a[..., 3] > 0; t.put(mask(spline(at([(3, 20), (28, 14), (24, 34), (28, 62), (3, 70)]))) & w, h[0])
    for p, q in k["mass"]: t.put(mask(lock(at(p), max(1.9, q * z * .9))) & w, h[3] if k["hair"][1] < "#30" else h[2])
    for p, q in k["lines"][:3]: t.put(mask(lock(at(p), 1.2)) & w, h[0])
    if k.get("band"): t.put(arc(at([(21, 36), (30, 10), (76, 6), (88, 36)]), 1.5) & w, k["band"])
    t.line(K if k["hair"][1] < "#90" else h[0])
    if k["hair"][1] > "#90": t.grow(K)
    for q in (b, n, f): pic.over(q)
    if k is not G["ashley"]: pic.over(e)
    x, y = round(cx), round(cy)
    for j, ex in enumerate((x - 2, x + 3)):
        shut = eyes or (k.get("oneeye") and j == 0)
        if not shut: pic.a[y + 2, ex : ex + 2] = rgb(K) + (255,); pic.a[y + 3 : y + 5, ex + 1] = rgb(k["iris"][0] if k["iris"][0] < "#30" else k["iris"][0]) + (255,); pic.a[y + 3, ex] = rgb("#efe2d6") + (255,)
        else: pic.a[y + 4, ex : ex + 2] = rgb(K) + (255,)
    pic.a[y + 5, x + 2] = rgb(sk[1]) + (255,); pic.a[y + 7, x : x + 3] = rgb(k["lips"]) + (255,); pic.a[y + 5 : y + 8, x - 4] = rgb(sk[1]) + (255,)
    if k is G["ciri"]: pic.a[y + 4 : y + 7, x + 5] = rgb("#b8736a") + (255,)
    if k is G["guts"]: pic.a[y + 5, x : x + 6] = rgb("#9a6150") + (255,)
    pic.over(t)
    for p, q in k.get("streak", []): s = Pic(); s.shape(lock(at(p), 2.4), "#d9dae2", False); pic.over(s)
    for p, q in k.get("over", [])[:2]: s = Pic(); s.shape(lock(at(p), 1.6), h[2], False); pic.over(s)
def walking(id, i):
    a, b = key(i % 8), key((i + 4) % 8); q = .72 if G[id].get("dress") or G[id]["shape"] is SOFT else 1; a, b = (a[0] * q, a[1] * q), (b[0] * q, b[1] * q); s = lambda t: (-t * .85 + 2, -t * .85 + 16 + max(0, -t) * .5)
    return figure(id, b, a, s(b[0]), s(a[0]), sway=.9 * math.sin(i * math.pi / 2), lean=.8)
def standing(id, eyes=0): return figure(id, (3, 2), (-3, 2), (3, 12), (3, 14), eyes=eyes)
if __name__ == "__main__":
    out = Path(__file__).parent; f = [bust(i) for i in G]; s = Image.new("RGBA", (500, 200)); [s.paste(im, (i % 5 * 100, i // 5 * 100)) for i, im in enumerate([face(0)] + f)]
    print(iterate(s, out / "iterations", "guests", 4))
    ids = list(G); walk_ = {id: [walking(id, i / 2) for i in range(16)] for id in ids}; from walk import walk as SW
    # the sheet: a face, and underneath the same person walking
    frames = []; F.SIZE[:] = [100, 100]; seb = face(0)
    for i in range(16):
        c = Image.new("RGBA", (5 * 106 + 6, 2 * 176 + 6), "#2b2733")
        for n, (b, st) in enumerate([(seb, SW[i])] + [(q, walk_[id][i]) for q, id in zip(f, ids)]):
            x, y = 6 + n % 5 * 106, 6 + n // 5 * 176; box = Image.new("RGBA", (100, 170), "#3d3746"); box.paste(Image.new("RGBA", (100, 66), "#4b4456"), (0, 104)); box.alpha_composite(b, (0, 0)); box.paste(Image.new("RGBA", (100, 2), "#2b2733"), (0, 100)); box.alpha_composite(st, (24, 107) if st.width == 52 else (17, 100)); c.paste(box, (x, y))
        frames.append(c.resize((c.width * 2, c.height * 2), 0).convert("RGB"))
    pal = frames[0].quantize(200, dither=Image.Dither.NONE); g = [q.quantize(palette=pal, dither=Image.Dither.NONE) for q in frames]; g[0].save(out / "cast.gif", save_all=True, append_images=g[1:], duration=70, loop=0); frames[0].save(out / "cast.png"); print((out / "cast.gif").stat().st_size // 1024, "KB")
