import { PortalShell } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["member"]);
  return <PortalShell profile={profile} area="Member">{children}</PortalShell>;
}
