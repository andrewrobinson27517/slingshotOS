import { ArrowRight, QrCode, Bell, LayoutDashboard, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: QrCode, title: "Scan", body: "A tenant scans the QR code in their suite or common area." },
  { icon: ArrowRight, title: "Submit", body: "The form opens pre-filled. They describe the issue in under a minute." },
  { icon: Bell, title: "Track", body: "They follow live progress like a pizza tracker — no login required." },
];

const FEATURES = [
  { icon: LayoutDashboard, title: "Fast admin workflow", body: "Triage, assign vendors, and update status from one clean dashboard." },
  { icon: Bell, title: "Automatic updates", body: "Email notifications keep tenants informed at every step. Text is Twilio-ready." },
  { icon: ShieldCheck, title: "Multi-tenant & secure", body: "Row-level security isolates every organization. Public links use unguessable tokens." },
];

export default function Home() {
  return (
    <div className="min-h-dvh">
      <PublicHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 -z-10 opacity-60"
            style={{
              background:
                "radial-gradient(600px circle at 50% -10%, rgba(249,98,42,0.16), transparent 55%)",
            }}
          />
          <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:py-28">
            <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" /> QR-driven maintenance operations
            </div>
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Maintenance, <span className="text-brand">simplified.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-lg text-muted">
              Let anyone scan a QR code, submit a maintenance issue in under a minute, and track it
              clearly — without creating extra admin work.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="/request/qr390slingshot" size="lg">
                Try the tenant flow <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href="/login" size="lg" variant="secondary">
                Admin sign in
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted">Scan. Submit. Track.</p>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-4xl px-4 py-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <div
                key={s.title}
                className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-700/15 dark:text-brand">
                  <s.icon className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-4xl px-4 py-12">
          <div className="grid gap-4 sm:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-border bg-surface p-6">
                <f.icon className="h-6 w-6 text-brand" strokeWidth={1.75} />
                <h3 className="mt-3 font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1 text-sm text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-4xl px-4 pb-24">
          <div className="overflow-hidden rounded-3xl border border-border bg-[#0b0f17] px-8 py-14 text-center">
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">
              Ready to close the work order gap?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-white/60">
              Explore the full platform — dashboard, work orders, properties, vendors, and QR code
              management.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="/login" size="lg">
                Open the dashboard <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                href="/track/trk390hvac001"
                size="lg"
                variant="outline"
                className="border-white/20 bg-transparent text-white hover:bg-white/10"
              >
                See a live tracker
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-4 py-8 text-sm text-muted sm:flex-row">
          <span>© {new Date().getFullYear()} Slingshot Real Estate</span>
          <span>Slingshot OS · Modern Maintenance Operations</span>
        </div>
      </footer>
    </div>
  );
}
