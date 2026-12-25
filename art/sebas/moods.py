"""What he feels, near: eyes, brows, mouth and how he holds his head. One
feeling is never only a mouth."""
from build import *
R = lambda t: t.strip("\n").split("\n")
LID = {
"open": EYES[0], "down": EYES[1], "half": EYES[2], "shut": EYES[3],
"wide": (R("""
...kkkkkkkk...
.kkkkkkkkkkkk.
kk.wwwwwwwwwk.
..wwwiiiiwww..
..wwwiiiiwww..
..wwwiIIiwww..
...wwiIIiww...
....wwwwww....
.....dddd....."""), R("""
..kkkkkkk.
.kkkkkkkkk
.wwwwwwwwk
..wwiiiww.
..wwiiiww.
..wwiIiww.
..wwiIiww.
...wwwww..
....ddd...""")),
"joy": (R("""
..............
.....kkkkk....
...kkkkkkkkk..
..kkk.....kkk.
.kk.........kk
..............
.....ddddd...."""), R("""
..........
...kkkkk..
.kkkkkkkk.
kkk....kkk
k........k
..........
...dddd...""")),
"soft": (R("""
..kkkkkkkkkk..
.kkkkkkkkkkkkk
kk.wwwiiiiiwk.
...wwwiiiiiw..
...wwwiIIIiw..
....dkkkkkd...
......dddd...."""), R("""
..kkkkkkkk
.kkkkkkkkkk
..wwiiiiwk
..wwiiiiw.
..wwiIIiw.
...dkkkd..
....ddd...""")),
"glare": (R("""
kkk...........
.kkkkkkkk.....
..kkkkkkkkkkk.
...wwwiiikkkkk
...wwwiIIiiwk.
....wwiIIiw...
.....dkkkd...."""), R("""
.......kkk
...kkkkkkk
kkkkkkkkk.
kkiiiiwwk.
kwiIIiww..
.wiIIiw...
..dkkkd...""")),
"plead": (R("""
......kkkkkk..
...kkkkkkkkkk.
.kkkkkkwiiiwkk
kk.wwwiiiiiww.
...wwwigIIiw..
....wwiIIIiw..
.....wiIIIi...
......dddd...."""), R("""
kkkkkk....
kkkkkkkkk.
.wiiiwkkkk
..iiiiiwwk
..igIIiww.
..iIIIiw..
..iIIIi...
...ddd....""")),
"aside": (R("""
..............
..kkkkkkkkkk..
.kkkkkkkkkkkkk
kk.iiiiiwwwkk.
...iIIIiwwww..
....iIIiwww...
.....kkkkk...."""), R("""
..........
..kkkkkkkk
.kkkkkkkkkk
..iiiiwwkk
..iIIiww..
...iIiw...
...kkkk...""")),
"weary": (R("""
..............
..kkkkkkkkkk..
.kkkkkkkkkkkkk
kkkkkkkkkkkkkk
k..wwiIIIiwk..
....kkkkkkk...
...d.......d..
....ddddddd..."""), R("""
..........
..kkkkkkkk
.kkkkkkkkkk
kkkkkkkkkk
..wiIIiwk.
...kkkkk..
..d.....d.
...ddddd..""")),
}
#        x   y
MOUTH = {
"flat": (55, 68, ["mmmmmmmm", "...ddd.."]),
"smile": (54, 66, ["m........m", ".mm....mm.", "...mmmm...", "....dd...."]),
"warm": (55, 67, ["m......m", ".mmmmmm.", "...dd..."]),
"grin": (54, 66, ["mmmmmmmmmm", "mttttttttm", ".moooooom.", "..morrom..", "...mmmm..."]),
"laugh": (53, 65, ["mmmmmmmmmmm", "mtttttttttm", "mtttttttttm", ".mooooooom.", ".mooooooom.", "..morrrom..", "...mrrrm...", "....mmm...."]),
"small": (57, 68, ["mmmm", ".dd."]),
"sad": (55, 68, ["..mmmm..", ".m....m.", "m......m", "..dddd.."]),
"wave": (54, 68, [".mm...mm..", "m..mmm..mm", "...ddd...."]),
"grit": (54, 67, ["..mmmmmm..", ".mttttttm.", "mttmttmttm", ".mmmmmmmm.", "...dddd..."]),
"frown": (54, 68, ["..mmmmmm..", "mm......mm", "...dddd..."]),
"gasp": (57, 66, [".mmm.", "mooom", "mooom", "morrm", ".mmm."]),
"smirk": (54, 66, [".........m", "........mm", "mmmmmmmmm.", "...dddd..."]),
"mid": (56, 67, ["mmmmmm", "moooom", ".mmmm.", "..dd.."]),
"talk": (55, 66, [".mmmmmm.", "mttttttm", "moooooom", ".morrom.", "..mmmm.."]),
"shout": (54, 65, [".mmmmmmmm.", "mttttttttm", "moooooooom", "moooooooom", ".morrrrom.", ".mttttttm.", "..mmmmmm.."]),
"murmur": (57, 67, ["mmmm", "moom", ".mm."]),
}
# lids, brow (inner, outer) left and right, mouth, mid, open, blush, head dx dy, shoulders dy
M = {
"calm": ("open", (0, 0), (0, 0), "flat", "murmur", "mid", 0, 0, 0, 0),
"happy": ("soft", (-1.5, -1), (-2, -1), "smile", "mid", "grin", 1, 0, -1, 0),
"warm": ("soft", (-1, .5), (-1, .5), "warm", "murmur", "mid", 1, 0, 0, 0),
"laughing": ("joy", (-2, -1), (-3, -1), "laugh", "grin", "laugh", 1, 0, -2, -1),
"excited": ("wide", (-3, -3), (-4, -3), "grin", "mid", "laugh", 1, 1, -2, -1),
"shy": ("aside", (-2, 2), (-3, 1.5), "small", "murmur", "mid", 2, -1, 1, -1),
"sad": ("down", (-3, 2.5), (-4, 2), "sad", "murmur", "mid", 0, 0, 2, 1),
"worried": ("plead", (-3, 1.5), (-4, 1.5), "wave", "murmur", "mid", 0, 0, 1, 0),
"scared": ("wide", (-4, 1), (-5, 1), "grit", "murmur", "gasp", 0, -1, 1, -2),
"angry": ("glare", (3.5, -1.5), (3.5, -2), "frown", "mid", "shout", 0, 1, 1, 0),
"smug": ("soft", (1, 0), (-3, -2.5), "smirk", "murmur", "mid", 0, 0, -1, 0),
"surprised": ("wide", (-4, -3), (-5, -3.5), "gasp", "murmur", "gasp", 0, 0, -1, -1),
"curious": ("open", (1, .5), (-4, -3), "small", "murmur", "mid", 0, 1, 0, 0),
"tired": ("weary", (0, 2), (-1, 2), "flat", "murmur", "mid", 0, 0, 1, 1),
}
# it hurts: one eye goes, the teeth meet, the shoulders come up
LID["wince"] = (R("""
..............
..............
...kkkkk......
.....kkkkkk...
.kkkkkkkkkkkk.
...kkkkk......
.....dddd....."""), R("""
..........
......kkkk
...kkkkkk.
kkkkkiiwkk
..wiiIIw..
...kkkkk..
...dddd..."""))
MOUTH["hurt"] = (54, 67, [".mmmmmmmm.", "mttmttmttm", "mttmttmttm", ".mmmmmm...", "...ddd...."])
M["hurt"] = ("wince", (3, -1), (2.5, -1.5), "hurt", "murmur", "grit", 0, -1, 2, -2)
# crying: the lids are full, and the water has already gone
LID["tears"] = (R("""
......kkkkkk..
...kkkkkkkkkk.
.kkkkkkkkkkkkk
kk.wwiiiiiwwk.
...wwigIIiww..
...vWWWvWWWv..
....vvvvvvv..."""), R("""
kkkkkk....
kkkkkkkkk.
.kkkkkkkkk
..iiiiiwwk
..igIIiww.
..WWvWWWv.
...vvvvv.."""))
# cold: the lids come down against the wind
LID["cold"] = (R("""
..............
..kkkkkkkkkk..
.kkkkkkkkkkkkk
kk.kkkkkkkkkk.
...wwiIIIiwk..
....kkkkkkk...
......dddd...."""), R("""
..........
..kkkkkkkk
.kkkkkkkkkk
..kkkkkkkk
..wiIIiwk.
...kkkkk..
....ddd..."""))
# sleepy: nothing left but a slit
LID["drowsy"] = (R("""
..............
..............
...kkkkkkkk...
.kkkkkkkkkkkk.
kkkkkkkkkkkkkk
...kiIIIkkk...
....kkkkk.....
...d.......d..
....ddddddd..."""), R("""
..........
..........
..kkkkkk..
.kkkkkkkkk
kkkkkkkkkk
..kiIIkk..
...kkkk...
..d.....d.
...ddddd.."""))
MOUTH["sob"] = (54, 67, ["...mmmm...", ".mm....mm.", "m.mm.mm..m", "...ddd...."])
MOUTH["sobbing"] = (54, 66, ["..mmmmmm..", ".mttttttm.", "moooooooom", "moorrrroom", "mm.mmmm.mm"])
MOUTH["chatter"] = (54, 67, [".mmmmmmmm.", "mtmtmtmtmm", "mmtmtmtmtm", ".mmmmmmmm.", "...dddd..."])
MOUTH["chatter2"] = (54, 67, [".mmmmmmmm.", "mttmttmttm", "mooooooomm", "mttmttmttm", ".mmmmmmmm."])
MOUTH["yawn"] = (55, 64, ["..mmmm..", ".mttttm.", "moooooom", "moooooom", "moooooom", "moorroom", ".mrrrrm.", "..mmmm.."])
MOUTH["chew"] = (54, 67, ["....mmmmm.", "mmmm.....m", ".....ddd.."])
MOUTH["chew2"] = (54, 67, [".mmmm.....", "m....mmmmm", "..ddd....."])
MOUTH["full"] = (55, 66, ["mmmmmmm.", "moossoom", "mossssom", ".mmmmmm."])
M["crying"] = ("tears", (-4, 3), (-5, 2.5), "sob", "sob", "sobbing", 1, 0, 2, -1)
M["cold"] = ("cold", (-2, 1), (-3, 1), "chatter", "chatter2", "chatter", 0, 0, 1, -3)
M["sleepy"] = ("drowsy", (-2, 1), (-3.5, 0), "small", "murmur", "yawn", 0, -1, 2, 2)
M["eating"] = ("open", (-1.5, -.5), (-2, -1), "chew", "chew2", "full", 0, 0, 0, 0)
def extras(rows, mood, skin, talk=0, dy=0, mx=0):
    """What a feeling leaves on the face besides the features: tears, a red nose, a full cheek."""
    if mood == "crying":
        c = {"T": "#a3cbe0", "W": "#e9f6fc", "e": "#6f9fbd"}
        rows(46, 54, ["TT..", "TWT.", ".TT.", ".TW.", ".TT.", "..TT", "..WT", "..TT", "...T", "..TT", ".TWT", ".TWT", ".eTe"], c); rows(71, 54, ["TT.", "WT.", "TT.", ".T.", "TW.", "TT.", "T..", "TT.", "WT.", "ee."], c)
    if mood == "cold":
        c = {"r": skin[0], "R": skin[1]}
        rows(64, 60, [".rR.", "rRRr", ".rr."], c); rows(43, 59, ["..r.r.r.r", ".r.r.r.r.", "r.r.r.r.."], c); rows(70, 59, ["r.r.r", ".r.r.", "r.r.."], c)
    if mood == "eating": rows(*((43, 62, ["...ll..", "..llll.", ".......", "s......", "ss....s", ".sssss."]) if talk != 1 else (44, 63, ["..lll..", ".......", "s.....s", ".sssss."])), {"l": skin[2], "s": skin[3]})
