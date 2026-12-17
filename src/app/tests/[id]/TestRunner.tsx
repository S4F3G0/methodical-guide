"use client";

import { useState, useTransition } from "react";
import { submitTestAction, type SubmitResult } from "@/lib/actions/tests";

type Option = { id: string; text: string };
type MatchPair = { left: string; options: string[] };
type Question = {
  id: string;
  text: string;
  type: "SINGLE" | "MULTIPLE" | "MATCHING" | "ORDERING" | "TEXT";
  options?: Option[];
  pairs?: MatchPair[];
};

type AnswerValue = string | string[];

const TYPE_TAGS: Record<Question["type"], string> = {
  SINGLE: "один ответ",
  MULTIPLE: "несколько ответов",
  MATCHING: "соответствие",
  ORDERING: "порядок",
  TEXT: "текст",
};

const btnPrimary =
  "border-2 border-ink-900 bg-brand-500 px-8 py-3 font-display text-base font-bold uppercase tracking-wide text-white shadow-brutal transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal-lg active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50";
const btnGhost =
  "border-2 border-ink-900 bg-white px-6 py-2.5 font-display text-sm font-bold uppercase tracking-wide text-ink-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";
const optionCls =
  "flex cursor-pointer items-center gap-3 border-2 border-ink-300 bg-white px-4 py-2.5 text-sm transition has-checked:border-ink-900 has-checked:bg-accent-200 has-checked:shadow-brutal-sm hover:border-ink-900";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function initAnswers(questions: Question[]): Record<string, AnswerValue> {
  const init: Record<string, AnswerValue> = {};
  for (const q of questions) {
    if (q.type === "ORDERING") {
      init[q.id] = shuffle((q.options ?? []).map((o) => o.id));
    } else if (q.type === "MATCHING") {
      init[q.id] = (q.pairs ?? []).map(() => "");
    } else if (q.type === "MULTIPLE") {
      init[q.id] = [];
    } else {
      init[q.id] = "";
    }
  }
  return init;
}

function isAnswered(q: Question, v: AnswerValue | undefined): boolean {
  if (v === undefined) return false;
  if (q.type === "MULTIPLE") return Array.isArray(v) && v.length > 0;
  if (q.type === "MATCHING")
    return Array.isArray(v) && v.length > 0 && v.every((s) => !!s);
  if (q.type === "ORDERING")
    return Array.isArray(v) && v.length === (q.options?.length ?? 0);
  return typeof v === "string" && v.length > 0;
}

