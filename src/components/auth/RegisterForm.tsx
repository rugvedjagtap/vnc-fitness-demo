"use client";

import { useActionState } from "react";
import Link from "next/link";
import { register, type FormState } from "@/lib/auth-actions";
import { buttonClass, inputClass } from "@/components/auth/AuthShell";

const initial: FormState = {};

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="full_name" className="mb-1 block text-sm text-bone-200">Full name</label>
        <input id="full_name" name="full_name" autoComplete="name" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="email" className="mb-1 block text-sm text-bone-200">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="phone" className="mb-1 block text-sm text-bone-200">Phone (optional)</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm text-bone-200">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-1 block text-sm text-bone-200">Confirm password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center text-sm text-bone-400">
        Already registered?{" "}
        <Link href="/login" className="text-ember-400 hover:underline">Log in</Link>
      </p>
    </form>
  );
}
