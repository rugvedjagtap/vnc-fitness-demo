"use client";

import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import type { Member, PayMethod, PayStatus } from "@/lib/demo/types";
import { addDays, diffDays, formatINR, todayStr } from "@/lib/demo/utils";
import { useFeedback } from "@/components/demo/feedback";
import { Field, Modal, btnGhost, btnPrimary, inputCls } from "@/components/demo/ui";

export const METHOD_LABEL: Record<PayMethod, string> = {
  cash: "Cash",
  upi: "UPI",
  card: "Card",
  bank_transfer: "Bank transfer",
};

function PaymentFields({
  record, setRecord, amount, setAmount, method, setMethod, status, setStatus, label,
}: {
  record: boolean; setRecord: (v: boolean) => void; amount: string; setAmount: (v: string) => void;
  method: PayMethod; setMethod: (v: PayMethod) => void; status: PayStatus; setStatus: (v: PayStatus) => void; label: string;
}) {
  return (
    <div className="rounded-xl border border-ink-600 p-4">
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={record} onChange={(e) => setRecord(e.target.checked)} className="h-4 w-4 accent-ember-500" />
        {label}
      </label>
      {record && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Field label="Amount (₹)"><input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} /></Field>
          <Field label="Method">
            <select value={method} onChange={(e) => setMethod(e.target.value as PayMethod)} className={inputCls}>
              {Object.entries(METHOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as PayStatus)} className={inputCls}>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
            </select>
          </Field>
        </div>
      )}
      {record && <p className="mt-2 text-xs text-amber-300">Demo record only. No real payment is taken.</p>}
    </div>
  );
}

type Prefill = Partial<Pick<Member, "name" | "phone" | "email" | "notes">>;

export function MemberFormModal({
  member, prefill, onClose, onSaved,
}: { member?: Member; prefill?: Prefill; onClose: () => void; onSaved?: (m: Member) => void }) {
  const { data, addMember, updateMember } = useDemo();
  const { toast } = useFeedback();
  const editing = !!member;
  const firstPlan = data.plans[0];

  const [name, setName] = useState(member?.name ?? prefill?.name ?? "");
  const [phone, setPhone] = useState(member?.phone ?? prefill?.phone ?? "");
  const [email, setEmail] = useState(member?.email ?? prefill?.email ?? "");
  const [gender, setGender] = useState<Member["gender"]>(member?.gender ?? "Male");
  const [planId, setPlanId] = useState(member?.planId ?? firstPlan?.id ?? "");
  const [start, setStart] = useState(member?.startDate ?? todayStr());
  const [end, setEnd] = useState(member?.endDate ?? (firstPlan ? addDays(todayStr(), firstPlan.durationDays - 1) : todayStr()));
  const [trainerId, setTrainerId] = useState(member?.trainerId ?? "");
  const [referredBy, setReferredBy] = useState(member?.referredBy ?? "");
  const [notes, setNotes] = useState(member?.notes ?? prefill?.notes ?? "");
  const [active, setActive] = useState(member?.active ?? true);
  const [record, setRecord] = useState(!editing);
  const [amount, setAmount] = useState(String(firstPlan?.price ?? 0));
  const [method, setMethod] = useState<PayMethod>("cash");
  const [status, setStatus] = useState<PayStatus>("paid");
  const [error, setError] = useState("");

  function recalc(nextPlan: string, nextStart: string) {
    const plan = data.plans.find((p) => p.id === nextPlan);
    if (plan && nextStart) setEnd(addDays(nextStart, plan.durationDays - 1));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter the member's name.");
    if (phone.replace(/\D/g, "").length < 10) return setError("Enter a valid 10-digit phone number.");
    if (!planId) return setError("Create a membership plan first.");
    if (end < start) return setError("Expiry date cannot be before the start date.");
    const base = { name: name.trim(), phone: phone.trim(), email: email.trim(), gender, planId, startDate: start, endDate: end, trainerId, active, referredBy: referredBy.trim(), notes: notes.trim() };
    if (editing && member) {
      updateMember(member.id, base);
      toast("Member updated.");
      onSaved?.({ ...member, ...base });
    } else {
      const m = addMember(base, record ? { amount: Number(amount) || 0, method, status } : undefined);
      toast(`${m.name} added (demo member).`);
      onSaved?.(m);
    }
    onClose();
  }

  return (
    <Modal title={editing ? "Edit member" : "Add member"} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus /></Field>
          <Field label="Phone"><input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className={inputCls} /></Field>
          <Field label="Email (optional)"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></Field>
          <Field label="Gender">
            <select value={gender} onChange={(e) => setGender(e.target.value as Member["gender"])} className={inputCls}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </Field>
          <Field label="Membership plan">
            <select value={planId} onChange={(e) => { setPlanId(e.target.value); recalc(e.target.value, start); const p = data.plans.find((x) => x.id === e.target.value); if (p) setAmount(String(p.price)); }} className={inputCls}>
              {data.plans.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.durationDays} days)</option>)}
            </select>
          </Field>
          <Field label="Trainer">
            <select value={trainerId} onChange={(e) => setTrainerId(e.target.value)} className={inputCls}>
              <option value="">Not assigned</option>
              {data.trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          <Field label="Start date"><input type="date" value={start} onChange={(e) => { setStart(e.target.value); recalc(planId, e.target.value); }} className={inputCls} /></Field>
          <Field label="Expiry date" hint="Auto-filled from the plan; you can change it."><input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={inputCls} /></Field>
          <Field label="Referred by (optional)"><input value={referredBy} onChange={(e) => setReferredBy(e.target.value)} className={inputCls} /></Field>
          <Field label="Notes (optional)"><input value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} /></Field>
        </div>
        {editing && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 accent-ember-500" />
            Account active (untick to deactivate)
          </label>
        )}
        {!editing && (
          <PaymentFields record={record} setRecord={setRecord} amount={amount} setAmount={setAmount} method={method} setMethod={setMethod} status={status} setStatus={setStatus} label="Record the joining payment (demo)" />
        )}
        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          <button type="submit" className={btnPrimary}>{editing ? "Save changes" : "Add member"}</button>
        </div>
      </form>
    </Modal>
  );
}

