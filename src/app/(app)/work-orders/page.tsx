import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import type {
  InternalStatus,
  Priority,
  WorkOrderCategory,
} from "@/lib/domain/types";
import { PageHeader } from "@/components/app/page-header";
import { WorkOrderTable } from "@/components/app/work-order-table";
import { FilterBar } from "./filter-bar";

export const metadata: Metadata = { title: "Work Orders" };

export default async function WorkOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const user = await requireUser(["admin", "manager"]);
  const repo = getRepo();
  const sp = await searchParams;

  const [orders, properties, vendors] = await Promise.all([
    repo.listWorkOrders({
      organizationId: user.organizationId,
      propertyId: sp.property || undefined,
      category: (sp.category as WorkOrderCategory) || undefined,
      priority: (sp.priority as Priority) || undefined,
      status: (sp.status as InternalStatus) || undefined,
      assignedVendorId: sp.vendor || undefined,
      search: sp.search || undefined,
    }),
    repo.listProperties(user.organizationId),
    repo.listVendors(user.organizationId),
  ]);

  return (
    <div>
      <PageHeader
        title="Work Orders"
        description={`${orders.length} ${orders.length === 1 ? "request" : "requests"} match your filters.`}
      />
      <div className="space-y-4">
        <FilterBar
          properties={properties.map((p) => ({ id: p.id, name: p.name }))}
          vendors={vendors.map((v) => ({ id: v.id, name: v.companyName }))}
        />
        <WorkOrderTable
          orders={orders}
          emptyTitle="No matching work orders"
          emptyDescription="Try adjusting or clearing your filters."
        />
      </div>
    </div>
  );
}
