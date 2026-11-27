"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { revenueForMonth } from "@/lib/demo/selectors";
import { downloadCsv, formatDate, formatINR, todayStr } from "@/lib/demo/utils";
import { METHOD_LABEL, PaymentModal } from "@/components/demo/modals";
import { useFeedback } from "@/components/demo/feedback";
import { EmptyState, PageHeader, Pill, StatCard, btnDanger, btnGhost, btnPrimary, inputCls, tableWrap, td, th } from "@/components/demo/ui";

export default function PaymentsPage() {
  const { data, markPaid, deletePayment } = useDemo();
  const { confirm, toast } = useFeedback();
  const [status, setStatus] = useState<"all" | "paid" | "pending">("all");
  const [method, setMethod] = useState("all");
  const [month, setMonth] = useState("all");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const nameOf = (id: string) => data.members.find((m) => m.id === id)?.name ?? "Deleted member";
  const thisMonth = todayStr().slice(0, 7);

  const months = useMemo(() => Array.from(new Set(data.payments.map((p) => p.date.slice(0, 7)))).sort().reverse(), [data.payments]);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data.payments
      .filter((p) => (status === "all" || p.status === status) && (method === "all" || p.method === method) && (month === "all" || p.date.startsWith(month)) && (!needle || nameOf(p.memberId).toLowerCase().includes(needle)))
      .sort((a, b) => b.date.localeCompare(a.date));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.payments, data.members, status, method, month, q]);

  const received = data.payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const pending = data.payments.filter((p) => p.status === "pending");

  async function onMarkPaid(id: string) {
    const ok = await confirm({ title: "Mark as paid?", message: "This updates the demo record to Paid with today's date. No real money is collected.", confirmLabel: "Mark paid", danger: false });
    if (ok) { markPaid(id); toast("Marked as paid (demo)."); }
  }
  async function onDelete(id: string) {
    const ok = await confirm({ title: "Delete payment record?", message: "This removes the demo payment record and changes revenue totals." });
    if (ok) { deletePayment(id); toast("Payment record deleted.", "info"); }
  }
  function exportCsv() {
    downloadCsv("vnc-demo-payments.csv", [["Date", "Member", "Amount", "Method", "Status", "Note"], ...rows.map((p) => [p.date, nameOf(p.memberId), p.amount, METHOD_LABEL[p.method], p.status, p.note])]);
  }

  return (
    <>
      <PageHeader title="Payments" subtitle="Demo payment records. No real transactions." actions={<><button onClick={exportCsv} className={btnGhost}>Download CSV</button><button onClick={() => setAdding(true)} className={btnPrimary}>+ Record payment</button></>} />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="This month" value={formatINR(revenueForMonth(data.payments, thisMonth))} tone="ember" />
        <StatCard label="Total received" value={formatINR(received)} tone="good" />
        <StatCard label="Pending dues" value={formatINR(pending.reduce((s, p) => s + p.amount, 0))} sub={`${pending.length} pending`} tone="warn" />
        <StatCard label="Records" value={data.payments.length} />
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by member" className={inputCls} aria-label="Search payments" />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={inputCls} aria-label="Filter by status"><option value="all">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option></select>
        <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputCls} aria-label="Filter by method"><option value="all">All methods</option>{Object.entries(METHOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select value={month} onChange={(e) => setMonth(e.target.value)} className={inputCls} aria-label="Filter by month"><option value="all">All months</option>{months.map((m) => <option key={m} value={m}>{m}</option>)}</select>
      </div>

      {rows.length === 0 ? <EmptyState title="No payments found" text="Try changing the filters." /> : (
        <div className={tableWrap}>
          <table className="w-full text-sm">
            <thead><tr><th className={th}>Date</th><th className={th}>Member</th><th className={th}>Amount</th><th className={th}>Method</th><th className={th}>Status</th><th className={th}>Note</th><th className={`${th} text-right`}>Actions</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-t border-ink-700 hover:bg-ink-800/50">
                  <td className={td}>{formatDate(p.date)}</td>
                  <td className={td}>{nameOf(p.memberId)}</td>
                  <td className={`${td} font-medium`}>{formatINR(p.amount)}</td>
                  <td className={td}>{METHOD_LABEL[p.method]}</td>
                  <td className={td}><Pill tone={p.status === "paid" ? "good" : "warn"}>{p.status === "paid" ? "Paid" : "Pending"}</Pill></td>
                  <td className={`${td} text-bone-400`}>{p.note}</td>
                  <td className={`${td} text-right`}>
                    <div className="flex justify-end gap-2">
                      {p.status === "pending" && <button onClick={() => onMarkPaid(p.id)} className={btnGhost}>Mark paid</button>}
                      <button onClick={() => onDelete(p.id)} className={btnDanger}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding && <PaymentModal onClose={() => setAdding(false)} />}
    </>
  );
}
