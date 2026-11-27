import { StageNote } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";

export default async function MemberHome() {
  const profile = await requireRole(["member"]);
  return (
    <StageNote title="My dashboard">
      <p>Welcome, {profile.full_name}. Your member account is working.</p>
      <p className="text-bone-400">Membership details, attendance and the QR scanner are built in Stages 4 and 6.</p>
    </StageNote>
  );
}
