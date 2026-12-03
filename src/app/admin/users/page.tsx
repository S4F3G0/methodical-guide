import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = { title: "Пользователи" };

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    include: {
      _count: { select: { testAttempts: true } },
    },
  });

  return (
    <div className="overflow-x-auto border-2 border-ink-900 bg-white shadow-brutal">
      <table className="w-full min-w-[44rem] text-sm">
        <thead>
          <tr className="border-b-2 border-ink-900 bg-ink-900 text-left text-ink-100">
            <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
              Имя
            </th>
            <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
              Email
            </th>
            <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
              Роль
            </th>
            <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
              Тестов пройдено
            </th>
            <th className="px-4 py-3 font-display text-xs font-bold uppercase tracking-widest">
              Регистрация
            </th>
          </tr>
        </thead>
        <tbody className="divide-y-2 divide-ink-200">
          {users.map((u) => (
            <tr key={u.id} className="transition hover:bg-accent-50">
              <td className="px-4 py-3 font-bold">{u.name}</td>
              <td className="px-4 py-3 font-mono text-ink-600">{u.email}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-block border border-ink-900 px-2 py-0.5 font-mono text-xs font-bold ${
                    u.role === "ADMIN"
                      ? "bg-brand-500 text-white"
                      : "bg-ink-100 text-ink-600"
                  }`}
                >
                  {u.role === "ADMIN" ? "Админ" : "Студент"}
                </span>
              </td>
              <td className="px-4 py-3 font-mono">{u._count.testAttempts}</td>
              <td className="px-4 py-3 font-mono text-ink-500">
                {new Date(u.createdAt).toLocaleDateString("ru-RU")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {users.length === 0 && (
        <p className="p-6 text-center text-ink-500">Пользователей нет.</p>
      )}
    </div>
  );
}
