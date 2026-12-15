import Link from "next/link";
import { buttonClasses } from "@twinlease/ui";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-2 sm:px-4">
      <header className="flex items-center justify-between py-3">
        <Logo className="text-lg text-text" />
        <nav aria-label="Account" className="flex gap-1">
          <Link href="/login" className={buttonClasses("ghost")}>
            Sign in
          </Link>
          <Link href="/signup" className={buttonClasses("primary")}>
            Get started
          </Link>
        </nav>
      </header>
      <main id="main" className="flex flex-1 flex-col justify-center gap-4 py-8">
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance">
          Let renters walk your building before they visit.
        </h1>
        <p className="max-w-2xl text-lg text-muted">
          Twinlease turns your property into a live 3D twin. Prospects cut it away floor by floor, step into
          any available home and see the true monthly price with every fee, straight from your property
          management system.
        </p>
        <div className="flex flex-wrap gap-1">
          <Link href="/signup" className={buttonClasses("primary", "lg")}>
            Create your account
          </Link>
          <Link href="/login" className={buttonClasses("secondary", "lg")}>
            Sign in to the console
          </Link>
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {[
            [
              "Live inventory",
              "Availability and pricing sync from your PMS, never more than five minutes old.",
            ],
            [
              "Every fee, up front",
              "Total monthly cost shown everywhere rent appears, built for junk-fee rules.",
            ],
            [
              "Tours that run themselves",
              "Verified self-guided tours with time-boxed door codes and 3D wayfinding.",
            ],
          ].map(([title, body]) => (
            <li key={title} className="rounded-lg border border-border bg-surface p-3">
              <h2 className="text-base font-semibold">{title}</h2>
              <p className="mt-0.5 text-sm text-muted">{body}</p>
            </li>
          ))}
        </ul>
      </main>
      <footer className="py-3 text-sm text-muted">© {new Date().getFullYear()} Twinlease</footer>
    </div>
  );
}
