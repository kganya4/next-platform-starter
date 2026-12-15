import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Badge,
  SampleDataBadge,
  formatDate,
  formatRelative,
  unitTypeColorKey,
  type UnitTypeColorKey,
} from "@twinlease/ui";
import type { UnitStatus } from "@twinlease/schema";
import { getPropertyDetail } from "@/lib/queries";
import { requireOrg } from "@/lib/session";

export const metadata: Metadata = { title: "Property" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATUS_LABEL: Record<UnitStatus, string> = {
  available: "Available",
  notice: "On notice",
  leased: "Leased",
  occupied: "Occupied",
  model: "Model",
  down: "Offline",
};

const FILL: Record<UnitTypeColorKey, string> = {
  studio: "bg-unit-studio",
  oneBed: "bg-unit-one-bed",
  oneBedDen: "bg-unit-one-bed-den",
  twoBed: "bg-unit-two-bed",
  threeBed: "bg-unit-three-bed",
};
const BORDER: Record<UnitTypeColorKey, string> = {
  studio: "border-unit-studio",
  oneBed: "border-unit-one-bed",
  oneBedDen: "border-unit-one-bed-den",
  twoBed: "border-unit-two-bed",
  threeBed: "border-unit-three-bed",
};
const ON_FILL: Record<UnitTypeColorKey, string> = {
  studio: "text-[var(--tl-unit-studio-on)]",
  oneBed: "text-[var(--tl-unit-one-bed-on)]",
  oneBedDen: "text-[var(--tl-unit-one-bed-den-on)]",
  twoBed: "text-[var(--tl-unit-two-bed-on)]",
  threeBed: "text-[var(--tl-unit-three-bed-on)]",
};

export default async function PropertyPage({ params }: { params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;
  if (!UUID.test(propertyId)) notFound();
  const { org } = await requireOrg();
  const detail = await getPropertyDetail(org.orgId, propertyId);
  if (!detail) notFound();
  const { property, types, units, floors, pms } = detail;

  const typeById = new Map(
    types.map((t) => [t.id, { ...t, color: unitTypeColorKey(t.beds, /den/i.test(t.name)) }]),
  );
  const lastSync = units.reduce<Date | null>(
    (acc, u) => (u.syncedAt && (!acc || u.syncedAt > acc) ? u.syncedAt : acc),
    null,
  );
  const isSample = property.dataSource === "sample";
  const available = units.filter((u) => u.status === "available").length;

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/console" className="underline underline-offset-4">
          Properties
        </Link>{" "}
        / {property.name}
      </nav>

      <section className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{property.name}</h1>
          {isSample ? <SampleDataBadge /> : null}
          {property.publishedAt ? (
            <Link
              href={`/p/${property.slug}`}
              target="_blank"
              className="ml-auto inline-flex min-h-[44px] items-center rounded-md border border-border px-1.5 text-sm font-medium"
            >
              Open shopper page
            </Link>
          ) : null}
        </div>
        <p className="text-sm text-muted">
          {property.address.line1}, {property.address.city}, {property.address.region}{" "}
          {property.address.postalCode}
        </p>
        <p className="text-sm" data-testid="freshness">
          {available} of {units.length} homes available.{" "}
          <span className="text-muted">
            {lastSync ? `Inventory updated ${formatRelative(lastSync)}` : "Inventory not synced yet"}
            {pms ? ` from ${pms.provider === "mock" ? "the sample property system" : pms.provider}.` : "."}
          </span>
        </p>
      </section>

      <section aria-labelledby="stack-heading" className="flex flex-col gap-2">
        <h2 id="stack-heading" className="text-xl font-semibold">
          Stacking plan
        </h2>
        <ul className="flex flex-wrap gap-2 text-sm" aria-label="Unit type legend">
          {[...typeById.values()].map((t) => (
            <li key={t.id} className="flex items-center gap-0.5">
              <span aria-hidden="true" className={`inline-block size-2 rounded-sm ${FILL[t.color]}`} />
              {t.name} ({t.code})
            </li>
          ))}
          <li className="flex items-center gap-0.5 text-muted">
            <span
              aria-hidden="true"
              className="inline-block size-2 rounded-sm border-2 border-dashed border-border"
            />
            Filled = available, outlined = not available
          </li>
        </ul>
        {/* Visual summary; the table below is the accessible equivalent, so this is hidden from screen readers. */}
        <div
          aria-hidden="true"
          className="flex flex-col gap-0.5 overflow-x-auto rounded-lg border border-border bg-surface p-2"
        >
          {floors.map((f) => {
            const row = units.filter((u) => u.level === f.level);
            return (
              <div key={f.level} className="flex items-center gap-0.5">
                <span className="w-6 shrink-0 text-xs text-muted">L{f.level}</span>
                {row.length === 0 ? (
                  <span className="flex min-h-[40px] flex-1 items-center rounded-sm bg-bg px-1 text-xs text-muted">
                    Amenities and lobby
                  </span>
                ) : (
                  row.map((u) => {
                    const t = typeById.get(u.unitTypeId)!;
                    const open = u.status === "available";
                    return (
                      <span
                        key={u.id}
                        title={`${u.number} · ${t.name} · ${STATUS_LABEL[u.status]}`}
                        className={`flex min-h-[40px] min-w-[56px] flex-1 items-center justify-center rounded-sm border-2 text-xs font-semibold ${BORDER[t.color]} ${
                          open
                            ? `${FILL[t.color]} ${ON_FILL[t.color]}`
                            : "border-dashed bg-transparent text-muted"
                        }`}
                      >
                        {u.number}
                      </span>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="units-heading" className="flex flex-col gap-2">
        <h2 id="units-heading" className="text-xl font-semibold">
          Homes
        </h2>
        {/* Focusable so keyboard users can scroll the table on narrow screens. */}
        <div
          role="region"
          aria-label="Homes table"
          tabIndex={0}
          className="overflow-x-auto rounded-lg border border-border bg-surface"
        >
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">All homes at {property.name}, highest floor first</caption>
            <thead className="border-b border-border text-muted">
              <tr>
                <th scope="col" className="px-2 py-1 font-medium">
                  Home
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  Floor
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  Type
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  Size
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  Status
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  Available
                </th>
                <th scope="col" className="px-2 py-1 font-medium">
                  Features
                </th>
              </tr>
            </thead>
            <tbody>
              {units.map((u) => {
                const t = typeById.get(u.unitTypeId)!;
                return (
                  <tr key={u.id} className="border-b border-border last:border-0" data-testid="unit-row">
                    <th scope="row" className="px-2 py-1 font-semibold">
                      {u.number}
                    </th>
                    <td className="px-2 py-1">{u.level ?? "—"}</td>
                    <td className="px-2 py-1">
                      <span className="inline-flex items-center gap-0.5">
                        <span
                          aria-hidden="true"
                          className={`inline-block size-1.5 rounded-sm ${FILL[t.color]}`}
                        />
                        {t.name}
                      </span>
                    </td>
                    <td className="px-2 py-1">{u.sqft.toLocaleString("en-US")} sq ft</td>
                    <td className="px-2 py-1">
                      <Badge
                        tone={
                          u.status === "available" ? "success" : u.status === "notice" ? "warning" : "neutral"
                        }
                      >
                        {STATUS_LABEL[u.status]}
                      </Badge>
                    </td>
                    <td className="px-2 py-1">{u.availableOn ? formatDate(u.availableOn) : "—"}</td>
                    <td className="px-2 py-1 text-muted">
                      {[...u.features, ...(u.accessible ? ["Accessible"] : [])].join(", ")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted">
          Rent and fees appear here once the pricing engine ships, always as the total monthly price with
          required fees.
        </p>
      </section>
    </div>
  );
}
