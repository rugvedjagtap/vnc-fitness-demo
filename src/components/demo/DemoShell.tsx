"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { useFeedback } from "@/components/demo/feedback";
import { btnGhost } from "@/components/demo/ui";

const NAV: { href: string; label: string; icon: string }[] = [
  { href: "/demo", label: "Dashboard", icon: "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z" },
  { href: "/demo/members", label: "Members", icon: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0112 0v1M17 11a3 3 0 100-6M18 14a5 5 0 014 5v2" },
  { href: "/demo/memberships", label: "Memberships", icon: "M3 7h18v4a2 2 0 000 4v4H3v-4a2 2 0 000-4zM9 7v12" },
  { href: "/demo/payments", label: "Payments", icon: "M3 6h18v12H3zM3 10h18M7 15h3" },
  { href: "/demo/attendance", label: "Attendance", icon: "M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" },
  { href: "/demo/qr", label: "QR check-in", icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14h2v2M14 19h2v2M19 19h2v2" },
  { href: "/demo/trainers", label: "Trainers", icon: "M2 9v6M5 7v10M19 7v10M22 9v6M5 12h14" },
  { href: "/demo/enquiries", label: "Enquiries", icon: "M4 5h16v11H9l-5 4z" },
  { href: "/demo/analytics", label: "Analytics", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function DemoShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { ready, resetDemo } = useDemo();
  const { confirm, toast } = useFeedback();
  const [open, setOpen] = useState(false);

  async function reset() {
    const ok = await confirm({
      title: "Reset demo data?",
      message: "This erases every change you made and restores the original sample data.",
      confirmLabel: "Reset",
    });
    if (ok) {
      resetDemo();
      toast("Demo data reset to the original sample data.", "info");
    }
  }

  const isActive = (href: string) => (href === "/demo" ? pathname === "/demo" : pathname.startsWith(href));

  const nav = (
    <nav className="flex flex-col gap-1 p-3">
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive(n.href) ? "bg-ember-500/15 text-ember-400" : "text-bone-200 hover:bg-ink-800"}`}
        >
          <Icon d={n.icon} />
          {n.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-40 border-b border-amber-500/40 bg-amber-500/15 px-4 py-2 text-center text-xs text-amber-200">
        <strong className="tracking-widest">DEMO MODE</strong> · Sample data saved only in this browser · Payments and QR scans are simulated, nothing is real
      </div>
      <div className="flex">
        <aside className="sticky top-[33px] hidden h-[calc(100vh-33px)] w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-ink-600 bg-ink-900 lg:flex">
          <div>
            <Link href="/demo" className="block px-6 py-5 font-display text-2xl uppercase tracking-wider">
              VNC <span className="text-ember-500">Fitness</span>
              <span className="mt-0.5 block font-sans text-[10px] normal-case tracking-widest text-bone-400">GYM MANAGEMENT · DEMO</span>
            </Link>
            {nav}
          </div>
          <div className="space-y-2 p-3">
            <button onClick={reset} className={`${btnGhost} w-full`}>Reset demo data</button>
            <Link href="/" className={`${btnGhost} w-full`}>Exit demo</Link>
          </div>
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
            <aside className="relative h-full w-64 overflow-y-auto bg-ink-900">
              <div className="flex items-center justify-between px-6 py-5">
                <span className="font-display text-2xl uppercase tracking-wider">VNC <span className="text-ember-500">Fitness</span></span>
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-bone-400">✕</button>
              </div>
              {nav}
              <div className="space-y-2 p-3">
                <button onClick={() => { setOpen(false); reset(); }} className={`${btnGhost} w-full`}>Reset demo data</button>
                <Link href="/" className={`${btnGhost} w-full`}>Exit demo</Link>
              </div>
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <header className="flex items-center gap-3 border-b border-ink-600 bg-ink-900 px-4 py-3 lg:hidden">
            <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg border border-ink-600 px-3 py-2 text-sm">☰ Menu</button>
            <span className="font-display text-xl uppercase tracking-wider">VNC <span className="text-ember-500">Fitness</span></span>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-8">
            {ready ? children : <p className="py-24 text-center text-bone-400">Loading demo data…</p>}
          </main>
        </div>
      </div>
    </div>
  );
}
