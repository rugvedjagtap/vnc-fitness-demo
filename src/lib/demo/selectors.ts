import type { Attendance, DemoData, Payment } from "./types";
import { addDays, diffDays, memberStatus, todayStr } from "./utils";

export function monthKeyOf(dateStr: string) {
  return dateStr.slice(0, 7);
}

export function revenueForMonth(payments: Payment[], key: string) {
  return payments
    .filter((p) => p.status === "paid" && p.date.startsWith(key))
    .reduce((s, p) => s + p.amount, 0);
}

export function revenueByMonth(payments: Payment[], n = 6) {
  const now = new Date();
  const out: { key: string; label: string; value: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({
      key,
      label: d.toLocaleString("en-IN", { month: "short" }),
      value: revenueForMonth(payments, key),
    });
  }
  return out;
}

export function attendanceByDay(att: Attendance[], n = 14) {
  const today = todayStr();
  const out: { date: string; label: string; value: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    out.push({
      date,
      label: String(Number(date.slice(8))),
      value: att.filter((a) => a.date === date).length,
    });
  }
  return out;
}

export function summarize(data: DemoData) {
  const today = todayStr();
  let active = 0, expiring = 0, expired = 0, inactive = 0;
  for (const m of data.members) {
    const s = memberStatus(m, today);
    if (s === "active") active++;
    else if (s === "expiring") expiring++;
    else if (s === "expired") expired++;
    else inactive++;
  }
  const monthKey = today.slice(0, 7);
  const prev = new Date();
  prev.setDate(1);
  prev.setMonth(prev.getMonth() - 1);
  const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
  return {
    total: data.members.length,
    active,
    expiring,
    expired,
    inactive,
    validMemberships: active + expiring,
    monthRevenue: revenueForMonth(data.payments, monthKey),
    prevMonthRevenue: revenueForMonth(data.payments, prevKey),
    todayAttendance: data.attendance.filter((a) => a.date === today).length,
    pendingTotal: data.payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0),
  };
}

export function lastVisit(att: Attendance[], memberId: string) {
  let last = "";
  for (const a of att) if (a.memberId === memberId && a.date > last) last = a.date;
  return last;
}

/** Valid members who have not visited for `days` or more days */
export function absentMembers(data: DemoData, days: number) {
  const today = todayStr();
  return data.members
    .filter((m) => {
      const s = memberStatus(m, today);
      return s === "active" || s === "expiring";
    })
    .map((m) => {
      const last = lastVisit(data.attendance, m.id);
      return { member: m, last, gap: last ? diffDays(today, last) : 999 };
    })
    .filter((x) => x.gap >= days)
    .sort((a, b) => b.gap - a.gap);
}
