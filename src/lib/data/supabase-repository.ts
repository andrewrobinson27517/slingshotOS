/**
 * Supabase implementation of DataRepository (production backend).
 *
 * Runs server-side with the service-role client after the caller has been
 * authorized by our own session layer. Column names here match
 * supabase/migrations/0001_init.sql exactly. Snake_case rows are mapped to the
 * camelCase domain model via the map* helpers below.
 */

import { INTERNAL_TO_PUBLIC, OVERDUE_HOURS, isOpenStatus } from "../domain/constants";
import type {
  Attachment,
  NotificationLog,
  Organization,
  Profile,
  Property,
  PublicPropertyOption,
  PublicQrTarget,
  PublicWorkOrderView,
  QrCode,
  Unit,
  Vendor,
  WorkOrder,
  WorkOrderComment,
  WorkOrderStatusHistory,
  WorkOrderWithRelations,
} from "../domain/types";
import { secureToken } from "../utils";
import { supabaseAdmin } from "./supabase-client";
import type {
  AddCommentInput,
  CreateWorkOrderInput,
  DashboardMetrics,
  DataRepository,
  PropertyInput,
  QrCodeInput,
  UnitInput,
  VendorInput,
  WorkOrderFilters,
} from "./repository";

/* eslint-disable @typescript-eslint/no-explicit-any */

const mapProperty = (r: any): Property => ({
  id: r.id,
  organizationId: r.organization_id,
  name: r.name,
  type: r.type,
  address: r.address,
  city: r.city,
  state: r.state,
  zip: r.zip,
  internalNotes: r.internal_notes,
  emergencyNotes: r.emergency_notes,
  active: r.active,
  createdAt: r.created_at,
});

const mapUnit = (r: any): Unit => ({
  id: r.id,
  propertyId: r.property_id,
  name: r.name,
  unitNumber: r.unit_number,
  floor: r.floor,
  occupantName: r.occupant_name,
  occupantEmail: r.occupant_email,
  occupantPhone: r.occupant_phone,
  accessInstructions: r.access_instructions,
  internalNotes: r.internal_notes,
  active: r.active,
  createdAt: r.created_at,
});

const mapVendor = (r: any): Vendor => ({
  id: r.id,
  organizationId: r.organization_id,
  companyName: r.company_name,
  contactName: r.contact_name,
  trade: r.trade,
  email: r.email,
  phone: r.phone,
  insuranceExpiration: r.insurance_expiration,
  active: r.active,
  createdAt: r.created_at,
});

const mapQr = (r: any): QrCode => ({
  id: r.id,
  organizationId: r.organization_id,
  propertyId: r.property_id,
  unitId: r.unit_id,
  label: r.label,
  qrToken: r.qr_token,
  active: r.active,
  createdAt: r.created_at,
});

const mapProfile = (r: any): Profile => ({
  id: r.id,
  organizationId: r.organization_id,
  email: r.email,
  fullName: r.full_name,
  role: r.role,
  phone: r.phone,
  vendorId: r.vendor_id,
  createdAt: r.created_at,
});

const mapWorkOrder = (r: any): WorkOrder => ({
  id: r.id,
  organizationId: r.organization_id,
  propertyId: r.property_id,
  unitId: r.unit_id,
  qrCodeId: r.qr_code_id,
  workOrderNumber: r.work_order_number,
  submitterName: r.submitter_name,
  submitterEmail: r.submitter_email,
  submitterPhone: r.submitter_phone,
  preferredContactMethod: r.preferred_contact_method,
  notificationOptIn: r.notification_opt_in,
  notificationChannel: r.notification_channel,
  category: r.category,
  priority: r.priority,
  description: r.description,
  permissionToEnter: r.permission_to_enter,
  internalStatus: r.internal_status,
  publicStatus: r.public_status,
  assignedVendorId: r.assigned_vendor_id,
  costEstimate: r.cost_estimate,
  actualCost: r.actual_cost,
  laborTimeBucket: r.labor_time_bucket,
  materialsCost: r.materials_cost,
  completionNote: r.completion_note,
  trackingToken: r.tracking_token,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  completedAt: r.completed_at,
  closedAt: r.closed_at,
});

