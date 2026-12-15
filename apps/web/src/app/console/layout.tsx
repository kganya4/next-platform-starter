import Link from "next/link";
import type { ReactNode } from "react";
import { Button, SampleDataBadge } from "@twinlease/ui";
import { signOutAction, switchOrgAction } from "@/app/actions";
import { Logo } from "@/components/logo";
import { requireOrg } from "@/lib/session";

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const { user, org, orgs } = await requireOrg();
  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-2 py-1.5 sm:px-3">
          <Link href="/console" className="text-text" aria-label="Twinlease console home">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            {orgs.length > 1 ? (
              <form action={switchOrgAction} className="flex items-center gap-1">
                <label htmlFor="org-switcher" className="sr-only">
                  Organization
                </label>
                <select
                  id="org-switcher"
                  name="orgId"
                  defaultValue={org.orgId}
                  className="min-h-[44px] rounded-md border border-border bg-surface px-1 text-sm"
                >
                  {orgs.map((o) => (
                    <option key={o.orgId} value={o.orgId}>
                      {o.name}
                    </option>
                  ))}
                </select>
                <Button type="submit" variant="secondary">
                  Switch
                </Button>
              </form>
            ) : (
              <span className="text-sm font-medium" data-testid="org-name">
                {org.name}
              </span>
            )}
            {org.isSample ? <SampleDataBadge /> : null}
          </div>
          <nav aria-label="Console" className="flex items-center gap-0.5">
            {[
              ["/console", "Properties"],
              ["/console/leads", "Leads"],
              ["/console/tours", "Tours"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href!}
                className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-medium hover:bg-bg"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <span className="hidden text-sm text-muted sm:inline">
              {user.name} · <span className="capitalize">{org.role}</span>
            </span>
            <form action={signOutAction}>
              <Button type="submit" variant="ghost">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-2 py-3 sm:px-3">
        {children}
      </main>
    </div>
  );
}
