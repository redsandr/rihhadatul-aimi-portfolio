"""One skeleton for everybody, with the measures he approved for Sebas. A person
is a set of numbers (height, shoulders, limbs), a head, and a painter for the
clothes. Limbs are coloured along their length: sleeve, skin, glove, boot."""
import math, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent / "sebas"), str(HERE.parent / "kota")]
import build as B, face as F
from build import Pic, mask, spline, lock, limb, down, rgb, K, np
from PIL import Image
W, H, CX, GY = 84, 92, 42, 88
N = 24
AIR = {"lag": 0, "shut": False}
def wind(view, k=1):
    """The crown holds still and the tips come after. Nothing in front of the face moves."""
    lag = AIR["lag"] * k
    def f(a, b, *c):
        w = max(0, min(1.6, (b + 9) / 11)) * (1.25 if c else .8)
        if view == "front" and abs(a) < 6.6 and b < 4: w = 0
        if view == "side" and a > -1 and b < 4: w *= .35
        return (a - lag * w, b - abs(lag) * .22 * w, *c)
    return f
wave = lambda t: math.sin(t * 2 * math.pi)
YY, XX = np.mgrid[0:H, 0:W]
def new(): F.SIZE[:] = [W, H]; return Pic()
# sh half shoulder, wa half waist, hp half hem, to torso, th thigh, sn shin, aw arm width, lw leg width, hs how far apart the hips are
MAN = dict(sh=7, wa=6.6, hp=7, to=19.5, th=6.2, sn=5.8, aw=6, lw=6.4, hs=3.6, hem=3.4, side=5.4, ua=7.4, fa=6.6)
WOMAN = dict(sh=6, wa=4.6, hp=6, to=18.4, th=6.4, sn=5.9, aw=4.8, lw=5.6, hs=3, hem=2, side=4.8, ua=6.9, fa=6.3)
GIRL = dict(sh=4.8, wa=4.6, hp=5, to=13.6, th=4.2, sn=4, aw=4.2, lw=4.4, hs=2.4, hem=1.6, side=4.2, ua=5.2, fa=4.8)
def tube(p, pts, w, segs, near=True, light=1, grow=True):
    """A limb through these points. segs: (until, (dark, mid, light)[, extra width])."""
    q = Pic(); full = np.zeros((H, W), bool); best = np.full((H, W), 1e9); s_ = np.zeros((H, W)); off = np.zeros((H, W)); L = [math.hypot(b[0] - a[0], b[1] - a[1]) or .01 for a, b in zip(pts, pts[1:])]; T = sum(L); at = 0; n = len(pts) - 1
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        d = ((b[0] - a[0]) / L[i], (b[1] - a[1]) / L[i]); u = (XX + .5 - a[0]) * d[0] + (YY + .5 - a[1]) * d[1]; c = np.clip(u, 0, L[i]); ex, ey = XX + .5 - a[0] - c * d[0], YY + .5 - a[1] - c * d[1]; r = np.hypot(ex, ey); k = r < best; best = np.where(k, r, best); s_ = np.where(k, (at + c) / T, s_); off = np.where(k, ex, off); at += L[i]
        full |= limb(a, b, w[i], w[i + 1])
    lo = 0
    for until, col, *more in segs:
        m = full & (s_ >= lo) & (s_ <= until)
        if more: m |= (best <= np.interp(s_, np.linspace(0, 1, len(w)), w) / 2 + more[0]) & (s_ >= lo) & (s_ <= until)
        c = col if near else (col[0],) * 3; half = np.interp(s_, np.linspace(0, 1, len(w)), w) / 2; q.put(m, c[1]); q.put(m & (off * light > half * .34), c[2] if near else c[0]); q.put(m & (off * light < -half * .55), c[0]); lo = until
    if grow: q.grow(K)
    p.over(q); return q
def hand(p, h, to, col, near=True, w=4):
    n = math.hypot(to[0], to[1]) or 1; u = (to[0] / n, to[1] / n); q = Pic(); q.put(limb((h[0] - u[0], h[1] - u[1]), (h[0] + u[0] * 2.2, h[1] + u[1] * 2.2), w, w - .3), col[1] if near else col[0]); q.grow(K); p.over(q)
def fist(p, h, col):
    """Closed round something: knuckles in the light, two lines between the fingers."""
    x, y = round(h[0]), round(h[1]); p.rows(x - 3, y - 3, [".kkkk.", "kmllmk", "kdmmdk", "kmmmmk", "kddmdk", ".kkkk."], {"k": K, "d": col[0], "m": col[1], "l": col[2]})
