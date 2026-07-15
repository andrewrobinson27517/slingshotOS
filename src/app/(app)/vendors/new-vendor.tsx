"use client";

import { Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/app/submit-button";
import { createVendorAction, type FormState } from "@/app/(app)/actions";

export function NewVendorButton() {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState<FormState, FormData>(createVendorAction, {});
  const [saved, setSaved] = useState(false);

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
        <Plus className="h-4 w-4" /> New vendor
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add a vendor"
        description="Vendors can be assigned to work orders and given a limited login."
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
              <CheckCircle2 className="h-4 w-4" /> Vendor added.
            </div>
          )}
          <Field label="Company name" required>
            <Input name="companyName" required placeholder="Northland HVAC & Mechanical" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Contact name">
              <Input name="contactName" placeholder="Marcus Lane" />
            </Field>
            <Field label="Trade">
              <Input name="trade" placeholder="HVAC" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email">
              <Input name="email" type="email" placeholder="dispatch@vendor.com" />
            </Field>
            <Field label="Phone">
              <Input name="phone" type="tel" placeholder="(555) 123-4567" />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Close
            </Button>
            <SubmitButton pendingLabel="Adding…">Add vendor</SubmitButton>
          </div>
        </form>
      </Dialog>
    </>
  );
}
