import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const BLOCKS = [
  "bg-brand-500 text-white",
  "bg-accent-300 text-ink-900",
  "bg-lime-300 text-ink-900",
  "bg-sky-300 text-ink-900",
];

export default async function AdminDashboard() {
  const [chapters, users, attempts, tests] = await Promise.all([
    prisma.chapter.count(),
    prisma.user.count(),
    prisma.testAttempt.count(),
    prisma.test.count(),
  ]);

  const stats = [
    { label: "Глав", value: chapters, href: "/admin/chapters" },
    { label: "Тестов", value: tests, href: "/admin/chapters" },
    { label: "Студентов и админов", value: users, href: "/admin/users" },
    { label: "Прохождений тестов", value: attempts, href: "/admin/users" },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s, i) => (
        <Link
          key={s.label}
          href={s.href}
          className="group block border-2 border-ink-900 bg-white p-5 shadow-brutal transition hover:-translate-y-1 hover:shadow-brutal-lg"
        >
          <span
            className={`mb-3 inline-block -rotate-2 border-2 border-ink-900 px-3 py-1 font-display text-2xl font-bold shadow-brutal-sm transition group-hover:rotate-0 ${BLOCKS[i % BLOCKS.length]}`}
          >
            {s.value}
          </span>
          <p className="font-mono text-xs font-bold uppercase tracking-wide text-ink-500 transition group-hover:text-ink-900">
            {s.label}
          </p>
        </Link>
      ))}
    </div>
  );
}
