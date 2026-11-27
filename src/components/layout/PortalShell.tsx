import Link from "next/link";
import { logout } from "@/lib/auth-actions";
import type { Profile } from "@/types/roles";

export function PortalShell({
  profile,
  area,
  children,
}: {
  profile: Profile;
  area: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-600 bg-ink-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="font-display text-2xl uppercase tracking-wider">
              VNC <span className="text-ember-500">Fitness</span>
            </Link>
            <span className="rounded-full border border-ink-600 px-3 py-1 text-xs uppercase tracking-widest text-bone-400">
              {area}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-bone-200 sm:inline">
              {profile.full_name} <span className="text-bone-400">({profile.role})</span>
            </span>
            <form action={logout}>
              <button type="submit" className="rounded-lg border border-ink-600 px-3 py-2 text-bone-200 transition hover:border-ember-500 hover:text-ember-400">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
    </div>
  );
}

export function StageNote({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink-600 bg-ink-900 p-8">
      <h1 className="font-display text-4xl uppercase tracking-wide">{title}</h1>
      <div className="mt-3 space-y-2 text-bone-200">{children}</div>
    </section>
  );
}
