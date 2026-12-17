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

The intro's drone flight renders frame by frame from `exterior.glb` (`node export.cjs property`), every
other frame, and ffmpeg fills the rest in and loops it there and back:

```bash
blender -b -P render.py -- drone 0:236:240:4 frames/ 12 1280 720   # ~11 s a frame, then denoise + topng each
# frames 0, 4, 8 … numbered 0000.png … 0059.png in seq/:
ffmpeg -framerate 6 -i seq/%04d.png \
  -vf "minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,format=yuv420p" -crf 16 fwd.mp4
ffmpeg -i fwd.mp4 -filter_complex \
  "[0:v]split[a][b];[b]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[r];[a][r]concat=n=2:v=1:a=0,format=yuv420p" \
  -c:v libx264 -crf 25 -preset slow -movflags +faststart -an hero-drone.mp4
ffmpeg -i hero-drone.mp4 -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 -an hero-drone.webm
```

- **Views:** `living`, `kitchen`, `dining` and `primary`. Camera positions use the same plan
  coordinates as the viewer.
- **Sun:** placed for Oklahoma City on 21 December at 3:30 pm, matching the viewer's default.
- **Blender's Python** needs numpy for the glTF importer (`apt install python3-numpy`).
- **Run time:** about 6 minutes per 1600×900 frame on 4 CPU cores.

`model.glb` and the renders are build outputs and are not committed.
