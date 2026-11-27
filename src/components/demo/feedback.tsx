"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";

type ConfirmOpts = { title: string; message: string; confirmLabel?: string; danger?: boolean };
type ToastItem = { id: number; text: string; kind: "success" | "error" | "info" };
type FeedbackCtx = {
  confirm: (o: ConfirmOpts) => Promise<boolean>;
  toast: (text: string, kind?: ToastItem["kind"]) => void;
};

const Ctx = createContext<FeedbackCtx | null>(null);

export function useFeedback() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFeedback must be used inside <FeedbackProvider>");
  return v;
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [dlg, setDlg] = useState<ConfirmOpts | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const confirm = useCallback(
    (o: ConfirmOpts) =>
      new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setDlg(o);
      }),
    []
  );
  const close = (v: boolean) => {
    resolver.current?.(v);
    resolver.current = null;
    setDlg(null);
  };
  const toast = useCallback((text: string, kind: ToastItem["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const tone = { success: "border-emerald-500/40 text-emerald-200", error: "border-red-500/40 text-red-200", info: "border-ink-600 text-bone-200" };

  return (
    <Ctx.Provider value={{ confirm, toast }}>
      {children}
      {dlg && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" role="alertdialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl border border-ink-600 bg-ink-900 p-6 shadow-2xl">
            <h2 className="font-display text-2xl uppercase tracking-wide">{dlg.title}</h2>
            <p className="mt-2 text-sm text-bone-200">{dlg.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => close(false)} className="rounded-lg border border-ink-600 px-4 py-2 text-sm text-bone-200 hover:border-bone-400">
                Cancel
              </button>
              <button
                onClick={() => close(true)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${dlg.danger === false ? "bg-ember-500 text-ink-950 hover:bg-ember-400" : "bg-red-600 text-white hover:bg-red-500"}`}
              >
                {dlg.confirmLabel ?? "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`pointer-events-auto rounded-xl border bg-ink-800 px-4 py-3 text-sm shadow-xl ${tone[t.kind]}`}>
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
