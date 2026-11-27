"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  Attendance, CheckInResult, DemoData, Enquiry, Member, MemberInput, Payment, PaymentInput, Plan, Trainer,
} from "./types";
import { buildSeed } from "./seed";
import { addDays, memberStatus, nowTime, todayStr, uid } from "./utils";

const KEY = "vnc-demo-v1";

type Store = {
  data: DemoData;
  ready: boolean;
  resetDemo: () => void;
  // members
  addMember: (m: MemberInput, pay?: PaymentInput) => Member;
  updateMember: (id: string, patch: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  renewMember: (id: string, planId: string, startDate: string, pay?: PaymentInput) => void;
  // plans
  addPlan: (p: Omit<Plan, "id">) => void;
  updatePlan: (id: string, patch: Partial<Plan>) => void;
  deletePlan: (id: string) => { ok: boolean; message: string };
  // payments
  addPayment: (memberId: string, p: PaymentInput) => void;
  markPaid: (id: string) => void;
  deletePayment: (id: string) => void;
  // attendance
  checkIn: (memberId: string, source: Attendance["source"], opts?: { force?: boolean }) => CheckInResult;
  deleteAttendance: (id: string) => void;
  // trainers
  addTrainer: (t: Omit<Trainer, "id">) => void;
  updateTrainer: (id: string, patch: Partial<Trainer>) => void;
  deleteTrainer: (id: string) => void;
  // enquiries
  addEnquiry: (e: Omit<Enquiry, "id" | "createdAt">) => void;
  updateEnquiry: (id: string, patch: Partial<Enquiry>) => void;
  deleteEnquiry: (id: string) => void;
};

const Ctx = createContext<Store | null>(null);

export function useDemo() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo must be used inside <DemoProvider>");
  return v;
}

