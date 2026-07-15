import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/data";
import { AppShell } from "@/components/app/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["admin", "manager"]);
  const org = await getRepo().getOrganization(user.organizationId);

  return (
    <AppShell
      user={{ fullName: user.fullName, email: user.email, role: user.role }}
      orgName={org?.name ?? "Slingshot OS"}
    >
      {children}
    </AppShell>
  );
}
