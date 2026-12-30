"""
The mountain pass with Hollowtusk. Builds everything and renders gray light plates.

  blender -b -P build.py -- <out dir> <scale 0..1> <samples> [passes]

Needs mammoth-high.glb next to it: "woolly-mammoth-150k-4096-high.glb" from
https://3d.si.edu/object/3d/mammuthus-primigenius-blumbach:341c96cd-f967-4540-8ed1-d3fc56d31f12

Passes: bg (place with volume), bgm (coverage and depth), sp (skeleton), spm (its matte).
"""
import bpy, bmesh, math, random, sys, json, os
import numpy as np
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

args = sys.argv[sys.argv.index("--") + 1:]
OUT = args[0]
SCALE = float(args[1])
SAMPLES = int(args[2])
PASSES = args[3].split(",") if len(args) > 3 else ["bg", "bgm", "sp", "spm"]
os.makedirs(OUT, exist_ok=True)
random.seed(7)
rng = np.random.default_rng(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection
GROUPS = ["moon", "sky", "core", "fire", "spell"]

# ---------------------------------------------------------------- noise
def vnoise(x, y, seed=0):
    xi = np.floor(x).astype(np.int64); yi = np.floor(y).astype(np.int64)
    xf = x - xi; yf = y - yi
    def h(a, b):
        n = np.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453
        return n - np.floor(n)
    u = xf * xf * (3 - 2 * xf); v = yf * yf * (3 - 2 * yf)
    return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v

def fbm(x, y, octaves=5, seed=0, ridged=False):
    s = 0; a = 0.5; f = 1.0
    for o in range(octaves):
        n = vnoise(x * f + o * 17.1, y * f - o * 9.3, seed + o)
        if ridged: n = 1 - np.abs(n * 2 - 1)
        s += a * n; a *= 0.5; f *= 2.03
    return s

# ---------------------------------------------------------------- materials
def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    return m, nt, nt.nodes, nt.links

def snow_factor(N, L, sharp=(0.55, 0.8), noise_scale=1.5):
    """How much snow lies on a face: on what looks up, broken by noise."""
    geo = N.new("ShaderNodeNewGeometry")
    sep = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Normal"], sep.inputs[0])
    noise = N.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = noise_scale; noise.inputs["Detail"].default_value = 4
    add = N.new("ShaderNodeMath"); add.operation = "MULTIPLY_ADD"
    L.new(noise.outputs[0], add.inputs[0]); add.inputs[1].default_value = 0.5
    L.new(sep.outputs["Z"], add.inputs[2])
    ramp = N.new("ShaderNodeMapRange"); ramp.inputs["From Min"].default_value = sharp[0] + 0.25; ramp.inputs["From Max"].default_value = sharp[1] + 0.25
    L.new(add.outputs[0], ramp.inputs["Value"])
    return ramp.outputs[0]

def make_stone():
    m, nt, N, L = mat("stone")
    out = N.new("ShaderNodeOutputMaterial"); bsdf = N.new("ShaderNodeBsdfPrincipled")
    L.new(bsdf.outputs[0], out.inputs[0])
    tc = N.new("ShaderNodeTexCoord")
    n1 = N.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 2.2; n1.inputs["Detail"].default_value = 9; n1.inputs["Roughness"].default_value = 0.65
    L.new(tc.outputs["Object"], n1.inputs["Vector"])
    n2 = N.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 45; n2.inputs["Detail"].default_value = 6
    L.new(tc.outputs["Object"], n2.inputs["Vector"])
    vor = N.new("ShaderNodeTexVoronoi"); vor.feature = "DISTANCE_TO_EDGE"; vor.inputs["Scale"].default_value = 5.5
    L.new(tc.outputs["Object"], vor.inputs["Vector"])
    crack = N.new("ShaderNodeMapRange"); crack.inputs["From Min"].default_value = 0.0; crack.inputs["From Max"].default_value = 0.03
    L.new(vor.outputs["Distance"], crack.inputs["Value"])
    base = N.new("ShaderNodeMapRange"); base.inputs["To Min"].default_value = 0.16; base.inputs["To Max"].default_value = 0.42
    L.new(n1.outputs[0], base.inputs["Value"])
    dark = N.new("ShaderNodeMath"); dark.operation = "MULTIPLY"
    cr2 = N.new("ShaderNodeMapRange"); cr2.inputs["To Min"].default_value = 0.6; L.new(crack.outputs[0], cr2.inputs["Value"])
    L.new(base.outputs[0], dark.inputs[0]); L.new(cr2.outputs[0], dark.inputs[1])
    snow = snow_factor(N, L)
    mixc = N.new("ShaderNodeMix"); mixc.data_type = "FLOAT"
    L.new(snow, mixc.inputs[0]); L.new(dark.outputs[0], mixc.inputs[2]); mixc.inputs[3].default_value = 0.86
    rgb = N.new("ShaderNodeCombineColor")
    for i in range(3): L.new(mixc.outputs[0], rgb.inputs[i])
    L.new(rgb.outputs[0], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.82
    hsum = N.new("ShaderNodeMath"); hsum.operation = "ADD"
    h2 = N.new("ShaderNodeMath"); h2.operation = "MULTIPLY"; h2.inputs[1].default_value = 0.25
    L.new(n2.outputs[0], h2.inputs[0]); L.new(n1.outputs[0], hsum.inputs[0]); L.new(h2.outputs[0], hsum.inputs[1])
    h3 = N.new("ShaderNodeMath"); h3.operation = "MULTIPLY"; L.new(hsum.outputs[0], h3.inputs[0]); L.new(cr2.outputs[0], h3.inputs[1])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.55; bump.inputs["Distance"].default_value = 0.12
    L.new(h3.outputs[0], bump.inputs["Height"]); L.new(bump.outputs[0], bsdf.inputs["Normal"])
    return m

def make_snow():
    m, nt, N, L = mat("snow")
    out = N.new("ShaderNodeOutputMaterial"); bsdf = N.new("ShaderNodeBsdfPrincipled")
    L.new(bsdf.outputs[0], out.inputs[0])
    bsdf.inputs["Base Color"].default_value = (0.86, 0.86, 0.86, 1)
    bsdf.inputs["Roughness"].default_value = 0.55
    bsdf.inputs["Subsurface Weight"].default_value = 0.35
    bsdf.inputs["Subsurface Radius"].default_value = (0.25, 0.25, 0.25)
    bsdf.inputs["Subsurface Scale"].default_value = 0.4
    tc = N.new("ShaderNodeTexCoord")
    n1 = N.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 3.0; n1.inputs["Detail"].default_value = 8; n1.inputs["Roughness"].default_value = 0.7
    L.new(tc.outputs["Object"], n1.inputs["Vector"])
    n2 = N.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 60; n2.inputs["Detail"].default_value = 3
    L.new(tc.outputs["Object"], n2.inputs["Vector"])
    h2 = N.new("ShaderNodeMath"); h2.operation = "MULTIPLY_ADD"; h2.inputs[1].default_value = 0.08
    L.new(n2.outputs[0], h2.inputs[0]); L.new(n1.outputs[0], h2.inputs[2])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.5; bump.inputs["Distance"].default_value = 0.1
    L.new(h2.outputs[0], bump.inputs["Height"]); L.new(bump.outputs[0], bsdf.inputs["Normal"])
    return m

def make_rock():
    """Mountains: dark rock where it is steep, snow where it is not."""
    m, nt, N, L = mat("rock")
    out = N.new("ShaderNodeOutputMaterial"); bsdf = N.new("ShaderNodeBsdfPrincipled")
    L.new(bsdf.outputs[0], out.inputs[0])
    snow = snow_factor(N, L, sharp=(0.5, 0.62), noise_scale=0.08)
    tc = N.new("ShaderNodeTexCoord")
    n1 = N.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 0.35; n1.inputs["Detail"].default_value = 10; n1.inputs["Roughness"].default_value = 0.7
    L.new(tc.outputs["Object"], n1.inputs["Vector"])
    base = N.new("ShaderNodeMapRange"); base.inputs["To Min"].default_value = 0.08; base.inputs["To Max"].default_value = 0.3
    L.new(n1.outputs[0], base.inputs["Value"])
    mixc = N.new("ShaderNodeMix"); mixc.data_type = "FLOAT"
    L.new(snow, mixc.inputs[0]); L.new(base.outputs[0], mixc.inputs[2]); mixc.inputs[3].default_value = 0.85
    rgb = N.new("ShaderNodeCombineColor")
    for i in range(3): L.new(mixc.outputs[0], rgb.inputs[i])
    L.new(rgb.outputs[0], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.8
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.8; bump.inputs["Distance"].default_value = 1.5
    L.new(n1.outputs[0], bump.inputs["Height"]); L.new(bump.outputs[0], bsdf.inputs["Normal"])
    return m

def make_ice():
    m, nt, N, L = mat("ice")
    out = N.new("ShaderNodeOutputMaterial"); bsdf = N.new("ShaderNodeBsdfPrincipled")
    L.new(bsdf.outputs[0], out.inputs[0])
    bsdf.inputs["Base Color"].default_value = (0.7, 0.7, 0.7, 1)
    bsdf.inputs["Roughness"].default_value = 0.16
    bsdf.inputs["IOR"].default_value = 1.31
    bsdf.inputs["Transmission Weight"].default_value = 0.45
    tc = N.new("ShaderNodeTexCoord")
    n1 = N.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 5; n1.inputs["Detail"].default_value = 6
    L.new(tc.outputs["Object"], n1.inputs["Vector"])
    snow = snow_factor(N, L, sharp=(0.75, 0.9), noise_scale=2.5)
    mr = N.new("ShaderNodeMix"); mr.data_type = "FLOAT"; L.new(snow, mr.inputs[0]); mr.inputs[2].default_value = 0.16; mr.inputs[3].default_value = 0.7
    L.new(mr.outputs[0], bsdf.inputs["Roughness"])
    mt = N.new("ShaderNodeMix"); mt.data_type = "FLOAT"; L.new(snow, mt.inputs[0]); mt.inputs[2].default_value = 0.45; mt.inputs[3].default_value = 0.0
    L.new(mt.outputs[0], bsdf.inputs["Transmission Weight"])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.25; bump.inputs["Distance"].default_value = 0.05
    L.new(n1.outputs[0], bump.inputs["Height"]); L.new(bump.outputs[0], bsdf.inputs["Normal"])
    return m

def make_iron():
    m, nt, N, L = mat("iron")
    out = N.new("ShaderNodeOutputMaterial"); bsdf = N.new("ShaderNodeBsdfPrincipled")
    L.new(bsdf.outputs[0], out.inputs[0])
    bsdf.inputs["Base Color"].default_value = (0.25, 0.25, 0.25, 1)
    bsdf.inputs["Metallic"].default_value = 1; bsdf.inputs["Roughness"].default_value = 0.42
    return m

def make_glow(name, strength):
    m, nt, N, L = mat(name)
    out = N.new("ShaderNodeOutputMaterial"); em = N.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = strength
    L.new(em.outputs[0], out.inputs[0])
    return m

STONE = make_stone(); SNOW = make_snow(); ROCK = make_rock(); ICE = make_ice(); IRON = make_iron()
def make_plain(name, value, rough):
    m, nt, N, L = mat(name)
    out = N.new("ShaderNodeOutputMaterial"); bsdf = N.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (value, value, value, 1); bsdf.inputs["Roughness"].default_value = rough
    L.new(bsdf.outputs[0], out.inputs[0])
    return m
CHAR = make_plain("char", 0.03, 0.9); WOOD = make_plain("wood", 0.12, 0.7); CLOTH = make_plain("cloth", 0.3, 0.85)

# ---------------------------------------------------------------- meshes
def add_mesh(name, verts, faces, material, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces); me.update()
    ob = bpy.data.objects.new(name, me); col.objects.link(ob)
    me.materials.append(material)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return ob

class Builder:
    """Collects many boxes and rings into one mesh."""
    def __init__(self): self.v = []; self.f = []
    def box(self, m, sx, sy, sz, bevel=0.03):
        """A block with a chamfer, `m` places it."""
        b = bevel
        pts = []
        for z, k in ((-sz, b), (-sz + b, 0), (sz - b, 0), (sz, b)):
            for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                pts.append(m @ Vector((x * (sx - k), y * (sy - k), z)))
        o = len(self.v); self.v += pts
        self.f.append((o + 3, o + 2, o + 1, o)); self.f.append((o + 12, o + 13, o + 14, o + 15))
        for r in range(3):
            for i in range(4):
                a = o + r * 4 + i; c = o + r * 4 + (i + 1) % 4
                self.f.append((a, c, c + 4, a + 4))
    def shard(self, m, size, thick):
        """A broken sheet of ice with an uneven outline."""
        n = random.randint(4, 6)
        ring = [(math.cos(k / n * math.tau + random.uniform(-0.3, 0.3)) * size * random.uniform(0.55, 1.15), math.sin(k / n * math.tau + random.uniform(-0.3, 0.3)) * size * random.uniform(0.55, 1.15)) for k in range(n)]
        o = len(self.v)
        for z, k in ((-thick, 0.96), (thick, 1.0)):
            for x, y in ring: self.v.append(m @ Vector((x * k, y * k, z)))
        self.f.append(tuple(o + k for k in reversed(range(n)))); self.f.append(tuple(o + n + k for k in range(n)))
        for k in range(n): self.f.append((o + k, o + (k + 1) % n, o + n + (k + 1) % n, o + n + k))
    def lathe(self, m, profile, segments=24, cap=True):
        """Turns a profile of (radius, height) around the z axis."""
        o = len(self.v)
        for r, z in profile:
            for s in range(segments):
                a = s / segments * math.tau
                self.v.append(m @ Vector((math.cos(a) * r, math.sin(a) * r, z)))
        for i in range(len(profile) - 1):
            for s in range(segments):
                a = o + i * segments + s; b = o + i * segments + (s + 1) % segments
                self.f.append((a, b, b + segments, a + segments))
        if cap:
            self.f.append(tuple(o + s for s in reversed(range(segments))))
            self.f.append(tuple(o + (len(profile) - 1) * segments + s for s in range(segments)))
    def build(self, name, material, smooth=False):
        return add_mesh(name, self.v, self.f, material, smooth)

def jitter(amount=0.012, angle=0.012):
    return Matrix.Translation(Vector((random.uniform(-amount, amount), random.uniform(-amount, amount), 0))) @ Euler((random.uniform(-angle, angle), random.uniform(-angle, angle), random.uniform(-angle, angle))).to_matrix().to_4x4()

def pier(B, R, x, y, height, capital=True, ragged=0.0, z0=0.0, wide=1.0):
    """A clustered gothic pier made of drums. `B` takes the blocks, `R` the round parts."""
    base = Matrix.Translation(Vector((x, y, z0))) @ Matrix.Diagonal(Vector((wide, wide, 1, 1)))
    # Plinth: two octagonal steps and a roll.
    R.lathe(base, [(1.45, -1.0), (1.45, 0.45), (1.38, 0.52), (1.22, 0.55), (1.22, 0.85), (1.14, 0.92), (1.05, 0.95)], segments=8)
    R.lathe(base, [(1.0, 0.95), (1.08, 1.0), (1.1, 1.06), (1.04, 1.13), (0.9, 1.16)], segments=32)
    z = 1.16; course = 0.44
    count = 0
    while z < height - 0.01:
        h = min(course, height - z)
        lost = ragged and z > height - 2.2
        m = base @ Matrix.Translation(Vector((0, 0, z))) @ jitter(0.008, 0.004)
        if not (lost and random.random() < 0.35):
            R.lathe(m, [(0.74, 0.008), (0.76, 0.03), (0.76, h - 0.03), (0.74, h - 0.008)], segments=28)
        for k in range(8):
            a = k / 8 * math.tau + math.pi / 8
            r = 0.2 if k % 2 == 0 else 0.13
            if lost and random.random() < 0.45 + 0.25 * (z - height + 2.2): continue
            sm = m @ Matrix.Translation(Vector((math.cos(a) * 0.8, math.sin(a) * 0.8, 0)))
            R.lathe(sm, [(r - 0.01, 0.006), (r, 0.02), (r, h - 0.02), (r - 0.01, h - 0.006)], segments=12)
        count += 1
        # A ring around all shafts every few courses.
        if count % 7 == 0 and z + h < height - 1 and not lost:
            R.lathe(base @ Matrix.Translation(Vector((0, 0, z + h))), [(0.98, -0.07), (1.08, -0.04), (1.1, 0), (1.08, 0.04), (0.98, 0.07)], segments=32, cap=False)
        z += h
    if capital:
        m = base @ Matrix.Translation(Vector((0, 0, height)))
        R.lathe(m, [(0.95, 0.0), (1.03, 0.04), (1.03, 0.1), (0.96, 0.14), (1.0, 0.3), (1.2, 0.62), (1.32, 0.7)], segments=32)
        R.lathe(m, [(1.42, 0.7), (1.46, 0.74), (1.46, 0.9), (1.4, 0.95)], segments=8)
        return z0 + height + 0.95
    return z0 + height

def arch(B, p0, p1, spring, depth=1.3, keep=(0.0, 1.0), ring=0.75, steps=11, sharp=1.0, orders=True, keep2=None):
    """
    A pointed arch of single stones from p0 to p1 (x, y on the ground), starting at
    the height `spring`. `keep` is the share of each half that still stands, from
    the foot up. Gives the outline of the opening back for a wall above.
    """
    a = Vector((p0[0], p0[1], spring)); b = Vector((p1[0], p1[1], spring))
    span = (b - a).length; along = (b - a).normalized(); up = Vector((0, 0, 1)); side = along.cross(up)
    radius = span * sharp
    top = math.acos((span / 2) / radius) if sharp > 0.5 else 0
    for half in (0, 1):
        foot = a if half == 0 else b
        way = along if half == 0 else -along
        center = foot + way * radius
        # From the foot (angle 0 at the foot side) up to the tip.
        total = math.pi - (math.pi - top) if False else top
        total = math.acos((radius - span / 2) / radius)
        for i in range(steps):
            t0 = i / steps; t1 = (i + 1) / steps
            k = keep if half == 0 or keep2 is None else keep2
            if not (k[0] <= t0 and t1 <= k[1] + 1e-6): continue
            mid = (t0 + t1) / 2 * total
            pos = center - way * math.cos(mid) * (radius + ring / 2) + up * math.sin(mid) * (radius + ring / 2)
            xaxis = (-way * -math.sin(mid) + up * math.cos(mid))
            tangent = (way * math.sin(mid) + up * math.cos(mid)).normalized()
            radial = (-way * math.cos(mid) + up * math.sin(mid)).normalized()
            m = Matrix((tangent, side, radial)).transposed().to_4x4()
            m.translation = pos
            length = (radius + ring / 2) * total / steps / 2 - 0.012
            # Three orders, each one set back and thinner.
            B.box(m @ jitter(0.006, 0.006), length, depth / 2, ring / 2, bevel=0.035)
            if not orders: continue
            m2 = m.copy(); m2.translation = pos - radial * (ring / 2 + 0.14)
            B.box(m2 @ jitter(0.006, 0.006), length - 0.01, depth / 2 - 0.2, 0.15, bevel=0.05)
            m3 = m.copy(); m3.translation = pos - radial * (ring / 2 + 0.38)
            B.box(m3 @ jitter(0.006, 0.006), length - 0.02, depth / 2 - 0.42, 0.12, bevel=0.06)
    def opening(u):
        """Height of the outside of the ring above `u` metres from p0."""
        d = min(u, span - u)
        if d < -ring: return 0
        r = radius + ring
        xx = radius - d
        return spring + math.sqrt(max(r * r - xx * xx, 0)) if xx < r else 0
    return opening, a, along, side, span

def wall(B, opening, a, along, side, span, top, skyline, depth=1.1, margin=1.6, seed=0):
    """Courses of ashlar around an arch, up to a broken skyline."""
    bh = 0.31; bw = 0.66
    rows = int((top - a.z + 2.0) / bh)
    for r in range(rows):
        z = a.z - 2.0 + r * bh
        shift = (r % 2) * bw / 2
        n = int((span + margin * 2) / bw) + 2
        for i in range(-1, n):
            u = -margin + i * bw + shift
            uc = u + bw / 2
            if uc < -margin or uc > span + margin: continue
            edge = skyline(uc) - (z + bh / 2)
            if edge < 0 or (edge < 0.9 and random.random() < 0.3): continue
            # Not inside the opening or the ring.
            if 0 < uc < span and z < max(opening(uc - bw / 2 * 0.9), opening(uc + bw / 2 * 0.9), opening(uc)) + 0.05: continue
            if (uc <= 0 or uc >= span) and z < a.z - 0.4 and abs(uc if uc <= 0 else uc - span) < 1.0: continue
            m = Matrix((along, side, Vector((0, 0, 1)))).transposed().to_4x4()
            m.translation = a + along * uc + Vector((0, 0, z - a.z + bh / 2))
            B.box(m @ (jitter(0.05, 0.05) if edge < 0.7 else jitter(0.01, 0.006)), bw / 2 - 0.012, depth / 2 + random.uniform(-0.02, 0.02), bh / 2 - 0.01, bevel=0.03)

# ---------------------------------------------------------------- the place
B = Builder(); R = Builder()
WALL_Y = 15.0
FLOOR = 1.19          # the gate stands on a platform, seven steps up
HALF = 8.6            # half the width of the great arch
PIER = 19.5

def pointed(u, half, spring, sharp, ring):
    """How high a pointed opening reaches, `u` metres from its middle, ring included."""
    radius = 2 * half * sharp
    xx = radius - (half - abs(u))
    return spring + math.sqrt((radius + ring) ** 2 - xx * xx) if xx < radius + ring else 0

TOPS = {}
def skyline(x):
    """Where the wall ends: beyond the picture on the left, torn down towards the right."""
    key = round(x, 2)
    if key not in TOPS:
        n = fbm(np.array([x * 0.22]), np.array([3.3]), 4, 5)[0]
        top = 43 + 3.5 * (n - 0.5) * 2 - 30 * max(0, (x + 2) / 16) ** 0.8
        top -= 6 * math.exp(-((x + 19) / 2.2) ** 2)
        TOPS[key] = max(top, 5 + 3 * n)
    return TOPS[key]

# The piers of the gate, and the great arch.
c1 = pier(B, R, -HALF - 0.5, WALL_Y, PIER, z0=FLOOR, wide=1.7); c2 = pier(B, R, HALF + 0.5, WALL_Y, PIER, z0=FLOOR, wide=1.7)
arch(B, (-HALF, WALL_Y), (HALF, WALL_Y), c1, depth=2.0, ring=1.15, steps=26, sharp=0.86, keep2=(0, 0.27))
OPENINGS = [(0.0, HALF, c1, 0.86, 1.15, FLOOR)]
for cx in (-15.6, 15.6):
    if skyline(cx) > 20: arch(B, (cx - 1.3, WALL_Y), (cx + 1.3, WALL_Y), 16.5, depth=1.5, ring=0.34, steps=7, sharp=1.0, orders=False)
    OPENINGS.append((cx, 1.3, 16.5, 1.0, 0.34, 7.5))

def facade():
    bh = 0.3; bw = 0.62
    for r in range(int(46 / bh)):
        z = FLOOR - 1.2 + r * bh
        for i in range(int(64 / bw) + 1):
            x = -32 + i * bw + (r % 2) * bw / 2
            edge = skyline(x) - (z + bh)
            if edge < 0 or (edge < 1.0 and random.random() < 0.3): continue
            gone = False
            for cx, half, spring, sharp, ring, sill in OPENINGS:
                u = x - cx
                if z + bh < sill: continue
                if z < spring:
                    if abs(u) < half + (1.9 if half > 3 else 0.0): gone = True
                elif z < pointed(u, half, spring, sharp, ring) - 0.02: gone = True
            if gone: continue
            m = Matrix.Translation(Vector((x, WALL_Y, z + bh / 2)))
            B.box(m @ (jitter(0.05, 0.05) if edge < 0.7 else jitter(0.008, 0.005)), bw / 2 - 0.01, 0.65 + random.uniform(-0.025, 0.025), bh / 2 - 0.008, bevel=0.022)
    # Bands that run along the wall.
    for z, out in ((5.4, 0.14), (11.6, 0.12), (21.9, 0.16), (30.5, 0.14)):
        x = -30
        while x < 30:
            ln = random.uniform(1.0, 1.7)
            clear = all(abs(x + ln / 2 - cx) > half + 2.2 for cx, half, *_ in OPENINGS)
            if clear and skyline(x + ln / 2) > z + 1:
                B.box(Matrix.Translation(Vector((x + ln / 2, WALL_Y - 0.65 - out / 2, z))) @ jitter(0.004, 0.003), ln / 2 - 0.008, out, 0.11, bevel=0.035)
            x += ln
    # Buttresses step back as they rise.
    for x in (-20.5, -11.6, 11.6, 20.5):
        z = FLOOR - 1.2
        while z < min(skyline(x) - 2.5, 33):
            out = 2.2 if z < 9 else 1.5 if z < 19 else 0.8
            h = 0.42
            B.box(Matrix.Translation(Vector((x, WALL_Y - 0.65 - out / 2, z + h / 2))) @ jitter(0.006, 0.004), 1.0 if z < 19 else 0.8, out / 2, h / 2 - 0.008, bevel=0.03)
            z += h
facade()

# Steps lead up to the gate. Small things tell how large the rest is.
for k in range(7):
    z = FLOOR - (k + 1) * 0.17
    y0 = WALL_Y - 2.6 - k * 0.38
    x = -11.5
    while x < 11.5:
        ln = random.uniform(1.1, 1.9)
        B.box(Matrix.Translation(Vector((x + ln / 2, y0 + 1.6, z + 0.085 - 0.6))) @ jitter(0.006, 0.002), ln / 2 - 0.008, 1.8, 0.6 + 0.085, bevel=0.02)
        x += ln
x = -12.2
while x < 12.2:
    ln = random.uniform(1.2, 2.2)
    B.box(Matrix.Translation(Vector((x + ln / 2, WALL_Y - 0.4, FLOOR - 0.6))) @ jitter(0.004, 0.002), ln / 2 - 0.008, 2.3, 0.6, bevel=0.02)
    x += ln
for side in (-1, 1):
    for k in range(5):
        B.box(Matrix.Translation(Vector((side * 12.0, WALL_Y - 2.4 - k * 0.62, FLOOR - 0.2 - k * 0.17))) @ jitter(0.01, 0.006), 0.45, 0.3, 0.75, bevel=0.03)

# What is left of the colonnade that led to the gate.
m1 = pier(B, R, -8.6, 4.5, 7.2)
arch(B, (-8.6, 4.9), (-8.6, 12.6), m1, depth=1.3, keep=(0, 0.42), keep2=(0, -1), steps=11, sharp=0.9)
pier(B, R, 8.9, 5.2, 4.3, capital=False, ragged=1)
pier(B, R, -8.9, -5.0, 4.6, capital=False, ragged=1)
pier(B, R, 9.4, -4.0, 2.5, capital=False, ragged=1)

# Blocks that fell down.
for i in range(60):
    side = random.choice((-1, 1))
    x = side * random.uniform(6.6, 12.5); y = random.uniform(-9, 13)
    s_ = random.uniform(0.16, 0.36)
    m = Matrix.Translation(Vector((x, y, random.uniform(-0.05, 0.2)))) @ Euler((random.uniform(-0.6, 0.6), random.uniform(-0.6, 0.6), random.uniform(0, 3))).to_matrix().to_4x4()
    B.box(m, s_ * random.uniform(1.2, 2.0), s_, s_ * random.uniform(0.6, 1.0), bevel=0.03)
for x, y, rz in ((7.4, -1.8, 0.5), (-7.8, 0.4, 2.1), (8.2, 8.5, 1.2)):
    m = Matrix.Translation(Vector((x, y, 0.5))) @ Euler((math.pi / 2 + 0.15, 0.1, rz)).to_matrix().to_4x4()
    R.lathe(m, [(0.74, -0.2), (0.76, -0.18), (0.76, 0.18), (0.74, 0.2)], segments=28)

blocks = B.build("blocks", STONE)
rounds = R.build("rounds", STONE, smooth=True)
bpy.context.view_layer.objects.active = rounds
mod = rounds.modifiers.new("edge", "EDGE_SPLIT"); mod.split_angle = math.radians(40)

# Ground: drifts, a rim of thrown-up snow where the beast broke out, wind ripples.
def ground():
    nx, ny = 520, 760
    xs = np.linspace(-34, 34, nx)
    # Finer near the camera.
    ys = -19 + 79 * np.linspace(0, 1, ny) ** 1.6
    X, Y = np.meshgrid(xs, ys)
    r = np.hypot(X * 0.95, (Y + 3.3) * 0.72)
    front = np.clip(0.5 - 0.5 * (Y + 3.3) / np.maximum(r, 0.1) * 0.72, 0, 1)
    Z = (fbm(X * 0.11, Y * 0.11, 5, 1) - 0.5) * 1.5
    Z += (fbm(X * 0.9, Y * 0.5, 4, 2) - 0.5) * 0.16
    # Wind ripples (sastrugi) across the pass.
    Z += 0.035 * np.sin((Y * 5.5 + X * 1.2) + 4 * fbm(X * 0.4, Y * 0.4, 3, 3)) * fbm(X * 0.2, Y * 0.2, 2, 4)
    # The crater: a low floor of ice inside, a ragged rim around.
    rim = np.exp(-((r - 5.8) / 1.4) ** 2) * (0.5 + 0.9 * fbm(X * 0.6, Y * 0.6, 3, 6)) * (1 - 0.8 * front ** 2)
    Z = Z * np.clip((r - 2.5) / 5, 0.25, 1) + rim - 0.35 * np.exp(-(r / 4.2) ** 2)
    # Cracks run out from where the ice broke.
    crack = np.full(X.shape, 99.0)
    for k in range(11):
        a = -math.pi / 2 + (k - 5) * 0.42 + random.uniform(-0.12, 0.12)
        px, py = math.cos(a) * 5.2 / 0.95, -3.3 + math.sin(a) * 5.2 / 0.72
        for step in range(14):
            a += random.uniform(-0.45, 0.45)
            ln = random.uniform(0.8, 1.6)
            qx, qy = px + math.cos(a) * ln, py + math.sin(a) * ln
            vx, vy = qx - px, qy - py
            t = np.clip(((X - px) * vx + (Y - py) * vy) / (vx * vx + vy * vy), 0, 1)
            dist = np.hypot(X - px - t * vx, Y - py - t * vy) / (1 - step / 16)
            crack = np.minimum(crack, dist)
            px, py = qx, qy
    Z -= 0.3 * np.exp(-(crack / 0.11) ** 2) - 0.07 * np.exp(-((crack - 0.3) / 0.22) ** 2)
    # Banks against the sides of the pass.
    Z += np.clip(np.abs(X) - 13.5, 0, None) ** 1.3 * 0.12
    # The ground rises to the platform of the gate, and snow lies on the steps.
    Z = np.where(Y > WALL_Y - 5.6, np.minimum(Z, 0.4) - (Y - WALL_Y + 5.6) * 0.5, Z)
    # Heaps around the feet of the piers.
    for px, py in ((-8.6, 4.5), (8.9, 5.2), (-8.9, -5.0), (9.4, -4.0)):
        Z += 0.5 * np.exp(-(((X - px) ** 2 + (Y - py) ** 2) / 5.5))
    verts = np.stack([X, Y, Z], -1).reshape(-1, 3)
    idx = np.arange(nx * ny).reshape(ny, nx)
    faces = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new("ground")
    me.vertices.add(len(verts)); me.vertices.foreach_set("co", verts.ravel())
    me.loops.add(faces.size); me.loops.foreach_set("vertex_index", faces.ravel())
    me.polygons.add(len(faces)); me.polygons.foreach_set("loop_start", np.arange(0, faces.size, 4)); me.polygons.foreach_set("loop_total", np.full(len(faces), 4))
    me.polygons.foreach_set("use_smooth", np.ones(len(faces), bool))
    me.update(); me.validate()
    ob = bpy.data.objects.new("ground", me); col.objects.link(ob); me.materials.append(SNOW)
    return ob, (xs, ys, Z)
GROUND, (GX, GY, GZ) = ground()

def height_at(x, y):
    i = np.clip(np.searchsorted(GX, x), 0, len(GX) - 1); j = np.clip(np.searchsorted(GY, y), 0, len(GY) - 1)
    return float(GZ[j, i])

def mountains():
    n = 640
    xs = np.linspace(-420, 420, n); ys = np.linspace(-40, 800, n)
    X, Y = np.meshgrid(xs, ys)
    away = np.clip((np.abs(X) - 22 - 0.25 * np.clip(Y + 20, 0, None)) / 60, 0, None)
    wx = X + 30 * (fbm(X * 0.01, Y * 0.01, 3, 20) - 0.5); wy = Y + 30 * (fbm(X * 0.01 + 9, Y * 0.01, 3, 21) - 0.5)
    walls = away ** 0.85 * 48 * (0.5 + 1.0 * fbm(wx * 0.007, wy * 0.007, 4, 11))
    ridge = fbm(wx * 0.022, wy * 0.022, 6, 12, ridged=True)
    Z = walls * (0.45 + ridge) + (ridge - 0.5) * 16 * np.clip(away * 3, 0, 1)
    # Far peaks close the view, with a notch where the pass goes on.
    far = np.clip((Y - 260) / 260, 0, 1)
    notch = np.clip(np.abs(X - 30) / 150, 0, 1) ** 1.3
    Z += far * (40 + 190 * fbm(X * 0.004 + 3, Y * 0.004, 5, 13, ridged=True) * (0.25 + notch))
    Z -= 1.5
    keep = (np.abs(X) > 21) | (Y > 56)
    verts = np.stack([X, Y, Z], -1).reshape(-1, 3)
    idx = np.arange(n * n).reshape(n, n)
    faces = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
    k = keep.reshape(-1)
    faces = faces[k[faces].any(1)]
    me = bpy.data.meshes.new("mountains")
    me.vertices.add(len(verts)); me.vertices.foreach_set("co", verts.ravel())
    me.loops.add(faces.size); me.loops.foreach_set("vertex_index", faces.ravel())
    me.polygons.add(len(faces)); me.polygons.foreach_set("loop_start", np.arange(0, faces.size, 4)); me.polygons.foreach_set("loop_total", np.full(len(faces), 4))
    me.polygons.foreach_set("use_smooth", np.ones(len(faces), bool))
    me.update(); me.validate()
    ob = bpy.data.objects.new("mountains", me); col.objects.link(ob); me.materials.append(ROCK)
    return ob
MOUNT = mountains()

# Slabs of ice, thrown up in a ring.
I = Builder()
for i in range(90):
    a = random.uniform(0, math.tau)
    d = random.uniform(4.6, 8.2)
    x = math.cos(a) * d / 0.95; y = -3.3 + math.sin(a) * d / 0.72
    toward = max(0, -math.sin(a))
    if random.random() < toward * 0.75: continue
    s = random.uniform(0.3, 0.95) * (1.2 if d < 6.5 else 0.8) * (1 - 0.45 * toward)
    lean = random.uniform(0.3, 1.2)
    m = Matrix.Translation(Vector((x, y, height_at(x, y) + s * 0.2))) @ Euler((0, 0, a)).to_matrix().to_4x4() @ Euler((random.uniform(-0.3, 0.3), -lean, random.uniform(-0.5, 0.5))).to_matrix().to_4x4()
    I.shard(m, s, random.uniform(0.05, 0.13))
# Icicles under the great arch.
for k in range(60):
    u = random.uniform(-HALF + 0.4, HALF - 0.4)
    if u > 1.5: continue
    top_z = pointed(u, HALF, c1, 0.86, 0.0) - 0.42
    ln = random.uniform(0.4, 2.4) * (0.5 + 0.7 * random.random())
    m = Matrix.Translation(Vector((u, WALL_Y + random.uniform(-0.6, 0.6), top_z)))
    I.lathe(m, [(0.04 + ln * 0.03, 0), (0.025 + ln * 0.018, -ln * 0.4), (0.004, -ln)], segments=7)
ICEOB = I.build("ice", ICE)

# Braziers on tripods.
def tube(T, p0, p1, r, segments=8):
    d = Vector(p1) - Vector(p0)
    m = Matrix.Translation(Vector(p0)) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()
    T.lathe(m, [(r, 0), (r, d.length)], segments=segments)

def brazier(x, y):
    """A cresset: a basket of iron bars on a stem with three feet."""
    z = height_at(x, y) - 0.05
    T = Builder()
    base = Matrix.Translation(Vector((x, y, z)))
    at = lambda px, py, pz: base @ Vector((px, py, pz))
    top = 1.45
    for k in range(3):
        a = k / 3 * math.tau + 0.4
        c, s_ = math.cos(a), math.sin(a)
        # Each foot swings out in a curve.
        pts = [(c * 0.07, s_ * 0.07, 0.62), (c * 0.2, s_ * 0.2, 0.42), (c * 0.42, s_ * 0.42, 0.2), (c * 0.56, s_ * 0.56, 0.0), (c * 0.64, s_ * 0.64, 0.06)]
        for p0, p1 in zip(pts, pts[1:]): tube(T, at(*p0), at(*p1), 0.03)
    T.lathe(base, [(0.05, 0.5), (0.05, 0.62), (0.085, 0.66), (0.05, 0.7), (0.045, 1.0), (0.08, 1.04), (0.045, 1.08), (0.05, top - 0.06), (0.2, top), (0.22, top + 0.03), (0.05, top + 0.04)], segments=12)
    bars = 12
    shape = [(0.2, 0.0), (0.3, 0.14), (0.38, 0.32), (0.42, 0.52), (0.44, 0.66), (0.5, 0.74)]
    for k in range(bars):
        a = k / bars * math.tau
        c, s_ = math.cos(a), math.sin(a)
        for (r0, h0), (r1, h1) in zip(shape, shape[1:]): tube(T, at(c * r0, s_ * r0, top + h0), at(c * r1, s_ * r1, top + h1), 0.016, 6)
    for r, h, w in ((0.305, 0.15, 0.022), (0.425, 0.56, 0.026), (0.5, 0.74, 0.02)):
        T.lathe(base @ Matrix.Translation(Vector((0, 0, top + h))), [(r - w, -w), (r + w, -w), (r + w, w), (r - w, w), (r - w, -w)], segments=24, cap=False)
    ob = T.build("brazier", IRON, smooth=True)
    ob.modifiers.new("e", "EDGE_SPLIT").split_angle = math.radians(50)
    # Glowing coals, and the light of the flame above them.
    G = Builder(); D = Builder()
    for k in range(70):
        a = random.uniform(0, math.tau); h = random.uniform(0.04, 0.46)
        d = random.uniform(0, 0.15 + h * 0.4)
        m = base @ Matrix.Translation(Vector((math.cos(a) * d, math.sin(a) * d, top + h))) @ Euler((random.random() * 3, random.random() * 3, 0)).to_matrix().to_4x4()
        (G if k % 4 == 0 else D).box(m, 0.06, 0.05, 0.04, bevel=0.015)
    coals = G.build("coals", make_glow("coal", 2.2))
    coals.lightgroup = "fire"
    D.build("brazier_char", CHAR)
    lamp = bpy.data.objects.new("flame", bpy.data.lights.new("flame", "POINT")); col.objects.link(lamp)
    lamp.location = (x, y, z + top + 0.62); lamp.data.energy = 5200; lamp.data.shadow_soft_size = 0.2
    lamp.lightgroup = "fire"
    return Vector((x, y, z + top + 0.75))
FLAMES = [brazier(-3.3, -9.9), brazier(5.6, -6.6)]

# What an army left behind. Lances, shields and helmets are as large as people make them.
P = Builder(); W = Builder(); C = Builder()
def lance(x, y, lean, turn, length, pennon=False):
    z = height_at(x, y) - 0.25
    way = Euler((0, lean, turn)).to_matrix() @ Vector((0, 0, 1))
    foot = Vector((x, y, z)); head = foot + way * length
    tube(W, foot, head, 0.022, 7)
    tube(P, head, head + way * 0.34, 0.03, 6)
    P.lathe(Matrix.Translation(head + way * 0.34) @ way.to_track_quat("Z", "Y").to_matrix().to_4x4(), [(0.03, 0), (0.045, 0.06), (0.004, 0.36)], segments=6)
    if pennon:
        # A torn pennon hangs from below the point.
        side = way.cross(Vector((0.3, 1, 0))).normalized()
        n = 7; o = len(C.v)
        for i in range(n + 1):
            t = i / n
            drop = Vector((0, 0, -0.5 * t * t - 0.08 * math.sin(t * 9)))
            for v in (0, 1):
                C.v.append(head - way * (0.05 + v * 0.34 * (1 - t * 0.75)) + side * (t * 0.75) + drop + Vector((0.05 * math.sin(t * 7 + v), 0, 0)))
        for i in range(n): C.f.append((o + i * 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2 + 2))
def shield(x, y, tilt, turn):
    m = Matrix.Translation(Vector((x, y, height_at(x, y) + 0.12))) @ Euler((tilt, 0, turn)).to_matrix().to_4x4()
    W.lathe(m, [(0.02, 0.03), (0.2, 0.05), (0.38, 0.02), (0.4, 0.0), (0.38, -0.02), (0.02, -0.02)], segments=24)
    P.lathe(m, [(0.02, 0.09), (0.07, 0.07), (0.1, 0.04), (0.02, 0.04)], segments=14)
    P.lathe(m, [(0.375, 0.022), (0.405, 0.02), (0.405, -0.02), (0.375, -0.022), (0.375, 0.022)], segments=24, cap=False)
def helmet(x, y, tilt, turn):
    m = Matrix.Translation(Vector((x, y, height_at(x, y) + 0.06))) @ Euler((tilt, 0.2, turn)).to_matrix().to_4x4()
    P.lathe(m, [(0.125, 0.0)] + [(0.12 * math.cos(t), 0.15 * math.sin(t)) for t in np.linspace(0.1, 1.5, 7)] + [(0.004, 0.175)], segments=16)
    P.lathe(m, [(0.12, 0.0), (0.16, -0.015), (0.16, -0.03), (0.12, -0.02)], segments=16)
    P.box(m @ Matrix.Translation(Vector((0.125, 0, -0.06))), 0.008, 0.016, 0.07, bevel=0.004)
def sword(x, y, lean, turn):
    m = Matrix.Translation(Vector((x, y, height_at(x, y) - 0.3))) @ Euler((lean, 0, turn)).to_matrix().to_4x4()
    P.box(m @ Matrix.Translation(Vector((0, 0, 0.5))), 0.028, 0.004, 0.5, bevel=0.003)
    P.box(m @ Matrix.Translation(Vector((0, 0, 1.01))), 0.1, 0.012, 0.014, bevel=0.004)
    tube(W, m @ Vector((0, 0, 1.02)), m @ Vector((0, 0, 1.17)), 0.014, 6)
    P.lathe(m @ Matrix.Translation(Vector((0, 0, 1.17))), [(0.004, 0), (0.024, 0.02), (0.004, 0.045)], segments=8)
random.seed(21)
for i in range(22):
    side = random.choice((-1, 1))
    x = side * random.uniform(2.6, 8.5); y = random.uniform(-10.8, 2.5)
    fallen = random.random() < 0.3
    lance(x, y, random.uniform(1.35, 1.5) if fallen else random.uniform(0.05, 0.5), random.uniform(0, 6.3), random.uniform(1.2, 2.7), pennon=not fallen and i % 4 == 0)
for x, y in ((-2.6, -10.4), (3.3, -10.1), (-4.9, -8.3), (4.3, -7.4), (1.6, -9.3), (-6.2, -5.6), (6.9, -8.2)):
    shield(x, y, random.uniform(0.2, 1.3), random.uniform(0, 6.3))
for x, y in ((-1.4, -10.9), (2.1, -10.7), (3.9, -9.4), (-3.4, -9.8), (0.5, -9.6), (-5.6, -6.4), (5.4, -8.6)):
    helmet(x, y, random.uniform(-1.4, 1.4), random.uniform(0, 6.3))
for x, y in ((-3.0, -10.6), (2.8, -10.3), (4.9, -9.9), (-4.3, -9.0), (3.2, -8.3), (-2.6, -7.9)):
    sword(x, y, random.uniform(-0.45, 0.45), random.uniform(0, 6.3))
ARMS = [P.build("arms", IRON, smooth=True), W.build("shafts", WOOD, smooth=True), C.build("pennons", CLOTH, smooth=True)]
for o in ARMS[:2]: o.modifiers.new("e", "EDGE_SPLIT").split_angle = math.radians(40)

# ---------------------------------------------------------------- the beast
from mathutils.bvhtree import BVHTree
bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), "mammoth-high.glb"))
BEAST = [o for o in bpy.data.objects if o.name.startswith("Mesh_0")][0]
SIZE = 2.8
bpy.ops.object.select_all(action="DESELECT"); BEAST.select_set(True); bpy.context.view_layer.objects.active = BEAST
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
BEAST.matrix_world = Matrix.Identity(4)
me = BEAST.data

