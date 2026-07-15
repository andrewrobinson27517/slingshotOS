import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getRepo } from "@/lib/data";
import { CATEGORY_LABEL } from "@/lib/domain/constants";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { PriorityBadge } from "@/components/ui/status-badges";
import { DetailRow } from "@/components/ui/misc";
import { CopyLinkButton } from "./copy-link";

export const metadata: Metadata = { title: "Request received" };

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  if (!t) notFound();
  const view = await getRepo().getWorkOrderByTracking(t);
  if (!view) notFound();

  const trackUrl = `/track/${t}`;

  return (
    <div className="min-h-dvh pb-16">
      <PublicHeader />
      <main className="mx-auto max-w-xl px-4 py-10">
        <div className="flex flex-col items-center text-center animate-fade-up">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-success-bg text-success animate-pulse-ring">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Your request has been received
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            We&apos;ve added it to the maintenance queue. Here&apos;s your confirmation.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between border-b border-border bg-surface-2 px-5 py-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">Work order</p>
              <p className="font-mono text-lg font-semibold text-foreground">
                {view.workOrderNumber}
              </p>
            </div>
            <PriorityBadge priority={view.priority} />
          </div>
          <dl className="px-5 py-2">
            <DetailRow label="Property">{view.propertyName}</DetailRow>
            {view.unitLabel && <DetailRow label="Unit / area">{view.unitLabel}</DetailRow>}
            <DetailRow label="Category">{CATEGORY_LABEL[view.category]}</DetailRow>
            <DetailRow label="Status">Request Received</DetailRow>
          </dl>
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <p className="text-sm font-medium text-foreground">Track your request anytime</p>
          <p className="mt-1 text-sm text-muted">
            Bookmark this private link — it shows live progress without a login.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-muted">
              {trackUrl}
            </code>
            <CopyLinkButton path={trackUrl} />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button href={trackUrl} size="lg" className="w-full sm:flex-1">
            View live tracker <ArrowRight className="h-4 w-4" />
          </Button>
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
