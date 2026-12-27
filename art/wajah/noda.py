"""What can be on a face: hurt, sauce, sweat, rain, flour, a plaster, mud, a
cold flush, snow. Each is a layer of its own, so somebody can laugh with sauce
on their chin. Drawn only where there is skin in every feeling, never on an eye."""
from tamu_potret import *
import build as BD
NAMES = ["hurt", "sauce", "sweat", "wet", "flour", "plaster", "mud", "flush", "snow"]
def on(o, x, y, rows, col, k=None): rowsat(o, x, y, rows, col)
def drop(o, x, y, big=1): rowsat(o, x, y, [".e.", ".w.", "ewe", "wWe", "ewe"] if big else [".w", "wW", "ew"], {"w": "#b9dcee", "W": "#ffffff", "e": "#7fa9c4"})
def raw(name, tone, dy, mx):
    """tone: skin, shade, deep, light"""
    o = Pic(); sk, sd, sdd, sl = tone; m = lambda c, k: mix(sk, c, k)
    if name == "hurt":
        rowsat(o, 43, 55, ["...bbbbbb...", ".bbBBBBBBb..", "bbBBBBBBbb..", ".bbbBBBbb...", "...bbbb....."], {"b": m("#7d3f5c", .42), "B": m("#5f2f52", .62)})
        rowsat(o, 43, 62, ["r...r.....", ".r...rr...", "..rr...r..", "....r...r.", "r....r...r", ".r....r...", "..r......."], {"r": m("#8f1f28", .85)})
        rowsat(o, 68, 39, ["R...", "RR..", ".RR.", ".rR.", "..R.", "..R."], {"R": "#a32430", "r": "#d8606a"}); rowsat(o, 71, 45, ["R", "R", "r"], {"R": "#a32430", "r": m("#a32430", .6)})
        rowsat(o, 62 + mx, 68 + dy, ["RR", ".R", ".R", ".r"], {"R": "#a32430", "r": m("#a32430", .6)}); rowsat(o, 69, 59, ["bbbb.", ".bbbb", "..bb."], {"b": m("#7d3f5c", .42)})
    if name == "sauce":
        # A few small specks by the mouth. Never a patch.
        c = {"s": m("#7c3d19", .72), "S": "#7c3d19", "h": "#b56a2c"}
        for x, y, r in ((52, 70, ["Ss", "sS"]), (49, 66, ["S"]), (54, 75, ["S"]), (66, 71, ["hS", ".s"]), (69, 67, ["s"]), (61, 77, ["s"])): rowsat(o, x + mx, y + dy, r, c)
    if name == "sweat": drop(o, 40, 48); drop(o, 42, 61, 0); drop(o, 74, 44); drop(o, 72, 63, 0); rowsat(o, 50, 62, ["w.", ".w"], {"w": sl}); rowsat(o, 47, 60, ["w..", ".w.", "..w"], {"w": m("#ffffff", .5)})
    if name == "wet": drop(o, 42, 57); drop(o, 49, 63, 0); drop(o, 71, 60); drop(o, 54 + mx, 72 + dy, 0); drop(o, 61 + mx, 74 + dy, 0); [rowsat(o, x, y, ["w", "w", "W", "w"], {"w": m("#cfe6f2", .7), "W": "#ffffff"}) for x, y in ((46, 58), (68, 62), (40, 62))]
    if name == "flour":
        c = {"f": m("#ffffff", .62), "F": "#fbf6ec"}
        for x, y, r in ((45, 60, ["F.", ".f"]), (49, 63, ["f"]), (43, 65, ["f"]), (51, 59, ["F"]), (64, 61, ["Ff"]), (70, 60, ["f"]), (72, 63, ["F"]), (57, 36, ["f..F"])): rowsat(o, x, y, r, c)
        rowsat(o, 57 + mx, 74 + dy, ["f..", "..F"], c)
    if name == "plaster": rowsat(o, 43, 59, ["..ppp......", ".pPPPp.....", "qPPPPPpp...", ".qqPhhhPp..", "...qhHhPPp.", "...qPhhhPPp", "....qqPPPPp", "......qPPp.", ".......qq.."], {"p": "#e8d3b0", "P": "#f3e4c8", "h": "#d9b98c", "H": "#c49a6c", "q": "#a37a58"})
    if name == "mud":
        c = {"g": m("#4f3d2c", .55), "G": "#59452f"}
        for x, y, r in ((44, 60, ["GG", ".g"]), (48, 64, ["G"]), (43, 65, ["g"]), (70, 61, ["Gg"]), (72, 65, ["g"]), (54, 37, ["G.g"])): rowsat(o, x, y, r, c)
        rowsat(o, 56 + mx, 75 + dy, ["G.", ".g"], c)
    if name == "flush":
        c = {"r": m("#c8503f", .45), "R": m("#c23a30", .62)}
        rowsat(o, 43, 59, ["..r.r.r.r..", ".r.r.r.r.r.", "r.r.r.r.r..", "..r.r.r...."], c); rowsat(o, 69, 59, ["r.r.r.", ".r.r.r", "r.r.r."], c); rowsat(o, 64, 60, [".rR.", "rRRr", ".rr."], c)
    return o