def breath(o, mood, talk):
    if mood == "cold": o.rows(*(((79, 65, ["..fff..", ".fFFff.", "fFFFFf.", ".ffFff.", "...ff.."]) if talk else (80, 63, [".ff.", "fFFf", ".fFf", "..f."]))), {"f": "#dbe4ef", "F": "#f7fbff"})
COL = {"v": "#bfdff0", "W": "#ffffff", "s": "#8a4a26", "k": K, "w": "#ecd2bf", "i": "#201a26", "I": "#4c3b45", "g": "#d8c4c4", "d": SD, "m": "#7d3f3e", "o": "#4a1f2a", "t": "#ead8c8", "r": "#b45c58"}
def features(o, mood="calm", lid=0, talk=0):
    e, bl, br, rest, mid, wide, red, *_ = M[mood]
    if red:
        for x, y, n in ((45, 60, 7), (69, 60, 5)):
            for j in range(red + 1): o.a[y + j, x + (j & 1):x + n:1 if red == 1 else 1] = rgb("#cf7a63") + (255,)
    name = e if not lid or e in ("joy", "wince") else ("half" if lid == 1 else "shut"); l, r = LID[name]; h = 47 if len(l) > 8 else 48
    o.rows(43, h, l, COL); o.rows(66, h, r, COL)
    for (a, b), side in ((bl, 0), (br, 1)):
        q = [(60, 44.5 + a), (56, 42 + a * .7 + b * .3), (51, 41.5 + a * .3 + b * .7), (46, 44 + b)] if not side else [(66.5, 44 + a), (70, 41.8 + a * .7 + b * .3), (74, 41.5 + a * .3 + b * .7), (77.5, 43.5 + b)]
        o.put(mask(lock(q, 3.4 if mood == "angry" else 2.7)), H0)
    o.rows(64, 57, [".n..", "..n.", "...n", "...n", "..n.", "nnn."], {"n": NOSE}); x, y, rows = MOUTH[(rest, mid, wide)[talk]]; o.rows(x, y, rows, COL); extras(o.rows, mood, ("#c96a55", "#b8503f", "#e3a583", "#a9614d"), talk); breath(o, mood, talk)
