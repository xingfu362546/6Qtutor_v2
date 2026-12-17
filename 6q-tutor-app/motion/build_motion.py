"""Build the two Lotties used by the first-visit prototype.

qzai-greet: the Sketch book Q仔, one quiet bob. Stars are secondary.
fog-lift: clouds leaving a chapter, played once when a chapter opens.
"""
import base64
import sys
from io import BytesIO
from pathlib import Path

from PIL import Image

SKILL = Path(r"C:\Users\Lenovo\.cursor\skills\lottie-animator\scripts")
sys.path.insert(0, str(SKILL))
from motion import comp, delay, dumps, ellipse, fill, group, layer, star, track  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
PICK = ROOT / "_sketch_pick"
OUT = ROOT / "assets" / "sketch"
MOTION = Path(__file__).resolve().parent

PAPER = {
    "bg": "#FBF6EE",
    "surface": "#F6E6D4",
    "ink": "#3C322C",
    "muted": "#8A7568",
    "accent": "#FAA26F",
    "on_accent": "#FBF6EE",
    "support": "#7CB87A",
}


def knock_out(src, dst, size):
    im = Image.open(src).convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            m = max(r, g, b)
            if m < 26:
                px[x, y] = (r, g, b, 0)
            elif m < 48:
                px[x, y] = (r, g, b, int(a * (m - 26) / 22))
    box = im.getbbox()
    if box:
        im = im.crop(box)
    im.thumbnail((size, size), Image.Resampling.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(dst, optimize=True)
    return im


def image_layer(name, ref, w, h, p, s=(100, 100), o=100, r=0):
    item = layer(name, p=p, a=(w / 2, h / 2), s=s, o=o, r=r)
    item["ty"] = 2
    item["refId"] = ref
    item.pop("shapes", None)
    return item


def png_asset(image, asset_id):
    buf = BytesIO()
    image.save(buf, format="PNG", optimize=True)
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return {
        "id": asset_id,
        "w": image.width,
        "h": image.height,
        "u": "",
        "p": "data:image/png;base64," + encoded,
        "e": 1,
    }


def build_greet(image):
    c = PAPER
    w, h = image.width, image.height
    bob = track((0, [210, 248], "swing"), (90, [210, 236], "swing"), (180, [210, 248]))
    breathe = track((0, [100, 100], "swing"), (90, [97.5, 97.5], "swing"), (180, [100, 100]))
    qzai = image_layer("Qzai", "qzai", w, h, bob, breathe)
    twinkle = track((0, 28, "swing"), (40, 90, "swing"), (80, 28, "swing"), (180, 28))
    stars = [
        layer(
            "StarA",
            group("Star", star(5, 11, 4.5), fill(c["accent"])),
            p=track((0, [78, 92], "swing"), (90, [86, 78], "swing"), (180, [78, 92])),
            o=twinkle,
            r=track((0, -8, "linear"), (180, 10)),
        ),
        layer(
            "StarB",
            group("Star", star(5, 7, 3), fill(c["sand"] if False else "#FEE199")),
            p=track((0, [330, 120], "swing"), (90, [322, 108], "swing"), (180, [330, 120])),
            o=delay(twinkle, 18),
        ),
        layer(
            "StarC",
            group("Star", star(4, 6, 2.4), fill(c["support"])),
            p=track((0, [300, 300], "swing"), (90, [312, 286], "swing"), (180, [300, 300])),
            o=delay(twinkle, 36),
        ),
    ]
    # Stars sit behind Q仔: first layer paints on top.
    doc = comp("Qzai greet", 420, 420, [qzai, *stars], op=180, bg=c["bg"],
               about="Sketch Q仔, one quiet bob. Stars stay small.")
    doc["assets"] = [png_asset(image, "qzai")]
    return doc


def build_fog():
    clouds = [
        (0, (56, 22), (100, 48), (72, 40)),
        (1, (64, 24), (210, 46), (246, 40)),
        (2, (52, 20), (118, 108), (78, 124)),
        (3, (58, 22), (214, 112), (250, 124)),
    ]
    layers = []
    for index, size, start, end in clouds:
        layers.append(layer(
            "Cloud%d" % (index + 1),
            group("Puff", ellipse(size), fill("#FFFFFF")),
            p=track((0, list(start), "out"), (72, list(end))),
            o=track((0, 80, "in"), (72, 0)),
            s=track((0, [96, 96], "out"), (72, [108, 104])),
        ))
    return comp("Fog lift", 320, 180, layers, op=72, bg="#FBF6EE",
                about="Clouds leave once when a chapter opens.")


def main():
    book = knock_out(PICK / "c7e23b328d9a927a721cd312c8f4171fe76ef718.png", OUT / "qzai-book.png", 360)
    knock_out(PICK / "8176d6801a188ac219817c97f33d3a76b3af0e03.png", OUT / "qzai-steps.png", 420)
    knock_out(PICK / "a83580860d762554810a3c00e6aaed42b4e8cf8f.png", OUT / "qzai-jar.png", 360)
    greet = build_greet(book)
    fog = build_fog()
    (MOTION / "qzai-greet.json").write_text(dumps(greet) + "\n", encoding="utf-8")
    (MOTION / "fog-lift.json").write_text(dumps(fog) + "\n", encoding="utf-8")
    print("book", book.size, (MOTION / "qzai-greet.json").stat().st_size)
    print("fog", (MOTION / "fog-lift.json").stat().st_size)


if __name__ == "__main__":
    main()
