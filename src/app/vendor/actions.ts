"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { notifyAdminEvent, notifyPublicUpdate, notifyStatusChanged } from "@/lib/notifications";
import { CATEGORY_LABEL } from "@/lib/domain/constants";
import type { InternalStatus, LaborTimeBucket } from "@/lib/domain/types";

const LABOR_BUCKETS: LaborTimeBucket[] = ["under_1h", "1_2h", "2_4h", "over_4h"];

async function assertAssigned(workOrderId: string) {
  const user = await requireUser(["vendor"]);
  const repo = getRepo();
  const wo = await repo.getWorkOrder(workOrderId);
  if (!wo || !user.vendorId || wo.assignedVendorId !== user.vendorId) {
    throw new Error("Not authorized for this work order.");
  }
  return { user, wo, repo };
}

export async function vendorUpdateStatusAction(formData: FormData) {
  const id = String(formData.get("workOrderId"));
  const status = String(formData.get("status")) as InternalStatus;
  const { user, repo } = await assertAssigned(id);

  const updated = await repo.updateWorkOrderStatus(id, status, user.fullName, {
    note: "Updated by vendor",
  });

  try {
    await notifyStatusChanged(updated, updated.publicStatus);
    if (status === "completed") {
      await notifyAdminEvent(updated, {
        type: "vendor_completed",
        subject: `✅ Vendor completed ${updated.workOrderNumber}`,
        body: `${user.fullName} marked ${CATEGORY_LABEL[updated.category]} work at ${updated.property.name} as completed.`,
      });
    }
  } catch (err) {
    console.error("[notify] vendor status failed", err);
  }
  revalidatePath(`/vendor/work-orders/${id}`);
  revalidatePath("/vendor/dashboard");
}

/**
 * Vendor close-out questionnaire: records labor time, materials cost, an
 * optional after photo and note, then marks the job Completed and alerts the
 * admin. Marking complete does NOT close the order — the admin reviews and closes.
 */
export async function vendorCompleteAction(formData: FormData) {
  const id = String(formData.get("workOrderId"));
  const { user, repo } = await assertAssigned(id);

  const rawBucket = String(formData.get("laborTimeBucket") ?? "");
  const laborTimeBucket = LABOR_BUCKETS.includes(rawBucket as LaborTimeBucket)
    ? (rawBucket as LaborTimeBucket)
    : null;

  const rawMaterials = String(formData.get("materialsCost") ?? "").trim();
  const parsedMaterials = rawMaterials === "" ? 0 : Number(rawMaterials);
  const materialsCost = Number.isFinite(parsedMaterials) && parsedMaterials >= 0 ? parsedMaterials : 0;

  const completionNote = String(formData.get("completionNote") ?? "").trim() || null;

  // Optional after photo(s), same JSON payload shape as the photo uploader.
  let files: { fileName: string; fileUrl: string; fileType: string }[] = [];
  try {
    files = JSON.parse(String(formData.get("attachments") ?? "[]"));
  } catch {
    files = [];
  }
  for (const f of files) {
    if (!f.fileUrl) continue;
    await repo.addAttachment({
      workOrderId: id,
      uploadedBy: user.fullName,
      fileUrl: f.fileUrl,
      fileName: f.fileName,
      fileType: f.fileType,
      visibility: "completion",
    });
  }

  await repo.updateWorkOrderFields(id, { laborTimeBucket, materialsCost, completionNote });
  const updated = await repo.updateWorkOrderStatus(id, "completed", user.fullName, {
    note: completionNote ? `Completed — ${completionNote}` : "Marked complete by vendor",
  });

  try {
    await notifyStatusChanged(updated, updated.publicStatus);
    await notifyAdminEvent(updated, {
      type: "vendor_completed",
      subject: `✅ Vendor completed ${updated.workOrderNumber}`,
      body: `${user.fullName} completed ${CATEGORY_LABEL[updated.category]} work at ${updated.property.name}. Ready for review & close-out.`,
    });
  } catch (err) {
    console.error("[notify] vendor completion failed", err);
  }
  revalidatePath(`/vendor/work-orders/${id}`);
  revalidatePath("/vendor/dashboard");
}

export async function vendorAddNoteAction(formData: FormData) {
  const id = String(formData.get("workOrderId"));
  const comment = String(formData.get("comment") ?? "").trim();
  const makePublic = formData.get("public") === "true";
  if (!comment) return;
  const { user, repo } = await assertAssigned(id);

  await repo.addComment({
    workOrderId: id,
    authorType: "vendor",
    authorName: user.fullName,
    authorUserId: user.id,
    comment,
    visibility: makePublic ? "public" : "vendor",
  });

  const wo = await repo.getWorkOrder(id);
  if (wo) {
    try {
      if (makePublic) await notifyPublicUpdate(wo, comment);
      await notifyAdminEvent(wo, {
        type: "vendor_comment",
        subject: `💬 Vendor note on ${wo.workOrderNumber}`,
        body: `${user.fullName}: ${comment}`,
      });
    } catch (err) {
      console.error("[notify] vendor note failed", err);
    }
  }
  revalidatePath(`/vendor/work-orders/${id}`);
}

export async function vendorUploadPhotosAction(formData: FormData) {
  const id = String(formData.get("workOrderId"));
  const stage = String(formData.get("stage") ?? "completion");
  const raw = String(formData.get("attachments") ?? "");
  const { user, repo } = await assertAssigned(id);

  let files: { fileName: string; fileUrl: string; fileType: string }[] = [];
  try {
    files = JSON.parse(raw);
  } catch {
    files = [];
  }
  for (const f of files) {
    if (!f.fileUrl) continue;
    await repo.addAttachment({
      workOrderId: id,
      uploadedBy: user.fullName,
      fileUrl: f.fileUrl,
      fileName: f.fileName,
      fileType: f.fileType,
      visibility: stage === "before" ? "vendor" : "completion",
    });
  }
  revalidatePath(`/vendor/work-orders/${id}`);
}
