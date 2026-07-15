import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, KeyRound, MapPin, MessageSquare } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { CATEGORY_LABEL, PERMISSION_LABEL } from "@/lib/domain/constants";
import { Card, CardBody, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PriorityBadge, StatusBadge } from "@/components/ui/status-badges";
import { DetailRow } from "@/components/ui/misc";
import { relativeTime } from "@/lib/utils";
import {
  VendorCloseOut,
  VendorNote,
  VendorPhotoUploader,
  VendorStatusButtons,
} from "./vendor-panels";

export const metadata: Metadata = { title: "Job details" };

export default async function VendorWorkOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser(["vendor"]);
  const { id } = await params;
  const repo = getRepo();
  const wo = await repo.getWorkOrder(id);

  // Vendors may only view their own assigned work orders.
  if (!wo || !user.vendorId || wo.assignedVendorId !== user.vendorId) notFound();

  const fullAddress = `${wo.property.address}, ${wo.property.city}, ${wo.property.state} ${wo.property.zip}`;
  // Vendors never see internal-only notes.
  const visibleComments = wo.comments.filter((c) => c.visibility !== "internal");

  return (
    <div>
      <Link
        href="/vendor/dashboard"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-mono text-2xl font-semibold text-foreground">
            {wo.workOrderNumber}
          </h1>
          <PriorityBadge priority={wo.priority} />
          <StatusBadge status={wo.internalStatus} />
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-4 w-4" /> {CATEGORY_LABEL[wo.category]}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardBody>
              <CardTitle className="mb-3">The job</CardTitle>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {wo.description}
              </p>
              {wo.attachments.length > 0 && (
                <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {wo.attachments
                    .filter((a) => a.fileUrl && a.fileType.startsWith("image/"))
                    .map((a) => (
                      <a
                        key={a.id}
                        href={a.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="relative aspect-square overflow-hidden rounded-lg border border-border"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={a.fileUrl} alt={a.fileName} className="h-full w-full object-cover" />
                        {a.visibility === "completion" && (
                          <span className="absolute bottom-1 left-1 rounded bg-success px-1.5 py-0.5 text-[9px] font-medium text-white">
                            After
                          </span>
                        )}
                      </a>
                    ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <CardTitle className="mb-3">Location & access</CardTitle>
              <dl className="divide-y divide-border">
                <DetailRow label="Property">{wo.property.name}</DetailRow>
                <DetailRow label="Address">
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand hover:underline"
                  >
                    {fullAddress}
                  </a>
                </DetailRow>
                {wo.unit && <DetailRow label="Unit / area">{wo.unit.name}</DetailRow>}
                <DetailRow label="Permission">{PERMISSION_LABEL[wo.permissionToEnter]}</DetailRow>
                {wo.unit?.accessInstructions && (
                  <DetailRow label="Access notes">
                    <span className="inline-flex items-start gap-1.5">
                      <KeyRound className="mt-0.5 h-3.5 w-3.5 text-muted" />
                      {wo.unit.accessInstructions}
                    </span>
                  </DetailRow>
                )}
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <CardTitle className="mb-4 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-muted" /> Notes & updates
              </CardTitle>
              {visibleComments.length === 0 ? (
                <p className="text-sm text-muted">No notes yet.</p>
              ) : (
                <ul className="space-y-4">
                  {[...visibleComments].reverse().map((c) => (
                    <li key={c.id}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-foreground">{c.authorName}</span>
                        <Badge tone={c.visibility === "public" ? "brand" : "muted"}>
                          {c.visibility === "public" ? "Public" : "Team"}
                        </Badge>
                        <span className="text-xs text-muted">{relativeTime(c.createdAt)}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{c.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Update status</CardTitle>
              <VendorStatusButtons workOrderId={wo.id} current={wo.internalStatus} />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <CardTitle className="mb-1">Finish up</CardTitle>
              <p className="mb-3 text-xs text-muted">
                A few quick questions when the work is done.
              </p>
              <VendorCloseOut
                workOrderId={wo.id}
                alreadyCompleted={wo.internalStatus === "completed" || wo.internalStatus === "closed"}
              />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Photos</CardTitle>
              <VendorPhotoUploader workOrderId={wo.id} />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Add a note</CardTitle>
              <VendorNote workOrderId={wo.id} />
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
