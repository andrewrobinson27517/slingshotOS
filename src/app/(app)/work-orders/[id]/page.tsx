import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Globe,
  HardHat,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import {
  CATEGORY_LABEL,
  CONTACT_METHOD_LABEL,
  LABOR_TIME_LABEL,
  PERMISSION_LABEL,
  INTERNAL_STATUS_LABEL,
} from "@/lib/domain/constants";
import type { CommentVisibility } from "@/lib/domain/types";
import { PriorityBadge, PublicStatusBadge, StatusBadge } from "@/components/ui/status-badges";
import { Card, CardBody, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DetailRow } from "@/components/ui/misc";
import { formatCurrency, formatDateTime, relativeTime } from "@/lib/utils";
import {
  CommentComposer,
  CostFields,
  StatusChanger,
  VendorAssigner,
} from "./action-panels";

export const metadata: Metadata = { title: "Work Order" };

const VIS_META: Record<CommentVisibility, { label: string; icon: typeof Lock; tone: "muted" | "brand" | "warning" }> = {
  internal: { label: "Internal", icon: Lock, tone: "muted" },
  vendor: { label: "Vendor", icon: HardHat, tone: "warning" },
  public: { label: "Public", icon: Globe, tone: "brand" },
};

export default async function WorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser(["admin", "manager"]);
  const { id } = await params;
  const repo = getRepo();
  const wo = await repo.getWorkOrder(id);
  if (!wo || wo.organizationId !== user.organizationId) notFound();

  const [vendors, notifications] = await Promise.all([
    repo.listVendors(user.organizationId),
    repo.listNotifications(id),
  ]);

  // Surface vendors whose trade matches this work order's category first, so
  // the picker defaults to the most relevant crew (spec: "sorts matching trade first").
  const categoryLabel = CATEGORY_LABEL[wo.category].toLowerCase();
  const tradeMatches = (trade?: string | null) => {
    if (!trade) return false;
    const t = trade.toLowerCase();
    return categoryLabel.split(/[\s/]+/).some((word) => word.length > 2 && t.includes(word)) ||
      t.split(/[\s/]+/).some((word) => word.length > 2 && categoryLabel.includes(word));
  };
  const sortedVendors = [...vendors].sort((a, b) => {
    const am = tradeMatches(a.trade) ? 0 : 1;
    const bm = tradeMatches(b.trade) ? 0 : 1;
    return am - bm || a.companyName.localeCompare(b.companyName);
  });

  const notifChannelLabel =
    wo.notificationChannel === "none"
      ? "Not subscribed"
      : wo.notificationChannel === "both"
        ? "Email + Text"
        : wo.notificationChannel === "sms"
          ? "Text"
          : "Email";

  return (
    <div>
      <Link
        href="/work-orders"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All work orders
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl font-semibold text-foreground">
              {wo.workOrderNumber}
            </h1>
            <PriorityBadge priority={wo.priority} />
            <StatusBadge status={wo.internalStatus} />
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="h-4 w-4" />
            {wo.property.name}
            {wo.unit ? ` · ${wo.unit.name}` : ""} · {CATEGORY_LABEL[wo.category]}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs text-muted">
          Tenant sees: <PublicStatusBadge status={wo.publicStatus} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Issue description</CardTitle>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {wo.description}
              </p>
              {wo.attachments.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
                    Attachments ({wo.attachments.length})
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {wo.attachments.map((a) =>
                      a.fileUrl && a.fileType.startsWith("image/") ? (
                        <a
                          key={a.id}
                          href={a.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-surface-2"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={a.fileUrl}
                            alt={a.fileName}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                          {a.visibility === "completion" && (
                            <span className="absolute bottom-1 left-1 rounded bg-success px-1.5 py-0.5 text-[9px] font-medium text-white">
                              After
                            </span>
                          )}
                        </a>
                      ) : (
                        <div
                          key={a.id}
                          className="flex aspect-square items-center justify-center rounded-lg border border-border bg-surface-2 text-[10px] text-muted"
                        >
                          {a.fileName}
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Submitter & access */}
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Submitter & access</CardTitle>
              <dl className="divide-y divide-border">
                <DetailRow label="Submitted by">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-muted" /> {wo.submitterName}
                  </span>
                </DetailRow>
                {wo.submitterEmail && (
                  <DetailRow label="Email">
                    <a href={`mailto:${wo.submitterEmail}`} className="inline-flex items-center gap-1.5 text-brand hover:underline">
                      <Mail className="h-3.5 w-3.5" /> {wo.submitterEmail}
                    </a>
                  </DetailRow>
                )}
                {wo.submitterPhone && (
                  <DetailRow label="Phone">
                    <a href={`tel:${wo.submitterPhone}`} className="inline-flex items-center gap-1.5 text-brand hover:underline">
                      <Phone className="h-3.5 w-3.5" /> {wo.submitterPhone}
                    </a>
                  </DetailRow>
                )}
                <DetailRow label="Preferred contact">
                  {CONTACT_METHOD_LABEL[wo.preferredContactMethod]}
                </DetailRow>
                <DetailRow label="Notifications">
                  <span className="inline-flex items-center gap-1.5">
                    <Bell className="h-3.5 w-3.5 text-muted" /> {notifChannelLabel}
                  </span>
                </DetailRow>
                <DetailRow label="Permission to enter">
                  {PERMISSION_LABEL[wo.permissionToEnter]}
                </DetailRow>
                {wo.unit?.accessInstructions && (
                  <DetailRow label="Access instructions">{wo.unit.accessInstructions}</DetailRow>
                )}
              </dl>
            </CardBody>
          </Card>

          {/* Vendor close-out */}
          {(wo.laborTimeBucket || wo.materialsCost != null || wo.completionNote) && (
            <Card>
              <CardBody>
                <CardTitle className="mb-3">Vendor close-out</CardTitle>
                <dl className="divide-y divide-border">
                  {wo.laborTimeBucket && (
                    <DetailRow label="Time on job">
                      {LABOR_TIME_LABEL[wo.laborTimeBucket]}
                    </DetailRow>
                  )}
                  {wo.materialsCost != null && (
                    <DetailRow label="Materials cost">
                      {formatCurrency(wo.materialsCost)}
                    </DetailRow>
                  )}
                  {wo.completionNote && (
                    <DetailRow label="Note to office">{wo.completionNote}</DetailRow>
                  )}
                </dl>
              </CardBody>
            </Card>
          )}

          {/* Activity: comments */}
          <Card>
            <CardBody>
              <CardTitle className="mb-4">Updates & notes</CardTitle>
              {wo.comments.length === 0 ? (
                <p className="text-sm text-muted">No notes yet.</p>
              ) : (
                <ul className="space-y-4">
                  {[...wo.comments].reverse().map((c) => {
                    const vm = VIS_META[c.visibility];
                    return (
                      <li key={c.id} className="flex gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted">
                          <vm.icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {c.authorName}
                            </span>
                            <Badge tone={vm.tone}>{vm.label}</Badge>
                            <span className="text-xs text-muted">{relativeTime(c.createdAt)}</span>
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                            {c.comment}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardBody>
          </Card>

          {/* Status history */}
          <Card>
            <CardBody>
              <CardTitle className="mb-4">Status history</CardTitle>
              <ol className="space-y-3">
                {[...wo.statusHistory].reverse().map((h) => (
                  <li key={h.id} className="flex items-start gap-3 text-sm">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                    <div>
                      <p className="text-foreground">
                        {h.oldStatus ? (
                          <>
                            <span className="text-muted">{INTERNAL_STATUS_LABEL[h.oldStatus]}</span>
                            {" → "}
                          </>
                        ) : (
                          "Created as "
                        )}
                        <span className="font-medium">{INTERNAL_STATUS_LABEL[h.newStatus]}</span>
                      </p>
                      <p className="text-xs text-muted">
                        {h.changedBy} · {formatDateTime(h.createdAt)}
                        {h.note ? ` · ${h.note}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>

          {/* Notification log */}
          {notifications.length > 0 && (
            <Card>
              <CardBody>
                <CardTitle className="mb-4">Notification log</CardTitle>
                <ul className="space-y-2 text-sm">
                  {notifications.map((n) => (
                    <li key={n.id} className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-foreground">{n.subject ?? n.notificationType}</p>
                        <p className="text-xs text-muted">
                          {n.channel.toUpperCase()} → {n.recipient} · {relativeTime(n.sentAt)}
                        </p>
                      </div>
                      <Badge
                        tone={
                          n.status === "sent"
                            ? "success"
                            : n.status === "failed"
                              ? "danger"
                              : "muted"
                        }
                      >
                        {n.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Action sidebar */}
        <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Manage status</CardTitle>
              <StatusChanger workOrderId={wo.id} current={wo.internalStatus} />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Vendor</CardTitle>
              <VendorAssigner
                workOrderId={wo.id}
                vendors={sortedVendors.map((v) => ({ id: v.id, name: v.companyName, trade: v.trade }))}
                current={wo.assignedVendorId}
              />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Add an update</CardTitle>
              <CommentComposer workOrderId={wo.id} />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <CardTitle className="mb-3">Details & cost</CardTitle>
              <CostFields
                workOrderId={wo.id}
                estimate={wo.costEstimate}
                actual={wo.actualCost}
                priority={wo.priority}
              />
              <div className="mt-3 flex justify-between border-t border-border pt-3 text-xs text-muted">
                <span>Estimate {formatCurrency(wo.costEstimate)}</span>
                <span>Actual {formatCurrency(wo.actualCost)}</span>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
