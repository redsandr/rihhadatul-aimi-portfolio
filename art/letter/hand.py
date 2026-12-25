"""His hand, the letter, the slot. The box is seen from its left, so depth runs
up and to the left, for the paper as well as for the slot it goes into."""
import face as F
from face import *
from street import R
F.SIZE[:] = [160, 90]
def tube(pts, w, n=24):
    """A finger: round at both ends, bending through its joints."""
    m = np.zeros((90, 160), bool); yy, xx = np.indices(m.shape)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for i in range(n + 1): m |= (xx + .5 - x0 - (x1 - x0) * i / n) ** 2 + (yy + .5 - y0 - (y1 - y0) * i / n) ** 2 <= (w / 2) ** 2
    return m
def slot():
    s = Scene(160, 90, R); r = s.rng; s.rect(0, 0, 160, 90, "wood", 1)
    # his own house, across the road and out of reach
    for x in range(0, 90, 12): v = r.choice((1, 1, 2)); s.rect(x, 0, 11, 52, "wood", v); s.rect(x, 0, 1, 52, "wood", v + 1); s.rect(x + 11, 0, 1, 52, "wood", 0)
    s.rect(8, 0, 58, 34, "wood", 0); s.rect(12, 0, 50, 30, "glow", 2, True); s.rect(12, 0, 50, 12, "glow", 3, True); s.rect(12, 0, 9, 30, "red", 3, True); s.rect(53, 0, 9, 30, "red", 3, True); s.rect(35, 0, 4, 30, "wood", 1); s.rect(4, 34, 66, 5, "wood", 3); s.rect(4, 38, 66, 3, "wood", 1)
    s.rect(0, 50, 90, 5, "pave", 1); s.rect(0, 50, 90, 1, "pave", 3); s.rect(0, 55, 90, 35, "road", 1)
    for _ in range(26): s.rect(r.randrange(84), 57 + r.randrange(30), r.choice((4, 7, 10)), 1, "road", r.choice((0, 2)))
    for y, x, w in ((59, 16, 40), (63, 24, 30), (67, 12, 34), (72, 26, 26), (78, 18, 22)): s.rect(x, y, w, 1, "glow", 0, True)
    # the lit narrow face with the slot in it, and the broad one beside it
    s.rect(86, 0, 74, 90, "ink", 0); s.rect(88, 0, 21, 90, "red", 3); s.rect(88, 0, 2, 90, "red", 4); s.rect(109, 0, 51, 90, "red", 2); s.rect(109, 0, 1, 90, "red", 5); s.rect(110, 0, 1, 90, "red", 3)
    s.poly([(88, 8), (108, 15), (108, 19), (88, 12)], "red", 1); s.poly([(88, 7), (108, 14), (108, 15), (88, 8)], "red", 5); s.rect(110, 14, 50, 5, "red", 1); s.rect(110, 14, 50, 1, "red", 3)
    # brass round the mouth, a lid folded up over it
    s.poly([(90, 22), (107, 58), (107, 76), (90, 40)], "wood", 0); s.poly([(91, 24), (106, 56), (106, 73), (91, 39)], "wood", 4); s.line(91, 24, 106, 56, "wood", 6); s.line(91, 39, 106, 73, "wood", 2); s.poly([(93, 31), (104, 55), (104, 67), (93, 41)], "ink", 0); s.line(93, 30, 104, 54, "wood", 2)
    # a plate with collection times, rust, water on the paint
    s.rect(120, 30, 40, 30, "ink", 0); s.rect(121, 31, 39, 28, "paper", 3); s.rect(121, 31, 39, 5, "red", 1); [s.rect(124, y, w, 1, "paper", 0) for y, w in ((40, 20), (44, 26), (48, 16), (52, 24))]; s.rect(122, 33, 1, 1, "metal", 4)
    for x, y, n in ((99, 74, 5), (116, 24, 6), (131, 66, 7), (146, 72, 5), (91, 48, 6), (152, 22, 5), (113, 70, 8), (138, 80, 4)): s.rect(x, y, 1, n, "red", 5); s.rect(x, y + n, 1, 2, "red", 6)
    
    s.light(70, -14, 90, 2.6); return s.render()
def letter():
    p = Pic(); near, far = 62, 40  # near edge, far edge
    p.shape([(16, far, 1), (72, far, 1), (81, near, 1), (25, near, 1)], "#e7d8b8", False); p.shape([(25, near - 1, 1), (81, near - 1, 1), (81, near + 2, 1), (25, near + 2, 1)], "#a3958e", False)
    p.shape([(16, far, 1), (72, far, 1), (73, far + 2, 1), (17, far + 2, 1)], "#f6ead0", False); p.shape([(60, far + 2, 1), (72, far + 2, 1), (80, near - 1, 1), (72, near - 1, 1)], "#d3bfa0", False)
    p.shape([(17, far, 1), (44, 53), (46, 53), (70, far, 1), (71, far + 1, 1), (46, 55), (43, 55), (17, far + 2, 1)], "#b49a80", False)
    for x, y, w in ((52, 56, 18), (54, 58, 14)): p.a[y, x:x + w] = rgb("#8a7a78") + (255,)
    p.shape([(42, 51, 1), (47, 51, 1), (49, 56, 1), (44, 56, 1)], "#a83834", False); p.a[52, 43:45] = rgb("#d6593f") + (255,)
    p.line("#6b5a5c"); p.grow(K); return p.image()
