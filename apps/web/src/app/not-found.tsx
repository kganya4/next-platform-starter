import Link from "next/link";
import { buttonClasses } from "@twinlease/ui";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-2 px-2">
      <h1 className="text-2xl font-semibold">We couldn&apos;t find that page</h1>
      <p className="text-muted">
        The link may be out of date, or you may not have access to it. Head back and try again.
      </p>
      <Link href="/console" className={buttonClasses("primary", "md", "self-start")}>
        Go to your properties
      </Link>
    </main>
  );
}
