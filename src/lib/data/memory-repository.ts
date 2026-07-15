/**
 * In-memory implementation of DataRepository.
 * Default backend — seeded with Slingshot Real Estate data so the entire app
 * is demonstrable with zero configuration. State lives on a global singleton so
 * it survives Next.js dev HMR and is shared across requests in one process.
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
  WorkOrderWithRelations,
} from "../domain/types";
import { secureToken, uuid, workOrderNumber } from "../utils";
import { buildSeed, type SeedData } from "./seed";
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

type Store = SeedData;

// Singleton across HMR / requests.
const globalForStore = globalThis as unknown as { __slingshotStore?: Store };

function getStore(): Store {
  if (!globalForStore.__slingshotStore) {
    globalForStore.__slingshotStore = buildSeed();
  }
  return globalForStore.__slingshotStore;
}

function clone<T>(v: T): T {
  return structuredClone(v);
}

export class InMemoryRepository implements DataRepository {
  readonly backend = "memory" as const;

  private get s(): Store {
    return getStore();
  }

  // -- Auth / org -------------------------------------------------------
  async authenticate(email: string, password: string): Promise<Profile | null> {
    const p = this.s.profiles.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );
    if (!p) return null;
    const { password: _pw, ...profile } = p;
    void _pw;
    return clone(profile);
  }

  async getProfileById(id: string): Promise<Profile | null> {
    const p = this.s.profiles.find((u) => u.id === id);
    if (!p) return null;
    const { password: _pw, ...profile } = p;
    void _pw;
    return clone(profile);
  }

  async getOrganization(id: string): Promise<Organization | null> {
    return clone(this.s.organizations.find((o) => o.id === id) ?? null);
  }

  // -- Properties -------------------------------------------------------
  async listProperties(orgId: string): Promise<Property[]> {
    return clone(
      this.s.properties
        .filter((p) => p.organizationId === orgId)
        .sort((a, b) => a.name.localeCompare(b.name)),
    );
  }

  async getProperty(id: string): Promise<Property | null> {
    return clone(this.s.properties.find((p) => p.id === id) ?? null);
  }

  async createProperty(orgId: string, input: PropertyInput): Promise<Property> {
    const property: Property = {
      id: uuid(),
      organizationId: orgId,
      name: input.name,
      type: input.type,
      address: input.address,
      city: input.city,
      state: input.state,
      zip: input.zip,
      internalNotes: input.internalNotes ?? null,
      emergencyNotes: input.emergencyNotes ?? null,
      active: true,
      createdAt: new Date().toISOString(),
    };
    this.s.properties.push(property);
    return clone(property);
  }

  async updateProperty(
    id: string,
    input: Partial<PropertyInput> & { active?: boolean },
  ): Promise<Property> {
    const p = this.s.properties.find((x) => x.id === id);
    if (!p) throw new Error("Property not found");
    Object.assign(p, input);
    return clone(p);
  }

  // -- Units ------------------------------------------------------------
  async listUnits(orgId: string, propertyId?: string): Promise<Unit[]> {
    const propIds = new Set(
      this.s.properties.filter((p) => p.organizationId === orgId).map((p) => p.id),
    );
    return clone(
      this.s.units
        .filter((u) => propIds.has(u.propertyId))
        .filter((u) => !propertyId || u.propertyId === propertyId)
        .sort((a, b) => a.name.localeCompare(b.name)),
    );
  }

  async getUnit(id: string): Promise<Unit | null> {
    return clone(this.s.units.find((u) => u.id === id) ?? null);
  }

  async createUnit(_orgId: string, input: UnitInput): Promise<Unit> {
    const unit: Unit = {
      id: uuid(),
      propertyId: input.propertyId,
      name: input.name,
      unitNumber: input.unitNumber ?? null,
      floor: input.floor ?? null,
      occupantName: input.occupantName ?? null,
      occupantEmail: input.occupantEmail ?? null,
      occupantPhone: input.occupantPhone ?? null,
      accessInstructions: input.accessInstructions ?? null,
      internalNotes: input.internalNotes ?? null,
      active: true,
      createdAt: new Date().toISOString(),
    };
    this.s.units.push(unit);
    return clone(unit);
  }

  async updateUnit(
    id: string,
    input: Partial<UnitInput> & { active?: boolean },
  ): Promise<Unit> {
    const u = this.s.units.find((x) => x.id === id);
    if (!u) throw new Error("Unit not found");
    Object.assign(u, input);
    return clone(u);
  }

  // -- Vendors ----------------------------------------------------------
  async listVendors(orgId: string): Promise<Vendor[]> {
    return clone(
      this.s.vendors
        .filter((v) => v.organizationId === orgId)
        .sort((a, b) => a.companyName.localeCompare(b.companyName)),
    );
  }

  async getVendor(id: string): Promise<Vendor | null> {
    return clone(this.s.vendors.find((v) => v.id === id) ?? null);
  }

  async createVendor(orgId: string, input: VendorInput): Promise<Vendor> {
    const vendor: Vendor = {
      id: uuid(),
      organizationId: orgId,
      companyName: input.companyName,
      contactName: input.contactName ?? null,
      trade: input.trade ?? null,
      email: input.email ?? null,
      phone: input.phone ?? null,
      insuranceExpiration: input.insuranceExpiration ?? null,
      active: true,
      createdAt: new Date().toISOString(),
    };
    this.s.vendors.push(vendor);
    return clone(vendor);
  }

  async updateVendor(
    id: string,
    input: Partial<VendorInput> & { active?: boolean },
  ): Promise<Vendor> {
    const v = this.s.vendors.find((x) => x.id === id);
    if (!v) throw new Error("Vendor not found");
    Object.assign(v, input);
    return clone(v);
  }

  // -- QR codes ---------------------------------------------------------
  async listQrCodes(orgId: string): Promise<QrCode[]> {
    return clone(
      this.s.qrCodes
        .filter((q) => q.organizationId === orgId)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    );
  }

  async createQrCode(orgId: string, input: QrCodeInput): Promise<QrCode> {
    const qr: QrCode = {
      id: uuid(),
      organizationId: orgId,
      propertyId: input.propertyId,
      unitId: input.unitId ?? null,
      label: input.label,
      qrToken: secureToken(12),
      active: true,
      createdAt: new Date().toISOString(),
    };
    this.s.qrCodes.push(qr);
    return clone(qr);
  }

  async updateQrCode(
    id: string,
    input: { active?: boolean; label?: string },
  ): Promise<QrCode> {
    const q = this.s.qrCodes.find((x) => x.id === id);
    if (!q) throw new Error("QR code not found");
    Object.assign(q, input);
    return clone(q);
  }

  async getPublicQrTarget(qrToken: string): Promise<PublicQrTarget | null> {
    const qr = this.s.qrCodes.find((q) => q.qrToken === qrToken && q.active);
    if (!qr) return null;
    const property = this.s.properties.find((p) => p.id === qr.propertyId);
    if (!property || !property.active) return null;
    const org = this.s.organizations.find((o) => o.id === qr.organizationId);
    const unit = qr.unitId ? this.s.units.find((u) => u.id === qr.unitId) : null;
    return {
      qrToken: qr.qrToken,
      label: qr.label,
      organizationName: org?.name ?? "",
      propertyName: property.name,
      propertyType: property.type,
      unitLabel: unit ? unit.name : null,
      unitId: unit?.id ?? null,
      propertyId: property.id,
      organizationId: qr.organizationId,
      qrCodeId: qr.id,
    };
  }

  async listPublicPropertyOptions(
    organizationId: string,
  ): Promise<PublicPropertyOption[]> {
    return this.s.properties
      .filter((p) => p.organizationId === organizationId && p.active)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((p) => ({
        id: p.id,
        name: p.name,
        units: this.s.units
          .filter((u) => u.propertyId === p.id && u.active)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((u) => ({ id: u.id, name: u.name })),
      }));
  }

  // -- Work orders ------------------------------------------------------
  private hydrate(w: WorkOrder): WorkOrderWithRelations {
    const property = this.s.properties.find((p) => p.id === w.propertyId)!;
    const unit = w.unitId ? this.s.units.find((u) => u.id === w.unitId) ?? null : null;
    const vendor = w.assignedVendorId
      ? this.s.vendors.find((v) => v.id === w.assignedVendorId) ?? null
      : null;
    const comments = this.s.comments
      .filter((c) => c.workOrderId === w.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
    const statusHistory = this.s.statusHistory
      .filter((h) => h.workOrderId === w.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
    const attachments = this.s.attachments
      .filter((a) => a.workOrderId === w.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
    return clone({ ...w, property, unit, vendor, comments, statusHistory, attachments });
  }

  async createWorkOrder(input: CreateWorkOrderInput): Promise<WorkOrderWithRelations> {
    const qr = this.s.qrCodes.find((q) => q.qrToken === input.qrToken && q.active);
    if (!qr) throw new Error("Invalid or inactive QR code");

    // Resolve the location: the submitter may override the QR's default
    // property/unit via the form's picker, but only within the QR's org.
    let propertyId = qr.propertyId;
    let unitId: string | null = qr.unitId ?? null;
    if (input.propertyId && input.propertyId !== qr.propertyId) {
      const chosen = this.s.properties.find(
        (p) => p.id === input.propertyId && p.organizationId === qr.organizationId && p.active,
      );
      if (!chosen) throw new Error("Invalid property selection");
      propertyId = chosen.id;
      unitId = null; // reset — a new property invalidates the QR's unit
    }
    if (input.unitId) {
      const chosenUnit = this.s.units.find(
        (u) => u.id === input.unitId && u.propertyId === propertyId && u.active,
      );
      unitId = chosenUnit ? chosenUnit.id : null;
    }

    const now = new Date().toISOString();
    this.s.sequence += 1;
    const woId = uuid();
    const order: WorkOrder = {
      id: woId,
      organizationId: qr.organizationId,
      propertyId,
      unitId,
      qrCodeId: qr.id,
      workOrderNumber: workOrderNumber(this.s.sequence),
      submitterName: input.submitterName,
      submitterEmail: input.submitterEmail || null,
      submitterPhone: input.submitterPhone || null,
      preferredContactMethod: input.preferredContactMethod,
      notificationOptIn: input.notificationChannel !== "none",
      notificationChannel: input.notificationChannel,
      category: input.category,
      priority: input.priority,
      description: input.description,
      permissionToEnter: input.permissionToEnter,
      internalStatus: "submitted",
      publicStatus: "received",
      assignedVendorId: null,
      costEstimate: null,
      actualCost: null,
      laborTimeBucket: null,
      materialsCost: null,
      completionNote: null,
      trackingToken: secureToken(16),
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      closedAt: null,
    };
    this.s.workOrders.push(order);

    this.s.statusHistory.push({
      id: uuid(),
      workOrderId: woId,
      oldStatus: null,
      newStatus: "submitted",
      changedBy: input.submitterName,
      note: null,
      createdAt: now,
    });

    for (const a of input.attachments ?? []) {
      this.s.attachments.push({
        id: uuid(),
        workOrderId: woId,
        uploadedBy: input.submitterName,
        fileUrl: a.fileUrl,
        fileName: a.fileName,
        fileType: a.fileType,
        visibility: "public",
        createdAt: now,
      });
    }

    return this.hydrate(order);
  }

  async listWorkOrders(filters: WorkOrderFilters): Promise<WorkOrderWithRelations[]> {
    let rows = this.s.workOrders.filter((w) => w.organizationId === filters.organizationId);
    if (filters.propertyId) rows = rows.filter((w) => w.propertyId === filters.propertyId);
    if (filters.unitId) rows = rows.filter((w) => w.unitId === filters.unitId);
    if (filters.category) rows = rows.filter((w) => w.category === filters.category);
    if (filters.priority) rows = rows.filter((w) => w.priority === filters.priority);
    if (filters.status) rows = rows.filter((w) => w.internalStatus === filters.status);
    if (filters.assignedVendorId)
      rows = rows.filter((w) => w.assignedVendorId === filters.assignedVendorId);
    if (filters.openOnly) rows = rows.filter((w) => isOpenStatus(w.internalStatus));
    if (filters.from) rows = rows.filter((w) => w.createdAt >= filters.from!);
    if (filters.to) rows = rows.filter((w) => w.createdAt <= filters.to!);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      rows = rows.filter(
        (w) =>
          w.workOrderNumber.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q) ||
          w.submitterName.toLowerCase().includes(q),
      );
    }
    rows = rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return rows.map((w) => this.hydrate(w));
  }

  async getWorkOrder(id: string): Promise<WorkOrderWithRelations | null> {
    const w = this.s.workOrders.find((x) => x.id === id);
    return w ? this.hydrate(w) : null;
  }

  async getWorkOrderByTracking(token: string): Promise<PublicWorkOrderView | null> {
    const w = this.s.workOrders.find((x) => x.trackingToken === token);
    if (!w) return null;
    const property = this.s.properties.find((p) => p.id === w.propertyId)!;
    const unit = w.unitId ? this.s.units.find((u) => u.id === w.unitId) : null;
    const publicUpdates = this.s.comments
      .filter((c) => c.workOrderId === w.id && c.visibility === "public")
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
      .map((c) => ({ comment: c.comment, createdAt: c.createdAt }));
    return {
      workOrderNumber: w.workOrderNumber,
      publicStatus: w.publicStatus,
      priority: w.priority,
      category: w.category,
      descriptionSummary: w.description,
      propertyName: property.name,
      unitLabel: unit ? unit.name : null,
      createdAt: w.createdAt,
      completedAt: w.completedAt ?? null,
      publicUpdates,
    };
  }

  async getDashboardMetrics(orgId: string): Promise<DashboardMetrics> {
    const rows = this.s.workOrders.filter((w) => w.organizationId === orgId);
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 3600_000;

    const overdue = rows.filter((w) => {
      if (!isOpenStatus(w.internalStatus)) return false;
      const ageH = (now - new Date(w.createdAt).getTime()) / 3600_000;
      return ageH > OVERDUE_HOURS[w.priority];
    }).length;

    return {
      totalOpen: rows.filter((w) => isOpenStatus(w.internalStatus)).length,
      emergency: rows.filter(
        (w) => w.priority === "emergency" && isOpenStatus(w.internalStatus),
      ).length,
      highPriority: rows.filter(
        (w) => w.priority === "high" && isOpenStatus(w.internalStatus),
      ).length,
      waitingOnVendor: rows.filter((w) => w.internalStatus === "waiting_on_vendor").length,
      overdue,
      completedThisWeek: rows.filter(
        (w) => w.completedAt && new Date(w.completedAt).getTime() >= weekAgo,
      ).length,
    };
  }

  async updateWorkOrderStatus(
    id: string,
    newStatus: WorkOrder["internalStatus"],
    changedBy: string,
    opts?: { note?: string; publicStatusOverride?: WorkOrder["publicStatus"] },
  ): Promise<WorkOrderWithRelations> {
    const w = this.s.workOrders.find((x) => x.id === id);
    if (!w) throw new Error("Work order not found");
    const old = w.internalStatus;
    const now = new Date().toISOString();
    w.internalStatus = newStatus;
    w.publicStatus = opts?.publicStatusOverride ?? INTERNAL_TO_PUBLIC[newStatus];
    w.updatedAt = now;
    if (newStatus === "completed" && !w.completedAt) w.completedAt = now;
    if (newStatus === "closed") {
      w.closedAt = now;
      if (!w.completedAt) w.completedAt = now;
    }
    if (newStatus === "cancelled") w.closedAt = now;
    this.s.statusHistory.push({
      id: uuid(),
      workOrderId: id,
      oldStatus: old,
      newStatus,
      changedBy,
      note: opts?.note ?? null,
      createdAt: now,
    });
    return this.hydrate(w);
  }

  async assignVendor(
    id: string,
    vendorId: string | null,
    changedBy: string,
  ): Promise<WorkOrderWithRelations> {
    const w = this.s.workOrders.find((x) => x.id === id);
    if (!w) throw new Error("Work order not found");
    w.assignedVendorId = vendorId;
    w.updatedAt = new Date().toISOString();
    // Assigning a vendor advances an un-triaged order to "assigned".
    if (vendorId && (w.internalStatus === "submitted" || w.internalStatus === "reviewed")) {
      return this.updateWorkOrderStatus(id, "assigned", changedBy, {
        note: "Vendor assigned",
      });
    }
    return this.hydrate(w);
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
    const w = this.s.workOrders.find((x) => x.id === id);
    if (!w) throw new Error("Work order not found");
    Object.assign(w, fields);
    w.updatedAt = new Date().toISOString();
    return this.hydrate(w);
  }

  async addComment(input: AddCommentInput): Promise<WorkOrderComment> {
    const comment: WorkOrderComment = {
      id: uuid(),
      workOrderId: input.workOrderId,
      authorUserId: input.authorUserId ?? null,
      authorType: input.authorType,
      authorName: input.authorName,
      comment: input.comment,
      visibility: input.visibility,
      createdAt: new Date().toISOString(),
    };
    this.s.comments.push(comment);
    const w = this.s.workOrders.find((x) => x.id === input.workOrderId);
    if (w) w.updatedAt = comment.createdAt;
    return clone(comment);
  }

  async addAttachment(input: Omit<Attachment, "id" | "createdAt">): Promise<Attachment> {
    const attachment: Attachment = {
      ...input,
      id: uuid(),
      createdAt: new Date().toISOString(),
    };
    this.s.attachments.push(attachment);
    return clone(attachment);
  }

  async listWorkOrdersForVendor(vendorId: string): Promise<WorkOrderWithRelations[]> {
    return this.s.workOrders
      .filter((w) => w.assignedVendorId === vendorId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .map((w) => this.hydrate(w));
  }

  async logNotification(input: Omit<NotificationLog, "id">): Promise<NotificationLog> {
    const log: NotificationLog = { ...input, id: uuid() };
    this.s.notifications.push(log);
    return clone(log);
  }

  async listNotifications(workOrderId: string): Promise<NotificationLog[]> {
    return clone(
      this.s.notifications
        .filter((n) => n.workOrderId === workOrderId)
        .sort((a, b) => (a.sentAt < b.sentAt ? 1 : -1)),
    );
  }
}