def snow(im):
    """It lies on whatever is highest: hair, a cap, a veil."""
    a = np.asarray(im)[..., 3] > 0; o = Pic(); top = np.where(a.any(0), a.argmax(0), 99)
    deep = [0, 1, 2, 2, 3, 3, 2, 3, 2, 1, 0, 0, 1, 2, 3, 2, 2, 1, 0, 0, 0, 1, 2, 3, 4, 3, 3, 2, 1, 1, 0]
    for x in range(12, 92):
        d, y = deep[x * 7 // 5 % len(deep)], top[x]
        if y > 46 or not d: continue
        for i in range(d + 1): o.a[min(99, y + i), x] = rgb("#f7faff" if i < d else "#b9c8df") + (255,)
        if y and d > 1: o.a[y - 1, x] = rgb("#e4ecf8") + (255,)
    for x, y in ((24, 34), (33, 24), (47, 20), (71, 22), (82, 34), (28, 48), (18, 42), (62, 16)):
        if a[y, x]: o.a[y:y + 2, x:x + 2] = rgb("#eef4fd") + (255,)
    return o.image()
def layers(id):
    """All of them for one person, as they lie on the calm face."""
    seen = []; k = P.get(id)
    for m in FEEL:
        dx, dy = HOLD[m][:2]
        for step in ((0, 0), (0, 2)):
            if id == "sebas":
                a = np.asarray(sebas(m, *step)); s = np.zeros((100, 100), bool)
                for c in (BD.SK, BD.SD): s |= (a[..., :3] == rgb(c)[:3]).all(-1)
                s &= (YY < 78 + dy) & (XX > 32)
            else: bust(id, m, *step); s = SKIN[0]
            seen.append((m, np.roll(s, (-dy, -dx), (0, 1))))
    # rain may cross a mouth that is only open for a moment; an eye never
    ok = np.mean([s for _, s in seen], 0) > .8
    if id == "sebas": tone, dy, mx, size = (BD.SK, BD.SD, BD.SDD, "#e8ab84"), 0, 0, [1, 1, 0, 0]
    else: tone, dy, mx, size = k["skin"], DROP[id], 3, [*k.get("size", (1, 1, 0, 0))]
    out = []
    for n in NAMES[:-1]:
        HEAD[:] = size; o = raw(n, tone, dy, mx); HEAD[:] = [1, 1, 0, 0]; o.a[~ok] = 0; out.append(o.image())
    out.append(snow(sebas() if id == "sebas" else bust(id))); return out
def shown(id, mood, *names):
    im = sebas(mood) if id == "sebas" else bust(id, mood); dx, dy = HOLD[mood][:2]; L = layers(id)
    for n in names: q = Image.new("RGBA", (100, 100)); q.paste(L[NAMES.index(n)], (dx, dy)); im.alpha_composite(q)
    return im
if __name__ == "__main__":
    who = sys.argv[1].split(","); MO_ = ["tired", "laughing", "tired", "sad", "happy", "warm", "worried", "cold", "cold"]
    im = Image.new("RGBA", (len(NAMES) * 84, len(who) * 84), "#5a5868")
    for y, id in enumerate(who):
        L = layers(id)
        for x, m in enumerate(MO_):
            c = sebas(m) if id == "sebas" else bust(id, m); q = Image.new("RGBA", (100, 100)); q.paste(L[x], HOLD[m][:2]); c.alpha_composite(q); im.alpha_composite(c.crop((9, 0, 93, 84)), (x * 84, y * 84))
    im.resize((im.width * 2, im.height * 2), 0).convert("RGB").save(HERE / f"iterations/{sys.argv[2]}.png")
