# ListingReady: To-Do, Costs & Margins

Live site: **https://listingready-9yq6.netlify.app**
Google Drive: folder **ListingReady**, with the **Orders** sheet, the **Clients** sheet and the **Orders (photos)** folder.

Prices checked December 2026 from vendor pages and recent reviews. Lines marked ≈ are estimates, so confirm them when you sign up.

---

## ⭐ The 2-week test (cheapest possible start)

**Goal:** get as many agents as possible in 14 days, almost $0 spent, then decide whether to keep going or quit.

| Item | Cost |
|---|---|
| Google Voice number | $0 |
| Business Gmail | $0 |
| Stripe | $0 (only 2.9% + 30¢ when someone pays) |
| Website (Netlify) | $0 |
| Facebook Page + Instagram + Google Business Profile | $0 |
| Editing tools: free trial credits first, then one month only if needed (cancel at day 13) | $0–60 |
| Mailing address for cold emails (CAN-SPAM). Skip it if you only do Facebook, the free first listing, and personal one-to-one emails to agents who already know of you | $0–15 |
| **Total worst case** | **≈ $75** |

**Skip for the test:** Twilio, Instantly, extra domains, and paid lead data. New cold-email domains need 2–3 weeks of warm-up, which is longer than the whole test.

**Daily (1–2 hours):**
- Post once on Facebook or Instagram and share it into 2–3 local agent groups.
- Send 25 personal emails to agents from the **Leads** sheet: one at a time, using the template in `CAMPAIGN.md`, with the property address in each.
- Make free samples for the vacant-home leads (tier A).
- Reply fast. Speed is the product.

**Free trials:** most AI editing tools give a small number of free images, not a free week of unlimited use. Sign up for 2 or 3 photo tools and 2 or 3 staging tools, and use each one's free credits on your free first listings before paying anyone.

**Day 14 scorecard:** 3+ paid orders, or 10+ agents who tried the free listing and said "wow" → keep going. 0 paid and few replies → stop. You will have spent about $0–75.

---

## A. Already done by Claude

| Done | Notes |
|---|---|
| Website built, condensed, and live on Netlify | About 35% shorter: pricing, how it works and promise merged, 4 FAQs, 4-field form |
| Pre-filled texts on every button | Same message every time, only the service and price change |
| Order form → Netlify | Submissions show in Netlify → Forms (step B5 sends them to your email) |
| Reviews section | Hidden until you have real reviews; add them in `site.config.js` |
| Google Drive: ListingReady folder, Orders sheet, Clients sheet, **Leads sheet (203 agents)**, photos folder | The Clients sheet has a "Free listing used?" column. Look up the agent's phone number to see if they've had their free one |
| 203 ranked leads (Oklahoma 580 area) | In Drive as **Leads - Oklahoma 580**, and in `leads/oklahoma-580-leads.csv` |
| Facebook profile and cover images, plus copy-and-paste text for every sign-up form | `brand/` folder: `facebook-profile.png`, `facebook-cover.jpg`, `SETUP-COPY.md` |
| Production playbook, campaign plan, system design | `OPERATIONS.md`, `CAMPAIGN.md`, `SYSTEM.md` |

**Claude does these the moment you send the info:**
- Put your real phone number and email on the site
- Put your Stripe payment links in the delivery texts
- Add your Google review link once you have one

---

## B. Only you can do these (Claude can't sign up for accounts or verify your identity)

Do them in this order. Steps 1–6 get you taking orders this week.

### 1. Google Voice number — FREE, 10 minutes
1. On your phone, install the **Google Voice** app and sign in with your Google account.
2. Tap **Search** and type **580** to pick a local number.
3. Link your real cell (Google texts you a code).
4. Send Claude the number and it goes on the website.

> Can Claude connect to Google Voice? **No.** Google Voice has no way for software to plug in. That's fine for now: agents text it and you answer from the app. When you're doing 5+ orders a day, you switch to Twilio (step 10), where Claude *can* answer automatically.

### 2. Business email — FREE
Use a separate Gmail, not your personal one, for example `listingready.ok@gmail.com`. That keeps clients out of your personal inbox. Send it to Claude for the website.
*(Upgrade later: `orders@yourdomain.com` with Google Workspace, $7–8.40/month.)*

