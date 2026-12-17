"use client";

import { useState, useTransition } from "react";
import { saveTestAction } from "@/lib/actions/tests";

type Option = { text: string; isCorrect: boolean };
type Pair = { left: string; right: string };
type QuestionType = "SINGLE" | "MULTIPLE" | "MATCHING" | "ORDERING" | "TEXT";
type Question = {
  type: QuestionType;
  text: string;
  options: Option[];
  pairs: Pair[];
  acceptedAnswers: string[];
};
type TestData = {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  passScore: number;
  questions: Question[];
};

const TYPE_LABELS: Record<QuestionType, string> = {
  SINGLE: "Один ответ",
  MULTIPLE: "Несколько ответов",
  MATCHING: "Соответствие",
  ORDERING: "Порядок",
  TEXT: "Текстовый ответ",
};

const TYPE_HINTS: Record<QuestionType, string> = {
  SINGLE: "Отметьте один правильный вариант",
  MULTIPLE: "Отметьте все правильные варианты",
  MATCHING: "Обучающийся сопоставляет левые и правые части",
  ORDERING: "Верный порядок = порядок вариантов сверху вниз",
  TEXT: "Обучающийся вводит ответ текстом (по одному на строку ниже)",
};

const inputCls =
  "w-full border-2 border-ink-300 bg-white px-3 py-2 text-sm transition focus:border-ink-900 focus:shadow-brutal-sm focus:outline-none";
const labelCls =
  "mb-1 block font-mono text-xs font-bold uppercase tracking-wide text-ink-400";
const btnDanger =
  "border-2 border-ink-900 bg-red-200 px-3 py-1 font-mono text-xs font-bold uppercase text-red-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-red-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";
const btnAdd =
  "w-full border-2 border-dashed border-ink-400 bg-white/60 px-4 py-3 font-mono text-sm font-bold uppercase text-ink-500 transition hover:border-ink-900 hover:bg-accent-100 hover:text-ink-900";
const smallBtn =
  "border border-ink-900 bg-white px-1.5 py-0.5 font-mono text-xs font-bold text-ink-700 transition hover:bg-accent-200 disabled:opacity-30";

const emptyQuestion = (type: QuestionType): Question => ({
  type,
  text: "",
  options: ["SINGLE", "MULTIPLE", "ORDERING"].includes(type)
    ? [
        { text: "", isCorrect: true },
        { text: "", isCorrect: false },
      ]
    : [],
  pairs:
    type === "MATCHING"
      ? [
          { left: "", right: "" },
          { left: "", right: "" },
          { left: "", right: "" },
        ]
      : [],
  acceptedAnswers: [],
});

