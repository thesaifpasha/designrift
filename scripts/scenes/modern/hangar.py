"""The hangar of a moon base, rendered once per light group. blender -b -P hangar.py -- <samples> <scale%> <out>"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib, lib
importlib.reload(lib)
from lib import *

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SAMPLES = int(args[0]) if args else 64
SCALE = int(args[1]) if len(args) > 1 else 50
OUT = args[2] if len(args) > 2 else "preview"
DOOR = len(args) > 3 and args[3] == "door"
random.seed(7)
scene = reset()

GROUPS = ["sun", "sky", "strips", "warn", "relay", "signs", "flash"]
if os.environ.get("HERO"):
    GROUPS.append("heat" if os.environ["HERO"] == "cannon" else "eye")
vl = scene.view_layers[0]
for g in GROUPS:
    vl.lightgroups.add(name=g)

# ---- the shape of the hall -------------------------------------------------
HALF, WALL, ROOF, ROOF_HALF = 19.0, 9.0, 15.5, 9.5
BACK, GATE = -14.0, 50.0
RIBS = [y for y in range(-14, 49, 8)]
GATE_HALF, GATE_TOP, GATE_CUT = 13.0, 11.5, 3.0

M_STRUCT = pbr("struct", base=0.16, rough=(0.3, 0.6), scale=0.35, bump=0.3)
M_PANEL = pbr("panel", base=0.26, rough=(0.3, 0.65), tex="metal_plate_02", scale=0.22, bump=0.35, var=0.35)
M_DARKPANEL = pbr("darkpanel", base=0.09, rough=(0.25, 0.55), tex="metal_plate_02", scale=0.3, bump=0.3)
M_BARE = pbr("bare", base=0.6, metallic=1.0, rough=(0.18, 0.45), tex="metal_plate_02", scale=0.5, bump=0.15, var=0.3)
M_RUBBER = pbr("rubber", base=0.025, rough=(0.5, 0.7), tex=None, ao=0.3)
M_CRATE = pbr("crate", base=0.3, rough=(0.25, 0.55), scale=0.6, bump=0.5, var=0.6)
M_CRATE_D = pbr("crate-dark", base=0.1, rough=(0.2, 0.5), scale=0.6, bump=0.5, var=0.6)
M_PAINT_A = pbr("paint-a", base=0.42, rough=(0.35, 0.6), scale=0.6, bump=0.3, var=0.6, aov="paintA")
M_PAINT_B = pbr("paint-b", base=0.5, rough=(0.35, 0.6), scale=0.6, bump=0.3, var=0.6, aov="paintB")
M_GLASS_DARK = pbr("screen-off", base=0.02, rough=(0.05, 0.1), tex=None, ao=0)


def floor_material():
    m = bpy.data.materials.new("floor")
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N["Principled BSDF"]
    co = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.16, 0.16, 0.16)
    L.new(co.outputs["Object"], mp.inputs["Vector"])

    def t(kind):
        n = N.new("ShaderNodeTexImage")
        n.image = image("hangar_concrete_floor", kind)
        L.new(mp.outputs["Vector"], n.inputs["Vector"])
        return n

    # Large patches where the floor is still wet from the wash.
    noise = N.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 0.11
    noise.inputs["Detail"].default_value = 5
    noise.inputs["Roughness"].default_value = 0.62
    L.new(co.outputs["Object"], noise.inputs["Vector"])
    wet = N.new("ShaderNodeMapRange")
    wet.inputs["From Min"].default_value = 0.42
    wet.inputs["From Max"].default_value = 0.6
    L.new(noise.outputs["Fac"], wet.inputs["Value"])
    r = t("Rough")
    rr = N.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value = 0.07
    rr.inputs["To Max"].default_value = 0.42
    L.new(r.outputs["Color"], rr.inputs["Value"])
    mixr = N.new("ShaderNodeMix")
    mixr.inputs["B"].default_value = 0.035
    L.new(wet.outputs["Result"], mixr.inputs["Factor"])
    L.new(rr.outputs["Result"], mixr.inputs["A"])
    L.new(mixr.outputs["Result"], b.inputs["Roughness"])
    d = t("Diffuse")
    bw = N.new("ShaderNodeRGBToBW")
    L.new(d.outputs["Color"], bw.inputs[0])
    base = N.new("ShaderNodeMapRange")
    base.inputs["To Min"].default_value = 0.02
    base.inputs["To Max"].default_value = 0.34
    L.new(bw.outputs[0], base.inputs["Value"])
    dark = N.new("ShaderNodeMix")
    L.new(wet.outputs["Result"], dark.inputs["Factor"])
    L.new(base.outputs["Result"], dark.inputs["A"])
    half = N.new("ShaderNodeMath")
    half.operation = "MULTIPLY"
    half.inputs[1].default_value = 0.55
    L.new(base.outputs["Result"], half.inputs[0])
    L.new(half.outputs[0], dark.inputs["B"])
    L.new(dark.outputs["Result"], b.inputs["Base Color"])
    disp = t("Displacement")
    bump = N.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.01
    dry = N.new("ShaderNodeMapRange")
    dry.inputs["To Min"].default_value = 0.35
    dry.inputs["To Max"].default_value = 0.03
    L.new(wet.outputs["Result"], dry.inputs["Value"])
    L.new(dry.outputs["Result"], bump.inputs["Strength"])
    L.new(disp.outputs["Color"], bump.inputs["Height"])
    L.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def paint(name, aov, base=0.5):
    """Floor paint that has worn off in places."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N["Principled BSDF"]
    b.inputs["Base Color"].default_value = gray(base)
    b.inputs["Roughness"].default_value = 0.3
    co = N.new("ShaderNodeTexCoord")
    noise = N.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1.7
    noise.inputs["Detail"].default_value = 8
    noise.inputs["Roughness"].default_value = 0.75
    L.new(co.outputs["Object"], noise.inputs["Vector"])
    keep = N.new("ShaderNodeMapRange")
    keep.inputs["From Min"].default_value = 0.38
    keep.inputs["From Max"].default_value = 0.47
    L.new(noise.outputs["Fac"], keep.inputs["Value"])
    tr = N.new("ShaderNodeBsdfTransparent")
    mix = N.new("ShaderNodeMixShader")
    L.new(keep.outputs["Result"], mix.inputs[0])
    L.new(tr.outputs[0], mix.inputs[1])
    L.new(b.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], N["Material Output"].inputs[0])
    av = N.new("ShaderNodeOutputAOV")
    av.aov_name = aov
    L.new(keep.outputs["Result"], av.inputs["Value"])
    return m


M_FLOOR = floor_material()
M_MARK_A = paint("mark-a", "paintA", 0.5)
M_MARK_B = paint("mark-b", "paintB", 0.55)


