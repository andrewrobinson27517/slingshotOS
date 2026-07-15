import type { Metadata } from "next";
import { HardHat, Mail, Phone, ShieldAlert } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";
import { NewVendorButton } from "./new-vendor";

export const metadata: Metadata = { title: "Vendors" };

export default async function VendorsPage() {
  const user = await requireUser(["admin", "manager"]);
  const repo = getRepo();
  const [vendors, orders] = await Promise.all([
    repo.listVendors(user.organizationId),
    repo.listWorkOrders({ organizationId: user.organizationId, openOnly: true }),
  ]);

  const assignedCount = (vid: string) =>
    orders.filter((o) => o.assignedVendorId === vid).length;
  const isExpired = (iso?: string | null) => !!iso && new Date(iso).getTime() < Date.now();

  return (
    <div>
      <PageHeader
        title="Vendors"
        description="Your trade partners and service providers."
        action={<NewVendorButton />}
      />

      {vendors.length === 0 ? (
        <EmptyState
          icon={<HardHat className="h-6 w-6" />}
          title="No vendors yet"
          description="Add vendors to assign and coordinate work orders."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vendors.map((v) => (
            <Card key={v.id}>
              <CardBody>
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-muted">
                    <HardHat className="h-5 w-5" />
                  </div>
                  {assignedCount(v.id) > 0 && (
                    <Badge tone="brand">{assignedCount(v.id)} active</Badge>
                  )}
                </div>
                <h3 className="mt-3 font-semibold text-foreground">{v.companyName}</h3>
                {v.trade && <p className="text-sm text-muted">{v.trade}</p>}

                <div className="mt-3 space-y-1 text-xs text-muted">
                  {v.contactName && <p>{v.contactName}</p>}
                  {v.email && (
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-3 w-3" /> {v.email}
                    </p>
                  )}
                  {v.phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3 w-3" /> {v.phone}
                    </p>
                  )}
                </div>

                {v.insuranceExpiration && (
                  <div className="mt-3 border-t border-border pt-3">
                    {isExpired(v.insuranceExpiration) ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-danger">
                        <ShieldAlert className="h-3.5 w-3.5" /> Insurance expired{" "}
                        {formatDate(v.insuranceExpiration)}
                      </span>
                    ) : (
                      <span className="text-xs text-muted">
                        Insured through {formatDate(v.insuranceExpiration)}
                      </span>
                    )}
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
