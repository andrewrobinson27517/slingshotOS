"use server";

import { redirect } from "next/navigation";
import { getRepo } from "@/lib/data";
import { notifyWorkOrderSubmitted } from "@/lib/notifications";
import { workOrderSubmissionSchema } from "@/lib/validation";

export interface SubmitState {
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function submitWorkOrderAction(
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  const rawAttachments = formData.get("attachments");
  let attachments: { fileName: string; fileUrl: string; fileType: string }[] = [];
  if (typeof rawAttachments === "string" && rawAttachments.trim()) {
    try {
      attachments = JSON.parse(rawAttachments);
    } catch {
      attachments = [];
    }
  }

  const parsed = workOrderSubmissionSchema.safeParse({
    qrToken: formData.get("qrToken"),
    propertyId: formData.get("propertyId") ?? "",
    unitId: formData.get("unitId") ?? "",
    submitterName: formData.get("submitterName"),
    submitterEmail: formData.get("submitterEmail") ?? "",
    submitterPhone: formData.get("submitterPhone") ?? "",
    preferredContactMethod: formData.get("preferredContactMethod"),
    category: formData.get("category"),
    priority: formData.get("priority"),
    description: formData.get("description"),
    permissionToEnter: formData.get("permissionToEnter"),
    notificationChannel: formData.get("notificationChannel"),
    attachments,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const repo = getRepo();
  let trackingToken: string;
  try {
    const wo = await repo.createWorkOrder(parsed.data);
    trackingToken = wo.trackingToken;
    // Notifications should never block a successful submission.
    try {
      await notifyWorkOrderSubmitted(wo);
    } catch (err) {
      console.error("[notify] submission notification failed", err);
    }
  } catch (err) {
    console.error("[submit] failed", err);
    return { error: "We couldn't submit your request. Please try again." };
  }

  redirect(`/work-order-confirmation?t=${trackingToken}`);
}
