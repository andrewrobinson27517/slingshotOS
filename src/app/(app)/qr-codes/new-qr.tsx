"use client";

import { Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import { useActionState, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/app/submit-button";
import { createQrCodeAction, type FormState } from "@/app/(app)/actions";

export function NewQrButton({
  properties,
  units,
}: {
  properties: { id: string; name: string }[];
  units: { id: string; name: string; propertyId: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? "");
  const [state, action] = useActionState<FormState, FormData>(createQrCodeAction, {});
  const [saved, setSaved] = useState(false);

  const propertyUnits = useMemo(
    () => units.filter((u) => u.propertyId === propertyId),
    [units, propertyId],
  );

  useEffect(() => {
    if (saved) {
      const t = setTimeout(() => {
        setSaved(false);
        setOpen(false);
      }, 900);
      return () => clearTimeout(t);
    }
  }, [saved]);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> New QR code
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Generate a QR code"
        description="Create a scannable code for a unit, common area, or building system."
      >
        <form
          action={(fd) => {
            action(fd);
            setSaved(true);
          }}
          className="space-y-4"
        >
          {state.error && (
            <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-bg px-3 py-2 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {state.error}
            </div>
          )}
          {saved && !state.error && (
            <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success-bg px-3 py-2 text-sm text-success">
              <CheckCircle2 className="h-4 w-4" /> QR code created.
            </div>
          )}
          <Field label="Property" required>
            <Select
              name="propertyId"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Unit (optional)"
            hint="Leave blank for a common area or building system."
          >
            <Select name="unitId" defaultValue="">
              <option value="">No specific unit</option>
              {propertyUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Label" required hint="e.g. “Suite 390”, “Mechanical Room”, “Parking Lot”.">
            <Input name="label" required placeholder="Mechanical Room" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Close
            </Button>
            <SubmitButton pendingLabel="Generating…">Generate</SubmitButton>
          </div>
        </form>
      </Dialog>
    </>
  );
}
