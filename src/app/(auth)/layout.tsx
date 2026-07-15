import Link from "next/link";
import { LogoMark } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-[#0b0f17] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(600px circle at 20% 10%, rgba(249,98,42,0.28), transparent 45%), radial-gradient(700px circle at 90% 90%, rgba(59,130,246,0.18), transparent 45%)",
          }}
        />
        <Link href="/" className="relative flex items-center gap-2.5">
          <LogoMark />
          <span className="text-lg font-semibold tracking-tight text-white">Slingshot OS</span>
        </Link>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight text-white">
            Maintenance operations,
            <br />
            simplified.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-white/60">
            Scan a QR code, submit an issue in under a minute, and track every work order
            from request to completion — without the admin overhead.
          </p>
          <div className="mt-8 flex gap-6 text-white/50">
            <div>
              <div className="text-2xl font-semibold text-white">QR-first</div>
              <div className="text-sm">submission</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-white">Live</div>
              <div className="text-sm">status tracking</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-white">Multi-tenant</div>
              <div className="text-sm">by design</div>
            </div>
          </div>
        </div>
        <p className="relative text-xs text-white/40">© {new Date().getFullYear()} Slingshot Real Estate</p>
      </div>

      {/* Form panel */}
      <div className="relative flex flex-col">
        <div className="flex items-center justify-between p-5">
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <LogoMark className="h-7 w-7" />
            <span className="font-semibold text-foreground">Slingshot OS</span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-16">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
