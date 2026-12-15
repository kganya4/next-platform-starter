#!/usr/bin/env bash
# One-command local setup: env file, dependencies, database, migrations, sample data.
# Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")/.."

say() { printf '\033[1m→ %s\033[0m\n' "$*"; }
export TURBO_TELEMETRY_DISABLED=1 NEXT_TELEMETRY_DISABLED=1

node -e 'const [maj]=process.versions.node.split(".");if(+maj<22){console.error("Node 22 or newer is required (found "+process.version+").");process.exit(1)}'
command -v pnpm >/dev/null || { say "Enabling pnpm via corepack"; corepack enable; }

if [ ! -f .env ]; then
  say "Creating .env from .env.example"
  cp .env.example .env
  secret=$(node -e 'console.log(require("crypto").randomBytes(32).toString("base64"))')
  sed -i.bak "s|^AUTH_SECRET=.*|AUTH_SECRET=${secret}|" .env && rm -f .env.bak
fi
set -a; . ./.env; set +a

say "Installing dependencies"
pnpm install --frozen-lockfile

db_reachable() {
  node -e '
    const u = new URL(process.env.DATABASE_URL);
    const s = require("net").connect(+(u.port || 5432), u.hostname);
    s.on("connect", () => { s.end(); process.exit(0) });
    s.on("error", () => process.exit(1));
    setTimeout(() => process.exit(1), 1500);'
}

if db_reachable; then
  say "Using the database already running at DATABASE_URL"
else
  command -v docker >/dev/null || { echo "No database at DATABASE_URL and Docker is not installed. Install Docker, or point DATABASE_URL at Postgres 16 with PostGIS." >&2; exit 1; }
  say "Starting Postgres (PostGIS) and Redis in Docker"
  docker compose up -d --wait
fi

say "Applying migrations"
pnpm db:migrate
say "Seeding Harbor Row sample data"
pnpm db:seed

cat <<MSG

Ready. Start the app with:  pnpm dev
Then open http://localhost:3000 and sign in as demo@twinlease.dev
(password: \$SEED_DEMO_PASSWORD, default "harbor-row-demo").
MSG
