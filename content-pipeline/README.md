# Bay 9 golf-sim content pipeline

Turns the six raw simulator clips into 20 edited 9:16 short-form videos and the content hub at `public/content-hub/`.

- `synth.py` – generates the four music beds and sound effects (all original, no licensing).
- `mksnow.py` – renders the snow overlay used in the holiday piece.
- `engine.py` – the edit engine: segments (trim, speed ramps, motion-interpolated slow-mo, eased zooms, impact shake), text/graphic overlays, flashes, progress bar, end card, audio mix.
- `specs.py` – the 20 edits: impact timestamps, launch-monitor readings, every cut, caption and post metadata.
- `go.py [ids…]` – render all or some pieces. `build_hub.py <outdir>` – build the hub page.

Paths inside the scripts point at the session scratchpad; change `S` in `engine.py` to re-run elsewhere. Needs ffmpeg, Python 3 with numpy and Pillow, Inter and Noto Color Emoji fonts.

"Bay 9" and "@bay9golf" are placeholder branding: swap them before posting.
