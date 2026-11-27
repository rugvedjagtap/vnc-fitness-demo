"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { absentMembers, attendanceByDay, summarize } from "@/lib/demo/selectors";
import { diffDays, formatDate, formatINR, memberStatus, todayStr } from "@/lib/demo/utils";
import type { Member } from "@/lib/demo/types";
import { BarChart } from "@/components/demo/charts";
import { RenewModal } from "@/components/demo/modals";
import { Card, EmptyState, PageHeader, StatCard, btnGhost, btnPrimary } from "@/components/demo/ui";

export default function DashboardPage() {
  const { data } = useDemo();
  const [renewing, setRenewing] = useState<Member | null>(null);
  const today = todayStr();
  const s = useMemo(() => summarize(data), [data]);
  const name = (id: string) => data.members.find((m) => m.id === id)?.name ?? "Deleted member";

  const expiring = data.members
    .filter((m) => memberStatus(m, today) === "expiring")
    .sort((a, b) => a.endDate.localeCompare(b.endDate));
  const absent7 = absentMembers(data, 7).slice(0, 6);
  const recentPayments = [...data.payments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const todayList = data.attendance.filter((a) => a.date === today).sort((a, b) => b.time.localeCompare(a.time)).slice(0, 6);
  const trend = attendanceByDay(data.attendance, 7);
  const revChange = s.prevMonthRevenue > 0 ? Math.round(((s.monthRevenue - s.prevMonthRevenue) / s.prevMonthRevenue) * 100) : null;

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`Overview for ${formatDate(today)}`}
        actions={<>
          <Link href="/demo/members" className={btnGhost}>Manage members</Link>
          <Link href="/demo/attendance" className={btnPrimary}>Mark attendance</Link>
        </>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total members" value={s.total} sub={`${s.inactive} deactivated`} />
        <StatCard label="Active memberships" value={s.validMemberships} sub={`${s.expired} expired`} tone="good" />
        <StatCard label="Expiring in 7 days" value={s.expiring} sub="Renewal reminders due" tone="warn" />
        <StatCard
          label="Revenue this month"
          value={formatINR(s.monthRevenue)}
          sub={revChange === null ? "No data last month" : `${revChange >= 0 ? "+" : ""}${revChange}% vs last month`}
          tone="ember"
        />
        <StatCard label="Today's attendance" value={s.todayAttendance} sub={`of ${s.validMemberships} valid members`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="Attendance, last 7 days">
            <BarChart data={trend.map((d) => ({ label: d.label, value: d.value }))} />
          </Card>
        </div>
        <Card title="Today checked in" action={<Link href="/demo/attendance" className="text-xs text-ember-400 hover:underline">View all</Link>}>
          {todayList.length === 0 ? (
            <EmptyState title="No check-ins yet" text="Use QR check-in or mark attendance manually." />
          ) : (
            <ul className="divide-y divide-ink-700 text-sm">
              {todayList.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2">
                  <span>{name(a.memberId)}</span>
                  <span className="text-bone-400">{a.time} · {a.source === "qr" ? "QR" : "Manual"}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Expiring soon">
          {expiring.length === 0 ? (
            <EmptyState title="Nothing expiring" text="No memberships end in the next 7 days." />
          ) : (
            <ul className="divide-y divide-ink-700 text-sm">
              {expiring.map((m) => {
                const left = diffDays(m.endDate, today);
                return (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div>
                      <p>{m.name}</p>
                      <p className="text-xs text-amber-300">{left === 0 ? "Expires today" : `${left} day${left > 1 ? "s" : ""} left`} · {formatDate(m.endDate)}</p>
                    </div>
                    <button onClick={() => setRenewing(m)} className={btnGhost}>Renew</button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Not visited for 7+ days">
          {absent7.length === 0 ? (
            <EmptyState title="Everyone is visiting" text="All valid members visited in the last 7 days." />
          ) : (
            <ul className="divide-y divide-ink-700 text-sm">
              {absent7.map(({ member, last, gap }) => (
                <li key={member.id} className="flex items-center justify-between py-2.5">
                  <span>{member.name}</span>
                  <span className={gap >= 14 ? "text-red-300" : "text-amber-300"}>{last ? `${gap} days ago` : "Never visited"}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="lg:col-span-2">
          <Card title="Recent payments (demo records)" action={<Link href="/demo/payments" className="text-xs text-ember-400 hover:underline">View all</Link>}>
            <ul className="divide-y divide-ink-700 text-sm">
              {recentPayments.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5">
                  <span>{name(p.memberId)} <span className="text-bone-400">· {formatDate(p.date)}</span></span>
                  <span className={p.status === "paid" ? "text-emerald-300" : "text-amber-300"}>{formatINR(p.amount)} {p.status === "pending" && "(pending)"}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {renewing && <RenewModal member={renewing} onClose={() => setRenewing(null)} />}
    </>
  );
}
