# Architecture decisions

Each entry: the decision, options considered, and why. Newest last. Change a decision by adding a new
entry that supersedes the old one.

## D-001 Monorepo: pnpm workspaces + Turborepo (M0)

**Options:** pnpm + Turborepo, Nx, npm workspaces. **Chosen:** pnpm + Turborepo, as the brief specifies.
Fast installs, strict dependency isolation, task caching. Workspace packages ship TypeScript source;
Next.js transpiles them (`transpilePackages`), so there is no package build step to keep in sync.

## D-002 ORM and migrations: Drizzle (M0)

**Options:** Prisma, Drizzle. **Chosen:** Drizzle ORM + drizzle-kit.

- No query-engine binary to download (Prisma's engine download is blocked in some build sandboxes and
  adds serverless cold-start weight).
- SQL-first: row-level security, PostGIS and roles live in plain SQL migrations next to generated ones.
- Typed queries that map 1:1 to SQL, which matters for RLS reasoning and for analytics queries (M6).
  CI fails if `schema.ts` changes without a generated migration.

## D-003 Database: Postgres 16 + PostGIS (M0)

Property location is `geometry(Point, 4326)` with a GiST index (nearby search, context buildings in M7).
Floor-plan geometry is stored in building-local metres as JSON rings: it is edited, rendered and
diffed as documents, not queried spatially. Money is integer cents; date-only values are `date`.

## D-004 Authentication: Auth.js v5 (M0)

**Options:** Clerk, Auth.js. **Chosen:** Auth.js v5 with JWT sessions; organizations and roles modelled in
our own tables.

- No per-user vendor cost or lock-in; identity data stays in our database (SOC 2 scope is simpler).
- Clerk would give hosted orgs and SAML sooner. If enterprise SSO demand outpaces D-006, revisit.
- Risk: v5 is still beta. The exact version is pinned and all auth code is in `apps/web/src/auth.ts`.
  Passwords: bcrypt cost 12, constant-time path for unknown emails. Sign-in and sign-up are rate limited
  (in-memory now; moves to Redis when the worker stack lands, STATUS.md).

## D-005 Tenant isolation: Postgres row-level security with a per-transaction role (M0)

**Options:** application-level `where org_id = ?` only; RLS with a dedicated login role; RLS with
`SET LOCAL ROLE`. **Chosen:** RLS + `SET LOCAL ROLE twinlease_tenant` inside `withTenant(db, orgId, fn)`.

- Every table with `org_id` (except `memberships`) has RLS enabled and a `tenant_isolation` policy on
  `app.org_id`. A test fails if a new tenant table lacks it.
- The tenant role cannot read `users`, `organizations` or `memberships`, and can only INSERT/SELECT
  `audit_logs` (append-only).
- RLS is ENABLEd, not FORCEd: the owner connection (migrations, seed, auth, workers) bypasses it by
  design. Request handlers must use `withTenant` for tenant data; review checks this.
- Works on any Postgres host with one connection string; no second login role to provision.

## D-006 Enterprise SSO: generic OIDC now, SAML through a broker later (M0)

OIDC covers Okta, Entra ID and Google Workspace. SAML-only customers will connect through an
open-source SAML-to-OIDC broker (e.g. BoxyHQ SAML Jackson, self-hosted) in M5/M8, so the app keeps one
SSO code path. SSO users are linked by verified email and must be invited to an organization.

## D-007 Hosting for web: pending (M0)

The brief defaults to Vercel. This repository was created from Netlify's Next.js starter, so a
`netlify.toml` for the monorepo is included. Both need a managed Postgres with PostGIS (e.g. Neon,
Supabase, AWS RDS). **Waiting on the user** (brief section 10: hosting account). The app is
host-agnostic: it needs `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL` and runs migrations at build.

## D-008 Roles: strictly ordered owner > admin > manager > agent > viewer (M0)

Permissions map to a minimum role (`packages/schema/src/roles.ts`). A linear order is enough for the
brief's roles; property-scoped grants (an agent for one property only) come with M5 if needed.

## D-009 Personal data (M0)

