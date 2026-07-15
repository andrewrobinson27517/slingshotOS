/**
 * Slingshot OS — domain constants, labels, and status mappings.
 * The public/internal status mapping here is the canonical rule referenced
 * throughout the app and mirrored in the SQL trigger.
 */

import type {
  InternalStatus,
  LaborTimeBucket,
  PermissionToEnter,
  PreferredContactMethod,
  Priority,
  PropertyType,
  PublicStatus,
  WorkOrderCategory,
} from "./types";

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const CATEGORIES: {
  value: WorkOrderCategory;
  label: string;
  icon: string; // lucide icon name
}[] = [
  { value: "hvac", label: "HVAC", icon: "Wind" },
  { value: "plumbing", label: "Plumbing", icon: "Droplets" },
  { value: "electrical", label: "Electrical", icon: "Zap" },
  { value: "internet_it", label: "Internet / IT", icon: "Wifi" },
  { value: "cleaning", label: "Cleaning", icon: "Sparkles" },
  { value: "locks_keys", label: "Locks / Keys", icon: "KeyRound" },
  { value: "doors", label: "Doors", icon: "DoorOpen" },
  { value: "windows", label: "Windows", icon: "AppWindow" },
  { value: "appliances", label: "Appliances", icon: "Refrigerator" },
  { value: "flooring", label: "Flooring", icon: "Grid3x3" },
  { value: "ceiling", label: "Ceiling", icon: "Square" },
  { value: "lighting", label: "Lighting", icon: "Lightbulb" },
  { value: "pest_control", label: "Pest Control", icon: "Bug" },
  { value: "security", label: "Security", icon: "ShieldAlert" },
  { value: "life_safety", label: "Life Safety", icon: "Siren" },
  { value: "exterior", label: "Exterior", icon: "Building2" },
  { value: "parking", label: "Parking", icon: "CircleParking" },
  { value: "snow_ice", label: "Snow / Ice", icon: "Snowflake" },
  { value: "landscaping", label: "Landscaping", icon: "Trees" },
  { value: "general", label: "General Maintenance", icon: "Wrench" },
  { value: "other", label: "Other", icon: "CircleHelp" },
];

export const CATEGORY_LABEL: Record<WorkOrderCategory, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
) as Record<WorkOrderCategory, string>;

export const CATEGORY_ICON: Record<WorkOrderCategory, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.icon]),
) as Record<WorkOrderCategory, string>;

// ---------------------------------------------------------------------------
// Priority
// ---------------------------------------------------------------------------

export const PRIORITIES: {
  value: Priority;
  label: string;
  description: string;
}[] = [
  { value: "low", label: "Low", description: "Minor issue, no rush" },
  { value: "normal", label: "Normal", description: "Standard request" },
  { value: "high", label: "High", description: "Needs prompt attention" },
  {
    value: "emergency",
    label: "Emergency",
    description: "Active danger or major damage",
  },
];

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  emergency: "Emergency",
};

/** Tailwind tone keys used by PriorityBadge. */
export const PRIORITY_TONE: Record<Priority, "muted" | "info" | "warning" | "danger"> = {
  low: "muted",
  normal: "info",
  high: "warning",
  emergency: "danger",
};

// ---------------------------------------------------------------------------
// Contact / access / notifications
// ---------------------------------------------------------------------------

export const CONTACT_METHODS: { value: PreferredContactMethod; label: string }[] = [
  { value: "email", label: "Email" },
  { value: "text", label: "Text message" },
  { value: "phone", label: "Phone call" },
];

export const CONTACT_METHOD_LABEL: Record<PreferredContactMethod, string> = {
  email: "Email",
  text: "Text",
  phone: "Phone",
};

export const PERMISSION_OPTIONS: { value: PermissionToEnter; label: string }[] = [
  { value: "anytime", label: "Yes, enter anytime" },
  { value: "with_notice", label: "Yes, with notice" },
  { value: "schedule_first", label: "No, please schedule with me first" },
  { value: "not_applicable", label: "Not applicable / common area" },
];

export const PERMISSION_LABEL: Record<PermissionToEnter, string> = {
  anytime: "Enter anytime",
  with_notice: "Enter with notice",
  schedule_first: "Schedule with me first",
  not_applicable: "Not applicable / common area",
};

// ---------------------------------------------------------------------------
// Property types
// ---------------------------------------------------------------------------

export const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: "office", label: "Office" },
  { value: "residential", label: "Residential" },
  { value: "short_term_rental", label: "Short-Term Rental" },
  { value: "hoa", label: "HOA" },
  { value: "mixed_use", label: "Mixed Use" },
];

export const PROPERTY_TYPE_LABEL: Record<PropertyType, string> = {
  office: "Office",
  residential: "Residential",
  short_term_rental: "Short-Term Rental",
  hoa: "HOA",
  mixed_use: "Mixed Use",
};

// ---------------------------------------------------------------------------
// Internal statuses
// ---------------------------------------------------------------------------

export const INTERNAL_STATUSES: {
  value: InternalStatus;
  label: string;
}[] = [
  { value: "submitted", label: "Submitted" },
  { value: "reviewed", label: "Reviewed" },
  { value: "assigned", label: "Assigned" },
  { value: "scheduled", label: "Scheduled" },
  { value: "in_progress", label: "In Progress" },
  { value: "waiting_on_parts", label: "Waiting on Parts" },
  { value: "waiting_on_vendor", label: "Waiting on Vendor" },
  { value: "tenant_follow_up", label: "Tenant Follow-Up Needed" },
  { value: "inspection_needed", label: "Inspection Needed" },
  { value: "completed", label: "Completed" },
  { value: "closed", label: "Closed" },
  { value: "cancelled", label: "Cancelled" },
];

