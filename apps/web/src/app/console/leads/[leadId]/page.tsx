import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Button, formatDate, formatMoney, formatRelative } from "@twinlease/ui";
import { FIT_FLAG_TEXT, LEAD_STAGES, canMoveStage, type FitFlag } from "@twinlease/schema";
import { STAGE_LABEL, followUpTemplates, getLead, userNames } from "@/lib/crm";
import { TOUR_LABEL } from "@/lib/public";
import { requireOrg } from "@/lib/session";
import { addNoteAction, changeStageAction, setTourStatusAction } from "../actions";

export const metadata: Metadata = { title: "Lead" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ACTIVITY_LABEL = {
  created: "Lead created",
  note: "Note",
  stage_changed: "Stage",
  tour_booked: "Tour booked",
  tour_updated: "Tour",
  email_sent: "Email",
  text_sent: "Text",
  call_logged: "Call",
} as const;

const PETS: Record<string, string> = {
  none: "No pets",
  cat: "Cat",
  dog: "Dog",
  cat_and_dog: "Cat and dog",
  other: "Other pet",
};

export default async function LeadPage({ params }: { params: Promise<{ leadId: string }> }) {
  const { leadId } = await params;
  if (!UUID.test(leadId)) notFound();
  const { org } = await requireOrg();
  const data = await getLead(org.orgId, leadId);
  if (!data) notFound();
  const { lead, unitNumber, propertyName, propertySlug, timezone, tours, activity } = data;
  const names = await userNames(activity.flatMap((a) => (a.actorId ? [a.actorId] : [])));
  const when = (d: Date) =>
    new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone,
    }).format(d);
  const upcoming = tours.find(
    (t) =>
      t.tour.startsAt &&
      t.tour.startsAt > new Date() &&
      (t.tour.status === "requested" || t.tour.status === "confirmed"),
  );
  const first = lead.name.split(" ")[0] ?? lead.name;
  const base = process.env.AUTH_URL ?? "";
  const templates = followUpTemplates({
    firstName: first,
    propertyName,
    tourWhen: upcoming?.tour.startsAt ? when(upcoming.tour.startsAt) : undefined,
    unitNumber,
    pageUrl: `${base}/p/${propertySlug}`,
  });
  const sms = (body: string) => `sms:${lead.phone}?&body=${encodeURIComponent(body)}`;
  const mail = (subject: string, body: string) =>
    `mailto:${lead.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const flags = (lead.fit?.flags ?? []) as FitFlag[];
  const phoneFmt = lead.phone?.replace(/^\+?1?(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3");

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/console/leads" className="underline underline-offset-4">
          Leads
        </Link>{" "}
        / {lead.name}
      </nav>

      <section className="flex flex-wrap items-start gap-2">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-semibold tracking-tight">{lead.name}</h1>
          <p className="text-sm text-muted">
            {unitNumber ? `Home ${unitNumber} · ` : ""}
            {propertyName} · {lead.source} · {formatRelative(lead.createdAt)}
          </p>
        </div>
        <Badge tone="accent" className="mt-0.5">
          {STAGE_LABEL[lead.stage]}
        </Badge>
        <form action={changeStageAction} className="ml-auto flex items-end gap-1">
          <input type="hidden" name="leadId" value={lead.id} />
          <label className="flex flex-col gap-0.5 text-sm font-medium">
            Move to
            <select
              name="stage"
              defaultValue=""
              required
              className="min-h-[44px] rounded-md border border-border bg-surface px-1 text-base font-normal"
            >
              <option value="" disabled>
                Choose a stage
              </option>
              {LEAD_STAGES.filter((s) => canMoveStage(lead.stage, s, LEAD_STAGES)).map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" variant="secondary">
            Move
          </Button>
        </form>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-3">
          <section aria-labelledby="reach-h" className="rounded-lg border border-border bg-surface p-2">
            <h2 id="reach-h" className="mb-1 text-lg font-semibold">
              Reach out
            </h2>
            <div className="flex flex-wrap gap-1">
              {lead.phone ? (
                <>
                  <a className={linkBtn} href={`tel:${lead.phone}`}>
                    Call {phoneFmt}
                  </a>
                  <a className={linkBtn} href={sms(templates.confirm)}>
                    Text: confirm
                  </a>
                  <a className={linkBtn} href={sms(templates.reminder)}>
                    Text: reminder
                  </a>
                  <a className={linkBtn} href={sms(templates.afterTour)}>
                    Text: after tour
                  </a>
                </>
              ) : null}
              {lead.email ? (
                <a className={linkBtn} href={mail(`Your tour at ${propertyName}`, templates.confirm)}>
                  Email {lead.email}
                </a>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-muted">
              Texts open on your own phone with the message filled in.{" "}
              {lead.textConsentAt
                ? "This shopper agreed to texts."
                : "This shopper did not opt in to texts; call or email first."}{" "}
              Log what you sent below so the team sees it.
            </p>
          </section>

          <section aria-labelledby="log-h" className="rounded-lg border border-border bg-surface p-2">
            <h2 id="log-h" className="mb-1 text-lg font-semibold">
              Add to timeline
            </h2>
            <form action={addNoteAction} className="flex flex-col gap-1">
              <input type="hidden" name="leadId" value={lead.id} />
              <label className="flex flex-col gap-0.5 text-sm font-medium">
                Type
                <select
                  name="kind"
                  defaultValue="note"
                  className="min-h-[44px] rounded-md border border-border bg-surface px-1 text-base font-normal"
                >
                  <option value="note">Note</option>
                  <option value="call_logged">Call</option>
                  <option value="text_sent">Text sent</option>
                  <option value="email_sent">Email sent</option>
                </select>
              </label>
              <label className="flex flex-col gap-0.5 text-sm font-medium">
                What happened
                <textarea
                  name="body"
                  required
                  rows={3}
                  maxLength={4000}
                  className="rounded-md border border-border bg-surface p-1 text-base font-normal"
                />
              </label>
              <Button type="submit" className="self-start">
                Save
              </Button>
            </form>
          </section>

          <section aria-labelledby="timeline-h">
            <h2 id="timeline-h" className="mb-1 text-lg font-semibold">
              Timeline
            </h2>
            <ol className="flex flex-col gap-1">
              {activity.map((a) => (
                <li key={a.id} className="rounded-md border border-border bg-surface p-1.5">
                  <p className="text-sm">
                    <span className="font-semibold">{ACTIVITY_LABEL[a.kind]}</span>
                    <span className="text-muted">
                      {" "}
                      ·{" "}
                      {a.actorId
                        ? (names.get(a.actorId) ?? "Team")
                        : a.kind === "created" || a.kind === "tour_booked"
                          ? "Shopper"
                          : "Team"}{" "}
                      · {formatRelative(a.createdAt)}
                    </span>
                  </p>
                  {a.body ? <p className="mt-0.5 whitespace-pre-wrap">{a.body}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="flex flex-col gap-3">
          <section aria-labelledby="tours-h" className="rounded-lg border border-border bg-surface p-2">
            <h2 id="tours-h" className="mb-1 text-lg font-semibold">
              Tours
            </h2>
            {tours.length === 0 ? (
              <p className="text-sm text-muted">No tour booked yet.</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {tours.map(({ tour, unitNumber: n }) => (
                  <li key={tour.id} className="flex flex-col gap-1">
                    <p className="text-sm">
                      <span className="font-semibold">{TOUR_LABEL[tour.type]}</span>
                      {n ? ` · home ${n}` : ""}
                      <br />
                      {tour.startsAt ? when(tour.startsAt) : "Time to be arranged"}
                      <br />
                      <span className="capitalize text-muted">{tour.status.replace("_", "-")}</span>
                    </p>
                    {tour.status === "requested" || tour.status === "confirmed" ? (
                      <div className="flex flex-wrap gap-0.5">
                        {(tour.status === "requested"
                          ? (["confirmed", "cancelled"] as const)
                          : (["completed", "no_show", "cancelled"] as const)
                        ).map((s) => (
                          <form key={s} action={setTourStatusAction}>
                            <input type="hidden" name="leadId" value={lead.id} />
                            <input type="hidden" name="tourId" value={tour.id} />
                            <input type="hidden" name="status" value={s} />
                            <Button
                              type="submit"
                              size="md"
                              variant={s === "cancelled" ? "ghost" : "secondary"}
                            >
                              {s === "confirmed"
                                ? "Confirm"
                                : s === "completed"
                                  ? "Mark toured"
                                  : s === "no_show"
                                    ? "No-show"
                                    : "Cancel"}
                            </Button>
                          </form>
                        ))}
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="ans-h" className="rounded-lg border border-border bg-surface p-2">
            <h2 id="ans-h" className="mb-1 text-lg font-semibold">
              Their answers
            </h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-sm">
              <dt className="text-muted">Phone</dt>
              <dd>{phoneFmt ?? "—"}</dd>
              <dt className="text-muted">Email</dt>
              <dd className="break-all">{lead.email ?? "—"}</dd>
              <dt className="text-muted">Move-in</dt>
              <dd>{lead.moveInOn ? formatDate(lead.moveInOn) : "—"}</dd>
              <dt className="text-muted">Lease</dt>
              <dd>{lead.leaseTermMonths ? `${lead.leaseTermMonths} months` : "—"}</dd>
              <dt className="text-muted">Adults</dt>
              <dd>{lead.adults ?? "—"}</dd>
              <dt className="text-muted">Pets</dt>
              <dd>{lead.pets ? (PETS[lead.pets] ?? lead.pets) : "—"}</dd>
              <dt className="text-muted">Income</dt>
              <dd>
                {lead.monthlyIncomeCents !== null
                  ? `${formatMoney(lead.monthlyIncomeCents, { monthly: true })} (self-reported)`
                  : "Not answered"}
              </dd>
            </dl>
          </section>

          <section aria-labelledby="fit-h" className="rounded-lg border border-border bg-surface p-2">
            <h2 id="fit-h" className="mb-1 text-lg font-semibold">
              Fit with your criteria
            </h2>
            {flags.length ? (
              <ul className="flex list-disc flex-col gap-0.5 pl-2 text-sm">
                {flags.map((f) => (
                  <li key={f}>{FIT_FLAG_TEXT[f] ?? f}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm">Nothing to check against your published criteria.</p>
            )}
            <p className="mt-1 text-xs text-muted">
              Based only on their own answers and your published criteria. Talk it through with them; this
              never rejects anyone. Income counts all lawful sources, including vouchers.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

const linkBtn =
  "inline-flex min-h-[44px] items-center rounded-md border border-border bg-surface px-1.5 text-sm font-medium hover:border-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