const mapComment = (r: any): WorkOrderComment => ({
  id: r.id,
  workOrderId: r.work_order_id,
  authorUserId: r.author_user_id,
  authorType: r.author_type,
  authorName: r.author_name,
  comment: r.comment,
  visibility: r.visibility,
  createdAt: r.created_at,
});

const mapHistory = (r: any): WorkOrderStatusHistory => ({
  id: r.id,
  workOrderId: r.work_order_id,
  oldStatus: r.old_status,
  newStatus: r.new_status,
  changedBy: r.changed_by,
  note: r.note,
  createdAt: r.created_at,
});

const mapAttachment = (r: any): Attachment => ({
  id: r.id,
  workOrderId: r.work_order_id,
  uploadedBy: r.uploaded_by,
  fileUrl: r.file_url,
  fileName: r.file_name,
  fileType: r.file_type,
  visibility: r.visibility,
  createdAt: r.created_at,
});

const mapNotification = (r: any): NotificationLog => ({
  id: r.id,
  workOrderId: r.work_order_id,
  recipient: r.recipient,
  channel: r.channel,
  notificationType: r.notification_type,
  subject: r.subject,
  sentAt: r.sent_at,
  status: r.status,
  detail: r.detail,
});

export class SupabaseRepository implements DataRepository {
  readonly backend = "supabase" as const;
  private db = supabaseAdmin();

  private async require<T>(p: PromiseLike<{ data: T | null; error: unknown }>): Promise<T> {
    const { data, error } = await p;
    if (error) throw error;
    if (data == null) throw new Error("Not found");
    return data;
  }

  async authenticate(email: string): Promise<Profile | null> {
    // Password verification is delegated to Supabase Auth at the route layer.
    // Here we resolve the profile record for an authenticated email.
    const { data } = await this.db
      .from("profiles")
      .select("*")
      .ilike("email", email)
      .maybeSingle();
    return data ? mapProfile(data) : null;
  }

  async getProfileById(id: string): Promise<Profile | null> {
    const { data } = await this.db.from("profiles").select("*").eq("id", id).maybeSingle();
    return data ? mapProfile(data) : null;
  }

  async getOrganization(id: string): Promise<Organization | null> {
    const { data } = await this.db
      .from("organizations")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return data
      ? { id: data.id, name: data.name, slug: data.slug, createdAt: data.created_at }
      : null;
  }

  async listProperties(orgId: string): Promise<Property[]> {
    const { data } = await this.db
      .from("properties")
      .select("*")
      .eq("organization_id", orgId)
      .order("name");
    return (data ?? []).map(mapProperty);
  }

  async getProperty(id: string): Promise<Property | null> {
    const { data } = await this.db.from("properties").select("*").eq("id", id).maybeSingle();
    return data ? mapProperty(data) : null;
  }

  async createProperty(orgId: string, input: PropertyInput): Promise<Property> {
    const data = await this.require(
      this.db
        .from("properties")
        .insert({
          organization_id: orgId,
          name: input.name,
          type: input.type,
          address: input.address,
          city: input.city,
          state: input.state,
          zip: input.zip,
          internal_notes: input.internalNotes ?? null,
          emergency_notes: input.emergencyNotes ?? null,
        })
        .select("*")
        .single(),
    );
    return mapProperty(data);
  }

