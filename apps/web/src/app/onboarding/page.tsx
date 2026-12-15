import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { requireUser } from "@/lib/session";
import { CreateOrgForm } from "./create-org-form";

export const metadata: Metadata = { title: "Set up your organization" };

export default async function OnboardingPage() {
  const user = await requireUser();
  return (
    <AuthShell
      title="Set up your organization"
      footer={<>Joining an existing team? Ask an admin there to invite {user.email}.</>}
    >
      <p className="mb-2 text-sm text-muted">
        You&apos;re signed in, but not part of an organization yet. Create one to add properties.
      </p>
      <CreateOrgForm />
    </AuthShell>
  );
}
