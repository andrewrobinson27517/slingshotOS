/**
 * Repository selector.
 *
 * Returns the Supabase-backed repository when Supabase env vars are present,
 * otherwise the seeded in-memory repository. All app code imports `getRepo()`
 * from here and never touches a concrete adapter directly.
 */

import "server-only";
import type { DataRepository } from "./repository";
import { InMemoryRepository } from "./memory-repository";
import { hasSupabaseEnv } from "./supabase-client";

let instance: DataRepository | null = null;

export function getRepo(): DataRepository {
  if (!instance) {
    if (hasSupabaseEnv()) {
      // Lazy require so the Supabase client is only constructed when configured.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { SupabaseRepository } = require("./supabase-repository");
      instance = new SupabaseRepository();
    } else {
      instance = new InMemoryRepository();
    }
  }
  return instance!;
}

export type { DataRepository } from "./repository";
