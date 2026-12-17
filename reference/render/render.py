# Renders model.glb (interior) or exterior.glb with Cycles. Usage:
#   blender -b -P render.py -- still <living|kitchen|dining|primary> out.exr <samples> <w> <h>
#   blender -b -P render.py -- pano  <view key from PANOS>          out.exr <samples> <w> <h>
#   blender -b -P render.py -- ext   <street|aerial>                out.exr <samples> <w> <h>
import bpy, math, os, sys
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1 :]
kind, view, out, samples, W, H = a[0], a[1], a[2], int(a[3]), int(a[4]), int(a[5])
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, "exterior.glb" if kind == "ext" else "model.glb"))
sc = bpy.context.scene
UX0, OFF, FH, EYE = -13.05, 6.65, 3.0, 1.58


def P(x, y, h):  # plan metres (home B) → Blender world (glTF Y-up becomes Z-up)
    return Vector((UX0 + OFF + x, y - 5.0, h))


STILLS = {
    "living": (P(0.95, 0.75, 1.5), P(4.6, 3.1, 1.25), 0),
    "kitchen": (P(4.0, 4.4, 1.5), P(0.7, 8.9, 1.1), 0),
    "dining": (P(4.85, 6.35, 1.5), P(0.8, 4.6, 1.2), 0),
    "primary": (P(0.85, 3.55, 4.5), P(5.8, 1.7, 4.15), 1),
}
# 360° photo spots: the same points as the viewer's room buttons (plan x, y, floor)
PANOS = {
    "front": (0.95, 0.75, 0), "living": (2.7, 3.2, 0), "dining": (4.3, 5.2, 0), "kitchen": (2.5, 6.75, 0),
    "powder": (5.0, 8.5, 0), "hall": (4.0, 5.6, 1), "primary": (2.3, 2.0, 1), "pbath": (1.95, 4.6, 1),
    "bed2": (2.8, 7.6, 1), "bath2": (4.4, 8.8, 1),
}
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
hour = 15.5
if kind == "still":
    p, t, fl = STILLS[view]
    cam.location = p
    cam.rotation_euler = (t - p).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens, cam.data.sensor_width = 16, 36
elif kind == "pano":
    x, y, fl = PANOS[view]
    cam.location = P(x, y, fl * FH + EYE)
    cam.rotation_euler = (math.pi / 2, 0, 0)  # image centre faces plan north
    cam.data.type = "PANO"
    try:
        cam.data.panorama_type = "EQUIRECTANGULAR"
    except Exception:
        cam.data.cycles.panorama_type = "EQUIRECTANGULAR"
else:
    fl, hour = 0, 16.35  # golden hour, mid-December
    p, t = {"street": (Vector((-3.0, -27.0, 1.7)), Vector((-1.0, 0, 3.4))),
            "aerial": (Vector((30, -34, 24)), Vector((0, 1, 2)))}[view]
    cam.location = p
    cam.rotation_euler = (t - p).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens, cam.data.sensor_width = 26, 36

# sun: Oklahoma City, 21 December (same maths as the web viewer)
lat, dec = math.radians(35.47), math.radians(-23.4)
ha = math.radians((hour - 12.47) * 15)
alt = math.asin(math.sin(lat) * math.sin(dec) + math.cos(lat) * math.cos(dec) * math.cos(ha))
az = math.atan2(math.sin(ha), math.cos(ha) * math.sin(lat) - math.tan(dec) * math.cos(lat))
d3 = Vector((-math.cos(alt) * math.sin(az), math.sin(alt), math.cos(alt) * math.cos(az)))
d = Vector((d3.x, -d3.z, d3.y)).normalized()
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy = 4.0 if kind != "ext" else 3.2
sun.data.angle = math.radians(1.0)
sun.data.color = (1.0, 0.9, 0.78) if kind != "ext" else (1.0, 0.78, 0.58)
sun.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
sc.collection.objects.link(sun)
world = bpy.data.worlds.new("w")
sc.world = world
world.use_nodes = True
nt = world.node_tree
bg = nt.nodes["Background"]
sky = nt.nodes.new("ShaderNodeTexSky")
sky.sky_type = "NISHITA"
sky.sun_disc = False
sky.sun_elevation = max(alt, 0.02)
sky.sun_rotation = math.atan2(d.x, d.y)
sky.altitude, sky.air_density, sky.dust_density = 300, 1.0, 1.5
nt.links.new(sky.outputs[0], bg.inputs[0])
bg.inputs[1].default_value = 0.3 if kind != "ext" else 0.22

if kind != "ext":
    spots = ([(1.6, 1.4), (4.6, 1.4), (2.6, 3.0), (2.0, 9.0), (5.3, 8.8), (0.9, 7.2)],
             [(1.6, 1.5), (4.6, 1.5), (1.3, 5.0), (4.0, 5.0), (1.8, 8.0), (4.9, 8.8)])
    for f in (0, 1):
        for i, (x, y) in enumerate(spots[f]):
            l = bpy.data.objects.new(f"dl{f}{i}", bpy.data.lights.new(f"dl{f}{i}", "SPOT"))
            l.data.energy = 45
            l.data.spot_size, l.data.spot_blend = math.radians(115), 0.85
            l.data.color = (1.0, 0.9, 0.8)
            l.data.shadow_soft_size = 0.06
            l.location = P(x, y, f * FH + 2.66)
            sc.collection.objects.link(l)

for m in bpy.data.materials:
    if not m.use_nodes:
        continue
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes.get("Principled BSDF")
    if not b:
        continue
    if b.inputs["Alpha"].default_value < 0.5 and not b.inputs["Alpha"].is_linked:
        # the see-through panes become real glass
        b.inputs["Alpha"].default_value = 1.0
        b.inputs["Transmission Weight"].default_value = 1.0
        b.inputs["Roughness"].default_value = 0.0
        b.inputs["Base Color"].default_value = (0.96, 0.98, 0.98, 1)
        m.blend_method = "OPAQUE"
        continue
    # soft rounded edges catch the light, as real edges do
    if not b.inputs["Normal"].is_linked:
        bev = nodes.new("ShaderNodeBevel")
        bev.inputs["Radius"].default_value = 0.006
        bev.samples = 6
        links.new(bev.outputs["Normal"], b.inputs["Normal"])
    # floors and cabinets: a faint satin coat
    if b.inputs["Base Color"].is_linked and b.inputs["Roughness"].default_value < 0.75:
        b.inputs["Coat Weight"].default_value = 0.25
        b.inputs["Coat Roughness"].default_value = 0.25

sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = samples
sc.cycles.use_denoising = False  # denoise.py does this with Open Image Denoise
sc.cycles.max_bounces, sc.cycles.diffuse_bounces = 8, 5
sc.cycles.transmission_bounces = 8
sc.cycles.sample_clamp_indirect = 6
sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y = W, H
vl = sc.view_layers[0]
vl.use_pass_normal = vl.use_pass_diffuse_color = vl.use_pass_glossy_color = True
sc.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"
sc.render.image_settings.color_depth = "32"
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print("DONE", out)
