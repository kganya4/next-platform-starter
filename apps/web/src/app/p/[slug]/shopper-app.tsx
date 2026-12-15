"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  Alert,
  Button,
  SampleDataBadge,
  TextField,
  cn,
  formatDate,
  formatMoney,
  unitTypeColorKey,
  type UnitTypeColorKey,
} from "@twinlease/ui";
import type { getPublicListing, PublicHome } from "@/lib/public";

type Listing = NonNullable<Awaited<ReturnType<typeof getPublicListing>>>;
type TourType = "self_guided" | "agent_led" | "live_video";

const SWATCH: Record<UnitTypeColorKey, string> = {
  studio: "bg-unit-studio",
  oneBed: "bg-unit-one-bed",
  oneBedDen: "bg-unit-one-bed-den",
  twoBed: "bg-unit-two-bed",
  threeBed: "bg-unit-three-bed",
};

const TOUR_TYPES: { value: TourType; label: string; hint: string }[] = [
  { value: "self_guided", label: "Self-guided", hint: "Let yourself in with a code" },
  { value: "agent_led", label: "With an agent", hint: "Someone from the team shows you around" },
  { value: "live_video", label: "Video", hint: "A live video walk-through" },
];

const PETS = [
  ["none", "No pets"],
  ["cat", "Cat"],
  ["dog", "Dog"],
  ["cat_and_dog", "Cat and dog"],
  ["other", "Other"],
] as const;

function colorOf(h: { beds: number; typeName: string }) {
  return unitTypeColorKey(h.beds, /den/i.test(h.typeName));
}

