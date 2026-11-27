"use client";

import { useEffect } from "react";
import { STATUS_LABEL, type MemberStatus } from "@/lib/demo/utils";

export const inputCls =
  "w-full rounded-lg border border-ink-600 bg-ink-800 px-3 py-2.5 text-sm text-bone-50 placeholder:text-bone-400/60 outline-none transition focus:border-ember-500 focus:ring-1 focus:ring-ember-500";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-ember-500 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-ember-400 disabled:cursor-not-allowed disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-ink-600 px-3 py-2 text-sm text-bone-200 transition hover:border-ember-500 hover:text-ember-400 disabled:opacity-50";
export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-300 transition hover:bg-red-500/10";
export const tableWrap = "overflow-x-auto rounded-2xl border border-ink-600 bg-ink-900";
export const th = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-bone-400 whitespace-nowrap";
export const td = "px-4 py-3 align-middle";

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`my-8 w-full ${wide ? "max-w-2xl" : "max-w-lg"} rounded-2xl border border-ink-600 bg-ink-900 shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-ink-700 px-6 py-4">
          <h2 className="font-display text-2xl uppercase tracking-wide">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg px-2 py-1 text-bone-400 hover:text-bone-50">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-bone-400">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-bone-400">{hint}</span>}
    </label>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl uppercase tracking-wide">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-bone-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, sub, tone }: { label: string; value: string | number; sub?: string; tone?: "ember" | "warn" | "good" }) {
  const color = tone === "warn" ? "text-amber-300" : tone === "good" ? "text-emerald-300" : tone === "ember" ? "text-ember-400" : "text-bone-50";
  return (
    <div className="rounded-2xl border border-ink-600 bg-ink-900 p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-bone-400">{label}</p>
      <p className={`mt-2 font-display text-4xl tracking-wide ${color}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-bone-400">{sub}</p>}
    </div>
  );
}

export function Card({ title, action, children }: { title?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink-600 bg-ink-900 p-5">
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-display text-xl uppercase tracking-wide">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const STATUS_STYLE: Record<MemberStatus, string> = {
  active: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  expiring: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  expired: "border-red-500/40 bg-red-500/10 text-red-300",
  inactive: "border-ink-600 bg-ink-800 text-bone-400",
};

export function StatusBadge({ status }: { status: MemberStatus }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "ember" }) {
  const map = {
    neutral: "border-ink-600 bg-ink-800 text-bone-200",
    good: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    warn: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    bad: "border-red-500/40 bg-red-500/10 text-red-300",
    ember: "border-ember-500/40 bg-ember-500/10 text-ember-400",
  };
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${map[tone]}`}>{children}</span>;
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink-600 px-6 py-12 text-center">
      <p className="font-display text-2xl uppercase tracking-wide text-bone-200">{title}</p>
      {text && <p className="mt-1 text-sm text-bone-400">{text}</p>}
    </div>
  );
}
