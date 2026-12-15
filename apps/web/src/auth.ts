import NextAuth, { CredentialsSignin, type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { headers } from "next/headers";
import { users, verifyPassword } from "@twinlease/db";
import { signInInput } from "@twinlease/schema";
import { getDb } from "@/lib/db";
import { hit, isLimited } from "@/lib/rate-limit";
import { findUserByEmail } from "@/lib/users";

class TooManyAttempts extends CredentialsSignin {
  override code = "rate_limited";
}

const providers: NextAuthConfig["providers"] = [
  Credentials({
    credentials: { email: {}, password: {} },
    async authorize(raw) {
      const parsed = signInInput.safeParse(raw);
      if (!parsed.success) return null;
      const { email, password } = parsed.data;
      const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
      // Lock out after 10 failed attempts per account, or 50 per network, within 15 minutes.
      const window = 15 * 60_000;
      if (isLimited(`signin:${email}`, 10) || isLimited(`signin-ip:${ip}`, 50)) throw new TooManyAttempts();
      const user = await findUserByEmail(email);
      const ok = await verifyPassword(password, user?.passwordHash);
      if (!user || !ok) {
        hit(`signin:${email}`, window);
        hit(`signin-ip:${ip}`, window);
        return null;
      }
      return { id: user.id, email: user.email, name: user.name };
    },
  }),
];

/**
 * Enterprise SSO (OIDC). Enabled when OIDC_ISSUER, OIDC_CLIENT_ID and OIDC_CLIENT_SECRET are set.
 * SAML connects through an OIDC bridge for now (DECISIONS.md D-006).
 */
export const ssoEnabled = Boolean(
  process.env.OIDC_ISSUER && process.env.OIDC_CLIENT_ID && process.env.OIDC_CLIENT_SECRET,
);
if (ssoEnabled) {
  providers.push({
    id: "oidc",
    name: process.env.OIDC_DISPLAY_NAME ?? "Single sign-on",
    type: "oidc",
    issuer: process.env.OIDC_ISSUER,
    clientId: process.env.OIDC_CLIENT_ID,
    clientSecret: process.env.OIDC_CLIENT_SECRET,
  });
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  pages: { signIn: "/login", error: "/login" },
  providers,
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "oidc") return true;
      // Only accept SSO identities with a verified email; link or create the user by email.
      const email = typeof profile?.email === "string" ? profile.email.toLowerCase() : null;
      if (!email || profile?.email_verified === false) return false;
      await getDb()
        .insert(users)
        .values({ email, name: (profile?.name as string | undefined) ?? email, emailVerifiedAt: new Date() })
        .onConflictDoNothing({ target: users.email });
      return true;
    },
    async jwt({ token, user, account }) {
      if (user && account) {
        token.uid = account.provider === "credentials" ? user.id : (await findUserByEmail(user.email!))?.id;
      }
      return token;
    },
    session({ session, token }) {
      if (typeof token.uid === "string") session.user.id = token.uid;
      return session;
    },
  },
});
