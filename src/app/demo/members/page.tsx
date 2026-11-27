"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { formatDate, memberStatus, todayStr, diffDays, type MemberStatus } from "@/lib/demo/utils";
import type { Member } from "@/lib/demo/types";
import { MemberFormModal, RenewModal } from "@/components/demo/modals";
import { useFeedback } from "@/components/demo/feedback";
import { EmptyState, PageHeader, StatusBadge, btnDanger, btnGhost, btnPrimary, inputCls, tableWrap, td, th } from "@/components/demo/ui";

export default function MembersPage() {
  const { data, deleteMember } = useDemo();
  const { confirm, toast } = useFeedback();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | MemberStatus>("all");
  const [planId, setPlanId] = useState("all");
  const [trainerId, setTrainerId] = useState("all");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [renewing, setRenewing] = useState<Member | null>(null);
  const today = todayStr();

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data.members.filter((m) => {
      if (needle && !(`${m.name} ${m.phone} ${m.email}`.toLowerCase().includes(needle))) return false;
      if (status !== "all" && memberStatus(m, today) !== status) return false;
      if (planId !== "all" && m.planId !== planId) return false;
      if (trainerId === "none" ? m.trainerId !== "" : trainerId !== "all" && m.trainerId !== trainerId) return false;
      return true;
    });
  }, [data.members, q, status, planId, trainerId, today]);

  async function remove(m: Member) {
    const ok = await confirm({
      title: "Delete member?",
      message: `${m.name} and all their demo payments and attendance records will be removed. This cannot be undone.`,
    });
    if (ok) {
      deleteMember(m.id);
      toast(`${m.name} deleted.`, "info");
    }
  }

  const plan = (id: string) => data.plans.find((p) => p.id === id)?.name ?? "—";
  const trainer = (id: string) => data.trainers.find((t) => t.id === id)?.name ?? "Not assigned";

  return (
    <>
      <PageHeader title="Members" subtitle={`${rows.length} of ${data.members.length} shown`} actions={<button onClick={() => setAdding(true)} className={btnPrimary}>+ Add member</button>} />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or email" className={`${inputCls} lg:col-span-1`} aria-label="Search members" />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={inputCls} aria-label="Filter by status">
          <option value="all">All statuses</option><option value="active">Active</option><option value="expiring">Expiring soon</option><option value="expired">Expired</option><option value="inactive">Deactivated</option>
        </select>
        <select value={planId} onChange={(e) => setPlanId(e.target.value)} className={inputCls} aria-label="Filter by plan">
          <option value="all">All plans</option>
          {data.plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={trainerId} onChange={(e) => setTrainerId(e.target.value)} className={inputCls} aria-label="Filter by trainer">
          <option value="all">All trainers</option><option value="none">Not assigned</option>
          {data.trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No members found" text="Try clearing the search or filters." />
      ) : (
        <div className={tableWrap}>
          <table className="w-full text-sm">
            <thead><tr><th className={th}>Member</th><th className={th}>Plan</th><th className={th}>Trainer</th><th className={th}>Expiry</th><th className={th}>Status</th><th className={`${th} text-right`}>Actions</th></tr></thead>
            <tbody>
              {rows.map((m) => {
                const st = memberStatus(m, today);
                const left = diffDays(m.endDate, today);
                return (
                  <tr key={m.id} className="border-t border-ink-700 hover:bg-ink-800/50">
                    <td className={td}><p className="font-medium">{m.name}</p><p className="text-xs text-bone-400">{m.phone}</p></td>
                    <td className={td}>{plan(m.planId)}</td>
                    <td className={`${td} text-bone-200`}>{trainer(m.trainerId)}</td>
                    <td className={td}>{formatDate(m.endDate)}<p className="text-xs text-bone-400">{left >= 0 ? `${left} days left` : `${-left} days ago`}</p></td>
                    <td className={td}><StatusBadge status={st} /></td>
                    <td className={`${td} text-right`}>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setRenewing(m)} className={btnGhost}>Renew</button>
                        <button onClick={() => setEditing(m)} className={btnGhost}>Edit</button>
                        <button onClick={() => remove(m)} className={btnDanger} aria-label={`Delete ${m.name}`}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {adding && <MemberFormModal onClose={() => setAdding(false)} />}
      {editing && <MemberFormModal member={editing} onClose={() => setEditing(null)} />}
      {renewing && <RenewModal member={renewing} onClose={() => setRenewing(null)} />}
    </>
  );
}
