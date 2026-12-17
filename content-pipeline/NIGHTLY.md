# Nightly edit: playbook

This is the job the overnight run follows. Kganya films the day, drops the clips in Google Drive, and by morning the cuts are waiting in the studio page for approval.

## Where things are

- **Drop folder:** Google Drive, "Kganya Content Inbox (drop footage here)". Folder id `15QaMKnuA6ilfLHMvUsklTy5YjXnlkuJP`. One subfolder per day, named by date (`2026-12-17`). Clips may also sit loose in the root folder: treat anything not yet processed as tonight's drop.
- **Studio page:** the Claude artifact "Kganya studio", slug `6e8df46e-cd18-426a-b0bb-b207067c4948`. It holds `index.html`, `v/<id>.mp4` and `p/<id>.jpg`.
- **Engine:** `content-pipeline/cine.py` (style and rendering), `synth_cine.py` (beds), `build_studio.py` (page), `studio_items.json` (every item on the page), `studio_content.py` (page words), `hub2_template.html`.

## Steps

1. **Find the drop.** List the inbox, and pick the newest dated subfolder (or loose files) that has no `_done` marker. If there's nothing new, write "no new footage" in the run log and stop.
2. **Download** each file with the Google Drive connector's `download_file_content`. It saves the file to disk and puts nothing in context. Convert HEIC photos to JPG with `pillow-heif`.
3. **Look before cutting.** Probe each clip with `cine.register()` to get its fps and HDR flag. Make a contact sheet for each clip (one frame every 0.5 s) and look at all of them. For each clip, write one line: what happens, where the good second is, and whether it's a wide, a detail or a walk-out.
4. **Pick the story of the day.** It runs in time order: morning → training → work or building → getting ready → night. Keep 10–16 shots for a 20–30 s Reel. Each moment opens on its wide and closes on its walk-out. Drop anything shaky, dark, out of focus, or showing an address, a house number, a shipping label, a club member or a stranger's face.
5. **Write the spec** in the `cine_specs.py` format and render with `cine.build()`.
   - Cuts land on the 140 bpm grid (`B`, `BAR`). Most shots last 2 beats; hero moments last 1–2 bars.
   - Use real slow motion only from 120/240 fps clips (`speed=0.25` for 240 fps played at 24, and so on).
   - Letterbox only one moment.
   - Text is at most one small serif line at the start, plus the wordmark at the end.
6. **Also make**, from the same day:
   - **3 story frames** (1080×1920 stills, graded):
     1. where he is
     2. a poll prompt, written in the card notes, since stickers get added in the app
     3. the payoff
   - **4–6 graded photos** for a carousel, when there are good stills.
7. **Check it.** Make a contact sheet of every output and look at it. The checks:
   - no text off-screen or covering his face
   - no black flash between shots
   - audio peaks at or below −1 dB
   - the file is under 30 MB
8. **Add it to the page.**
   - Append the new items to `studio_items.json` with `stage` "Ready for review", today's date + 1, and 18:30 (11:00 on weekends).
   - Read the live page and copy the JSON from its `<script id="state">` into `state.json`, so his approvals and notes are kept.
   - Run `python3 build_studio.py OUT --state state.json --videos out2`.
   - Push `index.html` and the new `v/` and `p/` files to the artifact with `publish_files` (patch mode).
9. **Mark the folder done** by creating an empty `_done` file in that day's Drive folder.
10. **Log the run** by adding a line to `TODAY.runs` in `studio_content.py`.
11. **Read the notes.** Before cutting, read the notes on every card marked "Needs changes". They are his direction for tonight, and the card gets re-cut if he asked for that.

## The look (don't drift from this)

- **Image:** film grade (`GRADE` in `cine.py`), 24 fps, slight grain and vignette. Black and white only when it suits a piece.
- **Motion:** no camera shake, zoom punches, whooshes, pops, emoji, stickers or big captions. Slow push-ins only.
- **Text:** small, lowercase, Instrument Serif italic or tracked Inter Light caps. Often none.
- **Audio:** a placeholder bed cut to 140 bpm. He adds the real song in Instagram, so the Reel itself can't carry copyrighted music.
- **Reference energy:** athlete lifestyle (Rashford, Mainoo), Gunna or Don Toliver in the sound. Calm, confident, expensive.
