# Photo-quality stills from the viewer model

These scripts turn the same model the web viewer draws into photo-quality stills. Every tool is
free:

- Playwright and three.js export the scene.
- Blender Cycles renders it.
- Intel Open Image Denoise removes the grain.

```bash
node export.cjs                                  # writes model.glb (needs Playwright's Chromium)
blender -b -P render.py -- living living.exr 96 1600 900
python denoise.py living.exr living-dn.exr aux   # pip install oidn OpenEXR numpy
blender -b -P topng.py -- living-dn.exr living.png 0.9
```

- **Views:** `living`, `kitchen`, `dining` and `primary`. Camera positions use the same plan
  coordinates as the viewer.
- **Sun:** placed for Oklahoma City on 21 December at 3:30 pm, matching the viewer's default.
- **Blender's Python** needs numpy for the glTF importer (`apt install python3-numpy`).
- **Run time:** about 6 minutes per 1600×900 frame on 4 CPU cores.

`model.glb` and the renders are build outputs and are not committed.
