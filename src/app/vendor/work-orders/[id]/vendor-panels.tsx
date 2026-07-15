"use client";

import { Camera, CheckCircle2, Globe, ImagePlus, Loader2, Lock, X } from "lucide-react";
import { useRef, useState } from "react";
import { Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/app/submit-button";
import { fileToCompressedDataUrl, type UploadedImage } from "@/lib/image-client";
import { cn } from "@/lib/utils";
import {
  vendorAddNoteAction,
  vendorCompleteAction,
  vendorUpdateStatusAction,
  vendorUploadPhotosAction,
} from "@/app/vendor/actions";
import { LABOR_TIME_BUCKETS, VENDOR_STATUSES } from "@/lib/domain/constants";
import type { InternalStatus, LaborTimeBucket } from "@/lib/domain/types";

// The vendor's in-progress statuses; "Completed" routes through the close-out
// questionnaire (VendorCloseOut) rather than a one-tap status change.
const VENDOR_QUICK_STATUSES = VENDOR_STATUSES.filter((s) => s.value !== "completed");

export function VendorStatusButtons({
  workOrderId,
  current,
}: {
  workOrderId: string;
  current: InternalStatus;
}) {
  const [selected, setSelected] = useState<InternalStatus>(
    VENDOR_QUICK_STATUSES.some((s) => s.value === current) ? current : "assigned",
  );
  return (
    <form action={vendorUpdateStatusAction} className="space-y-3">
      <input type="hidden" name="workOrderId" value={workOrderId} />
      <input type="hidden" name="status" value={selected} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {VENDOR_QUICK_STATUSES.map((s) => {
          const active = selected === s.value;
          return (
            <button
              type="button"
              key={s.value}
              onClick={() => setSelected(s.value)}
              aria-pressed={active}
              className={cn(
                "rounded-xl border p-2.5 text-sm font-medium transition-colors",
                active
                  ? "border-brand bg-brand-50 text-brand-700 ring-1 ring-brand dark:bg-brand-700/15 dark:text-brand"
                  : "border-border bg-surface text-muted hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          );
        })}
      </div>
      <SubmitButton pendingLabel="Updating…" className="w-full">
        Update status
      </SubmitButton>
    </form>
  );
}

export function VendorNote({ workOrderId }: { workOrderId: string }) {
  const [isPublic, setIsPublic] = useState(false);
  return (
    <form action={vendorAddNoteAction} className="space-y-3">
      <input type="hidden" name="workOrderId" value={workOrderId} />
      <input type="hidden" name="public" value={String(isPublic)} />
      <Textarea name="comment" required placeholder="Add a note about this job…" />
      <label className="flex items-center gap-2.5 text-sm text-muted">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="h-4 w-4 accent-[var(--brand-500)]"
        />
        <span className="inline-flex items-center gap-1.5">
          {isPublic ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          {isPublic ? "Share with the tenant (public update)" : "Team & manager only"}
        </span>
      </label>
      <SubmitButton pendingLabel="Posting…" variant="secondary" className="w-full">
        Add note
      </SubmitButton>
    </form>
  );
}

export function VendorPhotoUploader({ workOrderId }: { workOrderId: string }) {
  const [stage, setStage] = useState<"before" | "completion">("completion");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [processing, setProcessing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 6 - images.length);
    if (!files.length) return;
    setProcessing(true);
    const next: UploadedImage[] = [];
    for (const f of files) {
      try {
        const img = await fileToCompressedDataUrl(f);
        if (img?.fileUrl) next.push(img);
      } catch {
        /* skip */
      }
    }
    setImages((prev) => [...prev, ...next].slice(0, 6));
    setProcessing(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <form
      action={vendorUploadPhotosAction}
      className="space-y-3"
      onSubmit={() => setTimeout(() => setImages([]), 50)}
    >
      <input type="hidden" name="workOrderId" value={workOrderId} />
      <input type="hidden" name="stage" value={stage} />
      <input
        type="hidden"
        name="attachments"
        value={JSON.stringify(images.filter((i) => i.fileUrl))}
      />
      <div className="inline-flex w-full rounded-xl border border-border bg-surface-2 p-1">
        {(["before", "completion"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStage(s)}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors",
              stage === s ? "bg-surface text-foreground shadow-sm" : "text-muted",
            )}
          >
            {s === "before" ? "Before" : "After / done"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {images.map((img, i) => (
          <div
            key={i}
            className="group relative h-16 w-16 overflow-hidden rounded-lg border border-border"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.fileUrl} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => setImages((prev) => prev.filter((_, x) => x !== i))}
              className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/60 text-white"
              aria-label="Remove"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </div>
        ))}
        {images.length < 6 && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-border-strong text-muted hover:border-brand hover:text-brand"
          >
            {processing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
          </button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={onFiles}
      />
      <SubmitButton
        pendingLabel="Uploading…"
        variant="secondary"
        className="w-full"
      >
        <Camera className="h-4 w-4" /> Upload {stage === "before" ? "before" : "completion"} photos
      </SubmitButton>
    </form>
  );
}

/**
 * Close-out questionnaire — three quick questions (labor time, materials cost,
 * after photo) plus an optional note. Submitting marks the job Completed and
 * notifies the office; the admin reviews and formally closes the order.
 */
export function VendorCloseOut({
  workOrderId,
  alreadyCompleted,
}: {
  workOrderId: string;
  alreadyCompleted: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [bucket, setBucket] = useState<LaborTimeBucket | "">("");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [processing, setProcessing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4 - images.length);
    if (!files.length) return;
    setProcessing(true);
    const next: UploadedImage[] = [];
    for (const f of files) {
      try {
        const img = await fileToCompressedDataUrl(f);
        if (img?.fileUrl) next.push(img);
      } catch {
        /* skip */
      }
    }
    setImages((prev) => [...prev, ...next].slice(0, 4));
    setProcessing(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-success px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        <CheckCircle2 className="h-4 w-4" />
        {alreadyCompleted ? "Update close-out" : "Mark complete"}
      </button>
    );
  }

  return (
    <form action={vendorCompleteAction} className="space-y-4">
      <input type="hidden" name="workOrderId" value={workOrderId} />
      <input type="hidden" name="laborTimeBucket" value={bucket} />
      <input
        type="hidden"
        name="attachments"
        value={JSON.stringify(images.filter((i) => i.fileUrl))}
      />

      {/* Q1 — time on the job */}
      <div>
        <p className="mb-1.5 text-sm font-medium text-foreground">Time on the job</p>
        <div className="grid grid-cols-4 gap-2">
          {LABOR_TIME_BUCKETS.map((b) => (
            <button
              type="button"
              key={b.value}
              onClick={() => setBucket(b.value)}
              aria-pressed={bucket === b.value}
              className={cn(
                "rounded-lg border p-2 text-xs font-medium transition-colors",
                bucket === b.value
                  ? "border-brand bg-brand-50 text-brand-700 ring-1 ring-brand dark:bg-brand-700/15 dark:text-brand"
                  : "border-border bg-surface text-muted hover:text-foreground",
              )}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Q2 — materials used */}
      <div>
        <p className="mb-1.5 text-sm font-medium text-foreground">Materials used</p>
        <Input
          name="materialsCost"
          type="number"
          min="0"
          step="1"
          inputMode="decimal"
          placeholder="$0"
        />
        <p className="mt-1 text-xs text-muted">$0 if none — a rough estimate is fine.</p>
      </div>

      {/* Q3 — after photo (skippable) */}
      <div>
        <p className="mb-1.5 text-sm font-medium text-foreground">
          After photo <span className="font-normal text-muted">(optional)</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {images.map((img, i) => (
            <div
              key={i}
              className="group relative h-16 w-16 overflow-hidden rounded-lg border border-border"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.fileUrl} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((_, x) => x !== i))}
                className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/60 text-white"
                aria-label="Remove"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          ))}
          {images.length < 4 && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-border-strong text-muted hover:border-brand hover:text-brand"
            >
              {processing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ImagePlus className="h-5 w-5" />
              )}
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="hidden"
          onChange={onFiles}
        />
      </div>

      {/* Optional note */}
      <div>
        <p className="mb-1.5 text-sm font-medium text-foreground">
          Anything the office should know? <span className="font-normal text-muted">(optional)</span>
        </p>
        <Textarea name="completionNote" placeholder="Notes for the manager…" className="min-h-[60px]" />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted hover:text-foreground"
        >
          Cancel
        </button>
        <SubmitButton pendingLabel="Submitting…" className="flex-1">
          <CheckCircle2 className="h-4 w-4" /> Complete job
        </SubmitButton>
      </div>
    </form>
  );
}
