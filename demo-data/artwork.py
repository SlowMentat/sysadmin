"""Draws the demo pictures: simple flat illustrations, so no photo licences are needed."""

from io import BytesIO

from PIL import Image, ImageDraw

SCALE = 2
WIDTH, HEIGHT = 900, 1200


class Canvas:
    def __init__(self, background=None):
        size = (WIDTH * SCALE, HEIGHT * SCALE)
        self.image = Image.new("RGBA", size, background or (0, 0, 0, 0))
        self.draw = ImageDraw.Draw(self.image)

    def poly(self, points, fill):
        self.draw.polygon([(x * SCALE, y * SCALE) for x, y in points], fill=fill)

    def ellipse(self, x, y, rx, ry, fill):
        box = [(x - rx) * SCALE, (y - ry) * SCALE, (x + rx) * SCALE, (y + ry) * SCALE]
        self.draw.ellipse(box, fill=fill)

    def limb(self, points, width, fill):
        self.draw.line([(x * SCALE, y * SCALE) for x, y in points], fill=fill, width=width * SCALE, joint="curve")
        for x, y in points:
            self.ellipse(x, y, width / 2, width / 2, fill)

    def mirrored(self, method, points, *args):
        method(points, *args)
        method([(WIDTH - x, y) for x, y in points], *args)


def shade(color, factor):
    rgb = [int(color[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(max(0, min(255, int(c * factor))) for c in rgb)


ARM = [(347, 372), (318, 520), (330, 668)]
LEG = [(405, 690), (402, 880), (400, 1075)]


def body(c, skin, hair, long_hair):
    if long_hair:
        c.poly([(380, 190), (520, 190), (545, 375), (355, 375)], hair)
    c.poly([(424, 270), (476, 270), (482, 345), (418, 345)], shade(skin, 0.92))
    c.ellipse(450, 215, 60, 76, skin)
    c.ellipse(450, 160, 68, 46, hair)
    c.poly([(350, 345), (550, 345), (522, 600), (538, 690), (362, 690), (378, 600)], skin)
    c.mirrored(c.limb, ARM, 44, skin)
    c.mirrored(c.limb, LEG, 66, skin)


def shoes(c, color):
    c.mirrored(c.poly, [(368, 1068), (432, 1068), (436, 1118), (346, 1118), (350, 1098)], color)
    c.mirrored(c.poly, [(346, 1112), (436, 1112), (436, 1124), (346, 1124)], "#f4f1ec")


def garment(c, kind, color):
    dark = shade(color, 0.84)
    if kind == "pants":
        c.mirrored(c.poly, [(360, 640), (452, 640), (452, 730), (436, 1062), (366, 1062)], color)
        c.poly([(360, 628), (540, 628), (541, 654), (359, 654)], dark)
        c.poly([(448, 654), (452, 654), (452, 760), (448, 760)], dark)
    elif kind == "shorts":
        c.mirrored(c.poly, [(360, 640), (452, 640), (452, 730), (446, 850), (352, 850)], color)
        c.poly([(360, 628), (540, 628), (541, 654), (359, 654)], dark)
    elif kind == "skirt":
        c.poly([(366, 630), (534, 630), (598, 900), (302, 900)], color)
        for x, end in ((410, 376), (450, 450), (490, 524)):
            c.limb([(x, 662), (end, 896)], 4, dark)
        c.poly([(366, 622), (534, 622), (540, 650), (360, 650)], dark)
    elif kind == "dress":
        c.poly([(368, 340), (418, 340), (450, 392), (482, 340), (532, 340), (546, 420), (522, 600), (612, 930), (288, 930), (378, 600), (354, 420)], color)
        c.poly([(377, 588), (523, 588), (526, 616), (374, 616)], dark)
    elif kind == "T-shirt":
        c.mirrored(c.poly, [(372, 340), (330, 356), (292, 478), (346, 500), (380, 420)], dark)
        c.poly([(366, 338), (416, 338), (450, 366), (484, 338), (534, 338), (546, 420), (536, 662), (364, 662), (354, 420)], color)
    elif kind == "shirt":
        c.mirrored(c.limb, [(350, 376), (318, 520), (329, 640)], 62, dark)
        c.poly([(366, 336), (534, 336), (550, 420), (538, 682), (362, 682), (350, 420)], color)
        c.poly([(448, 370), (452, 370), (452, 682), (448, 682)], dark)
        c.mirrored(c.poly, [(408, 324), (450, 376), (416, 402), (392, 338)], shade(color, 1.08))
        for y in range(420, 680, 52):
            c.ellipse(462, y, 4, 4, dark)
    elif kind == "jacket":
        c.mirrored(c.limb, [(344, 380), (310, 520), (324, 642)], 76, dark)
        c.mirrored(c.poly, [(372, 330), (414, 330), (428, 520), (424, 716), (340, 716), (346, 600), (332, 420)], color)
        c.mirrored(c.poly, [(394, 322), (420, 330), (432, 500), (396, 420)], shade(color, 0.72))
        c.mirrored(c.poly, [(356, 598), (408, 598), (408, 610), (356, 610)], dark)


def to_jpeg(image):
    buffer = BytesIO()
    image.convert("RGB").save(buffer, "JPEG", quality=90)
    return buffer.getvalue()


def outfit_picture(background, person, clothes):
    """clothes: (kind, colour) pairs, drawn in order from the inside out."""
    c = Canvas(background)
    c.ellipse(450, 560, 385, 385, shade(background, 1.06))
    c.poly([(0, 1090), (900, 1090), (900, 1200), (0, 1200)], shade(background, 0.9))
    body(c, person["skin"], person["hair"], person["long_hair"])
    shoes(c, person["shoes"])
    for kind, color in clothes:
        garment(c, kind, color)
    return to_jpeg(c.image.resize((WIDTH, HEIGHT), Image.LANCZOS))


def portrait_picture(background, person, clothes):
    full = Image.open(BytesIO(outfit_picture(background, person, clothes)))
    return to_jpeg(full.crop((240, 80, 660, 640)).resize((WIDTH, HEIGHT), Image.LANCZOS))


def product_picture(background, kind, color):
    c = Canvas()
    garment(c, kind, color)
    cutout = c.image.crop(c.image.getbbox())
    width, height = 1200, 675
    cutout.thumbnail((width * 0.8, height * 0.84), Image.LANCZOS)
    picture = Image.new("RGBA", (width, height), background)
    picture.alpha_composite(cutout, ((width - cutout.width) // 2, (height - cutout.height) // 2))
    return to_jpeg(picture)
