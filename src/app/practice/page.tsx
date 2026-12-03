import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = { title: "Практика" };

const chip =
  "inline-block border-2 border-ink-900 bg-accent-300 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide text-ink-900";

export default async function PracticePage() {
  const chapters = await prisma.chapter.findMany({
    orderBy: { order: "asc" },
    include: { practiceBlocks: { orderBy: { order: "asc" } } },
  });

  const blocks = chapters.flatMap((ch) =>
    ch.practiceBlocks.map((b) => ({ ...b, chapter: ch }))
  );

  return (
    <div className="space-y-8">
      <div>
        <span className={chip}>Лабораторные</span>
        <h1 className="font-display mt-3 text-3xl font-bold uppercase tracking-wide text-ink-900 sm:text-4xl">
          Практические работы
        </h1>
        <p className="mt-2 font-mono text-sm text-ink-500">
          {"//"} лабораторные и практические задания по всем главам
        </p>
      </div>

      {blocks.length === 0 ? (
        <div className="border-2 border-dashed border-ink-400 bg-white p-8 text-center text-ink-500">
          Практические работы пока не добавлены.
        </div>
      ) : (
        blocks.map((p, i) => (
          <article
            key={p.id}
            id={`practice-${p.id}`}
            className="scroll-mt-24 border-2 border-ink-900 border-l-8 border-l-accent-400 bg-white p-6 shadow-brutal"
          >
            <Link
              href={`/chapters/${p.chapter.id}`}
              className="mb-3 inline-block border border-ink-900 bg-accent-100 px-2 py-0.5 font-mono text-xs font-bold uppercase text-ink-900 transition hover:bg-accent-300"
            >
              Глава {p.chapter.order}. {p.chapter.title}
            </Link>
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 rotate-3 items-center justify-center border-2 border-ink-900 bg-lime-300 font-display text-base font-bold text-ink-900 shadow-brutal-sm">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-ink-900">
                  {p.title}
                </h2>
                {p.goal && (
                  <p className="mt-3 border-2 border-ink-900 bg-accent-50 px-3 py-2 font-mono text-sm text-ink-800">
                    <span className="font-bold">ЦЕЛЬ: </span>
                    {p.goal}
                  </p>
                )}
                {Array.isArray(p.steps) && p.steps.length > 0 && (
                  <ol className="mt-3 list-decimal space-y-1.5 border-l-2 border-ink-300 pl-6 text-[15px]">
                    {(p.steps as string[]).map((s, j) => (
                      <li key={j}>{s}</li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
