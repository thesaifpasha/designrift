"""Reads the light groups of a render and mixes them like the shader will. python grade.py <name> [sheet|day|night]"""
import sys, os, glob
import numpy as np
import OpenEXR
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
GROUPS = ["sun", "sky", "strips", "warn", "relay", "signs", "flash"]


def load(name):
    f = OpenEXR.File(os.path.join(HERE, "out", name + "0001.exr"))
    ch = f.channels()
    out = {}
    for key, c in ch.items():
        px = np.asarray(c.pixels, dtype=np.float32)
        base = key.split(".")[0]
        if px.ndim == 3:
            out[base] = px[..., :3].mean(axis=2) if px.shape[2] >= 3 else px[..., 0]
        else:
            out.setdefault(base, []).append(px) if isinstance(out.get(base, []), list) else None
    for k, v in list(out.items()):
        if isinstance(v, list):
            out[k] = np.mean(v, axis=0)
    return out


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x < 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def tone(x):
    # The curve of the shader: soft shoulder.
    return 1 - np.exp(-x)


def mix(layers, look):
    h, w = layers["sun"].shape
    img = np.zeros((h, w, 3), np.float32)
    for g, (color, k) in look.items():
        img += layers[g][..., None] * np.array(color, np.float32) * k
    return img


LOOKS = {
    "day": {"sun": ((1.0, 0.96, 0.9), 1.0), "sky": ((0.6, 0.75, 1.0), 0.5), "strips": ((0.8, 0.9, 1.0), 0.25),
            "warn": ((1.0, 0.45, 0.15), 0.5), "relay": ((0.3, 1.0, 0.8), 0.6), "signs": ((0.5, 0.8, 1.0), 0.6)},
    "night": {"sun": ((1.0, 0.9, 0.8), 0.0), "sky": ((0.35, 0.5, 1.0), 1.0), "strips": ((0.45, 0.65, 1.0), 0.8),
              "warn": ((1.0, 0.35, 0.1), 1.0), "relay": ((0.2, 1.0, 0.75), 1.2), "signs": ((0.9, 0.5, 1.0), 1.0)},
}

if __name__ == "__main__":
    name = sys.argv[1]
    what = sys.argv[2] if len(sys.argv) > 2 else "sheet"
    L = load(name)
    print({k: (v.shape, float(v.mean()), float(np.percentile(v, 99))) for k, v in L.items()})
    tiles = []
    for g in GROUPS:
        tiles.append(np.repeat(srgb(tone(L[g] * float(os.environ.get("EV_" + g, 1))))[..., None], 3, 2))
    night = srgb(tone(mix(L, LOOKS["night"])))
    day = srgb(tone(mix(L, LOOKS["day"])))
    flash = srgb(tone(mix(L, {**LOOKS["night"], "flash": ((1.0, 0.8, 0.5), 1.0)})))
    if what in ("day", "night", "flash"):
        Image.fromarray(({"day": day, "night": night, "flash": flash}[what] * 255).astype(np.uint8)).save(os.path.join(HERE, "out", f"{name}-{what}.png"))
    else:
        tiles += [day, night, flash]
        h, w = L["sun"].shape
        cols = 3
        rows = (len(tiles) + cols - 1) // cols
        sheet = np.zeros((rows * h, cols * w, 3), np.float32)
        for i, t in enumerate(tiles):
            sheet[(i // cols) * h:(i // cols + 1) * h, (i % cols) * w:(i % cols + 1) * w] = t
        im = Image.fromarray((sheet * 255).astype(np.uint8))
        im.save(os.path.join(HERE, "out", f"{name}-sheet.png"))
        print(im.size)
