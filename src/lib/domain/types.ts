/**
 * Slingshot OS — core domain model.
 *
 * These types mirror the Supabase schema (see supabase/migrations). They are the
 * single source of truth shared by the in-memory and Supabase data adapters, the
 * server actions, and the UI. Keep them in sync with the SQL.
 */

export type UUID = string;
export type ISODate = string;

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

export type UserRole = "admin" | "manager" | "vendor";

// ---------------------------------------------------------------------------
// Properties & units
// ---------------------------------------------------------------------------

export type PropertyType =
  | "office"
  | "residential"
  | "short_term_rental"
  | "hoa"
  | "mixed_use";

export interface Organization {
  id: UUID;
  name: string;
  slug: string;
  createdAt: ISODate;
}

export interface Profile {
  id: UUID;
  organizationId: UUID;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string | null;
  /** For vendor-role profiles, links to the vendor record they represent. */
  vendorId?: UUID | null;
  createdAt: ISODate;
}

export interface Property {
  id: UUID;
  organizationId: UUID;
  name: string;
  type: PropertyType;
  address: string;
  city: string;
  state: string;
  zip: string;
  internalNotes?: string | null;
  emergencyNotes?: string | null;
  active: boolean;
  createdAt: ISODate;
}

export interface Unit {
  id: UUID;
  propertyId: UUID;
  name: string;
  unitNumber?: string | null;
  floor?: string | null;
  occupantName?: string | null;
  occupantEmail?: string | null;
  occupantPhone?: string | null;
  accessInstructions?: string | null;
  internalNotes?: string | null;
  active: boolean;
  createdAt: ISODate;
}

export interface Vendor {
  id: UUID;
  organizationId: UUID;
  companyName: string;
  contactName?: string | null;
  trade?: string | null;
  email?: string | null;
  phone?: string | null;
  insuranceExpiration?: ISODate | null;
  active: boolean;
  createdAt: ISODate;
}

export interface QrCode {
  id: UUID;
  organizationId: UUID;
  propertyId: UUID;
  unitId?: UUID | null;
  label: string;
  qrToken: string;
  active: boolean;
  createdAt: ISODate;
}

// ---------------------------------------------------------------------------
// Work orders
// ---------------------------------------------------------------------------

export type WorkOrderCategory =
  | "hvac"
  | "plumbing"
  | "electrical"
  | "internet_it"
  | "cleaning"
  | "locks_keys"
  | "doors"
  | "windows"
  | "appliances"
  | "flooring"
  | "ceiling"
  | "lighting"
  | "pest_control"
  | "security"
  | "life_safety"
  | "exterior"
  | "parking"
  | "snow_ice"
  | "landscaping"
  | "general"
  | "other";

export type Priority = "low" | "normal" | "high" | "emergency";

export type PreferredContactMethod = "email" | "text" | "phone";

export type PermissionToEnter =
  | "anytime"
  | "with_notice"
  | "schedule_first"
  | "not_applicable";

export type NotificationChannel = "email" | "sms" | "both" | "none";

/** Vendor close-out labor buckets (see close-out questionnaire). */
export type LaborTimeBucket = "under_1h" | "1_2h" | "2_4h" | "over_4h";

/** Detailed internal status used by admins & vendors. */
export type InternalStatus =
  | "submitted"
  | "reviewed"
  | "assigned"
  | "scheduled"
  | "in_progress"
  | "waiting_on_parts"
  | "waiting_on_vendor"
  | "tenant_follow_up"
  | "inspection_needed"
  | "completed"
  | "closed"
  | "cancelled";

/** Simplified 5-stage status shown to the public (Domino's-style). */
export type PublicStatus =
  | "received"
  | "reviewing"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface WorkOrder {
  id: UUID;
  organizationId: UUID;
  propertyId: UUID;
  unitId?: UUID | null;
  qrCodeId?: UUID | null;
  workOrderNumber: string;

  submitterName: string;
  submitterEmail?: string | null;
  submitterPhone?: string | null;
  preferredContactMethod: PreferredContactMethod;

  notificationOptIn: boolean;
  notificationChannel: NotificationChannel;

  category: WorkOrderCategory;
  priority: Priority;
  description: string;
  permissionToEnter: PermissionToEnter;

  internalStatus: InternalStatus;
  publicStatus: PublicStatus;

  assignedVendorId?: UUID | null;
  costEstimate?: number | null;
  actualCost?: number | null;

  // Vendor close-out questionnaire
  laborTimeBucket?: LaborTimeBucket | null;
  materialsCost?: number | null;
  completionNote?: string | null;

  trackingToken: string;

  createdAt: ISODate;
  updatedAt: ISODate;
  completedAt?: ISODate | null;
  closedAt?: ISODate | null;
}

export type CommentVisibility = "public" | "internal" | "vendor";
export type AuthorType = "admin" | "vendor" | "system" | "submitter";

export interface WorkOrderComment {
  id: UUID;
  workOrderId: UUID;
  authorUserId?: UUID | null;
  authorType: AuthorType;
  authorName: string;
  comment: string;
  visibility: CommentVisibility;
  createdAt: ISODate;
}

export interface WorkOrderStatusHistory {
  id: UUID;
  workOrderId: UUID;
  oldStatus?: InternalStatus | null;
  newStatus: InternalStatus;
  changedBy: string;
  note?: string | null;
  createdAt: ISODate;
}

export type AttachmentVisibility = "public" | "internal" | "vendor" | "completion";

export interface Attachment {
  id: UUID;
  workOrderId: UUID;
  uploadedBy: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  visibility: AttachmentVisibility;
  createdAt: ISODate;
}

export type NotificationDeliveryStatus = "queued" | "sent" | "failed" | "skipped";

export interface NotificationLog {
  id: UUID;
  workOrderId: UUID;
  recipient: string;
  channel: "email" | "sms";
  notificationType: string;
  subject?: string | null;
  sentAt: ISODate;
  status: NotificationDeliveryStatus;
  detail?: string | null;
}

// ---------------------------------------------------------------------------
// Composed view models
// ---------------------------------------------------------------------------

export interface WorkOrderWithRelations extends WorkOrder {
  property: Property;
  unit?: Unit | null;
  vendor?: Vendor | null;
  comments: WorkOrderComment[];
  statusHistory: WorkOrderStatusHistory[];
  attachments: Attachment[];
}

/** Public-safe projection of a work order for the tracking page. */
export interface PublicWorkOrderView {
  workOrderNumber: string;
  publicStatus: PublicStatus;
  priority: Priority;
  category: WorkOrderCategory;
  descriptionSummary: string;
  propertyName: string;
  unitLabel?: string | null;
  createdAt: ISODate;
  completedAt?: ISODate | null;
  publicUpdates: { comment: string; createdAt: ISODate }[];
}

/**
 * Public-safe list of properties (and their units) an anonymous submitter may
 * choose from on the request form. Carries only display labels — never internal
 * notes, occupant details, or addresses.
 */
export interface PublicPropertyOption {
  id: UUID;
  name: string;
  units: { id: UUID; name: string }[];
}

/** Public-safe projection of a QR target for the submission form. */
export interface PublicQrTarget {
  qrToken: string;
  label: string;
  organizationName: string;
  propertyName: string;
  propertyType: PropertyType;
  unitLabel?: string | null;
  unitId?: UUID | null;
  propertyId: UUID;
  organizationId: UUID;
  qrCodeId: UUID;
}
