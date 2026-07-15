/**
 * Supabase client factories.
 *
 * - `supabaseAdmin()` uses the service-role key and bypasses RLS. It is used
 *   ONLY on the server (server actions / route handlers) after we have already
 *   authorized the caller. Never import this into a client component.
 * - `supabaseAnon()` uses the anon key and respects RLS — suitable for public
 *   token-scoped reads if you later move those to the client.
 *
 * Presence of the env vars is what activates the Supabase backend (see index.ts).
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

let adminClient: SupabaseClient | null = null;

export function supabaseAdmin(): SupabaseClient {
  if (!adminClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Supabase env vars are not configured.");
    adminClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return adminClient;
}

export function supabaseAnon(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase env vars are not configured.");
  return createClient(url, key, { auth: { persistSession: false } });
}