def stand(local):
    """From the scan (millimetres, lying on its back) to metres on its feet, head towards -y."""
    return np.stack([local[:, 0], local[:, 2], -local[:, 1]], -1) * 0.001

def read():
    co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get("co", co); return co.reshape(-1, 3)
def write(co):
    me.vertices.foreach_set("co", co.ravel()); me.update()

write(stand(read()))

# Sockets for the fire: found on the face from the front, then pressed in.
bm = bmesh.new(); bm.from_mesh(me)
tree = BVHTree.FromBMesh(bm)
SOCKETS = []
for x, z, r, deep in ((-0.07, 1.17, 0.13, 0.24), (0.37, 1.17, 0.13, 0.24), (0.15, 1.41, 0.12, 0.17)):
    hit = tree.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0)))[0]
    SOCKETS.append((np.array(hit), r, deep))
    print("SOCKET", hit)
near = [e for e in bm.edges if any(min(np.linalg.norm(np.array(v.co) - c) / r for c, r, _ in SOCKETS) < 1.5 for v in e.verts)]
bmesh.ops.subdivide_edges(bm, edges=near, cuts=2, use_grid_fill=True)
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
bm.to_mesh(me); bm.free()
co = read()
for c, r, deep in SOCKETS:
    inward = np.array([0.13 - c[0], 1.0, 0.0]); inward /= np.linalg.norm(inward)
    d = np.linalg.norm(co - c, axis=1) / r
    co += inward * (deep * np.clip(1 - d * d, 0, 1) ** 1.5)[:, None]