def decal(name, corners, mat, z=0.004):
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z)) for x, y in corners]
    bm.faces.new(vs)
    ob = mesh_obj(name, bm, mat)
    ob.visible_shadow = False
    return ob


# ---- floor: slabs with seams ----------------------------------------------
def build_floor():
    bm = bmesh.new()
    slab = 4.0
    y = BACK
    while y < GATE + 30:
        x = -HALF - 1
        while x < HALF + 1:
            g = 0.012
            tilt = random.uniform(-0.0006, 0.0006)
            dz = random.uniform(-0.001, 0.001)
            vs = [bm.verts.new((x + g, y + g, dz)), bm.verts.new((x + slab - g, y + g, dz + tilt * slab)),
                  bm.verts.new((x + slab - g, y + slab - g, dz + tilt * slab)), bm.verts.new((x + g, y + slab - g, dz))]
            bm.faces.new(vs)
            x += slab
        y += slab
    mesh_obj("floor", bm, M_FLOOR)
    box("subfloor", (0, (BACK + GATE + 30) / 2, -0.06), (2 * HALF + 4, GATE + 30 - BACK, 0.1), M_RUBBER, bev=0)


def markings():
    # A dashed line from the back of the hall to the gate.
    y = -8.0
    while y < GATE + 24:
        decal("dash", [(-0.12, y), (0.12, y), (0.12, y + 3), (-0.12, y + 3)], M_MARK_A)
        y += 5
    # Lanes along the walls.
    for side in (-1, 1):
        x = side * 14.6
        decal("lane", [(x - 0.09, BACK + 2), (x + 0.09, BACK + 2), (x + 0.09, GATE - 3), (x - 0.09, GATE - 3)], M_MARK_A)
        x = side * 15.0
        decal("lane", [(x - 0.04, BACK + 2), (x + 0.04, BACK + 2), (x + 0.04, GATE - 3), (x - 0.04, GATE - 3)], M_MARK_A)
    # A band of slanted stripes at the gate.
    x = -GATE_HALF
    while x < GATE_HALF:
        decal("hazard", [(x, GATE - 2.6), (x + 0.75, GATE - 2.6), (x + 1.75, GATE - 1.2), (x + 1.0, GATE - 1.2)], M_MARK_B)
        x += 1.5
    decal("gate-line", [(-GATE_HALF, GATE - 3.0), (GATE_HALF, GATE - 3.0), (GATE_HALF, GATE - 2.8), (-GATE_HALF, GATE - 2.8)], M_MARK_A)
    # A ring around the relay.
    cx, cy = RELAY
    for r0, r1, mat in ((2.9, 3.1, M_MARK_B), (3.3, 3.36, M_MARK_A)):
        bm = bmesh.new()
        n = 96
        for i in range(n):
            if r0 < 3 and i % 8 >= 6:
                continue
            a0, a1 = i / n * math.tau, (i + 1) / n * math.tau
            vs = [bm.verts.new((cx + math.cos(a) * r, cy + math.sin(a) * r, 0.004)) for a, r in ((a0, r0), (a1, r0), (a1, r1), (a0, r1))]
            bm.faces.new(vs)
        mesh_obj("ring", bm, mat).visible_shadow = False
    # The number of the bay, to be read from where we stand.
    t = text("bay", "07", (7.2, 9.5, 0.004), 4.2, M_MARK_A)
    t.visible_shadow = False
    t = text("bay-small", "BAY 07  /  RELAY HOLD", (-9.2, 6.0, 0.004), 0.55, M_MARK_A)
    t.visible_shadow = False
    # Cross lines at each rib.
    for y in RIBS[1:-1]:
        for side in (-1, 1):
            decal("tick", [(side * 14.6, y - 0.05), (side * 17.6, y - 0.05), (side * 17.6, y + 0.05), (side * 14.6, y + 0.05)], M_MARK_A)


# ---- ribs and shell ---------------------------------------------------------
def profile(inset):
    """The cross-section of the hall, moved inwards."""
    k = inset
    slope = math.atan2(ROOF - WALL, HALF - ROOF_HALF)
    return [(HALF - k, 0), (HALF - k, WALL - k * math.tan(slope / 2) * 0.6),
            (ROOF_HALF - k * 0.55, ROOF - k), (-(ROOF_HALF - k * 0.55), ROOF - k),
            (-(HALF - k), WALL - k * math.tan(slope / 2) * 0.6), (-(HALF - k), 0)]


