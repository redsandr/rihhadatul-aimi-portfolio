"""Pixel art, drawn the way a pixel artist would: on a small canvas, with a
small palette, in clusters. Nothing here blurs, blends or anti-aliases.

A Scene stores a material and a brightness for every pixel. Light changes the
brightness, and the material's own ramp decides which colour that is, so
shadows go cold and lit bricks go warm without a gradient anywhere."""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


class Scene:
    def __init__(self, w, h, ramps):
        self.w, self.h = w, h
        self.names = list(ramps)
        self.ramps = {k: [rgb(c) for c in v] for k, v in ramps.items()}
        self.steps = max(len(v) for v in ramps.values())
        self.mat = np.full((h, w), -1, int)
        self.val = np.zeros((h, w), int)
        self.own = np.zeros((h, w), bool)  # makes its own light
        self.lamp = np.zeros((h, w), float)
        self.rng = random.Random(7)

    # -- primitives
    def pixel(self, x, y, m, v, own=False):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.mat[y, x], self.val[y, x], self.own[y, x] = self.names.index(m), v, own

    def rect(self, x, y, w, h, m, v, own=False):
        x0, y0, x1, y1 = max(0, x), max(0, y), min(self.w, x + w), min(self.h, y + h)
        if x1 > x0 and y1 > y0:
            self.mat[y0:y1, x0:x1], self.val[y0:y1, x0:x1], self.own[y0:y1, x0:x1] = self.names.index(m), v, own

    def poly(self, pts, m, v, own=False):
        ys = [p[1] for p in pts]
        for y in range(math.floor(min(ys)), math.ceil(max(ys)) + 1):
            xs = []
            for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
                if (y0 <= y < y1) or (y1 <= y < y0):
                    xs.append(x0 + (y - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                self.rect(round(a), y, max(1, round(b) - round(a) + 1), 1, m, v, own)

    def line(self, x0, y0, x1, y1, m, v, wide=1, own=False):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(int(n) + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            self.rect(round(x), round(y), wide, wide, m, v, own)

    def cluster(self, rows, x, y, legend, flip=False):
        """Hand-placed pixels. '.' leaves what is there."""
        for j, row in enumerate(rows):
            for i, ch in enumerate(row[::-1] if flip else row):
                if ch in legend:
                    self.pixel(x + i, y + j, *legend[ch])

    def bump(self, x, y, w, h, by):
        y0, y1, x0, x1 = max(0, y), max(0, y + h), max(0, x), max(0, x + w)
        self.val[y0:y1, x0:x1] += by

    # -- light, in bands with a one-pixel broken edge
    def light(self, cx, cy, r, power, squash=1.0, up=None):
        yy, xx = np.mgrid[0 : self.h, 0 : self.w]
        d = np.hypot(xx - cx, (yy - cy) * squash) / r
        lev = np.clip(1 - d, 0, 1) ** 0.8 * power
        if up is not None:
            lev = np.where(yy > up, 0, lev)
        self.lamp = np.maximum(self.lamp, lev)

    def cone(self, x, y, half0, half1, length, power):
        for j in range(length):
            k = j / length
            half = half0 + (half1 - half0) * k
            for i in range(-int(half), int(half) + 1):
                if 0 <= y + j < self.h and 0 <= x + i < self.w:
                    self.lamp[y + j, x + i] = max(self.lamp[y + j, x + i], power * (1 - k * 0.55) * (1 - (abs(i) / (half + 1)) ** 3))

    def render(self, edge=0.22):
        """edge: how much of every band is allowed to break up into dither."""
        out = np.zeros((self.h, self.w, 4), np.uint8)
        yy, xx = np.mgrid[0 : self.h, 0 : self.w]
        t = BAYER[yy % 4, xx % 4]
        whole = np.floor(self.lamp)
        frac = self.lamp - whole
        soft = np.clip((frac - (1 - edge)) / edge, 0, 1)
        lamp = whole + (soft > t)
        val = np.where(self.own, self.val, self.val + lamp.astype(int))
        for i, name in enumerate(self.names):
            ramp = np.array(self.ramps[name])
            hit = self.mat == i
            out[hit, :3] = ramp[np.clip(val[hit], 0, len(ramp) - 1)]
            out[hit, 3] = 255
        return Image.fromarray(out)


# -- sprites, hand placed
def sprite(rows, colors):
    w = max(len(r) for r in rows)
    im = Image.new("RGBA", (w, len(rows)))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in colors:
                im.putpixel((x, y), rgb(colors[ch]) + (255,))
    return im


def composite(size, *layers):
    im = Image.new("RGBA", size)
    for layer, x, y in layers:
        full = Image.new("RGBA", size)
        full.paste(layer, (int(x), int(y)))
        im.alpha_composite(full)
    return im


def outline(im, color):
    a = np.array(im)
    on = a[..., 3] > 0
    p = np.pad(on, 1)
    near = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    a[near & ~on] = rgb(color) + (255,)
    return Image.fromarray(a)


def rim(im, color, side=1, keep=()):
    """One pixel of light down the side that faces the lamp."""
    a = np.array(im)
    on = a[..., 3] > 0
    nxt = np.roll(on, -side, 1)
    hit = on & ~nxt
    for c in keep:
        hit &= ~(a[..., :3] == rgb(c)).all(-1)
    a[hit, :3] = rgb(color)
    return Image.fromarray(a)


def palette_swap(im, pairs):
    a = np.array(im)
    src = a.copy()
    for old, new in pairs.items():
        a[(src[..., :3] == rgb(old)).all(-1) & (src[..., 3] > 0), :3] = rgb(new)
    return Image.fromarray(a)


def sheet(frames):
    w, h = frames[0].size
    im = Image.new("RGBA", (w * len(frames), h))
    for i, f in enumerate(frames):
        im.paste(f, (i * w, 0))
    return im


# -- looking at it
def preview(im, k=4, back="#5b5870"):
    bg = Image.new("RGBA", im.size, rgb(back) + (255,))
    bg.alpha_composite(im)
    return bg.resize((im.width * k, im.height * k), Image.Resampling.NEAREST)


def inspect(im):
    """Facts only. Whether it is any good, somebody has to look."""
    a = np.array(im.convert("RGBA"))
    on = a[..., 3] > 0
    key = a[..., 0].astype(int) * 65536 + a[..., 1].astype(int) * 256 + a[..., 2]
    p = np.pad(np.where(on, key, -1), 1, constant_values=-2)
    c = p[1:-1, 1:-1]
    alone = on.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx or dy:
                alone &= p[1 + dy : p.shape[0] - 1 + dy, 1 + dx : p.shape[1] - 1 + dx] != c
    soft = int(((a[..., 3] > 0) & (a[..., 3] < 255)).sum())
    return {"size": im.size, "colors": len(set(key[on].tolist())), "lonely pixels %": round(100 * alone.sum() / max(1, on.sum()), 1), "half transparent": soft}


def iterate(im, folder, name, k=4):
    """Keep every try, next to the ones before it."""
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    n = len(list(folder.glob(f"{name}-*.png"))) + 1
    path = folder / f"{name}-{n:02d}.png"
    preview(im, k).convert("RGB").save(path)
    return path