Encryption at rest is provided by the managed Postgres volume encryption (required of whichever host
D-007 picks). Field-level envelope encryption for lead contact fields is added in M3, when leads are
first captured. `leads.retain_until` supports retention; the purge job lands in M8. Integration
credentials are never stored in the database, only a reference to a secret (`credentials_ref`).
ID images and smart-lock codes are never stored: only provider reference ids.

## D-010 Design system: Tailwind v4 + generated CSS variables (M0)

Tokens live in `packages/ui/src/tokens.ts`; `tokens.css` is generated and a test fails on drift. Tests
enforce WCAG AA contrast for every text pair and 3:1 for unit-type fills in both themes. Tailwind's
spacing base is set to 8px so the utility scale is the 8-pt scale. One family: Inter.

## D-011 Starter template removed (M0)

The Netlify demo pages (blobs, edge, quotes) were removed; nothing in them applies to Twinlease.

## D-012 Sample data without the reference prototype (M0)

`reference/building-explorer.html` was not in the repository. Harbor Row (6 floors, 40 homes, 5 unit
types, fees, a concession) is invented, generated deterministically, and flagged `is_sample` so every
screen shows "Sample data". Revisit when the prototype is provided.

## D-013 Toolchain versions (M0)

TypeScript 6.0 (typescript-eslint does not support 7 yet). ESLint 9 flat config. Node 22.

## D-014 Reference prototype created (supersedes the gap in D-012)

The founder had no prototype, so `reference/building-explorer.html` was written as the interaction
spec for M1: a single-file three.js scene of Harbor Row (same generator and seed as the database
seed), with type filters, an "available only" toggle, a floor cutaway, a top-down plan view, a
"view from this window" camera, a December sun study for Seattle's latitude, a home details sheet
with the total monthly price including required fees, lease-term and occupant choices, and an
accessible list view. It is a spec, not code to keep (brief rule 8).

## D-015 Name and domain (pending purchase)

"Twinlease" shows no existing company or product in a web search (not a trademark clearance).
Closest competitor found: 3D Estate's "3D Twin". `twinlease.com` is a premium domain (about $1,725);
`twinlease.app` (about $16 first year), `twinlease.co` and `gettwinlease.com` are available at
normal prices. Recommendation: buy `twinlease.app` and `gettwinlease.com` now, and revisit
`twinlease.com` after funding. Purchase needs the founder's approval because it spends money.

## D-016 Hosting recommendation (updates D-007)

The founder already has a Netlify account, so the web app stays on Netlify. The database needs to
be Postgres with PostGIS. Netlify's built-in database requires a credit-based plan; Neon's free
tier supports PostGIS and works with the existing code unchanged (one `DATABASE_URL`). Connecting
the GitHub repository to Netlify and creating the Neon account need the founder to sign in once;
this session cannot create accounts or reach the Netlify API.

## D-017 Explorer v2 from founder feedback

Founder testing on a phone found the first explorer hard to use. v2 changes the spec for M1:
an always-visible homes list beside (desktop) or under (phone) the 3D view; strong unit-type colours
and large type chips; rotate and zoom buttons; a floor stack; a real floor-plan mode (plan drawings
on each home, ceilings removed, numbers shown); plan thumbnails on every list card; saved homes;
"Look out the window" placed inside the home at its real height and facing; and a tour request
flow. Interaction patterns follow what leasing shoppers already know (3D Estate apartment browser,
Zillow tour sheet) without copying either product's look.

## D-018 Tours, CRM and pre-qualification (plan for M4/M5)

- Scheduling is an adapter: Google Calendar first (free, most leasing teams already use it), then
  Calendly and PMS tour calendars. Sample slots until a calendar is connected.
- A tour request creates a lead in our own CRM tables (`leads`, `tours`) and can sync out to the
  PMS or a CRM later.
- Follow-up assistant: confirmation and reminder texts, a reschedule link, and a nudge after the
  tour. SMS and voice providers (Twilio or similar) cost money per message; choosing one is a
  founder decision before launch. Calls by an AI voice need clear disclosure and consent (TCPA).
- Pre-qualification is about the property's published criteria only: move-in date, lease term,
  household size against occupancy limits, pets, and optional income against the published ratio,
  with all lawful income sources counted (vouchers and benefits included). It never asks about or
  infers protected characteristics, never blocks a tour by itself, and every shopper gets the same
  questions. It flags fit for the leasing team; it does not reject people.
