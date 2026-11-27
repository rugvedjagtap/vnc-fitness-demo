import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = { title: "Log in | VNC Fitness" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <AuthShell title="Member login" subtitle="Log in to see your membership and check in.">
      {error === "confirmation" && (
        <p role="alert" className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          That confirmation link is invalid or has expired. Try registering again or log in.
        </p>
      )}
      <LoginForm next={next} />
    </AuthShell>
  );
}
