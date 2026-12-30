"""Turns the renders into gray AVIF atlases next to the scene, and tells their gains."""
import OpenEXR, numpy as np, sys, json, os
from PIL import Image
D = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../components/graphics/scenes/pass/")
Q = {"a": int(sys.argv[2]) if len(sys.argv) > 2 else 60, "b": int(sys.argv[3]) if len(sys.argv) > 3 else 60, "c": int(sys.argv[4]) if len(sys.argv) > 4 else 62, "d": int(sys.argv[5]) if len(sys.argv) > 5 else 62}
GROUPS = ["moon", "sky", "core", "fire", "spell"]
NEAR = 4.0

def load(name):
    f = OpenEXR.File(f"{D}/{name}0001.exr")
    res = {}
    for part in f.parts:
        for k, ch in part.channels.items():
            v = ch.pixels
            res[k.split(".")[0]] = v[..., :3].mean(-1) if v.ndim == 3 else v
    return res

bg, sp, bgm, spm, ms = load("bg"), load("sp"), load("bgm"), load("spm"), load("mist")
half = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2).mean((1, 3))
cover = np.clip(half(bgm["alpha"]), 0, 1)
depth = np.clip(half(NEAR / np.maximum(bgm["depth"], NEAR)), 0, 1)
alpha = np.clip(spm["alpha"], 0, 1)
ratio = np.clip(alpha / np.maximum(sp["alpha"], 1e-4), 0, 1)
H, W = cover.shape

# The box of the beast, with room to move.
spots = json.load(open(f"{D}/spots.json"))
ys, xs = np.where(alpha > 0.004)
pad = 12
x0, x1, y0, y1 = max(xs.min() - pad, 0), min(xs.max() + pad, W), max(ys.min() - pad, 0), min(ys.max() + pad, H)
x1 += (x1 - x0) % 2; y1 += (y1 - y0) % 2
box = [x0 / W, y0 / H, (x1 - x0) / W, (y1 - y0) / H]

gains = {}
FIXED = json.load(open("gains.json")) if os.path.exists("gains.json") else {}
def curve(v, gain):
    return np.sqrt(np.clip(v / gain, 0, 1))
plates = {}
for g in GROUPS:
    b = np.maximum(bg[g], 0); s = np.maximum(sp[g], 0) * ratio
    far = FIXED.get(g, float(np.percentile(b, 99.5) * 1.4))
    own = FIXED.get("s_" + g, float(np.percentile(s[alpha > 0.5], 99.7) * 1.3))
    gains[g] = far; gains["s_" + g] = own
    plates[g] = curve(b, far); plates["s_" + g] = curve(s, own)[y0:y1, x0:x1]
mist = np.maximum(ms["mist"], 0); mg = float(np.percentile(mist, 99.8))
plates["mist"] = curve(mist, mg)
plates["cover"] = cover; plates["depth"] = depth; plates["s_alpha"] = alpha[y0:y1, x0:x1]

rng = np.random.default_rng(3)
def atlas(names, cols, name, quality):
    tiles = [plates[n] for n in names]
    h, w = tiles[0].shape
    rows = (len(tiles) + cols - 1) // cols
    sheet = np.zeros((h * rows, w * cols), np.float32)
    for i, t in enumerate(tiles): sheet[(i // cols) * h:(i // cols + 1) * h, (i % cols) * w:(i % cols + 1) * w] = t
    # A little noise before rounding, so slow gradients don't turn into steps.
    q = np.clip(sheet * 255 + rng.uniform(-0.5, 0.5, sheet.shape), 0, 255).astype(np.uint8)
    path = OUT + name + ".avif"
    Image.fromarray(q, "L").save(path, quality=quality, subsampling="4:0:0", speed=2)
    return os.path.getsize(path)

sizes = {
    "far": atlas(["moon", "sky", "core", "fire"], 2, "far", Q["a"]),
    "near": atlas(["spell", "cover", "depth", "mist"], 2, "near", Q["b"]),
    "bones": atlas(["s_moon", "s_sky", "s_core"], 3, "bones", Q["c"]),
    "glow": atlas(["s_fire", "s_spell", "s_alpha"], 3, "glow", Q["d"]),
}
gains["ratio"] = [round(gains["s_" + g] / gains[g], 4) for g in GROUPS]
info = {"sizes": sizes, "total": sum(sizes.values()), "gains": gains, "box": box, "tile": [int(x1 - x0), int(y1 - y0)], "spots": spots}
json.dump(info, open(f"{D}/plates.json", "w"), indent=1)
print(json.dumps(info))
r = lambda v: [round(float(x), 4) for x in v]
sp_ = spots
open(OUT + "render.ts", "w", newline="\n").write(f"""/**
 * Measured in the Blender scene and written by the script that renders it. All
 * places count from the top left of the render, from 0 to 1.
 */

/** Width to height of the render. */
export const ASPECT = 1.6

/** Where the skeleton lies: left, top, width and height. */
export const BOX = {r(box)}

/** How much brighter the plates of the skeleton were stored than those of the place. */
export const RATIO = {gains["ratio"]}

export const AT = {{
  moon: {r(sp_["moon"][:2])},
  core: {r(sp_["core"][:2])},
  skull: {r(sp_["skull"][:2])},
  /** Both eyes and the hollow of the nose. */
  eyes: {r(sp_["eyeL"][:2] + sp_["eyeR"][:2] + sp_["nose"][:2])},
  /** The left and the right brazier. */
  flames: {r(sp_["flameL"][:2] + sp_["flameR"][:2])},
  /** Where the star mage stands, just below the picture. */
  hero: [0.6, 1.04],
}}

/** How near things are: 4 metres from the camera count as 1, the sky as 0. */
export const NEARNESS = {{
  skeleton: {round(NEAR / ((sp_["skull"][2] + sp_["core"][2]) / 2), 3)},
  flames: {r([NEAR / sp_["flameL"][2], NEAR / sp_["flameR"][2]])},
}}
""")
