"use client";

import { Plus, AlertCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/app/submit-button";
import { PROPERTY_TYPES } from "@/lib/domain/constants";
import { createPropertyAction, type FormState } from "@/app/(app)/actions";

export function NewPropertyButton() {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState<FormState, FormData>(createPropertyAction, {});

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> New property
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add a property"
        description="Create a property to organize units, QR codes, and work orders."
      >
        <form action={action} className="space-y-4">
          {state.error && (
            <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-bg px-3 py-2 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {state.error}
            </div>
          )}
          <Field label="Property name" required>
            <Input name="name" required placeholder="The Hub on 3rd" />
          </Field>
          <Field label="Type" required>
            <Select name="type" defaultValue="office">
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Address" required>
            <Input name="address" required placeholder="300 3rd Ave SW" />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="City" required>
              <Input name="city" required placeholder="Rochester" />
            </Field>
            <Field label="State" required>
              <Input name="state" required placeholder="MN" />
            </Field>
            <Field label="ZIP" required>
              <Input name="zip" required placeholder="55902" />
            </Field>
          </div>
          <Field label="Emergency notes" hint="Shutoffs, after-hours contacts, etc.">
            <Textarea name="emergencyNotes" className="min-h-[70px]" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <SubmitButton pendingLabel="Creating…">Create property</SubmitButton>
          </div>
        </form>
      </Dialog>
    </>
  );
}
