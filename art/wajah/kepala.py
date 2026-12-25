"""The skulls alone: no hair, with the middle line and the thirds of the face."""
from tamu_potret import *
import potret
def heads(name, k=5):
    potret.BARE.append(1); ids = list(P); im = Image.new("RGBA", (500, 200), "#5a5868")
    for i, id in enumerate(ids): im.alpha_composite(bust(id), (i % 5 * 100, i // 5 * 100))
    im = im.resize((im.width * k, im.height * k), 0); im.convert("RGB").save(HERE / f"iterations/{name}.png"); potret.BARE.clear()
heads(sys.argv[1])
