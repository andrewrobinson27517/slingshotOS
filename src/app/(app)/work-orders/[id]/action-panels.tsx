"use client";

import { useState } from "react";
import { Lock, Globe, HardHat } from "lucide-react";
import { Field, Select, Textarea, Input, Label } from "@/components/ui/field";
import { SubmitButton } from "@/components/app/submit-button";
import { INTERNAL_STATUSES, PRIORITIES } from "@/lib/domain/constants";
import type {
  CommentVisibility,
  InternalStatus,
  Priority,
} from "@/lib/domain/types";
import { cn } from "@/lib/utils";
import {
  addCommentAction,
  assignVendorAction,
  updateStatusAction,
  updateWorkOrderFieldsAction,
} from "@/app/(app)/actions";

export function StatusChanger({
  workOrderId,
  current,
}: {
  workOrderId: string;
  current: InternalStatus;
}) {
  const [status, setStatus] = useState<InternalStatus>(current);
  return (
    <form action={updateStatusAction} className="space-y-3">
      <input type="hidden" name="workOrderId" value={workOrderId} />
      <Field label="Internal status">
        <Select name="status" value={status} onChange={(e) => setStatus(e.target.value as InternalStatus)}>
          {INTERNAL_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </Field>
      {status === "cancelled" && (
        <Field label="How should the tenant see this?" hint="Cancelled requests can show as completed or cancelled on the public tracker.">
          <Select name="cancelledPublicStatus" defaultValue="cancelled">
            <option value="cancelled">Show as “Cancelled”</option>
            <option value="completed">Show as “Completed”</option>
          </Select>
        </Field>
      )}
      <Field label="Note (optional)" hint="Recorded in status history. Not shown to the tenant.">
        <Textarea name="note" placeholder="Add context for this change…" className="min-h-[70px]" />
      </Field>
      <SubmitButton pendingLabel="Updating…" className="w-full">
        Update status
      </SubmitButton>
    </form>
  );
}

export function VendorAssigner({
  workOrderId,
  vendors,
  current,
}: {
  workOrderId: string;
  vendors: { id: string; name: string; trade?: string | null }[];
  current?: string | null;
}) {
  return (
    <form action={assignVendorAction} className="space-y-3">
      <input type="hidden" name="workOrderId" value={workOrderId} />
      <Field label="Assigned vendor">
        <Select name="vendorId" defaultValue={current ?? ""}>
          <option value="">Unassigned</option>
          {vendors.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
              {v.trade ? ` · ${v.trade}` : ""}
            </option>
          ))}
        </Select>
      </Field>
      <SubmitButton pendingLabel="Saving…" variant="secondary" className="w-full">
        <HardHat className="h-4 w-4" /> Assign vendor
      </SubmitButton>
    </form>
  );
}

export function CostFields({
  workOrderId,
  estimate,
  actual,
  priority,
}: {
  workOrderId: string;
  estimate?: number | null;
  actual?: number | null;
  priority: Priority;
}) {
  return (
    <form action={updateWorkOrderFieldsAction} className="space-y-3">
      <input type="hidden" name="workOrderId" value={workOrderId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Cost estimate">
          <Input
            name="costEstimate"
            type="number"
            min="0"
            step="1"
            defaultValue={estimate ?? ""}
            placeholder="$"
          />
        </Field>
        <Field label="Actual cost">
          <Input
            name="actualCost"
            type="number"
            min="0"
            step="1"
            defaultValue={actual ?? ""}
            placeholder="$"
          />
        </Field>
      </div>
      <Field label="Priority">
        <Select name="priority" defaultValue={priority}>
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
      </Field>
      <SubmitButton pendingLabel="Saving…" variant="secondary" className="w-full">
        Save details
      </SubmitButton>
    </form>
  );
}

const VISIBILITY_OPTS: {
  value: CommentVisibility;
  label: string;
  icon: typeof Lock;
  hint: string;
}[] = [
  { value: "internal", label: "Internal", icon: Lock, hint: "Only your team" },
  { value: "vendor", label: "Vendor", icon: HardHat, hint: "Team + assigned vendor" },
  { value: "public", label: "Public update", icon: Globe, hint: "Visible on tenant tracker" },
];

export function CommentComposer({ workOrderId }: { workOrderId: string }) {
  const [visibility, setVisibility] = useState<CommentVisibility>("internal");
  const opt = VISIBILITY_OPTS.find((o) => o.value === visibility)!;
  return (
    <form action={addCommentAction} className="space-y-3">
      <input type="hidden" name="workOrderId" value={workOrderId} />
      <input type="hidden" name="visibility" value={visibility} />
      <div>
        <Label>Visibility</Label>
        <div className="grid grid-cols-3 gap-2">
          {VISIBILITY_OPTS.map((o) => {
            const active = visibility === o.value;
            return (
              <button
                type="button"
                key={o.value}
                onClick={() => setVisibility(o.value)}
                aria-pressed={active}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border p-2 text-xs font-medium transition-colors",
                  active
                    ? "border-brand bg-brand-50 text-brand-700 dark:bg-brand-700/15 dark:text-brand"
                    : "border-border bg-surface text-muted hover:text-foreground",
                )}
              >
                <o.icon className="h-4 w-4" />
                {o.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-muted">{opt.hint}</p>
      </div>
      <Textarea
        name="comment"
        required
        placeholder={
          visibility === "public"
            ? "Share an update the tenant will see…"
            : "Add a note…"
        }
      />
      <SubmitButton pendingLabel="Posting…" className="w-full">
        {visibility === "public" ? "Post update" : "Add note"}
      </SubmitButton>
    </form>
  );
}
