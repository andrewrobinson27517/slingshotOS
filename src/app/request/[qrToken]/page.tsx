import type { Metadata } from "next";
import { QrCode } from "lucide-react";
import { getRepo } from "@/lib/data";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { RequestForm } from "./request-form";

export const metadata: Metadata = {
  title: "Submit a request",
  description: "Report a maintenance issue in under a minute.",
};

export default async function RequestPage({
  params,
}: {
  params: Promise<{ qrToken: string }>;
}) {
  const { qrToken } = await params;
  const repo = getRepo();
  const target = await repo.getPublicQrTarget(qrToken);

  if (!target) {
    return (
      <div className="min-h-dvh">
        <PublicHeader />
        <main className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2 text-muted">
            <QrCode className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">This QR code isn&apos;t active</h1>
          <p className="mt-2 text-sm text-muted">
            The code you scanned is invalid or has been deactivated. Please contact your property
            manager for assistance.
          </p>
          <Button href="/" variant="secondary" className="mt-6">
            Go to Slingshot OS
          </Button>
        </main>
      </div>
    );
  }

  const properties = await repo.listPublicPropertyOptions(target.organizationId);

  return (
    <div className="min-h-dvh pb-16">
      <PublicHeader />
      <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
        <div className="animate-fade-up">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Report a maintenance issue
          </h1>
          <p className="mt-1.5 text-[15px] text-muted">
            Tell us what&apos;s wrong — it takes less than a minute.
          </p>
        </div>

        <div className="mt-6">
          <RequestForm
            qrToken={target.qrToken}
            properties={properties}
            defaultPropertyId={target.propertyId}
            defaultUnitId={target.unitId ?? ""}
            qrLabel={target.label}
          />
        </div>
      </main>
    </div>
  );
}
