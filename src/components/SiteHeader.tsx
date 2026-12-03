import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { MobileNav } from "@/components/MobileNav";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/theory", label: "Теория" },
  { href: "/practice", label: "Практика" },
  { href: "/tests", label: "Контрольные" },
];

const navCls =
  "whitespace-nowrap border-2 border-transparent px-2.5 py-1.5 font-mono text-xs font-semibold text-ink-700 transition hover:border-ink-900 hover:bg-accent-200 sm:px-3 sm:text-sm";
const btnCls =
  "whitespace-nowrap border-2 border-ink-900 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-ink-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:px-3 sm:text-sm";

export async function SiteHeader() {
  const user = await getSessionUser();
  return (
    <header className="sticky top-0 z-40 border-b-4 border-ink-900 bg-[#fbf8ef]">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <span className="flex h-9 w-9 -rotate-3 items-center justify-center border-2 border-ink-900 bg-accent-300 font-display text-lg font-bold text-ink-900 shadow-brutal-sm">
              М
            </span>
            <span className="hidden font-display text-base font-bold uppercase tracking-wide text-ink-900 sm:inline">
              Методичка
            </span>
          </Link>

          <div className="hidden items-center gap-2 sm:flex">
            {user ? (
              <>
                <Link href="/my-results" className={navCls}>
                  Результаты
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="whitespace-nowrap border-2 border-ink-900 bg-brand-500 px-2.5 py-1.5 font-mono text-xs font-semibold text-white shadow-brutal-sm transition hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:px-3 sm:text-sm"
                  >
                    Админка
                  </Link>
                )}
                <span className="hidden max-w-40 truncate border-2 border-ink-900 bg-ink-100 px-3 py-1.5 font-mono text-sm font-semibold text-ink-700 lg:inline">
                  {user.name}
                </span>
                <form action={logoutAction}>
                  <button className={btnCls}>Выйти</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className={navCls}>
                  Вход
                </Link>
                <Link
                  href="/register"
                  className="whitespace-nowrap border-2 border-ink-900 bg-accent-300 px-3 py-1.5 font-mono text-xs font-bold text-ink-900 shadow-brutal-sm transition hover:-translate-y-0.5 hover:bg-accent-200 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:px-4 sm:text-sm"
                >
                  Регистрация
                </Link>
              </>
            )}
          </div>
          <MobileNav
            user={user ? { name: user.name, role: user.role } : null}
            logout={logoutAction}
          />
        </div>

        <nav className="hidden gap-2 overflow-x-auto border-t-2 border-ink-900/10 px-4 pb-2 pt-2 sm:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={navCls}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
