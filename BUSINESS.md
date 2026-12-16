# ListingReady — market check and launch plan

## Verdict: feasible. Go.
Low startup cost, real demand, and a clear angle against competitors. The risk is crowding, not demand. You win on simplicity and speed, not on price.

## Why it works
- **The target group is real and large.** The median REALTOR® age is 57 (NAR 2026 Member Profile). Half of all agents are in your 50+ target group.
- **Agents mostly aren't using these tools themselves.** Only about 2% use virtual staging daily, and 4% use 3D or virtual tours daily (NAR 2024).
- **Buyers care.** Buyers' agents rate photos (73%), videos (48%) and virtual tours (43%) as highly important (NAR 2025 Profile of Home Staging).
- **The margins are big.** AI staging costs about $1–3 a photo. Human-edited staging sells for $24–30 at BoxBrownie and $20–50 in general. AI tools for the walkthrough video (like the ShortyEdit connector in your reel) cost a few dollars per job.

## The risk
- **Crowded market:** BoxBrownie, PhotoUp and Bella Virtual all sell this, at about $1–2 per edited photo and a standard 24-hour turnaround.
  - **Your angle:** they all make agents upload to a portal. You take a text. Sell the service, not the editing.
- **MLS / fair-advertising rules:** you must label virtually staged photos and can't hide defects. The site promises a "Virtually Staged" label and always sends the original too.
- **AI video can invent things,** such as warped walls or rooms that don't exist. Check every video before you send it.

## Pricing on the site (edit in app/page.jsx)
| Service | Price | Your rough cost |
|---|---|---|
| Photo touch-up | $39/listing (≤30 photos) | ~$1–10 |
| Virtual staging | $15/room | ~$1–3 (AI) to ~$24 (outsourced) |
| Walkthrough video | $69/listing | a few $ in AI credits + your time |
| Full package (all three) | $99 | ~$5–15 |
| Rush | +$10 (12h), +$20 (6h) | — |

## How to find non-technical agents (no Zillow scraping needed)
1. **Find listings with weak photos.** Search your area on Zillow or Realtor.com. Dark, crooked phone photos and empty rooms mean that agent is a lead. Call or text them: "I fixed 3 of your photos for free, want to see?" Send before and after shots.
2. **Check state license lookups.** They are public and list how long each agent has held a license. Long-licensed agents skew older.
3. **Talk to brokerage office managers.** One manager can put you in front of 20–100 agents at a sales meeting. Offer a free first listing for the whole office.
4. **Show up at local REALTOR® association events and caravans.** Older agents still go to these in person.
5. **Ask happy clients to refer you.** Agents talk to other agents, so give a free listing for every referral.

## Before you launch, fill in
- `site.config.js`: a real business number that can receive texts (Google Voice or OpenPhone), a real email, and your business name.
- See OPERATIONS.md for the full start-to-finish system.
- Set up a payment link (Stripe or Square).
- Deploy on Netlify. The order form uses Netlify Forms, and submissions show up in the Netlify dashboard.

## Niche: Oklahoma's 580 area code (checked Dec 16, 2026)
The 580 area code covers Lawton, Enid, Ardmore, Ponca City, Duncan, Altus, Elk City, Woodward, Clinton, Weatherford and Guymon.
- A Zillow search of single-family listings in Altus, Elk City, Woodward and Duncan found 353 homes. **None of the first 100 had a 3D or virtual tour.** Video and staging are basically unused there.
- Across the 11 towns above, **10 listings say "vacant" in the description**. Empty rooms are exactly what virtual staging is for.
- `leads/oklahoma-580-leads.csv` has 110 listings to start with. Vacant homes are at the top. Open each Zillow link, check the photos, and copy down the agent's name and phone from the listing.
