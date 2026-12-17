# Nightly edit: playbook

This is the job the overnight run follows. Kganya films the day, drops the clips into the studio page from his phone (Today → Drop today's footage), and by morning the cuts are waiting in the studio page for approval.

## Where things are

- **Studio page:** the Claude artifact "Kganya studio", slug `6e8df46e-cd18-426a-b0bb-b207067c4948`. Static files: `index.html`, `v/<id>.mp4`, `p/<id>.jpg`, `h/<word>.png`. Everything that changes lives in its database:
  - `drops/{id}`: one per file he dropped from his phone: `{day, name, size, type, parts:[{id,size}], status}`. `status` is `uploading` → `waiting` → `editing` → `done` (or `failed`). Each part is an asset of at most 24 MiB; join the parts in order to get the original file.
  - `items/{id}`: every cut on the page (title, pillar, format, date, time, stage, about, caption, tags, sound, sources, dur, size, video, poster, notes). `stage` is Ready for review / Needs changes / Approved / Posted.
  - `ideas/{YYYY-MM-DD}`: `{date, list:[{t, p, s}]}`, the "Film today" cards.
  - `meta/runs`: `{list:[{when, what}]}`, newest first. The page shows the first entry.
- **Fallback inbox:** Google Drive "Kganya Content Inbox (drop footage here)", id `15QaMKnuA6ilfLHMvUsklTy5YjXnlkuJP`, in case he uploads there instead.
- **Engine:** `cine.py` (style and rendering), `synth_cine.py` (beds), `build_studio.py` + `hub3_template.html` + `studio_content.py` (the page's static shell), `studio_items.json` (the built-in fallback items).

## Steps

1. **Find the drop.** `db_list drops`. Tonight's footage is every doc with `status` "waiting". Also check the Drive inbox for anything new. If there's nothing, prepend "no new footage" to `meta/runs` and stop (still do step 10).
2. **Mark it and download.** Set each doc's `status` to "editing" (`db_write update` with its version). For each part, `read_asset` in 4 MiB pieces (`byte_offset`); it saves to disk. Concatenate pieces, then parts, in order into the original file. Drive files: `download_file_content`. Convert any HEIC to JPG with `pillow-heif`.
3. **Look before cutting.** Probe each clip with `cine.register()` to get its fps and HDR flag. Make a contact sheet for each clip (one frame every 0.5 s) and look at all of them. For each clip, write one line: what happens, where the good second is, and whether it's a wide, a detail or a walk-out.
4. **Pick the story of the day.** It runs in time order: morning → training → work or building → getting ready → night. Keep 10–16 shots for a 20–30 s Reel. Each moment opens on its wide and closes on its walk-out. Drop anything shaky, dark, out of focus, or showing an address, a house number, a shipping label, a club member or a stranger's face. Before cutting, read `notes` on every item in "Needs changes": they're his direction, and that card gets re-cut if he asked.
5. **Write the spec** in the `cine_specs.py` format and render with `cine.build()`.
   - Cuts land on the 140 bpm grid (`B`, `BAR`). Most shots last 2 beats; hero moments last 1–2 bars.
   - Use real slow motion only from 120/240 fps clips (`speed=0.25` for 240 fps played at 24, and so on).
   - Letterbox only one moment.
   - Text is at most one small serif line at the start, plus the wordmark at the end.
6. **Also make**, from the same day: 3 story frames (1080×1920 graded stills: where he is, a poll prompt written in the notes, the payoff) and 4–6 graded photos for a carousel when there are good stills.
7. **Check it.** Contact-sheet every output and look at it: no text off-screen or over his face, no black flash, audio peaks ≤ −1 dB, file under 30 MB.
8. **Add it to the page.** `upload_asset` each output (video and a 540-wide poster JPG). Then `db_write set items/{new id}` with `video: "/_blob/<asset id>"`, `poster: "/_blob/<poster id>"`, `stage: "Ready for review"`, the next open posting day (weekdays 18:30, weekends 11:00; check what's already scheduled), caption, tags, sound, about, sources, dur, size, pillar, format. No republish of the page is needed.
9. **Clean up.** For every drop that went into tonight's cuts: delete its part assets (`delete_asset`) and delete the drop doc. Storage is capped at 1 GiB, so this matters. Leave `failed` drops alone unless they're older than 2 days.
10. **Ideas and log.** Read his Google Calendar for the next 2 days and write `ideas/{date}` (3–5 cards each: title, pillar, one line of what to film; never addresses or his partner's name). Prepend a line to `meta/runs` (`when`: e.g. "Fri 18 Dec", `what`: what got cut).

## The look (don't drift from this)

- **Image:** film grade (`GRADE` in `cine.py`), 24 fps, slight grain and vignette. Black and white only when it suits a piece.
- **Motion:** no camera shake, zoom punches, whooshes, pops, emoji, stickers or big captions. Slow push-ins only.
- **Text:** small, lowercase, Instrument Serif italic or tracked Inter Light caps. Often none.
- **Audio:** a placeholder bed cut to 140 bpm. He adds the real song in Instagram, so the Reel itself can't carry copyrighted music.
- **Reference energy:** athlete lifestyle (Rashford, Mainoo), Gunna or Don Toliver in the sound. Calm, confident, expensive.
