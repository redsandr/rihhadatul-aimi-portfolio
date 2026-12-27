"""The corner at night in the rain: place, cart, people, light, water."""
import sys
from tempat import *
import orang as O
import gerak as E
from PIL import Image
CX, CY = 312, 408                      # the cart, where the map has it
def cart(s, sway=0, ember=0):
    x0, x1 = CX - 55, CX + 55
    # a blue tarpaulin on two bamboo poles, tied down with whatever was there
    for x in (x0 - 12, x1 + 44): s.rect(x, 297, 3, CY - 293, "rust", 4); s.rect(x, 297, 1, CY - 293, "rust", 5); [s.rect(x, y, 3, 1, "rust", 2) for y in range(309, CY, 17)]
    for j in range(20):
        k = j / 19; a, b = round(x0 - 10 - 10 * k), round(x1 + 42 + 10 * k)
        for x in range(a, b): f = ((x + sway) // 26) % 2; s.pixel(x, 278 + j + round(math.sin((x - a) / (b - a) * math.pi) * 4), "blue", 2 + f + (j < 3) - (j > 16))
    for x in range(x0 - 20, x1 + 52):
        y = 298 + round(math.sin((x - x0 + 20) / (x1 - x0 + 72) * math.pi) * 4); n = 7 + round(1.4 * math.sin(x / 7 + sway * .8)); s.rect(x, y, 1, n, "blue", 4 if (x // 13) % 2 else 3); s.rect(x, y + n, 1, 1, "blue", 1)
    s.line(x0 - 20, 299, x0 - 36, 334, "ink", 2); s.line(x1 + 52, 299, x1 + 68, 336, "ink", 2)
    s.rect(CX + 6, 308, 1, 9, "ink", 1); s.rect(CX + 4, 316, 5, 2, "steel", 2); s.rect(CX + 4, 318, 5, 6, "glow", 6, True); s.rect(CX + 5, 319, 3, 4, "glow", 7, True)
def counter(s, ember=0):
    x0, x1 = CX - 55, CX + 55
    s.bump(x0 - 4, CY - 1, 118, 5, -2)
    for x in (x0 + 20, x1 - 20):                             # bicycle wheels
        for i in range(48): a = i / 48 * 2 * math.pi; [s.pixel(x + math.cos(a) * r, CY - 10 + math.sin(a) * r, "ink", 2 if r > 9 else 4) for r in (9.4, 10.4)]
        for i in range(6): a = i / 6 * math.pi; s.line(x - math.cos(a) * 8, CY - 10 - math.sin(a) * 8, x + math.cos(a) * 8, CY - 10 + math.sin(a) * 8, "steel", 3)
        s.rect(x - 1, CY - 11, 3, 3, "steel", 5)
    s.rect(x0, CY - 43, 110, 31, "red", 2); s.rect(x0, CY - 43, 110, 1, "red", 5); s.rect(x0, CY - 43, 2, 31, "red", 4); s.rect(x1 - 2, CY - 43, 2, 31, "red", 1)
    s.rect(x0 + 4, CY - 38, 102, 22, "cream", 4); s.rect(x0 + 5, CY - 37, 100, 20, "red", 3)
    n = sum(len(FONT[c][0]) + 1 for c in "SATE") - 1  # what he sells. His own name is on a board behind the rice, and that's another story
    [text(s, CX - (n * 2 + 18) // 2 + k * 6 + 2 * sum(len(FONT[c][0]) + 1 for c in "SATE"[:k]), CY - 34, c, "cream", 6, 2) for k, c in enumerate("SATE")]
    for dx in (-44, 41): s.rect(CX + dx, CY - 34, 1, 14, "cream", 4); [s.rect(CX + dx - 1, CY - 33 + i * 4, 3, 3, "rust", 5) for i in range(3)]
    s.rect(x0 - 3, CY - 47, 116, 4, "wood", 5); s.rect(x0 - 3, CY - 47, 116, 1, "wood", 6); s.rect(x0 - 3, CY - 43, 116, 1, "ink", 1); s.rect(x0, CY - 12, 110, 2, "ink", 1)
    # the grill, and what it is all about
    s.rect(x0 + 2, CY - 55, 50, 8, "ink", 3); s.rect(x0 + 2, CY - 55, 50, 1, "steel", 4); s.rect(x0 + 4, CY - 54, 46, 3, "glow", 1, True)
    for i in range(46): s.pixel(x0 + 4 + i, CY - 53 + (i * 7 % 2), "glow", 2 + (i * 5 + ember * 3) % 4, True)
    for i in range(9): x = x0 + 6 + i * 5; s.rect(x, CY - 60, 1, 12, "cream", 5); [s.rect(x - 1, CY - 59 + k * 3, 3, 2, "rust", 5 - (i + k) % 2) for k in range(3)]
    # the glass box: skewers waiting, rice cakes in leaves hanging above
    s.rect(x1 - 46, CY - 77, 44, 30, "ink", 1); s.rect(x1 - 45, CY - 76, 42, 28, "glow", 3, True); s.rect(x1 - 45, CY - 76, 42, 9, "glow", 5, True); s.rect(x1 - 45, CY - 57, 42, 1, "wood", 3, True)
    for i in range(5): s.rect(x1 - 42 + i * 8, CY - 75, 1, 3, "ink", 2, True); s.rect(x1 - 44 + i * 8, CY - 72, 5, 9, "leaf", 5, True); s.rect(x1 - 44 + i * 8, CY - 72, 1, 9, "leaf", 6, True); s.rect(x1 - 44 + i * 8, CY - 68, 5, 1, "leaf", 3, True)
    for i in range(10): s.rect(x1 - 43 + i * 4, CY - 55, 2, 7, "rust", 3 + i % 2, True)
    s.rect(x1 - 45, CY - 76, 1, 28, "glow", 6, True); s.rect(x1 - 24, CY - 76, 1, 28, "ink", 2, True); s.rect(x1 - 48, CY - 79, 48, 2, "wood", 5)
    s.rect(CX + 1, CY - 55, 4, 8, "rust", 5); s.rect(CX + 2, CY - 57, 2, 2, "red", 5)
def seats(s):
    s.rect(406, 392, 30, 3, "red", 4); s.rect(406, 392, 30, 1, "red", 5); s.line(410, 395, 408, 412, "red", 2, 2); s.line(431, 395, 433, 412, "red", 2, 2); s.rect(414, 386, 6, 6, "glow", 3); s.rect(413, 386, 8, 1, "cream", 5); s.rect(424, 383, 4, 9, "rust", 5); s.rect(425, 380, 2, 3, "red", 5)
    s.rect(442, 398, 14, 3, "blue", 5); s.line(444, 401, 442, 414, "blue", 3, 2); s.line(453, 401, 454, 414, "blue", 3, 2); s.bump(404, 412, 54, 3, -1)
LIGHTS = lambda f: [(290, 148, 62, 2.6, 1), (290, 264, 92, 2.7, 2.7), (120, 304, 62, 2.6, 1), (120, 418, 92, 2.6, 2.7), (CX + 6, 322, 142, 4.3, 1), (CX + 6, 412, 140, 3.3, 2.5), (CX - 28, 356, 40 + f, 3.9, 1),
  (105, 143, 46, 3.0, 1), (105, 220, 52, 2.6, 2.3), (104, 82, 46, 2.2, 1), (416, 156, 64, 2.6, 1), (416, 220, 80, 2.6, 2.6), (488, 176, 34, 2.2, 1), (488, 220, 40, 2.8, 2), (329, 167, 30, 2.4, 1), (324, 208, 30, 1.6, 2), (188, 180, 14, 1.4, .3)]
def lit(s, f=0):
    s.lamp[:] = 0
    for x, y, r, p, q in LIGHTS(f): s.light(x, y, r, p, q)
    for x, y in ((290, 156), (120, 312)): s.cone(x, y, 5, 40, 104, 1.5)
    return s
def layer(draw):
    s = Scene(W, H, R); draw(s); return s
def dress(im, x, y, lamp, warm=(1.12, .93, .72)):
    """People take the light of where they stand, in steps like everything else."""
    a = np.array(im).astype(float); h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; L = lamp[np.clip(yy + y, 0, H - 1), np.clip(xx + x, 0, W - 1)]; L = np.clip(np.floor(L * 1.5) / 1.5 / 2.6, 0, 1)[..., None]
    cold = np.array((.78, .82, .92)); on = a[..., 3] > 0; a[..., :3] = np.clip(a[..., :3] * (cold * (1 - L) + np.array(warm) * L) + (1 - L) * np.array((11, 13, 18)), 0, 255)
    # one pixel of lamp along the side that faces it
    gx = np.gradient(lamp.astype(float), axis=1)[np.clip(yy + y, 0, H - 1), np.clip(xx + x, 0, W - 1)].mean(); side = 1 if gx > 0 else -1; edge = on & ~np.roll(on, -side, 1); inner = np.roll(edge, -side, 1) & on; k = inner & (L[..., 0] > .1)
    a[k, :3] = np.clip(a[k, :3] * .6 + np.array((118, 84, 44)) * (.5 + .5 * L[k]), 0, 255); return Image.fromarray(a.astype(np.uint8))
def shadow(a, x, y, w):
    yy, xx = np.mgrid[0:H, 0:W]; m = ((xx - x) / w) ** 2 + ((yy - y) / 3.2) ** 2 < 1; a[m, :3] = (a[m, :3] * .62).astype(np.uint8)
PUD = [(66, 246, 40, 7), (170, 256, 30, 5), (392, 250, 44, 7), (480, 240, 26, 5), (96, 340, 60, 11), (250, 300, 26, 6), (400, 304, 66, 10), (170, 290, 34, 5), (500, 344, 40, 9), (196, 392, 46, 6), (440, 408, 34, 5), (40, 402, 34, 6), (330, 262, 30, 4), (300, 346, 40, 6)]
def water():
    yy, xx = np.mgrid[0:H, 0:W]; p = np.zeros((H, W), bool); edge = np.sin(xx / 5.3 + yy) * .10 + np.sin(xx / 2.1) * .06
    for x, y, a, b in PUD: p |= ((xx - x) / a) ** 2 + ((yy - y) / b) ** 2 + edge + np.sin(yy * 1.7 + x) * .12 < 1
    p[:214] = 0; return p
POOL = water(); BASE = np.zeros((H, W), bool)
def mirror(a, f, items):
    """What stands on wet ground stands in it a second time, darker and broken."""
    src = a.copy(); out = a.astype(float); yy, xx = np.mgrid[0:H, 0:W]; t = f / N * 2 * math.pi
    dx = np.round(np.sin(yy * .85 + t) * 1.2 + np.sin(yy * .31 - t * 2) * 1.1).astype(int); up = np.clip(428 - yy, 0, H - 1); sx = np.clip(xx + dx, 0, W - 1); ref = src[up, sx].astype(float); g = yy >= 216
    lum = ref.max(-1); streak = np.maximum.reduce([src[np.clip(up + k, 0, H - 1), sx].max(-1) for k in (-5, 0, 5)])
    dash = (np.sin(yy * 2.1 + xx * .05 + t) + np.sin(yy * .9 - t)) > -.2
    wet = g & ((yy < 268) | ((yy > 280) & (yy < 359)) | (yy > 368)) & (lum > 150) & dash; k = np.where(yy < 268, .16, .24)[..., None]; out = np.where(wet[..., None], out * (1 - k) + ref * k + 3, out)
    q = g & POOL; out = np.where(q[..., None], out * .34 + ref * .56 + np.array((2, 4, 9)), out)
    rim_ = POOL & ~np.roll(POOL, 1, 0); out = np.where((rim_ & g)[..., None], out * .7 + np.array((40, 48, 60)) * .6, out)
    for x, y, top_, w, col, base in items:                   # lamps and the cart have their own feet
        for j in range(4, top_):
            Y = base + j
            if Y >= H: break
            if (math.sin(Y * 1.9 + t) + math.sin(Y * .7 - t)) < -.5: continue
            z = w * (.5 + .5 * abs(math.sin(Y * .8 + t))); c = round(x + math.sin(Y * .6 + t) * 1.6); a0, a1 = max(0, round(c - z)), min(W, round(c + z + 1)); k = (.5 if POOL[Y, min(W - 1, max(0, c))] else .27) * (1 - j / top_ * .75); out[Y, a0:a1] = out[Y, a0:a1] * (1 - k) + np.array(col) * k
    return np.clip(out, 0, 255).astype(np.uint8)
rr = random.Random(11)
N = 32                                 # rain, smoke and breath come round every 32 frames
DROPS = [(rr.randrange(W + 60), rr.randrange(H), rr.choice((2, 2, 3)), rr.randint(5, 10)) for _ in range(330)]
HITS = [(rr.randrange(W), rr.randrange(218, H - 2), rr.randrange(N)) for _ in range(150)]
DRIP = [(rr.randrange(0, 232), 139, 212, rr.randrange(N)) for _ in range(16)] + [(rr.randrange(346, W), 122, 212, rr.randrange(N)) for _ in range(14)] + [(rr.randrange(238, 418), 306, 410, rr.randrange(N)) for _ in range(9)]
PUFF = [(rr.uniform(-20, 20), rr.randrange(N), rr.uniform(.7, 1.3)) for _ in range(9)]
def roofed(x, y): return (y > 130 and y < 216 and (x < 234 or x > 344)) or (238 < x < 418 and 280 < y < 408)
def rain(a, f, lamp):
    o = a.astype(float)
    def dot(x, y, k, c=(150, 168, 190)):
        if 0 <= x < W and 0 <= y < H: L = min(1, lamp[y, x] / 2.4); cc = np.array(c) * (1 - L) + np.array((255, 222, 160)) * L; k = k * (1 + .9 * L); o[y, x] = o[y, x] * (1 - k) + cc * k
    for x, y, z, n in DROPS:
        Y = (y + f * H * z // N) % H; X = x - (Y // 7)
        for i in range(n):
            if not roofed(X - (i // 6), Y + i): dot(X - (i // 6), Y + i, .17 if z == 2 else .27)
    for x, y, p in HITS:
        q = (f + p) % N * .8
        if roofed(x, y): continue
        if q < 2: dot(x, y - 2, .5); dot(x, y - 1, .35)
        elif q < 4: [dot(x + i, y - 2 + abs(i) // 2, .42) for i in (-2, 2)]; dot(x, y, .4)
        elif q < 8 and POOL[y, x]: r = round(q - 2); [dot(x + i, y, .3) for i in (-r, r)]; [dot(x + i, y + j, .24) for i in range(-r + 2, r - 1, 2) for j in (-1, 1)]
    for x, y0, y1, p in DRIP:
        k = ((f + p) % N) / N; y = round(y0 + (y1 - y0) * min(1, (k * 1.7) ** 2)); 
        if k * 1.7 < 1: [dot(x, y + i, .5) for i in range(4)]
        elif k < .7: dot(x - 2, y1, .5); dot(x + 2, y1, .5); dot(x, y1 - 1, .4)
    return np.clip(o, 0, 255).astype(np.uint8)
def smoke(a, f, wind=0, heat=.5):
    o = a.astype(float); yy, xx = np.mgrid[0:H, 0:W]
    for dx, p, z in PUFF:
        k = ((f + p) % N) / N; x = CX - 28 + dx * .7 + math.sin(k * 5 + dx) * 4 - k * 20 + wind * 22 * k * k; y = CY - 60 - k * 74; r = 3 + 8 * k * z; m = ((xx - x) / r) ** 2 + ((yy - y) / (r * .72)) ** 2 < 1 - .25 * np.sin(xx * 1.3 + yy); m &= (BAYER_[yy % 4, xx % 4] > k * .9); w = .34 * (1 - k); o[m] = o[m] * (1 - w) + np.array((222, 178, 128)) * w
    for i in range(11):                                      # sparks: quick off the coals, slower as they cool
        k = ((f + i * 11.7) % N) / N; u = E.out(k); x = CX - 50 + i * 4.4 + math.sin(k * 6 + i * 2) * 3 * k + (wind * 26 - 7) * k * k; y = CY - 55 - u * (20 + i * 13 % 34) * (.6 + .5 * heat)
        if k > .82 or (i % 3 == 0 and heat < .5): continue
        c = ((255, 226, 150), (255, 170, 74), (206, 92, 48))[min(2, int(k * 3.4))]; x, y = round(x), round(y); o[y, x] = c
        if k < .3: o[y + 1, x] = o[y + 1, x] * .5 + np.array((255, 150, 60)) * .5
    return np.clip(o, 0, 255).astype(np.uint8)
from px import BAYER as BAYER_
MIST = [(rr.randrange(-30, 30), rr.random(), rr.random(), rr.choice((0, 1)), rr.uniform(.7, 1.2)) for _ in range(40)]
def beams(a, f, wind=0):
    """Light you can see: bands under each lamp, dithered at the edge, with fine drizzle turning over in them."""
    o = a.astype(float); yy, xx = np.mgrid[0:H, 0:W]
    for x, y, h, w in ((290, 156, 106, 36), (120, 312, 106, 36)):
        k = (yy - y) / h; d = abs(xx - x) / (5 + w * np.clip(k, 0, 1)); on = (k > 0) & (k < 1); b = np.clip(1 - d, 0, 1) * (1.15 - np.clip(k, 0, 1) * .7); lv = np.floor(b * 5 + BAYER_[yy % 4, xx % 4] * .8) * on; o += lv[..., None] * np.array((10, 7.6, 3.2))
    for i, (dx, p0, q, l, v) in enumerate(MIST):
        lx, ly = ((290, 156), (120, 312))[l]; k = (p0 + f / (N if i % 2 else 2 * N)) % 1; w = 5 + 34 * k; x = lx + dx / 30 * w * .8 + math.sin(k * 6.28 + q * 6) * 3 + wind * 7 * k; y = ly + 4 + k * 96; g = math.sin(math.pi * k) * (.35 + .3 * math.sin(k * 12 + q * 6))
        if g > .08: x, y = round(x), round(y); o[y, x] += np.array((150, 118, 64)) * g
    # thin mist on the road, sliding; it is only ever two steps lighter than what is behind it
    n = np.sin(xx / 23 + yy / 5 + f / N * 3.1416) + np.sin(xx / 41 - yy / 3.4 - f / N * 3.1416) + .6 * np.sin(xx / 11 + yy / 2 + f / N * 6.283); band = np.exp(-((yy - 272) / 26.0) ** 2) + .7 * np.exp(-((yy - 226) / 11.0) ** 2); lv = np.floor(np.clip(n * .34 + .12, 0, 1) * band * 2.4 + BAYER_[yy % 4, xx % 4] * .8); o += np.clip(lv, 0, 2)[..., None] * np.array((5, 7, 10))
    d = np.hypot(np.maximum(0, abs(xx - 361) - 6), np.maximum(0, abs(yy - 73) - 27)) / 40; k = np.floor(np.clip(1 - d, 0, 1) ** 1.6 * 5 + BAYER_[yy % 4, xx % 4] * .9); o += k[..., None] * np.array((11, 1.5, 1.5)) * ((xx > 349) | (yy < 120))[..., None] * np.where(xx > 349, 1, .35)[..., None]
    for x, y, r in ((290, 149, 26), (120, 305, 26), (CX + 6, 321, 24), (105, 141, 13), (329, 167, 12)): lv = np.floor(np.clip(1 - np.hypot(xx - x, (yy - y) * 1.05) / r, 0, 1) ** 1.3 * 5 + BAYER_[yy % 4, xx % 4] * .85); o += lv[..., None] * np.array((15, 10.6, 3.6))
    return np.clip(o, 0, 255).astype(np.uint8)
PLACE = place()
CART = [(290, 0, 96, 4, (250, 205, 120), 262), (120, 0, 22, 4, (250, 205, 120), 418), (CX + 6, 0, 30, 12, (240, 170, 90), 410)]
# ------------------------------------------------------------------ who does what, and when (seconds)
FPS = 1000 / 60; F = 160; STOP, GO = 3.7, 6.9
def gust(t): return E.pulse(t, 4.3, .8, .5, 1.5) if t > 4.3 else 0
def seb_at(t):
    """Walks in, slows down, stands a while, sets off again. Feet and distance come from the same number."""
    a, va = E.travel(t, 138, STOP, stop=.9); b, vb = E.travel(t - GO, 92, F / FPS - GO + .01, start=.8) if t > GO else (0, 0); d = a + b; v = max(va if t < STOP else 0, vb)
    w = gust(t); lag = 1.5 * v - (E.settle(t - STOP + .25, 1.8) if t > STOP - .25 else 0) - 2.2 * w
    return dict(x=74 + d, y=324 + 12 * E.ease(d / 138), dist=d, speed=v, lag=lag, tilt=5 * w - 3 * v + E.settle(t - STOP, 3.5, 7, 3), nod=.9 * E.pulse(t, 4.7, .5, 1.0, .5) if t > 4.7 else 0)
def blink(t, at): return int(any(0 <= t - a < .15 for a in at))
STEPS = [f for f in range(1, F) if int(seb_at(f / FPS)["dist"] / 11.25 + .5) != int(seb_at((f - 1) / FPS)["dist"] / 11.25 + .5)]
def splash(a, f, lamp):
    for g in STEPS:
        q = f - g
        if 0 <= q < 7:
            s_ = seb_at(g / FPS); x, y = round(s_["x"] + 5), round(s_["y"]); u = E.out((q + 1) / 7); r = round(2 + 5 * u); k = .55 * (1 - q / 7)
            for dx, dy in ((-r, 0), (r, 0), (-r + 2, 1), (r - 2, 1), (-r // 2, -round(3 * math.sin(math.pi * u))), (r // 2 + 1, -round(4 * math.sin(math.pi * u)))):
                if 0 <= x + dx < W: a[y + dy, x + dx] = (a[y + dy, x + dx] * (1 - k) + np.array((190, 196, 204)) * k).astype(np.uint8)
    return a
def frame(f):
    t = f / FPS; w = gust(t); on = f % N / N * 2 * math.pi; breath = .5 + .5 * math.sin(on); env = 1 - .92 * E.pulse(t, 4.0, .7, 1.6, .7); fan = env * math.sin(2 * math.pi * f / 9); heat = .25 + .75 * env * (.72 + .28 * math.sin(2 * math.pi * f / 40)); look = 0 if t < 3.4 else -E.pulse(t, 4.2, .4, 1.3, .5)
    s = lit(PLACE, round(9 * heat)); lamp = s.lamp.copy(); a = mirror(np.array(s.render().convert("RGB")), f, CART)
    def scene(draw):
        nonlocal a
        q = layer(draw); q.lamp = lamp; r = np.array(q.render()); m = r[..., 3] > 0; a[m] = r[m][:, :3]
    def who(im, x, y, wet=True):
        nonlocal a
        im = dress(im, x - im.width // 2, y - im.height + 4, lamp); up = im.transpose(Image.Transpose.FLIP_TOP_BOTTOM); c = Image.fromarray(a).convert("RGBA"); g = c.copy(); g.paste(up, (x - im.width // 2, y - 3), up); A, G = np.array(c).astype(float), np.array(g).astype(float); yy, xx = np.mgrid[0:H, 0:W]
        if wet: m = (yy > y) & (yy < y + 38) & (np.sin(yy * 1.6 + on) > -.4); k = np.where(POOL, .55, .26) * np.clip(1 - (yy - y) / 44, 0, 1); A = np.where(m[..., None], A * (1 - k[..., None]) + G * k[..., None], A)
        b = A[..., :3].astype(np.uint8).copy(); shadow(b, x, y, 9); c = Image.fromarray(b).convert("RGBA"); c.paste(im, (x - im.width // 2, y - im.height + 4), im); a = np.array(c.convert("RGB"))
    m = seb_at(t); me = O.sebas(m["dist"], m["speed"], breath * .8, blink(t, (1.4, 4.4, 6.2, 8.3)), on, m["tilt"], m["lag"], m["nod"]); a = splash(a, f, lamp); who(me, round(m["x"]), round(m["y"]))
    scene(lambda q: cart(q, round(math.sin(on) * 1.2 + w * 3))); who(O.zul(fan, breath * .7, blink(t, (2.2, 5.4, 8.8)), on, look, .7 * abs(look)), 294, 379, False); scene(lambda q: counter(q, f // 8 % 4)); scene(seats)
    bite = E.pulse(t, .9, .55, .5, .6) + E.pulse(t, 7.2, .55, .5, .6); chew = 1 if (1.6 < t < 3.2 or 7.9 < t < 9.3) and int(t * 4) % 2 else 0; up = E.pulse(t, 4.5, .5, 1.3, .6)
    who(O.ciri(breath * .8, bite, blink(t, (.5, 3.3, 5.6, 8.0)), on + 1, 2.6 * w + E.settle(t - 6.6, 1), chew, max(0, up), up > .5).transpose(Image.Transpose.FLIP_LEFT_RIGHT), 388, 412)
    scene(lamp_); return rain(beams(smoke(a, f, w, heat), f, w), f, lamp)
def lamp_(q): lamp(q, 120, 418)
VW, VH, VY = 427, 240, 190              # what the camera shows
def cam(t): return round(28 + 82 * E.ease(t / 5.6))
LEAF = [((-10, 4), 62, -6, 7), ((-8, -4), 74, 16, 8), ((2, -10), 60, 44, 7)]
def front(a, f, c):
    """Nearer than the street: leaves and a cable, almost black, sliding faster than what is behind them."""
    t = f / FPS; w = gust(t); on = f / N * math.pi; o = a.astype(float); ox = -(c - 28) * .28; yy, xx = np.mgrid[0:VH, 0:VW]
    for i, ((x0, y0), n, an, wd) in enumerate(LEAF):
        for j in range(n * 2):
            k = j / (n * 2); r = math.radians(an + 26 * k * k + (2.2 * math.sin(on + i) + 9 * w) * k); x, y = x0 + ox + math.cos(r) * n * k * 1.25, y0 + math.sin(r) * n * k * 1.1 + 15 * k * k; z = wd * math.sin(math.pi * min(1, k * .92 + .08)) ** .8; nx, ny = -math.sin(r), math.cos(r)
            for m in range(int(-z), int(z) + 1):
                X, Y = round(x + nx * m), round(y + ny * m)
                if 0 <= X < VW and 0 <= Y < VH and not (j % 22 < 1 and abs(m) > z * .6): o[Y, X] = (40, 56, 58) if abs(m) < .6 else (24, 36, 42) if m < -z * .55 else (17, 26, 34) if m < 0 else (12, 18, 27)
    for x in range(VW): u = (x - ox * 1.2) / VW; y = 5 + 13 * (4 * u * (1 - u)) + .9 * math.sin(on + u * 5) * (1 + w); Y = round(y); (o.__setitem__((Y, x), (12, 14, 21)), o.__setitem__((Y + 1, x), (22, 26, 36))) if 0 <= Y < VH - 1 else None
    for i in range(3):                                       # and it drips
        k = ((f + i * 23) % (2 * N)) / (2 * N); u = .32 + i * .23; x = round(u * VW + ox * 1.2); y = 7 + 13 * 4 * u * (1 - u)
        if k < .5: o[round(y + 1.6 * E.ease(k * 2)), x] = (120, 134, 152)
        else: Y = round(y + 230 * ((k - .5) * 2) ** 2); o[min(VH - 4, Y):min(VH - 1, Y + 3), x] = (112, 126, 146)
    d = np.maximum(abs(xx - VW / 2) / (VW / 2), abs(yy - VH / 2) / (VH / 2) * .94); lv = np.floor(np.clip((d - .74) / .26, 0, 1) * 2.4 + BAYER_[yy % 4, xx % 4] * .7); o *= (1 - .085 * np.clip(lv, 0, 3))[..., None]
    return np.clip(o, 0, 255).astype(np.uint8)
def step(f):
    t = f / FPS; c = cam(t); a = front(frame(f)[VY:VY + VH, c:c + VW], f, c); k = min(E.ease((f + 1) / 9), E.ease((F - f) / 9)); return Image.fromarray((a * (round(k * 6) / 6)).astype(np.uint8))
def strip(path, fs, who):
    """The same person in consecutive frames, side by side: a jump shows at once."""
    im = [Image.fromarray(frame(f)[232:350, 60:330]) for f in fs]; xs = [round(seb_at(f / FPS)["x"]) - 60 if who == "seb" else 0 for f in fs]; c = Image.new("RGB", (60 * 10, 104 * ((len(fs) + 9) // 10)))
    for i, (q, x) in enumerate(zip(im, xs)): c.paste(q.crop((x - 30, 0, x + 30, 104)), (i % 10 * 60, i // 10 * 104))
    c.resize((c.width * 3, c.height * 3), 0).save(path)
def film(frames, path, z, ms):
    """Animated WebP, lossless: a GIF has 256 colours and turns the umbrella grey."""
    big = [q.convert("RGB").resize((q.width * z, q.height * z), 0) for q in frames]; big[0].save(path, save_all=True, append_images=big[1:], duration=ms, loop=0, lossless=True, quality=20, method=1); print(path.name, path.stat().st_size // 1024, "KB")
if __name__ == "__main__":
    from multiprocessing import Pool
    if "gerak" in sys.argv:
        with Pool(4) as p: film(p.map(step, range(F), chunksize=8), HERE / "pojok-kamera.webp", 2, 60)
    else:
        L = [int(q) for q in sys.argv[1:]] or [20, 62, 84, 140]; out = [step(f) for f in L]; c = Image.new("RGB", (VW * 2, VH * ((len(L) + 1) // 2))); [c.paste(q, (i % 2 * VW, i // 2 * VH)) for i, q in enumerate(out)]; c.resize((c.width * 2, c.height * 2), 0).save(HERE / "iterations/pojok-02.png")
