"use client";

import { useActionState, useState } from "react";
import {
  saveTheoryBlockAction,
  savePracticeBlockAction,
  deleteTheoryBlockAction,
  deletePracticeBlockAction,
  type ActionResult,
} from "@/lib/actions/chapters";
import { sourcesToText, stepsToText } from "@/lib/content-utils";

type TheoryBlock = {
  id: string;
  title: string;
  content: string;
  order: number;
  sources: unknown;
};

type PracticeBlock = {
  id: string;
  title: string;
  goal: string | null;
  steps: unknown;
  order: number;
  sources: unknown;
};

const inputCls =
  "w-full border-2 border-ink-300 bg-white px-3 py-2 text-sm transition focus:border-ink-900 focus:shadow-brutal-sm focus:outline-none";
const labelCls =
  "mb-1 block font-mono text-xs font-bold uppercase tracking-wide text-ink-400";
const btnPrimary =
  "border-2 border-ink-900 bg-brand-500 px-4 py-2 font-display text-sm font-bold uppercase tracking-wide text-white shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50";
const btnDanger =
  "border-2 border-ink-900 bg-red-200 px-3 py-1.5 font-mono text-xs font-bold uppercase text-red-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-red-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

function DeleteButton({
  kind,
  blockId,
  chapterId,
}: {
  kind: "theory" | "practice";
  blockId: string;
  chapterId: string;
}) {
  return (
    <form
      action={kind === "theory" ? deleteTheoryBlockAction : deletePracticeBlockAction}
    >
      <input type="hidden" name="blockId" value={blockId} />
      <input type="hidden" name="chapterId" value={chapterId} />
      <button type="submit" className={btnDanger}>
        Удалить
      </button>
    </form>
  );
}

export function BlockForms({
  kind,
  chapterId,
  block,
}: {
  kind: "theory" | "practice";
  chapterId: string;
  block: TheoryBlock | PracticeBlock | null;
}) {
  const action =
    kind === "theory" ? saveTheoryBlockAction : savePracticeBlockAction;
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    action,
    null
  );
  const [open, setOpen] = useState(!!block);

  const title = block?.title ?? "";
  const order = block?.order ?? 0;
  const sourcesText = sourcesToText(block?.sources);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full border-2 border-dashed border-ink-400 bg-white/60 px-4 py-3 font-mono text-sm font-bold uppercase text-ink-500 transition hover:border-ink-900 hover:bg-accent-100 hover:text-ink-900"
      >
        + Добавить {kind === "theory" ? "блок теории" : "практическую работу"}
      </button>
    );
  }

  return (
    <div className="border-2 border-ink-900 border-l-8 border-l-brand-500 bg-white p-5 shadow-brutal-sm">
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="blockId" value={block?.id ?? ""} />
        <input type="hidden" name="chapterId" value={chapterId} />

        <div className="flex flex-wrap gap-3">
          <div className="min-w-56 flex-1">
            <label className={labelCls}>Название</label>
            <input name="title" required defaultValue={title} className={inputCls} />
          </div>
          <div className="w-24">
            <label className={labelCls}>№ (порядок)</label>
            <input
              name="order"
              type="number"
              defaultValue={order}
              className={inputCls}
            />
          </div>
        </div>

        {kind === "theory" ? (
          <div>
            <label className={labelCls}>
              Содержимое (Markdown)
            </label>
            <textarea
              name="content"
              required
              rows={10}
              defaultValue={(block as TheoryBlock | null)?.content ?? ""}
              className={`${inputCls} font-mono text-xs`}
              placeholder={"## Ключевые темы\n\n- пункт 1\n- пункт 2\n\n**Конспект:** текст"}
            />
          </div>
        ) : (
          <>
            <div>
              <label className={labelCls}>Цель работы</label>
              <input
                name="goal"
                defaultValue={(block as PracticeBlock | null)?.goal ?? ""}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Шаги (каждый с новой строки)</label>
              <textarea
                name="steps"
                required
                rows={6}
                defaultValue={stepsToText(
                  block && "steps" in block ? block.steps : null
                )}
                className={`${inputCls} font-mono text-xs`}
                placeholder={"Создать документ 90×50 мм, 300 ppi, CMYK\nДобавить текст…"}
              />
            </div>
          </>
        )}

        <div>
          <label className={labelCls}>
            Источники (каждая строка: Название | https://url)
          </label>
          <textarea
            name="sources"
            rows={3}
            defaultValue={sourcesText}
            className={`${inputCls} font-mono text-xs`}
          />
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={pending} className={btnPrimary}>
            {pending ? "Сохранение…" : block ? "Сохранить" : "Добавить"}
          </button>
          {!block && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="font-mono text-sm font-bold text-ink-500 underline underline-offset-2 hover:text-ink-900"
            >
              Отмена
            </button>
          )}
          {state?.error && (
            <span className="font-mono text-sm font-bold text-red-700">
              {state.error}
            </span>
          )}
          {state && !state.error && !pending && (
            <span className="font-mono text-sm font-bold text-green-700">
              Сохранено
            </span>
          )}
        </div>
      </form>

      {block && (
        <div className="mt-4 border-t-2 border-ink-200 pt-3">
          <DeleteButton kind={kind} blockId={block.id} chapterId={chapterId} />
        </div>
      )}
    </div>
  );
}