def portrait(mood="calm", lid=0, talk=0, air=0):
    dx, dy, sh = M[mood][7:]
    return near(4, 0, lambda o: features(o, mood, lid, talk), (dx, dy), sh - air)
if __name__ == "__main__":
    names = list(M); W = Image.new("RGBA", (8 * 102 + 2, 3 * 102 + 2), "#2b2733"); T = Image.new("RGBA", (len(M) * 52 + 2, 2 * 52 + 2), "#2b2733")
    for i, m in enumerate(names):
        c = Image.new("RGBA", (100, 100), "#6b6679"); c.alpha_composite(portrait(m)); W.paste(c, (2 + i % 8 * 102, 2 + i // 8 * 102))
        for j, k in enumerate(((0, 1), (0, 2))): c = Image.new("RGBA", (100, 100), "#6b6679"); c.alpha_composite(portrait(m, *k)); T.paste(c.crop((36, 34, 86, 84)), (2 + i * 52, 2 + j * 52))
    print(iterate(W, HERE / "iterations", "moods", 2)); print(iterate(T, HERE / "iterations", "lips", 2))
    # the book of faces: one row a feeling; rest, half shut, shut, between, open
    BK = Image.new("RGBA", (500, 100 * len(names)))
    for i, m in enumerate(names): [BK.paste(portrait(m, *k), (j * 100, i * 100)) for j, k in enumerate(((0, 0), (1, 0), (2, 0), (0, 1), (0, 2)))]
    q = BK.quantize(64, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE); BK2 = q.convert("RGBA"); same = (np.asarray(BK2) == np.asarray(BK)).all(); (q if same else BK).save(HERE.parents[1] / "src/game/art/sebas/moods.png", optimize=True); print("faces", (HERE.parents[1] / "src/game/art/sebas/moods.png").stat().st_size // 1024, "KB", same)