### 3. Stripe — FREE to open; you only pay a fee when someone pays you
1. Go to stripe.com → **Start now** → enter your email, name and bank account (for payouts). Choose **Individual / sole proprietor** if you have no LLC.
2. Go to **Payment Links** → **New**. Make one link each for Photo Enhancement $39, Walkthrough Video $69, Full Package $99, and Staging $15 (set "customer can adjust quantity" so they can pay for 3 rooms).
3. Send Claude the links.
Fee: **2.9% + 30¢** per payment ($99 → you keep $95.83).

### 4. Editing tools — free trials, then ≈ $45–60/month
- **Photo enhancement:** Autoenhance.ai, ≈ $29/month for 100 photos (≈ 29¢ a photo).
- **Virtual staging:** Virtual Staging AI or similar, ≈ $15–30/month (≈ 75¢–$1 a room).
- **Video:** CapCut, free; ShortyEdit is optional, so check its price.

Start with the free trials and do your free sample listings on them before paying.

### 5. Get form orders in your email — FREE, 2 minutes
Netlify → project **listingready-9yq6** → **Forms** → **Form notifications** → **Add notification** → **Email notification** → form **order** → your business email.

### 6. Google Business Profile (this is where Google reviews come from) — FREE, 20 minutes plus a verification wait
1. Go to business.google.com → **Add business** → "ListingReady".
2. Category: **Photography service** (or "Real estate photographer").
3. Choose **"I deliver goods and services to my customers"**, then **hide your address**, and list the service area: Lawton, Enid, Ardmore and so on.
4. Verify it (Google may ask for a short video).
5. Once it's live: **Ask for reviews** → copy the link → send it to Claude.
6. After each happy free-listing client, text: *"Glad you liked it! Would you leave a quick Google review? [link]"*. Real reviews show on Google and Claude adds them to the site.

### 7. Facebook Page + Instagram — FREE, 20 minutes
1. facebook.com/pages/create → name it "ListingReady", category **Photography Service**.
2. Profile photo: the blue house logo (`public/favicon.svg`). Cover: a before/after image (`public/images/examples/`).
3. Link Instagram in Page settings → **Linked accounts**.
4. Join the local groups agents are in, such as "Oklahoma Realtors" and "[Town] Real Estate". Post templates are in `CAMPAIGN.md`.