export const INTERNAL_STATUS_LABEL: Record<InternalStatus, string> = Object.fromEntries(
  INTERNAL_STATUSES.map((s) => [s.value, s.label]),
) as Record<InternalStatus, string>;

/**
 * Vendor-facing status choices mapped to internal statuses. Lives here (not in
 * the "use server" actions module) so client components can import the array —
 * server-action files may only export async functions.
 */
export const VENDOR_STATUSES: { value: InternalStatus; label: string }[] = [
  { value: "assigned", label: "Accepted" },
  { value: "scheduled", label: "Scheduled" },
  { value: "in_progress", label: "In Progress" },
  { value: "waiting_on_parts", label: "Waiting on Parts" },
  { value: "completed", label: "Completed" },
];

/** Close-out labor-time buckets shown as tappable chips to the vendor. */
export const LABOR_TIME_BUCKETS: { value: LaborTimeBucket; label: string }[] = [
  { value: "under_1h", label: "< 1 hr" },
  { value: "1_2h", label: "1–2 hrs" },
  { value: "2_4h", label: "2–4 hrs" },
  { value: "over_4h", label: "4+ hrs" },
];

export const LABOR_TIME_LABEL: Record<LaborTimeBucket, string> = Object.fromEntries(
  LABOR_TIME_BUCKETS.map((b) => [b.value, b.label]),
) as Record<LaborTimeBucket, string>;

/**
 * Canonical internal → public status mapping.
 * Cancelled is treated specially at the call-site (may map to completed or
 * cancelled depending on admin intent); by default it surfaces as "cancelled".
 */
export const INTERNAL_TO_PUBLIC: Record<InternalStatus, PublicStatus> = {
  submitted: "received",
  reviewed: "reviewing",
  assigned: "reviewing",
  scheduled: "scheduled",
  in_progress: "in_progress",
  waiting_on_parts: "in_progress",
  waiting_on_vendor: "in_progress",
  tenant_follow_up: "reviewing",
  inspection_needed: "in_progress",
  completed: "completed",
  closed: "completed",
  cancelled: "cancelled",
};

export function mapInternalToPublic(status: InternalStatus): PublicStatus {
  return INTERNAL_TO_PUBLIC[status];
}

/** Statuses that count as "open" for dashboard metrics. */
export const OPEN_INTERNAL_STATUSES: InternalStatus[] = [
  "submitted",
  "reviewed",
  "assigned",
  "scheduled",
  "in_progress",
  "waiting_on_parts",
  "waiting_on_vendor",
  "tenant_follow_up",
  "inspection_needed",
];

export function isOpenStatus(status: InternalStatus): boolean {
  return OPEN_INTERNAL_STATUSES.includes(status);
}

/** Tone for the internal status badge. */
export const INTERNAL_STATUS_TONE: Record<
  InternalStatus,
  "muted" | "info" | "warning" | "success" | "danger" | "brand"
> = {
  submitted: "info",
  reviewed: "info",
  assigned: "brand",
  scheduled: "brand",
  in_progress: "warning",
  waiting_on_parts: "warning",
  waiting_on_vendor: "warning",
  tenant_follow_up: "warning",
  inspection_needed: "warning",
  completed: "success",
  closed: "muted",
  cancelled: "danger",
};

// ---------------------------------------------------------------------------
// Public statuses (Domino's-style tracker)
// ---------------------------------------------------------------------------

export const PUBLIC_STAGES: {
  value: Exclude<PublicStatus, "cancelled">;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    value: "received",
    label: "Request Received",
    description:
      "We received your request and it has been added to the maintenance queue.",
    icon: "Inbox",
  },
  {
    value: "reviewing",
    label: "Reviewing",
    description: "Our team is reviewing the issue and determining the next step.",
    icon: "ClipboardCheck",
  },
  {
    value: "scheduled",
    label: "Scheduled",
    description: "Service has been scheduled or assigned.",
    icon: "CalendarClock",
  },
  {
    value: "in_progress",
    label: "Work In Progress",
    description: "Work is currently underway or being coordinated.",
    icon: "Wrench",
  },
  {
    value: "completed",
    label: "Completed",
    description: "This request has been marked completed.",
    icon: "CheckCircle2",
  },
];

export const PUBLIC_STATUS_LABEL: Record<PublicStatus, string> = {
  received: "Request Received",
  reviewing: "Reviewing",
  scheduled: "Scheduled",
  in_progress: "Work In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const PUBLIC_STAGE_ORDER: Exclude<PublicStatus, "cancelled">[] = [
  "received",
  "reviewing",
  "scheduled",
  "in_progress",
  "completed",
];

export function publicStageIndex(status: PublicStatus): number {
  if (status === "cancelled") return -1;
  return PUBLIC_STAGE_ORDER.indexOf(status);
}

// ---------------------------------------------------------------------------
// Business rules
// ---------------------------------------------------------------------------

/** Priorities that trigger an immediate admin alert on submission. */
export const ADMIN_ALERT_PRIORITIES: Priority[] = ["emergency", "high"];

/** Hours before an open work order is considered overdue, by priority. */
export const OVERDUE_HOURS: Record<Priority, number> = {
  emergency: 4,
  high: 24,
  normal: 72,
  low: 168,
};

export const EMERGENCY_DISCLAIMER =
  "If this is a life-safety emergency — fire, active leak, no heat in freezing conditions, or immediate danger — please call emergency services or your emergency maintenance number immediately. This form is not monitored 24/7.";
