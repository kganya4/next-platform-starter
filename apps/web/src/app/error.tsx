"use client";

import { Button } from "@twinlease/ui";

export default function ErrorPage({
  reset,
  error,
}: {
  reset: () => void;
  error: Error & { digest?: string };
}) {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-2 px-2">
      <h1 className="text-2xl font-semibold">Something went wrong on our side</h1>
      <p className="text-muted">
        Try again. If it keeps happening, contact support and mention reference{" "}
        <code className="rounded-sm bg-surface px-0.5">{error.digest ?? "unknown"}</code>.
      </p>
      <Button onClick={reset} className="self-start">
        Try again
      </Button>
    </main>
  );
}
