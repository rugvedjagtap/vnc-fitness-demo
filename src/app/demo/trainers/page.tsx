"use client";

import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import type { Trainer } from "@/lib/demo/types";
import { memberStatus, todayStr } from "@/lib/demo/utils";
import { useFeedback } from "@/components/demo/feedback";
import { Card, EmptyState, Field, Modal, PageHeader, StatusBadge, btnDanger, btnGhost, btnPrimary, inputCls } from "@/components/demo/ui";

function TrainerModal({ trainer, onClose }: { trainer?: Trainer; onClose: () => void }) {
  const { addTrainer, updateTrainer } = useDemo();
  const { toast } = useFeedback();
  const [name, setName] = useState(trainer?.name ?? "");
  const [phone, setPhone] = useState(trainer?.phone ?? "");
  const [spec, setSpec] = useState(trainer?.specialization ?? "");
  const [shift, setShift] = useState(trainer?.shift ?? "Morning");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter the trainer's name.");
    const body = { name: name.trim(), phone: phone.trim(), specialization: spec.trim(), shift };
    if (trainer) { updateTrainer(trainer.id, body); toast("Trainer updated."); } else { addTrainer(body); toast("Trainer added."); }
    onClose();
  }
  return (
    <Modal title={trainer ? "Edit trainer" : "Add trainer"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus /></Field>
        <Field label="Phone"><input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} /></Field>
        <Field label="Specialization"><input value={spec} onChange={(e) => setSpec(e.target.value)} className={inputCls} /></Field>
        <Field label="Shift">
          <select value={shift} onChange={(e) => setShift(e.target.value)} className={inputCls}><option>Morning</option><option>Evening</option><option>Full day</option></select>
        </Field>
        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          <button type="submit" className={btnPrimary}>{trainer ? "Save" : "Add trainer"}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function TrainersPage() {
  const { data, updateMember, deleteTrainer } = useDemo();
  const { confirm, toast } = useFeedback();
  const [modal, setModal] = useState<Trainer | "new" | null>(null);
  const today = todayStr();

  async function remove(t: Trainer) {
    const count = data.members.filter((m) => m.trainerId === t.id).length;
    const ok = await confirm({ title: "Delete trainer?", message: `${t.name} will be removed${count ? ` and ${count} assigned member${count > 1 ? "s" : ""} will become unassigned` : ""}.` });
    if (ok) { deleteTrainer(t.id); toast("Trainer deleted.", "info"); }
  }

  return (
    <>
      <PageHeader title="Trainers" subtitle="Sample trainer profiles and their assigned members" actions={<button onClick={() => setModal("new")} className={btnPrimary}>+ Add trainer</button>} />
      {data.trainers.length === 0 ? <EmptyState title="No trainers" text="Add a trainer to start assigning members." /> : (
        <div className="grid gap-6 lg:grid-cols-2">
          {data.trainers.map((t) => {
            const assigned = data.members.filter((m) => m.trainerId === t.id);
            const others = data.members.filter((m) => m.trainerId !== t.id);
            return (
              <Card key={t.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ember-500/15 font-display text-xl text-ember-400">{t.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>
                    <div>
                      <p className="font-display text-2xl uppercase tracking-wide">{t.name}</p>
                      <p className="text-xs text-bone-400">{t.specialization || "General training"} · {t.shift} shift{t.phone && ` · ${t.phone}`}</p>
                    </div>
                  </div>
                  <div className="flex gap-2"><button onClick={() => setModal(t)} className={btnGhost}>Edit</button><button onClick={() => remove(t)} className={btnDanger}>Delete</button></div>
                </div>

                <p className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-bone-400">Assigned members ({assigned.length})</p>
                {assigned.length === 0 ? <p className="text-sm text-bone-400">No members assigned yet.</p> : (
                  <ul className="max-h-52 divide-y divide-ink-700 overflow-y-auto text-sm">
                    {assigned.map((m) => (
                      <li key={m.id} className="flex items-center justify-between gap-2 py-2">
                        <span>{m.name}</span>
                        <span className="flex items-center gap-2"><StatusBadge status={memberStatus(m, today)} /><button onClick={() => { updateMember(m.id, { trainerId: "" }); toast(`${m.name} unassigned.`, "info"); }} className="text-xs text-bone-400 hover:text-red-300" aria-label={`Unassign ${m.name}`}>Remove</button></span>
                      </li>
                    ))}
                  </ul>
                )}
                <select value="" onChange={(e) => { if (e.target.value) { updateMember(e.target.value, { trainerId: t.id }); toast("Member assigned."); } }} className={`${inputCls} mt-4`} aria-label={`Assign a member to ${t.name}`}>
                  <option value="">+ Assign a member…</option>
                  {others.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </Card>
            );
          })}
        </div>
      )}
      {modal && <TrainerModal trainer={modal === "new" ? undefined : modal} onClose={() => setModal(null)} />}
    </>
  );
}
