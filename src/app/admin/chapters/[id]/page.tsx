import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ChapterEditForm } from "./ChapterEditForm";
import { BlockForms } from "./BlockForms";
import { CreateTestForm } from "./CreateTestForm";
import { deleteChapterAction } from "@/lib/actions/chapters";
import { deleteTestAction } from "@/lib/actions/tests";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const sectionTitle =
  "flex items-center gap-3 border-b-4 border-ink-900 pb-2 font-display text-xl font-bold uppercase tracking-wide text-ink-900";
const sq = (cls: string) => `h-4 w-4 border-2 border-ink-900 ${cls}`;
const btnDanger =
  "border-2 border-ink-900 bg-red-200 px-4 py-1.5 font-mono text-xs font-bold uppercase text-red-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-red-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";
const btnGhost =
  "border-2 border-ink-900 bg-white px-4 py-1.5 font-mono text-xs font-bold uppercase text-ink-600 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-ink-100 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";
const backLink =
  "inline-block border-2 border-ink-900 bg-white px-3 py-1 font-mono text-xs font-bold uppercase text-ink-700 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

export default async function AdminChapterPage({ params }: Props) {
  const { id } = await params;
  const chapter = await prisma.chapter.findUnique({
    where: { id },
    include: {
      theoryBlocks: { orderBy: { order: "asc" } },
      practiceBlocks: { orderBy: { order: "asc" } },
      tests: {
        orderBy: { order: "asc" },
        include: { _count: { select: { questions: true } } },
      },
    },
  });
  if (!chapter) notFound();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/chapters" className={backLink}>
            ← Все главы
          </Link>
          <div className="mt-4 flex items-center gap-3 sm:gap-4">
            <span className="flex h-11 w-11 shrink-0 -rotate-3 items-center justify-center border-2 border-ink-900 bg-accent-300 font-display text-lg font-bold text-ink-900 shadow-brutal sm:h-14 sm:w-14 sm:text-xl">
              {chapter.order}
            </span>
            <h2 className="min-w-0 font-display text-xl font-bold uppercase tracking-wide text-ink-900 sm:text-2xl">
              {chapter.title}
            </h2>
          </div>
        </div>
        <form action={deleteChapterAction}>
          <input type="hidden" name="id" value={chapter.id} />
          <button type="submit" className={btnDanger}>
            Удалить главу
          </button>
        </form>
      </div>

      <section className="border-2 border-ink-900 bg-white p-6 shadow-brutal">
        <h3 className="font-display mb-4 text-lg font-bold uppercase tracking-wide text-ink-900">
          Параметры главы
        </h3>
        <ChapterEditForm chapter={chapter} />
      </section>

      <section className="space-y-4">
        <h3 className={sectionTitle}>
          <span className={sq("bg-brand-500")} />
          Теоретические блоки
        </h3>
        {chapter.theoryBlocks.map((b) => (
          <BlockForms
            key={b.id}
            kind="theory"
            chapterId={chapter.id}
            block={{
              id: b.id,
              title: b.title,
              content: b.content,
              order: b.order,
              sources: b.sources,
            }}
          />
        ))}
        <BlockForms kind="theory" chapterId={chapter.id} block={null} />
      </section>

      <section className="space-y-4">
        <h3 className={sectionTitle}>
          <span className={sq("bg-accent-400")} />
          Практические работы
        </h3>
        {chapter.practiceBlocks.map((p) => (
          <BlockForms
            key={p.id}
            kind="practice"
            chapterId={chapter.id}
            block={{
              id: p.id,
              title: p.title,
              goal: p.goal ?? "",
              steps: p.steps,
              order: p.order,
              sources: p.sources,
            }}
          />
        ))}
        <BlockForms kind="practice" chapterId={chapter.id} block={null} />
      </section>

      <section className="space-y-4">
        <h3 className={sectionTitle}>
          <span className={sq("bg-pink-400")} />
          Контрольные тесты
        </h3>
        {chapter.tests.map((t) => (
          <div
            key={t.id}
            className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink-900 bg-white p-4 shadow-brutal-sm"
          >
            <div className="min-w-0">
              <Link
                href={`/admin/tests/${t.id}/edit`}
                className="font-display font-bold uppercase tracking-wide text-brand-700 hover:bg-accent-200"
              >
                {t.title}
              </Link>
              <p className="font-mono text-sm text-ink-500">
                Вопросов: {t._count.questions} · Проходной балл: {t.passScore}%
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Link href={`/admin/tests/${t.id}/edit`} className={btnGhost}>
                Редактировать
              </Link>
              <form action={deleteTestAction}>
                <input type="hidden" name="testId" value={t.id} />
                <input type="hidden" name="chapterId" value={chapter.id} />
                <button type="submit" className={btnDanger}>
                  Удалить
                </button>
              </form>
            </div>
          </div>
        ))}
        <div className="border-2 border-dashed border-ink-400 bg-white/70 p-4">
          <p className="mb-3 font-mono text-sm font-bold uppercase text-ink-600">
            Новый тест
          </p>
          <CreateTestForm chapterId={chapter.id} />
        </div>
      </section>
    </div>
  );
}
