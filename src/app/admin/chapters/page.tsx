import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CreateChapterForm } from "./CreateChapterForm";

export const dynamic = "force-dynamic";

const CHIPS = [
  "bg-brand-500 text-white",
  "bg-accent-300 text-ink-900",
  "bg-lime-300 text-ink-900",
  "bg-sky-300 text-ink-900",
];

export default async function AdminChaptersPage() {
  const chapters = await prisma.chapter.findMany({
    orderBy: { order: "asc" },
    include: {
      _count: { select: { theoryBlocks: true, practiceBlocks: true, tests: true } },
    },
  });

  return (
    <div className="space-y-8">
      <section className="border-2 border-ink-900 bg-white p-6 shadow-brutal">
        <h2 className="font-display mb-4 text-lg font-bold uppercase tracking-wide text-ink-900">
          Новая глава
        </h2>
        <CreateChapterForm />
      </section>

      <div className="space-y-4">
        {chapters.map((ch, i) => (
          <Link
            key={ch.id}
            href={`/admin/chapters/${ch.id}`}
            className="flex items-center gap-4 border-2 border-ink-900 bg-white p-4 shadow-brutal-sm transition hover:-translate-y-0.5 hover:shadow-brutal"
          >
            <span
              className={`flex h-12 w-12 shrink-0 -rotate-3 items-center justify-center border-2 border-ink-900 font-display text-xl font-bold shadow-brutal-sm transition hover:rotate-0 ${CHIPS[i % CHIPS.length]}`}
            >
              {ch.order}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display font-bold uppercase tracking-wide text-ink-900">
                Глава {ch.order}. {ch.title}
              </p>
              {ch.description && (
                <p className="truncate font-mono text-xs text-ink-500">
                  {ch.description}
                </p>
              )}
            </div>
            <div className="hidden shrink-0 gap-2 font-mono text-xs font-bold sm:flex">
              <span className="border border-ink-900 bg-brand-100 px-2 py-0.5 text-brand-900">
                Т: {ch._count.theoryBlocks}
              </span>
              <span className="border border-ink-900 bg-accent-100 px-2 py-0.5 text-ink-900">
                П: {ch._count.practiceBlocks}
              </span>
              <span className="border border-ink-900 bg-pink-200 px-2 py-0.5 text-pink-900">
                Тесты: {ch._count.tests}
              </span>
            </div>
          </Link>
        ))}
        {chapters.length === 0 && (
          <p className="text-ink-500">Глав пока нет — создайте первую выше.</p>
        )}
      </div>
    </div>
  );
}
