import Link from "next/link";

// Temporary landing page. The full public website is built in Stage 3.
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-6xl uppercase tracking-wide sm:text-8xl">
        VNC <span className="text-ember-500">Fitness</span>
      </h1>
      <p className="mt-3 text-bone-400">Unisex Gym · CIDCO, Nashik</p>
      <Link href="/demo" className="mt-8 rounded-lg border border-amber-500/50 bg-amber-500/10 px-6 py-3 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/20">
        Open the gym management DEMO →
      </Link>
      <div className="mt-4 flex gap-3">
        <Link href="/login" className="rounded-lg bg-ember-500 px-6 py-3 font-semibold text-ink-950 transition hover:bg-ember-400">
          Log in
        </Link>
        <Link href="/register" className="rounded-lg border border-ink-600 px-6 py-3 transition hover:border-ember-500">
          Register
        </Link>
      </div>
    </main>
  );
}