write(co)

NECK = np.array([0.13, -0.05, 1.1])
def pose(p, pitch=math.radians(21), yaw=math.radians(20)):
    """Lowers the head and turns it, bending along the neck. Works on points as well."""
    y, z = p[:, 1], p[:, 2]
    sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    limit = 0.85 * np.clip((y + 0.45) / 0.5, 0, 1)
    w = sm(0.05, -0.3, y) * sm(limit - 0.08, limit + 0.08, z)
    q = p - NECK
    a = w * pitch
    q = np.stack([q[:, 0], q[:, 1] * np.cos(a) - q[:, 2] * np.sin(a), q[:, 1] * np.sin(a) + q[:, 2] * np.cos(a)], -1)
    a = w * yaw
    q = np.stack([q[:, 0] * np.cos(a) - q[:, 1] * np.sin(a), q[:, 0] * np.sin(a) + q[:, 1] * np.cos(a), q[:, 2]], -1)
    return q + NECK
write(pose(read()))
for p in me.polygons: p.use_smooth = True

co = read()
TURN = Matrix.Rotation(math.radians(-32), 4, "Z") @ Matrix.Scale(SIZE, 4)
BEAST.matrix_world = TURN
bpy.context.view_layer.update()
w = np.array([TURN @ Vector(v) for v in co[::30]])
lo, hi = w.min(0), w.max(0)
# The skull comes forward towards the camera, the feet sink a little into the ice.
BEAST.matrix_world = Matrix.Translation(Vector((-(lo[0] + hi[0]) / 2 + 0.9, -(lo[1] + hi[1]) / 2 - 2.6, -lo[2] - 0.3))) @ TURN
bpy.context.view_layer.update()
print("BEAST", lo, hi)

