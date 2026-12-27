"""One lossless book of faces a person, for the talk box: a row a feeling, and
in it rest, half shut, shut, between two sounds, open. The two rows below that
are what can be on a face (noda.py). Run: python simpan.py [id ...]"""
import os, sys
os.environ["OPENBLAS_NUM_THREADS"] = "1"
from multiprocessing import Pool
from warga_potret import *
import noda
OUT = HERE.parents[1] / "src/game/art/muka"; STEPS = ((0, 0), (1, 0), (2, 0), (0, 1), (0, 2))
def make(id):
    draw = sebas if id == "sebas" else (lambda m, *k: bust(id, m, *k)); BK = Image.new("RGBA", (500, 100 * len(FEEL) + 200))
    for i, m in enumerate(FEEL): [BK.paste(draw(m, *k), (j * 100, i * 100)) for j, k in enumerate(STEPS)]
    DARKROOM.append(1)
    for j, q in enumerate(noda.layers(id)): BK.paste(q, (j % 5 * 100, (len(FEEL) + j // 5) * 100))
    DARKROOM.clear(); f = OUT / f"{id}.webp"; BK.save(f, lossless=True, quality=100, method=6, exact=False)
    return id, f.stat().st_size // 1024
if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True); ids = sys.argv[1:] or ["sebas", *P]
    with Pool(6) as pool: q = pool.map(make, ids, chunksize=1)
    print(q, sum(k for _, k in q), "KB")
    print("MOODS", FEEL); print("TILT", [list(HOLD[m][:2]) for m in FEEL]); print("ON", noda.NAMES)
