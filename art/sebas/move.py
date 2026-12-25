"""Sebas in motion, for the town and the films. Twenty four drawings to one
walk, from every side; sitting; on the motorbike; and his small face for every
feeling. Hips carry the weight over the foot that is down, shoulders answer
the other way, hair and hem arrive a beat late."""
import json
import build as B
from build import *
B.WW, B.HH, B.GY = 40, 62, 61
F.SIZE[:] = [40, 62]
CX, GY, N = 19.5, 61, 24
A, D = 6.2, 5.8
wave = lambda t: math.sin(t * 2 * math.pi)
def bone(p, a, k, h, near, hand=True, cuff=True, fat=1):
    """An arm by its points: shoulder, elbow, wrist."""
    n = math.hypot(h[0] - k[0], h[1] - k[1]) or 1; u = ((h[0] - k[0]) / n, (h[1] - k[1]) / n); q = Pic()
    if hand: q.put(limb((h[0] - u[0], h[1] - u[1]), (h[0] + u[0] * 2.4, h[1] + u[1] * 2.4), 4.2, 4), SK if near else SD); q.grow(K)
    s = Pic(); s.put(limb(a, k, 6 * fat, 5.6 * fat) | limb(k, h, 5.6 * fat, 5 * fat), J1 if near else J0); m = s.a[..., 3] > 0
    if near: s.put(limb((a[0] + 1.3, a[1]), (k[0] + 1.2, k[1] - 1), 2, 1.5) & m, J2); s.put(limb((k[0] - 2, k[1]), (k[0] + .4, k[1] + .5), 1, 1) & m, J0)
    if cuff: s.put(limb(h, (h[0] + .1, h[1] + .1), 5, 5) & ~limb(a, k, 6, 6) & ~limb(k, (h[0] - u[0] * 1.8, h[1] - u[1] * 1.8), 5.8, 5.8) & m, J3)
    s.grow(K); p.over(q); p.over(s)
def shank(p, hip, knee, foot, front, lift=0, toe=0):
    """A leg seen from the front or from behind, by its points."""
    c = P1 if front else P0; q = Pic(); fy = foot[1]; h = 5 - lift * 1.4
    s = Pic(); s.put(mask([(foot[0] - 2.8, fy - h), (foot[0] + 2.8, fy - h), (foot[0] + 3.5 + toe, fy - 2.6), (foot[0] + 3.5 + toe, fy), (foot[0] - 3.5 + toe, fy), (foot[0] - 3.5 + toe, fy - 2.6)]), S1_ if front else S0); m = s.a[..., 3] > 0
    if front: s.put(m & (np.indices(m.shape)[0] == int(fy - 3)), S2_)
    s.grow(K); p.over(s); q.put(limb(hip, knee, 6.4, 5.4) | limb(knee, (foot[0], fy - 5), 5.3, 4.8), c); m = q.a[..., 3] > 0
    if front: q.put(limb((hip[0] + 1.6, hip[1]), (knee[0] + 1.5, knee[1]), 1.8, 1.4) & m, P2); q.put(limb((foot[0] - 2, fy - 6), (foot[0] + 1, fy - 5.6), 1, 1) & m, P0)
    q.grow(K); p.over(q)
def gait_(t):
    """Where a foot is: how far forward (-1..1) and how high."""
    t %= 1
    if t < .58: return 1 - 2 * t / .58, 0
    u = (t - .58) / .42; return -math.cos(u * math.pi), math.sin(u * math.pi) ** 1.2
