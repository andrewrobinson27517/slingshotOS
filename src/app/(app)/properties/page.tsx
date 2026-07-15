import type { Metadata } from "next";
import Link from "next/link";
import { Building2, ChevronRight, DoorClosed, MapPin } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { PROPERTY_TYPE_LABEL } from "@/lib/domain/constants";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/misc";
import { NewPropertyButton } from "./new-property";

export const metadata: Metadata = { title: "Properties" };

export default async function PropertiesPage() {
  const user = await requireUser(["admin", "manager"]);
  const repo = getRepo();
  const [properties, units, orders] = await Promise.all([
    repo.listProperties(user.organizationId),
    repo.listUnits(user.organizationId),
    repo.listWorkOrders({ organizationId: user.organizationId, openOnly: true }),
  ]);

  const unitCount = (pid: string) => units.filter((u) => u.propertyId === pid).length;
  const openCount = (pid: string) => orders.filter((o) => o.propertyId === pid).length;

  return (
    <div>
      <PageHeader
        title="Properties"
        description="Manage the buildings in your portfolio."
        action={<NewPropertyButton />}
      />

      {properties.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No properties yet"
          description="Add your first property to start managing units and work orders."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <Link
              key={p.id}
              href={`/properties/${p.id}`}
              className="group rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:border-border-strong hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-700/15 dark:text-brand">
                  <Building2 className="h-5 w-5" />
                </div>
                <ChevronRight className="h-4 w-4 text-muted-2 transition-transform group-hover:translate-x-0.5" />
              </div>
              <h3 className="mt-3 font-semibold text-foreground">{p.name}</h3>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
                <MapPin className="h-3.5 w-3.5" /> {p.city}, {p.state}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Badge tone="neutral">{PROPERTY_TYPE_LABEL[p.type]}</Badge>
                {!p.active && <Badge tone="muted">Inactive</Badge>}
              </div>
              <div className="mt-4 flex items-center gap-4 border-t border-border pt-3 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <DoorClosed className="h-3.5 w-3.5" /> {unitCount(p.id)} units
                </span>
                <span>{openCount(p.id)} open orders</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
