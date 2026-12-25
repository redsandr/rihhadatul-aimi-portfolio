"""The light on a portrait: a warm lamp in front on the right, a cool window
behind on the left. The form is worked out from the drawing itself, then cut in
five steps, so it stays pixel art: no gradient, no blur, lines keep their ink."""
import numpy as np
YY, XX = np.indices((100, 100))
WARM, COOL, SKY = np.array([255, 208, 140.]), np.array([30, 22, 74.]), np.array([128, 164, 222.])
BLOOD, EMBER = np.array([96, 30, 56.]), np.array([255, 176, 128.])
LAMP = np.array([.56, -.60, .57])
def sh(a, dx, dy, fill=0):
    b = np.full_like(a, fill); h, w = a.shape; b[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = a[max(0, -dy):h - max(0, dy), max(0, -dx):w - max(0, dx)]; return b
def soft(a, n):
    for _ in range(n): p = np.pad(a, 1, mode="edge"); a = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] + 2 * a) / 6
    return a
def form(m, r):
    """How far a flat shape would stand out if it were round."""
    d = np.zeros(m.shape); e = m.copy(); e_ = np.pad(m, 1, mode="edge")
    for i in range(r):
        d += e; q = np.pad(e, 1, mode="edge"); e = e & q[:-2, 1:-1] & q[2:, 1:-1] & q[1:-1, :-2] & q[1:-1, 2:]
    t = np.minimum(d / r, 1); return soft(np.sqrt(1 - (1 - t) ** 2) * r, 5 + r)
def facing(h, k=1.0):
    p = np.pad(h, 1, mode="edge"); gx, gy = (p[1:-1, 2:] - p[1:-1, :-2]) / 2 * k, (p[2:, 1:-1] - p[:-2, 1:-1]) / 2 * k
    n = np.sqrt(gx ** 2 + gy ** 2 + 1); return (-gx * LAMP[0] - gy * LAMP[1] + LAMP[2]) / n
def ball(x, y, a, b, z): return z * np.sqrt(np.maximum(0, 1 - ((XX + .5 - x) / a) ** 2 - ((YY + .5 - y) / b) ** 2))
def steps(v, m, cuts):
    s = sum((v > c).astype(int) for c in cuts) - 2
    for _ in range(2):  # no crumbs: a pixel goes with most of its neighbours
        votes = np.stack([sum(sh((s == k) & m, dx, dy).astype(int) for dx in (-1, 0, 1) for dy in (-1, 0, 1)) for k in range(-2, 3)]); s = np.where(votes.max(0) > 0, votes.argmax(0) - 2, s)
    return s
def light(a, hair, face, ink, eyes=(), size=(1, 1, 0, 0), move=(0, 0), low=0, tone=1, neck=None):
    """a: the drawing. hair, face: which pixels are which; what is left is neck and cloth."""
    a = a.copy(); full = a[..., 3] > 0; rest = full & ~hair & ~face; line = np.zeros((100, 100), bool)
    for c in ink: line |= (a[..., :3] == c).all(-1)
    P = lambda x, y: (54 + (x - 54) * size[0] + size[2] + move[0], 80 + (y - 80) * size[1] + size[3] + move[1]); c = a[..., :3].astype(float); lv = np.zeros((100, 100), int)
    if hair.any(): lv = np.where(hair, steps(facing(form(hair, 24), 1.25), hair, (.02, .30, .74, .93)), lv)
    # the face is not a disc: brow, cheekbones, nose, lip and chin come forward
    h = form(face | hair & (YY > 20) & (YY < 60) & (XX > 36) & (XX < 80), 14) * .9
    for x, y, p, q, z in ((51, 61, 9, 7, 2.4), (71, 60, 5.5, 6, 2), (66, 61, 3, 4, 1.2), (62, 74 + low, 6, 4, 2.4), (62, 71 + low, 5, 2, 1)): X, Y = P(x, y); h = h + ball(X, Y, p * size[0], q * size[1], z)
    lv = np.where(face, steps(facing(soft(h, 2), .95), face, (.0, .24, .80, .955)), lv)
    if rest.any(): lv = np.where(rest, steps(facing(form(rest, 16), 1.1), rest, (.02, .28, .74, .92)), lv)
    if neck is not None: lv = np.where(neck, np.minimum(lv, 0) - (YY < 82 + low + move[1]).astype(int), lv)
    skin = face | (neck if neck is not None else False)
    for k, q, to in ((2, .23, WARM), (1, .11, WARM), (-1, .15, COOL), (-2, .30, COOL)):
        m = (lv == k) & full & ~line; dark = c.mean(-1, keepdims=True) < 60; amt = np.where(dark, q * (.62 if k > 0 else 1.1), q) * tone; t = np.where(dark, EMBER, to) if k > 0 else np.where(skin[..., None], BLOOD, to); c[m] = (c + (t - c) * amt)[m]
    # the edges: what is behind the lamp catches the window, what faces it glows
    inside = full & ~line
    def edge(dx, dy, m): out = ~np.pad(full, 3)[3:-3, 3:-3]; return m & (sh(out, dx, dy, False) | sh(out, 2 * dx, 2 * dy, False) | sh(out, 3 * dx, 3 * dy, False))
    cold = (edge(1, 0, inside) | edge(1, 1, inside) & (YY < 60)) & (XX < 50); hot = (edge(-1, 0, inside) | edge(-1, 1, inside)) & (XX > 50) & ~cold
    c[cold] = (c + (SKY - c) * .36)[cold]; c[hot] = (c + (WARM - c) * np.where(c.mean(-1, keepdims=True) < 60, .26, .30))[hot]
    # one spark in each eye
    for col in eyes[:1]:
        i = (a[..., :3] == col).all(-1) & face
        for side in (XX < P(60, 0)[0], XX >= P(60, 0)[0]):
            m = i & side
            if m.sum() >= 5: y = np.where(m.any(1))[0][0]; xs = np.where(m[y])[0]; x = xs[-2 if len(xs) > 2 else -1]; c[y, x] = [255, 250, 240]; c[y + 1, x] = c[y + 1, x] * .6 + np.array([255, 250, 240]) * .4
    a[..., :3] = np.clip(np.round(c / 3) * 3, 0, 255).astype(np.uint8); return a