def stride(view, t, free=False):
    """Towards us, or away."""
    p = Pic(); B.AIR["lag"] = -.75 * wave(t - .1); m = 1 if view == "front" else -1; (z1, u1), (z2, u2) = gait_(t), gait_(t + .5)
    bob = .55 * math.cos(4 * math.pi * (t - .04)); shift = 1.0 * wave(t + .02); hx = CX - shift * -.0 + (-shift if m > 0 else -shift) * .8; hy = GY - 15.3 + bob; top = hy - 19.5; sx = CX - shift * .25
    legs = []
    for s, z, u in ((-1, z1, u1), (1, z2, u2)):
        hip = (hx + s * 3.5, hy + (.4 if u else 0)); foot = (hx * .35 + CX * .65 + s * 3.1, GY - 1.2 + m * z * 1.2 - u * 3.6); knee = ((hip[0] + foot[0]) / 2 + s * .5, (hip[1] + foot[1] - 5) / 2 + 1 - u * 1.2 + (z > 0) * z * .4); legs.append((z * m, hip, knee, foot, u))
    for z, hip, knee, foot, u in sorted(legs, key=lambda q: q[0]): shank(p, hip, knee, foot, z > -.35 or u == 0 and z > -.8, u)
    def swing(s, z):  # z: how far this hand is towards us
        if m < 0: a = (sx + s * 6.5, top + 4.7); bone(p, a, (a[0] + s * 1.1, a[1] + 7), (a[0] + s * .9, a[1] + 13.1 - abs(z) * .55), True); return  # from behind they only hang, and rise a little
        a = (sx + s * 6.7, top + 4.7 - s * shift * .25); fwd = max(0, z); k = (a[0] + s * (1.5 - fwd * .4), a[1] + 7 - abs(z) * .7); h = (a[0] + s * (1.7 - fwd * 3.0), a[1] + 13.2 - fwd * 2.4 - max(0, -z) * 1.2); bone(p, a, k, h, True, cuff=z > -.6)
    zs = {-1: -z1 * m, 1: -z2 * m}; skip = -m if free else 0
    for s in (-1, 1):
        if (m < 0 or zs[s] <= .15) and s != skip: swing(s, zs[s])
    torso(p, view, sx, top, hx, hy, 4)
    for s in (-1, 1):
        if m > 0 and zs[s] > .15 and s != skip: swing(s, zs[s])
    head(p, view, sx - shift * .15, top - 9.4, 4); B.AIR["lag"] = 0; return p
CYC = [(33, 3, 16), (21, 17, 0), (3, 8, 0), (-15, 3, -3), (-31, 8, -26), (-17, 44, -38), (12, 56, -8), (35, 28, 10)]
def pose_at(i):
    p = [CYC[(int(i) + j) % 8] for j in (-1, 0, 1, 2)]; t = i % 1
    return tuple(.5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * t + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * t * t + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * t ** 3) for q in (0, 1, 2))
def aside(t, free=False):
    i = t * 8; a, b = pose_at(i % 8), pose_at((i + 4) % 8); s = lambda z: (-z * .72, -z * .72 + 13 + max(0, -z) * .55); p = Pic(); late = wave(2 * t - .12); B.AIR["lag"] = .8 + .55 * late
    fall = lambda q: A * math.cos(math.radians(q[0])) + D * math.cos(math.radians(q[0] - q[1])) + max(-x * math.sin(math.radians(q[2])) + 3 * math.cos(math.radians(q[2])) for x in (-3, 5.6))
    hx, hy = CX - .5, GY - max(fall(a), fall(b)); top = hy - 19.5; sx = hx + 1.1
    arm(p, (sx + 1.6, top + 4), *s(b[0]), False, 4); leg(p, (hx + 1, hy), *b[:2], False, 4, True, b[2]); leg(p, (hx - .6, hy), *a[:2], True, 4, True, a[2])
    torso(p, "side", sx, top, hx, hy, 4, .8 + .8 * late); head(p, "side", sx + 1.2, top - 9.4 + (.35 * late), 4)
    B.AIR["lag"] = 0
    if not free: arm(p, (sx - 1.4, top + 4.2), *s(a[0]), True, 4)
    return p
def still(view, free=False):
    p = Pic(); m = 1 if view == "front" else -1
    if view == "side":
        hx, hy = CX - .5, GY - 14.9; top = hy - 19.5; sx = hx
        arm(p, (sx + 1.6, top + 4), 8, 18, False, 4); leg(p, (hx + 1, hy), 7, 7, False, 4); leg(p, (hx - .6, hy), -3, 1, True, 4); torso(p, view, sx, top, hx, hy, 4); head(p, view, sx + 1.4, top - 9.4, 4)
        if not free: arm(p, (sx - 1.4, top + 4.2), -4, 16, True, 4)
        return p
    hy = GY - 15; top = hy - 19.5; hx = CX - .7 * m; sx = CX + .2 * m
    for s, knee, foot in ((-1, .3, 0), (1, 1.3, 1.5)): s *= m; shank(p, (hx + s * 3.5, hy), (hx + s * (3.5 + knee), hy + 5.5), (hx + s * (3.3 + foot), GY), True)
    a = (sx - 6.7 * m, top + 4.8); b = (sx + 6.7 * m, top + 4.5)
    if not free: bone(p, a, (a[0] - 2 * m, a[1] + 7), (a[0] - 2.3 * m, a[1] + 13.6), True)
    if m > 0: bone(p, b, (b[0] + 2.9, b[1] + 6.7), (b[0] + .2, b[1] + 12.4), True, hand=False)
    else: bone(p, b, (b[0] - 2.9, b[1] + 6.7), (b[0] - .2, b[1] + 12.4), True, hand=False)
    torso(p, view, sx, top, hx, hy, 4); head(p, view, sx + .5 * m, top - 9.4, 4); return p
