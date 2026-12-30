"""The arm cannon. Local axes: +Y along the barrel, +Z up, origin at the wrist."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler
from lib import *


def build_cannon(coll, barrel="rail", cell="mk2", optic="frame"):
    root = bpy.data.objects.new("cannon", None)
    coll.objects.link(root)
    DARK = pbr("gun-dark", base=0.045, metallic=0.85, rough=(0.22, 0.5), scale=5.0, bump=0.12, var=0.5, ao=0.5)
    MID = pbr("gun-mid", base=0.2, metallic=0.6, rough=(0.25, 0.55), scale=4.0, bump=0.15, var=0.5, ao=0.5)
    ARMOR = pbr("gun-armor", base=0.36, metallic=0.0, rough=(0.28, 0.5), scale=3.0, bump=0.12, var=0.4, ao=0.55, coat=0.35)
    STEEL = pbr("gun-steel", base=0.65, metallic=1.0, rough=(0.12, 0.35), tex="metal_plate_02", scale=6.0, bump=0.05, var=0.25, ao=0.5)
    RUB = pbr("gun-rubber", base=0.02, rough=(0.55, 0.7), tex=None, ao=0.4)
    PAINT = pbr("gun-paint", base=0.5, rough=(0.3, 0.5), scale=4.0, bump=0.1, var=0.4, ao=0.5, aov="paintA", coat=0.3)
    HEAT = emit("gun-heat", 8.0, aov="heat")
    SCREEN = emit("gun-screen", 4.0, aov="heat")

    def P(ob, group=None):
        ob.parent = root
        if group:
            ob.lightgroup = group
        return ob

    def B(name, loc, size, mat, bev=0.004, rot=(0, 0, 0), panels=None, group=None):
        return P(box(name, loc, size, mat, bev=bev, rot=rot, panels=panels, coll=coll), group)

    def C(name, p0, p1, r, mat, verts=24, bev=0.0, group=None, smooth=True):
        return P(cyl(name, p0, p1, r, mat, verts=verts, bev=bev, coll=coll, smooth=smooth), group)

    # --- the cuff of the suit: plates over a ribbed sleeve
    C("sleeve", (0, -0.4, -0.008), (0, -0.07, 0), 0.066, RUB, verts=32)
    for k in range(6):
        y = -0.39 + k * 0.028
        C("sleeve-rib", (0, y, -0.008), (0, y + 0.014, -0.008), 0.0705, RUB, verts=32, bev=0.003)
    # Armor shells: a segment of a tube, thickened.
    def shell(name, y0, y1, r, a0, a1, mat, thick=0.012):
        bm = bmesh.new()
        n = 18
        ring0, ring1 = [], []
        for i in range(n + 1):
            a = math.radians(a0 + (a1 - a0) * i / n)
            ring0.append(bm.verts.new((math.sin(a) * r, y0, math.cos(a) * r)))
            ring1.append(bm.verts.new((math.sin(a) * r * 0.96, y1, math.cos(a) * r * 0.96)))
        for i in range(n):
            bm.faces.new((ring0[i], ring0[i + 1], ring1[i + 1], ring1[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ob = mesh_obj(name, bm, mat, smooth=True, coll=coll)
        s = ob.modifiers.new("solid", "SOLIDIFY")
        s.thickness = thick
        s.offset = 1
        bevel(ob, 0.003, 2, 50)
        return P(ob)

    shell("cuff-top", -0.36, -0.2, 0.08, -100, 100, ARMOR)
    shell("cuff-top2", -0.235, -0.085, 0.09, -118, 118, ARMOR, 0.014)
    shell("cuff-under", -0.34, -0.1, 0.08, 125, 235, DARK)
    for y in (-0.3, -0.255):
        C("cuff-groove", (0, y, 0), (0, y + 0.005, 0), 0.0935, RUB, verts=32)
    B("cuff-stripe", (0, -0.17, 0.0985), (0.05, 0.1, 0.004), PAINT, bev=0.001)
    for sx in (-1, 1):
        C("cuff-bolt", (sx * 0.085, -0.17, 0.03), (sx * 0.1, -0.17, 0.03), 0.014, STEEL, verts=6, bev=0.002, smooth=False)
    C("collar", (0, -0.085, 0), (0, -0.03, 0), 0.085, DARK, verts=32, bev=0.006)
    C("collar-ring", (0, -0.06, 0), (0, -0.045, 0), 0.089, STEEL, verts=32, bev=0.002)

    # --- the housing: a long body with cut corners
    def hull(name, y0, y1, w, h, cut, mat, zoff=0.0, taper=1.0, bev=0.004, slant=0.0, slant0=0.0):
        bm = bmesh.new()
        prof = [(-w / 2 + cut, h / 2), (w / 2 - cut, h / 2), (w / 2, h / 2 - cut), (w / 2, -h / 2 + cut),
                (w / 2 - cut, -h / 2), (-w / 2 + cut, -h / 2), (-w / 2, -h / 2 + cut), (-w / 2, h / 2 - cut)]
        a = [bm.verts.new((x, y0 + z * slant0, z + zoff)) for x, z in prof]
        b = [bm.verts.new((x * taper, y1 + z * slant, z * taper + zoff)) for x, z in prof]
        for i in range(8):
            bm.faces.new((a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i]))
        bm.faces.new(a)
        bm.faces.new(b[::-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ob = mesh_obj(name, bm, mat, coll=coll)
        if bev:
            bevel(ob, bev, 2, 30)
        return P(ob)

    hull("body", -0.03, 0.36, 0.15, 0.165, 0.035, DARK)
    hull("body-front", 0.36, 0.44, 0.15, 0.165, 0.035, MID, taper=0.78)
    # Top plate in armor, with the rail on it.
    hull("top-plate", -0.01, 0.34, 0.1, 0.02, 0.006, ARMOR, zoff=0.09, bev=0.002)
    B("top-stripe", (0.032, 0.2, 0.1005), (0.012, 0.22, 0.002), PAINT, bev=0.0005)
    B("rail-base", (-0.012, 0.19, 0.1035), (0.03, 0.27, 0.008), DARK, bev=0.002)
    for k in range(5):
        B("rail-slot", (-0.012, 0.09 + k * 0.05, 0.1078), (0.018, 0.03, 0.002), RUB, bev=0.0005)
    # A small display at the back, flush with the plate.
    B("display-frame", (0.0, 0.022, 0.1012), (0.07, 0.036, 0.004), DARK, bev=0.001)
    B("display", (0.0, 0.022, 0.1036), (0.06, 0.026, 0.0008), SCREEN, bev=0, group="heat")
    # Heat sinks on both sides: fins in a recess, with a glow behind them.
    for sx in (-1, 1):
        B("sink-recess", (sx * 0.0745, 0.17, 0.0), (0.006, 0.26, 0.085), RUB, bev=0.001)
        B("sink-glow", (sx * 0.0765, 0.17, 0.0), (0.002, 0.25, 0.07), HEAT, bev=0, group="heat")
        for k in range(13):
            B("fin", (sx * 0.081, 0.055 + k * 0.0195, 0.0), (0.014, 0.006, 0.08), STEEL, bev=0.0012, rot=(0, 0, sx * -0.35))
        B("sink-frame-t", (sx * 0.079, 0.17, 0.047), (0.012, 0.275, 0.01), MID, bev=0.002)
        B("sink-frame-b", (sx * 0.079, 0.17, -0.047), (0.012, 0.275, 0.01), MID, bev=0.002)
        for y in (0.01, 0.33):
            C("side-bolt", (sx * 0.074, y, 0.05), (sx * 0.0795, y, 0.05), 0.007, STEEL, verts=6, smooth=False)
            C("side-bolt", (sx * 0.074, y, -0.05), (sx * 0.0795, y, -0.05), 0.007, STEEL, verts=6, smooth=False)
    # --- the barrel: three kinds
    T40 = math.tan(math.radians(40))
    if barrel == "rail":
        # --- the barrel: a long upper blade, a shorter lower one, and a rod with coils between them
        hull("blade-top", 0.40, 0.97, 0.056, 0.04, 0.011, DARK, zoff=0.05, taper=0.8, slant=T40)
        hull("blade-low", 0.40, 0.76, 0.05, 0.034, 0.009, DARK, zoff=-0.047, taper=0.86, slant=T40)
        B("blade-plate", (0, 0.64, 0.0725), (0.03, 0.42, 0.006), ARMOR, bev=0.0015)
        B("blade-line", (0.0, 0.66, 0.0762), (0.006, 0.3, 0.0015), PAINT, bev=0)
        for sx in (-1, 1):
            for k in range(6):
                B("blade-vent", (sx * 0.0265, 0.52 + k * 0.05, 0.05), (0.004, 0.03, 0.012), RUB, bev=0.001)
            # Cheek plates at the root of the barrel, cut at the angle of the logo.
            hull("cheek", 0.41, 0.6, 0.012, 0.09, 0.004, ARMOR, zoff=0.0, bev=0.002, slant=-T40 * 0.9).location.x = sx * 0.037
        for k in range(3):
            B("low-slot", (0, 0.5 + k * 0.08, -0.0645), (0.052, 0.035, 0.004), STEEL, bev=0.001)
        C("rod", (0, 0.38, 0), (0, 0.8, 0), 0.0105, STEEL, verts=20)
        C("rod-glow", (0, 0.44, 0), (0, 0.79, 0), 0.0112, HEAT, verts=20, group="heat")
        for k in range(5):
            y = 0.5 + k * 0.058
            C("coil", (0, y, 0), (0, y + 0.03, 0), 0.024, MID, verts=24, bev=0.004)
            C("coil-in", (0, y + 0.006, 0), (0, y + 0.024, 0), 0.0248, STEEL, verts=24)
        B("brace", (0, 0.455, 0), (0.058, 0.022, 0.13), MID, bev=0.005)
        B("brace2", (0, 0.775, 0.012), (0.04, 0.014, 0.1), MID, bev=0.004, rot=(math.radians(-40), 0, 0))
        C("emitter", (0, 0.79, 0), (0, 0.835, 0), 0.016, STEEL, verts=20, bev=0.003)
        C("emitter-glow", (0, 0.834, 0), (0, 0.837, 0), 0.011, HEAT, verts=20, group="heat")

    elif barrel == "twin":
        # Two coils above each other in a short cage: faster, lighter.
        hull("twin-shroud", 0.40, 0.56, 0.06, 0.15, 0.02, DARK, taper=0.9, slant=T40 * 0.4)
        B("twin-plate", (0, 0.48, 0.0765), (0.034, 0.12, 0.006), ARMOR, bev=0.0015)
        for zc in (0.036, -0.036):
            C("twin-rod", (0, 0.5, zc), (0, 0.84, zc), 0.009, STEEL, verts=20)
            C("twin-glow", (0, 0.56, zc), (0, 0.83, zc), 0.0096, HEAT, verts=20, group="heat")
            for k in range(6):
                y = 0.585 + k * 0.04
                C("twin-coil", (0, y, zc), (0, y + 0.02, zc), 0.021, MID, verts=24, bev=0.003)
            C("twin-tip", (0, 0.835, zc), (0, 0.875, zc), 0.015, STEEL, verts=20, bev=0.003)
            C("twin-tip-glow", (0, 0.874, zc), (0, 0.877, zc), 0.01, HEAT, verts=20, group="heat")
        for y in (0.575, 0.83):
            B("twin-brace", (0, y, 0), (0.03, 0.012, 0.125), MID, bev=0.004)
        B("twin-spine", (0, 0.7, 0), (0.008, 0.26, 0.012), DARK, bev=0.002)
    else:
        # One long lance: a heavy tube with collars and a slit of light.
        hull("lance-root", 0.40, 0.55, 0.075, 0.12, 0.022, DARK, taper=0.72, slant=-T40 * 0.5)
        hull("lance", 0.52, 0.99, 0.05, 0.05, 0.014, MID, taper=0.62)
        B("lance-plate", (0, 0.66, 0.0235), (0.02, 0.24, 0.006), ARMOR, bev=0.0015, rot=(math.radians(-1.2), 0, 0))
        for sx in (-1, 1):
            B("lance-slit", (sx * 0.0215, 0.74, 0.0), (0.003, 0.36, 0.008), HEAT, bev=0, group="heat", rot=(0, 0, sx * math.radians(1.1)))
        for y, r in ((0.58, 0.036), (0.71, 0.032), (0.84, 0.028)):
            C("lance-collar", (0, y, 0), (0, y + 0.022, 0), r, DARK, verts=8, bev=0.004, smooth=False)
        C("lance-brake", (0, 0.955, 0), (0, 1.0, 0), 0.026, STEEL, verts=8, bev=0.004, smooth=False)
        C("lance-glow", (0, 0.999, 0), (0, 1.002, 0), 0.013, HEAT, verts=20, group="heat")
        B("lance-fin", (0, 0.5, -0.07), (0.012, 0.16, 0.05), DARK, bev=0.003, rot=(math.radians(18), 0, 0))
    text("mark", "R7", (-0.0755, 0.385, 0.045), 0.028, PAINT, rot=(math.pi / 2, 0, -math.pi / 2), extrude=0.0005, coll=coll).parent = root

    # --- what hangs on it
    if cell == "mk2":
        C("cell", (0, 0.03, -0.115), (0, 0.33, -0.115), 0.036, MID, verts=28, bev=0.006)
        C("cell-cap", (0, 0.33, -0.115), (0, 0.36, -0.115), 0.03, STEEL, verts=28, bev=0.004)
        C("cell-band", (0, 0.14, -0.115), (0, 0.19, -0.115), 0.0368, PAINT, verts=28)
        C("cell-glow", (0, 0.06, -0.115), (0, 0.075, -0.115), 0.0366, HEAT, verts=28, group="heat")
        for y in (0.05, 0.3):
            B("cell-clamp", (0, y, -0.095), (0.05, 0.022, 0.05), DARK, bev=0.004)
    elif cell == "deep":
        # A fat drum across the body.
        C("drum", (-0.05, 0.19, -0.135), (0.05, 0.19, -0.135), 0.085, MID, verts=40, bev=0.008)
        C("drum-rim", (-0.054, 0.19, -0.135), (0.054, 0.19, -0.135), 0.07, DARK, verts=40, bev=0.004)
        C("drum-hub", (-0.058, 0.19, -0.135), (0.058, 0.19, -0.135), 0.03, STEEL, verts=24, bev=0.004)
        C("drum-glow", (-0.0565, 0.19, -0.135), (0.0565, 0.19, -0.135), 0.052, HEAT, verts=40, group="heat")
        C("drum-face", (-0.057, 0.19, -0.135), (0.057, 0.19, -0.135), 0.047, DARK, verts=40)
        C("drum-band", (-0.02, 0.19, -0.135), (0.02, 0.19, -0.135), 0.0858, PAINT, verts=40)
        B("drum-neck", (0, 0.19, -0.075), (0.07, 0.11, 0.04), DARK, bev=0.006)
    else:
        # A slim clip that hangs at an angle.
        B("clip", (0, 0.2, -0.125), (0.034, 0.075, 0.13), MID, bev=0.006, rot=(math.radians(-18), 0, 0))
        B("clip-band", (0, 0.213, -0.165), (0.0352, 0.076, 0.016), PAINT, bev=0.001, rot=(math.radians(-18), 0, 0))
        B("clip-glow", (0, 0.19, -0.1), (0.0356, 0.012, 0.05), HEAT, bev=0, rot=(math.radians(-18), 0, 0), group="heat")
        B("clip-well", (0, 0.185, -0.082), (0.05, 0.1, 0.03), DARK, bev=0.005)
        B("clip-foot", (0, 0.222, -0.19), (0.04, 0.085, 0.012), STEEL, bev=0.003, rot=(math.radians(-18), 0, 0))
    if optic == "frame":
        # An open frame with a pane of glass, low on the rail.
        B("sight-foot", (-0.012, 0.2, 0.119), (0.03, 0.05, 0.01), DARK, bev=0.002)
        for sx in (-1, 1):
            B("sight-post", (-0.012 + sx * 0.019, 0.2, 0.139), (0.004, 0.012, 0.034), DARK, bev=0.001)
        B("sight-top", (-0.012, 0.2, 0.157), (0.042, 0.012, 0.004), DARK, bev=0.001)
        B("sight-dot", (-0.012, 0.2, 0.139), (0.003, 0.001, 0.003), SCREEN, bev=0, group="heat")
    elif optic == "prism":
        # A block of glass in a hood.
        B("prism-foot", (-0.012, 0.19, 0.119), (0.034, 0.09, 0.01), DARK, bev=0.002)
        hull("prism-hood", 0.145, 0.24, 0.05, 0.05, 0.012, MID, zoff=0.148, slant=T40 * 0.6, slant0=T40 * 0.6, bev=0.003).location.x = -0.012
        B("prism-glass", (-0.012, 0.19, 0.148), (0.052, 0.05, 0.026), SCREEN, bev=0, group="heat", rot=(math.radians(-31), 0, 0))
        B("prism-top", (-0.012, 0.2, 0.177), (0.03, 0.06, 0.006), ARMOR, bev=0.0015)
    else:
        # A rangefinder with two eyes, one above the other.
        B("range-foot", (-0.012, 0.2, 0.119), (0.03, 0.12, 0.01), DARK, bev=0.002)
        B("range-body", (-0.012, 0.21, 0.152), (0.036, 0.1, 0.058), DARK, bev=0.006)
        for zc, r, y0 in ((0.166, 0.0125, 0.125), (0.138, 0.0095, 0.14)):
            C("range-eye", (-0.012, y0, zc), (-0.012, 0.29, zc), r, MID, verts=20, bev=0.002)
            C("range-glass", (-0.012, 0.2895, zc), (-0.012, 0.2915, zc), r * 0.8, SCREEN, verts=20, group="heat")
            C("range-back", (-0.012, y0 - 0.002, zc), (-0.012, y0, zc), r * 0.75, SCREEN, verts=20, group="heat")
        B("range-plate", (-0.031, 0.21, 0.152), (0.003, 0.07, 0.03), PAINT, bev=0)
        B("range-plate2", (0.007, 0.21, 0.152), (0.003, 0.07, 0.03), PAINT, bev=0)
    # Hoses from the cuff into the housing.
    for sx, zz in ((1, -0.05), (-1, -0.055), (1, 0.02)):
        pts = [(sx * 0.06, -0.3, zz), (sx * 0.095, -0.2, zz - 0.01), (sx * 0.1, -0.1, zz), (sx * 0.085, -0.035, zz + 0.005), (sx * 0.07, 0.0, zz + 0.005)]
        ob = tube("hose", pts, 0.0085, RUB, coll=coll)
        P(ob)
    return root