def bone_material():
    old = BEAST.data.materials[0]
    nt = old.node_tree; N = nt.nodes; L = nt.links
    bsdf = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    snow = snow_factor(N, L, sharp=(0.62, 0.85), noise_scale=1.2)
    tc = N.new("ShaderNodeTexCoord")
    n1 = N.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 1.6; n1.inputs["Detail"].default_value = 9; n1.inputs["Roughness"].default_value = 0.7
    L.new(tc.outputs["Object"], n1.inputs["Vector"])
    stain = N.new("ShaderNodeMapRange"); stain.inputs["From Min"].default_value = 0.3; stain.inputs["From Max"].default_value = 0.7; stain.inputs["To Min"].default_value = 0.34; stain.inputs["To Max"].default_value = 0.66
    L.new(n1.outputs[0], stain.inputs["Value"])
    mixc = N.new("ShaderNodeMix"); mixc.data_type = "FLOAT"
    L.new(snow, mixc.inputs[0]); L.new(stain.outputs[0], mixc.inputs[2]); mixc.inputs[3].default_value = 0.9
    rgb = N.new("ShaderNodeCombineColor")
    for i in range(3): L.new(mixc.outputs[0], rgb.inputs[i])
    for l in list(bsdf.inputs["Base Color"].links): L.remove(l)
    L.new(rgb.outputs[0], bsdf.inputs["Base Color"])
    for name in ("Metallic", "Roughness"):
        for l in list(bsdf.inputs[name].links): L.remove(l)
    bsdf.inputs["Metallic"].default_value = 0
    bsdf.inputs["Roughness"].default_value = 0.46
    bsdf.inputs["Subsurface Weight"].default_value = 0.1
    bsdf.inputs["Subsurface Radius"].default_value = (0.2, 0.2, 0.2)
    bsdf.inputs["Subsurface Scale"].default_value = 0.15