const EMPTY: DemoData = { plans: [], members: [], payments: [], attendance: [], trainers: [], enquiries: [] };

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DemoData>(EMPTY);
  const [ready, setReady] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  // Load from localStorage once (browser only), otherwise start from sample data.
  useEffect(() => {
    let loaded: DemoData | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoData;
        if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.plans)) loaded = parsed;
      }
    } catch {
      loaded = null;
    }
    setData(loaded ?? buildSeed());
    setReady(true);
  }, []);

  // Save on every change (after the first load).
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage full or blocked: demo still works for this session */
    }
  }, [data, ready]);

  const resetDemo = useCallback(() => setData(buildSeed()), []);

  const addMember: Store["addMember"] = useCallback((input, pay) => {
    const member: Member = { ...input, id: uid("m"), joinedOn: todayStr() };
    setData((d) => ({
      ...d,
      members: [member, ...d.members],
      payments: pay
        ? [{ id: uid("p"), memberId: member.id, amount: pay.amount, status: pay.status, method: pay.method, date: pay.date ?? todayStr(), note: pay.note ?? "Membership fee (demo)" }, ...d.payments]
        : d.payments,
    }));
    return member;
  }, []);

  const updateMember: Store["updateMember"] = useCallback((id, patch) => {
    setData((d) => ({ ...d, members: d.members.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  }, []);

  const deleteMember: Store["deleteMember"] = useCallback((id) => {
    setData((d) => ({
      ...d,
      members: d.members.filter((m) => m.id !== id),
      payments: d.payments.filter((p) => p.memberId !== id),
      attendance: d.attendance.filter((a) => a.memberId !== id),
    }));
  }, []);

  const renewMember: Store["renewMember"] = useCallback((id, planId, startDate, pay) => {
    setData((d) => {
      const plan = d.plans.find((p) => p.id === planId);
      if (!plan) return d;
      const endDate = addDays(startDate, plan.durationDays - 1);
      return {
        ...d,
        members: d.members.map((m) => (m.id === id ? { ...m, planId, startDate, endDate, active: true } : m)),
        payments: pay
          ? [{ id: uid("p"), memberId: id, amount: pay.amount, status: pay.status, method: pay.method, date: pay.date ?? todayStr(), note: pay.note ?? `Renewal: ${plan.name} (demo)` }, ...d.payments]
          : d.payments,
      };
    });
  }, []);

  const addPlan: Store["addPlan"] = useCallback((p) => setData((d) => ({ ...d, plans: [...d.plans, { ...p, id: uid("plan") }] })), []);
  const updatePlan: Store["updatePlan"] = useCallback((id, patch) => setData((d) => ({ ...d, plans: d.plans.map((p) => (p.id === id ? { ...p, ...patch } : p)) })), []);
  const deletePlan: Store["deletePlan"] = useCallback((id) => {
    if (dataRef.current.members.some((m) => m.planId === id)) {
      return { ok: false, message: "Some members are on this plan. Move them to another plan first." };
    }
    setData((d) => ({ ...d, plans: d.plans.filter((p) => p.id !== id) }));
    return { ok: true, message: "Plan deleted." };
  }, []);

  const addPayment: Store["addPayment"] = useCallback((memberId, p) => {
    setData((d) => ({
      ...d,
      payments: [{ id: uid("p"), memberId, amount: p.amount, status: p.status, method: p.method, date: p.date ?? todayStr(), note: p.note ?? "" }, ...d.payments],
    }));
  }, []);
  const markPaid: Store["markPaid"] = useCallback((id) => setData((d) => ({ ...d, payments: d.payments.map((p) => (p.id === id ? { ...p, status: "paid", date: todayStr() } : p)) })), []);
  const deletePayment: Store["deletePayment"] = useCallback((id) => setData((d) => ({ ...d, payments: d.payments.filter((p) => p.id !== id) })), []);

  // Mirrors the rules of the real check-in function, but runs in the browser for the demo.
  const checkIn: Store["checkIn"] = useCallback((memberId, source, opts) => {
    const d = dataRef.current;
    const m = d.members.find((x) => x.id === memberId);
    const today = todayStr();
    if (!m) return { ok: false, code: "not_found", message: "Member not found." };
    if (!m.active) return { ok: false, code: "inactive_account", message: "This account is deactivated." };
    if (d.attendance.some((a) => a.memberId === memberId && a.date === today)) {
      return { ok: false, code: "already_checked_in", message: `${m.name} has already checked in today.` };
    }
    if (memberStatus(m, today) === "expired" && !opts?.force) {
      return { ok: false, code: "membership_expired", message: `${m.name}'s membership has expired. Renew before check-in.` };
    }
    const rec: Attendance = { id: uid("a"), memberId, date: today, time: nowTime(), source };
    dataRef.current = { ...d, attendance: [...d.attendance, rec] }; // blocks a double-click duplicate
    setData((prev) => ({ ...prev, attendance: [...prev.attendance, rec] }));
    return { ok: true, code: "checked_in", message: `${m.name} checked in at ${rec.time}.` };
  }, []);
  const deleteAttendance: Store["deleteAttendance"] = useCallback((id) => setData((d) => ({ ...d, attendance: d.attendance.filter((a) => a.id !== id) })), []);

  const addTrainer: Store["addTrainer"] = useCallback((t) => setData((d) => ({ ...d, trainers: [...d.trainers, { ...t, id: uid("tr") }] })), []);
  const updateTrainer: Store["updateTrainer"] = useCallback((id, patch) => setData((d) => ({ ...d, trainers: d.trainers.map((t) => (t.id === id ? { ...t, ...patch } : t)) })), []);
  const deleteTrainer: Store["deleteTrainer"] = useCallback((id) => {
    setData((d) => ({
      ...d,
      trainers: d.trainers.filter((t) => t.id !== id),
      members: d.members.map((m) => (m.trainerId === id ? { ...m, trainerId: "" } : m)),
    }));
  }, []);

  const addEnquiry: Store["addEnquiry"] = useCallback((e) => setData((d) => ({ ...d, enquiries: [{ ...e, id: uid("e"), createdAt: todayStr() }, ...d.enquiries] })), []);
  const updateEnquiry: Store["updateEnquiry"] = useCallback((id, patch) => setData((d) => ({ ...d, enquiries: d.enquiries.map((e) => (e.id === id ? { ...e, ...patch } : e)) })), []);
  const deleteEnquiry: Store["deleteEnquiry"] = useCallback((id) => setData((d) => ({ ...d, enquiries: d.enquiries.filter((e) => e.id !== id) })), []);

  const value = useMemo<Store>(
    () => ({
      data, ready, resetDemo, addMember, updateMember, deleteMember, renewMember,
      addPlan, updatePlan, deletePlan, addPayment, markPaid, deletePayment,
      checkIn, deleteAttendance, addTrainer, updateTrainer, deleteTrainer,
      addEnquiry, updateEnquiry, deleteEnquiry,
    }),
    [data, ready, resetDemo, addMember, updateMember, deleteMember, renewMember, addPlan, updatePlan, deletePlan,
      addPayment, markPaid, deletePayment, checkIn, deleteAttendance, addTrainer, updateTrainer, deleteTrainer,
      addEnquiry, updateEnquiry, deleteEnquiry]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