def band(bm, pts_a, pts_b, y0, y1):
    """A strip between two lines of the cross-section, from y0 to y1."""
    for i in range(len(pts_a) - 1):
        a0, a1, b0, b1 = pts_a[i], pts_a[i + 1], pts_b[i], pts_b[i + 1]
        vs = [Vector((a0[0], y, a0[1])) for y in (y0, y1)] + [Vector((a1[0], y, a1[1])) for y in (y0, y1)] + \
             [Vector((b0[0], y, b0[1])) for y in (y0, y1)] + [Vector((b1[0], y, b1[1])) for y in (y0, y1)]
        v = [bm.verts.new(p) for p in vs]
        # a0y0 a0y1 a1y0 a1y1 b0y0 b0y1 b1y0 b1y1
        for f in ((0, 2, 6, 4), (1, 5, 7, 3), (0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6)):
            bm.faces.new([v[j] for j in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)


def build_ribs():
    outer, inner = profile(0.0), profile(1.25)
    flange_o, flange_i = profile(1.25), profile(1.37)
    M_STRIP = emit("strip", 14.0)
    for y in RIBS:
        bm = bmesh.new()
        band(bm, outer, inner, y - 0.09, y + 0.09)
        band(bm, flange_o, flange_i, y - 0.42, y + 0.42)
        bevel(mesh_obj("rib", bm, M_STRUCT), 0.015)
        # Stiffeners across the web.
        bm = bmesh.new()
        for i in range(len(outer) - 1):
            a0, a1, b0, b1 = Vector(outer[i]), Vector(outer[i + 1]), Vector(inner[i]), Vector(inner[i + 1])
            n = max(2, int((a1 - a0).length / 1.6))
            for j in range(1, n):
                s = j / n
                pa, pb = a0.lerp(a1, s), b0.lerp(b1, s)
                t = (a1 - a0).normalized() * 0.035
                quad = [pa - t, pa + t, pb + t, pb - t]
                for y0, y1 in ((y - 0.4, y - 0.09), (y + 0.09, y + 0.4)):
                    vs = [bm.verts.new((q.x, yy, q.y)) for yy in (y0, y1) for q in quad]
                    for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
                        bm.faces.new([vs[k] for k in f])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh_obj("stiff", bm, M_STRUCT)
        # Light bars below the sloped parts and the roof part of every rib.
        lit = profile(1.39)
        for i in (1, 2, 3):
            a, b = Vector(lit[i]), Vector(lit[i + 1])
            d = (b - a)
            a2, b2 = a + d * 0.06, b - d * 0.06
            mid = (a2 + b2) / 2
            ang = math.atan2(d.y, d.x)
            bar = box("bar", (mid.x, y, mid.y), ((b2 - a2).length, 0.2, 0.05), M_STRIP, bev=0, rot=(0, -ang, 0), group="strips")
            housing = box("bar-house", (mid.x, y, mid.y), ((b2 - a2).length + 0.2, 0.34, 0.035), M_DARKPANEL, bev=0.01, rot=(0, -ang, 0))
            n = Vector((-d.y, d.x)).normalized()
            if n.y > 0:
                n = -n
            bar.location.x += n.x * 0.03
            bar.location.z += n.y * 0.03
        # Thin vertical accents on the columns.
        for side in (-1, 1):
            box("accent", (side * (HALF - 1.4), y, 4.6), (0.04, 0.12, 5.6), M_STRIP, bev=0, group="strips")
            box("foot", (side * (HALF - 0.75), y, 0.35), (1.7, 1.3, 0.7), M_STRUCT, bev=0.05)
            box("foot-top", (side * (HALF - 0.75), y, 0.78), (1.5, 1.1, 0.16), M_PAINT_B, bev=0.03)


def build_shell():
    pts = profile(0.0)
    bm = bmesh.new()
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        vs = [bm.verts.new((a[0], BACK, a[1])), bm.verts.new((a[0], GATE, a[1])), bm.verts.new((b[0], GATE, b[1])), bm.verts.new((b[0], BACK, b[1]))]
        bm.faces.new(vs)
    mesh_obj("shell", bm, M_DARKPANEL)
    box("back-wall", (0, BACK - 0.2, ROOF / 2), (2 * HALF, 0.4, ROOF), M_PANEL, bev=0, panels=(3.0, 0.03, 0.03))
    # Purlins along the roof, and a spine with long lights.
    roof = profile(0.35)
    for i in (1, 2, 3):
        a, b = Vector(roof[i]), Vector(roof[i + 1])
        n = 5 if i == 2 else 3
        for j in range(n + 1):
            p = a.lerp(b, j / n)
            box("purlin", (p.x, (BACK + GATE) / 2, p.y), (0.22, GATE - BACK, 0.3), M_STRUCT, bev=0.02)
    M_SPINE = emit("spine", 9.0)
    for y in RIBS[:-1]:
        for x in (-4.2, 4.2):
            box("spine-house", (x, y + 4, ROOF - 0.95), (0.6, 6.4, 0.22), M_DARKPANEL, bev=0.03)
            box("spine", (x, y + 4, ROOF - 1.075), (0.3, 6.0, 0.03), M_SPINE, bev=0, group="strips")
            for yy in (y + 1.5, y + 6.5):
                cyl("hanger", (x, yy, ROOF - 0.85), (x, yy, ROOF - 0.2), 0.025, M_BARE, verts=8)
    # Ducts and a cable tray below the roof.
    for x, r in ((-7.6, 0.55), (7.2, 0.42)):
        cyl("duct", (x, BACK, ROOF - 1.3), (x, GATE - 1, ROOF - 1.3), r, M_BARE, verts=28)
        y = BACK + 2
        while y < GATE - 2:
            cyl("duct-ring", (x, y, ROOF - 1.3), (x, y + 0.12, ROOF - 1.3), r + 0.04, M_STRUCT, verts=28)
            y += 4
    box("tray", (1.2, (BACK + GATE) / 2, ROOF - 0.6), (0.9, GATE - BACK, 0.08), M_STRUCT, bev=0.01)
    for k in range(5):
        x = 0.85 + k * 0.17
        pts3 = [(x + random.uniform(-0.03, 0.03), y, ROOF - 0.5 + random.uniform(-0.02, 0.03)) for y in range(int(BACK), int(GATE), 3)]
        tube("tray-cable", pts3, random.uniform(0.03, 0.05), M_RUBBER)


def wall_modules():
    """What stands between two ribs: panels, pipes, lockers, vents, screens."""
    M_SIGN = emit("sign", 6.0)
    for bay, y in enumerate(RIBS[:-1]):
        yc = y + 4
        for side in (-1, 1):
            x = side * (HALF - 0.12)
            # Wall panels in three rows.
            box("wall-low", (x, yc, 1.6), (0.24, 7.0, 3.2), M_PANEL, bev=0.02, panels=(1.75, 0.02, 0.02))
            box("wall-mid", (x, yc, 5.0), (0.16, 7.0, 3.3), M_DARKPANEL, bev=0.02, panels=(3.5, 0.025, 0.02))
            box("wall-top", (x, yc, 7.9), (0.24, 7.0, 2.0), M_PANEL, bev=0.02, panels=(2.33, 0.02, 0.02))
            # Pipes in the middle row.
            for k, r in enumerate((0.11, 0.07, 0.07, 0.045)):
                z = 4.3 + k * 0.34
                cyl("pipe", (side * (HALF - 0.42), y + 0.4, z), (side * (HALF - 0.42), y + 7.6, z), r, M_BARE if k % 2 else M_STRUCT, verts=14)
            for yy in (y + 2.2, y + 5.8):
                box("pipe-clamp", (side * (HALF - 0.4), yy, 4.85), (0.3, 0.12, 1.5), M_STRUCT, bev=0.02)
            kind = (bay * 2 + (side > 0) * 3) % 5
            xi = side * (HALF - 0.75)
            if kind == 0:  # lockers
                for k in range(4):
                    box("locker", (xi, y + 1.6 + k * 1.25, 1.15), (1.0, 1.15, 2.3), M_CRATE_D if k % 2 else M_CRATE, bev=0.03, panels=(1.2, 0.015, 0.012))
                    box("locker-light", (xi - side * 0.51, y + 1.6 + k * 1.25, 2.0), (0.02, 0.5, 0.05), M_SIGN, bev=0, group="signs")
            elif kind == 1:  # a vent with slats
                box("vent-frame", (xi + side * 0.3, yc, 1.7), (0.5, 4.2, 2.6), M_STRUCT, bev=0.04)
                for k in range(12):
                    box("slat", (xi - side * 0.02, yc, 0.6 + k * 0.2), (0.22, 3.9, 0.03), M_BARE, bev=0, rot=(0, side * 0.6, 0))
            elif kind == 2:  # a console with a screen
                box("console", (xi, yc, 0.6), (1.1, 3.0, 1.2), M_CRATE_D, bev=0.05, panels=(1.0, 0.015, 0.012))
                box("console-top", (xi - side * 0.1, yc, 1.55), (0.5, 2.6, 0.9), M_DARKPANEL, bev=0.04, rot=(0, side * -0.35, 0))
                box("screen", (xi - side * 0.36, yc, 1.62), (0.02, 2.2, 0.62), M_SIGN, bev=0, rot=(0, side * -0.35, 0), group="signs")
            elif kind == 3:  # tanks
                for k in range(3):
                    yy = y + 2.0 + k * 2.0
                    cyl("tank", (xi, yy, 0.35), (xi, yy, 2.7), 0.62, M_PANEL, verts=28, bev=0.06)
                    cyl("tank-band", (xi, yy, 1.5), (xi, yy, 1.72), 0.635, M_PAINT_A, verts=28)
                    cyl("tank-cap", (xi, yy, 2.7), (xi, yy, 2.95), 0.3, M_BARE, verts=16, bev=0.03)
                    tube("tank-hose", [(xi, yy, 2.9), (xi, yy + 0.3, 3.4), (xi + side * 0.3, yy + 0.6, 3.9), (xi + side * 0.33, yy + 1.0, 4.3)], 0.04, M_RUBBER)
            else:  # a door with a frame and a sign above
                box("door-frame", (xi + side * 0.4, yc, 1.5), (0.5, 2.6, 3.0), M_STRUCT, bev=0.06)
                box("door", (xi + side * 0.2, yc, 1.35), (0.3, 2.0, 2.7), M_PANEL, bev=0.03, panels=(1.0, 0.02, 0.02))
                box("door-sign", (xi + side * 0.12, yc, 3.15), (0.04, 1.6, 0.22), M_SIGN, bev=0, group="signs")
                box("door-stripe", (xi + side * 0.04, yc, 0.25), (0.03, 2.0, 0.3), M_PAINT_B, bev=0)
            if bay % 2 == 1 and y > 4:
                rz = -math.pi / 2 if side > 0 else math.pi / 2
                bx = side * (HALF - 0.3)
                box("banner-back", (bx, yc, 5.0), (0.06, 3.4, 1.5), M_GLASS_DARK, bev=0.01)
                text("banner", ("RELAY", "HOLD", "CARGO", "DOCK")[(bay + (side > 0)) % 4], (bx - side * 0.05, yc + 0.35 * (1 if side < 0 else -1) * 0, 5.15), 0.62, M_SIGN, rot=(math.pi / 2, 0, rz), extrude=0.004, group="signs")
                box("banner-line", (bx - side * 0.05, yc, 4.55), (0.01, 2.8, 0.04), M_SIGN, bev=0, group="signs")
            # Big numbers high on the wall.
            if bay % 2 == 0:
                rz = -math.pi / 2 if side > 0 else math.pi / 2
                text("wall-no", f"{bay // 2 + 5:02d}", (side * (HALF - 0.26), yc, 7.9), 1.5, M_PAINT_A, rot=(math.pi / 2, 0, rz), extrude=0.01)
        # A catwalk along both walls.
    for side in (-1, 1):
        x = side * (HALF - 1.15)
        box("catwalk", (x, (BACK + GATE) / 2, 6.55), (1.9, GATE - BACK, 0.09), M_STRUCT, bev=0.01, panels=(1.0, 0.03, 0.03))
        for z in (7.1, 7.65):
            cyl("rail", (x - side * 0.9, BACK, z), (x - side * 0.9, GATE - 1, z), 0.03, M_BARE, verts=8)
        y = BACK + 1
        while y < GATE - 1:
            cyl("post", (x - side * 0.9, y, 6.55), (x - side * 0.9, y, 7.65), 0.03, M_BARE, verts=8)
            y += 2.0
        for y in RIBS:
            box("bracket", (x, y, 6.2), (1.9, 0.12, 0.6), M_STRUCT, bev=0.02)


def build_gate():
    y = GATE
    M_WARN = emit("beacon", 60.0)
    M_SIGN = emit("gate-sign", 10.0)
    # The end wall around the opening, as plates.
    top = ROOF
    box("gate-wall-l", (-(HALF + GATE_HALF) / 2 - 0.6, y + 0.4, WALL / 2 + 3.2), (HALF - GATE_HALF + 1.2, 0.8, WALL + 6.6), M_PANEL, bev=0, panels=(2.4, 0.03, 0.03))
    box("gate-wall-r", ((HALF + GATE_HALF) / 2 + 0.6, y + 0.4, WALL / 2 + 3.2), (HALF - GATE_HALF + 1.2, 0.8, WALL + 6.6), M_PANEL, bev=0, panels=(2.4, 0.03, 0.03))
    box("gate-wall-t", (0, y + 0.4, (GATE_TOP + top + 1) / 2), (2 * GATE_HALF + 0.5, 0.8, top + 1 - GATE_TOP), M_PANEL, bev=0, panels=(2.4, 0.03, 0.03))
    # A deep frame with cut corners.
    d = 2.2
    for side in (-1, 1):
        box("frame-post", (side * (GATE_HALF + 0.55), y - d / 2 + 0.8, (GATE_TOP - GATE_CUT) / 2), (1.1, d, GATE_TOP - GATE_CUT), M_STRUCT, bev=0.06, panels=(2.2, 0.03, 0.03))
        ln = GATE_CUT * math.sqrt(2) + 0.6
        box("frame-cut", (side * (GATE_HALF - GATE_CUT / 2 + 0.38), y - d / 2 + 0.8, GATE_TOP - GATE_CUT / 2 + 0.38), (ln, d, 1.1), M_STRUCT, bev=0.06, rot=(0, side * math.pi / 4, 0))
        # Corner fill above the cut, so no sky shows through.
        box("frame-fill", (side * (GATE_HALF - 0.4), y + 0.3, GATE_TOP - 0.4), (GATE_CUT, 0.9, GATE_CUT), M_DARKPANEL, bev=0, rot=(0, side * math.pi / 4, 0))
        # Hazard paint and beacons on the posts.
        for k in range(5):
            box("post-stripe", (side * (GATE_HALF + 0.55), y - d + 0.79, 0.5 + k * 0.62), (1.12, 0.02, 0.3), M_PAINT_B, bev=0, rot=(0, 0.5, 0))
        for z in (4.2, 7.6):
            box("beacon-base", (side * (GATE_HALF + 0.55), y - d + 0.72, z), (0.5, 0.16, 0.5), M_DARKPANEL, bev=0.03)
            cyl("beacon", (side * (GATE_HALF + 0.55), y - d + 0.66, z), (side * (GATE_HALF + 0.55), y - d + 0.5, z), 0.16, M_WARN, group="warn")
            point("beacon-light", (side * (GATE_HALF + 0.55), y - d + 0.1, z), 900, "warn", radius=0.2)
    box("frame-top", (0, y - d / 2 + 0.8, GATE_TOP + 0.55), (2 * (GATE_HALF - GATE_CUT) + 0.9, d, 1.1), M_STRUCT, bev=0.06, panels=(2.2, 0.03, 0.03))
    # The door, rolled up, shows its lowest segments.
    for k in range(2):
        box("door-seg", (0, y + 0.1, GATE_TOP - 0.35 - k * 0.72 + 0.6), (2 * GATE_HALF, 0.35, 0.66), M_BARE, bev=0.04)
    # The sign above the gate.
    box("sign-board", (0, y - d + 0.72, GATE_TOP + 2.45), (11.0, 0.2, 1.9), M_DARKPANEL, bev=0.05)
    text("gate-sign", "07", (-3.4, y - d + 0.6, GATE_TOP + 2.45), 1.7, M_SIGN, rot=(math.pi / 2, 0, 0), extrude=0.01, group="signs")
    text("gate-sign2", "SURFACE ACCESS", (1.6, y - d + 0.6, GATE_TOP + 2.8), 0.52, M_SIGN, rot=(math.pi / 2, 0, 0), extrude=0.01, group="signs")
    text("gate-sign3", "PRESSURE FIELD ACTIVE", (1.6, y - d + 0.6, GATE_TOP + 2.1), 0.34, M_SIGN, rot=(math.pi / 2, 0, 0), extrude=0.01, group="signs")
    for k in range(9):
        box("sign-tick", (-4.6 + k * 0.001, y - d + 0.6, GATE_TOP + 2.45), (0.05, 0.02, 1.5), M_SIGN, bev=0, group="signs") if k == 0 else None
    # Warning lights on the columns along the hall.
    for i, yy in enumerate(RIBS[2:]):
        for side in (-1, 1):
            if (i + (side > 0)) % 2:
                continue
            x = side * (HALF - 1.48)
            box("warn-base", (x, yy, 3.0), (0.12, 0.3, 0.3), M_DARKPANEL, bev=0.02)
            box("warn-lamp", (x - side * 0.07, yy, 3.0), (0.05, 0.18, 0.18), M_WARN, bev=0, group="warn")
            point("warn-light", (x - side * 0.5, yy, 3.0), 260, "warn", radius=0.12)


# ---- things in the hall -----------------------------------------------------
def crate(loc, size=(1.2, 1.2, 1.2), rz=0.0, dark=False, stripe=True):
    x, y, z = loc
    sx, sy, sz = size
    rot = (0, 0, rz)
    R = Matrix.Rotation(rz, 4, "Z")
    c = Vector((x, y, z + sz / 2))
    body = box("crate", c, size, M_CRATE_D if dark else M_CRATE, bev=0.035, rot=rot, panels=(max(0.6, min(sx, sy, sz) * 0.5), 0.018, 0.018))
    # Corner posts and feet.
    for ax in (-1, 1):
        for ay in (-1, 1):
            p = c + R @ Vector((ax * (sx / 2 - 0.04), ay * (sy / 2 - 0.04), 0))
            box("crate-post", p, (0.14, 0.14, sz + 0.06), M_STRUCT, bev=0.02, rot=rot)
    if stripe:
        box("crate-stripe", c + Vector((0, 0, sz * 0.22)), (sx + 0.012, sy + 0.012, sz * 0.16), M_PAINT_A if not dark else M_PAINT_B, bev=0, rot=rot)
    # A latch and a label on the long sides.
    for ay in (-1, 1):
        p = c + R @ Vector((0, ay * (sy / 2 + 0.02), sz * 0.05))
        box("crate-latch", p, (0.22, 0.05, 0.12), M_BARE, bev=0.01, rot=rot)
        p = c + R @ Vector((sx * 0.3, ay * (sy / 2 + 0.012), sz * 0.36))
        box("crate-led", p, (0.1, 0.012, 0.018), emit("crate-led", 12.0), bev=0, rot=rot, group="signs")
    return body


def barrel(loc, r=0.3, h=0.9):
    x, y, z = loc
    cyl("barrel", (x, y, z), (x, y, z + h), r, M_CRATE_D, verts=24, bev=0.03)
    for k in (0.2, 0.5, 0.8):
        cyl("barrel-ring", (x, y, z + h * k - 0.02), (x, y, z + h * k + 0.02), r + 0.012, M_BARE, verts=24)
    cyl("barrel-top", (x, y, z + h - 0.01), (x, y, z + h + 0.03), r * 0.9, M_PAINT_B, verts=24)


RELAY = (-2.6, 17.0)


def build_relay():
    """What we defend: a mast with a core that glows, fed by cables."""
    cx, cy = RELAY
    M_CORE = emit("core", 22.0)
    cyl("relay-base", (cx, cy, 0), (cx, cy, 0.3), 1.15, M_STRUCT, verts=8, bev=0.05, smooth=False)
    cyl("relay-base2", (cx, cy, 0.3), (cx, cy, 0.62), 0.8, M_CRATE_D, verts=8, bev=0.04, smooth=False)
    cyl("relay-base-ring", (cx, cy, 0.18), (cx, cy, 0.24), 1.17, M_PAINT_B, verts=8, smooth=False)
    # Three legs that lean in and hold the core between them.
    for k in range(3):
        a = k * math.tau / 3 + 0.5
        foot = Vector((cx + math.cos(a) * 0.72, cy + math.sin(a) * 0.72, 0.6))
        knee = Vector((cx + math.cos(a) * 0.5, cy + math.sin(a) * 0.5, 2.2))
        head = Vector((cx + math.cos(a) * 0.26, cy + math.sin(a) * 0.26, 3.5))
        cyl("leg", foot, knee, 0.075, M_STRUCT, verts=6, smooth=False)
        cyl("leg", knee, head, 0.055, M_STRUCT, verts=6, smooth=False)
        box("leg-pad", knee, (0.2, 0.2, 0.34), M_CRATE, bev=0.03, rot=(0, 0, a))
        box("leg-lamp", knee + Vector((math.cos(a) * 0.105, math.sin(a) * 0.105, 0)), (0.02, 0.07, 0.2), M_CORE, bev=0, rot=(0, 0, a), group="relay")
    # The core: a column of light in a cage of rings.
    cyl("core", (cx, cy, 0.95), (cx, cy, 2.9), 0.13, M_CORE, verts=20, group="relay")
    for z in (0.8, 1.35, 1.9, 2.45, 3.0):
        cyl("core-ring", (cx, cy, z - 0.035), (cx, cy, z + 0.035), 0.3, M_BARE, verts=24, bev=0.01)
        cyl("core-ring-in", (cx, cy, z - 0.05), (cx, cy, z + 0.05), 0.17, M_CRATE_D, verts=24, bev=0.01)
    # The head with its antennas.
    cyl("head", (cx, cy, 3.45), (cx, cy, 3.9), 0.34, M_CRATE, verts=8, bev=0.04, smooth=False)
    cyl("head-band", (cx, cy, 3.6), (cx, cy, 3.68), 0.35, M_CORE, verts=8, group="relay", smooth=False)
    cyl("mast", (cx, cy, 3.9), (cx, cy, 5.6), 0.035, M_BARE, verts=8)
    cyl("mast2", (cx + 0.2, cy, 3.9), (cx + 0.2, cy, 4.7), 0.02, M_BARE, verts=8)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=28, radius1=0.05, radius2=0.5, depth=0.22)
    dish = mesh_obj("dish", bm, M_PANEL, smooth=True)
    dish.location = (cx - 0.36, cy + 0.1, 4.3)
    dish.rotation_euler = (math.radians(-40), math.radians(-35), 0)
    dish.modifiers.new("solid", "SOLIDIFY").thickness = 0.02
    point("relay-light", (cx, cy - 0.5, 1.9), 2600, "relay", radius=0.25)
    point("relay-light2", (cx, cy, 3.64), 500, "relay", radius=0.3)
    # Cables from the base to a box at the left wall and to a crate.
    for k, end in enumerate(((-17.6, 14.5), (-17.6, 15.2), (-9.5, 24.5))):
        pts = [(cx - 0.9, cy + (k - 1) * 0.3, 0.12)]
        n = 7
        for i in range(1, n):
            s = i / n
            px = cx - 0.9 + (end[0] - cx + 0.9) * s
            py = cy + (end[1] - cy) * s + math.sin(s * 5 + k * 2.1) * (0.9 + 0.4 * k) * (1 - s * 0.6)
            pts.append((px, py, 0.045))
        pts.append((end[0], end[1], 0.045))
        pts.append((end[0], end[1], 0.5))
        tube("cable", pts, 0.045, M_RUBBER)
    box("junction", (-17.9, 14.85, 0.8), (0.5, 1.6, 1.3), M_CRATE_D, bev=0.04, panels=(0.8, 0.012, 0.012))
    box("junction-light", (-17.64, 14.85, 1.2), (0.02, 0.9, 0.05), M_CORE, bev=0, group="relay")


