import { migrate } from "drizzle-orm/postgres-js/migrator";
import { fileURLToPath } from "node:url";
import { createDb } from "./client";

const migrationsFolder = fileURLToPath(new URL("../drizzle", import.meta.url));

const { db, close } = createDb(undefined, { max: 1 });
try {
  await migrate(db, { migrationsFolder });
  console.log("Migrations applied.");
} finally {
  await close();
}