class Man:
    """k: numbers. arm: segments shoulder to wrist. leg: hip to ankle. palm, shoe: colours."""
    def __init__(s, id, base, skin, hair, **k):
        s.id, s.b = id, {**base, **k.pop("size", {})}; s.skin, s.hair = skin, hair; s.glove = None; s.k = k
        for a, v in dict(arm=[(1, ("#17131c", "#231e29", "#322b39"))], armfar=None, leg=[(1, ("#1b1b28", "#282838", "#38384a"))], shoe=("#2b1c1c", "#4b3029", "#694536"), palm=None, palmfar=None, torso=None, before=None, after=None, skirt=None, head=None, coat=("#17131c", "#231e29", "#322b39"), trim=None, item=None, pose="hang", top_=0).items(): setattr(s, a, k.get(a, v))
        s.h = {}; s.palm = s.palm or skin; draw = s.head; s.head = lambda *a: draw(s, *a); s.tall = GY - (s.b["th"] + s.b["sn"] + 3 + s.b["to"])
    def foot(s, p, a, side, tilt, near, wide=1.0):
        c, z = math.cos(math.radians(tilt)), math.sin(math.radians(tilt)); f = s.k.get("foot", 1); shp = [(-2.8, -2.4), (1.8, -2.4), (2.8, -.6), (5 * f, .2), (5.8 * f, 1.6), (5.6 * f, 3), (-3, 3)] if side else [(-2.7, -2.6), (2.7, -2.6), (3.3, 0), (3.4, 3), (-3.4, 3), (-3.3, 0)]
        q = Pic(); q.put(mask([(a[0] + x * c + y * z, a[1] - x * z + y * c) for x, y in shp]), s.shoe[1] if near else s.shoe[0]); m = q.a[..., 3] > 0
        if near: q.put(m & np.roll(m, 1, 0) & ~np.roll(m, 2, 0), s.shoe[2]); q.put(m & ~np.roll(m, -1, 0), s.shoe[0])
        q.grow(K); p.over(q)
    def legside(s, p, hip, a1, a2, near, tilt=0):
        b = s.b; k = down(hip, a1, b["th"]); a = down(k, a1 - a2, b["sn"]); s.foot(p, a, True, tilt, near); e = down(k, a1 - a2, b["sn"] - 1.4); tube(p, [hip, k, e], [b["lw"], b["lw"] - 1, b["lw"] - 1.6], s.leg, near)
    def legfront(s, p, hip, knee, foot, near, lift=0):
        b = s.b; s.foot(p, (foot[0], foot[1] - 3), False, 0, near); tube(p, [hip, knee, (foot[0], foot[1] - 4.8 + lift * .6)], [b["lw"], b["lw"] - .9, b["lw"] - 1.5], s.leg, near)
    def armpts(s, p, a, e, h, near, far=False, show=True):
        segs = s.armfar if far and s.armfar else s.arm; palm = s.palmfar if far and s.palmfar else s.palm
        s.h["R" if far else "L"] = (h, e)
        iron = bool(far and s.armfar); near = near or iron
        if show: hand(p, h, (h[0] - e[0], h[1] - e[1]), palm, near, 5.6 if iron else min(4.2, s.b["aw"] - .9))
        w = s.b["aw"]; tube(p, [a, e, h], [w, w - .4, w - 1], segs, near)
    def armside(s, p, sh, a1, a2, near, far=False): e = down(sh, a1, s.b["ua"]); s.armpts(p, sh, e, down(e, a2, s.b["fa"]), near, far)
    def body(s, p, view, sx, top, hx, hy, sway=0):
        b = s.b; side = view == "side"; w = b["side"] if side else b["sh"]; wa = b["side"] * b["wa"] / b["sh"] + .5 if side else b["wa"]; hp = b["side"] * b["hp"] / b["sh"] + .3 if side else b["hp"]; hem = b["hem"]; t = Pic()
        t.shape([(sx - w + .4, top + 3), (sx - w * .42, top - .2), (sx + w * .42, top - .2), (sx + w - .4, top + 3), (hx + wa, hy - 6.5), (hx + hp, hy + hem - .6, 1), (hx + 1, hy + hem + .3), (hx - hp - sway, hy + hem - .6, 1), (hx - wa, hy - 6.5)], s.coat[1]); m = t.a[..., 3] > 0
        g = Paint(t, m, sx, top, hx, hy, w, sway, s); g.ins([(sx - w - 2, top - 2), (sx - w * .55, top - 2), (hx - wa * .5, hy + hem), (hx - w - 4, hy + hem)], s.coat[0])
        if not side: g.ins([(sx + w * .6, top + 3), (sx + w + 3, top + 2), (hx + w + 3, hy + hem), (hx + wa * .68, hy + hem)], s.coat[2])
        if s.torso: s.torso(g, view)
        t.grow(K); p.over(t)
        if s.trim: s.trim(p, view, g)
    def layer(s, p, what, view, g):
        f = getattr(s, what)
        if f: f(p, view, g)
    # ------------------------------------------------------------ the poses
    def geo(s, sx, top, hx, hy, sway=0, **k): return G(sx=sx, top=top, hx=hx, hy=hy, sway=sway, s=s, **k)
    # The hand that holds something. The elbow bends, the thing sits in the fist
    # and the fingers close round it. It is his right hand from every side.
    def reach(s, view, a, t=None):
        """Elbow and hand, from the shoulder a. out is away from the body."""
        kind = s.pose; b = s.b; go = 0 if t is None else wave(2 * t - .1)
        if view == "side": a1, a2 = {"up": (-7, 83), "pole": (20, 118), "stick": (12, 44)}[kind]; e = down(a, a1 + go * 2, b["ua"]); return e, down(e, a2 + go * 3, b["fa"])
        o = -1 if view == "front" else 1; ex, ey, hx, hy = {"up": (1.5, b["ua"] - .4, -3.4, b["ua"] + 2.2), "pole": (2.4, b["ua"] - .6, -.6, 1.6), "stick": (2, b["ua"] - .4, 3, b["ua"] + b["fa"] - 1.6)}[kind]
        return (a[0] + o * ex, a[1] + ey), (a[0] + o * hx, a[1] + hy + go * .4)
    def carry(s, p, view, a, g, t=None):
        e, h = s.reach(view, a, t); w = s.b["aw"]
        if view == "back": s.item(p, view, h, g, "over"); fist(p, h, s.palm)
        tube(p, [a, e, h], [w, w - .4, w - 1.2], s.arm, True)
        if view != "back": s.item(p, view, h, g, "over"); fist(p, h, s.palm)
    def under(s, p, view, a, g, free, t=None):
        if s.item and not free and s.pose != "hang": s.item(p, view, s.reach(view, a, t)[1], g, "under")
    def hang(s, p, view, g, free):
        """A thing that hangs from a straight arm: drawn last, with the hand over it."""
        if s.item and not free and s.pose == "hang": h = s.h["R" if view == "back" else "L"][0]; s.item(p, view, h, g, "over"); view != "back" and fist(p, h, s.palm)
    def lift(s, free): return bool(s.item and s.pose != "hang") and not free
    def still(s, view, feel=None, breath=0, free=False, drawn=False):
        p = new(); b = s.b; m = 1 if view == "front" else -1; L = b["th"] + b["sn"] + 3; held = s.lift(free)
        if view == "side":
            hx, hy = CX - .5, GY - L + .2; top = hy - b["to"] - breath; g = s.geo(hx, top, hx, hy, drawn=drawn); s.layer(p, "before", view, g); s.armside(p, (hx + 1.6, top + 4), 8, 18, False, True); s.legside(p, (hx + 1, hy), 7, 7, False); s.legside(p, (hx - .6, hy), -3, 1, True)
            a = (hx - 1.4, top + 4.2); s.body(p, view, hx, top, hx, hy); s.layer(p, "skirt", view, g); s.under(p, view, a, g, free); s.head(p, view, hx + 1.4, top - 9.4, feel)
            if held: s.carry(p, view, a, g)
            elif not free: s.armside(p, a, -4, 14, True)
            s.hang(p, view, g, free); s.layer(p, "after", view, g); return p
        hy = GY - L + .2; top = hy - b["to"] - breath; hx = CX - .6 * m; sx = CX + .2 * m; g = s.geo(sx, top, hx, hy, drawn=drawn); s.layer(p, "before", view, g)
        for q, kn, ft in ((-1, .3, 0), (1, .9, 1.1)): q *= m; s.legfront(p, (hx + q * b["hs"], hy), (hx + q * (b["hs"] + kn), hy + b["th"]), (hx + q * (b["hs"] - .2 + ft), GY), True)
        w = b["sh"]; u, f = b["ua"], b["fa"]; mine = (sx - m * (w - .5), top + 4.6)
        for q, e, h in ((-m, 1.6, 1.7), (m, 1.3, .7)):
            a = (sx + q * (w - .5), top + 4.6)
            if q == -m and (free or held):
                if held and view == "back": s.carry(p, view, a, g)
                continue
            if q == -m and view == "back" and s.item: s.h["R"] = ((a[0] + q * h, a[1] + u + f - .5), 0); s.hang(p, view, g, free)
            s.armpts(p, a, (a[0] + q * e, a[1] + u - .3), (a[0] + q * h, a[1] + u + f - .5), True, q == m)
        s.h["L"] = ((mine[0] - m * 1.7, mine[1] + u + f - .5), 0)
        s.body(p, view, sx, top, hx, hy); s.layer(p, "skirt", view, g)
        if view == "front": s.under(p, view, mine, g, free)
        s.head(p, view, sx + .4 * m, top - 9.4, feel)
        if view == "back": s.under(p, view, mine, g, free)
        elif held: s.carry(p, view, mine, g)
        if view == "front": s.hang(p, view, g, free)
        s.layer(p, "after", view, g); return p
    def aside(s, t, feel=None, free=False, drawn=False):
        """Walking to the right."""
        from move_ import pose_at
        b = s.b; i = t * 8; k = s.k.get("step", 1); a, c = [tuple(v * k if j < 2 else v for j, v in enumerate(pose_at(q % 8))) for q in (i, i + 4)]; late = wave(2 * t - .12); w = lambda z: (-z * .72, -z * .72 + 13 + max(0, -z) * .55); p = new(); AIR["lag"] = .8 + .55 * late
        fall = lambda q: b["th"] * math.cos(math.radians(q[0])) + b["sn"] * math.cos(math.radians(q[0] - q[1])) + max(-x * math.sin(math.radians(q[2])) + 3 * math.cos(math.radians(q[2])) for x in (-3, 5.6))
        hx, hy = CX - .5, GY - max(fall(a), fall(c)); top = hy - b["to"]; sx = hx + 1.1; g = s.geo(sx, top, hx, hy, .8 + .8 * late, walk=t, drawn=drawn); s.layer(p, "before", "side", g); s.armside(p, (sx + 1.6, top + 4), *w(c[0]), False, True); s.legside(p, (hx + 1, hy), *c[:2], False, c[2]); s.legside(p, (hx - .6, hy), *a[:2], True, a[2])
        ar = (sx - 1.4, top + 4.2); s.body(p, "side", sx, top, hx, hy, .8 + .8 * late); s.layer(p, "skirt", "side", g); s.under(p, "side", ar, g, free, t); s.head(p, "side", sx + 1.2, top - 9.4 + .35 * late, feel)
        if s.lift(free): s.carry(p, "side", ar, g, t)
        elif not free: s.armside(p, ar, *w(a[0] * s.k.get("hold", 1)), True)
        s.hang(p, "side", g, free); s.layer(p, "after", "side", g); AIR["lag"] = 0; return p
    def stride(s, view, t, free=False, drawn=False):
        """Towards us, or away. The weight goes over the foot that is down."""
        p = new(); b = s.b; m = 1 if view == "front" else -1; L = b["th"] + b["sn"] + 3; z_ = L / 15; (z1, u1), (z2, u2) = gait(t), gait(t + .5); held = s.lift(free); mine = -m
        bob = .55 * math.cos(4 * math.pi * (t - .04)); shift = wave(t + .02); hx = CX - shift * .8; hy = GY - L - .1 + bob; top = hy - b["to"]; sx = CX - shift * .25; g = s.geo(sx, top, hx, hy, walk=t, drawn=drawn); AIR["lag"] = -.75 * wave(t - .1); s.layer(p, "before", view, g); legs = []
        for q, z, u in ((-1, z1, u1), (1, z2, u2)):
            hip = (hx + q * b["hs"], hy + (.4 if u else 0)); foot = (hx * .35 + CX * .65 + q * (b["hs"] - .4), GY - .6 + m * z * .9 - u * 3.4 * z_); knee = ((hip[0] + foot[0]) / 2 + q * .5, hip[1] + b["th"] - u * 1.6 * z_ + max(0, z) * .4); legs.append((z * m, hip, knee, foot, u))
        for z, hip, knee, foot, u in sorted(legs, key=lambda q: q[0]): s.legfront(p, hip, knee, foot, z > -.35 or u == 0 and z > -.8, u)
        w = b["sh"]; ua, fa = b["ua"], b["fa"]; at = lambda q: (sx + q * (w - .5), top + 4.6 - q * shift * .25)
        def swing(q, z):
            a = at(q); z *= s.k.get("hold", 1) if q == mine else 1; far = q == m
            if m < 0: s.armpts(p, a, (a[0] + q * 1.1, a[1] + ua), (a[0] + q * .9, a[1] + ua + fa - 1 - abs(z) * .55), True, far); return
            f = max(0, z); s.armpts(p, a, (a[0] + q * (1.5 - f * .4), a[1] + ua - abs(z) * .7), (a[0] + q * (1.7 - f * 3), a[1] + ua + fa - .9 - f * 2.4 - max(0, -z) * 1.2), True, far)
        zs = {-1: -z1 * m, 1: -z2 * m}; skip = mine if free or held else 0
        if held and view == "back": s.carry(p, view, at(mine), g, t)
        for q in (-1, 1):
            if q != skip and (m < 0 or zs[q] <= .15):
                if m < 0 and q == mine and s.item: a = at(q); s.h["R"] = ((a[0] + q * .9, a[1] + ua + fa - 1.4), 0); s.hang(p, view, g, free)
                swing(q, zs[q])
        s.body(p, view, sx, top, hx, hy); s.layer(p, "skirt", view, g)
        for q in (-1, 1):
            if m > 0 and zs[q] > .15 and q != skip: swing(q, zs[q])
        if view == "front": s.under(p, view, at(mine), g, free, t)
        s.head(p, view, sx + .4 * m - shift * .15, top - 9.4)
        if view == "back": s.under(p, view, at(mine), g, free, t)
        elif held: s.carry(p, view, at(mine), g, t)
        if view == "front" and not free and not held and s.item: s.hang(p, view, g, free)
        s.layer(p, "after", view, g); AIR["lag"] = 0; return p
    def sat(s): L = s.b["th"] + s.b["sn"] + 3; up = GY - L + .2; return up + round(GY - 10 - min(3, max(0, math.ceil(s.b["sn"] - 6))) - up)
    def seat(s, view, feel=None, free=False, bars=False):
        """On a chair, or with both hands on the bars. Anything he carried is put away."""
        p = new(); b = s.b; hy = s.sat(); top = hy - b["to"]; hem = b["hem"]; b["hem"] = min(hem, 2.6); w = b["sh"]; ua, fa = b["ua"], b["fa"]; lap = s.k.get("lap")
        try:
            if view == "side":
                hx = sx = CX - 3; g = s.geo(sx, top, hx, hy - 1.6, sit=True); s.layer(p, "before", view, g); p.a[hy_(hy + 5):] = 0; s.armside(p, (sx + 1.8, top + 4.2), *((62, 88) if bars else (24, 62)), False, True); th = 72; room = GY - 3 - hy - b["th"] * math.cos(math.radians(th)); bend = math.degrees(math.acos(max(-1, min(1, room / b["sn"]))))
                s.legside(p, (hx + 1.6, hy - .4), 74, 74 - bend, False); s.legside(p, (hx, hy), th, th - bend, True); s.body(p, view, sx, top, hx, hy - 1.6); s.clip(p, view, g, hy)
                q = Pic(); c = lap or s.leg[0][1]; kn = down((hx, hy), th, b["th"]); q.put(limb((hx + .4, hy), kn, b["lw"], b["lw"] - .8), c[1]); mk = q.a[..., 3] > 0; q.put(limb((hx + 1, hy - 1.6), (hx + 6, hy + .2), 1.6, 1.4) & mk, c[2]); q.grow(K); p.over(q)
                if lap: q = Pic(); q.put(mask([(hx - 3.6, hy - 3), (hx + 4, hy - 3), (kn[0] + 3, kn[1] - 2.6), (kn[0] + 3.4, GY - 3), (kn[0] - 3, GY - 3), (kn[0] - 4, hy + 4), (hx - 3.6, hy + 4)]), lap[1]); mk = q.a[..., 3] > 0; q.put(mk & (YY > hy + 2) & (XX < kn[0]), lap[0]); q.put(mk & (XX > kn[0] + 1), lap[2]); q.grow(K); p.over(q)
                s.head(p, view, sx + 1.4, top - 9.4, feel)
                if not free: s.armside(p, (sx - 1.2, top + 4.4), *((58, 86) if bars else (18, 60)), True)
                s.layer(p, "after", view, g); p.a[GY + 1:] = 0; return p
            front = view == "front"; m = 1 if front else -1; hx = sx = CX + .2 * m; g = s.geo(sx, top, hx, hy - 1.4, sit=True); s.layer(p, "before", view, g); p.a[hy_(hy + 6):] = 0
            if not front: [s.legfront(p, (hx + q * b["hs"], hy), (hx + q * (b["hs"] + .2), hy + 3), (hx + q * (b["hs"] + .3), GY), False) for q in (-1, 1)]
            def arms(): [s.armpts(p, (sx + q * (w - .5), top + 4.8), (sx + q * (w + 1), top + 4.6 + ua), (sx + q * ((w - 2) if front else (w + .4)), min(hy - 1.6, top + 3 + ua + fa)), True, q == m) for q in (-1, 1) if not (free and q == -m)]
            if not front and lap: v = b["hs"] + 3.2; z = Pic(); z.put(mask([(hx - v + .6, hy - 3), (hx + v - .6, hy - 3), (hx + v + .6, GY - 3), (hx - v - .6, GY - 3)]), lap[1]); mk = z.a[..., 3] > 0; z.put(mk & (XX < hx - 3), lap[0]); z.put(mk & (XX > hx + 4), lap[2]); z.put(mk & (abs(XX - hx - 1) < .6), lap[0]); z.grow(K); p.over(z)
            if not front: arms()
            s.body(p, view, sx, top, hx, hy - 1.4); s.clip(p, view, g, hy)
            if front:
                for q in (-1, 1):
                    s.legfront(p, (hx + q * b["hs"], hy + 1.2), (hx + q * (b["hs"] + .4), hy + 1.8), (hx + q * (b["hs"] + .4), GY), True); c = s.leg[0][1]; z = Pic(); z.put(limb((hx + q * (b["hs"] - .1), hy - .6), (hx + q * (b["hs"] + .4), hy + 1.6), b["lw"] + .4, b["lw"] + .2), c[1]); mk = z.a[..., 3] > 0; z.put(limb((hx + q * b["hs"] + .6, hy - .4), (hx + q * (b["hs"] + .4) + 1, hy + .8), 2.4, 2.2) & mk, c[2]); z.grow(K); p.over(z)
                if lap: v = b["hs"] + 3.6; z = Pic(); z.put(mask([(hx - v + .6, hy - 2.6), (hx + v - .6, hy - 2.6), (hx + v + .8, hy + 3), (hx + v, GY - 3), (hx - v, GY - 3), (hx - v - .8, hy + 3)]), lap[1]); mk = z.a[..., 3] > 0; z.put(mk & (YY > hy + 2.6), lap[0]); z.put(mk & (YY <= hy + 2.6) & (XX > hx + 1.6), lap[2]); z.put(mk & (abs(XX - hx) < .6) & (YY > hy + 1), K); z.grow(K); p.over(z)
                arms()
            s.head(p, view, sx + .4 * m, top - 9.4, feel); s.layer(p, "after", view, g); p.a[GY + 1:] = 0; return p
        finally: b["hem"] = hem
    def clip(s, p, view, g, hy):
        """An apron or a wrap, only as far as the seat."""
        if s.skirt and not s.k.get("lap"): q = Pic(); g.walk = None; s.skirt(q, view, g); q.a[hy_(hy + 1):] = 0; p.over(q)
    def trunk(s, view):
        p = new(); b = s.b; hem = b["hem"]; b["hem"] = min(hem, 2.6); hy = GY - 10; top = hy - b["to"]; sx = CX if view != "side" else CX - 1; g = s.geo(sx, top, sx, hy, sit=True); s.layer(p, "before", view, g); p.a[hy_(hy + 3):] = 0; s.body(p, view, sx, top, sx, hy); s.clip(p, view, g, hy); s.head(p, view, sx + (1.4 if view == "side" else 0), top - 9.4)
        q = Pic(); s.layer(q, "after", view, g); q.a[hy_(hy + 3):] = 0; p.over(q); b["hem"] = hem; return p
