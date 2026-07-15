"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { Select } from "@/components/ui/field";
import { CATEGORIES, INTERNAL_STATUSES, PRIORITIES } from "@/lib/domain/constants";
import { cn } from "@/lib/utils";

export function FilterBar({
  properties,
  vendors,
}: {
  properties: { id: string; name: string }[];
  vendors: { id: string; name: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(sp.get("search") ?? "");

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(sp.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`);
      });
    },
    [sp, pathname, router],
  );

  const hasFilters = ["property", "category", "priority", "status", "vendor", "search"].some(
    (k) => sp.get(k),
  );

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] transition-opacity",
        isPending && "opacity-70",
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              update("search", e.target.value);
            }}
            placeholder="Search by number, description, or submitter…"
            className="w-full rounded-lg border border-border bg-surface-2 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <Select
            value={sp.get("property") ?? ""}
            onChange={(e) => update("property", e.target.value)}
            aria-label="Filter by property"
          >
            <option value="">All properties</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Select
            value={sp.get("category") ?? ""}
            onChange={(e) => update("category", e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
          <Select
            value={sp.get("priority") ?? ""}
            onChange={(e) => update("priority", e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
          <Select
            value={sp.get("status") ?? ""}
            onChange={(e) => update("status", e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {INTERNAL_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
          <Select
            value={sp.get("vendor") ?? ""}
            onChange={(e) => update("vendor", e.target.value)}
            aria-label="Filter by vendor"
          >
            <option value="">All vendors</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </Select>
        </div>
        {hasFilters && (
          <button
            onClick={() => {
              setSearch("");
              startTransition(() => router.replace(pathname));
            }}
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
