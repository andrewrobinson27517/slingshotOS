/**
 * Data-access abstraction for Slingshot OS.
 *
 * The rest of the app depends ONLY on this interface — never on Supabase or the
 * in-memory store directly. Two adapters implement it:
 *   - InMemoryRepository  (default; seeded demo data, zero config)
 *   - SupabaseRepository  (production; activated when Supabase env vars exist)
 *
 * Selection happens in ./index.ts. This keeps the UI, server actions, and
 * business logic portable across backends.
 */

import type {
  Attachment,
  AuthorType,
  CommentVisibility,
  InternalStatus,
  NotificationChannel,
  NotificationLog,
  Organization,
  PermissionToEnter,
  PreferredContactMethod,
  Priority,
  Profile,
  Property,
  PropertyType,
  PublicPropertyOption,
  PublicQrTarget,
  PublicWorkOrderView,
  QrCode,
  Unit,
  Vendor,
  WorkOrder,
  WorkOrderCategory,
  WorkOrderComment,
  WorkOrderWithRelations,
} from "../domain/types";

export interface CreateWorkOrderInput {
  qrToken: string;
  /**
   * Optional property/unit chosen on the request form. When present they
   * override the QR's default location (must belong to the QR's organization).
   */
  propertyId?: string | null;
  unitId?: string | null;
  submitterName: string;
  submitterEmail?: string | null;
  submitterPhone?: string | null;
  preferredContactMethod: PreferredContactMethod;
  category: WorkOrderCategory;
  priority: Priority;
  description: string;
  permissionToEnter: PermissionToEnter;
  notificationChannel: NotificationChannel;
  attachments?: { fileName: string; fileUrl: string; fileType: string }[];
}

export interface WorkOrderFilters {
  organizationId: string;
  propertyId?: string;
  unitId?: string;
  category?: WorkOrderCategory;
  priority?: Priority;
  status?: InternalStatus;
  assignedVendorId?: string;
  search?: string;
  from?: string;
  to?: string;
  openOnly?: boolean;
}

export interface DashboardMetrics {
  totalOpen: number;
  emergency: number;
  highPriority: number;
  waitingOnVendor: number;
  overdue: number;
  completedThisWeek: number;
}

export interface PropertyInput {
  name: string;
  type: PropertyType;
  address: string;
  city: string;
  state: string;
  zip: string;
  internalNotes?: string | null;
  emergencyNotes?: string | null;
}

export interface UnitInput {
  propertyId: string;
  name: string;
  unitNumber?: string | null;
  floor?: string | null;
  occupantName?: string | null;
  occupantEmail?: string | null;
  occupantPhone?: string | null;
  accessInstructions?: string | null;
  internalNotes?: string | null;
}

export interface VendorInput {
  companyName: string;
  contactName?: string | null;
  trade?: string | null;
  email?: string | null;
  phone?: string | null;
  insuranceExpiration?: string | null;
}

export interface QrCodeInput {
  propertyId: string;
  unitId?: string | null;
  label: string;
}

export interface AddCommentInput {
  workOrderId: string;
  authorType: AuthorType;
  authorName: string;
  authorUserId?: string | null;
  comment: string;
  visibility: CommentVisibility;
}

export interface DataRepository {
  readonly backend: "memory" | "supabase";

  // Auth / org
  authenticate(email: string, password: string): Promise<Profile | null>;
  getProfileById(id: string): Promise<Profile | null>;
  getOrganization(id: string): Promise<Organization | null>;

  // Properties
  listProperties(orgId: string): Promise<Property[]>;
  getProperty(id: string): Promise<Property | null>;
  createProperty(orgId: string, input: PropertyInput): Promise<Property>;
  updateProperty(id: string, input: Partial<PropertyInput> & { active?: boolean }): Promise<Property>;

  // Units
  listUnits(orgId: string, propertyId?: string): Promise<Unit[]>;
  getUnit(id: string): Promise<Unit | null>;
  createUnit(orgId: string, input: UnitInput): Promise<Unit>;
  updateUnit(id: string, input: Partial<UnitInput> & { active?: boolean }): Promise<Unit>;

  // Vendors
  listVendors(orgId: string): Promise<Vendor[]>;
  getVendor(id: string): Promise<Vendor | null>;
  createVendor(orgId: string, input: VendorInput): Promise<Vendor>;
  updateVendor(id: string, input: Partial<VendorInput> & { active?: boolean }): Promise<Vendor>;

  // QR codes
  listQrCodes(orgId: string): Promise<QrCode[]>;
  createQrCode(orgId: string, input: QrCodeInput): Promise<QrCode>;
  updateQrCode(id: string, input: { active?: boolean; label?: string }): Promise<QrCode>;
  getPublicQrTarget(qrToken: string): Promise<PublicQrTarget | null>;
  /** Public-safe property/unit options for the request form's location picker. */
  listPublicPropertyOptions(organizationId: string): Promise<PublicPropertyOption[]>;

  // Work orders
  createWorkOrder(input: CreateWorkOrderInput): Promise<WorkOrderWithRelations>;
  listWorkOrders(filters: WorkOrderFilters): Promise<WorkOrderWithRelations[]>;
  getWorkOrder(id: string): Promise<WorkOrderWithRelations | null>;
  getWorkOrderByTracking(token: string): Promise<PublicWorkOrderView | null>;
  getDashboardMetrics(orgId: string): Promise<DashboardMetrics>;

  updateWorkOrderStatus(
    id: string,
    newStatus: InternalStatus,
    changedBy: string,
    opts?: { note?: string; publicStatusOverride?: WorkOrder["publicStatus"] },
  ): Promise<WorkOrderWithRelations>;
  assignVendor(id: string, vendorId: string | null, changedBy: string): Promise<WorkOrderWithRelations>;
  updateWorkOrderFields(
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
  ): Promise<WorkOrderWithRelations>;

  // Comments
  addComment(input: AddCommentInput): Promise<WorkOrderComment>;

  // Attachments
  addAttachment(input: Omit<Attachment, "id" | "createdAt">): Promise<Attachment>;

  // Vendor-scoped
  listWorkOrdersForVendor(vendorId: string): Promise<WorkOrderWithRelations[]>;

  // Notifications
  logNotification(input: Omit<NotificationLog, "id">): Promise<NotificationLog>;
  listNotifications(workOrderId: string): Promise<NotificationLog[]>;
}
