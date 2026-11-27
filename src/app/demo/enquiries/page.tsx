"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import type { Enquiry, EnquiryStatus } from "@/lib/demo/types";
import { formatDate, todayStr } from "@/lib/demo/utils";
import { MemberFormModal } from "@/components/demo/modals";
import { useFeedback } from "@/components/demo/feedback";
import { EmptyState, Field, Modal, PageHeader, Pill, StatCard, btnDanger, btnGhost, btnPrimary, inputCls, tableWrap, td, th } from "@/components/demo/ui";

const STATUS: Record<EnquiryStatus, { label: string; tone: "ember" | "neutral" | "warn" | "good" | "bad" }> = {
  new: { label: "New", tone: "ember" },
  contacted: { label: "Contacted", tone: "neutral" },
  follow_up: { label: "Follow-up", tone: "warn" },
  converted: { label: "Converted", tone: "good" },
  closed: { label: "Closed", tone: "bad" },
};

function EnquiryModal({ enquiry, onClose }: { enquiry?: Enquiry; onClose: () => void }) {
  const { addEnquiry, updateEnquiry } = useDemo();
  const { toast } = useFeedback();
  const [name, setName] = useState(enquiry?.name ?? "");
  const [phone, setPhone] = useState(enquiry?.phone ?? "");
  const [interest, setInterest] = useState(enquiry?.interest ?? "");
  const [message, setMessage] = useState(enquiry?.message ?? "");
  const [status, setStatus] = useState<EnquiryStatus>(enquiry?.status ?? "new");
  const [follow, setFollow] = useState(enquiry?.followUpDate ?? "");
  const [notes, setNotes] = useState(enquiry?.notes ?? "");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter the person's name.");
    if (phone.replace(/\D/g, "").length < 10) return setError("Enter a valid 10-digit phone number.");
    const body = { name: name.trim(), phone: phone.trim(), interest: interest.trim(), message: message.trim(), status, followUpDate: follow, notes: notes.trim() };
    if (enquiry) { updateEnquiry(enquiry.id, body); toast("Enquiry updated."); } else { addEnquiry(body); toast("Enquiry added."); }
    onClose();
  }
  return (
    <Modal title={enquiry ? "Edit enquiry" : "Add enquiry"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus /></Field>
          <Field label="Phone"><input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} /></Field>
          <Field label="Interested in"><input value={interest} onChange={(e) => setInterest(e.target.value)} className={inputCls} /></Field>
          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as EnquiryStatus)} className={inputCls}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
          </Field>
          <Field label="Follow-up date"><input type="date" value={follow} onChange={(e) => setFollow(e.target.value)} className={inputCls} /></Field>
        </div>
        <Field label="Message"><input value={message} onChange={(e) => setMessage(e.target.value)} className={inputCls} /></Field>
        <Field label="Internal notes"><input value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} /></Field>
        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex justify-end gap-3"><button type="button" onClick={onClose} className={btnGhost}>Cancel</button><button type="submit" className={btnPrimary}>{enquiry ? "Save" : "Add enquiry"}</button></div>
      </form>
    </Modal>
  );
}

export default function EnquiriesPage() {
  const { data, updateEnquiry, deleteEnquiry } = useDemo();
  const { confirm, toast } = useFeedback();
  const [filter, setFilter] = useState<"all" | EnquiryStatus>("all");
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<Enquiry | "new" | null>(null);
  const [converting, setConverting] = useState<Enquiry | null>(null);
  const today = todayStr();

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data.enquiries.filter((e) => (filter === "all" || e.status === filter) && (!needle || `${e.name} ${e.phone}`.toLowerCase().includes(needle))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [data.enquiries, filter, q]);
  const count = (s: EnquiryStatus) => data.enquiries.filter((e) => e.status === s).length;
  const dueFollowUps = data.enquiries.filter((e) => e.followUpDate && e.followUpDate <= today && e.status !== "converted" && e.status !== "closed").length;

  async function remove(e: Enquiry) {
    const ok = await confirm({ title: "Delete enquiry?", message: `Remove the enquiry from ${e.name}? This cannot be undone.` });
    if (ok) { deleteEnquiry(e.id); toast("Enquiry deleted.", "info"); }
  }

  return (
    <>
      <PageHeader title="Enquiries" subtitle="Leads and follow-ups (sample enquiries)" actions={<button onClick={() => setModal("new")} className={btnPrimary}>+ Add enquiry</button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="New" value={count("new")} tone="ember" />
        <StatCard label="Follow-ups due" value={dueFollowUps} sub="today or overdue" tone="warn" />
        <StatCard label="Converted" value={count("converted")} tone="good" />
        <StatCard label="Total enquiries" value={data.enquiries.length} />
      </div>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone" className={inputCls} aria-label="Search enquiries" />
        <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className={inputCls} aria-label="Filter by status">
          <option value="all">All statuses</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {rows.length === 0 ? <EmptyState title="No enquiries" text="Nothing matches this filter." /> : (
        <div className={tableWrap}>
          <table className="w-full text-sm">
            <thead><tr><th className={th}>Received</th><th className={th}>Name</th><th className={th}>Interest</th><th className={th}>Status</th><th className={th}>Follow-up</th><th className={`${th} text-right`}>Actions</th></tr></thead>
            <tbody>
              {rows.map((e) => {
                const overdue = e.followUpDate && e.followUpDate < today && e.status !== "converted" && e.status !== "closed";
                return (
                  <tr key={e.id} className="border-t border-ink-700 align-top hover:bg-ink-800/50">
                    <td className={td}>{formatDate(e.createdAt)}</td>
                    <td className={td}><p className="font-medium">{e.name}</p><p className="text-xs text-bone-400">{e.phone}</p>{e.message && <p className="mt-1 max-w-xs text-xs text-bone-400">{e.message}</p>}</td>
                    <td className={td}>{e.interest || "—"}</td>
                    <td className={td}>
                      <select value={e.status} onChange={(ev) => { updateEnquiry(e.id, { status: ev.target.value as EnquiryStatus }); toast("Status updated."); }} className={`${inputCls} w-36 py-1.5`} aria-label={`Status for ${e.name}`}>
                        {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                    </td>
                    <td className={td}>{e.followUpDate ? <Pill tone={overdue ? "bad" : "warn"}>{overdue ? "Overdue " : ""}{formatDate(e.followUpDate)}</Pill> : <span className="text-bone-400">—</span>}{e.notes && <p className="mt-1 text-xs text-bone-400">{e.notes}</p>}</td>
                    <td className={`${td} text-right`}>
                      <div className="flex flex-wrap justify-end gap-2">
                        {e.status !== "converted" && <button onClick={() => setConverting(e)} className={btnPrimary}>Convert</button>}
                        <button onClick={() => setModal(e)} className={btnGhost}>Edit</button>
                        <button onClick={() => remove(e)} className={btnDanger}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {modal && <EnquiryModal enquiry={modal === "new" ? undefined : modal} onClose={() => setModal(null)} />}
      {converting && (
        <MemberFormModal
          prefill={{ name: converting.name, phone: converting.phone, notes: converting.interest ? `Enquired about: ${converting.interest}` : "" }}
          onClose={() => setConverting(null)}
          onSaved={() => updateEnquiry(converting.id, { status: "converted", followUpDate: "" })}
        />
      )}
    </>
  );
}
