"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction, type AuthState } from "@/lib/actions/auth";

const inputCls =
  "w-full border-2 border-ink-300 bg-white px-4 py-2.5 text-sm transition focus:border-ink-900 focus:shadow-brutal-sm focus:outline-none";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    loginAction,
    null
  );
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "";

  return (
    <form
      action={formAction}
      className="space-y-4 border-2 border-ink-900 bg-white p-5 shadow-brutal sm:p-7"
    >
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-wide text-ink-500">
          Email
        </label>
        <input
          name="email"
          type="email"
          required
          className={inputCls}
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-wide text-ink-500">
          Пароль
        </label>
        <input name="password" type="password" required className={inputCls} />
      </div>
      {state?.error && (
        <p className="border-2 border-ink-900 bg-red-200 px-4 py-2.5 font-mono text-sm font-bold text-red-900">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full border-2 border-ink-900 bg-brand-500 px-4 py-2.5 font-display text-base font-bold uppercase tracking-wide text-white shadow-brutal transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal-lg active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50"
      >
        {pending ? "Вход…" : "Войти"}
      </button>
    </form>
  );
}
