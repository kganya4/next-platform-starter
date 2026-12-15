import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@twinlease/schema";
import { auth } from "@/auth";
import { membershipsFor } from "./users";

export const ACTIVE_ORG_COOKIE = "tl_org";

export type CurrentUser = { id: string; email: string; name: string };
export type ActiveOrg = { orgId: string; name: string; slug: string; isSample: boolean; role: Role };

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth();
  const u = session?.user;
  if (!u?.id || !u.email) return null;
  return { id: u.id, email: u.email, name: u.name ?? u.email };
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * The organization the user is working in. The cookie only selects among the user's own
 * memberships; it can never grant access to an organization the user does not belong to.
 */
export const requireOrg = cache(
  async (): Promise<{ user: CurrentUser; org: ActiveOrg; orgs: ActiveOrg[] }> => {
    const user = await requireUser();
    const orgs = await membershipsFor(user.id);
    if (orgs.length === 0) redirect("/onboarding");
    const wanted = (await cookies()).get(ACTIVE_ORG_COOKIE)?.value;
    const org = orgs.find((o) => o.orgId === wanted) ?? orgs[0]!;
    return { user, org, orgs };
  },
);