DROP = 5
def seat(view, free=False, bars=False):
    p = Pic(); hy = GY - 10; top = hy - 19.5; hx = sx = CX
    if view == "side":
        hx = sx = CX - 3; arm(p, (sx + 1.8, top + 4.2), *((62, 88) if bars else (24, 62)), False, 4)
        leg(p, (hx + 1.6, hy - .4), 74, 76, False, 4); leg(p, (hx, hy), 72, 70, True, 4); torso(p, view, sx, top, hx, hy - 1.6, 4); q = Pic(); q.put(limb((hx + .4, hy), down((hx, hy), 72, 6.2), 6.4, 5.6), P1); m = q.a[..., 3] > 0; q.put(limb((hx + 1, hy - 1.6), (hx + 6, hy + .2), 1.6, 1.4) & m, P2); q.grow(K); p.over(q)
        head(p, view, sx + 1.4, top - 9.4, 4)
        if not free: arm(p, (sx - 1.2, top + 4.4), *((58, 86) if bars else (18, 60)), True, 4)
        return p
    front = view == "front"
    if not front:
        for s in (-1, 1): shank(p, (hx + s * 3.6, hy), (hx + s * 3.8, hy + 3), (hx + s * 3.9, GY - .6), False)
    elif not free: pass
    arms = lambda: [bone(p, (sx + s * 6.7, top + 4.8), (sx + s * 8.2, top + 11.6), (sx + s * (5.2 if front else 7.6), top + 17.4 if front else top + 17), True) for s in (-1, 1) if not (free and s == (-1 if front else 1))]
    if not front: arms()
    torso(p, view, sx, top, hx, hy - 1.4, 4)
    if front:
        for s in (-1, 1):
            shank(p, (hx + s * 3.7, hy + 1.2), (hx + s * 4.1, hy + 1.6), (hx + s * 4.1, GY), True); q = Pic(); q.put(limb((hx + s * 3.6, hy - .6), (hx + s * 4.1, hy + 1.6), 6.6, 6.4), P1); m = q.a[..., 3] > 0; q.put(limb((hx + s * 3.6 + .6, hy - .4), (hx + s * 4.1 + 1, hy + .8), 2.6, 2.4) & m, P2); q.grow(K); p.over(q)
        arms()
    head(p, view, sx, top - 9.4, 4); return p
def trunk(view):
    p = Pic(); hy = GY - 10; top = hy - 19.5; sx = CX if view != "side" else CX - 1; torso(p, view, sx, top, sx, hy, 4); head(p, view, sx + (1.4 if view == "side" else 0), top - 9.4, 4); return p