export function TestRunner({
  testId,
  questions,
  passScore,
}: {
  testId: string;
  questions: Question[];
  passScore: number;
}) {
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(() =>
    initAnswers(questions)
  );
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const allAnswered = questions.every((q) => isAnswered(q, answers[q.id]));

  function setSingle(qid: string, value: string) {
    setAnswers((prev) => ({ ...prev, [qid]: value }));
  }

  function toggleMulti(qid: string, oid: string) {
    setAnswers((prev) => {
      const cur = Array.isArray(prev[qid]) ? (prev[qid] as string[]) : [];
      return {
        ...prev,
        [qid]: cur.includes(oid) ? cur.filter((x) => x !== oid) : [...cur, oid],
      };
    });
  }

  function setMatch(qid: string, pairIdx: number, value: string) {
    setAnswers((prev) => {
      const cur = Array.isArray(prev[qid]) ? [...(prev[qid] as string[])] : [];
      cur[pairIdx] = value;
      return { ...prev, [qid]: cur };
    });
  }

  function moveOrdering(qid: string, idx: number, dir: -1 | 1) {
    setAnswers((prev) => {
      const cur = Array.isArray(prev[qid]) ? [...(prev[qid] as string[])] : [];
      const j = idx + dir;
      if (j < 0 || j >= cur.length) return prev;
      [cur[idx], cur[j]] = [cur[j], cur[idx]];
      return { ...prev, [qid]: cur };
    });
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      const res = await submitTestAction({ testId, answers });
      if ("error" in res) {
        setError(res.error);
      } else {
        setResult(res);
      }
    });
  }

  if (result && !("error" in result)) {
    return (
      <div className="space-y-6">
        <div
          className={`border-2 border-ink-900 p-6 text-center shadow-brutal sm:p-8 ${
            result.passed ? "bg-lime-200" : "bg-red-200"
          }`}
        >
          <div
            className={`mx-auto flex h-28 w-28 -rotate-3 items-center justify-center border-2 border-ink-900 font-display text-5xl font-bold text-ink-900 shadow-brutal ${
              result.passed ? "bg-lime-300" : "bg-red-300"
            }`}
          >
            {result.percent}%
          </div>
          <p className="font-display mt-5 text-3xl font-bold uppercase tracking-wide">
            {result.passed ? "Тест пройден!" : "Тест не пройден"}
          </p>
          <p className="mt-2 font-mono text-sm text-ink-700">
            Правильных ответов: {result.score} из {result.total} · Проходной
            балл: {passScore}%
          </p>
        </div>

        <div className="space-y-4">
          {result.review.map((q, i) => (
            <div
              key={q.questionId}
              className={`border-2 border-ink-900 bg-white p-4 shadow-brutal-sm sm:p-5 ${
                q.correct ? "border-l-8 border-l-lime-400" : "border-l-8 border-l-red-400"
              }`}
            >
              <p className="font-semibold">
                {i + 1}. {q.text}{" "}
                <span className="ml-1 inline-block border border-ink-900 bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink-500">
                  {TYPE_TAGS[q.type]}
                </span>{" "}
                <span
                  className={`ml-2 inline-block border border-ink-900 px-1.5 py-0.5 font-mono text-xs font-bold ${
                    q.correct
                      ? "bg-lime-200 text-ink-900"
                      : "bg-red-200 text-red-900"
                  }`}
                >
                  {q.correct ? "верно" : "неверно"}
                </span>
              </p>

              {(q.type === "SINGLE" || q.type === "MULTIPLE") && (
                <ul className="mt-3 space-y-1.5 font-mono text-sm">
                  {q.options.map((o) => {
                    const chosen =
                      q.type === "SINGLE"
                        ? o.id === q.chosenId
                        : (q.chosenIds ?? []).includes(o.id);
                    return (
                      <li
                        key={o.id}
                        className={
                          o.isCorrect
                            ? "font-bold text-green-800"
                            : chosen
                              ? "text-red-700 line-through"
                              : "text-ink-600"
                        }
                      >
                        {o.text}
                        {o.isCorrect && " ✓"}
                      </li>
                    );
                  })}
                </ul>
              )}

              {q.type === "ORDERING" && q.correctOrder && (
                <div className="mt-3 space-y-2 font-mono text-sm">
                  <p className="font-bold uppercase text-ink-500">
                    Правильный порядок:
                  </p>
                  <ol className="list-decimal space-y-1 border-l-2 border-ink-300 pl-5">
                    {q.correctOrder.map((oid) => {
                      const opt = q.options.find((o) => o.id === oid);
                      return <li key={oid}>{opt?.text ?? oid}</li>;
                    })}
                  </ol>
                  {q.chosenIds &&
                    q.chosenIds.join(",") !== q.correctOrder.join(",") && (
                      <>
                        <p className="font-bold uppercase text-red-700">
                          Ваш порядок:
                        </p>
                        <ol className="list-decimal space-y-1 border-l-2 border-red-300 pl-5 text-red-800">
                          {q.chosenIds.map((oid, idx) => {
                            const opt = q.options.find((o) => o.id === oid);
                            return (
                              <li key={`${oid}-${idx}`}>
                                {opt?.text ?? oid}
                              </li>
                            );
                          })}
                        </ol>
                      </>
                    )}
                </div>
              )}

              {q.type === "MATCHING" && q.pairs && (
                <ul className="mt-3 space-y-1.5 font-mono text-sm">
                  {q.pairs.map((p, pi) => {
                    const ok = p.chosen === p.right;
                    return (
                      <li key={pi} className="flex flex-wrap items-baseline gap-2">
                        <span className="font-semibold">{p.left}</span>
                        <span className="text-ink-400">→</span>
                        <span className={ok ? "font-bold text-green-800" : "text-red-700"}>
                          {p.chosen ?? "—"}
                        </span>
                        {!ok && (
                          <span className="text-ink-500">
                            (верно: {p.right})
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {q.type === "TEXT" && (
                <div className="mt-3 font-mono text-sm">
                  <p>
                    <span className="font-bold uppercase text-ink-500">
                      Ваш ответ:{" "}
                    </span>
                    <span className={q.correct ? "font-bold text-green-800" : "text-red-700"}>
                      {q.chosenText || "—"}
                    </span>
                  </p>
                  {!q.correct && q.acceptedAnswers && (
                    <p className="mt-1 text-ink-600">
                      Допустимые ответы: {q.acceptedAnswers.join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            setResult(null);
            setAnswers(initAnswers(questions));
          }}
          className={btnGhost}
        >
          Пройти ещё раз
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {questions.map((q, i) => (
        <fieldset
          key={q.id}
          className="border-2 border-ink-900 border-l-8 border-l-pink-400 bg-white p-4 shadow-brutal-sm sm:p-5"
        >
          <legend className="sr-only">Вопрос {i + 1}</legend>
          <div className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 rotate-3 items-center justify-center border-2 border-ink-900 bg-pink-300 font-display text-base font-bold text-ink-900 shadow-brutal-sm">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {q.text}{" "}
                <span className="ml-1 inline-block border border-ink-900 bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink-500">
                  {TYPE_TAGS[q.type]}
                </span>
              </p>

              {(q.type === "SINGLE" || q.type === "MULTIPLE") && (
                <div className="mt-3 space-y-2">
                  {(q.options ?? []).map((o) =>
                    q.type === "MULTIPLE" ? (
                      <label
                        key={o.id}
                        className={`${optionCls} has-checked:bg-accent-200`}
                      >
                        <input
                          type="checkbox"
                          checked={
                            Array.isArray(answers[q.id]) &&
                            (answers[q.id] as string[]).includes(o.id)
                          }
                          onChange={() => toggleMulti(q.id, o.id)}
                          className="accent-ink-900"
                        />
                        {o.text}
                      </label>
                    ) : (
                      <label key={o.id} className={optionCls}>
                        <input
                          type="radio"
                          name={q.id}
                          checked={answers[q.id] === o.id}
                          onChange={() => setSingle(q.id, o.id)}
                          className="accent-ink-900"
                        />
                        {o.text}
                      </label>
                    )
                  )}
                </div>
              )}

              {q.type === "ORDERING" && (
                <div className="mt-3 space-y-2">
                  <p className="font-mono text-xs font-bold uppercase text-ink-400">
                    Расположите в правильном порядке (кнопки ↑ ↓)
                  </p>
                  {(Array.isArray(answers[q.id])
                    ? (answers[q.id] as string[])
                    : []
                  ).map((oid, idx) => {
                    const opt = (q.options ?? []).find((o) => o.id === oid);
                    return (
                      <div
                        key={oid}
                        className="flex items-center gap-2 border-2 border-ink-300 bg-white px-3 py-2"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink-900 bg-pink-200 font-display text-xs font-bold text-ink-900">
                          {idx + 1}
                        </span>
                        <span className="min-w-0 flex-1 text-sm">
                          {opt?.text ?? oid}
                        </span>
                        <button
                          type="button"
                          onClick={() => moveOrdering(q.id, idx, -1)}
                          disabled={idx === 0}
                          className="border border-ink-900 bg-white px-2 py-0.5 font-mono text-xs font-bold disabled:opacity-30"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveOrdering(q.id, idx, 1)}
                          disabled={
                            idx ===
                            (Array.isArray(answers[q.id])
                              ? (answers[q.id] as string[]).length
                              : 0) - 1
                          }
                          className="border border-ink-900 bg-white px-2 py-0.5 font-mono text-xs font-bold disabled:opacity-30"
                        >
                          ↓
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {q.type === "MATCHING" && (
                <div className="mt-3 space-y-2">
                  {(q.pairs ?? []).map((p, pi) => (
                    <div
                      key={pi}
                      className="flex flex-wrap items-center gap-3 border-2 border-ink-300 bg-white px-3 py-2"
                    >
                      <span className="min-w-32 flex-1 text-sm font-semibold">
                        {p.left}
                      </span>
                      <span className="font-mono text-xs font-bold text-ink-400">
                        →
                      </span>
                      <select
                        value={
                          Array.isArray(answers[q.id])
                            ? ((answers[q.id] as string[])[pi] ?? "")
                            : ""
                        }
                        onChange={(e) => setMatch(q.id, pi, e.target.value)}
                        className="min-w-40 flex-1 border-2 border-ink-300 bg-white px-2 py-1.5 text-sm focus:border-ink-900 focus:outline-none"
                      >
                        <option value="">— выберите —</option>
                        {p.options.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}

              {q.type === "TEXT" && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={
                      typeof answers[q.id] === "string" ? answers[q.id] : ""
                    }
                    onChange={(e) => setSingle(q.id, e.target.value)}
                    className="w-full border-2 border-ink-300 bg-white px-4 py-2.5 text-sm transition focus:border-ink-900 focus:shadow-brutal-sm focus:outline-none"
                    placeholder="Введите ответ…"
                  />
                </div>
              )}
            </div>
          </div>
        </fieldset>
      ))}

      {error && (
        <p className="border-2 border-ink-900 bg-red-200 px-4 py-3 font-mono text-sm font-bold text-red-900 shadow-brutal-sm">
          {error}
        </p>
      )}

      <button onClick={submit} disabled={pending || !allAnswered} className={btnPrimary}>
        {pending
          ? "Проверка…"
          : allAnswered
            ? "Завершить тест"
            : "Ответьте на все вопросы"}
      </button>
    </div>
  );
}
