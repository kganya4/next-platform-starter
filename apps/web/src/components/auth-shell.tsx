import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./logo";

export function AuthShell({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-2 py-6">
      <Link href="/" className="mb-4 text-xl text-text" aria-label="Twinlease home">
        <Logo />
      </Link>
      <main id="main" className="w-full max-w-sm rounded-xl border border-border bg-surface p-3 sm:p-4">
        <h1 className="mb-3 text-xl font-semibold">{title}</h1>
        {children}
      </main>
      <p className="mt-3 text-sm text-muted">{footer}</p>
    </div>
  );
}
