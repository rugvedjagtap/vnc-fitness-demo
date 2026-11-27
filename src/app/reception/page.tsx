import { StageNote } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";

export default async function ReceptionHome() {
  const profile = await requireRole(["admin", "reception"]);
  return (
    <StageNote title="Reception">
      <p>Signed in as {profile.full_name}. Route protection and your {profile.role} role are working.</p>
      <p className="text-bone-400">The rotating QR code and manual check-in are built in Stage 4.</p>
    </StageNote>
  );
}
