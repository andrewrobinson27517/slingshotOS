import type { Metadata } from "next";
import { DoorClosed, Mail, Phone } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/misc";
import { NewUnitButton } from "./new-unit";

export const metadata: Metadata = { title: "Units" };

export default async function UnitsPage() {
  const user = await requireUser(["admin", "manager"]);
  const repo = getRepo();
  const [properties, units] = await Promise.all([
    repo.listProperties(user.organizationId),
    repo.listUnits(user.organizationId),
  ]);
  const propName = (pid: string) => properties.find((p) => p.id === pid)?.name ?? "—";

  const grouped = properties
    .map((p) => ({ property: p, units: units.filter((u) => u.propertyId === p.id) }))
    .filter((g) => g.units.length > 0);

  return (
    <div>
      <PageHeader
        title="Units & suites"
        description={`${units.length} units across ${properties.length} properties.`}
        action={
          <NewUnitButton properties={properties.map((p) => ({ id: p.id, name: p.name }))} />
        }
      />

      {units.length === 0 ? (
        <EmptyState
          icon={<DoorClosed className="h-6 w-6" />}
          title="No units yet"
          description="Add units to attach occupants, access notes, and QR codes."
        />
      ) : (
        <div className="space-y-8">
          {grouped.map(({ property, units: us }) => (
            <div key={property.id}>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
                {propName(property.id)}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {us.map((u) => (
                  <Card key={u.id}>
                    <CardBody className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-foreground">{u.name}</p>
                          <p className="text-xs text-muted">
                            {u.floor ? `Floor ${u.floor}` : "—"}
                            {u.unitNumber ? ` · #${u.unitNumber}` : ""}
                          </p>
                        </div>
                        {!u.active && <Badge tone="muted">Inactive</Badge>}
                      </div>
                      <div className="mt-3 border-t border-border pt-3">
                        <p className="text-sm font-medium text-foreground">
                          {u.occupantName ?? "Vacant"}
                        </p>
                        <div className="mt-1 space-y-0.5 text-xs text-muted">
                          {u.occupantEmail && (
                            <p className="flex items-center gap-1.5">
                              <Mail className="h-3 w-3" /> {u.occupantEmail}
                            </p>
                          )}
                          {u.occupantPhone && (
                            <p className="flex items-center gap-1.5">
                              <Phone className="h-3 w-3" /> {u.occupantPhone}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
