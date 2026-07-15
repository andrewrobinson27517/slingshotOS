import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { WorkOrderWithRelations } from "@/lib/domain/types";
import {
  CategoryChip,
  PriorityBadge,
  StatusBadge,
} from "@/components/ui/status-badges";
import { EmptyState } from "@/components/ui/misc";
import { relativeTime } from "@/lib/utils";

export function WorkOrderTable({
  orders,
  emptyTitle = "No work orders",
  emptyDescription,
}: {
  orders: WorkOrderWithRelations[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (orders.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-card)] lg:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-medium">Work order</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Priority</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Vendor</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map((o) => (
              <tr
                key={o.id}
                className="group transition-colors hover:bg-surface-2"
              >
                <td className="px-4 py-3">
                  <Link href={`/work-orders/${o.id}`} className="block">
                    <span className="font-mono text-sm font-medium text-foreground">
                      {o.workOrderNumber}
                    </span>
                    <span className="mt-0.5 block max-w-[200px] truncate text-xs text-muted">
                      {o.submitterName}
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className="block max-w-[180px] truncate text-foreground">
                    {o.property.name}
                  </span>
                  {o.unit && (
                    <span className="block text-xs text-muted">{o.unit.name}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <CategoryChip category={o.category} />
                </td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={o.priority} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={o.internalStatus} />
                </td>
                <td className="px-4 py-3 text-muted">
                  {o.vendor?.companyName ?? "—"}
                </td>
                <td className="px-4 py-3 text-muted">{relativeTime(o.updatedAt)}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/work-orders/${o.id}`}
                    className="inline-flex text-muted-2 transition-colors group-hover:text-foreground"
                    aria-label="Open work order"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 lg:hidden">
        {orders.map((o) => (
          <Link
            key={o.id}
            href={`/work-orders/${o.id}`}
            className="block rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] transition-colors active:bg-surface-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-medium text-foreground">
                {o.workOrderNumber}
              </span>
              <PriorityBadge priority={o.priority} />
            </div>
            <p className="mt-1.5 text-sm text-foreground">
              {o.property.name}
              {o.unit ? ` · ${o.unit.name}` : ""}
            </p>
            <div className="mt-3 flex items-center justify-between">
              <CategoryChip category={o.category} />
              <StatusBadge status={o.internalStatus} />
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
