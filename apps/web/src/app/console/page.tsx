import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card, EmptyState, SampleDataBadge, formatRelative } from "@twinlease/ui";
import { listProperties } from "@/lib/queries";
import { requireOrg } from "@/lib/session";

export const metadata: Metadata = { title: "Properties" };

export default async function ConsoleHome() {
  const { org } = await requireOrg();
  const props = await listProperties(org.orgId);
  return (
    <div className="flex flex-col gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Properties</h1>
        <p className="text-sm text-muted">Every property in {org.name}.</p>
      </div>
      {props.length === 0 ? (
        <EmptyState title="Add your first property">
          Properties you add appear here with live availability. Property onboarding (floor plans to a
          published 3D twin) opens in an upcoming release; until then, contact your Twinlease team to set one
          up.
        </EmptyState>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {props.map((p) => (
            <li key={p.id}>
              <Card className="h-full">
                <div className="flex items-start justify-between gap-1">
                  <h2 className="text-lg font-semibold">
                    <Link href={`/console/properties/${p.id}`} className="underline-offset-4 hover:underline">
                      {p.name}
                    </Link>
                  </h2>
                  {p.dataSource === "sample" ? <SampleDataBadge /> : null}
                </div>
                <p className="text-sm text-muted">
                  {p.address.line1}, {p.address.city}, {p.address.region}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  <Badge tone="success">{p.availableUnits} available</Badge>
                  <Badge>{p.totalUnits} homes</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {p.lastSyncedAt
                    ? `Inventory updated ${formatRelative(new Date(p.lastSyncedAt))}`
                    : "Inventory not synced yet"}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
