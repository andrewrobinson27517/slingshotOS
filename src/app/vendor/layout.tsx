import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { logoutAction } from "@/app/(auth)/actions";
import { LogoMark } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Avatar } from "@/components/ui/misc";
import { LogOut } from "lucide-react";

export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["vendor"]);
  const vendor = user.vendorId ? await getRepo().getVendor(user.vendorId) : null;

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/vendor/dashboard" className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8" />
            <div className="leading-tight">
              <div className="text-sm font-semibold text-foreground">Slingshot OS</div>
              <div className="text-xs text-muted">Vendor portal</div>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2.5 rounded-lg border border-border px-3 py-1.5 sm:flex">
              <Avatar name={vendor?.companyName ?? user.fullName} className="h-7 w-7" />
              <div className="leading-tight">
                <div className="text-sm font-medium text-foreground">
                  {vendor?.companyName ?? user.fullName}
                </div>
                <div className="text-xs text-muted">{user.fullName}</div>
              </div>
            </div>
            <ThemeToggle />
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Sign out"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
