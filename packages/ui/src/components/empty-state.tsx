import type { ReactNode } from "react";
import { cn } from "../cn";

/** Brief section 4: no blank state without guidance. Always say what to do next. */
export function EmptyState({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-1 rounded-lg border border-dashed border-border p-4",
        className,
      )}
    >
      <p className="text-lg font-semibold text-text">{title}</p>
      <div className="text-sm text-muted">{children}</div>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
