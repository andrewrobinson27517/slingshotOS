import type { Metadata } from "next";
import { Building2, Database, Mail, MessageSquare, ShieldCheck, User } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DetailRow } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser(["admin", "manager"]);
  const repo = getRepo();
  const org = await repo.getOrganization(user.organizationId);

  const dataBackend = repo.backend === "supabase" ? "Supabase (Postgres)" : "In-memory (demo)";
  const emailConfigured = Boolean(process.env.RESEND_API_KEY);

  return (
    <div>
      <PageHeader title="Settings" description="Workspace, account, and integration configuration." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardBody>
            <CardTitle className="mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted" /> Organization
            </CardTitle>
            <dl className="divide-y divide-border">
              <DetailRow label="Name">{org?.name ?? "—"}</DetailRow>
              <DetailRow label="Workspace slug">{org?.slug ?? "—"}</DetailRow>
              <DetailRow label="Plan">
                <Badge tone="brand">MVP</Badge>
              </DetailRow>
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <CardTitle className="mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-muted" /> Your account
            </CardTitle>
            <dl className="divide-y divide-border">
              <DetailRow label="Name">{user.fullName}</DetailRow>
              <DetailRow label="Email">{user.email}</DetailRow>
              <DetailRow label="Role">
                <span className="capitalize">{user.role}</span>
              </DetailRow>
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <CardTitle className="mb-4 flex items-center gap-2">
              <Database className="h-4 w-4 text-muted" /> Data backend
            </CardTitle>
            <div className="flex items-center justify-between rounded-lg bg-surface-2 p-4">
              <div>
                <p className="text-sm font-medium text-foreground">{dataBackend}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {repo.backend === "supabase"
                    ? "Row-level security isolates each organization."
                    : "Set Supabase env vars to switch to a persistent Postgres backend."}
                </p>
              </div>
              <Badge tone={repo.backend === "supabase" ? "success" : "warning"}>
                {repo.backend === "supabase" ? "Live" : "Demo"}
              </Badge>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <CardTitle className="mb-4 flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted" /> Notifications
            </CardTitle>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-surface-2 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-muted" />
                  <span className="text-sm text-foreground">Email (Resend)</span>
                </div>
                <Badge tone={emailConfigured ? "success" : "warning"}>
                  {emailConfigured ? "Configured" : "Console fallback"}
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-surface-2 p-3.5">
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="h-4 w-4 text-muted" />
                  <span className="text-sm text-foreground">Text / SMS (Twilio)</span>
                </div>
                <Badge tone="muted">Coming soon</Badge>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardBody>
            <CardTitle className="mb-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-muted" /> Security
            </CardTitle>
            <ul className="space-y-2 text-sm text-muted">
              <li>• Public request and tracking pages use unguessable random tokens — internal IDs are never exposed.</li>
              <li>• Vendors can only see the work orders assigned to them.</li>
              <li>• Sessions are stored in signed, httpOnly cookies.</li>
              <li>• With Supabase enabled, row-level security enforces per-organization isolation at the database.</li>
            </ul>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
