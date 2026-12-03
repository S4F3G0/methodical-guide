import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Обзор" },
  { href: "/admin/chapters", label: "Главы и контент" },
  { href: "/admin/users", label: "Пользователи" },
];

const navCls =
  "border-2 border-ink-900 bg-white px-4 py-1.5 font-mono text-xs font-bold uppercase text-ink-700 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/admin");
  }
  if (user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="mb-2 inline-block -rotate-1 border-2 border-ink-900 bg-brand-500 px-3 py-1 font-mono text-xs font-bold uppercase text-white shadow-brutal-sm">
            Панель управления
          </span>
          <h1 className="font-display text-3xl font-bold uppercase tracking-wide text-ink-900">
            Администрирование
          </h1>
        </div>
        <nav className="flex flex-wrap gap-2 text-sm">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={navCls}>
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            className="border-2 border-ink-900 bg-ink-100 px-4 py-1.5 font-mono text-xs font-bold uppercase text-ink-500 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            На сайт
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
