import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Markdown } from "@/components/Markdown";

export const dynamic = "force-dynamic";
export const metadata = { title: "Теория" };

const chip =
  "inline-block border-2 border-ink-900 bg-brand-100 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide text-brand-900";

export default async function TheoryPage() {
  const chapters = await prisma.chapter.findMany({
    orderBy: { order: "asc" },
    include: { theoryBlocks: { orderBy: { order: "asc" } } },
  });

  const blocks = chapters.flatMap((ch) =>
    ch.theoryBlocks.map((b) => ({ ...b, chapter: ch }))
  );

  return (
    <div className="space-y-8">
      <div>
        <span className={chip}>Конспекты</span>
        <h1 className="font-display mt-3 text-3xl font-bold uppercase tracking-wide text-ink-900 sm:text-4xl">
          Теоретический материал
        </h1>
        <p className="mt-2 font-mono text-sm text-ink-500">
          {"//"} все конспекты и методические материалы по главам
        </p>
      </div>

      {blocks.length === 0 ? (
        <div className="border-2 border-dashed border-ink-400 bg-white p-8 text-center text-ink-500">
          Материалы теории пока не добавлены.
        </div>
      ) : (
        blocks.map((b) => (
          <article
            key={b.id}
            id={`theory-${b.id}`}
            className="scroll-mt-24 border-2 border-ink-900 border-l-8 border-l-brand-500 bg-white p-6 shadow-brutal"
          >
            <Link
              href={`/chapters/${b.chapter.id}`}
              className="mb-3 inline-block border border-ink-900 bg-brand-100 px-2 py-0.5 font-mono text-xs font-bold uppercase text-brand-900 transition hover:bg-accent-300"
            >
              Глава {b.chapter.order}. {b.chapter.title}
            </Link>
            <h2 className="font-display mb-4 text-2xl font-bold uppercase tracking-wide text-ink-900">
              {b.title}
            </h2>
            <Markdown>{b.content}</Markdown>
          </article>
        ))
      )}
    </div>
  );
}