def build_props():
    # Left front: a stack that frames the picture.
    crate((-7.6, 8.2, 0), (2.4, 1.3, 1.25), rz=0.22)
    crate((-7.5, 8.25, 1.27), (1.2, 1.2, 1.1), rz=0.35, dark=True)
    crate((-9.6, 9.4, 0), (1.3, 1.3, 1.3), rz=-0.1, dark=True)
    crate((-5.6, 10.0, 0), (1.1, 1.1, 0.8), rz=0.6)
    barrel((-6.4, 7.0, 0))
    barrel((-5.75, 7.25, 0))
    # Right front: low cover.
    crate((4.4, 11.5, 0), (2.6, 1.2, 1.1), rz=-0.3, dark=True)
    crate((4.9, 11.3, 1.12), (1.0, 0.9, 0.7), rz=-0.1)
    crate((6.9, 12.6, 0), (1.25, 1.25, 1.25), rz=0.45)
    barrel((3.0, 12.6, 0))
    # Middle: around the relay.
    crate((-6.2, 19.5, 0), (1.3, 2.6, 1.3), rz=0.1)
    crate((-6.25, 19.4, 1.32), (1.2, 1.2, 1.0), rz=0.3, dark=True)
    crate((0.9, 21.5, 0), (1.2, 1.2, 0.9), rz=0.5, dark=True)
    crate((-9.5, 25.0, 0), (2.4, 1.3, 1.3), rz=1.4)
    # Containers further back, stacked.
    for (x, y, rz, n) in ((-12.5, 30, 0.05, 2), (-12.3, 37.5, -0.03, 3), (12.6, 33, 0.02, 2), (12.2, 41, -0.06, 3), (-12.8, 44.5, 0.0, 1), (11.6, 27.0, 1.57, 1)):
        for k in range(n):
            crate((x + random.uniform(-0.1, 0.1), y, k * 2.62), (2.5, 6.0, 2.6), rz=rz + random.uniform(-0.02, 0.02), dark=(k + int(y)) % 2 == 0)
    # A gantry crane across the hall, with its hook over the middle.
    yg = 30.0
    box("crane-beam", (0, yg, 11.3), (2 * HALF - 2.6, 1.0, 1.3), M_STRUCT, bev=0.05, panels=(2.4, 0.03, 0.03))
    box("crane-stripe", (0, yg - 0.51, 10.85), (2 * HALF - 2.8, 0.02, 0.3), M_PAINT_B, bev=0)
    for side in (-1, 1):
        box("crane-rail", (side * (HALF - 1.35), (BACK + GATE) / 2, 10.55), (0.5, GATE - BACK - 3, 0.4), M_STRUCT, bev=0.03)
        box("crane-end", (side * (HALF - 1.35), yg, 11.2), (1.3, 2.6, 1.0), M_CRATE_D, bev=0.06)
    box("trolley", (3.5, yg, 10.5), (2.2, 1.6, 0.7), M_CRATE_D, bev=0.06, panels=(0.8, 0.02, 0.02))
    for dx in (-0.4, 0.4):
        cyl("crane-cable", (3.5 + dx, yg, 10.2), (3.5 + dx * 0.3, yg, 6.6), 0.02, M_BARE, verts=6)
    box("hook-block", (3.5, yg, 6.35), (0.7, 0.4, 0.6), M_PAINT_B, bev=0.06)
    box("crane-lamp", (3.5, yg, 10.13), (1.2, 0.6, 0.04), emit("crane-lamp", 30.0), bev=0, group="warn")
    # The rover and the digging robot from NASA, parked on the right.
    nasa = os.path.join(HERE, "nasa")
    load_glb(os.path.join(nasa, "Space_Exploration_Vehicle.glb"), 5.6, (9.8, 22.5, 0.0), rot_z=math.radians(295), lift=0.8)
    load_glb(os.path.join(nasa, "Regolith_Advanced_Surface_Systems_Operations_Robot_RASSOR.glb"), 2.4, (-11.5, 14.0, 0.0), rot_z=math.radians(60), lift=0.7)


