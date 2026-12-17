import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TestEditor } from "./TestEditor";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditTestPage({ params }: Props) {
  const { id } = await params;
  const test = await prisma.test.findUnique({
    where: { id },
    include: {
      chapter: { select: { id: true, title: true } },
      questions: {
        orderBy: { order: "asc" },
        include: { options: { orderBy: { order: "asc" } } },
      },
    },
  });
  if (!test) notFound();

  const initial = {
    id: test.id,
    chapterId: test.chapter.id,
    title: test.title,
    description: test.description ?? "",
    passScore: test.passScore,
    questions: test.questions.map((q) => ({
      type: q.type,
      text: q.text,
      options: q.options.map((o) => ({
        text: o.text,
        isCorrect: o.isCorrect,
      })),
      pairs: (Array.isArray(q.pairs) ? q.pairs : []) as {
        left: string;
        right: string;
      }[],
      acceptedAnswers: (Array.isArray(q.acceptedAnswers)
        ? q.acceptedAnswers
        : []) as string[],
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/admin/chapters/${test.chapter.id}`}
          className="inline-block border-2 border-ink-900 bg-white px-3 py-1 font-mono text-xs font-bold uppercase text-ink-700 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          ← {test.chapter.title}
        </Link>
        <h2 className="font-display mt-4 text-2xl font-bold uppercase tracking-wide text-ink-900">
          Редактор теста
        </h2>
      </div>
      <TestEditor initial={initial} />
    </div>
  );
}
