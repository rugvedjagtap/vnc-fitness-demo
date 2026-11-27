import Link from "next/link";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 block text-center font-display text-3xl uppercase tracking-wider">
          VNC <span className="text-ember-500">Fitness</span>
        </Link>
        <div className="rounded-2xl border border-ink-600 bg-ink-900 p-8">
          <h1 className="font-display text-3xl uppercase tracking-wide">{title}</h1>
          <p className="mt-1 text-sm text-bone-400">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}

export const inputClass =
  "w-full rounded-lg border border-ink-600 bg-ink-800 px-4 py-3 text-bone-50 placeholder:text-bone-400/60 outline-none transition focus:border-ember-500 focus:ring-1 focus:ring-ember-500";

export const buttonClass =
  "w-full rounded-lg bg-ember-500 px-4 py-3 font-semibold text-ink-950 transition hover:bg-ember-400 disabled:cursor-not-allowed disabled:opacity-60";