- Adults on the lease change the price only where a fee is billed per adult (water and sewer at
  Harbor Row). The explorer says so next to the control.

## D-019 One product, two sides

Founder asked whether the shopper experience and the owner's CRM should be separate products. They
are one product with one login, like a Zillow listing plus Zillow Rental Manager: a public shopper
page per property (`/p/<slug>`) and the owner console (`/console`) with leads, pipeline and tours.
Selling one thing is simpler, and every tour booked on the shopper page lands in the owner's CRM.

## D-020 Zero running cost for launch week

Founder wants to spend nothing until there are customers. Free choices: Netlify hosting on a
`*.netlify.app` address, Neon free Postgres, texting from the agent's own phone through prefilled
`sms:` links (no Twilio bill), email through `mailto:` now and a free email tier later, built-in
tour hours instead of Calendly, and Blender (free) for photoreal stills. Domains wait until a
customer is close. See `docs/plans/LAUNCH.md`.

## D-021 Brand structure under Pankop Holdings

The founder owns Pankop Holdings LLC and plans property management, construction and realty arms.
Twinlease keeps its own product name and is presented as "a Pankop Holdings company". It is sold to
other owners and property managers, who would hesitate to buy from a brand that carries a
competitor's name, and a separate brand can later be spun out or sold on its own. Pankop's own
property management becomes Twinlease's first customer. Accounts use the existing Pankop Holdings
Gmail (plus-addressing for sign-ups) instead of new Google accounts. Legal form (a DBA now, a
subsidiary LLC later) is for the founder to confirm with an accountant or lawyer.

## D-022 Pivot: Pankop Property Management for small owners (1–10 units)

The founder looked at large managers (one had 180+ communities on Apartments.com) and decided not
to compete there. The target is now mom-and-pop owners of single-family homes, duplexes, triplexes
and small multifamily (up to about 10 units). Research (December 2026) supports this:

- Individual investors own about 70% of rental units in buildings with four or fewer units (2021
  Rental Housing Finance Survey, via the Congressional Research Service).
- Software for these owners is already cheap or free (Baselane, TurboTenant, Innago, RentRedi), so
  selling software alone is a race to the bottom. What owners pay for is management: typically
  8–12% of rent each month plus a leasing fee (10–15% is quoted for 2–4 unit buildings).

So the business is a **service with better tools**: Pankop Property Management manages the
building, and this codebase is its in-house system. Every managed property gets its own listing
page with a to-scale 3D model, floor plans and walk-through, built from the owner's plans in about
a week. Rent collection and banking use an existing free tool (such as Baselane) instead of being
built here. This supersedes the "sell Twinlease to other managers" part of D-021; the
Twinlease name can stay as the internal product name.

Managing rentals for other owners in Oklahoma requires a real estate broker license through the
Oklahoma Real Estate Commission (OREC). Until the founder holds one, Pankop must work under a
licensed broker or manage only properties it owns. The founder confirms this with OREC or a lawyer
before signing a management agreement.

## D-023 Property-first viewer

The listing opens on the whole property (all homes, with live status and total monthly price on
each), then drops into one home: floor plan by floor, 3D cutaway, room-by-room views and a
first-person walk that can climb the stairs. The prototype is `reference/property-viewer.html`. All
property-specific data sits in one `PROPERTY` object and one floor-plan description, so a new
client's building is a data change, not a rebuild.

## D-024 One walk-through, and photo-quality stills from the same model

Founder feedback on the first property viewer: switching to 3D or Rooms stalled, Rooms jumped
between spots, there was no obvious way into a home from the property view, and the rear parking had
no driveway. Changes:

- **No stalls.** All lamps sit in one always-visible group and are dimmed instead of hidden, so the
  light count never changes. A changing light count makes three.js recompile every material, which
  caused the stall. Shaders are compiled and textures uploaded behind the loading screen. Sun shadows
  are only redrawn when something changes. Render resolution steps down on slow devices.
- **Walk through** replaces both Rooms and Walk:
  - Room buttons walk you to the room, including up the stairs, using a navigation grid with
    pathfinding.
  - Tapping the floor walks you to that spot.
  - A forward button (hold to walk, tap for one step) and turn buttons.
  - A mini map shows your position and the direction you face.
