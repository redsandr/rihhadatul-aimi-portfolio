import sys; from tempat import *; from PIL import Image
s = place(); im = s.render(); im.resize((W * 3, H * 3), 0).convert("RGB").save(HERE / "iterations/tempat-01.png")