bone_material()

def beast_point(p, posed=True):
    """A point of the standing scan in metres, where it is in the place."""
    q = np.array([p], float)
    if posed: q = pose(q)
    return BEAST.matrix_world @ Vector(q[0])

CORE = beast_point((0.13, 1.0, 0.72), False)
SKULL = beast_point((0.13, -0.75, 1.15))
core = bpy.data.objects.new("corefire", bpy.data.lights.new("corefire", "POINT")); col.objects.link(core)
core.location = CORE; core.data.energy = 14000; core.data.shadow_soft_size = 0.55; core.lightgroup = "core"
EYES = []
for (c, r, deep), power in zip(SOCKETS, (60, 60, 40)):
    inward = np.array([0.13 - c[0], 1.0, 0.0]); inward /= np.linalg.norm(inward)
    p = beast_point(c + inward * deep * 0.55)
    EYES.append(beast_point(c + inward * deep * 0.2))
    lamp = bpy.data.objects.new("eye", bpy.data.lights.new("eye", "POINT")); col.objects.link(lamp)
    lamp.location = p; lamp.data.energy = power; lamp.data.shadow_soft_size = 0.04 * SIZE; lamp.lightgroup = "core"
print("CORE", CORE, "SKULL", SKULL)

# ---------------------------------------------------------------- lights
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); col.objects.link(cam); sc.camera = cam
cam.data.lens = 17; cam.data.sensor_width = 36; cam.data.clip_end = 3000; cam.data.clip_start = 0.1
cam.location = (0.25, -13.6, 0.5)
LOOK = cam.location + Vector((0.0, math.cos(math.radians(20)), math.sin(math.radians(20))))
cam.rotation_euler = (LOOK - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.render.resolution_x = int(1920 * SCALE); sc.render.resolution_y = int(1200 * SCALE)
bpy.context.view_layer.update()

def through(x, y):
    """The direction of the ray through a point of the picture, counted from the top left."""
    tr, br, bl, tl = [cam.matrix_world.to_3x3() @ v for v in cam.data.view_frame(scene=sc)]
    top = tl.lerp(tr, x); bottom = bl.lerp(br, x)
    return top.lerp(bottom, y).normalized()

# The moon stands right behind the skull. Its light comes in much flatter than that,
# so the ground stays dark and only what stands up catches a rim.
sk = world_to_camera_view(sc, cam, SKULL)
MOON_AT = (sk.x + 0.012, 1 - sk.y - 0.035)
aim = through(*MOON_AT)
flat = Vector((aim.x, aim.y, 0)).normalized()
MOON_DIR = (flat + Vector((0, 0, math.tan(math.radians(12))))).normalized()
moon = bpy.data.objects.new("moon", bpy.data.lights.new("moon", "SUN")); col.objects.link(moon)
moon.rotation_euler = MOON_DIR.to_track_quat("Z", "Y").to_euler()
moon.data.energy = 6; moon.data.angle = math.radians(3); moon.lightgroup = "moon"

world = bpy.data.worlds.new("sky"); sc.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 1.0
world.lightgroup = "sky"

spell = bpy.data.objects.new("spell", bpy.data.lights.new("spell", "POINT")); col.objects.link(spell)
spell.location = (1.6, -12.4, 1.3); spell.data.energy = 26000; spell.data.shadow_soft_size = 0.35; spell.lightgroup = "spell"

def volume(name, loc, scale, build):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); ob = bpy.context.object; ob.name = name; ob.scale = scale
    fm, nt, N, L = mat(name)
    out = N.new("ShaderNodeOutputMaterial"); vol = N.new("ShaderNodeVolumePrincipled")
    vol.inputs["Color"].default_value = (1, 1, 1, 1)
    geo = N.new("ShaderNodeNewGeometry"); sep = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sep.inputs[0])
    build(N, L, vol, geo, sep)
    L.new(vol.outputs[0], out.inputs["Volume"])
    ob.data.materials.append(fm)
    return ob

