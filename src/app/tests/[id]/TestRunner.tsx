"use client";

import { useState, useTransition } from "react";
import { submitTestAction, type SubmitResult } from "@/lib/actions/tests";

type Question = {
  id: string;
  text: string;
  options: { id: string; text: string }[];
};

const btnPrimary =
  "border-2 border-ink-900 bg-brand-500 px-8 py-3 font-display text-base font-bold uppercase tracking-wide text-white shadow-brutal transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal-lg active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50";
const btnGhost =
  "border-2 border-ink-900 bg-white px-6 py-2.5 font-display text-sm font-bold uppercase tracking-wide text-ink-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

export function TestRunner({
  testId,
  questions,
  passScore,
}: {
  testId: string;
  questions: Question[];
  passScore: number;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const allAnswered = questions.every((q) => answers[q.id]);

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
              <ul className="mt-3 space-y-1.5 font-mono text-sm">
                {q.options.map((o) => {
                  const isChosen = o.id === q.chosenId;
                  return (
                    <li
                      key={o.id}
                      className={
                        o.isCorrect
                          ? "font-bold text-green-800"
                          : isChosen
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
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            setResult(null);
            setAnswers({});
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
              <p className="font-semibold">{q.text}</p>
              <div className="mt-3 space-y-2">
                {q.options.map((o) => (
                  <label
                    key={o.id}
                    className="flex cursor-pointer items-center gap-3 border-2 border-ink-300 bg-white px-4 py-2.5 text-sm transition has-checked:border-ink-900 has-checked:bg-accent-200 has-checked:shadow-brutal-sm hover:border-ink-900"
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === o.id}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: o.id }))
                      }
                      className="accent-ink-900"
                    />
                    {o.text}
                  </label>
                ))}
              </div>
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
