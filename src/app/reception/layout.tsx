import { PortalShell } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";

export default async function ReceptionLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["admin", "reception"]);
  return <PortalShell profile={profile} area="Reception">{children}</PortalShell>;
}