# A thin haze behind the beast, so the lights throw shafts. The real fog comes later, by depth.
def haze(N, L, vol, geo, sep):
    vol.inputs["Anisotropy"].default_value = 0.5
    fall = N.new("ShaderNodeMath"); fall.operation = "MULTIPLY"; fall.inputs[1].default_value = -1 / 8.0
    L.new(sep.outputs["Z"], fall.inputs[0])
    ex = N.new("ShaderNodeMath"); ex.operation = "EXPONENT"; L.new(fall.outputs[0], ex.inputs[0])
    d2 = N.new("ShaderNodeMath"); d2.operation = "MULTIPLY"; d2.inputs[1].default_value = 0.0016; L.new(ex.outputs[0], d2.inputs[0])
    L.new(d2.outputs[0], vol.inputs["Density"])
fog = volume("fog", (0, 150, 60), (500, 300, 124), haze)

# Snow that drifts over the ground, as a glow of its own: how much of it lies before each pixel.
def drift(N, L, vol, geo, sep):
    vol.inputs["Density"].default_value = 0
    noise = N.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 0.42; noise.inputs["Detail"].default_value = 5; noise.inputs["Roughness"].default_value = 0.62
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.0, 0.45, 2.2)
    L.new(geo.outputs["Position"], mp.inputs[0]); L.new(mp.outputs[0], noise.inputs["Vector"])
    nr = N.new("ShaderNodeMapRange"); nr.inputs["From Min"].default_value = 0.42; nr.inputs["From Max"].default_value = 0.8; nr.inputs["To Min"].default_value = 0.0; nr.inputs["To Max"].default_value = 1.0
    L.new(noise.outputs[0], nr.inputs["Value"])
    hh = N.new("ShaderNodeMapRange"); hh.inputs["From Min"].default_value = 2.4; hh.inputs["From Max"].default_value = -0.2; hh.inputs["To Min"].default_value = 0.0; hh.inputs["To Max"].default_value = 1.0
    L.new(sep.outputs["Z"], hh.inputs["Value"])
    sq = N.new("ShaderNodeMath"); sq.operation = "POWER"; sq.inputs[1].default_value = 2.2; L.new(hh.outputs[0], sq.inputs[0])
    far = N.new("ShaderNodeMapRange"); far.inputs["From Min"].default_value = -10; far.inputs["From Max"].default_value = -3; far.inputs["To Min"].default_value = 0.0; far.inputs["To Max"].default_value = 1.0
    L.new(sep.outputs["Y"], far.inputs["Value"])
    m1 = N.new("ShaderNodeMath"); m1.operation = "MULTIPLY"; L.new(nr.outputs[0], m1.inputs[0]); L.new(sq.outputs[0], m1.inputs[1])
    m2 = N.new("ShaderNodeMath"); m2.operation = "MULTIPLY"; L.new(m1.outputs[0], m2.inputs[0]); L.new(far.outputs[0], m2.inputs[1])
    L.new(m2.outputs[0], vol.inputs["Emission Strength"])
    vol.inputs["Emission Color"].default_value = (1, 1, 1, 1)