- **Walk in.** Choosing a home on the property view opens a card with Walk in, 3D and Plan. Walk in
  flies to the front door and steps inside.
- **Driveway** on the east side, from the street to the rear parking, with a curb cut.
- **Photo-quality stills.** The same model is exported to glTF, rendered with Blender Cycles (free),
  and denoised with Intel Open Image Denoise (free). See `reference/render/`. An AI video pass on
  top (as in tools such as Higgsfield) costs credits, so it waits for the founder's approval
  (zero-spend rule).

## D-025 Hybrid walk-through: live model plus 360° photos, and a premium intro

The founder found the live model plain next to the Blender stills, and the 3D cutaway had no way
inside. Changes:

- **360° photos.** Path-traced panoramas are rendered at ten spots in the home (Blender Cycles and
  Open Image Denoise, free). When you stop on a spot, the photo fades in over the live model. When
  you move, the live model returns. Glowing rings on the floor mark the other spots, and the room
  buttons go to the spot for each room.
  - Photo tours (Zillow 3D Home, Matterport) only hop between photos. This viewer lets you walk
    anywhere and still get photo-quality views. A "Live 3D" switch turns the photos off.
- **Analog stick** replaces the forward and turn buttons. Push in any direction to walk that way;
  the view eases round when walking sideways.
- **Tape measure.** Tap two points on any surface, including over a photo, to get the true
  distance. The model is to scale, so this works; photo tours cannot do it.
- **Step in from 3D.** Hovering a room in the cutaway shows "Step into …". Tapping it fades you
  inside at that spot, or at the nearest photo spot.
