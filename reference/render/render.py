# Renders model.glb (interior) or exterior.glb with Cycles. Usage:
#   blender -b -P render.py -- still <living|kitchen|dining|primary> out.exr <samples> <w> <h>
#   blender -b -P render.py -- pano  <view key from PANOS>          out.exr <samples> <w> <h>
#   blender -b -P render.py -- ext   <street|aerial>                out.exr <samples> <w> <h>
#   blender -b -P render.py -- drone <first:last:total[:step]>      outdir  <samples> <w> <h>
#     (a slow aerial arc for the intro video; frames are written as outdir/0001.exr ...)
import bpy, math, os, sys
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1 :]
kind, view, out, samples, W, H = a[0], a[1], a[2], int(a[3]), int(a[4]), int(a[5])
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, "exterior.glb" if kind in ("ext", "drone") else "model.glb"))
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
    "living2": (4.9, 1.4, 0), "foot": (5.85, 3.4, 0), "kitchen2": (3.8, 8.1, 0),
    "landing": (4.6, 7.1, 1), "primary2": (1.3, 1.0, 1), "bed2b": (2.7, 9.4, 1),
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
elif kind == "drone":
    fl, hour = 0, 16.35
    cam.data.lens, cam.data.sensor_width = 24, 36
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
sun.data.energy = 4.0 if kind not in ("ext", "drone") else 3.2
sun.data.angle = math.radians(1.0)
sun.data.color = (1.0, 0.9, 0.78) if kind not in ("ext", "drone") else (1.0, 0.78, 0.58)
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
bg.inputs[1].default_value = 0.3 if kind not in ("ext", "drone") else 0.22

def haze(m, frm=70, to=480):
    """Blend a material into the horizon colour with distance from the camera."""
    g, gl = m.node_tree.nodes, m.node_tree.links
    pb = g["Principled BSDF"]
    src = pb.inputs["Base Color"].links[0].from_socket if pb.inputs["Base Color"].is_linked else None
    cd, mr, mix = g.new("ShaderNodeCameraData"), g.new("ShaderNodeMapRange"), g.new("ShaderNodeMix")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = frm, to
    mix.data_type = "RGBA"
    mix.inputs["B"].default_value = (0.62, 0.5, 0.38, 1)
    if src:
        gl.new(src, mix.inputs["A"])
    else:
        mix.inputs["A"].default_value = pb.inputs["Base Color"].default_value
    gl.new(cd.outputs["View Distance"], mr.inputs["Value"])
    gl.new(mr.outputs["Result"], mix.inputs["Factor"])
    gl.new(mix.outputs["Result"], pb.inputs["Base Color"])


if kind in ("ext", "drone"):
    # the lot's lawn and street are 400 m across: stretch them to the horizon and fade into haze
    K = 8.0
    for o in list(sc.objects):
        if o.type != "MESH":
            continue
        cs = [o.matrix_world @ Vector(c) for c in o.bound_box]
        if max(c.x for c in cs) - min(c.x for c in cs) < 300:
            continue
        horiz = max(c.y for c in cs) - min(c.y for c in cs) < 50
        o.scale = (o.scale.x * K, o.scale.y * (1 if horiz else K), o.scale.z) if o.parent is None else o.scale
        for m in o.data.materials:
            if m.get("hazed"):
                continue
            m["hazed"] = True
            for n in list(m.node_tree.nodes):
                if n.type == "TEX_IMAGE":
                    uv = m.node_tree.nodes.new("ShaderNodeTexCoord")
                    mp = m.node_tree.nodes.new("ShaderNodeMapping")
                    mp.inputs["Scale"].default_value = (K, 1 if horiz else K, 1)
                    m.node_tree.links.new(uv.outputs["UV"], mp.inputs["Vector"])
                    m.node_tree.links.new(mp.outputs["Vector"], n.inputs["Vector"])
            haze(m)
    # tree crowns: leafy bump and colour variation instead of smooth blobs
    for m in bpy.data.materials:
        b = m.node_tree.nodes.get("Principled BSDF") if m.use_nodes else None
        if not b or b.inputs["Base Color"].is_linked:
            continue
        r, gg, bb, _ = b.inputs["Base Color"].default_value
        if not (gg > 0.2 and gg > r * 1.4 and gg > bb * 2):
            continue
        g, gl = m.node_tree.nodes, m.node_tree.links
        nz = g.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 9
        nz.inputs["Detail"].default_value = 6
        bump = g.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.8
        gl.new(nz.outputs["Fac"], bump.inputs["Height"])
        gl.new(bump.outputs["Normal"], b.inputs["Normal"])
        cr = g.new("ShaderNodeValToRGB")
        cr.color_ramp.elements[0].color = (r * 0.45, gg * 0.5, bb * 0.4, 1)
        cr.color_ramp.elements[1].color = (r * 1.05, gg * 1.1, bb * 0.9, 1)
        gl.new(nz.outputs["Fac"], cr.inputs["Fac"])
        gl.new(cr.outputs["Color"], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = 0.7
        m["leafy"] = True

if kind not in ("ext", "drone"):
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
if kind != "drone":
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print("DONE", out)
else:
    first, last, total, *step = (int(v) for v in view.split(":"))
    sc.render.use_persistent_data = True
    os.makedirs(out, exist_ok=True)
    for i in range(first, last + 1, step[0] if step else 1):
        u = i / max(1, total - 1)
        e = 0.5 - 0.5 * math.cos(math.pi * u)  # ease in and out
        ang = math.radians(-128 + 76 * e)  # sweeps across the street front
        r, h = 41 - 4 * e, 19 - 4 * e
        cam.location = Vector((r * math.cos(ang), 1 + r * math.sin(ang), h))
        t = Vector((0.6 * math.cos(ang), 1.2, 2.2))
        cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
        sc.render.filepath = os.path.join(out, f"{i:04d}.exr")
        bpy.ops.render.render(write_still=True)
        print("DONE", i, flush=True)
