import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect(user.role === "vendor" ? "/vendor/dashboard" : "/dashboard");

  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Welcome back</h1>
      <p className="mt-1.5 text-sm text-muted">Sign in to your Slingshot OS workspace.</p>

      <div className="mt-8">
        <LoginForm />
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        <Link href="/forgot-password" className="font-medium text-brand hover:text-brand-600">
          Forgot your password?
        </Link>
      </p>

      <div className="mt-8 rounded-xl border border-border bg-surface-2 p-4 text-xs text-muted">
        <p className="mb-1 font-medium text-foreground">Demo accounts</p>
        <p>Admin — admin@slingshot.dev · Vendor — vendor@slingshot.dev</p>
        <p className="mt-0.5">Password for both: <span className="font-mono text-foreground">slingshot</span></p>
      </div>
    </div>
  );
}