def build_outside():
    """The apron, the surface of the moon, a lander, a dish, and the Earth."""
    # The apron with lights along its edge.
    box("apron", (0, GATE + 22, -0.2), (46, 44, 0.4), M_DARKPANEL, bev=0)
    M_PAD = emit("pad-light", 40.0)
    for k in range(6):
        for side in (-1, 1):
            cyl("pad-lamp", (side * 12.0, GATE + 5 + k * 7, 0.2), (side * 12.0, GATE + 5 + k * 7, 0.32), 0.14, M_PAD, group="warn", verts=10)
    # Terrain: a big grid, rolling, with craters, rising to hills far away.
    bm = bmesh.new()
    n = 360
    span = 5200.0
    bmesh.ops.create_grid(bm, x_segments=n, y_segments=n, size=span / 2)
    from mathutils import noise as mn
    cr = [(random.uniform(-900, 900), random.uniform(120, 1700), random.uniform(18, 120)) for _ in range(70)]
    cr += [(random.uniform(-200, 200), random.uniform(60, 400), random.uniform(4, 16)) for _ in range(60)]
    for v in bm.verts:
        # Finer near the gate: squeeze the grid towards it.
        gx, gy = v.co.x / (span / 2), v.co.y / (span / 2)
        x = math.copysign(abs(gx) ** 2.2, gx) * span / 2
        yy = (gy + 1) / 2
        y = GATE + 20 + (yy ** 2.4) * span
        h = 0.0
        d = math.hypot(x, y - GATE)
        p = Vector((x * 0.0022, y * 0.0022, 0.3))
        hills = mn.fractal(p, 1.0, 2.0, 6, noise_basis="PERLIN_ORIGINAL")
        ridge = mn.hetero_terrain(Vector((x * 0.0011, y * 0.0011, 4.0)), 1.0, 2.0, 5, 0.6)
        rise = min(1.0, max(0.0, (d - 180) / 1000)) ** 1.4
        h += hills * 14 * min(1, d / 300) + ridge * 120 * rise
        h += mn.fractal(Vector((x * 0.03, y * 0.03, 1.0)), 1.0, 2.0, 4) * 0.7 * min(1, max(0, (d - 40) / 100))
        for cx, cy, r in cr:
            q = math.hypot(x - cx, y - cy) / r
            if q < 1.6:
                bowl = (q * q - 1) * 0.22 * r if q < 1 else 0.0
                rim = 0.07 * r * math.exp(-((q - 1.02) / 0.16) ** 2)
                h += (bowl + rim) * min(1, max(0, (d - 70) / 80))
        near = min(1.0, max(0.0, (d - 45) / 60))
        v.co = (x, y, h * near - 0.25 - 0.5 * near)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    M_REG = pbr("regolith", base=0.2, rough=(0.85, 1.0), tex="smooth_concrete_floor", scale=0.08, bump=1.0, var=0.5, ao=0)
    mesh_obj("terrain", bm, M_REG, smooth=True)
    # Boulders.
    for _ in range(140):
        x, y = random.uniform(-160, 160), random.uniform(GATE + 50, GATE + 500)
        r = random.uniform(0.3, 2.2) * (1 + (y - GATE) / 300)
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
        for v in bm.verts:
            v.co *= 1 + mn.noise(v.co * 0.9 / r + Vector((x, y, 0))) * 0.35
            v.co.z *= 0.6
        ob = mesh_obj("rock", bm, M_REG, smooth=True)
        ob.location = (x, y, -0.5)
    nasa = os.path.join(HERE, "nasa")
    load_glb(os.path.join(nasa, "Apollo_Lunar_Module.glb"), 7.0, (-7.5, GATE + 62, -0.45), rot_z=math.radians(35), axis="z", lift=0.9)
    load_glb(os.path.join(nasa, "Deep_Space_Network_34-meter.glb"), 40.0, (150, GATE + 620, 6.0), rot_z=math.radians(-50), axis="z", lift=0.9)
    # The Earth: lights the hall and shows in the floor, but the camera gets it as its own picture.
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=EARTH_R)
    earth = mesh_obj("earth", bm, emit("earth", 5.0), smooth=True)
    earth.location = EARTH
    earth.lightgroup = "sky"
    earth.visible_camera = False


