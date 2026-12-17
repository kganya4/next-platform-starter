# ListingReady: the production playbook

Every order goes through the same 6 steps. The goal is a **promised time on every order, a quality check before anything goes out, and the same professional delivery every time.**

```
INTAKE → LOG → PRODUCE → QC → DELIVER → GET PAID & FOLLOW UP
 15 min   1 min  per service  5 min   2 min      same text
```

---

## 0. One-time setup
| Item | Use | Cost |
|---|---|---|
| Business number (Google Voice, 580 area code) | All texts and calls. Ring it through to your phone. | Free |
| Order Gmail (e.g. listingready.orders@gmail.com) | Email orders, Netlify form alerts, Drive | Free |
| Google Drive folder `ListingReady/Clients` | One folder per agent, one sub-folder per listing | Free |
| Google Sheet "Orders" | The job board (columns in step 2) | Free |
| Stripe payment links | $39, $15/room, $69, $99, rush +$10/+$20, plus custom amount | ~3% per payment |
| Photo enhancement tool | An AI real-estate editor such as Autoenhance.ai or Imagen AI | Check current pricing |
| Virtual staging tool | An AI stager such as Virtual Staging AI or REimagineHome; BoxBrownie as the human backup | ~$1–3 per photo AI, ~$24–30 human |
| Video tool | CapCut (free), plus the ShortyEdit connector in Claude for cinematic tours | Free and up |
| Watermark | A transparent PNG reading "SAMPLE · ListingReady" (make it in Canva) | Free |

---

## 1. Intake (reply within 15 minutes, 7am–9pm)
When photos arrive, reply with this template:
> Got them, [Name]! [X] photos for [address]. You'll have everything back by **[day, time]**. Anything specific? (Style for staging: modern / farmhouse / classic.)

Things to confirm (ask only what's missing):
- Which services: enhance, staging (which rooms), or video
- Speed: 24h, 12h or 6h
- A staging style, if they have one. If not, default to **warm modern**, which suits most Oklahoma homes.

Full-size originals: if the photos arrived by text, they're compressed. For the final files, ask: *"Can you email or Drive-share the originals? Texts shrink them."*

---

## 2. Log it in the Orders sheet
Columns: `Order # | Received | Due | Agent | Phone | Address | Services | Rooms | Speed | Status | Paid | Drive link | Notes`

- **Order #:** `LR-0001`, counting up.
- **Status:** `New → In production → QC → Delivered → Paid`
- Sort by **Due**. Always work the soonest-due order first.

Make the Drive folder:
```
Clients/
  Jane Smith - Coldwell Lawton/
    412 Elm St/
      00_originals/
      01_enhanced/
      02_staged/
      03_video/
```

---

## 3. Produce

### A. Photo enhancement (~10 min per listing)
1. Upload `00_originals` to the enhancement tool. Settings: **HDR/brightness on, white balance auto, vertical correction on, sky replacement on exteriors only.**
2. Download into `01_enhanced`.
3. Hand-fix only what the tool missed, in Lightroom Mobile or Snapseed: a crooked doorway, an overly blue window.
4. Export as JPG, long edge **2048 px** (the MLS standard). Name the files `412-Elm-St_01.jpg`, `_02` and so on, in tour order: front exterior → entry → living → kitchen → dining → primary bedroom → baths → other bedrooms → backyard.

### B. Virtual staging (~5 min per room)
1. Use the **enhanced** photo as the source, never the raw one.
2. Pick the room type and style (default warm modern). Generate 2–3 versions and keep the most realistic.
3. Check the scale: furniture must fit the room. No sofa blocking a doorway, no bed under a window that's too small.
4. Add a small **"Virtually Staged"** label in the bottom-right corner (12–14 px, white at 80% opacity).
5. Save to `02_staged` as `412-Elm-St_living_staged.jpg`. **Always deliver the unstaged original next to it.**
6. If the AI can't get a room right after 3 tries, send it to BoxBrownie and tell the agent it's on a 48-hour line.

### C. Walkthrough video (~20 min per listing)
**Option 1, cinematic (Claude + ShortyEdit):** upload 8–12 enhanced photos in tour order and paste:
> Turn these listing photos into a 30–45 second cinematic house tour. Keep the exact architecture, furniture, materials and layout. Do not invent rooms, change walls or add features. Open on the front exterior, move through entry, living, kitchen, bedrooms, baths, end on the backyard. Slow, smooth forward camera moves, warm natural light. End card: "[Agent Name] · [Brokerage] · [Phone]".

**Option 2, reliable (CapCut):** use the same photos in order, a slow zoom or pan at 3–4 seconds per photo, cross-dissolve transitions, soft licensed music from CapCut's library, and an end card with the agent's name, brokerage and phone.

Export two versions:
- **Landscape 1920×1080** for the MLS and YouTube
- **Vertical 1080×1920** for Facebook and Instagram Reels

Name them `412-Elm-St_tour_16x9.mp4` and `412-Elm-St_tour_9x16.mp4`.

---

## 4. Quality check (5 min, never skip)
- [ ] Walls, windows, doors and floors match the originals. Nothing added or removed from the real structure.
- [ ] Verticals are straight, there's no haze or halo around windows, and colors look natural, not cartoonish.
- [ ] Staged rooms: realistic scale, no melted objects, extra legs or floating furniture, and the **Virtually Staged** label is on.
- [ ] **Real defects are untouched:** cracks, water stains, damage. Hiding them can get the agent in legal trouble.
- [ ] Video: no invented rooms or warped walls, the end card is spelled right, and the music is licensed.
- [ ] File names, order and sizes are correct, and the originals are included.

---

## 5. Deliver
Share the listing folder as "Anyone with the link can view", then text:
> All done, [Name]! 🎉 **[address]**: [Drive link]
> • 01 Enhanced: [X] photos, MLS-ready
> • 02 Staged: [X] rooms (labeled "Virtually Staged", originals included)
> • 03 Video: landscape + vertical versions
> Want anything tweaked? Just text me. Payment link: [Stripe link]

For a first-time agent, replace the payment line with:
> This one's on us. Next listing is $99 for the full package.

---

## 6. Get paid and follow up
- Mark the order **Paid** when Stripe notifies you.
- **2 days later:**
  > How's [address] doing? If you liked the photos, would you mind writing a sentence I can share? And if you know another agent who'd want this, their first listing's free too.
- Once you have **3–5 real reviews** (with permission), add them to the website.

---

## Free samples for outreach (see CAMPAIGN.md)
Use the same pipeline, but smaller:
- **One** staged room, or **one** 10–15 second video, or **two** enhanced photos.
- Watermark **"SAMPLE · ListingReady"** across the middle at 30% opacity.
- Spend 10 minutes at most per sample. Send it only to that agent, never post it publicly.

## Numbers to watch each week
| Metric | Target |
|---|---|
| Reply time on new orders | Under 15 min |
| On-time delivery | 100% (a late order is free) |
| Redo requests | Under 1 in 10 orders |
| Sample → paying agent | 1 in 5 or better |
