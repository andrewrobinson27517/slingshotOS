/**
 * Notification orchestration.
 *
 * Central place that decides WHO gets notified, on WHICH channel, renders the
 * branded template, sends via the email provider, and records a row in
 * notification_logs. Submitter emails are gated on opt-in; admin alerts always
 * fire. SMS is fully wired through the decision + logging path but marked
 * "skipped — Twilio pending" until a Twilio provider is added.
 */

import "server-only";
import { getRepo } from "./data";
import { getEmailProvider } from "./email/provider";
import {
  adminAlertTemplate,
  adminNewTemplate,
  completedTemplate,
  publicUpdateTemplate,
  statusChangedTemplate,
  submittedTemplate,
  type WorkOrderEmailContext,
} from "./email/templates";
import { CATEGORY_LABEL, PRIORITY_LABEL, ADMIN_ALERT_PRIORITIES } from "./domain/constants";
import type { PublicStatus, WorkOrderWithRelations } from "./domain/types";
import { nowISO } from "./utils";

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
}

function adminRecipients(): string[] {
  const raw = process.env.ADMIN_ALERT_EMAILS;
  if (raw) return raw.split(",").map((s) => s.trim()).filter(Boolean);
  return ["admin@slingshot.dev"];
}

function ctxFor(wo: WorkOrderWithRelations): WorkOrderEmailContext {
  return {
    workOrderNumber: wo.workOrderNumber,
    propertyName: wo.property.name,
    unitLabel: wo.unit?.name ?? null,
    category: CATEGORY_LABEL[wo.category],
    priority: PRIORITY_LABEL[wo.priority],
    trackingUrl: `${appUrl()}/track/${wo.trackingToken}`,
  };
}

async function sendEmail(
  workOrderId: string,
  to: string,
  subject: string,
  html: string,
  notificationType: string,
) {
  const repo = getRepo();
  const result = await getEmailProvider().send({ to, subject, html });
  await repo.logNotification({
    workOrderId,
    recipient: to,
    channel: "email",
    notificationType,
    subject,
    sentAt: nowISO(),
    status: result.ok ? "sent" : "failed",
    detail: result.detail ?? null,
  });
}

/** SMS is designed but not yet delivered — record intent for the audit trail. */
async function queueSms(workOrderId: string, to: string, notificationType: string) {
  const repo = getRepo();
  await repo.logNotification({
    workOrderId,
    recipient: to,
    channel: "sms",
    notificationType,
    subject: null,
    sentAt: nowISO(),
    status: "skipped",
    detail: "SMS delivery pending Twilio integration",
  });
}

function submitterWantsEmail(wo: WorkOrderWithRelations): boolean {
  return (
    wo.notificationOptIn &&
    (wo.notificationChannel === "email" || wo.notificationChannel === "both") &&
    !!wo.submitterEmail
  );
}
function submitterWantsSms(wo: WorkOrderWithRelations): boolean {
  return (
    wo.notificationOptIn &&
    (wo.notificationChannel === "sms" || wo.notificationChannel === "both") &&
    !!wo.submitterPhone
  );
}

/** Fired on brand-new submissions: confirm to submitter + alert admins. */
export async function notifyWorkOrderSubmitted(wo: WorkOrderWithRelations) {
  const ctx = ctxFor(wo);

  if (submitterWantsEmail(wo)) {
    const t = submittedTemplate(ctx);
    await sendEmail(wo.id, wo.submitterEmail!, t.subject, t.html, "work_order_submitted");
  }
  if (submitterWantsSms(wo)) await queueSms(wo.id, wo.submitterPhone!, "work_order_submitted");

  // Admin alerts always fire.
  const adminUrl = `${appUrl()}/work-orders/${wo.id}`;
  const emergency = wo.priority === "emergency";
  const highTier = ADMIN_ALERT_PRIORITIES.includes(wo.priority);
  for (const admin of adminRecipients()) {
    if (highTier) {
      const t = adminAlertTemplate(ctx, {
        emergency,
        description: wo.description,
        adminUrl,
        submitter: wo.submitterName,
      });
      await sendEmail(
        wo.id,
        admin,
        t.subject,
        t.html,
        emergency ? "admin_emergency_alert" : "admin_high_priority_alert",
      );
    } else {
      const t = adminNewTemplate(ctx, {
        description: wo.description,
        adminUrl,
        submitter: wo.submitterName,
      });
      await sendEmail(wo.id, admin, t.subject, t.html, "admin_new_work_order");
    }
  }
}

export async function notifyStatusChanged(
  wo: WorkOrderWithRelations,
  publicStatus: PublicStatus,
) {
  const ctx = ctxFor(wo);
  const completed = publicStatus === "completed";
  if (submitterWantsEmail(wo)) {
    const t = completed ? completedTemplate(ctx) : statusChangedTemplate(ctx, publicStatus);
    await sendEmail(
      wo.id,
      wo.submitterEmail!,
      t.subject,
      t.html,
      completed ? "work_order_completed" : "status_changed",
    );
  }
  if (submitterWantsSms(wo)) {
    await queueSms(wo.id, wo.submitterPhone!, completed ? "work_order_completed" : "status_changed");
  }
}

/** Admins are always alerted when a vendor completes work or a tenant comments. */
export async function notifyAdminEvent(
  wo: WorkOrderWithRelations,
  event: { type: string; subject: string; body: string },
) {
  const adminUrl = `${appUrl()}/work-orders/${wo.id}`;
  const provider = getEmailProvider();
  const repo = getRepo();
  const html = `<div style="font-family:sans-serif"><h2>${event.subject}</h2><p>${event.body}</p><p><a href="${adminUrl}">Open ${wo.workOrderNumber} in the dashboard</a></p></div>`;
  for (const admin of adminRecipients()) {
    const result = await provider.send({ to: admin, subject: event.subject, html });
    await repo.logNotification({
      workOrderId: wo.id,
      recipient: admin,
      channel: "email",
      notificationType: event.type,
      subject: event.subject,
      sentAt: nowISO(),
      status: result.ok ? "sent" : "failed",
      detail: result.detail ?? null,
    });
  }
}

export async function notifyPublicUpdate(wo: WorkOrderWithRelations, message: string) {
  const ctx = ctxFor(wo);
  if (submitterWantsEmail(wo)) {
    const t = publicUpdateTemplate(ctx, message);
    await sendEmail(wo.id, wo.submitterEmail!, t.subject, t.html, "public_update_added");
  }
  if (submitterWantsSms(wo)) await queueSms(wo.id, wo.submitterPhone!, "public_update_added");
}
