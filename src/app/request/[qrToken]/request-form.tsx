"use client";

import { AlertTriangle, Bell, BellOff, ImagePlus, Loader2, MapPin, X } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Field, Input, Label, Select, Textarea } from "@/components/ui/field";
import { DynamicIcon } from "@/components/ui/icon";
import {
  CATEGORIES,
  CONTACT_METHODS,
  EMERGENCY_DISCLAIMER,
  PERMISSION_OPTIONS,
  PRIORITIES,
} from "@/lib/domain/constants";
import type {
  NotificationChannel,
  PermissionToEnter,
  PreferredContactMethod,
  Priority,
  PublicPropertyOption,
  WorkOrderCategory,
} from "@/lib/domain/types";
import { cn } from "@/lib/utils";
import { fileToCompressedDataUrl, type UploadedImage } from "@/lib/image-client";
import { submitWorkOrderAction, type SubmitState } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto">
      {pending ? "Submitting…" : "Submit request"}
    </Button>
  );
}

export function RequestForm({
  qrToken,
  properties,
  defaultPropertyId,
  defaultUnitId,
  qrLabel,
}: {
  qrToken: string;
  properties: PublicPropertyOption[];
  defaultPropertyId: string;
  defaultUnitId: string;
  qrLabel: string;
}) {
  const [state, formAction] = useActionState<SubmitState, FormData>(
    submitWorkOrderAction,
    {},
  );
  const fe = state.fieldErrors ?? {};

  // Location picker — defaults to the scanned QR's property/unit but editable.
  const hasDefault = properties.some((p) => p.id === defaultPropertyId);
  const [propertyId, setPropertyId] = useState<string>(
    hasDefault ? defaultPropertyId : properties[0]?.id ?? "",
  );
  const selectedProperty = properties.find((p) => p.id === propertyId);
  const units = selectedProperty?.units ?? [];
  const [unitId, setUnitId] = useState<string>(
    units.some((u) => u.id === defaultUnitId) ? defaultUnitId : "",
  );

  function onPropertyChange(nextId: string) {
    setPropertyId(nextId);
    // Reset the unit — a different property has different units.
    setUnitId("");
  }

  const [category, setCategory] = useState<WorkOrderCategory | "">("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [contact, setContact] = useState<PreferredContactMethod>("email");
  const [permission, setPermission] = useState<PermissionToEnter>("with_notice");
  const [notify, setNotify] = useState<NotificationChannel>("email");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [processing, setProcessing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 8 - images.length);
    if (!files.length) return;
    setProcessing(true);
    const next: UploadedImage[] = [];
    for (const f of files) {
      try {
        const img = await fileToCompressedDataUrl(f);
        if (img) next.push(img);
      } catch {
        /* ignore a single bad file */
      }
    }
    setImages((prev) => [...prev, ...next].slice(0, 8));
    setProcessing(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="qrToken" value={qrToken} />
      <input type="hidden" name="propertyId" value={propertyId} />
      <input type="hidden" name="unitId" value={unitId} />
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="priority" value={priority} />
      <input type="hidden" name="preferredContactMethod" value={contact} />
      <input type="hidden" name="permissionToEnter" value={permission} />
      <input type="hidden" name="notificationChannel" value={notify} />
      <input
        type="hidden"
        name="attachments"
        value={JSON.stringify(images.filter((i) => i.fileUrl))}
      />

      {state.error && (
        <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Location — pre-filled from the QR code, editable */}
      <div className="space-y-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-700/15 dark:text-brand">
            <MapPin className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground">Location</h3>
            <p className="text-xs text-muted">
              Pre-filled from your QR code ({qrLabel}) — change it if it&apos;s not right.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Property" htmlFor="property-select" required>
            <Select
              id="property-select"
              value={propertyId}
              onChange={(e) => onPropertyChange(e.target.value)}
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Unit / area" htmlFor="unit-select">
            <Select
              id="unit-select"
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              disabled={units.length === 0}
            >
              <option value="">
                {units.length === 0 ? "Whole property / common area" : "Select a unit (optional)"}
              </option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </div>

      {/* Category */}
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-foreground">
          What kind of issue is it? <span className="text-brand">*</span>
        </legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {CATEGORIES.map((c) => {
            const active = category === c.value;
            return (
              <button
                type="button"
                key={c.value}
                onClick={() => setCategory(c.value)}
                aria-pressed={active}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all",
                  active
                    ? "border-brand bg-brand-50 text-brand-700 ring-1 ring-brand dark:bg-brand-700/15 dark:text-brand"
                    : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
                )}
              >
                <DynamicIcon name={c.icon} className="h-5 w-5" strokeWidth={1.75} />
                <span className="text-[11px] font-medium leading-tight">{c.label}</span>
              </button>
            );
          })}
        </div>
        {fe.category && <p className="mt-1.5 text-xs text-danger">Please choose a category.</p>}
      </fieldset>

      {/* Priority */}
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-foreground">How urgent is it?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PRIORITIES.map((p) => {
            const active = priority === p.value;
            const emergency = p.value === "emergency";
            return (
              <button
                type="button"
                key={p.value}
                onClick={() => setPriority(p.value)}
                aria-pressed={active}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  active && emergency && "border-danger bg-danger-bg ring-1 ring-danger",
                  active && !emergency && "border-brand bg-brand-50 ring-1 ring-brand dark:bg-brand-700/15",
                  !active && "border-border bg-surface hover:border-border-strong",
                )}
              >
                <span
                  className={cn(
                    "block text-sm font-semibold",
                    active && emergency ? "text-danger" : "text-foreground",
                  )}
                >
                  {p.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-tight text-muted">
                  {p.description}
                </span>
              </button>
            );
          })}
        </div>
        {priority === "emergency" && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-danger/40 bg-danger-bg px-4 py-3 text-sm text-danger animate-fade-in">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="leading-relaxed">{EMERGENCY_DISCLAIMER}</p>
          </div>
        )}
      </fieldset>

      {/* Description */}
      <Field label="Describe the issue" htmlFor="description" required error={fe.description}>
        <Textarea
          id="description"
          name="description"
          required
          placeholder="e.g. The kitchen sink is leaking and water is pooling on the floor."
        />
      </Field>

      {/* Photos */}
      <div>
        <Label>Add photos or video (optional)</Label>
        <div className="flex flex-wrap gap-2.5">
          {images.map((img, i) => (
            <div
              key={i}
              className="group relative h-20 w-20 overflow-hidden rounded-xl border border-border bg-surface-2"
            >
              {img.fileUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img.fileUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[10px] text-muted">
                  {img.fileType.split("/")[0]}
                </div>
              )}
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((_, x) => x !== i))}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                aria-label="Remove photo"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {images.length < 8 && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border-strong text-muted transition-colors hover:border-brand hover:text-brand"
            >
              {processing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <ImagePlus className="h-5 w-5" />
                  <span className="text-[10px]">Add</span>
                </>
              )}
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/*"
          multiple
          capture="environment"
          className="hidden"
          onChange={onFiles}
        />
      </div>

      {/* Contact details */}
      <div className="space-y-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <h3 className="text-sm font-semibold text-foreground">Your contact details</h3>
        <Field label="Your name" htmlFor="submitterName" required error={fe.submitterName}>
          <Input id="submitterName" name="submitterName" required placeholder="Jane Doe" autoComplete="name" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="submitterEmail" error={fe.submitterEmail}>
            <Input id="submitterEmail" name="submitterEmail" type="email" placeholder="you@company.com" autoComplete="email" />
          </Field>
          <Field label="Phone" htmlFor="submitterPhone">
            <Input id="submitterPhone" name="submitterPhone" type="tel" placeholder="(555) 123-4567" autoComplete="tel" />
          </Field>
        </div>
        <div>
          <Label>Preferred contact method</Label>
          <Segmented
            options={CONTACT_METHODS.map((c) => ({ value: c.value, label: c.label }))}
            value={contact}
            onChange={(v) => setContact(v as PreferredContactMethod)}
          />
        </div>
      </div>

      {/* Permission to enter */}
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-foreground">Permission to enter</legend>
        <div className="space-y-2">
          {PERMISSION_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition-colors",
                permission === opt.value
                  ? "border-brand bg-brand-50 dark:bg-brand-700/15"
                  : "border-border bg-surface hover:border-border-strong",
              )}
            >
              <input
                type="radio"
                name="permission-radio"
                checked={permission === opt.value}
                onChange={() => setPermission(opt.value)}
                className="h-4 w-4 accent-[var(--brand-500)]"
              />
              <span className="text-foreground">{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Notification opt-in */}
      <fieldset className="rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-foreground">
          <Bell className="h-4 w-4 text-brand" />
          Want status updates?
        </legend>
        <p className="mb-3 text-sm text-muted">
          We&apos;ll let you know when your request moves forward — like a pizza tracker for
          maintenance.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              { value: "email", label: "Email" },
              { value: "sms", label: "Text", badge: "SMS soon" },
              { value: "both", label: "Both" },
              { value: "none", label: "No thanks", icon: true },
            ] as const
          ).map((opt) => {
            const active = notify === opt.value;
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => setNotify(opt.value)}
                aria-pressed={active}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-xl border p-3 text-sm font-medium transition-all",
                  active
                    ? "border-brand bg-brand-50 text-brand-700 ring-1 ring-brand dark:bg-brand-700/15 dark:text-brand"
                    : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
                )}
              >
                {opt.value === "none" ? (
                  <BellOff className="h-4 w-4" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
                {opt.label}
                {"badge" in opt && opt.badge && (
                  <span className="absolute -right-1 -top-2 rounded-full bg-surface-3 px-1.5 py-0.5 text-[9px] font-medium text-muted">
                    {opt.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {notify === "sms" || notify === "both" ? (
          <p className="mt-3 text-xs text-muted">
            Text notifications are coming soon (Twilio-ready). For now you&apos;ll receive email
            updates where available.
          </p>
        ) : null}
        {fe.notificationChannel && (
          <p className="mt-2 text-xs text-danger">{fe.notificationChannel}</p>
        )}
      </fieldset>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-end">
        <p className="text-xs text-muted sm:mr-auto">
          By submitting you agree to be contacted about this request.
        </p>
        <SubmitButton />
      </div>
    </form>
  );
}

function Segmented({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="inline-flex w-full rounded-xl border border-border bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={cn(
            "flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
            value === o.value
              ? "bg-surface text-foreground shadow-sm"
              : "text-muted hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