def hy_(y): return int(round(y))
def gait(t):
    t %= 1
    if t < .58: return 1 - 2 * t / .58, 0
    u = (t - .58) / .42; return -math.cos(u * math.pi), math.sin(u * math.pi) ** 1.2
class G:
    def __init__(self, **k): self.walk = None; self.drawn = self.sit = False; self.__dict__.update(k)
class Paint(G):
    """Colouring inside the torso, measured from collar and hip."""
    def __init__(s, t, m, sx, top, hx, hy, w, sway, who): s.t, s.m, s.sx, s.top, s.hx, s.hy, s.w, s.sway, s.who = t, m, sx, top, hx, hy, w, sway, who; s.walk = None
    def ins(s, q, c): s.t.put(mask(q) & s.m, c)
    def soft(s, q, c): s.t.put(mask(spline(q)) & s.m, c)
    def row(s, y0, y1, c, x0=-99, x1=99): s.t.put(s.m & (YY >= round(y0)) & (YY < round(y1)) & (XX >= round(s.hx + x0)) & (XX < round(s.hx + x1)), c)
    def strap(s, a, b, w, c, hi=None):
        s.t.put(limb(a, b, w, w) & s.m, c)
        if hi: s.t.put(limb((a[0] + .7, a[1] - .3), (b[0] + .7, b[1] - .3), w * .4, w * .4) & s.m, hi)
