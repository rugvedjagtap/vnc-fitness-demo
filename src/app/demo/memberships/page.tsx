"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { diffDays, formatDate, formatINR, memberStatus, todayStr, type MemberStatus } from "@/lib/demo/utils";
import type { Member, Plan } from "@/lib/demo/types";
import { RenewModal } from "@/components/demo/modals";
import { useFeedback } from "@/components/demo/feedback";
import { Card, EmptyState, Field, Modal, PageHeader, StatusBadge, btnDanger, btnGhost, btnPrimary, inputCls, tableWrap, td, th } from "@/components/demo/ui";

function PlanModal({ plan, onClose }: { plan?: Plan; onClose: () => void }) {
  const { addPlan, updatePlan } = useDemo();
  const { toast } = useFeedback();
  const [name, setName] = useState(plan?.name ?? "");
  const [days, setDays] = useState(String(plan?.durationDays ?? 30));
  const [price, setPrice] = useState(String(plan?.price ?? ""));
  const [desc, setDesc] = useState(plan?.description ?? "");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Enter a plan name.");
    if (!(Number(days) > 0)) return setError("Duration must be at least 1 day.");
    if (price === "" || Number(price) < 0) return setError("Enter a price (use 0 for free).");
    const body = { name: name.trim(), durationDays: Number(days), price: Number(price), description: desc.trim() };
    if (plan) { updatePlan(plan.id, body); toast("Plan updated."); } else { addPlan(body); toast("Plan added."); }
    onClose();
  }

  return (
    <Modal title={plan ? "Edit plan" : "Add plan"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Plan name"><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Duration (days)"><input type="number" min={1} value={days} onChange={(e) => setDays(e.target.value)} className={inputCls} /></Field>
          <Field label="Price (₹)" hint="Demo price. Set the real prices later."><input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} /></Field>
        </div>
        <Field label="Description (optional)"><input value={desc} onChange={(e) => setDesc(e.target.value)} className={inputCls} /></Field>
        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          <button type="submit" className={btnPrimary}>{plan ? "Save plan" : "Add plan"}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function MembershipsPage() {
  const { data, deletePlan } = useDemo();
  const { confirm, toast } = useFeedback();
  const [tab, setTab] = useState<"memberships" | "plans">("memberships");
  const [filter, setFilter] = useState<"all" | MemberStatus>("all");
  const [renewing, setRenewing] = useState<Member | null>(null);
  const [planModal, setPlanModal] = useState<Plan | "new" | null>(null);
  const today = todayStr();

  const rows = useMemo(
    () => data.members.filter((m) => filter === "all" || memberStatus(m, today) === filter).sort((a, b) => a.endDate.localeCompare(b.endDate)),
    [data.members, filter, today]
  );

  async function removePlan(p: Plan) {
    const ok = await confirm({ title: "Delete plan?", message: `Delete the "${p.name}" plan? This cannot be undone.` });
    if (!ok) return;
    const res = deletePlan(p.id);
    toast(res.message, res.ok ? "info" : "error");
  }

  const tabBtn = (id: typeof tab, label: string) => (
    <button onClick={() => setTab(id)} className={`rounded-lg px-4 py-2 text-sm transition ${tab === id ? "bg-ember-500 font-semibold text-ink-950" : "border border-ink-600 text-bone-200 hover:border-ember-500"}`}>{label}</button>
  );

  return (
    <>
      <PageHeader title="Memberships" subtitle="Validity, renewals and plan pricing" actions={tab === "plans" ? <button onClick={() => setPlanModal("new")} className={btnPrimary}>+ Add plan</button> : undefined} />
      <div className="mb-5 flex gap-2">{tabBtn("memberships", "Memberships")}{tabBtn("plans", "Plans")}</div>

      {tab === "memberships" ? (
        <>
          <div className="mb-4 max-w-xs">
            <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className={inputCls} aria-label="Filter memberships">
              <option value="all">All memberships</option><option value="active">Active</option><option value="expiring">Expiring soon</option><option value="expired">Expired</option><option value="inactive">Deactivated</option>
            </select>
          </div>
          {rows.length === 0 ? <EmptyState title="No memberships" text="Nothing matches this filter." /> : (
            <div className={tableWrap}>
              <table className="w-full text-sm">
                <thead><tr><th className={th}>Member</th><th className={th}>Plan</th><th className={th}>Start</th><th className={th}>Expiry</th><th className={th}>Status</th><th className={`${th} text-right`}>Action</th></tr></thead>
                <tbody>
                  {rows.map((m) => {
                    const left = diffDays(m.endDate, today);
                    return (
                      <tr key={m.id} className="border-t border-ink-700 hover:bg-ink-800/50">
                        <td className={td}>{m.name}</td>
                        <td className={td}>{data.plans.find((p) => p.id === m.planId)?.name ?? "—"}</td>
                        <td className={td}>{formatDate(m.startDate)}</td>
                        <td className={td}>{formatDate(m.endDate)}<p className="text-xs text-bone-400">{left >= 0 ? `${left} days left` : `${-left} days ago`}</p></td>
                        <td className={td}><StatusBadge status={memberStatus(m, today)} /></td>
                        <td className={`${td} text-right`}><button onClick={() => setRenewing(m)} className={btnPrimary}>Renew</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : data.plans.length === 0 ? (
        <EmptyState title="No plans yet" text="Add your first membership plan." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.plans.map((p) => {
            const count = data.members.filter((m) => m.planId === p.id).length;
            return (
              <Card key={p.id}>
                <p className="font-display text-2xl uppercase tracking-wide">{p.name}</p>
                <p className="mt-2 font-display text-4xl text-ember-400">{formatINR(p.price)}</p>
                <p className="text-sm text-bone-400">{p.durationDays} days · {count} member{count === 1 ? "" : "s"}</p>
                {p.description && <p className="mt-2 text-xs text-bone-400">{p.description}</p>}
                <div className="mt-4 flex gap-2">
                  <button onClick={() => setPlanModal(p)} className={btnGhost}>Edit</button>
                  <button onClick={() => removePlan(p)} className={btnDanger}>Delete</button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <p className="mt-4 text-xs text-bone-400">Plan prices shown are sample values for the demo. Real prices are set by the gym owner.</p>

      {renewing && <RenewModal member={renewing} onClose={() => setRenewing(null)} />}
      {planModal && <PlanModal plan={planModal === "new" ? undefined : planModal} onClose={() => setPlanModal(null)} />}
    </>
  );
}