EARTH_DIST = 3000.0
EARTH_EL, EARTH_AZ = math.radians(7.4), math.radians(-3.2)
EARTH_R = EARTH_DIST * math.tan(math.radians(1.75))
CAM = Vector((0.9, 0.0, 1.66))
EARTH = CAM + Vector((math.sin(EARTH_AZ) * math.cos(EARTH_EL), math.cos(EARTH_AZ) * math.cos(EARTH_EL), math.sin(EARTH_EL))) * EARTH_DIST


# Where the cannon sits in front of us, and where it points.
WRIST = CAM + Vector((0.235, 0.4, -0.262))
AIM = (CAM + Vector((-0.2, 9.0, 0.32)) - WRIST).normalized()
MUZZLE = WRIST + AIM * 0.84
DRONE_AT = Vector((0.4, 13.0, 3.4))
HERO = os.environ.get("HERO")


def build_lights():
    # The sun, low and from the left behind the gate, so it rakes over the floor towards us.
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 9.0
    sun.angle = math.radians(1.2)
    ob = link(bpy.data.objects.new("sun", sun))
    el, az = math.radians(10.5), math.radians(-13.0)
    to_sun = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
    ob.rotation_euler = to_sun.to_track_quat("Z", "Y").to_euler()
    ob.lightgroup = "sun"
    # Earthshine: weak, broad, from where the Earth stands.
    es = bpy.data.lights.new("earthshine", "SUN")
    es.energy = 0.55
    es.angle = math.radians(9)
    ob = link(bpy.data.objects.new("earthshine", es))
    ob.rotation_euler = (EARTH - CAM).normalized().to_track_quat("Z", "Y").to_euler()
    ob.lightgroup = "sky"
    # A soft glow of the sky in the opening, as if the field in the gate scattered it.
    area("gate-glow", (0, GATE + 1.5, GATE_TOP / 2), (2 * GATE_HALF, GATE_TOP), 9000, "sky", rot=(math.pi / 2, 0, 0)).visible_camera = False
    # The flash of our own cannon, low on the right in front of us.
    point("flash", MUZZLE + AIM * 0.3, 9000, "flash", radius=0.14)


