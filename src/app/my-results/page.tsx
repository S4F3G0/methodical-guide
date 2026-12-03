import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getMyAttempts } from "@/lib/actions/tests";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Мои результаты" };

export default async function MyResultsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/my-results");

  const attempts = await getMyAttempts(user.id);

  return (
    <div className="space-y-8">
      <div>
        <span className="mb-3 inline-block -rotate-1 border-2 border-ink-900 bg-lime-300 px-3 py-1 font-mono text-xs font-bold uppercase text-ink-900 shadow-brutal-sm">
          Прогресс
        </span>
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide text-ink-900">
          Мои результаты
        </h1>
      </div>
      {attempts.length === 0 ? (
        <div className="border-2 border-dashed border-ink-400 bg-white p-8 text-center text-ink-500">
          Вы ещё не проходили тесты. Откройте главу и перейдите к контрольной
          работе.
        </div>
      ) : (
        <div className="overflow-x-auto border-2 border-ink-900 bg-white shadow-brutal">
          <table className="w-full min-w-[42rem] text-sm">
            <thead>
              <tr className="border-b-2 border-ink-900 bg-ink-900 text-left text-ink-100">
                <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
                  Тест
                </th>
                <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
                  Дата
                </th>
                <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
                  Результат
                </th>
                <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
                  Статус
                </th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-ink-200">
              {attempts.map((a) => (
                <tr key={a.id} className="transition hover:bg-accent-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/tests/${a.test.id}`}
                      className="font-bold text-brand-700 underline decoration-2 underline-offset-2 hover:bg-accent-200"
                    >
                      {a.test.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono text-ink-500">
                    {new Date(a.createdAt).toLocaleString("ru-RU")}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold">
                    {a.score}/{a.total} ({a.percent}%)
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block border border-ink-900 px-2 py-0.5 font-mono text-xs font-bold ${
                        a.passed
                          ? "bg-lime-200 text-ink-900"
                          : "bg-red-200 text-red-900"
                      }`}
                    >
                      {a.passed ? "Пройден" : "Не пройден"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
