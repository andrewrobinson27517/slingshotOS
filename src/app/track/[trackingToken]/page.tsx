import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageSquare, XCircle } from "lucide-react";
import { getRepo } from "@/lib/data";
import {
  CATEGORY_LABEL,
  PUBLIC_STAGES,
  publicStageIndex,
} from "@/lib/domain/constants";
import { PublicHeader } from "@/components/public-header";
import { DynamicIcon } from "@/components/ui/icon";
import { PriorityBadge } from "@/components/ui/status-badges";
import { cn, formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Track your request" };
export const dynamic = "force-dynamic";

export default async function TrackPage({
  params,
}: {
  params: Promise<{ trackingToken: string }>;
}) {
  const { trackingToken } = await params;
  const view = await getRepo().getWorkOrderByTracking(trackingToken);
  if (!view) notFound();

  const cancelled = view.publicStatus === "cancelled";
  const currentIndex = publicStageIndex(view.publicStatus);
  const completed = view.publicStatus === "completed";

  return (
    <div className="min-h-dvh pb-16">
      <PublicHeader tagline="Live tracker" />
      <main className="mx-auto max-w-xl px-4 py-8">
        {/* Header */}
        <div className="animate-fade-up">
          <div className="flex items-center justify-between">
            <p className="font-mono text-sm text-muted">{view.workOrderNumber}</p>
            <PriorityBadge priority={view.priority} />
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {cancelled
              ? "This request was cancelled"
              : completed
                ? "Your request is complete 🎉"
                : "We're on it"}
          </h1>
          <p className="mt-1 text-[15px] text-muted">
            {view.propertyName}
            {view.unitLabel ? ` · ${view.unitLabel}` : ""} · {CATEGORY_LABEL[view.category]}
          </p>
        </div>

        {/* Tracker */}
        {cancelled ? (
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-danger/30 bg-danger-bg p-5">
            <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-danger" />
            <div>
              <p className="font-medium text-foreground">Request cancelled</p>
              <p className="mt-1 text-sm text-muted">
                If you believe this was a mistake, please contact your property manager.
              </p>
            </div>
          </div>
        ) : (
          <ol className="mt-8 space-y-1">
            {PUBLIC_STAGES.map((stage, i) => {
              const done = i < currentIndex;
              const active = i === currentIndex;
              const upcoming = i > currentIndex;
              return (
                <li key={stage.value} className="relative flex gap-4 pb-6 last:pb-0">
                  {/* connector line */}
                  {i < PUBLIC_STAGES.length - 1 && (
                    <span
                      className={cn(
                        "absolute left-[19px] top-10 h-[calc(100%-1.5rem)] w-0.5 rounded",
                        done ? "bg-brand" : "bg-border",
                      )}
                    />
                  )}
                  {/* node */}
                  <div
                    className={cn(
                      "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                      done && "border-brand bg-brand text-white",
                      active && "border-brand bg-brand text-white animate-pulse-ring",
                      upcoming && "border-border bg-surface text-muted-2",
                    )}
                  >
                    <DynamicIcon name={stage.icon} className="h-5 w-5" strokeWidth={2} />
                  </div>
                  {/* copy */}
                  <div className={cn("pt-1", upcoming && "opacity-55")}>
                    <p
                      className={cn(
                        "text-[15px] font-semibold",
                        active ? "text-brand-700 dark:text-brand" : "text-foreground",
                      )}
                    >
                      {stage.label}
                      {active && (
                        <span className="ml-2 align-middle text-xs font-medium text-brand">
                          • In progress
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-sm text-muted">{stage.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {/* Public updates */}
        <div className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <MessageSquare className="h-4 w-4 text-muted" /> Updates
          </h2>
          {view.publicUpdates.length === 0 ? (
            <p className="rounded-xl border border-border bg-surface px-4 py-5 text-sm text-muted">
              No updates yet. We&apos;ll post here as your request progresses.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {[...view.publicUpdates].reverse().map((u, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
                >
                  <p className="text-sm text-foreground">{u.comment}</p>
                  <p className="mt-1.5 text-xs text-muted">{formatDateTime(u.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Meta */}
        <div className="mt-8 flex items-center justify-between rounded-xl border border-border bg-surface-2 px-4 py-3 text-xs text-muted">
          <span>Submitted {formatDate(view.createdAt)}</span>
          {view.completedAt && <span>Completed {formatDate(view.completedAt)}</span>}
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          <Link href="/" className="hover:text-foreground">
            Powered by Slingshot OS
          </Link>
        </p>
      </main>
    </div>
  );
}
