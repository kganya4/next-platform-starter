import { createDb } from "../client";
import { seedHarborRow } from "./seed-harbor-row";

const isProd = process.env.APP_ENV === "production";
const demoPassword = process.env.SEED_DEMO_PASSWORD || (isProd ? undefined : "harbor-row-demo");
if (!demoPassword) {
  throw new Error("Set SEED_DEMO_PASSWORD to seed sample data in production.");
}

const { db, close } = createDb(undefined, { max: 1 });
try {
  const result = await seedHarborRow(db, { demoPassword });
  console.log(`Seeded Harbor Row (sample data): ${result.unitCount} units.`);
} finally {
  await close();
}
