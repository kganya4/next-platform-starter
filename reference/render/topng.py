# Applies the AgX view transform and writes a PNG or JPEG.
#   blender -b -P topng.py -- in.exr out.(png|jpg) <exposure>
import bpy, sys

a = sys.argv[sys.argv.index("--") + 1 :]
sc = bpy.context.scene
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.view_settings.exposure = float(a[2])
jpg = a[1].lower().endswith(".jpg")
sc.render.image_settings.file_format = "JPEG" if jpg else "PNG"
if jpg:
    sc.render.image_settings.quality = 86
bpy.data.images.load(a[0]).save_render(a[1], scene=sc)