# ------------------------------------------------------------------ heads
FACE = {
 "man": ([(-7, -5), (0, -9), (7, -5), (7.4, 2), (7, 5), (5, 7.8), (2.6, 9.4), (-2.6, 9.4), (-5, 7.8), (-7, 5), (-7.4, 2)], [(-6, -6), (1, -9), (7, -5), (7.4, -.4), (7, 2), (8.6, 4.2), (7.2, 5), (7.2, 6.4), (6.6, 8.4), (5, 9.6), (2.4, 9.4), (-1.6, 7), (-5, 3)]),
 "wide": ([(-7, -5), (0, -9), (7, -5), (7.6, 2), (7.4, 5.8), (5.8, 8.6), (3, 10), (-3, 10), (-5.8, 8.6), (-7.4, 5.8), (-7.6, 2)], [(-6, -6), (1, -9), (7, -5), (7.6, -.6), (7, 1.8), (8.8, 4.4), (7.4, 5.2), (7.6, 7), (7, 9.2), (5, 10.4), (2, 10), (-2.2, 7.6), (-5, 3)]),
 "woman": ([(-7, -5), (0, -9), (7, -5), (7.2, 1.6), (6.6, 4.4), (4.4, 7.2), (1.8, 9), (-1.8, 9), (-4.4, 7.2), (-6.6, 4.4), (-7.2, 1.6)], [(-6, -6), (1, -9), (7, -5), (7.4, -.6), (7.2, 2), (8.6, 4), (7.4, 4.8), (7.6, 6.2), (6.6, 7.4), (5, 8.8), (3, 8.6), (-.6, 6.4), (-4, 3)]),
 "child": ([(-7.4, -5), (0, -9), (7.4, -5), (8, 1.6), (7.4, 4.8), (4.8, 7.4), (2, 8.4), (-2, 8.4), (-4.8, 7.4), (-7.4, 4.8), (-8, 1.6)], [(-6, -6), (1, -9), (7.4, -5), (8, 0), (7.8, 2.4), (8.8, 3.8), (7.6, 4.6), (7.4, 6.2), (5.6, 8), (3, 8), (-1, 6.6), (-5, 3)])}