def build_floor_clutter():
    """Hoses and hatches near where we stand."""
    for k, (x0, x1) in enumerate(((-17.5, -6.5), (-17.5, -4.5))):
        pts = []
        n = 12
        for i in range(n + 1):
            t = i / n
            pts.append((x0 + (x1 - x0) * t, 3.4 + k * 1.3 + math.sin(t * 7 + k) * 0.5 * (1 - t) + t * (2.4 - k * 3.2), 0.04))
        tube("hose", pts, 0.04, M_RUBBER)
    for (x, y) in ((-3.2, 5.2), (5.6, 17.0), (-10.5, 21.0), (2.0, 30.0)):
        box("hatch", (x, y, 0.012), (1.5, 1.5, 0.03), M_BARE, bev=0.008, panels=(0.75, 0.02, 0.01))
        box("hatch-rim", (x, y, 0.004), (1.8, 1.8, 0.02), M_PAINT_B, bev=0)
    barrel((-4.6, 4.3, 0), 0.24, 0.6)


def build_air():
    """A little dust in the hall, so light gets beams."""
    ob = box("air", (0, (BACK + GATE) / 2, ROOF / 2), (2 * HALF - 0.6, GATE - BACK - 0.6, ROOF - 0.4), None, bev=0)
    m = bpy.data.materials.new("air")
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.remove(N["Principled BSDF"])
    v = N.new("ShaderNodeVolumeScatter")
    v.inputs["Density"].default_value = 0.0011
    v.inputs["Anisotropy"].default_value = 0.35
    v.inputs["Color"].default_value = gray(0.9)
    L.new(v.outputs[0], N["Material Output"].inputs["Volume"])
    ob.data.materials.append(m)
    ob.visible_shadow = False


