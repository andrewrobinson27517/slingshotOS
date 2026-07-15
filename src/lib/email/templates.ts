/**
 * Branded Slingshot OS email templates. Plain, table-based HTML for broad
 * client support; inline styles only. Every template returns { subject, html }.
 */

import { PUBLIC_STATUS_LABEL } from "../domain/constants";
import type { PublicStatus } from "../domain/types";

const BRAND = "#ea4e18";
const INK = "#0f172a";
const MUTED = "#5a6474";

function shell(bodyHtml: string, preheader = ""): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#f2f4f7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f4f7;padding:24px 0;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e6ec;">
<tr><td style="padding:22px 28px;border-bottom:1px solid #eef1f5;">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td style="vertical-align:middle;"><div style="width:30px;height:30px;border-radius:8px;background:${BRAND};color:#fff;text-align:center;line-height:30px;font-weight:700;">S</div></td>
    <td style="padding-left:10px;vertical-align:middle;font-weight:700;color:${INK};font-size:16px;">Slingshot OS</td>
  </tr></table>
</td></tr>
<tr><td style="padding:28px;">${bodyHtml}</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid #eef1f5;color:${MUTED};font-size:12px;">
  Slingshot OS · Maintenance, Simplified.<br>You are receiving this because you opted in to updates for this request.
</td></tr>
</table>
</td></tr></table></body></html>`;
}

function button(href: string, label: string): string {
  return `<a href="${href}" style="display:inline-block;background:${BRAND};color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 20px;border-radius:10px;">${label}</a>`;
}

function h1(text: string): string {
  return `<h1 style="margin:0 0 8px;font-size:20px;color:${INK};">${text}</h1>`;
}
function p(text: string): string {
  return `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:${MUTED};">${text}</p>`;
}
function meta(label: string, value: string): string {
  return `<tr><td style="padding:4px 0;color:${MUTED};font-size:13px;width:130px;">${label}</td><td style="padding:4px 0;color:${INK};font-size:13px;font-weight:600;">${value}</td></tr>`;
}

export interface WorkOrderEmailContext {
  workOrderNumber: string;
  propertyName: string;
  unitLabel?: string | null;
  category: string;
  priority: string;
  trackingUrl: string;
}

export function submittedTemplate(ctx: WorkOrderEmailContext) {
  return {
    subject: `We received your request — ${ctx.workOrderNumber}`,
    html: shell(
      h1("Your request has been received") +
        p("Thanks — your maintenance request is in the queue. You can follow its progress anytime using the link below.") +
        `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">${meta("Work order", ctx.workOrderNumber)}${meta("Property", ctx.propertyName)}${ctx.unitLabel ? meta("Unit", ctx.unitLabel) : ""}${meta("Category", ctx.category)}${meta("Priority", ctx.priority)}</table>` +
        button(ctx.trackingUrl, "Track your request"),
      "Your maintenance request has been received.",
    ),
  };
}

export function statusChangedTemplate(
  ctx: WorkOrderEmailContext,
  publicStatus: PublicStatus,
) {
  const label = PUBLIC_STATUS_LABEL[publicStatus];
  return {
    subject: `Update: ${label} — ${ctx.workOrderNumber}`,
    html: shell(
      h1(`Status update: ${label}`) +
        p(`Your request ${ctx.workOrderNumber} at ${ctx.propertyName}${ctx.unitLabel ? ` · ${ctx.unitLabel}` : ""} is now marked <strong style="color:${INK}">${label}</strong>.`) +
        button(ctx.trackingUrl, "View live status"),
      `Your request is now ${label}.`,
    ),
  };
}

export function publicUpdateTemplate(ctx: WorkOrderEmailContext, message: string) {
  return {
    subject: `New update — ${ctx.workOrderNumber}`,
    html: shell(
      h1("There's a new update on your request") +
        `<div style="background:#f7f8fa;border:1px solid #e2e6ec;border-radius:10px;padding:14px 16px;margin:0 0 18px;font-size:14px;line-height:1.6;color:${INK};">${message}</div>` +
        button(ctx.trackingUrl, "View request"),
      message.slice(0, 90),
    ),
  };
}

export function completedTemplate(ctx: WorkOrderEmailContext) {
  return {
    subject: `Your request is complete — ${ctx.workOrderNumber}`,
    html: shell(
      h1("Your request is complete ✅") +
        p(`We've marked ${ctx.workOrderNumber} at ${ctx.propertyName}${ctx.unitLabel ? ` · ${ctx.unitLabel}` : ""} as completed. Thank you for letting us know about the issue.`) +
        button(ctx.trackingUrl, "View summary"),
      "Your maintenance request is complete.",
    ),
  };
}

export function adminAlertTemplate(
  ctx: WorkOrderEmailContext,
  opts: { emergency: boolean; description: string; adminUrl: string; submitter: string },
) {
  const flag = opts.emergency ? "🚨 Emergency" : "⚠️ High-priority";
  return {
    subject: `${flag} work order — ${ctx.workOrderNumber}`,
    html: shell(
      h1(`${flag} request submitted`) +
        p(`A new ${opts.emergency ? "emergency" : "high-priority"} work order needs attention.`) +
        `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px;">${meta("Work order", ctx.workOrderNumber)}${meta("Property", ctx.propertyName)}${ctx.unitLabel ? meta("Unit", ctx.unitLabel) : ""}${meta("Category", ctx.category)}${meta("Submitted by", opts.submitter)}</table>` +
        `<div style="background:#fdecec;border:1px solid #f6cfcf;border-radius:10px;padding:14px 16px;margin:0 0 18px;font-size:14px;line-height:1.6;color:${INK};">${opts.description}</div>` +
        button(opts.adminUrl, "Open in dashboard"),
      `${flag}: ${ctx.workOrderNumber}`,
    ),
  };
}

export function adminNewTemplate(
  ctx: WorkOrderEmailContext,
  opts: { description: string; adminUrl: string; submitter: string },
) {
  return {
    subject: `New work order — ${ctx.workOrderNumber}`,
    html: shell(
      h1("New work order submitted") +
        `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px;">${meta("Work order", ctx.workOrderNumber)}${meta("Property", ctx.propertyName)}${ctx.unitLabel ? meta("Unit", ctx.unitLabel) : ""}${meta("Category", ctx.category)}${meta("Priority", ctx.priority)}${meta("Submitted by", opts.submitter)}</table>` +
        `<div style="background:#f7f8fa;border:1px solid #e2e6ec;border-radius:10px;padding:14px 16px;margin:0 0 18px;font-size:14px;line-height:1.6;color:${INK};">${opts.description}</div>` +
        button(opts.adminUrl, "Open in dashboard"),
      `New work order ${ctx.workOrderNumber}`,
    ),
  };
}