mist = volume("mist", (0, 25, 1.0), (80, 70, 4), drift)
mist.hide_render = True

# ---------------------------------------------------------------- render
sc.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "OPTIX"; prefs.get_devices()
for d in prefs.devices: d.use = d.type == "OPTIX"
sc.cycles.device = "GPU"
sc.cycles.samples = SAMPLES
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.006
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 6; sc.cycles.volume_bounces = 1; sc.cycles.transmission_bounces = 6
sc.cycles.volume_step_rate = 1.0; sc.cycles.volume_max_steps = 256
sc.cycles.sample_clamp_indirect = 6.0
sc.render.film_transparent = True
sc.view_settings.view_transform = "Raw"
vl = sc.view_layers[0]
for g in GROUPS: vl.lightgroups.add(name=g)
vl.use_pass_z = True
vl.cycles.denoising_store_passes = True
sc.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"; sc.render.image_settings.color_depth = "32"

# Where things are in the picture: x and y from the top left, and metres from the camera.
def spot(p):
    v = world_to_camera_view(sc, cam, Vector(p))
    return [round(v.x, 4), round(1 - v.y, 4), round(v.z, 2)]
bpy.context.view_layer.update()
SPOTS = {
    "moon": [round(MOON_AT[0], 4), round(MOON_AT[1], 4), 2000],
    "core": spot(CORE), "skull": spot(SKULL),
    "flameL": spot(FLAMES[0]), "flameR": spot(FLAMES[1]),
    "spell": spot(spell.location),
    "eyeL": spot(EYES[0]), "eyeR": spot(EYES[1]), "nose": spot(EYES[2]),
    "ground": spot((0, -6, 0.3)),
}
pts = np.array([spot(BEAST.matrix_world @ Vector(p)) for p in read()[::40]])
SPOTS["beastBox"] = [float(pts[:, 0].min()), float(pts[:, 1].min()), float(pts[:, 0].max()), float(pts[:, 1].max())]
SPOTS["beastDepth"] = [float(pts[:, 2].min()), float(pts[:, 2].max())]
json.dump(SPOTS, open(os.path.join(OUT, "spots.json"), "w"), indent=1)
print("SPOTS", json.dumps(SPOTS))

