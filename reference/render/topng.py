import bpy, sys
a = sys.argv[sys.argv.index("--")+1:]
sc = bpy.context.scene
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.view_settings.exposure = float(a[2])
sc.render.image_settings.file_format = "PNG"
img = bpy.data.images.load(a[0])
img.save_render(a[1], scene=sc)
