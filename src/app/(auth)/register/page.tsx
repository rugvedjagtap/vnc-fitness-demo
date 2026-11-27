import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = { title: "Register | VNC Fitness" };

export default function RegisterPage() {
  return (
    <AuthShell title="Join VNC Fitness" subtitle="Create your member account.">
      <RegisterForm />
    </AuthShell>
  );
}
