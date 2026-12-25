"""Contact sheets: every pose of a few people, to look at."""
import sys
from kota import *
from tamu import G_
A = {**G_, **R_}
def poses(s): 
    M_ = lambda m, b=0, t=0: s.still("front", (m, b, t))
    return [s.still("front"), s.still("side"), s.still("back"), s.stride("front", 1/24), s.stride("front", 7/24), s.stride("front", 13/24), s.stride("back", 1/24), s.stride("back", 7/24), s.aside(1/24), s.aside(9/24), s.seat("front"), s.seat("side"), s.seat("back"), s.seat("side", bars=True), s.trunk("side"), s.trunk("front"), s.still("front", free=True), s.still("side", free=True)]
def sheet(ids, f, z=3, name="x"):
    rows = []
    for id in ids: rows.append([q.image().crop((CX - 28, 8, CX + 28, 90)) for q in f(A[id])])
    im = Image.new("RGBA", (56 * len(rows[0]), 82 * len(rows)), "#565c68"); [im.alpha_composite(c, (x * 56, y * 82)) for y, l in enumerate(rows) for x, c in enumerate(l)]; im.resize((im.width * z, im.height * z), 0).convert("RGB").save(HERE / f"iterations/{name}.png")
if __name__ == "__main__":
    ids = list(A); n = sys.argv[1]
    if n == "a": sheet(["ciri", "theresa", "guts", "fran", "cahara"], poses, 2, "pose-a")
    if n == "b": sheet(["cook", "fisher", "nenek", "student", "keeper"], poses, 2, "pose-b")
    if n == "faces":
        MO = ["calm", "happy", "warm", "laughing", "excited", "shy", "sad", "worried", "scared", "angry", "smug", "surprised", "curious", "tired"]; who = sys.argv[2].split(","); im = Image.new("RGBA", (30 * 16, 30 * len(who)), "#565c68")
        for y, id in enumerate(who):
            s = A[id]; c = int(s.tall - 9.4 - 14)
            for x, q in enumerate([s.still("front", (m, 0, 0)) for m in MO] + [s.still("front", ("calm", 1, 0)), s.still("front", ("happy", 0, 1))]): im.alpha_composite(q.image().crop((CX - 15, c, CX + 15, c + 30)), (x * 30, y * 30))
        im.resize((im.width * 4, im.height * 4), 0).convert("RGB").save(HERE / f"iterations/muka-{sys.argv[3]}.png")
    if n == "near":
        who = sys.argv[2].split(","); im = Image.new("RGBA", (62 * 6, 82 * len(who)), "#565c68")
        for y, id in enumerate(who):
            s = A[id]
            for x, q in enumerate([s.still("front"), s.aside(1 / 24), s.aside(13 / 24), s.stride("front", 1 / 24), s.stride("back", 1 / 24), s.seat("side")]): im.alpha_composite(q.image().crop((CX - 33, 10, CX + 29, 90)), (x * 62, y * 82))
        im.resize((im.width * 4, im.height * 4), 0).convert("RGB").save(HERE / f"iterations/dekat-{sys.argv[3]}.png")
    if n == "c": sheet(["stars", "loss", "calm", "sure", "dad", "fomo", "guard"], poses, 2, "pose-c")
