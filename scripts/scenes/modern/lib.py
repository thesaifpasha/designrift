"""Helpers for the hangar, the cannon and the drones: neutral materials, beveled boxes, lights."""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, "tex")


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == "OPTIX"
    scene.cycles.device = "GPU"
    scene.world = bpy.data.worlds.new("space")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    return scene


def image(name, kind):
    img = bpy.data.images.load(os.path.join(TEX, f"{name}_{kind}.jpg"), check_existing=True)
    img.colorspace_settings.name = "Non-Color"
    return img


def gray(v):
    return (v, v, v, 1)


_mats = {}


def pbr(name, base=0.2, metallic=0.0, rough=(0.25, 0.6), tex="blue_metal_plate", scale=0.4,
        bump=0.4, var=0.5, ao=0.6, aov=None, coat=0.0, wear=None):
    """A neutral material with real roughness and bumps from a photo, projected from three sides."""
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N["Principled BSDF"]
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.08
    co = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    L.new(co.outputs["Object"], mp.inputs["Vector"])

    def boxtex(kind):
        t = N.new("ShaderNodeTexImage")
        t.image = image(tex, kind)
        t.projection = "BOX"
        t.projection_blend = 0.2
        L.new(mp.outputs["Vector"], t.inputs["Vector"])
        return t

    col = N.new("ShaderNodeValue")
    col.outputs[0].default_value = base
    out = col.outputs[0]
    if tex:
        r = boxtex("Rough")
        rr = N.new("ShaderNodeMapRange")
        rr.inputs["To Min"].default_value = rough[0]
        rr.inputs["To Max"].default_value = rough[1]
        L.new(r.outputs["Color"], rr.inputs["Value"])
        L.new(rr.outputs["Result"], b.inputs["Roughness"])
        if bump:
            n = boxtex("nor_gl")
            nm = N.new("ShaderNodeNormalMap")
            nm.space = "OBJECT"
            nm.inputs["Strength"].default_value = bump
            # A box-projected tangent normal map is only roughly right, so it goes in as a bump.
            bw = N.new("ShaderNodeSeparateColor")
            L.new(n.outputs["Color"], bw.inputs["Color"])
            bp = N.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = bump
            bp.inputs["Distance"].default_value = 0.02
            d = boxtex("Displacement")
            L.new(d.outputs["Color"], bp.inputs["Height"])
            L.new(bp.outputs["Normal"], b.inputs["Normal"])
            N.remove(nm)
        if var:
            d = boxtex("Diffuse")
            bwn = N.new("ShaderNodeRGBToBW")
            L.new(d.outputs["Color"], bwn.inputs["Color"])
            mr = N.new("ShaderNodeMapRange")
            mr.inputs["From Min"].default_value = 0.1
            mr.inputs["From Max"].default_value = 0.7
            mr.inputs["To Min"].default_value = 1 - var
            mr.inputs["To Max"].default_value = 1 + var * 0.6
            L.new(bwn.outputs["Val"], mr.inputs["Value"])
            mul = N.new("ShaderNodeMath")
            mul.operation = "MULTIPLY"
            L.new(out, mul.inputs[0])
            L.new(mr.outputs["Result"], mul.inputs[1])
            out = mul.outputs[0]
    else:
        b.inputs["Roughness"].default_value = rough[0]
    if ao:
        a = N.new("ShaderNodeAmbientOcclusion")
        a.inputs["Distance"].default_value = 0.35
        a.samples = 4
        mr = N.new("ShaderNodeMapRange")
        mr.inputs["To Min"].default_value = 1 - ao
        L.new(a.outputs["AO"], mr.inputs["Value"])
        mul = N.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        L.new(out, mul.inputs[0])
        L.new(mr.outputs["Result"], mul.inputs[1])
        out = mul.outputs[0]
    L.new(out, b.inputs["Base Color"])
    if aov:
        av = N.new("ShaderNodeOutputAOV")
        av.aov_name = aov
        av.inputs["Value"].default_value = 1
    _mats[name] = m
    return m


def emit(name, strength=10.0, aov=None):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.remove(N["Principled BSDF"])
    e = N.new("ShaderNodeEmission")
    e.inputs["Strength"].default_value = strength
    L.new(e.outputs[0], N["Material Output"].inputs[0])
    if aov:
        av = N.new("ShaderNodeOutputAOV")
        av.aov_name = aov
        av.inputs["Value"].default_value = 1
    _mats[name] = m
    return m


def link(obj, coll=None):
    (coll or bpy.context.scene.collection).objects.link(obj)
    return obj