  async updateProperty(
    id: string,
    input: Partial<PropertyInput> & { active?: boolean },
  ): Promise<Property> {
    const patch: Record<string, unknown> = {};
    if (input.name !== undefined) patch.name = input.name;
    if (input.type !== undefined) patch.type = input.type;
    if (input.address !== undefined) patch.address = input.address;
    if (input.city !== undefined) patch.city = input.city;
    if (input.state !== undefined) patch.state = input.state;
    if (input.zip !== undefined) patch.zip = input.zip;
    if (input.internalNotes !== undefined) patch.internal_notes = input.internalNotes;
    if (input.emergencyNotes !== undefined) patch.emergency_notes = input.emergencyNotes;
    if (input.active !== undefined) patch.active = input.active;
    const data = await this.require(
      this.db.from("properties").update(patch).eq("id", id).select("*").single(),
    );
    return mapProperty(data);
  }

  async listUnits(orgId: string, propertyId?: string): Promise<Unit[]> {
    let query = this.db
      .from("units")
      .select("*, properties!inner(organization_id)")
      .eq("properties.organization_id", orgId);
    if (propertyId) query = query.eq("property_id", propertyId);
    const { data } = await query.order("name");
    return (data ?? []).map(mapUnit);
  }

  async getUnit(id: string): Promise<Unit | null> {
    const { data } = await this.db.from("units").select("*").eq("id", id).maybeSingle();
    return data ? mapUnit(data) : null;
  }

  async createUnit(_orgId: string, input: UnitInput): Promise<Unit> {
    const data = await this.require(
      this.db
        .from("units")
        .insert({
          property_id: input.propertyId,
          name: input.name,
          unit_number: input.unitNumber ?? null,
          floor: input.floor ?? null,
          occupant_name: input.occupantName ?? null,
          occupant_email: input.occupantEmail ?? null,
          occupant_phone: input.occupantPhone ?? null,
          access_instructions: input.accessInstructions ?? null,
          internal_notes: input.internalNotes ?? null,
        })
        .select("*")
        .single(),
    );
    return mapUnit(data);
  }

  async updateUnit(
    id: string,
    input: Partial<UnitInput> & { active?: boolean },
  ): Promise<Unit> {
    const patch: Record<string, unknown> = {};
    if (input.name !== undefined) patch.name = input.name;
    if (input.unitNumber !== undefined) patch.unit_number = input.unitNumber;
    if (input.floor !== undefined) patch.floor = input.floor;
    if (input.occupantName !== undefined) patch.occupant_name = input.occupantName;
    if (input.occupantEmail !== undefined) patch.occupant_email = input.occupantEmail;
    if (input.occupantPhone !== undefined) patch.occupant_phone = input.occupantPhone;
    if (input.accessInstructions !== undefined)
      patch.access_instructions = input.accessInstructions;
    if (input.internalNotes !== undefined) patch.internal_notes = input.internalNotes;
    if (input.active !== undefined) patch.active = input.active;
    const data = await this.require(
      this.db.from("units").update(patch).eq("id", id).select("*").single(),
    );
    return mapUnit(data);
  }

  async listVendors(orgId: string): Promise<Vendor[]> {
    const { data } = await this.db
      .from("vendors")
      .select("*")
      .eq("organization_id", orgId)
      .order("company_name");
    return (data ?? []).map(mapVendor);
  }

  async getVendor(id: string): Promise<Vendor | null> {
    const { data } = await this.db.from("vendors").select("*").eq("id", id).maybeSingle();
    return data ? mapVendor(data) : null;
  }

  async createVendor(orgId: string, input: VendorInput): Promise<Vendor> {
    const data = await this.require(
      this.db
        .from("vendors")
        .insert({
          organization_id: orgId,
          company_name: input.companyName,
          contact_name: input.contactName ?? null,
          trade: input.trade ?? null,
          email: input.email ?? null,
          phone: input.phone ?? null,
          insurance_expiration: input.insuranceExpiration ?? null,
        })
        .select("*")
        .single(),
    );
    return mapVendor(data);
  }

