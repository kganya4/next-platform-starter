# Status

_Last updated: M0 (Foundation)._

## Works

- One-command local setup (`pnpm bootstrap`): env file with generated secret, dependencies,
  Postgres/PostGIS + Redis in Docker (or an existing database), migrations, sample data.
- Accounts: sign-up creates a user and an organization (owner); sign-in with email and password;
  optional OIDC SSO when `OIDC_*` is set; sign-out; organization switcher for multi-org users;
  onboarding screen for users with no organization.
- Tenant isolation enforced by Postgres row-level security (tested at the database and end to end).
- Console: property list with availability counts and inventory freshness; property page with a
  colour-coded stacking plan and an accessible table of every home.
- Health endpoint `GET /api/health` (database readiness, environment, commit).
- Design system: tokens, light/dark themes, reduced-motion handling, Button, TextField, Card, Badge,
  SampleDataBadge, Alert, EmptyState, money/date/freshness formatters.
- CI workflow: format, lint, typecheck, migrate + seed, migration drift, tests, build, Playwright on
  desktop and mobile with axe audits. All steps pass locally (38 unit/integration tests, 18 E2E).

## Leasing CRM (launch week, D-019)

- Shopper page `/p/<slug>`: homes list with type filters, total monthly price with fee breakdown,
  tour booking (self-guided, agent, video) from real tour hours, optional pre-qualification answers.
- Booking creates a lead, a tour and timeline entries; fit flags compare answers with the
  property's published criteria only.
- Console: Leads inbox with pipeline stages, lead detail (call, prefilled texts and email, notes,
  stage moves, tour confirm/complete/no-show/cancel), and an upcoming Tours list.
- Not yet: automatic emails and reminders, Google Calendar sync, tour-hours editor, 3D on the
  shopper page.

## Mocked or sample

- **Harbor Row** is sample data (`is_sample = true`): address, units, prices, fees and concession are
  invented. Shown with a "Sample data" badge.
- Harbor Row's PMS integration row is `provider = mock`; there is no sync yet (M2).
- Unit polygons are schematic; areas are reconciled with square footage in M1.

## Not done / known gaps

- **Staging deploy:** config is ready (`netlify.toml`), but needs a hosting account and a managed
  Postgres with PostGIS. Waiting on the user (DECISIONS.md D-007).
- Rate limiting is in-memory per instance; move to Redis with the worker service (M2).
- No invitations, password reset or email verification yet (needs an email provider; M3/M5).
- Rent is not displayed anywhere until the pricing engine exists (M2), so the fee-transparency rule
  cannot be violated in the meantime.

## Reference prototype

- `reference/property-viewer.html` (current, D-023 to D-031): "The Linden", a sample fourplex of
  townhomes in Oklahoma City.
  - Opens on an intro with a looping drone flight (rendered) and key facts, then the viewer.
  - Guided layout (D-027): one next-step button in a rail or phone bar, a four-step path,
    three views with breadcrumbs, Reset view, and a filter sheet that lights up matching homes.
  - Property view: choosing a home opens a card with Walk in, 3D or Plan.
  - 3D cutaway: tap a room to step inside it.
  - Walk through: an analog stick, tap-to-walk and room buttons, with pathfinding across both floors.
    There is a mini map and a tape measure.
  - 360° photos at 16 spots; in photo mode every move glides between them. "Live 3D" walks freely.
  - Book a tour: home and tour type, day and time, details, confirmation with a calendar file
    (sample times; nothing is sent).
  - Dark, glass theme.
- `reference/render/`: renders the 360° photos and stills from the same model (Blender Cycles and
  Open Image Denoise, both free). The output is in `reference/assets/`.
- `reference/unit-viewer.html` and `reference/building-explorer.html`: earlier prototypes, kept for
  comparison.

## Next

M1: twin engine v1 (procedural building from structured data, views, sun study, picking, walk mode,
accessible list fallback, performance budgets, golden images).
