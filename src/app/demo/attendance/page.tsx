"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useDemo } from "@/lib/demo/store";
import { addDays, downloadCsv, formatDate, memberStatus, STATUS_LABEL, todayStr } from "@/lib/demo/utils";
import { useFeedback } from "@/components/demo/feedback";
import { EmptyState, Field, Modal, PageHeader, Pill, StatCard, btnDanger, btnGhost, btnPrimary, inputCls, tableWrap, td, th } from "@/components/demo/ui";

function ManualModal({ onClose }: { onClose: () => void }) {
  const { data, checkIn } = useDemo();
  const { confirm, toast } = useFeedback();
  const today = todayStr();
  const checked = new Set(data.attendance.filter((a) => a.date === today).map((a) => a.memberId));
  const options = data.members.filter((m) => m.active && !checked.has(m.id));
  const [id, setId] = useState(options[0]?.id ?? "");
  const [q, setQ] = useState("");
  const shown = options.filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase()));
  // If the chosen member is filtered out by the search, fall back to the first match.
  const effectiveId = shown.some((m) => m.id === id) ? id : shown[0]?.id ?? "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!effectiveId) return;
    let res = checkIn(effectiveId, "manual");
    if (!res.ok && res.code === "membership_expired") {
      const ok = await confirm({ title: "Membership expired", message: `${res.message} Check in anyway as a reception override?`, confirmLabel: "Check in anyway", danger: false });
      if (!ok) return;
      res = checkIn(effectiveId, "manual", { force: true });
    }
    toast(res.message, res.ok ? "success" : "error");
    if (res.ok) onClose();
  }

  return (
    <Modal title="Manual check-in" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-xs text-bone-400">Records attendance for today ({formatDate(today)}). Members already checked in are hidden.</p>
        <Field label="Find member"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name" className={inputCls} autoFocus /></Field>
        <Field label="Member">
          <select value={effectiveId} onChange={(e) => setId(e.target.value)} className={inputCls} size={Math.min(6, Math.max(shown.length, 2))}>
            {shown.map((m) => <option key={m.id} value={m.id}>{m.name} · {STATUS_LABEL[memberStatus(m, today)]}</option>)}
          </select>
        </Field>
        {shown.length === 0 && <p className="text-sm text-bone-400">No matching members left to check in.</p>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          <button type="submit" disabled={shown.length === 0} className={btnPrimary}>Check in</button>
        </div>
      </form>
    </Modal>
  );
}

export default function AttendancePage() {
  const { data, deleteAttendance } = useDemo();
  const { confirm, toast } = useFeedback();
  const today = todayStr();
  const [date, setDate] = useState(today);
  const [manual, setManual] = useState(false);
  const nameOf = (id: string) => data.members.find((m) => m.id === id)?.name ?? "Deleted member";

  const rows = useMemo(() => data.attendance.filter((a) => a.date === date).sort((a, b) => b.time.localeCompare(a.time)), [data.attendance, date]);
  const qr = rows.filter((r) => r.source === "qr").length;
  const countSince = (days: number) => data.attendance.filter((a) => a.date >= addDays(today, -(days - 1)) && a.date <= today).length;

  async function remove(id: string) {
    const ok = await confirm({ title: "Delete attendance record?", message: "The member will be able to check in again for that day." });
    if (ok) { deleteAttendance(id); toast("Attendance record deleted.", "info"); }
  }
  const csvRows = (list: typeof rows) => list.map((a) => [a.date, a.time, nameOf(a.memberId), a.source === "qr" ? "QR (demo)" : "Manual"]);
  const head = ["Date", "Time", "Member", "Source"];

  return (
    <>
      <PageHeader
        title="Attendance"
        subtitle="Daily check-ins, QR and manual"
        actions={<>
          <Link href="/demo/qr" className={btnGhost}>QR check-in demo</Link>
          <button onClick={() => setManual(true)} className={btnPrimary}>+ Manual check-in</button>
        </>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label={date === today ? "Today" : formatDate(date)} value={rows.length} sub={`${qr} QR · ${rows.length - qr} manual`} tone="ember" />
        <StatCard label="Last 7 days" value={countSince(7)} sub="total check-ins" />
        <StatCard label="Last 30 days" value={countSince(30)} sub="total check-ins" />
        <StatCard label="Avg per day (7d)" value={(countSince(7) / 7).toFixed(1)} />
        <StatCard label="All records" value={data.attendance.length} />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button onClick={() => setDate(addDays(date, -1))} className={btnGhost} aria-label="Previous day">←</button>
        <input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} className={`${inputCls} max-w-[11rem]`} aria-label="Attendance date" />
        <button onClick={() => setDate(addDays(date, 1))} disabled={date >= today} className={btnGhost} aria-label="Next day">→</button>
        <button onClick={() => setDate(today)} className={btnGhost}>Today</button>
        <span className="flex-1" />
        <button onClick={() => downloadCsv(`vnc-demo-attendance-${date}.csv`, [head, ...csvRows(rows)])} className={btnGhost}>Download this day</button>
        <button onClick={() => downloadCsv("vnc-demo-attendance-all.csv", [head, ...csvRows([...data.attendance].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)))])} className={btnGhost}>Download full history</button>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No check-ins for this day" text={date === today ? "Members appear here after QR or manual check-in." : "No attendance was recorded on this date."} />
      ) : (
        <div className={tableWrap}>
          <table className="w-full text-sm">
            <thead><tr><th className={th}>Time</th><th className={th}>Member</th><th className={th}>Source</th><th className={`${th} text-right`}>Action</th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-t border-ink-700 hover:bg-ink-800/50">
                  <td className={td}>{a.time}</td>
                  <td className={td}>{nameOf(a.memberId)}</td>
                  <td className={td}><Pill tone={a.source === "qr" ? "ember" : "neutral"}>{a.source === "qr" ? "QR (demo)" : "Manual"}</Pill></td>
                  <td className={`${td} text-right`}><button onClick={() => remove(a.id)} className={btnDanger}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {manual && <ManualModal onClose={() => setManual(false)} />}
    </>
  );
}
