import { eq } from "drizzle-orm";
import { createDb } from "../client";
import { organizations } from "../schema";
import { HARBOR_ROW_ORG_SLUG } from "./harbor-row";
import { seedHarborRow } from "./seed-harbor-row";

const isProd = process.env.APP_ENV === "production";
const demoPassword = process.env.SEED_DEMO_PASSWORD || (isProd ? undefined : "harbor-row-demo");
if (!demoPassword) {
  throw new Error("Set SEED_DEMO_PASSWORD to seed sample data in production.");
}
/** `--if-missing` (used by deploys) seeds only when the sample organization does not exist yet. */
const ifMissing = process.argv.includes("--if-missing");

const { db, close } = createDb(undefined, { max: 1 });
try {
  const [existing] = ifMissing
    ? await db
        .select({ id: organizations.id })
        .from(organizations)
        .where(eq(organizations.slug, HARBOR_ROW_ORG_SLUG))
    : [];
  if (existing) {
    console.log("Harbor Row sample data already present; leaving it as is.");
  } else {
    const result = await seedHarborRow(db, { demoPassword });
    console.log(`Seeded Harbor Row (sample data): ${result.unitCount} units.`);
  }
} finally {
  await close();
}