def skin(pic, m, lit=1):
    """A clean lit top, a clean shaded underside, and the line around both."""
    q = Pic(); q.put(m, SK); q.put(m & ~np.roll(m, -2, 0), SD); q.put(m & ~np.roll(m, -1, 0), SDD)
    if lit: q.put(m & ~np.roll(m, 1, 0) & np.roll(m, -3, 0), SL)
    q.grow(K); pic.over(q)
def hand(grip):
    """0 holds, 1 lets the thumb go, 2 is open. Under the paper, then over it."""
    under, over = Pic(), Pic(); y = (0, 0, 3)[grip]
    arm = Pic(); arm.shape([(-6, 62 + y, 1), (12, 57 + y), (15, 60 + y), (18, 74 + y), (14, 80 + y), (-6, 91, 1)], C1); arm.shape([(-6, 63 + y, 1), (11, 58 + y), (12, 62 + y), (-6, 69 + y, 1)], C2); arm.shape([(11, 57 + y), (15, 59 + y), (19, 74 + y), (15, 79 + y), (13, 68 + y)], C3); arm.shape([(-6, 82, 1), (6, 76 + y), (4, 91, 1), (-6, 91, 1)], C0); arm.grow(K)
    palm = mask(spline([(10, 61 + y), (22, 54 + y), (32, 52 + y), (39, 57 + y), (40, 66 + y), (33, 73 + y), (20, 76 + y), (12, 74 + y)]))
    if grip < 2:
        for a in ([(30, 70), (44, 70), (52, 66)], [(32, 66), (48, 67), (58, 64)]): skin(under, tube(a, 8), 0)
        o = Pic(); skin(o, palm); over.over(o)
        thumb = [(28, 58), (39, 52), (51, 51)] if grip == 0 else [(28, 57), (38, 48), (49, 43)]
        t = tube(thumb, 8.4) | tube([(24, 60), (31, 57)], 10); skin(over, t); over.a[(palm & ~t & (np.indices(palm.shape)[1] < 31) & (np.indices(palm.shape)[0] > 59) & (np.indices(palm.shape)[0] < 70))] = rgb(SK) + (255,)
        x, yy = thumb[-1]; over.shape([(x - 1, yy - 3, 1), (x + 3, yy - 2, 1), (x + 3, yy + 1, 1), (x - 1, yy, 1)], SL, False)
        # knuckles, where the fingers go under
        for a, b in ((37, 60), (38, 65)): over.a[b, a:a + 3] = rgb(SD) + (255,)
    else:
        for a, w in (([(30, 60), (44, 52), (57, 49)], 7), ([(32, 64), (48, 60), (62, 58)], 7.4), ([(32, 68), (47, 67), (60, 67)], 7), ([(28, 72), (41, 74), (51, 76)], 6.4)): skin(over, tube(a, w))
        skin(over, tube([(20, 61), (26, 49), (33, 42)], 8))
        o = Pic(); skin(o, mask(spline([(11, 63), (22, 57), (32, 58), (37, 64), (36, 73), (30, 79), (20, 79), (13, 77)]))); over.over(o)
        over.put(mask(spline([(20, 66), (28, 63), (33, 68), (30, 74), (22, 74)])), SL); over.a[69, 22:32] = rgb(SD) + (255,); over.a[72, 21:28] = rgb(SD) + (255,)
    over.over(arm); return under.image(), over.image()
def back():
    """What is behind his face: the street, a long way down in the dark."""
    s = Image.open(Path(__file__).parent / "street.png").convert("RGB").crop((176, 44, 336, 134)); a = np.asarray(s.transpose(Image.Transpose.FLIP_LEFT_RIGHT)).astype(float); a = a * .5 + np.array([14, 13, 24]) * .5
    return Image.fromarray(a.astype(np.uint8)).quantize(20, dither=Image.Dither.NONE).convert("RGBA")
if __name__ == "__main__":
    out = Path(__file__).parent; B, L = slot(), letter(); g = [hand(i) for i in range(3)]; F.SIZE[:] = [100, 100]; f = [face(i) for i in range(4)]; bg = back()
    def two(im): return im.resize((im.width * 2, im.height * 2), 0)
    B.save(out / "slot.png"); L.save(out / "paper.png"); sheet([q for p in g for q in p]).save(out / "hand.png"); sheet(f).save(out / "face.png"); bg.save(out / "back.png")
    rows = []
    for i, dx in enumerate((-14, 6, 0)):
        c = B.copy(); lay = Image.new("RGBA", (160, 90))
        for q in ((g[i][0], L, g[i][1]) if i < 2 else (g[i][1],)): lay.alpha_composite(q.transform(q.size, Image.Transform.AFFINE, (1, 0, -dx, 0, 1, 0)))
        a = np.array(lay); yy, xx = np.indices(a.shape[:2]); a[(xx > 94 + (yy - 35) * .4) & (yy < 66)] = 0; c.alpha_composite(Image.fromarray(a)); rows.append(c)
    p = bg.copy(); p.alpha_composite(f[0].crop((0, 0, 100, 90)), (34, 0)); rows.append(p); print(iterate(sheet(rows[:2]), out / "iterations", "hand", 5), iterate(sheet(rows[2:]), out / "iterations", "near", 5))
