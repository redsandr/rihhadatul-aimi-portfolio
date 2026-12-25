"""Ciri's arm, near: washed, leaves, honey, and six turns of bandage. 160 by 90,
shown twice as big. Colours of the sleeve and the glove are the ones she wears
in the game (orang.data.js), his hand is the hand from the letter."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "letter"))
import face as F
from face import *
import hand as HAND
F.SIZE[:] = [160, 90]
OUT = HERE.parents[1] / "src/game/art/adegan"
S0, S1, S2, S3 = "#8f6a62", "#c39a88", "#e8c4ad", "#f8dfca"          # her skin
L0, L1, L2, L3 = "#7d7480", "#a49c92", "#e2dacd", "#fbf6ea"          # her shirt
G0, G1, G2, G3 = "#2b1b18", "#3a2520", "#5a3a2c", "#7d543c"          # glove, strap
B0, B1, B2 = "#4c1420", "#7c2230", "#a83c3e"
yy, xx = np.indices((90, 160))
def tube(pts, w0, w1, n=60):
    m = np.zeros((90, 160), bool); k = np.zeros((90, 160)); side = np.zeros((90, 160)); best = np.full((90, 160), 9e9); total = (len(pts) - 1) * n
    for j, ((x0, y0), (x1, y1)) in enumerate(zip(pts, pts[1:])):
        d = math.hypot(x1 - x0, y1 - y0)
        for i in range(n + 1):
            q = (j * n + i) / total; r = (w0 + (w1 - w0) * q) / 2; cx, cy = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; e = np.hypot(xx + .5 - cx, yy + .5 - cy)
            m |= e <= r; u = e < best; best[u] = e[u]; k[u] = q; side[u] = (((xx + .5 - cx) * (y1 - y0) - (yy + .5 - cy) * (x1 - x0)) / d / r)[u]
    return m, k, side                                    # inside, how far along, -1 .. 1 across
UP, UK, US = tube([(134, -8), (118, 20), (98, 58)], 34, 27)
LOW, LK, LS = tube([(97, 58), (112, 76), (134, 98)], 27, 22)
def arm():
    p = Pic()
    # the rest of her, turned a little away: shirt, strap, belt of shadow
    body = mask(spline([(122, -6, 1), (170, -6, 1), (170, 96, 1), (136, 96, 1), (128, 60), (124, 30)])); p.put(body, L2)
    p.put(body & (xx > 148), L3)
    # folds pull away from the armpit: thin where they start, wider as they open
    for x0, y0, x1, y1, w in ((127, 22, 142, 44, 4), (127, 30, 150, 74, 5), (130, 50, 142, 90, 4), (150, 50, 158, 92, 4)):
        for i in range(60): u = i / 59; cx, cy = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u ** 1.3; p.put(body & (np.hypot(xx - cx, yy - cy) < w / 2 * math.sin(math.pi * min(1, .15 + u * .85)) + .3), L1)
    strap = mask([(134, -4), (146, -4), (168, 58), (160, 70)]); p.put(strap & body, G2); p.put(strap & body & (((xx * 2 - yy) % 9) == 0), G3); p.grow(K)
    both = UP | LOW; q = Pic()
    # one arm, bending: skin over the elbow, then the glove with its cuff
    fore = LOW & ~UP; q.put(fore, S2); q.put(fore & (LS < -.3), S1); q.put(fore & (LS < -.8), S0); q.put(fore & (LS > .35) & (LS < .8), S3)
    g = LOW & (LK > .3); q.put(g, G2); q.put(g & (LS < -.35), G1); q.put(g & (LS < -.75), G0); q.put(g & (LS > .45), G3)
    q.put(LOW & (LK > .3) & (LK < .39), G3); q.put(LOW & (abs(LK - .40) < .014), G0); q.put(LOW & (abs(LK - .30) < .014), G0)
    for a in (.58, .8): q.put(LOW & (abs(LK - a) < .015), G0); q.put(LOW & (abs(LK - a - .03) < .012) & (LS > -.2), G3)
    up = UP & ~(LOW & (LK > .28)); q.put(up, S2); q.put(up & (US < -.3), S1); q.put(up & (US < -.8), S0); q.put(up & (US > .35) & (US < .75), S3)
    q.put(up & (UK > .97) & (US > -.2), S2)
    # the inside of the elbow, and the muscle above it: two short lines, no more
    q.put(UP & (abs(UK - .95) < .012) & (US > .1) & (US < .8), S1); q.put(UP & (abs(UK - .62 - US * .05) < .01) & (US < -.1) & (US > -.7), S0)
    # the sleeve, torn off above the cut; threads hang
    tear = .36 + .035 * np.sin(US * 9) + .025 * np.sin(US * 23 + 1); sl = UP & (UK < tear)
    q.put(sl, L2); q.put(sl & (US < -.25), L1); q.put(sl & (US < -.7), L0); q.put(sl & (US > .4), L3); q.put(UP & (UK >= tear) & (UK < tear + .03), S1)
    for a, b in ((.14, .5), (.24, -.1), (.3, .6)): q.put(sl & (abs(UK - a - US * .07) < .012) & (US < b), L0)
    q.grow(K)
    for x, y, n in ((101, 28, 5), (109, 34, 4), (119, 36, 6)): q.a[y:y + n, x] = rgb(L2) + (255,)
    p.over(q); return p
def cut(p, dirt=1.0, closed=False):
    """A long shallow cut, and what is round it. dirt 1 .. 0 while the cloth works."""
    m = UP & (UK > .42) & (UK < .92); t = (UK - .66) - US * .13; ns = np.sin(xx * .55 + yy * .3) + np.sin(xx * .21 - yy * .62)
    far = np.abs(t) / .115 + np.abs(US + .05) * .62
    p.put(m & (far + ns * .13 < dirt * .98) & (dirt > .05), B1)
    p.put(m & (far + ns * .13 < dirt * .5), B0)
    for x, n in ((-.35, .23), (.1, .28), (.42, .17)): p.put(m & (abs(US - x) < .05) & (UK > .66) & (UK < .66 + n * dirt), B1)
    line = m & (np.abs(t) < .016 + .012 * (1 - US ** 2)) & (abs(US + .05) < .62)
    p.put(m & (np.abs(t) < .05) & (abs(US + .05) < .7) & (dirt < .3), "#d99a88"); p.put(line, B2 if dirt < .3 else B0); p.put(line & (np.abs(t) < .007), B0); return p
def leaves(p, n):
    for i, (u, s, a) in enumerate(((.60, .32, .5), (.70, -.32, -.4), (.63, -.1, .1), (.73, .22, .8), (.57, -.42, -.7))[:n]):
        d = (UK - u) ** 2 + ((US - s) * .19) ** 2; i0 = np.argmin(np.where(UP, d, 9)); cy, cx = divmod(int(i0), 160)
        ca, sa = math.cos(a), math.sin(a); X, Y = (xx - cx) * ca + (yy - cy) * sa, -(xx - cx) * sa + (yy - cy) * ca; m = (abs(Y) < 3.3 * np.sqrt(np.clip(1 - (X / 9) ** 2, 0, 1)) + .3 * np.sin(X * 2.4)) & (abs(X) < 9)
        q = Pic(); q.put(m, "#5d7a4a"); q.put(m & (Y < -.8), "#84a062"); q.put(m & (abs(Y) < .6), "#3b5238"); q.grow("#22301f"); q.a[~UP] = 0; p.over(q)
    return p
def honey(p, k):
    """It runs down from the top of the cut, slowly, and shines."""
    edge = .5 + k * .36 + .03 * np.sin(US * 7 + 1); m = UP & (UK > .5) & (UK < edge) & (abs(US) < .62 - .1 * np.sin(UK * 30)); p.a[m] = (p.a[m] * .45 + np.array(rgb("#d98f22") + (255,)) * .55).astype(np.uint8); p.a[m, 3] = 255
    p.put(m & (UK > edge - .03), "#a8621c"); p.put(m & (US > .18) & (US < .32) & (UK < edge - .06), "#ffe29a"); p.put(m & (abs(US + .3) < .05) & (np.sin(UK * 60) > .4), "#f6bf52"); return p
def wraps(p, n):
    for i in range(n):
        u = .47 + i * .075; m = UP & (abs(UK - u - US * .045 * (1 if i % 2 else -1)) < .055); q = Pic(); q.put(m, "#fff6e4"); q.put(m & (US < -.25), "#d9cfbc"); q.put(m & (US < -.75), "#978c84"); q.put(m & (US > .4), "#fffaf0")
        e = UK - u - US * .045 * (1 if i % 2 else -1); q.put(m & (e > .038), "#a99e8e"); q.put(m & (((xx + yy * 2) % 7) == 0) & (US > -.6), "#ded4c1"); q.grow("#6f6459"); q.a[~UP] = 0; p.over(q)
    if n >= 6:                                            # tied off, two short ends
        q = Pic(); [q.shape(a, "#efe6d4") for a in ([(103, 42), (90, 37), (87, 42), (102, 47)], [(103, 45), (92, 53), (96, 57), (106, 49)])]; q.shape([(101, 41), (108, 41), (109, 49), (102, 49)], "#c8bda9"); q.grow("#6f6459"); p.over(q)
    return p
def night():
    """The wood behind the tent, with the fire somewhere low on the left."""
    a = np.zeros((90, 160, 3), float); a[:] = (13, 20, 28); r = random.Random(5)
    for depth, col, n in ((0, (18, 30, 38), 9), (1, (14, 23, 30), 7), (2, (9, 14, 20), 5)):
        for _ in range(n):
            x, w, top = r.randrange(-5, 165), r.randint(10, 20) + depth * 3, r.randint(-30, 12)
            for y in range(max(0, top), 90):
                k = (y - top) % 13 / 13; h = (y - top) / 8 * .5 + k * w * .55
                a[y, max(0, round(x - h)):max(0, min(160, round(x + h)))] = col
    d = np.hypot((xx - 6) / 1.5, yy - 92); lv = np.floor(np.clip(1 - d / 78, 0, 1) * 6 + np.array(BAYER)[yy % 4, xx % 4] * .9); a += lv[..., None] * np.array((17, 9, 3)); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")
from px import BAYER
def warm(im):
    """Fire from the lower left on whatever is in front."""
    a = np.array(im).astype(float); d = np.hypot((xx[:im.height, :im.width] - 0) / 1.6, yy[:im.height, :im.width] - 86); lv = np.clip(1.06 - np.floor(d / 13) * .07, .56, 1.1)[..., None]; a[..., :3] = a[..., :3] * lv * np.array((1.04, .96, .9)); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")
def frames():
    out = [cut(arm(), d) for d in (1, .72, .45, .2, 0)]
    out += [leaves(cut(arm(), 0), n) for n in (2, 5)]
    out += [honey(leaves(cut(arm(), 0), 5), k) for k in (.3, .65, 1)]
    out += [wraps(honey(leaves(cut(arm(), 0), 5), 1), n) for n in range(1, 7)]
    return [warm(p.image()) for p in out]
def things():
    """What his fingers hold: a cloth, a leaf, the spoon of honey, the roll."""
    c = Pic(); c.shape([(48, 48), (60, 46), (70, 50), (74, 60), (70, 72), (60, 76), (52, 70), (54, 60)], "#d8cdb9"); c.put(mask(spline([(52, 62), (60, 66), (70, 62), (70, 72), (60, 76), (52, 70)])), "#b4a894"); c.put(mask(spline([(60, 66), (70, 62), (71, 70), (62, 74)])), "#a8645a"); c.line("#6d6258"); c.grow(K)
    l = Pic(); l.shape([(44, 56), (58, 50), (72, 54), (80, 60), (68, 63), (54, 62)], "#5d7a4a"); l.shape([(48, 55), (58, 51), (70, 55), (60, 57)], "#84a062"); l.line("#3b5238"); l.grow(K)
    s = Pic(); s.shape([(44, 55, 1), (66, 58, 1), (66, 61, 1), (44, 58, 1)], "#8a6242", False); s.shape([(64, 56), (72, 55), (79, 60), (73, 65), (65, 63)], "#a97a50"); s.shape([(67, 58), (73, 57), (77, 61), (72, 63)], "#e6a030"); s.a[58, 70:74] = rgb("#ffe29a") + (255,); s.line("#4a3022"); s.grow(K)
    b = Pic(); b.shape([(50, 42), (62, 40), (68, 50), (64, 62), (52, 64), (46, 54)], "#efe6d4"); b.shape([(54, 47), (61, 46), (63, 52), (60, 58), (54, 58), (51, 53)], "#c8bda9"); b.shape([(56, 50), (60, 51), (59, 55), (55, 54)], "#978c84"); b.line("#8a7f74"); b.grow(K)
    return [x.image() for x in (c, l, s, b)]
if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True); arms, hold = frames(), things(); g = [HAND.hand(i) for i in (0, 2)]; bg = night()
    sheet(arms).save(OUT / "lengan.png"); sheet(hold).save(OUT / "obat.png"); sheet([warm(q) for p in g for q in p]).save(OUT / "tangan.png"); bg.save(OUT / "malam.png")
    shots = []
    for i, h, dx, dy in ((0, 0, 14, -8), (3, 0, 20, -4), (6, 1, 16, -10), (8, 2, 10, -24), (12, 3, 14, -10), (15, None, 0, 0)):
        c = bg.copy(); c.alpha_composite(arms[i])
        if h is not None:
            for q in (g[0][0], hold[h], g[0][1]): c.alpha_composite(warm(q).transform(q.size, Image.Transform.AFFINE, (1, 0, -dx, 0, 1, -dy)))
        shots.append(c)
    print(iterate(sheet(shots[:3]), HERE / "iterations", "balut-a", 4), iterate(sheet(shots[3:]), HERE / "iterations", "balut-b", 4))
