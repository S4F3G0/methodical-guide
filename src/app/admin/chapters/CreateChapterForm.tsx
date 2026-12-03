"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  createChapterAction,
  type ActionResult,
} from "@/lib/actions/chapters";

const inputCls =
  "w-full border-2 border-ink-300 bg-white px-3 py-2 text-sm transition focus:border-ink-900 focus:shadow-brutal-sm focus:outline-none";
const labelCls =
  "mb-1 block font-mono text-xs font-bold uppercase tracking-wide text-ink-400";

export function CreateChapterForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createChapterAction,
    null
  );

  useEffect(() => {
    if (state?.id) router.push(`/admin/chapters/${state.id}`);
  }, [state, router]);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <div className="min-w-56 flex-1">
        <label className={labelCls}>Название главы</label>
        <input
          name="title"
          required
          className={inputCls}
          placeholder="Введение в Adobe Photoshop"
        />
      </div>
      <div className="w-24">
        <label className={labelCls}>№ (порядок)</label>
        <input
          name="order"
          type="number"
          defaultValue={0}
          className={inputCls}
        />
      </div>
      <div className="min-w-56 flex-1">
        <label className={labelCls}>Описание</label>
        <input name="description" className={inputCls} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="border-2 border-ink-900 bg-brand-500 px-5 py-2 font-display text-sm font-bold uppercase tracking-wide text-white shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50"
      >
        Создать
      </button>
      {state?.error && (
        <p className="w-full font-mono text-sm font-bold text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
