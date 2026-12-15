-- PostGIS for property locations, nearby search and (M7) context buildings.
-- pgcrypto provides gen_random_uuid() on older Postgres versions.
CREATE EXTENSION IF NOT EXISTS postgis;
--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS pgcrypto;
