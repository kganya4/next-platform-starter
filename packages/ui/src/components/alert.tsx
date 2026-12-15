import type { ReactNode } from "react";
import { cn } from "../cn";

export type AlertTone = "info" | "success" | "warning" | "danger";

const tones: Record<AlertTone, string> = {
  info: "border-accent",
  success: "border-success",
  warning: "border-warning",
  danger: "border-danger",
};

/** Errors and warnings are announced to screen readers; info and success are polite. */
export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  const urgent = tone === "danger" || tone === "warning";
  return (
    <div
      role={urgent ? "alert" : "status"}
      className={cn("rounded-md border-l-4 bg-surface p-2 text-sm text-text", tones[tone], className)}
    >
      <p className="font-semibold">{title}</p>
      {children ? <div className="mt-0.5 text-muted">{children}</div> : null}
    </div>
  );
}
