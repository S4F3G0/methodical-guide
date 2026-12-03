import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getTestForStudent } from "@/lib/actions/tests";
import { TestRunner } from "./TestRunner";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function TestPage({ params }: Props) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?next=/tests/${id}`);
  }

  const test = await getTestForStudent(id);
  if (!test) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/chapters/${test.chapter.id}`}
          className="inline-block border-2 border-ink-900 bg-white px-3 py-1 font-mono text-xs font-bold uppercase text-ink-700 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          ← {test.chapter.title}
        </Link>
        <h1 className="font-display mt-4 text-3xl font-bold uppercase leading-tight tracking-wide text-ink-900">
          {test.title}
        </h1>
        {test.description && (
          <p className="mt-1 text-ink-600">{test.description}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <span className="border-2 border-ink-900 bg-pink-200 px-3 py-1 font-mono text-sm font-bold uppercase text-pink-900">
            Вопросов: {test.questions.length}
          </span>
          <span className="border-2 border-ink-900 bg-brand-100 px-3 py-1 font-mono text-sm font-bold uppercase text-brand-900">
            Проходной балл: {test.passScore}%
          </span>
        </div>
      </div>
      <TestRunner testId={test.id} questions={test.questions} passScore={test.passScore} />
    </div>
  );
}
