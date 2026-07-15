import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "default" | "danger" | "warning" | "success" | "brand";

const TONES: Record<Tone, { icon: string; value: string }> = {
  default: { icon: "bg-surface-2 text-muted", value: "text-foreground" },
  danger: { icon: "bg-danger-bg text-danger", value: "text-danger" },
  warning: { icon: "bg-warning-bg text-warning", value: "text-foreground" },
  success: { icon: "bg-success-bg text-success", value: "text-foreground" },
  brand: {
    icon: "bg-brand-50 text-brand-700 dark:bg-brand-700/15 dark:text-brand",
    value: "text-foreground",
  },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  href,
  hint,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: Tone;
  href?: string;
  hint?: string;
}) {
  const t = TONES[tone];
  const inner = (
    <div
      className={cn(
        "group flex items-start justify-between rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all",
        href && "hover:border-border-strong hover:shadow-md",
      )}
    >
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className={cn("mt-2 text-3xl font-semibold tabular-nums", t.value)}>{value}</p>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", t.icon)}>
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
