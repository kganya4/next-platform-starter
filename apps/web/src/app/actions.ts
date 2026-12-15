"use server";

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auditLogs, hashPassword, memberships, organizations, users, type Tx } from "@twinlease/db";
import { signUpInput } from "@twinlease/schema";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { getDb } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { ACTIVE_ORG_COOKIE, requireUser } from "@/lib/session";
import { slugify } from "@/lib/slug";
import { membershipsFor } from "@/lib/users";

export type FormState = { error?: string; fieldErrors?: Record<string, string> } | undefined;

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

async function createOrganization(tx: Tx, name: string, ownerId: string) {
  const base = slugify(name);
  let slug = base;
  for (let attempt = 0; attempt < 5; attempt++) {
    const [taken] = await tx
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.slug, slug));
    if (!taken) break;
    slug = `${base}-${randomBytes(2).toString("hex")}`;
  }
  const [org] = await tx.insert(organizations).values({ name, slug }).returning();
  await tx.insert(memberships).values({ orgId: org!.id, userId: ownerId, role: "owner" });
  await tx.insert(auditLogs).values({
    orgId: org!.id,
    actorUserId: ownerId,
    action: "org.create",
    targetType: "organization",
    targetId: org!.id,
  });
  return org!;
}

export async function signUpAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = signUpInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  if (!rateLimit(`signup:${await clientIp()}`, 10, 60 * 60_000).ok) {
    return { error: "Too many sign-up attempts from this network. Wait an hour, then try again." };
  }
  const { name, email, password, organizationName } = parsed.data;
  const passwordHash = await hashPassword(password);

  const created = await getDb().transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({ name, email, passwordHash })
      .onConflictDoNothing({ target: users.email })
      .returning();
    if (!user) return null;
    const org = await createOrganization(tx, organizationName, user.id);
    return { org };
  });
  if (!created) {
    return { fieldErrors: { email: "An account with this email already exists. Sign in instead." } };
  }
  (await cookies()).set(ACTIVE_ORG_COOKIE, created.org.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  await signIn("credentials", { email, password, redirectTo: "/console" });
  return undefined;
}

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const next = String(form.get("next") ?? "");
  try {
    await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      // Only same-site paths, never an absolute URL (open redirect).
      redirectTo: next.startsWith("/") && !next.startsWith("//") ? next : "/console",
    });
  } catch (e) {
    if (e instanceof AuthError) {
      if ((e as AuthError & { code?: string }).code === "rate_limited") {
        return {
          error: "Too many sign-in attempts. Wait 15 minutes, then try again, or reset your password.",
        };
      }
      return { error: "That email and password don't match. Check them and try again." };
    }
    throw e;
  }
  return undefined;
}

export async function ssoSignInAction() {
  await signIn("oidc", { redirectTo: "/console" });
}

export async function signOutAction() {
  (await cookies()).delete(ACTIVE_ORG_COOKIE);
  await signOut({ redirectTo: "/login" });
}

export async function switchOrgAction(form: FormData) {
  const user = await requireUser();
  const orgId = String(form.get("orgId") ?? "");
  const mine = await membershipsFor(user.id);
  if (mine.some((m) => m.orgId === orgId)) {
    (await cookies()).set(ACTIVE_ORG_COOKIE, orgId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
  }
  redirect("/console");
}

const createOrgInput = z.object({ organizationName: signUpInput.shape.organizationName });

export async function createOrgAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = createOrgInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const org = await getDb().transaction((tx) =>
    createOrganization(tx, parsed.data.organizationName, user.id),
  );
  (await cookies()).set(ACTIVE_ORG_COOKIE, org.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  redirect("/console");
}