# the left eye from the front, 4 wide; the other is its mirror. third: how it looks from the side
EYE = {"calm": (["kkkk", ".wii", ".wiI"], 0), "lash": (["kkkk", "kwiI", ".wii"], 1), "soft": ([".kkk", "kwiI", ".wii"], 0), "tired": (["....", "kkkk", ".wiI", ".dd."], 0), "stern": (["kk..", ".kkk", ".wiI"], 0), "sharp": (["kkkk", ".wiI", "..dd"], 0), "round": (["kkkk", ".wiI", ".wii", "..w."], 0), "shut": (["....", "kkkk", ".dd."], 0)}
MOUTH = {"flat": (-2, ["mmmm"]), "small": (-1, ["mm"]), "lips": (-2, [".ll.", "..L."]), "smile": (-2, ["m..m", ".mm."]), "smirk": (-2, ["...m", "mmm."]), "grim": (-3, [".mmmm", "m...."]), "sad": (-2, [".mm.", "m..m"]), "kind": (-3, ["m....m", ".mmmm."])}
# Nobody goes about smiling at nothing: at rest every mouth is level, and only its width is theirs.
REST = {"flat": (-2, ["mmmm"]), "small": (-1, ["mm"]), "lips": (-2, [".ll."]), "smile": (-1, ["mmm"]), "smirk": (-1, ["mmm"]), "grim": (-2, ["mmmm"]), "sad": (-2, ["mmmm"]), "kind": (-2, ["mmmm"])}
# What a feeling does to a face: eyes, how far the brows go up (9: only one), their slant, mouth, colour.
E_ = {"wide": ["kkkk", "wwIw", "wwiw", ".ww."], "joy": [".kk.", "k..k", "...."], "soft": ["kkkk", ".wiI", ".ddd"], "low": ["....", "kkkk", ".wiI", ".dd."], "glare": ["kk..", ".kkk", ".wiI"], "plead": ["..kk", "kkiI", ".wii"], "aside": ["kkkk", "iIw.", "iiw."]}
S_ = {"flat": (-2, ["mmmm"]), "smile": (-3, ["m....m", ".mmmm."]), "warm": (-2, ["m..m", ".mm."]), "grin": (-3, ["mmmmmm", ".tttt.", "..mm.."]), "laugh": (-3, ["mmmmmm", "mttttm", ".morm.", "..mm.."]), "small": (-1, ["mm"]), "sad": (-2, [".mm.", "m..m"]), "wave": (-2, [".m.m", "m.m."]), "grit": (-2, ["mmmm", "tmtm", "mmmm"]), "frown": (-3, [".mmmm.", "m....m"]), "gasp": (-1, ["mm", "oo", "mm"]), "smirk": (-2, ["....m", "mmmm."]), "talk": (-2, ["mmmm", ".oo."]), "shout": (-2, ["mmmm", "oooo", ".mm."])}
MOOD = {"calm": ("own", 0, 0, "own", 0), "happy": ("soft", 0, 0, "smile", 1), "warm": ("soft", 0, 0, "warm", 1), "laughing": ("joy", 1, 0, "laugh", 1), "excited": ("wide", 1, 0, "grin", 1), "shy": ("aside", 0, -1, "small", 1), "sad": ("low", 0, -1, "sad", 0), "worried": ("plead", 1, -1, "wave", 0), "scared": ("wide", 1, -1, "grit", 0), "angry": ("glare", 0, 2, "frown", 0), "smug": ("soft", 9, 0, "smirk", 0), "surprised": ("wide", 1, 0, "gasp", 0), "curious": ("own", 9, 0, "small", 0), "tired": ("low", 0, 0, "flat", 0)}
TALK = {"smile": "grin", "warm": "talk", "laugh": "grin", "grin": "laugh", "frown": "shout", "grit": "gasp", "gasp": "small"}
def head(face="man", eye="calm", mouth="flat", brow=(0, 3), iris=("#2a2230", "#5d4a58"), lip="#93504b", front=None, side=None, back=None, behind={}, over={}, mass=None, stubble=None, marks=None, red=False, ears=True, white="#f0ddcf", y=0, browcol=None, extra=None, shine=True):
    """front, side, back: outlines of the hair. behind: what hangs at the back of it. over: locks in front."""
    def draw(s, p, view, x, y0, feel=None):
        y_ = y0 + y; sk, (h0, h1, h2, h3) = s.skin, s.hair; blow = wind(view); at = lambda q: [(x + a, y_ + b, *r) for a, b, *r in (blow(*z_) for z_ in q)]; sd, md, lt = sk; sdd = s.k.get("deep", "#7f524c"); X, Y = round(x), round(y_)
        n = Pic(); nw = s.k.get("neck", 2.6); n.shape([(x - nw, y_ + 5, 1), (x + nw, y_ + 5, 1), (x + nw + .2, y_ + 12, 1), (x - nw - .2, y_ + 12, 1)], sd, False); n.put((n.a[..., 3] > 0) & (YY < y_ + 10), sdd); n.grow(K); p.over(n)
        for z in behind.get(view, ()): q = Pic(); q.shape(at(z), h0 if view != "back" else h1); m = q.a[..., 3] > 0; q.put(m & (XX > x + (4 if view == "front" else -9)) & (np.roll(m, 2, 0)), h1); q.grow(K); p.over(q)
        f = Pic(); f.shape([(x + a, y_ + b) for a, b in FACE[face][0 if view != "side" else 1]], md); m = f.a[..., 3] > 0
        if view == "side": f.put(mask(spline([(x - 5, y_), (x - .8, y_ + 3), (x + .8, y_ + 6.4), (x + 3.4, y_ + 10), (x - 3, y_ + 9)])) & m, sd)
        elif view == "front": f.put(m & (XX < x - 5), sd); f.put(mask([(x + 2, y_ + 3), (x + 6, y_ + 3), (x + 5.4, y_ + 5), (x + 2.4, y_ + 5)]) & m, lt)
        if stubble and view != "back": f.put(m & (YY >= Y + (6 if view == "front" else 5)) & ((YY >= Y + 8) | (abs(XX - x) > 2.4) | (view == "side") & (XX < x + 5)) & ((view == "front") | (XX > x - 2)), stubble)
        f.grow(K); e = Pic()
        if ears:
            for ex in {"front": (-8, 8), "side": (-1.6,), "back": (-8, 8)}[view]: e.put(limb((x + ex, y_ + 1.8), (x + ex * .97, y_ + 3.6), 3.2, 2.6), md if ex > 0 or view != "front" else sd); e.a[int(y_ + 2):int(y_ + 4), int(x + ex)] = rgb(sdd) + (255,)
            e.grow(K)
        if view != "side": p.over(e)
        p.over(f)
        if view == "side": p.over(e)
        c = {"k": K, "w": white, "i": iris[0], "I": iris[1], "d": sd, "n": s.k.get("nose", sdd), "m": lip, "l": lip, "L": s.k.get("lip2", lip), "b": browcol or h0, "r": s.k.get("blush", "#e39a86")}; rows, fl = EYE[eye]; dy, bl = brow; mo_ = REST[mouth]; up = lift = tilt = 0; red_ = red
        if feel: mood, shut, talk = feel; e_, lift, tilt, mw, blushed = MOOD[mood]; red_ = red or blushed; rows = rows if e_ == "own" else E_[e_]; rows = EYE["shut"][0] if shut and e_ != "joy" else rows; fl = fl and e_ != "joy" and not shut; mo_ = mo_ if mw == "own" and not talk else S_[TALK.get(mw, "talk") if talk else mw]; c.update({"o": "#4a1f2a", "t": "#f0e4d8", "r": "#b45c58"}); c["m"] = lip
        if AIR["shut"]: rows = ["....", "kkkk", "...."]; fl = 0
        if view == "front":
            if tilt: dy = tilt if dy >= 0 or tilt < 0 else tilt
            p.rows(X - 6, Y + 1, rows, c); p.rows(X + 2, Y + 1, [r[::-1] for r in rows], c); p.rows(X, Y + 5, ["n"], c); dx, mo = mo_; p.rows(X + dx, Y + 7 - (len(mo) > 3), mo, c)
            if fl: p.rows(X - 7, Y + 1, ["k"], c); p.rows(X + 6, Y + 1, ["k"], c)
            for j in range(bl):
                t_ = j / max(1, bl - 1); yb = Y - 1 + (round(dy * (1 - t_)) if dy >= 0 else round(-dy * t_)); l = lift if lift < 9 else 0; p.rows(X + 2 + j, yb - l - (lift >= 9), ["b"], c); p.rows(X - 3 - j, yb - l, ["b"], c)
            if red_: p.rows(X - 6, Y + 5, ["rr"], {**c, "r": s.k.get("blush", "#e39a86")}); p.rows(X + 4, Y + 5, ["rr"], {**c, "r": s.k.get("blush", "#e39a86")})
        elif view == "side":
            # From the side a mouth is one level line. A corner that steps down reads as a sulk.
            p.rows(X + 2, Y + 1, rows, c); p.rows(X + 3, Y - 1, ["b" * bl], c); mo = {"lips": ["ll"], "small": [".m"]}.get(mouth, ["mm"]); p.rows(X + 5, Y + 6, mo, c)
            if fl: p.rows(X + 1, Y + 1, ["k"], c)
            if red: p.rows(X + 1, Y + 5, ["rr"], c)
        if marks: marks(p, view, X, Y, c)
        z = {"front": front, "side": side, "back": back}[view]
        if z:
            t = Pic(); t.shape(at(z), h1); w = t.a[..., 3] > 0; t.put(mask(spline(at([(-15, -4), (-8, -9), (-7, 0), (-6.4, 14), (-15, 14)]))) & w, h0)
            for q, d in (mass or {}).get(view) or {"front": (([(0, -10), (-6, -9), (-7, -4), (-6, 1)], 3.2), ([(2, -10), (7, -8), (8, -4), (7, 1)], 3)), "side": (([(0, -10), (-5, -8), (-5, -3), (-2, 0)], 3.4), ([(3, -10), (6.4, -8), (7.4, -5), (6, -2)], 2.4)), "back": (([(0, -10), (-6, -8), (-6, 0), (-3, 6)], 3.4), ([(2, -10), (7, -7), (7, 0), (4, 6)], 3))}[view]: t.put(mask(lock(at(q), d)) & w, h2)
            for q in {"front": ([(0, -11), (-3, -8), (-5, -4), (-6, 0)], [(1, -11), (3, -8), (4, -4), (6, 0)]), "side": ([(1, -11), (-2, -8), (-3, -4), (-4, 1)], [(3, -10), (5, -7), (5, -4), (6, -1)]), "back": ([(0, -11), (-2, -5), (-1, 0), (-2, 8)], [(3, -8), (5, -3), (4, 2), (4, 8)])}[view]: t.put(mask(lock(at(q), 1.2)) & w, h0)
            if shine:
                for a, b, d in {"front": ((-7, -6, 2), (-4, -7, 1), (5, -7, 2)), "side": ((-6, -6, 2), (-3, -7, 1), (5, -7, 1)), "back": ((-6, -6, 2), (-2, -7, 1), (5, -6, 2))}[view]:
                    if w[Y + b, X + a:X + a + d].all(): t.a[Y + b, X + a:X + a + d] = rgb(h3) + (255,)
            t.grow(K); p.over(t)
        for z in over.get(view, ()): q = Pic(); q.shape(at(z), h2); q.grow(K if h1 < "#50" else h0); p.over(q)
        if extra: extra(p, view, x, y_, X, Y)
    return draw
