"""The cannon in a studio, for the loadout. blender -b -P cannon_studio.py -- <samples> <scale%> <out>"""
import bpy, math, sys, os
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib, lib, cannon
importlib.reload(lib)
importlib.reload(cannon)
from lib import *

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SAMPLES = int(args[0]) if args else 64
SCALE = int(args[1]) if len(args) > 1 else 50
OUT = args[2] if len(args) > 2 else "studio"
scene = reset()
vl = scene.view_layers[0]
GROUPS = ["key", "rim", "heat"]
for g in GROUPS:
    vl.lightgroups.add(name=g)
PARTS = os.environ.get('PARTS', 'rail,mk2,frame').split(',')
root = cannon.build_cannon(scene.collection, *PARTS)
root.rotation_euler = (0, math.radians(-8), math.radians(-90))  # barrel to the right... +Y -> +X
root.location = (-0.12, 0, 0)

area("key", (0.1, -1.4, 1.5), (2.2, 1.2), 260, "key", rot=(math.radians(48), 0, 0))
area("fill", (-1.6, -1.0, 0.2), (1.0, 1.0), 30, "key", rot=(math.radians(80), 0, math.radians(-60)))
area("rim", (0.3, 1.3, 0.9), (2.4, 0.3), 260, "rim", rot=(math.radians(-58), 0, 0))
area("rim2", (0.9, 0.6, -0.9), (1.6, 0.3), 90, "rim", rot=(math.radians(-140), 0, math.radians(20)))

cam = bpy.data.cameras.new("cam")
cam.lens = 86
co = link(bpy.data.objects.new("cam", cam))
co.location = (0.75, -3.4, 0.8)
target = Vector((0.2, 0, -0.01))
co.rotation_euler = (target - co.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = co
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = 1600, 760, SCALE
r.film_transparent = True
c = scene.cycles
c.samples = SAMPLES
c.use_denoising = True
vl.cycles.denoising_store_passes = True
for name in ("paintA", "heat"):
    a = vl.aovs.add()
    a.name = name
    a.type = "VALUE"
out = os.path.join(HERE, "out")
scene.use_nodes = True
nt = scene.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
rl = nt.nodes.new("CompositorNodeRLayers")
fo = nt.nodes.new("CompositorNodeOutputFile")
fo.format.file_format = "OPEN_EXR_MULTILAYER"
fo.format.color_depth = "16"
fo.base_path = os.path.join(out, OUT)
fo.file_slots.clear()
for g in GROUPS:
    dn = nt.nodes.new("CompositorNodeDenoise")
    nt.links.new(rl.outputs["Combined_" + g], dn.inputs["Image"])
    nt.links.new(rl.outputs["Denoising Normal"], dn.inputs["Normal"])
    nt.links.new(rl.outputs["Denoising Albedo"], dn.inputs["Albedo"])
    fo.file_slots.new(g)
    nt.links.new(dn.outputs[0], fo.inputs[g])
for name in ("Alpha", "paintA"):
    fo.file_slots.new(name)
    nt.links.new(rl.outputs[name], fo.inputs[name])
r.image_settings.file_format = "PNG"
r.filepath = os.path.join(out, OUT + "-all.png")
bpy.ops.render.render(write_still=True)
print("DONE", OUT)
