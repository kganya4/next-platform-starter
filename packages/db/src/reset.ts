import { createDb, databaseUrl } from "./client";

const url = databaseUrl();
if (process.env.APP_ENV === "production" || process.env.NODE_ENV === "production") {
  throw new Error("Refusing to reset a production database.");
}
const { client, close } = createDb(url, { max: 1 });
try {
  await client.unsafe(
    "DROP SCHEMA IF EXISTS public CASCADE; DROP SCHEMA IF EXISTS drizzle CASCADE; CREATE SCHEMA public;",
  );
  console.log("Database reset.");
} finally {
  await close();
}
