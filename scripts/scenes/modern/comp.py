"""Puts a hero layer over the hangar with the same lights. python comp.py <hangar> <hero> [night|day|flash]"""
import sys, os
import numpy as np
from PIL import Image
from grade import load, srgb, tone, mix, LOOKS, HERE
bg, hero = load(sys.argv[1]), load(sys.argv[2])
which = sys.argv[3] if len(sys.argv) > 3 else "night"
out = []
for look_name in which.split(","):
    look = dict(LOOKS["night" if look_name == "flash" else look_name])
    if look_name == "flash":
        look["flash"] = ((1.0, 0.8, 0.5), 1.0)
    a = mix(bg, look)
    hl = dict(look)
    extra = "heat" if "heat" in hero else "eye"
    hl[extra] = ((1.0, 0.5, 0.2), 1.0 if look_name == "flash" or extra == "eye" else 0.25)
    b = mix(hero, hl)
    al = hero["Alpha"][..., None]
    if "paintA" in hero:
        b = b * (1 - hero["paintA"][..., None] * (1 - np.array([0.3, 1.0, 0.8], np.float32) * 1.4))
    if b.shape != a.shape:
        out.append(srgb(tone(b)) * al + 0.2 * (1 - al))
    else:
        out.append(srgb(tone(a * (1 - al) + b)))
img = np.concatenate(out, axis=1)
Image.fromarray((img * 255).astype(np.uint8)).save(os.path.join(HERE, "out", "comp.png"))
print(img.shape)
