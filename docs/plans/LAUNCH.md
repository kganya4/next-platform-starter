# Launch week plan (Tue Dec 15 – Sun Dec 20, 2026)

The founder wants a working product to show and sell by Sunday, at zero running cost. This plan
reorders M1–M5 so the selling loop works first: a shopper explores a building, books a tour, and the
owner works that lead in a CRM. It replaces the milestone order in the brief for this week only;
the milestone docs still apply to each piece.

## Product shape (D-019)

One product, two sides, one login, like a Zillow listing plus Zillow Rental Manager:

- **Shopper side** (public, no login): `/p/<property>` with the 3D building, homes list, floor
  plans, prices with fees, window view, walkthrough embed, and tour booking with pre-qualification.
- **Owner side** (`/console`): properties, homes and prices, a leads inbox and pipeline, lead
  detail with timeline and notes, tours calendar, tour availability, follow-up templates, and a
  share link for each property.

## Zero-cost stack (D-020)

| Need             | Free choice                                                                        | Paid upgrade later   |
| ---------------- | ---------------------------------------------------------------------------------- | -------------------- |
| Web hosting      | Netlify (founder's account), `*.netlify.app` address                               | own domain (~$16/yr) |
| Database         | Neon free tier (Postgres + PostGIS)                                                | Neon paid            |
| Email follow-up  | Resend free tier, or Gmail SMTP from a free Gmail account                          | Resend paid          |
| Texting          | "Text" button opens the agent's own phone with the message filled in               | Twilio automation    |
| Calendar         | built-in availability + .ics invite; Google Calendar connect (free Google project) | Calendly             |
| Walkthrough      | Matterport embed by link (Matterport's free plan allows one space)                 | Matterport paid      |
| Photoreal stills | Blender (free), rendered by us                                                     | —                    |

## Schedule

| Day | Work                                                                                                                                                                             |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tue | Plan. CRM data model (lead stages, notes, activities, pre-qualification answers, consent). Tour availability and booking logic with tests.                                       |
| Wed | Shopper page `/p/<slug>` with booking form → lead + tour. Console leads inbox, lead detail, pipeline, tours list.                                                                |
| Thu | 3D engine in the app (from the prototype): physically based sky, accurate sun and soft shadows, better materials, water, glass. Industry-style floor plans with room dimensions. |
| Fri | Follow-ups: confirmation and reminder emails, .ics invites, text templates, after-tour nudge. Pre-qualification fit flags. Matterport field. Blender stills for the pitch.       |
| Sat | Go live on Netlify + Neon, end-to-end test on phones, accessibility audit, demo property polish, one-page pitch.                                                                 |
| Sun | Buffer and fixes. Launch.                                                                                                                                                        |

## Needs from the founder

1. A free Neon account (or approve Netlify's database add-on) so the live site has a database.
2. Link the GitHub repository to a Netlify project (Netlify: Add new project → Import from GitHub →
   `next-platform-starter`). Claude's Netlify connection can read projects and settings but cannot
   link a repository.
3. A free Gmail address for the product (for example a twinlease inbox) to send follow-up email.

## Rules that still hold

Sample data is labelled. Prices always show the total with required fees. Pre-qualification uses
only the property's published criteria, asks every shopper the same questions, counts all lawful
income, and never rejects anyone by itself. No floor plans or tours copied from other companies.