# ------------------------------------------------------------ the small face
# eyes: the left one, 4 wide, three rows; the right one is its mirror image
E_ = {"open": ["kkkk", ".wii", ".wii"], "wide": ["kkkk", "wwiw", "wwiw", ".ww."], "joy": [".kk.", "k..k", "...."], "soft": ["kkkk", ".wii", ".ddd"], "shut": ["....", "kkkk", ".dd."], "low": ["....", "kkkk", ".wii"], "glare": ["kk..", ".kkk", ".wii"], "plead": ["..kk", "kkii", ".wii"], "aside": ["kkkk", "iiw.", "iiw."]}
S_ = {"flat": (-2, ["mmmm"]), "smile": (-3, ["m....m", ".mmmm."]), "warm": (-2, ["m..m", ".mm."]), "grin": (-3, ["mmmmmm", ".tttt.", "..mm.."]), "laugh": (-3, ["mmmmmm", "mttttm", ".morm.", "..mm.."]), "small": (-1, ["mm"]), "sad": (-2, [".mm.", "m..m"]), "wave": (-2, [".m.m", "m.m."]), "grit": (-2, ["mmmm", "tmtm", "mmmm"]), "frown": (-3, [".mmmm.", "m....m"]), "gasp": (-1, ["mm", "oo", "mm"]), "smirk": (-2, ["....m", "mmmm."]), "talk": (-2, ["mmmm", ".oo."]), "shout": (-2, ["mmmm", "oooo", ".mm."])}
QUICK = {"calm": ("open", 0, "flat", 0), "happy": ("soft", -1, "smile", 1), "warm": ("soft", 0, "warm", 1), "laughing": ("joy", -1, "laugh", 1), "excited": ("wide", -1, "grin", 1), "shy": ("aside", 0, "small", 2), "sad": ("low", 1, "sad", 0), "worried": ("plead", 1, "wave", 0), "scared": ("wide", 1, "grit", 0), "angry": ("glare", 2, "frown", 0), "smug": ("soft", 3, "smirk", 0), "surprised": ("wide", -1, "gasp", 0), "curious": ("open", 3, "small", 0), "tired": ("low", 0, "flat", 0)}
def small(p, x, y, mood, blink, talk):
    """Wipes the drawn face and draws this one, on the same head."""
    X, Y = round(x), round(y); eye, brow, mouth, red = QUICK[mood]; c = {"k": K, "w": "#ecd2bf", "i": "#2a2230", "d": SD, "n": NOSE, "m": "#8d4c48", "o": "#4a1f2a", "t": "#ead8c8", "r": "#b45c58"}
    skin = {rgb(q) for q in (SK, "#ecd2bf", "#2a2230", NOSE, "#8d4c48")}
    for yy in range(Y + 1, Y + 9):
        for xx in range(X - 6, X + 7):
            q = tuple(int(v) for v in p.a[yy, xx, :3]); inside = Y + 1 <= yy <= Y + 3 and (X - 6 <= xx < X - 2 or X + 2 <= xx < X + 6)
            if q in skin or (inside and q == rgb(K) and yy == Y + 1 and p.a[yy - 1, xx, 3] and tuple(int(v) for v in p.a[yy - 1, xx, :3]) != rgb(K)): p.a[yy, xx] = rgb(SK) + (255,)
    rows = E_["shut" if blink and eye != "joy" else eye]; p.rows(X - 6, Y + 1, rows, c); p.rows(X + 2, Y + 1, [q[::-1] for q in rows], c); p.rows(X, Y + 5, ["n"], c)
    if red: p.rows(X - 6, Y + 5, ["rr"], {"r": "#cf7a63"}); p.rows(X + 4, Y + 5, ["rr"], {"r": "#cf7a63"})
    if talk: mouth = {"smile": "grin", "warm": "talk", "laugh": "grin", "grin": "laugh", "frown": "shout", "grit": "gasp", "gasp": "small"}.get(mouth, "talk")
    dx, rows = S_[mouth]; p.rows(X + dx, Y + 7 - (len(rows) > 3), rows, c)
def faces(base, sit):
    """Only the pixels that differ from the calm drawing."""
    top = GY - (10 if sit else 15) - 19.5; x = CX if sit else CX + .2 + .5; out = {}
    for m in QUICK:
        for b in (0, 1):
            for t in (0, 1): p = Pic(); p.a = base.a.copy(); small(p, x, top - 9.4, m, b, t); out[f"{m}{b}{t}"] = p
    return out
# ------------------------------------------------------------------- the file
CH = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
class Book:
    def __init__(s): s.pal, s.pages = {}, {}
    def add(s, name, p, base=None):
        out, last, n = [], None, 0
        flat = p.a.reshape(-1, 4); same = (flat == base.a.reshape(-1, 4)).all(1) if base is not None else None
        def end():
            if last is not None: out.append(last + (str(n) if n > 1 else ""))
        for i, q in enumerate(flat):
            c = "." if q[3] == 0 or (same is not None and same[i]) else CH[s.pal.setdefault("#%02x%02x%02x" % tuple(q[:3]), len(s.pal))]
            if c == last: n += 1
            else: end(); last, n = c, 1
        if last != ".": end()
        s.pages[name] = "".join(out)
    def save(s, path): path.write_text("// Made by art/sebas/move.py: run it again instead of editing this.\nexport const [W, H] = [%d, %d];\nexport const PAL = %s;\nexport const PAGES = %s;\n" % (B.WW, B.HH, json.dumps(list(s.pal)), json.dumps(s.pages, indent=0)), encoding="utf-8")
