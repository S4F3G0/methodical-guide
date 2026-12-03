"use client";

import { useActionState } from "react";
import {
  createTestAction,
  type ActionResult,
} from "@/lib/actions/tests";

export function CreateTestForm({ chapterId }: { chapterId: string }) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createTestAction,
    null
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="chapterId" value={chapterId} />
      <div className="min-w-48 flex-1">
        <input
          name="title"
          required
          placeholder="Название теста (например, Контрольное тестирование — Глава 1)"
          className="w-full border-2 border-ink-300 bg-white px-3 py-2 text-sm transition focus:border-ink-900 focus:shadow-brutal-sm focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="border-2 border-ink-900 bg-brand-500 px-5 py-2 font-display text-sm font-bold uppercase tracking-wide text-white shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50"
      >
        {pending ? "Создание…" : "Создать тест"}
      </button>
      {state?.error && (
        <p className="font-mono text-sm font-bold text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
