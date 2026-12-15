import type { HTMLAttributes } from "react";
import { cn } from "../cn";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "accent";

const tones: Record<BadgeTone, string> = {
  neutral: "border-border text-muted",
  success: "border-success text-success",
  warning: "border-warning text-warning",
  danger: "border-danger text-danger",
  accent: "border-accent text-accent",
};

export function Badge({
  tone = "neutral",
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border px-1 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...rest}
    />
  );
}

/**
 * Required on anything rendered from mock adapters or sample organizations (brief rule 4).
 */
export function SampleDataBadge({
  className,
  label = "Sample data",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      data-testid="sample-data-badge"
      title="This information is sample data, not from a live property system."
      className={cn(
        "inline-flex items-center rounded-full bg-sample px-1 text-xs font-semibold text-on-sample",
        className,
      )}
    >
      {label}
    </span>
  );
}
