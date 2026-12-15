# Twinlease: working in this repo

Plans live in `docs/plans/`, decisions in `docs/DECISIONS.md`, current state in
`docs/STATUS.md`. Work milestone by milestone; write `docs/plans/M<n>.md` before building.

## Run

```bash
pnpm bootstrap   # once: .env, deps, Postgres/PostGIS + Redis (Docker), migrations, sample data
pnpm dev         # http://localhost:3000 — sign in as demo@twinlease.dev / harbor-row-demo
```

All apps and packages read the single root `.env` (see `.env.example`). If Postgres is already running
at `DATABASE_URL`, bootstrap skips Docker.

## Layout

- `apps/web` Next.js App Router: marketing, auth, operator console (`src/app/console`).
- `packages/schema` Zod schemas, enums, roles/permissions. Enums here drive the Postgres enums.
- `packages/db` Drizzle schema (`src/schema.ts`), migrations (`drizzle/`), seed (`src/seed/`),
  `withTenant` helper.
- `packages/ui` design tokens (`src/tokens.ts` → generated `tokens.css`), Tailwind bridge, components.

## Test

```bash
pnpm lint && pnpm typecheck && pnpm format:check
pnpm test          # unit + DB integration (needs DATABASE_URL)
pnpm build && pnpm test:e2e   # Playwright desktop + mobile, axe audits; starts the app on :3100
```

In sandboxes with a preinstalled Chromium, set `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`.

## Rules that are easy to break

- **Tenant data:** query tenant tables only inside `withTenant(db, orgId, tx => ...)`. A new table with
  `org_id` needs RLS + policy + grants in a migration; `packages/db/src/db.test.ts` will fail otherwise.
- **Schema changes:** edit `packages/db/src/schema.ts`, run `pnpm db:generate`, commit the migration.
  Custom SQL: `pnpm --filter @twinlease/db exec drizzle-kit generate --custom --name=<name>`.
- **Tokens:** edit `packages/ui/src/tokens.ts`, then `pnpm --filter @twinlease/ui build:tokens`.
- **Sample data** must render with `SampleDataBadge`. Mocks never look like live data.
- **Money** is integer cents; any rent shown must be the total with required monthly fees, with "/mo".
- Secrets come from env only. Never commit `.env`.

## Deploy

`netlify.toml` builds `apps/web` and runs migrations first. Set `DATABASE_URL`, `AUTH_SECRET`,
`AUTH_URL`, `APP_ENV=staging`, `SEED_DEMO_PASSWORD`; run `pnpm db:seed` once for the demo org.
Hosting choice is pending (DECISIONS.md D-007).