### 8. Cold email to 1,000–5,000 agents — ≈ $90–150/month
**Don't send cold email from your main email or website domain.** If it gets flagged as spam, your order emails stop arriving.
1. Buy **3 cheap look-alike domains** (≈ $12/year each), for example `getlistingready.com` and `listingreadyok.com`. Use Netlify or Namecheap.
2. Create **2 mailboxes on each** with Google Workspace (6 × $7 = **≈ $42/month**).
3. Sign up for **Instantly.ai** Growth (**$47/month**) and connect the 6 mailboxes. Turn on **warm-up** and **wait 2–3 weeks** before sending.
4. Each mailbox sends ≈ 40 a day, so 6 mailboxes ≈ 5,000 a month.
5. **The law (CAN-SPAM):** a real physical mailing address in every email (a PO box or virtual mailbox is ≈ $10–20/month, so you don't need your home address), an unsubscribe link (Instantly adds it), and an honest subject line. Cold *email* to businesses is legal; cold *texting* with automated tools is not (TCPA).
6. **Agent email lists:** the Oklahoma Real Estate Commission's public licensee search, brokerage "Our Agents" pages, or Apollo.io (free tier, or ≈ $49/month for more). The email template is in `CAMPAIGN.md`.

### 9. Domain for the website (optional) — ≈ $12/year
For example `listingreadyok.com` instead of `listingready-9yq6.netlify.app`. Buy it in Netlify → **Domains** and it connects automatically.

### 10. LATER (Phase 2, around 5+ orders a day): the AI assistant
**Twilio** (the business phone number Claude can answer):
1. twilio.com → sign up → buy a 580 number, **≈ $1.15/month**.
2. Complete **A2P 10DLC registration** (carriers require it before a business can text). Pick **Sole Proprietor** or **Low-volume standard**. Fees are ≈ $4–45 one-time plus ≈ $1.50–10/month, and approval takes 1–3 weeks; check the exact fees in the Twilio console.
3. Texts cost ≈ 1.3¢ each and picture messages ≈ 2¢ each, including carrier fees.

**Anthropic API key — what it is:** a password that lets *your* system (not this chat) talk to Claude. You pay per use, like a phone bill by the minute. This chat subscription is separate and doesn't cover it.
1. platform.claude.com → sign up → **Billing** → add $10 credit.
2. **API keys** → **Create key** → save it somewhere safe. Never post it publicly.
3. When Phase 2 is built, you'll paste it into Netlify's settings (Claude will tell you where).

---

## C. What it costs

### To start (Phase 1, this week)
| Item | One-time | Monthly |
|---|---|---|
| Google Voice, Gmail, Netlify site, Facebook, Google Business Profile | $0 | $0 |
| Stripe | $0 | $0 (fees only when paid) |
| Editing tools (after free trials) | $0 | ≈ $45–60 |
| **Total to start taking orders** | **$0** | **≈ $45–60** |

### Adding cold email (step 8)
| Item | One-time | Monthly |
|---|---|---|
| 3 sending domains | ≈ $36 | — |
| 6 Google Workspace mailboxes | — | ≈ $42 |
| Instantly.ai | — | $47 |
| Mailing address (CAN-SPAM) | — | ≈ $10–20 |
| Lead data (Apollo, optional) | — | $0–49 |
| **Subtotal** | **≈ $36** | **≈ $100–160** |

### Phase 2 automation (later)
| Item | Cost |
|---|---|
| Twilio number | ≈ $1.15/month |
| A2P registration | ≈ $4–45 one-time + ≈ $1.50–10/month |
| Each text | ≈ 1.3¢ (picture text ≈ 2¢) |
| AI assistant reply, Claude Haiku 5.5 | ≈ 0.06¢ each |
| AI assistant reply, Claude Sonnet 5.5 (smarter) | ≈ 1.2¢ each |
| AI assistant reply, Claude Opus 5.5 (smartest) | ≈ 2.5¢ each |

**Concrete examples** (one order ≈ 8 texts back and forth plus ≈ 20 photos sent in):
| | Texts (Twilio) | AI (Sonnet) | Total |
|---|---|---|---|
| **10 texts** | ≈ 13¢ | ≈ 12¢ | **≈ 25¢** |
| **1 order** | ≈ 50¢ | ≈ 10¢ | **≈ 60¢** |
| **100 customers × 2 orders a month** | ≈ $100 | ≈ $20 | **≈ $120/month** |

> Tip: photos sent by text get compressed by carriers and lose quality. For best results, ask agents for a Google Drive or Dropbox link, or email. That also cuts the Twilio bill roughly in half.

---

## D. Margins (Phase 1, per order)

| Service | Price | Tools | Stripe | Texts | **Profit** | Your time | **Per hour** |
|---|---|---|---|---|---|---|---|
| Photo Enhancement (25 photos) | $39 | ≈ $7.25 | $1.43 | $0 (Google Voice) | **≈ $30** | 15 min | ≈ $120 |
| Virtual Staging (2-room minimum, $30) | $30 | ≈ $2 | $1.17 | $0 | **≈ $27** | 10 min | ≈ $160 |
| Walkthrough Video | $69 | $0–5 | $2.30 | $0 | **≈ $62–67** | 20 min | ≈ $190 |
| **Full Package** | **$99** | ≈ $12–17 | $3.17 | $0 | **≈ $79–84 (≈ 80%)** | 40 min | **≈ $120** |
| Rush add-on | +$10 / +$20 | $0 | +30–60¢ | $0 | **≈ +$10–19** | — | — |

**Break-even:**
- Phase 1 (≈ $60/month): **1 package a month.**
- With cold email (≈ $220/month all-in): **3 packages a month.**
- 100 customers × 2 packages ≈ $19,800 revenue a month, ≈ $15,500 profit after tools, fees, Twilio and AI. At that point it's ≈ 130 hours of editing a month, so it's time to hire a $15–20/hr editor or automate more.

**The free first listing** costs you ≈ $15 in tools plus ≈ 40 minutes. Track it in the **Clients** sheet by phone number. Abuse is unlikely, and as you said, it doesn't matter much.

---

## E. The logo
The current logo is a blue rounded square with a white house, followed by the word **ListingReady**, top-left on the site. It's simple and works at tiny sizes (browser tab, Facebook profile). It's fine for launch. A designer on Fiverr can do a custom logo later for $20–50.
