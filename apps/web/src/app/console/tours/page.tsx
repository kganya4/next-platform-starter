import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState } from "@twinlease/ui";
import { listUpcomingTours } from "@/lib/crm";
import { TOUR_LABEL } from "@/lib/public";
import { requireOrg } from "@/lib/session";

export const metadata: Metadata = { title: "Tours" };

export default async function ToursPage() {
  const { org } = await requireOrg();
  const rows = await listUpcomingTours(org.orgId);
  const groups = new Map<string, typeof rows>();
  for (const r of rows) {
    if (!r.startsAt) continue;
    const day = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: r.timezone,
    }).format(r.startsAt);
    groups.set(day, [...(groups.get(day) ?? []), r]);
  }
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">Upcoming tours</h1>
      {groups.size === 0 ? (
        <EmptyState title="No tours booked">
          Tours booked on your property page show up here, grouped by day.
        </EmptyState>
      ) : (
        [...groups.entries()].map(([day, list]) => (
          <section key={day} aria-label={day} className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">{day}</h2>
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
              {list.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/console/leads/${t.leadId}`}
                    className="flex flex-wrap items-center gap-2 p-2 hover:bg-bg"
                  >
                    <span className="w-[9ch] font-semibold">
                      {new Intl.DateTimeFormat("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        timeZone: t.timezone,
                      }).format(t.startsAt!)}
                    </span>
                    <span className="flex-1">
                      {t.leadName}
                      <span className="block text-sm text-muted">
                        {TOUR_LABEL[t.type]}
                        {t.unitNumber ? ` · home ${t.unitNumber}` : ""} · {t.propertyName}
                      </span>
                    </span>
                    <Badge tone={t.status === "confirmed" ? "success" : "warning"}>
                      {t.status === "confirmed" ? "Confirmed" : "Needs confirming"}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
