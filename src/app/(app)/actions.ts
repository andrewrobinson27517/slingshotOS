"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { notifyPublicUpdate, notifyStatusChanged } from "@/lib/notifications";
import type {
  CommentVisibility,
  InternalStatus,
  Priority,
  PublicStatus,
  WorkOrderCategory,
} from "@/lib/domain/types";
import { propertySchema, vendorSchema } from "@/lib/validation";

async function admin() {
  return requireUser(["admin", "manager"]);
}

// ---- Work order interactions ----------------------------------------------

export async function updateStatusAction(formData: FormData) {
  const user = await admin();
  const id = String(formData.get("workOrderId"));
  const status = String(formData.get("status")) as InternalStatus;
  const note = String(formData.get("note") ?? "").trim();
  const cancelledAsPublic = formData.get("cancelledPublicStatus");

  const publicStatusOverride =
    status === "cancelled" && cancelledAsPublic === "completed"
      ? ("completed" as PublicStatus)
      : undefined;

  const repo = getRepo();
  const wo = await repo.updateWorkOrderStatus(id, status, user.fullName, {
    note: note || undefined,
    publicStatusOverride,
  });
  try {
    await notifyStatusChanged(wo, wo.publicStatus);
  } catch (err) {
    console.error("[notify] status change failed", err);
  }
  revalidatePath(`/work-orders/${id}`);
  revalidatePath("/work-orders");
  revalidatePath("/dashboard");
}

export async function assignVendorAction(formData: FormData) {
  const user = await admin();
  const id = String(formData.get("workOrderId"));
  const vendorId = String(formData.get("vendorId") ?? "");
  const repo = getRepo();
  await repo.assignVendor(id, vendorId || null, user.fullName);
  revalidatePath(`/work-orders/${id}`);
  revalidatePath("/work-orders");
}

export async function addCommentAction(formData: FormData) {
  const user = await admin();
  const id = String(formData.get("workOrderId"));
  const comment = String(formData.get("comment") ?? "").trim();
  const visibility = String(formData.get("visibility") ?? "internal") as CommentVisibility;
  if (!comment) return;

  const repo = getRepo();
  await repo.addComment({
    workOrderId: id,
    authorType: "admin",
    authorName: user.fullName,
    authorUserId: user.id,
    comment,
    visibility,
  });

  if (visibility === "public") {
    const wo = await repo.getWorkOrder(id);
    if (wo) {
      try {
        await notifyPublicUpdate(wo, comment);
      } catch (err) {
        console.error("[notify] public update failed", err);
      }
    }
  }
  revalidatePath(`/work-orders/${id}`);
}

export async function updateWorkOrderFieldsAction(formData: FormData) {
  await admin();
  const id = String(formData.get("workOrderId"));
  const estimate = formData.get("costEstimate");
  const actual = formData.get("actualCost");
  const priority = formData.get("priority");
  const category = formData.get("category");

  await getRepo().updateWorkOrderFields(id, {
    costEstimate: estimate === null || estimate === "" ? null : Number(estimate),
    actualCost: actual === null || actual === "" ? null : Number(actual),
    ...(priority ? { priority: String(priority) as Priority } : {}),
    ...(category ? { category: String(category) as WorkOrderCategory } : {}),
  });
  revalidatePath(`/work-orders/${id}`);
}

// ---- Properties -----------------------------------------------------------

export interface FormState {
  error?: string;
}

export async function createPropertyAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await admin();
  const parsed = propertySchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    address: formData.get("address"),
    city: formData.get("city"),
    state: formData.get("state"),
    zip: formData.get("zip"),
    internalNotes: formData.get("internalNotes") ?? "",
    emergencyNotes: formData.get("emergencyNotes") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  const p = await getRepo().createProperty(user.organizationId, {
    ...parsed.data,
    internalNotes: parsed.data.internalNotes || null,
    emergencyNotes: parsed.data.emergencyNotes || null,
  });
  revalidatePath("/properties");
  redirect(`/properties/${p.id}`);
}

// ---- Units ----------------------------------------------------------------

export async function createUnitAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await admin();
  const propertyId = String(formData.get("propertyId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!propertyId) return { error: "Choose a property." };
  if (name.length < 1) return { error: "Enter a unit name." };

  await getRepo().createUnit(user.organizationId, {
    propertyId,
    name,
    unitNumber: String(formData.get("unitNumber") ?? "") || null,
    floor: String(formData.get("floor") ?? "") || null,
    occupantName: String(formData.get("occupantName") ?? "") || null,
    occupantEmail: String(formData.get("occupantEmail") ?? "") || null,
    occupantPhone: String(formData.get("occupantPhone") ?? "") || null,
    accessInstructions: String(formData.get("accessInstructions") ?? "") || null,
  });
  revalidatePath("/units");
  return {};
}

// ---- Vendors --------------------------------------------------------------

export async function createVendorAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await admin();
  const parsed = vendorSchema.safeParse({
    companyName: formData.get("companyName"),
    contactName: formData.get("contactName") ?? "",
    trade: formData.get("trade") ?? "",
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  await getRepo().createVendor(user.organizationId, {
    companyName: parsed.data.companyName,
    contactName: parsed.data.contactName || null,
    trade: parsed.data.trade || null,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
  });
  revalidatePath("/vendors");
  return {};
}

// ---- QR codes -------------------------------------------------------------

export async function createQrCodeAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await admin();
  const propertyId = String(formData.get("propertyId") ?? "");
  const unitId = String(formData.get("unitId") ?? "");
  const label = String(formData.get("label") ?? "").trim();
  if (!propertyId) return { error: "Choose a property." };
  if (!label) return { error: "Enter a label (e.g. 'Suite 390' or 'Mechanical Room')." };

  await getRepo().createQrCode(user.organizationId, {
    propertyId,
    unitId: unitId || null,
    label,
  });
  revalidatePath("/qr-codes");
  return {};
}

export async function toggleQrCodeAction(formData: FormData) {
  await admin();
  const id = String(formData.get("id"));
  const active = formData.get("active") === "true";
  await getRepo().updateQrCode(id, { active: !active });
  revalidatePath("/qr-codes");
}