def line_up(people, z=4, bg="#565c68"):
    """Front, side, back and two moments of the walk, standing on one line."""
    views = [lambda s: s.still("front"), lambda s: s.still("side"), lambda s: s.still("back"), lambda s: s.aside(1 / 24), lambda s: s.aside(9 / 24)]; cw = 52; im = Image.new("RGBA", (cw * len(people), 84 * len(views)), bg)
    for i, s in enumerate(people):
        for j, v in enumerate(views): q = v(s).image().crop((CX - 26 - 6, 8, CX + 26 + 6, 92)); im.alpha_composite(q.crop((6, 0, 58, 84)), (i * cw, j * 84))
    return im.resize((im.width * z, im.height * z), 0).convert("RGB")
def near_faces(people, z=7, bg="#565c68", cols=6):
    im = Image.new("RGBA", (62 * cols, 32 * ((len(people) + cols - 1) // cols)), bg)
    for i, s in enumerate(people):
        for j, v in enumerate(("front", "side")): q = s.still(v).image(); y = int(s.tall - 9.4 - 16); im.alpha_composite(q.crop((CX - 15, y, CX + 16, y + 32)), (i % cols * 62 + j * 31, i // cols * 32))
    return im.resize((im.width * z, im.height * z), 0).convert("RGB")
