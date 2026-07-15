"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession, signIn } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation";

export interface LoginState {
  error?: string;
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter your email and password." };
  }

  const result = await signIn(parsed.data.email, parsed.data.password);
  if (!result.ok) return { error: result.error };

  await createSession(result.profile.id);
  redirect(result.profile.role === "vendor" ? "/vendor/dashboard" : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
