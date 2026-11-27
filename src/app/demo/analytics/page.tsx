"use client";

import { useMemo } from "react";
import { useDemo } from "@/lib/demo/store";
import { attendanceByDay, revenueByMonth, summarize } from "@/lib/demo/selectors";
import { formatINR } from "@/lib/demo/utils";
import { BarChart, Donut, LineChart } from "@/components/demo/charts";
import { Card, PageHeader, StatCard } from "@/components/demo/ui";

export default function AnalyticsPage() {
  const { data } = useDemo();
  const s = useMemo(() => summarize(data), [data]);
  const revenue = useMemo(() => revenueByMonth(data.payments, 6), [data.payments]);
  const attendance = useMemo(() => attendanceByDay(data.attendance, 14), [data.attendance]);
  const byPlan = data.plans.map((p) => ({ label: p.name, value: data.members.filter((m) => m.planId === p.id).length }));
  const avg = attendance.reduce((sum, d) => sum + d.value, 0) / attendance.length;
  const sixMonthTotal = revenue.reduce((sum, r) => sum + r.value, 0);

  return (
    <>
      <PageHeader title="Analytics" subtitle="Revenue, attendance and membership trends from the sample data" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue, 6 months" value={formatINR(sixMonthTotal)} tone="ember" />
        <StatCard label="Avg daily attendance" value={avg.toFixed(1)} sub="last 14 days" />
        <StatCard label="Pending dues" value={formatINR(s.pendingTotal)} tone="warn" />
        <StatCard label="Valid memberships" value={s.validMemberships} sub={`of ${s.total} members`} tone="good" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Monthly revenue (paid, demo)"><BarChart data={revenue} format={formatINR} /></Card>
        <Card title="Attendance, last 14 days (by date)"><LineChart data={attendance.map((d) => ({ label: d.label, value: d.value }))} /></Card>
        <Card title="Membership status">
          <Donut segments={[
            { label: "Active", value: s.active, color: "#34d399" },
            { label: "Expiring soon", value: s.expiring, color: "#fbbf24" },
            { label: "Expired", value: s.expired, color: "#f87171" },
            { label: "Deactivated", value: s.inactive, color: "#6b7280" },
          ]} />
        </Card>
        <Card title="Members per plan"><BarChart data={byPlan} color="#ff7a45" /></Card>
      </div>
    </>
  );
}
