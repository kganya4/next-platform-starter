import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@twinlease/ui";
import { ssoEnabled } from "@/auth";
import { ssoSignInAction } from "@/app/actions";
import { AuthShell } from "@/components/auth-shell";
import { getCurrentUser } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  AccessDenied:
    "Your single sign-on account has no verified email. Ask your administrator to verify it, then try again.",
  Configuration: "Sign-in is temporarily unavailable. Try again in a few minutes.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  if (await getCurrentUser()) redirect("/console");
  const { next, error } = await searchParams;
  return (
    <AuthShell
      title="Sign in to Twinlease"
      footer={
        <>
          New to Twinlease?{" "}
          <Link className="font-medium text-accent underline" href="/signup">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm
        next={next}
        notice={error ? (ERRORS[error] ?? "Sign-in did not complete. Try again.") : undefined}
      />
      {ssoEnabled ? (
        <form action={ssoSignInAction} className="mt-2 border-t border-border pt-2">
          <Button type="submit" variant="secondary" size="lg" className="w-full">
            Continue with single sign-on
          </Button>
        </form>
      ) : null}
    </AuthShell>
  );
}
