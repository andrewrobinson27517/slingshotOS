import * as React from "react";
import { cn } from "@/lib/utils";

export type Tone =
  | "muted"
  | "info"
  | "warning"
  | "success"
  | "danger"
  | "brand"
  | "neutral";

const TONES: Record<Tone, string> = {
  neutral: "bg-surface-2 text-muted border-border",
  muted: "bg-surface-2 text-muted border-border",
  info: "bg-info-bg text-info border-transparent",
  warning: "bg-warning-bg text-warning border-transparent",
  success: "bg-success-bg text-success border-transparent",
  danger: "bg-danger-bg text-danger border-transparent",
  brand: "bg-brand-50 text-brand-700 border-transparent dark:bg-brand-700/15 dark:text-brand",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  dot,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        TONES[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