export function ShopperApp({ listing }: { listing: Listing }) {
  const { property, homes } = listing;
  const [type, setType] = useState<string>("all");
  const [selected, setSelected] = useState<PublicHome | null>(null);
  const [booking, setBooking] = useState(false);
  const detailRef = useRef<HTMLHeadingElement>(null);

  const types = useMemo(() => {
    const seen = new Map<string, { code: string; name: string; beds: number; count: number }>();
    for (const h of homes) {
      const e = seen.get(h.typeCode) ?? { code: h.typeCode, name: h.typeName, beds: h.beds, count: 0 };
      e.count++;
      seen.set(h.typeCode, e);
    }
    return [...seen.values()].sort((a, b) => a.beds - b.beds || a.code.localeCompare(b.code));
  }, [homes]);
  const shown = homes
    .filter((h) => type === "all" || h.typeCode === type)
    .sort((a, b) => a.totalCents - b.totalCents);

  function open(h: PublicHome) {
    setSelected(h);
    setBooking(false);
    requestAnimationFrame(() => detailRef.current?.focus());
  }

  const addr = property.address;
  return (
    <div className="min-h-dvh bg-bg">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-2 py-2 sm:px-3">
          <div className="flex flex-col">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{property.name}</h1>
            <p className="text-sm text-muted">
              {addr.line1}, {addr.city}, {addr.region}
            </p>
          </div>
          {property.isSample ? <SampleDataBadge /> : null}
          <div className="ml-auto flex gap-1">
            {property.walkthroughUrl ? (
              <a
                href={property.walkthroughUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-md border border-border px-2 text-sm font-medium"
              >
                Walk through
              </a>
            ) : null}
            <Button
              onClick={() => {
                setSelected(null);
                setBooking(true);
                requestAnimationFrame(() => detailRef.current?.focus());
              }}
            >
              Book a tour
            </Button>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto grid max-w-6xl gap-3 px-2 py-3 sm:px-3 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px]"
      >
        <section aria-labelledby="homes-h" className="min-w-0 flex flex-col gap-2">
          <div className="flex items-baseline gap-1">
            <h2 id="homes-h" className="text-lg font-semibold">
              {shown.length} {shown.length === 1 ? "home" : "homes"} available
            </h2>
            <span className="text-sm text-muted">Prices include required monthly fees</span>
          </div>
          <div role="group" aria-label="Home type" className="flex flex-wrap gap-1">
            <Chip pressed={type === "all"} onClick={() => setType("all")}>
              All
            </Chip>
            {types.map((t) => (
              <Chip key={t.code} pressed={type === t.code} onClick={() => setType(t.code)}>
                <span
                  aria-hidden
                  className={cn("size-1.5 rounded-full", SWATCH[colorOf({ beds: t.beds, typeName: t.name })])}
                />
                {t.name} <span className="text-muted">({t.count})</span>
              </Chip>
            ))}
          </div>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {shown.map((h) => (
              <li key={h.number}>
                <button
                  type="button"
                  onClick={() => open(h)}
                  aria-current={selected?.number === h.number ? "true" : undefined}
                  className={cn(
                    "flex w-full flex-col gap-0.5 rounded-lg border bg-surface p-2 text-left transition-colors",
                    "hover:border-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    selected?.number === h.number ? "border-text" : "border-border",
                  )}
                >
                  <span className="flex items-center gap-1">
                    <span aria-hidden className={cn("h-3 w-1 rounded-full", SWATCH[colorOf(h)])} />
                    <span className="text-lg font-semibold">Home {h.number}</span>
                    <span className="ml-auto text-lg font-semibold">
                      {formatMoney(h.totalCents, { monthly: true })}
                    </span>
                  </span>
                  <span className="text-sm">
                    {h.typeName} · {h.baths} bath · floor {h.level} · {h.sqft.toLocaleString()} sq ft
                  </span>
                  <span className="text-sm text-muted">
                    {h.availableOn ? `Available ${formatDate(h.availableOn)}` : "Available now"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <aside aria-label="Details and booking" className="min-w-0 lg:sticky lg:top-2 lg:self-start">
          <div className="rounded-lg border border-border bg-surface p-2">
            {booking ? (
              <TourForm
                listing={listing}
                home={selected}
                headingRef={detailRef}
                onBack={() => setBooking(false)}
              />
            ) : selected ? (
              <HomeDetail home={selected} headingRef={detailRef} onBook={() => setBooking(true)} />
            ) : (
              <div className="flex flex-col gap-1">
                <h2 ref={detailRef} tabIndex={-1} className="text-lg font-semibold outline-none">
                  Pick a home
                </h2>
                <p className="text-sm text-muted">
                  Choose a home to see its price breakdown, or book a tour of the building.
                </p>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-1 rounded-full border px-2 text-sm font-medium",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        pressed
          ? "border-text bg-text text-surface [&_.text-muted]:text-surface"
          : "border-border bg-surface",
      )}
    >
      {children}
    </button>
  );
}

function HomeDetail({
  home,
  headingRef,
  onBook,
}: {
  home: PublicHome;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onBook: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none">
          Home {home.number}
        </h2>
        <p className="text-sm text-muted">
          {home.typeName} · {home.baths} bath · floor {home.level} · {home.sqft.toLocaleString()} sq ft
        </p>
      </div>
      <div>
        <p className="text-2xl font-semibold">{formatMoney(home.totalCents, { monthly: true })}</p>
        <p className="text-sm text-muted">Total on a 12-month lease, one adult, no pets</p>
      </div>
      <dl className="flex flex-col gap-0.5 rounded-md bg-bg p-1.5 text-sm">
        <div className="flex justify-between">
          <dt>Rent</dt>
          <dd>{formatMoney(home.rentCents, { monthly: true })}</dd>
        </div>
        {home.feeLines.map((l) => (
          <div key={l.label} className="flex justify-between">
            <dt>{l.label}</dt>
            <dd>{formatMoney(l.cents, { monthly: true })}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-border pt-0.5 font-semibold">
          <dt>Total</dt>
          <dd>{formatMoney(home.totalCents, { monthly: true })}</dd>
        </div>
      </dl>
      <p className="text-xs text-muted">
        Water and sewer is billed per adult, so it changes with household size.
      </p>
      {home.features.length ? (
        <ul className="flex flex-wrap gap-0.5 text-sm">
          {home.features.map((f) => (
            <li key={f} className="rounded-full bg-bg px-1 py-0.5">
              {f}
            </li>
          ))}
        </ul>
      ) : null}
      <Button onClick={onBook}>Book a tour of home {home.number}</Button>
    </div>
  );
}

function TourForm({
  listing,
  home,
  headingRef,
  onBack,
}: {
  listing: Listing;
  home: PublicHome | null;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
}) {
  const { property, slots } = listing;
  const tz = property.timezone;
  const days = useMemo(() => {
    const m = new Map<string, typeof slots>();
    for (const s of slots) m.set(s.localDate, [...(m.get(s.localDate) ?? []), s]);
    return [...m.entries()].slice(0, 10);
  }, [slots]);
  const [tourType, setTourType] = useState<TourType>("self_guided");
  const [day, setDay] = useState(days[0]?.[0] ?? "");
  const [startsAt, setStartsAt] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ startsAt: string; name: string } | null>(null);

  const dayLabel = (d: string) =>
    new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${d}T00:00:00Z`));
  const timeLabel = (iso: string) =>
    new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(
      new Date(iso),
    );
  const fullLabel = (iso: string) =>
    new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: tz,
    }).format(new Date(iso));

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!startsAt) {
      setErrors({ startsAt: "Pick a time" });
      return;
    }
    const income = String(f.get("monthlyIncome") ?? "").replace(/[^\d.]/g, "");
    const payload = {
      propertySlug: property.slug,
      unitNumber: home?.number,
      type: tourType,
      startsAt,
      name: f.get("name"),
      phone: f.get("phone"),
      email: f.get("email"),
      moveInOn: f.get("moveInOn") || undefined,
      leaseTermMonths: f.get("leaseTermMonths") || undefined,
      adults: f.get("adults") || 1,
      pets: f.get("pets") || "none",
      monthlyIncome: income ? Number(income) : undefined,
      textConsent: f.get("textConsent") === "on",
      website: f.get("website") || undefined,
    };
    setPending(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/tour-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        error?: string;
        fields?: Record<string, string>;
        startsAt?: string;
      };
      if (!res.ok) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "Something went wrong. Try again.");
        return;
      }
      setDone({ startsAt: data.startsAt!, name: String(payload.name) });
      requestAnimationFrame(() => headingRef.current?.focus());
    } catch {
      setFormError("No connection. Check your internet and try again.");
    } finally {
      setPending(false);
    }
  }

  if (done)
    return (
      <div className="flex flex-col gap-1.5" role="status">
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none">
          You're booked
        </h2>
        <p>
          {TOUR_TYPES.find((t) => t.value === tourType)?.label} tour
          {home ? ` of home ${home.number}` : ""} on <strong>{fullLabel(done.startsAt)}</strong>.
        </p>
        <p className="text-sm text-muted">
          The leasing team will confirm by phone or email. Times are in the property's local time.
        </p>
        <Button variant="secondary" onClick={onBack}>
          Keep browsing
        </Button>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <div>
        <button type="button" onClick={onBack} className="text-sm underline underline-offset-4">
          Back
        </button>
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none">
          Book a tour{home ? ` of home ${home.number}` : ""}
        </h2>
        {home ? (
          <p className="text-sm text-muted">
            {formatMoney(home.totalCents, { monthly: true })} total on a 12-month lease
          </p>
        ) : null}
      </div>
      {formError ? (
        <Alert tone="danger" title="Not booked yet">
          {formError}
        </Alert>
      ) : null}

      <fieldset className="flex min-w-0 flex-col gap-0.5">
        <legend className="mb-0.5 text-sm font-medium">Tour type</legend>
        <div className="grid grid-cols-3 gap-0.5">
          {TOUR_TYPES.map((t) => (
            <label
              key={t.value}
              className={cn(
                "flex min-h-[44px] cursor-pointer items-center justify-center rounded-md border px-1 text-center text-sm font-medium",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
                tourType === t.value ? "border-text bg-text text-surface" : "border-border",
              )}
            >
              <input
                type="radio"
                name="tourType"
                value={t.value}
                checked={tourType === t.value}
                onChange={() => setTourType(t.value)}
                className="sr-only"
              />
              {t.label}
            </label>
          ))}
        </div>
        <p className="text-xs text-muted">{TOUR_TYPES.find((t) => t.value === tourType)?.hint}</p>
      </fieldset>

      {days.length === 0 ? (
        <Alert tone="warning" title="No open times">
          No tour times are open right now. Call the leasing office.
        </Alert>
      ) : (
        <>
          <fieldset className="min-w-0">
            <legend className="mb-0.5 text-sm font-medium">Day</legend>
            <div className="flex gap-0.5 overflow-x-auto pb-0.5">
              {days.map(([d]) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={day === d}
                  onClick={() => {
                    setDay(d);
                    setStartsAt("");
                  }}
                  className={cn(
                    "min-h-[44px] shrink-0 rounded-md border px-1.5 text-sm font-medium",
                    day === d ? "border-text bg-text text-surface" : "border-border",
                  )}
                >
                  {dayLabel(d)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-0.5 text-sm font-medium">Time</legend>
            <div className="grid grid-cols-3 gap-0.5">
              {(days.find(([d]) => d === day)?.[1] ?? []).map((s) => (
                <button
                  key={s.startsAt}
                  type="button"
                  aria-pressed={startsAt === s.startsAt}
                  onClick={() => setStartsAt(s.startsAt)}
                  className={cn(
                    "min-h-[44px] rounded-md border text-sm font-medium",
                    startsAt === s.startsAt ? "border-text bg-text text-surface" : "border-border",
                  )}
                >
                  {timeLabel(s.startsAt)}
                </button>
              ))}
            </div>
            {errors.startsAt ? <p className="text-xs text-danger">{errors.startsAt}</p> : null}
          </fieldset>
        </>
      )}

      <TextField label="Full name" name="name" autoComplete="name" required error={errors.name} />
      <TextField
        label="Mobile number"
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        required
        error={errors.phone}
      />
      <TextField
        label="Email (optional)"
        name="email"
        type="email"
        autoComplete="email"
        error={errors.email}
      />
      <div className="grid grid-cols-2 gap-1">
        <TextField label="Move-in date" name="moveInOn" type="date" error={errors.moveInOn} />
        <Select label="Lease length" name="leaseTermMonths" defaultValue="12">
          {[6, 9, 12, 13, 15].map((m) => (
            <option key={m} value={m}>
              {m} months
            </option>
          ))}
        </Select>
        <Select label="Adults" name="adults" defaultValue="1">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Select>
        <Select label="Pets" name="pets" defaultValue="none">
          {PETS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
      </div>
      <TextField
        label="Monthly household income (optional)"
        name="monthlyIncome"
        inputMode="decimal"
        hint={`Income from all sources counts, including vouchers and benefits.${
          property.criteria.incomeMultiple
            ? ` This property looks for ${property.criteria.incomeMultiple}× the monthly total.`
            : ""
        } Answering never stops you from touring.`}
        error={errors.monthlyIncome}
      />
      <label className="flex items-start gap-1 text-sm">
        <input type="checkbox" name="textConsent" className="mt-0.5 size-2" />
        <span>Text me about this tour. Message and data rates may apply. Reply STOP to opt out.</span>
      </label>
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" pending={pending}>
        {startsAt ? `Book ${timeLabel(startsAt)}` : "Book tour"}
      </Button>
      <p className="text-xs text-muted">
        We use your details only to arrange this tour. Every visitor is asked the same questions.
      </p>
    </form>
  );
}

function Select({
  label,
  name,
  defaultValue,
  children,
}: {
  label: string;
  name: string;
  defaultValue: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-0.5 text-sm font-medium">
      {label}
      <select
        name={name}
        defaultValue={defaultValue}
        className="min-h-[44px] rounded-md border border-border bg-surface px-1 text-base font-normal"
      >
        {children}
      </select>
    </label>
  );
}
