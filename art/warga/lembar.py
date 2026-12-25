"""Everybody on one line with Sebas: a still sheet with names, and the walk."""
from kota import *
from tamu import G_
from PIL import ImageDraw, ImageFont
SEB = Image.open(HERE / "iterations/sebas-pages.png"); FT = lambda z: ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", z)
NAME = dict(sebas="Sebas", ciri="Ciri", theresa="Theresa", sebastian="Sebastian", andrew="Andrew", ashley="Ashley", fran="Fran", cahara="Cahara", guts="Guts", tenma="Tenma", cook="Bang Zul", barista="Hamdan", courier="Fikri", nurse="Kak Mutia", guard="Pak Ramli", fisher="Pak Usman", nenek="Nenek Salmah", driver="Yusri", photographer="Laila", student="Naufal", archivist="Wening", keeper="Rosna", stars="Dian", rider="Karim", fomo="Fomo", loss="Loss", calm="Calm", sure="Sure", dad="Ayah Fikri")
ALL = ["sebas", *G_, *R_]; CW, CH = 88, 100
def figure(id, view, t=0, breath=0):
    if id == "sebas":
        i = 0 if view == "front" else 1 if view == "side" else 2 + round(t * 24) % 24; im = Image.new("RGBA", (W, H)); im.alpha_composite(SEB.crop((i * 40, 0, i * 40 + 40, 62)), (CX - 20, GY - 61)); return im
    s = G_.get(id) or R_[id]; return (s.aside(t % 1) if view == "walk" else s.still(view, breath=breath)).image().convert("RGBA")
def sheet(cells, z, cols=10, cw=CW, two=True):
    edge = 6
    rows = (len(ALL) + cols - 1) // cols; im = Image.new("RGBA", (cw * cols + edge * 2, CH * rows), "#4c5464")
    for r in range(rows):
        im.paste("#3f4655", (0, r * CH + 84, im.width, r * CH + CH)); im.paste("#5c6577", (0, r * CH + 83, im.width, r * CH + 84))
    for i, id in enumerate(ALL):
        x, y = i % cols * cw + edge, i // cols * CH
        for k, f in enumerate(cells(id)):
            cx = x + (cw // 4 + k * cw // 2 if two else cw // 2) + (-3 if two and k == 0 else 1 if two else 0); sh = Image.new("RGBA", im.size); ImageDraw.Draw(sh).ellipse((cx - 11, y + 86, cx + 11, y + 91), fill="#2f3543"); im.alpha_composite(sh); a = f.crop((CX - 26, 0, CX + 27, H)); im.alpha_composite(a, (cx - 26, y + 1)) if cx - 26 >= 0 else im.alpha_composite(a.crop((26 - cx, 0, 53, H)), (0, y + 1))
    im = im.resize((im.width * z, im.height * z), 0).convert("RGB"); d = ImageDraw.Draw(im); f = FT(4 * z + 2)
    for i, id in enumerate(ALL): d.text((((i % cols + .5) * cw + edge) * z, (i // cols * CH + 95) * z), NAME[id], font=f, fill="#e9e2d2", anchor="mm")
    return im
if __name__ == "__main__":
    sheet(lambda id: [figure(id, "front"), figure(id, "side")], 3, cols=10).save(HERE / "semua-orang.png")
    fr = [sheet(lambda id: [figure(id, "walk", t / 24)], 3, cw=52, two=False) for t in range(24)]
    fr[0].save(HERE / "semua-jalan.webp", save_all=True, append_images=fr[1:], duration=42, loop=0, lossless=True, method=3)
