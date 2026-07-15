"use client";

import { Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/app/submit-button";
import { createUnitAction, type FormState } from "@/app/(app)/actions";

export function NewUnitButton({
  properties,
}: {
  properties: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState<FormState, FormData>(createUnitAction, {});
  const [justSaved, setJustSaved] = useState(false);

  // Close shortly after a successful (error-free) submit.
  useEffect(() => {
    if (justSaved) {
      const t = setTimeout(() => {
        setJustSaved(false);
        setOpen(false);
      }, 900);
      return () => clearTimeout(t);
    }
  }, [justSaved]);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> New unit
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add a unit or suite"
        description="Units can carry an occupant, access notes, and their own QR code."
      >
        <form
          action={(fd) => {
            action(fd);
            setJustSaved(true);
          }}
          className="space-y-4"
        >
          {state.error && (
            <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-bg px-3 py-2 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {state.error}
            </div>
          )}
          {justSaved && !state.error && (
            <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success-bg px-3 py-2 text-sm text-success">
              <CheckCircle2 className="h-4 w-4" /> Unit added.
            </div>
          )}
          <Field label="Property" required>
            <Select name="propertyId" defaultValue={properties[0]?.id ?? ""}>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Unit name" required>
              <Input name="name" required placeholder="Suite 390" />
            </Field>
            <Field label="Unit number">
              <Input name="unitNumber" placeholder="390" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Floor">
              <Input name="floor" placeholder="3" />
            </Field>
            <Field label="Occupant name">
              <Input name="occupantName" placeholder="Northstar Legal" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Occupant email">
              <Input name="occupantEmail" type="email" placeholder="office@tenant.com" />
            </Field>
            <Field label="Occupant phone">
              <Input name="occupantPhone" type="tel" placeholder="(555) 123-4567" />
            </Field>
          </div>
          <Field label="Access instructions" hint="Shared with vendors when relevant.">
            <Textarea name="accessInstructions" className="min-h-[70px]" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Close
            </Button>
            <SubmitButton pendingLabel="Adding…">Add unit</SubmitButton>
          </div>
        </form>
      </Dialog>
    </>
  );
}