- **Intro and theme.** A full-bleed hero uses a rendered street view (marked "Rendering · Sample
  property"), with price from, availability, layout and size, and buttons to step inside or explore.
  The whole page moves to a dark, glass theme with a mint accent; the floor plan stays on light
  paper for legibility.
- **Fix:** the street was drawn under the lawn and never showed. It now sits above it.

Images live in `reference/assets/`. A new property means re-running `reference/render` for its spots.

## D-026 Photo mode glides between photos; tour booking; drone intro

The founder's phone recording showed that walking with the stick dropped the view to the plain live
model between photo spots. So the 3D didn't match the renders. Changes:

- **Photo mode stays photo-real.** In "360° photo" mode the stick, floor taps and room buttons glide
  from spot to spot. The two photos are projected on room-sized spheres around where each was
  taken, and cross-faded, so near walls move with you and the view never falls back to the model.
  Routes go through other spots when the target is out of sight, and up the stair (16 spots now,
  including both ends of the stair). "Live 3D" keeps free walking anywhere.
- **Book a tour is a real flow:** home and tour type (self-guided, agent, live video) → day and time
  → details → confirmation with an "Add to calendar" file.
  - Every visitor gets the same questions; nothing asks about protected characteristics. Service
    and assistance animals are stated not to be pets.
  - Times are marked "Sample times". This page has no booking server, so the confirmation says the
    request was not sent; the live product posts the same answers to the leasing inbox.
- **Drone intro.** The hero plays a slow, silent, looping aerial flight rendered in Blender (the lawn
  extended to a hazy horizon, leafy trees), with the street rendering as poster and fallback. It
  pauses off-screen and for reduced motion. The hero is shorter so the viewer starts sooner.
- **Fix:** a long press on the viewer's controls no longer pops up the phone's copy menu.

## D-027 Guided layout: one next step, three views (UX polish, sections 1–2)

The founder found the viewer clunky: too many toggles, everything shown at once. The audit and plan are
in `docs/plans/UX1.md`. Changes:

- **One next step.** A right rail (desktop) or a bottom bar (phone) always shows the chosen home, its
  total monthly price and one primary button: "Book a tour", then "Apply now", then "Sign lease".
  A four-step path (Explore → Choose a home → Tour → Apply & sign) shows where the visitor is.
  Apply and Sign are placeholders in this sample until the conversion work (section 4).
- **Less at once.** The rail shows price, size and move-in date; the cost breakdown, what's inside and
  room sizes open on tap. Lighting, furniture, season and room sizes moved into one
  "Light & furniture" pop-over.
- **Three views:** Building, Floor plan (3D or 2D) and Walk-through, one tap apart, with breadcrumbs.
  Every camera change is an eased flight (650–900 ms). The camera is clamped so it can't be lost, and
  "Reset view" returns to the starting angle in every view.
- **Filters** (bedrooms, total monthly cost, move-in by) sit in one compact sheet. Matching homes glow
  on the model and in the picker; the rest dim. Filters use only home facts, never anything about the
  visitor.

## D-028 Founder walk-through fixes; tours stay free

From the founder's second walk-through:

- **Intro:** the drone flight now alternates with a slow pan along the front lawns.
- **Phone details sheet:** swipe the bottom bar up to open it, drag its handle down or tap × to close
  it. The bar shows a "Details" label so the sheet is easy to find.
- **Walk-through:** a "Go upstairs" / "Go downstairs" button. Rooms are named for what they hold
  ("Half bath", "Primary bath · tub", "Bath 2 · shower"), so it's clear where the shower is.
- **Tour types** are renamed by what actually happens: on your own in person, with an agent in
  person, or a video call with an agent. Each is labelled Free with its length. The confirmation
  shows photos of the home.
- **No tour deposit.** We weighed a $100 refundable deposit for self-guided tours. We chose free tours
  with ID checked on the phone instead. Self-guided tour services commonly rely on ID checks, and a
  charge before a first look loses prospects. The owner can still choose to require a card hold
  later. That would be an owner setting, applied the same to every visitor.

## D-029 Design system and light mode (UX section 3, part 1)

- **Type pair:** Inter for reading and Instrument Serif for names and headings (the hero title, dialog
  titles). Both are free (SIL Open Font License) and served from the page's own files, so no font
  service sees visitors.
- **Tokens:** spacing steps on a 4 px base, three corner radii, two shadow levels and one easing curve
  sit at the top of the stylesheet. New styles use them instead of one-off values.
- **Light and dark:** the page follows the phone's setting. A button by the brand switches between
  automatic, light and dark. In light mode the page goes light, but the 3D stage and photos keep a
  dark frame, so the model reads like a print on a gallery wall and the controls over it stay legible.

## D-030 Apply and sign (UX section 4)

- **Apply** is four short steps with the home and its total monthly price pinned on top: about you,
  move-in, income, then check and send.
  - Answers are saved on the visitor's device as they type, so leaving and coming back loses nothing.
  - Each step says what's missing in plain words.
  - The review step has Edit links back to each step.
- **Fair housing:** every applicant gets the same questions. Nothing asks about protected
  characteristics. The income guideline (about 2.5× the total monthly cost) is shown up front. All
  lawful income counts, including housing vouchers. Service animals are never treated as pets.
- **Screening consent** is a plain checkbox. ID is checked on the phone and the images are never
  kept. The owner sets any application fee, and it is shown before anyone pays.
- **Sign** starts with the lease in plain terms:
  - term and start date;
  - rent and each required fee;
  - the total every month;
  - what's due at signing;
  - utilities, parking, repairs and move-out notice.
    The visitor then types their name, sees it as a signature, confirms, and gets a "Welcome home"
    screen with next steps.
- **Visitors can apply without a tour.** A "Or apply without a tour" link sits under the main
  button, so the single primary action stays "Book a tour".
- **Sample only.** Both flows say plainly that nothing was sent or signed. The terms are sample
  terms. The real lease comes from the owner and is shown in full before signing.

## D-031 Phone pass (UX section 5)

- **Room photos are sharper:** 3840 × 1920 with more render samples (they were 2560 × 1280).
  - Phones keep only the four nearest photos in memory, and wider screens keep eight.
  - The rest are freed and reload when needed, so a long walk-through doesn't run a phone out of
    memory.
- **The 3D stops drawing while it's scrolled off screen.** This saves battery and keeps the page
  smooth while the intro video plays.
- **Resolution drops when frames run slow.** The viewer now lowers its resolution once frames run
  slower than about 50 per second; before, it waited until they fell to 30.
- **One-handed use:** the main button and the details handle sit in the bottom bar; the sheet opens
  with a swipe; nothing scrolls sideways at 390 px.
