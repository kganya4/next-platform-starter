# ListingReady — how to run it, start to finish

## 0. Do these once (about 30 minutes)
| What | How | Cost |
|---|---|---|
| **Business phone number** (texts and calls) | Sign up at voice.google.com with a Google account and pick a number in your target area code, e.g. 701 for ND, 307 for WY, 405 for OK. Install the Google Voice app on your phone. | Free |
| **Business email** | Create a Gmail like `listingready.orders@gmail.com`. Upgrade to Google Workspace with your own domain later. | Free |
| **Put both on the site** | Edit `site.config.js` and replace the phone number and email. | — |
| **Go live** | Netlify: Add new site → Import from GitHub → this repo, branch `claude/gifted-bell-rw2yno`. Under Site settings → Forms, turn on email notifications to your Gmail. | Free |
| **Get paid** | Create Stripe (or Square) payment links for $39, $15, $69 and $99, plus "custom amount". | ~3% per payment |
| **Job tracker** | One Google Sheet with these columns: Date in, Agent, Phone, Address, Service, Due by, Status, Paid?, Notes. | Free |
| **Delivery folder** | A Google Drive folder called "Deliveries" with one sub-folder per job. | Free |

## 1. Tools for doing the work
Try each one on 5 test photos before your first real job. Check current prices yourself; they change.

- **Photo touch-up:** an AI real-estate photo enhancer such as Autoenhance.ai or Imagen AI. Upload, get fixed photos back in minutes. Free option: Lightroom Mobile with a real-estate preset. Use Snapseed for manual fixes.
- **Virtual staging:** an AI staging tool such as Virtual Staging AI or REimagineHome, at about $1–3 per photo. If a room comes out weird, send it to BoxBrownie (human editors, ~$24–30). You'll lose money on that one, but the customer stays happy.
- **Walkthrough video:**
  - **Option A (from your reel):** in Claude, add the ShortyEdit connector (Settings → Connectors → Add custom connector → `https://mcp.shortyedit.com/mcp`). Upload the photos and paste the prompt below.
  - **Option B (manual, always works):** in CapCut, put the photos in order: front exterior → entry → living → kitchen → bedrooms → baths → backyard. Use slow zooms (Ken Burns) at 3–4 seconds each, soft music, and an end card with the agent's name and phone.

**Video prompt (Option A):**
> Turn these listing photos into a 30–45 second cinematic house tour. Keep the exact architecture, furniture, materials and layout of this home. Do not invent rooms, change walls, or add features that aren't in the photos. Open on the front exterior, move through the entry, living room, kitchen, bedrooms and bathrooms, and end on the backyard. Use smooth, slow forward camera moves and warm natural light. End card: "[Agent Name] · [Phone]".

## 2. Running a job, step by step
1. **The order comes in** by text, email or a website-form email. Reply **within 15 minutes** during the day (Template A).
2. **Get the photos.** Agents text them, email them, or share a Google Drive link. If the photos are huge, have the agent email them.
3. **Log the job** as a new row in the Sheet. Set "Due by" to the time received plus 24, 12 or 6 hours.
4. **Do the work** with the tools above. Name the files `123-Main-St_01.jpg` and so on.
5. **Check quality before you send. Every time.**
   - Do the walls, windows and doors match the original?
   - Are the lines straight, with no weird blobs, extra legs on furniture, or melted objects?
   - Does every staged photo have a **"Virtually Staged"** label in a corner? Is the original included?
   - Does the video show no invented rooms or features, with the end card spelled right?
   - Is the photo of any real defect left unedited (cracks, water stains)? **Never hide defects. That can get the agent in legal trouble.**
6. **Deliver.** Put the files in a Drive folder, set it to "anyone with link can view", and text the link with Template B.
7. **Get paid.** Send the matching payment link in the same text. Mark "Paid?" when the money comes in.
8. **Follow up after 3 days** with Template C. Ask for a review and a referral.

## 3. Text templates
**A — Confirming the order**
> Hi [Name], this is [Your name] with ListingReady. Got your photos for [address]! You'll have them back by [time]. Your first listing is on us. 👍

**B — Delivering**
> All done! Here are your finished photos for [address]: [Drive link]. Staged photos are labeled "Virtually Staged" per MLS rules, and originals are included. Anything you want changed, just text me. Payment link: [Stripe link]

**C — Asking for a review and referral**
> Hi [Name], how's [address] doing? If you were happy with the photos, would you mind writing a quick sentence I can put on my website? And if you know another agent who'd want this, I'll do their first listing free too.

## 4. Getting your first 10 customers (this week)
1. Open Zillow or Realtor.com and search one small town at a time, e.g. Minot ND, Casper WY, Enid OK, Dodge City KS.
2. Find listings with **dark, crooked phone photos or empty rooms.** Note the agent's name and phone (it's on the listing).
3. Download 2–3 of their photos and fix them for free (touch-up plus one staged room).
4. Text the agent:
   > Hi [Name], I saw your listing at [address]. I touched up a couple of the photos for free, take a look: [link]. I do the whole listing in 24 hours, and your first one is free. Just text the photos to this number.
5. Aim for **20 texts a day.** Expect 1–3 replies. Small-town agents talk to each other, so one happy agent brings the rest of the office.
6. Once you have 3–5 **real** quotes from agents (with their permission), add a reviews section to the site.

## 5. The numbers
- Your cost per Full Listing Package is roughly **$5–15** in AI tools, plus 30–45 minutes of your time. You keep about **$85–95** per $99 package.
- **10 packages a week ≈ $3,500–4,000 a month.**
