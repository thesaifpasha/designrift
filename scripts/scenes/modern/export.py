"""Turns the renders into the gray plates of the game. python export.py [quality]"""
import sys, os, json, glob
import numpy as np
from PIL import Image, ImageFilter
from grade import load, HERE

OUT = os.path.join(HERE, "../../../components/graphics/scenes/hangar")
Q = int(sys.argv[1]) if len(sys.argv) > 1 else 66
rng = np.random.default_rng(3)
info = {}


def enc(v, scale):
    """Square root, so the dark end keeps its steps, and a little dither against bands."""
    t = np.sqrt(np.clip(v / scale, 0, 1))
    t = t * 255 + rng.triangular(-0.6, 0, 0.6, t.shape)
    return np.clip(np.round(t), 0, 255).astype(np.uint8)


def save(name, arr, q=Q):
    path = os.path.join(OUT, name + ".avif")
    Image.fromarray(arr, "L").save(path, quality=q, subsampling="4:0:0", speed=1)
    kb = os.path.getsize(path) / 1024
    print(f"{name:10s} {arr.shape[1]}x{arr.shape[0]} {kb:6.1f} KB")
    return kb


def half(v):
    h, w = v.shape
    return v.reshape(h // 2, 2, w // 2, 2).mean(axis=(1, 3))


def blur(v, sigma):
    r = int(sigma * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    v = np.apply_along_axis(lambda m: np.convolve(np.pad(m, r), k, mode="valid"), 0, v)
    return np.apply_along_axis(lambda m: np.convolve(np.pad(m, r), k, mode="valid"), 1, v)


def scale_of(v, pct=99.7, cap=None):
    s = float(np.percentile(v, pct))
    return min(s, cap) if cap else s


total = 0
L = load("final")
N = load("final-noair")
# Dust would blur the distances, so they come from the render without it.
z = N["Mist"] * 5000.0
sky = (N["Mist"] > 0.98).astype(np.float32)
outside = z > 49.2
H, W = z.shape

# The dust in the hall lays a veil over the view through the gate. Outside there is no air,
# so the veil comes off again there: it is what the sky shows, column by column.
for g in ("sun", "sky", "strips", "warn", "relay", "signs"):
    v = L[g]
    cols = np.where(sky.sum(axis=0) > 6)[0]
    veil = np.zeros(W, np.float32)
    for x in cols:
        veil[x] = np.median(v[:, x][sky[:, x] > 0.5])
    if len(cols):
        veil = np.interp(np.arange(W), cols, veil[cols])
        k = 31
        veil = np.convolve(np.pad(veil, k // 2, mode="edge"), np.ones(k) / k, mode="valid")
        L[g] = np.where(outside, np.maximum(v - veil[None, :] * 0.96, 0), v)

L["flash"] = N["flash"]
caps = {"sun": 6.0, "sky": 2.2, "strips": 2.4, "warn": 1.2, "relay": 3.0, "signs": 0.5, "flash": 3.0}
scales = {}
for g in ("sun", "sky", "strips"):
    scales[g] = scale_of(L[g], 99.8, caps[g])
    total += save(g, enc(L[g], scales[g]))
tiles = []
for g in ("warn", "relay", "signs", "flash"):
    v = half(L[g])
    scales[g] = scale_of(v, 99.8, caps[g])
    tiles.append(enc(v, scales[g]))
total += save("lights", np.block([[tiles[0], tiles[1]], [tiles[2], tiles[3]]]))
depth = np.sqrt(2.0 / np.maximum(z, 2.0)) * (1 - sky)
D = load("final-door")
# What the closed gate hides: the sky counts fully, the ground outside half.
hidden = ((z - D["Mist"] * 5000.0) > 0.4).astype(np.float32)
beyond = np.maximum(sky, hidden * 0.5)
masks = [np.clip(np.round(half(m) * 255), 0, 255).astype(np.uint8) for m in (depth, beyond, np.clip(L["paintA"], 0, 1), np.clip(L["paintB"], 0, 1))]
total += save("masks", np.block([[masks[0], masks[1]], [masks[2], masks[3]]]), q=62)
info["scales"] = scales

# The closed gate: only where the opening is, lit by the strips.
ys, xs = np.where(hidden > 0)
x0, x1, y0, y1 = xs.min() & ~1, (xs.max() + 2) & ~1, ys.min() & ~1, (ys.max() + 2) & ~1
door = D["strips"] + 0.35 * D["relay"] + 0.5 * D["warn"]
door = door[y0:y1, x0:x1]
scales["door"] = scale_of(door, 99.0, 3.0)
total += save("door", enc(door, scales["door"]))
info["door"] = [x0 / W, y0 / H, (x1 - x0) / W, (y1 - y0) / H]

# The cannon: every light, its own glow, where it is, and where its paint is.
C = load("final-cannon")
a = C["Alpha"]
ys, xs = np.where(a > 0.004)
x0, y0 = (xs.min() - 4) & ~1, (ys.min() - 4) & ~1
cw, ch = (W - x0), (H - y0)
crop = lambda v: v[y0:, x0:]
ctiles = []
cs = {}
for g, cap in (("sun", 4.0), ("sky", 1.5), ("strips", 1.6), ("relay", 1.0), ("flash", 6.0), ("heat", 6.0)):
    v = crop(C[g])
    lit = v[(crop(a) > 0.5) & ((v > 0.02) | (g != "heat"))]
    cs[g] = scale_of(lit, 99.0, cap)
    ctiles.append(enc(v, cs[g]))
ctiles.append(np.clip(np.round(crop(a) * 255), 0, 255).astype(np.uint8))
ctiles.append(np.clip(np.round(crop(np.clip(C["paintA"], 0, 1)) * 255), 0, 255).astype(np.uint8))
total += save("cannon", np.block([[ctiles[0], ctiles[1]], [ctiles[2], ctiles[3]], [ctiles[4], ctiles[5]], [ctiles[6], ctiles[7]]]))
info["cannon"] = {"rect": [x0 / W, y0 / H, cw / W, ch / H], "scales": cs}

# The drones: three side by side, one row per plate. The eye gets a halo that reaches past the body.
rows = {k: [] for k in ("sun", "sky", "strips", "flash", "eye", "alpha", "paint")}
ds = {"sun": 0, "sky": 0, "strips": 0, "flash": 0, "eye": 0}
drones = [load("final-" + d) for d in ("stinger", "warden", "lancer")]
S = 320
for g in ds:
    ds[g] = max(scale_of(d[g][(d["Alpha"] > 0.5) & ((d[g] > 0.05) | (g != "eye"))], 99.4) for d in drones)
ds["eye"] = min(ds["eye"], 12.0)
for d in drones:
    def small(v):
        im = Image.fromarray(v.astype(np.float32), "F").resize((S, S), Image.LANCZOS)
        return np.asarray(im)
    eye = np.clip(d["eye"], 0, ds["eye"] * 1.5)
    glow = blur(eye, 9)
    glow2 = blur(eye, 26)
    d["eye"] = eye + glow * 0.9 + glow2 * 0.8
    for g in ("sun", "sky", "strips", "flash", "eye"):
        rows[g].append(enc(np.maximum(small(d[g]), 0), ds[g]))
    rows["alpha"].append(np.clip(np.round(small(d["Alpha"]) * 255), 0, 255).astype(np.uint8))
    rows["paint"].append(np.clip(np.round(small(np.clip(d["paintA"], 0, 1)) * 255), 0, 255).astype(np.uint8))
total += save("drones", np.block([[*rows[k]] for k in rows]), q=Q + 4)
info["drones"] = ds

json.dump(info, open(os.path.join(HERE, "out", "plates.json"), "w"), indent=1)
print(json.dumps(info))
print(f"total {total:.1f} KB")


# The Earth: a ball with NASA's map on it, lit from the upper left. Land with clouds and sea apart.
def earth(size=176):
    tex = np.asarray(Image.open(os.path.join(HERE, "tex", "earth.jpg")).convert("RGB").resize((2048, 1024), Image.LANCZOS), np.float32) / 255
    ss = 3
    n = size * ss
    yy, xx = np.mgrid[0:n, 0:n]
    x = (xx + 0.5) / n * 2 - 1
    y = 1 - (yy + 0.5) / n * 2
    r2 = x * x + y * y
    inside = r2 < 1
    zc = np.sqrt(np.clip(1 - r2, 0, 1))
    # Turn the globe: Africa and Europe towards us, tilted a little.
    lon0, lat0, tilt = np.radians(18), np.radians(12), np.radians(-18)
    ct, st = np.cos(tilt), np.sin(tilt)
    x1, y1 = x * ct - y * st, x * st + y * ct
    cl, sl = np.cos(lat0), np.sin(lat0)
    y2, z2 = y1 * cl + zc * sl, -y1 * sl + zc * cl
    lat = np.arcsin(np.clip(y2, -1, 1))
    lon = np.arctan2(x1, z2) + lon0
    u = ((lon / (2 * np.pi) + 0.5) % 1) * 2047
    v = (0.5 - lat / np.pi) * 1023
    c = tex[v.astype(int).clip(0, 1023), u.astype(int).clip(0, 2047)]
    water = ((c[..., 2] > c[..., 0] * 1.25) & (c[..., 2] > c[..., 1] * 0.95)).astype(np.float32)
    lum = c.mean(axis=2)
    # Clouds: bands of noise, pulled along the latitudes.
    def fbm(a, b, oct=5):
        tot = np.zeros_like(a)
        amp = 0.5
        for o in range(oct):
            f = 2 ** o
            g = rng.random((64, 64)).astype(np.float32)
            ia, ib = (a * f * 6) % 63, (b * f * 6) % 63
            a0, b0 = ia.astype(int), ib.astype(int)
            fa, fb = ia - a0, ib - b0
            fa, fb = fa * fa * (3 - 2 * fa), fb * fb * (3 - 2 * fb)
            tot += amp * ((g[b0, a0] * (1 - fa) + g[b0, a0 + 1] * fa) * (1 - fb) + (g[b0 + 1, a0] * (1 - fa) + g[b0 + 1, a0 + 1] * fa) * fb)
            amp *= 0.5
        return tot
    warp = fbm(lon * 0.5 + 3, lat * 1.2 + 1)
    cloud = fbm(lon * 0.9 + warp * 1.4, lat * 2.6 + warp * 0.8)
    cloud = np.clip((cloud - 0.5) * 4.2, 0, 1) * (0.55 + 0.45 * np.abs(np.sin(lat * 3.2 + 0.4)))
    sun = np.array([-0.62, 0.5, 0.6])
    sun /= np.linalg.norm(sun)
    lit = np.clip((x * sun[0] + y * sun[1] + zc * sun[2]) * 1.5 + 0.04, 0, 1) ** 0.85
    limb = 0.55 + 0.45 * zc
    ground = (lum * 1.5 * (1 - water) * (1 - cloud) + cloud * 1.0) * lit * limb * inside
    sea = water * (1 - cloud) * lit * (0.5 + 0.5 * limb) * inside
    small = lambda a: a.reshape(size, ss, size, ss).mean(axis=(1, 3))
    return np.concatenate([enc(small(ground), 1.0), enc(small(sea), 1.0)], axis=0)


total += save("earth", earth(), q=60)
print(f"total with earth {total:.1f} KB")


# The cannon in the studio, for the loadout: five plates below each other, to be used as CSS masks.
# What can be swapped is cut out of them and comes from its own file: one column for each part
# of a slot, one row for each plate.
TW, TH = 1280, 370
SLOT_RECTS = {"barrel": (720, 120, 528, 176), "cell": (384, 240, 296, 130), "optic": (456, 24, 176, 88)}
SLOT_PARTS = {"barrel": ("rail", "twin", "lance"), "cell": ("mk2", "deep", "quick"), "optic": ("frame", "prism", "range")}
STOCK = {"barrel": "rail", "cell": "mk2", "optic": "frame"}


def fit(v):
    v = v[int(v.shape[0] * 0.17):int(v.shape[0] * 0.78)]
    return np.clip(np.asarray(Image.fromarray(v.astype(np.float32), "F").resize((TW, TH), Image.LANCZOS)), 0, None)


def studio(name, keep):
    """The five plates of one render. `keep` is 1 where its glow may come from."""
    S = load("st-" + name)
    heat = fit(np.clip(S["heat"], 0, 6)) * keep
    # The halo ends softly before the cut, so no edge of it shows.
    soft = np.clip(blur(keep, 9) * 2 - 1, 0, 1)
    heat = heat + (blur(heat, 5) * 0.8 + blur(heat, 18) * 0.6) * soft
    paint = fit(np.clip(S["paintA"], 0, 1) * np.clip((S["key"] + S["rim"]) * 1.6, 0.25, 1))
    return [np.clip(np.round(fit(S["Alpha"]) * 255), 0, 255).astype(np.uint8), enc(fit(S["key"]), 1.1), enc(fit(S["rim"]), 0.9), enc(heat, 5.0), enc(paint, 1.0)]


body = np.ones((TH, TW), np.float32)
for x, y, w, h in SLOT_RECTS.values():
    body[y:y + h, x:x + w] = 0
base = [np.where(body > 0, plate, 0).astype(np.uint8) for plate in studio("rail-mk2-frame", body)]
total += save("loadout", np.concatenate(base, axis=0), q=Q)
for slot, (x, y, w, h) in SLOT_RECTS.items():
    only = np.zeros((TH, TW), np.float32)
    only[y:y + h, x:x + w] = 1
    columns = []
    for part in SLOT_PARTS[slot]:
        mounted = {**STOCK, slot: part}
        plates = studio("-".join(mounted[key] for key in ("barrel", "cell", "optic")), only)
        columns.append(np.concatenate([plate[y:y + h, x:x + w] for plate in plates], axis=0))
    total += save("loadout-" + slot, np.concatenate(columns, axis=1), q=Q)
print({slot: [x / TW, y / TH, w / TW, h / TH] for slot, (x, y, w, h) in SLOT_RECTS.items()})
print(f"total with loadout {total:.1f} KB")
