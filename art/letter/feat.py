"""Features, one set per temperament. A face is told apart by its lids, brows,
nose and mouth before its hair; lines carry weight: lids three pixels, jaw two."""
def R(t): return [r for r in t.strip("\n").split("\n")]
LIDS = {
"late": (R("""
....kkkkkkkk..
.kkkkkkkkkkkkk
kkk.wiiiiiiwkk
kk.wwiiiiiiw..
...wwwiIIIiw..
...wwwiIIIiw..
....wwiIIIw...
.....wiiii....
......dddd...."""), R("""
..kkkkkkk..
kkkkkkkkkk.
kkwiiiiiwkk
k.wiiiiiwwk
..wiIIIiw..
..wiIIIiw..
...iIIIw...
...iiiw....
....ddd....""")),
"sharp": (R("""
k.............
kkk.kkkkkkk...
.kkkkkkkkkkkk.
..kwwwiiiigwkk
...wwwiiiiiw.k
...wwwiIIIiw..
....wwiIIIw...
.....kkkkk....
......ddd....."""), R("""
..........k
...kkkkkkkk
.kkkkkkkkk.
kkwiiigwwk.
k.wiiiiww..
..wiIIiww..
...iIIiw...
...kkkk....
....dd.....""")),
"soft": (R("""
....kkkkkk....
..kkkkkkkkkk..
.kkkkiiiikkkk.
kkwwwiiigiwwk.
..wwwiiiiiww..
..wwwiIIIiww..
...wwiIIIiw...
....dkkkkd....
.....ddd......"""), R("""
..kkkkkk...
.kkkkkkkkk.
kkkiiiikkkk
k.wiigiww.k
..wiiiiww..
..wiIIiww..
...iIIiw...
...dkkd....
...........""")),
"droop": (R("""
....kkkkkkk...
.kkkkkkkkkkkk.
kkkkkkkkkkkkkk
kk.wwiiiiiwwk.
...wwiiIIiww..
....wiIIIiw...
.....kkkkk....
....d.....dd..
.....ddddd...."""), R("""
..kkkkkkk..
kkkkkkkkkk.
kkkkkkkkkkk
k.wiiiiwwkk
..wiIIiww.k
...iIIiw...
...kkkk....
..d....dd..
...dddd....""")),
"stern": (R("""
kkkk..........
.kkkkkkkkkk...
..kkkkkkkkkkkk
...wwiiiikkkkk
...wwiiIIiw..k
....wiiIIi....
.....kkkkkk...
...dd.....d...
....ddddddd..."""), R("""
.......kkkk
..kkkkkkkk.
kkkkkkkkk..
kkkiiiiww..
k.wiiIIww..
...iiIIw...
..kkkkk....
..d.....d..
...ddddd...""")),
"doll": (R("""
kk............
.kkkkkkkkkk...
kkkkkkkkkkkkk.
.kkwiiiiiikkkk
..wwiiiiigiw.k
..wwiiIIIiiw..
..wwiIIIIIiw..
...wwiIIIiw...
.....kkkkk....
......ddd....."""), R("""
.........kk
..kkkkkkkk.
.kkkkkkkkkk
kkkiiiiikk.
k.wiigiiw..
..wiIIiiw..
..wiIIIiw..
...wIIIw...
...kkkk....
....dd.....""")),
"round": (R("""
....kkkkkkk...
..kkkkkkkkkkk.
.kkkwiiiiiwkkk
.k.wwiiiigiww.
...wwiiiiiiww.
...wwiIIIIiww.
...wwiIIIIiww.
....wwIIIIww..
.....wwIIww...
......kkk....."""), R("""
...kkkkkk..
.kkkkkkkkkk
kkwiiiiwkkk
k.wiigiiw.k
..wiiiiiw..
..wiIIIiw..
..wiIIIiw..
..wwIIIww..
...wwIww...
....kkk....""")),
"half": (R("""
..............
.kkkkkkkkkkk..
kkkkkkkkkkkkkk
kk.kkkkkkkkkk.
...wwiiIIiwk..
.....kkkkkk...
.............."""), R("""
...........
.kkkkkkkkk.
kkkkkkkkkkk
k.kkkkkkk.k
..wiiIIiw..
...kkkkk...
...........""")),
"shut": (R("""
..............
..............
..............
kk...........k
.kkkk.....kkkk
..kkkkkkkkkkk.
....kkkkkkk...
......d.d....."""), R("""
...........
...........
...........
k........kk
kkk....kkk.
.kkkkkkkkk.
...kkkkk...
....d.d....""")),
}
# inner end first: that is where a brow is thick
BROWS = {
"arch": (([(58, 43), (53, 39), (47, 39), (41, 43)], 3.4), ([(67, 43), (70, 39), (75, 39), (79, 43)], 3.2)),
"gentle": (([(57, 42), (52, 39.5), (47, 39.5), (42, 42)], 2.9), ([(67, 42), (71, 39.5), (74, 39.5), (78, 42)], 2.7)),
"worried": (([(57, 39), (52, 40.5), (47, 42), (41, 45)], 3.8), ([(66, 39), (70, 40.5), (74, 42), (79, 45)], 3.6)),
"angry": (([(60, 47), (54, 43), (47, 40.5), (40, 41)], 5.4), ([(65, 47), (69, 43), (75, 40.5), (80, 41)], 5.2)),
"heavy": (([(59, 45), (53, 42.5), (47, 41.5), (40, 43)], 5.2), ([(66, 45), (70, 42.5), (75, 41.5), (80, 43)], 5)),
"low": (([(57, 43), (52, 41.5), (47, 42), (42, 44)], 3), ([(67, 43), (71, 41.5), (74, 42), (78, 44)], 3)),
"flat": (([(58, 43), (52, 42), (46, 42), (41, 44)], 4), ([(66, 43), (70, 42), (75, 42), (79, 44)], 3.8)),
}
NOSES = {
"straight": (61, 50, R("""
l..d...
l..d...
l...d..
l...d..
ll...d.
.l...D.
......D
..D...D
..DDDD.
...ddd.""")),
"broken": (60, 50, R("""
l...d...
l...dd..
.l...D..
.ll...D.
.ll...D.
..l....D
D......D
DD.D.DDD
.dddddd.""")),
"small": (62, 54, R("""
l..d...
l...d..
l...d..
.....D.
..D..D.
...dd..""")),
"button": (63, 57, R("""
l....
.l.d.
D..D.
.ddd.""")),
}
MOUTHS = {
"flat": R("""
mmmmmmmmm.
.........m
..ssssss.."""),
"grim": R("""
..mmmmmmm.
mm.......m
..ssssss..
...ssss..."""),
"scowl": R("""
...mmmmmm.
mmm.....mm
.ssssssss.
...ssss..."""),
"firm": R("""
...ll.ll..
mmmmmmmmmm
.llllllll.
...ssss..."""),
"smile": R("""
m........m
.mmmmmmmm.
..llllll..
...ssss..."""),
"smirk": R("""
.........mm
...ll.llmm.
mmmmmmmmm..
.lllllll...
...ssss...."""),
"sad": R("""
..mmmmmm..
mm........
...ssss..."""),
"rogue": R("""
.........m
......mmm.
mmmmmmm...
..sssss..."""),
"child": R("""
m....m
.mmmm.
..ss.."""),
}
def features(o, lock, mask, k, eyes=0):
    """k: lids, brow, nose, mouth, skin (4), iris (2), lips, line, browcol, white"""
    sk = k["skin"]; col = {"k": k["line"], "w": k.get("white", "#efe0d2"), "i": k["iris"][0], "I": k["iris"][1], "g": "#fff8ea", "d": sk[1], "D": sk[2], "l": sk[3]}
    x, y, n = NOSES[k["nose"]]; o.rows(x, y, n, col)
    low = 65 if k["mouth"] == "child" else k.get("low", 67); m = MOUTHS[k["mouth"]]; o.rows(k.get("mx", 54) + (2 if k["mouth"] == "child" else 0), low, m, {"m": k["dark"], "l": k["lips"], "s": sk[1]})
    name = k["lids"] if eyes == 0 else "half" if eyes < 3 else "shut"; l, r = LIDS[name]; h = 46 if len(l) < 10 else 45
    if k.get("oneeye"): l = LIDS["shut"][0]
    o.rows(43, 46 if k.get("oneeye") else h, l, col); o.rows(66, h, r, col)
    d = 1 if eyes else 0
    for p, w in BROWS[k["brow"]]: o.put(mask(lock([(a, b + d) for a, b in p], w)), k["browcol"])
