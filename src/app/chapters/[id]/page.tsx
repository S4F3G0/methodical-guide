import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Markdown } from "@/components/Markdown";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const sourcesBlock = (sources: unknown) =>
  Array.isArray(sources) && sources.length > 0 ? (
    <div className="mt-4 border-2 border-ink-900 bg-ink-50 px-4 py-3">
      <p className="mb-1 font-mono text-xs font-bold uppercase tracking-wide text-ink-500">
        Источники:
      </p>
      <ul className="list-inside list-disc space-y-1 text-sm">
        {(sources as { title: string; url: string }[]).map((s, i) => (
          <li key={i}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-700 underline decoration-2 underline-offset-2 hover:bg-accent-200"
            >
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

const sectionTitle =
  "flex items-center gap-3 border-b-4 border-ink-900 pb-2 font-display text-xl font-bold uppercase tracking-wide text-ink-900";
const sq = (cls: string) => `h-4 w-4 border-2 border-ink-900 ${cls}`;
const backLink =
  "inline-block border-2 border-ink-900 bg-white px-3 py-1 font-mono text-xs font-bold uppercase text-ink-700 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";
const btnPrimary =
  "border-2 border-ink-900 bg-brand-500 px-5 py-2 font-display text-sm font-bold uppercase tracking-wide text-white shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-brand-400 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";
const btnOutline =
  "border-2 border-ink-900 bg-white px-5 py-2 font-display text-sm font-bold uppercase tracking-wide text-ink-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

export default async function ChapterPage({ params }: Props) {
  const { id } = await params;
  const [chapter, user] = await Promise.all([
    prisma.chapter.findUnique({
      where: { id },
      include: {
        theoryBlocks: { orderBy: { order: "asc" } },
        practiceBlocks: { orderBy: { order: "asc" } },
        tests: {
          orderBy: { order: "asc" },
          include: { _count: { select: { questions: true } } },
        },
      },
    }),
    getSessionUser(),
  ]);
  if (!chapter) notFound();

  const attempts = user
    ? await prisma.testAttempt.findMany({
        where: { userId: user.id, test: { chapterId: id } },
        select: { testId: true, percent: true, passed: true },
      })
    : [];
  const bestByTest = new Map<string, number>();
  for (const a of attempts) {
    const cur = bestByTest.get(a.testId) ?? -1;
    if (a.percent > cur) bestByTest.set(a.testId, a.percent);
  }

  return (
    <div className="space-y-10">
      <div>
        <Link href="/" className={backLink}>
          ← Все главы
        </Link>
        <div className="mt-4 flex items-center gap-3 sm:gap-4">
          <span className="flex h-12 w-12 shrink-0 -rotate-3 items-center justify-center border-2 border-ink-900 bg-accent-300 font-display text-xl font-bold text-ink-900 shadow-brutal sm:h-16 sm:w-16 sm:text-2xl">
            {chapter.order}
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold uppercase leading-tight tracking-wide text-ink-900 sm:text-3xl">
              {chapter.title}
            </h1>
            {chapter.description && (
              <p className="mt-1 text-ink-600">{chapter.description}</p>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-6">
        <h2 className={sectionTitle}>
          <span className={sq("bg-brand-500")} />
          Теоретический блок
        </h2>
        {chapter.theoryBlocks.length === 0 && (
          <p className="text-ink-500">Материалы теории пока не добавлены.</p>
        )}
        {chapter.theoryBlocks.map((b) => (
          <article
            key={b.id}
            id={`theory-${b.id}`}
            className="scroll-mt-24 border-2 border-ink-900 border-l-8 border-l-brand-500 bg-white p-6 shadow-brutal-sm"
          >
            <h3 className="font-display mb-3 text-lg font-bold uppercase tracking-wide text-ink-900">
              {b.title}
            </h3>
            <Markdown>{b.content}</Markdown>
            {sourcesBlock(b.sources)}
          </article>
        ))}
      </section>

      <section className="space-y-6">
        <h2 className={sectionTitle}>
          <span className={sq("bg-accent-400")} />
          Практические работы
        </h2>
        {chapter.practiceBlocks.length === 0 && (
          <p className="text-ink-500">Практические работы пока не добавлены.</p>
        )}
        {chapter.practiceBlocks.map((p) => (
          <article
            key={p.id}
            id={`practice-${p.id}`}
            className="scroll-mt-24 border-2 border-ink-900 border-l-8 border-l-accent-400 bg-white p-6 shadow-brutal-sm"
          >
            <h3 className="font-display mb-2 text-lg font-bold uppercase tracking-wide text-ink-900">
              {p.title}
            </h3>
            {p.goal && (
              <p className="mb-3 border-2 border-ink-900 bg-accent-50 px-3 py-2 font-mono text-sm text-ink-800">
                <span className="font-bold">ЦЕЛЬ: </span>
                {p.goal}
              </p>
            )}
            {Array.isArray(p.steps) && p.steps.length > 0 && (
              <ol className="list-decimal space-y-1 border-l-2 border-ink-300 pl-5 text-sm">
                {(p.steps as string[]).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            )}
            {sourcesBlock(p.sources)}
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className={sectionTitle}>
          <span className={sq("bg-pink-400")} />
          Контрольные тесты
        </h2>
        {chapter.tests.length === 0 && (
          <p className="text-ink-500">Тесты пока не добавлены.</p>
        )}
        {chapter.tests.map((t) => {
          const best = bestByTest.get(t.id);
          return (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink-900 bg-white p-5 shadow-brutal-sm"
            >
              <div>
                <Link
                  href={`/tests/${t.id}`}
                  className="font-display text-lg font-bold uppercase tracking-wide text-brand-700 hover:bg-accent-200"
                >
                  {t.title}
                </Link>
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
                <Link href={`/tests/${t.id}`} className={btnPrimary}>
                  {best !== undefined ? "Ещё раз" : "Пройти"}
                </Link>
              ) : (
                <Link href={`/login?next=/tests/${t.id}`} className={btnOutline}>
                  Войти
                </Link>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
