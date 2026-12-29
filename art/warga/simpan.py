"""Everybody's drawings for the game: one lossless picture a person, and one
small file that says where everything is. Run: python simpan.py [id ...]"""
import json, os, sys
os.environ["OPENBLAS_NUM_THREADS"] = "1"
from multiprocessing import Pool
from kota import *
from tamu import G_
A = {**G_, **R_}; OUT = HERE.parents[1] / "src/game/art/orang"; COLS = 8
LAGS = (.5, 1, 1.6, -.5, -1, -1.6); VIEWS = (("down", "front"), ("up", "back"), ("right", "side"))
MOODS = ["calm", "happy", "warm", "laughing", "excited", "shy", "sad", "worried", "scared", "angry", "smug", "surprised", "curious", "tired"]
DRAWN = ("ciri", "guts")
def pages(s):
    b = {}
    for free in (False, True):
        f = "free " if free else ""
        for n, v in VIEWS:
            b[f"{f}{n}"] = s.still(v, free=free)
            for i in range(N): b[f"{f}{n} {i}"] = s.aside(i / N, free=free) if v == "side" else s.stride(v, i / N, free=free)
            for i, lag in enumerate(LAGS, 1): AIR["lag"] = lag; b[f"{f}{n} ~{i}"] = s.still(v, free=free); AIR["lag"] = 0
            b[f"{f}sit {n}"] = s.seat(v, free=free)
        for i, lag in enumerate(LAGS, 1): AIR["lag"] = lag; b[f"{f}sit down ~{i}"] = s.seat("front", free=free); AIR["lag"] = 0
    b["ride"] = s.seat("side", bars=True)
    for v in ("side", "front", "back"): b[f"trunk {v}"] = s.trunk(v)
    keep, s.item = s.item, None; b["bare right"] = s.still("side"); AIR["shut"] = True; b["sleep right"] = s.still("side"); AIR["shut"] = False; s.item = keep  # lying down: both arms, empty
    if s.id in DRAWN:
        for n, v in VIEWS:
            b[f"drawn {n}"] = s.still(v, free=True, drawn=True)
            for i in range(0, N, 3): b[f"drawn {n} {i}"] = s.aside(i / N, free=True, drawn=True) if v == "side" else s.stride(v, i / N, free=True, drawn=True)
    return b
def make(id):
    s = A[id]; b = pages(s); alls = np.array([p.a[..., 3] > 0 for p in b.values()]).any(0); ys, xs = np.nonzero(alls); half = int(max(CX - xs.min(), xs.max() + 1 - CX)); top = int(ys.min()); low = GY + 1; assert ys.max() <= GY + 2, (id, ys.max()); w, h = half * 2, low - top
    # faces: only what differs from the calm one
    base = b["down"].a; diff = {}; sit = b["sit down"].a; dy = s.sat() - (GY - (s.b["th"] + s.b["sn"] + 3) + .2); dy = round(dy)
    for m in MOODS:
        for blink in (0, 1):
            for talk in (0, 1):
                q = s.still("front", (m, blink, talk)).a.copy(); q[(q == base).all(-1)] = 0; diff[f"{m}{blink}{talk}"] = q
    check = s.seat("front", ("scared", 0, 0)).a.copy(); check[(check == sit).all(-1)] = 0; same = (np.roll(diff["scared00"], dy, 0) == check).all(); assert not diff["calm00"].any(), id
    m = np.array([q[..., 3] > 0 for q in diff.values()]).any(0); fy, fx = np.nonzero(m); x0, x1, y0, y1 = int(fx.min()), int(fx.max()) + 1, int(fy.min()), int(fy.max()) + 1; fw, fh = x1 - x0, y1 - y0
    rows = -(-len(b) // COLS); per = (w * COLS) // fw; im = np.zeros((rows * h + -(-len(diff) // per) * fh, w * COLS, 4), np.uint8)
    for i, p in enumerate(b.values()): im[i // COLS * h:i // COLS * h + h, i % COLS * w:i % COLS * w + w] = p.a[top:low, CX - half:CX + half]
    for i, q in enumerate(diff.values()): im[rows * h + i // per * fh:rows * h + i // per * fh + fh, i % per * fw:i % per * fw + fw] = q[y0:y1, x0:x1]
    OUT.mkdir(parents=True, exist_ok=True); Image.fromarray(im).save(OUT / f"{id}.webp", lossless=True, quality=100, method=6)
    pick = lambda segs, u: next(c for until, c, *_ in segs if u <= until); up, fore = pick(s.arm, .2), pick(s.arm, .8); lap = s.k.get("lap"); leg = lap or pick(s.leg, .3); L = s.b["th"] + s.b["sn"] + 3; rolled = up is not fore
    return id, dict(w=w, h=h, face=[x0 - CX + half, y0 - top, fw, fh, per, rows * h], dy=dy, sat=bool(same), k=round((L + s.b["to"] - 4.6) / 34, 3), sit=round((GY - s.sat() + s.b["to"] - 4.6) / 24, 3), hip=round(L), tall=int(GY + 1 - np.nonzero((base[..., 3] > 0).any(1))[0][0]), child=id == "fran", drawn=id in DRAWN, crown=int(s.tall - 9.4 - 14) + 1 - top, arm=dict(upper=up[1], shade=up[0], cuff=up[2], fore=fore[1], under=fore[0], hand=s.palm[1], rolled=rolled), leg=dict(mid=leg[1], sole=s.shoe[0], toe=s.shoe[1])), list(b)
if __name__ == "__main__":
    ids = sys.argv[1:] or list(A)
    with Pool(6) as pool: got = pool.map(make, ids, chunksize=1)
    if len(ids) == len(A):
        names = max((g[2] for g in got), key=len); assert all(names[:len(g[2])] == g[2] for g in got)
        (HERE.parents[1] / "src/game/town/orang.data.js").write_text("// Made by art/warga/simpan.py: run it again instead of editing this.\nexport const COLS = %d;\nexport const PAGES = %s;\nexport const WHO = %s;\n" % (COLS, json.dumps(names), json.dumps({g[0]: g[1] for g in got}, indent=1)), encoding="utf-8")
    elif ids:
        # Only some of them: they go into what is there already.
        path = HERE.parents[1] / "src/game/town/orang.data.js"; text = path.read_text(encoding="utf-8"); at = text.index("export const WHO = ") + 19; who = json.loads(text[at:].rstrip().rstrip(";")); names = json.loads(text[text.index("PAGES = ") + 8:text.index(";", text.index("PAGES = "))])
        for g in got: assert names[:len(g[2])] == g[2]; who[g[0]] = g[1]
        path.write_text(text[:at] + json.dumps(who, indent=1) + ";\n", encoding="utf-8")
    print([(g[0], g[1]["w"], g[1]["h"], g[1]["k"], g[1]["sit"], g[1]["hip"], g[1]["sat"]) for g in got])
