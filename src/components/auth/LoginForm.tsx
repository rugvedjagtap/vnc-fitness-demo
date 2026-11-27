"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, type FormState } from "@/lib/auth-actions";
import { buttonClass, inputClass } from "@/components/auth/AuthShell";

const initial: FormState = {};

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label htmlFor="email" className="mb-1 block text-sm text-bone-200">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm text-bone-200">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Logging in…" : "Log in"}
      </button>
      <p className="text-center text-sm text-bone-400">
        New member?{" "}
        <Link href="/register" className="text-ember-400 hover:underline">Create an account</Link>
      </p>
    </form>
  );
}