LAGS = (.5, 1, 1.6, -.5, -1, -1.6)
def everything():
    b = {}
    for free in (False, True):
        f = "free " if free else ""
        for v, n in (("front", "down"), ("back", "up")): b[f"{f}{n}"] = still(v, free); [b.__setitem__(f"{f}{n} {i}", stride(v, i / N, free)) for i in range(N)]; b[f"{f}sit {n}"] = seat(v, free)
        b[f"{f}right"] = still("side", free); [b.__setitem__(f"{f}right {i}", aside(i / N, free)) for i in range(N)]; b[f"{f}sit right"] = seat("side", free)
    # The same stillness with his hair somewhere else in the air.
    for n, lag in enumerate(LAGS, 1):
        B.AIR["lag"] = lag
        for free in (False, True):
            f = "free " if free else ""
            for v, k in (("front", "down"), ("back", "up"), ("side", "right")): b[f"{f}{k} ~{n}"] = still(v, free)
            b[f"{f}sit down ~{n}"] = seat("front", free)
    B.AIR["lag"] = 0
    b["ride"] = seat("side", bars=True)
    for v in ("side", "front", "back"): b["trunk " + v] = trunk(v)
    return b
def posting(ra, paper=False, eyes=0, nod=0):
    """Standing at the mailbox, his near hand somewhere on the way to the slot."""
    p = Pic(); hx, hy = CX - .5, GY - 14.9; top = hy - 19.5; sx = hx + (.6 if ra[0] > 25 else 0)
    arm(p, (sx + 1.6, top + 4), 8, 18, False, 4); leg(p, (hx + 1, hy), 7, 7, False, 4); leg(p, (hx - .6, hy), -3, 1, True, 4); torso(p, "side", sx, top, hx, hy, 4); head(p, "side", sx + 1.4 + nod * .6, top - 9.4 + nod, 4, eyes); a = (sx - 1.4, top + 4.2)
    if paper:
        g = down(down(a, ra[0], 7.4), ra[1], 10.4); q = Pic(); q.put(mask([(g[0] - 1.5, g[1] - 3), (g[0] + 7.5, g[1] - 4), (g[0] + 7.5, g[1] + .8), (g[0] - 1.5, g[1] + 1.8)]), "#e7d8b8"); q.a[round(g[1] - 2), round(g[0] + 3)] = rgb("#a83834") + (255,); q.grow(K); p.over(q)
    arm(p, a, *ra, True, 4); return p
POST = [((-2, 14),), ((8, 40), True), ((20, 64), True), ((34, 82), True), ((44, 88), True), ((43, 88), True, 0, 1), ((44, 88), False, 1, 1), ((34, 74),), ((16, 40),), ((-2, 14),), ((-2, 14), False, 1, 1)]
if __name__ == "__main__":
    film = HERE.parents[1] / "src/game/art/letter"; sheet([aside(i / N).image() for i in range(N)]).save(film / "walk.png"); ps = sheet([posting(*q).image() for q in POST]); ps.save(film / "post.png"); print(iterate(ps, HERE / "iterations", "post", 4))
    b = everything(); bk = Book(); [bk.add(k, p) for k, p in b.items()]
    for sit, name in ((False, "down"), (True, "sit down")): [bk.add(f"face {'sit' if sit else 'up'} {k}", p, b[name]) for k, p in faces(b[name], sit).items()]
    bk.save(HERE.parents[1] / "src/game/town/hero.data.js"); print(len(bk.pages), "pages", len(bk.pal), "colours", sum(map(len, bk.pages.values())) // 1024, "KB")
    print("bottom rows", {k: int(np.where(p.a[..., 3].any(1))[0].max()) for k, p in b.items() if " " not in k}, "top", min(int(np.where(p.a[..., 3].any(1))[0].min()) for p in b.values()), "sides", min(int(np.where(p.a[..., 3].any(0))[0].min()) for p in b.values()), max(int(np.where(p.a[..., 3].any(0))[0].max()) for p in b.values()))
    im = lambda p: p.image(); W = Image.new("RGBA", (12 * 41, 5 * 63), "#6b6679")
    for r, n in enumerate(("down", "up", "right")): [W.alpha_composite(im(b[f"{n} {i * 2}"]), (i * 41, r * 63)) for i in range(12)]
    [W.alpha_composite(im(b[k]), (i * 41, 189)) for i, k in enumerate(("down", "up", "right", "sit down", "sit up", "sit right", "ride", "trunk side", "trunk front", "trunk back", "free down", "free right"))]
    fs = faces(b["down"], False); [W.alpha_composite(im(fs[m + "00"]).crop((0, 0, 41, 62)), (i * 41, 252)) for i, m in enumerate(list(QUICK)[1:13])]
    print(iterate(W, HERE / "iterations", "move", 4))
