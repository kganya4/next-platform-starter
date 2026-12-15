import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, cn, formatRelative } from "@twinlease/ui";
import { LEAD_STAGES, type LeadStage } from "@twinlease/schema";
import { STAGE_LABEL, listLeads } from "@/lib/crm";
import { requireOrg } from "@/lib/session";

export const metadata: Metadata = { title: "Leads" };

const TOUR_SHORT = { self_guided: "Self-guided", agent_led: "Agent", live_video: "Video" } as const;

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ stage?: string }> }) {
  const { stage: raw } = await searchParams;
  const stage = (LEAD_STAGES as readonly string[]).includes(raw ?? "") ? (raw as LeadStage) : undefined;
  const { org } = await requireOrg();
  const { counts, leads } = await listLeads(org.orgId, stage);
  const open = LEAD_STAGES.filter((s) => s !== "lost").reduce((a, s) => a + counts[s], 0);
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/Los_Angeles",
    }).format(d);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
        <span className="text-sm text-muted">{open} open</span>
      </div>

      <nav aria-label="Pipeline stages" className="-mx-2 overflow-x-auto px-2">
        <ul className="flex gap-1">
          <li>
            <StageTab href="/console/leads" active={!stage} label="All open" n={open} />
          </li>
          {LEAD_STAGES.map((s) => (
            <li key={s}>
              <StageTab
                href={`/console/leads?stage=${s}`}
                active={stage === s}
                label={STAGE_LABEL[s]}
                n={counts[s]}
              />
            </li>
          ))}
        </ul>
      </nav>

      {leads.length === 0 ? (
        <EmptyState title="No leads here yet">
          Share your property page. Every tour booked there lands in this list.
        </EmptyState>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
          {leads.map((l) => (
            <li key={l.id}>
              <Link
                href={`/console/leads/${l.id}`}
                className="flex flex-wrap items-center gap-x-2 gap-y-0.5 p-2 hover:bg-bg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center gap-1 font-semibold">
                    {l.stage === "new" ? (
                      <span aria-label="New" className="size-1 rounded-full bg-accent" />
                    ) : null}
                    {l.name}
                  </span>
                  <span className="text-sm text-muted">
                    {l.unitNumber ? `Home ${l.unitNumber}` : l.propertyName} · {l.source}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-1 text-sm">
                  {l.nextTour?.startsAt ? (
                    <span>
                      {TOUR_SHORT[l.nextTour.type as keyof typeof TOUR_SHORT]} tour {fmt(l.nextTour.startsAt)}
                    </span>
                  ) : null}
                  {l.fit?.flags.length ? <Badge tone="warning">Check fit</Badge> : null}
                  <Badge tone={l.stage === "new" ? "accent" : "neutral"}>{STAGE_LABEL[l.stage]}</Badge>
                  <span className="w-[7ch] text-right text-muted">{formatRelative(l.lastActivityAt)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StageTab({ href, active, label, n }: { href: string; active: boolean; label: string; n: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full border px-2 text-sm font-medium",
        active ? "border-text bg-text text-surface" : "border-border bg-surface",
      )}
    >
      {label}
      <span className={active ? "" : "text-muted"}>{n}</span>
    </Link>
  );
}
