import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ClipboardList, MapPin } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { CATEGORY_LABEL, isOpenStatus } from "@/lib/domain/constants";
import { PriorityBadge, StatusBadge } from "@/components/ui/status-badges";
import { EmptyState } from "@/components/ui/misc";
import { relativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Vendor Dashboard" };

export default async function VendorDashboardPage() {
  const user = await requireUser(["vendor"]);
  const repo = getRepo();
  const orders = user.vendorId ? await repo.listWorkOrdersForVendor(user.vendorId) : [];

  const active = orders.filter((o) => isOpenStatus(o.internalStatus));
  const done = orders.filter((o) => !isOpenStatus(o.internalStatus));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Your assigned work
        </h1>
        <p className="mt-1 text-sm text-muted">
          {active.length} active · {done.length} completed
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No assigned work orders"
          description="When a property manager assigns you a job, it'll show up here."
        />
      ) : (
        <div className="space-y-8">
          <Section title="Active jobs" orders={active} emptyLabel="No active jobs right now." />
          {done.length > 0 && (
            <Section title="Completed" orders={done} emptyLabel="" muted />
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  orders,
  emptyLabel,
  muted,
}: {
  title: string;
  orders: Awaited<ReturnType<ReturnType<typeof getRepo>["listWorkOrdersForVendor"]>>;
  emptyLabel: string;
  muted?: boolean;
}) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{title}</h2>
      {orders.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface px-4 py-5 text-sm text-muted">
          {emptyLabel}
        </p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/vendor/work-orders/${o.id}`}
              className={`group flex items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] transition-colors hover:border-border-strong ${
                muted ? "opacity-75" : ""
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-medium text-foreground">
                    {o.workOrderNumber}
                  </span>
                  <PriorityBadge priority={o.priority} />
                  <StatusBadge status={o.internalStatus} />
                </div>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-muted" />
                  {o.property.name}
                  {o.unit ? ` · ${o.unit.name}` : ""}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                  {CATEGORY_LABEL[o.category]} · {relativeTime(o.updatedAt)}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-2 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
