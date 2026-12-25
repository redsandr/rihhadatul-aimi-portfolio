"""How things move here: nothing starts or stops at full speed."""
import math
def clamp(t): return max(0.0, min(1.0, t))
def ease(t): t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10)          # in and out
def out(t): return 1 - (1 - clamp(t)) ** 3
def into(t): return clamp(t) ** 3
def pulse(t, start, up, hold, down):
    """Away and back again, eased both ways, with a small dip before it begins."""
    t -= start
    if t < 0: return -.10 * math.sin(math.pi * clamp(1 + t / .22)) if t > -.22 else 0
    return ease(t / up) if t < up else 1 if t < up + hold else 1 - ease((t - up - hold) / down)
def settle(t, size, speed=9, damp=4.2):
    """What hangs loose keeps going a little after the rest has stopped."""
    return 0 if t < 0 else size * math.exp(-damp * t) * math.sin(speed * t)
def travel(t, dist, time, start=0.0, stop=0.0):
    """Distance covered, speeding up over `start` seconds and slowing down over `stop`. Also the speed, 0 to 1."""
    if t <= 0: return 0.0, 0.0 if start else 1.0
    if t >= time: return dist, 0.0 if stop else 1.0
    n = 400; v = lambda s: (ease(s / start) if start and s < start else 1) * (ease((time - s) / stop) if stop and time - s < stop else 1)
    total = sum(v((i + .5) * time / n) for i in range(n)); k = t / time * n; done = sum(v((i + .5) * time / n) for i in range(int(k))) + v(t) * (k - int(k)); return dist * done / total, v(t)
CYCLE = 30.0                                                                    # pixels for two steps
def foot(u):
    """A planted foot stays where it is on the ground; the other one swings through. x, lift, pitch."""
    u %= 1; s = .6
    if u < s: k = u / s; return 9 - 18 * k, 2.4 * into((k - .62) / .38), (-14 * (1 - out(k / .22)) if k < .22 else 30 * into((k - .62) / .38))
    k = (u - s) / (1 - s); return -9 + 18 * ease(k), 2.4 * (1 - k) + 4.2 * math.sin(math.pi * k) ** 1.2 * (1 - .35 * k), 30 * (1 - ease(k / .55)) - 14 * ease((k - .55) / .45)
def gait(dist, speed):
    """Pose of the walk after this many pixels; at speed 0 it has settled into standing."""
    u = dist / CYCLE; m = ease(speed * 1.6); f = []
    for off, rest in ((0, -1.2), (.5, 2.6)): x, y, p = foot(u + off); f.append((x * m + rest * (1 - m), y * m, p * m))
    return {"feet": f, "bob": (.9 * math.cos(4 * math.pi * (u + .02)) + .3) * m, "swing": math.cos(2 * math.pi * u) * m, "lag": math.cos(2 * math.pi * u - .7) * m, "lean": 1.3 * m, "m": m}