def mesh_obj(name, bm, mat=None, smooth=False, coll=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    if mat:
        me.materials.append(mat)
    return link(ob, coll)


def bevel(ob, width=0.02, segments=2, angle=35):
    md = ob.modifiers.new("bevel", "BEVEL")
    md.width = width
    md.segments = segments
    md.limit_method = "ANGLE"
    md.angle_limit = math.radians(angle)
    md.harden_normals = True
    return ob


def box(name, loc, size, mat, bev=0.02, rot=(0, 0, 0), group=None, panels=None, coll=None):
    """A box with its real size in the mesh, so textures keep their scale. `loc` is its center."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if panels:
        panelize(bm, *panels)
    ob = mesh_obj(name, bm, mat, coll=coll)
    ob.location = loc
    ob.rotation_euler = rot
    if bev:
        bevel(ob, bev)
    if group:
        ob.lightgroup = group
    return ob


def panelize(bm, cell=1.0, gap=0.012, depth=0.012):
    """Cuts every side into panels and sinks a thin groove between them."""
    lo = Vector((min(v.co.x for v in bm.verts), min(v.co.y for v in bm.verts), min(v.co.z for v in bm.verts)))
    hi = Vector((max(v.co.x for v in bm.verts), max(v.co.y for v in bm.verts), max(v.co.z for v in bm.verts)))
    for axis in range(3):
        count = max(1, round((hi[axis] - lo[axis]) / cell))
        step = (hi[axis] - lo[axis]) / count
        for i in range(1, count):
            co = Vector((0, 0, 0))
            no = Vector((0, 0, 0))
            co[axis] = lo[axis] + i * step
            no[axis] = 1
            geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
            bmesh.ops.bisect_plane(bm, geom=geom, plane_co=co, plane_no=no)
    faces = bm.faces[:]
    bmesh.ops.inset_individual(bm, faces=faces, thickness=gap, depth=0)
    # The inner faces stay where they are, the rims go down.
    inner = [f for f in bm.faces if f in faces]
    bmesh.ops.inset_individual(bm, faces=inner, thickness=gap * 0.8, depth=depth)


def cyl(name, p0, p1, radius, mat, verts=20, bev=0.0, group=None, smooth=True, coll=None):
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=radius, radius2=radius, depth=d.length)
    ob = mesh_obj(name, bm, mat, smooth=False, coll=coll)
    if smooth:
        for p in ob.data.polygons:
            p.use_smooth = len(p.vertices) == 4
    ob.location = (p0 + p1) / 2
    ob.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    if bev:
        bevel(ob, bev)
    if group:
        ob.lightgroup = group
    return ob


def tube(name, points, radius, mat, group=None, resolution=6, coll=None):
    """A cable or a pipe through points."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("NURBS")
    sp.points.add(len(points) - 1)
    for p, co in zip(sp.points, points):
        p.co = (*co, 1)
    sp.use_endpoint_u = True
    sp.order_u = 3
    sp.resolution_u = resolution
    ob = bpy.data.objects.new(name, cu)
    cu.materials.append(mat)
    if group:
        ob.lightgroup = group
    return link(ob, coll)


def text(name, body, loc, size, mat, rot=(0, 0, 0), extrude=0.0, align="CENTER", group=None, coll=None):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.extrude = extrude
    cu.materials.append(mat)
    ob = bpy.data.objects.new(name, cu)
    ob.location = loc
    ob.rotation_euler = rot
    if group:
        ob.lightgroup = group
    return link(ob, coll)


def point(name, loc, power, group, radius=0.1, spot=None):
    li = bpy.data.lights.new(name, "SPOT" if spot else "POINT")
    li.energy = power
    li.shadow_soft_size = radius
    if spot:
        li.spot_size = spot
        li.spot_blend = 0.6
    ob = bpy.data.objects.new(name, li)
    ob.location = loc
    ob.lightgroup = group
    return link(ob)


def area(name, loc, size, power, group, rot=(0, 0, 0)):
    li = bpy.data.lights.new(name, "AREA")
    li.shape = "RECTANGLE"
    li.size, li.size_y = size
    li.energy = power
    ob = bpy.data.objects.new(name, li)
    ob.location = loc
    ob.rotation_euler = rot
    ob.lightgroup = group
    return link(ob)


def neutralize(objs, lift=1.0):
    """Takes the color out of imported models but keeps their tones, roughness and metal."""
    seen = set()
    for ob in objs:
        for slot in getattr(ob, "material_slots", []):
            m = slot.material
            if not m or m.name in seen or not m.use_nodes:
                continue
            seen.add(m.name)
            N, L = m.node_tree.nodes, m.node_tree.links
            for b in [n for n in N if n.type == "BSDF_PRINCIPLED"]:
                inp = b.inputs["Base Color"]
                if inp.is_linked:
                    src = inp.links[0].from_socket
                    bw = N.new("ShaderNodeRGBToBW")
                    L.new(src, bw.inputs[0])
                    mul = N.new("ShaderNodeMath")
                    mul.operation = "MULTIPLY"
                    mul.inputs[1].default_value = lift
                    L.new(bw.outputs[0], mul.inputs[0])
                    L.new(mul.outputs[0], inp)
                else:
                    r, g, bl, _ = inp.default_value
                    v = min(0.8, (0.2126 * r + 0.7152 * g + 0.0722 * bl) * lift)
                    inp.default_value = (v, v, v, 1)
                for key in ("Emission Color", "Emission Strength"):
                    if key in b.inputs:
                        for l in list(b.inputs[key].links):
                            L.remove(l)
                b.inputs["Emission Strength"].default_value = 0


def load_glb(path, size, loc, rot_z=0.0, axis="max", lift=1.0, coll=None):
    """Imports a model, makes it gray and puts it on the ground with the wanted size."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    neutralize(new, lift)
    roots = [o for o in new if o.parent is None]
    bpy.context.view_layer.update()
    lo = Vector((1e9,) * 3)
    hi = Vector((-1e9,) * 3)
    for o in new:
        if o.type != "MESH":
            continue
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w))
            hi = Vector(map(max, hi, w))
    ext = hi - lo
    span = max(ext) if axis == "max" else ext["xyz".index(axis)]
    k = size / span
    holder = bpy.data.objects.new(os.path.basename(path), None)
    link(holder)
    for r in roots:
        r.parent = holder
    center = (lo + hi) / 2
    holder.scale = (k, k, k)
    holder.rotation_euler = (0, 0, rot_z)
    off = Matrix.Rotation(rot_z, 4, "Z") @ Vector((center.x, center.y, lo.z))
    holder.location = Vector(loc) - off * k
    return holder, new
