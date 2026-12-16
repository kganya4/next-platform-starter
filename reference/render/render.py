# Renders one view of model.glb with Cycles. Usage:
#   blender -b -P render.py -- <living|kitchen|dining|primary> out.exr <samples> <width> <height>
import bpy, math, os, sys
from mathutils import Vector
argv = sys.argv[sys.argv.index("--")+1:]
view, out, samples, W, H = argv[0], argv[1], int(argv[2]), int(argv[3]), int(argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), "model.glb"))
sc = bpy.context.scene
UX0, OFF = -13.05, 6.65
def P(x, y, h):  # plan metres → Blender (glTF Y-up converted to Z-up)
    return Vector((UX0 + OFF + x, y - 5.0, h))
V = {
 "living":  (P(0.95, 0.75, 1.5), P(4.6, 3.1, 1.25), 0),
 "kitchen": (P(4.0, 4.4, 1.5), P(0.7, 8.9, 1.1), 0),
 "dining":  (P(4.85, 6.35, 1.5), P(0.8, 4.6, 1.2), 0),
 "primary": (P(0.85, 3.55, 4.5), P(5.8, 1.7, 4.15), 1),
}
cam_p, cam_t, fl = V[view]
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
cam.location = cam_p
cam.rotation_euler = (cam_t - cam_p).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 16
cam.data.sensor_width = 36
sc.camera = cam
# sun: Oklahoma City, Dec 21, 3:30 pm (same maths as the web viewer)
lat, dec = math.radians(35.47), math.radians(-23.4)
ha = math.radians((15.5 - 12.47) * 15)
alt = math.asin(math.sin(lat)*math.sin(dec) + math.cos(lat)*math.cos(dec)*math.cos(ha))
az = math.atan2(math.sin(ha), math.cos(ha)*math.sin(lat) - math.tan(dec)*math.cos(lat))
d3 = Vector((-math.cos(alt)*math.sin(az), math.sin(alt), math.cos(alt)*math.cos(az)))
d = Vector((d3.x, -d3.z, d3.y)).normalized()
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy = 4.5
sun.data.angle = math.radians(0.8)
sun.data.color = (1.0, 0.9, 0.78)
sun.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
sc.collection.objects.link(sun)
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
nt = world.node_tree; bg = nt.nodes["Background"]
sky = nt.nodes.new("ShaderNodeTexSky"); sky.sky_type = "NISHITA"
sky.sun_disc = False; sky.sun_elevation = alt
sky.sun_rotation = math.atan2(d.x, d.y)
sky.altitude = 300; sky.air_density = 1.0; sky.dust_density = 1.5
nt.links.new(sky.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 0.22
# warm downlights, as in the web viewer
spots = [(1.6,1.4),(4.6,1.4),(2.6,3.0),(2.0,9.0),(5.3,8.8),(0.9,7.2)] if fl == 0 else [(1.6,1.5),(4.6,1.5),(1.3,5.0),(4.0,5.0),(1.8,8.0),(4.9,8.8)]
for i,(x,y) in enumerate(spots):
    l = bpy.data.objects.new(f"dl{i}", bpy.data.lights.new(f"dl{i}", "SPOT"))
    l.data.energy = 60; l.data.spot_size = math.radians(110); l.data.spot_blend = 0.8
    l.data.color = (1.0, 0.84, 0.66); l.data.shadow_soft_size = 0.05
    l.location = P(x, y, fl*3.0 + 2.66); l.rotation_euler = (0, 0, 0)
    sc.collection.objects.link(l)
# glass: make the imported see-through panes real glass
for m in bpy.data.materials:
    if not m.use_nodes: continue
    b = m.node_tree.nodes.get("Principled BSDF")
    if not b: continue
    a = b.inputs["Alpha"].default_value
    if a < 0.5 and not b.inputs["Alpha"].is_linked:
        b.inputs["Alpha"].default_value = 1.0
        b.inputs["Transmission Weight"].default_value = 1.0
        b.inputs["Roughness"].default_value = 0.0
        b.inputs["Base Color"].default_value = (0.95, 0.97, 0.97, 1)
        m.blend_method = "OPAQUE"
    # hide the cheap 2D window "glow" cards and non-physical unlit materials
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = samples
sc.cycles.use_denoising = False
try: sc.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception: pass
sc.cycles.max_bounces = 6; sc.cycles.transmission_bounces = 6
sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.view_settings.exposure = 0.6
vl = sc.view_layers[0]
vl.use_pass_normal = True
vl.use_pass_diffuse_color = True
vl.use_pass_glossy_color = True
sc.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"
sc.render.image_settings.color_depth = "32"
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print("DONE", out)
