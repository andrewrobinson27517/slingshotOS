import type { Metadata } from "next";
import { headers } from "next/headers";
import { Download, ExternalLink, QrCode as QrIcon } from "lucide-react";
import QRCode from "qrcode";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/misc";
import { CopyLinkButton } from "@/app/work-order-confirmation/copy-link";
import { SubmitButton } from "@/components/app/submit-button";
import { toggleQrCodeAction } from "@/app/(app)/actions";
import { NewQrButton } from "./new-qr";

export const metadata: Metadata = { title: "QR Codes" };
export const dynamic = "force-dynamic";

async function baseUrl(): Promise<string> {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  return `${proto}://${host}`;
}

export default async function QrCodesPage() {
  const user = await requireUser(["admin", "manager"]);
  const repo = getRepo();
  const [codes, properties, units] = await Promise.all([
    repo.listQrCodes(user.organizationId),
    repo.listProperties(user.organizationId),
    repo.listUnits(user.organizationId),
  ]);
  const base = await baseUrl();

  const propName = (id: string) => properties.find((p) => p.id === id)?.name ?? "—";
  const unitName = (id?: string | null) =>
    id ? units.find((u) => u.id === id)?.name ?? null : null;

  const cards = await Promise.all(
    codes.map(async (c) => {
      const path = `/request/${c.qrToken}`;
      const url = `${base}${path}`;
      const dataUrl = await QRCode.toDataURL(url, {
        margin: 1,
        width: 320,
        color: { dark: "#0f172a", light: "#ffffff" },
      });
      return { code: c, path, dataUrl };
    }),
  );

  return (
    <div>
      <PageHeader
        title="QR Codes"
        description="Print and place these codes so anyone can submit a request in seconds."
        action={
          <NewQrButton
            properties={properties.map((p) => ({ id: p.id, name: p.name }))}
            units={units.map((u) => ({ id: u.id, name: u.name, propertyId: u.propertyId }))}
          />
        }
      />

      {codes.length === 0 ? (
        <EmptyState
          icon={<QrIcon className="h-6 w-6" />}
          title="No QR codes yet"
          description="Generate a code for a unit, common area, or building system."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ code, path, dataUrl }) => (
            <Card key={code.id}>
              <CardBody className="flex flex-col">
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{code.label}</p>
                    <p className="truncate text-xs text-muted">
                      {propName(code.propertyId)}
                      {unitName(code.unitId) ? ` · ${unitName(code.unitId)}` : ""}
                    </p>
                  </div>
                  <Badge tone={code.active ? "success" : "muted"}>
                    {code.active ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="mx-auto my-4 rounded-xl border border-border bg-white p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={dataUrl} alt={`QR code for ${code.label}`} className="h-36 w-36" />
                </div>

                <code className="mb-3 truncate rounded-lg bg-surface-2 px-2.5 py-1.5 text-center text-xs text-muted">
                  {path}
                </code>

                <div className="mt-auto flex flex-wrap items-center gap-2">
                  <CopyLinkButton path={path} />
                  <a
                    href={dataUrl}
                    download={`slingshot-qr-${code.qrToken}.png`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-surface-2 px-4 text-sm font-medium text-foreground hover:bg-surface-3"
                  >
                    <Download className="h-4 w-4" /> PNG
                  </a>
                  <a
                    href={path}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-muted hover:text-foreground"
                  >
                    <ExternalLink className="h-4 w-4" /> Open
                  </a>
                  <form action={toggleQrCodeAction} className="ml-auto">
                    <input type="hidden" name="id" value={code.id} />
                    <input type="hidden" name="active" value={String(code.active)} />
                    <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                      {code.active ? "Deactivate" : "Activate"}
                    </SubmitButton>
                  </form>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
