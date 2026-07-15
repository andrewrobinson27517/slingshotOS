"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");

  if (sent) {
    return (
      <div className="rounded-xl border border-success/30 bg-success-bg p-5 text-sm text-foreground">
        <CheckCircle2 className="mb-2 h-6 w-6 text-success" />
        <p className="font-medium">Check your inbox</p>
        <p className="mt-1 text-muted">
          If an account exists for <span className="font-medium text-foreground">{email}</span>,
          a password reset link is on its way.
        </p>
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        // Production wires Supabase Auth resetPasswordForEmail(email).
        setSent(true);
      }}
    >
      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          name="email"
          type="email"
          required
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Button type="submit" size="lg" className="w-full">
        Send reset link
      </Button>
    </form>
  );
}