export function RenewModal({ member, onClose }: { member: Member; onClose: () => void }) {
  const { data, renewMember } = useDemo();
  const { toast } = useFeedback();
  const today = todayStr();
  // Still valid -> continue after the current expiry; expired -> start today.
  const defaultStart = diffDays(member.endDate, today) >= 0 ? addDays(member.endDate, 1) : today;
  const [planId, setPlanId] = useState(member.planId);
  const [start, setStart] = useState(defaultStart);
  const plan = data.plans.find((p) => p.id === planId);
  const [record, setRecord] = useState(true);
  const [amount, setAmount] = useState(String(plan?.price ?? 0));
  const [method, setMethod] = useState<PayMethod>("cash");
  const [status, setStatus] = useState<PayStatus>("paid");
  const newEnd = plan ? addDays(start, plan.durationDays - 1) : start;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!plan) return;
    renewMember(member.id, planId, start, record ? { amount: Number(amount) || 0, method, status, note: `Renewal: ${plan.name} (demo)` } : undefined);
    toast(`${member.name} renewed until ${newEnd}.`);
    onClose();
  }

  return (
    <Modal title={`Renew: ${member.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-bone-400">Current expiry: {member.endDate}</p>
        <Field label="Plan">
          <select value={planId} onChange={(e) => { setPlanId(e.target.value); const p = data.plans.find((x) => x.id === e.target.value); if (p) setAmount(String(p.price)); }} className={inputCls}>
            {data.plans.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.durationDays} days, {formatINR(p.price)})</option>)}
          </select>
        </Field>
        <Field label="New start date"><input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} /></Field>
        <p className="rounded-lg bg-ink-800 px-3 py-2 text-sm">New expiry date: <strong className="text-ember-400">{newEnd}</strong></p>
        <PaymentFields record={record} setRecord={setRecord} amount={amount} setAmount={setAmount} method={method} setMethod={setMethod} status={status} setStatus={setStatus} label="Record renewal payment (demo)" />
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          <button type="submit" className={btnPrimary}>Renew membership</button>
        </div>
      </form>
    </Modal>
  );
}

export function PaymentModal({ onClose, memberId }: { onClose: () => void; memberId?: string }) {
  const { data, addPayment } = useDemo();
  const { toast } = useFeedback();
  const [mid, setMid] = useState(memberId ?? data.members[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PayMethod>("cash");
  const [status, setStatus] = useState<PayStatus>("paid");
  const [date, setDate] = useState(todayStr());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!mid) return setError("Select a member.");
    if (!amt || amt <= 0) return setError("Enter an amount greater than 0.");
    addPayment(mid, { amount: amt, method, status, date, note: note.trim() || "Demo payment" });
    toast("Demo payment recorded. No real money was moved.");
    onClose();
  }

  return (
    <Modal title="Record demo payment" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">Demo mode: this only creates a record in your browser. No payment is processed.</p>
        <Field label="Member">
          <select value={mid} onChange={(e) => setMid(e.target.value)} className={inputCls}>
            {data.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Amount (₹)"><input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} autoFocus /></Field>
          <Field label="Date"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} /></Field>
          <Field label="Method">
            <select value={method} onChange={(e) => setMethod(e.target.value as PayMethod)} className={inputCls}>
              {Object.entries(METHOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as PayStatus)} className={inputCls}>
              <option value="paid">Paid</option><option value="pending">Pending</option>
            </select>
          </Field>
        </div>
        <Field label="Note (optional)"><input value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} /></Field>
        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          <button type="submit" className={btnPrimary}>Record payment</button>
        </div>
      </form>
    </Modal>
  );
}
