import "server-only";
import { asc, eq } from "drizzle-orm";
import { memberships, organizations, users } from "@twinlease/db";
import { getDb } from "./db";

export async function findUserByEmail(email: string) {
  const [u] = await getDb().select().from(users).where(eq(users.email, email.toLowerCase()));
  return u;
}

/** All organizations a user belongs to, oldest membership first. System query (identity tables). */
export async function membershipsFor(userId: string) {
  return getDb()
    .select({
      orgId: organizations.id,
      name: organizations.name,
      slug: organizations.slug,
      isSample: organizations.isSample,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(organizations, eq(organizations.id, memberships.orgId))
    .where(eq(memberships.userId, userId))
    .orderBy(asc(memberships.createdAt), asc(organizations.name));
}
