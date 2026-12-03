# Деплой на Vercel

Приложение — Next.js 16 + Prisma + PostgreSQL. На Vercel нужен внешний Postgres
(рекомендуется **Neon** — бесплатный serverless Postgres).

## 1. База данных (Neon)

1. Зарегистрируйтесь на https://neon.tech → **New Project**.
2. Скопируйте **direct connection string** (не pooled) вида:
   `postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/dbname?sslmode=require`
3. Сохраните её — понадобится как `DATABASE_URL`.

## 2. Репозиторий на GitHub

```bash
cd methodical-guide
git add -A
git commit -m "Prepare for Vercel deployment"
git remote add origin https://github.com/<you>/methodical-guide.git
git push -u origin main
```

> `.env` в `.gitignore` — секреты в репозиторий не попадут.

## 3. Импорт в Vercel

1. https://vercel.com → **Add New → Project** → импортируйте репозиторий.
2. Framework определится автоматически (Next.js). `vercel.json` уже содержит
   команду сборки с миграциями: `npx prisma migrate deploy && next build`.
3. **Не деплойте сразу** — сначала добавьте переменные окружения
   (Project → Settings → Environment Variables):

   | Переменная      | Значение                                             |
   |-----------------|------------------------------------------------------|
   | `DATABASE_URL`  | connection string из Neon                            |
   | `AUTH_SECRET`   | `openssl rand -base64 32`                            |
   | `AUTH_URL`      | `https://<ваш-домен>.vercel.app` (можно после деплоя)|

4. Нажмите **Deploy**.

При сборке Vercel: `npm ci` → `postinstall` запускает `prisma generate` →
`prisma migrate deploy` создаёт таблицы → `next build`.

## 4. Наполнение данными (сид)

После первого деплоя выполните локально (подставьте продовый `DATABASE_URL`):

```bash
cd methodical-guide
DATABASE_URL="postgresql://...neon.tech/dbname?sslmode=require" node prisma/seed.mjs
DATABASE_URL="postgresql://...neon.tech/dbname?sslmode=require" node prisma/content-seed.mjs
```

- `seed.mjs` — создаёт админа `admin@example.com` / `admin123` (**смените пароль!**)
- `content-seed.mjs` — загружает 6 глав с теорией, практикой и тестами

## 5. Готово

Откройте `https://<проект>.vercel.app` — сайт работает. Вход в админку:
`/login` → `admin@example.com` / `admin123` → `/admin`.

## Альтернатива: Vercel CLI

```bash
npm i -g vercel
vercel login
vercel link          # привязать к проекту
vercel env add DATABASE_URL
vercel env add AUTH_SECRET
vercel --prod        # деплой
```

## Замечания

- Server Actions same-origin — дополнительных `allowedOrigins` для домена
  Vercel не требуется.
- `output: "standalone"` в `next.config.ts` отключается автоматически на Vercel
  (`process.env.VERCEL`) и остаётся для Docker-деплоя.
- Если домен изменится — обновите `AUTH_URL` и сделайте redeploy.
