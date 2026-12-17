# The "Free Sample" campaign

## The offer: a small, watermarked preview. Never the finished product.
Give them enough to say "wow" and not enough to use on their listing.

| Lead type (see the `tier` column) | The free sample you make | What they have to buy |
|---|---|---|
| **Vacant** home | **1 staged room**: the best empty living room, before and after | The other rooms, touch-up and video ($99 package) |
| **Price cut / sitting 60+ days** | **A 10–15 second video teaser** from 4–5 of their photos | The full 45-second video plus touch-ups ($99 package) |
| Everything else | **2 touched-up photos**: the darkest interior and the front | All photos ($39) |

**Rules for samples**
- Put a **"SAMPLE · ListingReady"** watermark across the middle, so they can't just download it and use it.
- Send it **only to that agent.** Don't post their photos on your site or social media. The photos belong to them or their photographer.
- Make each sample in **under 10 minutes.** If one takes longer, skip that lead.

## The 3-touch sequence (per agent)
**Day 1 — Text** (the `opening_text` column already has a line written for every listing)
> Hi [Name], it's [You] with ListingReady here in Oklahoma. [opening_text] → [sample link]. I do the whole listing in 24 hours by text. No apps. Your first one's free. Want me to do the rest?

**Day 3 — Follow-up text** (only if they haven't replied)
> Just making sure you saw this. Happy to finish the rest of [address] today. Just reply YES.

**Day 7 — Last text**
> No worries if now's not the time. Save this number. Next listing you get, text me the photos and I'll turn it around in a day.

Then stop. Three texts at most. Don't call unless they reply.

## Daily rhythm (1–2 hours)
1. Open the next 10 leads in `leads/oklahoma-580-leads.csv`, starting with tier A and the vacant homes first.
2. For each, open the Zillow link:
   - Write down the **agent's name and phone** (they're on the listing).
   - Mark `photos_look_bad` as Y or N. If N and it's tier C, skip it.
3. Make 5 samples and send 5 Day-1 texts. Do the Day-3 and Day-7 texts that are due.
4. Log everything in the sheet.

**Goal:** 25 agents a week → about 3–5 replies → about 1–3 paying customers a week to start. Each happy agent tells their office.

## Ways to reach more agents beyond the list
- **Brokerage offices** in Lawton, Enid and Ardmore: call the office manager and offer a free listing for every agent in a sales meeting.
- **The local REALTOR® boards** (Lawton, Enid, Ardmore and others) hold monthly meetings. Show up with printed before-and-after shots.
- **For-sale-by-owner sellers:** same offer at the same price, and they're even less technical.

---

## Channel 1: Facebook + Instagram posts (free)

Post 3× a week on your Page, then share it into local agent groups (follow each group's rules; many allow vendor posts on a set day).

**Post A — before/after (best performer)**
> Empty rooms don't sell. Same room, 24 hours apart. 👇
> Virtual staging $15/room · photo touch-up $39 · walkthrough video $69 — or all three for $99.
> Just text your photos. First listing free: listingready-9yq6.netlify.app
*(Image: before/after from `public/images/examples/`, later your real client work, with permission.)*

**Post B — the problem**
> Agents: if your listing photos were taken on a phone on a cloudy day, buyers are scrolling past. We fix them by text, back in 24 hours. Your first listing is on us → listingready-9yq6.netlify.app

**Post C — the video (Reels/Instagram)**
> Turned 20 listing photos into this walkthrough video. No videographer, no extra trip to the house. $69, back tomorrow. → link in bio

## Channel 2: Cold email (see TODO.md step 8 for setup — never from your main inbox)

**Subject:** quick question about {{address}}
> Hi {{first_name}},
>
> Saw your listing at {{address}} in {{city}}. Would virtually staged rooms or a short walkthrough video help it stand out?
>
> We do photo touch-ups, virtual staging and walkthrough videos for Oklahoma agents — you just text us the photos and get them back in 24 hours. Your first listing is free so you can see the quality.
>
> Examples and pricing: listingready-9yq6.netlify.app
>
> {{your_name}}, ListingReady
> {{mailing_address}}
> *Not interested? Reply "no" and I won't email again.*

**Follow-up, day 4:** "Hi {{first_name}}, just bumping this. Happy to stage one room from {{address}} free so you can see it. Want me to?"
**Follow-up, day 9 (last):** "Last note from me. If you ever need photos fixed fast, just text {{phone}}. Good luck with the sale!"

Rules: one follow-up sequence per agent, stop immediately on any reply or "no", keep the mailing address and unsubscribe line in every email.

---

## Founding Agent offer (first 5 agents only)

Use this in emails and Facebook posts during the 2-week test. Stop offering it once 5 agents have claimed it.

> **Founding Agent spots: 5 total.** Your first listing is free, then the Full Listing Package (enhanced photos + 3 staged rooms + walkthrough video) is **$79 instead of $99 for your first 3 months.**

Track who claimed it in the **Clients** sheet (Notes column: "Founding").
