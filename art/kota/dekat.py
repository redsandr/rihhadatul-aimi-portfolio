"""The three of them up close: faces, hair, and how each movement begins and ends."""
import math
import orang as O, gerak as E
from pojok import film, HERE, FPS
from PIL import Image
F = 96
def one(f):
    t = f / FPS; on = f / 32 * 2 * math.pi; b = .5 + .5 * math.sin(on); w = E.pulse(t, 2.6, .8, .4, 1.3) if t > 2.4 else 0; env = 1 - .92 * (E.pulse(t, 2.2, .6, 1.3, .7) if t > 2 else 0); wink = lambda at: int(any(0 <= t - a < .15 for a in at)); s = Image.new("RGBA", (216, 96), "#3b4150")
    bite = E.pulse(t, .7, .55, .4, .6) if t > .5 else 0; up = max(0, E.pulse(t, 3.1, .5, 1.2, .6)) if t > 3 else 0
    c = O.ciri(b * .8, bite, wink((.3, 2.6, 5.2)), on, 2.4 * w, int(1.3 < t < 2.7 and int(t * 4) % 2), up, up > .5); z = O.zul(env * math.sin(2 * math.pi * f / 9.6), b * .7, wink((1.6, 4.2)), on, 1 - env, .6 * (1 - env)); m = O.sebas(0, 0, b * .8, wink((1.0, 3.9)), on, 4 * w, 2 * w, 0)
    s.alpha_composite(c, (4, 24)); s.alpha_composite(z, (66, 24)); s.alpha_composite(m, (148, 2)); return s.convert("RGB")
if __name__ == "__main__": film([one(f) for f in range(F)], HERE / "orang-dekat.webp", 4, 60); one(52).resize((864, 384), 0).save(HERE / "iterations/dekat.png")
