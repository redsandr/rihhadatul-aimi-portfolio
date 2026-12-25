"""Sebas's own pages, saved for the side by side sheet."""
import sys, pathlib; H_ = pathlib.Path(__file__).parent; sys.path.insert(0, str(H_.parent / "sebas")); import os; os.chdir(H_.parent / "sebas")
import move as M
from PIL import Image
im = Image.new("RGBA", (40 * 26, 62))
for i, f in enumerate([lambda: M.still("front"), lambda: M.still("side")] + [lambda t=t: M.aside(t / 24) for t in range(24)]): im.alpha_composite(f().image().convert("RGBA").crop((0, 0, 40, 62)), (i * 40, 0))
im.save(H_ / "iterations/sebas-pages.png")
