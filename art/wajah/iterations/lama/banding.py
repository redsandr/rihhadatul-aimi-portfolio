"""Side by side with Sebas, big: the only honest test."""
from orang import *
def banding(ids, name, k=5, n=4, mood="calm"):
    im = Image.new("RGBA", (n * 100, -(-len(ids) // n) * 100), "#5a5868")
    for i, id in enumerate(ids): im.alpha_composite(MO.portrait(mood) if id == "sebas" else bust(id, mood), (i % n * 100, i // n * 100))
    im.resize((im.width * k, im.height * k), 0).convert("RGB").save(HERE / f"iterations/{name}.png")
if __name__ == "__main__": banding(sys.argv[1].split(","), sys.argv[2])
