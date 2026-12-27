"""What he feels, near: eyes, brows, mouth and how he holds his head. One
feeling is never only a mouth."""
from build import *
import peran as WE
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
"smirk": (54, 66, [".........m", "........mm", "mmmmmmmmm.", "...dddd..."]),
"mid": (56, 67, ["mmmmmm", "mtttom", ".moom.", "..mm.."]),
"talk": (55, 66, [".mmmmmm.", "mttttttm", "moooooom", ".morrom.", "..mmmm.."]),
"murmur": (57, 67, ["mmmm", "moom", ".mm."]),
}
# How he holds his head in it: head dx dy, shoulders dy. What the face does is
# different for everybody, and is in peran.py.
HOLD = {
"calm": (0, 0, 0), "happy": (0, -1, 0), "warm": (0, 0, 0), "laughing": (0, -2, -1), "excited": (1, -2, -1), "shy": (-1, 1, -1), "sad": (0, 2, 1),
"worried": (0, 1, 0), "scared": (-1, 1, -2), "angry": (1, 1, 0), "smug": (0, -1, 0), "surprised": (0, -1, -1), "curious": (1, 0, 0), "tired": (0, 1, 1),
"hurt": (-1, 2, -2), "crying": (0, 2, -1), "cold": (0, 1, -3), "sleepy": (-1, 2, 2), "eating": (0, 0, 0),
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
MOUTH["sobbing"] = (54, 66, ["..mmmmmm..", ".mttttttm.", "moooooooom", "moorrrroom", "mm.mmmm.mm"])
MOUTH["chatter2"] = (54, 67, [".mmmmmmmm.", "mttmttmttm", "mooooooomm", "mttmttmttm", ".mmmmmmmm."])
MOUTH["full"] = (55, 66, ["mmmmmmm.", "moossoom", "mossssom", ".mmmmmm."])
LID.update(WE.LIDS); MOUTH.update(WE.MOUTHS)
def extras(rows, mood, skin, talk=0, streams=2):
    """What a feeling leaves on the face besides the features: tears, a red nose, a full cheek."""
    if mood == "crying":
        c = {"T": "#a3cbe0", "W": "#e9f6fc", "e": "#6f9fbd"}
        rows(46, 54, ["TT..", "TWT.", ".TT.", ".TW.", ".TT.", "..TT", "..WT", "..TT", "...T", "..TT", ".TWT", ".TWT", ".eTe"], c)
        if streams > 1: rows(71, 54, ["TT.", "WT.", "TT.", ".T.", "TW.", "TT.", "T..", "TT.", "WT.", "ee."], c)
    if mood == "cold":
        c = {"r": skin[0], "R": skin[1]}
        rows(64, 60, [".rR.", "rRRr", ".rr."], c); rows(43, 59, ["..r.r.r.r", ".r.r.r.r.", "r.r.r.r.."], c); rows(70, 59, ["r.r.r", ".r.r.", "r.r.."], c)
    if mood == "eating": rows(*((43, 62, ["...ll..", "..llll.", ".......", "s......", "ss....s", ".sssss."]) if talk != 1 else (44, 63, ["..lll..", ".......", "s.....s", ".sssss."])), {"l": skin[2], "s": skin[3]})
def breath(o, mood, talk):
    if mood == "cold": o.rows(*(((79, 65, ["..fff..", ".fFFff.", "fFFFFf.", ".ffFff.", "...ff.."]) if talk else (80, 63, [".ff.", "fFFf", ".fFf", "..f."]))), {"f": "#dbe4ef", "F": "#f7fbff"})
COL = {"v": "#bfdff0", "W": "#ffffff", "s": "#8a4a26", "k": K, "w": "#ecd2bf", "i": "#201a26", "I": "#4c3b45", "g": "#d8c4c4", "d": SD, "m": "#7d3f3e", "o": "#4a1f2a", "t": "#ead8c8", "r": "#b45c58"}
def features(o, mood="calm", lid=0, talk=0):
    e, bl, br, rest, mid, wide, red = WE.pose("sebas", mood)
    if red:
        for x, y, n in ((45, 60, 7), (69, 60, 5)):
            for j in range(red + 1): o.a[y + j, x + (j & 1):x + n:1 if red == 1 else 1] = rgb("#cf7a63") + (255,)
    name = e if not lid or e in ("joy", "wince") else ("half" if lid == 1 else "shut"); l, r = LID[name]; h = 47 if len(l) > 8 else 48
    o.rows(43, h, l, COL); o.rows(66, h, r, COL)
    for (a, b), side in ((bl, 0), (br, 1)):
        q = [(60, 44.5 + a), (56, 42 + a * .7 + b * .3), (51, 41.5 + a * .3 + b * .7), (46, 44 + b)] if not side else [(66.5, 44 + a), (70, 41.8 + a * .7 + b * .3), (74, 41.5 + a * .3 + b * .7), (77.5, 43.5 + b)]
        o.put(mask(lock(q, 3.4 if mood == "angry" else 2.7)), H0)
    o.rows(64, 57, [".n..", "..n.", "...n", "...n", "..n.", "nnn."], {"n": NOSE}); x, y, rows = MOUTH[(rest, mid, wide)[talk]]; o.rows(x + WE.build("sebas")[3], y, rows, COL); extras(o.rows, mood, ("#c96a55", "#b8503f", "#e3a583", "#a9614d"), talk); breath(o, mood, talk)
def portrait(mood="calm", lid=0, talk=0, air=0):
    dx, dy, sh = HOLD[mood]
    return near(4, 0, lambda o: features(o, mood, lid, talk), (dx, dy), sh - air)
if __name__ == "__main__":
    names = list(HOLD); W = Image.new("RGBA", (8 * 102 + 2, 3 * 102 + 2), "#2b2733"); T = Image.new("RGBA", (len(HOLD) * 52 + 2, 2 * 52 + 2), "#2b2733")
    for i, m in enumerate(names):
        c = Image.new("RGBA", (100, 100), "#6b6679"); c.alpha_composite(portrait(m)); W.paste(c, (2 + i % 8 * 102, 2 + i // 8 * 102))
        for j, k in enumerate(((0, 1), (0, 2))): c = Image.new("RGBA", (100, 100), "#6b6679"); c.alpha_composite(portrait(m, *k)); T.paste(c.crop((36, 34, 86, 84)), (2 + i * 52, 2 + j * 52))
    print(iterate(W, HERE / "iterations", "moods", 2)); print(iterate(T, HERE / "iterations", "lips", 2))