  async updateVendor(
    id: string,
    input: Partial<VendorInput> & { active?: boolean },
  ): Promise<Vendor> {
    const patch: Record<string, unknown> = {};
    if (input.companyName !== undefined) patch.company_name = input.companyName;
    if (input.contactName !== undefined) patch.contact_name = input.contactName;
    if (input.trade !== undefined) patch.trade = input.trade;
    if (input.email !== undefined) patch.email = input.email;
    if (input.phone !== undefined) patch.phone = input.phone;
    if (input.insuranceExpiration !== undefined)
      patch.insurance_expiration = input.insuranceExpiration;
    if (input.active !== undefined) patch.active = input.active;
    const data = await this.require(
      this.db.from("vendors").update(patch).eq("id", id).select("*").single(),
    );
    return mapVendor(data);
  }

  async listQrCodes(orgId: string): Promise<QrCode[]> {
    const { data } = await this.db
      .from("qr_codes")
      .select("*")
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false });
    return (data ?? []).map(mapQr);
  }

  async createQrCode(orgId: string, input: QrCodeInput): Promise<QrCode> {
    const data = await this.require(
      this.db
        .from("qr_codes")
        .insert({
          organization_id: orgId,
          property_id: input.propertyId,
          unit_id: input.unitId ?? null,
          label: input.label,
          qr_token: secureToken(12),
        })
        .select("*")
        .single(),
    );
    return mapQr(data);
  }

  async updateQrCode(
    id: string,
    input: { active?: boolean; label?: string },
  ): Promise<QrCode> {
    const patch: Record<string, unknown> = {};
    if (input.active !== undefined) patch.active = input.active;
    if (input.label !== undefined) patch.label = input.label;
    const data = await this.require(
      this.db.from("qr_codes").update(patch).eq("id", id).select("*").single(),
    );
    return mapQr(data);
  }

  async getPublicQrTarget(qrToken: string): Promise<PublicQrTarget | null> {
    const { data } = await this.db
      .from("qr_codes")
      .select("*, properties!inner(*), organizations!inner(name), units(*)")
      .eq("qr_token", qrToken)
      .eq("active", true)
      .maybeSingle();
    if (!data || !data.properties || data.properties.active === false) return null;
    const unit = data.units ?? null;
    return {
      qrToken: data.qr_token,
      label: data.label,
      organizationName: data.organizations?.name ?? "",
      propertyName: data.properties.name,
      propertyType: data.properties.type,
      unitLabel: unit ? unit.name : null,
      unitId: unit ? unit.id : null,
      propertyId: data.property_id,
      organizationId: data.organization_id,
      qrCodeId: data.id,
    };
  }

  async listPublicPropertyOptions(
    organizationId: string,
  ): Promise<PublicPropertyOption[]> {
    const { data } = await this.db
      .from("properties")
      .select("id, name, units(id, name, active)")
      .eq("organization_id", organizationId)
      .eq("active", true)
      .order("name");
    return (data ?? []).map((p: any) => ({
      id: p.id,
      name: p.name,
      units: (p.units ?? [])
        .filter((u: any) => u.active !== false)
        .sort((a: any, b: any) => String(a.name).localeCompare(String(b.name)))
        .map((u: any) => ({ id: u.id, name: u.name })),
    }));
  }

  private async hydrate(w: WorkOrder): Promise<WorkOrderWithRelations> {
    const [property, unit, vendor, comments, statusHistory, attachments] = await Promise.all(
      [
        this.getProperty(w.propertyId),
        w.unitId ? this.getUnit(w.unitId) : Promise.resolve(null),
        w.assignedVendorId ? this.getVendor(w.assignedVendorId) : Promise.resolve(null),
        this.db
          .from("work_order_comments")
          .select("*")
          .eq("work_order_id", w.id)
          .order("created_at"),
        this.db
          .from("work_order_status_history")
          .select("*")
          .eq("work_order_id", w.id)
          .order("created_at"),
        this.db
          .from("attachments")
          .select("*")
          .eq("work_order_id", w.id)
          .order("created_at"),
      ],
    );
    return {
      ...w,
      property: property!,
      unit,
      vendor,
      comments: (comments.data ?? []).map(mapComment),
      statusHistory: (statusHistory.data ?? []).map(mapHistory),
      attachments: (attachments.data ?? []).map(mapAttachment),
    };
  }

  async createWorkOrder(input: CreateWorkOrderInput): Promise<WorkOrderWithRelations> {
    const { data: qr } = await this.db
      .from("qr_codes")
      .select("*")
      .eq("qr_token", input.qrToken)
      .eq("active", true)
      .maybeSingle();
    if (!qr) throw new Error("Invalid or inactive QR code");

    // Resolve the location: the submitter may override the QR default via the
    // form's picker, but only within the QR's organization.
    let propertyId: string = qr.property_id;
    let unitId: string | null = qr.unit_id ?? null;
    if (input.propertyId && input.propertyId !== qr.property_id) {
      const { data: chosen } = await this.db
        .from("properties")
        .select("id")
        .eq("id", input.propertyId)
        .eq("organization_id", qr.organization_id)
        .eq("active", true)
        .maybeSingle();
      if (!chosen) throw new Error("Invalid property selection");
      propertyId = chosen.id;
      unitId = null;
    }
    if (input.unitId) {
      const { data: chosenUnit } = await this.db
        .from("units")
        .select("id")
        .eq("id", input.unitId)
        .eq("property_id", propertyId)
        .eq("active", true)
        .maybeSingle();
      unitId = chosenUnit ? chosenUnit.id : null;
    }

    const data = await this.require(
      this.db
        .from("work_orders")
        .insert({
          organization_id: qr.organization_id,
          property_id: propertyId,
          unit_id: unitId,
          qr_code_id: qr.id,
          submitter_name: input.submitterName,
          submitter_email: input.submitterEmail || null,
          submitter_phone: input.submitterPhone || null,
          preferred_contact_method: input.preferredContactMethod,
          notification_opt_in: input.notificationChannel !== "none",
          notification_channel: input.notificationChannel,
          category: input.category,
          priority: input.priority,
          description: input.description,
          permission_to_enter: input.permissionToEnter,
          internal_status: "submitted",
          public_status: "received",
          tracking_token: secureToken(16),
        })
        .select("*")
        .single(),
    );
    const wo = mapWorkOrder(data);

    await this.db.from("work_order_status_history").insert({
      work_order_id: wo.id,
      old_status: null,
      new_status: "submitted",
      changed_by: input.submitterName,
    });

    if (input.attachments?.length) {
      await this.db.from("attachments").insert(
        input.attachments.map((a) => ({
          work_order_id: wo.id,
          uploaded_by: input.submitterName,
          file_url: a.fileUrl,
          file_name: a.fileName,
          file_type: a.fileType,
          visibility: "public",
        })),
      );
    }
    return this.hydrate(wo);
  }

  async listWorkOrders(filters: WorkOrderFilters): Promise<WorkOrderWithRelations[]> {
    let query = this.db
      .from("work_orders")
      .select("*")
      .eq("organization_id", filters.organizationId);
    if (filters.propertyId) query = query.eq("property_id", filters.propertyId);
    if (filters.unitId) query = query.eq("unit_id", filters.unitId);
    if (filters.category) query = query.eq("category", filters.category);
    if (filters.priority) query = query.eq("priority", filters.priority);
    if (filters.status) query = query.eq("internal_status", filters.status);
    if (filters.assignedVendorId)
      query = query.eq("assigned_vendor_id", filters.assignedVendorId);
    if (filters.from) query = query.gte("created_at", filters.from);
    if (filters.to) query = query.lte("created_at", filters.to);
    if (filters.openOnly)
      query = query.not(
        "internal_status",
        "in",
        "(completed,closed,cancelled)",
      );
    if (filters.search) query = query.ilike("description", `%${filters.search}%`);
    const { data } = await query.order("created_at", { ascending: false });
    return Promise.all((data ?? []).map((r) => this.hydrate(mapWorkOrder(r))));
  }

  async getWorkOrder(id: string): Promise<WorkOrderWithRelations | null> {
    const { data } = await this.db
      .from("work_orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return data ? this.hydrate(mapWorkOrder(data)) : null;
  }

  async getWorkOrderByTracking(token: string): Promise<PublicWorkOrderView | null> {
    const { data } = await this.db
      .from("work_orders")
      .select("*, properties!inner(name), units(name)")
      .eq("tracking_token", token)
      .maybeSingle();
    if (!data) return null;
    const { data: updates } = await this.db
      .from("work_order_comments")
      .select("comment, created_at")
      .eq("work_order_id", data.id)
      .eq("visibility", "public")
      .order("created_at");
    return {
      workOrderNumber: data.work_order_number,
      publicStatus: data.public_status,
      priority: data.priority,
      category: data.category,
      descriptionSummary: data.description,
      propertyName: data.properties?.name ?? "",
      unitLabel: data.units?.name ?? null,
      createdAt: data.created_at,
      completedAt: data.completed_at,
      publicUpdates: (updates ?? []).map((u: any) => ({
        comment: u.comment,
        createdAt: u.created_at,
      })),
    };
  }

  async getDashboardMetrics(orgId: string): Promise<DashboardMetrics> {
    const { data } = await this.db
      .from("work_orders")
      .select(
        "priority, internal_status, created_at, completed_at",
      )
      .eq("organization_id", orgId);
    const rows = data ?? [];
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 3600_000;
    return {
      totalOpen: rows.filter((w: any) => isOpenStatus(w.internal_status)).length,
      emergency: rows.filter(
        (w: any) => w.priority === "emergency" && isOpenStatus(w.internal_status),
      ).length,
      highPriority: rows.filter(
        (w: any) => w.priority === "high" && isOpenStatus(w.internal_status),
      ).length,
      waitingOnVendor: rows.filter((w: any) => w.internal_status === "waiting_on_vendor")
        .length,
      overdue: rows.filter((w: any) => {
        if (!isOpenStatus(w.internal_status)) return false;
        const ageH = (now - new Date(w.created_at).getTime()) / 3600_000;
        return ageH > OVERDUE_HOURS[w.priority as keyof typeof OVERDUE_HOURS];
      }).length,
      completedThisWeek: rows.filter(
        (w: any) => w.completed_at && new Date(w.completed_at).getTime() >= weekAgo,
      ).length,
    };
  }

  async updateWorkOrderStatus(
    id: string,
    newStatus: WorkOrder["internalStatus"],
    changedBy: string,
    opts?: { note?: string; publicStatusOverride?: WorkOrder["publicStatus"] },
  ): Promise<WorkOrderWithRelations> {
    const { data: existing } = await this.db
      .from("work_orders")
      .select("internal_status, completed_at")
      .eq("id", id)
      .maybeSingle();
    const now = new Date().toISOString();
    const patch: Record<string, unknown> = {
      internal_status: newStatus,
      public_status: opts?.publicStatusOverride ?? INTERNAL_TO_PUBLIC[newStatus],
      updated_at: now,
    };
    if (newStatus === "completed" && !existing?.completed_at) patch.completed_at = now;
    if (newStatus === "closed") {
      patch.closed_at = now;
      if (!existing?.completed_at) patch.completed_at = now;
    }
    if (newStatus === "cancelled") patch.closed_at = now;

    const data = await this.require(
      this.db.from("work_orders").update(patch).eq("id", id).select("*").single(),
    );
    await this.db.from("work_order_status_history").insert({
      work_order_id: id,
      old_status: existing?.internal_status ?? null,
      new_status: newStatus,
      changed_by: changedBy,
      note: opts?.note ?? null,
    });
    return this.hydrate(mapWorkOrder(data));
  }

  async assignVendor(
    id: string,
    vendorId: string | null,
    changedBy: string,
  ): Promise<WorkOrderWithRelations> {
    const { data: existing } = await this.db
      .from("work_orders")
      .select("internal_status")
      .eq("id", id)
      .maybeSingle();
    await this.db
      .from("work_orders")
      .update({ assigned_vendor_id: vendorId, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (
      vendorId &&
      (existing?.internal_status === "submitted" ||
        existing?.internal_status === "reviewed")
    ) {
      return this.updateWorkOrderStatus(id, "assigned", changedBy, {
        note: "Vendor assigned",
      });
    }
    return (await this.getWorkOrder(id))!;
  }

  async updateWorkOrderFields(
    id: string,
    fields: Partial<
      Pick<
        WorkOrder,
        | "costEstimate"
        | "actualCost"
        | "priority"
        | "category"
        | "laborTimeBucket"
        | "materialsCost"
        | "completionNote"
      >
    >,
  ): Promise<WorkOrderWithRelations> {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (fields.costEstimate !== undefined) patch.cost_estimate = fields.costEstimate;
    if (fields.actualCost !== undefined) patch.actual_cost = fields.actualCost;
    if (fields.priority !== undefined) patch.priority = fields.priority;
    if (fields.category !== undefined) patch.category = fields.category;
    if (fields.laborTimeBucket !== undefined) patch.labor_time_bucket = fields.laborTimeBucket;
    if (fields.materialsCost !== undefined) patch.materials_cost = fields.materialsCost;
    if (fields.completionNote !== undefined) patch.completion_note = fields.completionNote;
    const data = await this.require(
      this.db.from("work_orders").update(patch).eq("id", id).select("*").single(),
    );
    return this.hydrate(mapWorkOrder(data));
  }

  async addComment(input: AddCommentInput): Promise<WorkOrderComment> {
    const data = await this.require(
      this.db
        .from("work_order_comments")
        .insert({
          work_order_id: input.workOrderId,
          author_user_id: input.authorUserId ?? null,
          author_type: input.authorType,
          author_name: input.authorName,
          comment: input.comment,
          visibility: input.visibility,
        })
        .select("*")
        .single(),
    );
    return mapComment(data);
  }

  async addAttachment(input: Omit<Attachment, "id" | "createdAt">): Promise<Attachment> {
    const data = await this.require(
      this.db
        .from("attachments")
        .insert({
          work_order_id: input.workOrderId,
          uploaded_by: input.uploadedBy,
          file_url: input.fileUrl,
          file_name: input.fileName,
          file_type: input.fileType,
          visibility: input.visibility,
        })
        .select("*")
        .single(),
    );
    return mapAttachment(data);
  }

  async listWorkOrdersForVendor(vendorId: string): Promise<WorkOrderWithRelations[]> {
    const { data } = await this.db
      .from("work_orders")
      .select("*")
      .eq("assigned_vendor_id", vendorId)
      .order("created_at", { ascending: false });
    return Promise.all((data ?? []).map((r) => this.hydrate(mapWorkOrder(r))));
  }

  async logNotification(input: Omit<NotificationLog, "id">): Promise<NotificationLog> {
    const data = await this.require(
      this.db
        .from("notification_logs")
        .insert({
          work_order_id: input.workOrderId,
          recipient: input.recipient,
          channel: input.channel,
          notification_type: input.notificationType,
          subject: input.subject ?? null,
          sent_at: input.sentAt,
          status: input.status,
          detail: input.detail ?? null,
        })
        .select("*")
        .single(),
    );
    return mapNotification(data);
  }

  async listNotifications(workOrderId: string): Promise<NotificationLog[]> {
    const { data } = await this.db
      .from("notification_logs")
      .select("*")
      .eq("work_order_id", workOrderId)
      .order("sent_at", { ascending: false });
    return (data ?? []).map(mapNotification);
  }
}
