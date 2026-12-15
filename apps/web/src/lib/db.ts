import "server-only";
import { createDb, type Db } from "@twinlease/db";

const globalForDb = globalThis as unknown as { __twinleaseDb?: Db };

/** One pool per server process (survives dev hot reloads). */
export function getDb(): Db {
  globalForDb.__twinleaseDb ??= createDb().db;
  return globalForDb.__twinleaseDb;
}
