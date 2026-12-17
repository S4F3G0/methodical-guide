import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const CARD_STYLES = [
  {
    chip: "bg-brand-500 text-white",
    badge: "bg-brand-100 text-brand-900",
  },
  {
    chip: "bg-accent-300 text-ink-900",
    badge: "bg-accent-100 text-ink-900",
  },
  {
    chip: "bg-pink-400 text-white",
    badge: "bg-pink-100 text-pink-900",
  },
  {
    chip: "bg-lime-300 text-ink-900",
    badge: "bg-lime-100 text-lime-900",
  },
  {
    chip: "bg-sky-400 text-white",
    badge: "bg-sky-100 text-sky-900",
  },
];

const btnPrimary =
  "inline-block border-2 border-ink-900 bg-accent-300 px-6 py-2.5 font-display text-sm font-bold uppercase tracking-wide text-ink-900 shadow-brutal transition hover:-translate-y-0.5 hover:bg-accent-200 hover:shadow-brutal-lg active:translate-x-1 active:translate-y-1 active:shadow-none";
const btnGhost =
  "inline-block border-2 border-white bg-transparent px-6 py-2.5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-none transition hover:-translate-y-0.5 hover:bg-white hover:text-ink-900";

export default async function HomePage() {
  const chapters = await prisma.chapter.findMany({
    orderBy: { order: "asc" },
    include: {
      _count: {
        select: {
          theoryBlocks: true,
          practiceBlocks: true,
          tests: true,
        },
      },
    },
  });

  return (
    <div className="space-y-10">
      <section className="relative border-2 border-ink-900 bg-brand-500 p-6 text-white shadow-brutal-lg sm:p-10">
        <span className="absolute left-4 top-4 font-display text-3xl font-bold text-accent-300">
          +
        </span>
        <span className="absolute bottom-4 right-4 font-display text-3xl font-bold text-accent-300">
          +
        </span>
        <span className="absolute right-8 top-6 hidden -rotate-6 border-2 border-ink-900 bg-accent-300 px-3 py-1 font-mono text-xs font-bold uppercase text-ink-900 shadow-brutal-sm sm:inline-block">
          Учебник / 2026
        </span>
        <h1 className="font-display max-w-2xl text-3xl font-bold uppercase leading-tight tracking-wide sm:text-5xl">
          ЭМТ по Adobe Photoshop
        </h1>
        <p className="mt-4 max-w-xl font-mono text-[15px] text-brand-100">
          {"//"} электронное методическое пособие: теория, практические работы и
          автоматические контрольные тесты. Материалы открыты для всех.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link href="/theory" className={btnPrimary}>
            К теории
          </Link>
          <Link href="/tests" className={btnGhost}>
            К контрольным
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center gap-3">
          <span className="h-4 w-4 border-2 border-ink-900 bg-accent-300" />
          <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-ink-900">
            Главы пособия
          </h2>
          <span className="h-0 flex-1 border-t-2 border-ink-900/20" />
        </div>
        {chapters.length === 0 ? (
          <div className="border-2 border-dashed border-ink-400 bg-white p-8 text-center text-ink-500">
            Главы пока не добавлены. Администратор может создать их в
            админ-панели.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {chapters.map((ch, i) => {
              const style = CARD_STYLES[i % CARD_STYLES.length];
              return (
                <Link
                  key={ch.id}
                  href={`/chapters/${ch.id}`}
                  className="group block border-2 border-ink-900 bg-white p-6 shadow-brutal transition hover:-translate-y-1 hover:shadow-brutal-lg"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-12 w-12 shrink-0 -rotate-3 items-center justify-center border-2 border-ink-900 font-display text-xl font-bold shadow-brutal-sm transition group-hover:rotate-0 ${style.chip}`}
                    >
                      {ch.order}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold uppercase leading-snug text-ink-900">
                        {ch.title}
                      </h3>
                      {ch.description && (
                        <p className="mt-1 line-clamp-2 text-[15px] text-ink-600">
                          {ch.description}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[
                          ["Теория", ch._count.theoryBlocks],
                          ["Практика", ch._count.practiceBlocks],
                          ["Тесты", ch._count.tests],
                        ].map(([label, count]) => (
                          <span
                            key={label}
                            className={`border border-ink-900 px-2 py-0.5 font-mono text-xs font-bold ${style.badge}`}
                          >
                            {label}: {count}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
