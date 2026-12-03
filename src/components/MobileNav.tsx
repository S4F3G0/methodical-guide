"use client";

import Link from "next/link";
import { useState } from "react";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/theory", label: "Теория" },
  { href: "/practice", label: "Практика" },
  { href: "/tests", label: "Контрольные" },
];

const itemCls =
  "block border-2 border-transparent px-3 py-2 font-mono text-sm font-semibold text-ink-700 transition hover:border-ink-900 hover:bg-accent-200";
const btnCls =
  "block w-full border-2 border-ink-900 bg-accent-300 px-3 py-2 text-center font-mono text-sm font-bold text-ink-900 shadow-brutal-sm transition hover:bg-accent-200";

export function MobileNav({
  user,
  logout,
}: {
  user: { name: string; role: string } | null;
  logout: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative sm:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Меню"
        className="flex h-10 w-10 items-center justify-center border-2 border-ink-900 bg-white font-display text-lg font-bold text-ink-900 shadow-brutal-sm transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
      >
        {open ? "✕" : "≡"}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 border-2 border-ink-900 bg-[#fbf8ef] p-2 shadow-brutal">
          <nav className="flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={itemCls}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-2 border-t-2 border-ink-900/10 pt-2">
            {user ? (
              <>
                <Link
                  href="/my-results"
                  onClick={() => setOpen(false)}
                  className={itemCls}
                >
                  Мои результаты
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className={itemCls}
                  >
                    Админка
                  </Link>
                )}
                <p className="truncate px-3 py-1 font-mono text-xs font-semibold text-ink-500">
                  {user.name}
                </p>
                <form action={logout}>
                  <button type="submit" className={btnCls}>
                    Выйти
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className={itemCls}
                >
                  Вход
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className={itemCls}
                >
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
