import type { Member } from "./types";

export function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export const todayStr = () => toDateStr(new Date());
export function parseDate(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(s: string, n: number) {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}
/** whole days from b to a (a - b) */
export function diffDays(a: string, b: string) {
  return Math.round((parseDate(a).getTime() - parseDate(b).getTime()) / 86400000);
}
export function formatDate(s: string) {
  if (!s) return "—";
  return parseDate(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
export const formatINR = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
export const uid = (prefix: string) => prefix + "-" + Math.random().toString(36).slice(2, 9);

export type MemberStatus = "active" | "expiring" | "expired" | "inactive";

export function memberStatus(m: Pick<Member, "endDate" | "active">, today = todayStr()): MemberStatus {
  if (!m.active) return "inactive";
  const left = diffDays(m.endDate, today);
  if (left < 0) return "expired";
  if (left <= 7) return "expiring";
  return "active";
}

export const STATUS_LABEL: Record<MemberStatus, string> = {
  active: "Active",
  expiring: "Expiring soon",
  expired: "Expired",
  inactive: "Deactivated",
};

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
