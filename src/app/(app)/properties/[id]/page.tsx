import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, DoorClosed, MapPin } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { PROPERTY_TYPE_LABEL } from "@/lib/domain/constants";
import { Card, CardBody, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WorkOrderTable } from "@/components/app/work-order-table";
import { DetailRow, EmptyState } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Property" };

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser(["admin", "manager"]);
  const { id } = await params;
  const repo = getRepo();
  const property = await repo.getProperty(id);
  if (!property || property.organizationId !== user.organizationId) notFound();

  const [units, orders] = await Promise.all([
    repo.listUnits(user.organizationId, id),
    repo.listWorkOrders({ organizationId: user.organizationId, propertyId: id }),
  ]);

  return (
    <div>
      <Link
        href="/properties"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All properties
      </Link>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{property.name}</h1>
        <Badge tone="neutral">{PROPERTY_TYPE_LABEL[property.type]}</Badge>
        {!property.active && <Badge tone="muted">Inactive</Badge>}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {property.emergencyNotes && (
            <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-bg px-5 py-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              <div>
                <p className="text-sm font-semibold text-foreground">Emergency notes</p>
                <p className="mt-0.5 text-sm text-muted">{property.emergencyNotes}</p>
              </div>
            </div>
          )}

          <Card>
            <CardBody>
              <div className="mb-3 flex items-center justify-between">
                <CardTitle>Units ({units.length})</CardTitle>
                <Link href="/units" className="text-sm font-medium text-brand hover:text-brand-600">
                  Manage units
                </Link>
              </div>
              {units.length === 0 ? (
                <EmptyState
                  icon={<DoorClosed className="h-5 w-5" />}
                  title="No units yet"
                  description="Add units on the Units page."
                />
              ) : (
                <ul className="divide-y divide-border">
                  {units.map((u) => (
                    <li key={u.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">{u.name}</p>
                        <p className="text-xs text-muted">
                          {u.occupantName ?? "Vacant"}
                          {u.floor ? ` · Floor ${u.floor}` : ""}
                        </p>
                      </div>
                      {u.occupantEmail && (
                        <span className="text-xs text-muted">{u.occupantEmail}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <div>
            <h2 className="mb-3 text-lg font-semibold text-foreground">Work orders</h2>
            <WorkOrderTable
              orders={orders}
              emptyTitle="No work orders"
              emptyDescription="No requests have been submitted for this property yet."
            />
          </div>
        </div>

        <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Details</CardTitle>
              <dl className="divide-y divide-border">
                <DetailRow label="Address">
                  <span className="inline-flex items-start gap-1.5">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 text-muted" />
                    <span>
                      {property.address}
                      <br />
                      {property.city}, {property.state} {property.zip}
                    </span>
                  </span>
                </DetailRow>
                <DetailRow label="Type">{PROPERTY_TYPE_LABEL[property.type]}</DetailRow>
                <DetailRow label="Units">{units.length}</DetailRow>
                <DetailRow label="Total orders">{orders.length}</DetailRow>
              </dl>
              {property.internalNotes && (
                <div className="mt-4 rounded-lg bg-surface-2 p-3 text-sm text-muted">
                  {property.internalNotes}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