def compose(groups):
    """Denoises every light on its own and writes them all into one file."""
    sc.use_nodes = True
    nt = sc.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    rl = nt.nodes.new("CompositorNodeRLayers")
    fo = nt.nodes.new("CompositorNodeOutputFile")
    fo.format.file_format = "OPEN_EXR_MULTILAYER"; fo.format.color_depth = "32"; fo.format.exr_codec = "ZIP"
    fo.file_slots.clear()
    for g in groups:
        dn = nt.nodes.new("CompositorNodeDenoise"); dn.prefilter = "ACCURATE"; dn.use_hdr = True
        nt.links.new(rl.outputs["Combined_" + g], dn.inputs["Image"])
        nt.links.new(rl.outputs["Denoising Normal"], dn.inputs["Normal"])
        nt.links.new(rl.outputs["Denoising Albedo"], dn.inputs["Albedo"])
        fo.file_slots.new(g); nt.links.new(dn.outputs[0], fo.inputs[g])
        fo.file_slots.new(g + "_raw"); nt.links.new(rl.outputs["Combined_" + g], fo.inputs[g + "_raw"])
    fo.file_slots.new("alpha"); nt.links.new(rl.outputs["Alpha"], fo.inputs["alpha"])
    fo.file_slots.new("depth"); nt.links.new(rl.outputs["Depth"], fo.inputs["depth"])
    return fo

ENV = [blocks, rounds, GROUND, MOUNT, ICEOB] + ARMS + [o for o in bpy.data.objects if o.name.startswith(("brazier", "coals"))]
WHITE = make_glow("white", 1.0)

def render(name, beauty, groups=None, percent=100):
    fo = compose(groups if groups is not None else GROUPS if beauty else [])
    sc.render.resolution_percentage = percent
    fo.base_path = OUT; fo.file_slots  # one file per render
    fo.base_path = os.path.join(OUT, name)
    sc.render.filepath = os.path.join(OUT, name, "main")
    sc.cycles.samples = SAMPLES if beauty else 32
    bpy.ops.render.render(write_still=False)

BLACK = mat("black")[0]
bl_nt = BLACK.node_tree; _o = bl_nt.nodes.new("ShaderNodeOutputMaterial"); _d = bl_nt.nodes.new("ShaderNodeBsdfDiffuse"); _d.inputs[0].default_value = (0, 0, 0, 1); bl_nt.links.new(_d.outputs[0], _o.inputs[0])

if "bg" in PASSES:
    BEAST.visible_camera = False; fog.hide_render = False
    render("bg", True)
if "sp" in PASSES:
    BEAST.visible_camera = True; fog.hide_render = True
    for o in ENV: o.visible_camera = False
    render("sp", True)
    for o in ENV: o.visible_camera = True
if "bgm" in PASSES or "spm" in PASSES or "mist" in PASSES:
    fog.hide_render = True
    for o in bpy.data.objects:
        if o.type == "LIGHT": o.hide_render = True
    world.node_tree.nodes["Background"].inputs[1].default_value = 0
    if "mist" in PASSES:
        # The drifting snow in front of everything, the beast included.
        mist.hide_render = False; BEAST.visible_camera = True
        kept = {o: list(o.data.materials) for o in ENV + [BEAST]}
        for o in kept:
            o.data.materials.clear(); o.data.materials.append(BLACK)
        sc.render.film_transparent = False
        vl.lightgroups.add(name="none")
        sc.cycles.use_adaptive_sampling = False
        sc.cycles.samples = 96
        fo = compose([]); fo.file_slots.new("mist"); sc.node_tree.links.new(sc.node_tree.nodes["Render Layers"].outputs["Image"], fo.inputs["mist"])
        fo.base_path = os.path.join(OUT, "mist")
        bpy.ops.render.render(write_still=False)
        sc.render.film_transparent = True
        mist.hide_render = True
        for o, ms in kept.items():
            o.data.materials.clear()
            for m in ms: o.data.materials.append(m)
    vl.material_override = WHITE
    if "bgm" in PASSES:
        BEAST.visible_camera = False
        render("bgm", False, percent=200)
    if "spm" in PASSES:
        BEAST.visible_camera = True
        for o in ENV: o.is_holdout = True
        render("spm", False)
