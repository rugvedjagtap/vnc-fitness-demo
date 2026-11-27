import { PortalShell } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["admin"]);
  return <PortalShell profile={profile} area="Admin">{children}</PortalShell>;
}
