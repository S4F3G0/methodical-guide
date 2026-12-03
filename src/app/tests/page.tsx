import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Контрольные тесты" };

const chip =
  "inline-block border-2 border-ink-900 bg-pink-200 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide text-pink-900";

export default async function TestsPage() {
  const [tests, user] = await Promise.all([
    prisma.test.findMany({
      orderBy: [{ chapter: { order: "asc" } }, { order: "asc" }],
      include: {
        chapter: { select: { id: true, title: true, order: true } },
        _count: { select: { questions: true } },
      },
    }),
    getSessionUser(),
  ]);

  const attempts = user
    ? await prisma.testAttempt.findMany({
        where: { userId: user.id },
        select: { testId: true, percent: true, passed: true },
      })
    : [];
  const bestByTest = new Map<string, number>();
  for (const a of attempts) {
    const cur = bestByTest.get(a.testId) ?? -1;
    if (a.percent > cur) bestByTest.set(a.testId, a.percent);
  }

  return (
    <div className="space-y-8">
      <div>
        <span className={chip}>Проверка знаний</span>
        <h1 className="font-display mt-3 text-3xl font-bold uppercase tracking-wide text-ink-900 sm:text-4xl">
          Контрольные тесты
        </h1>
        <p className="mt-2 font-mono text-sm text-ink-500">
          {"//"} автоматические тесты по каждой главе. Для прохождения — войдите.
        </p>
      </div>

      {tests.length === 0 ? (
        <div className="border-2 border-dashed border-ink-400 bg-white p-8 text-center text-ink-500">
          Тесты пока не добавлены.
        </div>
      ) : (
        <div className="grid gap-5">
          {tests.map((t) => {
            const best = bestByTest.get(t.id);
            return (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-4 border-2 border-ink-900 border-l-8 border-l-pink-400 bg-white p-5 shadow-brutal-sm"
              >
                <div>
                  <p className="font-mono text-xs font-bold uppercase text-pink-700">
                    <Link
                      href={`/chapters/${t.chapter.id}`}
                      className="hover:bg-pink-200"
                    >
                      Глава {t.chapter.order}. {t.chapter.title}
                    </Link>
                  </p>
                  <h2 className="font-display mt-1 text-xl font-bold uppercase tracking-wide text-ink-900">
                    {t.title}
                  </h2>
                  <p className="mt-1 font-mono text-sm text-ink-500">
                    Вопросов: {t._count.questions} · Проходной балл:{" "}
                    {t.passScore}%
                    {best !== undefined && (
                      <span
                        className={`ml-2 inline-block border px-1.5 py-0.5 text-xs font-bold ${
                          best >= t.passScore
                            ? "border-ink-900 bg-lime-200 text-ink-900"
                            : "border-ink-900 bg-red-200 text-red-900"
                        }`}
                      >
                        Лучший: {best}%
                      </span>
                    )}
                  </p>
                </div>
                {user ? (
                  <Link
                    href={`/tests/${t.id}`}
                    className="border-2 border-ink-900 bg-brand-500 px-5 py-2.5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                  >
                    {best !== undefined ? "Ещё раз" : "Пройти"}
                  </Link>
                ) : (
                  <Link
                    href={`/login?next=/tests/${t.id}`}
                    className="border-2 border-ink-900 bg-accent-300 px-5 py-2 font-display text-sm font-bold uppercase tracking-wide text-ink-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-200 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                  >
                    Войти
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
