import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertOctagon,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Flame,
  HardHat,
  Inbox,
} from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { WorkOrderTable } from "@/components/app/work-order-table";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser(["admin", "manager"]);
  const repo = getRepo();
  const [metrics, open, emergencies] = await Promise.all([
    repo.getDashboardMetrics(user.organizationId),
    repo.listWorkOrders({ organizationId: user.organizationId, openOnly: true }),
    repo.listWorkOrders({
      organizationId: user.organizationId,
      priority: "emergency",
      openOnly: true,
    }),
  ]);

  const recent = open.slice(0, 8);
  const firstName = user.fullName.split(" ")[0];

  return (
    <div>
      <PageHeader
        title={`Good to see you, ${firstName}`}
        description="Here's what's happening across your portfolio today."
        action={
          <Button href="/work-orders" variant="secondary">
            View all work orders
          </Button>
        }
      />

      {emergencies.length > 0 && (
        <Link
          href="/work-orders?priority=emergency"
          className="mb-6 flex items-center gap-3 rounded-xl border border-danger/40 bg-danger-bg px-5 py-4 transition-colors hover:border-danger"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-danger text-white">
            <Flame className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-danger">
              {emergencies.length} emergency request{emergencies.length > 1 ? "s" : ""} need
              attention
            </p>
            <p className="text-xs text-muted">
              {emergencies.map((e) => e.workOrderNumber).join(", ")}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-danger" />
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Open work orders"
          value={metrics.totalOpen}
          icon={Inbox}
          tone="brand"
          href="/work-orders"
        />
        <StatCard
          label="Emergencies"
          value={metrics.emergency}
          icon={Flame}
          tone={metrics.emergency > 0 ? "danger" : "default"}
          href="/work-orders?priority=emergency"
        />
        <StatCard
          label="High priority"
          value={metrics.highPriority}
          icon={AlertOctagon}
          tone={metrics.highPriority > 0 ? "warning" : "default"}
          href="/work-orders?priority=high"
        />
        <StatCard
          label="Waiting on vendor"
          value={metrics.waitingOnVendor}
          icon={HardHat}
          href="/work-orders?status=waiting_on_vendor"
        />
        <StatCard
          label="Overdue"
          value={metrics.overdue}
          icon={Clock}
          tone={metrics.overdue > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Completed this week"
          value={metrics.completedThisWeek}
          icon={CheckCircle2}
          tone="success"
        />
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Active work orders</h2>
          <Link href="/work-orders" className="text-sm font-medium text-brand hover:text-brand-600">
            View all
          </Link>
        </div>
        <WorkOrderTable
          orders={recent}
          emptyTitle="You're all caught up"
          emptyDescription="There are no open work orders right now."
        />
      </div>
    </div>
  );
}
