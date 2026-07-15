/**
 * Session layer.
 *
 * A signed, httpOnly cookie holds the authenticated profile id. The value is
 * HMAC-signed with AUTH_SECRET so it cannot be forged client-side. Role gating
 * lives in requireUser(). In demo mode credentials are checked against the
 * seeded in-memory profiles; with Supabase configured, verification is handled
 * by Supabase Auth (see signIn()).
 */

import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getRepo } from "../data";
import { hasSupabaseEnv, supabaseAnon } from "../data/supabase-client";
import type { Profile, UserRole } from "../domain/types";

const COOKIE = "slingshot_session";
const MAX_AGE = 60 * 60 * 24 * 14; // 14 days

function secret(): string {
  return process.env.AUTH_SECRET ?? "slingshot-dev-secret-change-me";
}

function sign(value: string): string {
  const mac = createHmac("sha256", secret()).update(value).digest("hex");
  return `${value}.${mac}`;
}

function verify(signed: string): string | null {
  const idx = signed.lastIndexOf(".");
  if (idx < 0) return null;
  const value = signed.slice(0, idx);
  const mac = signed.slice(idx + 1);
  const expected = createHmac("sha256", secret()).update(value).digest("hex");
  try {
    const a = Buffer.from(mac, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  return value;
}

export async function createSession(profileId: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE, sign(profileId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSessionUser(): Promise<Profile | null> {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  const profileId = verify(raw);
  if (!profileId) return null;
  return getRepo().getProfileById(profileId);
}

/** Redirects to /login (or a fallback) when the session is missing or lacks role. */
export async function requireUser(roles?: UserRole[]): Promise<Profile> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) {
    // Send vendors to their area, everyone else to the admin dashboard.
    redirect(user.role === "vendor" ? "/vendor/dashboard" : "/dashboard");
  }
  return user;
}

export type SignInResult =
  | { ok: true; profile: Profile }
  | { ok: false; error: string };

export async function signIn(email: string, password: string): Promise<SignInResult> {
  if (hasSupabaseEnv()) {
    try {
      const { data, error } = await supabaseAnon().auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.user) return { ok: false, error: "Invalid email or password." };
      const profile = await getRepo().getProfileById(data.user.id);
      if (!profile) return { ok: false, error: "No profile is linked to this account." };
      return { ok: true, profile };
    } catch {
      return { ok: false, error: "Sign-in failed. Please try again." };
    }
  }

  const profile = await getRepo().authenticate(email, password);
  if (!profile) return { ok: false, error: "Invalid email or password." };
  return { ok: true, profile };
}
