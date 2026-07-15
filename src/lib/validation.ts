import { z } from "zod";

const categoryValues = [
  "hvac",
  "plumbing",
  "electrical",
  "internet_it",
  "cleaning",
  "locks_keys",
  "doors",
  "windows",
  "appliances",
  "flooring",
  "ceiling",
  "lighting",
  "pest_control",
  "security",
  "life_safety",
  "exterior",
  "parking",
  "snow_ice",
  "landscaping",
  "general",
  "other",
] as const;

export const workOrderSubmissionSchema = z
  .object({
    qrToken: z.string().min(6),
    propertyId: z.string().trim().min(1).max(80).optional().or(z.literal("")),
    unitId: z.string().trim().min(1).max(80).optional().or(z.literal("")),
    submitterName: z.string().trim().min(2, "Please enter your name").max(120),
    submitterEmail: z
      .string()
      .trim()
      .email("Enter a valid email")
      .max(200)
      .optional()
      .or(z.literal("")),
    submitterPhone: z.string().trim().max(40).optional().or(z.literal("")),
    preferredContactMethod: z.enum(["email", "text", "phone"]),
    category: z.enum(categoryValues),
    priority: z.enum(["low", "normal", "high", "emergency"]),
    description: z
      .string()
      .trim()
      .min(10, "Please describe the issue in a little more detail")
      .max(4000),
    permissionToEnter: z.enum([
      "anytime",
      "with_notice",
      "schedule_first",
      "not_applicable",
    ]),
    notificationChannel: z.enum(["email", "sms", "both", "none"]),
    attachments: z
      .array(
        z.object({
          fileName: z.string(),
          fileUrl: z.string(),
          fileType: z.string(),
        }),
      )
      .max(8)
      .optional(),
  })
  .refine(
    (data) =>
      data.notificationChannel === "none" ||
      (data.notificationChannel === "sms"
        ? !!data.submitterPhone
        : !!data.submitterEmail),
    {
      message:
        "To receive notifications we need the matching contact detail (email or phone).",
      path: ["notificationChannel"],
    },
  );

export type WorkOrderSubmissionInput = z.infer<typeof workOrderSubmissionSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export const propertySchema = z.object({
  name: z.string().trim().min(2).max(160),
  type: z.enum(["office", "residential", "short_term_rental", "hoa", "mixed_use"]),
  address: z.string().trim().min(2).max(200),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(2).max(40),
  zip: z.string().trim().min(3).max(12),
  internalNotes: z.string().max(2000).optional().or(z.literal("")),
  emergencyNotes: z.string().max(2000).optional().or(z.literal("")),
});

export const vendorSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  contactName: z.string().trim().max(120).optional().or(z.literal("")),
  trade: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
});