export function TestEditor({ initial }: { initial: TestData }) {
  const [data, setData] = useState<TestData>(initial);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function updateQuestion(qi: number, patch: Partial<Question>) {
    setData((d) => ({
      ...d,
      questions: d.questions.map((q, i) => (i === qi ? { ...q, ...patch } : q)),
    }));
  }

  function setType(qi: number, type: QuestionType) {
    setData((d) => ({
      ...d,
      questions: d.questions.map((q, i) =>
        i === qi ? { ...emptyQuestion(type), text: q.text } : q
      ),
    }));
  }

  function updateOption(qi: number, oi: number, patch: Partial<Option>) {
    setData((d) => ({
      ...d,
      questions: d.questions.map((q, i) =>
        i === qi
          ? {
              ...q,
              options: q.options.map((o, j) =>
                j === oi ? { ...o, ...patch } : o
              ),
            }
          : q
      ),
    }));
  }

  function setCorrect(qi: number, oi: number) {
    setData((d) => ({
      ...d,
      questions: d.questions.map((q, i) =>
        i === qi
          ? {
              ...q,
              options: q.options.map((o, j) => ({
                ...o,
                isCorrect: j === oi,
              })),
            }
          : q
      ),
    }));
  }

  function toggleCorrect(qi: number, oi: number) {
    setData((d) => ({
      ...d,
      questions: d.questions.map((q, i) =>
        i === qi
          ? {
              ...q,
              options: q.options.map((o, j) =>
                j === oi ? { ...o, isCorrect: !o.isCorrect } : o
              ),
            }
          : q
      ),
    }));
  }

  function moveOption(qi: number, oi: number, dir: -1 | 1) {
    setData((d) => ({
      ...d,
      questions: d.questions.map((q, i) => {
        if (i !== qi) return q;
        const options = [...q.options];
        const j = oi + dir;
        if (j < 0 || j >= options.length) return q;
        [options[oi], options[j]] = [options[j], options[oi]];
        return { ...q, options };
      }),
    }));
  }

  function removeOption(qi: number, oi: number) {
    setData((d) => ({
      ...d,
      questions: d.questions.map((q, i) =>
        i === qi
          ? { ...q, options: q.options.filter((_, j) => j !== oi) }
          : q
      ),
    }));
  }

  function updatePair(qi: number, pi: number, patch: Partial<Pair>) {
    setData((d) => ({
      ...d,
      questions: d.questions.map((q, i) =>
        i === qi
          ? {
              ...q,
              pairs: q.pairs.map((p, j) => (j === pi ? { ...p, ...patch } : p)),
            }
          : q
      ),
    }));
  }

  function save() {
    setMessage(null);
    startTransition(async () => {
      const res = await saveTestAction(data.id, data.chapterId, {
        title: data.title,
        description: data.description,
        passScore: data.passScore,
        questions: data.questions,
      });
      setMessage(
        res?.error
          ? { type: "err", text: res.error }
          : { type: "ok", text: "Тест сохранён" }
      );
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 border-2 border-ink-900 bg-white p-6 shadow-brutal sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className={labelCls}>Название теста</label>
          <input
            className={inputCls}
            value={data.title}
            onChange={(e) => setData({ ...data, title: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Проходной балл, %</label>
          <input
            type="number"
            min={0}
            max={100}
            className={inputCls}
            value={data.passScore}
            onChange={(e) =>
              setData({ ...data, passScore: Number(e.target.value) })
            }
          />
        </div>
        <div className="sm:col-span-3">
          <label className={labelCls}>Описание (необязательно)</label>
          <input
            className={inputCls}
            value={data.description}
            onChange={(e) => setData({ ...data, description: e.target.value })}
          />
        </div>
      </div>

      {data.questions.map((q, qi) => (
        <div
          key={qi}
          className="border-2 border-ink-900 border-l-8 border-l-pink-400 bg-white p-5 shadow-brutal-sm"
        >
          <div className="mb-3 flex flex-wrap items-start gap-3">
            <span className="mt-1 flex h-9 w-9 rotate-3 items-center justify-center border-2 border-ink-900 bg-pink-300 font-display text-sm font-bold text-ink-900 shadow-brutal-sm">
              {qi + 1}
            </span>
            <div className="min-w-0 flex-1 basis-52">
              <label className={labelCls}>Текст вопроса</label>
              <input
                className={inputCls}
                value={q.text}
                onChange={(e) => updateQuestion(qi, { text: e.target.value })}
              />
            </div>
            <div className="w-44">
              <label className={labelCls}>Тип вопроса</label>
              <select
                className={inputCls}
                value={q.type}
                onChange={(e) => setType(qi, e.target.value as QuestionType)}
              >
                {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => (
                  <option key={t} value={t}>
                    {TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() =>
                setData((d) => ({
                  ...d,
                  questions: d.questions.filter((_, i) => i !== qi),
                }))
              }
              className={`${btnDanger} mt-1 sm:mt-6`}
            >
              Удалить вопрос
            </button>
          </div>

          <div className="space-y-2 pl-12">
            <p className="font-mono text-xs font-bold uppercase tracking-wide text-ink-400">
              {TYPE_HINTS[q.type]}
            </p>

            {q.type === "MATCHING" && (
              <div className="space-y-2">
                {q.pairs.map((p, pi) => (
                  <div key={pi} className="flex items-center gap-2">
                    <input
                      className={`${inputCls} min-w-0 flex-1`}
                      value={p.left}
                      onChange={(e) =>
                        updatePair(qi, pi, { left: e.target.value })
                      }
                      placeholder={`Левая часть ${pi + 1}`}
                    />
                    <span className="font-mono text-xs font-bold text-ink-400">
                      →
                    </span>
                    <input
                      className={`${inputCls} min-w-0 flex-1`}
                      value={p.right}
                      onChange={(e) =>
                        updatePair(qi, pi, { right: e.target.value })
                      }
                      placeholder={`Правая часть ${pi + 1}`}
                    />
                    {q.pairs.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            questions: d.questions.map((qq, i) =>
                              i === qi
                                ? {
                                    ...qq,
                                    pairs: qq.pairs.filter(
                                      (_, j) => j !== pi
                                    ),
                                  }
                                : qq
                            ),
                          }))
                        }
                        className={btnDanger}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    updateQuestion(qi, {
                      pairs: [...q.pairs, { left: "", right: "" }],
                    })
                  }
                  className="font-mono text-xs font-bold text-brand-700 underline decoration-2 underline-offset-2 hover:bg-accent-200"
                >
                  + Пара соответствия
                </button>
              </div>
            )}

            {q.type === "TEXT" && (
              <div>
                <label className={labelCls}>
                  Допустимые ответы (каждый с новой строки)
                </label>
                <textarea
                  rows={4}
                  className={`${inputCls} font-mono text-xs`}
                  value={q.acceptedAnswers.join("\n")}
                  onChange={(e) =>
                    updateQuestion(qi, {
                      acceptedAnswers: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder={"Например:\n300 ppi\n300"}
                />
              </div>
            )}

            {["SINGLE", "MULTIPLE", "ORDERING"].includes(q.type) && (
              <div className="space-y-2">
                {q.options.map((o, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    {q.type === "ORDERING" ? (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink-900 bg-pink-200 font-display text-xs font-bold text-ink-900">
                        {oi + 1}
                      </span>
                    ) : q.type === "MULTIPLE" ? (
                      <input
                        type="checkbox"
                        checked={o.isCorrect}
                        onChange={() => toggleCorrect(qi, oi)}
                        className="accent-ink-900"
                        title="Правильный ответ"
                      />
                    ) : (
                      <input
                        type="radio"
                        name={`correct-${qi}`}
                        checked={o.isCorrect}
                        onChange={() => setCorrect(qi, oi)}
                        className="accent-ink-900"
                        title="Правильный ответ"
                      />
                    )}
                    <input
                      className={`${inputCls} min-w-0 flex-1`}
                      value={o.text}
                      onChange={(e) =>
                        updateOption(qi, oi, { text: e.target.value })
                      }
                      placeholder={`Вариант ${oi + 1}`}
                    />
                    {q.type === "ORDERING" && (
                      <>
                        <button
                          type="button"
                          onClick={() => moveOption(qi, oi, -1)}
                          disabled={oi === 0}
                          className={smallBtn}
                          title="Выше"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveOption(qi, oi, 1)}
                          disabled={oi === q.options.length - 1}
                          className={smallBtn}
                          title="Ниже"
                        >
                          ↓
                        </button>
                      </>
                    )}
                    {q.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(qi, oi)}
                        className={btnDanger}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    updateQuestion(qi, {
                      options: [...q.options, { text: "", isCorrect: false }],
                    })
                  }
                  className="font-mono text-xs font-bold text-brand-700 underline decoration-2 underline-offset-2 hover:bg-accent-200"
                >
                  + Вариант ответа
                </button>
              </div>
            )}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          setData((d) => ({
            ...d,
            questions: [...d.questions, emptyQuestion("SINGLE")],
          }))
        }
        className={btnAdd}
      >
        + Добавить вопрос
      </button>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="border-2 border-ink-900 bg-brand-500 px-7 py-3 font-display font-bold uppercase tracking-wide text-white shadow-brutal transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal-lg active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50"
        >
          {pending ? "Сохранение…" : "Сохранить тест"}
        </button>
        {message && (
          <span
            className={`border-2 border-ink-900 px-3 py-1 font-mono text-sm font-bold ${
              message.type === "ok"
                ? "bg-lime-200 text-ink-900"
                : "bg-red-200 text-red-900"
            }`}
          >
            {message.text}
          </span>
        )}
      </div>
    </div>
  );
}
