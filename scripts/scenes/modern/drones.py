"""Three drones. Local axes: they look along -Y (at us), +Z is up. About 2 m across."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler
from lib import *


def _mats():
    return dict(
        DARK=pbr("drone-dark", base=0.035, metallic=0.9, rough=(0.16, 0.42), scale=2.2, bump=0.1, var=0.5, ao=0.6),
        PLATE=pbr("drone-plate", base=0.2, metallic=0.3, rough=(0.2, 0.45), scale=1.8, bump=0.12, var=0.5, ao=0.6, coat=0.5),
        STEEL=pbr("drone-steel", base=0.6, metallic=1.0, rough=(0.1, 0.3), tex="metal_plate_02", scale=3.0, bump=0.05, var=0.25, ao=0.5),
        PAINT=pbr("drone-paint", base=0.45, rough=(0.3, 0.5), scale=2.0, bump=0.1, var=0.4, ao=0.5, aov="paintA", coat=0.3),
        EYE=emit("drone-eye", 30.0, aov="eye"),
        GLOW=emit("drone-glow", 8.0, aov="eye"),
    )


def blade(name, pts, thick, mat, coll, subdiv=0):
    """A flat blade through points (a closed outline), thickened and sharpened."""
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in pts]
    bm.faces.new(vs)
    ob = mesh_obj(name, bm, mat, coll=coll)
    s = ob.modifiers.new("solid", "SOLIDIFY")
    s.thickness = thick
    s.offset = 0
    b = bevel(ob, thick * 0.45, 2, 40)
    return ob


def lathe(name, profile, mat, coll, segments=40, axis="Y", smooth=True):
    """Turns a profile of (radius, height) around an axis."""
    bm = bmesh.new()
    rings = []
    for r, h in profile:
        ring = []
        for i in range(segments):
            a = i / segments * math.tau
            if axis == "Y":
                ring.append(bm.verts.new((math.cos(a) * r, h, math.sin(a) * r)))
            else:
                ring.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, h)))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(segments):
            bm.faces.new((a[i], a[(i + 1) % segments], b[(i + 1) % segments], b[i]))
    bmesh.ops.contextual_create(bm, geom=rings[0])
    bmesh.ops.contextual_create(bm, geom=rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = mesh_obj(name, bm, mat, smooth=smooth, coll=coll)
    return ob


def build_stinger(coll):
    """Fast and thin: a wasp with blades for wings."""
    M = _mats()
    root = bpy.data.objects.new("stinger", None)
    coll.objects.link(root)

    def P(ob, group=None):
        ob.parent = root
        if group:
            ob.lightgroup = group
        return ob

    # Body: a long drop, nose to us.
    prof = [(0.0, -0.78), (0.05, -0.74), (0.11, -0.6), (0.17, -0.35), (0.2, -0.05), (0.19, 0.25), (0.14, 0.6), (0.07, 0.95), (0.0, 1.25)]
    body = P(lathe("body", prof, M["DARK"], coll))
    body.scale = (1.0, 1.0, 0.78)
    # A plate over its back, and the visor.
    prof2 = [(0.0, -0.5), (0.13, -0.42), (0.205, -0.1), (0.2, 0.22), (0.15, 0.5), (0.0, 0.62)]
    back = P(lathe("back", prof2, M["PLATE"], coll))
    back.scale = (1.02, 1.0, 0.5)
    back.location = (0, 0, 0.075)
    P(box("visor", (0, -0.63, 0.012), (0.2, 0.1, 0.03), M["EYE"], bev=0.004, coll=coll), "eye")
    P(box("brow", (0, -0.6, 0.05), (0.26, 0.2, 0.04), M["PLATE"], bev=0.012, rot=(math.radians(14), 0, 0), coll=coll))
    P(box("jaw", (0, -0.6, -0.03), (0.22, 0.2, 0.03), M["DARK"], bev=0.01, rot=(math.radians(-10), 0, 0), coll=coll))
    for sx in (-1, 1):
        # Main wings: swept forward and hanging, like a bird about to strike.
        pts = [(sx * 0.16, 0.15, 0.04), (sx * 0.3, -0.12, 0.02), (sx * 1.02, -0.5, -0.42), (sx * 1.06, -0.36, -0.44), (sx * 0.62, 0.22, -0.14), (sx * 0.2, 0.42, 0.03)]
        P(blade("wing", pts, 0.028, M["DARK"], coll))
        pts = [(sx * 0.24, 0.02, 0.045), (sx * 0.34, -0.08, 0.036), (sx * 0.84, -0.36, -0.29), (sx * 0.6, 0.06, -0.12)]
        P(blade("wing-plate", pts, 0.012, M["PLATE"], coll)).location.z += 0.012
        pts = [(sx * 0.4, -0.115, 0.012), (sx * 0.94, -0.435, -0.355), (sx * 0.95, -0.41, -0.36), (sx * 0.42, -0.085, 0.012)]
        P(blade("wing-edge", pts, 0.008, M["GLOW"], coll), "eye").location.z += 0.02
        # Small upper fins.
        pts = [(sx * 0.1, 0.5, 0.08), (sx * 0.5, 0.95, 0.42), (sx * 0.52, 1.05, 0.44), (sx * 0.12, 0.8, 0.07)]
        P(blade("fin", pts, 0.02, M["DARK"], coll))
        pts = [(sx * 0.2, 0.66, 0.162), (sx * 0.44, 0.92, 0.37), (sx * 0.445, 0.95, 0.375), (sx * 0.2, 0.7, 0.162)]
        P(blade("fin-mark", pts, 0.022, M["PAINT"], coll))
        # Engines at the shoulders.
        P(cyl("engine", (sx * 0.24, -0.02, -0.07), (sx * 0.24, 0.5, -0.05), 0.065, M["STEEL"], verts=20, bev=0.008, coll=coll))
        P(cyl("engine-in", (sx * 0.24, -0.03, -0.07), (sx * 0.24, -0.02, -0.07), 0.045, M["GLOW"], verts=20, coll=coll), "eye")
        P(box("cheek-eye", (sx * 0.125, -0.6, 0.014), (0.02, 0.1, 0.016), M["EYE"], bev=0.002, rot=(0, 0, sx * 0.5), coll=coll), "eye")
    # The sting below.
    P(cyl("sting", (0, -0.7, -0.17), (0, 0.2, -0.15), 0.035, M["STEEL"], verts=16, bev=0.004, coll=coll))
    P(cyl("sting-shroud", (0, -0.45, -0.168), (0, 0.15, -0.152), 0.05, M["DARK"], verts=8, bev=0.006, smooth=False, coll=coll))
    P(cyl("sting-tip", (0, -0.705, -0.17), (0, -0.7, -0.17), 0.022, M["GLOW"], verts=16, coll=coll), "eye")
    P(box("sting-mount", (0, -0.1, -0.11), (0.06, 0.3, 0.1), M["DARK"], bev=0.01, coll=coll))
    return root


def build_warden(coll):
    """Heavy: an eye in a ring, behind three shields."""
    M = _mats()
    root = bpy.data.objects.new("warden", None)
    coll.objects.link(root)

    def P(ob, group=None):
        ob.parent = root
        if group:
            ob.lightgroup = group
        return ob

    # The core with its iris.
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=0.34)
    P(mesh_obj("core", bm, M["DARK"], smooth=True, coll=coll))
    P(lathe("iris-rim", [(0.2, -0.3), (0.24, -0.27), (0.25, -0.22), (0.2, -0.2)], M["STEEL"], coll, segments=48))
    P(lathe("iris", [(0.0, -0.345), (0.085, -0.336), (0.09, -0.325)], M["EYE"], coll, segments=32), "eye")
    P(lathe("iris-ring", [(0.15, -0.31), (0.185, -0.295), (0.186, -0.285), (0.15, -0.3)], M["EYE"], coll, segments=48), "eye")
    # The ring around it.
    bm = bmesh.new()
    n, m = 72, 10
    R, r = 0.66, 0.06
    grid = [[bm.verts.new(((R + math.cos(j / m * math.tau) * r) * math.cos(i / n * math.tau), math.sin(j / m * math.tau) * r * 1.5, (R + math.cos(j / m * math.tau) * r) * math.sin(i / n * math.tau))) for j in range(m)] for i in range(n)]
    for i in range(n):
        for j in range(m):
            bm.faces.new((grid[i][j], grid[(i + 1) % n][j], grid[(i + 1) % n][(j + 1) % m], grid[i][(j + 1) % m]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    P(mesh_obj("ring", bm, M["STEEL"], smooth=True, coll=coll))
    # Three shields, each an arc of plates, a little ahead of the ring.
    for k in range(3):
        a_mid = math.radians(90 + k * 120)
        for part, (a0, a1, r0, r1, y, mat) in enumerate(((-46, 46, 0.6, 0.98, -0.12, M["PLATE"]), (-40, 40, 0.74, 0.92, -0.16, M["DARK"]), (-30, 30, 0.8, 0.83, -0.185, M["PAINT"]))):
            bm = bmesh.new()
            seg = 16
            inner, outer = [], []
            for i in range(seg + 1):
                a = a_mid + math.radians(a0 + (a1 - a0) * i / seg)
                # The ends of each shield are cut at an angle.
                cut = abs(i / seg - 0.5) * 2
                ro = r1 - 0.1 * cut ** 3
                inner.append(bm.verts.new((math.cos(a) * r0, y, math.sin(a) * r0)))
                outer.append(bm.verts.new((math.cos(a) * ro, y + 0.1 * (ro - r0), math.sin(a) * ro)))
            for i in range(seg):
                bm.faces.new((inner[i], inner[i + 1], outer[i + 1], outer[i]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            ob = P(mesh_obj("shield", bm, mat, smooth=True, coll=coll))
            s = ob.modifiers.new("solid", "SOLIDIFY")
            s.thickness = 0.035 if part == 0 else 0.02
            bevel(ob, 0.008, 2, 40)
        # A strut from the core to the ring, and a lamp on the shield.
        a = a_mid
        P(cyl("strut", (math.cos(a) * 0.3, 0.02, math.sin(a) * 0.3), (math.cos(a) * 0.64, 0.02, math.sin(a) * 0.64), 0.03, M["DARK"], verts=8, smooth=False, coll=coll))
        for da in (-28, 28):
            b = a + math.radians(da)
            P(cyl("lamp", (math.cos(b) * 0.92, -0.135, math.sin(b) * 0.92), (math.cos(b) * 0.92, -0.125, math.sin(b) * 0.92), 0.02, M["GLOW"], verts=12, coll=coll), "eye")
        # Between the shields: a thruster.
        b = a + math.radians(60)
        P(cyl("pod", (math.cos(b) * 0.66, -0.1, math.sin(b) * 0.66), (math.cos(b) * 0.66, 0.26, math.sin(b) * 0.66), 0.085, M["DARK"], verts=8, bev=0.01, smooth=False, coll=coll))
        P(cyl("pod-eye", (math.cos(b) * 0.66, -0.105, math.sin(b) * 0.66), (math.cos(b) * 0.66, -0.1, math.sin(b) * 0.66), 0.04, M["GLOW"], verts=12, coll=coll), "eye")
    return root


def build_lancer(coll):
    """A needle that shoots from far away: two long blades around an eye."""
    M = _mats()
    root = bpy.data.objects.new("lancer", None)
    coll.objects.link(root)

    def P(ob, group=None):
        ob.parent = root
        if group:
            ob.lightgroup = group
        return ob

    def spike(name, z0, z1, w, d, mat, bev=0.006):
        """A long spike with a diamond cross-section, widest at a third."""
        bm = bmesh.new()
        zs = [(z0, 0.55), (z0 + (z1 - z0) * 0.3, 1.0), (z1, 0.0)]
        rings = []
        for z, k in zs[:2]:
            rings.append([bm.verts.new((x * w * k, y * d * k, z)) for x, y in ((0, -1), (1, 0), (0, 1), (-1, 0))])
        tip = bm.verts.new((0, 0, z1))
        for i in range(4):
            bm.faces.new((rings[0][i], rings[0][(i + 1) % 4], rings[1][(i + 1) % 4], rings[1][i]))
            bm.faces.new((rings[1][i], rings[1][(i + 1) % 4], tip))
        bm.faces.new(rings[0])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ob = mesh_obj(name, bm, mat, coll=coll)
        bevel(ob, bev, 2, 20)
        return P(ob)

    spike("upper", 0.3, 1.5, 0.13, 0.2, M["DARK"])
    spike("lower", -0.3, -1.15, 0.11, 0.17, M["DARK"])
    spike("upper-plate", 0.36, 1.12, 0.085, 0.215, M["PLATE"], 0.004)
    spike("lower-plate", -0.36, -0.86, 0.07, 0.185, M["PLATE"], 0.004)
    # Seams of light along the blades.
    P(box("seam-up", (0, -0.2, 0.74), (0.012, 0.03, 0.5), M["GLOW"], bev=0, rot=(math.radians(-6.5), 0, 0), coll=coll), "eye")
    P(box("seam-down", (0, -0.17, -0.62), (0.01, 0.03, 0.36), M["GLOW"], bev=0, rot=(math.radians(7), 0, 0), coll=coll), "eye")
    # The eye pod between them, in a collar.
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=0.25)
    pod = P(mesh_obj("pod", bm, M["DARK"], smooth=True, coll=coll))
    pod.scale = (0.9, 1.0, 1.15)
    P(lathe("collar-up", [(0.27, 0.2), (0.3, 0.24), (0.2, 0.36), (0.12, 0.34)], M["STEEL"], coll, segments=6, axis="Z", smooth=False))
    P(lathe("collar-down", [(0.12, -0.34), (0.2, -0.36), (0.3, -0.24), (0.27, -0.2)], M["STEEL"], coll, segments=6, axis="Z", smooth=False))
    P(box("slit", (0, -0.24, 0), (0.028, 0.06, 0.3), M["EYE"], bev=0.006, coll=coll), "eye")
    P(box("slit-frame-l", (-0.05, -0.215, 0), (0.05, 0.08, 0.36), M["PLATE"], bev=0.012, rot=(0, 0, -0.3), coll=coll))
    P(box("slit-frame-r", (0.05, -0.215, 0), (0.05, 0.08, 0.36), M["PLATE"], bev=0.012, rot=(0, 0, 0.3), coll=coll))
    # Two crescents that float beside it, like brackets.
    for sx in (-1, 1):
        pts = []
        n = 14
        for i in range(n + 1):
            a = math.radians(-62 + 124 * i / n)
            pts.append((sx * (0.2 + math.cos(a) * 0.5), 0.0, math.sin(a) * 0.86))
        for i in range(n, -1, -1):
            a = math.radians(-62 + 124 * i / n)
            wdt = 0.11 * (1 - abs(i / n - 0.5) * 1.75)
            pts.append((sx * (0.2 + math.cos(a) * (0.5 - wdt)), 0.0, math.sin(a) * (0.86 - wdt * 0.5)))
        P(blade("crescent", pts, 0.05, M["DARK"], coll))
        pts2 = []
        for i in range(4, n - 3):
            a = math.radians(-62 + 124 * i / n)
            pts2.append((sx * (0.2 + math.cos(a) * 0.485), -0.03, math.sin(a) * 0.84))
        for i in range(n - 4, 3, -1):
            a = math.radians(-62 + 124 * i / n)
            pts2.append((sx * (0.2 + math.cos(a) * 0.455), -0.03, math.sin(a) * 0.8))
        P(blade("crescent-mark", pts2, 0.012, M["PAINT"], coll))
        P(box("crescent-eye", (sx * 0.66, -0.03, 0), (0.016, 0.02, 0.2), M["GLOW"], bev=0, coll=coll), "eye")
        P(cyl("arm", (sx * 0.2, 0.05, 0), (sx * 0.6, 0.02, 0), 0.02, M["STEEL"], verts=8, coll=coll))
    return root


BUILD = {"stinger": build_stinger, "warden": build_warden, "lancer": build_lancer}
