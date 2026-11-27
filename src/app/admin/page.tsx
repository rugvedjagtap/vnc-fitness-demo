import { StageNote } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";

export default async function AdminHome() {
  const profile = await requireRole(["admin"]);
  return (
    <StageNote title="Admin dashboard">
      <p>Signed in as {profile.full_name}. Route protection and your admin role are working.</p>
      <p className="text-bone-400">The dashboard itself (members, plans, payments, reports) is built in Stage 5.</p>
    </StageNote>
  );
}
