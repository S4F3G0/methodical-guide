import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "Регистрация" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-sm">
      <span className="mb-3 inline-block rotate-2 border-2 border-ink-900 bg-lime-300 px-3 py-1 font-mono text-xs font-bold uppercase text-ink-900 shadow-brutal-sm">
        Регистрация
      </span>
      <h1 className="font-display mb-2 text-3xl font-bold uppercase tracking-wide text-ink-900">
        Добро пожаловать!
      </h1>
      <p className="mb-6 font-mono text-sm text-ink-500">
        Создайте аккаунт студента
      </p>
      <RegisterForm />
      <p className="mt-5 text-center font-mono text-sm text-ink-600">
        Уже есть аккаунт?{" "}
        <a
          href="/login"
          className="font-bold text-brand-700 underline decoration-2 underline-offset-2 hover:bg-accent-200"
        >
          Войти
        </a>
      </p>
    </div>
  );
}