def build_door():
    """The gate, closed. Rendered on its own, for the end of a round."""
    for k in range(16):
        z = 0.36 + k * 0.72
        box("door-seg", (0, GATE + 0.1, z), (2 * GATE_HALF, 0.35, 0.66), M_BARE, bev=0.04)
        if k % 4 == 1:
            box("door-rib", (0, GATE - 0.1, z), (2 * GATE_HALF, 0.1, 0.2), M_STRUCT, bev=0.02)
    for x in (-8.5, 0, 8.5):
        box("door-post", (x, GATE - 0.12, GATE_TOP / 2), (0.4, 0.14, GATE_TOP), M_STRUCT, bev=0.03)
    for x in (-4.25, 4.25):
        t = text("door-no", "07", (x, GATE - 0.09, 5.4), 3.0, M_PAINT_A, rot=(math.pi / 2, 0, 0), extrude=0.005)
    x = -GATE_HALF
    while x < GATE_HALF:
        bm = bmesh.new()
        vs = [bm.verts.new(p) for p in ((x, GATE - 0.08, 0.1), (x + 0.6, GATE - 0.08, 0.1), (x + 1.3, GATE - 0.08, 1.1), (x + 0.7, GATE - 0.08, 1.1))]
        bm.faces.new(vs)
        mesh_obj("door-hazard", bm, M_PAINT_B)
        x += 1.2


build_floor()
build_ribs()
build_shell()
wall_modules()
build_gate()
build_relay()
markings()
build_props()
build_outside()
build_floor_clutter()
build_lights()
if not os.environ.get('NOAIR'):
    build_air()
if DOOR:
    build_door()

if HERO:
    # The hall only lights and mirrors; the camera sees nothing but the hero.
    set_coll = bpy.data.collections.new("set")
    scene.collection.children.link(set_coll)
    for ob in list(scene.collection.objects):
        scene.collection.objects.unlink(ob)
        set_coll.objects.link(ob)
    hero = bpy.data.collections.new("hero")
    scene.collection.children.link(hero)
    vl.layer_collection.children["set"].indirect_only = True
    scene.render.film_transparent = True
    if HERO == "cannon":
        import cannon
        root = cannon.build_cannon(hero)
        root.location = WRIST
        root.rotation_euler = AIM.to_track_quat("Y", "Z").to_euler()
        root.rotation_euler.rotate_axis("Y", math.radians(-14))
    else:
        import drones
        root = drones.BUILD[HERO](hero)
        root.location = DRONE_AT
        root.rotation_euler = (DRONE_AT - CAM).normalized().to_track_quat("Y", "Z").to_euler()
        if HERO == "stinger":
            root.rotation_euler.rotate_axis("X", math.radians(-26))

# ---- camera -----------------------------------------------------------------
cam = bpy.data.cameras.new("cam")
cam.sensor_width = 36
cam.lens = 21.5
cam.shift_y = 0.045
cam.clip_end = 20000
co = link(bpy.data.objects.new("cam", cam))
co.location = CAM
co.rotation_euler = (math.radians(90), 0, math.radians(-0.8))
scene.camera = co
if HERO and HERO != "cannon":
    center = DRONE_AT + Vector((0, 0, {"stinger": -0.12, "warden": 0.0, "lancer": 0.17}[HERO]))
    co.rotation_euler = (center - CAM).normalized().to_track_quat("-Z", "Y").to_euler()
    cam.shift_y = 0
    cam.lens = 18 / ({"stinger": 1.2, "warden": 1.2, "lancer": 1.45}[HERO] / (center - CAM).length)

# ---- render -----------------------------------------------------------------
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = 1920, 1200, SCALE
if HERO and HERO != "cannon":
    r.resolution_x = r.resolution_y = 384
if os.environ.get("BORDER"):
    r.use_border = r.use_crop_to_border = True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = map(float, os.environ["BORDER"].split(","))
c = scene.cycles
c.samples = SAMPLES
c.use_adaptive_sampling = True
c.adaptive_threshold = 0.01
c.max_bounces = 8
c.diffuse_bounces = 4
c.glossy_bounces = 4
c.volume_bounces = 1
c.transmission_bounces = 4
c.sample_clamp_indirect = 8.0
c.sample_clamp_direct = 0.0
c.caustics_reflective = False
c.caustics_refractive = False
c.use_denoising = True
c.denoiser = "OPENIMAGEDENOISE"
c.volume_step_rate = 1.0
vl.use_pass_mist = True
vl.cycles.denoising_store_passes = True
scene.world.mist_settings.start = 0
scene.world.mist_settings.depth = 5000
scene.world.mist_settings.falloff = "LINEAR"
for name in ("paintA", "paintB"):
    a = vl.aovs.add()
    a.name = name
    a.type = "VALUE"

out = os.path.join(HERE, "out")
os.makedirs(out, exist_ok=True)
if OUT == "preview":
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = float(os.environ.get("EXPOSURE", "0"))
    r.image_settings.file_format = "PNG"
    r.filepath = os.path.join(out, "preview.png")
    only = os.environ.get("ONLY")
    if only:
        for ob in scene.objects:
            if ob.type == "LIGHT" or ob.lightgroup:
                if ob.lightgroup not in only.split(","):
                    ob.hide_render = True
    bpy.ops.render.render(write_still=True)
else:
    # Every group is denoised on its own and goes into one EXR.
    scene.use_nodes = True
    nt = scene.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    rl = nt.nodes.new("CompositorNodeRLayers")
    fo = nt.nodes.new("CompositorNodeOutputFile")
    fo.format.file_format = "OPEN_EXR_MULTILAYER"
    fo.format.color_depth = "16"
    fo.format.exr_codec = "ZIP"
    fo.base_path = os.path.join(out, OUT)
    fo.file_slots.clear()
    for g in GROUPS:
        dn = nt.nodes.new("CompositorNodeDenoise")
        dn.prefilter = "ACCURATE"
        nt.links.new(rl.outputs["Combined_" + g], dn.inputs["Image"])
        nt.links.new(rl.outputs["Denoising Normal"], dn.inputs["Normal"])
        nt.links.new(rl.outputs["Denoising Albedo"], dn.inputs["Albedo"])
        fo.file_slots.new(g)
        nt.links.new(dn.outputs[0], fo.inputs[g])
    for name in ("Mist", "paintA", "paintB") + (("Alpha",) if HERO else ()):
        fo.file_slots.new(name)
        nt.links.new(rl.outputs[name], fo.inputs[name])
    r.image_settings.file_format = "PNG"
    r.filepath = os.path.join(out, OUT + "-all.png")
    bpy.ops.render.render(write_still=True)
print("DONE", OUT)
