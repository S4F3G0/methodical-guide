import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Вход" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm">
      <span className="mb-3 inline-block -rotate-2 border-2 border-ink-900 bg-accent-300 px-3 py-1 font-mono text-xs font-bold uppercase text-ink-900 shadow-brutal-sm">
        Вход
      </span>
      <h1 className="font-display mb-2 text-3xl font-bold uppercase tracking-wide text-ink-900">
        С возвращением!
      </h1>
      <p className="mb-6 font-mono text-sm text-ink-500">
        Войдите, чтобы проходить контрольные тесты
      </p>
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="mt-5 text-center font-mono text-sm text-ink-600">
        Нет аккаунта?{" "}
        <a
          href="/register"
          className="font-bold text-brand-700 underline decoration-2 underline-offset-2 hover:bg-accent-200"
        >
          Зарегистрироваться
        </a>
      </p>
    </div>
  );
}
